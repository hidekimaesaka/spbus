import io
import sys
import unittest
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from route_patterns import build, project


class RoutePatternsTest(unittest.TestCase):
    def test_loop_ambiguity_and_ordered_occurrences(self):
        shape = [[0, 0, 0, None], [0, .001, 111, None], [0, 0, 222, None]]
        self.assertIsNone(project((0, .0005), shape))
        self.assertEqual(project((0, .0005), shape, 112), 166.5)

        raw = io.BytesIO()
        with zipfile.ZipFile(raw, 'w') as out:
            out.writestr('trips.txt', 'trip_id,route_id,direction_id,service_id,shape_id\nt,R,0,week,S\n')
            out.writestr('calendar.txt', 'service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nweek,1,1,1,1,1,0,0,20260101,20261231\n')
            out.writestr('calendar_dates.txt', 'service_id,date,exception_type\nweek,20261225,2\nweek,20261226,1\n')
            out.writestr('shapes.txt', 'shape_id,shape_pt_lat,shape_pt_lon,shape_pt_sequence,shape_dist_traveled\nS,0,0,1,0\nS,0,0.001,2,0.1\nS,0,0,3,0.2\n')
            out.writestr('stop_times.txt', 'trip_id,stop_id,stop_sequence,arrival_time,departure_time,shape_dist_traveled\nt,A,1,08:00:00,08:01:00,0\nt,B,2,08:02:00,08:03:00,0.1\nt,A,3,08:04:00,08:05:00,0.2\n')
            out.writestr('frequencies.txt', 'trip_id,start_time,end_time,headway_secs,exact_times\nt,23:00:00,25:00:00,600,\n')
        with zipfile.ZipFile(raw) as source:
            result = build(source, {'A': (0, 0), 'B': (0, .001)}, 'abc')
        self.assertEqual(result['services']['week'][:2], [True, True])
        self.assertEqual(result['serviceExceptions'], [['week', '20261225', 2], ['week', '20261226', 1]])
        self.assertEqual(result['frequencies']['t'], [[82800, 90000, 600, False]])
        self.assertEqual(result['patterns'][0]['occurrences'][0][0:2], [1, 'A'])
        self.assertEqual(result['patterns'][0]['occurrences'][-1][0:2], [3, 'A'])
        self.assertEqual(result['patterns'][0]['occurrences'][-1][4], .2)
        self.assertEqual(result['patterns'][0]['occurrences'][-1][5], result['shapes']['S']['points'][-1][2])
        self.assertGreater(result['shapes']['S']['rawToMeters'], 1000)

    def test_invalid_frequency_does_not_leave_partial_schedule(self):
        raw = io.BytesIO()
        with zipfile.ZipFile(raw, 'w') as out:
            out.writestr('trips.txt', 'trip_id,route_id,direction_id,service_id,shape_id\nt,R,0,week,S\n')
            out.writestr('shapes.txt', 'shape_id,shape_pt_lat,shape_pt_lon,shape_pt_sequence\nS,0,0,1\nS,0,0.001,2\n')
            out.writestr('stop_times.txt', 'trip_id,stop_id,stop_sequence,arrival_time,departure_time\nt,A,1,08:00:00,08:00:00\nt,B,2,08:02:00,08:02:00\n')
            out.writestr('frequencies.txt', 'trip_id,start_time,end_time,headway_secs\nt,08:00:00,09:00:00,600\nt,08:00:00,09:00:00,0\n')
        with zipfile.ZipFile(raw) as source:
            result = build(source, {'A': (0, 0), 'B': (0, .001)}, 'abc')
        self.assertNotIn('t', result['frequencies'])


if __name__ == '__main__':
    unittest.main()
