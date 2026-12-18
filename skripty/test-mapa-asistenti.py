"""Ochrana malých počtů dětí se 4./5. stupněm: různé skutečné počty pod prahem 3 mají stejný veřejný záznam nové hodnoty. Dnešní hodiny AP jsou bez prahu."""
import csv
import importlib.util
import json
from pathlib import Path
import tempfile

spec = importlib.util.spec_from_file_location('impact', Path(__file__).with_name('mapa-asistenti.py'))
impact = importlib.util.module_from_spec(spec)
spec.loader.exec_module(impact)
with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    (root/'map.json').write_text(json.dumps({'sites':[
        {'red':'private','regular':True,'under15':True,'pupils':20,'region':'CZ010','public':True},
        {'red':'known','regular':True,'under15':True,'pupils':80,'region':'CZ010','public':True},
    ]}))
    records=[]
    for count in range(3):
        with (root/'v0325a_2.csv').open('w') as f:
            w=csv.writer(f);w.writerow(['RED_IZO','R04042','R04052']);w.writerows([['private',count,0],['known',5,0]])
        with (root/'v0325_43.csv').open('w') as f:
            w=csv.writer(f);w.writerow(['RED_IZO','NAZEV_PO','KOD_NFN','FN','TT','pocet']);w.writerows([['private','asistent úvazek 40','000000A','1','B',count],['known','asistent úvazek 40','000000A','1','B',5]])
        result=impact.build(root,root/'map.json')
        records.append(result['schools']['private'])
        assert result['schools']['known']=={'nowHours':180.0,'proposedHours':120}
    assert all(r['proposedHours'] is None for r in records)
assert [r['nowHours'] for r in records]==[0.0,36.0,72.0]
print('Práh 3: počet dětí se 4./5. stupněm 0–2 se neprozradí; dnešní hodiny AP se ukazují bez prahu.')
