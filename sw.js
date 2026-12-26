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
  'data/beer/breweries/AU.json': '6970bc9c94b83b05',
  'data/beer/breweries/BE.json': '7df846af733bc63e',
  'data/beer/breweries/CH.json': 'cd380cd6da911939',
  'data/beer/breweries/CZ.json': 'b9f255d590be0c1f',
  'data/beer/breweries/DE.json': 'fb92a200598e9e83',
  'data/beer/breweries/DK.json': '7f2a6c2078217053',
  'data/beer/breweries/EE.json': '6232a266fdb12570',
  'data/beer/breweries/FR.json': '169aab9113eaa6ed',
  'data/beer/breweries/GB.json': 'd5559f966d59c2d2',
  'data/beer/breweries/GR.json': '8e05bcdb60afdb2d',
  'data/beer/breweries/HR.json': '16158f95ddf4f43a',
  'data/beer/breweries/IE.json': 'bb26947dfbcc18e2',
  'data/beer/breweries/IN.json': '41dacfe570e2b81e',
  'data/beer/breweries/IT.json': 'ddee430d4cecf430',
  'data/beer/breweries/JP.json': '781ff6783c6b5e43',
  'data/beer/breweries/LV.json': 'e0fb1cbe60921010',
  'data/beer/breweries/MX.json': 'd7fe1116758eadf0',
  'data/beer/breweries/NL.json': 'a3497b6e15b67e20',
  'data/beer/breweries/NO.json': '25fcebee8a3284cc',
  'data/beer/breweries/PL.json': 'de47db1ae390cb95',
  'data/beer/breweries/SE.json': '8071edfdab4c0caa',
  'data/beer/breweries/US.json': '2589d0ab3eafe9c3',
  'data/beer/breweries/VN.json': '4d085070da7df21b',
  'data/beer/products/AT.json': '56e084249fba061f',
  'data/beer/products/AU.json': 'ea55cf305ff54bc1',
  'data/beer/products/BE.json': '98d7226e40fa7322',
  'data/beer/products/CH.json': '7c985211ea2aa057',
  'data/beer/products/CZ.json': '8bb345a71b34b6d9',
  'data/beer/products/DE.json': 'a397c1c24abf4a86',
  'data/beer/products/DK.json': 'fe550c328a13c442',
  'data/beer/products/EE.json': 'd52718bd87e03399',
  'data/beer/products/FR.json': '00394a5802797b09',
  'data/beer/products/GB.json': '3007d1bda9dbe531',
  'data/beer/products/GR.json': 'cc19e4bf78a0f32c',
  'data/beer/products/HR.json': '64a791450b664fc5',
  'data/beer/products/IE.json': '2d6ff3b0f3f30757',
  'data/beer/products/IN.json': 'cf6d3d31863dab5c',
  'data/beer/products/IT.json': '5bec1d7d925dd1c6',
  'data/beer/products/JP.json': 'ad7a750f0e0b255e',
  'data/beer/products/LV.json': '83b6da03f4ad8a2d',
  'data/beer/products/MX.json': '3356af5d6e7d146d',
  'data/beer/products/NL.json': 'da873e2206c20d50',
  'data/beer/products/NO.json': 'b3f57e2ae260230c',
  'data/beer/products/PL.json': 'f589283e0a2d65e8',
  'data/beer/products/SE.json': 'a68282d1bb880749',
  'data/beer/products/US.json': 'd163802254fe3c16',
  'data/beer/products/VN.json': 'e909143c6e7dfd81',
  'data/beer/styles.json': 'ba0af3cf33905a7c',
  'data/coffee/origins.json': '17615edad82a681a',
  'data/coffee/processes.json': 'c92396e0b9cad30d',
  'data/coffee/products/AU.json': 'e8a4f55f2b2fd734',
  'data/coffee/products/BO.json': 'f6d806915cce106c',
  'data/coffee/products/BR.json': '96b5a018896d55ba',
  'data/coffee/products/CO.json': '8158484d4445151f',
  'data/coffee/products/CR.json': 'fcb44926df020c45',
  'data/coffee/products/EC.json': '3f317d0557613755',
  'data/coffee/products/ET.json': '33e31b6438eb6ec4',
  'data/coffee/products/GT.json': '6a900a18a373bb4f',
  'data/coffee/products/ID.json': '86e66052e83c1e51',
  'data/coffee/products/IN.json': 'c25f042056654215',
  'data/coffee/products/JP.json': '3d8a80ea455d2dcf',
  'data/coffee/products/KE.json': '58941dffd79e04f2',
  'data/coffee/products/LA.json': '727267fc12d10898',
  'data/coffee/products/MW.json': '48416d40bc4adf40',
  'data/coffee/products/MX.json': '8dbd0be48d3ddd57',
  'data/coffee/products/NI.json': 'a1123bedcdde5b88',
  'data/coffee/products/NP.json': '3b0bad83c9f3312e',
  'data/coffee/products/PA.json': '5f34964ed7fa84ed',
  'data/coffee/products/PE.json': 'c69bc426737c81ee',
  'data/coffee/products/PG.json': '77fc77e32dc41940',
  'data/coffee/products/PR.json': 'a1c1ab67e39f821e',
  'data/coffee/products/SH.json': '3d1d77f2d349dff6',
  'data/coffee/products/ST.json': '5f7333bdfff6a90d',
  'data/coffee/products/SV.json': '2df524ad380b9455',
  'data/coffee/products/TZ.json': 'ebb634ac605bc2c4',
  'data/coffee/products/US.json': 'ece2658d597c465e',
  'data/coffee/products/VE.json': 'a313623d2e961491',
  'data/coffee/products/VN.json': '38268b92e9dd887e',
  'data/coffee/products/ZA.json': '4643702f0013d5e6',
  'data/coffee/products/ZM.json': '9a8f1fc98c9da304',
  'data/coffee/varieties.json': '824dc20916c29278',
  'data/coverage.json': 'e20f0fc6f843f5ac',
  'data/sources.json': '48ebffaba62af485',
  'icons/apple-touch-icon.png': '1181aa7628f52172',
  'icons/icon-192.png': 'e90f424cf66d25ff',
  'icons/icon-512.png': 'be2716cb1310d943',
  'index.html': 'cff907d2d0f7bffc',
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
