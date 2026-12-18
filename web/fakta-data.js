/* Společně ve škole – témata stránky Fakta.
   Čte je přehled web/fakta.html i generátor samostatných stránek:
   node skripty/fakta.mjs (spouští se také při nasazení).

   overview = krátká odpověď v přehledu. Detail nesmí tvrzení jen opakovat:
   přiznává oprávněnou část námitky, ukazuje data, meze poznání a vztah k novele. */

const claim = (text, ...sources) => ({ text, sources });

const FACTA = {
  sources: {
    t354: ["Sněmovní tisk 354, důvodová zpráva a RIA", "https://www.psp.cz/sqw/historie.sqw?o=10&t=354"],
    paq26: ["PAQ Research: Reforma asistentů pedagoga (2026)", "https://www.paqresearch.cz/post/reforma-asistentu-pedagoga/"],
    paq25: ["PAQ Research: Co je to ve skutečnosti inkluze (2025)", "https://www.paqresearch.cz/post/inkluze/"],
    stech: ["S. Štech: Stav tzv. inkluze v ČR očima statistik (2019)", "https://www.rizeniskoly.cz/casopisy/rizeni-skoly/stav-tzv-inkluze-v-cr-ocima-vybranych-statistik.m-6165.html"],
    eklep: ["Připomínky k návrhu v eKLEP", "https://odok.gov.cz/portal/veklep/material/pripominky/KORNDUVFCEIZ/"],
    pisaCz: ["OECD: PISA 2025 Country Note Czechia", "https://www.oecd.org/en/publications/pisa-2025-results-volume-i-country-notes_2d4ff9ea-en/czechia_da39e131-en.html"],
    pisaIns: ["OECD: PISA 2025, tabulka I.B1.2a.38", "https://stat.link/mrq53f"],
    pisa18: ["ČŠI: Národní zpráva PISA 2018", "https://csicr.cz/html/2019/Narodni_zprava_PISA_2018/resources/_pdfs_/PISA_2018_narodni_zprava_37.pdf"],
    timss: ["ČŠI: Národní zpráva TIMSS 2023", "https://csi.gov.cz/CSICR/media/Prilohy/2024_p%c5%99%c3%adlohy/Dokumenty/TIMSS_2023_4_rocnik_v7.pdf"],
    easie: ["EASIE: Cross-Country Report 2022/23", "https://www.european-agency.org/resources/publications/EASIE-2022-2023-CCR"],
    msmt16: ["PAQ/STEM pro MŠMT: Vzdělávání podle § 16 odst. 9 (2023)", "https://edu.gov.cz/wp-content/uploads/2023/04/Final_Vyzkumna_zprava_§_16_9_MSMT_PAQ_STEM.pdf"],
    szumski: ["Szumski, Smogorzewska a Karwowski (2017), metaanalýza", "https://doi.org/10.1016/j.edurev.2017.02.004"],
    kalambouka: ["Kalambouka a kol. (2007), systematický přehled", "https://doi.org/10.1080/00131880701717222"],
    hehir: ["Hehir a kol. (2016), přehled výzkumu inkluzivního vzdělávání", "https://eric.ed.gov/?id=ED596134"],
    ruijs: ["Ruijs, Van der Veen a Peetsma (2010)", "https://dare.uva.nl/id/62ccade7-24e0-4f51-bf2d-f992ec4695c2"],
    fletcher: ["Fletcher (2010), Journal of Policy Analysis and Management", "https://doi.org/10.1002/pam.20479"],
    balestra: ["Balestra, Eugster a Liebert (2022), Review of Economics and Statistics", "https://doi.org/10.1162/rest_a_00960"],
    kalibro: ["Seznam Zprávy: Analýza výsledků testování Kalibro (2026)", "https://www.seznamzpravy.cz/clanek/domaci-zivot-v-cesku-inkluze-rychlejsi-zaky-nebrzdi-naznacuji-vysledky-testovani-294864"],
    talis: ["ČŠI: Shrnutí TALIS 2024", "https://csicr.cz/CSICR/media/Prilohy/2024_p%c5%99%c3%adlohy/Dokumenty/Shrnuti_TZ_TALIS.pdf"],
    idea: ["IDEA CERGE-EI: Odchody z učitelské profese (2022)", "https://idea.cerge-ei.cz/files/IDEA_Studie_6_2022_Odchody_z_ucitelske_profese/files/extfile/IDEA_Studie_6_2022_Odchody_z_ucitelske_profese.pdf"],
    diss: ["UCL: Studie DISS o asistentech pedagoga", "https://www.ucl.ac.uk/ioe/research-projects/2019/nov/are-sen-teaching-assistants-effective"],
    eef: ["Education Endowment Foundation: Teaching Assistant Interventions", "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/teaching-assistant-interventions"],
    csiKoop: ["ČŠI: Spolupráce učitele a asistenta pedagoga (2025)", "https://csicr.cz/CSICR/media/Prilohy/2024_p%c5%99%c3%adlohy/Dokumenty/Shrnuti_TZ_Kooperace.pdf"],
    csiPisa25: ["ČŠI: Národní zpráva PISA 2025, kapitola o kázeňském klimatu", "https://www.csicr.cz/CSICR/media/Elektronicke-publikace/2026/2026_NZ_PISA_2025/resources/_pdfs_/2026_NZ_PISA_2025__.pdf#page=66"],
    csiVZ25: ["ČŠI: Výroční zpráva za školní rok 2024/2025, tabulka rizikového chování", "https://www.csicr.cz/CSICR/media/Prilohy/2024_p%C5%99%C3%ADlohy/Dokumenty/VZ_2025_everze.pdf#page=84"],
    apiv: ["NPI ČR: Vnímání a hodnocení proměn pedagogických procesů společného vzdělávání", "https://npi.cz/images/APIV/KA2/Prubezna_zprava_2_ZS_-kvantitativni_setreni.pdf"],
    skolskyZakon: ["Školský zákon, § 16", "https://www.zakonyprolidi.cz/cs/2004-561#p16"],
    zakonSkoly: ["Školský zákon: § 23 (výjimky), § 144 (kapacita), § 178 (dostupnost a doprava)", "https://www.zakonyprolidi.cz/cs/2004-561#p178"],
    vyhlaska48: ["Vyhláška č. 48/2005 Sb., § 4: počty žáků ve školách a třídách", "https://www.zakonyprolidi.cz/cs/2005-48#p4"],
    msmtIntegrace: ["MŠMT: Integrace škol na úrovni jednoho zřizovatele", "https://edu.gov.cz/wp-content/uploads/2024/10/Rozdrobene-ceske-skolstvi.pdf#page=13"],
    msmtSpo: ["MŠMT: Školská právnická osoba — průvodce právní úpravou (2025), s. 6–7", "https://edu.gov.cz/wp-content/uploads/2025/12/skolska-pravnicka-osoba-2026.pdf#page=6"],
    msmtSlouceni: ["MŠMT: Sloučené školy jako příležitost a cesta ke kvalitnímu vzdělávání (2026)", "https://edu.gov.cz/wp-content/uploads/2026/01/Sloucene-skoly_prilezitost_cesta-ke-kvalitnimu-vzdelavani.pdf"],
    msmtApFaq: ["MŠMT: FAQ k návrhu změny systému podpory asistentů pedagoga", "https://profesnirozvoj.msmt.gov.cz/aktuality/faq-k-navrhu-zmeny-systemu-podpory-asistentu-pedagoga"],
    maleSkolyTridy: ["Vlastní výpočet: žáci na zachované třídy, předpoklady a součty", "../male-skoly-tridy.json"],
    maleSkolyVypocet: ["Vlastní výpočet: rozsah přesunu, obce a kapacity — souhrn a metodika (JSON)", "../male-skoly-souhrn.json"],
    mapaSkolModel: ["Vlastní mapový model přesunů: školy, ročníky, společná kapacita a vzdušné vzdálenosti", "male-skoly.html#metodika"],
    msmtM03: ["MŠMT: výkonové výkazy 2025, M 3 (žáci a třídy k 30. 9. 2025)", "https://dsia.msmt.cz/vystupy/region/vu_region2025.html"],
    msmtRssz: ["MŠMT: Rejstřík škol a školských zařízení — otevřená data, kapacity k 17. 12. 2026", "https://lkod-ftp.msmt.gov.cz/00022985/88a7c12b-6084-4e47-8b50-46097c6e683f/RSSZ-cela-CR.jsonld"],
    vyhlaska27: ["Vyhláška č. 27/2016 Sb.", "https://www.zakonyprolidi.cz/cs/2016-27"],
    nautisTn: ["TN Live: Do hloubky — rozhovor s Lenkou Bittmannovou o autismu a vzdělávání (12. 12. 2026)", "https://tn.nova.cz/video/11081-tn-live-do-hloubky/585081-autismus-spokojenemu-zivotu-branit-nemusi-muze-i-pomoci-v-originalite-rika-odbornice"]
  },
  topics: [
    {
      id: "vysledky",
      tag: "Výsledky škol",
      title: "Zhoršila inkluze výsledky českých škol?",
      overview: "Data nepotvrzují, že by pokles způsobila reforma z roku 2016. Největší české propady přišly před ní a výsledky klesají i v zemích, které děti vzdělávají odděleně.",
      answer: claim("České výsledky se zhoršují a je to vážný problém. Časový vývoj ani mezinárodní srovnání ale neukazují, že příčinou je společné vzdělávání.", "pisaCz", "pisaIns", "easie"),
      honest: claim("V matematice kleslo Česko mezi lety 2018 a 2025 ze 499 na 477 bodů PISA a přibylo slabých žáků. Stát navíc dostatečně nesleduje, jak se daří dětem s podpůrnými opatřeními. Nelze proto tvrdit, že reforma všechno zlepšila.", "pisaCz"),
      sections: [
        { title: "Co ukazuje český vývoj", bullets: [
          claim("Největší propady přišly před reformou společného vzdělávání: v matematice mezi lety 2003 a 2009, ve čtení do roku 2009 a v přírodních vědách mezi lety 2012 a 2015.", "pisa18", "pisaCz"),
          claim("V PISA 2018, prvním testování po reformě z roku 2016, byly české výsledky stejné nebo lepší než před ní.", "pisa18"),
          claim("Čtvrťáci, kteří už procházeli školou po reformě, dosáhli v TIMSS 2019 nejlepších výsledků v matematice od roku 1995.", "timss"),
          claim("Podíl dětí ve speciálních třídách a školách se mezi lety 2016 a 2020 změnil jen z 3,1 na 2,8 procenta. Tak malý přesun nemůže vysvětlit výrazný pohyb celostátního průměru.", "msmt16")
        ]},
        { title: "Co ukazuje srovnání zemí", bullets: [
          claim("Výsledky po roce 2018 klesly ve většině zemí OECD, včetně zemí s rozsáhlou sítí speciálních škol.", "pisaCz", "easie"),
          claim("Ve vybraných evropských zemích ztratily mezi lety 2012 a 2025 v matematice podobně státy, které oddělují více dětí, i státy inkluzivnější. Míra oddělování samotná pokles nevysvětluje.", "pisaIns", "easie"),
          claim("OECD upozorňuje, že zhoršování začalo už před pandemií. Od roku 2018 v mnoha zemích výrazně ztratili i nejlépe situovaní žáci.", "pisaCz")
        ]}
      ],
      amendment: "Omezit podporu kvůli poklesu výsledků znamená léčit jiný problém. Dítě bez potřebné pomoci se bude učit hůř a samotný škrt nezlepší výsledky jeho spolužáků.",
      charts: true,
      sources: ["pisaCz", "pisaIns", "pisa18", "timss", "easie", "msmt16"]
    },
    {
      id: "spoluzaci",
      tag: "Dopad na třídu",
      title: "Zdržují děti s podporou ostatní spolužáky?",
      overview: "V průměru ne. Přehledy desítek až stovek studií nacházejí u spolužáků převážně neutrální nebo mírně pozitivní dopad. Problém vzniká hlavně u náročného chování bez dostatečné podpory.",
      answer: claim("Samotná přítomnost dítěte se speciálními vzdělávacími potřebami výsledky ostatních v průměru nezhoršuje. Rozhoduje složení třídy, práce učitele a dostupná podpora.", "szumski", "kalambouka"),
      honest: claim("Jedna americká studie našla u spolužáků dětí s vážnými emočními potížemi malý negativní dopad, přibližně 0,05 směrodatné odchylky ve výsledcích. Není proto poctivé předstírat, že každá třída zvládne všechno bez další pomoci.", "fletcher"),
      sections: [
        { title: "Co ukazují studie", bullets: [
          claim("Metaanalýza 47 studií s téměř 4,8 milionu žáků našla u spolužáků malý pozitivní efekt společného vzdělávání.", "szumski"),
          claim("Systematický přehled 26 studií shrnul 71 zjištění: 58 procent bylo neutrálních, 23 procent pozitivních a 9 procent negativních. Autoři zároveň upozorňují na rozdílnou kvalitu studií a převahu výzkumů z USA.", "kalambouka"),
          claim("Přehled více než 280 studií z 25 zemí uzavírá, že spolužáci dětí s postižením ve většině případů nic neztrácejí.", "hehir"),
          claim("Švýcarská studie našla horší výsledky tam, kde se v jedné třídě soustředilo více dětí se speciálními potřebami. Největší ztráty nesly samotné děti s potřebou podpory a slabší spolužáci; rovnoměrnější rozdělení mezi třídy dopad zmírnilo.", "balestra"),
          claim("Česká analýza testování Kalibro na 116 školách také nenašla výrazné brzdění spolužáků. Jde o novinářskou analýzu, ne o odbornou studii.", "kalibro")
        ]}
      ],
      amendment: "Riziko pro celou třídu roste tam, kde podpora chybí. Omezit počet asistentů proto není ochrana ostatních dětí, ale další zátěž pro učitele i třídu.",
      sources: ["szumski", "kalambouka", "hehir", "ruijs", "fletcher", "balestra", "kalibro"]
    },
    {
      id: "bezpeci",
      tag: "Bezpečí ve třídě",
      title: "Co když jedno dítě narušuje výuku celé třídy?",
      overview: "Takové situace jsou skutečné a nesmějí se zlehčovat. Škole ale pomůže druhý dospělý a odborná práce s chováním. Odebrání podpory nechá učitele na problém samotného.",
      answer: claim("Bezpečí a právo ostatních dětí na výuku mají stejnou váhu jako právo dítěte s potížemi na vzdělání. Škola proto potřebuje možnost rychle zapojit dalšího dospělého a odborníky, ne jen volbu mezi bezmocným učitelem a vyloučením dítěte.", "csiPisa25", "csiVZ25"),
      honest: "Narušující nebo agresivní chování spolužákům škodí a učitele vyčerpává. Odpovídat rodičům, že se nic neděje, by bylo nefér. Ne každé dítě může za všech okolností zůstat v běžné třídě.",
      sections: [
        { title: "Jak častý je problém", paragraphs: [
          claim("Jedno číslo, které by říkalo, kolik je v českých školách „problémových dětí“, nemáme. Dostupná šetření sledují výskyt chování ve třídách nebo školách, ne počet jeho původců a jejich případné diagnózy.", "csiPisa25", "csiVZ25")
        ], bullets: [
          claim("V PISA 2025 uvedlo 31 procent českých patnáctiletých, že hluk a nepořádek narušují většinu nebo všechny hodiny přírodovědného předmětu. Podle 35 procent žáků spolužáci neposlouchají učitele a 18 procent uvedlo, že v hodinách nemohou dobře pracovat.", "csiPisa25"),
          claim("ČŠI zaznamenala ve školním roce 2023/2024 agresi nebo násilí vůči žákovi v 56 procent navštívených základních škol a verbální agresi vůči učiteli ve 48 procentech. Jde o podíl škol, které alespoň jeden případ řešily, nikoli o podíl dětí.", "csiVZ25"),
          claim("Obě šetření se týkají všech žáků. Neumožňují připsat rušivé nebo agresivní chování dětem s postižením, podpůrným opatřením ani konkrétní diagnóze.", "csiPisa25", "csiVZ25")
        ]},
        { title: "Co rozhoduje", bullets: [
          claim("Negativní dopad se neobjevuje u každé potřeby ani v každé třídě. Americká studie jej našla konkrétně u vážných emočních potíží; švýcarská studie ukázala, že roste s počtem dětí se speciálními potřebami v jedné třídě. Tyto výsledky nelze přenést na všechny děti s podpůrným opatřením.", "fletcher", "balestra"),
          "Druhý dospělý může s dítětem na chvíli odejít, zachytit krizi dřív a umožnit učiteli pokračovat s ostatními."
        ]}
      ],
      amendment: claim("Škola s průměrem pod 15 žáků nedostane za dítě se 3. stupněm ani hodinu asistenta. Učitel přitom dál odpovídá za bezpečí i výuku celé třídy.", "t354"),
      sources: ["csiPisa25", "csiVZ25", "balestra", "fletcher", "t354"]
    },
    {
      id: "specialni-skoly",
      tag: "Běžné a speciální školy",
      title: "Patří každé dítě do běžné školy?",
      overview: "Ne. Pro některé děti je lepší speciální třída nebo škola a ty v Česku dál existují. Většina dětí s dyslexií, ADHD nebo poruchami chování ale chodila do běžných škol vždycky.",
      answer: claim("Cílem není umístit každé dítě do běžné třídy za každou cenu. Rodiče mají mít skutečnou volbu mezi kvalitní běžnou a speciální školou podle potřeb dítěte, ne podle toho, kde stát právě ušetří.", "skolskyZakon", "vyhlaska27"),
      honest: claim("Podíl dětí ve speciálních třídách a školách od roku 2009 klesl. Pro část dětí je menší kolektiv a speciálněpedagogické prostředí vhodnější. Síť speciálních škol proto dává smysl zachovat.", "stech", "msmt16"),
      sections: [
        { title: "Koho reforma skutečně přesunula", bullets: [
          claim("Podíl žáků ve speciálních třídách a školách klesal především mezi lety 2009 a 2017, zhruba ze 4,8 na 2,9 procenta. Od té doby zůstává kolem stejné hodnoty.", "stech", "msmt16"),
          claim("Významnou část poklesu tvořil úbytek diagnóz lehkého mentálního postižení po rozsudku Evropského soudu pro lidská práva z roku 2007.", "stech", "msmt16"),
          claim("Děti s poruchami učení a chování se v drtivé většině vzdělávaly v běžných školách i před reformou. Často jen neměly pojmenovanou a financovanou podporu.", "paq25", "stech")
        ]},
        { title: "Zvláštní, praktická a speciální škola nejsou totéž", paragraphs: [
          claim("Dnešní základní školy speciální navazují na někdejší pomocné školy pro děti s těžším postižením. Nástupcem dřívějších zvláštních škol jsou školy a třídy pro žáky s lehkým mentálním postižením, někdy označované jako praktické. Obojí dnes patří mezi školy nebo třídy zřízené podle § 16 odst. 9 školského zákona.", "skolskyZakon", "vyhlaska27")
        ]},
        { title: "K poslechu: hledání vhodné školy pro dítě s autismem", paragraphs: [
          claim("Speciální pedagožka Lenka Bittmannová z NAUTIS se v pořadu TN Live: Do hloubky věnuje autismu a vzdělávání. Anotace rozhovoru upozorňuje na nedostatek míst ve speciálních školách a třídách a na obtíže rodičů při hledání školy s individuálním přístupem a potřebnou podporou.", "nautisTn")
        ]}
      ],
      amendment: claim("Novela nevytváří nová místa ani alternativu pro děti, které v běžné škole přijdou o asistenta. Tyto děti ve škole zůstanou, případně budou nucené hledat jinou běžnou školu.", "t354"),
      related: { href: "../deti.html#specialni", text: "Kolik dětí a míst je ve speciálních školách" },
      sources: ["paq25", "stech", "msmt16", "skolskyZakon", "vyhlaska27", "t354", "nautisTn"]
    },
    {
      id: "male-skoly",
      tag: "Budoucnost malých škol",
      title: "Budoucnost malých škol",
      overview: "Dětí ubývá, místní školy mají význam pro obce a rodiny. Jak hledat dostupné a kvalitní vzdělávání za udržitelné náklady? Výzkum, souvislosti a mapa možných přesunů dětí.",
      answer: claim("Při přesunu všech dětí a zachování počtu tříd ve zbývajících školách lze spočítat celostátní průměr. Dostupnost míst v okolí ověřuje samostatný místní model na téže stránce.", "maleSkolyTridy"),
      sections: [],
      sources: ["maleSkolyTridy", "msmtM03", "msmtIntegrace"]
    },
    {
      id: "asistenti",
      tag: "Asistenti pedagoga",
      title: "Pomáhá asistent, nebo bere dítěti samostatnost?",
      overview: "Může dělat obojí. Když dítě odděluje od učitele a všechno dělá za něj, škodí. Vyškolený asistent, který spolupracuje s učitelem a podporu postupně ubírá, prokazatelně pomáhá.",
      answer: claim("Problém není samotná přítomnost asistenta, ale způsob jeho práce. Dobrá podpora vede dítě k větší samostatnosti; špatně vedený asistent může vytvořit závislost a oddělit dítě od třídy.", "diss", "eef", "csiKoop"),
      honest: claim("Britská studie DISS zjistila, že žáci s největším množstvím podpory asistenta dělali nejmenší pokrok. Autoři výsledek připisují hlavně tomu, že asistenti nahrazovali učitele a pracovali s dětmi odděleně. Česká školní inspekce také uvádí, že spolupráce učitelů a asistentů funguje jen částečně.", "diss", "csiKoop"),
      sections: [
        { title: "Kdy asistent pomáhá", bullets: [
          claim("Učitel zůstává odpovědný za vzdělávání dítěte a asistent jeho práci doplňuje, nenahrazuje.", "diss", "eef"),
          claim("Asistent dostává konkrétní vedení, má čas na domluvu s učitelem a ví, kdy pomoc postupně stáhnout.", "eef", "csiKoop"),
          claim("Strukturované intervence vyškolených asistentů přinášejí podle Education Endowment Foundation v průměru tři až čtyři měsíce pokroku navíc.", "eef")
        ]},
        { title: "Co se má změnit", paragraphs: [
          claim("Metodik asistentů a čas na spolupráci s učitelem patří mezi dobré části novely. Samy ale nepomohou škole, která podle nových parametrů o asistenty přijde nebo na metodika nedosáhne.", "t354")
        ]}
      ],
      amendment: claim("Metodik má být povinný až ve škole se třemi asistenty. Malé školy, které mohou přijít o všechny asistentské hodiny, tak nedostanou ani člověka, který by kvalitu jejich práce pomohl zlepšit.", "t354"),
      sources: ["diss", "eef", "csiKoop", "t354"]
    },
    {
      id: "naklady",
      tag: "Peníze",
      title: "Stojí společné vzdělávání příliš mnoho?",
      overview: "Asistenti stojí miliardy a stát musí vědět, co za ně získává. Číslo 30 tisíc ale zahrnuje všechny druhy škol; novela řeší asi 18 500 úvazků v běžných základních školách a družinách.",
      answer: claim("Je správné hlídat cenu i výsledky podpory. Samotný počet asistentů ale neříká, zda je jich mnoho: rozhoduje, kolika dětem a třídám pomáhají a co by jejich podporu nahradilo.", "t354", "paq26"),
      honest: claim("Stát dosud systematicky neměří, jak se dětem s podpůrnými opatřeními daří. Tvrzení, že systém nic nepřinesl, proto nelze doložit, ale ani přesvědčivě vyvrátit. To je vážná slabina současného systému.", "paq25"),
      sections: [
        { title: "Co znamenají často uváděná čísla", bullets: [
          claim("Více než 30 tisíc asistentů zahrnuje mateřské, základní, střední i speciální školy a jde o počet lidí, ne přepočtené plné úvazky.", "paq26"),
          claim("V běžných základních školách a družinách je přibližně 18 500 plných úvazků, kterých se změna týká.", "t354", "paq26"),
          claim("RIA počítá s poklesem asi o 3 000 úvazků. Očekávaná úspora je přibližně 0,75 miliardy korun ročně.", "t354"),
          claim("Největší relativní ztrátu mají nést malé školy, bez ohledu na to, jaké konkrétní děti navštěvují.", "t354", "paq26")
        ]},
        { title: "Co by měla dělat rozumná reforma", paragraphs: [
          "Nejdřív měřit výsledky podpory, kvalitu spolupráce a dopad na celou třídu. Potom posílit to, co funguje, a měnit to, co nefunguje. Plošné snížení podle velikosti školy tuto odpověď nedává."
        ]}
      ],
      amendment: claim("Novela přináší úsporu hlavně snížením počtu úvazků. Neobsahuje srovnatelnou náhradu pro děti a školy, které o jejich práci přijdou.", "t354"),
      sources: ["t354", "paq26", "paq25", "timss", "pisa18"]
    },
    {
      id: "diagnozy",
      tag: "Diagnózy a podpora",
      title: "Přibývá zbytečných diagnóz a podpůrných opatření?",
      overview: "Přibylo hlavně dětí, jejichž potíže byly dříve přehlížené nebo nefinancované. Rozdíly mezi poradnami jsou ale skutečné a stát musí jejich rozhodování sjednotit.",
      answer: claim("Vyšší počet doporučení sám o sobě nedokazuje nadužívání. Část nárůstu znamená, že školy potřeby dětí konečně pojmenovávají. Velké a nevysvětlené rozdíly mezi kraji však ukazují, že systém není dostatečně jednotný.", "paq25"),
      honest: claim("Diagnostika i přidělování stupňů podpory se mezi kraji liší způsobem, který nelze vysvětlit jen odlišným složením dětí. Poradny mají různé čekací doby a rodiče někdy musejí o pomoc dlouho bojovat. Kontrola kvality a společná pravidla jsou potřeba.", "paq25", "t354"),
      sections: [
        { title: "Proč počty rostou", bullets: [
          claim("Děti s dyslexií, ADHD nebo poruchami chování byly v běžných školách vždy. Od roku 2016 se jejich potřeby častěji diagnostikují a škola na podporu dostává peníze.", "paq25"),
          claim("Do počtů vstupují také děti se sociálním znevýhodněním a desítky tisíc dětí z Ukrajiny s nedostatečnou znalostí češtiny.", "paq25"),
          claim("Podpůrná opatření využívá přibližně 160 tisíc z více než milionu žáků základních škol. Ne všechna opatření znamenají asistenta.", "paq25")
        ]},
        { title: "Co by mělo být cílem", paragraphs: [
          "Dítě má dostat pomoc podle skutečné potřeby, ne podle kraje nebo schopnosti rodičů prosadit se. To vyžaduje sjednotit práci poraden, sledovat výsledky a umožnit přezkum konkrétního případu."
        ]}
      ],
      amendment: claim("Novela chce zavést spádovost poraden dřív, než sjednotí jejich rozhodování. Současně ruší závazné doporučení rozsahu asistenta, aniž by pro dítě vytvořila individuální pojistku.", "t354"),
      sources: ["paq25", "t354"]
    },
    {
      id: "ucitele",
      tag: "Učitelé",
      title: "Odcházejí učitelé kvůli inkluzi?",
      overview: "Práce v různorodé třídě bez podpory je vyčerpávající. Výzkumy ale jako hlavní problém ukazují nízké společenské ocenění a pracovní podmínky, ne samotnou přítomnost dětí s podporou.",
      answer: claim("Inkluze není jediný ani hlavní doložený důvod odchodů. Pro učitele však může být poslední kapkou, pokud dostane náročnou třídu bez přípravy, asistenta a dostupných odborníků.", "talis", "idea", "apiv"),
      honest: claim("Více než polovina učitelů v šetření projektu APIV měla s přijetím společného vzdělávání problém. Začínající učitel bez speciálněpedagogické průpravy může být v různorodé třídě zcela oprávněně přetížený.", "apiv"),
      sections: [
        { title: "Co víme o odchodech", bullets: [
          claim("Podle TALIS 2024 chce do pěti let odejít 14 procent učitelů, kteří nejsou blízko důchodu. S pracovními podmínkami je spokojeno 84 procent.", "talis"),
          claim("Jen 22 procent učitelů má pocit, že si společnost jejich práce váží. Nízká prestiž a nedocenění patří mezi hlavní problémy profese.", "talis"),
          claim("Studie IDEA z roku 2022 zjistila, že profesi někdy opustilo 31 procent učitelů, podobně jako lidé v jiných srovnatelných profesích.", "idea")
        ]},
        { title: "Co učitel potřebuje", paragraphs: [
          "Jasná pravidla, dostupné poradenské služby, kvalitní přípravu, podporu vedení školy a druhého dospělého tam, kde ho třída potřebuje. Společné vzdělávání nelze stavět na osobním hrdinství učitele."
        ]}
      ],
      amendment: "Snížení počtu asistentů přenese další práci na učitele. Stabilnější úvazky a metodické vedení jsou dobrý směr, ale jen tam, kde škole zároveň zůstane dost lidí.",
      sources: ["talis", "idea", "csiKoop", "apiv"]
    }
  ]
};

if (typeof module !== "undefined") module.exports = FACTA;
