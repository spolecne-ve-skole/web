"""Přesné souřadnice adresních míst škol z ČÚZK / RÚIAN. Pouze veřejné adresy škol.
python3 skripty/mapa-geokodovani.py v0326t.csv gps-cache.json kraje.geojson
Výstupy se cachují; chybějící či zaniklý kód nedoplňujeme odhadem.
"""
import csv
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

BASE='https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer'


def query(layer,params):
    url=BASE+'/'+str(layer)+'/query?'+urllib.parse.urlencode(params)
    request=urllib.request.Request(url,headers={'User-Agent':'SpolecneVeSkole-Research/1.0 (+https://spolecneveskole.cz)'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request,timeout=45) as response:
                result=json.load(response)
            if 'error' in result:raise ValueError(result['error'])
            if result.get('exceededTransferLimit'):raise ValueError('Neúplná odpověď služby')
            return result
        except Exception:
            if attempt==2:raise
            time.sleep(2)


if __name__=='__main__':
    csv_path,cache_path,borders_path=map(Path,sys.argv[1:4])
    with csv_path.open() as f:
        codes=sorted({int(r['KOD_RUIAN'] or -1) for r in csv.DictReader(f)
                      if r['ZRUS']!='A' and int(r['KOD_RUIAN'] or -1)>0})
    cache=json.loads(cache_path.read_text()) if cache_path.exists() else {}
    missing=[c for c in codes if str(c) not in cache]
    for i in range(0,len(missing),200):
        result=query(1,{'f':'json','where':'kod IN ('+','.join(map(str,missing[i:i+200]))+')',
                        'outFields':'kod','outSR':'4326','returnGeometry':'true'})
        for f in result['features']:
            g=f.get('geometry')
            if g:cache[str(f['attributes']['kod'])]=[round(g['y'],7),round(g['x'],7)]
        cache_path.write_text(json.dumps(cache,ensure_ascii=False)+'\n')
        print('Přiřazeno adres:',len(cache),flush=True)
    if not borders_path.exists():
        borders=query(17,{'f':'geojson','where':'1=1','outFields':'kod,nazev',
                          'outSR':'4326','maxAllowableOffset':'0.003','geometryPrecision':'4'})
        borders_path.write_text(json.dumps(borders,ensure_ascii=False)+'\n')
    print('Nepřiřazené kódy:',[c for c in codes if str(c) not in cache])
