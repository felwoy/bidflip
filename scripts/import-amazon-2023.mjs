import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DB_PATH = path.join(ROOT, 'bidflip.db');
const db = new DatabaseSync(DB_PATH);

const args = process.argv.slice(2);
const targetIdx = args.indexOf('--target');
const TOTAL_TARGET = targetIdx !== -1 ? Math.max(100, Number(args[targetIdx + 1]) || 3000) : 3000;

const CATEGORIES = [
  { file: 'meta_Electronics.jsonl',                cat: 'electronics', accent: '#3b82f6' },
  { file: 'meta_Home_and_Kitchen.jsonl',           cat: 'home',        accent: '#c27849' },
  { file: 'meta_Sports_and_Outdoors.jsonl',        cat: 'outdoor',     accent: '#10b981' },
  { file: 'meta_Musical_Instruments.jsonl',        cat: 'music',       accent: '#f59e0b' },
  { file: 'meta_Toys_and_Games.jsonl',             cat: 'toys',        accent: '#ec4899' },
  { file: 'meta_Video_Games.jsonl',                cat: 'gaming',      accent: '#6366f1' },
  { file: 'meta_Tools_and_Home_Improvement.jsonl', cat: 'tools',       accent: '#f97316' },
  { file: 'meta_Patio_Lawn_and_Garden.jsonl',      cat: 'garden',      accent: '#84cc16' },
  { file: 'meta_Office_Products.jsonl',            cat: 'office',      accent: '#0ea5e9' },
  { file: 'meta_Industrial_and_Scientific.jsonl',  cat: 'weird-tech',  accent: '#14b8a6' },
];

const JUNK_RE = /\b(replaces?|replacement|compatible with|filter cartridge|gasket|oem|spare part|adapter cable|screen protector|tempered glass|ink cartridge|toner|phone case)\b/i;
const PRICE_LEAK_RE = /[\$€£]\s*\d/;

const insertStmt = db.prepare(`
  INSERT INTO products (id, brand, category, image, accent, market_value, title_de, specs_de, title_en, specs_en, source, active, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  ON CONFLICT(id) DO NOTHING
`);

async function importCategory({ file, cat, accent }, perCatLimit) {
  const url = `https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023/resolve/main/raw/meta_categories/${file}`;
  const ac = new AbortController();
  let kept = 0;
  let scanned = 0;
  const batch = [];

  function flush() {
    if (!batch.length) return;
    db.exec('BEGIN');
    for (const r of batch) insertStmt.run(...r);
    db.exec('COMMIT');
    batch.length = 0;
  }

  try {
    const res = await fetch(url, { signal: ac.signal });
    if (!res.ok) {
      console.log(`  skip ${file}: HTTP ${res.status}`);
      return 0;
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let carry = '';

    while (kept < perCatLimit) {
      const { value, done } = await reader.read();
      if (done) break;
      carry += decoder.decode(value, { stream: true });
      let nl;
      while ((nl = carry.indexOf('\n')) !== -1) {
        const line = carry.slice(0, nl).trim();
        carry = carry.slice(nl + 1);
        if (!line) continue;
        scanned++;

        let obj;
        try { obj = JSON.parse(line); } catch { continue; }
        const price = Number(obj.price);
        if (!Number.isFinite(price) || price < 12 || price > 1200) continue;
        if ((obj.rating_number || 0) < 40) continue;

        const title = String(obj.title || '').trim();
        const brand = String(obj.store || '').trim();
        if (!title || title.length < 12 || title.length > 140 || !brand || brand.length > 48) continue;
        if (JUNK_RE.test(title)) continue;

        const imgObj = obj.images?.[0];
        const img = imgObj?.hi_res || imgObj?.large || '';
        if (!img || !img.startsWith('https://')) continue;

        const rawFeatures = Array.isArray(obj.features) ? obj.features : [];
        const cleanSpecs = rawFeatures
          .map(s => String(s || '').replace(/\s+/g, ' ').trim())
          .filter(s => s.length >= 14 && s.length <= 145 && !PRICE_LEAK_RE.test(s))
          .slice(0, 4);
        if (cleanSpecs.length < 2) continue;

        const eur = Math.max(10, Math.round(price * 0.92));
        const id = `amz_${obj.parent_asin || `${cat}_${scanned}`}`;
        const specsJson = JSON.stringify(cleanSpecs);

        batch.push([id, brand, cat, img, accent, eur, title, specsJson, title, specsJson, 'amazon-2023', Date.now()]);
        kept++;

        if (batch.length >= 250) flush();
        if (kept >= perCatLimit) {
          ac.abort();
          break;
        }
      }
    }
  } catch (err) {
    if (err.name !== 'AbortError') console.log(`  warn ${file}: ${err.message}`);
  }
  flush();
  console.log(`  ✓ ${cat.padEnd(12)} +${kept} products (scanned ${scanned})`);
  return kept;
}

async function main() {
  const perCat = Math.ceil(TOTAL_TARGET / CATEGORIES.length);
  console.log(`Streaming up to ${TOTAL_TARGET} real Amazon 2023 products (${perCat}/category)...`);
  let totalAdded = 0;
  for (const c of CATEGORIES) {
    totalAdded += await importCategory(c, perCat);
  }
  const totalInDb = db.prepare('SELECT COUNT(*) AS n FROM products').get().n;
  console.log(`Done! Added ${totalAdded} items. Total in bidflip.db: ${totalInDb}`);
}

main();
