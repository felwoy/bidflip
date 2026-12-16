import { upsertProduct, getAllProducts } from '../db.mjs';

const CATEGORY_MAP = {
  'smartphones':         { cat: 'tech',      accent: '#3b82f6', de: 'Smartphone' },
  'laptops':             { cat: 'tech',      accent: '#6366f1', de: 'Laptop' },
  'tablets':             { cat: 'tech',      accent: '#0ea5e9', de: 'Tablet' },
  'mobile-accessories':  { cat: 'tech',      accent: '#14b8a6', de: 'Tech-Zubehör' },
  'mens-watches':        { cat: 'watch',     accent: '#f59e0b', de: 'Armbanduhr' },
  'womens-watches':      { cat: 'watch',     accent: '#ec4899', de: 'Armbanduhr' },
  'sunglasses':          { cat: 'style',     accent: '#eab308', de: 'Sonnenbrille' },
  'mens-shoes':          { cat: 'fashion',   accent: '#f97316', de: 'Schuhe' },
  'womens-shoes':        { cat: 'fashion',   accent: '#f43f5e', de: 'Schuhe' },
  'womens-bags':         { cat: 'fashion',   accent: '#ec4899', de: 'Tasche' },
  'womens-jewellery':    { cat: 'style',     accent: '#eab308', de: 'Schmuck' },
  'kitchen-accessories': { cat: 'kitchen',   accent: '#c27849', de: 'Küche' },
  'home-decoration':     { cat: 'home',      accent: '#84cc16', de: 'Wohnen' },
  'furniture':           { cat: 'furniture', accent: '#a16207', de: 'Möbel' },
  'sports-accessories':  { cat: 'outdoor',   accent: '#10b981', de: 'Sport & Outdoor' },
  'fragrances':          { cat: 'lifestyle', accent: '#f43f5e', de: 'Parfum' },
  'beauty':              { cat: 'lifestyle', accent: '#fb7185', de: 'Beauty' },
  'skin-care':           { cat: 'lifestyle', accent: '#2dd4bf', de: 'Pflege' },
};

const ALLOWED_CATS = Object.keys(CATEGORY_MAP);

async function run() {
  const res = await fetch('https://dummyjson.com/products?limit=200');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();

  const existingIds = new Set(getAllProducts().map(p => p.id));
  let added = 0;

  for (const item of data.products || []) {
    if (!ALLOWED_CATS.includes(item.category)) continue;
    if (!item.thumbnail || !item.price) continue;
    const id = `dj_${item.id}`;
    // Don't overwrite our hand-enriched 19 products
    if (existingIds.has(id)) continue;

    const eurPrice = Math.round(item.price * 0.92);
    if (eurPrice < 10 || eurPrice > 1600) continue;

    const meta = CATEGORY_MAP[item.category];
    const brand = item.brand || meta.de;
    const dims = item.dimensions
      ? `${item.dimensions.width} × ${item.dimensions.height} × ${item.dimensions.depth} cm`
      : null;

    const firstSentence = (item.description || '').split('.')[0].trim();
    const specsEn = [
      firstSentence || null,
      dims ? `Dimensions: ${dims}` : null,
      item.weight ? `Weight: ${item.weight} kg/units` : null,
      item.warrantyInformation ? `Warranty: ${item.warrantyInformation}` : null,
    ].filter(Boolean).slice(0, 4);

    const specsDe = [
      firstSentence || `Kategorie: ${meta.de}`,
      dims ? `Maße: ${dims}` : null,
      item.warrantyInformation ? `Garantie: ${item.warrantyInformation}` : null,
      item.shippingInformation ? `Lieferung: ${item.shippingInformation}` : null,
    ].filter(Boolean).slice(0, 4);

    upsertProduct({
      id,
      brand,
      category: meta.cat,
      image: item.images?.[0] || item.thumbnail,
      accent: meta.accent,
      marketValue: eurPrice,
      source: 'dummyjson',
      active: true,
      de: { title: item.title, specs: specsDe },
      en: { title: item.title, specs: specsEn },
      createdAt: Date.now() - (added + 50) * 1000,
    });
    added++;
  }

  console.log(`Added ${added} more products into bidflip.db (total now: ${getAllProducts().length})`);
}

run().catch(err => {
  console.error('Import failed:', err.message);
  process.exit(1);
});
