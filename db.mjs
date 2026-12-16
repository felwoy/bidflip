import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.BIDFLIP_DB || path.join(ROOT, 'bidflip.db');
const SEED_PATH = path.join(ROOT, 'seed.json.gz');

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    brand TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'general',
    image TEXT NOT NULL DEFAULT '',
    accent TEXT NOT NULL DEFAULT '#f59e0b',
    market_value INTEGER NOT NULL,
    title_de TEXT NOT NULL,
    specs_de TEXT NOT NULL,
    title_en TEXT NOT NULL,
    specs_en TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'curated',
    active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS match_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    finished_at INTEGER NOT NULL,
    winner_name TEXT NOT NULL,
    winner_net_worth INTEGER NOT NULL,
    player_count INTEGER NOT NULL,
    rounds_played INTEGER NOT NULL,
    summary_json TEXT NOT NULL
  );
`);

function autoSeedIfEmpty() {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM products').get();
  if (n > 0 || !fs.existsSync(SEED_PATH)) return;
  try {
    const raw = zlib.gunzipSync(fs.readFileSync(SEED_PATH)).toString('utf8');
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || !items.length) return;
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO products (id, brand, category, image, accent, market_value, title_de, specs_de, title_en, specs_en, source, active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = Date.now();
    db.exec('BEGIN');
    try {
      for (const p of items) {
        stmt.run(
          p.id,
          String(p.brand || '').trim(),
          String(p.category || 'general').trim(),
          String(p.image || '').trim(),
          String(p.accent || '#f59e0b').trim(),
          Math.max(1, Math.round(Number(p.marketValue) || 10)),
          String(p.de?.title || p.en?.title || 'Produkt').trim(),
          JSON.stringify(Array.isArray(p.de?.specs) ? p.de.specs : []),
          String(p.en?.title || p.de?.title || 'Product').trim(),
          JSON.stringify(Array.isArray(p.en?.specs) ? p.en.specs : []),
          String(p.source || 'seed'),
          p.active === false ? 0 : 1,
          p.createdAt || now
        );
      }
      db.exec('COMMIT');
      console.log(`BidFlip DB auto-seeded with ${items.length} products from seed.json.gz`);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  } catch (err) {
    console.error('BidFlip auto-seed failed:', err.message);
  }
}

autoSeedIfEmpty();

function rowToProduct(r) {
  if (!r) return null;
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

export function getAllProducts({ activeOnly = false, limit = 0, search = '' } = {}) {
  const where = [];
  const params = [];
  if (activeOnly) where.push('active = 1');
  if (search) {
    where.push('(title_en LIKE ? OR title_de LIKE ? OR brand LIKE ? OR category LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const limitSql = limit > 0 ? `LIMIT ${Math.round(limit)}` : '';
  const sql = `SELECT * FROM products ${whereSql} ORDER BY active DESC, created_at DESC ${limitSql}`;
  return db.prepare(sql).all(...params).map(rowToProduct);
}

export function getProductCounts() {
  const total = db.prepare('SELECT COUNT(*) AS n FROM products').get().n;
  const active = db.prepare('SELECT COUNT(*) AS n FROM products WHERE active = 1').get().n;
  const bySource = db.prepare('SELECT source, COUNT(*) AS n FROM products GROUP BY source').all();
  return { total, active, bySource };
}

export function getRandomActiveProducts(count) {
  return db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY RANDOM() LIMIT ?')
    .all(Math.max(1, Math.round(count)))
    .map(rowToProduct);
}

export function getProductById(id) {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  return rowToProduct(row);
}

export function upsertProduct(p) {
  const stmt = db.prepare(`
    INSERT INTO products (id, brand, category, image, accent, market_value, title_de, specs_de, title_en, specs_en, source, active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      brand = excluded.brand,
      category = excluded.category,
      image = excluded.image,
      accent = excluded.accent,
      market_value = excluded.market_value,
      title_de = excluded.title_de,
      specs_de = excluded.specs_de,
      title_en = excluded.title_en,
      specs_en = excluded.specs_en,
      source = excluded.source,
      active = excluded.active
  `);
  stmt.run(
    p.id,
    String(p.brand || '').trim(),
    String(p.category || 'general').trim(),
    String(p.image || '').trim(),
    String(p.accent || '#f59e0b').trim(),
    Math.max(1, Math.round(Number(p.marketValue) || 10)),
    String(p.de?.title || p.en?.title || 'Produkt').trim(),
    JSON.stringify(Array.isArray(p.de?.specs) ? p.de.specs : []),
    String(p.en?.title || p.de?.title || 'Product').trim(),
    JSON.stringify(Array.isArray(p.en?.specs) ? p.en.specs : []),
    String(p.source || 'curated'),
    p.active === false ? 0 : 1,
    p.createdAt || Date.now()
  );
  return getProductById(p.id);
}

export function toggleProductActive(id, active) {
  db.prepare('UPDATE products SET active = ? WHERE id = ?').run(active ? 1 : 0, id);
  return getProductById(id);
}

export function deleteProduct(id) {
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
}

export function saveMatchResult({ winnerName, winnerNetWorth, playerCount, roundsPlayed, summary }) {
  db.prepare(`
    INSERT INTO match_history (finished_at, winner_name, winner_net_worth, player_count, rounds_played, summary_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(Date.now(), winnerName, Math.round(winnerNetWorth), playerCount, roundsPlayed, JSON.stringify(summary));
}

export function getMatchHistory(limit = 10) {
  return db.prepare('SELECT * FROM match_history ORDER BY finished_at DESC LIMIT ?').all(limit);
}

export { DB_PATH };
