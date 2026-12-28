"""Rozsah hypotetického přesunu škol pod průměrem 15; pouze agregované údaje.

python3 skripty/male-skoly.py <v0326t.csv> <RSSZ-cela-CR.jsonld> <výstup.json>
Kapacity jsou za IZO, počty škol a výběr pod 15 za RED_IZO jako v kalkulačce.
"""
import csv
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path


def build(csv_path, registry_path):
    schools = defaultdict(lambda: {
        'classes': set(), 'pupils': 0, 'municipalities': set(), 'public': False,
        'region': None,
    })
    occupancy = Counter()
    izo_meta = {}
    municipality_schools = defaultdict(set)
    with open(csv_path) as f:
        for r in csv.DictReader(f):
            if r['ROK'] != '26':
                raise ValueError('Očekáván výkaz M 3 za rok 2026')
            n = int(r['R3'] or 0)
            if r['ZRUS'] == 'A' or not n:
                continue
            # Pro odečtení od kapacity zahrnujeme i speciální třídy v běžné ZŠ.
            occupancy[r['IZO']] += n
            izo_meta[r['IZO']] = r
            if r['SP_SKOLY'] != 'B' or r['R2'] != '1':
                continue
            s = schools[r['RED_IZO']]
            s['classes'].add((r['IZO'], r['P_IZO'], r['R1']))
            s['pupils'] += n
            s['municipalities'].add(r['ZUJ'])
            s['public'] = r['ZRIZ'] in ('1', '2', '7')
            region = r['VUSC'][:5]
            assert s['region'] in (None, region), 'Ředitelství ve více krajích'
            s['region'] = region
            municipality_schools[r['ZUJ']].add(r['RED_IZO'])
    small = {red for red, s in schools.items() if s['pupils'] < 15 * len(s['classes'])}
    registry = json.loads(Path(registry_path).read_text())
    capacities = {}
    for r in registry['list']:
        for school in r.get('skolyAZarizeni', []):
            if school['druh'] == 'B00':
                values = [k['nejvyssiPovolenyPocet'] for k in school.get('kapacity') or []
                          if k['mernaJednotka'] == '01']
                if values:
                    assert school['izo'] not in capacities, 'Opakovaná kapacita IZO'
                    capacities[school['izo']] = sum(values)

    def summary(ids):
        # Jiná běžná škola = jiný poskytovatel RED_IZO s běžnými třídami.
        only = {red for red in ids if all(
            not (municipality_schools[m] - {red}) for m in schools[red]['municipalities'])}
        no_remaining = {red for red in ids if all(
            not (municipality_schools[m] - small) for m in schools[red]['municipalities'])}
        return {
            'schools': len(ids), 'pupils': sum(schools[i]['pupils'] for i in ids),
            'only_provider_in_municipality': {
                'schools': len(only), 'pupils': sum(schools[i]['pupils'] for i in only)},
            'no_remaining_provider_in_municipality_after_scenario': {
                'schools': len(no_remaining),
                'pupils': sum(schools[i]['pupils'] for i in no_remaining)},
        }

    def receiving(public):
        ids = {i for i, r in izo_meta.items()
               if r['SP_SKOLY'] == 'B' and r['RED_IZO'] in schools
               and r['RED_IZO'] not in small
               and (not public or schools[r['RED_IZO']]['public'])}
        known = ids & capacities.keys()
        return {
            'schools_IZO': len(ids), 'matched_capacity_IZO': len(known),
            'missing_capacity_IZO': len(ids - known),
            'pupils_in_missing_capacity_IZO': sum(occupancy[i] for i in ids - known),
            'sum_positive_capacity_minus_pupils': sum(
                max(0, capacities[i] - occupancy[i]) for i in known),
            'capacity_below_historical_occupancy_IZO': sum(
                capacities[i] < occupancy[i] for i in known),
        }

    return {
        'pupils_date': '2026-09-30', 'registry_date': registry['datumVystupu'],
        'sources': {
            'M03': 'https://dsia.msmt.cz/vystupy/region/data/M03_2026.xlsx',
            'RSSZ': 'https://lkod-ftp.msmt.gov.cz/00022985/88a7c12b-6084-4e47-8b50-46097c6e683f/RSSZ-cela-CR.jsonld',
        },
        'method': [
            'Vlastní výpočet. Scénář přesunu všech běžných tříd poskytovatelů s průměrem pod 15; nejde o seznam rušených ani zákonně podlimitních škol.',
            'Běžné školy SP_SKOLY=B, nezrušené ZRUS!=A, běžné třídy R2=1 s nenulovým počtem žáků R3. Třídy rozlišuje IZO, P_IZO a R1; spojené ročníky jsou jedna třída.',
            'Školou se v počtech rozumí poskytovatel RED_IZO. Průměr a počet přesouvaných žáků se vztahují na jeho běžné třídy. Veřejní zřizovatelé: ZRIZ 1, 2, 7.',
            'Obec ZUJ je obec pracoviště, nikoli bydliště dětí. U více pracovišť se podmínka nepřítomnosti jiného poskytovatele ověřuje ve všech jejich obcích. Mezi alternativy patří i neveřejné běžné školy.',
            'Přijímající školy jsou běžné ZŠ se školou RED_IZO s průměrem nejméně 15. Kapacita B00, jednotka 01, je párována přes IZO a odečítají se všichni vykázaní žáci IZO, včetně speciálních tříd.',
            'Kapacitní rozdíly se sčítají jen kladné. Chybějící kapacita se nedoplňuje nulou. Nezapočítávají se školy bez běžných žáků ve výkazu, nové školy po září 2026 ani speciální školy.',
            'Rejstřík a žáci mají různá data. Jde o orientační administrativní rezervu, nikoli skutečně volná místa. Neověřuje se ročník, učitel, družina, dostupnost ani přijímání dětí.',
            'Počty žáků v obcích bez jiné školy nejsou počty nově dojíždějících dětí. Bydliště, současné dojíždění, trasy a jízdní řády nejsou součástí výpočtu.',
        ],
        'total_providers': len(schools),
        'under15_all': summary(small),
        'under15_public': summary({i for i in small if schools[i]['public']}),
        'receiving_all': receiving(False), 'receiving_public': receiving(True),
        'regions': {region: {
            'all': summary({i for i in small if schools[i]['region'] == region}),
            'public': summary({i for i in small if schools[i]['region'] == region and schools[i]['public']}),
        } for region in sorted({s['region'] for s in schools.values()})},
    }


if __name__ == '__main__':
    result = build(sys.argv[1], sys.argv[2])
    Path(sys.argv[3]).write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({k: result[k] for k in ('under15_all', 'under15_public', 'receiving_public')},
                     ensure_ascii=False, indent=2))
