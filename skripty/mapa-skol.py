"""Mapový model přesunu běžných tříd ZŠ; instalace: numpy scipy.
Použití: python mapa-skol.py v0326t.csv RSSZ.jsonld ruian-gps.json kraje.geojson vystup.json
GPS cache: kód adresního místa -> [latitude, longitude] z veřejného ČÚZK API.
"""
import csv, json, math, sys
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix

REGIONS = {'CZ010':'Praha','CZ020':'Středočeský','CZ031':'Jihočeský','CZ032':'Plzeňský','CZ041':'Karlovarský','CZ042':'Ústecký','CZ051':'Liberecký','CZ052':'Královéhradecký','CZ053':'Pardubický','CZ063':'Vysočina','CZ064':'Jihomoravský','CZ071':'Olomoucký','CZ072':'Zlínský','CZ080':'Moravskoslezský'}


def haversine(a,b):
    p,q=math.radians(a[0]),math.radians(b[0]);dp=q-p;dl=math.radians(b[1]-a[1])
    return 6371.0088*2*math.asin(min(1,math.sqrt(math.sin(dp/2)**2+math.cos(p)*math.cos(q)*math.sin(dl/2)**2)))


def legal_minimum(orgs, classes, minority=False):
    nc=sum(classes.values())
    if not nc:return None
    if orgs=={'2'}:
        return (8 if nc==1 else 10) if minority else {1:10,2:12,3:14}.get(nc,15)
    if orgs=={'1'}:
        return 10 if minority else (15 if max(classes.values(),default=0)<=2 else 17)
    return None


def transfer_grades(site, scenario):
    """Běžní žáci k přesunu; v částečném scénáři jen vykázaný 6.–9. ročník."""
    return {g: n for g, n in site['grades'].items()
            if scenario != 'under15Upper' or 6 <= int(g) <= 9}


def stage_fields(ordered):
    for i, site in enumerate(ordered):
        site['index'] = i
        site['upperPupils'] = sum(n for g, n in site['grades'].items() if 6 <= int(g) <= 9)
        site['lowerPupils'] = sum(n for g, n in site['grades'].items() if 1 <= int(g) <= 5)
        site['under15Upper'] = bool(site['under15'] and site['upperPupils'])


def calculate_scenarios(ordered, definitions=('under15', 'underLegal', 'under15Upper')):
    stage_fields(ordered)
    izos = defaultdict(list)
    for site in ordered:
        izos[site['izo']].append(site)
    scenarios={}
    for scenario in definitions:
        for scope in ['public','all']:
            closing={s['index'] for s in ordered if s['regular'] and s[scenario] and (scope=='all' or s['public'])}
            source=[s for s in ordered if s['index'] in closing and s['pupils']]
            targets={izo:group for izo,group in izos.items() if any(s['pupils'] for s in group)
              and not any(s['index'] in closing for s in group)
              and any(s['regular'] and (scope=='all' or s['public']) for s in group)
              and group[0]['capacity'] is not None}
            demands=[(s,g,n) for s in source if s['gps'] for g,n in transfer_grades(s, scenario).items()]
            target_ids=sorted(targets);tindex={i:j for j,i in enumerate(target_ids)}
            # Jedna hrana na ročník zdroje a IZO příjemce; nejbližší způsobilé pracoviště.
            edges=[]
            for d,(s,g,n) in enumerate(demands):
                for izo,group in targets.items():
                    if not group[0]['reserve']:continue
                    eligible=[(haversine(s['gps'],t['gps']),t['index']) for t in group if t['gps'] and g in t['grades']]
                    if eligible:
                        km,dest=min(eligible)
                        if km<=20:edges.append((d,tindex[izo],km,dest))
            for radius in [5,10,20]:
                selected=[e for e in edges if e[2]<=radius]
                for fraction in [100,50]:
                    m=len(demands);ne=len(selected);nt=len(target_ids)
                    eq_r=[e[0] for e in selected]+list(range(m));eq_c=list(range(ne+m))
                    Aeq=coo_matrix((np.ones(ne+m),(eq_r,eq_c)),shape=(m,ne+m)).tocsr()
                    Aub=coo_matrix((np.ones(ne),([e[1] for e in selected],list(range(ne)))),shape=(nt,ne+m)).tocsr()
                    capacity=[math.floor(targets[i][0]['reserve']*fraction/100) for i in target_ids]
                    # Cena neumisťování převyšuje i maximální součet všech vzdáleností.
                    penalty=21*(sum(n for _,_,n in demands)+1)
                    cost=[e[2] for e in selected]+[penalty]*m
                    if m:
                        result=linprog(cost,A_ub=Aub,b_ub=capacity,A_eq=Aeq,b_eq=[n for _,_,n in demands],bounds=(0,None),method='highs')
                        assert result.success,result.message
                        values=np.rint(result.x).astype(int);assert np.max(np.abs(values-result.x))<1e-5
                        assert np.all(Aub@values<=np.array(capacity))
                        assert np.array_equal(Aeq@values,[n for _,_,n in demands])
                    else:values=[]
                    flows=[];unplaced=Counter();reasons={};distances=[]
                    for j,e in enumerate(selected):
                        n=int(values[j])
                        if n:
                            s,g,_=demands[e[0]];flows.append([s['index'],e[3],int(g),n,round(e[2],4)])
                            distances.extend([e[2]]*n)
                    for d,(s,g,n) in enumerate(demands):
                        if values[ne+d]:unplaced[s['index']]+=int(values[ne+d])
                    for s in source:
                        if not s['gps']:unplaced[s['index']]+=sum(transfer_grades(s, scenario).values());reasons[str(s['index'])]='missing_gps'
                    assigned=sum(e[3] for e in flows);total=sum(sum(transfer_grades(s, scenario).values()) for s in source)
                    assert assigned+sum(unplaced.values())==total
                    stats={'schools':len({s['red'] if scenario.startswith('under15') else s['izo'] for s in source}),
                      'sites':len(source),'pupils':total,'assigned':assigned,'unplaced':sum(unplaced.values()),
                      'missingGpsPupils':sum(sum(transfer_grades(s, scenario).values()) for s in source if not s['gps']),
                      'medianKm':round(float(np.median(distances)),2) if distances else None,
                      'meanKm':round(float(np.mean(distances)),2) if distances else None,
                      'over5km':sum(km>5 for km in distances),'over10km':sum(km>10 for km in distances),
                      'crossMunicipality':sum(e[3] for e in flows if ordered[e[0]]['municipality']!=ordered[e[1]]['municipality'])}
                    key=f'{scenario}-{scope}-{radius}-{fraction}'
                    scenarios[key]={'stats':stats,'flows':flows,'unplaced':dict(unplaced),'reasons':reasons}
                    print(key,stats,flush=True)
    return scenarios


def build(csv_path, registry_path, gps_path, borders_path):
    gps=json.loads(Path(gps_path).read_text()); reg=json.loads(Path(registry_path).read_text())
    names={r['redIzo']:r['uplnyNazev'] for r in reg['list']}
    caps={s['izo']:sum(k['nejvyssiPovolenyPocet'] for k in s.get('kapacity') or [] if k['mernaJednotka']=='01')
          for r in reg['list'] for s in r.get('skolyAZarizeni',[]) if s['druh']=='B00' and any(k['mernaJednotka']=='01' for k in s.get('kapacity') or [])}
    sites={}; classes=defaultdict(Counter); occupancy=Counter(); izos=defaultdict(list)
    with open(csv_path) as f:
        for r in csv.DictReader(f):
            if r['ROK'] != '26':
                raise ValueError('Očekáván výkaz M 3 za rok 2026')
            n=int(r['R3'] or 0)
            if r['ZRUS']=='A' or not n:continue
            occupancy[r['IZO']]+=n
            key=(r['IZO'],r['P_IZO'])
            if key not in sites:
                sites[key]={'id':'-'.join(key),'izo':r['IZO'],'red':r['RED_IZO'],'name':names.get(r['RED_IZO'],r['ZAR_NAZ']),
                  'town':r['MISTO'],'address':r['ULICE'],'municipality':r['ZUJ'],'region':r['VUSC'][:5],
                  'public':r['ZRIZ'] in ('1','2','7'),'regular':r['SP_SKOLY']=='B','org':r['ORG_SKOLY'],
                  'minority':r['JAZYK_S']=='500','gps':gps.get(str(int(r['KOD_RUIAN'] or -1))),'grades':Counter(),'pupils':0}
            site=sites[key]
            if r['SP_SKOLY']=='B' and r['R2']=='1':
                g=int(r['R2b']) if r['R2b']!='A' else 10
                site['grades'][g]+=n;site['pupils']+=n;classes[(key,r['R1'])][g]+=n
    ordered=sorted(sites.values(),key=lambda s:s['id'])
    sites={ (s['izo'],s['id'].split('-',1)[1]):s for s in ordered }
    for i,s in enumerate(ordered):s['index']=i;izos[s['izo']].append(s)
    red_counts=Counter();red_classes=Counter();izo_classes=defaultdict(Counter)
    for (key,_),grades in classes.items():
        s=sites[key];g=min(grades,key=lambda g:(-grades[g],g))
        red_classes[s['red']]+=1;izo_classes[s['izo']][g]+=1
    for s in ordered:red_counts[s['red']]+=s['pupils']
    for izo,group in izos.items():
        cls=izo_classes[izo];nc=sum(cls.values());n=sum(s['pupils'] for s in group);orgs={s['org'] for s in group};minority=any(s['minority'] for s in group)
        minimum=legal_minimum(orgs,cls,minority)
        for s in group:
            s['avg']=round(n/nc,3) if nc else None;s['minimum']=minimum
            s['underLegal']=n<minimum*nc if minimum is not None else None
            s['under15']=bool(red_classes[s['red']] and red_counts[s['red']]<15*red_classes[s['red']])
            s['reserve']=max(0,caps[izo]-occupancy[izo]) if izo in caps else None
            s['capacity']=caps.get(izo)
            s['enrolled']=occupancy[izo]
            s['grades']={str(k):v for k,v in sorted(s['grades'].items())}
    print('sites',len(ordered),'GPS',sum(bool(s['gps']) for s in ordered),flush=True)
    scenarios=calculate_scenarios(ordered)
    for s in ordered:
        for k in ['org','minority','index']:s.pop(k,None)
    return {'version':2,'pupilsDate':'2026-09-30','registryDate':reg['datumVystupu'],'geocodingDate':'2026-12-28',
      'distance':'Vzdušná vzdálenost mezi adresami škol, nikoli délka cesty z domova.',
      'method':[
        'Hypotetické uzavření běžných tříd škol pod průměrem 15 za RED_IZO nebo pod početním minimem vyhlášky za IZO. Rozhodnutí o výjimkách nejsou známa.',
        'under15Upper přesouvá jen běžné žáky 6.–9. ročníku poskytovatelů pod průměrem 15. Běžné třídy 1.–5. ročníku a speciální třídy zůstávají. Tyto zdrojové školy nepřijímají přesouvané druhé stupně; příjemci mají vykázaný stejný ročník a sdílenou volnou kapacitu IZO.',
        'Speciální školy jsou na mapě, ale nejsou univerzálními příjemci běžných žáků. Veřejný scénář přesouvá jen do veřejných škol.',
        'Pro každý ročník zdrojového pracoviště jsou příjemci ostatní školy s aktuálně vykázaným stejným ročníkem v dosahu. Z více pracovišť příjemce se volí nejbližší způsobilé.',
        'Kapacita je sdílená za IZO. Od rejstříkového maxima se odečítají všichni vykázaní žáci IZO, včetně speciálních tříd. Záporná rezerva je nula; chybějící kapacita se nepoužívá.',
        'Lineární optimalizace maximalizuje počet umístěných dětí, potom minimalizuje součet vzdušných vzdáleností. Děti může rozdělit a kolektivy nezachovává. Varianta 50 % zaokrouhluje disponibilní místa dolů.',
        'Polohy škol odpovídají přesnému kódu adresního místa ve výkazu M 3, získanému z veřejného API ČÚZK / RÚIAN. Chybějící polohy se neodhadují.',
        'Počty žáků jsou ze září 2026. Pozdější změny obsazenosti a nové školy nejsou zahrnuty. Neznáme bydliště, skutečné dojíždění ani autobusové spoje. Neověřujeme personál, kapacity ročníků, družiny a podporu.',
      ],
      'sources':{
        'M03':'https://dsia.msmt.cz/vystupy/region/vu_region2026.html',
        'RSSZ':'https://lkod-ftp.msmt.gov.cz/00022985/88a7c12b-6084-4e47-8b50-46097c6e683f/RSSZ-cela-CR.jsonld',
        'RUIAN':'https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer',
        'minimum':'https://www.zakonyprolidi.cz/cs/2005-48#p4',
        'exceptions':'https://www.zakonyprolidi.cz/cs/2004-561#p23-4',
      },
      'regions':REGIONS,'sites':ordered,'borders':json.loads(Path(borders_path).read_text()),'scenarios':scenarios}


if __name__=='__main__':
    if sys.argv[1] == '--extend-upper':
        # Použije totožný archivovaný soubor vstupů: nové stažení rejstříku by změnilo srovnání.
        data=json.loads(Path(sys.argv[2]).read_text())
        data['scenarios'].update(calculate_scenarios(data['sites'], ('under15Upper',)))
        for site in data['sites']:site.pop('index', None)
        data['version']=2
        data['method'].append('under15Upper: pouze běžní žáci 6.–9. ročníku škol pod průměrem 15; 1.–5. ročník zůstává. Zdroje nepřijímají přesouvané druhé stupně. Rejstříková rezerva IZO a způsobilost ročníků jsou společné pro všechny příjemce.')
        output=sys.argv[3]
    else:
        data=build(*sys.argv[1:5]);output=sys.argv[5]
    Path(output).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
