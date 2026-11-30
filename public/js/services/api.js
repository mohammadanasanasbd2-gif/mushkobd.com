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
  create(customer) { return MB.api.req('POST', 'api/orders', { customer, items: MB.cart.lines().map(l => ({ id: l.p.id, qty: l.qty })), lang: MB.state.lang }, 'customer'); },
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
