# Mapa škol a model přesunů

První verze 17. 12. 2026. Navazuje na `presun-malych-skol.md`. Společná stránka `web/fakta/male-skoly.html` (generovaná ze `skripty/sablony/male-skoly.html`); `web/mapa-skol.html` přesměrovává staré odkazy včetně parametrů. Mapová data `web/mapa-skol-data.json`, statický přehled `web/images/mapa/presuny-skol.png`. Není to návrh konkrétního rušení škol.

## Vstupy

- MŠMT M 3, 30. 9. 2025, oddíl X (`v0325t`). Počet žáků po pracovištích, ročnících a třídách, IZO, RED_IZO, typ školy, zřizovatel, obec a přesný kód adresního místa. Bez údajů o dětech s podporou; ty na mapě nezveřejňujeme.
- Rejstřík škol, 17. 12. 2026, celostátní JSON-LD. Názvy a kapacity ZŠ (B00, měrná jednotka 01). Nové školy bez žáků ve výkazu 2025 nejsou zahrnuty.
- ČÚZK / RÚIAN, REST služba `https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer`: vrstva 1 pro polohy adresních míst (`kod`), vrstva 17 pro kraje. Výstup WGS84. Geokódování používá přesnou shodu identifikátoru, nikoli odhad podle názvu obce. Hranice jsou zjednodušeny o 0,003 stupně pouze pro vykreslení.

Mapa má 4 913 pracovišť s vykázanými žáky, z toho 4 893 s přiřazenou polohou. Speciální školy jsou zobrazeny, ale nepoužívají se jako obecná alternativa běžné ZŠ. Nejvyšší povolený počet ZŠ se nedělí mezi pracoviště, protože tuto informaci vstupy nemají.

## Dvě definice uzavření

1. **Pod průměrem 15**: běžné třídy celého RED_IZO, stejně jako v existující kalkulačce. Veřejný scénář odpovídá dřívějším 953 školám / 47 319 žákům. Uzavírají se běžné třídy všech pracovišť daného poskytovatele.
2. **Pod početním minimem vyhlášky**: běžné třídy jednotlivé ZŠ IZO. Organizace školy z `ORG_SKOLY`: jen první stupeň (2) má minima 10 / 12 / 14 / 15 podle počtu tříd; úplná škola (1) má 15 při nejvýše dvou třídách v každém ročníku, jinak 17. Spojené ročníky jsou jedna třída přiřazená ročníku s nejvíce žáky, při shodě nižšímu (jako ve výkazu). Polské menšinové školy (`JAZYK_S=500`, jediný jiný vykázaný jazyk než 100) mají minima 8 / 10 nebo 10 podle § 4 odst. 3–4. Školy jen s druhým stupněm (3) nebo nejednoznačnou organizací neklasifikujeme.

Druhý scénář je **model početního kritéria, ne právní posouzení jednotlivé školy**. Výjimky zřizovatele podle § 23 odst. 4 školského zákona neznáme. Červená barva neznamená nezákonný provoz. Výsledek: 773 veřejných IZO / 43 128 žáků, nebo 985 IZO / 58 878 žáků všech zřizovatelů. Počty nejsou přímo porovnatelné s první definicí, protože jde o odlišnou jednotku a jiná minima.

Právní zdroje: https://www.zakonyprolidi.cz/cs/2005-48#p4 a https://www.zakonyprolidi.cz/cs/2004-561#p23-4.

## Přiřazení žáků

Zdroj je dvojice pracoviště a ročníku s jeho celkovým počtem žáků. Příjemce musí být nezavíraná běžná ZŠ a mít vykázaný daný ročník na pracovišti se známou polohou. Pro každého příjemce IZO se pro daný zdroj/ročník použije nejbližší způsobilé pracoviště. Ve veřejném scénáři jsou zdroje i příjemci veřejní; při všech zřizovatelích mohou přijímat i neveřejné školy. Model negarantuje jejich ochotu ani finanční dostupnost.

Vzdálenost je Haversinova vzdálenost WGS84 s poloměrem Země 6 371,0088 km. Okruh 5 / 10 / 20 km je vzdušný; nejedná se o čas dojezdu, silniční vzdálenost ani cestu z domova. Ani překročení hranice obce není důkaz nově vzniklého dojíždění.

Rezerva příjemce je kladný rozdíl nejvyššího povoleného počtu žáků IZO a všech jeho žáků ve výkazu, včetně speciálních tříd. Nezjištěná kapacita se nepoužije. Varianty využití 100 % a 50 % (zaokrouhlení dolů) jsou dva předpoklady, nikoli interval spolehlivosti. Všechna pracoviště téhož IZO sdílejí jeden kapacitní limit.

**Aktuální rozhraní:** na pokyn Martina byla volba „Využitelná rezerva“ odstraněna. Interaktivní mapa používá výhradně celý kladný rozdíl mezi kapacitou a výchozím počtem žáků (interní varianta 100). Staré parametry `fraction` v odkazech se ignorují a odstraňují z nové adresy; nemohou ponechat skrytý poloviční limit. Varianty 50 v datovém souboru, reprodukčních skriptech a níže uvedených historických srovnáních zůstávají archivem analýzy citlivosti, nikoli dostupnou volbou stránky.

Detail příjemce ukazuje povolenou kapacitu, výchozí počet všech žáků IZO, celostátní přírůstek ve vybraném scénáři, výslednou obsazenost a zbývající místa. Při více pracovištích je navíc uveden přírůstek samotného zvoleného pracoviště. Výběr kraje tuto bilanci neomezuje na žáky z vybraného kraje. Při využití 50 % rezervy se odlišuje zbývající fyzický rejstříkový prostor od počtu míst ještě použitelných v modelu.

Kontrolní příklad Jemnice (IZO 047443774): povolená kapacita 750, výchozí počet 491, přírůstek ve scénáři pod 15 / všichni zřizovatelé / 10 km / 100 % je 259, výsledný počet 750 a zbylá místa 0. Varianta 50 % dovoluje přírůstek 129, výsledný počet 620, volnou rejstříkovou rezervu 130 a zbývající místo v modelu 0.

Lineární transportní optimalizace (`scipy.optimize.linprog`, HiGHS) nejprve maximalizuje počet umístěných dětí. Cena neumístění jednoho žáka přesahuje horní mez součtu všech přípustných vzdáleností. Dále minimalizuje součet žákokilometrů. Každý žák je přiřazen právě jednou nebo zůstane bez umístění. Struktura transportního problému dovoluje celočíselné řešení; celočíselnost a omezení se ještě explicitně kontrolují. Model může dělit ročníky i kolektivy mezi příjemce. Rozdělení jednotlivých žáků při stejně dobrých optimech není unikátní.

Výběr kraje filtruje výsledky podle dnešního pracoviště žáků. Optimalizace je celostátní a dovoluje přesun přes hranici kraje, takže regionální pohledy neobsadí stejná místa opakovaně.

## Výsledky veřejného scénáře pod 15

| Okruh vzdušně | Bez místa při 100 % rezervy | Bez místa při 50 % rezervy |
|---|---:|---:|
| 5 km | 17 857 | 21 054 |
| 10 km | 974 | 2 653 |
| 20 km | 77 | 77 |

Ve všech číslech je **76 žáků bez přiřazené polohy** pracoviště. Jejich vzdálenosti neodhadujeme. Při okruhu 10 km a plné rezervě je umístěno 46 345 žáků, medián meziškolní vzdálenosti umístěných je 4,18 km a průměr 4,50 km. Jde o jeden optimální model při zadaných předpokladech; nikoli jedinou možnou organizaci přesunů.

## Omezení pro veřejné použití

Neznáme bydliště, současné dojíždění, spádové obvody, jízdní řády, kapacitu konkrétních ročníků, učitele, družiny ani podporu. Historická obsazenost a novější kapacity se mohou lišit od dnešní reality. Rejstříková rezerva není nabídka volných míst. Model je pro konkrétní přijetí optimistický a může rozdělit kolektivy. Z jeho výsledků nelze vydávat počet přesouvaných žáků za počet nově dojíždějících dětí. Stejně tak nelze z meziškolní vzdálenosti odvodit zákonnou hranici 4 km od bydliště pro dopravu.

Každý export nese označení modelu, nastavení, data vstupů a informaci o vzdušné vzdálenosti. Přesuny lze exportovat do CSV, mapu do PNG/SVG a tisknout do PDF. Statický celostátní přehled je vytvořen Matplotlibem bez mapových dlaždic.

## Místní orientace a ovládání

Interaktivní mapa používá projekci Web Mercator, aby pod polohami škol přesně seděl podklad OpenStreetMap se silnicemi a názvy obcí. Projekce ovlivňuje vykreslení, nikoli Haversinovy vzdálenosti nebo přiřazení žáků. Červené spojnice zůstávají vzdušné a nejsou nahrazeny silničními trasami.

Podklad lze vypnout přepínačem „Silnice a obce“. Při zapnutí se z `https://tile.openstreetmap.org` načítají pouze dlaždice aktuálně viditelného výřezu; při posouvání jsou požadavky krátce odložené a mimo výřez se nic nepřednačítá. Používá se běžná cache prohlížeče, jeho User-Agent a Referer. Zdroj je viditelně uveden s odkazem na licenci. Endpoint je nastavitelný atributem `data-tile-url` v HTML. Pravidla služby: https://operations.osmfoundation.org/policies/tiles/; licence a atribuce: https://www.openstreetmap.org/copyright.

PNG/SVG export vloží pouze viditelné podkladové dlaždice z cache jako data do obrázku a připojí atribuci; nevytváří offline mapový archiv ani další úrovně přiblížení. Při chybě podkladu lze přepnout na samostatnou mapu škol. Ta navíc umí místní názvy obcí odvozené z pracovišť ve výkazu, vybraná škola a její příjemci mají vlastní popisky.

Body při přiblížení rostou až do nastaveného maxima, současně mají klikací okolí alespoň 15 px pro myš a 23 px pro dotyk. Kliknutí vybírá nejbližší bod; u shodných nebo téměř shodných poloh nabídne seznam pracovišť. Vyhledávání dává přednost přesné shodě obce (např. Šatov před ulicí Vašatova). Sdílený odkaz uchovává i výřez a zapnutí podkladu.

Vyhledávání je hlavní ovládací prvek nad filtrem a mapou. Přednost má přesná shoda názvu včetně diakritiky, aby se například Práče odlišily od obce Prace. Sdílení, exporty a tisk jsou ve výchozím stavu schované v nabídce „Sdílet a stáhnout“, ovladatelné klávesnicí a zavírané kliknutím mimo ni nebo klávesou Escape. Graf vzdáleností má nadpis „Jak daleko by děti dojížděly?“ a přímo pod ním krátce vysvětluje, že jde o vzdušnou vzdálenost mezi školami. Počet přesunů přes hranici obce a další omezení jsou v rozbalovacích podrobnostech.

Při celkovém grafickém průchodu bylo záhlaví zkráceno, hledání a čtyři zbývající filtry spojeny do užšího bloku s vnitřními odstupy a dlouhá metodika sbalena. Graf vykresluje pouze vzdálenostní pásma do právě nastaveného okruhu. Odkaz `#metodika` příslušnou rozbalovací část automaticky otevře.

Po výběru školy původu se zobrazí také ostatní přesuny do stejných cílových ZŠ, včetně jejich dalších pracovišť. Jde o jeden krok přes společný cíl; další, nesouvisející cíle ostatních škol se nepřidávají. Započítávají se přesuny z celostátního scénáře, i když původ ostatních dětí leží mimo vybraný kraj. Rozpis skupin je po cílovém IZO a zdrojovém pracovišti, vždy se součtem příslušných ročníků. Nejde o tvrzení, že děti budou ve stejné třídě, ani o údaj o bydlištích jednotlivých žáků.

Kontrolní příklad při scénáři pod 15 / všichni zřizovatelé / 10 km / 100 %: Práče (36 žáků) a Oleksovice (22) míří do Prosiměřic. Obě skupiny a součet 58 jsou viditelné již po výběru Práčí. Výběr samotných Prosiměřic ukazuje stejné příchozí a kapacitní bilanci 328 + 58 = 386 z 429 míst. Sestavení okolí implementuje `web/mapa-sit.js`; příklad, více pracovišť a omezení na přímé společné cíle ověřuje `node skripty/test-mapove-site.mjs`.

Detail používá stručný strom. Kořen je přijímající škola se zkráceným názvem, kapacitou, žáky 2025, přírůstkem a výslednou obsazeností. Větve zobrazují příchozí počty ze zdrojových pracovišť; názvy jsou klikatelné a právě vybraná škola je zvýrazněná. Úplná jména a vzdálenosti zůstávají v nápovědě větví a v rozbalovacích údajích školy. Vysvětlení kapacity, vztahu k prostorám a limitu 30 žáků, rozdílných dat a optimistické povahy rezervy je v zavřené nápovědě pod stromem.

Kontrolní příklad Vranov / Šumná při scénáři pod 15 / všichni zřizovatelé / 20 km / 100 %: kořen ZŠ a MŠ Šumná má kapacitu 306, výchozí počet 168, přírůstek 125, výslednou obsazenost 293 / 306 (95,8 %) a zbývajících 13 míst. Větve jsou Vranov nad Dyjí 103 a Štítary 22. Při variantě 50 % je přírůstek 69, obsazenost 237 / 306 a 69 fyzicky zbývajících rejstříkových míst, ale žádné další místo použitelné v této variantě modelu.

Směr ukazují zakřivené šipky, čísla příslušných přesunů a jemně se pohybující směrové značky. Vybraná škola má červené přesuny, ostatní příchozí oranžové, přijímající pracoviště jsou zelená. Pohyb je omezen na vybranou síť, lze jej vypnout a při `prefers-reduced-motion` se nepoužívá. Exporty ponechávají statické šipky a počty bez animace; záhlaví exportu označuje vybranou školu a příchozí skupiny. Silniční podklad ani šipky nemění vzdálenostní model a neslibují školní autobus.

## Reprodukce a ověření

Příkazy jsou v `data/README.md`. `node skripty/test-mapy.mjs` kontroluje všech 36 scénářů: bilanci žáků, společné kapacity IZO, způsobilost ročníků, vzdálenosti a jejich limity, zakázané příjemce i monotónnost při zvětšení okruhu nebo kapacity. `python skripty/test-minima.py` ověřuje hranice právního početního kritéria.

Rozhraní zkontrolováno na 1280 a 390 px, včetně výběru školy, kraje, přepnutí definice, sdíleného URL a exportu PNG. JSON neobsahuje počty žáků s podpůrnými opatřeními ani údaje o asistentech jednotlivých škol.

## Celostátní přepočet velikosti tříd

Skript `skripty/male-skoly-tridy.py` čte stejný výkaz M 3 a shodně vybírá běžné třídy běžných nezrušených škol s nenulovým počtem žáků. Třídu identifikuje trojice IZO, P_IZO, R1, takže spojené ročníky nezvyšují počet tříd. Pod hranicí 15 se hodnotí součet žáků / počet tříd RED_IZO. Výstup `web/male-skoly-tridy.json` obsahuje přesné součty i průměry pro všechny a pro veřejné zřizovatele.

Všichni zřizovatelé: 972 517 žáků v 48 463 třídách. Po odstranění 5 366 tříd škol pod průměrem 15 zůstává 43 097 tříd s původními 909 821 žáky, tedy 21,111 žáka na třídu. Při přesunu všech 62 696 dětí do těchto tříd je výsledkem 972 517 / 43 097 = 22,566 žáka na třídu. Zaokrouhleně 21,1 → 22,6, přírůstek 1,5. Nejde o průměr školních průměrů.

Předpokládáme zánik tříd zavíraných škol a zachování počtu tříd v ostatních školách. Na rozdíl od mapy tento přepočet umístí všechny děti bez kontroly vzdáleností, kapacit a ročníků. Je to souhrnná aritmetika, nikoli odhad každé třídy, skutečného počtu otevřených tříd nebo důkaz proveditelnosti. Zvlášť nelze odvodit, kolik konkrétních tříd překročí 30 žáků.

### Naplněné přijímající školy v úvodu

Úvod místo dominantního průměru tříd ukazuje pevně označený příklad `under15-all-10-100`, celá ČR. Generátor `skripty/fakta.mjs` sčítá všechny příchozí žáky ze všech ročníků a pracovišť za cílové IZO. Přijímající ZŠ má aspoň jeden příchozí přesun; naplněná má výchozí počet všech žáků IZO + celkový přírůstek přesně rovný povolené kapacitě. Tím nepočítá pobočky jako samostatné školy. Výsledek: 564 z 1 281 přijímajících IZO na limitu. Bez umístění zůstává 1 094 žáků, z toho 196 bez známé polohy zdrojového pracoviště. Jde o výsledek konkrétního přiřazení, nikoli nutnost právě takového zaplnění při každé možné optimalizaci. Horní příklad zůstává pevný a popsaný; filtry mění výsledky mapy níže. Průměr tříd zůstává pouze v rozbalovacím vysvětlení.

### Ověření aktuální debaty (18. 12. 2026)

Úvod rozlišuje místní návrh na ukončení výuky od celostátní politiky společné správy. Prosincový [dopis vedení Děčína rodičům](https://www.mmdecin.cz/images/Dopis_rodicum_Vojanovka.pdf), podepsaný primátorem Martinem Poštou a náměstkem Narcisem Tomáškem, navrhuje ukončení vzdělávání v hlavním areálu Vojanova a přestupy žáků. Původní termín září 2027 je již překonaný: [ČTK / Metro, 17. 12. 2026](https://www.metro.cz/kraje/ustecky-kraj/decin-ma-pristi-rok-hospodarit-s-prebytkem-4-2-milionu-korun-opozice-ale-rozpocet-kritizovala-kvuli.A261217_200032_metro-usti-zpravy_air) uvádí plánovaný posun na září 2028 a oddělené budoucí rozhodování o ukončení výuky. Nové obvody byly schváleny. Jde o konkrétní městský areál, nikoli celostátní rušení škol pod průměrem 15.

[Prosincový Infoservis MŠMT](https://edu.gov.cz/infoservis-prosinec-2026/) naopak deklaruje zachování míst výuky. Není poctivé jej uvádět jako návrh na jejich plošné rušení. Prokopův výrok z května 2024 zůstává označený datem a podmínkami. Aktuální nalezené zdroje nedokládají plošný scénář použitý v našem modelu. Krátké citace v úvodu mají viditelné vypuštění zbytku věty pomocí […].

### Vyvážené uvedení demografie, komunity a výsledků (18. 12. 2026)

Úvod uvádí ekonomické a organizační přínosy spolupráce vedle hodnoty dostupné místní školy. [ČSÚ, 31. 3. 2026](https://csu.gov.cz/produkty/pocet-narozenych-byl-loni-nejnizsi-za-poslednich-240-let) dokládá pokles narozených mezi roky 2021 a 2025 o 31 %; nejde o stejný okamžitý pokles počtu žáků ve všech obcích. Rozhovor s [S. R. Kučerovou](https://www.eduin.cz/clanky/venkovska-skola-byva-vnimana-jako-horsi-nez-mestska-ale-to-je-prezity-stereotyp-rika-socialni-geografka/) a [studie Turnovska](https://esreview.soc.cas.cz/pdfs/csr/2015/04/02.pdf) poskytují podklady k životu obcí a individuálnímu přístupu. Netvrdíme univerzální příčinný účinek školy proti vylidňování.

Tvrzení o pravidelné převaze malých škol u přijímaček nebylo potvrzeno. [ČŠI 2022](https://www.csicr.cz/cz/Dokumenty/Publikace-a-ostatni-vystupy/Sekundarni-analyza-Vztah-velikosti-skoly-a-kvality), zejména kap. 2.1 a 3.2, porovnává počet a velikost tříd na 2. stupni a zahrnuje JPZ 2019. Výsledky nelze přenášet na školy pouze s 1. stupněm, které studie vynechala. Nejde o experiment s přesunem dětí ani důkaz, že zvětšení školy samo způsobí lepší výsledky. [Cermat 14. 11. 2025](https://czvv.cermat.cz/files/files/CZVV_C3282B2025%C5%982.pdf) uvádí omezení výsledků JPZ jako měřítka kvality ZŠ. Rozbalovací vysvětlení na stránce zachovává tato rozlišení.

## Přesun pouze druhých stupňů

Scénář `under15Upper` zachovává výběr poskytovatelů RED_IZO podle celkového průměru pod 15. Přesouvá pouze běžné žáky vykázané v 6.–9. ročníku. Nejde o všechny venkovské druhé stupně ani o výběr podle samotné velikosti druhého stupně. Rozhodnutí, které školy vybíráme, se tím nemění; mění se přesouvané ročníky. Žáci 1.–5. ročníku, neurčeného ročníku a speciálních tříd zůstávají. Z čistě prvostupňových pracovišť se nikdo nepřesouvá. Číslo škol znamená poskytovatele s přesouvanými druhými stupni, nikoli počet zavřených škol.

Příjemci nesmějí sami přesouvat svůj druhý stupeň a musejí daný ročník vykazovat na pracovišti se známou polohou. Rejstříkový limit zůstává společný za celé IZO a odčítají se všichni jeho původní žáci včetně prvního stupně a speciálních tříd. Nevyužíváme místa uvolněná odchodem žáků ve zdrojových školách, protože tyto školy nepřijímají přesouvané druhé stupně. Optimalizace a omezení okruhu jsou stejné jako u celých škol.

| Zřizovatelé | Škol s přesunem | Žáků | Bez místa do 5 km | Do 10 km | Do 20 km | Medián při 10 km |
|---|---:|---:|---:|---:|---:|---:|
| Všichni | 352 | 13 592 | 5 429 | 187 | 0 | 3,93 km |
| Veřejní | 184 | 8 573 | 5 292 | 187 | 0 | 5,38 km |

Vzdálenosti jsou vzdušné, medián jen umístěných žáků. Všichni zřizovatelé / 10 km: přijímá 367 IZO, na limitu jich je 69. Veřejní / 10 km: 187 přijímajících IZO, 36 na limitu. Nulový počet neumístěných v okruhu 20 km neověřuje praktickou proveditelnost ani skutečné časy dojíždění.

Kontrolní příklad Vranov nad Dyjí / všichni / 10 km: z běžných 103 žáků se přesouvá 39 (6.–9. ročník) do Šumné; 64 žáků 1.–5. ročníku zůstává. Šumná má po tomto přiřazení 168 + 39 = 207 / 306 (67,6 %) a 99 míst do limitu. Při přesunu celých škol tentýž model přidává Šumné 125 žáků z Vranova a Štítar; 293 / 306.

Nová varianta byla spočítána ze stejných archivovaných pracovišť, ročníků, GPS a kapacit jako původní model. Původních 24 scénářů a jejich vstupní hodnoty zůstaly při rozšíření identické. Kontrola přímo proti CSV M 3 ověřila počty 6.–9. ročníku; test 36 variant kontroluje, že první stupně nejsou v nových přesunech, bilance i společné kapacity platí a vzdálenosti odpovídají souřadnicím.

## Pohled na podporu asistentů (18. 12. 2026)

`scenario=assistants` není scénář rušení nebo přesunu dětí. Zobrazuje všech 1 174 poskytovatelů pod celoškolním průměrem 15, včetně malotřídek a škol pouze s prvním stupněm, celkem 1 219 běžných pracovišť s žáky. Statistika se deduplikuje za RED_IZO, stejně jako data kalkulačky.

Vstupní výkazy M 3 oddíl IV (`v0325a_2`) a R 43 (`v0325_43`), září 2025, zpracovává `skripty/mapa-asistenti.py`. V R 43 se použije AP ve škole (7. znak NFN A/a), `TT=B`, `FN=1`. Původní přímé hodiny jsou počet opatření × zlomek pracovního úvazku × 36; návrh pod hranicí 15 má školní složku 24 hodin × počet žáků ve 4./5. stupni. Součet skupiny: 65 633,3 → 8 880 přímých hodin týdně (přibližně −86,5 %). Přepočet úvazků je odlišný: původní hodiny / 36, nové / 32. Samostatnou družinu tento pohled nepočítá. Jde o předpokládanou alokaci podpory podle návrhu, nikoli odpracované hodiny nebo počet zaměstnanců.

Ochrana jednotlivých škol je totožná s kalkulačkou od 18. 12. 2026: původní hodiny AP se zveřejňují bez prahu; nová hodnota při aspoň 3 žácích ve 4./5. stupni (`MIN = 3` v `mapa-asistenti.py`). Pod prahem je null i při nule, rozmezí je 0–48 hodin. Z 1 174 poskytovatelů lze přímo zveřejnit oba údaje u 20. U dalších 1 154 je známý původní stav a lze ukázat rozmezí změny (0–48 hodin nové podpory); ostatní nemají v MŠMT žádné hodiny asistentů a doplnění údaje ze školy upřesní rozdíl. Tuto nejistotu nesmíme maskovat předvyplněním skutečné ani předpokládané nuly.

Interval pro chráněnou novou hodnotu je u všech záznamů stejný: 0–4 možní žáci × 24 = 0–96 hodin. Nepoužívá skutečný skrytý počet. Lokální ruční doplnění je výslovně označené, neodesílá se, netvoří URL ani uložený obsah. Smazaný nebo neplatný vstup není nula. Procento změny počítáme jen proti kladnému známému výchozímu stavu. Změna může být i kladná; z červené barvy pod hranicí nelze vyvozovat přesnou individuální ztrátu.

Zdroje návrhu: RIA k [tisku 354](https://www.psp.cz/sqw/historie.sqw?o=10&t=354), existující výpočet kalkulačky a [FAQ MŠMT](https://profesnirozvoj.msmt.gov.cz/aktuality/faq-k-navrhu-zmeny-systemu-podpory-asistentu-pedagoga) potvrzující omezení pod hranicí 15 s výjimkou vyšších stupňů podpory.
