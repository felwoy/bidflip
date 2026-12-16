import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DB_PATH = path.join(ROOT, 'bidflip.db');
const OUT_PATH = path.join(ROOT, 'seed.json.gz');
const TARGET_TOTAL = Number(process.argv[2]) || 5000;

const db = new DatabaseSync(DB_PATH, { readOnly: true });

function rowToItem(r) {
  let specsDe = [], specsEn = [];
  try { specsDe = JSON.parse(r.specs_de); } catch {}
  try { specsEn = JSON.parse(r.specs_en); } catch {}
  return {
    id: r.id,
    brand: r.brand,
    category: r.category,
    image: r.image,
    accent: r.accent,
    marketValue: r.market_value,
    source: r.source,
    active: Boolean(r.active),
    de: { title: r.title_de, specs: specsDe },
    en: { title: r.title_en, specs: specsEn },
  };
}

// 1. Keep all curated / non-amazon products
const curated = db.prepare(`
  SELECT * FROM products WHERE active = 1 AND source != 'amazon-2023'
`).all().map(rowToItem);

// 2. Stratified sample across all amazon-2023 categories
const remaining = Math.max(0, TARGET_TOTAL - curated.length);
const cats = db.prepare(`
  SELECT category, COUNT(*) AS n FROM products
  WHERE active = 1 AND source = 'amazon-2023'
  GROUP BY category
`).all();

const perCat = cats.length ? Math.ceil(remaining / cats.length) : 0;
const sampled = [];
const catStmt = db.prepare(`
  SELECT * FROM products
  WHERE active = 1 AND source = 'amazon-2023' AND category = ?
  ORDER BY RANDOM()
  LIMIT ?
`);

for (const { category } of cats) {
  const rows = catStmt.all(category, perCat).map(rowToItem);
  sampled.push(...rows);
}

const combined = [...curated, ...sampled.slice(0, remaining)];
const json = JSON.stringify(combined);
const gz = zlib.gzipSync(Buffer.from(json, 'utf8'), { level: 9 });
fs.writeFileSync(OUT_PATH, gz);

console.log(`Wrote ${combined.length} products (${curated.length} curated + ${combined.length - curated.length} Amazon across ${cats.length} categories)`);
console.log(`JSON: ${(json.length / 1024 / 1024).toFixed(2)} MB -> seed.json.gz: ${(gz.length / 1024).toFixed(0)} KB`);
