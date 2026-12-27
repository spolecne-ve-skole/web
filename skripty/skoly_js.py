"""Export profilů ze skoly.py. Škola ze září 2026 a oddělený odhad družiny z října 2025."""
import csv, json, sys, re
from pathlib import Path

MIN_S45 = 3
D, OUT, TYPY, RSSZ = map(Path, sys.argv[1:])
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
# družina (Z 2-01 k 31. 10. 2025): žáci se 4./5. stupněm PO v družinách
club_pupils = {}
for r in csv.DictReader(open(f'{D}/_v0225.csv')):
    if r['ROK'] != '25': raise ValueError('Nesouhlasí rok družiny')
    if r['TYP'] != 'G21' or r['ZRUS'] != 'N': continue
    club_pupils[r['RED_IZO']] = club_pupils.get(r['RED_IZO'], 0) + int(r['R04044'] or 0) + int(r['R04054'] or 0)
def protected(n):
    return n if n is not None and n >= MIN_S45 else None

profiles = json.loads((D.parent / 'skoly_rows.json').read_text())
groups = json.loads(TYPY.read_text())
if groups['year'] != 2026 or not profiles or any(r['year'] != 2026 for r in profiles):
    raise ValueError('Neúplná nebo neaktuální data školy')
rows = []
for r in profiles:
    red = r['red']
    city, street, region = r['meta']
    school = [r['profile'][k] for k in ('c1','p1','c25','p25','c69','p69')]
    # Družinu párujeme výhradně podle RED_IZO. Příznak odliší skrytý počet od chybějícího výkazu.
    rows.append([city, street, KRAJ[region], *school, r['c1_15'], r['po3'], protected(r['po45']),
                 round(r['now'] * 36, 2), r['typ'][0], NAZVY.get(red, ''),
                 protected(club_pupils.get(red)), red in club_pupils])
rows.sort(key=lambda x: (x[0], x[1]))
with OUT.open('w') as f:
    f.write("""/* MŠMT, DSIA, CC BY 4.0. Ředitelství běžných ZŠ k 30. 9. 2026 (M 3 a R 13).
   Obec, ulice, kraj, třídy a žáci 1., 2.–5., 6.–9. ročníku, první třídy s alespoň 15 prvňáky,
   PO3, PO4/5, přepočet úvazků ZŠ mimo speciální třídy na hodiny (36 h), skupina, zkrácený název,
   PO4/5 v družině a příznak dostupnosti výkazu družiny (Z 2-01 k 31. 10. 2025).
   PO4/5 pod 3 včetně nuly jsou null. Chybí-li výkaz družiny, je počet null a příznak false. */
""")
    for key, value in [('SKOLY', rows), ('TYPY', groups['types'])]:
        f.write('const ' + key + ' = ' + json.dumps(value, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(rows), 'ředitelství, z toho', sum(r[16] for r in rows), 's údajem o družině')
