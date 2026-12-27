"""Profil běžných ZŠ k 30. září podle M 3 a R 13, výpočet PHAmax podle RIA k tisku 354.
Použití: python3 skripty/skoly.py data/csv 2026. Mezivýsledky obsahují malé počty, nepublikovat.
"""
import csv, sys, json, statistics as st
from collections import defaultdict, Counter
from pathlib import Path
D = Path(sys.argv[1])
year = int(sys.argv[2])
if year not in (2025, 2026):
    raise ValueError('Nepodporovaný rok')
yy = str(year)[-2:]
def rd(n):
    with (D / (n + '.csv')).open(encoding='utf-8-sig') as file:
        for record in csv.DictReader(file):
            r = {key.upper(): value for key, value in record.items()}
            if r['ROK'] != yy:
                raise ValueError(f'Nesouhlasí rok v {n}')
            if r['ZRUS'] == 'N':
                yield r

I = lambda x: int(float(x or 0))

# --- třídy (oddíl X): běžné třídy R2 == '1'
cls = defaultdict(lambda: defaultdict(int))   # (red, pracoviště, třída) -> {ročník: žáci}
meta = {}
for r in rd(f'v03{yy}t'):
    if r['SP_SKOLY'] != 'B': continue
    meta.setdefault(r['RED_IZO'], (r['MISTO'], r['ULICE'], r['VUSC'][:5]))
    if r['R2'] != '1': continue
    g = 10 if r['R2B'] == 'A' else I(r['R2B']); p = I(r['R3'])
    if p == 0: continue
    cls[(r['RED_IZO'], r['P_IZO'], r['R1'])][g] += p

school = defaultdict(lambda: {'classes': [], 'po': [0]*6, 'ap_now': 0.0})
for (red, site, name), grades in cls.items():
    tot = sum(grades.values())
    main = sorted(grades.items(), key=lambda kv: (-kv[1], kv[0]))[0][0]  # ročník s nejvíce žáky, při shodě nižší
    school[red]['classes'].append({'g': main, 'p': tot, 'g1': grades.get(1, 0), 'mixed': len(grades) > 1, 'grades': sorted(grades)})

# Ověření proti nezávislým součtům běžných tříd v oddílu III.
counts = defaultdict(Counter)
for r in rd(f'v03{yy}c_1'):
    if r['SP_SKOLY'] == 'B':
        counts[r['RED_IZO']].update(classes=int(r['R03012']), pupils=int(r['R03013']))
if {k for k, v in counts.items() if v['classes'] or v['pupils']} != set(school):
    raise ValueError('Neshoda škol v oddílech III a X')
po_seen = set()
for r in rd(f'v03{yy}a_2'):
    red = r['RED_IZO']
    if r['SP_SKOLY'] == 'B' and red in school:
        po_seen.add(red)
        for s in range(1, 6):
            school[red]['po'][s] += int(r[f'R040{s}2'])

# R 13, XIV: řádek 1401d obsahuje také první ročník (1401h). Družina je mimo ZŠ.
ap_seen = set()
for r in rd(f'v13{yy}_3'):
    red = r['RED_IZO']
    if red not in school: continue
    fte = round(float(r['R1401D4']) - float(r['R1401D6']), 2)
    if red in ap_seen or fte < 0:
        raise ValueError(f'Chybný řádek R 13 pro {red}')
    ap_seen.add(red)
    school[red]['ap_now'] = fte
if ap_seen != set(school) or po_seen != set(school):
    raise ValueError('Chybí údaje R 13 nebo M 3')

def coef(a):
    if a < 15: return 0
    if a <= 18: return .8
    if a <= 24: return 1.0
    if a <= 27: return 1.1
    return 1.2

def phamax(s, lift=False):
    C = s['classes']; n = len(C); P = sum(c['p'] for c in C)
    avg = P / n
    c25 = [c for c in C if 2 <= c['g'] <= 5]; c69 = [c for c in C if c['g'] >= 6]
    c1 = [c for c in C if c['g'] == 1]
    a25 = sum(c['p'] for c in c25) / len(c25) if c25 else 0
    a69 = sum(c['p'] for c in c69) / len(c69) if c69 else 0
    if lift: a25, a69 = max(a25, 15) if c25 else 0, max(a69, 15) if c69 else 0
    zero = (avg < 15) and not lift
    h_cls = 18 * sum(1 for c in c1 if c['g1'] >= 15) + 4.5 * coef(a25) * len(c25) + 1.5 * coef(a69) * len(c69)
    h3 = 5 * s['po'][3]; h45 = 24 * (s['po'][4] + s['po'][5])
    total = h45 + (0 if zero else h_cls + h3)
    return total, avg, zero

def grp(s):
    C = s['classes']
    c1 = [c for c in C if c['g'] == 1]; c25 = [c for c in C if 2 <= c['g'] <= 5]; c69 = [c for c in C if c['g'] >= 6]
    return dict(c1=len(c1), p1=sum(c['p'] for c in c1), c25=len(c25), p25=sum(c['p'] for c in c25), c69=len(c69), p69=sum(c['p'] for c in c69))

rows = []
for red, s in school.items():
    if not s['classes']: continue
    C = s['classes']; P = sum(c['p'] for c in C)
    if len(C) != counts[red]['classes'] or P != counts[red]['pupils']:
        raise ValueError(f'Nesedí počet žáků nebo tříd pro {red}')
    stages = {1 if c['g'] <= 5 else 2 for c in C}
    mixed1 = any(c['mixed'] and c['g'] <= 5 for c in C)
    if stages == {1}:
        typ = 'A_malotridka' if mixed1 else 'B_prvni_stupen'
    elif stages == {2}:
        typ = 'X_jen2stupen'
    else:
        typ = 'C_mala_uplna' if P <= 250 else ('D_stredni' if P <= 500 else 'E_velka')
    tot, avg, zero = phamax(s); tot_l, _, _ = phamax(s, lift=True)
    rows.append(dict(red=red, year=year, meta=meta[red], profile=grp(s), typ=typ, pupils=P, classes=len(C), avg=avg, zero=zero,
                     po3=s['po'][3], po45=s['po'][4] + s['po'][5], po2=s['po'][2],
                     ph=tot / 32, ph_lift=tot_l / 32, now=s['ap_now'], mixed=sum(c['mixed'] for c in C),
                     c1=sum(1 for c in C if c['g'] == 1), c1_15=sum(1 for c in C if c['g'] == 1 and c['g1'] >= 15)))

json.dump(rows, open(D.parent / f'skoly_rows.json', 'w'))
print('škol', len(rows), 'žáků', sum(r['pupils'] for r in rows), 'tříd', sum(r['classes'] for r in rows))
print('průměr < 15:', sum(r['zero'] for r in rows))
med = lambda xs: st.median(xs) if xs else 0
print(f"{'typ':16}{'škol':>6}{'žáků%':>7}{'medŽ':>6}{'medT':>5}{'medØ':>6}{'<15':>6}{'PO3/šk':>7}{'PO45/šk':>8}{'APdnes':>8}{'APnov':>7}{'APbez0':>7}{'změna':>7}")
TP = sum(r['pupils'] for r in rows)
for t in sorted({r['typ'] for r in rows}) + ['ALL']:
    g = [r for r in rows if t == 'ALL' or r['typ'] == t]
    now = sum(r['now'] for r in g); nov = sum(r['ph'] for r in g); nol = sum(r['ph_lift'] for r in g)
    print(f"{t:16}{len(g):6}{100*sum(r['pupils'] for r in g)/TP:7.1f}{med([r['pupils'] for r in g]):6.0f}{med([r['classes'] for r in g]):5.0f}{med([r['avg'] for r in g]):6.1f}{sum(r['zero'] for r in g):6}"
          f"{sum(r['po3'] for r in g)/len(g):7.2f}{sum(r['po45'] for r in g)/len(g):8.2f}{now:8.0f}{nov:7.0f}{nol:7.0f}{100*(nov-now)/now if now else 0:7.0f}%")

# --- typové školy (mediány po typech) pro předvolby kalkulačky
byred = {r['red']: r for r in rows}
types = {}
for t in ['A_malotridka', 'B_prvni_stupen', 'C_mala_uplna', 'D_stredni', 'E_velka']:
    reds = [r['red'] for r in rows if r['typ'] == t]
    gs = [grp(school[x]) for x in reds]
    prof = {k: round(st.median([g[k] for g in gs])) for k in gs[0]}
    g = [byred[x] for x in reds]
    prof.update(n=len(g), zero=sum(r['zero'] for r in g), pupils_med=round(st.median([r['pupils'] for r in g])),
                po3=round(sum(r['po3'] for r in g) / len(g)), po45=round(sum(r['po45'] for r in g) / len(g), 2),
                ap_now_mean=sum(r['now'] for r in g) / len(g),
                ap_now_med_h=round(st.median([r['now'] for r in g]) * 36, 2),   # medián dnešních hodin přímé práce (36 h/úvazek)
                ap_nov_mean=sum(r['ph'] for r in g) / len(g),
                ph0=sum(r['ph'] == 0 for r in g), ph0_now=sum(r['ph'] == 0 and r['now'] > 0 for r in g),
                pupils_sum=sum(r['pupils'] for r in g), po3_sum=sum(r['po3'] for r in g), po45_sum=sum(r['po45'] for r in g))
    types[t] = prof
json.dump(dict(year=year, types=types), open(D.parent / f'skoly_typy.json', 'w'), ensure_ascii=False, indent=1)
for t, p in types.items(): print(t, p)
