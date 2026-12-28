# Jak zopakovat výpočty

Data do repozitáře nedáváme, mají přes 90 MB. Všechna jsou veřejná.

## 1. Stáhnout data do `data/raw/`

| Soubor | Odkud | Velikost |
|---|---|---|
| `M03_2026.xlsx` | [MŠMT, základní školy k 30. 9. 2026](https://dsia.msmt.cz/vystupy/region/data/M03_2026.xlsx) | 42 MB |
| `R13_2026.xlsx` | [MŠMT, ředitelství k 30. 9. 2026](https://dsia.msmt.cz/vystupy/region/data/R13_2026.xlsx) | 15 MB |
| `M03_2025.xlsx` | MŠMT, výkon základních škol k 30. 9. 2025: https://dsia.msmt.cz/vystupy/region/data/M03_2025.xlsx | 45 MB |
| `Z02_2025.xlsx` | MŠMT, školní družiny a kluby k 31. 10. 2025: https://dsia.msmt.cz/vystupy/region/data/Z02_2025.xlsx | 6 MB |
| `R13_2025.xlsx` | MŠMT, ředitelství škol (asistenti pedagoga) k 30. 9. 2025: https://dsia.msmt.cz/vystupy/region/data/R13_2025.xlsx | 16 MB |
| `RSSZ-cela-CR.jsonld` | Rejstřík škol a školských zařízení, celá ČR (aktualizuje se denně): https://lkod-ftp.msmt.gov.cz/00022985/88a7c12b-6084-4e47-8b50-46097c6e683f/RSSZ-cela-CR.jsonld | 31 MB |

Přehled výkonových dat MŠMT pro [2026](https://dsia.msmt.cz/vystupy/region/vu_region2026.html) a [2025](https://dsia.msmt.cz/vystupy/region/vu_region2025.html). Metodické pokyny k výkazům a formuláře jsou na stejném webu.

## 2. Spustit skripty

Jen Python 3, žádné další knihovny. Z kořene repozitáře:

```sh
mkdir -p data/csv
python3 skripty/xlsx2csv.py data/raw/M03_2026.xlsx data/csv v0326t v0326a_2 v0326a_3 v0326a_4 v0326c_1 v0326_43
python3 skripty/xlsx2csv.py data/raw/R13_2026.xlsx data/csv v1326_3
python3 skripty/xlsx2csv.py data/raw/M03_2025.xlsx data/csv v0325t v0325a_2 v0325a_3 v0325a_4 v0325c_1 v0325_43
python3 skripty/xlsx2csv.py data/raw/R13_2025.xlsx data/csv v1325_3
python3 skripty/xlsx2csv.py data/raw/Z02_2025.xlsx data/csv _v0225 v0225_43

# kalkulačka: profil každé školy a typické školy
python3 skripty/skoly.py data/csv 2026                 # vytvoří data/skoly_rows.json a data/skoly_typy.json
python3 skripty/skoly_js.py data/csv web/skoly.js data/skoly_typy.json data/raw/RSSZ-cela-CR.jsonld   # rejstřík: názvy škol

# Graf škol a družin 2025, samostatné statistiky pod 15 z profilů 2026.
python3 skripty/kraje.py data/csv web/kraje-data.js
python3 skripty/test-kraju-druziny.py

# stránka My, děti: součty za ČR a kraje
python3 skripty/deti.py data/csv data/raw/RSSZ-cela-CR.jsonld > web/deti-data.js
node skripty/test-kalkulacky.mjs
```

Pro kalkulačku používáme obsazené běžné třídy. Každou třídu identifikuje ředitelství, pracoviště a označení třídy. Součty žáků i tříd musí odpovídat oddílu III. V R 13 bereme řádek 1401d, sloupec 4 minus 6, krát 36 hodin. Podíl prvních tříd je již zahrnutý. Viz [metodický pokyn k R 13, oddíl XIV](https://dsia.msmt.cz/vystupy/region/pokyny/mv1326.pdf). Předchozí kalkulačka i historický krajský graf používaly požadované financování z R 43. Pro meziroční srovnání spusťte `skoly.py` pro roky 2025 i 2026 se samostatnými adresáři výstupů, aby oba roky používaly R 13. Mezivýsledky obsahují malé počty a patří mimo web.

Družina vstupuje pouze do doplňkového odhadu podle návrhu. Spojujeme G21 z října 2025 přes RED_IZO. Pokud výkaz chybí, odhad s družinou nezobrazujeme. Malé počty včetně nuly jsou chráněné zvlášť za školu a družinu. Po zveřejnění Z 2-01 za rok 2026 je třeba změnit vstup, označení roku v kalkulačce a ověřit uložené výpočty.

Se stejnými vstupními soubory vyjdou `web/skoly.js` i `web/deti-data.js` bajt po bajtu stejně. Rejstřík se ale mění denně, takže kapacity speciálních škol se mohou s novější verzí mírně lišit.

Co který list výkazu obsahuje a jak se počítá, popisuje [`metodika/reserse-data-o-skolach.md`](../metodika/reserse-data-o-skolach.md).

## 3. Scénář přesunu málo naplněných škol

```sh
python3 skripty/male-skoly.py data/csv/v0326t.csv data/raw/RSSZ-cela-CR.jsonld web/male-skoly-souhrn.json
```

Výstup obsahuje jen celostátní a krajské součty, zdroje, data obou vstupů a popis metodiky. Text článku je ve `web/fakta-data.js`; po novém výpočtu je potřeba jeho čísla aktualizovat a spustit `node skripty/fakta.mjs`. Změňte také verzi dat v `web/fakta.html`.

Jde o hypotetický přesun všech běžných tříd škol pod průměrem 15 žáků, ne o seznam zákonně podlimitních nebo rušených škol. Rejstříková rezerva neznamená skutečně volná a dopravně dostupná místa. Podrobnosti a ověření: [`metodika/presun-malych-skol.md`](../metodika/presun-malych-skol.md).

## 4. Interaktivní mapa a model přesunů

Model používá Python s `numpy`, `scipy` a pro statický obrázek také `matplotlib`. Web zůstává bez knihoven a buildu.

```sh
python3 -m venv .venv-mapa
.venv-mapa/bin/pip install numpy scipy matplotlib
python3 skripty/mapa-geokodovani.py data/csv/v0326t.csv data/raw/ruian-gps.json data/raw/kraje.geojson
.venv-mapa/bin/python skripty/mapa-skol.py data/csv/v0326t.csv data/raw/RSSZ-cela-CR.jsonld data/raw/ruian-gps.json data/raw/kraje.geojson web/mapa-skol-data.json
.venv-mapa/bin/python skripty/mapa-obrazek.py web/mapa-skol-data.json web/images/mapa/presuny-skol.png
node skripty/test-mapy.mjs
node skripty/test-mapove-site.mjs
.venv-mapa/bin/python skripty/test-minima.py
```

`mapa-geokodovani.py` stahuje jen polohy konkrétních veřejných adres škol a zjednodušené hranice krajů z ČÚZK / RÚIAN. Souřadnice ukládá do cache; zaniklé a neznámé kódy nedoplňuje odhadem. Pro stejný výsledek uchovejte stejné vstupy, protože rejstřík i adresní místa se mění. JSON modelu i obrázek jsou verzované výstupy; při nasazení se nepřepočítávají.

Podrobnosti: [`metodika/mapa-skol.md`](../metodika/mapa-skol.md). Při změně mapového CSS, JS nebo JSON zvyšte značku `?v=` v `skripty/sablony/male-skoly.html`, případně v URL dat v `web/mapa-skol.js`, a spusťte `node skripty/fakta.mjs`. Výsledná společná stránka je `web/fakta/male-skoly.html`; staré mapové URL přesměrovává včetně parametrů.

`web/mapa-sit.js` skládá z existujících přesunů přímé okolí společných cílových škol. Neprovádí novou optimalizaci. Zajišťuje zobrazení dalších příchozích i při výběru školy původu; do stránky se načítá před `mapa-skol.js` a při změně je také potřeba zvýšit jeho verzi.

### Průměrná velikost zbývajících tříd

```sh
python3 skripty/male-skoly-tridy.py data/csv/v0326t.csv web/male-skoly-tridy.json
node skripty/fakta.mjs
```

Šablona společné stránky `skripty/sablony/male-skoly.html` se zpracovává generátorem faktů. Výpočet velikosti tříd je samostatný celostátní přepočet všech přesouvaných žáků do zachovaných běžných tříd, bez nových tříd. Nevyužívá místní přiřazení mapy. Při aktualizaci JSON je třeba znovu vygenerovat stránku.

### Přesuny jen 6.–9. ročníku

`skripty/mapa-skol.py` generuje i scénáře `under15Upper`: stejný výběr poskytovatelů pod průměrem 15, pouze druhý stupeň k přesunu, první stupeň na místě. Kompletní přepočet probíhá standardním příkazem výše. Rozšíření archivovaného modelu beze změny původních přiřazení je možné také takto:

```sh
.venv-mapa/bin/python skripty/mapa-skol.py --extend-upper web/mapa-skol-data.json /tmp/mapa-skol-rozsirena.json
node skripty/test-mapy.mjs
```

Nový soubor je před případnou výměnou výstupu třeba zkontrolovat; uvedený test čte výchozí `web/mapa-skol-data.json`. Po výměně výstupu zvyšte verzi dat v `web/mapa-skol.js` a verzi JS v šabloně stránky a spusťte generátor faktů. Výsledky nelze porovnávat jako účinek téže skupiny: varianta druhých stupňů přesouvá jiný počet a věk žáků než varianta celých škol.

### Mapa dopadů na asistenty

```sh
python3 skripty/mapa-asistenti.py data/skoly_rows.json web/mapa-skol-data.json web/mapa-asistenti-data.json
python3 skripty/test-mapa-asistenti.py
node skripty/test-mapy-asistenti.mjs
node skripty/test-kraju.mjs
node skripty/fakta.mjs
```

Nejdřív spusťte `skoly.py` pro rok 2026. Mapa a krajské statistiky pod 15 používají stejné pracovní profily jako kalkulačka. Vstup `skoly_rows.json` obsahuje malé počty a zůstává mimo web. Test krajů porovnává úvazky a přímé hodiny proti mapě po obnově obou souborů.

Pohled `scenario=assistants` je nezávislý na přesunech a zahrnuje všechna běžná pracoviště škol pod průměrem 15. Výběr navazuje na přesnou skupinu RED_IZO z mapových dat. Souhrny a jednotlivé záznamy mají samostatné rozlišení: dnešní hodiny AP jsou bez prahu, nová hodnota (děti se 4./5. stupněm) prochází prahem 3, oblastní souhrny se vypočítají z úplných vstupů. Žádné skutečné počty pod prahem se do veřejného JSON nezapisují. Neobnovujte je z interních CSV v HTML nebo klientském kódu. Syntetický test ověřuje, že všechny skutečné počty 0–2 vedou ke stejnému záznamu nové hodnoty.

`mapa-asistenti.js` obsahuje lokální výpočet a detail. Skrytou budoucí hodnotu představuje společné rozmezí 0–48 přímých hodin; pokud není známý výchozí stav, není možné vyčíslit pokles bez ručního doplnění. Údaje z formuláře zůstávají jen v paměti stránky a nepatří do sdíleného URL ani veřejného souhrnu. Export CSV používá zveřejnitelné záznamy; obrázek vybrané školy může obsahovat uživatelem upřesněný odhad s označením vlastních údajů.

Při změně JSON zvýšit jeho verzi v `mapa-skol.js`; při změně JS nebo CSS zvýšit verzi příslušného souboru v `skripty/sablony/male-skoly.html` a stránku znovu vygenerovat. Úvodní stránka odkazuje na tentýž pohled ze souhrnu pod hranicí 15.
