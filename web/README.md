# Web iniciativy – prototyp

Statický web bez buildu a bez knihoven. Otevřete `index.html` dvojklikem v prohlížeči, nebo spusťte `python3 -m http.server` v této složce a jděte na http://localhost:8000.

## Mapa stránek

Web je cesta: zaujmout (`index.html`), vysvětlit novelu (`proc-novela.html`), informovat (`fakta.html`, `deti.html`), dojmout (`pribehy.html`), podepsat (`petice.html`). Pořadí v menu sleduje tuhle cestu, `o-nas.html` (Kdo jsme) je v patičce. Na konci každé stránky je pás s tlačítkem na petici (`<section class="sign">`). Menu a patička jsou v každém HTML souboru zvlášť (i v `../skripty/pribehy.mjs`), při změně je upravte všude.

**Pravidlo pro tvrzení:** co tvrdí vláda a RIA o novele, rozebírá `proc-novela.html`. Co se říká o inkluzi obecně, patří do mapy na `fakta.html`. Karta v `CARDS` s polem `rozbor` je tvrzení o novele: na Faktech a mýtech je jen odkazem do rozboru.

## Soubory

- `index.html` – úvodní stránka: heslo, co na novele podporujeme, kalkulačka, graf podle velikosti školy, rozcestník „Na co se lidé ptají“, citace, časová osa.
- `fakta.html` – Fakta a mýty: mapa tvrzení a vyhledávání, grafy PISA, odkazy na tvrzení o novele. Logika je v `app.js`, obsah v `data.js`.
- `petice.html` – požadavky petice.
- `o-nas.html`, `o-nas.js`, `o-nas-data.js` – Kdo jsme: zakladatel, organizace, školy a školky, osobnosti, politici. **Nový člověk nebo organizace = nový objekt v `o-nas-data.js`** (formát v hlavičce souboru). Položky s `ukazka: true` jsou vymyšlené, před spuštěním je smažte.
- `styles.css` – vzhled. Motiv školního sešitu: modrý inkoust, červený okraj pro háčky a škrty.
- `data.js` – **veškerý obsah, který se bude měnit**: karty mapy argumentů (`CARDS`), zdroje (`SRC`), data grafů, časová osa, citace. Nové tvrzení = nový objekt v `CARDS`.
- `app.js` – kalkulačka PHAmax (jeden blok: 1. domečky typických škol nebo vyhledání školy, 2. dítě a počty dětí s podporou, 3. dnes vs. podle novely s rozvrhem průměrné třídy; „Upravit všechna čísla“ pro ředitele), třída v úvodu, mapa argumentů, vyhledávání, grafy. Sdílí ho `index.html` i `fakta.html`; každá stránka spustí jen části, jejichž prvky na ní jsou. Staré odkazy `index.html#karta-…` přesměruje na `fakta.html`.
- `deti.html`, `deti.js` – stránka „My, děti“: kolik dětí potřebuje asistenta, pět stupňů podpory (rozbalovací detail podle vyhlášky 27/2016, příloha 1), proč děti nejde přesunout do speciálních škol, kraje, druh postižení.
- `deti-data.js` – generovaný soubor s celostátními a krajskými součty pro `deti.html` (výkazy M 3 a R 13 k 30. 9. 2025). Vzniká skriptem `../skripty/deti.py` z výkazů a z rejstříku škol (kapacity), ručně ho neupravujte. Jen součty za kraje a ČR, žádné údaje za jednotlivé školy.
- `pribehy.html`, `pribehy.js`, `pribehy.css` – stránka Příběhy rodin: rozcestník karet a vložený formulář Tally.
- `pribehy-data.js` – **data příběhů** (formát je popsaný v hlavičce souboru). Nový příběh = nový objekt v `PRIBEHY`.
- `pribehy/<id>.html` – samostatné stránky příběhů s náhledem pro sdílení. Vyrábí je `node ../skripty/pribehy.mjs` z `pribehy-data.js`, ručně je neupravujte. Při nasazení se skript spouští znovu, takže web je vždy podle dat; lokálně ho spusťte po každé změně příběhů.
- `images/pribehy/` – ilustrace k příběhům: `<id>-800.webp` (karta), `<id>-1200.webp` (stránka příběhu), `sdileni/<id>.jpg` (1200 × 630, náhled při sdílení). Originály jsou v `../grafika/pribehy/`.
- `skoly.js` – generovaný soubor: za každou z 3 966 běžných ZŠ název (rejstřík škol), třídy a žáci, počty dětí se 3. a se 4.–5. stupněm PO a dnešní hodiny asistentů (výkaz M 3 a příloha R 43 k 30. 9. 2025), plus souhrny typických škol. Vzniká skriptem `../skripty/skoly_js.py`, ručně ho neupravujte. **Pravidlo: údaje o dětech a asistentech jen při aspoň 5 dětech**, jinak `null` (i když je skutečnost nula), aby nešlo poznat konkrétní dítě. Pokrytí: 3. stupeň u 2 476 škol, 4./5. stupeň u 59, dnešní asistenti u 2 071.

**Po každé změně CSS, JS nebo dat** zvyšte značku `?v=…` u `<link>` a `<script>` ve všech HTML souborech, které soubor načítají (`styles.css` načítají všechny). Jinak prohlížeče návštěvníků načtou starou verzi z mezipaměti a stránka se rozbije (např. nová data se starým skriptem).

## Známá omezení prototypu

- Čísla PISA mimo ČR jsou převzatá z přehledu a z PISA 2025 Insights, ne přímo z tabulek OECD (graf zemí, karta „Výsledky klesají kvůli inkluzi“).
- Citace v sekci „Neříkají to jen rodiče“ jsou shrnutí stanovisek, ne doslovné citace. Na webu jsou tak i označené.
- Kalkulačka počítá podle RIA k tisku 354. Konečná čísla stanoví nařízení vlády. Pravidlo koncentrace (175 % průměru obce) zahrnuté není.
- Typické školy a graf podle velikosti jsou bez hmotné nouze a češtiny (data po školách nejsou veřejná). U škol s průměrem pod 15 to výsledek nemění, u větších škol je novela spíš podhodnocená.
- „Dnes“ = úvazky asistentů, na které školy v příloze R 43 žádaly peníze (17,9 tis.; RIA uvádí 17,1 tis. skutečných úvazků). Výkaz R 13 (asistenti v oddíle XIV, ř. 1401d) je jen za ředitelství, ne za školu, proto ho používáme jen pro celostátní a krajské součty na stránce „My, děti“.
- Data jsou k 30. 9. 2025. Výkaz k 30. 9. 2026 zatím na DSIA není.
- Písma jsou systémová (Charter na Macu, jinde Cambria nebo Georgia), takže se vzhled mezi zařízeními liší.
- Odkaz na podpis petice zatím není, `petice.html` ukazuje jen požadavky.
- Náhledový obrázek pro sdílení (og:image) mají zatím jen stránky příběhů.
- Kalkulačka snižuje hodiny za hmotnou nouzi postupně (polovina až při 20 %), RIA a rozbor říkají „nad 10 % na polovinu“.
- Na stránce Kdo jsme jsou zatím ukázková, vymyšlená jména (`ukazka: true`).
- Volná místa ve speciálních školách jsou z rejstříku (nejvyšší povolený počet žáků), tedy horní mez, ne skutečně obsazené učebny a učitelé. Rejstřík je k prosinci 2026, žáci k 30. 9. 2025.
