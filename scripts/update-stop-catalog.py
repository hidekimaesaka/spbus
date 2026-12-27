#!/usr/bin/env python3
"""Build the small runtime stop catalog from the official SPTrans GTFS ZIP."""
import argparse
import csv
import hashlib
import io
import json
import math
import statistics
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
import urllib.request
import zipfile
from route_patterns import build as build_patterns, write as write_patterns
from schedules import write as write_schedules

SOURCE = "https://www.sptrans.com.br/umbraco/Surface/PerfilDesenvolvedor/BaixarGTFS?memberName=sptrans"
ROOT = Path(__file__).resolve().parents[1]
MAX_DOWNLOAD_BYTES = 64 * 1024 * 1024

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--zip", type=Path, help="Use a previously downloaded official GTFS archive")
parser.add_argument("--output", type=Path, help="Write a validated snapshot to this path")
args = parser.parse_args()

if args.zip:
    archive = args.zip.read_bytes()
else:
    request = urllib.request.Request(SOURCE, headers={"User-Agent": "spbus/0.1"})
    with urllib.request.urlopen(request, timeout=60) as response:
        archive = response.read(MAX_DOWNLOAD_BYTES + 1)
if len(archive) > MAX_DOWNLOAD_BYTES:
    raise ValueError("GTFS archive exceeds configured limit")

archive_sha = hashlib.sha256(archive).hexdigest()
with zipfile.ZipFile(io.BytesIO(archive)) as source:
    info = source.getinfo("stops.txt")
    if info.file_size > 10 * 1024 * 1024:
        raise ValueError("stops.txt exceeds configured limit")
    with source.open(info) as raw:
        records = csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8-sig"))
        rows = {}
        ambiguous = set()
        for record in records:
            stop_id = record["stop_id"].strip()
            address = " ".join(record["stop_name"].split())
            if not stop_id.isascii() or not stop_id.isdigit() or not address:
                continue
            canonical_id = str(int(stop_id))
            if not 0 < int(canonical_id) <= 2**53 - 1:
                continue
            try:
                latitude = float(record["stop_lat"])
                longitude = float(record["stop_lon"])
            except ValueError:
                continue
            if not all(map(math.isfinite, (latitude, longitude))) or abs(latitude) > 90 or abs(longitude) > 180:
                continue
            entry = [canonical_id, address, latitude, longitude]
            if canonical_id in rows and rows[canonical_id] != entry:
                ambiguous.add(canonical_id)
            rows[canonical_id] = entry
        for stop_id in ambiguous:
            rows.pop(stop_id, None)

    with source.open('trips.txt') as raw:
        trips = {
            r['trip_id']: (r['route_id'], r['direction_id'], r['trip_headsign'])
            for r in csv.DictReader(io.TextIOWrapper(raw, encoding='utf-8-sig'))
            if r['route_id'] and r['trip_headsign']
        }
    groups = {}
    incomplete = set()
    trip_bounds = {}
    trip_sequences = {}
    trip_times = {}

    def seconds(value):
        try:
            hour, minute, second = map(int, value.split(':'))
            if hour < 0 or not 0 <= minute < 60 or not 0 <= second < 60:
                return None
            return hour * 3600 + minute * 60 + second
        except (ValueError, AttributeError):
            return None
    with source.open('stop_times.txt') as raw:
        for record in csv.DictReader(io.TextIOWrapper(raw, encoding='utf-8-sig')):
            group = trips.get(record['trip_id'])
            if group is None:
                continue
            stop_id = record['stop_id'].strip()
            if not stop_id.isascii() or not stop_id.isdigit() or str(int(stop_id)) not in rows:
                incomplete.add(group)
                continue
            groups.setdefault(group, set()).add(str(int(stop_id)))
            sequence = int(record['stop_sequence'])
            point = (sequence, str(int(stop_id)))
            trip_sequences.setdefault(record['trip_id'], []).append(point)
            trip_times.setdefault(record['trip_id'], {})[sequence] = seconds(record.get('arrival_time', ''))
            first, last = trip_bounds.get(record['trip_id'], (point, point))
            trip_bounds[record['trip_id']] = (min(first, point), max(last, point))

    with source.open('routes.txt') as raw:
        route_names = {r['route_id']: r['route_long_name'] for r in csv.DictReader(io.TextIOWrapper(raw, encoding='utf-8-sig'))}
    groups_by_code = {}
    for group in groups:
        groups_by_code.setdefault(group[0], []).append(group)
    closed_groups = set(groups)
    for trip_id, group in trips.items():
        bounds = trip_bounds.get(trip_id)
        if not bounds or bounds[0][1] != bounds[1][1] or bounds[0][0] == bounds[1][0]:
            closed_groups.discard(group)

    def normalized_name(name):
        decomposed = unicodedata.normalize('NFD', name.upper())
        return ' '.join(''.join(c for c in decomposed if not unicodedata.combining(c)).split())

    trips_by_group = {}
    for trip_id, group in trips.items():
        trips_by_group.setdefault(group, []).append(trip_id)
    sequences_by_group = {}
    for trip_id, points in trip_sequences.items():
        ordered = sorted(points)
        # A repeated sequence number cannot identify an unambiguous itinerary.
        if len({position for position, _ in ordered}) != len(ordered):
            incomplete.add(trips[trip_id])
        sequences_by_group.setdefault(trips[trip_id], set()).add(tuple(stop_id for _, stop_id in ordered))

    routes = []
    for (code, direction, headsign), ids in sorted(groups.items()):
        group = (code, direction, headsign)
        if group in incomplete:
            continue
        loop = len(groups_by_code[code]) == 1 and group in closed_groups
        stop_ids = sorted(ids, key=int)
        candidates = sequences_by_group.get(group, set())
        sequence_ids = list(next(iter(candidates))) if len(candidates) == 1 else None
        travel_seconds = None
        if sequence_ids:
            profiles = []
            for trip_id in trips_by_group[group]:
                points = sorted(trip_sequences.get(trip_id, []))
                times = [trip_times[trip_id][position] for position, _ in points]
                if len(times) != len(sequence_ids) or any(time is None for time in times):
                    profiles = []
                    break
                intervals = [end - start for start, end in zip(times, times[1:])]
                if any(interval <= 0 or interval > 10800 for interval in intervals):
                    profiles = []
                    break
                profiles.append(intervals)
            if profiles:
                travel_seconds = [0]
                for intervals in zip(*profiles):
                    travel_seconds.append(travel_seconds[-1] + round(statistics.median(intervals)))
        routes.append([code, headsign, stop_ids, loop, sequence_ids, travel_seconds])
        if loop:
            endpoints = [name.strip() for name in route_names.get(code, '').split(' - ')]
            if len(endpoints) == 2 and normalized_name(headsign) in map(normalized_name, endpoints):
                for endpoint in endpoints:
                    if normalized_name(endpoint) != normalized_name(headsign):
                        routes.append([code, endpoint, stop_ids, True, sequence_ids, travel_seconds])

    pattern_snapshot = build_patterns(
        source, {stop_id: (row[2], row[3]) for stop_id, row in rows.items()}, archive_sha
    )

if not rows:
    raise ValueError("No usable stops in archive")
destination = args.output or ROOT / "data" / "sptrans-stops.json"
destination.parent.mkdir(parents=True, exist_ok=True)
schedule_temporary = destination.with_name(destination.name + '.schedules.tmp')
write_schedules(pattern_snapshot, schedule_temporary)
schedule_sha = hashlib.sha256(schedule_temporary.read_bytes()).hexdigest()
schedule_destination = destination.with_name(f'sptrans-schedules-{schedule_sha}.json.gz')
schedule_temporary.replace(schedule_destination)
pattern_temporary = destination.with_name(destination.name + '.patterns.tmp')
write_patterns(pattern_snapshot, pattern_temporary)
pattern_sha = hashlib.sha256(pattern_temporary.read_bytes()).hexdigest()
metadata = {
    "schemaVersion": 5,
    "source": SOURCE,
    "retrievedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    "archiveSha256": archive_sha,
    "count": len(rows),
    "patternsFile": f"sptrans-patterns-{archive_sha}-{pattern_sha}.json.gz",
    "schedulesFile": schedule_destination.name,
}
pattern_destination = destination.with_name(metadata['patternsFile'])
if destination.exists():
    try:
        previous = json.loads(destination.read_text(encoding="utf-8"))
        if (previous.get("metadata", {}).get("archiveSha256") == metadata["archiveSha256"]
                and previous.get("metadata", {}).get("schemaVersion") == metadata["schemaVersion"]
                and previous.get("stops") == sorted(rows.values(), key=lambda row: int(row[0]))
                and previous.get("routes") == routes
                and previous.get("metadata", {}).get("patternsFile") == metadata["patternsFile"]
                and previous.get("metadata", {}).get("schedulesFile") == metadata["schedulesFile"]
                and pattern_destination.exists()
                and hashlib.sha256(pattern_destination.read_bytes()).hexdigest() == pattern_sha):
            pattern_temporary.unlink()
            print("Catalog unchanged; preserving the validated snapshot")
            raise SystemExit(0)
    except (ValueError, AttributeError, OSError, EOFError):
        pass
pattern_temporary.replace(pattern_destination)
# One row per line makes source refreshes reviewable while keeping a compact snapshot.
temporary = destination.with_suffix(".tmp")
with temporary.open("w", encoding="utf-8") as out:
    out.write('{"metadata":' + json.dumps(metadata, ensure_ascii=False, separators=(",", ":")) + ',\n"stops":[\n')
    entries = sorted(rows.values(), key=lambda r: int(r[0]))
    out.write(",\n".join(json.dumps(row, ensure_ascii=False, separators=(",", ":")) for row in entries))
    out.write('\n],\n"routes":[\n')
    out.write(",\n".join(json.dumps(row, ensure_ascii=False, separators=(",", ":")) for row in routes))
    out.write("\n]}\n")
temporary.replace(destination)
print(f"Catalog: {len(rows)} valid stops; {len(ambiguous)} ambiguous IDs excluded; {destination}")
