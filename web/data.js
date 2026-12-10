/* Sdílená data kalkulačky, grafů, citací a časové osy.
   Obsah stránky Fakta je samostatně ve fakta-data.js. */

const SRC = {
  t354: { label: "Sněmovní tisk 354, důvodová zpráva a RIA", url: "https://www.psp.cz/sqw/historie.sqw?o=10&t=354" },
  paq26: { label: "PAQ Research: reforma asistentů pedagoga (10/2026)", url: "https://www.paqresearch.cz/post/reforma-asistentu-pedagoga/" },
  paq25: { label: "PAQ Research: Co je to ve skutečnosti inkluze (11/2025)", url: "https://www.paqresearch.cz/post/inkluze/" },
  stech: { label: "S. Štech: Stav tzv. inkluze v ČR očima statistik (2019)", url: "https://www.rizeniskoly.cz/casopisy/rizeni-skoly/stav-tzv-inkluze-v-cr-ocima-vybranych-statistik.m-6165.html" },
  eklep: { label: "Připomínky k návrhu (eKLEP): SMS ČR, SMO ČR, ochránce práv dětí", url: "https://odok.gov.cz/portal/veklep/material/pripominky/KORNDUVFCEIZ/" },
  pisaCz: { label: "OECD: PISA 2025 Country Note Czechia", url: "https://www.oecd.org/en/publications/pisa-2025-results-volume-i-country-notes_2d4ff9ea-en/czechia_da39e131-en.html" },
  pisaIns: { label: "OECD: PISA 2025, tabulka I.B1.2a.38", url: "https://stat.link/mrq53f" },
  pisa18: { label: "ČŠI: národní zpráva PISA 2018", url: "https://csicr.cz/html/2019/Narodni_zprava_PISA_2018/resources/_pdfs_/PISA_2018_narodni_zprava_37.pdf" },
  timss: { label: "ČŠI: národní zpráva TIMSS 2023, 4. ročník", url: "https://csi.gov.cz/CSICR/media/Prilohy/2024_p%c5%99%c3%adlohy/Dokumenty/TIMSS_2023_4_rocnik_v7.pdf" },
  easie: { label: "EASIE: Cross-Country Report 2022/23", url: "https://www.european-agency.org/resources/publications/EASIE-2022-2023-CCR" },
  msmt16: { label: "PAQ/STEM pro MŠMT: vzdělávání podle § 16 odst. 9 (2023)", url: "https://edu.gov.cz/wp-content/uploads/2023/04/Final_Vyzkumna_zprava_§_16_9_MSMT_PAQ_STEM.pdf" },
  szumski: { label: "Szumski, Smogorzewska & Karwowski 2017, Educational Research Review 21", url: "https://doi.org/10.1016/j.edurev.2017.02.004" },
  kalambouka: { label: "Kalambouka a kol. 2007, systematický přehled", url: "https://doi.org/10.1080/00131880701717222" },
  hehir: { label: "Hehir a kol. 2016, Abt Associates", url: "https://eric.ed.gov/?id=ED596134" },
  ruijs: { label: "Ruijs, Van der Veen & Peetsma 2010", url: "https://dare.uva.nl/id/62ccade7-24e0-4f51-bf2d-f992ec4695c2" },
  fletcher: { label: "Fletcher 2010, Journal of Policy Analysis and Management", url: "https://doi.org/10.1002/pam.20479" },
  balestra: { label: "Balestra, Eugster & Liebert 2022, Review of Economics and Statistics", url: "https://doi.org/10.1162/rest_a_00960" },
  kalibro: { label: "Seznam Zprávy: inkluze rychlejší žáky nebrzdí (5. 1. 2026)", url: "https://www.seznamzpravy.cz/clanek/domaci-zivot-v-cesku-inkluze-rychlejsi-zaky-nebrzdi-naznacuji-vysledky-testovani-294864" },
  talis: { label: "ČŠI: shrnutí TALIS 2024", url: "https://csicr.cz/CSICR/media/Prilohy/2024_p%c5%99%c3%adlohy/Dokumenty/Shrnuti_TZ_TALIS.pdf" },
  idea: { label: "IDEA CERGE-EI: Odchody z učitelské profese (2022)", url: "https://idea.cerge-ei.cz/files/IDEA_Studie_6_2022_Odchody_z_ucitelske_profese/files/extfile/IDEA_Studie_6_2022_Odchody_z_ucitelske_profese.pdf" },
  diss: { label: "UCL: studie DISS o asistentech (Blatchford, Webster)", url: "https://www.ucl.ac.uk/ioe/research-projects/2019/nov/are-sen-teaching-assistants-effective" },
  eef: { label: "EEF: Teaching Assistant Interventions", url: "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/teaching-assistant-interventions" },
  csiKoop: { label: "ČŠI 2025: spolupráce učitele a asistenta", url: "https://csicr.cz/CSICR/media/Prilohy/2024_p%c5%99%c3%adlohy/Dokumenty/Shrnuti_TZ_Kooperace.pdf" },
  prima: { label: "CNN Prima News: Co je to inkluze (12/2026)", url: "https://cnn.iprima.cz/co-je-to-inkluze-zmapovali-jsme-kolika-deti-se-tyka-i-s-cim-pomaha-co-se-ma-zmenit-528763" },
};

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
