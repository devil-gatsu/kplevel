#!/usr/bin/env python3
"""Gera folhas de contato (contact sheets) da Temporada 1 por raça.

Lê docs/elementals-season1.json e monta, para cada raça com evolução,
uma imagem com linhas = linhagens e colunas = Inicial / Evolução 2 / Final.
Os 3 Elementais únicos ganham uma folha própria. Também gera um index.html
para revisar tudo no navegador.
"""
import json
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(ROOT, "docs", "elementals-season1.json")
OUT_DIR = os.path.join(ROOT, "contact_sheets")

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

BG = (18, 22, 38)
PANEL = (30, 36, 54)
BORDER = (57, 65, 94)
CHECK_A = (215, 218, 224)
CHECK_B = (244, 246, 248)
TITLE_COLOR = (255, 209, 102)
SUB_COLOR = (159, 176, 216)
LABEL_COLOR = (242, 244, 255)

MARGIN = 28
HEADER_H = 92
COL_HEADER_H = 36
CELL_W = 232
SPRITE_BOX = 200
SPRITE_SIZE = 192
LABEL_H = 46
ROW_GAP = 18
COL_GAP = 18
CHECK = 20


def font(size, bold=True):
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)


def centered_text(draw, cx, y, text, fnt, color):
    bbox = draw.textbbox((0, 0), text, font=fnt)
    w = bbox[2] - bbox[0]
    draw.text((cx - w / 2, y), text, font=fnt, fill=color)


def fit_centered_text(draw, cx, y, text, max_w, color, start_size=20):
    size = start_size
    while size > 12:
        fnt = font(size)
        bbox = draw.textbbox((0, 0), text, font=fnt)
        if bbox[2] - bbox[0] <= max_w:
            break
        size -= 1
    centered_text(draw, cx, y, text, font(size), color)


def checkerboard(draw, x, y, w, h):
    for yy in range(y, y + h, CHECK):
        for xx in range(x, x + w, CHECK):
            color = CHECK_A if ((xx - x) // CHECK + (yy - y) // CHECK) % 2 == 0 else CHECK_B
            draw.rectangle([xx, yy, min(xx + CHECK, x + w) - 1, min(yy + CHECK, y + h) - 1], fill=color)


def load_sprite(path):
    img = Image.open(os.path.join(ROOT, path)).convert("RGBA")
    return img.resize((SPRITE_SIZE, SPRITE_SIZE), Image.NEAREST)


def make_sheet(title, subtitle, rows, out_name):
    """rows: lista de linhas; cada linha é lista de (asset_path, dex_no, stage_name)."""
    cols = max(len(r) for r in rows)
    width = MARGIN * 2 + cols * CELL_W + (cols - 1) * COL_GAP
    row_h = SPRITE_BOX + LABEL_H
    height = MARGIN + HEADER_H + COL_HEADER_H + len(rows) * row_h + (len(rows) - 1) * ROW_GAP + MARGIN
    img = Image.new("RGB", (width, height), BG)
    draw = ImageDraw.Draw(img)

    draw.text((MARGIN, MARGIN - 4), title, font=font(38), fill=TITLE_COLOR)
    draw.text((MARGIN, MARGIN + 48), subtitle, font=font(20, bold=False), fill=SUB_COLOR)

    col_y = MARGIN + HEADER_H
    headers = ["Inicial", "Evolução 2", "Final"] if cols == 3 and rows and len(rows[0]) == 3 else [""] * cols
    for c in range(cols):
        cx = MARGIN + c * (CELL_W + COL_GAP) + CELL_W / 2
        if c < len(headers) and headers[c]:
            centered_text(draw, cx, col_y + 4, headers[c], font(22), SUB_COLOR)

    y = col_y + COL_HEADER_H
    for row in rows:
        x = MARGIN
        for asset_path, dex_no, stage_name in row:
            draw.rounded_rectangle([x, y, x + CELL_W - 1, y + row_h - 1], radius=14, fill=PANEL, outline=BORDER, width=2)
            bx = x + (CELL_W - SPRITE_BOX) // 2
            checkerboard(draw, bx, y + 8, SPRITE_BOX, SPRITE_BOX)
            draw.rectangle([bx, y + 8, bx + SPRITE_BOX - 1, y + 8 + SPRITE_BOX - 1], outline=BORDER, width=2)
            sprite = load_sprite(asset_path)
            sx = bx + (SPRITE_BOX - SPRITE_SIZE) // 2
            sy = y + 8 + (SPRITE_BOX - SPRITE_SIZE) // 2
            img.paste(sprite, (sx, sy), sprite)
            # redesenha borda por cima (paste pode cobrir)
            draw.rectangle([bx, y + 8, bx + SPRITE_BOX - 1, y + 8 + SPRITE_BOX - 1], outline=BORDER, width=2)
            fit_centered_text(draw, x + CELL_W / 2, y + SPRITE_BOX + 16, f"#{dex_no:03d} {stage_name}", CELL_W - 16, LABEL_COLOR)
            x += CELL_W + COL_GAP
        y += row_h + ROW_GAP

    out_path = os.path.join(OUT_DIR, out_name)
    img.save(out_path)
    return out_path, img.size


def main():
    with open(DATA_PATH, encoding="utf-8") as f:
        data = json.load(f)

    os.makedirs(OUT_DIR, exist_ok=True)
    by_race = {}
    for e in data["elementals"]:
        by_race.setdefault(e["race"], []).append(e)

    sheets = []
    for race in ["Normal", "Água", "Fogo", "Vento", "Sombra", "Luz"]:
        species = by_race.get(race, [])
        rows = []
        for e in species:
            row = []
            for stage in (1, 2, 3):
                asset = e["stageAssets"][str(stage)]
                row.append((asset, e["id"], e["evolutionLine"][stage - 1]))
            rows.append(row)
        name = race.lower().replace("á", "a")
        out_name = f"season1_{name}.png"
        subtitle = f"{len(species)} linhagens • {len(species) * 3} sprites • Inicial → Evolução 2 → Final"
        path, size = make_sheet(f"Raça {race}", subtitle, rows, out_name)
        sheets.append((race, out_name, subtitle))
        print(f"OK {out_name}: {size[0]}x{size[1]}")

    # Elementais únicos (sem evolução)
    elementals = by_race.get("Elemental", [])
    rows = [[(e["asset"], e["id"], e["stage1"]) for e in elementals]]
    out_name = "season1_elemental.png"
    subtitle = "3 únicos • sem evolução"
    path, size = make_sheet("Elemental — Únicos", subtitle, rows, out_name)
    sheets.append(("Elemental", out_name, subtitle))
    print(f"OK {out_name}: {size[0]}x{size[1]}")

    # index.html para revisão
    sections = "\n".join(
        f"""<section>
  <h2>{race}</h2>
  <p>{subtitle}</p>
  <img src="{fname}" alt="Folha de contato {race}">
</section>"""
        for race, fname, subtitle in sheets
    )
    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>LukeLevel — Folhas de Contato Temporada 1</title>
<style>
  body {{ margin:0; background:#0d0d14; color:#e8eaf2; font-family: monospace; }}
  header {{ padding: 28px 24px 8px; }}
  h1 {{ color:#ffd166; margin:0 0 8px; font-size: 28px; }}
  p {{ color:#9fb0d8; }}
  section {{ padding: 18px 24px 28px; border-top: 1px solid #232946; }}
  h2 {{ color:#ffd166; margin: 0 0 4px; }}
  img {{ max-width: 100%; height: auto; border: 2px solid #39415e; border-radius: 12px; background:#121624; }}
</style>
</head>
<body>
<header>
  <h1>📖 LukeLevel — Temporada 1</h1>
  <p>Folhas de contato por raça: cada linha é uma linhagem (Inicial → Evolução 2 → Final). Os Elementais são únicos e não evoluem.</p>
</header>
{sections}
</body>
</html>
"""
    with open(os.path.join(OUT_DIR, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    print("OK index.html")


if __name__ == "__main__":
    main()
