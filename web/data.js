/* Obsah webu: karty mapy argumentů a data grafů.
   Přidání tvrzení = přidání jednoho objektu do CARDS.
   Čísla označená v poli "verify" před zveřejněním ověřit v primárním zdroji. */

const SRC = {
  t354: { label: "Sněmovní tisk 354, důvodová zpráva a RIA", url: "https://www.psp.cz/sqw/historie.sqw?o=10&t=354" },
  paq26: { label: "PAQ Research: reforma asistentů pedagoga (10/2026)", url: "https://www.paqresearch.cz/post/reforma-asistentu-pedagoga/" },
  paq25: { label: "PAQ Research: Co je to ve skutečnosti inkluze (11/2025)", url: "https://www.paqresearch.cz/post/inkluze/" },
  stech: { label: "S. Štech: Stav tzv. inkluze v ČR očima statistik (2019)", url: "https://www.rizeniskoly.cz/casopisy/rizeni-skoly/stav-tzv-inkluze-v-cr-ocima-vybranych-statistik.m-6165.html" },
  eklep: { label: "Připomínky k návrhu (eKLEP): SMS ČR, SMO ČR, ochránce práv dětí", url: "https://odok.gov.cz/portal/veklep/material/pripominky/KORNDUVFCEIZ/" },
  pisaCz: { label: "OECD: PISA 2025 Country Note Czechia", url: "https://mzv.gov.cz/file/6275910/PISA_2025_Czechia_Country_Profile.pdf" },
  pisaIns: { label: "OECD: PISA 2025 Insights and Interpretations", url: "https://hm.ee/sites/default/files/documents/2026-09/PISA2025%20Insights%20and%20interpretations_FINAL_v2.pdf" },
  pisa18: { label: "ČŠI: národní zpráva PISA 2018", url: "https://csicr.cz/html/2019/Narodni_zprava_PISA_2018/resources/_pdfs_/PISA_2018_narodni_zprava_37.pdf" },
  timss: { label: "ČŠI: národní zpráva TIMSS 2023, 4. ročník", url: "https://csi.gov.cz/CSICR/media/Prilohy/2024_p%c5%99%c3%adlohy/Dokumenty/TIMSS_2023_4_rocnik_v7.pdf" },
  easie: { label: "EASIE: Cross-Country Report 2022/23", url: "https://www.european-agency.org/resources/publications/EASIE-2022-2023-CCR" },
  msmt16: { label: "PAQ/STEM pro MŠMT: vzdělávání podle § 16 odst. 9 (2023)", url: "https://edu.gov.cz/wp-content/uploads/2023/04/Final_Vyzkumna_zprava_§_16_9_MSMT_PAQ_STEM.pdf" },
  szumski: { label: "Szumski, Smogorzewska & Karwowski 2017, Educational Research Review 21", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9258849/" },
  kalambouka: { label: "Kalambouka a kol. 2007, Univ. of Manchester", url: "https://research.manchester.ac.uk/en/publications/the-impact-of-placing-pupils-with-special-educational-needs-in-ma/" },
  hehir: { label: "Hehir a kol. 2016, Abt Associates", url: "https://abtglobal.com/insights/publications/report/summary-of-the-evidence-on-inclusive-education" },
  ruijs: { label: "Ruijs, Van der Veen & Peetsma 2010", url: "https://dare.uva.nl/id/62ccade7-24e0-4f51-bf2d-f992ec4695c2" },
  fletcher: { label: "Fletcher 2010, Journal of Policy Analysis and Management", url: "https://ideas.repec.org/a/wly/jpamgt/v29y2010i1p69-83.html" },
  balestra: { label: "Balestra, Eugster & Liebert 2022, Review of Economics and Statistics", url: "https://ideas.repec.org/a/tpr/restat/v104y2022i3p602-618.html" },
  kalibro: { label: "Seznam Zprávy: inkluze rychlejší žáky nebrzdí (5. 1. 2026)", url: "https://www.seznamzpravy.cz/clanek/domaci-zivot-v-cesku-inkluze-rychlejsi-zaky-nebrzdi-naznacuji-vysledky-testovani-294864" },
  talis: { label: "ČŠI: shrnutí TALIS 2024", url: "https://csicr.cz/CSICR/media/Prilohy/2024_p%c5%99%c3%adlohy/Dokumenty/Shrnuti_TZ_TALIS.pdf" },
  idea: { label: "IDEA CERGE-EI: Odchody z učitelské profese (2022)", url: "https://idea.cerge-ei.cz/files/IDEA_Studie_6_2022_Odchody_z_ucitelske_profese/files/extfile/IDEA_Studie_6_2022_Odchody_z_ucitelske_profese.pdf" },
  diss: { label: "UCL: studie DISS o asistentech (Blatchford, Webster)", url: "https://www.ucl.ac.uk/ioe/research-projects/2019/nov/are-sen-teaching-assistants-effective" },
  eef: { label: "EEF: Teaching Assistant Interventions", url: "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/teaching-assistant-interventions" },
  csiKoop: { label: "ČŠI 2025: spolupráce učitele a asistenta", url: "https://csicr.cz/CSICR/media/Prilohy/2024_p%c5%99%c3%adlohy/Dokumenty/Shrnuti_TZ_Kooperace.pdf" },
  prima: { label: "CNN Prima News: Co je to inkluze (12/2026)", url: "https://cnn.iprima.cz/co-je-to-inkluze-zmapovali-jsme-kolika-deti-se-tyka-i-s-cim-pomaha-co-se-ma-zmenit-528763" },
};

const BRANCHES = [
  { id: "vysledky", name: "Výsledky a kvalita výuky" },
  { id: "kdo", name: "Kdo do běžné školy patří" },
  { id: "lide", name: "Učitelé a asistenti" },
  { id: "trida", name: "Bezpečnost ve třídě" },
  { id: "penize", name: "Diagnózy a peníze" },
  { id: "novela", name: "Co dělá novela" },
];

/* Tvrzení. Na stránce Fakta a mýty (fakta.html) jsou v mapě a FAQ všechna kromě těch s polem rozbor:
   ta jsou o samotné novele, rozebírá je proc-novela.html (kotva v poli rozbor) a Fakta a mýty na ně jen odkazují.
   Volitelné pole detail = odkaz na podrobnější výklad tématu jinde na webu. */
const CARDS = [
  {
    id: "vysledky-klesaji", branch: "vysledky", label: "Výsledky klesají kvůli inkluzi",
    claim: "Výsledky dětí klesají. Může za to inkluze.",
    short: "Výsledky klesají téměř ve všech vyspělých zemích, i tam, kde děti se speciálními potřebami učí odděleně. Německo se sítí speciálních škol ztratilo v matematice od roku 2012 stejně jako Finsko, inkluzivní Itálie jen třetinu toho.",
    truth: "České výsledky v PISA opravdu klesají, v matematice z 499 bodů (2018) na 477 (2025), a slabých žáků přibývá. To je vážný problém. Jen ho nezpůsobila inkluze.",
    data: [
      "Největší české propady přišly před reformou z roku 2016: matematika 2003→2009, čtení do roku 2009, přírodní vědy 2012→2015. V PISA 2018, prvním testu po reformě, byly výsledky stejné nebo lepší.",
      "Čtvrťáci, kteří celou školu prošli už po reformě, měli v TIMSS 2019 nejlepší matematiku od roku 1995.",
      "Země s vyšším podílem žáků mimo běžné školy ztratily v matematice 2012–2025 v průměru 31 bodů, inkluzivní 29. Míra oddělování pokles nepředpovídá (graf níže).",
      "OECD píše, že výsledky klesaly dlouho před pandemií. Od roku 2018 nejvíc ztratili nejlépe situovaní žáci, ne ti slabší.",
      "Podíl dětí ve speciálních třídách a školách se v letech 2016–2020 změnil jen z 3,1 na 2,8 %. Takový přesun celostátní průměr pohnout nemůže.",
    ],
    t354: "Škrtat podporu kvůli poklesu výsledků je léčba špatné nemoci. Děti bez asistenta budou mít horší výsledky a ostatním to nepomůže.",
    chart: "pisa-countries",
    sources: ["pisaCz", "pisaIns", "pisa18", "timss", "easie", "msmt16"],
    verify: "Čísla PISA mimo ČR ověřit v tabulkách OECD.",
  },
  {
    id: "zdrzuji", branch: "vysledky", label: "Zdržují ostatní děti",
    claim: "Děti se speciálními potřebami zdržují ostatní. Běžné a nadané děti nikoho nezajímají.",
    short: "Desítky studií z mnoha zemí ukazují, že spolužáci v inkluzivních třídách v průměru nic neztrácejí. Výjimkou je dítě s vážnými poruchami chování ve třídě bez podpory. Právě tam asistent pomáhá všem.",
    truth: "Malý negativní efekt u spolužáků dětí s vážnými poruchami chování výzkum opravdu našel, zhruba 0,04–0,05 směrodatné odchylky. A péče o nadané děti je v Česku slabá, jen to s inkluzí nesouvisí.",
    data: [
      "Metaanalýza 47 studií (Szumski a kol. 2017): malý pozitivní efekt na spolužáky.",
      "Přehled 40 zjištění (Kalambouka a kol. 2007): 53 % neutrálních, 15 % negativních, zbytek pozitivních nebo smíšených.",
      "Přehled přes 280 studií z 25 zemí (Hehir a kol. 2016): spolužák s postižením ostatním ve většině případů neškodí.",
      "Švýcarská studie (Balestra a kol. 2022): negativní efekt závisí na rozložení dětí a na podpoře. Nejvíc trpí samotné děti se SVP a slabší spolužáci.",
      "Česká data testování Kalibro (116 škol) naznačují, že třídy se žáky se SVP spolužáky výrazně nebrzdí. Je to novinářská analýza, ne studie.",
    ],
    t354: "Riziko pro ostatní děti vzniká tam, kde chybí podpora. Novela ji bere právě tam: malým školám asi 80 % úvazků asistentů.",
    sources: ["szumski", "kalambouka", "hehir", "ruijs", "fletcher", "balestra", "kalibro"],
  },
  {
    id: "agresivni", branch: "trida", label: "Agresivní spolužák",
    claim: "Kvůli jednomu agresivnímu žákovi museli vyklidit celou třídu.",
    short: "Takové situace se dějí a jsou vážné. Pomáhá druhý dospělý ve třídě a odborníci, kteří umí s chováním pracovat. Novela ale ve stovkách škol druhého dospělého ze třídy odvolá.",
    truth: "Všechno. Narušující chování škodí spolužákům a vyčerpává učitele. Odpovídat „není to tak hrozné“ by bylo nefér k rodičům i k učitelům.",
    data: [
      "Výzkum spojuje negativní dopad s chováním a s chybějící podporou, ne s diagnózou jako takovou.",
      "Ochránce práv dětí upozorňuje, že když stát omezil asistenty ve speciálních školách, vedlo to místy ke zkrácené docházce dětí, nebo dokonce k nucenému vzdělávání doma.",
    ],
    t354: "Kdo chce bezpečnou třídu, má chtít víc podpory, ne méně. Škola s průměrem pod 15 žáků nedostane za dítě se 3. stupněm ani hodinu asistenta.",
    sources: ["eklep", "balestra", "fletcher"],
  },
  {
    id: "ucitele-odchazeji", branch: "lide", label: "Učitelé odcházejí kvůli inkluzi",
    claim: "Učitelé odcházejí kvůli inkluzi.",
    short: "Podle šetření je hlavním důvodem odchodů nízká prestiž a nedocenění. Zátěž ze tříd bez podpory je ale skutečná a novela ji zvýší.",
    truth: "Práce v různorodé třídě bez přípravy a bez asistenta je náročná, hlavně pro začínající učitele. Víc než polovina učitelů v šetření projektu APIV měla s přijetím inkluze problém.",
    data: [
      "TALIS 2024: do pěti let chce odejít 14 % učitelů, kteří nejsou blízko důchodu. S pracovními podmínkami je spokojeno 84 %. Jen 22 % cítí, že společnost jejich práci oceňuje.",
      "IDEA 2022: profesi někdy opustilo 31 % učitelů, podobně jako v jiných profesích.",
    ],
    t354: "Učitel, který přijde o asistenta, zůstane ve třídě s pěti dětmi s podpůrnými opatřeními sám. To odchody nezastaví.",
    sources: ["talis", "idea"],
  },
  {
    id: "zavislost", branch: "lide", label: "Asistent dělá dítě závislým",
    claim: "Asistent dělá dítě závislým.",
    short: "Záleží na tom, jak je asistent nasazený. Když nahrazuje učitele a dítě od třídy odděluje, škodí. Když s učitelem spolupracuje a je vyškolený, pomáhá. Řešením je vedení a školení, ne škrty.",
    truth: "Riziko je doložené. Britská studie DISS zjistila, že žáci s nejvíc podporou od asistenta dělali nejmenší pokrok. ČŠI (2025) uvádí, že spolupráce učitele a asistenta funguje jen částečně.",
    data: [
      "Autoři DISS to přičítají způsobu nasazení, ne asistentům samotným.",
      "Strukturovaná pomoc vyškolených asistentů přináší podle EEF tři až čtyři měsíce pokroku navíc.",
      "Novela proto zavádí metodika asistentů a čas na spolupráci s učitelem. To podporujeme, jen se to nedostane do malých škol.",
    ],
    t354: "Metodik je povinný jen ve školách se třemi a více asistenty. Malé školy, které o asistenty přijdou, nedostanou ani vedení.",
    sources: ["diss", "eef", "csiKoop", "t354"],
  },
  {
    id: "miliardy", branch: "penize", label: "Stojí miliardy, nic nepřinesla",
    claim: "Inkluze stojí miliardy a nic nepřinesla.",
    short: "Asistenti stojí miliardy ročně, to je pravda. Novela ale ušetří jen asi 0,75 miliardy a za ně přijdou o asistenta hlavně děti v malých školách.",
    truth: "Stát dodnes neměří, jak se dětem s podporou daří. Že inkluze nic nepřinesla, se proto nedá doložit, ale ani vyvrátit. Tuhle slabinu je fér přiznat.",
    data: [
      "Na běžných základních školách a v družinách je asi 18 500 úvazků asistentů. Podle analýzy ministerstva (RIA) jich ubude asi 3 000.",
      "Nejlepší výsledky čtvrťáků v TIMSS od roku 1995 (2019) a stabilní PISA 2018 ukazují, že reforma výsledky plošně nepoškodila.",
    ],
    t354: "Rozumné by bylo nejdřív měřit, co podpora přináší, a podle toho ji upravit. Novela to dělá obráceně.",
    sources: ["paq26", "t354", "prima", "timss"],
  },
  {
    id: "volny-cas", branch: "kdo", detail: { href: "deti.html#specialni", text: "Do speciálních škol se nevejdeme (My, děti)" }, label: "Ať se potkávají v kroužcích",
    claim: "Ať se děti potkávají v kroužcích, ne ve třídě. Bankovní analytik taky nesedí v montážní hale.",
    short: "Bankovní analytik i chirurg nejdřív prošli základní školou mezi všemi ostatními. Základní škola není pracoviště hotových profesionálů. A většina dětí s podporou chodila do běžných tříd vždycky.",
    truth: "Ne každému dítěti se v běžné třídě daří. Pro některé děti je lepší speciální třída nebo škola. Ty v Česku dál existují a nezpochybňujeme je.",
    data: [
      "Děti s poruchami učení a chování se podle Štecha (2019) v drtivé většině vzdělávají v běžných školách a vždy v nich byly.",
    ],
    t354: "Novela žádnou alternativu nevytváří. Dítě v malé vesnické škole, které přijde o asistenta, nedostane ani speciální třídu, ani nic jiného.",
    sources: ["stech", "paq25"],
  },
  {
    id: "zvlastni-skoly", branch: "kdo", detail: { href: "deti.html#kdo", text: "Kdo dnes chodí do speciálních škol (My, děti)" }, label: "Děti ze zvláštních škol",
    claim: "Inkluze nahnala do běžných tříd děti ze zvláštních škol.",
    short: "Podíl dětí ve speciálních třídách a školách klesal postupně v letech 2009–2017 ze 4,8 na 2,9 % a od té doby se nemění. Reforma z roku 2016 velký přesun nezpůsobila.",
    truth: "Pokles je skutečný, asi dvě procenta žáků. Stál za ním hlavně úbytek diagnóz lehkého mentálního postižení po rozsudku Evropského soudu pro lidská práva z roku 2007.",
    data: [
      "Ve speciálních třídách a školách bylo v roce 2005 4,8 % žáků, od roku 2017 stabilně kolem 2,9 % (PAQ Research).",
      "Lehké mentální postižení mělo v roce 2005 2,8 % žáků, dnes 1,5 %.",
    ],
    t354: "Novela se speciálních škol netýká. Týká se dětí, které v běžných školách jsou a budou.",
    chart: "special-share",
    sources: ["paq25", "stech"],
  },
  {
    id: "spu", branch: "kdo", label: "Poruchy učení = zvláštní škola",
    claim: "Děti s poruchami učení dřív chodily do zvláštních škol.",
    short: "Nechodily. Zvláštní školy byly pro děti s lehkým mentálním postižením. Děti s dyslexií nebo ADHD chodily do běžných škol vždycky, jen bez podpory.",
    truth: "Dřív se tyhle potíže často nediagnostikovaly vůbec. Proto dnes vypadá, že dětí s podporou přibylo.",
    data: ["Děti s poruchami učení a chování se v drtivé většině vzdělávají v běžných školách (Štech 2019)."],
    t354: "Právě tyto děti (často 2. a 3. stupeň) v malých školách přijdou o asistenta.",
    sources: ["stech"],
  },
  {
    id: "zs-specialni", branch: "kdo", detail: { href: "deti.html#kdo", text: "Kdo dnes chodí do speciálních škol (My, děti)" }, label: "Zvláštní školy jen přejmenovali",
    claim: "Zvláštní školy dnes jen přejmenovali na základní školy speciální.",
    short: "Základní školy speciální navazují na bývalé pomocné školy pro děti s těžším postižením. Nástupcem zvláštních škol jsou školy pro žáky s lehkým mentálním postižením, lidově praktické.",
    data: ["Obojí jsou dnes školy zřízené podle § 16 odst. 9 školského zákona."],
    t354: "Novela mění financování asistentů jen v běžných základních školách.",
    sources: ["paq25"],
  },
  {
    id: "pribyva-diagnoz", branch: "penize", label: "Diagnózy jsou berličky",
    claim: "Dětí s diagnózou je čím dál víc. Jsou to jen berličky a výmluvy.",
    short: "Přibylo hlavně dětí, které v běžných třídách byly vždycky. Od roku 2016 se jejich potřeby diagnostikují a financují. K tomu sociálně znevýhodnění žáci a asi 40 000 dětí z Ukrajiny.",
    truth: "Diagnostika se mezi kraji liší výrazně a nevysvětlitelně (PAQ Research). Sjednotit ji je potřeba. Novela ale zavádí spádovost poraden dřív, než kvalitu sjednotí.",
    data: ["Podpůrná opatření mají asi 160 000 z milionu žáků základních škol (PAQ Research)."],
    t354: "Podpora pro děti bez diagnózy (dočasné potíže, adaptace) je na novele dobrá věc. Jen nesmí jít na úkor dětí, které diagnózu mají.",
    sources: ["paq25"],
  },
  {
    id: "30000", branch: "penize", label: "Asistentů je 30 000",
    claim: "Asistentů je přes 30 000, to je moc.",
    short: "Číslo 30 000 zahrnuje všechny typy škol. Novela se týká běžných základních škol a družin, kde je asi 18 500 úvazků.",
    data: ["Podle analýzy ministerstva (RIA) ubude asi 3 000 úvazků: z 18 500 v květnu 2026 zhruba na stav ze září 2024."],
    t354: "Ubude asi 3 000 úvazků a nejvíc v malých školách.",
    sources: ["t354", "paq26"],
  },
  {
    id: "jen-financovani", branch: "novela", rozbor: "#rozpory-title", label: "Mění se jen financování",
    claim: "Reforma jen mění financování. O podporu nikdo nepřijde.",
    short: "Doporučení na asistenta dnem účinnosti zaniknou. Škola s průměrem pod 15 žáků dostane za děti se 3. stupněm nula hodin. Malé školy přijdou v průměru o 80 % úvazků.",
    data: [
      "Celkem ubude asi 3 000 úvazků, z 18 500 na 15 500 (RIA).",
      "Přímá práce asistenta klesá z 36 na 32 hodin týdně. Uvolněný čas má jít na spolupráci s učitelem, což je dobře, ale při stejném počtu úvazků je to asi o 11 % méně hodin u dětí.",
    ],
    t354: "Spočítejte si, co to znamená pro vaši školu, v kalkulačce výše.",
    sources: ["t354", "paq26"],
  },
  {
    id: "zvladne-sam", branch: "novela", rozbor: "#a8", label: "V malé třídě to učitel zvládne",
    claim: "V malé třídě to učitel zvládne sám.",
    short: "Ve třídě se 14 žáky smí podle vyhlášky být až pět dětí s podpůrnými opatřeními. Sdružení místních samospráv to označuje za „z pedagogické praxe zcela nereálné“.",
    data: [
      "Vyhláška 27/2016 Sb. povoluje až pět žáků s podpůrnými opatřeními ve třídě, nejvýš třetinu třídy.",
      "Ochránce práv dětí se ptá, proč má být klíčem k podpoře počet dětí ve třídě, a ne potřeba dítěte.",
    ],
    t354: "Celoškolní průměr navíc může stáhnout pod 15 jeden slabý ročník na druhém stupni. Pak přijde o asistenty i první stupeň.",
    sources: ["eklep"],
  },
  {
    id: "doplati-obec", branch: "novela", rozbor: "#a6", label: "Doplatí to obec",
    claim: "Když to nezaplatí stát, doplatí to obec.",
    short: "S tím počítá i důvodová zpráva. Malé obce na to podle Sdružení místních samospráv nemají.",
    data: ["Ochránce práv dětí označuje přenášení dofinancování na zřizovatele za „zásadně nesystémové a rizikové“."],
    t354: "Jestli dítě dostane asistenta, by pak záviselo na rozpočtu obce, ne na jeho potřebě.",
    sources: ["t354", "eklep"],
  },
  {
    id: "reditel", branch: "novela", rozbor: "#a1", label: "Ředitel rozdělí líp",
    claim: "Ředitel dostane volnost a rozdělí asistenty líp.",
    short: "Volnost ředitele je skutečná výhoda a podporujeme ji. Rozděluje ale menší balík a v malé škole žádný.",
    truth: "Dnešní přidělování asistenta podle diagnózy jednoho dítěte, který pak pracuje pro celou třídu, se opravdu špatně plánuje.",
    data: ["Ochránce práv dětí varuje, že se na některé děti nedostane a vzniknou oddělené třídy nebo tlak na vzdělávání doma."],
    t354: "Ať ředitelé rozdělují. Ale všichni, i v malých školách, a s dostatkem hodin.",
    sources: ["t354", "eklep"],
  },
];

/* PISA ČR, 15letí. null = nebylo měřeno. */
const PISA_CZ = {
  years: [2000, 2003, 2006, 2009, 2012, 2015, 2018, 2022, 2025],
  series: [
    { name: "Matematika", values: [498, 516, 510, 493, 499, 492, 499, 487, 477] },
    { name: "Čtení", values: [492, 489, 483, 478, 493, 487, 490, 489, 468] },
    { name: "Přírodní vědy", values: [null, null, 513, 500, 508, 493, 497, 498, 490] },
  ],
  reformYear: 2016,
};

/* Změna PISA matematika 2012→2025 a podíl žáků 2. stupně mimo běžné školy (EASIE 2022/23, ind. 1.4). */
const PISA_COUNTRIES = [
  { name: "Belgie", seg: 12.09, m2012: 515, m2025: 480, note: "EASIE jen Flandry" },
  { name: "Nizozemsko", seg: 5.05, m2012: 523, m2025: 483, note: "PISA 2025 s výhradou OECD" },
  { name: "Slovensko", seg: 3.38, m2012: 482, m2025: 469 },
  { name: "Německo", seg: 3.06, m2012: 514, m2025: 464 },
  { name: "Česko", seg: 2.85, m2012: 499, m2025: 477 },
  { name: "Polsko", seg: 2.77, m2012: 518, m2025: 484 },
  { name: "Maďarsko", seg: 2.64, m2012: 477, m2025: 459 },
  { name: "Švýcarsko", seg: 2.58, m2012: 531, m2025: 499 },
  { name: "Švédsko", seg: 1.96, m2012: 478, m2025: 464 },
  { name: "Finsko", seg: 0.93, m2012: 519, m2025: 469 },
  { name: "Španělsko", seg: 0.60, m2012: 484, m2025: 457 },
  { name: "Norsko", seg: 0.40, m2012: 489, m2025: 452, note: "PISA 2025 s výhradou OECD" },
  { name: "Itálie", seg: 0.34, m2012: 485, m2025: 468 },
  { name: "Portugalsko", seg: 0.23, m2012: 487, m2025: 460 },
];
const SEG_THRESHOLD = 2.5;

const TIMELINE = [
  { date: "19. 10. 2026", text: "Vláda schválila návrh novely." },
  { date: "2. 12. 2026", text: "Sněmovna novelu podpořila v prvním čtení a poslala ji do školského výboru." },
  { date: "od 1. 2. 2027", text: "Výbor a Sněmovna mohou novelu projednávat. Poslanci mohou podávat pozměňovací návrhy.", now: true },
  { date: "jaro 2027", text: "Senát. Vláda připravuje nařízení s konkrétními čísly PHAmax. Školy plánují úvazky na příští rok." },
  { date: "1. 9. 2027", text: "Navržená účinnost. Doporučení na asistenta zaniknou." },
  { date: "1. 9. 2028", text: "Spádovost pedagogicko-psychologických poraden." },
];

const QUOTES = [
  { who: "Ochránce práv dětí Martin Beneš", what: "zásadní připomínky, 8. 7. 2026", text: "Přenášet dofinancování asistentů na obce je zásadně nesystémové a rizikové. Klíčem k podpoře má být potřeba dítěte, ne počet žáků ve třídě.", src: "eklep", paraphrase: true },
  { who: "Sdružení místních samospráv ČR", what: "zásadní připomínky, 14. 7. 2026", text: "Představa, že učitel zvládne čtyři až pět dětí s podporou sám, je z pedagogické praxe zcela nereálná.", src: "eklep", paraphrase: true },
  { who: "PAQ Research", what: "analýza, říjen 2026", text: "Školy s průměrem pod 15 žáků přijdou v průměru o 80 % úvazků asistentů. Doporučujeme zachovat 3. stupeň i v malých školách.", src: "paq26", paraphrase: true },
  { who: "Asociace ředitelů ZŠ", what: "valná hromada, říjen 2026", text: "Systém nesmí vylučovat malé a podlimitní školy.", src: null, paraphrase: true },
];

/* Vlastní výpočet z M 3 a R 43 (MŠMT, 30. 9. 2025), viz metodika/reserse-data-o-skolach.md, oddíl 5.
   Úvazky AP: dnes = PO s požadovaným financováním; novela = PHAmax bez hmotné nouze a češtiny. */
const SIZE_BANDS = [
  { label: "do 50 žáků", n: 912, under15: 713, now: 797, nov: 226 },
  { label: "51–100", n: 571, under15: 286, now: 1112, nov: 535 },
  { label: "101–200", n: 674, under15: 169, now: 2325, nov: 1521 },
  { label: "201–350", n: 660, under15: 6, now: 3600, nov: 3008 },
  { label: "351–500", n: 543, under15: 0, now: 4124, nov: 3514 },
  { label: "nad 500", n: 606, under15: 0, now: 5966, nov: 5322 },
];
const UNDER15 = { schools: 1174, publicSchools: 953, pupils: 62696, s3: 3798, s45: 370, apNow: 1823, apNov: 278, zeroSchools: 907, zeroWithApNow: 686 };

/* Typické školy pro kalkulačku: pořadí, názvy a popisy. Čísla bere z TYPY ve skoly.js. */
const TYPE_INFO = [
  { id: "A_malotridka", group: "malotřídky", name: "Malotřídka", desc: "Jen 1. stupeň, ročníky spojené do společných tříd." },
  { id: "B_prvni_stupen", group: "malé školy s 1. stupněm", name: "Malá škola s 1. stupněm", desc: "Pět ročníků, každý ve vlastní třídě." },
  { id: "C_mala_uplna", group: "malé úplné školy", name: "Malá úplná škola", desc: "1. až 9. ročník, do 250 žáků." },
  { id: "D_stredni", group: "středně velké školy", name: "Středně velká škola", desc: "251 až 500 žáků, obvykle dvě třídy v ročníku." },
  { id: "E_velka", group: "velké školy", name: "Velká škola", desc: "Přes 500 žáků, obvykle tři třídy v ročníku." },
];
