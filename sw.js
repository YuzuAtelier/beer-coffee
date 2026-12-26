'use strict';
// 図鑑のファイル一式を端末の中に保存し、電波がなくても開けるようにする(Service Worker)
//
// FILES は「ファイル名: 中身から計算した番号」の一覧。node tools/offline.mjs が書き直すので、手では直さない。
// 一覧が変わると、ブラウザが新しい版として取り込む。中身が番号と合うものだけを保存するため、新旧が混ざらない。
//
// 保存場所は、ブラウザの「キャッシュ」ではなく IndexedDB にしている。GitHub Pages では同じ人のアプリが
// 同じ場所を分け合い、ほかのアプリが更新のときにキャッシュを全部消すことがあるため。
// お気に入りと記録(beer-coffee-zukan)とは、別の入れ物にしてある。
const FILES = {
  'data/beer/breweries/AT.json': '98df09230b540f51',
  'data/beer/breweries/BE.json': '7df846af733bc63e',
  'data/beer/breweries/CZ.json': 'b9f255d590be0c1f',
  'data/beer/breweries/DE.json': '2862d3d0515cbbf0',
  'data/beer/breweries/DK.json': '7f2a6c2078217053',
  'data/beer/breweries/GB.json': 'aa63d680ca01c1a5',
  'data/beer/breweries/GR.json': '8e05bcdb60afdb2d',
  'data/beer/breweries/JP.json': '354f80467f8c1f1e',
  'data/beer/breweries/LV.json': 'e0fb1cbe60921010',
  'data/beer/breweries/NO.json': 'eb393396e34ecb1d',
  'data/beer/breweries/US.json': '37517e5f3dc66819',
  'data/beer/products/AT.json': '56e084249fba061f',
  'data/beer/products/BE.json': '98d7226e40fa7322',
  'data/beer/products/CZ.json': '8bb345a71b34b6d9',
  'data/beer/products/DE.json': 'c9ee2fe10eab32fc',
  'data/beer/products/DK.json': 'fe550c328a13c442',
  'data/beer/products/GB.json': '42565ee45c420183',
  'data/beer/products/GR.json': 'cc19e4bf78a0f32c',
  'data/beer/products/JP.json': 'f0a91a3928a239f6',
  'data/beer/products/LV.json': '83b6da03f4ad8a2d',
  'data/beer/products/NO.json': 'ae86ab23d65a7ecc',
  'data/beer/products/US.json': '37517e5f3dc66819',
  'data/beer/styles.json': 'b2aa7cdb47a78c88',
  'data/coffee/origins.json': '6c4fe7a861ad03d8',
  'data/coffee/processes.json': 'c92396e0b9cad30d',
  'data/coffee/varieties.json': '7e9532aa7cca496c',
  'data/coverage.json': 'ef060bf18add99e7',
  'data/sources.json': 'a2bf4ba78e8988de',
  'icons/apple-touch-icon.png': '1181aa7628f52172',
  'icons/icon-192.png': 'e90f424cf66d25ff',
  'icons/icon-512.png': 'be2716cb1310d943',
  'index.html': '8ddfa032a229c263',
  'manifest.webmanifest': '214393b1c5a65f4b',
};

const ROOT = new URL('./', self.location.href);
const TYPES = { html: 'text/html; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png' };

// ───────── 保存場所 ─────────
let conn = null; // 開いた(開いている途中の)接続。同時に頼まれても、開くのは1回だけにする
const openDb = () => (conn = new Promise((ok, ng) => {
  const r = indexedDB.open('beer-coffee-zukan-files', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'hash' }); // { hash, body }
  r.onsuccess = () => { const db = r.result; db.onclose = db.onversionchange = () => { db.close(); conn = null; }; ok(db); };
  r.onerror = () => { conn = null; ng(r.error); };
}));
async function store(mode, work) {
  const run = (db) => new Promise((ok, ng) => {
    const t = db.transaction('files', mode), r = work(t.objectStore('files'));
    t.oncomplete = () => ok(r?.result); t.onabort = () => ng(t.error);
  });
  try { return await run(await (conn ?? openDb())); }
  catch (e) { if (e?.name !== 'InvalidStateError') throw e; return run(await openDb()); } // 休んでいる間に接続が切れたときは、つなぎ直す
}
const savedHashes = async () => new Set(await store('readonly', (s) => s.getAllKeys()));

// ───────── 取り込み ─────────
const hashOf = async (body) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', body))].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
async function download(name, hash) {
  for (const cache of ['no-cache', 'reload']) {
    const res = await fetch(new URL(name, ROOT), { cache });
    if (!res.ok) throw new Error(`${name} を取り込めません(${res.status})`);
    const body = await res.arrayBuffer();
    if (await hashOf(body) === hash) return store('readwrite', (s) => s.put({ hash, body }));
  }
  throw new Error(`${name} の中身が一覧と合いません`);
}
// まだ保存していないファイルだけを取り込む(6つずつ同時に)
async function fill() {
  const have = await savedHashes(), todo = Object.entries(FILES).filter(([, hash]) => !have.has(hash));
  await Promise.all(Array.from({ length: 6 }, async () => { for (let f; (f = todo.pop());) await download(...f); }));
}
async function status() {
  const have = await savedHashes(), all = Object.values(FILES);
  return { have: all.filter((h) => have.has(h)).length, total: all.length };
}

self.addEventListener('install', (e) => e.waitUntil(fill())); // 全部そろったときだけ、新しい版として待つ
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const used = new Set(Object.values(FILES)), old = [...await savedHashes()].filter((h) => !used.has(h));
  if (old.length) await store('readwrite', (s) => { for (const h of old) s.delete(h); });
  await self.clients.claim();
})()));

// ───────── 画面からの問い合わせ ─────────
self.addEventListener('message', (e) => {
  if (e.data?.type === 'activate') self.skipWaiting(); // 利用者が「更新する」を押したとき
  if (e.data?.type === 'check') e.waitUntil(fill().catch(() => {}).then(status).then((s) => e.ports[0]?.postMessage(s), () => e.ports[0]?.postMessage(null)));
});

// ───────── ファイルの受け渡し ─────────
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  const name = url.pathname.slice(ROOT.pathname.length) || 'index.html';
  if (Object.hasOwn(FILES, name)) e.respondWith(answer(name, e.request));
});
async function answer(name, request) {
  let saved = null;
  try { saved = await store('readonly', (s) => s.get(FILES[name])); } catch (err) { console.warn('保存したファイルを読めませんでした', err); }
  return saved ? new Response(saved.body, { headers: { 'content-type': TYPES[name.split('.').pop()] ?? 'application/octet-stream' } }) : fetch(request);
}
