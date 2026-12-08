// Vygenerováno skriptem skripty/deti.py z výkazů MŠMT M 3 a R 13 (stav k 30. 9. 2025). Neupravovat ručně.
const DETI = {
 "stav": "30. 9. 2025",
 "bezne": {
  "zaci": 972517,
  "tridy": 48794,
  "skoly": 3981,
  "obce": 2591,
  "po": [
   40253,
   75111,
   41824,
   2642,
   45
  ],
  "po_celkem": 159875
 },
 "asistent": {
  "deti": 33294,
  "deti_podle_stupne": {
   "3": 29241,
   "4": 4011,
   "5": 42
  },
  "skoly": 3634,
  "uvazky_doporucene": 22303,
  "uvazky_financovane": 17925,
  "osoby_zs": 30748,
  "uvazky_zs": 21295,
  "uvazky_spec_tridy": 3146
 },
 "specialni": {
  "skoly": 318,
  "bezne_skoly_se_spec_tridou": 143,
  "tridy": 3889,
  "zaci": 29725,
  "prumer_trida": 7.6,
  "tridy_do_6": 1420,
  "velikost_trid": [
   [
    1,
    3
   ],
   [
    2,
    3
   ],
   [
    3,
    5
   ],
   [
    4,
    227
   ],
   [
    5,
    342
   ],
   [
    6,
    840
   ],
   [
    7,
    705
   ],
   [
    8,
    568
   ],
   [
    9,
    421
   ],
   [
    10,
    289
   ],
   [
    11,
    182
   ],
   [
    12,
    154
   ],
   [
    13,
    82
   ],
   [
    14,
    53
   ],
   [
    15,
    15
   ]
  ],
  "obce_se_spec": 330,
  "tridy_ve_specialnich_skolach": 3346,
  "zaci_podle_druhu_celkem": 29486
 },
 "kapacita": {
  "rejstrik_ke_dni": "2026-12-08",
  "spec_kapacita": 39598,
  "spec_zaci": 25075,
  "spec_volno": 14524,
  "spec_bez_udaje": 1,
  "spec_skol_nad_90": 56,
  "spec_skol_pod_70": 171,
  "bezne_kapacita": 1318188,
  "bezne_zaci": 975778
 },
 "bezne_zp_podle_druhu_celkem": 108169,
 "druh": [
  {
   "druh": "mentální postižení",
   "specialni": 10713,
   "bezne": 4029
  },
  {
   "druh": "více vad",
   "specialni": 10441,
   "bezne": 3422
  },
  {
   "druh": "závažné vady řeči",
   "specialni": 3362,
   "bezne": 15531
  },
  {
   "druh": "autismus",
   "specialni": 1859,
   "bezne": 2872
  },
  {
   "druh": "závažné poruchy učení",
   "specialni": 1287,
   "bezne": 55800
  },
  {
   "druh": "závažné poruchy chování",
   "specialni": 1235,
   "bezne": 23293
  },
  {
   "druh": "sluchové postižení",
   "specialni": 348,
   "bezne": 917
  },
  {
   "druh": "zrakové postižení",
   "specialni": 127,
   "bezne": 994
  },
  {
   "druh": "tělesné postižení",
   "specialni": 114,
   "bezne": 1311
  }
 ],
 "kraje": [
  {
   "kod": "CZ010",
   "nazev": "Praha",
   "bezne_zaci": 117777,
   "bezne_tridy": 5312,
   "deti_s_ap": 3808,
   "po3": 4528,
   "spec_skoly": 33,
   "bezne_skoly_se_spec_tridou": 5,
   "spec_tridy": 444,
   "spec_zaci": 3540,
   "ap_osoby": 3202.0,
   "ap_fte_spec": 293.5,
   "kap_spec": 4380,
   "kap_spec_zaci": 3319,
   "kap_spec_volno": 1062
  },
  {
   "kod": "CZ020",
   "nazev": "Středočeský",
   "bezne_zaci": 146460,
   "bezne_tridy": 6995,
   "deti_s_ap": 5525,
   "po3": 6466,
   "spec_skoly": 40,
   "bezne_skoly_se_spec_tridou": 19,
   "spec_tridy": 411,
   "spec_zaci": 3087,
   "ap_osoby": 4742.0,
   "ap_fte_spec": 347.5,
   "kap_spec": 3741,
   "kap_spec_zaci": 2550,
   "kap_spec_volno": 1191
  },
  {
   "kod": "CZ031",
   "nazev": "Jihočeský",
   "bezne_zaci": 58827,
   "bezne_tridy": 3051,
   "deti_s_ap": 1955,
   "po3": 2311,
   "spec_skoly": 24,
   "bezne_skoly_se_spec_tridou": 4,
   "spec_tridy": 182,
   "spec_zaci": 1278,
   "ap_osoby": 1801.0,
   "ap_fte_spec": 134.4,
   "kap_spec": 2697,
   "kap_spec_zaci": 1236,
   "kap_spec_volno": 1461
  },
  {
   "kod": "CZ032",
   "nazev": "Plzeňský",
   "bezne_zaci": 53099,
   "bezne_tridy": 2551,
   "deti_s_ap": 2051,
   "po3": 2344,
   "spec_skoly": 18,
   "bezne_skoly_se_spec_tridou": 8,
   "spec_tridy": 202,
   "spec_zaci": 1672,
   "ap_osoby": 1717.0,
   "ap_fte_spec": 161.6,
   "kap_spec": 2454,
   "kap_spec_zaci": 1435,
   "kap_spec_volno": 1019
  },
  {
   "kod": "CZ041",
   "nazev": "Karlovarský",
   "bezne_zaci": 23516,
   "bezne_tridy": 1208,
   "deti_s_ap": 751,
   "po3": 1322,
   "spec_skoly": 7,
   "bezne_skoly_se_spec_tridou": 12,
   "spec_tridy": 150,
   "spec_zaci": 1303,
   "ap_osoby": 769.0,
   "ap_fte_spec": 102.4,
   "kap_spec": 889,
   "kap_spec_zaci": 555,
   "kap_spec_volno": 334
  },
  {
   "kod": "CZ042",
   "nazev": "Ústecký",
   "bezne_zaci": 70742,
   "bezne_tridy": 3540,
   "deti_s_ap": 3403,
   "po3": 3773,
   "spec_skoly": 24,
   "bezne_skoly_se_spec_tridou": 18,
   "spec_tridy": 421,
   "spec_zaci": 3555,
   "ap_osoby": 2622.0,
   "ap_fte_spec": 281.9,
   "kap_spec": 4409,
   "kap_spec_zaci": 2570,
   "kap_spec_volno": 1839
  },
  {
   "kod": "CZ051",
   "nazev": "Liberecký",
   "bezne_zaci": 40581,
   "bezne_tridy": 2038,
   "deti_s_ap": 1231,
   "po3": 1515,
   "spec_skoly": 18,
   "bezne_skoly_se_spec_tridou": 10,
   "spec_tridy": 240,
   "spec_zaci": 1867,
   "ap_osoby": 1283.0,
   "ap_fte_spec": 177.5,
   "kap_spec": 2165,
   "kap_spec_zaci": 1614,
   "kap_spec_volno": 551
  },
  {
   "kod": "CZ052",
   "nazev": "Královéhradecký",
   "bezne_zaci": 48484,
   "bezne_tridy": 2527,
   "deti_s_ap": 1802,
   "po3": 2836,
   "spec_skoly": 24,
   "bezne_skoly_se_spec_tridou": 5,
   "spec_tridy": 226,
   "spec_zaci": 1804,
   "ap_osoby": 1819.0,
   "ap_fte_spec": 225.6,
   "kap_spec": 2780,
   "kap_spec_zaci": 1731,
   "kap_spec_volno": 1049
  },
  {
   "kod": "CZ053",
   "nazev": "Pardubický",
   "bezne_zaci": 48314,
   "bezne_tridy": 2456,
   "deti_s_ap": 1623,
   "po3": 1739,
   "spec_skoly": 15,
   "bezne_skoly_se_spec_tridou": 2,
   "spec_tridy": 163,
   "spec_zaci": 1233,
   "ap_osoby": 1610.0,
   "ap_fte_spec": 199.2,
   "kap_spec": 2031,
   "kap_spec_zaci": 1186,
   "kap_spec_volno": 845
  },
  {
   "kod": "CZ063",
   "nazev": "Vysočina",
   "bezne_zaci": 46659,
   "bezne_tridy": 2442,
   "deti_s_ap": 1109,
   "po3": 1348,
   "spec_skoly": 12,
   "bezne_skoly_se_spec_tridou": 13,
   "spec_tridy": 129,
   "spec_zaci": 912,
   "ap_osoby": 1232.0,
   "ap_fte_spec": 121.3,
   "kap_spec": 1054,
   "kap_spec_zaci": 615,
   "kap_spec_volno": 439
  },
  {
   "kod": "CZ064",
   "nazev": "Jihomoravský",
   "bezne_zaci": 112097,
   "bezne_tridy": 5724,
   "deti_s_ap": 3810,
   "po3": 5467,
   "spec_skoly": 26,
   "bezne_skoly_se_spec_tridou": 14,
   "spec_tridy": 364,
   "spec_zaci": 2566,
   "ap_osoby": 3663.0,
   "ap_fte_spec": 287.0,
   "kap_spec": 3681,
   "kap_spec_zaci": 2288,
   "kap_spec_volno": 1393
  },
  {
   "kod": "CZ071",
   "nazev": "Olomoucký",
   "bezne_zaci": 54393,
   "bezne_tridy": 2933,
   "deti_s_ap": 2451,
   "po3": 3100,
   "spec_skoly": 22,
   "bezne_skoly_se_spec_tridou": 10,
   "spec_tridy": 282,
   "spec_zaci": 2053,
   "ap_osoby": 2148.0,
   "ap_fte_spec": 228.7,
   "kap_spec": 3251,
   "kap_spec_zaci": 1800,
   "kap_spec_volno": 1451
  },
  {
   "kod": "CZ072",
   "nazev": "Zlínský",
   "bezne_zaci": 51007,
   "bezne_tridy": 2757,
   "deti_s_ap": 1262,
   "po3": 1696,
   "spec_skoly": 21,
   "bezne_skoly_se_spec_tridou": 5,
   "spec_tridy": 191,
   "spec_zaci": 1278,
   "ap_osoby": 1402.0,
   "ap_fte_spec": 158.1,
   "kap_spec": 1539,
   "kap_spec_zaci": 1170,
   "kap_spec_volno": 369
  },
  {
   "kod": "CZ080",
   "nazev": "Moravskoslezský",
   "bezne_zaci": 100561,
   "bezne_tridy": 5260,
   "deti_s_ap": 2513,
   "po3": 3379,
   "spec_skoly": 34,
   "bezne_skoly_se_spec_tridou": 18,
   "spec_tridy": 484,
   "spec_zaci": 3577,
   "ap_osoby": 2738.0,
   "ap_fte_spec": 427.0,
   "kap_spec": 4527,
   "kap_spec_zaci": 3006,
   "kap_spec_volno": 1521
  }
 ]
};
