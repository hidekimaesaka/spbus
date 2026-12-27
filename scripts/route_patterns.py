"""Build versioned, compact GTFS geometry for the ETA engine."""

import csv
import gzip
import hashlib
import io
import json
import math

EARTH_METERS = 6_371_000


def rows(source, name):
    with source.open(name) as raw:
        yield from csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8-sig"))


def meters(a, b):
    lat1, lon1 = map(math.radians, a)
    lat2, lon2 = map(math.radians, b)
    dlat, dlon = lat2 - lat1, lon2 - lon1
    h = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return 2 * EARTH_METERS * math.asin(min(1, math.sqrt(h)))


def optional_distance(value):
    try:
        result = float(value)
        return result if math.isfinite(result) and result >= 0 else None
    except (TypeError, ValueError):
        return None


def project(point, shape, minimum=0.0):
    """Project a stop in order; do not guess among similarly close candidates."""
    lat, lon = point
    scale_x = 111_320 * math.cos(math.radians(lat))
    scale_y = 111_320
    candidates = []
    for index in range(1, len(shape)):
        a, b = shape[index - 1], shape[index]
        start, end = a[2], b[2]
        if end < minimum or end <= start:
            continue
        ax, ay = (a[1] - lon) * scale_x, (a[0] - lat) * scale_y
        dx, dy = (b[1] - a[1]) * scale_x, (b[0] - a[0]) * scale_y
        norm = dx * dx + dy * dy
        if norm == 0:
            continue
        fraction = max(0, min(1, -(ax * dx + ay * dy) / norm))
        progress = start + fraction * (end - start)
        if progress + 0.01 < minimum:
            continue
        distance = math.hypot(ax + fraction * dx, ay + fraction * dy)
        if distance <= 100:
            candidates.append((distance, progress, index))
    if not candidates:
        return None
    candidates.sort()
    best = candidates[0]
    # A close alternative far apart along a loop is ambiguous.
    if any(
        candidate[0] <= best[0] + 8 and abs(candidate[1] - best[1]) > 100
        for candidate in candidates[1:]
    ):
        return None
    return round(best[1], 1)


def raw_progress(value, shape):
    """Interpolate a GTFS stop distance only along an unambiguous raw axis."""
    if value is None or shape['rawToMeters'] is None:
        return None
    points = shape['points']
    candidates = []
    for a, b in zip(points, points[1:]):
        if a[3] is None or b[3] is None or b[3] <= a[3]:
            continue
        if a[3] <= value <= b[3]:
            fraction = (value - a[3]) / (b[3] - a[3])
            candidates.append(a[2] + fraction * (b[2] - a[2]))
    if not candidates or max(candidates) - min(candidates) > 1:
        return None
    return round(candidates[0], 1)


def build(source, stops, source_sha):
    services = {
        row['service_id']: [
            row.get(day, '0') == '1'
            for day in ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
        ] + [row.get('start_date'), row.get('end_date')]
        for row in rows(source, 'calendar.txt')
    } if 'calendar.txt' in source.namelist() else {}
    exceptions = []
    if 'calendar_dates.txt' in source.namelist():
        for row in rows(source, 'calendar_dates.txt'):
            if row.get('service_id') and row.get('date') and row.get('exception_type') in ('1', '2'):
                exceptions.append([row['service_id'], row['date'], int(row['exception_type'])])
    exceptions.sort()
    trips = {
        row['trip_id']: row
        for row in rows(source, 'trips.txt')
        if row.get('route_id') and row.get('shape_id')
    }
    frequencies = {}
    invalid_frequency_trips = set()
    if 'frequencies.txt' in source.namelist():
        for row in rows(source, 'frequencies.txt'):
            trip_id = row.get('trip_id')
            if not trip_id or trip_id not in trips:
                continue
            try:
                start = gtfs_seconds(row.get('start_time'))
                end = gtfs_seconds(row.get('end_time'))
                headway = int(row.get('headway_secs', ''))
                exact = row.get('exact_times', '')
                if start >= end or headway <= 0 or exact not in ('', '0', '1'):
                    raise ValueError('invalid frequency')
                frequencies.setdefault(trip_id, []).append([start, end, headway, exact == '1'])
            except (TypeError, ValueError):
                invalid_frequency_trips.add(trip_id)
    for trip_id in invalid_frequency_trips:
        frequencies.pop(trip_id, None)
    for ranges in frequencies.values():
        ranges.sort()
    shapes = {}
    if 'shapes.txt' in source.namelist():
        for row in rows(source, 'shapes.txt'):
            try:
                lat, lon = float(row['shape_pt_lat']), float(row['shape_pt_lon'])
                sequence = int(row['shape_pt_sequence'])
                if not math.isfinite(lat + lon) or abs(lat) > 90 or abs(lon) > 180:
                    continue
                shapes.setdefault(row['shape_id'], []).append((sequence, lat, lon, optional_distance(row.get('shape_dist_traveled'))))
            except (KeyError, ValueError):
                continue
    geometry = {}
    for shape_id, points in shapes.items():
        points.sort()
        if len(points) < 2 or len({p[0] for p in points}) != len(points):
            continue
        axis = []
        total = 0.0
        for index, (_, lat, lon, raw) in enumerate(points):
            if index:
                total += meters(points[index - 1][1:3], (lat, lon))
            axis.append([round(lat, 6), round(lon, 6), round(total, 1), raw])
        raw = [point[3] for point in axis]
        valid_raw = all(value is not None for value in raw) and all(
            raw[index] >= raw[index - 1] for index in range(1, len(raw))
        )
        scale = None
        if valid_raw and raw[-1] > raw[0] and total > 0:
            scale = round(total / (raw[-1] - raw[0]), 6)
        geometry[shape_id] = {'points': axis, 'rawToMeters': scale, 'rawUnit': 'unverified' if scale is not None else 'invalid_or_missing'}

    occurrences = {}
    for row in rows(source, 'stop_times.txt'):
        if row['trip_id'] not in trips:
            continue
        try:
            sequence = int(row['stop_sequence'])
        except ValueError:
            continue
        occurrences.setdefault(row['trip_id'], []).append([
            sequence, row['stop_id'], row.get('arrival_time'), row.get('departure_time'),
            optional_distance(row.get('shape_dist_traveled')),
        ])
    patterns = []
    for trip_id, trip in sorted(trips.items()):
        shape_id = trip['shape_id']
        shape = geometry.get(shape_id)
        visits = sorted(occurrences.get(trip_id, []))
        if not shape or len(visits) < 2 or len({v[0] for v in visits}) != len(visits):
            continue
        progress = 0.0
        projected = []
        raw_values = [visit[4] for visit in visits]
        raw_valid = all(value is not None for value in raw_values) and all(
            raw_values[index] >= raw_values[index - 1] for index in range(1, len(raw_values))
        )
        for sequence, stop_id, arrival, departure, raw in visits:
            coords = stops.get(stop_id)
            value = raw_progress(raw, shape) if raw_valid else None
            if value is None:
                value = project(coords, shape['points'], progress) if coords else None
            if value is not None and value < progress:
                value = None
            if value is not None:
                progress = value
            projected.append([sequence, stop_id, arrival, departure, raw, value])
        identity = [source_sha, shape_id, trip.get('direction_id'),
                    [[v[0], v[1]] for v in visits]]
        pattern_id = hashlib.sha256(json.dumps(identity, separators=(',', ':')).encode()).hexdigest()[:24]
        patterns.append({
            'patternId': pattern_id, 'tripId': trip_id, 'routeId': trip['route_id'],
            'directionId': trip.get('direction_id'), 'headsign': trip.get('trip_headsign'),
            'serviceId': trip.get('service_id'), 'shapeId': shape_id,
            'occurrences': projected,
        })
    used_shapes = {pattern['shapeId'] for pattern in patterns}
    return {
        'schemaVersion': 1, 'sourceGtfsSha256': source_sha,
        'services': services,
        'serviceExceptions': exceptions,
        'frequencies': frequencies,
        'shapes': {key: geometry[key] for key in sorted(used_shapes)},
        'patterns': patterns,
    }


def gtfs_seconds(value):
    """GTFS service-day clock (hours may exceed 24)."""
    parts = value.split(':')
    if len(parts) != 3 or any(len(part) != 2 or not part.isascii() or not part.isdigit() for part in parts):
        raise ValueError('invalid GTFS time')
    hour, minute, second = map(int, parts)
    if minute > 59 or second > 59:
        raise ValueError('invalid GTFS time')
    return hour * 3600 + minute * 60 + second


def write(snapshot, path):
    encoded = json.dumps(snapshot, ensure_ascii=False, separators=(',', ':'), sort_keys=True).encode()
    with open(path, 'wb') as raw:
        with gzip.GzipFile(fileobj=raw, mode='wb', mtime=0, filename='') as compressed:
            compressed.write(encoded)
