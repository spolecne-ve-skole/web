# Data o ZŠ pro kalkulačku PHAmax (tisk 354): rešerše zdrojů

**Doplnění 16. 12. 2026:** níže je původní rešerše. Aktuální kalkulačka rozlišuje neznámé PO od nuly a neuvádí úplný součet, chybí-li potřebný počet. Výchozí hodiny jsou ekvivalentem požadovaného financování R 43, nikoli měřením přítomnosti asistenta. Hmotná nouze může výsledek posunout oběma směry, protože vedle přidaných hodin krátí jiné složky. [Aktuální pravidla a regresní kontrola](../web/README.md#revize-kalkulačky-16-12-2026).

Stav původní rešerše k 8. 12. 2026. Vše jsem jen četl. Z velkých souborů jsem stáhl pouze hlavičky a pár řádků pomocí HTTP range.

## Shrnutí

- **Data za jednotlivé školy jsou veřejná.** MŠMT zveřejňuje kompletní výkazy M 3, R 13 a přílohu R 43 v XLSX s identifikátory RED_IZO a IZO. Jsou tam třídy a žáci po ročnících, žáci podle stupně PO (1.–5.), jazyková podpora i úvazky AP. Pro režim „vyber si školu“ tedy není potřeba žádost podle zákona 106/1999 Sb.
- **Chybí jen žáci z rodin v hmotné nouzi.** Tento údaj veřejně není a podle návrhu zákona ani nebude.

## 1. Data MŠMT za jednotlivé školy

### 1a. Rejstřík škol a školských zařízení (RŠŠZ)
- **Kde:** NKOD „Rejstřík škol a školských zařízení – celá ČR“, ke stažení jako JSON-LD: https://lkod-ftp.msmt.gov.cz/00022985/88a7c12b-6084-4e47-8b50-46097c6e683f/RSSZ-cela-CR.jsonld. Schéma: https://lkod.msmt.gov.cz/schemas/rssz-json-schema.jschema.
- **Aktualizace:** podle NKOD denně. Existují i krajské výřezy a ročníkové snapshoty (2025, 2026, 31. 12. 2024).
- **Licence:** podle NKOD „není autorskoprávně chráněnou databází, neobsahuje autorská díla“, takže užití je volné.
- **Pole:** `redIzo`, `ico`, `kraj`, `uplnyNazev`, `adresa`, `pravniForma`, `typZrizovatele`, `zrizovatele`, `reditel`. Ve `skolyAZarizeni` je `izo`, `druh`, `jazyk`, `kapacity` (měrná jednotka, nejvyšší povolený počet), `mistaVyuky` (IZO, adresa), `obory` (kód, forma, délka, kapacita) a `datumZahajeniCinnosti`.
- **Co v rejstříku není:** počty žáků a tříd, PO ani AP. Je tam jen kapacita. Starý endpoint rejstriky.msmt.cz/opendata vrátil HTTP 403 (ověřit).

### 1b. Výkonové výkazy za jednotlivé školy (hlavní zdroj)
- **Kde:** DSIA „Výkonová data regionálního školství sebraná v roce 2025“: https://dsia.msmt.cz/vystupy/region/vu_region2025.html. Pro jiné roky stačí v URL změnit rok, k dispozici jsou roky 2015–2025.
- **Licence:** CC BY 4.0. Vyplývá to z odpovědi MŠMT na žádost podle zákona 106 (č. j. MSMT-7082/2026-1, 29. 4. 2026): https://archiv.msmt.gov.cz/file/66713_1_1/. Na stránce DSIA samotné licence uvedena není (ověřit).
- **Rozhodné datum a vydání:** stav k 30. 9. Školy předávají do 15. 10. Soubory za rok 2025 mají datum úpravy 25. 11. 2025 (M03) a 28. 11. 2025 (R13). Stránka za rok 2026 (`vu_region2026.html`) k 8. 12. 2026 vrací 404, data k 30. 9. 2026 tedy zatím nejsou venku (ověřit).
- **M03_2025.xlsx (45 MB):** https://dsia.msmt.cz/vystupy/region/data/M03_2025.xlsx. Řádek odpovídá IZO, případně pracovišti (`P_IZO`). Společné sloupce: `RED_IZO, IZO, P_IZO, ZRIZ, TYP, sp/sp_skoly` (B = běžná, Z = škola podle § 16 odst. 9), `org/org_skoly` (1 = plně organizovaná, 2 = jen 1. stupeň, 3 = jen 2. stupeň; kódy viz pokyn https://dsia.msmt.cz/vystupy/region/pokyny/mv0325.pdf), `ZAR_NAZ, ULICE, MISTO, VUSC, ZUJ, KOD_RUIAN, zriz_ico`. Listy:
  - `v0325c_1` (odd. III, běžné třídy): `R0301x` celkem, `R0302x` 1. stupeň, `R0303x` 1. ročník … `R0312x` 9. ročník. Přípona 2 znamená počet tříd, přípona 3 počet žáků. Z toho jde odvodit 1. ročník, 2.–5. ročník (= 0302 − 0303) a 6.–9. ročník.
  - `v0325a_2` (odd. IV): žáci podle převažujícího stupně PO, `R0401`–`R0405` = 1.–5. stupeň, `R0406` = celkem. Malé počty nejsou potlačené, v náhledu jsou hodnoty 1, 2 i 6.
  - `v0325a_1` (odd. II): žáci se SVP, sociální znevýhodnění (`R0213`–`R0215`), žáci s PO s kódem NFN (`R0220`).
  - `v0325o` (odd. XXI): žáci podle občanství. Sloupce odpovídají sl. 8 formuláře „nedostatečná znalost vyučovacího jazyka“, sl. 9 „nárok na jazykovou podporu podle § 20“ a sl. 10 „jazyková příprava“. Přiřazení `R8`–`R10` ke sloupcům formuláře a to, zda jde spočítat průnik obou podmínek, který zákon vyžaduje, je potřeba ověřit.
  - `v0325t` (odd. X, přehled tříd): jeden řádek na kombinaci třída × ročník (`R1` označení, `R2` typ třídy, `R2b` ročník, `R3` žáci). Třídu se spojenými ročníky (malotřídku) poznáte tak, že se stejné `R1` opakuje u více ročníků. V náhledu např. „III., IV., V.“.
  - `v0325_43`: příloha R 43, tedy personální PO 2.–5. stupně podle IZO. Sloupce `KOD_NFN, NAZEV_PO` (např. „Asistent pedagoga … (úvazek 20 hod.)“), `pocet, FPP, FN, TT`. Význam posledních tří sloupců ověřit v https://dsia.msmt.cz/vystupy/region/pokyny/mv4325.pdf.
- **R13_2025.xlsx (16 MB),** list `v1325_3`, odd. XIV: AP ve fyzických osobách i přepočtených úvazcích. Pro ZŠ je to `R1401D2–D6` (D4 = přepočtený úvazek), pro 1. ročník `R1401H`. Data jsou **jen za ředitelství (RED_IZO)**, ne za IZO.
- **Pro kalkulačku pozor:** v odd. III se třída se spojenými ročníky započítá jen jednou, a to u ročníku s nejvíce žáky (mv0325.pdf). Malotřídka tak může vykázat 0 tříd 1. ročníku, i když 1. ročník má.
- **EduData** (https://edudata.msmt.gov.cz/): stejná data podle pracoviště, IZO nebo RED_IZO, nejvýše 100 proměnných.
- **NKOD:** výkonová data tam nejsou, MŠMT tam má jen rejstříky a číselníky (ověřeno dotazem SPARQL). data.msmt.cz má prošlý certifikát.

### 1c. Je třeba žádat podle zákona 106/1999 Sb.?
- PO podle stupňů (M 3) i AP (R 13 a R 43) jsou už veřejně za jednotlivé školy. Žádost z dubna 2026, která chtěla data za RED_IZO/IZO, MŠMT vyřídilo odkazem na DSIA (viz výše).
- PAQ Research uvádí jako zdroj „data MŠMT (výkazy R 13 a M 03 k březnu 2026)“: https://www.paqresearch.cz/post/reforma-asistentu-pedagoga/. Odpovídá to těmto souborům. Zda PAQ dostal i neveřejná individuální data, nenalezeno.
- **Hmotná nouze za jednotlivé školy: není a nebude.** Podle tisku 354 bude MPSV předávat MŠMT jen agregované počty za školu s „potlačením malých hodnot, případně intervalovým vyjádřením“. Údaje „nebudou poskytovány školám, zřizovatelům ani jiným subjektům“ (důvodová zpráva, https://www.psp.cz/sqw/historie.sqw?o=10&t=354). Přes zákon 106 je proto nejspíš nedostanete. Je to odhad, ověřit. Jako náhradu lze použít M 3 odd. II (sociální znevýhodnění), jde ale o jiný pojem.

## 2. Další zdroje

- **Krajské rozpisy:** veřejnou tabulku PHAmax za jednotlivé ZŠ pro rok 2026 jsem nenašel. Dnes se PHAmax počítá jen pro školy a třídy podle § 16 odst. 9. AP v běžných ZŠ se financují přes NFN (R 43). MŠMT každoročně publikuje „Finanční prostředky stanovené ministerstvem pro školy… v roce 2026“: https://msmt.gov.cz/vzdelavani/skolstvi-v-cr/ekonomika-skolstvi/financni-prostredky-stanovene-ministerstvem-pro-skoly-a-6. Stránka se načítá přes JavaScript a obsah ani rozpad za školy se mi nepodařilo ověřit.
- **ČŠI:** InspIS portál https://portal.csicr.cz/ nabízí inspekční zprávy za jednotlivé školy. Strojová data o žácích a AP tam nejsou (ověřit). Výroční zpráva obsahuje jen agregáty.
- **PAQ / Mapa vzdělávání:** https://www.mapavzdelavani.cz/ pracuje na úrovni 206 mikroregionů (ORP). DataPAQ https://www.datapaq.cz/ je prohlížeč regionálních dat. Data za jednotlivé školy ani možnost stažení jsem nenašel.
- **Výroční zprávy škol:** jsou povinné (§ 10 ŠZ, vyhl. 15/2005 Sb., https://www.zakonyprolidi.cz/cs/2005-15). Počty žáků a AP v nich bývají, ale ve volném formátu. Hodí se spíš k ručnímu ověření.
- **Kalkulačka PHmax:** metodika MŠMT https://msmt.gov.cz/file/50973_1_1. Veřejný dataset vstupů za jednotlivé školy nenalezen.
- **ČSÚ:** jen za kraje.

## 3. Počty ZŠ podle velikosti

Zdroj: Statistická ročenka MŠMT 2025/26, tab. C1.1 a C1.2, stav k 30. 9. 2025, https://statis.msmt.gov.cz/rocenka/rocenka.asp

| Ukazatel | Všechny ZŠ | ZŠ běžné | z toho obec + kraj |
|---|---|---|---|
| Školy | 4 320 | **4 002** | 3 605 |
| s 1. stupněm / s 2. stupněm | 4 300 / 2 935 | 3 983 / 2 622 | 3 603 / 2 312 |
| **jen 1. stupeň** (dopočteno) | 1 385 | **1 380** | ~1 293 (jen obec) |
| Třídy (1./2. stupeň) | 52 482 (31 511 / 20 971) | 49 136 (29 538 / 19 598) | – |
| Žáci (1./2. stupeň) | 1 002 916 (590 254 / 412 662) | 977 829 (576 357 / 401 472) | 939 385 |

- „ZŠ pouze pro SVP“, tedy školy podle § 16 odst. 9: 318.
- **PO v běžných třídách 2025/26** (tab. C1.30.1): 3. stupeň 41 824 žáků, 4. stupeň 2 642, 5. stupeň 45.
- **Malotřídky (třídy se spojenými ročníky):** celostátní počet nenalezen. Lze ho spočítat z `v0325t`.
- **Rozložení podle počtu žáků:**
  - Pásma 0–50, 50–100 atd. publikovaná nenalezena. Lze je spočítat z `v0325c_1` (`R03013` za IZO).
  - Eurydice: „27,7 % běžných základních škol má méně než 50 žáků“, rok neuveden (asi 2025/26, což by bylo ≈ 1 100 škol): https://eurydice.eacea.ec.europa.eu/cs/eurypedia/czechia/organizace-zakladniho-vzdelavani
  - ČŠI: podíl ZŠ do 150 žáků je 50,3 % (2024/25, ze 4 293 ZŠ). Plně organizovaných je 67,2 %, jen s 1. stupněm 32,3 %. Zdroj: https://csicr.cz/CSICR/media/Prilohy/2024_p%c5%99%c3%adlohy/Dokumenty/VZ_2025_everze.pdf (tab. 5)
- **Podle naplněnosti** (PAQ, data MŠMT k březnu 2026, 3 610 škol, zřejmě veřejné běžné ZŠ):
  - průměr pod 15 žáků na třídu: **961 škol**, v průměru 49,2 žáka na školu a 12,1 žáka na třídu;
  - průměr 15 a více: 2 649 škol, v průměru 335 žáků na školu a 21,1 žáka na třídu.
  - Článek PAQ jinde uvádí 970 (nekonzistence v článku).

## 4. Typická velikost tříd

| 2025/26 | 1. stupeň | 2. stupeň | celkem |
|---|---|---|---|
| Všechny třídy (Eurydice, MŠMT) | 18,7 | 19,7 | 19,1 |
| **Jen běžné třídy** (dopočteno z C1.1 bez speciálních tříd) | **19,6** | **20,6** | 20,0 |

- ČŠI 2024/25: 19 žáků (1. st.) a 20 (2. st.), viz VZ výše.
- **Malotřídka:** pro vzorovou školu dobře sedí 2–3 třídy a 20–45 žáků, typicky s průměrem pod 15 žáků na třídu. Odpovídá tomu i PAQ: skupina pod 15 má v průměru 49 žáků. Příklady z M03 2025:
  - IZO 107722500: 2 třídy, 30 žáků
  - IZO 102668451: 3 třídy, 27 žáků
  - IZO 102642061: 2 třídy, 12 žáků
- **Návrh typologie pro příklady.** Počty škol v jednotlivých pásmech musíte spočítat z M03, publikované nejsou:
  - malotřídka: jen 1. stupeň, 1–3 třídy;
  - malá vesnická škola: 1.–5. ročník, 5 tříd, 60–110 žáků;
  - střední škola: plně organizovaná, 9–18 tříd, 200–400 žáků;
  - velká městská škola: 27 a více tříd, 600 a více žáků.

## 5. Vlastní výpočet z M03 a R43 (8. 12. 2026)

Data: `M03_2025.xlsx` (listy `v0325t` = oddíl X, třídy po ročnících; `v0325a_2` = oddíl IV, PO podle stupně; `v0325_43` = R43, PO personálního charakteru), stav k 30. 9. 2025. Skripty: `skripty/` (`xlsx2csv.py`, `skoly.py`, `skoly_js.py`) (výstup `web/skoly.js`).

**Kontrola:** běžné třídy (`R2 = 1`) dávají 48 463 tříd a 972 517 žáků, přesně jako oddíl III. Veřejné školy (obec, kraj, MŠMT) s průměrem pod 15 vycházejí 953, PAQ uvádí 961.

**Jak čteme sloupce**
- `v0325t`: `R1` = označení třídy, `R2` = typ třídy (1 = běžná), `R2b` = ročník (`A` = 10. ročník ZŠ speciální), `R3` = žáci (bez § 38/41). Jedna třída má víc řádků, pokud spojuje ročníky. Třídu řadíme k ročníku s nejvíce žáky, při shodě k nižšímu, stejně jako výkaz.
- `v0325c_1` (oddíl III): ř. 0301 celkem, 0302 1. stupeň, 0303–0307 ročníky 1–5, 0308 a 0310–0312 ročníky 6–9; sl. 2 třídy, sl. 3 žáci.
- `v0325a_2` (oddíl IV, jen běžné třídy): ř. 0401–0405 = stupeň PO 1–5, ř. 0406 celkem; sl. 2 žáci, sl. 3 zřejmě dívky. Součty sedí na ročenku (3. st. 41 824, 4. st. 2 642, 5. st. 45).
- `v0325_43` (R43): `pocet` = počet PO, `FN` = požadovány finanční prostředky (A/N), 7. znak kódu NFN `A` = škola, `B` = družina.
  - Úvazek v názvu („20 hod.“) je ze 40hodinové pracovní doby: 15,556 h odpovídá 14 h PPČ při 36 h PPČ na úvazek.
  - Všechna PO s AP dávají 22 303 úvazků, ta s požadovaným financováním 17 925. RIA uvádí 17 096 skutečných úvazků (R13). Jako „dnešní stav“ proto bereme PO s `FN = 1`.

**Model:** PHAmax podle RIA. Třídy 1. ročníku počítáme po třídách (aspoň 15 prvňáků). Hmotnou nouzi, češtinu a družinu nepočítáme (data po školách nejsou veřejná). U škol s průměrem pod 15 to nevadí, protože se tam tyto parametry nulují. U ostatních škol není směr odchylky jistý: hmotná nouze vedle příspěvku také krátí PO3 a jazykovou složku.

**Školy s průměrem pod 15 žáků na třídu**

| | všechny | z toho veřejné (obec, kraj) |
|---|---|---|
| školy | **1 174** | 953 |
| žáci | 62 696 | 47 319 |
| žáci se 3. stupněm PO | **3 798** | 2 948 |
| žáci se 4./5. stupněm | 370 | 293 |
| úvazky AP dnes (R43, FN = 1) | **1 823** | 1 399 |
| úvazky AP podle novely (24 h × 4./5. st. ÷ 32) | **278** (−85 %) | 220 |
| školy s nulovým PHAmax | 907 | 741 |
| … z nich dnes s asistentem | **686** | 572 |

**Podle velikosti školy** (úvazky AP dnes → novela, jen školní složka, bez družiny):
- 0–50 žáků: 912 škol (713 pod 15), 797 → 226 (−72 %)
- 51–100: 571 škol (286 pod 15), 1 112 → 535 (−52 %)
- 101–200: 674 škol (169 pod 15), 2 325 → 1 521 (−35 %)
- 201–350: 660 škol, 3 600 → 3 008 (−16 %)
- 351–500: 543 škol, 4 124 → 3 514 (−15 %)
- nad 500: 606 škol, 5 966 → 5 322 (−11 %)
- RIA (část Dopady podle velikosti školy) uvádí pro školy do 200 žáků pokles −36 až −37 %, nad 200 žáků −11 až −12 %. Náš výpočet se shoduje jen u větších škol. Přepočet z `kraje-data.js`: do 200 žáků −46,1 % (jen škola) a −43,4 % (s družinou), nad 200 žáků −13,5 % a −12,2 %. U malých škol je náš pokles o 6 až 10 procentních bodů vyšší než v RIA. Rozdíl nebyl rozložen na jednotlivé příčiny. Model nezahrnuje hmotnou nouzi a jazyk, které podle RIA (tabulka 4, varianta 3) tvoří v průměru asi 9 % maximálního počtu hodin, a výchozí stav bere z požadovaného financování R 43 k 30. 9. 2025, ne z ministerského základu.

**Typové školy** (počty škol, medián žáků a tříd, průměrné PO na školu, úvazky AP dnes → novela v průměru na školu):
- **Malotřídka** (jen 1. stupeň, aspoň jedna spojená třída): 980 škol, 33 žáků, 3 třídy, 668 pod 15. PO3 2,0, PO4/5 0,21. AP 0,98 → 0,38.
- **Škola jen s 1. stupněm, bez spojených tříd:** 405 škol, 80 žáků, 5 tříd, 154 pod 15. AP 2,05 → 1,44.
- **Malá úplná** (1.–9., do 250 žáků): 1 020 škol, 155 žáků, 9 tříd, 348 pod 15. AP 3,58 → 2,25.
- **Středně velká** (251–500): 948 škol, 368 žáků, 18 tříd. AP 6,86 → 5,85.
- **Velká** (nad 500): 606 škol, 616 žáků, 27 tříd. AP 9,85 → 8,78.
- Aktuální celostátní srovnání grafu včetně družin (18. 12. 2026): **17 943 → 14 430 úvazků, pokles o 19,6 % úvazků a 28,5 % přímých hodin podpory**. Bez hmotné nouze a jazykové složky. Typové profily výše zachycují původní školní složku bez přidané družiny; podrobnosti aktuálního grafu jsou v oddílu „Družiny v krajském grafu“ níže.

**GDPR (rozhodnutí iniciativy 8. 12. 2026, změněno 18. 12. 2026):** původně se počty žáků se 3. a 4./5. stupněm PO a dnešní hodiny AP zobrazovaly jen při aspoň 5 dětech (u AP 5 PO s asistentem). Dne 18. 12. 2026 iniciativa práh vypnula, protože MŠMT stejná data zveřejňuje bez prahu, kromě počtu žáků se 4./5. stupněm PO (při prahu 3 u 265 škol, `MIN_S45 = 3`): v malé škole jedno číslo prozradí konkrétní dítě. Ve `skripty/skoly_js.py` je plný práh `MIN` (0 = vypnuto, 5 = původní chování). Texty v kalkulačce o skrytých údajích zůstávají jen pro školy, které ve výkazech vůbec nejsou. Pokrytí při prahu 5 bylo: 3. stupeň 2 476 škol, 4./5. stupeň 59, AP 2 071 z 3 966; nyní 3. stupeň a AP u všech 3 966, 4./5. stupeň u 265 (práh 3).

## 6. Speciální školy a třídy, asistenti celkem (stránka „My, děti“, 8. 12. 2026)

Skript `skripty/deti.py`, výstup `web/deti-data.js`. Stav k 30. 9. 2025, jen základní vzdělávání.

- **Děti s asistentem v běžných třídách:** 33 294 doporučení AP v R 43 (`TT = B`, 7. znak KOD_NFN `A`). Podle stupně: 29 241 (3.), 4 011 (4.), 42 (5.). Školy (IZO) s aspoň jedním doporučením: 3 634 z 3 981 běžných.
- **Asistenti v ZŠ (R 13, oddíl XIV, ř. 1401d):** 30 748 fyzických osob, 21 295 přepočtených úvazků, z toho 3 146 úvazků ve speciálních třídách (sl. 6). Význam sloupců ověřen podle formuláře For1325.pdf. Data jsou za ředitelství.
- **Speciální školy a třídy (oddíl X, `R2 = 2`):** 318 škol složených jen ze speciálních tříd (`SP_SKOLY = Z`), 543 speciálních tříd ve 143 běžných školách. Celkem 3 889 tříd a 29 725 žáků, průměr 7,6 žáka na třídu, 1 420 tříd má nejvýše 6 žáků. Speciální škola nebo třída je ve 330 obcích (kód ZUJ), běžná ZŠ ve 2 591. Třídy při DD a VÚ (`R2 = 3`, 130 tříd, 674 žáků) nejsou zahrnuté.
- **Druh postižení:** oddíl VIII (speciální třídy, ř. 0801–0815, sl. 3 a 5; celkem 29 486) a oddíl IX (běžné třídy, sl. 11 a 14; celkem 108 169). Typ třídy (např. „pro autisty“) výkaz neuvádí, jen druh postižení žáků. Ve speciálních třídách je 1 859 žáků s autismem, v běžných 2 872. Děti s autismem a další vadou jsou v ř. 0810/0910.
- **Pravidla (ověřeno ve znění k 1. 9. 2026):** speciální třída má 6 až 14 žáků, podle doporučení ŠPZ 4 až 6 (vyhláška 27/2016 § 25 odst. 1). Zařazení jen na písemnou žádost zákonného zástupce, s doporučením ŠPZ a v souladu se zájmem žáka (školský zákon § 16 odst. 9, vyhláška § 20 odst. 1).
- **Kapacity speciálních škol (rejstřík, stav k 8. 12. 2026):** RŠŠZ JSON-LD (31 MB, viz 1a), ZŠ = `druh B00`, kapacita v měrné jednotce `01` (žáci). 317 z 318 speciálních škol má kapacitu dohromady 39 598 žáků, chodí do nich 25 075 (63 %). Volných míst na papíře 14 524, 56 škol je naplněno na 90 % a víc, 171 škol pod 70 %. Pro srovnání běžné ZŠ: kapacita 1 318 188, žáci 975 778 (74 %). U běžných škol se speciální třídou kapacita speciálních tříd zvlášť není. Kapacita v rejstříku je horní mez daná rozhodnutím o zápisu, neříká nic o učitelích a třídách.

## Krajský filtr grafu (16. 12. 2026)

`skripty/kraje.py` vytváří `web/kraje-data.js` z listů `v0325t`, `v0325a_2` a `v0325_43`. Běžné třídy nezrušených běžných ZŠ jsou agregované podle RED_IZO, kraj je prvními pěti znaky VUSC. Spojené třídy se řadí podle početně nejsilnějšího ročníku (při shodě nižší). Výpočet přebírá `coef` a `phamax` ze `skoly.py`. Výstup obsahuje jen součty za ČR a 14 krajů, nikoli školní údaje. V každém zveřejněném velikostním pásmu kraje je alespoň 9 škol.

Výběr kraje na úvodní stránce mění graf, souhrn, statistiky škol pod hranicí 15 a tabulku. Úvazky se porovnávají ve stejných jednotkách jako dříve: požadované financování R 43 (úvazek / 40) proti modelovým přímým hodinám / 32. Při srovnání přímých hodin je výchozí převod 36 h/úvazek, takže procentní změna hodin se liší od procentní změny úvazků. Model nezahrnuje HN, češtinu, družinu ani pravidlo koncentrace. Součet krajů je ověřen proti ČR; Jihomoravský kraj také proti nezávisle zkontrolovanému krajskému pilotu (473 škol, 77 142,4992 výchozích a 57 108,2 modelových přímých hodin týdně). Reprodukce a kontrola: `python3 skripty/kraje.py data/csv web/kraje-data.js`, `node skripty/test-kraju.mjs`.

## Družiny v krajském grafu (18. 12. 2026)

Graf nyní porovnává ředitelství běžných ZŠ včetně jejich družin. Zůstává stejných 3 966 ředitelství a stejné velikostní skupiny podle počtu žáků běžných tříd ZŠ. Z02 je k 31. 10. 2025, M03 k 30. 9. 2025. Popis výše zachycuje původní verzi bez přidané družiny.

- **Výchozí financování:** dosavadní PO ze školního R43 se ponechávají celá. Mohou již zahrnovat práci ve školském zařízení stejné právnické osoby (vyhláška 27/2016, příloha 1, personální podpora); nedopočítáváme je znovu odhadem. Přidáváme jen samostatně vykázaná PO AP v `Z02_2025.xlsx`, list `v0225_43`: `TYP = G21`, 7. znak NFN `B`, `FN = 1`, `TT = B`, shodné RED_IZO s výběrem ZŠ. Hodiny úvazku z názvu / 40 × POCET. Celkem přidaných **19 úvazků**. Kluby G22 a speciální oddělení se nepřičítají.
- **Návrh:** list `_v0225`, aktivní družiny G21, součet `R04044 + R04054` po pracovištích a RED_IZO. Podle [formuláře Z02, oddíl IV](https://dsia.msmt.cz/vystupy/region/formulare/For0225.pdf) a [pokynů](https://dsia.msmt.cz/vystupy/region/pokyny/mv0225.pdf) jde o účastníky běžných oddělení podle převažujícího stupně podpory. **1 211 účastníků × 8 h / 32 = 302,75 úvazku**. Tato složka se nenuluje při průměru ZŠ pod 15.
- **Součty:** 17 942,9922 → 14 429,503125 úvazku; pokles 3 513,489075, tedy **19,5814 %**. Převod výchozího financování × 36 a návrhu × 32 znamená pokles přímých hodin **28,5168 %**. Nejde o zjištěné odpracované hodiny.
- **Rozsah:** propojujeme právnické osoby, nikoli konkrétní děti. Nezahrnujeme 16 účastníků PO4/5 u ředitelství družin mimo výběr ZŠ. Více pracovišť se sčítá, duplicitní dvojice IZO/P_IZO nebo prázdné PO4/5 přepočet zastaví. Chybějící aktivní družinu v úplném Z02 nepřičítáme. Samostatné souhrny `under15` se nadále vztahují k původní složce ze školních výkazů a text to výslovně odlišuje od grafu včetně družin.
- **Jazyk:** ověřeno, že `v0325o.R8` je nedostatečná znalost, R9 nárok a R10 účast na přípravě ([pokyny M3, oddíl XXI](https://dsia.msmt.cz/vystupy/region/pokyny/mv0325.pdf)). R8 a R9 jsou samostatné součty, nikoli průnik požadovaný RIA. Proto jazyk zůstává vynechaný. Hmotná nouze a koncentrace také nejsou zahrnuty.

Reprodukce: převést M03 a Z02 podle `data/README.md`, spustit `python3 skripty/kraje.py data/csv web/kraje-data.js`. Kontroly: `python3 skripty/test-kraju-druziny.py`, `node skripty/test-kraju.mjs`. Kontrola jihomoravského pilotu nyní používá samostatné `schoolNow`/`schoolNov`, které zachovávají původní srovnání; `clubNow`/`clubNov` zachycují přidané složky družin. Součet obou složek musí odpovídat grafu v každém pásmu a krajské součty ČR.

## Co nenalezeno / k ověření
- Hmotná nouze za jednotlivé školy (neveřejné; k dispozici bude jen agregace pro MŠMT).
- Data k 30. 9. 2026 na DSIA (zatím 404).
- Význam sloupce `FPP` v R43. Význam R8–R10 již ověřen výše; jejich průnik ve veřejném výkazu chybí. Personální výkaz R13 je jen za ředitelství, proto se AP „dnes“ po školách bere z R43. Oddíl XIV (asistenti) je rozluštěný podle formuláře, viz kap. 6.
- Obsah stránky MŠMT „Finanční prostředky … 2026“ a příklad krajské tabulky za jednotlivé školy.
- Účastníci družiny PO4/5 již ověřeni a zahrnuti do grafu, viz oddíl výše.
