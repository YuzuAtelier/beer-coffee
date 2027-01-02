// 図鑑データの点検ツール
//
// 使い方(このフォルダで):  node tools/validate.mjs
//   エラー:直すまで公開しない(終了コード 1)
//   注意  :目で見て判断する
//
// データの形の決まりは、下の SCHEMA にまとめてある。考え方は docs/REQUIREMENTS.md の4章と9章。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeList, readList } from './offline.mjs';

const ROOT = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const TODAY = new Date().toLocaleDateString('sv-SE'); // 端末の日付を YYYY-MM-DD で

// ───────── データの形 ─────────
// 書き方:項目名: [種類, 追加の条件]。must は「不明(null)を許さない」という意味。
const must = true;
const range = (lo, hi, extra = {}) => ['range', { lo, hi, ...extra }];
const oneOf = (values, extra = {}) => ['oneOf', { values, ...extra }];
const ref = (to, extra = {}) => ['ref', { to, ...extra }];
const refs = (to) => ['refs', { to }];

const COMMON_HEAD = {
  id: ['id', { must }],
  nameJa: ['text', { must }],
  nameOriginal: ['text', { must }],
  aliases: ['texts', {}], // 検索用の別名、表記ゆれ
};
const COMMON_TAIL = {
  sources: ['sources', { must }],
  confidence: oneOf(['verified', 'needs_check'], { must }),
  updatedAt: ['date', { must }],
};
const shape = (fields) => ({ ...COMMON_HEAD, ...fields, ...COMMON_TAIL });

const SCHEMA = {
  style: shape({
    kind: oneOf(['style', 'term'], { must }), // term は用語や区分
    family: oneOf(['ale', 'lager', 'wild', 'mixed', 'other']), // 大分類
    originCountries: ['countries', {}],
    originJa: ['text', {}],
    abv: range(0, 70),
    ibu: range(0, 200),
    color: range(0, 200, { units: ['SRM', 'EBC'] }),
    aromaJa: ['text', {}],
    tasteJa: ['text', {}],
    mouthfeelJa: ['text', {}],
    historyJa: ['text', {}],
    pairingJa: ['texts', {}],
  }),
  brewery: shape({
    country: ['country', { must }],
    regionJa: ['text', {}],
    type: oneOf(['major', 'craft']),
    foundedYear: ['int', { lo: 700, hi: Number(TODAY.slice(0, 4)) }],
    officialUrl: ['url', {}],
    descriptionJa: ['text', {}],
  }),
  beer: shape({
    breweryId: ref('brewery', { must }),
    styleId: ref('style'),
    abv: ['abvPoint', { lo: 0, hi: 70 }],
    ingredients: ['ingredients', {}], // わかるときだけ書く(OPTIONAL)
    flavor: ['flavor', { keys: ['bitter', 'sweet', 'sour', 'body', 'aroma'] }],
    descriptionJa: ['text', {}],
    availability: oneOf(['year_round', 'seasonal', 'discontinued', 'unknown'], { must }),
  }),
  origin: shape({
    kind: oneOf(['country', 'region'], { must }),
    country: ['country', { must }],
    altitudeM: range(0, 4000),
    harvest: ['harvest', {}], // [{ "from": 10, "to": 2, "noteJa": null }] 年をまたいでよい
    varietyIds: refs('variety'),
    processIds: refs('process'),
    gradingJa: ['text', {}],
    flavorJa: ['text', {}],
    historyJa: ['text', {}],
  }),
  variety: shape({
    kind: oneOf(['species', 'variety', 'group'], { must }), // group は系統の総称
    speciesId: ref('variety', { kind: 'species' }),
    parentIds: refs('variety'),
    lineageJa: ['text', {}],
    originCountries: ['countries', {}],
    originJa: ['text', {}],
    flavorJa: ['text', {}],
    historyJa: ['text', {}],
  }),
  process: shape({
    stepsJa: ['text', {}],
    effectJa: ['text', {}],
  }),
  coffee: shape({
    country: ['country', { must }],
    originIds: refs('origin'),
    altitudeM: range(0, 4000),
    varietyIds: refs('variety'),
    processIds: refs('process'),
    gradeJa: ['text', {}],
    flavor: ['flavor', { keys: ['acidity', 'bitter', 'sweet', 'body', 'aroma'] }],
    roast: ['roast', { values: ['light', 'medium', 'medium_dark', 'dark'] }],
    foundedYear: ['int', { lo: 1500, hi: Number(TODAY.slice(0, 4)) }],
    officialUrl: ['url', {}],
    descriptionJa: ['text', {}],
  }),
};

// ファイルの置き場所と、入れてよいデータの種類
const FILES = [
  { type: 'style', re: /^data\/beer\/styles\.json$/ },
  { type: 'brewery', re: /^data\/beer\/breweries\/([A-Z]{2})\.json$/ },
  { type: 'beer', re: /^data\/beer\/products\/([A-Z]{2})\.json$/ },
  { type: 'origin', re: /^data\/coffee\/origins\.json$/ },
  { type: 'variety', re: /^data\/coffee\/varieties\.json$/ },
  { type: 'process', re: /^data\/coffee\/processes\.json$/ },
  { type: 'coffee', re: /^data\/coffee\/products\/([A-Z]{2})\.json$/ },
];
const REQUIRED_FILES = ['data/photos.json', 'data/beer/styles.json', 'data/coffee/origins.json', 'data/coffee/varieties.json', 'data/coffee/processes.json'];
const ID_RE = {
  style: /^style-[a-z0-9-]+$/, brewery: /^brewery-[a-z]{2}-[a-z0-9-]+$/, beer: /^beer-[a-z]{2}-[a-z0-9-]+$/,
  origin: /^origin-[a-z]{2}(-[a-z0-9-]+)?$/, variety: /^(variety|species)-[a-z0-9-]+$/, process: /^process-[a-z0-9-]+$/,
  coffee: /^coffee-[a-z]{2}-[a-z0-9-]+$/,
};
// 対象一覧(coverage.json)の分野と、図鑑データの対応
const CATEGORIES = {
  'beer.styles': { type: 'style', has: () => true },
  'beer.products': { type: 'beer', has: () => true, byCountry: true },
  'coffee.countries': { type: 'origin', has: (x) => x.kind === 'country', byCountry: true },
  'coffee.regions': { type: 'origin', has: (x) => x.kind === 'region', byCountry: true },
  'coffee.varieties': { type: 'variety', has: () => true },
  'coffee.processes': { type: 'process', has: () => true },
  'coffee.products': { type: 'coffee', has: () => true, byCountry: true },
};
const NO_EVIDENCE_NEEDED = new Set(['id', 'kind', 'aliases', 'sources', 'confidence', 'updatedAt']);
const OPTIONAL = ['ingredients']; // 不明なら、項目ごと書かなくてよい
const LIST_TYPES = new Set(['texts', 'countries', 'refs', 'harvest', 'roast']);
const LEVELS = ['original', 'secondary', 'wikidata', 'check_only'];
const STATUS = { verified: '登録済み', needs_check: '要確認', unconfirmed: '未確認' };

// ───────── 道具 ─────────
const errors = [], warnings = [];
const err = (where, msg) => errors.push(`${where}:${msg}`);
const warn = (where, msg) => warnings.push(`${where}:${msg}`);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isUrl = (v) => { try { return /^https?:$/.test(new URL(v).protocol); } catch { return false; } };
const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
const regionNames = new Intl.DisplayNames(['ja'], { type: 'region', fallback: 'none' });
const isCountry = (v) => typeof v === 'string' && /^[A-Z]{2}$/.test(v) && v !== 'ZZ' && regionNames.of(v) !== undefined;
const isEmpty = (v) => v === null || v === 'unknown' || (Array.isArray(v) && v.length === 0);
// 同じ名前かを見るための形。strict は大文字小文字と全角半角だけ、loose は記号、長音、アクセント記号の違いも無視する
const strict = (s) => s.normalize('NFKC').trim().toLowerCase();
const loose = (s) => strict(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[\s・·ー\-‐–—_.,'’&/()]/g, '');

function readJson(rel) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) { err(rel, 'ファイルがない'); return null; }
  try { return JSON.parse(fs.readFileSync(full, 'utf8')); } catch (e) { err(rel, `JSONとして読めない(${e.message})`); return null; }
}
function listJson(dir) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? listJson(`${dir}/${d.name}`) : [`${dir}/${d.name}`])).sort();
}
// 決まった項目が過不足なくあるか
function checkKeys(where, obj, keys, optional = []) {
  for (const k of keys) if (!(k in obj)) err(where, `項目「${k}」がない(不明なら null と書く)`);
  for (const k of Object.keys(obj)) if (!keys.includes(k) && !optional.includes(k)) err(where, `決まりにない項目「${k}」`);
}

// 一覧から、形の違うものを報告して除く(点検を最後まで続けるため)
function objects(where, list, label) {
  if (!Array.isArray(list)) { err(where, `${label}が一覧([ ])になっていない`); return []; }
  return list.filter((x, i) => isObj(x) || (err(where, `${label}の${i + 1}番目の形が違う`), false));
}

// ───────── 1. 情報源の一覧 ─────────
function checkSourceList(list) {
  const map = new Map();
  if (!Array.isArray(list)) { if (list !== null) err('data/sources.json', '一覧([ ])になっていない'); return map; }
  const keys = ['id', 'nameJa', 'url', 'license', 'licenseUrl', 'usage', 'allowedIn', 'needsName', 'scopeJa', 'noticeJa', 'checkedAt'];
  list.forEach((s, i) => {
    const w = `data/sources.json ${s?.id ?? `${i + 1}番目`}`;
    if (!isObj(s)) return err(w, '形が違う');
    checkKeys(w, s, keys);
    for (const k of ['id', 'nameJa', 'license', 'scopeJa', 'noticeJa']) if (!isText(s[k])) err(w, `「${k}」が空`);
    for (const k of ['url', 'licenseUrl']) if (s[k] !== null && !isUrl(s[k])) err(w, `「${k}」がURLではない`);
    if (!['data', 'photo', 'facts', 'lead', 'check'].includes(s.usage)) err(w, `「usage」の値が違う(${s.usage})`);
    if (s.license !== 'facts-only' && (s.url === null || s.licenseUrl === null)) err(w, 'リンクかライセンスのリンクがない');
    if (s.allowedIn !== null && !(Array.isArray(s.allowedIn) && s.allowedIn.every(isText))) err(w, '「allowedIn」は null か、場所の一覧にする');
    if (typeof s.needsName !== 'boolean') err(w, '「needsName」は true か false にする');
    if (!isDate(s.checkedAt) || s.checkedAt > TODAY) err(w, '確認日がおかしい');
    if (map.has(s.id)) err(w, '識別名が重複');
    map.set(s.id, s);
  });
  return map;
}

// ───────── 2. 1件ごとの点検 ─────────
function checkValue(w, key, v, [type, o], links) {
  const bad = (msg) => err(w, `「${key}」${msg}`);
  if (v === null) { if (LIST_TYPES.has(type)) bad('は一覧なので、不明でも [ ] と書く'); else if (o.must) bad('は空にできない'); return; }
  const num = (n, label) => {
    if (typeof n !== 'number' || !Number.isFinite(n)) { bad(`${label}が数字ではない`); return false; }
    if (n < o.lo || n > o.hi) { bad(`${label}が範囲外(${n}。${o.lo}〜${o.hi})`); return false; }
    return true;
  };
  const list = (check, msg) => {
    if (!Array.isArray(v)) return bad('は一覧([ ])にする');
    if (new Set(v.map((x) => JSON.stringify(x))).size !== v.length) bad('に同じ値が2回ある');
    v.forEach((x) => { if (!check(x)) bad(`${msg}(${JSON.stringify(x)})`); });
  };
  switch (type) {
    case 'text': if (!isText(v)) bad('が空の文字'); else if (v !== v.trim()) bad('の前後に空白がある'); break;
    case 'texts': list(isText, 'に空の文字がある'); break;
    case 'id': case 'sources': break; // 別の所で見る
    case 'oneOf': if (!o.values.includes(v)) bad(`の値が違う(${JSON.stringify(v)}。使えるのは ${o.values.join(' / ')})`); break;
    case 'date': if (!isDate(v)) bad('が日付(YYYY-MM-DD)ではない'); else if (v > TODAY) bad('が未来の日付'); break;
    case 'country': if (!isCountry(v)) bad(`が2文字の国コードではない(${JSON.stringify(v)})`); break;
    case 'countries': list(isCountry, 'に国コードではない値がある'); break;
    case 'url': if (!isUrl(v)) bad('がURLではない'); break;
    case 'int': if (!Number.isInteger(v)) bad('が整数ではない'); else num(v, ''); break;
    case 'range': {
      if (!isObj(v)) return bad('は { "min": …, "max": … } の形にする');
      const keys = ['min', 'max', ...(o.units ? ['unit'] : [])];
      checkKeys(`${w}「${key}」`, v, keys);
      if (o.units && !o.units.includes(v.unit)) bad(`の単位が違う(${o.units.join(' / ')})`);
      if (v.min === null && v.max === null) return bad('は最小も最大も不明なら、全体を null にする');
      const a = v.min === null || num(v.min, 'の最小'), b = v.max === null || num(v.max, 'の最大');
      if (a && b && v.min !== null && v.max !== null && v.min > v.max) bad(`の最小と最大が逆(${v.min}〜${v.max})`);
      break;
    }
    case 'abvPoint':
      if (!isObj(v)) return bad('は { "value": …, "market": …, "checkedAt": … } の形にする');
      checkKeys(`${w}「${key}」`, v, ['value', 'market', 'checkedAt']);
      num(v.value, '');
      if (v.market !== null && !isCountry(v.market)) bad('の market が国コードではない');
      if (!isDate(v.checkedAt) || v.checkedAt > TODAY) bad('の確認日がおかしい');
      break;
    case 'ingredients': // basis は、label が表示の全文、partial が造り手の発表にある主な原料だけ、photo が商品の写真に写ったラベルから読んだもの、shop が店の商品ページの表示(売られている国がわからなければ market は null)。asOf は古い発表から取ったときの年月
      if (!isObj(v)) return bad('は { "itemsJa": […], "basis": …, "asOf": …, "market": …, "checkedAt": … } の形にする');
      checkKeys(`${w}「${key}」`, v, ['itemsJa', 'basis', 'asOf', 'market', 'checkedAt']);
      if (!Array.isArray(v.itemsJa) || v.itemsJa.length === 0 || !v.itemsJa.every((x) => isText(x) && x === x.trim())) bad('の itemsJa は、空でない文字の一覧にする');
      else if (new Set(v.itemsJa).size !== v.itemsJa.length) bad('に同じ原材料が2回ある');
      if (!['label', 'partial', 'photo', 'shop'].includes(v.basis)) bad('の basis は label か partial か photo か shop にする');
      if (v.asOf !== null && !(/^\d{4}-(0[1-9]|1[0-2])$/.test(v.asOf) && v.asOf <= TODAY.slice(0, 7))) bad('の asOf は年月(YYYY-MM)か null にする');
      if (!isCountry(v.market) && !(v.market === null && v.basis === 'photo')) bad('の market が国コードではない');
      if (!isDate(v.checkedAt) || v.checkedAt > TODAY) bad('の確認日がおかしい');
      break;
    case 'flavor':
      if (!isObj(v)) return bad('の形が違う');
      checkKeys(`${w}「${key}」`, v, o.keys);
      for (const k of o.keys) if (v[k] != null && !(Number.isInteger(v[k]) && v[k] >= 1 && v[k] <= 5)) bad(`の ${k} は1〜5の整数か null にする`);
      if (o.keys.every((k) => v[k] == null)) bad('はすべて不明なら、全体を null にする');
      break;
    case 'harvest':
      list((x) => isObj(x) && [x.from, x.to].every((m) => Number.isInteger(m) && m >= 1 && m <= 12) && (x.noteJa === null || isText(x.noteJa)) && Object.keys(x).length === 3, 'は { "from": 月, "to": 月, "noteJa": 文字か null } の一覧にする');
      break;
    case 'roast': list((x) => o.values.includes(x), 'の値が違う'); break;
    case 'ref': links.push({ w, key, id: v, o }); break;
    case 'refs': list(isText, 'に空の値がある'); if (Array.isArray(v)) v.forEach((id) => links.push({ w, key, id, o })); break;
    default: throw new Error(`点検ツールの誤り:知らない種類 ${type}`);
  }
}

const OFF_PAGE = /^https:\/\/world\.openfoodfacts\.org\/product\/\d{8,14}$/;
const LABEL_PAGE = { 'off-label': OFF_PAGE, 'commons-label': /^https:\/\/commons\.wikimedia\.org\/wiki\/File:\S+$/ }; // 写真のラベルを読んだときの、元の写真のページ
const SHOP_PAGE = { cainz: /^https:\/\/www\.cainz\.com\/g\/\d{8,14}\.html$/ }; // 店の商品ページ。原材料の根拠にだけ使う
const LABEL_FIELDS = ['ingredients', 'abv', 'descriptionJa'];
function checkItemSources(w, item, schema, file, srcMap, usedSources) {
  if (!Array.isArray(item.sources)) return err(w, '「sources」は一覧([ ])にする');
  const covered = new Set(), solid = new Set(); // solid は、Wikidataと報道のほかに根拠がある項目
  let nonWikidata = false;
  item.sources.forEach((s, i) => {
    const sw = `${w} 出典${i + 1}`;
    if (!isObj(s)) return err(sw, '形が違う');
    checkKeys(sw, s, ['sourceId', 'url', 'fields', 'checkedAt'], ['name']);
    const def = srcMap.get(s.sourceId);
    if (!def) return err(sw, `情報源「${s.sourceId}」が data/sources.json にない`);
    usedSources.add(s.sourceId);
    if (def.usage === 'photo') err(sw, `「${def.nameJa}」は写真だけに使う決まり。データの根拠にできない`);
    if (def.usage === 'check') err(sw, `「${def.nameJa}」は照合だけに使う決まり。データの根拠にできない`);
    else if (def.allowedIn && !def.allowedIn.some((p) => file.startsWith(p))) err(sw, `「${def.nameJa}」のデータは、このファイルに入れられない(${def.allowedIn.join('、')} だけ)`);
    if (def.needsName && !isText(s.name)) err(sw, 'サイト名や資料名(name)がない');
    if (!isUrl(s.url)) err(sw, 'URLがない、または形が違う');
    if (!isDate(s.checkedAt) || s.checkedAt > TODAY) err(sw, '確認日がおかしい');
    if (!Array.isArray(s.fields) || s.fields.length === 0) return err(sw, 'どの項目の根拠か(fields)が書かれていない');
    for (const f of s.fields) {
      if (!(f in schema) || NO_EVIDENCE_NEEDED.has(f)) err(sw, `fields の「${f}」は根拠を付ける項目ではない`);
      else { covered.add(f); if (isEmpty(item[f] ?? null)) warn(sw, `「${f}」の根拠とあるが、値は不明のまま`); }
    }
    if (LABEL_PAGE[s.sourceId] && !(s.fields.every((f) => LABEL_FIELDS.includes(f)) && LABEL_PAGE[s.sourceId].test(s.url))) err(sw, '写真のラベルは、原材料、度数と、その説明の根拠にだけ使う。URLは写真のページにする');
    if (s.sourceId === 'off-label' && s.fields.includes('ingredients') && item.ingredients?.basis !== 'photo') err(sw, '写真のラベルから読んだ原材料は、basis を photo にする');
    if (SHOP_PAGE[s.sourceId] && !(s.fields.length === 1 && s.fields[0] === 'ingredients' && item.ingredients?.basis === 'shop' && SHOP_PAGE[s.sourceId].test(s.url))) err(sw, '店の商品ページは、原材料の根拠にだけ使い、basis を shop にする。URLは商品のページにする');
    if (s.sourceId !== 'wikidata' && (def.usage === 'data' || def.usage === 'facts')) { nonWikidata = true; s.fields.forEach((f) => solid.add(f)); }
  });
  if (item.ingredients?.basis === 'photo' && item.sources.filter((s) => s?.sourceId === 'off-label' && s.fields?.includes('ingredients')).length !== 1) err(w, '写真から読んだ原材料に、その写真の商品のページ(off-label)がない');
  if (item.ingredients?.basis === 'shop' && item.sources.filter((s) => SHOP_PAGE[s?.sourceId] && s.fields?.includes('ingredients')).length !== 1) err(w, '店の表示から取った原材料に、その商品のページがない');
  const verified = item.confidence === 'verified';
  if (verified && item.sources.length === 0) err(w, '「確認済み」なのに出典がない');
  else if (verified && !nonWikidata) err(w, '「確認済み」なのに、根拠がWikidataか報道だけ');
  if (verified && nonWikidata) for (const k of covered) if (k !== 'nameJa' && !solid.has(k)) err(w, `「確認済み」なのに、「${k}」の根拠がWikidataか報道だけ`);
  for (const k of Object.keys(schema)) {
    if (NO_EVIDENCE_NEEDED.has(k) || covered.has(k) || !(k in item) || isEmpty(item[k])) continue;
    if (k === 'nameJa') { provisionalNames.push(w); continue; } // 出典のない日本語名は「仮の読み」として数える
    (verified ? err : warn)(w, `「${k}」に値があるのに、どの出典の fields にもない`);
  }
}
const provisionalNames = [];

// ───────── 3. 読み込みと点検 ─────────
const srcMap = checkSourceList(readJson('data/sources.json'));
const coverage = readJson('data/coverage.json');
const allFiles = listJson('data');
const items = new Map(); // id → { item, type, file }
const byType = Object.fromEntries(Object.keys(SCHEMA).map((t) => [t, []]));
const links = [], usedSources = new Set(), dataFiles = [];

for (const f of REQUIRED_FILES) if (!allFiles.includes(f)) err(f, 'ファイルがない');
for (const file of allFiles) {
  if (['data/sources.json', 'data/coverage.json', 'data/photos.json'].includes(file)) continue;
  const def = FILES.find((d) => d.re.test(file));
  if (!def) { err(file, '決まりにない場所か名前のファイル'); continue; }
  dataFiles.push(file);
  const list = readJson(file);
  if (list === null) continue;
  if (!Array.isArray(list)) { err(file, '一覧([ ])になっていない'); continue; }
  const cc = file.match(def.re)[1] ?? null, schema = SCHEMA[def.type];
  list.forEach((item, i) => {
    const w = `${file} ${item?.id ?? `${i + 1}番目`}`;
    if (!isObj(item)) return err(w, '形が違う');
    checkKeys(w, item, Object.keys(schema).filter((k) => !OPTIONAL.includes(k)), OPTIONAL.filter((k) => k in schema));
    for (const [k, rule] of Object.entries(schema)) if (k in item) checkValue(w, k, item[k], rule, links);
    if (!isText(item.id) || !ID_RE[def.type].test(item.id)) err(w, `識別名の形が違う(${def.type} の決まり:${ID_RE[def.type].source})`);
    if (items.has(item.id)) err(w, `識別名が重複(${items.get(item.id).file} にもある)`);
    else items.set(item.id, { item, type: def.type, file });
    byType[def.type].push({ item, w, cc });
    checkItemSources(w, item, schema, file, srcMap, usedSources);
    if (cc && 'country' in schema && item.country !== cc) err(w, `国コード(${item.country})がファイル名(${cc})と違う`);
    const idCc = /^(brewery|beer|origin|coffee)-([a-z]{2})(-|$)/.exec(item.id ?? '')?.[2]?.toUpperCase();
    if (idCc && 'country' in schema && item.country !== idCc) err(w, `国コード(${item.country})が識別名(${idCc})と違う`);
    if (def.type === 'origin' && item.kind === 'country' && !/^origin-[a-z]{2}$/.test(item.id)) err(w, '国の識別名は origin-国コード にする');
    if (def.type === 'variety' && (item.kind === 'species') !== String(item.id).startsWith('species-')) err(w, '種の識別名は species- 、それ以外は variety- で始める');
    const mail = JSON.stringify(item).match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
    if (mail) err(w, 'メールアドレスらしい文字がある(個人情報は入れない)');
  });
}

// つながり先
for (const { w, key, id, o } of links) {
  const t = items.get(id);
  if (!t) err(w, `「${key}」のつながり先「${id}」がない`);
  else if (t.type !== o.to) err(w, `「${key}」のつながり先「${id}」の種類が違う`);
  else if (o.kind && t.item.kind !== o.kind) err(w, `「${key}」のつながり先「${id}」は ${o.kind} ではない`);
  if (w.endsWith(` ${id}`)) err(w, `「${key}」が自分自身につながっている`);
}
for (const { item, w, cc } of byType.beer) {
  const b = items.get(item.breweryId);
  if (b?.type === 'brewery' && b.item.country !== cc) err(w, `醸造所の国(${b.item.country})がファイル名(${cc})と違う`);
}

// 二重登録:同じ範囲(銘柄は醸造所ごと、産地と豆は国ごと)で、同じ名前がないか
const scopeOf = { beer: (x) => x.breweryId, brewery: (x) => x.country, origin: (x) => `${x.country}/${x.kind}`, coffee: (x) => x.country };
for (const [type, list] of Object.entries(byType)) {
  const seenStrict = new Map(), seenLoose = new Map();
  for (const { item, w } of list) {
    const scope = scopeOf[type]?.(item) ?? '';
    const names = [item.nameJa, item.nameOriginal, ...(Array.isArray(item.aliases) ? item.aliases : [])].filter(isText);
    const hits = new Map();
    names.forEach((n, i) => {
      const main = i < 2, a = seenStrict.get(`${scope}|${strict(n)}`), b = loose(n) && seenLoose.get(`${scope}|${loose(n)}`);
      if (a && a.main && main) hits.set(a.id, true); else if (b && !hits.has(b.id)) hits.set(b.id, false);
    });
    for (const [id, same] of hits) (same ? err : warn)(w, same ? `「${id}」と同じ名前(二重登録)` : `「${id}」と名前がよく似ている(表記ゆれの二重登録かもしれない)`);
    names.forEach((n, i) => {
      const e = { id: item.id, main: i < 2 };
      if (!seenStrict.get(`${scope}|${strict(n)}`)?.main) seenStrict.set(`${scope}|${strict(n)}`, e);
      if (loose(n) && !seenLoose.has(`${scope}|${loose(n)}`)) seenLoose.set(`${scope}|${loose(n)}`, e);
    });
  }
}

// ───────── 4. 対象一覧との照らし合わせ ─────────
const summary = [];
let countriesWithoutRegion = null;
if (isObj(coverage)) {
  const cw = 'data/coverage.json';
  checkKeys(cw, coverage, ['updatedAt', 'files', 'categories']);
  if (!isDate(coverage.updatedAt) || coverage.updatedAt > TODAY) err(cw, '更新日がおかしい');
  const listed = Array.isArray(coverage.files) ? coverage.files : [];
  for (const f of dataFiles) if (!listed.includes(f)) err(cw, `files に ${f} がない(アプリが読み込めない)`);
  for (const f of listed) if (!dataFiles.includes(f)) err(cw, `files にある ${f} が見つからない`);
  if (new Set(listed).size !== listed.length) err(cw, 'files に同じファイルが2回ある');
  const cats = isObj(coverage.categories) ? coverage.categories : {};
  for (const k of Object.keys(CATEGORIES)) if (!cats[k]) err(cw, `分野「${k}」がない`);
  const seen = new Set();
  let producing = [], regionCountries = new Set();
  for (const [key, cat] of Object.entries(cats)) {
    const def = CATEGORIES[key];
    if (!def) { err(cw, `知らない分野「${key}」`); continue; }
    if (!isObj(cat)) { err(`${cw} ${key}`, '形が違う'); continue; }
    checkKeys(`${cw} ${key}`, cat, ['labelJa', 'groups', 'targets']);
    if (!isText(cat.labelJa)) err(`${cw} ${key}`, '分野の名前(labelJa)がない');
    const targets = objects(`${cw} ${key}`, cat.targets, '対象(targets)');
    const groups = new Map(), usedGroups = new Set();
    for (const g of objects(`${cw} ${key}`, cat.groups, 'まとまり(groups)')) {
      const w = `${cw} ${key} ${g.id}`;
      checkKeys(w, g, ['id', 'labelJa', 'evidence'], ['noteJa']);
      if (groups.has(g.id)) err(w, 'まとまりの識別名が重複');
      const evidence = objects(w, g.evidence, '根拠(evidence)');
      groups.set(g.id, evidence);
      for (const e of evidence) {
        if (!srcMap.has(e.sourceId)) err(w, `情報源「${e.sourceId}」が data/sources.json にない`); else usedSources.add(e.sourceId);
        if (!LEVELS.includes(e.level)) err(w, `根拠の区分が違う(${e.level})`);
        if (srcMap.get(e.sourceId)?.needsName && !isText(e.name)) err(w, '根拠の資料名がない');
        if (e.url !== null && !isUrl(e.url)) err(w, '根拠のURLの形が違う');
        if (e.level === 'original' && e.url === null) err(w, '「原本で確認」なのに資料のURLがない');
        if (e.level === 'original' && srcMap.get(e.sourceId)?.usage === 'lead') err(w, '報道を「原本で確認」の根拠にしている');
      }
    }
    const n = { verified: 0, needs_check: 0, unconfirmed: 0 };
    const ids = new Set();
    for (const t of targets) {
      const w = `${cw} ${t.id}`;
      const withCountry = def.byCountry ? ['country'] : [];
      checkKeys(w, t, ['id', 'kind', 'group', ...withCountry, 'nameJa', 'nameOriginal', 'provisionalNameJa', 'basis', 'status']);
      if (!isText(t.id) || !ID_RE[def.type].test(t.id)) err(w, '識別名の形が違う');
      if (seen.has(t.id)) err(w, '対象一覧の中で識別名が重複');
      seen.add(t.id); ids.add(t.id);
      if (!isText(t.nameOriginal)) err(w, '原語名がない');
      if (withCountry.length && !isCountry(t.country)) err(w, '国コードがおかしい');
      else if (withCountry.length && /^[a-z]+-([a-z]{2})(-|$)/.exec(t.id ?? '')?.[1]?.toUpperCase() !== t.country) err(w, `国コード(${t.country})が識別名と違う`);
      const evidence = groups.get(t.group);
      if (!evidence) err(w, `まとまり「${t.group}」がない`); else usedGroups.add(t.group);
      if (!LEVELS.includes(t.basis?.level)) err(w, '対象に入れた根拠の区分がない');
      else if (t.basis.level === 'wikidata') { usedSources.add('wikidata'); if (!/^Q\d+$/.test(t.basis.ref ?? '')) err(w, 'Wikidataの番号がない'); }
      else if (evidence && !evidence.some((e) => e.level === t.basis.level)) err(w, `根拠の区分(${t.basis.level})に合う資料が、まとまり「${t.group}」にない`);
      if (!(t.status in STATUS)) { err(w, `状態の値が違う(${t.status})`); continue; }
      n[t.status]++;
      const hit = items.get(t.id);
      const actual = !hit ? 'unconfirmed' : hit.item.confidence;
      if (actual in STATUS && actual !== t.status) err(w, `状態が「${STATUS[t.status]}」だが、図鑑データでは「${STATUS[actual]}」`);
      if (hit && hit.type === def.type) {
        if (!def.has(hit.item) || (hit.item.kind !== undefined && hit.item.kind !== t.kind)) err(w, `種類(kind)が図鑑データと違う`);
        if (isText(hit.item.nameOriginal) && hit.item.nameOriginal !== t.nameOriginal) warn(w, `原語名が図鑑データと違う(${t.nameOriginal} / ${hit.item.nameOriginal})`);
      }
    }
    for (const g of groups.keys()) if (!usedGroups.has(g)) warn(`${cw} ${key}`, `まとまり「${g}」に対象が1件もない`);
    for (const { item, w } of byType[def.type]) if (def.has(item) && !ids.has(item.id)) err(w, '対象一覧(data/coverage.json)にない');
    if (key === 'coffee.countries') producing = targets;
    if (key === 'coffee.regions') regionCountries = new Set(targets.map((t) => t.country));
    summary.push({ label: cat.labelJa, total: targets.length, n });
  }
  countriesWithoutRegion = producing.filter((t) => !regionCountries.has(t.country)).length;
}
// ───────── 5. 写真 ─────────
// 自由に使える条件がはっきりしているものだけを載せる(「非営利だけ」「改変は禁止」の条件は使わない)
const FREE = [[/^CC BY(-SA)? (1\.0|2\.0|2\.5|3\.0|4\.0)( [A-Z]{2})?$/, /^https:\/\/creativecommons\.org\/licenses\/by(-sa)?\//], [/^CC0 1\.0$/, /^https:\/\/creativecommons\.org\/publicdomain\/zero\//], [/^パブリックドメイン$/, /^https:\/\/(creativecommons\.org\/publicdomain\/mark|commons\.wikimedia\.org\/wiki\/File:)/]];
const photos = readJson('data/photos.json'), shown = new Map(), photoFiles = new Set();
if (photos !== null) for (const [i, p] of objects('data/photos.json', photos, '写真').entries()) {
  const w = `data/photos.json ${p.file ?? `${i + 1}番目`}`;
  checkKeys(w, p, ['itemIds', 'file', 'width', 'height', 'captionJa', 'author', 'license', 'licenseUrl', 'pageUrl', 'changesJa', 'checkedAt']);
  for (const k of ['captionJa', 'author', 'license', 'changesJa']) if (!isText(p[k])) err(w, `「${k}」が空`);
  if (!Array.isArray(p.itemIds) || !p.itemIds.length) err(w, '「itemIds」に、写真を出す項目がない');
  else for (const id of p.itemIds) {
    if (!['beer', 'style', 'brewery'].includes(items.get(id)?.type)) err(w, `「${id}」というビールの項目がない`);
    if (shown.has(id)) err(w, `「${id}」の写真が2枚ある(${shown.get(id)})`); else shown.set(id, p.file);
  }
  const rule = FREE.find(([name]) => name.test(p.license ?? ''));
  if (!rule) err(w, `使えない利用条件(${p.license})`); else if (!rule[1].test(p.licenseUrl ?? '')) err(w, '利用条件のリンクが、条件の名前と合わない');
  const off = OFF_PAGE.test(p.pageUrl ?? '');
  if (!off && !/^https:\/\/commons\.wikimedia\.org\/wiki\/File:\S+$/.test(p.pageUrl ?? '')) err(w, '元の写真のページがない');
  if (off && p.license !== 'CC BY-SA 3.0') err(w, 'Open Food Facts の写真の利用条件は「CC BY-SA 3.0」');
  usedSources.add(off ? 'open-food-facts' : 'wikimedia-commons');
  if (!isDate(p.checkedAt) || p.checkedAt > TODAY) err(w, '確認日がおかしい');
  if (!/^photos\/[a-z0-9-]+\.webp$/.test(p.file ?? '')) { err(w, '写真のファイル名の形が違う'); continue; }
  if (photoFiles.has(p.file)) err(w, '同じ写真のファイルが2回出てくる'); photoFiles.add(p.file);
  const full = path.join(ROOT, p.file);
  if (!fs.existsSync(full)) { err(w, '写真のファイルがない'); continue; }
  const body = fs.readFileSync(full);
  if (body.toString('latin1', 0, 4) !== 'RIFF' || body.toString('latin1', 8, 12) !== 'WEBP') err(w, 'WebPの写真ではない');
  if (body.length > 150e3) err(w, `写真が大きすぎる(${Math.round(body.length / 1024)}KB。150KBまで)`);
  for (let at = 12; at + 8 <= body.length; at += 8 + body.readUInt32LE(at + 4) + (body.readUInt32LE(at + 4) % 2)) if (['EXIF', 'XMP '].includes(body.toString('latin1', at, at + 4))) err(w, '撮影場所などの情報が残っている');
  if (!(p.width > 0 && p.height > 0 && Math.max(p.width, p.height) <= 640)) err(w, '写真の大きさがおかしい');
}
for (const f of listJson('photos')) if (!photoFiles.has(f)) err(f, 'どこにも使っていない写真');

for (const id of srcMap.keys()) if (!usedSources.has(id)) err(`data/sources.json ${id}`, 'どこにも使われていない(「情報源と権利」には、使ったものだけを載せる)');

// ───────── 6. オフライン用の一覧 ─────────
if (fs.existsSync(path.join(ROOT, 'sw.js'))) {
  try { if (makeList(ROOT).text !== readList(ROOT)) err('sw.js', 'オフライン用の一覧が、今のファイルと合っていない。node tools/offline.mjs を実行する'); }
  catch (e) { err('sw.js', `オフライン用の一覧を確かめられない(${e.message})`); }
}

// ───────── 7. 結果 ─────────
const show = (title, list) => {
  console.log(`\n${title}:${list.length}件`);
  list.slice(0, 100).forEach((x) => console.log(`  - ${x}`));
  if (list.length > 100) console.log(`  (ほか ${list.length - 100}件)`);
};
const width = (s) => [...String(s)].reduce((a, c) => a + (c.charCodeAt(0) > 0xff ? 2 : 1), 0);
const pad = (s, w, right) => { const sp = ' '.repeat(Math.max(0, w - width(s))); return right ? sp + s : s + sp; };
const line = (c) => console.log(pad(c[0], 24) + c.slice(1).map((x) => pad(x, 10, true)).join(''));
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : '-');

console.log(`点検したフォルダ:${ROOT}\n`);
line(['分野', '対象', '登録済み', '要確認', '未確認', '収録率']);
const sum = { total: 0, verified: 0, needs_check: 0, unconfirmed: 0 };
for (const { label, total, n } of summary) {
  line([label, total, n.verified, n.needs_check, n.unconfirmed, pct(n.verified + n.needs_check, total)]);
  sum.total += total; for (const k of Object.keys(n)) sum[k] += n[k];
}
line(['合計', sum.total, sum.verified, sum.needs_check, sum.unconfirmed, pct(sum.verified + sum.needs_check, sum.total)]);
console.log('※収録率=(登録済み+要確認)÷対象');
if (countriesWithoutRegion !== null) console.log(`産地の対象がまだない生産国:${countriesWithoutRegion}`);
console.log(`醸造所:${byType.brewery.length}件/ビールの銘柄:${byType.beer.length}件/コーヒーの農園:${byType.coffee.length}件`);
console.log(`写真:${photoFiles.size}枚(銘柄 ${byType.beer.filter(({ item }) => shown.has(item.id)).length}件、スタイル ${byType.style.filter(({ item }) => shown.has(item.id)).length}件、醸造所 ${byType.brewery.filter(({ item }) => shown.has(item.id)).length}件)`);
console.log(`日本語名に出典がない項目(仮の読み):${provisionalNames.length}件`);
show('エラー', errors);
show('注意', warnings);
console.log(errors.length ? '\n結果:エラーがあります。直してから、もう一度点検してください。' : '\n結果:エラーはありません。');
process.exitCode = errors.length ? 1 : 0;
