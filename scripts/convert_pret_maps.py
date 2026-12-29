#!/usr/bin/env python3
"""Converte mapas do decomp pret/pokefirered para o formato estrutural do LukeLevel.

Estudo de formato (só estrutura — nenhum tile/paleta/sprite é aproveitado):
- data/layouts/layouts.json      -> dimensões (blocos), tilesets, border
- data/layouts/<Layout>/map.bin  -> u16 por célula (block ids), sem header
- data/maps/<Mapa>/map.json      -> conexões, eventos (objetos/warps/coord/bg)
- data/tilesets/<p|s>/<nome>/metatile_attributes.bin
                                 -> 1 u32 por bloco; behavior = byte baixo
- include/constants/metatile_behaviors.h -> nomes MB_* dos behaviors
- src/data/wild_encounters.json  -> tabelas por mapa (land/water/rock/fishing)

Resolução de bloco (validada contra o mapa equivalente do GBA-Pokemon-Engine):
  bid = raw & 0x3FF
  limiar = nº de blocos do tileset primário (640 no FRLG)
  bid >= limiar -> secundário (bid - limiar); senão primário (bid)

Uso (exige um checkout parcial, ver docs/gba-engine-study.md):
  python3 scripts/convert_pret_maps.py --repo /tmp/pokefr \
      --maps PalletTown Route1 PalletTown_PlayersHouse_1F \
      --out docs/gba_ref/pret_maps.json --schematic docs/gba_ref/pret_schematic.png
"""
import argparse
import json
import os
import re
import struct


def snake(name):
    s = re.sub(r"(.)([A-Z][a-z]+)", r"\1_\2", name)
    s = re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", s)
    s = re.sub(r"([A-Za-z])(\d)", r"\1_\2", s)
    return s.lower()


def tileset_folder(repo, gname):
    base = gname.replace("gTileset_", "")
    cand = snake(base)
    for cat in ("primary", "secondary"):
        p = os.path.join(repo, "data", "tilesets", cat, cand)
        if os.path.isdir(p):
            return p
    return None


def load_attrs(folder):
    path = os.path.join(folder, "metatile_attributes.bin")
    data = open(path, "rb").read()
    return list(struct.unpack("<%dI" % (len(data) // 4), data))


def load_u16(path):
    data = open(path, "rb").read()
    return list(struct.unpack("<%dH" % (len(data) // 2), data))


def parse_behaviors(repo):
    path = os.path.join(repo, "include", "constants", "metatile_behaviors.h")
    names = {}
    for name, val in re.findall(r"#define\s+(MB_\w+)\s+(0[xX][0-9a-fA-F]+|\d+)", open(path).read()):
        names[int(val, 0)] = name
    return names


def categorize(behavior_name, attr=0):
    n = behavior_name or "MB_NORMAL"
    if "TALL_GRASS" in n or "CYCLING_ROAD" in n or n == "MB_GRASS":
        return "tall_grass"
    if n in ("MB_DEEP_WATER", "MB_SHALLOW_WATER", "MB_WATER", "MB_OCEAN_WATER"):
        return "water"
    if n == "MB_WATERFALL":
        return "waterfall"
    if n == "MB_CAVE":
        return "cave_floor"
    if "JUMP" in n:
        return "ledge"
    if "DOOR" in n or "WARP" in n:
        return "door"
    # bit 29 (playerOnTop): camada superior (árvores/telhados) — não é chão caminhável
    if (attr >> 29) & 1:
        return "impassable"
    if "IMPASSABLE" in n:
        return "impassable"
    if n == "MB_NORMAL":
        return "walkable"
    return "special"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", required=True)
    ap.add_argument("--maps", nargs="+", required=True)
    ap.add_argument("--out", default="docs/gba_ref/pret_maps.json")
    ap.add_argument("--schematic", default="docs/gba_ref/pret_schematic.png")
    args = ap.parse_args()
    repo = args.repo

    layouts_raw = json.load(open(os.path.join(repo, "data", "layouts", "layouts.json")))
    layouts = layouts_raw.get("layouts", layouts_raw) if isinstance(layouts_raw, dict) else layouts_raw
    by_id = {e["id"]: e for e in layouts if isinstance(e, dict) and "id" in e}
    behaviors = parse_behaviors(repo)

    wild = json.load(open(os.path.join(repo, "src", "data", "wild_encounters.json")))
    wild_by_map = {}
    for group in wild.get("wild_encounter_groups", []):
        for enc in group.get("encounters", []):
            wild_by_map[enc.get("map")] = enc

    out_maps = []
    ts_cache = {}
    for map_name in args.maps:
        mj = json.load(open(os.path.join(repo, "data", "maps", map_name, "map.json")))
        layout = by_id[mj["layout"]]
        w, h = layout["width"], layout["height"]
        prim_folder = tileset_folder(repo, layout["primary_tileset"])
        sec_folder = tileset_folder(repo, layout["secondary_tileset"])
        if not prim_folder or not sec_folder:
            raise SystemExit(f"Tileset não encontrado para {map_name}: "
                             f"{layout['primary_tileset']} / {layout['secondary_tileset']} "
                             f"(faça sparse-checkout dessas pastas em data/tilesets)")
        for key, folder in (("p", prim_folder), ("s", sec_folder)):
            if folder not in ts_cache:
                ts_cache[folder] = load_attrs(folder)
        prim_attrs, sec_attrs = ts_cache[prim_folder], ts_cache[sec_folder]
        threshold = len(prim_attrs)

        cells = load_u16(os.path.join(repo, layout["blockdata_filepath"]))
        border = load_u16(os.path.join(repo, layout["border_filepath"]))
        assert len(cells) == w * h, f"{map_name}: células {len(cells)} != {w}x{h}"

        cat_rows, beh_rows = [], []
        counts = {}
        block_table = {}
        for y in range(h):
            cat_row, beh_row = "", []
            for x in range(w):
                raw = cells[y * w + x]
                bid = raw & 0x3FF
                if bid >= threshold:
                    attrs, idx, which = sec_attrs, bid - threshold, "secondary"
                else:
                    attrs, idx, which = prim_attrs, bid, "primary"
                attr = attrs[idx] if 0 <= idx < len(attrs) else 0
                beh = attr & 0xFF
                bname = behaviors.get(beh, f"MB_0x{beh:02X}")
                cat = categorize(bname, attr)
                counts[cat] = counts.get(cat, 0) + 1
                letter = {"tall_grass": "G", "water": "~", "waterfall": "W", "cave_floor": "C",
                          "impassable": "#", "ledge": "v", "door": "D", "walkable": ".",
                          "special": "?"}.get(cat, "?")
                cat_row += letter
                beh_row.append(bname)
                tkey = f"{which}:{idx}"
                if tkey not in block_table:
                    block_table[tkey] = {"tileset": which, "index": idx, "behavior": bname,
                                         "category": cat, "attributeHex": hex(attr)}
            cat_rows.append(cat_row)
            beh_rows.append(beh_row)

        def blocks_of(evs):
            return [{**e, "blockX": e["x"] // 2, "blockY": e["y"] // 2} for e in evs]

        out_maps.append({
            "sourceMap": map_name,
            "id": mj["id"],
            "type": mj.get("map_type"),
            "musicEnum": mj.get("music"),
            "layout": mj["layout"],
            "widthBlocks": w, "heightBlocks": h,
            "widthTiles16px": w * 2, "heightTiles16px": h * 2,
            "primaryTileset": layout["primary_tileset"],
            "secondaryTileset": layout["secondary_tileset"],
            "borderBlocks": border,
            "borderWidth": layout.get("border_width"), "borderHeight": layout.get("border_height"),
            "categoryCounts": counts,
            "categoryRows": cat_rows,
            "behaviorRows": beh_rows,
            "usedBlocks": block_table,
            "connections": mj.get("connections", []),
            "objectEvents": blocks_of(mj.get("object_events", [])),
            "warpEvents": blocks_of(mj.get("warp_events", [])),
            "coordEvents": blocks_of(mj.get("coord_events", [])),
            "bgEvents": blocks_of(mj.get("bg_events", [])),
            "wildEncounters": wild_by_map.get(mj["id"]),
        })
        print(f"{map_name}: {w}x{h} cats={counts} warps={len(out_maps[-1]['warpEvents'])} "
              f"objects={len(out_maps[-1]['objectEvents'])} wild={'yes' if out_maps[-1]['wildEncounters'] else 'no'}")

    doc = {
        "source": {
            "repo": "https://github.com/pret/pokefirered",
            "note": "Conversão estrutural para estudo (sem tiles/paletas/sprites). "
                    "Categorias derivam dos behaviors nomeados MB_* do próprio repo.",
        },
        "maps": out_maps,
    }
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    json.dump(doc, open(args.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    # esquema visual
    from PIL import Image, ImageDraw, ImageFont
    colors = {"tall_grass": (63, 174, 74), "water": (59, 118, 196), "waterfall": (120, 200, 255),
              "cave_floor": (90, 90, 105), "impassable": (122, 90, 54), "ledge": (255, 150, 60),
              "door": (255, 209, 102), "walkable": (216, 210, 184), "special": (140, 140, 150)}
    letter2cat = {"G": "tall_grass", "~": "water", "W": "waterfall", "C": "cave_floor", "#": "impassable",
                  "v": "ledge", "D": "door", ".": "walkable", "?": "special"}
    cell = 13
    panels = []
    total_w, total_h = 0, 0
    for mp in out_maps:
        bw = mp["widthBlocks"] * cell + 8
        bh = mp["heightBlocks"] * cell + 46
        panels.append((mp, bw, bh))
        total_w += bw + 12
        total_h = max(total_h, bh)
    img = Image.new("RGB", (total_w + 330, total_h + 70), (24, 24, 36))
    d = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        font_s = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11)
    except Exception:
        font = font_s = ImageFont.load_default()
    x0 = 12
    for mp, bw, bh in panels:
        d.text((x0 + 4, 14), f"{mp['sourceMap']} ({mp['type']}) {mp['widthBlocks']}x{mp['heightBlocks']}", fill=(255, 209, 102), font=font)
        for y, row in enumerate(mp["categoryRows"]):
            for x, ch in enumerate(row):
                px, py = x0 + 4 + x * cell, 36 + y * cell
                d.rectangle([px, py, px + cell - 1, py + cell - 1], fill=colors[letter2cat[ch]])
        for npc in mp["objectEvents"]:
            px, py = x0 + 4 + npc["blockX"] * cell, 36 + npc["blockY"] * cell
            d.ellipse([px + 3, py + 3, px + cell - 4, py + cell - 4], fill=(239, 71, 111))
        for wp in mp["warpEvents"]:
            px, py = x0 + 4 + wp["blockX"] * cell, 36 + wp["blockY"] * cell
            d.rectangle([px + 1, py + 1, px + cell - 2, py + cell - 2], outline=(255, 255, 0), width=2)
        for bg in mp["bgEvents"]:
            px, py = x0 + 4 + bg["blockX"] * cell, 36 + bg["blockY"] * cell
            d.ellipse([px + cell // 2 - 2, py + cell // 2 - 2, px + cell // 2 + 2, py + cell // 2 + 2], fill=(255, 255, 255))
        x0 += bw + 12
    ly = total_h + 10
    lx = 12
    for name, col in colors.items():
        d.rectangle([lx, ly, lx + 12, ly + 12], fill=col)
        d.text((lx + 16, ly), name, fill=(230, 233, 255), font=font_s)
        lx += 128
    d.text((12, ly + 22), "● NPC   ▢ warp   ● placa/bg — coords de evento em tiles de 16px (bloco = x//2)", fill=(180, 188, 220), font=font_s)
    img.save(args.schematic)
    print("OK ->", args.out, "|", args.schematic)


if __name__ == "__main__":
    main()
