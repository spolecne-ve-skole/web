"""Čísla pro stránku „My, děti“: děti s asistentem v běžných třídách ZŠ vs. speciální školy a třídy.

Zdroj: MŠMT, výkonové výkazy M 3 (k 30. 9. 2026) a R 13 (asistenti, za ředitelství).
Kapacity: Rejstřík škol a školských zařízení (RSSZ-cela-CR.jsonld, NKOD), nejvyšší povolený počet žáků ZŠ.
Použití: python3 deti.py <adresář s CSV z M03_2026.xlsx a R13_2026.xlsx> <RSSZ-cela-CR.jsonld> > ../web/deti-data.js
Potřebné listy: v0326t, v0326a_2, v0326a_3, v0326a_4, v0326_43, v1326_3.
"""
import csv, re, sys, json
from collections import defaultdict, Counter

D = sys.argv[1]
RSSZ = sys.argv[2]
def rd(n): return list(csv.DictReader(open(f'{D}/{n}.csv')))
I = lambda x: int(float(x or 0))
F = lambda x: float(x or 0)

KRAJE = {
    'CZ010': 'Praha', 'CZ020': 'Středočeský', 'CZ031': 'Jihočeský', 'CZ032': 'Plzeňský',
    'CZ041': 'Karlovarský', 'CZ042': 'Ústecký', 'CZ051': 'Liberecký', 'CZ052': 'Královéhradecký',
    'CZ053': 'Pardubický', 'CZ063': 'Vysočina', 'CZ064': 'Jihomoravský', 'CZ071': 'Olomoucký',
    'CZ072': 'Zlínský', 'CZ080': 'Moravskoslezský',
}
def kraj(v): return v[:5]

# --- třídy (oddíl X): R2 1 = běžná, 2 = speciální (§ 16 odst. 9), 3 = DD/VÚ/DgÚ
cls = defaultdict(lambda: {'p': 0})
for r in rd('v0326t'):
    if r['ZRUS'] != 'N' or I(r['R3']) == 0: continue  # stejný výběr obsazených tříd jako v kalkulačce
    c = cls[(r['IZO'], r['P_IZO'], r['R1'])]
    c['p'] += I(r['R3']); c['r2'] = r['R2']; c['sp'] = r['SP_SKOLY']
    c['kraj'] = kraj(r['VUSC']); c['izo'] = r['IZO']; c['okres'] = r['VUSC']; c['obec'] = r['ZUJ']

K = {k: Counter() for k in KRAJE}
tot = Counter()
okresy_all, okresy_spec = set(), set()
obce_bezne, obce_spec = set(), set()
spec_sizes = []
spec_schools, mixed_schools, bezne_schools = set(), set(), set()
for c in cls.values():
    k = K[c['kraj']]
    okresy_all.add(c['okres'])
    if c['r2'] == '1':
        k['bezne_tridy'] += 1; k['bezne_zaci'] += c['p']; bezne_schools.add(c['izo']); obce_bezne.add(c['obec'])
    elif c['r2'] == '2':
        k['spec_tridy'] += 1; k['spec_zaci'] += c['p']; spec_sizes.append(c['p'])
        okresy_spec.add(c['okres']); obce_spec.add(c['obec'])
        if c['sp'] == 'Z': spec_schools.add(c['izo']); k['_zs'] += 0
        else: mixed_schools.add(c['izo'])
for c in cls.values():
    if c['r2'] == '2':
        K[c['kraj']]['spec_tridy_ve_specialnich' if c['sp'] == 'Z' else 'spec_tridy_v_beznych'] += 1
skoly_kraj = defaultdict(set); skoly_mix_kraj = defaultdict(set)
for c in cls.values():
    if c['r2'] == '2':
        (skoly_kraj if c['sp'] == 'Z' else skoly_mix_kraj)[c['kraj']].add(c['izo'])
for kk in KRAJE:
    K[kk]['spec_skoly'] = len(skoly_kraj[kk]); K[kk]['bezne_skoly_se_spec_tridou'] = len(skoly_mix_kraj[kk])

# --- PO podle stupňů (oddíl IV), jen běžné školy (speciální školy oddíl III a IV nevyplňují za běžné třídy)
po = [0] * 6
for r in rd('v0326a_2'):
    if r['sp_skoly'] != 'B': continue
    for s in range(1, 6):
        v = I(r[f'R040{s}2']); po[s] += v; K[kraj(r['vusc'])][f'po{s}'] += v

# --- doporučení asistenta (příloha R 43): běžné třídy (TT = B), škola (7. znak A)
ap_rec = Counter(); ap_fte_rec = 0.0; ap_fte_fn = 0.0; ap_schools = set()
for r in rd('v0326_43'):
    if 'sistent' not in r['NAZEV_PO'] or r['TT'] != 'B' or r['KOD_NFN'][6] not in 'Aa': continue
    n = I(r['pocet']); h = F(re.search(r'úvazek ([\d,]+)', r['NAZEV_PO']).group(1).replace(',', '.'))
    st = int(r['KOD_NFN'][:2])
    ap_rec[st] += n; K[kraj(r['VUSC'])]['deti_s_ap'] += n
    ap_fte_rec += n * h / 40
    if r['FN'] == '1': ap_fte_fn += n * h / 40
    if n: ap_schools.add(r['IZO'])

# --- žáci ve speciálních třídách podle druhu postižení (oddíl VIII), v běžných třídách (oddíl IX)
ROWS = [('0801', 'mentální postižení'), ('0810', 'více vad'), ('0808', 'závažné vady řeči'),
        ('0815', 'autismus'), ('0812a', 'závažné poruchy učení'), ('0814a', 'závažné poruchy chování'),
        ('0804', 'sluchové postižení'), ('0806', 'zrakové postižení'), ('0809', 'tělesné postižení')]
A3 = rd('v0326a_3'); A4 = rd('v0326a_4')
druh = []
for row, name in ROWS:
    spec = sum(I(r[f'R{row}3']) + I(r[f'R{row}5']) for r in A3)
    bez = sum(I(r[f'R09{row[2:]}11']) + I(r[f'R09{row[2:]}14']) for r in A4)
    druh.append({'druh': name, 'specialni': spec, 'bezne': bez})
spec_druh_celkem = sum(I(r['R08183']) + I(r['R08185']) for r in A3)
bez_druh_celkem = sum(I(r['R091811']) + I(r['R091814']) for r in A4)

# --- asistenti pedagoga v ZŠ (R 13, oddíl XIV, ř. 1401d): osoby, úvazky, z toho úvazky ve speciálních třídách
R13 = rd('v1326_3')
ap_osoby = sum(F(r['R1401D2']) for r in R13)
ap_fte = sum(F(r['R1401D4']) for r in R13)
ap_fte_spec = sum(F(r['R1401D6']) for r in R13)
for r in R13:
    K[kraj(r['VUSC'])]['ap_osoby'] += F(r['R1401D2'])
    K[kraj(r['VUSC'])]['ap_fte_spec'] += F(r['R1401D6'])

for kk in KRAJE:
    for f in ('ap_osoby', 'ap_fte_spec'): K[kk][f] = round(K[kk][f], 1)

# --- kapacity z rejstříku: ZŠ (druh B00), měrná jednotka 01 = žáci. Porovnáváme jen speciální školy
# (všechny třídy speciální), u běžných škol se speciální třídou kapacita speciální třídy zvlášť není.
rssz = json.load(open(RSSZ))
cap = {}
for r in rssz['list']:
    for s in r.get('skolyAZarizeni', []):
        if s['druh'] == 'B00':
            cap[s['izo']] = sum(k['nejvyssiPovolenyPocet'] for k in s.get('kapacity') or [] if k['mernaJednotka'] == '01')
pup_izo = Counter(); kraj_izo = {}
for c in cls.values():
    pup_izo[c['izo']] += c['p']; kraj_izo[c['izo']] = c['kraj']
cap_spec = cap_zaci = cap_volno = 0; cap_chybi = 0; fills = []
for izo in spec_schools:
    if izo not in cap: cap_chybi += 1; continue
    k = K[kraj_izo[izo]]
    k['kap_spec'] += cap[izo]; k['kap_spec_zaci'] += pup_izo[izo]; k['kap_spec_volno'] += max(0, cap[izo] - pup_izo[izo])
    cap_spec += cap[izo]; cap_zaci += pup_izo[izo]; cap_volno += max(0, cap[izo] - pup_izo[izo])
    if cap[izo]: fills.append(pup_izo[izo] / cap[izo])
bez_cap = sum(cap[i] for i in bezne_schools if i in cap); bez_zaci = sum(pup_izo[i] for i in bezne_schools if i in cap)

spec_tridy = len(spec_sizes); spec_zaci = sum(spec_sizes)
out = {
    'stav': '30. 9. 2026',
    'bezne': {
        'zaci': sum(K[k]['bezne_zaci'] for k in KRAJE), 'tridy': sum(K[k]['bezne_tridy'] for k in KRAJE),
        'skoly': len(bezne_schools), 'obce': len(obce_bezne),
        'po': po[1:], 'po_celkem': sum(po),
    },
    'asistent': {
        'deti': sum(ap_rec.values()), 'deti_podle_stupne': {str(k): v for k, v in sorted(ap_rec.items())},
        'skoly': len(ap_schools),
        'uvazky_doporucene': round(ap_fte_rec), 'uvazky_financovane': round(ap_fte_fn),
        'osoby_zs': round(ap_osoby), 'uvazky_zs': round(ap_fte), 'uvazky_spec_tridy': round(ap_fte_spec),
    },
    'specialni': {
        'skoly': len(spec_schools), 'bezne_skoly_se_spec_tridou': len(mixed_schools),
        'tridy': spec_tridy, 'zaci': spec_zaci, 'prumer_trida': round(spec_zaci / spec_tridy, 1),
        'tridy_do_6': sum(1 for p in spec_sizes if p <= 6),
        'velikost_trid': sorted(Counter(min(p, 15) for p in spec_sizes).items()),
        'obce_se_spec': len(obce_spec),
        'tridy_ve_specialnich_skolach': sum(K[k]['spec_tridy_ve_specialnich'] for k in KRAJE),
        'zaci_podle_druhu_celkem': spec_druh_celkem,
    },
    'kapacita': {
        'rejstrik_ke_dni': rssz['datumVystupu'],
        'spec_kapacita': cap_spec, 'spec_zaci': cap_zaci, 'spec_volno': cap_volno, 'spec_bez_udaje': cap_chybi,
        'spec_skol_nad_90': sum(1 for f in fills if f >= .9), 'spec_skol_pod_70': sum(1 for f in fills if f < .7),
        'bezne_kapacita': bez_cap, 'bezne_zaci': bez_zaci,
    },
    'bezne_zp_podle_druhu_celkem': bez_druh_celkem,
    'druh': druh,
    'kraje': [{'kod': k, 'nazev': n, **{f: K[k][f] for f in (
        'bezne_zaci', 'bezne_tridy', 'deti_s_ap', 'po3', 'spec_skoly', 'bezne_skoly_se_spec_tridou',
        'spec_tridy', 'spec_zaci', 'ap_osoby', 'ap_fte_spec', 'kap_spec', 'kap_spec_zaci', 'kap_spec_volno')}} for k, n in KRAJE.items()],
}
print('// Vygenerováno skriptem skripty/deti.py z výkazů MŠMT M 3 a R 13 (stav k 30. 9. 2026). Neupravovat ručně.')
print('const DETI = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';')
