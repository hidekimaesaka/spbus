import csv
import io
import json
import gzip
import subprocess
import tempfile
import unittest
import zipfile
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / 'scripts/update-stop-catalog.py'


class ImportCatalogTest(unittest.TestCase):
    def run_import(self, variant=False, timings=True):
        with tempfile.TemporaryDirectory() as directory:
            archive = Path(directory) / 'feed.zip'
            output = Path(directory) / 'catalog.json'
            with zipfile.ZipFile(archive, 'w') as feed:
                feed.writestr('stops.txt', 'stop_id,stop_name,stop_lat,stop_lon\n1,A,0,0\n2,B,0,1\n3,C,0,2\n')
                feed.writestr('routes.txt', 'route_id,route_long_name\nX,A - C\n')
                feed.writestr('trips.txt', 'trip_id,route_id,direction_id,trip_headsign\nt1,X,0,C\nt2,X,0,C\n')
                stream = io.StringIO()
                writer = csv.writer(stream)
                writer.writerow(['trip_id', 'stop_id', 'stop_sequence', 'arrival_time'])
                for trip, ids in [('t1', [3, 1, 2]), ('t2', [1, 3, 2] if variant else [3, 1, 2])]:
                    for sequence, stop in enumerate(ids):
                        writer.writerow([trip, stop, sequence, f"07:{sequence * 2:02d}:00" if timings else ""])
                feed.writestr('stop_times.txt', stream.getvalue())
            subprocess.run(['python3', str(SCRIPT), '--zip', str(archive), '--output', str(output)], check=True, capture_output=True)
            result = json.loads(output.read_text())
            pattern_path = output.with_name(result['metadata']['patternsFile'])
            self.assertTrue(pattern_path.exists())
            result['pattern_snapshot'] = json.loads(gzip.open(pattern_path, 'rt').read())
            return result

    def test_preserves_real_sequence_instead_of_sorting_ids(self):
        result = self.run_import()
        self.assertEqual(result['routes'][0][4], ['3', '1', '2'])
        self.assertEqual(result['routes'][0][2], ['1', '2', '3'])
        self.assertEqual(result['metadata']['schemaVersion'], 5)
        self.assertEqual(result['metadata']['archiveSha256'], result['pattern_snapshot']['sourceGtfsSha256'])

    def test_timing_profile_and_missing_times(self):
        self.assertEqual(self.run_import()['routes'][0][5], [0, 120, 240])
        self.assertIsNone(self.run_import(timings=False)['routes'][0][5])
        self.assertEqual(self.run_import(timings=False)['routes'][0][4], ['3', '1', '2'])

    def test_variant_keeps_catalog_without_claiming_unique_sequence(self):
        self.assertIsNone(self.run_import(variant=True)['routes'][0][4])


if __name__ == '__main__':
    unittest.main()
