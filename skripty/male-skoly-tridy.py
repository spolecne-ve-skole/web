"""Celostátní přepočet žáků na zachované běžné třídy, bez místního přiřazení.

python3 skripty/male-skoly-tridy.py vstup/v0326t.csv web/male-skoly-tridy.json
"""
import csv
import json
import sys
from collections import defaultdict
from pathlib import Path


def build(path):
    schools = defaultdict(lambda: {'pupils': 0, 'classes': set(), 'public': False})
    with open(path) as source:
        for row in csv.DictReader(source):
            if row['ROK'] != '26':
                raise ValueError('Očekáván výkaz M 3 za rok 2026')
            pupils = int(row['R3'] or 0)
            if row['ZRUS'] == 'A' or row['SP_SKOLY'] != 'B' or row['R2'] != '1' or not pupils:
                continue
            school = schools[row['RED_IZO']]
            school['pupils'] += pupils
            school['classes'].add((row['IZO'], row['P_IZO'], row['R1']))
            school['public'] = row['ZRIZ'] in ('1', '2', '7')
    result = {
        'pupils_date': '2026-09-30',
        'source': 'https://dsia.msmt.cz/vystupy/region/data/M03_2026.xlsx',
        'method': 'Běžné třídy běžných ZŠ, nezrušené a s žáky. Třídu rozlišuje IZO, P_IZO, R1; spojené ročníky se počítají jednou. Uzavíráme celé RED_IZO s poměrem součtu žáků a tříd pod 15. Všichni jejich žáci přejdou do zachovaných tříd, žádné nové třídy nevzniknou. Vážený průměr je součet žáků / součet tříd. Nezohledňuje kapacity, vzdálenosti ani rozdělení ročníků; nejde o výsledek místního mapového přiřazení ani předpověď velikosti jednotlivých tříd.',
    }
    for scope in ('all', 'public'):
        chosen = [s for s in schools.values() if scope == 'all' or s['public']]
        kept = [s for s in chosen if s['pupils'] >= 15 * len(s['classes'])]
        pupils = sum(s['pupils'] for s in chosen)
        kept_pupils = sum(s['pupils'] for s in kept)
        classes = sum(len(s['classes']) for s in kept)
        result[scope] = {
            'pupils_total': pupils, 'classes_total': sum(len(s['classes']) for s in chosen),
            'closed_schools': len(chosen) - len(kept), 'transferred_pupils': pupils - kept_pupils,
            'remaining_classes': classes, 'remaining_pupils_before': kept_pupils,
            'average_before': kept_pupils / classes, 'average_after': pupils / classes,
        }
    return result


if __name__ == '__main__':
    Path(sys.argv[2]).write_text(json.dumps(build(sys.argv[1]), ensure_ascii=False, indent=2) + '\n')
