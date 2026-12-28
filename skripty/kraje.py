"""Krajské agregace grafu z M 3 + Z 2 + R 43; žádné školní řádky ve výstupu.

Použití: python3 skripty/kraje.py data/csv web/kraje-data.js
Model coef/phamax přebíráme ze skoly.py, stejně jako kontrola kalkulačky.
"""
import ast
import csv
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

KRAJE = {
    'CZ010': 'Hlavní město Praha', 'CZ020': 'Středočeský kraj',
    'CZ031': 'Jihočeský kraj', 'CZ032': 'Plzeňský kraj',
    'CZ041': 'Karlovarský kraj', 'CZ042': 'Ústecký kraj',
    'CZ051': 'Liberecký kraj', 'CZ052': 'Královéhradecký kraj',
    'CZ053': 'Pardubický kraj', 'CZ063': 'Kraj Vysočina',
    'CZ064': 'Jihomoravský kraj', 'CZ071': 'Olomoucký kraj',
    'CZ072': 'Zlínský kraj', 'CZ080': 'Moravskoslezský kraj',
}
LABELS = ['do 50 žáků', '51–100', '101–200', '201–350', '351–500', 'nad 500']
LIMITS = [50, 100, 200, 350, 500, float('inf')]


def build(directory):
    def rd(name):
        with (directory / (name + '.csv')).open() as f:
            yield from csv.DictReader(f)

    # Funkce modelu bez provedení skriptu skoly.py a zápisu jeho dalších výstupů.
    module = ast.parse(Path(__file__).with_name('skoly.py').read_text())
    functions = ast.Module(body=[n for n in module.body if isinstance(n, ast.FunctionDef) and n.name in ('coef', 'phamax')], type_ignores=[])
    model = {}
    exec(compile(functions, 'skoly.py', 'exec'), model)
    integer = lambda v: int(float(v or 0))
    classes = defaultdict(lambda: defaultdict(int))
    meta = {}
    for r in rd('v0325t'):
        if r['SP_SKOLY'] != 'B' or r['ZRUS'] == 'A':
            continue
        red, kraj = r['RED_IZO'], r['VUSC'][:5]
        assert kraj in KRAJE, kraj
        if red in meta:
            assert meta[red][0] == kraj, (red, 'více krajů')
        meta[red] = (kraj, r['ZRIZ'])
        if r['R2'] != '1' or integer(r['R3']) == 0:
            continue
        grade = 10 if r['R2b'] == 'A' else integer(r['R2b'])
        classes[(red, r['R1'])][grade] += integer(r['R3'])
    schools = defaultdict(lambda: {'classes': [], 'po': [0]*6, 'ap_now': 0})
    for (red, _), grades in classes.items():
        main = sorted(grades, key=lambda g: (-grades[g], g))[0]
        schools[red]['classes'].append({'g': main, 'p': sum(grades.values()), 'g1': grades.get(1, 0)})
    po_seen = set()
    for r in rd('v0325a_2'):
        red = r['RED_IZO']
        if red in schools:
            po_seen.add(red)
            for stage in range(1, 6):
                schools[red]['po'][stage] += integer(r[f'R040{stage}2'])
    assert po_seen == set(schools), 'Chybí výkaz PO'
    for r in rd('v0325_43'):
        if r['RED_IZO'] not in schools or 'sistent' not in r['NAZEV_PO'] or r['KOD_NFN'][6] not in 'Aa' or r['FN'] != '1' or r['TT'] != 'B':
            continue
        h = float(re.search(r'úvazek ([\d,]+)', r['NAZEV_PO']).group(1).replace(',', '.'))
        schools[r['RED_IZO']]['ap_now'] += integer(r['pocet']) * h / 40

    # PO vykázaná školou již mohou zahrnovat služby družiny stejné právnické osoby.
    # Přidáváme pouze samostatná PO družiny (kód B), nikoli další odhad téže práce.
    club_now = defaultdict(float)
    for r in rd('v0225_43'):
        if (r['RED_IZO'] not in schools or r['TYP'] != 'G21'
                or 'sistent' not in r['NAZEV_PO'] or r['KOD_NFN'][6] != 'B'
                or r['FN'] != '1' or r['TT'] != 'B'):
            continue
        h = float(re.search(r'(?:úvazek|úv\.) ([\d,]+)', r['NAZEV_PO']).group(1).replace(',', '.'))
        club_now[r['RED_IZO']] += integer(r['POCET']) * h / 40

    club_pupils = defaultdict(int)
    seen = set()
    for r in rd('_v0225'):
        if r['TYP'] != 'G21' or r['ZRUS'] != 'N':
            continue
        key = (r['IZO'], r['P_IZO'])
        assert key not in seen, ('Duplicitní pracoviště družiny', key)
        seen.add(key)
        assert r['R04044'] != '' and r['R04054'] != '', ('Chybí PO družiny', key)
        if r['RED_IZO'] in schools:
            club_pupils[r['RED_IZO']] += integer(r['R04044']) + integer(r['R04054'])

    def blank(name):
        return {'name': name, 'bands': [dict(label=label, n=0, under15=0, now=0, nov=0,
                                           schoolNow=0, schoolNov=0, clubNow=0, clubNov=0) for label in LABELS],
                'under15_2026': dict(schools=0, pupils=0, s3=0, apNow=0, apNov=0, zeroWithApNow=0)}
    result = {'CZ': blank('Celá ČR'), **{k: blank(name) for k, name in KRAJE.items()}}
    for red, s in schools.items():
        hours, avg, zero = model['phamax'](s)
        pupils = sum(c['p'] for c in s['classes'])
        index = next(j for j, limit in enumerate(LIMITS) if pupils <= limit)
        for key in ['CZ', meta[red][0]]:
            b = result[key]['bands'][index]
            b['n'] += 1
            b['under15'] += int(zero)
            b['schoolNow'] += s['ap_now']
            b['schoolNov'] += hours / 32
            b['clubNow'] += club_now[red]
            b['clubNov'] += club_pupils[red] * 8 / 32
            b['now'] += s['ap_now'] + club_now[red]
            b['nov'] += hours / 32 + club_pupils[red] * 8 / 32
    # Samostatná část pouze za školy. Základ je stejný jako v kalkulačce.
    rows = json.loads((directory.parent / 'skoly_rows.json').read_text())
    if not rows or any(row['year'] != 2026 for row in rows):
        raise ValueError('Chybí profily pro rok 2026')
    for row in rows:
        if not row['zero']:
            continue
        for key in ['CZ', row['meta'][2]]:
            u = result[key]['under15_2026']
            u['schools'] += 1
            u['pupils'] += row['pupils']
            u['s3'] += row['po3']
            u['apNow'] += row['now']
            u['apNov'] += row['ph']
            u['zeroWithApNow'] += int(row['ph'] == 0 and row['now'] > 0)
    # Zachováme přesnost agregací; nezaokrouhlujeme každou školu zvlášť.
    for region in result.values():
        for b in region['bands']:
            for key in ['now', 'nov', 'schoolNow', 'schoolNov', 'clubNow', 'clubNov']:
                b[key] = round(b[key], 8)
        for key in ['apNow', 'apNov']:
            region['under15_2026'][key] = round(region['under15_2026'][key], 8)
    return result


if __name__ == '__main__':
    data = build(Path(sys.argv[1]))
    Path(sys.argv[2]).write_text('/* Generováno skripty/kraje.py z M 3 (30. 9.) + Z 2 (31. 10.) + R 43, rok 2025.\n'
                               '   Graf včetně družin. Karty pod 15 pouze za školy z M 3 a R 13 k 30. 9. 2026. Bez HN a češtiny.\n'
                               '   Žádné údaje za jednotlivé školy. Ručně neupravovat. */\n'
                               'const SIZE_REGIONS = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n')
    print('Vytvořeno:', len(data)-1, 'krajů,', sum(b['n'] for b in data['CZ']['bands']), 'škol.')
