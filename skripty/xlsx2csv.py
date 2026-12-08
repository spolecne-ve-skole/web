"""Minimal stdlib XLSX -> CSV (one CSV per sheet). Usage: xlsx2csv.py file.xlsx outdir [sheetname ...]"""
import sys, zipfile, csv, re, os
import xml.etree.ElementTree as ET
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
path, out = sys.argv[1], sys.argv[2]
want = set(sys.argv[3:])
os.makedirs(out, exist_ok=True)
z = zipfile.ZipFile(path)
shared = []
if 'xl/sharedStrings.xml' in z.namelist():
    for ev, el in ET.iterparse(z.open('xl/sharedStrings.xml')):
        if el.tag.endswith('}si'):
            shared.append(''.join(t.text or '' for t in el.iter() if t.tag.endswith('}t')))
            el.clear()
wb = ET.parse(z.open('xl/workbook.xml')).getroot()
rels = ET.parse(z.open('xl/_rels/workbook.xml.rels')).getroot()
rmap = {r.get('Id'): r.get('Target') for r in rels}
def colidx(ref):
    letters = re.match(r'[A-Z]+', ref).group(0); n = 0
    for ch in letters: n = n * 26 + ord(ch) - 64
    return n - 1
for sh in wb.find('m:sheets', NS):
    name = sh.get('name')
    if want and name not in want: continue
    target = rmap[sh.get('{%s}id' % NS['r'])].lstrip('/')
    if not target.startswith('xl/'): target = 'xl/' + target
    with open(os.path.join(out, name + '.csv'), 'w', newline='') as f:
        w = csv.writer(f); n = 0
        for ev, el in ET.iterparse(z.open(target)):
            if el.tag.endswith('}row'):
                row = []
                for c in el:
                    if not c.tag.endswith('}c'): continue
                    i = colidx(c.get('r')); v = c.find('m:v', NS); t = c.get('t')
                    if t == 'inlineStr':
                        val = ''.join(x.text or '' for x in c.iter() if x.tag.endswith('}t'))
                    elif v is None: val = ''
                    elif t == 's': val = shared[int(v.text)]
                    else: val = v.text
                    while len(row) < i: row.append('')
                    row.append(val)
                w.writerow(row); n += 1; el.clear()
    print(name, n, 'rows')
