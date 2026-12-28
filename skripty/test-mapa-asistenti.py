"""Ochrana malých počtů dětí se 4./5. stupněm: různé skutečné počty pod prahem 3 mají stejný veřejný záznam nové hodnoty. Dnešní hodiny AP jsou bez prahu."""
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
        rows = [
            dict(red='private', pupils=20, year=2026, zero=True, po45=count, now=1.23),
            dict(red='known', pupils=80, year=2026, zero=True, po45=5, now=5),
        ]
        (root/'rows.json').write_text(json.dumps(rows))
        result=impact.build(root/'rows.json',root/'map.json')
        records.append(result['schools']['private'])
        assert result['schools']['known']=={'nowHours':180.0,'proposedHours':120}
    assert all(r['proposedHours'] is None for r in records)
assert records == [{'nowHours':44.28,'proposedHours':None}]*3
print('Práh 3: počet dětí se 4./5. stupněm 0–2 se neprozradí; dnešní hodiny AP se ukazují bez prahu.')
