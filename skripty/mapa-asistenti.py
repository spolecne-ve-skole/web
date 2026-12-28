"""Dopady školní složky novely pod průměrem 15. Jen bezpečně publikovatelné údaje.

python3 skripty/mapa-asistenti.py skoly_rows.json web/mapa-skol-data.json web/mapa-asistenti-data.json
"""
import json
import sys
from collections import defaultdict
from pathlib import Path

MIN = 3   # práh jen pro počet dětí se 4./5. stupněm (jako MIN_S45 v skoly_js.py); dnešní hodiny AP se zveřejňují bez prahu


def build(rows_path, map_path):
    sites = json.loads(Path(map_path).read_text())['sites']
    groups = defaultdict(list)
    for site in sites:
        if site['regular'] and site['under15'] and site['pupils']:
            groups[site['red']].append(site)
    rows = json.loads(Path(rows_path).read_text())
    if not rows or any(row['year'] != 2026 for row in rows):
        raise ValueError('Chybí profily ze září 2026')
    small = {row['red']: row for row in rows if row['zero']}
    if set(small) != set(groups):
        raise ValueError('Neshoda mapy a kalkulačky pod hranicí 15')
    for red, group in groups.items():
        if sum(site['pupils'] for site in group) != small[red]['pupils']:
            raise ValueError('Neshoda počtu žáků')
    # Stejné profily a zaokrouhlení jako v kalkulačce. Nezveřejňovat samotné profily.
    support = {red: row['po45'] for red, row in small.items()}
    hours = {red: round(row['now'] * 36, 2) for red, row in small.items()}
    schools = {red: {
        'nowHours': hours[red],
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
                'nowHours': round(sum(hours[red] for red in chosen), 2),
                'proposedHours': sum(support[red] * 24 for red in chosen),
            }
    return {
        'pupilsDate': '2026-09-30', 'privacyThreshold': MIN,
        'suppressedProposedRange': [0, (MIN - 1) * 24],
        'method': 'Ředitelství běžných ZŠ pod průměrem 15. Školní složka bez samostatné družiny. Výchozí stav odhadujeme z úvazků AP v ZŠ podle R 13 (řádek 1401d, sloupec 4 minus 6) při 36 hodinách přímé práce týdně na úvazek. První ročník je již zahrnut. Návrh: 24 hodin za žáka se 4./5. stupněm, ostatní školní složky pod 15 nulové. Dnešní hodiny AP se zveřejňují bez prahu. Nová hodnota je null pod prahem 3 dětí se 4./5. stupněm podpory, včetně skutečné nuly. Z null se neodvozuje konkrétní počet. Rozmezí 0–48 je stejné pro všechny skryté nové hodnoty a nepoužívá jejich skutečný počet. Součty jsou nezávislé agregace celé oblasti a zahrnují i skryté školní hodnoty. Jednotka: přímé hodiny týdně. Nejde o počet osob ani úvazků.',
        'sources': {
            'data': 'https://dsia.msmt.cz/vystupy/region/data/M03_2026.xlsx',
            'staff': 'https://dsia.msmt.cz/vystupy/region/data/R13_2026.xlsx',
            'proposal': 'https://www.psp.cz/sqw/historie.sqw?o=10&t=354',
        },
        'schools': schools, 'totals': totals,
    }


if __name__ == '__main__':
    result = build(sys.argv[1], sys.argv[2])
    Path(sys.argv[3]).write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(json.dumps(result['totals']['all']['CZ'], ensure_ascii=False))
