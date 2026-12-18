"""Hraniční případy početního minima vyhlášky pro mapový model."""
import importlib.util
from collections import Counter
from pathlib import Path
spec=importlib.util.spec_from_file_location('mapa_skol',Path(__file__).with_name('mapa-skol.py'))
model=importlib.util.module_from_spec(spec);spec.loader.exec_module(model)
cases=[({'2'}, {1:n},False,expected) for n,expected in [(1,10),(2,12),(3,14),(4,15),(8,15)]]
cases += [({'1'}, {g:2 for g in range(1,10)},False,15),({'1'},{1:3,2:2},False,17),
          ({'2'},{1:1},True,8),({'2'},{1:2},True,10),({'1'},{1:3},True,10),
          ({'3'},{6:1},False,None),({'2'},{},False,None)]
for org,classes,minority,expected in cases:
    assert model.legal_minimum(org,Counter(classes),minority)==expected,(org,classes,minority)
# Dvě třídy s 24 žáky jsou pod 15, ale dosahují svého minima 12.
assert 24 < 15*2 and 24 >= model.legal_minimum({'2'},Counter({1:2}))*2
print(f'Ověřeno {len(cases)} případů minima a rozlišení průměru pod 15 od podlimitnosti.')
