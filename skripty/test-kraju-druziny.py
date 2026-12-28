"""Kontrola rozdílných zdrojů financování a modelové podpory družiny."""
import csv
import json
import tempfile
import unittest
from pathlib import Path
from kraje import build


class Druziny(unittest.TestCase):
    def test_finance_and_participants(self):
        with tempfile.TemporaryDirectory() as tmp:
            d = Path(tmp) / 'csv'
            d.mkdir()
            (d.parent / 'skoly_rows.json').write_text(json.dumps([
                dict(year=2026, zero=True, meta=['', '', 'CZ064'], pupils=11,
                     po3=3, ph=0, now=1.25)
            ]))

            def write(name, rows):
                keys = list(dict.fromkeys(k for r in rows for k in r))
                with (d / (name + '.csv')).open('w') as f:
                    writer = csv.DictWriter(f, fieldnames=keys)
                    writer.writeheader()
                    writer.writerows(rows)

            write('v0325t', [dict(RED_IZO='1', SP_SKOLY='B', ZRUS='N', VUSC='CZ0643',
                                 ZRIZ='2', R2='1', R3='10', R2b='2', R1='A')])
            write('v0325a_2', [dict(RED_IZO='1', **{f'R040{i}2': '0' for i in range(1, 6)})])
            # Školní PO se již nezvyšuje odhadem práce v družině téhož subjektu.
            write('v0325_43', [dict(RED_IZO='1', NAZEV_PO='Asistent (úvazek 20 hod.)',
                                   KOD_NFN='03B501A20', FN='1', TT='B', pocet='1')])
            po = dict(RED_IZO='1', TYP='G21', NAZEV_PO='Asistent (úv. 10 hod.)',
                      KOD_NFN='03B501B10', FN='1', TT='B', POCET='1')
            write('v0225_43', [po, {**po, 'FN': '0'}, {**po, 'TYP': 'G22'},
                                {**po, 'RED_IZO': '999'}, {**po, 'TT': 'S'}])
            participant = dict(RED_IZO='1', TYP='G21', ZRUS='N', IZO='2', P_IZO='2',
                               R04044='2', R04054='1')
            rows = [participant, {**participant, 'P_IZO': '3', 'R04044': '1', 'R04054': '0'},
                    {**participant, 'TYP': 'G22'}, {**participant, 'ZRUS': 'A'},
                    {**participant, 'RED_IZO': '999', 'IZO': '9', 'P_IZO': '9'}]
            write('_v0225', rows)
            data = build(d)['CZ']
            band = data['bands'][0]
            self.assertEqual(band['schoolNow'], .5)
            self.assertEqual(band['clubNow'], .25)
            self.assertEqual(band['now'], .75)
            # Pod 15 žáků se družina nekrátí; 4 účastníci × 8 h / 32 = 1 úvazek.
            self.assertEqual(band['schoolNov'], 0)
            self.assertEqual(band['clubNov'], 1)
            self.assertEqual(band['nov'], 1)
            # Samostatná statistika nulové školní složky se družinou nezamění.
            self.assertEqual(data['under15_2026']['zeroWithApNow'], 1)
            write('_v0225', [participant, participant])
            with self.assertRaisesRegex(AssertionError, 'Duplicitní'):
                build(d)
            write('_v0225', [{**participant, 'R04044': ''}])
            with self.assertRaisesRegex(AssertionError, 'Chybí PO'):
                build(d)


if __name__ == '__main__':
    unittest.main()
