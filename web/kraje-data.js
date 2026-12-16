/* Generováno skripty/kraje.py z M 3 + R 43 k 30. 9. 2025.
   Jen součty ČR a 14 krajů; úvazky požadované 2025 vs. model RIA bez HN, češtiny a družiny.
   Žádné údaje za jednotlivé školy. Ručně neupravovat. */
const SIZE_REGIONS = {
  "CZ": {
    "name": "Celá ČR",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 912,
        "under15": 713,
        "now": 797.2532,
        "nov": 226.178125
      },
      {
        "label": "51–100",
        "n": 571,
        "under15": 286,
        "now": 1112.2272,
        "nov": 534.7875
      },
      {
        "label": "101–200",
        "n": 674,
        "under15": 169,
        "now": 2324.7873,
        "nov": 1521.328125
      },
      {
        "label": "201–350",
        "n": 660,
        "under15": 6,
        "now": 3599.5141,
        "nov": 3008.2171875
      },
      {
        "label": "351–500",
        "n": 543,
        "under15": 0,
        "now": 4123.8224,
        "nov": 3514.44375
      },
      {
        "label": "nad 500",
        "n": 606,
        "under15": 0,
        "now": 5966.388,
        "nov": 5321.7984375
      }
    ],
    "under15": {
      "schools": 1174,
      "publicSchools": 953,
      "pupils": 62696,
      "s3": 3798,
      "s45": 370,
      "apNow": 1823.1462,
      "apNov": 277.5,
      "zeroSchools": 907,
      "zeroWithApNow": 686
    }
  },
  "CZ010": {
    "name": "Hlavní město Praha",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 13,
        "under15": 7,
        "now": 11.3889,
        "nov": 9.85
      },
      {
        "label": "51–100",
        "n": 21,
        "under15": 16,
        "now": 42.389,
        "nov": 12.1625
      },
      {
        "label": "101–200",
        "n": 35,
        "under15": 11,
        "now": 83.7503,
        "nov": 60.421875
      },
      {
        "label": "201–350",
        "n": 31,
        "under15": 0,
        "now": 163.556,
        "nov": 133.8296875
      },
      {
        "label": "351–500",
        "n": 52,
        "under15": 0,
        "now": 382.5016,
        "nov": 312.165625
      },
      {
        "label": "nad 500",
        "n": 117,
        "under15": 0,
        "now": 1226.4488,
        "nov": 1095.615625
      }
    ],
    "under15": {
      "schools": 34,
      "publicSchools": 2,
      "pupils": 2829,
      "s3": 145,
      "s45": 19,
      "apNow": 66.8613,
      "apNov": 14.25,
      "zeroSchools": 23,
      "zeroWithApNow": 14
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
        "nov": 22.59375
      },
      {
        "label": "51–100",
        "n": 108,
        "under15": 46,
        "now": 210.5566,
        "nov": 108.278125
      },
      {
        "label": "101–200",
        "n": 94,
        "under15": 27,
        "now": 309.5567,
        "nov": 200.5171875
      },
      {
        "label": "201–350",
        "n": 82,
        "under15": 1,
        "now": 422.5853,
        "nov": 348.9890625
      },
      {
        "label": "351–500",
        "n": 64,
        "under15": 0,
        "now": 453.1411,
        "nov": 391.0390625
      },
      {
        "label": "nad 500",
        "n": 106,
        "under15": 0,
        "now": 1099.9775,
        "nov": 955.3453125
      }
    ],
    "under15": {
      "schools": 144,
      "publicSchools": 105,
      "pupils": 8680,
      "s3": 520,
      "s45": 39,
      "apNow": 237.6955,
      "apNov": 29.25,
      "zeroSchools": 110,
      "zeroWithApNow": 84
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
        "nov": 17.409375
      },
      {
        "label": "51–100",
        "n": 29,
        "under15": 14,
        "now": 63.028,
        "nov": 23.303125
      },
      {
        "label": "101–200",
        "n": 56,
        "under15": 14,
        "now": 186.6675,
        "nov": 103.05
      },
      {
        "label": "201–350",
        "n": 38,
        "under15": 0,
        "now": 177.7507,
        "nov": 142.853125
      },
      {
        "label": "351–500",
        "n": 38,
        "under15": 0,
        "now": 305.1676,
        "nov": 231.6234375
      },
      {
        "label": "nad 500",
        "n": 30,
        "under15": 0,
        "now": 327.5571,
        "nov": 264.1
      }
    ],
    "under15": {
      "schools": 70,
      "publicSchools": 58,
      "pupils": 3931,
      "s3": 238,
      "s45": 19,
      "apNow": 120.5838,
      "apNov": 14.25,
      "zeroSchools": 57,
      "zeroWithApNow": 45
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
        "nov": 19.13125
      },
      {
        "label": "51–100",
        "n": 23,
        "under15": 6,
        "now": 70.5558,
        "nov": 39.490625
      },
      {
        "label": "101–200",
        "n": 41,
        "under15": 11,
        "now": 168.5284,
        "nov": 103.6234375
      },
      {
        "label": "201–350",
        "n": 34,
        "under15": 0,
        "now": 190.8616,
        "nov": 159.6046875
      },
      {
        "label": "351–500",
        "n": 22,
        "under15": 0,
        "now": 212.7227,
        "nov": 170.30625
      },
      {
        "label": "nad 500",
        "n": 37,
        "under15": 0,
        "now": 344.557,
        "nov": 331.0453125
      }
    ],
    "under15": {
      "schools": 58,
      "publicSchools": 46,
      "pupils": 2730,
      "s3": 195,
      "s45": 26,
      "apNow": 108.3892,
      "apNov": 19.5,
      "zeroSchools": 39,
      "zeroWithApNow": 30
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
        "nov": 8.49375
      },
      {
        "label": "51–100",
        "n": 9,
        "under15": 5,
        "now": 20.7501,
        "nov": 14.20625
      },
      {
        "label": "101–200",
        "n": 25,
        "under15": 6,
        "now": 106.3337,
        "nov": 73.090625
      },
      {
        "label": "201–350",
        "n": 15,
        "under15": 1,
        "now": 95.1114,
        "nov": 87.61875
      },
      {
        "label": "351–500",
        "n": 19,
        "under15": 0,
        "now": 115.5004,
        "nov": 137.871875
      },
      {
        "label": "nad 500",
        "n": 11,
        "under15": 0,
        "now": 74.8337,
        "nov": 89.684375
      }
    ],
    "under15": {
      "schools": 29,
      "publicSchools": 21,
      "pupils": 1710,
      "s3": 156,
      "s45": 23,
      "apNow": 54.3335,
      "apNov": 17.25,
      "zeroSchools": 17,
      "zeroWithApNow": 9
    }
  },
  "CZ042": {
    "name": "Ústecký kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 44,
        "under15": 36,
        "now": 62.1113,
        "nov": 10.234375
      },
      {
        "label": "51–100",
        "n": 21,
        "under15": 12,
        "now": 67.639,
        "nov": 21.45
      },
      {
        "label": "101–200",
        "n": 46,
        "under15": 10,
        "now": 189.5838,
        "nov": 119.065625
      },
      {
        "label": "201–350",
        "n": 60,
        "under15": 0,
        "now": 436.5284,
        "nov": 332.7546875
      },
      {
        "label": "351–500",
        "n": 50,
        "under15": 0,
        "now": 504.64,
        "nov": 367.6484375
      },
      {
        "label": "nad 500",
        "n": 40,
        "under15": 0,
        "now": 418.0564,
        "nov": 317.3046875
      }
    ],
    "under15": {
      "schools": 58,
      "publicSchools": 43,
      "pupils": 3275,
      "s3": 284,
      "s45": 24,
      "apNow": 143.3614,
      "apNov": 18.0,
      "zeroSchools": 39,
      "zeroWithApNow": 34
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
        "nov": 13.3875
      },
      {
        "label": "51–100",
        "n": 24,
        "under15": 11,
        "now": 37.6113,
        "nov": 19.9125
      },
      {
        "label": "101–200",
        "n": 29,
        "under15": 4,
        "now": 81.806,
        "nov": 60.034375
      },
      {
        "label": "201–350",
        "n": 31,
        "under15": 1,
        "now": 165.5286,
        "nov": 131.6859375
      },
      {
        "label": "351–500",
        "n": 23,
        "under15": 0,
        "now": 116.834,
        "nov": 121.1921875
      },
      {
        "label": "nad 500",
        "n": 24,
        "under15": 0,
        "now": 217.6121,
        "nov": 191.9875
      }
    ],
    "under15": {
      "schools": 55,
      "publicSchools": 54,
      "pupils": 2746,
      "s3": 153,
      "s45": 18,
      "apNow": 79.3338,
      "apNov": 13.5,
      "zeroSchools": 43,
      "zeroWithApNow": 34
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
        "nov": 27.059375
      },
      {
        "label": "51–100",
        "n": 30,
        "under15": 17,
        "now": 72.2224,
        "nov": 40.240625
      },
      {
        "label": "101–200",
        "n": 41,
        "under15": 8,
        "now": 174.9451,
        "nov": 142.853125
      },
      {
        "label": "201–350",
        "n": 42,
        "under15": 1,
        "now": 249.4732,
        "nov": 223.3765625
      },
      {
        "label": "351–500",
        "n": 26,
        "under15": 0,
        "now": 225.2786,
        "nov": 202.48125
      },
      {
        "label": "nad 500",
        "n": 25,
        "under15": 0,
        "now": 243.1399,
        "nov": 234.3921875
      }
    ],
    "under15": {
      "schools": 86,
      "publicSchools": 76,
      "pupils": 4003,
      "s3": 334,
      "s45": 45,
      "apNow": 136.3059,
      "apNov": 33.75,
      "zeroSchools": 59,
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
        "nov": 15.8625
      },
      {
        "label": "51–100",
        "n": 39,
        "under15": 18,
        "now": 59.4725,
        "nov": 38.990625
      },
      {
        "label": "101–200",
        "n": 41,
        "under15": 12,
        "now": 140.7784,
        "nov": 83.46875
      },
      {
        "label": "201–350",
        "n": 33,
        "under15": 0,
        "now": 185.0841,
        "nov": 149.853125
      },
      {
        "label": "351–500",
        "n": 22,
        "under15": 0,
        "now": 178.6118,
        "nov": 133.9171875
      },
      {
        "label": "nad 500",
        "n": 31,
        "under15": 0,
        "now": 289.1124,
        "nov": 245.33125
      }
    ],
    "under15": {
      "schools": 95,
      "publicSchools": 85,
      "pupils": 4540,
      "s3": 237,
      "s45": 35,
      "apNow": 124.1116,
      "apNov": 26.25,
      "zeroSchools": 69,
      "zeroWithApNow": 52
    }
  },
  "CZ063": {
    "name": "Kraj Vysočina",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 104,
        "under15": 81,
        "now": 59.4169,
        "nov": 12.29375
      },
      {
        "label": "51–100",
        "n": 32,
        "under15": 22,
        "now": 51.5002,
        "nov": 15.771875
      },
      {
        "label": "101–200",
        "n": 45,
        "under15": 13,
        "now": 121.0559,
        "nov": 70.39375
      },
      {
        "label": "201–350",
        "n": 29,
        "under15": 0,
        "now": 142.2228,
        "nov": 123.0078125
      },
      {
        "label": "351–500",
        "n": 27,
        "under15": 0,
        "now": 155.8895,
        "nov": 133.6078125
      },
      {
        "label": "nad 500",
        "n": 23,
        "under15": 0,
        "now": 168.8897,
        "nov": 156.2984375
      }
    ],
    "under15": {
      "schools": 116,
      "publicSchools": 104,
      "pupils": 5306,
      "s3": 220,
      "s45": 16,
      "apNow": 119.0004,
      "apNov": 12.0,
      "zeroSchools": 104,
      "zeroWithApNow": 73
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
        "nov": 23.296875
      },
      {
        "label": "51–100",
        "n": 90,
        "under15": 40,
        "now": 153.8065,
        "nov": 84.459375
      },
      {
        "label": "101–200",
        "n": 69,
        "under15": 20,
        "now": 243.0294,
        "nov": 159.95
      },
      {
        "label": "201–350",
        "n": 80,
        "under15": 0,
        "now": 413.5581,
        "nov": 370.5453125
      },
      {
        "label": "351–500",
        "n": 60,
        "under15": 0,
        "now": 461.7807,
        "nov": 427.584375
      },
      {
        "label": "nad 500",
        "n": 71,
        "under15": 0,
        "now": 788.2275,
        "nov": 718.7953125
      }
    ],
    "under15": {
      "schools": 137,
      "publicSchools": 107,
      "pupils": 7537,
      "s3": 438,
      "s45": 40,
      "apNow": 207.7513,
      "apNov": 30.0,
      "zeroSchools": 106,
      "zeroWithApNow": 82
    }
  },
  "CZ071": {
    "name": "Olomoucký kraj",
    "bands": [
      {
        "label": "do 50 žáků",
        "n": 91,
        "under15": 74,
        "now": 110.5561,
        "nov": 20.56875
      },
      {
        "label": "51–100",
        "n": 40,
        "under15": 24,
        "now": 110.7784,
        "nov": 34.49375
      },
      {
        "label": "101–200",
        "n": 48,
        "under15": 9,
        "now": 224.0565,
        "nov": 124.184375
      },
      {
        "label": "201–350",
        "n": 42,
        "under15": 0,
        "now": 291.7513,
        "nov": 199.471875
      },
      {
        "label": "351–500",
        "n": 34,
        "under15": 0,
        "now": 330.057,
        "nov": 241.975
      },
      {
        "label": "nad 500",
        "n": 26,
        "under15": 0,
        "now": 280.7237,
        "nov": 226.784375
      }
    ],
    "under15": {
      "schools": 107,
      "publicSchools": 96,
      "pupils": 4869,
      "s3": 447,
      "s45": 22,
      "apNow": 199.8343,
      "apNov": 16.5,
      "zeroSchools": 89,
      "zeroWithApNow": 77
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
        "nov": 5.8359375
      },
      {
        "label": "51–100",
        "n": 49,
        "under15": 31,
        "now": 75.8059,
        "nov": 24.775
      },
      {
        "label": "101–200",
        "n": 41,
        "under15": 8,
        "now": 128.6116,
        "nov": 86.91875
      },
      {
        "label": "201–350",
        "n": 42,
        "under15": 1,
        "now": 182.723,
        "nov": 141.053125
      },
      {
        "label": "351–500",
        "n": 35,
        "under15": 0,
        "now": 242.7234,
        "nov": 199.9734375
      },
      {
        "label": "nad 500",
        "n": 21,
        "under15": 0,
        "now": 182.4453,
        "nov": 152.5078125
      }
    ],
    "under15": {
      "schools": 87,
      "publicSchools": 75,
      "pupils": 4814,
      "s3": 195,
      "s45": 10,
      "apNow": 103.2504,
      "apNov": 7.5,
      "zeroSchools": 79,
      "zeroWithApNow": 59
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
        "nov": 20.1609375
      },
      {
        "label": "51–100",
        "n": 56,
        "under15": 24,
        "now": 76.1115,
        "nov": 57.253125
      },
      {
        "label": "101–200",
        "n": 63,
        "under15": 16,
        "now": 166.084,
        "nov": 133.75625
      },
      {
        "label": "201–350",
        "n": 101,
        "under15": 1,
        "now": 482.7796,
        "nov": 463.5734375
      },
      {
        "label": "351–500",
        "n": 71,
        "under15": 0,
        "now": 438.974,
        "nov": 443.0578125
      },
      {
        "label": "nad 500",
        "n": 44,
        "under15": 0,
        "now": 304.8069,
        "nov": 342.60625
      }
    ],
    "under15": {
      "schools": 98,
      "publicSchools": 81,
      "pupils": 5726,
      "s3": 236,
      "s45": 34,
      "apNow": 122.3338,
      "apNov": 25.5,
      "zeroSchools": 73,
      "zeroWithApNow": 43
    }
  }
};
