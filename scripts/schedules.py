"""Create a compact runtime schedule from the validated GTFS pattern snapshot."""
import gzip
import json


def write(snapshot, path):
    entries = []
    services = snapshot['services']
    frequencies = snapshot.get('frequencies', {})
    exceptions = snapshot.get('serviceExceptions', [])
    for pattern in snapshot['patterns']:
        service_id = pattern.get('serviceId')
        if service_id not in services or pattern['tripId'] not in frequencies or not pattern.get('headsign'):
            continue
        entries.append([pattern['routeId'], pattern['headsign'], services[service_id],
                        frequencies[pattern['tripId']],
                        [[x[1], x[2]] for x in pattern['occurrences']],
                        pattern['occurrences'][0][3],
                        [[date, kind] for sid, date, kind in exceptions if sid == service_id]])
    data = json.dumps({'sourceGtfsSha256': snapshot['sourceGtfsSha256'], 'routes': entries}, separators=(',', ':'), ensure_ascii=False).encode()
    with open(path, 'wb') as raw:
        with gzip.GzipFile(fileobj=raw, mode='wb', mtime=0, filename='') as out:
            out.write(data)
