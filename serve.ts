// Tiny static server for local play. Run: node serve.ts [port]
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root: string = dirname(fileURLToPath(import.meta.url));
const port: number = Number(process.argv[2] || 8077);
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".png": "image/png",
  ".md": "text/markdown; charset=utf-8", ".svg": "image/svg+xml",
};

createServer((req, res) => {
  let urlPath: string = decodeURIComponent((req.url || "/").split("?")[0]);
  if (urlPath === "/") urlPath = "/game/index.html";
  if (urlPath.endsWith("/")) urlPath += "index.html";
  const file: string = normalize(join(root, urlPath));
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
}).listen(port, () => console.log(`Sunset Kart GP at http://localhost:${port}/game/`));
