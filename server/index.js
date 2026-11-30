/* Mushko BD server — Node 18+ built-ins only. Run: node server/index.js */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const store = require('./store'), auth = require('./auth'), notifier = require('./notify'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), PUB = path.join(ROOT, 'public'), UP = path.join(PUB, 'uploads');
try { for (const l of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split('\n')) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch {}
const PORT = +process.env.PORT || 3000;
// যোগাযোগের তথ্য একই ফাইল (public/js/config/contact.js) থেকে — ওয়েবসাইটের সাথে সবসময় একই থাকে
const CONTACT = (() => { const sb = { MB: {} }; sb.window = sb; vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(PUB, 'js/config/contact.js'), 'utf8'), sb); return sb.MB.contact; })();
// ডেলিভারি চার্জ: .env এ DELIVERY_CHARGE=60 দিলে সার্ভার মোটের সাথে যোগ করে (খালি = যোগ হয় না)
const DELIVERY = process.env.DELIVERY_CHARGE ? +process.env.DELIVERY_CHARGE : null;
const FREE_OVER = process.env.FREE_DELIVERY_OVER ? +process.env.FREE_DELIVERY_OVER : null;
const db = store.load(); db.meta = db.meta || {};
if (!db.meta.secret) db.meta.secret = crypto.randomBytes(32).toString('hex');
auth.setSecret(db.meta.secret);
// Admin account: ADMIN_EMAIL / ADMIN_PASSWORD (.env). Password না দিলে প্রথমবার র‍্যান্ডম পাসওয়ার্ড কনসোলে দেখায়।
const adminEmail = (process.env.ADMIN_EMAIL || 'admin@mushkobd.local').toLowerCase();
if (process.env.ADMIN_PASSWORD) db.meta.admin = { email: adminEmail, pw: auth.hash(process.env.ADMIN_PASSWORD) };
else if (!db.meta.admin) { const pw = crypto.randomBytes(9).toString('base64url'); db.meta.admin = { email: adminEmail, pw: auth.hash(pw) };
  console.log(`\n  FIRST RUN — admin login:  ${adminEmail}  /  ${pw}\n  (এটি এখনই লিখে রাখুন; .env এ ADMIN_PASSWORD দিলে বদলানো যায়)\n`); }
store.save();

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json' };
const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
const readBody = (req, max = 6e6) => new Promise((ok, no) => { let n = 0; const c = []; req.on('data', d => { n += d.length; if (n > max) { no(new Error('too large')); req.destroy(); } else c.push(d); }); req.on('end', () => { try { ok(c.length ? JSON.parse(Buffer.concat(c)) : {}); } catch { no(new Error('bad json')); } }); });
const tries = {}; const limited = (ip, key) => { const k = ip + key, now = Date.now(); tries[k] = (tries[k] || []).filter(t => now - t < 9e5); tries[k].push(now); return tries[k].length > 10; };
const normPhone = p => { let s = String(p || '').replace(/[\s\-()]/g, ''); if (s.startsWith('+88')) s = s.slice(3); else if (s.startsWith('88')) s = s.slice(2); return s; };
const validPhone = p => /^01[3-9]\d{8}$/.test(normPhone(p));
const clean = (s, n = 300) => String(s ?? '').trim().slice(0, n);
const user = (req, role) => { const t = (req.headers.authorization || '').replace('Bearer ', ''); const p = auth.check(t); return p && p.role === role ? p : null; };
const pubCustomer = c => ({ id: c.id, name: c.name, email: c.email, phone: c.phone, addresses: c.addresses || [] });

function priceOrder(items) {                       // সার্ভার নিজে দাম হিসাব করে — ক্লায়েন্টের দাম বিশ্বাস করে না
  const lines = []; let sub = 0;
  for (const it of items || []) {
    const p = db.products.find(x => x.id === it.id); const q = Math.floor(+it.qty);
    if (!p || !p.active) throw new Error('Product not available: ' + it.id);
    if (!(q >= 1 && q <= 100)) throw new Error('Invalid quantity for ' + p.name.en);
    if (p.stock != null && q > p.stock) throw new Error('Not enough stock for ' + p.name.en);
    lines.push({ id: p.id, name: p.name, weight: p.weight, image: p.images?.[0], unitPrice: p.price, qty: q, total: p.price * q }); sub += p.price * q;
  }
  if (!lines.length) throw new Error('Cart is empty');
  let del = DELIVERY == null ? null : (FREE_OVER != null && sub >= FREE_OVER ? 0 : DELIVERY);
  return { lines, subtotal: sub, delivery: del, total: sub + (del || 0) };
}
const orderId = () => { const d = new Date(); const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  let id; do { id = `MB-${ymd}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`; } while (db.orders.some(o => o.id === id)); return id; };
const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const safeNotif = n => Object.fromEntries(Object.entries(n || {}).map(([k, v]) => [k, { status: v.status }]));   // গ্রাহককে error বিস্তারিত দেখানো হয় না
const pubOrder = o => ({ ...o, notifications: safeNotif(o.notifications) });

async function api(req, res, url) {
  const m = req.method, p = url.pathname, ip = req.socket.remoteAddress;
  const body = ['POST', 'PUT', 'PATCH'].includes(m) ? await readBody(req) : {};
  const ADMIN = () => { const a = user(req, 'admin'); if (!a) { send(res, 401, { error: 'Admin login required' }); return null; } return a; };
  // ---- public ----
  if (m === 'GET' && p === '/api/health') return send(res, 200, { ok: true, delivery: DELIVERY, freeOver: FREE_OVER });
  if (m === 'GET' && p === '/api/products') return send(res, 200, db.products.filter(x => x.active));
  if (m === 'GET' && p === '/api/categories') return send(res, 200, db.categories);
  if (m === 'GET' && p === '/api/plans') return send(res, 200, { plans: db.plans, courses: db.courses });
  if (m === 'GET' && p === '/api/reviews') return send(res, 200, db.reviews.filter(r => r.status === 'approved'));
  // ---- orders ----
  if (m === 'POST' && p === '/api/orders') {
    const c = body.customer || {}, name = clean(c.name, 100), phone = clean(c.phone, 20), address = clean(c.address, 300);
    const errs = {}; if (name.length < 2) errs.name = 'Name required'; if (!validPhone(phone)) errs.phone = 'Valid Bangladeshi mobile number required'; if (address.length < 5) errs.address = 'Address required';
    if (Object.keys(errs).length) return send(res, 400, { error: 'Validation failed', fields: errs });
    let priced; try { priced = priceOrder(body.items); } catch (e) { return send(res, 400, { error: e.message }); }
    const cu = user(req, 'customer');
    const order = { id: orderId(), createdAt: new Date().toISOString(), status: 'pending', customerId: cu?.id || null,
      customer: { name, phone: normPhone(phone), email: clean(c.email, 120), address, district: clean(c.district, 60), area: clean(c.area, 60), notes: clean(c.notes, 500) },
      items: priced.lines, subtotal: priced.subtotal, delivery: priced.delivery, total: priced.total, paymentStatus: 'unpaid', payment: 'cash-on-delivery-or-to-be-arranged' };
    db.orders.push(order); store.save();                                   // আগে অর্ডার সংরক্ষণ — নোটিফিকেশন ব্যর্থ হলেও অর্ডার হারায় না
    try { order.notifications = await notifier.notifyOrder(order, CONTACT); } catch (e) { order.notifications = { error: { status: 'failed', error: String(e.message).slice(0, 160) } }; }
    store.save(); return send(res, 201, pubOrder(order));
  }
  if (m === 'GET' && p === '/api/orders/track') {
    if (limited(ip, 'track')) return send(res, 429, { error: 'Too many attempts' });
    const o = db.orders.find(x => x.id === (url.searchParams.get('id') || '').toUpperCase().trim());
    if (!o || o.customer.phone !== normPhone(url.searchParams.get('phone'))) return send(res, 404, { error: 'Order not found' });
    return send(res, 200, pubOrder(o));
  }
  // ---- customer accounts ----
  if (m === 'POST' && p === '/api/auth/register') {
    if (limited(ip, 'reg')) return send(res, 429, { error: 'Too many attempts' });
    const email = clean(body.email, 120).toLowerCase(), name = clean(body.name, 100), phone = clean(body.phone, 20);
    if (!/^\S+@\S+\.\S+$/.test(email) || name.length < 2 || !validPhone(phone) || String(body.password || '').length < 8) return send(res, 400, { error: 'Name, valid email, valid phone and a password of 8+ characters are required' });
    if (db.customers.some(c => c.email === email)) return send(res, 409, { error: 'Email already registered' });
    const c = { id: 'C' + crypto.randomBytes(4).toString('hex'), name, email, phone: normPhone(phone), pw: auth.hash(body.password), addresses: [], createdAt: new Date().toISOString() };
    db.customers.push(c); store.save(); return send(res, 201, { token: auth.sign({ role: 'customer', id: c.id }, 6048e5), customer: pubCustomer(c) });
  }
  if (m === 'POST' && p === '/api/auth/login') {
    if (limited(ip, 'login')) return send(res, 429, { error: 'Too many attempts. Try later.' });
    const c = db.customers.find(x => x.email === clean(body.email, 120).toLowerCase());
    if (!c || !auth.verify(String(body.password || ''), c.pw)) return send(res, 401, { error: 'Wrong email or password' });
    return send(res, 200, { token: auth.sign({ role: 'customer', id: c.id }, 6048e5), customer: pubCustomer(c) });
  }
  if (p.startsWith('/api/me')) {
    const cu = user(req, 'customer'); const c = cu && db.customers.find(x => x.id === cu.id); if (!c) return send(res, 401, { error: 'Sign in required' });
    if (m === 'GET' && p === '/api/me') return send(res, 200, pubCustomer(c));
    if (m === 'GET' && p === '/api/me/orders') return send(res, 200, db.orders.filter(o => o.customerId === c.id || o.customer.phone === c.phone).reverse().map(pubOrder));
    if (m === 'PUT' && p === '/api/me') {
      if (body.name) c.name = clean(body.name, 100); if (body.phone && validPhone(body.phone)) c.phone = normPhone(body.phone);
      if (Array.isArray(body.addresses)) c.addresses = body.addresses.slice(0, 5).map(a => ({ label: clean(a.label, 40), address: clean(a.address, 300), district: clean(a.district, 60), area: clean(a.area, 60) }));
      store.save(); return send(res, 200, pubCustomer(c));
    }
  }
  // ---- reviews (verified = customer has a delivered order with this product) ----
  if (m === 'POST' && p === '/api/reviews') {
    const cu = user(req, 'customer'); const c = cu && db.customers.find(x => x.id === cu.id); if (!c) return send(res, 401, { error: 'Sign in to write a review' });
    const rating = Math.round(+body.rating), text = clean(body.text, 800); if (!(rating >= 1 && rating <= 5) || text.length < 5) return send(res, 400, { error: 'Rating (1-5) and review text required' });
    const verified = db.orders.some(o => (o.customerId === c.id || o.customer.phone === c.phone) && o.status === 'delivered' && o.items.some(i => i.id === body.productId));
    db.reviews.push({ id: 'R' + crypto.randomBytes(4).toString('hex'), customerName: c.name, rating, text, productId: clean(body.productId, 60), date: new Date().toISOString().slice(0, 10), verified, status: 'pending' });
    store.save(); return send(res, 201, { ok: true, message: 'Review submitted for approval' });
  }
  // ---- admin ----
  if (m === 'POST' && p === '/api/admin/login') {
    if (limited(ip, 'alogin')) return send(res, 429, { error: 'Too many attempts. Try later.' });
    const a = db.meta.admin; if (clean(body.email, 120).toLowerCase() !== a.email || !auth.verify(String(body.password || ''), a.pw)) return send(res, 401, { error: 'Wrong email or password' });
    return send(res, 200, { token: auth.sign({ role: 'admin', id: 'admin' }, 288e5) });
  }
  if (p.startsWith('/api/admin/')) {
    if (!ADMIN()) return;
    const seg = p.split('/').slice(3), [col, id] = seg;
    if (m === 'GET' && col === 'stats') { const o = db.orders; return send(res, 200, { products: db.products.length, activeProducts: db.products.filter(x => x.active).length, orders: o.length, pending: o.filter(x => x.status === 'pending').length, completed: o.filter(x => x.status === 'delivered').length, customers: db.customers.length, pendingReviews: db.reviews.filter(r => r.status === 'pending').length, notify: notifier.status(), contact: { email: CONTACT.email, whatsapp: CONTACT.whatsapp, phone: CONTACT.phone } }); }
    if (m === 'GET' && col === 'orders') return send(res, 200, [...db.orders].reverse());
    if (m === 'PATCH' && col === 'orders') { const o = db.orders.find(x => x.id === id); if (!o || !STATUSES.includes(body.status)) return send(res, 400, { error: 'Bad order or status' }); o.status = body.status; if (body.paymentStatus) o.paymentStatus = clean(body.paymentStatus, 20); store.save(); return send(res, 200, o); }
    if (m === 'GET' && col === 'customers') return send(res, 200, db.customers.map(pubCustomer));
    if (m === 'GET' && col === 'products') return send(res, 200, db.products);
    if (col === 'products' && ['POST', 'PUT'].includes(m)) {
      const b = body, rec = { id: m === 'POST' ? clean(b.id, 50).toLowerCase().replace(/[^a-z0-9-]/g, '-') : id, category: clean(b.category, 40), name: { en: clean(b.name?.en, 150), bn: clean(b.name?.bn, 150) },
        price: Math.max(0, +b.price || 0), sample: !!b.sample, weight: clean(b.weight, 30), images: (Array.isArray(b.images) ? b.images : []).map(x => clean(x, 200)).filter(x => /^(assets|uploads)\/[\w\-./]+$/.test(x)),
        description: { en: clean(b.description?.en, 1000), bn: clean(b.description?.bn, 1000) }, stock: Math.max(0, Math.floor(+b.stock || 0)), active: b.active !== false, featured: !!b.featured, brand: clean(b.brand || 'Mushko BD', 60), sku: clean(b.sku, 40) };
      if (!rec.id || !rec.name.en || !rec.category) return send(res, 400, { error: 'ID, English name and category required' });
      const i = db.products.findIndex(x => x.id === rec.id);
      if (m === 'POST') { if (i >= 0) return send(res, 409, { error: 'Product ID already exists' }); db.products.push(rec); } else { if (i < 0) return send(res, 404, { error: 'Not found' }); db.products[i] = rec; }
      store.save(); return send(res, 200, rec);
    }
    if (m === 'DELETE' && col === 'products') { db.products = db.products.filter(x => x.id !== id); store.save(); return send(res, 200, { ok: true }); }
    if (col === 'categories' && m === 'POST') { const c = { id: clean(body.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, '-'), name: { en: clean(body.name?.en, 80), bn: clean(body.name?.bn, 80) } }; if (!c.id || !c.name.en) return send(res, 400, { error: 'ID and English name required' }); const i = db.categories.findIndex(x => x.id === c.id); if (i >= 0) db.categories[i] = c; else db.categories.push(c); store.save(); return send(res, 200, c); }
    if (col === 'categories' && m === 'DELETE') { if (db.products.some(x => x.category === id)) return send(res, 400, { error: 'Category has products' }); db.categories = db.categories.filter(x => x.id !== id); store.save(); return send(res, 200, { ok: true }); }
    if (col === 'plans' && m === 'PUT') { const pl = db.plans.find(x => x.id === id); if (!pl) return send(res, 404, { error: 'Not found' }); if (body.name) pl.name = { en: clean(body.name.en, 80), bn: clean(body.name.bn, 80) }; if (body.priceLabel) pl.priceLabel = { en: clean(body.priceLabel.en, 80), bn: clean(body.priceLabel.bn, 80) }; pl.price = body.price == null || body.price === '' ? null : +body.price; if (body.features) pl.features = { en: body.features.en.map(x => clean(x, 100)), bn: body.features.bn.map(x => clean(x, 100)) }; store.save(); return send(res, 200, pl); }
    if (col === 'reviews') { if (m === 'GET') return send(res, 200, db.reviews); const r = db.reviews.find(x => x.id === id); if (!r) return send(res, 404, { error: 'Not found' }); if (m === 'PATCH') { r.status = body.status === 'approved' ? 'approved' : 'hidden'; store.save(); return send(res, 200, r); } if (m === 'DELETE') { db.reviews = db.reviews.filter(x => x.id !== id); store.save(); return send(res, 200, { ok: true }); } }
    if (m === 'POST' && col === 'upload') {                   // ছবি আপলোড: base64 → public/uploads
      const buf = Buffer.from(String(body.data || ''), 'base64'); const sig = buf.subarray(0, 12);
      const ext = sig[0] === 0x89 && sig[1] === 0x50 ? 'png' : sig[0] === 0xff && sig[1] === 0xd8 ? 'jpg' : sig.toString('ascii', 0, 4) === 'RIFF' && sig.toString('ascii', 8, 12) === 'WEBP' ? 'webp' : null;
      if (!ext || buf.length > 4e6) return send(res, 400, { error: 'Only PNG, JPG or WEBP up to 4MB' });
      fs.mkdirSync(UP, { recursive: true }); const name = crypto.randomBytes(8).toString('hex') + '.' + ext; fs.writeFileSync(path.join(UP, name), buf); return send(res, 201, { path: 'uploads/' + name });
    }
  }
  return send(res, 404, { error: 'Not found' });
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    let f = path.normalize(path.join(PUB, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)));
    if (!f.startsWith(PUB + path.sep) && f !== PUB) { res.writeHead(403); return res.end('Forbidden'); }
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(PUB, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': f.includes('uploads') || f.includes('assets') ? 'public, max-age=86400' : 'no-cache' });
    fs.createReadStream(f).pipe(res);
  } catch (e) { if (!res.headersSent) send(res, e.message === 'too large' ? 413 : 400, { error: e.message }); else res.end(); }
}).listen(PORT, () => console.log(`Mushko BD running → http://localhost:${PORT}   (admin: http://localhost:${PORT}/#admin)`));
