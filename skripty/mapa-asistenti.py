"""Dopady školní složky novely pod průměrem 15. Jen bezpečně publikovatelné údaje.

python3 skripty/mapa-asistenti.py slozka_csv web/mapa-skol-data.json web/mapa-asistenti-data.json
"""
import csv
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

MIN = 3   # práh jen pro počet dětí se 4./5. stupněm (jako MIN_S45 v skoly_js.py); dnešní hodiny AP se zveřejňují bez prahu


def build(directory, map_path):
    sites = json.loads(Path(map_path).read_text())['sites']
    groups = defaultdict(list)
    for site in sites:
        if site['regular'] and site['under15'] and site['pupils']:
            groups[site['red']].append(site)
    support, measures, hours = Counter(), Counter(), Counter()
    with open(Path(directory) / 'v0325a_2.csv') as source:
        for row in csv.DictReader(source):
            support[row['RED_IZO']] += int(row['R04042'] or 0) + int(row['R04052'] or 0)
    with open(Path(directory) / 'v0325_43.csv') as source:
        for row in csv.DictReader(source):
            if ('sistent' not in row['NAZEV_PO'] or row['KOD_NFN'][6] not in 'Aa'
                    or row['FN'] != '1' or row['TT'] != 'B'):
                continue
            fraction = float(re.search(r'úvazek ([\d,]+)', row['NAZEV_PO']).group(1).replace(',', '.')) / 40
            red, count = row['RED_IZO'], int(row['pocet'])
            measures[red] += count
            hours[red] += count * fraction * 36
    schools = {red: {
        'nowHours': round(hours[red], 1),
        'proposedHours': support[red] * 24 if support[red] >= MIN else None,
    } for red in groups}
    totals = {}
    regions = sorted({site['region'] for group in groups.values() for site in group})
    for scope in ('all', 'public'):
        totals[scope] = {}
        for region in ['CZ', *regions]:
            chosen = {red: group for red, group in groups.items()
                      if (scope == 'all' or group[0]['public'])
                      and (region == 'CZ' or group[0]['region'] == region)}
            totals[scope][region] = {
                'schools': len(chosen), 'sites': sum(len(g) for g in chosen.values()),
                'pupils': sum(s['pupils'] for g in chosen.values() for s in g),
                'nowHours': round(sum(hours[red] for red in chosen), 1),
                'proposedHours': sum(support[red] * 24 for red in chosen),
            }
    return {
        'pupilsDate': '2025-09-30', 'privacyThreshold': MIN,
        'suppressedProposedRange': [0, (MIN - 1) * 24],
        'method': 'Ředitelství běžných ZŠ pod průměrem 15. Školní složka bez samostatné družiny. Dnes: požadované financování AP, FN=1, TT=B, školní kód NFN A, úvazek × 36 hodin přímé práce. Návrh: 24 hodin za žáka se 4./5. stupněm, ostatní školní složky pod 15 nulové. Dnešní hodiny AP se zveřejňují bez prahu. Nová hodnota je null pod prahem 3 dětí se 4./5. stupněm podpory, včetně skutečné nuly. Z null se neodvozuje konkrétní počet. Rozmezí 0–48 je stejné pro všechny skryté nové hodnoty a nepoužívá jejich skutečný počet. Součty jsou nezávislé agregace celé oblasti a zahrnují i skryté školní hodnoty. Jednotka: přímé hodiny týdně. Nejde o počet osob ani úvazků.',
        'sources': {
            'data': 'https://dsia.msmt.cz/vystupy/region/data/M03_2025.xlsx',
            'proposal': 'https://www.psp.cz/sqw/historie.sqw?o=10&t=354',
        },
        'schools': schools, 'totals': totals,
    }


if __name__ == '__main__':
    result = build(sys.argv[1], sys.argv[2])
    Path(sys.argv[3]).write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(json.dumps(result['totals']['all']['CZ'], ensure_ascii=False))
