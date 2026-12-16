"""Krajské agregace grafu z úplných M 3 + R 43; žádné školní řádky ve výstupu.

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

    def blank(name):
        return {'name': name, 'bands': [dict(label=label, n=0, under15=0, now=0, nov=0) for label in LABELS],
                'under15': dict(schools=0, publicSchools=0, pupils=0, s3=0, s45=0, apNow=0, apNov=0, zeroSchools=0, zeroWithApNow=0)}
    result = {'CZ': blank('Celá ČR'), **{k: blank(name) for k, name in KRAJE.items()}}
    for red, s in schools.items():
        hours, avg, zero = model['phamax'](s)
        pupils = sum(c['p'] for c in s['classes'])
        index = next(j for j, limit in enumerate(LIMITS) if pupils <= limit)
        for key in ['CZ', meta[red][0]]:
            b = result[key]['bands'][index]
            b['n'] += 1
            b['under15'] += int(zero)
            b['now'] += s['ap_now']
            b['nov'] += hours / 32
            if zero:
                u = result[key]['under15']
                u['schools'] += 1
                u['publicSchools'] += int(meta[red][1] in ('1', '2', '7'))
                u['pupils'] += pupils
                u['s3'] += s['po'][3]
                u['s45'] += s['po'][4] + s['po'][5]
                u['apNow'] += s['ap_now']
                u['apNov'] += hours / 32
                u['zeroSchools'] += int(hours == 0)
                u['zeroWithApNow'] += int(hours == 0 and s['ap_now'] > 0)
    # Zachováme přesnost agregací; nezaokrouhlujeme každou školu zvlášť.
    for region in result.values():
        for b in region['bands']:
            b['now'], b['nov'] = round(b['now'], 8), round(b['nov'], 8)
        for key in ['apNow', 'apNov']:
            region['under15'][key] = round(region['under15'][key], 8)
    return result


if __name__ == '__main__':
    data = build(Path(sys.argv[1]))
    Path(sys.argv[2]).write_text('/* Generováno skripty/kraje.py z M 3 + R 43 k 30. 9. 2025.\n'
                               '   Jen součty ČR a 14 krajů; úvazky požadované 2025 vs. model RIA bez HN, češtiny a družiny.\n'
                               '   Žádné údaje za jednotlivé školy. Ručně neupravovat. */\n'
                               'const SIZE_REGIONS = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n')
    print('Vytvořeno:', len(data)-1, 'krajů,', sum(b['n'] for b in data['CZ']['bands']), 'škol.')
