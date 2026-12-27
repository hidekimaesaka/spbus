import csv
import hashlib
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

    def test_pattern_snapshot_preserves_service_exception_and_stop_distances(self):
        with tempfile.TemporaryDirectory() as directory:
            archive = Path(directory) / 'feed.zip'
            output = Path(directory) / 'catalog.json'
            with zipfile.ZipFile(archive, 'w') as feed:
                feed.writestr('stops.txt', 'stop_id,stop_name,stop_lat,stop_lon\n1,A,0,0\n2,B,0,0.001\n1,A,0,0\n')
                feed.writestr('routes.txt', 'route_id,route_long_name\nX,A - B\n')
                feed.writestr('trips.txt', 'trip_id,route_id,direction_id,trip_headsign,shape_id,service_id\nt1,X,0,B,shape,weekday\n')
                feed.writestr('calendar.txt', 'service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nweekday,1,1,1,1,1,0,0,20261201,20261231\n')
                feed.writestr('calendar_dates.txt', 'service_id,date,exception_type\nweekday,20261225,2\nweekday,20261227,1\n')
                feed.writestr('shapes.txt', 'shape_id,shape_pt_lat,shape_pt_lon,shape_pt_sequence,shape_dist_traveled\nshape,0,0,1,0\nshape,0,0.001,2,0.1\nshape,0,0,3,0.2\n')
                feed.writestr('stop_times.txt', 'trip_id,stop_id,stop_sequence,arrival_time,departure_time,shape_dist_traveled\nt1,1,1,07:00:00,07:00:10,0\nt1,2,2,07:02:00,07:02:10,0.1\nt1,1,3,07:04:00,07:04:10,0.2\n')
            command = ['python3', str(SCRIPT), '--zip', str(archive), '--output', str(output)]
            subprocess.run(command, check=True, capture_output=True)
            catalog = json.loads(output.read_text())
            name = catalog['metadata']['patternsFile']
            pattern_file = output.with_name(name)
            self.assertEqual(name, f"sptrans-patterns-{catalog['metadata']['archiveSha256']}-{hashlib.sha256(pattern_file.read_bytes()).hexdigest()}.json.gz")
            snapshot = json.loads(gzip.decompress(pattern_file.read_bytes()))
            self.assertEqual(snapshot['serviceExceptions'], [['weekday', '20261225', 2], ['weekday', '20261227', 1]])
            pattern = snapshot['patterns'][0]
            self.assertEqual([visit[:2] for visit in pattern['occurrences']], [[1, '1'], [2, '2'], [3, '1']])
            self.assertEqual([visit[4] for visit in pattern['occurrences']], [0, 0.1, 0.2])
            self.assertEqual(pattern['occurrences'][0][2:4], ['07:00:00', '07:00:10'])
            self.assertEqual(snapshot['shapes']['shape']['rawUnit'], 'unverified')
            previous_catalog = output.read_bytes()
            previous_pattern = pattern_file.read_bytes()
            repeated = subprocess.run(command, check=True, capture_output=True, text=True)
            self.assertIn('Catalog unchanged', repeated.stdout)
            self.assertEqual(output.read_bytes(), previous_catalog)
            self.assertEqual(pattern_file.read_bytes(), previous_pattern)
            with zipfile.ZipFile(archive, 'w') as feed:
                feed.writestr('stops.txt', 'stop_id,stop_name,stop_lat,stop_lon\n')
            failed = subprocess.run(command, capture_output=True)
            self.assertNotEqual(failed.returncode, 0)
            self.assertEqual(output.read_bytes(), previous_catalog)
            self.assertEqual(pattern_file.read_bytes(), previous_pattern)


if __name__ == '__main__':
    unittest.main()
