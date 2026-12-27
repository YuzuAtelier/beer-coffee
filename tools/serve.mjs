// 図鑑を手元のパソコンで見るための表示ツール
//
// 使い方(このフォルダで):  node tools/serve.mjs
//   表示された住所をブラウザで開く。終わるときは Ctrl+C
//   このパソコンの中からだけ見られる(同じWi-Fiのほかの端末からは見えない)

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const PORT = Number(process.env.PORT) || 8017;
const TYPES = { '.html': 'text/html', '.json': 'application/json', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };

http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { rel = '/'; }
  const file = path.join(ROOT, rel.endsWith('/') ? `${rel}index.html` : rel);
  const type = TYPES[path.extname(file)];
  // 図鑑のフォルダの外、隠しフォルダ、決まった種類以外のファイルは見せない
  const inside = path.relative(ROOT, file).split(path.sep);
  if (!type || inside.some((p) => p.startsWith('.')) || !fs.existsSync(file)) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('見つかりません'); }
  res.writeHead(200, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`開く住所:http://localhost:${PORT}/`));
