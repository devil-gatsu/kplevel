// Servidor HTTP local simples para rodar Mundos de Mitos sem instalar pacotes npm.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || "127.0.0.1";
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8", Allow: "GET, HEAD" });
    return res.end("Método não permitido.");
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Endereço inválido.");
  }

  const requested = path.resolve(ROOT, "." + pathname);
  if (requested !== ROOT && !requested.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Acesso negado.");
  }

  let file = requested;
  try {
    if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    const content = fs.readFileSync(file);
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Content-Length": content.length,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-cache",
    });
    if (req.method === "HEAD") return res.end();
    res.end(content);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Arquivo não encontrado.");
  }
});

server.listen(PORT, HOST, () => {
  console.log("\nMundos de Mitos está disponível em:");
  console.log("  http://" + HOST + ":" + PORT);
  console.log("\nMantenha esta janela aberta enquanto joga. Para encerrar, pressione Ctrl+C.\n");
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error("A porta " + PORT + " já está em uso. Feche outro servidor ou escolha outra porta.");
  } else {
    console.error("Não foi possível iniciar o servidor:", error.message);
  }
  process.exitCode = 1;
});
