// Verified OpenStreetMap (WGS-84) Indian open-pit mining regions & quarry boundaries
export const INDIA_MINES = {
  "jharia": {
    "id": "jharia",
    "osmName": "Muraidih coal mine",
    "name": "Jharia Coalfield (Muraidih OCP)",
    "shortName": "Jharia Coalfield",
    "state": "Jharkhand",
    "commodity": "Coking Coal",
    "operator": "BCCL (Area I \u2014 Muraidih OCP)",
    "region": "Dhanbad, Jharkhand \u2022 Coal (BCCL)",
    "specimens": "Dhanbad Basin \u2022 Highwall Subsidence & Overhang Watch",
    "center": [
      23.79548,
      86.2398
    ],
    "bounds": [
      [
        23.78712,
        86.22947
      ],
      [
        23.80319,
        86.25294
      ]
    ],
    "boundary": [
      [
        23.79647,
        86.22947
      ],
      [
        23.79279,
        86.23177
      ],
      [
        23.79195,
        86.2323
      ],
      [
        23.7913,
        86.2327
      ],
      [
        23.78949,
        86.23195
      ],
      [
        23.78712,
        86.23577
      ],
      [
        23.78829,
        86.24396
      ],
      [
        23.78998,
        86.24572
      ],
      [
        23.79188,
        86.24673
      ],
      [
        23.79363,
        86.24716
      ],
      [
        23.79625,
        86.24824
      ],
      [
        23.79754,
        86.24919
      ],
      [
        23.79672,
        86.2507
      ],
      [
        23.79879,
        86.25294
      ],
      [
        23.8016,
        86.25099
      ],
      [
        23.80127,
        86.24894
      ],
      [
        23.80285,
        86.24666
      ],
      [
        23.80319,
        86.24505
      ],
      [
        23.80081,
        86.2435
      ],
      [
        23.80124,
        86.24148
      ],
      [
        23.80094,
        86.23897
      ],
      [
        23.80248,
        86.23582
      ],
      [
        23.80106,
        86.22977
      ],
      [
        23.79647,
        86.22947
      ]
    ],
    "meanAngle": "52.4\u00b0",
    "pitDepth": "165 m",
    "riskLevel": "Critical / Watch",
    "riskAccent": "danger",
    "activeSensors": "50 / 52",
    "temp": "31\u00b0C",
    "rainfall": "4.2 mm",
    "points": [
      {
        "id": "JH-N1",
        "lat": 23.8019,
        "lng": 86.23698,
        "risk": 0.89,
        "zone": "North Highwall Fracture Crest",
        "radiusM": 260
      },
      {
        "id": "JH-C2",
        "lat": 23.79548,
        "lng": 86.23135,
        "risk": 0.61,
        "zone": "Barora Seam Haulage Ramp",
        "radiusM": 220
      },
      {
        "id": "JH-E3",
        "lat": 23.7974,
        "lng": 86.25106,
        "risk": 0.24,
        "zone": "East Sandstone Catch Berm",
        "radiusM": 200
      }
    ],
    "workers": [
      {
        "id": 101,
        "name": "Arfa Ahmed",
        "role": "Drill Rig Operator",
        "zone": "North Highwall Toe",
        "status": "at-risk",
        "coords": [
          23.8019,
          86.23698
        ],
        "vitals": {
          "heartRate": "106 bpm",
          "battery": "84%"
        }
      },
      {
        "id": 102,
        "name": "Ankur Banerjee",
        "role": "Haul Truck Operator",
        "zone": "West Shovel Bench #4",
        "status": "moderate-risk",
        "coords": [
          23.79548,
          86.23135
        ],
        "vitals": {
          "heartRate": "88 bpm",
          "battery": "92%"
        }
      },
      {
        "id": 103,
        "name": "Siddhi Joshi",
        "role": "Geotech Surveyor",
        "zone": "Barora Haul Ramp",
        "status": "at-risk",
        "coords": [
          23.80126,
          86.23135
        ],
        "vitals": {
          "heartRate": "112 bpm",
          "battery": "74%"
        }
      },
      {
        "id": 104,
        "name": "Abhiroop Mukherjee",
        "role": "Safety Supervisor",
        "zone": "East Observation Post",
        "status": "no-risk",
        "coords": [
          23.7974,
          86.25106
        ],
        "vitals": {
          "heartRate": "76 bpm",
          "battery": "97%"
        }
      },
      {
        "id": 105,
        "name": "Rohan Verma",
        "role": "Blasting Engineer",
        "zone": "South Pumping Sump",
        "status": "no-risk",
        "coords": [
          23.78841,
          86.2398
        ],
        "vitals": {
          "heartRate": "80 bpm",
          "battery": "90%"
        }
      }
    ],
    "events": [
      {
        "msg": "JH-N1 displacement spike on North Highwall Fracture Crest",
        "time": "9 mins ago",
        "level": "bg-red-500"
      },
      {
        "msg": "Rainfall telemetry (4.2 mm/h) synced at Jharia Coalfield",
        "time": "28 mins ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "JH-C2 piezometer pore pressure drift monitored",
        "time": "1 hour ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "3D highwall point-cloud mesh verified inside Muraidih coal mine",
        "time": "2 hours ago",
        "level": "bg-blue-600"
      },
      {
        "msg": "Multimodal Transformer checkpoint active (95.97% verified acc)",
        "time": "4 hours ago",
        "level": "bg-emerald-500"
      }
    ]
  },
  "gevra": {
    "id": "gevra",
    "osmName": "Gevra Open Cast Mine",
    "name": "Korba Coalfield (Gevra Mega OCP)",
    "shortName": "Gevra Mega OCP",
    "state": "Chhattisgarh",
    "commodity": "Thermal Coal",
    "operator": "SECL (Korba Coalfield)",
    "region": "Korba, Chhattisgarh \u2022 Coal (SECL)",
    "specimens": "Korba Basin \u2022 Asia's Largest Opencast Coal Pit",
    "center": [
      22.33458,
      82.58609
    ],
    "bounds": [
      [
        22.31395,
        82.55003
      ],
      [
        22.35362,
        82.62516
      ]
    ],
    "boundary": [
      [
        22.33733,
        82.55003
      ],
      [
        22.32882,
        82.55335
      ],
      [
        22.3156,
        82.56082
      ],
      [
        22.31439,
        82.56618
      ],
      [
        22.31422,
        82.57018
      ],
      [
        22.3151,
        82.57279
      ],
      [
        22.31708,
        82.57568
      ],
      [
        22.31812,
        82.578
      ],
      [
        22.31918,
        82.58032
      ],
      [
        22.31899,
        82.59335
      ],
      [
        22.32252,
        82.60267
      ],
      [
        22.32611,
        82.60268
      ],
      [
        22.32776,
        82.60621
      ],
      [
        22.33241,
        82.61282
      ],
      [
        22.33298,
        82.6169
      ],
      [
        22.33274,
        82.62186
      ],
      [
        22.33403,
        82.62486
      ],
      [
        22.33685,
        82.62491
      ],
      [
        22.33843,
        82.62506
      ],
      [
        22.33925,
        82.62348
      ],
      [
        22.34034,
        82.61631
      ],
      [
        22.34658,
        82.61852
      ],
      [
        22.35083,
        82.58616
      ],
      [
        22.34924,
        82.57484
      ],
      [
        22.34442,
        82.56408
      ],
      [
        22.34198,
        82.55449
      ]
    ],
    "meanAngle": "44.8\u00b0",
    "pitDepth": "240 m",
    "riskLevel": "Elevated",
    "riskAccent": "warning",
    "activeSensors": "64 / 68",
    "temp": "33\u00b0C",
    "rainfall": "8.6 mm",
    "points": [
      {
        "id": "GV-W1",
        "lat": 22.33458,
        "lng": 82.55604,
        "risk": 0.81,
        "zone": "West Dip-Slope Dragline Bench",
        "radiusM": 450
      },
      {
        "id": "GV-N2",
        "lat": 22.35045,
        "lng": 82.58609,
        "risk": 0.54,
        "zone": "North Overburden Dump Rim",
        "radiusM": 400
      },
      {
        "id": "GV-E3",
        "lat": 22.33458,
        "lng": 82.61915,
        "risk": 0.22,
        "zone": "East Kusmunda Sector Berm",
        "radiusM": 360
      }
    ],
    "workers": [
      {
        "id": 101,
        "name": "Arfa Ahmed",
        "role": "Drill Rig Operator",
        "zone": "West Dragline Bench",
        "status": "at-risk",
        "coords": [
          22.33458,
          82.55604
        ],
        "vitals": {
          "heartRate": "106 bpm",
          "battery": "84%"
        }
      },
      {
        "id": 102,
        "name": "Ankur Banerjee",
        "role": "Haul Truck Operator",
        "zone": "Central Conveyor Cut",
        "status": "moderate-risk",
        "coords": [
          22.33458,
          82.58609
        ],
        "vitals": {
          "heartRate": "88 bpm",
          "battery": "92%"
        }
      },
      {
        "id": 103,
        "name": "Siddhi Joshi",
        "role": "Geotech Surveyor",
        "zone": "North OB Bench #2",
        "status": "at-risk",
        "coords": [
          22.35045,
          82.58609
        ],
        "vitals": {
          "heartRate": "112 bpm",
          "battery": "74%"
        }
      },
      {
        "id": 104,
        "name": "Abhiroop Mukherjee",
        "role": "Safety Supervisor",
        "zone": "East Control Lookout",
        "status": "no-risk",
        "coords": [
          22.33458,
          82.61915
        ],
        "vitals": {
          "heartRate": "76 bpm",
          "battery": "97%"
        }
      },
      {
        "id": 105,
        "name": "Rohan Verma",
        "role": "Blasting Engineer",
        "zone": "South Haulage Exit",
        "status": "no-risk",
        "coords": [
          22.33299,
          82.61614
        ],
        "vitals": {
          "heartRate": "80 bpm",
          "battery": "90%"
        }
      }
    ],
    "events": [
      {
        "msg": "GV-W1 displacement spike on West Dip-Slope Dragline Bench",
        "time": "9 mins ago",
        "level": "bg-red-500"
      },
      {
        "msg": "Rainfall telemetry (8.6 mm/h) synced at Gevra Mega OCP",
        "time": "28 mins ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "GV-N2 piezometer pore pressure drift monitored",
        "time": "1 hour ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "3D highwall point-cloud mesh verified inside Gevra Open Cast Mine",
        "time": "2 hours ago",
        "level": "bg-blue-600"
      },
      {
        "msg": "Multimodal Transformer checkpoint active (95.97% verified acc)",
        "time": "4 hours ago",
        "level": "bg-emerald-500"
      }
    ]
  },
  "singrauli": {
    "id": "singrauli",
    "osmName": "Nigahi Mine",
    "name": "Singrauli Coalfield (Nigahi OCP)",
    "shortName": "Singrauli (Nigahi)",
    "state": "Madhya Pradesh",
    "commodity": "Thermal Coal",
    "operator": "NCL (Moher Sub-Basin)",
    "region": "Singrauli, Madhya Pradesh \u2022 Coal (NCL)",
    "specimens": "Waidhan Belt \u2022 Steep Highwall Coal Benches",
    "center": [
      24.15012,
      82.61949
    ],
    "bounds": [
      [
        24.12918,
        82.59592
      ],
      [
        24.16657,
        82.64124
      ]
    ],
    "boundary": [
      [
        24.15566,
        82.59592
      ],
      [
        24.14673,
        82.60224
      ],
      [
        24.14174,
        82.60715
      ],
      [
        24.14014,
        82.61254
      ],
      [
        24.1374,
        82.61714
      ],
      [
        24.13352,
        82.61901
      ],
      [
        24.13475,
        82.62185
      ],
      [
        24.1396,
        82.62693
      ],
      [
        24.14247,
        82.6336
      ],
      [
        24.14142,
        82.63649
      ],
      [
        24.1376,
        82.63298
      ],
      [
        24.13373,
        82.63367
      ],
      [
        24.12918,
        82.63628
      ],
      [
        24.1311,
        82.63875
      ],
      [
        24.13636,
        82.63722
      ],
      [
        24.13842,
        82.63799
      ],
      [
        24.13953,
        82.64119
      ],
      [
        24.14323,
        82.64109
      ],
      [
        24.14774,
        82.63876
      ],
      [
        24.15618,
        82.63514
      ],
      [
        24.16557,
        82.63352
      ],
      [
        24.16657,
        82.62989
      ],
      [
        24.16652,
        82.62429
      ],
      [
        24.16457,
        82.61738
      ],
      [
        24.16439,
        82.61318
      ],
      [
        24.16222,
        82.608
      ]
    ],
    "meanAngle": "48.2\u00b0",
    "pitDepth": "210 m",
    "riskLevel": "Elevated",
    "riskAccent": "warning",
    "activeSensors": "54 / 56",
    "temp": "30\u00b0C",
    "rainfall": "3.4 mm",
    "points": [
      {
        "id": "SG-N1",
        "lat": 24.16358,
        "lng": 82.61949,
        "risk": 0.83,
        "zone": "North Jayant-Border Highwall",
        "radiusM": 340
      },
      {
        "id": "SG-C2",
        "lat": 24.15012,
        "lng": 82.61949,
        "risk": 0.49,
        "zone": "Nigahi Mid-Pit Shovel Cut",
        "radiusM": 300
      },
      {
        "id": "SG-S3",
        "lat": 24.13217,
        "lng": 82.6358,
        "risk": 0.19,
        "zone": "South Reclaimed Dump Berm",
        "radiusM": 280
      }
    ],
    "workers": [
      {
        "id": 101,
        "name": "Arfa Ahmed",
        "role": "Drill Rig Operator",
        "zone": "North Highwall Bench",
        "status": "at-risk",
        "coords": [
          24.16358,
          82.61949
        ],
        "vitals": {
          "heartRate": "106 bpm",
          "battery": "84%"
        }
      },
      {
        "id": 102,
        "name": "Ankur Banerjee",
        "role": "Haul Truck Operator",
        "zone": "Central Blast Block C",
        "status": "moderate-risk",
        "coords": [
          24.15012,
          82.61949
        ],
        "vitals": {
          "heartRate": "88 bpm",
          "battery": "92%"
        }
      },
      {
        "id": 103,
        "name": "Siddhi Joshi",
        "role": "Geotech Surveyor",
        "zone": "NW Ramp Junction",
        "status": "at-risk",
        "coords": [
          24.1576,
          82.59955
        ],
        "vitals": {
          "heartRate": "112 bpm",
          "battery": "74%"
        }
      },
      {
        "id": 104,
        "name": "Abhiroop Mukherjee",
        "role": "Safety Supervisor",
        "zone": "South Safety Station",
        "status": "no-risk",
        "coords": [
          24.13217,
          82.6358
        ],
        "vitals": {
          "heartRate": "76 bpm",
          "battery": "97%"
        }
      },
      {
        "id": 105,
        "name": "Rohan Verma",
        "role": "Blasting Engineer",
        "zone": "East Pit Rim",
        "status": "no-risk",
        "coords": [
          24.15012,
          82.63761
        ],
        "vitals": {
          "heartRate": "80 bpm",
          "battery": "90%"
        }
      }
    ],
    "events": [
      {
        "msg": "SG-N1 displacement spike on North Jayant-Border Highwall",
        "time": "9 mins ago",
        "level": "bg-red-500"
      },
      {
        "msg": "Rainfall telemetry (3.4 mm/h) synced at Singrauli (Nigahi)",
        "time": "28 mins ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "SG-C2 piezometer pore pressure drift monitored",
        "time": "1 hour ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "3D highwall point-cloud mesh verified inside Nigahi Mine",
        "time": "2 hours ago",
        "level": "bg-blue-600"
      },
      {
        "msg": "Multimodal Transformer checkpoint active (95.97% verified acc)",
        "time": "4 hours ago",
        "level": "bg-emerald-500"
      }
    ]
  },
  "talcher": {
    "id": "talcher",
    "osmName": "Lingaraj Coal Mine",
    "name": "Talcher Coalfield (Lingaraj OCP)",
    "shortName": "Talcher (Lingaraj)",
    "state": "Odisha",
    "commodity": "Thermal Coal",
    "operator": "MCL (Angul Coalfield)",
    "region": "Angul, Odisha \u2022 Coal (MCL)",
    "specimens": "Mahanadi Basin \u2022 Monsoon Wedge-Failure Watch",
    "center": [
      20.96169,
      85.18115
    ],
    "bounds": [
      [
        20.95675,
        85.16147
      ],
      [
        20.96705,
        85.19932
      ]
    ],
    "boundary": [
      [
        20.96152,
        85.16147
      ],
      [
        20.95847,
        85.16636
      ],
      [
        20.95675,
        85.18074
      ],
      [
        20.95727,
        85.19189
      ],
      [
        20.95811,
        85.19717
      ],
      [
        20.96328,
        85.19932
      ],
      [
        20.96529,
        85.19597
      ],
      [
        20.96705,
        85.18992
      ],
      [
        20.96461,
        85.18627
      ],
      [
        20.96657,
        85.17893
      ],
      [
        20.96605,
        85.16782
      ],
      [
        20.96152,
        85.16147
      ]
    ],
    "meanAngle": "43.5\u00b0",
    "pitDepth": "140 m",
    "riskLevel": "Moderate",
    "riskAccent": "warning",
    "activeSensors": "46 / 48",
    "temp": "34\u00b0C",
    "rainfall": "14.8 mm",
    "points": [
      {
        "id": "TL-W1",
        "lat": 20.96169,
        "lng": 85.1645,
        "risk": 0.74,
        "zone": "West Monsoon Seepage Wall",
        "radiusM": 260
      },
      {
        "id": "TL-N2",
        "lat": 20.96499,
        "lng": 85.19629,
        "risk": 0.48,
        "zone": "North-East Piezometer Row",
        "radiusM": 230
      },
      {
        "id": "TL-E3",
        "lat": 20.96169,
        "lng": 85.19629,
        "risk": 0.18,
        "zone": "East Silo Conveyor Approach",
        "radiusM": 210
      }
    ],
    "workers": [
      {
        "id": 101,
        "name": "Arfa Ahmed",
        "role": "Drill Rig Operator",
        "zone": "West Seepage Toe",
        "status": "at-risk",
        "coords": [
          20.96169,
          85.1645
        ],
        "vitals": {
          "heartRate": "106 bpm",
          "battery": "84%"
        }
      },
      {
        "id": 102,
        "name": "Ankur Banerjee",
        "role": "Haul Truck Operator",
        "zone": "Main Quarry Floor",
        "status": "moderate-risk",
        "coords": [
          20.96169,
          85.18115
        ],
        "vitals": {
          "heartRate": "88 bpm",
          "battery": "92%"
        }
      },
      {
        "id": 103,
        "name": "Siddhi Joshi",
        "role": "Geotech Surveyor",
        "zone": "NE Dewatering Sump",
        "status": "at-risk",
        "coords": [
          20.96499,
          85.19629
        ],
        "vitals": {
          "heartRate": "112 bpm",
          "battery": "74%"
        }
      },
      {
        "id": 104,
        "name": "Abhiroop Mukherjee",
        "role": "Safety Supervisor",
        "zone": "East Coal Corridor",
        "status": "no-risk",
        "coords": [
          20.96169,
          85.19629
        ],
        "vitals": {
          "heartRate": "76 bpm",
          "battery": "97%"
        }
      },
      {
        "id": 105,
        "name": "Rohan Verma",
        "role": "Blasting Engineer",
        "zone": "South Bench Gate",
        "status": "no-risk",
        "coords": [
          20.95757,
          85.18115
        ],
        "vitals": {
          "heartRate": "80 bpm",
          "battery": "90%"
        }
      }
    ],
    "events": [
      {
        "msg": "TL-W1 displacement spike on West Monsoon Seepage Wall",
        "time": "9 mins ago",
        "level": "bg-red-500"
      },
      {
        "msg": "Rainfall telemetry (14.8 mm/h) synced at Talcher (Lingaraj)",
        "time": "28 mins ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "TL-N2 piezometer pore pressure drift monitored",
        "time": "1 hour ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "3D highwall point-cloud mesh verified inside Lingaraj Coal Mine",
        "time": "2 hours ago",
        "level": "bg-blue-600"
      },
      {
        "msg": "Multimodal Transformer checkpoint active (95.97% verified acc)",
        "time": "4 hours ago",
        "level": "bg-emerald-500"
      }
    ]
  },
  "joda": {
    "id": "joda",
    "osmName": "Joda East Iron Mine",
    "name": "Singhbhum Belt (Joda East Iron Mine)",
    "shortName": "Joda East Iron Mine",
    "state": "Odisha",
    "commodity": "Iron Ore",
    "operator": "Singhbhum\u2013Keonjhar Iron Belt",
    "region": "Kendujhar, Odisha \u2022 Iron Ore",
    "specimens": "Hard-Rock Hematite Ridge \u2022 Steep Terraced Benches",
    "center": [
      22.00793,
      85.43654
    ],
    "bounds": [
      [
        21.99585,
        85.42879
      ],
      [
        22.01908,
        85.4437
      ]
    ],
    "boundary": [
      [
        21.99847,
        85.42879
      ],
      [
        21.99604,
        85.43167
      ],
      [
        21.99585,
        85.4361
      ],
      [
        22.00003,
        85.44071
      ],
      [
        22.00025,
        85.44091
      ],
      [
        22.00436,
        85.44359
      ],
      [
        22.00902,
        85.4427
      ],
      [
        22.01112,
        85.44303
      ],
      [
        22.01441,
        85.4437
      ],
      [
        22.01681,
        85.44318
      ],
      [
        22.01908,
        85.43789
      ],
      [
        22.01633,
        85.43324
      ],
      [
        22.01172,
        85.43038
      ],
      [
        22.00986,
        85.4313
      ],
      [
        22.0062,
        85.43173
      ],
      [
        22.00585,
        85.43182
      ],
      [
        22.00393,
        85.43231
      ],
      [
        21.99847,
        85.42879
      ]
    ],
    "meanAngle": "56.1\u00b0",
    "pitDepth": "195 m",
    "riskLevel": "High Watch",
    "riskAccent": "danger",
    "activeSensors": "41 / 44",
    "temp": "29\u00b0C",
    "rainfall": "11.2 mm",
    "points": [
      {
        "id": "JD-N1",
        "lat": 22.01722,
        "lng": 85.43654,
        "risk": 0.91,
        "zone": "North Ridge Hematite Overhang",
        "radiusM": 200
      },
      {
        "id": "JD-C2",
        "lat": 22.00793,
        "lng": 85.43654,
        "risk": 0.58,
        "zone": "Central Crusher Bench #6",
        "radiusM": 180
      },
      {
        "id": "JD-S3",
        "lat": 21.99771,
        "lng": 85.43654,
        "risk": 0.25,
        "zone": "South Railhead Bench Berm",
        "radiusM": 160
      }
    ],
    "workers": [
      {
        "id": 101,
        "name": "Arfa Ahmed",
        "role": "Drill Rig Operator",
        "zone": "North Ridge Overhang",
        "status": "at-risk",
        "coords": [
          22.01722,
          85.43654
        ],
        "vitals": {
          "heartRate": "106 bpm",
          "battery": "84%"
        }
      },
      {
        "id": 102,
        "name": "Ankur Banerjee",
        "role": "Haul Truck Operator",
        "zone": "Crusher Terrace #6",
        "status": "moderate-risk",
        "coords": [
          22.00793,
          85.43654
        ],
        "vitals": {
          "heartRate": "88 bpm",
          "battery": "92%"
        }
      },
      {
        "id": 103,
        "name": "Siddhi Joshi",
        "role": "Geotech Surveyor",
        "zone": "West Ore Face",
        "status": "at-risk",
        "coords": [
          21.99957,
          85.42998
        ],
        "vitals": {
          "heartRate": "112 bpm",
          "battery": "74%"
        }
      },
      {
        "id": 104,
        "name": "Abhiroop Mukherjee",
        "role": "Safety Supervisor",
        "zone": "South Dispatch Yard",
        "status": "no-risk",
        "coords": [
          21.99771,
          85.43654
        ],
        "vitals": {
          "heartRate": "76 bpm",
          "battery": "97%"
        }
      },
      {
        "id": 105,
        "name": "Rohan Verma",
        "role": "Blasting Engineer",
        "zone": "East Slope Radar",
        "status": "no-risk",
        "coords": [
          22.00793,
          85.44251
        ],
        "vitals": {
          "heartRate": "80 bpm",
          "battery": "90%"
        }
      }
    ],
    "events": [
      {
        "msg": "JD-N1 displacement spike on North Ridge Hematite Overhang",
        "time": "9 mins ago",
        "level": "bg-red-500"
      },
      {
        "msg": "Rainfall telemetry (11.2 mm/h) synced at Joda East Iron Mine",
        "time": "28 mins ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "JD-C2 piezometer pore pressure drift monitored",
        "time": "1 hour ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "3D highwall point-cloud mesh verified inside Joda East Iron Mine",
        "time": "2 hours ago",
        "level": "bg-blue-600"
      },
      {
        "msg": "Multimodal Transformer checkpoint active (95.97% verified acc)",
        "time": "4 hours ago",
        "level": "bg-emerald-500"
      }
    ]
  },
  "agucha": {
    "id": "agucha",
    "osmName": "Rampura Agucha Mine",
    "name": "Rampura Agucha Open Pit",
    "shortName": "Rampura Agucha",
    "state": "Rajasthan",
    "commodity": "Lead\u2013Zinc",
    "operator": "Bhilwara Crystalline Belt",
    "region": "Bhilwara, Rajasthan \u2022 Lead-Zinc",
    "specimens": "Deep Foliated Schist Pit \u2022 Highwall Radar Sector",
    "center": [
      25.84253,
      74.74673
    ],
    "bounds": [
      [
        25.82415,
        74.73111
      ],
      [
        25.85949,
        74.76365
      ]
    ],
    "boundary": [
      [
        25.82804,
        74.73111
      ],
      [
        25.82448,
        74.73484
      ],
      [
        25.8256,
        74.74145
      ],
      [
        25.8302,
        74.74947
      ],
      [
        25.83532,
        74.75132
      ],
      [
        25.83574,
        74.75413
      ],
      [
        25.8353,
        74.7578
      ],
      [
        25.83684,
        74.76115
      ],
      [
        25.84371,
        74.76363
      ],
      [
        25.84532,
        74.76213
      ],
      [
        25.84726,
        74.76213
      ],
      [
        25.84845,
        74.76002
      ],
      [
        25.84571,
        74.76014
      ],
      [
        25.84873,
        74.75943
      ],
      [
        25.85402,
        74.75778
      ],
      [
        25.85681,
        74.75269
      ],
      [
        25.85949,
        74.74989
      ],
      [
        25.85682,
        74.74653
      ],
      [
        25.85411,
        74.74157
      ],
      [
        25.8539,
        74.73789
      ],
      [
        25.84918,
        74.73442
      ],
      [
        25.84192,
        74.73824
      ],
      [
        25.84151,
        74.74233
      ],
      [
        25.84109,
        74.74641
      ],
      [
        25.83824,
        74.74156
      ],
      [
        25.83306,
        74.73338
      ]
    ],
    "meanAngle": "58.9\u00b0",
    "pitDepth": "370 m",
    "riskLevel": "Elevated",
    "riskAccent": "warning",
    "activeSensors": "58 / 60",
    "temp": "35\u00b0C",
    "rainfall": "0.8 mm",
    "points": [
      {
        "id": "RA-N1",
        "lat": 25.85666,
        "lng": 74.74673,
        "risk": 0.85,
        "zone": "Footwall Schist Shear Band",
        "radiusM": 280
      },
      {
        "id": "RA-W2",
        "lat": 25.83263,
        "lng": 74.73371,
        "risk": 0.52,
        "zone": "West Portal Decline Switchback",
        "radiusM": 240
      },
      {
        "id": "RA-S3",
        "lat": 25.82698,
        "lng": 74.74282,
        "risk": 0.21,
        "zone": "South Hanging-Wall Catch Bench",
        "radiusM": 220
      }
    ],
    "workers": [
      {
        "id": 101,
        "name": "Arfa Ahmed",
        "role": "Drill Rig Operator",
        "zone": "North Footwall Cut",
        "status": "at-risk",
        "coords": [
          25.85666,
          74.74673
        ],
        "vitals": {
          "heartRate": "106 bpm",
          "battery": "84%"
        }
      },
      {
        "id": 102,
        "name": "Ankur Banerjee",
        "role": "Haul Truck Operator",
        "zone": "West Decline Portal",
        "status": "moderate-risk",
        "coords": [
          25.83263,
          74.73371
        ],
        "vitals": {
          "heartRate": "88 bpm",
          "battery": "92%"
        }
      },
      {
        "id": 103,
        "name": "Siddhi Joshi",
        "role": "Geotech Surveyor",
        "zone": "Deep Sump Bench #18",
        "status": "at-risk",
        "coords": [
          25.84253,
          74.74673
        ],
        "vitals": {
          "heartRate": "112 bpm",
          "battery": "74%"
        }
      },
      {
        "id": 104,
        "name": "Abhiroop Mukherjee",
        "role": "Safety Supervisor",
        "zone": "South Geotech Pier",
        "status": "no-risk",
        "coords": [
          25.82698,
          74.74282
        ],
        "vitals": {
          "heartRate": "76 bpm",
          "battery": "97%"
        }
      },
      {
        "id": 105,
        "name": "Rohan Verma",
        "role": "Blasting Engineer",
        "zone": "East SSR Radar Post",
        "status": "no-risk",
        "coords": [
          25.84253,
          74.76105
        ],
        "vitals": {
          "heartRate": "80 bpm",
          "battery": "90%"
        }
      }
    ],
    "events": [
      {
        "msg": "RA-N1 displacement spike on Footwall Schist Shear Band",
        "time": "9 mins ago",
        "level": "bg-red-500"
      },
      {
        "msg": "Rainfall telemetry (0.8 mm/h) synced at Rampura Agucha",
        "time": "28 mins ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "RA-W2 piezometer pore pressure drift monitored",
        "time": "1 hour ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "3D highwall point-cloud mesh verified inside Rampura Agucha Mine",
        "time": "2 hours ago",
        "level": "bg-blue-600"
      },
      {
        "msg": "Multimodal Transformer checkpoint active (95.97% verified acc)",
        "time": "4 hours ago",
        "level": "bg-emerald-500"
      }
    ]
  },
  "malanjkhand": {
    "id": "malanjkhand",
    "osmName": "Malanjkhand Copper Mine",
    "name": "Malanjkhand Copper Open Pit",
    "shortName": "Malanjkhand Copper",
    "state": "Madhya Pradesh",
    "commodity": "Copper Ore",
    "operator": "Balaghat Granitic Reef Complex",
    "region": "Balaghat, Madhya Pradesh \u2022 Copper",
    "specimens": "Quartz Reef Granite Pit \u2022 Joint-Block Toppling Monitor",
    "center": [
      22.00927,
      80.71154
    ],
    "bounds": [
      [
        21.98404,
        80.69146
      ],
      [
        22.0366,
        80.73008
      ]
    ],
    "boundary": [
      [
        21.98905,
        80.69146
      ],
      [
        21.9858,
        80.69453
      ],
      [
        21.98591,
        80.69805
      ],
      [
        21.98644,
        80.70007
      ],
      [
        21.98432,
        80.70635
      ],
      [
        21.98458,
        80.70771
      ],
      [
        21.98475,
        80.70906
      ],
      [
        21.98571,
        80.70909
      ],
      [
        21.98681,
        80.70976
      ],
      [
        21.99051,
        80.71072
      ],
      [
        22.00574,
        80.71331
      ],
      [
        22.004,
        80.71664
      ],
      [
        22.00618,
        80.71885
      ],
      [
        22.02464,
        80.72697
      ],
      [
        22.03366,
        80.71076
      ],
      [
        21.99863,
        80.70237
      ],
      [
        21.99772,
        80.70111
      ],
      [
        21.99684,
        80.69985
      ],
      [
        21.99653,
        80.69829
      ],
      [
        21.99688,
        80.69718
      ],
      [
        21.99573,
        80.69634
      ],
      [
        21.99461,
        80.69646
      ],
      [
        21.99371,
        80.69652
      ],
      [
        21.99252,
        80.69576
      ],
      [
        21.99291,
        80.69434
      ],
      [
        21.99113,
        80.69334
      ]
    ],
    "meanAngle": "54.7\u00b0",
    "pitDepth": "250 m",
    "riskLevel": "Moderate",
    "riskAccent": "warning",
    "activeSensors": "44 / 48",
    "temp": "30\u00b0C",
    "rainfall": "5.1 mm",
    "points": [
      {
        "id": "MK-N1",
        "lat": 22.0324,
        "lng": 80.71154,
        "risk": 0.77,
        "zone": "North Granitic Reef Wedge",
        "radiusM": 290
      },
      {
        "id": "MK-C2",
        "lat": 22.00927,
        "lng": 80.71154,
        "risk": 0.44,
        "zone": "Central Shaft Collar Cut",
        "radiusM": 250
      },
      {
        "id": "MK-S3",
        "lat": 21.98824,
        "lng": 80.71,
        "risk": 0.16,
        "zone": "South Tailing Dam Berm",
        "radiusM": 230
      }
    ],
    "workers": [
      {
        "id": 101,
        "name": "Arfa Ahmed",
        "role": "Drill Rig Operator",
        "zone": "North Quartz Reef Cut",
        "status": "at-risk",
        "coords": [
          22.0324,
          80.71154
        ],
        "vitals": {
          "heartRate": "106 bpm",
          "battery": "84%"
        }
      },
      {
        "id": 102,
        "name": "Ankur Banerjee",
        "role": "Haul Truck Operator",
        "zone": "Main Ramp Bench #9",
        "status": "moderate-risk",
        "coords": [
          22.00927,
          80.71154
        ],
        "vitals": {
          "heartRate": "88 bpm",
          "battery": "92%"
        }
      },
      {
        "id": 103,
        "name": "Siddhi Joshi",
        "role": "Geotech Surveyor",
        "zone": "NW Blast Perimeter",
        "status": "at-risk",
        "coords": [
          22.03029,
          80.71
        ],
        "vitals": {
          "heartRate": "112 bpm",
          "battery": "74%"
        }
      },
      {
        "id": 104,
        "name": "Abhiroop Mukherjee",
        "role": "Safety Supervisor",
        "zone": "South Dewatering Pad",
        "status": "no-risk",
        "coords": [
          21.98824,
          80.71
        ],
        "vitals": {
          "heartRate": "76 bpm",
          "battery": "97%"
        }
      },
      {
        "id": 105,
        "name": "Rohan Verma",
        "role": "Blasting Engineer",
        "zone": "East Telemetry Tower",
        "status": "no-risk",
        "coords": [
          22.02188,
          80.72545
        ],
        "vitals": {
          "heartRate": "80 bpm",
          "battery": "90%"
        }
      }
    ],
    "events": [
      {
        "msg": "MK-N1 displacement spike on North Granitic Reef Wedge",
        "time": "9 mins ago",
        "level": "bg-red-500"
      },
      {
        "msg": "Rainfall telemetry (5.1 mm/h) synced at Malanjkhand Copper",
        "time": "28 mins ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "MK-C2 piezometer pore pressure drift monitored",
        "time": "1 hour ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "3D highwall point-cloud mesh verified inside Malanjkhand Copper Mine",
        "time": "2 hours ago",
        "level": "bg-blue-600"
      },
      {
        "msg": "Multimodal Transformer checkpoint active (95.97% verified acc)",
        "time": "4 hours ago",
        "level": "bg-emerald-500"
      }
    ]
  },
  "neyveli": {
    "id": "neyveli",
    "osmName": "Neyveli I Coal Mine",
    "name": "Neyveli Lignite Open-Cast Mine-I",
    "shortName": "Neyveli Mine-I",
    "state": "Tamil Nadu",
    "commodity": "Lignite",
    "operator": "NLCIL (Cuddalore Basin)",
    "region": "Cuddalore, Tamil Nadu \u2022 Lignite (NLC)",
    "specimens": "Bucket-Wheel Excavator Pit \u2022 Confined Aquifer Pressures",
    "center": [
      11.55969,
      79.50657
    ],
    "bounds": [
      [
        11.54094,
        79.47022
      ],
      [
        11.58355,
        79.54013
      ]
    ],
    "boundary": [
      [
        11.56038,
        79.47022
      ],
      [
        11.55203,
        79.47118
      ],
      [
        11.54107,
        79.47451
      ],
      [
        11.54124,
        79.48217
      ],
      [
        11.54136,
        79.49466
      ],
      [
        11.54201,
        79.5002
      ],
      [
        11.54575,
        79.51353
      ],
      [
        11.54779,
        79.52294
      ],
      [
        11.55305,
        79.53316
      ],
      [
        11.55679,
        79.53603
      ],
      [
        11.56481,
        79.53937
      ],
      [
        11.5683,
        79.53982
      ],
      [
        11.57555,
        79.53939
      ],
      [
        11.57784,
        79.52551
      ],
      [
        11.57879,
        79.5238
      ],
      [
        11.57301,
        79.50335
      ],
      [
        11.56521,
        79.50063
      ],
      [
        11.55649,
        79.50226
      ],
      [
        11.55519,
        79.49448
      ],
      [
        11.57017,
        79.49148
      ],
      [
        11.57134,
        79.48705
      ],
      [
        11.58093,
        79.48242
      ],
      [
        11.58355,
        79.48097
      ],
      [
        11.5745,
        79.47927
      ],
      [
        11.57194,
        79.47617
      ],
      [
        11.56115,
        79.47876
      ]
    ],
    "meanAngle": "38.6\u00b0",
    "pitDepth": "115 m",
    "riskLevel": "Low / Stable",
    "riskAccent": "normal",
    "activeSensors": "51 / 52",
    "temp": "32\u00b0C",
    "rainfall": "19.5 mm",
    "points": [
      {
        "id": "NV-W1",
        "lat": 11.55969,
        "lng": 79.47581,
        "risk": 0.68,
        "zone": "West Aquifer Piezo Cut",
        "radiusM": 380
      },
      {
        "id": "NV-C2",
        "lat": 11.55969,
        "lng": 79.50657,
        "risk": 0.39,
        "zone": "BWE Conveyor Bench #3",
        "radiusM": 320
      },
      {
        "id": "NV-E3",
        "lat": 11.55969,
        "lng": 79.53454,
        "risk": 0.14,
        "zone": "East Reclaimed Sandstone Rim",
        "radiusM": 300
      }
    ],
    "workers": [
      {
        "id": 101,
        "name": "Arfa Ahmed",
        "role": "Drill Rig Operator",
        "zone": "West Aquifer Trench",
        "status": "at-risk",
        "coords": [
          11.55969,
          79.47581
        ],
        "vitals": {
          "heartRate": "106 bpm",
          "battery": "84%"
        }
      },
      {
        "id": 102,
        "name": "Ankur Banerjee",
        "role": "Haul Truck Operator",
        "zone": "BWE Bench #3",
        "status": "moderate-risk",
        "coords": [
          11.55969,
          79.50657
        ],
        "vitals": {
          "heartRate": "88 bpm",
          "battery": "92%"
        }
      },
      {
        "id": 103,
        "name": "Siddhi Joshi",
        "role": "Geotech Surveyor",
        "zone": "North Storm Drain",
        "status": "moderate-risk",
        "coords": [
          11.58014,
          79.48141
        ],
        "vitals": {
          "heartRate": "112 bpm",
          "battery": "74%"
        }
      },
      {
        "id": 104,
        "name": "Abhiroop Mukherjee",
        "role": "Safety Supervisor",
        "zone": "East Station Lookout",
        "status": "no-risk",
        "coords": [
          11.55969,
          79.53454
        ],
        "vitals": {
          "heartRate": "76 bpm",
          "battery": "97%"
        }
      },
      {
        "id": 105,
        "name": "Rohan Verma",
        "role": "Blasting Engineer",
        "zone": "SE Haul Access",
        "status": "no-risk",
        "coords": [
          11.55287,
          79.53174
        ],
        "vitals": {
          "heartRate": "80 bpm",
          "battery": "90%"
        }
      }
    ],
    "events": [
      {
        "msg": "NV-W1 displacement spike on West Aquifer Piezo Cut",
        "time": "9 mins ago",
        "level": "bg-red-500"
      },
      {
        "msg": "Rainfall telemetry (19.5 mm/h) synced at Neyveli Mine-I",
        "time": "28 mins ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "NV-C2 piezometer pore pressure drift monitored",
        "time": "1 hour ago",
        "level": "bg-amber-500"
      },
      {
        "msg": "3D highwall point-cloud mesh verified inside Neyveli I Coal Mine",
        "time": "2 hours ago",
        "level": "bg-blue-600"
      },
      {
        "msg": "Multimodal Transformer checkpoint active (95.97% verified acc)",
        "time": "4 hours ago",
        "level": "bg-emerald-500"
      }
    ]
  }
};
