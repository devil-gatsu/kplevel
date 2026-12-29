// GERADO por scripts/generate_season1_data.py — não edite à mão.
(typeof window !== "undefined" ? window : globalThis).SEASON1_MAP = {
 "map": {
  "width": 256,
  "height": 192,
  "tileSize": 32,
  "encounterTileTypes": [
   "tall_grass",
   "forest_floor",
   "cave_floor"
  ],
  "stepEncounterChance": {
   "tall_grass": 0.1,
   "forest_floor": 0.08,
   "cave_floor": 0.12
  }
 },
 "cities": [
  {
   "id": 1,
   "name": "Aldeia Primor",
   "primaryType": "Normal",
   "mapRect": {
    "x": 34,
    "y": 133,
    "w": 44,
    "h": 34
   },
   "cityCenterTile": {
    "x": 56,
    "y": 150
   },
   "medicalCenterTile": {
    "x": 50,
    "y": 146
   },
   "marketTile": {
    "x": 62,
    "y": 146
   },
   "houseCount": 6,
   "levelBand": {
    "min": 2,
    "max": 5
   },
   "suggestedOrder": 1,
   "guardian": {
    "name": "Marta",
    "seal": "Selo Raiz",
    "teamDex": [
     4,
     3
    ],
    "teamNames": [
     "Pipim",
     "Lanefim"
    ]
   },
   "wildAreas": [
    {
     "name": "Campos e Bordas de Floresta",
     "type": "tall_grass",
     "rect": {
      "x": 34,
      "y": 160,
      "w": 30,
      "h": 18
     },
     "spawns": [
      {
       "dexId": 1,
       "minLevel": 2,
       "maxLevel": 5,
       "weight": 30
      },
      {
       "dexId": 3,
       "minLevel": 2,
       "maxLevel": 5,
       "weight": 30
      },
      {
       "dexId": 6,
       "minLevel": 2,
       "maxLevel": 5,
       "weight": 30
      },
      {
       "dexId": 7,
       "minLevel": 3,
       "maxLevel": 6,
       "weight": 10
      }
     ]
    },
    {
     "name": "Jardins e Canteiros de Mato Alto",
     "type": "tall_grass",
     "rect": {
      "x": 48,
      "y": 138,
      "w": 20,
      "h": 12
     },
     "spawns": [
      {
       "dexId": 4,
       "minLevel": 2,
       "maxLevel": 4,
       "weight": 30
      },
      {
       "dexId": 8,
       "minLevel": 2,
       "maxLevel": 4,
       "weight": 15
      }
     ]
    }
   ]
  },
  {
   "id": 2,
   "name": "Vila Lagoa Serena",
   "primaryType": "Água",
   "mapRect": {
    "x": 128,
    "y": 133,
    "w": 44,
    "h": 34
   },
   "cityCenterTile": {
    "x": 150,
    "y": 150
   },
   "medicalCenterTile": {
    "x": 144,
    "y": 146
   },
   "marketTile": {
    "x": 156,
    "y": 146
   },
   "houseCount": 5,
   "levelBand": {
    "min": 4,
    "max": 8
   },
   "suggestedOrder": 2,
   "guardian": {
    "name": "Marina",
    "seal": "Selo Maré",
    "teamDex": [
     9,
     12
    ],
    "teamNames": [
     "Peixim",
     "Testudim"
    ]
   },
   "wildAreas": [
    {
     "name": "Brejo e Margens do Lago",
     "type": "tall_grass",
     "rect": {
      "x": 160,
      "y": 132,
      "w": 34,
      "h": 30
     },
     "spawns": [
      {
       "dexId": 9,
       "minLevel": 4,
       "maxLevel": 7,
       "weight": 30
      },
      {
       "dexId": 10,
       "minLevel": 4,
       "maxLevel": 7,
       "weight": 30
      },
      {
       "dexId": 12,
       "minLevel": 5,
       "maxLevel": 8,
       "weight": 20
      },
      {
       "dexId": 27,
       "minLevel": 4,
       "maxLevel": 8,
       "weight": 15
      },
      {
       "dexId": 11,
       "minLevel": 5,
       "maxLevel": 8,
       "weight": 15
      }
     ]
    }
   ]
  },
  {
   "id": 3,
   "name": "Porto Maré Alta",
   "primaryType": "Água",
   "mapRect": {
    "x": 198,
    "y": 79,
    "w": 44,
    "h": 34
   },
   "cityCenterTile": {
    "x": 220,
    "y": 96
   },
   "medicalCenterTile": {
    "x": 214,
    "y": 92
   },
   "marketTile": {
    "x": 226,
    "y": 92
   },
   "houseCount": 6,
   "levelBand": {
    "min": 6,
    "max": 10
   },
   "suggestedOrder": 3,
   "guardian": {
    "name": "Capitão Bento",
    "seal": "Selo Porto",
    "teamDex": [
     14,
     13
    ],
    "teamNames": [
     "Marim",
     "Lontrin"
    ]
   },
   "wildAreas": [
    {
     "name": "Canaviais e Jardins Floridos",
     "type": "tall_grass",
     "rect": {
      "x": 198,
      "y": 104,
      "w": 30,
      "h": 14
     },
     "spawns": [
      {
       "dexId": 14,
       "minLevel": 6,
       "maxLevel": 9,
       "weight": 25
      },
      {
       "dexId": 13,
       "minLevel": 6,
       "maxLevel": 10,
       "weight": 25
      },
      {
       "dexId": 24,
       "minLevel": 6,
       "maxLevel": 9,
       "weight": 20
      },
      {
       "dexId": 11,
       "minLevel": 6,
       "maxLevel": 9,
       "weight": 10
      }
     ]
    },
    {
     "name": "Margem Oeste do Lago",
     "type": "tall_grass",
     "rect": {
      "x": 172,
      "y": 88,
      "w": 24,
      "h": 20
     },
     "spawns": [
      {
       "dexId": 15,
       "minLevel": 7,
       "maxLevel": 10,
       "weight": 3
      },
      {
       "dexId": 14,
       "minLevel": 6,
       "maxLevel": 9,
       "weight": 15
      },
      {
       "dexId": 9,
       "minLevel": 6,
       "maxLevel": 8,
       "weight": 10
      }
     ]
    }
   ]
  },
  {
   "id": 4,
   "name": "Cidade Brasa Viva",
   "primaryType": "Fogo",
   "mapRect": {
    "x": 128,
    "y": 47,
    "w": 44,
    "h": 34
   },
   "cityCenterTile": {
    "x": 150,
    "y": 64
   },
   "medicalCenterTile": {
    "x": 144,
    "y": 60
   },
   "marketTile": {
    "x": 156,
    "y": 60
   },
   "houseCount": 5,
   "levelBand": {
    "min": 11,
    "max": 15
   },
   "suggestedOrder": 4,
   "guardian": {
    "name": "Rhea, a Forjadora",
    "seal": "Selo Brasa",
    "teamDex": [
     16,
     20
    ],
    "teamNames": [
     "Fagulim",
     "Brascar"
    ]
   },
   "wildAreas": [
    {
     "name": "Caldeira e Forjas Abandonadas",
     "type": "tall_grass",
     "rect": {
      "x": 128,
      "y": 70,
      "w": 40,
      "h": 18
     },
     "spawns": [
      {
       "dexId": 16,
       "minLevel": 11,
       "maxLevel": 14,
       "weight": 25
      },
      {
       "dexId": 17,
       "minLevel": 11,
       "maxLevel": 14,
       "weight": 20
      },
      {
       "dexId": 20,
       "minLevel": 12,
       "maxLevel": 15,
       "weight": 15
      },
      {
       "dexId": 22,
       "minLevel": 12,
       "maxLevel": 15,
       "weight": 15
      }
     ]
    }
   ]
  },
  {
   "id": 5,
   "name": "Vale da Aurora",
   "primaryType": "Luz",
   "mapRect": {
    "x": 198,
    "y": 15,
    "w": 44,
    "h": 34
   },
   "cityCenterTile": {
    "x": 220,
    "y": 32
   },
   "medicalCenterTile": {
    "x": 214,
    "y": 28
   },
   "marketTile": {
    "x": 226,
    "y": 28
   },
   "houseCount": 4,
   "levelBand": {
    "min": 14,
    "max": 19
   },
   "suggestedOrder": 5,
   "guardian": {
    "name": "Solene",
    "seal": "Selo Aurora",
    "teamDex": [
     34,
     37
    ],
    "teamNames": [
     "Unicornim",
     "Cisnelim"
    ]
   },
   "wildAreas": [
    {
     "name": "Pradarias da Aurora",
     "type": "tall_grass",
     "rect": {
      "x": 198,
      "y": 15,
      "w": 30,
      "h": 16
     },
     "spawns": [
      {
       "dexId": 35,
       "minLevel": 14,
       "maxLevel": 17,
       "weight": 25
      },
      {
       "dexId": 36,
       "minLevel": 14,
       "maxLevel": 18,
       "weight": 20
      },
      {
       "dexId": 34,
       "minLevel": 15,
       "maxLevel": 19,
       "weight": 15
      }
     ]
    },
    {
     "name": "Lagos do Leste",
     "type": "tall_grass",
     "rect": {
      "x": 228,
      "y": 34,
      "w": 20,
      "h": 14
     },
     "spawns": [
      {
       "dexId": 37,
       "minLevel": 14,
       "maxLevel": 18,
       "weight": 25
      },
      {
       "dexId": 27,
       "minLevel": 14,
       "maxLevel": 17,
       "weight": 10
      }
     ]
    }
   ]
  },
  {
   "id": 6,
   "name": "Penhasco do Sol",
   "primaryType": "Fogo/Vento",
   "mapRect": {
    "x": 88,
    "y": 15,
    "w": 44,
    "h": 34
   },
   "cityCenterTile": {
    "x": 110,
    "y": 32
   },
   "medicalCenterTile": {
    "x": 104,
    "y": 28
   },
   "marketTile": {
    "x": 116,
    "y": 28
   },
   "houseCount": 4,
   "levelBand": {
    "min": 10,
    "max": 14
   },
   "suggestedOrder": 6,
   "guardian": {
    "name": "Solano",
    "seal": "Selo Penhasco",
    "teamDex": [
     21,
     29
    ],
    "teamNames": [
     "Cabrim",
     "Ventrim"
    ]
   },
   "wildAreas": [
    {
     "name": "Penhascos e Clarões Secos",
     "type": "tall_grass",
     "rect": {
      "x": 88,
      "y": 15,
      "w": 24,
      "h": 16
     },
     "spawns": [
      {
       "dexId": 21,
       "minLevel": 10,
       "maxLevel": 13,
       "weight": 30
      },
      {
       "dexId": 29,
       "minLevel": 10,
       "maxLevel": 14,
       "weight": 25
      },
      {
       "dexId": 18,
       "minLevel": 11,
       "maxLevel": 14,
       "weight": 6
      },
      {
       "dexId": 26,
       "minLevel": 12,
       "maxLevel": 15,
       "weight": 1
      }
     ]
    }
   ]
  },
  {
   "id": 7,
   "name": "Alto Céu",
   "primaryType": "Vento",
   "mapRect": {
    "x": 6,
    "y": 15,
    "w": 44,
    "h": 34
   },
   "cityCenterTile": {
    "x": 28,
    "y": 32
   },
   "medicalCenterTile": {
    "x": 22,
    "y": 28
   },
   "marketTile": {
    "x": 34,
    "y": 28
   },
   "houseCount": 4,
   "levelBand": {
    "min": 12,
    "max": 16
   },
   "suggestedOrder": 7,
   "guardian": {
    "name": "Aeliana",
    "seal": "Selo Céu",
    "teamDex": [
     23,
     28
    ],
    "teamNames": [
     "Penim",
     "Corujim"
    ]
   },
   "wildAreas": [
    {
     "name": "Copas Altas e Cavernas",
     "type": "forest_floor",
     "rect": {
      "x": 6,
      "y": 20,
      "w": 26,
      "h": 18
     },
     "spawns": [
      {
       "dexId": 23,
       "minLevel": 12,
       "maxLevel": 15,
       "weight": 30
      },
      {
       "dexId": 28,
       "minLevel": 12,
       "maxLevel": 16,
       "weight": 15
      },
      {
       "dexId": 25,
       "minLevel": 12,
       "maxLevel": 15,
       "weight": 10
      },
      {
       "dexId": 24,
       "minLevel": 12,
       "maxLevel": 15,
       "weight": 8
      }
     ]
    },
    {
     "name": "Cavernas do Alto Céu",
     "type": "cave_floor",
     "rect": {
      "x": 6,
      "y": 38,
      "w": 26,
      "h": 12
     },
     "spawns": [
      {
       "dexId": 25,
       "minLevel": 12,
       "maxLevel": 16,
       "weight": 20
      },
      {
       "dexId": 28,
       "minLevel": 12,
       "maxLevel": 16,
       "weight": 5
      }
     ]
    }
   ]
  },
  {
   "id": 8,
   "name": "Vila Crepúsculo",
   "primaryType": "Sombra",
   "mapRect": {
    "x": 6,
    "y": 79,
    "w": 44,
    "h": 34
   },
   "cityCenterTile": {
    "x": 28,
    "y": 96
   },
   "medicalCenterTile": {
    "x": 22,
    "y": 92
   },
   "marketTile": {
    "x": 34,
    "y": 92
   },
   "houseCount": 5,
   "levelBand": {
    "min": 12,
    "max": 17
   },
   "suggestedOrder": 8,
   "guardian": {
    "name": "Vela",
    "seal": "Selo Crepúsculo",
    "teamDex": [
     30,
     31
    ],
    "teamNames": [
     "Umbrim",
     "Araneim"
    ]
   },
   "wildAreas": [
    {
     "name": "Bosque do Crepúsculo",
     "type": "forest_floor",
     "rect": {
      "x": 6,
      "y": 102,
      "w": 26,
      "h": 14
     },
     "spawns": [
      {
       "dexId": 30,
       "minLevel": 12,
       "maxLevel": 16,
       "weight": 30
      },
      {
       "dexId": 31,
       "minLevel": 12,
       "maxLevel": 16,
       "weight": 20
      }
     ]
    },
    {
     "name": "Ruínas, Cemitério de Pedra e Cavernas",
     "type": "cave_floor",
     "rect": {
      "x": 30,
      "y": 79,
      "w": 18,
      "h": 14
     },
     "spawns": [
      {
       "dexId": 31,
       "minLevel": 13,
       "maxLevel": 16,
       "weight": 15
      },
      {
       "dexId": 25,
       "minLevel": 12,
       "maxLevel": 15,
       "weight": 10
      },
      {
       "dexId": 32,
       "minLevel": 14,
       "maxLevel": 17,
       "weight": 3
      }
     ]
    },
    {
     "name": "Clareira dos Ecos",
     "type": "tall_grass",
     "rect": {
      "x": 54,
      "y": 88,
      "w": 22,
      "h": 16
     },
     "spawns": [
      {
       "dexId": 33,
       "minLevel": 12,
       "maxLevel": 15,
       "weight": 3
      },
      {
       "dexId": 30,
       "minLevel": 12,
       "maxLevel": 15,
       "weight": 15
      }
     ]
    }
   ]
  },
  {
   "id": 9,
   "name": "Aldeia Sussurro",
   "primaryType": "Fogo/Vento",
   "mapRect": {
    "x": 6,
    "y": 133,
    "w": 44,
    "h": 34
   },
   "cityCenterTile": {
    "x": 28,
    "y": 150
   },
   "medicalCenterTile": {
    "x": 22,
    "y": 146
   },
   "marketTile": {
    "x": 34,
    "y": 146
   },
   "houseCount": 4,
   "levelBand": {
    "min": 13,
    "max": 18
   },
   "suggestedOrder": 9,
   "guardian": {
    "name": "Liana",
    "seal": "Selo Sussurro",
    "teamDex": [
     19,
     5
    ],
    "teamNames": [
     "Faiscote",
     "Bolotim"
    ]
   },
   "wildAreas": [
    {
     "name": "Floresta do Sussurro",
     "type": "forest_floor",
     "rect": {
      "x": 6,
      "y": 158,
      "w": 36,
      "h": 20
     },
     "spawns": [
      {
       "dexId": 5,
       "minLevel": 13,
       "maxLevel": 16,
       "weight": 25
      },
      {
       "dexId": 2,
       "minLevel": 13,
       "maxLevel": 16,
       "weight": 25
      },
      {
       "dexId": 23,
       "minLevel": 13,
       "maxLevel": 17,
       "weight": 15
      },
      {
       "dexId": 28,
       "minLevel": 14,
       "maxLevel": 18,
       "weight": 8
      },
      {
       "dexId": 19,
       "minLevel": 15,
       "maxLevel": 18,
       "weight": 2
      }
     ]
    }
   ]
  },
  {
   "id": 10,
   "name": "Pedrânia",
   "primaryType": "Elemental/Normal",
   "mapRect": {
    "x": 198,
    "y": 133,
    "w": 44,
    "h": 34
   },
   "cityCenterTile": {
    "x": 220,
    "y": 150
   },
   "medicalCenterTile": {
    "x": 214,
    "y": 146
   },
   "marketTile": {
    "x": 226,
    "y": 146
   },
   "houseCount": 4,
   "levelBand": {
    "min": 15,
    "max": 20
   },
   "suggestedOrder": 10,
   "guardian": {
    "name": "Anciã Rocha",
    "seal": "Selo Pedra",
    "teamDex": [
     7,
     17
    ],
    "teamNames": [
     "Tatulim",
     "Lagartim"
    ]
   },
   "wildAreas": [
    {
     "name": "Campo de Pedras e Terra Seca",
     "type": "tall_grass",
     "rect": {
      "x": 205,
      "y": 132,
      "w": 34,
      "h": 22
     },
     "spawns": [
      {
       "dexId": 7,
       "minLevel": 15,
       "maxLevel": 19,
       "weight": 30
      },
      {
       "dexId": 17,
       "minLevel": 15,
       "maxLevel": 19,
       "weight": 20
      },
      {
       "dexId": 2,
       "minLevel": 15,
       "maxLevel": 18,
       "weight": 20
      },
      {
       "dexId": 6,
       "minLevel": 15,
       "maxLevel": 19,
       "weight": 15
      }
     ]
    }
   ]
  }
 ],
 "routes": [
  {
   "fromId": 1,
   "toId": 2,
   "fromName": "Aldeia Primor",
   "toName": "Vila Lagoa Serena"
  },
  {
   "fromId": 1,
   "toId": 9,
   "fromName": "Aldeia Primor",
   "toName": "Aldeia Sussurro"
  },
  {
   "fromId": 2,
   "toId": 3,
   "fromName": "Vila Lagoa Serena",
   "toName": "Porto Maré Alta"
  },
  {
   "fromId": 2,
   "toId": 10,
   "fromName": "Vila Lagoa Serena",
   "toName": "Pedrânia"
  },
  {
   "fromId": 3,
   "toId": 4,
   "fromName": "Porto Maré Alta",
   "toName": "Cidade Brasa Viva"
  },
  {
   "fromId": 4,
   "toId": 5,
   "fromName": "Cidade Brasa Viva",
   "toName": "Vale da Aurora"
  },
  {
   "fromId": 4,
   "toId": 6,
   "fromName": "Cidade Brasa Viva",
   "toName": "Penhasco do Sol"
  },
  {
   "fromId": 5,
   "toId": 6,
   "fromName": "Vale da Aurora",
   "toName": "Penhasco do Sol"
  },
  {
   "fromId": 6,
   "toId": 7,
   "fromName": "Penhasco do Sol",
   "toName": "Alto Céu"
  },
  {
   "fromId": 7,
   "toId": 8,
   "fromName": "Alto Céu",
   "toName": "Vila Crepúsculo"
  },
  {
   "fromId": 8,
   "toId": 9,
   "fromName": "Vila Crepúsculo",
   "toName": "Aldeia Sussurro"
  },
  {
   "fromId": 8,
   "toId": null,
   "fromName": "Vila Crepúsculo",
   "toName": "Coração Partido"
  }
 ],
 "specialEncounters": [
  {
   "dex": 38,
   "name": "Primiero",
   "place": "Coração Partido",
   "requirement": "10 selos de cidade",
   "type": "unique_no_evolution"
  },
  {
   "dex": 39,
   "name": "Ternetura",
   "place": "Campo de Pedras (Pedrânia)",
   "requirement": "Selo Pedra",
   "type": "unique_no_evolution"
  },
  {
   "dex": 40,
   "name": "Gliffu",
   "place": "Picos da Tempestade",
   "requirement": "Selo Penhasco ou Selo Brasa",
   "type": "unique_no_evolution"
  }
 ],
 "specialZones": [
  {
   "name": "Coração Partido",
   "centerTile": {
    "x": 128,
    "y": 96
   },
   "rect": {
    "x": 116,
    "y": 84,
    "w": 24,
    "h": 24
   },
   "encounterDex": 38
  },
  {
   "name": "Picos da Tempestade",
   "centerTile": {
    "x": 150,
    "y": 14
   },
   "rect": {
    "x": 138,
    "y": 2,
    "w": 24,
    "h": 16
   },
   "encounterDex": 40
  },
  {
   "name": "Clareira dos Ecos",
   "centerTile": {
    "x": 65,
    "y": 96
   },
   "rect": {
    "x": 54,
    "y": 88,
    "w": 22,
    "h": 16
   },
   "encounterDex": 33
  }
 ]
};
