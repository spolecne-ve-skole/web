"""Doplní kapacitní bilanci existujícího modelu bez změny optimalizovaných přesunů.
python3 mapa-kapacity.py mapa-skol-data.json v0325t.csv RSSZ.jsonld
Použít lze jen shodné vstupy, z nichž již vznikl model.
"""
import csv
import json
import sys
from collections import Counter
from pathlib import Path

path=Path(sys.argv[1])
data=json.loads(path.read_text())
registry=json.loads(Path(sys.argv[3]).read_text())
assert data['registryDate']==registry['datumVystupu'], 'Jiné datum rejstříku'
capacities={s['izo']:sum(k['nejvyssiPovolenyPocet'] for k in s.get('kapacity') or []
                       if k['mernaJednotka']=='01')
            for r in registry['list'] for s in r.get('skolyAZarizeni',[])
            if s['druh']=='B00' and any(k['mernaJednotka']=='01' for k in s.get('kapacity') or [])}
occupancy=Counter()
with open(sys.argv[2]) as source:
    for r in csv.DictReader(source):
        if r['ZRUS']!='A':occupancy[r['IZO']]+=int(r['R3'] or 0)
for s in data['sites']:
    capacity=capacities.get(s['izo'])
    enrolled=occupancy[s['izo']]
    assert s['reserve']==(max(0,capacity-enrolled) if capacity is not None else None), 'Vstupy se liší od modelu'
    s['capacity']=capacity
    s['enrolled']=enrolled
path.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
print('Kapacity doplněny pro',len(data['sites']),'pracovišť; přesuny se nezměnily.')
