/* Generováno skripty/kraje.py z M 3 (30. 9.) + Z 2 (31. 10.) + R 43, rok 2025.
   Graf včetně družin. Karty pod 15 pouze za školy z M 3 a R 13 k 30. 9. 2026. Bez HN a češtiny.
   Žádné údaje za jednotlivé školy. Ručně neupravovat. */
const SIZE_REGIONS = {
  "CZ": {
    "name": "Celá ČR",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 912,
        "under15": 713,
        "now": 798.5032,
        "nov": 256.928125,
        "schoolNow": 797.2532,
        "schoolNov": 226.178125,
        "clubNow": 1.25,
        "clubNov": 30.75
      },
      {
        "label": "51–100",
        "n": 571,
        "under15": 286,
        "now": 1113.2272,
        "nov": 568.2875,
        "schoolNow": 1112.2272,
        "schoolNov": 534.7875,
        "clubNow": 1.0,
        "clubNov": 33.5
      },
      {
        "label": "101–200",
        "n": 674,
        "under15": 169,
        "now": 2327.2873,
        "nov": 1572.328125,
        "schoolNow": 2324.7873,
        "schoolNov": 1521.328125,
        "clubNow": 2.5,
        "clubNov": 51.0
      },
      {
        "label": "201–350",
        "n": 660,
        "under15": 6,
        "now": 3607.2641,
        "nov": 3069.2171875,
        "schoolNow": 3599.5141,
        "schoolNov": 3008.2171875,
        "clubNow": 7.75,
        "clubNov": 61.0
      },
      {
        "label": "351–500",
        "n": 543,
        "under15": 0,
        "now": 4127.3224,
        "nov": 3580.44375,
        "schoolNow": 4123.8224,
        "schoolNov": 3514.44375,
        "clubNow": 3.5,
        "clubNov": 66.0
      },
      {
        "label": "nad 500",
        "n": 606,
        "under15": 0,
        "now": 5969.388,
        "nov": 5382.2984375,
        "schoolNow": 5966.388,
        "schoolNov": 5321.7984375,
        "clubNow": 3.0,
        "clubNov": 60.5
      }
    ],
    "under15_2026": {
      "schools": 1173,
      "pupils": 62688,
      "s3": 4281,
      "apNow": 2131.1,
      "apNov": 333.75,
      "zeroWithApNow": 693
    }
  },
  "CZ010": {
    "name": "Hlavní město Praha",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 13,
        "under15": 7,
        "now": 11.6389,
        "nov": 10.85,
        "schoolNow": 11.3889,
        "schoolNov": 9.85,
        "clubNow": 0.25,
        "clubNov": 1.0
      },
      {
        "label": "51–100",
        "n": 21,
        "under15": 16,
        "now": 42.389,
        "nov": 13.4125,
        "schoolNow": 42.389,
        "schoolNov": 12.1625,
        "clubNow": 0.0,
        "clubNov": 1.25
      },
      {
        "label": "101–200",
        "n": 35,
        "under15": 11,
        "now": 83.7503,
        "nov": 61.921875,
        "schoolNow": 83.7503,
        "schoolNov": 60.421875,
        "clubNow": 0.0,
        "clubNov": 1.5
      },
      {
        "label": "201–350",
        "n": 31,
        "under15": 0,
        "now": 163.556,
        "nov": 136.0796875,
        "schoolNow": 163.556,
        "schoolNov": 133.8296875,
        "clubNow": 0.0,
        "clubNov": 2.25
      },
      {
        "label": "351–500",
        "n": 52,
        "under15": 0,
        "now": 382.7516,
        "nov": 317.165625,
        "schoolNow": 382.5016,
        "schoolNov": 312.165625,
        "clubNow": 0.25,
        "clubNov": 5.0
      },
      {
        "label": "nad 500",
        "n": 117,
        "under15": 0,
        "now": 1226.9488,
        "nov": 1108.365625,
        "schoolNow": 1226.4488,
        "schoolNov": 1095.615625,
        "clubNow": 0.5,
        "clubNov": 12.75
      }
    ],
    "under15_2026": {
      "schools": 34,
      "pupils": 2262,
      "s3": 123,
      "apNow": 84.28,
      "apNov": 12.75,
      "zeroWithApNow": 19
    }
  },
  "CZ020": {
    "name": "Středočeský kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 97,
        "under15": 70,
        "now": 74.6114,
        "nov": 25.34375,
        "schoolNow": 74.6114,
        "schoolNov": 22.59375,
        "clubNow": 0.0,
        "clubNov": 2.75
      },
      {
        "label": "51–100",
        "n": 108,
        "under15": 46,
        "now": 211.3066,
        "nov": 112.778125,
        "schoolNow": 210.5566,
        "schoolNov": 108.278125,
        "clubNow": 0.75,
        "clubNov": 4.5
      },
      {
        "label": "101–200",
        "n": 94,
        "under15": 27,
        "now": 311.8067,
        "nov": 204.7671875,
        "schoolNow": 309.5567,
        "schoolNov": 200.5171875,
        "clubNow": 2.25,
        "clubNov": 4.25
      },
      {
        "label": "201–350",
        "n": 82,
        "under15": 1,
        "now": 426.0853,
        "nov": 351.2390625,
        "schoolNow": 422.5853,
        "schoolNov": 348.9890625,
        "clubNow": 3.5,
        "clubNov": 2.25
      },
      {
        "label": "351–500",
        "n": 64,
        "under15": 0,
        "now": 453.1411,
        "nov": 393.5390625,
        "schoolNow": 453.1411,
        "schoolNov": 391.0390625,
        "clubNow": 0.0,
        "clubNov": 2.5
      },
      {
        "label": "nad 500",
        "n": 106,
        "under15": 0,
        "now": 1101.2275,
        "nov": 962.3453125,
        "schoolNow": 1099.9775,
        "schoolNov": 955.3453125,
        "clubNow": 1.25,
        "clubNov": 7.0
      }
    ],
    "under15_2026": {
      "schools": 143,
      "pupils": 8940,
      "s3": 594,
      "apNow": 303.81,
      "apNov": 39.75,
      "zeroWithApNow": 88
    }
  },
  "CZ031": {
    "name": "Jihočeský kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 54,
        "under15": 42,
        "now": 52.2224,
        "nov": 18.409375,
        "schoolNow": 52.2224,
        "schoolNov": 17.409375,
        "clubNow": 0.0,
        "clubNov": 1.0
      },
      {
        "label": "51–100",
        "n": 29,
        "under15": 14,
        "now": 63.028,
        "nov": 25.053125,
        "schoolNow": 63.028,
        "schoolNov": 23.303125,
        "clubNow": 0.0,
        "clubNov": 1.75
      },
      {
        "label": "101–200",
        "n": 56,
        "under15": 14,
        "now": 186.6675,
        "nov": 104.55,
        "schoolNow": 186.6675,
        "schoolNov": 103.05,
        "clubNow": 0.0,
        "clubNov": 1.5
      },
      {
        "label": "201–350",
        "n": 38,
        "under15": 0,
        "now": 178.0007,
        "nov": 144.603125,
        "schoolNow": 177.7507,
        "schoolNov": 142.853125,
        "clubNow": 0.25,
        "clubNov": 1.75
      },
      {
        "label": "351–500",
        "n": 38,
        "under15": 0,
        "now": 305.9176,
        "nov": 233.3734375,
        "schoolNow": 305.1676,
        "schoolNov": 231.6234375,
        "clubNow": 0.75,
        "clubNov": 1.75
      },
      {
        "label": "nad 500",
        "n": 30,
        "under15": 0,
        "now": 327.5571,
        "nov": 265.85,
        "schoolNow": 327.5571,
        "schoolNov": 264.1,
        "clubNow": 0.0,
        "clubNov": 1.75
      }
    ],
    "under15_2026": {
      "schools": 70,
      "pupils": 3805,
      "s3": 287,
      "apNow": 143.99,
      "apNov": 14.25,
      "zeroWithApNow": 46
    }
  },
  "CZ032": {
    "name": "Plzeňský kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 53,
        "under15": 41,
        "now": 57.6946,
        "nov": 22.63125,
        "schoolNow": 57.6946,
        "schoolNov": 19.13125,
        "clubNow": 0.0,
        "clubNov": 3.5
      },
      {
        "label": "51–100",
        "n": 23,
        "under15": 6,
        "now": 70.5558,
        "nov": 42.240625,
        "schoolNow": 70.5558,
        "schoolNov": 39.490625,
        "clubNow": 0.0,
        "clubNov": 2.75
      },
      {
        "label": "101–200",
        "n": 41,
        "under15": 11,
        "now": 168.5284,
        "nov": 106.8734375,
        "schoolNow": 168.5284,
        "schoolNov": 103.6234375,
        "clubNow": 0.0,
        "clubNov": 3.25
      },
      {
        "label": "201–350",
        "n": 34,
        "under15": 0,
        "now": 191.3616,
        "nov": 163.3546875,
        "schoolNow": 190.8616,
        "schoolNov": 159.6046875,
        "clubNow": 0.5,
        "clubNov": 3.75
      },
      {
        "label": "351–500",
        "n": 22,
        "under15": 0,
        "now": 212.7227,
        "nov": 177.30625,
        "schoolNow": 212.7227,
        "schoolNov": 170.30625,
        "clubNow": 0.0,
        "clubNov": 7.0
      },
      {
        "label": "nad 500",
        "n": 37,
        "under15": 0,
        "now": 344.557,
        "nov": 334.0453125,
        "schoolNow": 344.557,
        "schoolNov": 331.0453125,
        "clubNow": 0.0,
        "clubNov": 3.0
      }
    ],
    "under15_2026": {
      "schools": 63,
      "pupils": 2967,
      "s3": 253,
      "apNow": 131.78,
      "apNov": 30.0,
      "zeroWithApNow": 34
    }
  },
  "CZ041": {
    "name": "Karlovarský kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 23,
        "under15": 17,
        "now": 8.9723,
        "nov": 8.99375,
        "schoolNow": 8.9723,
        "schoolNov": 8.49375,
        "clubNow": 0.0,
        "clubNov": 0.5
      },
      {
        "label": "51–100",
        "n": 9,
        "under15": 5,
        "now": 20.7501,
        "nov": 15.45625,
        "schoolNow": 20.7501,
        "schoolNov": 14.20625,
        "clubNow": 0.0,
        "clubNov": 1.25
      },
      {
        "label": "101–200",
        "n": 25,
        "under15": 6,
        "now": 106.3337,
        "nov": 76.340625,
        "schoolNow": 106.3337,
        "schoolNov": 73.090625,
        "clubNow": 0.0,
        "clubNov": 3.25
      },
      {
        "label": "201–350",
        "n": 15,
        "under15": 1,
        "now": 95.6114,
        "nov": 90.86875,
        "schoolNow": 95.1114,
        "schoolNov": 87.61875,
        "clubNow": 0.5,
        "clubNov": 3.25
      },
      {
        "label": "351–500",
        "n": 19,
        "under15": 0,
        "now": 116.0004,
        "nov": 141.871875,
        "schoolNow": 115.5004,
        "schoolNov": 137.871875,
        "clubNow": 0.5,
        "clubNov": 4.0
      },
      {
        "label": "nad 500",
        "n": 11,
        "under15": 0,
        "now": 74.8337,
        "nov": 90.184375,
        "schoolNow": 74.8337,
        "schoolNov": 89.684375,
        "clubNow": 0.0,
        "clubNov": 0.5
      }
    ],
    "under15_2026": {
      "schools": 33,
      "pupils": 1794,
      "s3": 176,
      "apNow": 61.77,
      "apNov": 21.0,
      "zeroWithApNow": 8
    }
  },
  "CZ042": {
    "name": "Ústecký kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 44,
        "under15": 36,
        "now": 62.6113,
        "nov": 12.734375,
        "schoolNow": 62.1113,
        "schoolNov": 10.234375,
        "clubNow": 0.5,
        "clubNov": 2.5
      },
      {
        "label": "51–100",
        "n": 21,
        "under15": 12,
        "now": 67.639,
        "nov": 22.45,
        "schoolNow": 67.639,
        "schoolNov": 21.45,
        "clubNow": 0.0,
        "clubNov": 1.0
      },
      {
        "label": "101–200",
        "n": 46,
        "under15": 10,
        "now": 189.5838,
        "nov": 122.315625,
        "schoolNow": 189.5838,
        "schoolNov": 119.065625,
        "clubNow": 0.0,
        "clubNov": 3.25
      },
      {
        "label": "201–350",
        "n": 60,
        "under15": 0,
        "now": 437.7784,
        "nov": 341.2546875,
        "schoolNow": 436.5284,
        "schoolNov": 332.7546875,
        "clubNow": 1.25,
        "clubNov": 8.5
      },
      {
        "label": "351–500",
        "n": 50,
        "under15": 0,
        "now": 504.89,
        "nov": 374.1484375,
        "schoolNow": 504.64,
        "schoolNov": 367.6484375,
        "clubNow": 0.25,
        "clubNov": 6.5
      },
      {
        "label": "nad 500",
        "n": 40,
        "under15": 0,
        "now": 418.0564,
        "nov": 321.3046875,
        "schoolNow": 418.0564,
        "schoolNov": 317.3046875,
        "clubNow": 0.0,
        "clubNov": 4.0
      }
    ],
    "under15_2026": {
      "schools": 59,
      "pupils": 3279,
      "s3": 312,
      "apNow": 152.03,
      "apNov": 21.0,
      "zeroWithApNow": 32
    }
  },
  "CZ051": {
    "name": "Liberecký kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 48,
        "under15": 39,
        "now": 44.3058,
        "nov": 15.3875,
        "schoolNow": 44.3058,
        "schoolNov": 13.3875,
        "clubNow": 0.0,
        "clubNov": 2.0
      },
      {
        "label": "51–100",
        "n": 24,
        "under15": 11,
        "now": 37.6113,
        "nov": 20.6625,
        "schoolNow": 37.6113,
        "schoolNov": 19.9125,
        "clubNow": 0.0,
        "clubNov": 0.75
      },
      {
        "label": "101–200",
        "n": 29,
        "under15": 4,
        "now": 81.806,
        "nov": 60.784375,
        "schoolNow": 81.806,
        "schoolNov": 60.034375,
        "clubNow": 0.0,
        "clubNov": 0.75
      },
      {
        "label": "201–350",
        "n": 31,
        "under15": 1,
        "now": 165.5286,
        "nov": 133.9359375,
        "schoolNow": 165.5286,
        "schoolNov": 131.6859375,
        "clubNow": 0.0,
        "clubNov": 2.25
      },
      {
        "label": "351–500",
        "n": 23,
        "under15": 0,
        "now": 116.834,
        "nov": 122.6921875,
        "schoolNow": 116.834,
        "schoolNov": 121.1921875,
        "clubNow": 0.0,
        "clubNov": 1.5
      },
      {
        "label": "nad 500",
        "n": 24,
        "under15": 0,
        "now": 217.6121,
        "nov": 194.2375,
        "schoolNow": 217.6121,
        "schoolNov": 191.9875,
        "clubNow": 0.0,
        "clubNov": 2.25
      }
    ],
    "under15_2026": {
      "schools": 52,
      "pupils": 2097,
      "s3": 144,
      "apNow": 68.25,
      "apNov": 9.0,
      "zeroWithApNow": 32
    }
  },
  "CZ052": {
    "name": "Královéhradecký kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 81,
        "under15": 60,
        "now": 81.1113,
        "nov": 30.309375,
        "schoolNow": 81.1113,
        "schoolNov": 27.059375,
        "clubNow": 0.0,
        "clubNov": 3.25
      },
      {
        "label": "51–100",
        "n": 30,
        "under15": 17,
        "now": 72.2224,
        "nov": 44.240625,
        "schoolNow": 72.2224,
        "schoolNov": 40.240625,
        "clubNow": 0.0,
        "clubNov": 4.0
      },
      {
        "label": "101–200",
        "n": 41,
        "under15": 8,
        "now": 174.9451,
        "nov": 149.103125,
        "schoolNow": 174.9451,
        "schoolNov": 142.853125,
        "clubNow": 0.0,
        "clubNov": 6.25
      },
      {
        "label": "201–350",
        "n": 42,
        "under15": 1,
        "now": 249.4732,
        "nov": 226.6265625,
        "schoolNow": 249.4732,
        "schoolNov": 223.3765625,
        "clubNow": 0.0,
        "clubNov": 3.25
      },
      {
        "label": "351–500",
        "n": 26,
        "under15": 0,
        "now": 225.2786,
        "nov": 205.48125,
        "schoolNow": 225.2786,
        "schoolNov": 202.48125,
        "clubNow": 0.0,
        "clubNov": 3.0
      },
      {
        "label": "nad 500",
        "n": 25,
        "under15": 0,
        "now": 243.1399,
        "nov": 237.3921875,
        "schoolNow": 243.1399,
        "schoolNov": 234.3921875,
        "clubNow": 0.0,
        "clubNov": 3.0
      }
    ],
    "under15_2026": {
      "schools": 85,
      "pupils": 4134,
      "s3": 353,
      "apNow": 149.58,
      "apNov": 41.25,
      "zeroWithApNow": 50
    }
  },
  "CZ053": {
    "name": "Pardubický kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 72,
        "under15": 65,
        "now": 64.3614,
        "nov": 20.1125,
        "schoolNow": 64.3614,
        "schoolNov": 15.8625,
        "clubNow": 0.0,
        "clubNov": 4.25
      },
      {
        "label": "51–100",
        "n": 39,
        "under15": 18,
        "now": 59.4725,
        "nov": 41.990625,
        "schoolNow": 59.4725,
        "schoolNov": 38.990625,
        "clubNow": 0.0,
        "clubNov": 3.0
      },
      {
        "label": "101–200",
        "n": 41,
        "under15": 12,
        "now": 140.7784,
        "nov": 86.96875,
        "schoolNow": 140.7784,
        "schoolNov": 83.46875,
        "clubNow": 0.0,
        "clubNov": 3.5
      },
      {
        "label": "201–350",
        "n": 33,
        "under15": 0,
        "now": 185.3341,
        "nov": 155.853125,
        "schoolNow": 185.0841,
        "schoolNov": 149.853125,
        "clubNow": 0.25,
        "clubNov": 6.0
      },
      {
        "label": "351–500",
        "n": 22,
        "under15": 0,
        "now": 178.6118,
        "nov": 135.6671875,
        "schoolNow": 178.6118,
        "schoolNov": 133.9171875,
        "clubNow": 0.0,
        "clubNov": 1.75
      },
      {
        "label": "nad 500",
        "n": 31,
        "under15": 0,
        "now": 289.3624,
        "nov": 249.83125,
        "schoolNow": 289.1124,
        "schoolNov": 245.33125,
        "clubNow": 0.25,
        "clubNov": 4.5
      }
    ],
    "under15_2026": {
      "schools": 83,
      "pupils": 4228,
      "s3": 239,
      "apNow": 134.07,
      "apNov": 23.25,
      "zeroWithApNow": 45
    }
  },
  "CZ063": {
    "name": "Kraj Vysočina",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 104,
        "under15": 81,
        "now": 59.6669,
        "nov": 13.54375,
        "schoolNow": 59.4169,
        "schoolNov": 12.29375,
        "clubNow": 0.25,
        "clubNov": 1.25
      },
      {
        "label": "51–100",
        "n": 32,
        "under15": 22,
        "now": 51.5002,
        "nov": 17.521875,
        "schoolNow": 51.5002,
        "schoolNov": 15.771875,
        "clubNow": 0.0,
        "clubNov": 1.75
      },
      {
        "label": "101–200",
        "n": 45,
        "under15": 13,
        "now": 121.3059,
        "nov": 74.64375,
        "schoolNow": 121.0559,
        "schoolNov": 70.39375,
        "clubNow": 0.25,
        "clubNov": 4.25
      },
      {
        "label": "201–350",
        "n": 29,
        "under15": 0,
        "now": 142.9728,
        "nov": 128.2578125,
        "schoolNow": 142.2228,
        "schoolNov": 123.0078125,
        "clubNow": 0.75,
        "clubNov": 5.25
      },
      {
        "label": "351–500",
        "n": 27,
        "under15": 0,
        "now": 155.8895,
        "nov": 135.1078125,
        "schoolNow": 155.8895,
        "schoolNov": 133.6078125,
        "clubNow": 0.0,
        "clubNov": 1.5
      },
      {
        "label": "nad 500",
        "n": 23,
        "under15": 0,
        "now": 169.1397,
        "nov": 157.2984375,
        "schoolNow": 168.8897,
        "schoolNov": 156.2984375,
        "clubNow": 0.25,
        "clubNov": 1.0
      }
    ],
    "under15_2026": {
      "schools": 114,
      "pupils": 5461,
      "s3": 257,
      "apNow": 138.52,
      "apNov": 11.25,
      "zeroWithApNow": 78
    }
  },
  "CZ064": {
    "name": "Jihomoravský kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 103,
        "under15": 77,
        "now": 82.445,
        "nov": 25.796875,
        "schoolNow": 82.445,
        "schoolNov": 23.296875,
        "clubNow": 0.0,
        "clubNov": 2.5
      },
      {
        "label": "51–100",
        "n": 90,
        "under15": 40,
        "now": 154.0565,
        "nov": 87.709375,
        "schoolNow": 153.8065,
        "schoolNov": 84.459375,
        "clubNow": 0.25,
        "clubNov": 3.25
      },
      {
        "label": "101–200",
        "n": 69,
        "under15": 20,
        "now": 243.0294,
        "nov": 165.2,
        "schoolNow": 243.0294,
        "schoolNov": 159.95,
        "clubNow": 0.0,
        "clubNov": 5.25
      },
      {
        "label": "201–350",
        "n": 80,
        "under15": 0,
        "now": 413.8081,
        "nov": 377.7953125,
        "schoolNow": 413.5581,
        "schoolNov": 370.5453125,
        "clubNow": 0.25,
        "clubNov": 7.25
      },
      {
        "label": "351–500",
        "n": 60,
        "under15": 0,
        "now": 462.2807,
        "nov": 433.834375,
        "schoolNow": 461.7807,
        "schoolNov": 427.584375,
        "clubNow": 0.5,
        "clubNov": 6.25
      },
      {
        "label": "nad 500",
        "n": 71,
        "under15": 0,
        "now": 788.9775,
        "nov": 730.7953125,
        "schoolNow": 788.2275,
        "schoolNov": 718.7953125,
        "clubNow": 0.75,
        "clubNov": 12.0
      }
    ],
    "under15_2026": {
      "schools": 150,
      "pupils": 8187,
      "s3": 535,
      "apNow": 268.32,
      "apNov": 42.0,
      "zeroWithApNow": 91
    }
  },
  "CZ071": {
    "name": "Olomoucký kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 91,
        "under15": 74,
        "now": 110.8061,
        "nov": 23.81875,
        "schoolNow": 110.5561,
        "schoolNov": 20.56875,
        "clubNow": 0.25,
        "clubNov": 3.25
      },
      {
        "label": "51–100",
        "n": 40,
        "under15": 24,
        "now": 110.7784,
        "nov": 36.24375,
        "schoolNow": 110.7784,
        "schoolNov": 34.49375,
        "clubNow": 0.0,
        "clubNov": 1.75
      },
      {
        "label": "101–200",
        "n": 48,
        "under15": 9,
        "now": 224.0565,
        "nov": 127.184375,
        "schoolNow": 224.0565,
        "schoolNov": 124.184375,
        "clubNow": 0.0,
        "clubNov": 3.0
      },
      {
        "label": "201–350",
        "n": 42,
        "under15": 0,
        "now": 291.7513,
        "nov": 200.471875,
        "schoolNow": 291.7513,
        "schoolNov": 199.471875,
        "clubNow": 0.0,
        "clubNov": 1.0
      },
      {
        "label": "351–500",
        "n": 34,
        "under15": 0,
        "now": 330.307,
        "nov": 247.475,
        "schoolNow": 330.057,
        "schoolNov": 241.975,
        "clubNow": 0.25,
        "clubNov": 5.5
      },
      {
        "label": "nad 500",
        "n": 26,
        "under15": 0,
        "now": 280.7237,
        "nov": 227.784375,
        "schoolNow": 280.7237,
        "schoolNov": 226.784375,
        "clubNow": 0.0,
        "clubNov": 1.0
      }
    ],
    "under15_2026": {
      "schools": 106,
      "pupils": 5103,
      "s3": 508,
      "apNow": 226.93,
      "apNov": 27.0,
      "zeroWithApNow": 68
    }
  },
  "CZ072": {
    "name": "Zlínský kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 56,
        "under15": 47,
        "now": 37.0001,
        "nov": 6.0859375,
        "schoolNow": 37.0001,
        "schoolNov": 5.8359375,
        "clubNow": 0.0,
        "clubNov": 0.25
      },
      {
        "label": "51–100",
        "n": 49,
        "under15": 31,
        "now": 75.8059,
        "nov": 25.775,
        "schoolNow": 75.8059,
        "schoolNov": 24.775,
        "clubNow": 0.0,
        "clubNov": 1.0
      },
      {
        "label": "101–200",
        "n": 41,
        "under15": 8,
        "now": 128.6116,
        "nov": 88.16875,
        "schoolNow": 128.6116,
        "schoolNov": 86.91875,
        "clubNow": 0.0,
        "clubNov": 1.25
      },
      {
        "label": "201–350",
        "n": 42,
        "under15": 1,
        "now": 182.723,
        "nov": 141.803125,
        "schoolNow": 182.723,
        "schoolNov": 141.053125,
        "clubNow": 0.0,
        "clubNov": 0.75
      },
      {
        "label": "351–500",
        "n": 35,
        "under15": 0,
        "now": 242.7234,
        "nov": 203.4734375,
        "schoolNow": 242.7234,
        "schoolNov": 199.9734375,
        "clubNow": 0.0,
        "clubNov": 3.5
      },
      {
        "label": "nad 500",
        "n": 21,
        "under15": 0,
        "now": 182.4453,
        "nov": 153.5078125,
        "schoolNow": 182.4453,
        "schoolNov": 152.5078125,
        "clubNow": 0.0,
        "clubNov": 1.0
      }
    ],
    "under15_2026": {
      "schools": 81,
      "pupils": 4378,
      "s3": 224,
      "apNow": 126.2,
      "apNov": 9.75,
      "zeroWithApNow": 53
    }
  },
  "CZ080": {
    "name": "Moravskoslezský kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 73,
        "under15": 57,
        "now": 51.0557,
        "nov": 22.9109375,
        "schoolNow": 51.0557,
        "schoolNov": 20.1609375,
        "clubNow": 0.0,
        "clubNov": 2.75
      },
      {
        "label": "51–100",
        "n": 56,
        "under15": 24,
        "now": 76.1115,
        "nov": 62.753125,
        "schoolNow": 76.1115,
        "schoolNov": 57.253125,
        "clubNow": 0.0,
        "clubNov": 5.5
      },
      {
        "label": "101–200",
        "n": 63,
        "under15": 16,
        "now": 166.084,
        "nov": 143.50625,
        "schoolNow": 166.084,
        "schoolNov": 133.75625,
        "clubNow": 0.0,
        "clubNov": 9.75
      },
      {
        "label": "201–350",
        "n": 101,
        "under15": 1,
        "now": 483.2796,
        "nov": 477.0734375,
        "schoolNow": 482.7796,
        "schoolNov": 463.5734375,
        "clubNow": 0.5,
        "clubNov": 13.5
      },
      {
        "label": "351–500",
        "n": 71,
        "under15": 0,
        "now": 439.974,
        "nov": 459.3078125,
        "schoolNow": 438.974,
        "schoolNov": 443.0578125,
        "clubNow": 1.0,
        "clubNov": 16.25
      },
      {
        "label": "nad 500",
        "n": 44,
        "under15": 0,
        "now": 304.8069,
        "nov": 349.35625,
        "schoolNow": 304.8069,
        "schoolNov": 342.60625,
        "clubNow": 0.0,
        "clubNov": 6.75
      }
    ],
    "under15_2026": {
      "schools": 100,
      "pupils": 6053,
      "s3": 276,
      "apNow": 141.57,
      "apNov": 31.5,
      "zeroWithApNow": 49
    }
  }
};
