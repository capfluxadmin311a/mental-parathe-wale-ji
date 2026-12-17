import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initialStore } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.join(ROOT_DIR, 'public', 'uploads');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function readStore() {
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(initialStore, null, 2), 'utf-8');
    return structuredClone(initialStore);
  }
  try {
    return JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8'));
  } catch {
    return structuredClone(initialStore);
  }
}

function writeStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// Ensure store exists on startup
readStore();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Static serving for uploaded images and public images
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/images', express.static(path.join(ROOT_DIR, 'public', 'images')));

// Multer setup for real image uploads from Admin Dashboard
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const safeExt = path.extname(file.originalname || '.png').toLowerCase() || '.png';
    const unique = `mpwj-${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`;
    cb(null, unique);
  },
});
const upload = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 } });

// ---- UPLOAD ENDPOINT ----
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided' });
  }
  res.json({ url: `/uploads/${req.file.filename}`, filename: req.file.filename });
});

// ---- FULL BOOTSTRAP STATE ----
app.get('/api/store', (_req, res) => {
  const store = readStore();
  res.json(store);
});

// ---- SETTINGS ----
app.put('/api/settings', (req, res) => {
  const store = readStore();
  store.settings = { ...store.settings, ...req.body };
  writeStore(store);
  res.json(store.settings);
});

// ---- PRODUCTS CRUD ----
app.get('/api/products', (_req, res) => {
  const store = readStore();
  res.json(store.products);
});

app.post('/api/products', (req, res) => {
  const store = readStore();
  const body = req.body;
  const newProduct = {
    id: `prod-${Date.now()}`,
    slug: (body.name || 'product')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, ''),
    name: body.name || 'New Wellness Product',
    subtitle: body.subtitle || 'Premium Daily Formula',
    category: body.category || 'Wellness',
    badge: body.badge || 'NEW',
    accentColor: body.accentColor || '#f59e0b',
    price: Number(body.price) || 799,
    compareAtPrice: Number(body.compareAtPrice) || 1099,
    stock: Number(body.stock) || 50,
    servings: body.servings || '60 Capsules',
    rating: 5.0,
    reviewCount: 0,
    featured: body.featured !== false,
    active: body.active !== false,
    image: body.image || '/images/multivitamin.jpg',
    description: body.description || '',
    highlights: Array.isArray(body.highlights) ? body.highlights : [],
    ingredients: Array.isArray(body.ingredients) ? body.ingredients : [],
    howToUse: body.howToUse || 'Take daily with water after meals.',
  };
  store.products.push(newProduct);
  writeStore(store);
  res.status(201).json(newProduct);
});

app.put('/api/products/:id', (req, res) => {
  const store = readStore();
  const idx = store.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });
  store.products[idx] = {
    ...store.products[idx],
    ...req.body,
    price: req.body.price !== undefined ? Number(req.body.price) : store.products[idx].price,
    compareAtPrice:
      req.body.compareAtPrice !== undefined
        ? Number(req.body.compareAtPrice)
        : store.products[idx].compareAtPrice,
    stock: req.body.stock !== undefined ? Number(req.body.stock) : store.products[idx].stock,
  };
  writeStore(store);
  res.json(store.products[idx]);
});

app.delete('/api/products/:id', (req, res) => {
  const store = readStore();
  store.products = store.products.filter((p) => p.id !== req.params.id);
  writeStore(store);
  res.json({ deleted: true });
});

// ---- STORIES CRUD ----
app.get('/api/stories', (_req, res) => {
  const store = readStore();
  res.json(store.stories);
});

app.post('/api/stories', (req, res) => {
  const store = readStore();
  const body = req.body;
  const story = {
    id: `story-${Date.now()}`,
    title: body.title || 'New Story',
    badge: body.badge || 'UPDATE',
    caption: body.caption || '',
    image: body.image || '/images/hero-banner.jpg',
    productId: body.productId || (store.products[0]?.id ?? ''),
    active: body.active !== false,
    views: 1,
    createdAt: new Date().toISOString(),
  };
  store.stories.unshift(story);
  writeStore(store);
  res.status(201).json(story);
});

app.put('/api/stories/:id', (req, res) => {
  const store = readStore();
  const idx = store.stories.findIndex((s) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Story not found' });
  store.stories[idx] = { ...store.stories[idx], ...req.body };
  writeStore(store);
  res.json(store.stories[idx]);
});

app.post('/api/stories/:id/view', (req, res) => {
  const store = readStore();
  const story = store.stories.find((s) => s.id === req.params.id);
  if (story) {
    story.views = (story.views || 0) + 1;
    writeStore(store);
  }
  res.json({ ok: true });
});

app.delete('/api/stories/:id', (req, res) => {
  const store = readStore();
  store.stories = store.stories.filter((s) => s.id !== req.params.id);
  writeStore(store);
  res.json({ deleted: true });
});

// ---- REVIEWS & OWNER REPLIES ----
app.get('/api/reviews', (_req, res) => {
  const store = readStore();
  res.json(store.reviews);
});

app.post('/api/reviews', (req, res) => {
  const store = readStore();
  const body = req.body;
  const review = {
    id: `rev-${Date.now()}`,
    productId: body.productId || (store.products[0]?.id ?? ''),
    customerName: body.customerName || 'Verified Customer',
    location: body.location || 'India',
    rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
    title: body.title || 'Great product!',
    comment: body.comment || '',
    verified: true,
    status: 'approved',
    createdAt: new Date().toISOString(),
    reply: null,
  };
  store.reviews.unshift(review);

  // Recalculate product rating
  const prod = store.products.find((p) => p.id === review.productId);
  if (prod) {
    const prodRevs = store.reviews.filter(
      (r) => r.productId === prod.id && r.status === 'approved'
    );
    prod.reviewCount = prodRevs.length;
    prod.rating = Number(
      (prodRevs.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, prodRevs.length)).toFixed(1)
    );
  }

  writeStore(store);
  res.status(201).json(review);
});

app.put('/api/reviews/:id', (req, res) => {
  const store = readStore();
  const idx = store.reviews.findIndex((r) => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Review not found' });
  store.reviews[idx] = { ...store.reviews[idx], ...req.body };
  writeStore(store);
  res.json(store.reviews[idx]);
});

app.post('/api/reviews/:id/reply', (req, res) => {
  const store = readStore();
  const rev = store.reviews.find((r) => r.id === req.params.id);
  if (!rev) return res.status(404).json({ error: 'Review not found' });
  const text = (req.body.text || '').trim();
  rev.reply = text
    ? {
        text,
        repliedAt: new Date().toISOString(),
        author: req.body.author || 'Mental Parathe Wale Ji Team',
      }
    : null;
  writeStore(store);
  res.json(rev);
});

app.delete('/api/reviews/:id', (req, res) => {
  const store = readStore();
  store.reviews = store.reviews.filter((r) => r.id !== req.params.id);
  writeStore(store);
  res.json({ deleted: true });
});

// ---- COUPONS & DISCOUNT OFFERS ----
app.get('/api/coupons', (_req, res) => {
  const store = readStore();
  res.json(store.coupons);
});

app.post('/api/coupons', (req, res) => {
  const store = readStore();
  const body = req.body;
  const code = (body.code || '').toUpperCase().trim();
  if (!code) return res.status(400).json({ error: 'Coupon code is required' });
  const coupon = {
    id: `cpn-${Date.now()}`,
    code,
    type: body.type === 'flat' ? 'flat' : 'percent',
    value: Number(body.value) || 10,
    minOrder: Number(body.minOrder) || 0,
    maxDiscount: Number(body.maxDiscount) || 500,
    description: body.description || `${code} Special Discount`,
    active: body.active !== false,
    usageCount: 0,
    expiresAt: body.expiresAt || '2027-12-31',
  };
  store.coupons.unshift(coupon);
  writeStore(store);
  res.status(201).json(coupon);
});

app.put('/api/coupons/:id', (req, res) => {
  const store = readStore();
  const idx = store.coupons.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Coupon not found' });
  store.coupons[idx] = { ...store.coupons[idx], ...req.body };
  writeStore(store);
  res.json(store.coupons[idx]);
});

app.delete('/api/coupons/:id', (req, res) => {
  const store = readStore();
  store.coupons = store.coupons.filter((c) => c.id !== req.params.id);
  writeStore(store);
  res.json({ deleted: true });
});

app.post('/api/coupons/validate', (req, res) => {
  const store = readStore();
  const code = (req.body.code || '').toUpperCase().trim();
  const subtotal = Number(req.body.subtotal) || 0;
  const coupon = store.coupons.find((c) => c.code === code && c.active);
  if (!coupon) {
    return res.status(404).json({ valid: false, message: 'Invalid or expired coupon code.' });
  }
  if (subtotal < coupon.minOrder) {
    return res.status(400).json({
      valid: false,
      message: `Minimum order of ₹${coupon.minOrder} required for ${coupon.code}.`,
    });
  }
  let discount =
    coupon.type === 'percent'
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value;
  if (coupon.maxDiscount && discount > coupon.maxDiscount) {
    discount = coupon.maxDiscount;
  }
  res.json({ valid: true, coupon, discount });
});

// ---- ORDERS & ANALYTICS ----
app.get('/api/orders', (_req, res) => {
  const store = readStore();
  res.json(store.orders);
});

app.get('/api/orders/:id', (req, res) => {
  const store = readStore();
  const order = store.orders.find(
    (o) => o.id.toLowerCase() === req.params.id.toLowerCase().trim()
  );
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.post('/api/orders', (req, res) => {
  const store = readStore();
  const body = req.body;
  const orderNumber = 1045 + store.orders.length;
  const newOrder = {
    id: `MPWJ-${orderNumber}`,
    customerName: body.customerName || 'Guest Customer',
    phone: body.phone || '',
    email: body.email || '',
    address: body.address || '',
    paymentMethod: body.paymentMethod || 'UPI',
    items: Array.isArray(body.items) ? body.items : [],
    subtotal: Number(body.subtotal) || 0,
    discount: Number(body.discount) || 0,
    couponCode: body.couponCode || null,
    shipping: Number(body.shipping) || 0,
    total: Number(body.total) || 0,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };

  // Decrement stock
  for (const item of newOrder.items) {
    const prod = store.products.find((p) => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - (Number(item.quantity) || 1));
    }
  }

  // Increment coupon usage
  if (newOrder.couponCode) {
    const cpn = store.coupons.find((c) => c.code === newOrder.couponCode);
    if (cpn) cpn.usageCount = (cpn.usageCount || 0) + 1;
  }

  store.orders.unshift(newOrder);
  writeStore(store);
  res.status(201).json(newOrder);
});

app.put('/api/orders/:id/status', (req, res) => {
  const store = readStore();
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.status = req.body.status || order.status;
  writeStore(store);
  res.json(order);
});

// Serve built frontend in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Mental Parathe Wale Ji API running at http://localhost:${PORT}`);
});
