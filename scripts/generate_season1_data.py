#!/usr/bin/env python3
"""Gera src/season_species.js e src/season_map.js a partir dos JSONs de design.

Uso: python3 scripts/generate_season1_data.py
Não edite os arquivos gerados à mão — edite docs/*.json e rode este script.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_json(*parts):
    with open(os.path.join(ROOT, *parts), encoding="utf-8") as f:
        return json.load(f)


def js_assign(var_name, obj):
    payload = json.dumps(obj, ensure_ascii=False, indent=1)
    return (
        "// GERADO por scripts/generate_season1_data.py — não edite à mão.\n"
        f"(typeof window !== \"undefined\" ? window : globalThis).{var_name} = {payload};\n"
    )


def main():
    species_doc = load_json("docs", "elementals-season1.json")
    map_doc = load_json("docs", "map-season1.json")

    species = []
    for e in species_doc["elementals"]:
        if e["race"] == "Elemental":
            stage_assets = {"1": e["asset"]}
        else:
            stage_assets = e.get("stageAssets", {})
        desc = e.get("desc") or " ".join(
            p for p in [e.get("concept", ""), e.get("stage1Trait", "")] if p
        )
        species.append({
            "id": e["id"],
            "name": e["stage1"],
            "type": e["race"],
            "concept": e.get("concept", ""),
            "trait": e.get("stage1Trait", ""),
            "desc": desc,
            "habitat": e.get("habitat", ""),
            "rarity": e.get("rarity", ""),
            "archetype": e.get("archetype", ""),
            "temperament": e.get("temperament", ""),
            "unique": bool(e.get("unique", False)),
            "evolves": bool(e.get("evolves", e["race"] != "Elemental")),
            "evolutionLine": e.get("evolutionLine", [e["stage1"]]),
            "stageAssets": stage_assets,
        })

    # Normaliza cidades/rotas do doc para o formato usado pelo jogo.
    cities = []
    for c in map_doc["cities"]:
        fac = c.get("facilities", {})
        cities.append({
            "id": c["id"],
            "name": c["name"],
            "primaryType": c.get("raceFocus", ""),
            "mapRect": c.get("zoneRect"),
            "cityCenterTile": c.get("centerTile"),
            "medicalCenterTile": fac.get("medicalCenterTile"),
            "marketTile": fac.get("marketTile"),
            "houseCount": fac.get("houses", 0),
            "levelBand": c.get("levelBand", {}),
            "suggestedOrder": c.get("suggestedOrder", c["id"]),
            "guardian": c.get("guardian"),
            "wildAreas": [{
                "name": wa.get("name", ""),
                "type": wa["type"],
                "rect": wa["rect"],
                "spawns": [{
                    "dexId": s["dex"],
                    "minLevel": s.get("levelMin", 2),
                    "maxLevel": s.get("levelMax", 5),
                    "weight": s.get("weight", 10),
                } for s in wa.get("spawns", [])],
            } for wa in c.get("wildAreas", [])],
        })
    by_name = {c["name"]: c["id"] for c in cities}
    routes = [{
        "fromId": by_name.get(r.get("from")),
        "toId": by_name.get(r.get("to")),
        "fromName": r.get("from"),
        "toName": r.get("to"),
    } for r in map_doc.get("routes", [])]

    m = map_doc["map"]
    season_map = {
        "map": {
            "width": m.get("widthTiles", 256),
            "height": m.get("heightTiles", 192),
            "tileSize": m.get("tileSize", 32),
            "encounterTileTypes": m.get("encounterTileTypes", []),
            "stepEncounterChance": m.get("stepEncounterChance", {}),
        },
        "cities": cities,
        "routes": routes,
        "specialEncounters": map_doc.get("specialEncounters", []),
        "specialZones": map_doc.get("specialZones", []),
    }

    with open(os.path.join(ROOT, "src", "season_species.js"), "w", encoding="utf-8") as f:
        f.write(js_assign("SEASON1_SPECIES", species))
    with open(os.path.join(ROOT, "src", "season_map.js"), "w", encoding="utf-8") as f:
        f.write(js_assign("SEASON1_MAP", season_map))

    print(f"OK season_species.js ({len(species)} espécies)")
    print(f"OK season_map.js ({len(season_map['cities'])} cidades)")


if __name__ == "__main__":
    main()
