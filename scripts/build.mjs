import { readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const [template, styles, script, cardsText, readingsText] = await Promise.all([
  readFile(path.join(root, 'src/template.html'), 'utf8'),
  readFile(path.join(root, 'src/styles.css'), 'utf8'),
  readFile(path.join(root, 'src/app.js'), 'utf8'),
  readFile(path.join(root, 'data/cards.json'), 'utf8'),
  readFile(path.join(root, 'data/readings.json'), 'utf8')
]);

const cards = JSON.parse(cardsText);
const readings = JSON.parse(readingsText);

const ids = new Set(cards.map(c => c.id));
if (ids.size !== cards.length) throw new Error('Duplicate card IDs');
if (cards.length < 300) throw new Error('This edition requires at least 300 cards');
if (
  readings.length !== cards.length ||
  new Set(readings.map(r => r.id)).size !== cards.length ||
  readings.some(r => !ids.has(r.id))
) {
  throw new Error('Cards and readings must match one-to-one');
}

const READING_FIELDS = ['name', 'energy', 'title', 'message', 'love', 'work', 'money', 'advice'];

for (const reading of readings) {
  for (const lang of ['ko', 'en']) {
    for (const field of READING_FIELDS) {
      if (typeof reading[lang]?.[field] !== 'string' || !reading[lang][field].trim()) {
        throw new Error(`Missing ${reading.id}/${lang}/${field}`);
      }
    }
  }
}

for (const card of cards) {
  if (!card.image.startsWith('assets/cards/')) throw new Error(`Invalid image path: ${card.id}`);
  await access(path.join(root, card.image));
  if (!card.imageKo?.startsWith('assets/cards/ko/')) throw new Error(`Missing Korean image: ${card.id}`);
  await access(path.join(root, card.imageKo));
  if (!card.setKo || !card.numberKo || !card.totalKo) {
    throw new Error(`Missing Korean edition metadata: ${card.id}`);
  }
}

// Slim runtime card payload (strip unused source URLs and matching provenance records)
const slimCards = cards.map(c => ({
  id: c.id,
  image: c.image,
  imageKo: c.imageKo,
  set: c.set,
  number: c.number,
  total: c.total,
  setKo: c.setKo,
  numberKo: c.numberKo,
  totalKo: c.totalKo,
  dexId: c.dexId,
  type: Array.isArray(c.types) && c.types[0] ? c.types[0] : 'Colorless',
  rarityEn: c.matching?.englishRarity ?? '',
  rarityKo: c.matching?.koreanRarity ?? ''
}));

// Deduplicate shared strings in readings for a dramatically smaller bundle
const pool = [];
const poolIndex = new Map();
const intern = value => {
  let idx = poolIndex.get(value);
  if (idx === undefined) {
    idx = pool.length;
    pool.push(value);
    poolIndex.set(value, idx);
  }
  return idx;
};

const packedReadings = {
  fields: READING_FIELDS,
  pool,
  items: readings.map(r => [
    r.id,
    READING_FIELDS.map(f => intern(r.ko[f])),
    READING_FIELDS.map(f => intern(r.en[f]))
  ])
};

const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c');

const html = template
  .replace('__STYLES__', () => styles)
  .replace('__CARD_DATA__', () => safeJson(slimCards))
  .replace('__READINGS_PACK__', () => safeJson(packedReadings))
  .replace('__SCRIPT__', () => script);

for (const token of ['__STYLES__', '__CARD_DATA__', '__READINGS_PACK__', '__SCRIPT__']) {
  if (html.includes(token)) throw new Error(`Unresolved template placeholder: ${token}`);
}

const outPath = path.join(root, 'index.html');
await writeFile(outPath, html, 'utf8');
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(
  `Built index.html (${kb} KB): ${slimCards.length} cards, ${readings.length} bilingual readings (${pool.length} unique strings).`
);
