// Vygenerováno skriptem skripty/deti.py z výkazů MŠMT M 3 a R 13 (stav k 30. 9. 2026). Neupravovat ručně.
const DETI = {
 "stav": "30. 9. 2026",
 "bezne": {
  "zaci": 976687,
  "tridy": 49064,
  "skoly": 3975,
  "obce": 2584,
  "po": [
   65155,
   80579,
   45725,
   2957,
   48
  ],
  "po_celkem": 194464
 },
 "asistent": {
  "deti": 34931,
  "deti_podle_stupne": {
   "3": 31014,
   "4": 3874,
   "5": 43
  },
  "skoly": 3686,
  "uvazky_doporucene": 23354,
  "uvazky_financovane": 18375,
  "osoby_zs": 35691,
  "uvazky_zs": 24310,
  "uvazky_spec_tridy": 3286
 },
 "specialni": {
  "skoly": 319,
  "bezne_skoly_se_spec_tridou": 148,
  "tridy": 3983,
  "zaci": 30365,
  "prumer_trida": 7.6,
  "tridy_do_6": 1471,
  "velikost_trid": [
   [
    1,
    2
   ],
   [
    2,
    2
   ],
   [
    3,
    11
   ],
   [
    4,
    206
   ],
   [
    5,
    384
   ],
   [
    6,
    866
   ],
   [
    7,
    722
   ],
   [
    8,
    560
   ],
   [
    9,
    432
   ],
   [
    10,
    322
   ],
   [
    11,
    199
   ],
   [
    12,
    142
   ],
   [
    13,
    63
   ],
   [
    14,
    52
   ],
   [
    15,
    20
   ]
  ],
  "obce_se_spec": 335,
  "tridy_ve_specialnich_skolach": 3442,
  "zaci_podle_druhu_celkem": 30132
 },
 "kapacita": {
  "rejstrik_ke_dni": "2026-12-18",
  "spec_kapacita": 39894,
  "spec_zaci": 25725,
  "spec_volno": 14169,
  "spec_bez_udaje": 0,
  "spec_skol_nad_90": 69,
  "spec_skol_pod_70": 169,
  "bezne_kapacita": 1317680,
  "bezne_zaci": 981317
 },
 "bezne_zp_podle_druhu_celkem": 116664,
 "druh": [
  {
   "druh": "mentální postižení",
   "specialni": 10274,
   "bezne": 3993
  },
  {
   "druh": "více vad",
   "specialni": 11363,
   "bezne": 3880
  },
  {
   "druh": "závažné vady řeči",
   "specialni": 3563,
   "bezne": 17571
  },
  {
   "druh": "autismus",
   "specialni": 1908,
   "bezne": 3033
  },
  {
   "druh": "závažné poruchy učení",
   "specialni": 1233,
   "bezne": 59127
  },
  {
   "druh": "závažné poruchy chování",
   "specialni": 1250,
   "bezne": 25632
  },
  {
   "druh": "sluchové postižení",
   "specialni": 330,
   "bezne": 946
  },
  {
   "druh": "zrakové postižení",
   "specialni": 115,
   "bezne": 1077
  },
  {
   "druh": "tělesné postižení",
   "specialni": 96,
   "bezne": 1405
  }
 ],
 "kraje": [
  {
   "kod": "CZ010",
   "nazev": "Praha",
   "bezne_zaci": 117377,
   "bezne_tridy": 5340,
   "deti_s_ap": 3857,
   "po3": 4820,
   "spec_skoly": 34,
   "bezne_skoly_se_spec_tridou": 4,
   "spec_tridy": 453,
   "spec_zaci": 3603,
   "ap_osoby": 3693.0,
   "ap_fte_spec": 304.0,
   "kap_spec": 4516,
   "kap_spec_zaci": 3463,
   "kap_spec_volno": 1053
  },
  {
   "kod": "CZ020",
   "nazev": "Středočeský",
   "bezne_zaci": 147851,
   "bezne_tridy": 7075,
   "deti_s_ap": 5890,
   "po3": 7006,
   "spec_skoly": 40,
   "bezne_skoly_se_spec_tridou": 18,
   "spec_tridy": 420,
   "spec_zaci": 3174,
   "ap_osoby": 5500.0,
   "ap_fte_spec": 349.9,
   "kap_spec": 3821,
   "kap_spec_zaci": 2686,
   "kap_spec_volno": 1135
  },
  {
   "kod": "CZ031",
   "nazev": "Jihočeský",
   "bezne_zaci": 59046,
   "bezne_tridy": 3069,
   "deti_s_ap": 2071,
   "po3": 2535,
   "spec_skoly": 23,
   "bezne_skoly_se_spec_tridou": 4,
   "spec_tridy": 186,
   "spec_zaci": 1294,
   "ap_osoby": 2106.0,
   "ap_fte_spec": 131.2,
   "kap_spec": 2697,
   "kap_spec_zaci": 1262,
   "kap_spec_volno": 1435
  },
  {
   "kod": "CZ032",
   "nazev": "Plzeňský",
   "bezne_zaci": 53364,
   "bezne_tridy": 2580,
   "deti_s_ap": 2105,
   "po3": 2508,
   "spec_skoly": 18,
   "bezne_skoly_se_spec_tridou": 8,
   "spec_tridy": 210,
   "spec_zaci": 1743,
   "ap_osoby": 1973.0,
   "ap_fte_spec": 172.5,
   "kap_spec": 2454,
   "kap_spec_zaci": 1503,
   "kap_spec_volno": 951
  },
  {
   "kod": "CZ041",
   "nazev": "Karlovarský",
   "bezne_zaci": 23376,
   "bezne_tridy": 1202,
   "deti_s_ap": 771,
   "po3": 1361,
   "spec_skoly": 7,
   "bezne_skoly_se_spec_tridou": 13,
   "spec_tridy": 151,
   "spec_zaci": 1329,
   "ap_osoby": 860.0,
   "ap_fte_spec": 109.2,
   "kap_spec": 889,
   "kap_spec_zaci": 561,
   "kap_spec_volno": 328
  },
  {
   "kod": "CZ042",
   "nazev": "Ústecký",
   "bezne_zaci": 70499,
   "bezne_tridy": 3546,
   "deti_s_ap": 3473,
   "po3": 4009,
   "spec_skoly": 24,
   "bezne_skoly_se_spec_tridou": 19,
   "spec_tridy": 434,
   "spec_zaci": 3621,
   "ap_osoby": 2952.0,
   "ap_fte_spec": 300.6,
   "kap_spec": 4409,
   "kap_spec_zaci": 2565,
   "kap_spec_volno": 1844
  },
  {
   "kod": "CZ051",
   "nazev": "Liberecký",
   "bezne_zaci": 40390,
   "bezne_tridy": 2025,
   "deti_s_ap": 1241,
   "po3": 1610,
   "spec_skoly": 18,
   "bezne_skoly_se_spec_tridou": 13,
   "spec_tridy": 253,
   "spec_zaci": 1933,
   "ap_osoby": 1448.0,
   "ap_fte_spec": 179.4,
   "kap_spec": 2165,
   "kap_spec_zaci": 1660,
   "kap_spec_volno": 505
  },
  {
   "kod": "CZ052",
   "nazev": "Královéhradecký",
   "bezne_zaci": 48803,
   "bezne_tridy": 2524,
   "deti_s_ap": 1877,
   "po3": 3037,
   "spec_skoly": 24,
   "bezne_skoly_se_spec_tridou": 6,
   "spec_tridy": 236,
   "spec_zaci": 1840,
   "ap_osoby": 2079.0,
   "ap_fte_spec": 247.4,
   "kap_spec": 2780,
   "kap_spec_zaci": 1749,
   "kap_spec_volno": 1031
  },
  {
   "kod": "CZ053",
   "nazev": "Pardubický",
   "bezne_zaci": 48781,
   "bezne_tridy": 2490,
   "deti_s_ap": 1723,
   "po3": 1890,
   "spec_skoly": 15,
   "bezne_skoly_se_spec_tridou": 2,
   "spec_tridy": 166,
   "spec_zaci": 1251,
   "ap_osoby": 1853.0,
   "ap_fte_spec": 212.0,
   "kap_spec": 2031,
   "kap_spec_zaci": 1202,
   "kap_spec_volno": 829
  },
  {
   "kod": "CZ063",
   "nazev": "Vysočina",
   "bezne_zaci": 47316,
   "bezne_tridy": 2482,
   "deti_s_ap": 1228,
   "po3": 1553,
   "spec_skoly": 12,
   "bezne_skoly_se_spec_tridou": 13,
   "spec_tridy": 131,
   "spec_zaci": 938,
   "ap_osoby": 1503.0,
   "ap_fte_spec": 123.0,
   "kap_spec": 1054,
   "kap_spec_zaci": 629,
   "kap_spec_volno": 425
  },
  {
   "kod": "CZ064",
   "nazev": "Jihomoravský",
   "bezne_zaci": 113124,
   "bezne_tridy": 5763,
   "deti_s_ap": 3959,
   "po3": 6185,
   "spec_skoly": 26,
   "bezne_skoly_se_spec_tridou": 13,
   "spec_tridy": 363,
   "spec_zaci": 2604,
   "ap_osoby": 4286.0,
   "ap_fte_spec": 301.3,
   "kap_spec": 3681,
   "kap_spec_zaci": 2357,
   "kap_spec_volno": 1324
  },
  {
   "kod": "CZ071",
   "nazev": "Olomoucký",
   "bezne_zaci": 54774,
   "bezne_tridy": 2946,
   "deti_s_ap": 2665,
   "po3": 3542,
   "spec_skoly": 23,
   "bezne_skoly_se_spec_tridou": 11,
   "spec_tridy": 293,
   "spec_zaci": 2106,
   "ap_osoby": 2419.0,
   "ap_fte_spec": 238.5,
   "kap_spec": 3331,
   "kap_spec_zaci": 1862,
   "kap_spec_volno": 1469
  },
  {
   "kod": "CZ072",
   "nazev": "Zlínský",
   "bezne_zaci": 51130,
   "bezne_tridy": 2726,
   "deti_s_ap": 1371,
   "po3": 1965,
   "spec_skoly": 21,
   "bezne_skoly_se_spec_tridou": 6,
   "spec_tridy": 195,
   "spec_zaci": 1309,
   "ap_osoby": 1711.0,
   "ap_fte_spec": 169.2,
   "kap_spec": 1539,
   "kap_spec_zaci": 1173,
   "kap_spec_volno": 366
  },
  {
   "kod": "CZ080",
   "nazev": "Moravskoslezský",
   "bezne_zaci": 100856,
   "bezne_tridy": 5296,
   "deti_s_ap": 2700,
   "po3": 3704,
   "spec_skoly": 34,
   "bezne_skoly_se_spec_tridou": 18,
   "spec_tridy": 492,
   "spec_zaci": 3620,
   "ap_osoby": 3308.0,
   "ap_fte_spec": 447.7,
   "kap_spec": 4527,
   "kap_spec_zaci": 3053,
   "kap_spec_volno": 1474
  }
 ]
};
