import { readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [template, cardsText, readingsText] = await Promise.all([
  readFile(path.join(root, 'src/template.html'), 'utf8'),
  readFile(path.join(root, 'data/cards.json'), 'utf8'),
  readFile(path.join(root, 'data/readings.json'), 'utf8')
]);
const cards = JSON.parse(cardsText), readings = JSON.parse(readingsText);
const ids = new Set(cards.map(c => c.id));
if (ids.size !== cards.length) throw new Error('Duplicate card IDs');
if (cards.length < 300) throw new Error('This edition requires at least 300 cards');
if (readings.length !== cards.length || new Set(readings.map(r => r.id)).size !== cards.length || readings.some(r => !ids.has(r.id))) throw new Error('Cards and readings must match one-to-one');
for (const reading of readings) for (const lang of ['ko', 'en']) for (const field of ['name', 'energy', 'title', 'message', 'love', 'work', 'money', 'advice']) {
  if (typeof reading[lang]?.[field] !== 'string' || !reading[lang][field].trim()) throw new Error(`Missing ${reading.id}/${lang}/${field}`);
}
for (const card of cards) {
  if (!card.image.startsWith('assets/cards/')) throw new Error(`Invalid image path: ${card.id}`);
  await access(path.join(root, card.image));
  if (!card.imageKo?.startsWith('assets/cards/ko/')) throw new Error(`Missing Korean image: ${card.id}`);
  await access(path.join(root, card.imageKo));
  if (!card.setKo || !card.numberKo || !card.totalKo) throw new Error(`Missing Korean edition metadata: ${card.id}`);
}
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const html = template.replace('__CARD_DATA__', json(cards)).replace('__READINGS__', json(readings));
if (html.includes('__CARD_DATA__') || html.includes('__READINGS__')) throw new Error('Unresolved template placeholder');
await writeFile(path.join(root, 'index.html'), html);
console.log(`Built index.html: ${cards.length} cards, ${readings.length} bilingual readings.`);
