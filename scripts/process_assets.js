// Processa os sprites gerados por IA: remove o fundo (chroma-key) e reduz para
// um tamanho pixel-art (64x64) via nearest-neighbor, preservando cantos nítidos.
// Resultado: PNGs RGBA salvos em assets/ prontos para o Phaser.
const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");

const SRC = path.join(__dirname, "..", "assets_raw");
const DST = path.join(__dirname, "..", "assets");
const TARGET = 64; // tamanho final em pixels
const THRESHOLD = 60; // tolerância de cor para considerar "fundo"

function dist(a, b) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
}

function processFile(name) {
  const srcPath = path.join(SRC, name);
  const png = PNG.sync.read(fs.readFileSync(srcPath));
  const { width, height, data } = png;

  // Cor de fundo = moda dos pixels da borda (mais robusto que só o canto).
  const border = {};
  const borderList = [];
  const pushBorder = (px, py) => {
    const i = (py * width + px) * 4;
    const key = `${data[i]},${data[i + 1]},${data[i + 2]}`;
    border[key] = (border[key] || 0) + 1;
    borderList.push([data[i], data[i + 1], data[i + 2]]);
  };
  for (let x = 0; x < width; x++) { pushBorder(x, 0); pushBorder(x, height - 1); }
  for (let y = 0; y < height; y++) { pushBorder(0, y); pushBorder(width - 1, y); }
  let bestKey = null, bestCount = -1;
  for (const k in border) if (border[k] > bestCount) { bestCount = border[k]; bestKey = k; }
  const bg = bestKey.split(",").map(Number);

  // Passo de amostragem para reduzir width x height -> TARGET x TARGET.
  const sx = width / TARGET;
  const sy = height / TARGET;

  const out = new PNG({ width: TARGET, height: TARGET });
  let removed = 0;

  for (let y = 0; y < TARGET; y++) {
    for (let x = 0; x < TARGET; x++) {
      // amostra o centro do bloco de origem
      const ox = Math.min(width - 1, Math.floor((x + 0.5) * sx));
      const oy = Math.min(height - 1, Math.floor((y + 0.5) * sy));
      const i = (oy * width + ox) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];

      const oi = (y * TARGET + x) * 4;
      out.data[oi] = r;
      out.data[oi + 1] = g;
      out.data[oi + 2] = b;

      if (dist([r, g, b], bg) <= THRESHOLD) {
        out.data[oi + 3] = 0; // transparente
        removed++;
      } else {
        out.data[oi + 3] = 255;
      }
    }
  }

  const dstPath = path.join(DST, name);
  fs.writeFileSync(dstPath, PNG.sync.write(out));
  console.log(
    `${name.padEnd(20)} ${width}x${height} -> ${TARGET}x${TARGET}  bg=(${bg.join(",")})  px_removidos=${removed}/${TARGET * TARGET}`
  );
}

const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".png"));
for (const f of files) processFile(f);
console.log("Pronto. Sprites processados em assets/");
