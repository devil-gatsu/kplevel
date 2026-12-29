#!/usr/bin/env python3
"""Converte os mapas de exemplo do GBA-Pokemon-Engine (Jambo51) para um
formato estrutural próprio (JSON + esquema visual), para estudo/porting.

O que é convertido: dimensões, grade de blocos (IDs resolvidos como o
próprio engine faz), metadados por bloco (flags de encontro etc.),
eventos (NPCs/placas/warps), conexões e tabelas de encontro selvagem.
Nenhum tile, paleta, sprite ou música do repo é aproveitado — apenas a
estrutura de dados, para recriarmos mapas equivalentes com arte própria.

Decodificação (regras lidas do próprio engine, PrimaryOverworld.cpp):
  blockId = raw & 0x3FF
  se blockId >= limiar (0x280 se tilesetType==0, senão 0x200):
      tileset secundário, índice = blockId - limiar
  senão: tileset primário, índice = blockId
BlockMetadata (u32): bits 0-7 behaviourByte, 8-15 behaviourByte2,
16-23 value, 24 grassWildBattle, 25 surfingWildBattle,
26 headbuttTreeWildBattle, 27 rockSmashWildBattle,
28 fishingWildBattle, 29 playerOnTop, 30-31 values3.

Uso:
  python3 scripts/convert_gba_maps.py --repo /tmp/gba-engine \
      --out docs/gba_ref/converted_maps.json \
      --schematic docs/gba_ref/schematic_maps.png
"""
import argparse
import json
import os
import re


def ints_from(text):
    out = []
    for tok in re.findall(r"0[xX][0-9a-fA-F]+|\d+", text):
        out.append(int(tok, 16) if tok.lower().startswith("0x") else int(tok))
    return out


def decode_meta(v):
    return {
        "behaviour": v & 0xFF,
        "behaviour2": (v >> 8) & 0xFF,
        "value": (v >> 16) & 0xFF,
        "grassWildBattle": (v >> 24) & 1,
        "surfingWildBattle": (v >> 25) & 1,
        "headbuttTreeWildBattle": (v >> 26) & 1,
        "rockSmashWildBattle": (v >> 27) & 1,
        "fishingWildBattle": (v >> 28) & 1,
        "playerOnTop": (v >> 29) & 1,
        "values3": (v >> 30) & 3,
    }


CAT_LEGEND = {
    "G": "tall_grass",
    "S": "surfing_water",
    "F": "fishing_water",
    "C": "canopy_or_elevated",
    ".": "walkable",
    "?": "special",
}


def categorize(meta):
    if meta["grassWildBattle"]:
        return "G"
    if meta["surfingWildBattle"]:
        return "S"
    if meta["fishingWildBattle"]:
        return "F"
    if meta["playerOnTop"]:
        return "C"
    if meta["behaviour"] == 0:
        return "."
    return "?"


def parse_tileset_blockinfo(repo, num):
    path = os.path.join(repo, "source", "Data", "Tilesets", f"Tileset{num}.c")
    text = open(path, encoding="utf-8", errors="ignore").read()
    m = re.search(
        rf"Tileset{num}BlockInformation\[[^\]]+\][^=]*=\s*\{{(.*?)\}};",
        text, re.S,
    )
    if not m:
        return []
    return [int(t, 16) for t in re.findall(r"0[xX][0-9a-fA-F]+", m.group(1))]


def tuples(body):
    """Extrai tuplas {...} de um corpo de array C."""
    return [t.strip() for t in re.findall(r"\{([^{}]*)\}", body)]


def tok_ints(s):
    return ints_from(s)


def parse_maps_c(repo):
    path = os.path.join(repo, "source", "Data", "Maps.c")
    text = open(path, encoding="utf-8", errors="ignore").read()

    # layouts (arrays u16 de blocos)
    layouts = {}
    for name, body in re.findall(r"const\s+u16\s+(map\w+?)\[\]\s*=\s*\{(.*?)\};", text, re.S):
        if name.endswith("BorderData"):
            continue
        layouts[name] = [int(t, 16) for t in re.findall(r"0[xX][0-9a-fA-F]+", body)]

    # footers: dimensões + tilesets
    footers = {}
    for m in re.finditer(r"MapFooter\s+(mapFooter\w+)\s*=\s*\{(.*?)\};", text, re.S):
        name, body = m.group(1), m.group(2)
        nums = tok_ints(body)
        tilesets = [int(x) for x in re.findall(r"[Tt]ileset(\d+)", body)]
        footers[name] = {
            "widthBlocks": nums[0], "heightBlocks": nums[1],
            "layout": re.search(r"&(map\w+?)(?:BorderData)?\s*,", body.split("BorderData")[1]).group(1)
            if "BorderData" in body else None,
            "primaryTileset": tilesets[0] if tilesets else None,
            "secondaryTileset": tilesets[1] if len(tilesets) > 1 else None,
            "borderWidth": nums[-2] if len(nums) >= 2 else None,
            "borderHeight": nums[-1] if len(nums) >= 1 else None,
        }

    # headers
    headers = {}
    for m in re.finditer(r"MapHeader\s+(mapHeader\w+)\s*=\s*\{(.*?)\};", text, re.S):
        name, body = m.group(1), m.group(2)
        footer = re.search(r"(mapFooter\w+)", body).group(1)
        events = re.search(r"(eventsHeader\w+)", body)
        music = re.search(r"(Song_\w+)", body)
        bankmap = re.search(r"\{\s*(0[xX][0-9a-fA-F]+|\d+)\s*,\s*(0[xX][0-9a-fA-F]+|\d+)\s*\}", body)
        mtype = re.search(r"\}\s*,\s*(\d+)\s*,\s*(\w+)\s*,\s*([\d,\s]+?)(?:,|\})", body)
        wild = re.search(r"\(WildData\*\)&?\s*(\w+)", body)
        headers[name] = {
            "footer": footer,
            "eventsHeader": events.group(1) if events else None,
            "music": music.group(1) if music else None,
            "bank": int(bankmap.group(1), 0), "map": int(bankmap.group(2), 0),
            "nameId": int(mtype.group(1)) if mtype else None,
            "type": mtype.group(2) if mtype else None,
            "tilesetType": tok_ints(mtype.group(3))[2] if mtype and len(tok_ints(mtype.group(3))) >= 3 else 0,
            "wildData": wild.group(1) if wild and wild.group(1) != "0" else None,
        }

    # conexões
    connections = {}
    for name, body in re.findall(r"const\s+MapConnectionData\s+(connectionData\w+)\[\]\s*=\s*\{(.*?)\};", text, re.S):
        connections[name] = [
            {"type": t[0], "offset": t[1], "toBank": t[2], "toMap": t[3]}
            for t in (tok_ints(x) for x in tuples(body)) if len(t) >= 4
        ]

    # eventos
    def event_array(kind, varname):
        m = re.search(rf"const\s+{kind}\s+{varname}\[\]\s*=\s*\{{(.*?)\}};", text, re.S)
        return tuples(m.group(1)) if m else []

    events = {}
    for eh in re.findall(r"EventsHeader\s+(eventsHeader\w+)\s*=\s*\{(.*?)\};", text, re.S):
        ename, body = eh
        msuffix = ename.replace("eventsHeader", "")
        npcs = []
        for t in event_array("NPCEvent", f"npcEvents{msuffix}"):
            v = tok_ints(t)
            if len(v) >= 7:
                npcs.append({
                    "eventNumber": v[0], "spriteId": v[1],
                    "moveRadiusX": v[2], "moveRadiusY": v[3],
                    "x": v[4], "y": v[5],
                    "blockX": v[4] // 2, "blockY": v[5] // 2,
                    "trainerRadius": v[6] & 0x7FFF, "isTrainer": (v[6] >> 15) & 1,
                    "flagId": v[8] if len(v) > 8 else None,
                    "behaviour": v[9] if len(v) > 9 else None,
                })
        signs = []
        for t in event_array("SignpostEvent", f"signpostEvents{msuffix}"):
            v = tok_ints(t)
            if len(v) >= 4:
                signs.append({"x": v[0], "y": v[1], "blockX": v[0] // 2, "blockY": v[1] // 2,
                              "width": v[2], "height": v[3]})
        warps = []
        for t in event_array("WarpEvent", f"warpEvents{msuffix}"):
            v = tok_ints(t)
            if len(v) >= 7:
                warps.append({"x": v[0], "y": v[1], "blockX": v[0] // 2, "blockY": v[1] // 2,
                              "width": v[2], "height": v[3], "warpId": v[4],
                              "toBank": v[5], "toMap": v[6]})
        tilescripts = []
        for t in event_array("TileScriptEvent", f"tileScriptEvents{msuffix}"):
            v = tok_ints(t)
            if len(v) >= 4:
                tilescripts.append({"x": v[0], "y": v[1], "blockX": v[0] // 2, "blockY": v[1] // 2,
                                    "width": v[2], "height": v[3],
                                    "varId": hex(v[4]) if len(v) > 4 else None})
        events[ename] = {"npcs": npcs, "signposts": signs, "warps": warps, "tileScripts": tilescripts}

    # selvagens
    wild_entries = {}
    for name, body in re.findall(r"const\s+WildPokemonEntry\s+(\w+)\[\]\s*=\s*\{(.*?)\};", text, re.S):
        rows = []
        for t in tuples(body):
            parts = [p.strip() for p in t.split(",")]
            if len(parts) >= 4:
                rows.append({"percentage": int(parts[0], 0), "minLevel": int(parts[1], 0),
                             "maxLevel": int(parts[2], 0), "sourceSpeciesEnum": parts[3]})
        wild_entries[name] = rows
    wild_inner = {}
    for m in re.finditer(r"WildPokemonData\s+(\w+)\s*=\s*\{(.*?)\}\s*;", text, re.S):
        rates = re.search(r"\{([^{}]*)\}", m.group(2))
        entry_var = re.search(r"&(\w+)", m.group(2))
        wild_inner[m.group(1)] = {
            "encounterRatesByTimeOfDay": tok_ints(rates.group(1)) if rates else [],
            "entriesVar": entry_var.group(1) if entry_var else None,
            "entries": wild_entries.get(entry_var.group(1), []) if entry_var else [],
        }
    wild_data = {}
    for m in re.finditer(r"WildData\s+(\w+)\s*=\s*\{(.*?)\}\s*;", text, re.S):
        inner = re.search(r"&(\w+)", m.group(2))
        if inner and inner.group(1) in wild_inner:
            wild_data[m.group(1)] = wild_inner[inner.group(1)]

    return layouts, footers, headers, connections, events, wild_data


def convert(repo):
    layouts, footers, headers, connections, events, wild_data = parse_maps_c(repo)
    blockinfo = {}
    def info_for(tileset_num):
        if tileset_num not in blockinfo:
            blockinfo[tileset_num] = parse_tileset_blockinfo(repo, tileset_num)
        return blockinfo[tileset_num]

    out_maps = []
    for hname, h in sorted(headers.items()):
        f = footers[h["footer"]]
        layout = layouts[f["layout"]]
        w, hh = f["widthBlocks"], f["heightBlocks"]
        threshold = 0x280 if h["tilesetType"] == 0 else 0x200
        id_rows, cat_rows = [], []
        block_table = {}
        counts = {}
        for y in range(hh):
            row_ids, row_cats = [], []
            for x in range(w):
                raw = layout[y * w + x]
                bid = raw & 0x3FF
                if bid >= threshold:
                    ts, idx = f["secondaryTileset"], bid - threshold
                else:
                    ts, idx = f["primaryTileset"], bid
                info = info_for(ts)
                meta = decode_meta(info[idx]) if 0 <= idx < len(info) else decode_meta(0)
                cat = categorize(meta)
                counts[CAT_LEGEND[cat]] = counts.get(CAT_LEGEND[cat], 0) + 1
                key = f"{ts}:{idx}"
                if key not in block_table:
                    block_table[key] = {"tileset": ts, "index": idx, "rawMeta": hex(info[idx]) if 0 <= idx < len(info) else None,
                                        "meta": meta, "category": CAT_LEGEND[cat]}
                row_ids.append(bid)
                row_cats.append(cat)
            id_rows.append(row_ids)
            cat_rows.append("".join(row_cats))
        ev = events.get(h["eventsHeader"], {"npcs": [], "signposts": [], "warps": [], "tileScripts": []})
        conn = []
        for cname, clist in connections.items():
            if hname.replace("mapHeader", "") in cname:
                conn = clist
        out_maps.append({
            "sourceId": hname.replace("mapHeader", ""),
            "bank": h["bank"], "map": h["map"],
            "type": h["type"], "musicEnum": h["music"],
            "widthBlocks": w, "heightBlocks": hh,
            "widthTiles16px": w * 2, "heightTiles16px": hh * 2,
            "primaryTileset": f["primaryTileset"], "secondaryTileset": f["secondaryTileset"],
            "tilesetThreshold": hex(threshold),
            "categoryCounts": counts,
            "legend": CAT_LEGEND,
            "categoryRows": cat_rows,
            "blockIdRows": id_rows,
            "usedBlocks": block_table,
            "events": ev,
            "connections": conn,
            "wildData": wild_data.get(h["wildData"]) if h["wildData"] else None,
        })
    return out_maps


def draw_schematic(maps, out_path):
    from PIL import Image, ImageDraw, ImageFont
    cell = 13
    colors = {
        "tall_grass": (63, 174, 74), "surfing_water": (59, 118, 196),
        "fishing_water": (43, 179, 163), "canopy_or_elevated": (122, 90, 54),
        "walkable": (216, 210, 184), "special": (102, 102, 102),
    }
    rev = CAT_LEGEND  # letra -> nome da categoria
    blocks = []
    total_w, total_h = 0, 0
    for mp in maps:
        bw = mp["widthBlocks"] * cell + 8
        bh = mp["heightBlocks"] * cell + 46
        blocks.append((mp, bw, bh))
        total_w += bw + 12
        total_h = max(total_h, bh)
    img = Image.new("RGB", (total_w + 90, total_h + 60), (24, 24, 36))
    d = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        font_s = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11)
    except Exception:
        font = font_s = ImageFont.load_default()
    x0 = 12
    for mp, bw, bh in blocks:
        title = f"map {mp['sourceId']} ({mp['type']}) {mp['widthBlocks']}x{mp['heightBlocks']} blocos"
        d.text((x0 + 4, 14), title, fill=(255, 209, 102), font=font)
        for y, row in enumerate(mp["categoryRows"]):
            for x, ch in enumerate(row):
                cat = rev[ch]
                px, py = x0 + 4 + x * cell, 36 + y * cell
                d.rectangle([px, py, px + cell - 1, py + cell - 1], fill=colors[cat])
        for npc in mp["events"]["npcs"]:
            px, py = x0 + 4 + npc["blockX"] * cell, 36 + npc["blockY"] * cell
            d.ellipse([px + 3, py + 3, px + cell - 4, py + cell - 4], fill=(239, 71, 111))
        for wp in mp["events"]["warps"]:
            px, py = x0 + 4 + wp["blockX"] * cell, 36 + wp["blockY"] * cell
            d.rectangle([px + 1, py + 1, px + cell - 2, py + cell - 2], outline=(255, 255, 0), width=2)
        for sg in mp["events"]["signposts"]:
            px, py = x0 + 4 + sg["blockX"] * cell, 36 + sg["blockY"] * cell
            d.ellipse([px + cell // 2 - 2, py + cell // 2 - 2, px + cell // 2 + 2, py + cell // 2 + 2], fill=(255, 255, 255))
        x0 += bw + 12
    legend_y = total_h + 8
    lx = 12
    for name, col in colors.items():
        d.rectangle([lx, legend_y, lx + 12, legend_y + 12], fill=col)
        d.text((lx + 16, legend_y), name, fill=(230, 233, 255), font=font_s)
        lx += 150
    d.text((12, legend_y + 20), "● NPC   ▢ warp (amarelo)   ● placa — coords de evento em blocos (x//2)", fill=(180, 188, 220), font=font_s)
    img.save(out_path)
    return out_path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", required=True, help="checkout do GBA-Pokemon-Engine")
    ap.add_argument("--out", default="docs/gba_ref/converted_maps.json")
    ap.add_argument("--schematic", default="docs/gba_ref/schematic_maps.png")
    args = ap.parse_args()

    maps = convert(args.repo)
    doc = {
        "source": {
            "repo": "https://github.com/Jambo51/GBA-Pokemon-Engine",
            "note": "Conversão estrutural para estudo (sem tiles/sprites/música). "
                    "Categorias derivam dos metadados de bloco do engine; redesenhar a arte é nossa tarefa.",
        },
        "maps": maps,
    }
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)
    draw_schematic(maps, args.schematic)
    for mp in maps:
        print(f"map {mp['sourceId']} type={mp['type']} {mp['widthBlocks']}x{mp['heightBlocks']} "
              f"cats={mp['categoryCounts']} npcs={len(mp['events']['npcs'])} "
              f"warps={len(mp['events']['warps'])} signs={len(mp['events']['signposts'])} "
              f"wild={'yes' if mp['wildData'] else 'no'}")
    print("OK ->", args.out, "|", args.schematic)


if __name__ == "__main__":
    main()
