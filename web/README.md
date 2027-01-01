# Web iniciativy

Statický web bez buildu a bez knihoven. Otevřete `index.html` dvojklikem v prohlížeči, nebo spusťte `python3 -m http.server` v této složce a jděte na http://localhost:8000.

## Mapa stránek

Web je cesta: zaujmout (`index.html`), vysvětlit novelu (`proc-novela.html`), informovat (`fakta.html`, `deti.html`), dojmout (`pribehy.html`), podepsat (`petice.html`). Pořadí v menu sleduje tuhle cestu, `o-nas.html` (Kdo jsme) je v patičce. Na konci každé stránky je pás s tlačítkem na petici (`<section class="sign">`). Menu a patička jsou v každém HTML souboru zvlášť (i v `../skripty/pribehy.mjs`), při změně je upravte všude.

**Pravidlo pro tvrzení:** co tvrdí vláda a RIA o novele, rozebírá `proc-novela.html`. Otázky o inkluzi obecně patří do `fakta-data.js`; přehled je na `fakta.html` a podrobné stránky v `fakta/`. Každé tvrzení je na jednom místě.

## Soubory

- `index.html` – úvodní stránka: heslo, co na novele podporujeme, kalkulačka, graf podle velikosti školy, rozcestník „Na co se lidé ptají“, citace, časová osa.
- `fakta.html`, `fakta.js`, `fakta-data.js` – stručný přehled hlavních otázek o společném vzdělávání. Obsah je ve `fakta-data.js`; podrobné stránky vyrábí `node ../skripty/fakta.mjs` do `fakta/<id>.html`. Generátor se spouští i při nasazení. Grafy PISA jsou na detailu tématu výsledků.
- `fakta/<id>.html` – vygenerované podrobné stránky témat. Ručně je neupravujte; po změně `fakta-data.js` spusťte generátor.
- `petice.html` – požadavky petice a přehled veřejných stanovisek, ze kterých vycházejí. Zdroj i pro krátkou adresu `/petice/`: `node skripty/petice-url.mjs` z kořene repozitáře generuje `web/petice/index.html` s odkazy od kořene webu. Kopii ručně neupravovat; generátor běží i při nasazení. Původní `/petice.html` zůstává funkční, canonical a OG URL obou verzí jsou `/petice/`. Veřejný hosting obslouží také adresu `/petice` bez lomítka (ověřeno HTTP 200); místní Python server ji přesměruje na `/petice/`.
- `navrh-epetice.html` – úplné znění petice zveřejněné v ePetici.
- `o-nas.html`, `o-nas.js`, `o-nas-data.js` – Kdo jsme: zakladatel, organizace, školy a školky, osobnosti, politici. **Nový člověk nebo organizace = nový objekt v `o-nas-data.js`** (formát v hlavičce souboru).
- `styles.css` – vzhled. Motiv školního sešitu: modrý inkoust, červený okraj pro háčky a škrty.
- `data.js` – data kalkulačky, grafů, časové osy a citací na úvodní stránce a detailu výsledků.
- `kraje-data.js` – generované agregace grafu podle velikosti školy za ČR a 14 krajů, školy a družiny z M 3, Z 2 a R 43 za rok 2025. Samostatný souhrn pod 15 je z profilů škol M 3 a R 13 za září 2026. Nejdříve vygenerujte profily podle `data/README.md`. Obnova: `python3 skripty/kraje.py data/csv web/kraje-data.js` z kořene repozitáře. Výstup obsahuje jen krajské a celostátní součty. Model přebírá ze `skoly.py`. Výběr kraje aktualizuje graf, souhrn, statistiky pod hranicí 15 a tabulku; parametr `?kraj=CZ064#data` umožňuje sdílení konkrétního kraje. Graf srovnává úvazky (výchozí 36 a modelové 32 hodin přímé práce na úvazek), nikoli přímé hodiny.
- `app.js` – kalkulačka PHAmax, grafy, citace a časová osa. Sdílí ho úvodní stránka a detail tématu výsledků; každá stránka spustí jen části, jejichž prvky na ní jsou.
- `deti.html`, `deti.js` – stránka „My, děti“: kolik dětí potřebuje asistenta, pět stupňů podpory (rozbalovací detail podle vyhlášky 27/2016, příloha 1), proč děti nejde přesunout do speciálních škol, kraje, druh postižení.
- `deti-data.js` – generovaný soubor s celostátními a krajskými součty pro `deti.html` (výkazy M 3 a R 13 k 30. 9. 2026). Vzniká skriptem `../skripty/deti.py` z výkazů a z rejstříku škol (kapacity), ručně ho neupravujte. Jen součty za kraje a ČR, žádné údaje za jednotlivé školy.
- `pribehy.html`, `pribehy.js`, `pribehy.css` – stránka Příběhy rodin: rozcestník karet a vložený formulář Tally.
- `pribehy-data.js` – **data příběhů** (formát je popsaný v hlavičce souboru). Nový příběh = nový objekt v `PRIBEHY`.
- `pribehy/<id>.html` – samostatné stránky příběhů s náhledem pro sdílení. Vyrábí je `node ../skripty/pribehy.mjs` z `pribehy-data.js`, ručně je neupravujte. Při nasazení se skript spouští znovu, takže web je vždy podle dat; lokálně ho spusťte po každé změně příběhů.
- `images/pribehy/` – ilustrace k příběhům: `<id>-800.webp` (karta), `<id>-1200.webp` (stránka příběhu), `sdileni/<id>.jpg` (1200 × 630, náhled při sdílení). Originály jsou v `../grafika/pribehy/`.
- `images/sdileni/` – náhledové obrázky hlavních stránek (1200 × 630). Po změně názvů je z kořene projektu obnovte příkazem `swift skripty/og-obrazky.swift`; na macOS může být potřeba nastavit zapisovatelnou cestu pro cache modulů Swiftu. Samotný náhled hlavní stránky vytvoří `swift skripty/og-obrazky.swift --only-index` do `index-kalkulacka-v2.jpg` (otázka a symbolická karta vyhledání školy bez modelových výsledků). Starší `index.jpg` je ponechaný; nová adresa obrázku umožní obnovit cache náhledu na Facebooku.
- `skoly.js` – generovaný soubor: za každé z 3 972 ředitelství běžných ZŠ název (rejstřík škol), třídy a žáci, počty dětí se 3. a se 4.–5. stupněm PO a odhad hodin z úvazků asistentů (výkazy M 3 a R 13 k 30. 9. 2026), plus souhrny typických škol. Vzniká skriptem `../skripty/skoly_js.py`, ručně ho neupravujte. **Pravidlo: počty dětí se 4./5. stupněm ve škole i družině až od 3 dětí**, jinak `null` včetně nuly. Ostatní údaje se přebírají z veřejných dat MŠMT bez dřívějšího prahu 5.

**Po každé změně CSS, JS nebo dat** zvyšte značku `?v=…` u `<link>` a `<script>` ve všech HTML souborech, které soubor načítají (`styles.css` načítají všechny). Jinak prohlížeče návštěvníků načtou starou verzi z mezipaměti a stránka se rozbije (např. nová data se starým skriptem).

## Známá omezení

- Citace v sekci „Neříkají to jen rodiče“ jsou shrnutí stanovisek, ne doslovné citace. Na webu jsou tak i označené.
- Kalkulačka počítá podle RIA k tisku 354. Konečná čísla stanoví nařízení vlády. Pravidlo koncentrace (175 % průměru obce) zahrnuté není.
- Typické školy a graf podle velikosti jsou bez hmotné nouze a češtiny. Hmotná nouze po školách není veřejná; jazykové údaje M3 neobsahují přesný průnik nároku na podporu a nedostatečné znalosti češtiny. U škol s průměrem pod 15 se tyto složky nulují, u ostatních škol se výsledek může změnit oběma směry kvůli kombinaci příspěvků a krácení.
- Graf od 18. 12. 2026 zahrnuje družiny na obou stranách. K PO vykázaným školou (mohou již zahrnovat družinu stejného subjektu) přidává pouze samostatně vykázané AP běžných družin z `v0225_43` (19 úvazků). Model přidává 8 hodin za každého účastníka PO4/5 z `_v0225` (1 211 účastníků, 302,75 úvazku). Spojení přes RED_IZO, bez samostatných ředitelství družin mimo výběr ZŠ. Celkem 17 942,9922 → 14 429,503125 úvazku (−19,6 %), přímé hodiny −28,5 %. Souhrn pod 15 zůstává samostatnou školní složkou; kalkulačka družinu nadále umožňuje doplnit ručně. Podrobná metodika: `../metodika/reserse-data-o-skolach.md`, oddíl „Družiny v krajském grafu“.
- Kalkulačka a stránka My, děti odpovídají výkazům ze září 2026. Školní výchozí podpora je odhad z úvazků R 13 (1401d, sloupce 4 minus 6) při 36 h týdně. První ročník už je zahrnut. Hlavní srovnání je pouze za školu. Jeden doplňkový řádek připočítává v návrhu družinu z října 2025 podle shody RED_IZO nebo z vlastního zadání. Krajský graf včetně družin zůstává na rok 2025. Podrobný postup je v [datové dokumentaci](../data/README.md).
- Uložené výpočty bez `dataYear` zachovávají školní údaje 2025 a původní rozsah. Nový výběr školy načítá rok 2026. Skrytý počet v profilu vidí uživatel jako rozmezí 0–2.
- Písma jsou systémová (Charter na Macu, jinde Cambria nebo Georgia), takže se vzhled mezi zařízeními liší.
- Petice je od 22. 12. 2026 zveřejněná v ePetici: https://portal.gov.cz/e-petice/2318-asistenti-pedagoga-tam-kde-je-deti-potrebuji. U výzvy vždy nabízíme vedle sebe podporu e-mailem a oficiální podpis na gov.cz (`podpora.css`, také v šablonách `skripty/fakta.mjs`, `skripty/sablony/male-skoly.html` a `skripty/pribehy.mjs`). V menu vede „Petice“ na vysvětlení požadavků. Na stránce petice a u úplného znění se mění na „Podepsat“. Podporu e-mailem počítáme zvlášť. Používejte tuhle veřejnou adresu; odkazy na obcan.portal.gov.cz vedou nepřihlášené rovnou na přihlášení.
- Volná místa ve speciálních školách jsou z rejstříku (nejvyšší povolený počet žáků), tedy horní mez, ne skutečně obsazené učebny a učitelé. Rejstřík je k prosinci 2026, žáci k 30. 9. 2026.

## Revize kalkulačky 16. 12. 2026

- Neznámé PO3/PO4/5 zůstávají ve veřejném datasetu `null`. Na Martinův pokyn se ve formuláři předvyplní 0 jako výslovný předpoklad orientačního odhadu. Stav `assumedCounts` tyto nuly odlišuje od známých nebo ručně zadaných hodnot; u výsledku se označí, pokud jej ovlivňují. Ručně vyprázdněná potřebná hodnota stále blokuje součet a rozdíl. Pod celoškolním průměrem 15 neznámé PO3 součet neblokuje, protože se nulují. Uživatelem zadaná nula se přijímá. Volba typu dítěte nemění počty školy.
- Chybějící výchozí hodiny se nedopočítávají celostátním průměrem. Po změně PO v typovém profilu zůstává medián jako pevná srovnávací základna, výslovně označená jako medián původního typu. Počty PO lze měnit i tlačítky se šipkami, nejméně na nulu; šipka z prázdného pole představuje ruční zadání.
- Výsledkové karty ukazují pouze celkové týdenní hodiny. Pomocné průměry na třídu se nezobrazují. Rozdíl s R 43 je pouze za školu (bez modelové družiny).
- `liftTo15` znamená scénář bez omezení minimální naplněností, nikoli přidání žáků: vypnout celoškolní nulování, koeficienty 2.–5. a 6.–9. nejméně 0,8, počet skutečně způsobilých prvních tříd zachovat. Shoduje se s `ph_lift` v Pythonu. Základní předpočítané souhrny se nemění.
- Omezení dat (30. 9. 2025, hmotná nouze, koncentrace, jazyk a družina) jsou viditelná v části „Jak výsledek číst“. Výzva k doplnění neznámých údajů zůstává přímo u výsledku.
- Regresní kontrola: `node skripty/test-kalkulacky.mjs` (včetně porovnání JS a Pythonu; vyžaduje Python 3).

Na Martinův pokyn byl pomocný scénář bez hranice 15 odstraněn z rozhraní kalkulačky. „Jak počítáme“ vysvětluje pouze standardní výsledek; technické sazby a zdroje jsou v dalším rozbalovacím detailu. Funkce pro historickou analýzu scénáře zůstává otestována, ale už se v rozhraní nevolá.

## Volitelný obecní podíl HN a podrobný výstup, 21. 12. 2026

- `obecPct` je podíl HN mezi žáky v obci v procentech. Prázdné pole znamená neznámý údaj a zachovává původní výpočet bez koncentrace. Formulář přijímá desetinnou čárku i tečku. Neplatný, nulový nebo vyšší než 100% podíl blokuje součet s vysvětlením; při nulové obecní hranici není relativní překročení definováno. Při výběru jiné školy nebo typu se pole vyprázdní.
- Nominální hranice je 10 %; koncentrační hranice je 1,75 × obecní podíl. Zvolíme přísnější z obou krácení (nižší hranici), nesčítáme je. HN se nad použitou hranicí počítá po 1 h místo 2 h. PO3 a jazyk snižujeme podle relativního překročení nejvýše na polovinu. PO4/5 ve škole a družině se nekrátí. Souběh krácení, strop PO3/jazyka a jejich oddělení od PO4/5 jsou výslovně označené modelové předpoklady; neprezentujeme je jako konečné právní pravidlo.
- Dynamické vysvětlení uvádí školní podíl HN, obě dostupné hranice, zvolený mechanismus a procento krácení. Rozpis příspěvků ukazuje šipkou hodiny před a po krácení. Při celoškolním průměru pod 15 zůstává pouze PO4/5; HN a koncentrace tuto výjimku nemění. Neznámé PO stále blokuje součet, kde je potřebné.
- Nová sekce „Podrobný výsledek: hodiny a úvazky“ ukazuje výchozí a nové přímé hodiny, přepočtené úvazky a oddělené absolutní/procentní změny. Výchozí úvazek = 36 přímých hodin, nový = 32. Nulový výchozí stav nemá procentní změnu. Na obou stranách zachovává stejný rozsah družiny jako původní srovnání. Rozmezí chráněných počtů se zobrazuje i v rozpisu a součtu; nepřevádí se na zdánlivě známou nulu.
- Aktuální stav se zadává souhrnnými přímými hodinami ZŠ bez družiny; kódy PO a finanční odhady zatím nejsou součástí výpočtu. Krajské a typové souhrny se nemění a dál vynechávají HN, jazyk a koncentraci podle své metodiky.
- Ověření: rozšířená regrese `node skripty/test-kalkulacky.mjs`; 3 030 porovnání s uloženým výpočetním jádrem NikaEdu pro různé obecní podíly a počty HN/PO3 (rozdíl nejvýše 0,00000043 h kvůli zaokrouhlení NikaEdu). Browser: desktop 1280 px a mobil 390 px, čárka v procentu, neplatných 101 %, návrat k prázdnému poli, reset při volbě ZŠ Kuchařovice a zachování rozmezí školy/družiny. Bez chyby výpočtu a bez přetékání stránky; v místním náhledu pouze existující CORS chyba Cloudflare Analytics a chybějící favicon.

U vybrané školy se skrytými výchozími hodinami je nabídnuto výslovné tlačítko pro srovnání s mediánem stejného typu. Režim `reference` rozlišuje srovnávací medián od údaje konkrétní školy. Volba srovnávacího mediánu nemění počty dětí ani jejich předpoklady. Popis hranice 15 se pod výsledkem uvádí jen jednou.

Po celkovém průchodu texty má každá část jednu úlohu: karty ukazují hodiny a zdroj výchozí hodnoty; pod nimi je rozdíl a jedna související věta o podpoře dítěte. „Jak výsledek číst“ popisuje význam a omezení, „Jak počítáme“ postup a jeho vnořený detail obsahuje sazby, přepočty a zdroje. Samostatná nápověda u výchozích hodin a duplicitní seznam zdrojů byly odstraněny. Volba podpory dítěte při zadaném nulovém počtu vyzve k jeho zahrnutí do vstupů; hodnotu sama nemění.

Skryté počty se nyní předvyplňují nulou s poznámkou pro ředitele u vstupů. Při ručním vyprázdnění potřebného pole je výzva přímo v kroku 2, včetně možnosti potvrdit nulu tlačítkem.

## Uložení, tisk a upozornění na hranice, 21. 12. 2026

- Kalkulačka uvádí počet žáků chybějících do celoškolního průměru 15. Nad hranicí upozorní na pokles pod ni při úbytku nejvýše tří žáků; uvede současný součet příspěvků, které by hranice nulovala. Nejde o simulaci skutečného odchodu konkrétních dětí: ostatní parametry držíme beze změny. Pod hranicí neslibujeme přesný zisk při příchodu dětí bez znalosti jejich rozdělení do tříd a potřeb. U skupin 2.–5. a 6.–9. upozorňujeme na nejbližší skok koeficientu u průměrů 18/24/27, je-li nejvýše tři žáky daleko; změna hodin se týká pouze příspěvku za příslušné třídy.
- „Uložit výpočet“ stáhne soubor JSON. „Načíst výpočet“ jej otevře místně, bez odesílání na server. Zachovávají se všechny ruční vstupy, prázdná pole, desetinný obecní podíl, zdroj výchozího stavu, rozsah družiny a značky předpokládaných/skrytých údajů. Soubor nese verzi formátu a modelu (`CALC_MODEL`); při budoucí změně výpočtových pravidel je nutné změnit i identifikátor modelu. Neznámá verze nebo neplatný soubor se odmítne před změnou zadání. Odkaz na školu nadále otevírá historická data, nikoli uložený vlastní výpočet.
- „Vytisknout / uložit PDF“ používá tisk prohlížeče. Událost `beforeprint` sestaví samostatný přehled s datem, verzí modelu, vstupy, zdrojem výchozích hodin, srovnáním, rozpadem nového výsledku, rozsahem družiny, krácením a předpoklady. Ostatní části webu se netisknou. Skryté údaje zůstávají označené jako skryté, rozmezí zůstávají rozmezími. Vzhled je v samostatném `kalkulacka-export.css` načítaném jen úvodní stránkou.
- Ověřeno: regrese výpočtu a hranic; validace formátu/modelu; skutečné uložení a načtení ručního scénáře i ZŠ Kuchařovice se skrytými počty (0–64 hodin se zachová); odmítnutí poškozeného souboru bez změny zadání; zkušební dvoustránkové PDF v Chrome s kontrolou textu a první strany; šířky 1280 a 390 px bez přetékání. Místní konzole obsahuje jen dříve známé chyby externí analytiky / faviconu.

## Výchozí stav v hodinách nebo úvazcích, 21. 12. 2026

- Volba u výchozího stavu přepíná hodiny a součet přepočtených úvazků. Nový vstup úvazků přijímá desetinnou čárku i tečku a nulu; prázdné pole znamená neznámou hodnotu. Neplatný součet se označí a nelze jej uložit. Jeden dnešní úvazek se převádí na 36 přímých hodin. Kanonická hodnota `now` zůstává v hodinách, přepnutí jednotky samo nemění její přesnost, zdroj ani rozsah družiny. Při ručním zadání platí stejně jako u hodin rozsah ZŠ bez družiny.
- Soubor zachová volbu `state.nowUnit`; starší soubory bez ní se načtou v hodinách, verze modelu se nemění. Tisk uvádí přepočet i výchozí přímé hodiny. Ověřen převod 4,75 úvazku na 171 hodin, přepínání beze změny hodnoty, uložení/načtení jednotky, tisk, nula/prázdné/neplatné zadání a mobilní i desktopový náhled.

## Měření návštěvnosti

Cloudflare Web Analytics používá ručně vložený měřicí skript ve všech HTML stránkách a v generátorech `skripty/pribehy.mjs` a `skripty/fakta.mjs`. Nové stránky musí obsahovat stejný snippet před `</body>`. Token je veřejný identifikátor webu, nikoli přístupový klíč. V Cloudflare ponechte „Enable with JS Snippet installation“; doména používá DNS only a automatické vkládání proto nefunguje. Měření neposílá vstupy kalkulačky ani formulářů.


### Materiály školy z kalkulačky

`skolni-balicek.js` dostává aktuální `read()`, stav kalkulačky a stejnou funkci `phamax`. Vyrábí A4 plakát (tisk / uložení do PDF), PNG 1200×1200 a text pro Facebook. Nezapisuje na server. Výpočet je za ZŠ bez družiny; chybějící údaje zůstávají pojmenované. Veřejný export nahrazuje malé PO4/5 včetně ručně zadané nuly intervalem pro 0–2 děti; malé ručně doplněné HN/jazykové skupiny také chrání. Odkaz na školu obsahuje jen její veřejný klíč, nikoli doplněné hodnoty. QR `images/qr-vyzva.svg` vede přímo na státní ePetici č. 2318 na portal.gov.cz. Listinné podpisové archy nejsou součástí výchozího balíčku. Ověření: `node skripty/test-skolni-balicek.mjs` a `node skripty/test-kalkulacky.mjs`.

`skoly-podpora.html` a `skoly-podpora.js` pouze připravují úplný text žádosti o institucionální připojení ke čtyřem požadavkům. Odeslání provádí až uživatel ze své pošty. Žádné automatické přidání, zveřejnění, serverový zápis nebo navýšení počtu podpisů. Před zveřejněním se samostatně ověřuje oprávnění jednat za školu a výslovný souhlas s přesným rozsahem uvedení. Verze požadavků je součástí žádosti.
