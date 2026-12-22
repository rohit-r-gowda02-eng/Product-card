import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'store.db');
const productsPath = path.join(__dirname, 'data', 'products.json');

export const db = new DatabaseSync(dbPath);

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      subCategory TEXT NOT NULL,
      collection TEXT NOT NULL,
      price INTEGER NOT NULL,
      oldPrice INTEGER,
      badge TEXT,
      rating REAL NOT NULL,
      reviews INTEGER NOT NULL,
      colors TEXT NOT NULL,
      sizes TEXT NOT NULL,
      artType TEXT NOT NULL,
      primaryColor TEXT NOT NULL,
      accentColor TEXT NOT NULL,
      description TEXT NOT NULL,
      details TEXT NOT NULL,
      tags TEXT NOT NULL,
      isNew INTEGER NOT NULL DEFAULT 0,
      onSale INTEGER NOT NULL DEFAULT 0,
      sold30d INTEGER NOT NULL DEFAULT 50,
      trueToSizePct INTEGER NOT NULL DEFAULT 65
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_slug TEXT NOT NULL,
      author TEXT NOT NULL,
      rating INTEGER NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 1,
      size_purchased TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS qa (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_slug TEXT NOT NULL,
      author TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT,
      answered_by TEXT DEFAULT 'Rack & Sole Studio',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      postal_code TEXT,
      payment_method TEXT NOT NULL,
      currency TEXT NOT NULL,
      promo_code TEXT,
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      shipping INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      items TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const countRow = db.prepare('SELECT COUNT(*) as count FROM products').get();
  if (countRow.count === 0) {
    const raw = fs.readFileSync(productsPath, 'utf-8');
    const items = JSON.parse(raw);

    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, slug, name, category, subCategory, collection, price, oldPrice,
        badge, rating, reviews, colors, sizes, artType, primaryColor, accentColor,
        description, details, tags, isNew, onSale, sold30d, trueToSizePct
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `);

    for (const p of items) {
      insertProduct.run(
        p.id,
        p.slug,
        p.name,
        p.category,
        p.subCategory,
        p.collection,
        p.price,
        p.oldPrice ?? null,
        p.badge ?? null,
        p.rating,
        p.reviews,
        JSON.stringify(p.colors),
        JSON.stringify(p.sizes),
        p.artType,
        p.primaryColor,
        p.accentColor,
        p.description,
        JSON.stringify(p.details),
        JSON.stringify(p.tags),
        p.isNew ? 1 : 0,
        p.onSale ? 1 : 0,
        p.sold30d ?? 60,
        p.trueToSizePct ?? 65
      );
    }

    // Seed initial reviews and Q&A
    const insertReview = db.prepare(`
      INSERT INTO reviews (product_slug, author, rating, title, body, verified, size_purchased, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedReviews = [
      ['tee-white', 'Zainab K.', 5, 'Substantial 240 GSM feel', 'Finally a white tee that is not sheer at all. The collar stays crisp even after five washes.', 1, 'M', '2026-11-28'],
      ['tee-white', 'Hamza R.', 5, 'Boxy perfection', 'True to size with a clean studio drape. Ordered two more in Espresso.', 1, 'L', '2026-12-03'],
      ['hoodie-cream', 'Amina S.', 5, 'Warmest hoodie I own', 'The 460 GSM fleece feels like a blanket and the hood stands up nicely on its own.', 1, 'S', '2026-12-01'],
      ['jeans-straight', 'Bilal M.', 5, 'Classic straight cut', 'No weird stretch—just solid 13.5oz denim that breaks in beautifully.', 1, '32', '2026-11-30'],
      ['court-sneaker-green', 'Saad T.', 5, 'Clean silhouette', 'The forest green suede heel tab pops subtly against the chalk leather.', 1, '42', '2026-12-04'],
      ['tote-tan', 'Maham A.', 5, 'Fits my 16" MacBook easily', 'The vegetable-tanned leather smells incredible and already has a nice patina.', 1, 'One Size', '2026-11-25'],
    ];
    for (const r of seedReviews) {
      insertReview.run(...r);
    }

    const insertQa = db.prepare(`
      INSERT INTO qa (product_slug, author, question, answer, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    const seedQa = [
      ['tee-white', 'Omar F.', 'Does the white tee shrink after machine washing?', 'Our 240 GSM jersey is pre-shrunk and enzyme-washed. Wash cold and hang dry for zero noticeable shrinkage.', '2026-11-20'],
      ['tee-white', 'Sana N.', 'Is it boxy or slim fit?', 'It has a relaxed boxy studio cut with slightly dropped shoulders. Take your normal size for that intended drape.', '2026-11-29'],
      ['hoodie-cream', 'Tariq H.', 'Is the fleece brushed inside?', 'Yes, it is a 460 GSM brushed French terry—super soft on the inside with a dry, structured outer face.', '2026-12-02'],
      ['tote-tan', 'Nadia Z.', 'Does it have a top zipper or magnetic snap?', 'It features an open architectural top with a recessed interior zip pocket and brass key leash.', '2026-11-27'],
    ];
    for (const q of seedQa) {
      insertQa.run(...q);
    }
  }
}

export function serializeProduct(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    subCategory: row.subCategory,
    collection: row.collection,
    price: row.price,
    oldPrice: row.oldPrice,
    badge: row.badge,
    rating: row.rating,
    reviews: row.reviews,
    colors: JSON.parse(row.colors),
    sizes: JSON.parse(row.sizes),
    artType: row.artType,
    primaryColor: row.primaryColor,
    accentColor: row.accentColor,
    description: row.description,
    details: JSON.parse(row.details),
    tags: JSON.parse(row.tags),
    isNew: Boolean(row.isNew),
    onSale: Boolean(row.onSale),
    sold30d: row.sold30d,
    trueToSizePct: row.trueToSizePct,
  };
}
