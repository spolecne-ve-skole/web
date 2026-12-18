"""Vytvoří web/skoly.js z veřejných výkazů MŠMT.
Údaje o dětech s PO a o asistentech se zveřejňují jen od prahu MIN (včetně nuly pod prahem nic),
aby u malé školy nešlo poznat konkrétní dítě. Od 18. 12. 2026 je práh vypnutý (MIN = 0), protože MŠMT
stejná data zveřejňuje bez prahu. Výjimka: počet žáků se 4./5. stupněm PO (MIN_S45 = 3), protože jedno číslo
v malé škole prozradí konkrétní dítě. Plné zapnutí: MIN = 5."""
import csv, json, sys, re
from collections import defaultdict
MIN = 0   # práh vypnut; dřív 5 (pod prahem se nezveřejnilo nic, ani nula)
MIN_S45 = 3   # počet dětí se 4./5. stupněm PO zůstává chráněn prahem
D, OUT, TYPY = sys.argv[1], sys.argv[2], sys.argv[3]
RSSZ = sys.argv[4] if len(sys.argv) > 4 else None   # rejstřík škol: název školy podle RED_IZO

def nazev(n):
    # „Základní škola a Mateřská škola Dolní Lhota, okres Blansko, příspěvková organizace“ → bez okresu a právní formy
    n = re.sub(r',\s*okres [^,]+', '', n)
    n = re.sub(r',?\s*(příspěvková organizace|p\. ?o\.|školská právnická osoba|z\. ?ú\.|o\. ?p\. ?s\.|spol\. s r\. ?o\.|s\. ?r\. ?o\.)\s*$', '', n, flags=re.I)
    n = re.sub(r'základní škola', 'ZŠ', n, flags=re.I)
    n = re.sub(r'mateřská škola', 'MŠ', n, flags=re.I)
    return n.strip(' ,')
NAZVY = {}
if RSSZ:
    NAZVY = {r['redIzo']: nazev(r.get('uplnyNazev') or '') for r in json.load(open(RSSZ))['list']}
KRAJ = {'CZ010':'Praha','CZ020':'Středočeský','CZ031':'Jihočeský','CZ032':'Plzeňský','CZ041':'Karlovarský','CZ042':'Ústecký',
        'CZ051':'Liberecký','CZ052':'Královéhradecký','CZ053':'Pardubický','CZ063':'Vysočina','CZ064':'Jihomoravský',
        'CZ071':'Olomoucký','CZ072':'Zlínský','CZ080':'Moravskoslezský'}
cls = defaultdict(lambda: defaultdict(int)); meta = {}
for r in csv.DictReader(open(f'{D}/v0325t.csv')):
    if r['SP_SKOLY'] != 'B' or r['ZRUS'] == 'A': continue
    meta.setdefault(r['RED_IZO'], (r['MISTO'], r['ULICE'], KRAJ.get(r['VUSC'][:5], '')))
    if r['R2'] != '1' or int(r['R3'] or 0) == 0: continue
    g = 10 if r['R2b'] == 'A' else int(r['R2b'])
    cls[(r['RED_IZO'], r['R1'])][g] += int(r['R3'])
agg = defaultdict(lambda: [0]*7)  # c1 p1 c25 p25 c69 p69 c1_15
mixed1 = defaultdict(bool)   # má spojenou třídu na 1. stupni
for (red, _), gr in cls.items():
    tot = sum(gr.values()); main = sorted(gr.items(), key=lambda kv: (-kv[1], kv[0]))[0][0]
    if len(gr) > 1 and main <= 5: mixed1[red] = True
    a = agg[red]
    if main == 1: a[0] += 1; a[1] += tot; a[6] += gr.get(1, 0) >= 15
    elif main <= 5: a[2] += 1; a[3] += tot
    else: a[4] += 1; a[5] += tot
po = defaultdict(lambda: [0, 0])                     # žáci se 3. stupněm, se 4./5. stupněm (oddíl IV, běžné třídy)
for r in csv.DictReader(open(f'{D}/v0325a_2.csv')):
    po[r['RED_IZO']][0] += int(r['R04032'] or 0)
    po[r['RED_IZO']][1] += int(r['R04042'] or 0) + int(r['R04052'] or 0)
ap = defaultdict(lambda: [0, 0.0])                   # počet PO s asistentem, úvazky (R43, požadováno financování)
for r in csv.DictReader(open(f'{D}/v0325_43.csv')):
    if 'sistent' not in r['NAZEV_PO'] or r['KOD_NFN'][6] not in 'Aa' or r['FN'] != '1' or r['TT'] != 'B': continue
    h = float(re.search(r'úvazek ([\d,]+)', r['NAZEV_PO']).group(1).replace(',', '.'))
    ap[r['RED_IZO']][0] += int(r['pocet']); ap[r['RED_IZO']][1] += int(r['pocet']) * h / 40
def gate(v, n): return v if n >= MIN else None
# družina (Z 2-01 k 31. 10. 2025): žáci se 4./5. stupněm PO v družinách a samostatně vykázaná PO družiny (kód B)
club_pupils = {}
for r in csv.DictReader(open(f'{D}/_v0225.csv')):
    if r['TYP'] != 'G21' or r['ZRUS'] != 'N': continue
    club_pupils[r['RED_IZO']] = club_pupils.get(r['RED_IZO'], 0) + int(r['R04044'] or 0) + int(r['R04054'] or 0)
club_hours = defaultdict(float)
for r in csv.DictReader(open(f'{D}/v0225_43.csv')):
    if r['TYP'] != 'G21' or 'sistent' not in r['NAZEV_PO'] or r['KOD_NFN'][6] != 'B' or r['FN'] != '1' or r['TT'] != 'B': continue
    h = float(re.search(r'(?:úvazek|úv\.) ([\d,]+)', r['NAZEV_PO']).group(1).replace(',', '.'))
    club_hours[r['RED_IZO']] += int(r['POCET']) * h / 40 * 36
def club_gate(red):
    # škola bez družiny: přesná nula; družina s méně než MIN_S45 dětmi: skryto (i skutečná nula)
    if red not in club_pupils: return 0
    return club_pupils[red] if club_pupils[red] >= MIN_S45 else None
rows = []
for red, a in agg.items():
    s3, s45 = po[red]; napo, uv = ap[red]
    # skupina jako v skoly.py: A malotřídka, B jen 1. stupeň, C malá úplná (do 250), D 251–500, E nad 500, X jen 2. stupeň
    st1, st2 = a[0] + a[2] > 0, a[4] > 0; P = a[1] + a[3] + a[5]
    typ = ('A' if mixed1[red] else 'B') if not st2 else ('X' if not st1 else ('C' if P <= 250 else 'D' if P <= 500 else 'E'))
    rows.append([*meta[red], *a, gate(s3, s3), s45 if s45 >= MIN_S45 else None, gate(round(uv * 36), napo), typ, NAZVY.get(red, ''), club_gate(red), round(club_hours[red])])   # dnes: hodiny přímé práce (36 h/úvazek)
rows.sort(key=lambda x: (x[0], x[1]))
n = len(rows)
print('předvyplněno: 3. st.', sum(r[10] is not None for r in rows), '| 4./5. st.', sum(r[11] is not None for r in rows), '| dnes AP', sum(r[12] is not None for r in rows), 'z', n)
typy = json.load(open(TYPY))
with open(OUT, 'w') as f:
    f.write('/* Běžné základní školy: třídy a žáci v běžných třídách podle výkazu M 3 k 30. 9. 2025 (MŠMT, DSIA, CC BY 4.0).\n'
            '   Pole: obec, ulice, kraj, tříd 1. r., žáků 1. r., tříd 2.–5. r., žáků 2.–5. r., tříd 6.–9. r., žáků 6.–9. r., tříd 1. r. s aspoň 15 prvňáky,\n'
            '   žáků se 3. stupněm PO, žáků se 4./5. stupněm PO, dnešní hodiny přímé práce asistentů (R 43, požadováno financování, 36 h/úvazek), skupina (A–E, X),\n'
            '   název školy (rejstřík škol a školských zařízení, bez okresu a právní formy, ZŠ a MŠ zkráceně; prázdný, když v rejstříku chybí),\n'
            '   žáků se 4./5. stupněm PO v družině (Z 2-01 k 31. 10. 2025; 0 = škola nemá družinu, null = pod prahem), dnešní hodiny asistentů samostatně vykázané v družině (36 h/úvazek).\n'
            '   Počet dětí se 4./5. stupněm (ve škole i v družině) jen při aspoň 3 dětech, jinak null (i když je skutečnost nula), aby nešlo poznat konkrétní dítě.\n'
            '   Spojené třídy jsou zařazeny k ročníku, ze kterého je v nich nejvíc žáků (jako ve výkazu). */\n')
    f.write('const SKOLY = ' + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + ';\n')
    f.write('const TYPY = ' + json.dumps(typy, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(rows), 'škol')
