/* ===== SERVICES: backend API, products, orders, auth, WhatsApp ===== */
MB.api = {
  async req(method, url, body, tokenType) {
    const h = { 'Content-Type': 'application/json' };
    const tok = tokenType === 'admin' ? sessionStorage.getItem('mb_admin') : tokenType === 'customer' ? localStorage.getItem('mb_token') : null;
    if (tok) h.Authorization = 'Bearer ' + tok;
    try { const r = await fetch(url, { method, headers: h, body: body ? JSON.stringify(body) : undefined }); const data = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, data }; }
    catch (e) { return { ok: false, network: true, status: 0, data: {} }; }
  }
};
MB.productService = {            // ব্যাকএন্ড থাকলে সার্ভার থেকে, না থাকলে data/*.js থেকে ডেটা নেয়
  async load() {
    const S = MB.state, h = await MB.api.req('GET', 'api/health');
    if (h.ok) {
      S.backend = true; MB.pricing.deliveryCharge = h.data.delivery; MB.pricing.freeDeliveryOver = h.data.freeOver;
      const [p, c, pl, r] = await Promise.all(['products', 'categories', 'plans', 'reviews'].map(x => MB.api.req('GET', 'api/' + x)));
      S.products = p.data; S.categories = c.data; S.plans = pl.data.plans; S.courses = pl.data.courses; S.reviews = r.data;
    } else { S.backend = false; S.products = MB.data.products; S.categories = MB.data.categories; S.plans = MB.data.plans; S.courses = MB.data.courses; S.reviews = MB.data.reviews; }
    for (const id of Object.keys(S.cart)) if (!MB.product(id)) delete S.cart[id];   // মুছে ফেলা পণ্য কার্ট থেকে বাদ
  }
};
MB.orderService = {
  // Node সার্ভার থাকলে সেখানে সেভ; না থাকলে (Vercel স্ট্যাটিক) Web3Forms দিয়ে আপনার ইমেইলে।
  create(customer) {
    if (MB.state.backend) return MB.api.req('POST', 'api/orders', { customer, items: MB.cart.lines().map(l => ({ id: l.p.id, qty: l.qty })), lang: MB.state.lang }, 'customer');
    return this.createViaWeb3Forms(customer);
  },
  async createViaWeb3Forms(customer) {
    const O = MB.orders, cur = MB.brand.currency;
    if (!O.web3formsKey) return { ok: false, data: { error: MB.t('co.notAvailable') } };            // কী না থাকলে ভুয়া সফলতা দেখাই না
    const lines = MB.cart.lines(); if (!lines.length) return { ok: false, data: { error: MB.t('co.vCart') } };
    const rnd = Array.from(crypto.getRandomValues(new Uint8Array(2)), b => b.toString(16).padStart(2, '0')).join('').toUpperCase(), d = new Date();
    const id = `MB-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${rnd}`;
    const order = { id, createdAt: d.toISOString(), status: 'pending', customer, paymentStatus: 'unpaid',
      items: lines.map(l => ({ id: l.p.id, name: l.p.name, weight: l.p.weight, image: l.p.images && l.p.images[0], unitPrice: l.p.price, qty: l.qty, total: l.total })),
      subtotal: MB.cart.subtotal(), delivery: MB.cart.delivery(), total: MB.cart.total() };
    const payload = { access_key: O.web3formsKey, subject: `${O.subject} ${id} — ${customer.name} — ${cur}${order.total}`, from_name: 'Mushko BD website',
      order_id: id, order_date: d.toLocaleString('en-GB'), customer_name: customer.name, customer_phone: customer.phone,
      address: [customer.address, customer.district, customer.area].filter(Boolean).join(', '), order_notes: customer.notes || '-',
      items: order.items.map(i => `${i.name.en} (${i.weight}) x ${i.qty} @ ${cur}${i.unitPrice} = ${cur}${i.total}`).join('\n'),
      subtotal: cur + order.subtotal, delivery: order.delivery == null ? 'to be confirmed' : cur + order.delivery, total: cur + order.total,
      payment: 'NOT PAID (no online payment)', note: 'Prices were calculated in the customer browser from the website product list. Please confirm before delivery.' };
    if (customer.email) payload.email = customer.email;                                              // Web3Forms এটাকে reply-to হিসেবে ব্যবহার করে
    try {
      const r = await fetch(O.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.success === true) { order.notifications = { email: { status: 'sent' } }; return { ok: true, data: order }; }
      return { ok: false, data: { error: j.message ? String(j.message).slice(0, 160) : 'HTTP ' + r.status } };
    } catch (e) { return { ok: false, network: true, data: {} }; }
  },
  track(id, phone) { return MB.api.req('GET', `api/orders/track?id=${encodeURIComponent(id)}&phone=${encodeURIComponent(phone)}`); },
  mine() { return MB.api.req('GET', 'api/me/orders', null, 'customer'); }
};
MB.authService = {
  token: () => localStorage.getItem('mb_token'),
  async login(email, password) { const r = await MB.api.req('POST', 'api/auth/login', { email, password }); if (r.ok) { localStorage.setItem('mb_token', r.data.token); MB.state.customer = r.data.customer; } return r; },
  async register(b) { const r = await MB.api.req('POST', 'api/auth/register', b); if (r.ok) { localStorage.setItem('mb_token', r.data.token); MB.state.customer = r.data.customer; } return r; },
  async restore() { if (!this.token() || !MB.state.backend) return; const r = await MB.api.req('GET', 'api/me', null, 'customer'); if (r.ok) MB.state.customer = r.data; else localStorage.removeItem('mb_token'); },
  logout() { localStorage.removeItem('mb_token'); MB.state.customer = null; }
};
MB.whatsapp = {                  // ক্রেতা নিজে Send চাপলেই বার্তা যায় — ওয়েবসাইট নিজে পাঠাতে পারে না
  link: text => `https://wa.me/${MB.contact.whatsapp}?text=${encodeURIComponent(text)}`,
  product: (p, q) => MB.whatsapp.link(`Hello Mushko BD, I want to order:\n• ${p.name.en} (${p.weight}) × ${q}\nPrice: ${MB.brand.currency}${p.price} each\nTotal: ${MB.brand.currency}${p.price * q}\n${p.sample ? '(Sample price — please confirm)' : ''}`),
  plain: txt => MB.whatsapp.link(txt)
};
