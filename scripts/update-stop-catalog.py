#!/usr/bin/env python3
"""Build the small runtime stop catalog from the official SPTrans GTFS ZIP."""
import argparse
import csv
import hashlib
import io
import json
import math
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
import urllib.request
import zipfile

SOURCE = "https://www.sptrans.com.br/umbraco/Surface/PerfilDesenvolvedor/BaixarGTFS?memberName=sptrans"
ROOT = Path(__file__).resolve().parents[1]
MAX_DOWNLOAD_BYTES = 64 * 1024 * 1024

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--zip", type=Path, help="Use a previously downloaded official GTFS archive")
args = parser.parse_args()

if args.zip:
    archive = args.zip.read_bytes()
else:
    request = urllib.request.Request(SOURCE, headers={"User-Agent": "spbus/0.1"})
    with urllib.request.urlopen(request, timeout=60) as response:
        archive = response.read(MAX_DOWNLOAD_BYTES + 1)
if len(archive) > MAX_DOWNLOAD_BYTES:
    raise ValueError("GTFS archive exceeds configured limit")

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

    routes = []
    for (code, direction, headsign), ids in sorted(groups.items()):
        group = (code, direction, headsign)
        if group in incomplete:
            continue
        loop = len(groups_by_code[code]) == 1 and group in closed_groups
        stop_ids = sorted(ids, key=int)
        routes.append([code, headsign, stop_ids, loop])
        if loop:
            endpoints = [name.strip() for name in route_names.get(code, '').split(' - ')]
            if len(endpoints) == 2 and normalized_name(headsign) in map(normalized_name, endpoints):
                for endpoint in endpoints:
                    if normalized_name(endpoint) != normalized_name(headsign):
                        routes.append([code, endpoint, stop_ids, True])

if not rows:
    raise ValueError("No usable stops in archive")
metadata = {
    "schemaVersion": 3,
    "source": SOURCE,
    "retrievedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    "archiveSha256": hashlib.sha256(archive).hexdigest(),
    "count": len(rows),
}
destination = ROOT / "data" / "sptrans-stops.json"
destination.parent.mkdir(exist_ok=True)
# One row per line makes source refreshes reviewable while keeping a compact snapshot.
with destination.open("w", encoding="utf-8") as out:
    out.write('{"metadata":' + json.dumps(metadata, ensure_ascii=False, separators=(",", ":")) + ',\n"stops":[\n')
    entries = sorted(rows.values(), key=lambda r: int(r[0]))
    out.write(",\n".join(json.dumps(row, ensure_ascii=False, separators=(",", ":")) for row in entries))
    out.write('\n],\n"routes":[\n')
    out.write(",\n".join(json.dumps(row, ensure_ascii=False, separators=(",", ":")) for row in routes))
    out.write("\n]}\n")
print(f"Catalog: {len(rows)} valid stops; {len(ambiguous)} ambiguous IDs excluded; {destination}")
