// オフライン用の一覧(sw.js の FILES)を、今のファイルに合わせて書き直すツール
//
// 使い方(このフォルダで):  node tools/offline.mjs
//   画面、アイコン、図鑑データのどれかを変えたら、公開する前に実行する。
//   忘れると、一度開いた端末に新しい内容が届かない(node tools/validate.mjs がエラーで知らせる)

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FIXED = ['index.html', 'manifest.webmanifest', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'data/coverage.json', 'data/sources.json', 'data/photos.json'];
const BLOCK = /const FILES = \{\n([\s\S]*?)\};/;

// 今のファイルから作った一覧
export function makeList(root) {
  const read = (f) => fs.readFileSync(path.join(root, f));
  const names = [...FIXED, ...JSON.parse(read('data/coverage.json')).files, ...JSON.parse(read('data/photos.json')).map((p) => p.file)].sort();
  let bytes = 0;
  const lines = names.map((f) => {
    const body = read(f);
    // Gitに入れると改行の形が変わり、番号が合わなくなる
    if (!/\.(png|webp)$/.test(f) && body.includes('\r')) throw new Error(`${f} の改行がWindowsの形(CRLF)になっている。LFに直す`);
    bytes += body.length;
    return `  '${f}': '${crypto.createHash('sha256').update(body).digest('hex').slice(0, 16)}',\n`;
  });
  return { text: lines.join(''), lines, bytes };
}
// sw.js に書いてある一覧
export const readList = (root) => fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(BLOCK)?.[1] ?? null;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
  const now = makeList(root), before = readList(root);
  if (before === null) throw new Error('sw.js の中に FILES の一覧が見つからない');
  const changed = now.lines.filter((l) => !before.includes(l)).map((l) => l.split("'")[1]);
  if (now.text === before) console.log('変わったファイルはありません。sw.js はそのままです。');
  else {
    const file = path.join(root, 'sw.js');
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(BLOCK, () => `const FILES = {\n${now.text}};`));
    console.log(`sw.js の一覧を書き直しました。変わったもの:${changed.length ? changed.join('、') : 'なし(一覧から外れたファイルだけ)'}`);
  }
  console.log(`端末に保存するファイル:${now.lines.length}個、合わせて ${Math.round(now.bytes / 1024)}KB`);
}
