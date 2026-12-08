"""Profil běžných ZŠ z výkazu M 3 (30. 9. 2025) + R43 a výpočet PHAmax podle RIA k tisku 354."""
import csv, re, sys, json, statistics as st
from collections import defaultdict, Counter
D = sys.argv[1]
def rd(n): return list(csv.DictReader(open(f'{D}/{n}.csv')))
I = lambda x: int(float(x or 0))

# --- třídy (oddíl X): běžné třídy R2 == '1'
cls = defaultdict(lambda: defaultdict(int))   # (red, třída) -> {ročník: žáci}
meta = {}
for r in rd('v0325t'):
    if r['SP_SKOLY'] != 'B': continue
    meta.setdefault(r['RED_IZO'], (r['MISTO'], r['ORG_SKOLY'], r['ZRIZ']))
    if r['R2'] != '1': continue
    g = 10 if r['R2b'] == 'A' else I(r['R2b']); p = I(r['R3'])
    if p == 0: continue
    cls[(r['RED_IZO'], r['R1'])][g] += p

school = defaultdict(lambda: {'classes': [], 'po': [0]*6, 'ap_now': 0.0})
for (red, name), grades in cls.items():
    tot = sum(grades.values())
    main = sorted(grades.items(), key=lambda kv: (-kv[1], kv[0]))[0][0]  # ročník s nejvíce žáky, při shodě nižší
    school[red]['classes'].append({'g': main, 'p': tot, 'g1': grades.get(1, 0), 'mixed': len(grades) > 1, 'grades': sorted(grades)})

for r in rd('v0325a_2'):
    if r['RED_IZO'] in school:
        for s in range(1, 6): school[r['RED_IZO']]['po'][s] += I(r[f'R040{s}2'])

for r in rd('v0325_43'):
    if 'sistent' not in r['NAZEV_PO'] or r['KOD_NFN'][6] not in 'Aa' or r['FN'] != '1' or r['TT'] != 'B': continue
    if r['RED_IZO'] not in school: continue
    h = float(re.search(r'úvazek ([\d,]+)', r['NAZEV_PO']).group(1).replace(',', '.'))
    school[r['RED_IZO']]['ap_now'] += I(r['pocet']) * h / 40   # úvazky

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

rows = []
for red, s in school.items():
    if not s['classes']: continue
    C = s['classes']; P = sum(c['p'] for c in C)
    org = meta[red][1]
    stages = {1 if c['g'] <= 5 else 2 for c in C}
    mixed1 = any(c['mixed'] and c['g'] <= 5 for c in C)
    if stages == {1}:
        typ = 'A_malotridka' if mixed1 else 'B_prvni_stupen'
    elif stages == {2}:
        typ = 'X_jen2stupen'
    else:
        typ = 'C_mala_uplna' if P <= 250 else ('D_stredni' if P <= 500 else 'E_velka')
    tot, avg, zero = phamax(s); tot_l, _, _ = phamax(s, lift=True)
    rows.append(dict(red=red, typ=typ, pupils=P, classes=len(C), avg=avg, zero=zero,
                     po3=s['po'][3], po45=s['po'][4] + s['po'][5], po2=s['po'][2],
                     ph=tot / 32, ph_lift=tot_l / 32, now=s['ap_now'], mixed=sum(c['mixed'] for c in C),
                     c1=sum(1 for c in C if c['g'] == 1), c1_15=sum(1 for c in C if c['g'] == 1 and c['g1'] >= 15)))

json.dump(rows, open(f'{D}/../skoly_rows.json', 'w'))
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
def grp(s):
    C = s['classes']
    c1 = [c for c in C if c['g'] == 1]; c25 = [c for c in C if 2 <= c['g'] <= 5]; c69 = [c for c in C if c['g'] >= 6]
    return dict(c1=len(c1), p1=sum(c['p'] for c in c1), c25=len(c25), p25=sum(c['p'] for c in c25), c69=len(c69), p69=sum(c['p'] for c in c69))
byred = {r['red']: r for r in rows}
types = {}
for t in ['A_malotridka', 'B_prvni_stupen', 'C_mala_uplna', 'D_stredni', 'E_velka']:
    reds = [r['red'] for r in rows if r['typ'] == t]
    gs = [grp(school[x]) for x in reds]
    prof = {k: round(st.median([g[k] for g in gs])) for k in gs[0]}
    g = [byred[x] for x in reds]
    prof.update(n=len(g), zero=sum(r['zero'] for r in g), pupils_med=round(st.median([r['pupils'] for r in g])),
                po3=round(sum(r['po3'] for r in g) / len(g)), po45=round(sum(r['po45'] for r in g) / len(g), 2),
                ap_now_mean=round(sum(r['now'] for r in g) / len(g), 2),
                ap_now_med_h=round(st.median([r['now'] for r in g]) * 36),   # medián dnešních hodin přímé práce (36 h/úvazek)
                ap_nov_mean=round(sum(r['ph'] for r in g) / len(g), 2),
                ph0=sum(r['ph'] == 0 for r in g), ph0_now=sum(r['ph'] == 0 and r['now'] > 0 for r in g),
                pupils_sum=sum(r['pupils'] for r in g), po3_sum=sum(r['po3'] for r in g), po45_sum=sum(r['po45'] for r in g))
    types[t] = prof
json.dump(types, open(f'{D}/../skoly_typy.json', 'w'), ensure_ascii=False, indent=1)
for t, p in types.items(): print(t, p)
