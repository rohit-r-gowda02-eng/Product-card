import express from 'express';
import cors from 'cors';
import { db, initDb, serializeProduct } from './db.js';

initDb();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'rack-and-sole-api' });
});

app.get('/api/products', (req, res) => {
  const { category, onSale, isNew, q } = req.query;
  let rows = db.prepare('SELECT * FROM products').all().map(serializeProduct);

  if (category && category !== 'All') {
    rows = rows.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
  }
  if (onSale === 'true') {
    rows = rows.filter((p) => p.onSale);
  }
  if (isNew === 'true') {
    rows = rows.filter((p) => p.isNew);
  }
  if (q) {
    const query = String(q).toLowerCase();
    rows = rows.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query))
    );
  }

  res.json(rows);
});

app.get('/api/products/:slug', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug);
  if (!row) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(serializeProduct(row));
});

app.get('/api/products/:slug/reviews', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM reviews WHERE product_slug = ? ORDER BY id DESC')
    .all(req.params.slug);
  res.json(rows);
});

app.post('/api/products/:slug/reviews', (req, res) => {
  const { author, rating, title, body, size_purchased } = req.body;
  if (!author || !rating || !title || !body) {
    return res.status(400).json({ error: 'Missing required review fields' });
  }
  const stmt = db.prepare(`
    INSERT INTO reviews (product_slug, author, rating, title, body, verified, size_purchased)
    VALUES (?, ?, ?, ?, ?, 1, ?)
  `);
  const result = stmt.run(
    req.params.slug,
    String(author).trim(),
    Math.min(5, Math.max(1, Number(rating))),
    String(title).trim(),
    String(body).trim(),
    size_purchased || 'M'
  );
  const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(created);
});

app.get('/api/products/:slug/qa', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM qa WHERE product_slug = ? ORDER BY id DESC')
    .all(req.params.slug);
  res.json(rows);
});

app.post('/api/products/:slug/qa', (req, res) => {
  const { author, question } = req.body;
  if (!author || !question) {
    return res.status(400).json({ error: 'Author and question are required' });
  }
  const stmt = db.prepare(`
    INSERT INTO qa (product_slug, author, question, answer)
    VALUES (?, ?, ?, ?)
  `);
  const autoAnswer =
    'Thanks for asking! Our studio team recommends checking the garment measurements in the Size Guide; all pieces ship with a 7-day easy exchange.';
  const result = stmt.run(req.params.slug, String(author).trim(), String(question).trim(), autoAnswer);
  const created = db.prepare('SELECT * FROM qa WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(created);
});

app.post('/api/orders', (req, res) => {
  const {
    customerName,
    email,
    phone,
    address,
    city,
    postalCode,
    paymentMethod,
    currency,
    promoCode,
    subtotal,
    discount,
    shipping,
    total,
    items,
  } = req.body;

  if (!customerName || !email || !phone || !address || !city || !items?.length) {
    return res.status(400).json({ error: 'Missing required order fields' });
  }

  const orderId = `RS-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
  db.prepare(`
    INSERT INTO orders (
      id, customer_name, email, phone, address, city, postal_code,
      payment_method, currency, promo_code, subtotal, discount, shipping, total, items
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    orderId,
    customerName,
    email,
    phone,
    address,
    city,
    postalCode || '',
    paymentMethod || 'COD',
    currency || 'PKR',
    promoCode || '',
    Number(subtotal),
    Number(discount || 0),
    Number(shipping || 0),
    Number(total),
    JSON.stringify(items)
  );

  res.status(201).json({
    orderId,
    status: 'confirmed',
    estimatedDelivery: '3-5 business days',
  });
});

app.listen(PORT, () => {
  console.log(`RACK & SOLE API listening on http://localhost:${PORT}`);
});
