#!/usr/bin/env python3
"""Build the small runtime stop catalog from the official SPTrans GTFS ZIP."""
import argparse
import csv
import hashlib
import io
import json
import math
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
    routes = [
        [code, headsign, sorted(ids, key=int)]
        for (code, direction, headsign), ids in sorted(groups.items())
        if (code, direction, headsign) not in incomplete
    ]

if not rows:
    raise ValueError("No usable stops in archive")
metadata = {
    "schemaVersion": 2,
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
