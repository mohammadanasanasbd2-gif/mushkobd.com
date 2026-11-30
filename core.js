/* ===== CORE: state, translation, helpers, cart ===== */
(function () {
  const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  MB.ls = ls; MB.sv = sv;
  MB.state = { lang: ls('mb_lang', 'en'), cart: ls('mb_cart', {}), q: '', qc: '', products: [], categories: [], plans: [], courses: [], reviews: [], backend: false, customer: null, tab: 0, qty: 1 };
  const S = MB.state;
  // t('co.title') → বর্তমান ভাষার লেখা; {n} জাতীয় ভ্যারিয়েবল সাপোর্ট করে
  MB.t = (key, vars) => {
    const get = o => key.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
    let v = get(MB.locales[S.lang]); if (v == null) v = get(MB.locales.en); if (v == null) return key;
    if (vars && typeof v === 'string') for (const k in vars) v = v.replace('{' + k + '}', vars[k]); return v;
  };
  MB.L = o => (o && (o[S.lang] || o.en)) || '';                         // {en,bn} অবজেক্ট থেকে বর্তমান ভাষা
  MB.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  MB.money = n => MB.brand.currency + Number(n).toLocaleString(S.lang === 'bn' ? 'bn-BD' : 'en-US');
  MB.$ = s => document.querySelector(s);
  MB.toast = m => { const e = document.createElement('div'); e.className = 'toast'; e.textContent = m; e.setAttribute('role', 'status'); document.body.append(e); setTimeout(() => e.remove(), 2200); };
  MB.product = id => S.products.find(p => p.id === id);
  MB.category = id => S.categories.find(c => c.id === id);
  MB.catName = id => MB.L(MB.category(id)?.name) || id;
  MB.inStock = p => p.active !== false && p.stock > 0;
  MB.img = (p, i = 0) => (p.images && p.images[i]) || 'assets/logo/mushko-logo.png';
  MB.date = iso => new Date(iso).toLocaleString(S.lang === 'bn' ? 'bn-BD' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  MB.validPhone = p => /^(\+?88)?01[3-9]\d{8}$/.test(String(p).replace(/[\s-]/g, ''));

  // ---- Theme (light/dark) — সুইচ চাপলে বদলায়, ব্রাউজারে মনে রাখে; প্রথমবার ডিভাইসের থিম অনুসরণ করে (index.html এর head স্ক্রিপ্ট) ----
  MB.theme = {
    icon: th => th === 'dark' ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    get: () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
    apply(th) {
      const r = document.documentElement, st = r.style, c = MB.brand.colors; r.dataset.theme = th;
      st.setProperty('--navy', c.navy); st.setProperty('--teal', c.teal);
      for (const [v, k] of [['--bg', 'bg'], ['--surf', 'surface'], ['--ink', 'ink'], ['--cyan', 'cyan']]) th === 'light' ? st.setProperty(v, c[k]) : st.removeProperty(v);   // brand.js এর রঙ শুধু light এ
      const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'dark' ? '#0e1a2c' : c.navy;
    },
    toggle() { const n = this.get() === 'dark' ? 'light' : 'dark'; this.apply(n); sv('mb_theme', n); return n; }
  };
  // ---- Cart (localStorage 'mb_cart' = { productId: qty }) — ভাষা বদলালেও কার্ট থাকে ----
  const save = () => { sv('mb_cart', S.cart); MB.router && MB.router.chrome(); };
  MB.cart = {
    count: () => Object.keys(S.cart).filter(MB.product).reduce((a, k) => a + S.cart[k], 0),
    lines: () => Object.keys(S.cart).map(MB.product).filter(Boolean).map(p => ({ p, qty: S.cart[p.id], total: p.price * S.cart[p.id] })),
    subtotal() { return this.lines().reduce((a, l) => a + l.total, 0); },
    delivery() { const d = MB.pricing.deliveryCharge; if (d == null) return null; const f = MB.pricing.freeDeliveryOver; return f != null && this.subtotal() >= f ? 0 : d; },
    total() { return this.subtotal() + (this.delivery() || 0); },
    add(id, q = 1) { const p = MB.product(id); if (!p || !MB.inStock(p)) return; S.cart[id] = Math.min((S.cart[id] || 0) + q, p.stock); save(); },
    set(id, q) { const p = MB.product(id); if (q < 1) delete S.cart[id]; else S.cart[id] = Math.min(q, p ? p.stock : q); save(); },
    buyNow(id, q) { const p = MB.product(id); if (!p || !MB.inStock(p)) return; S.cart[id] = Math.min(q, p.stock); save(); location.hash = '#checkout'; },   // বসানো (যোগ নয়) — তাই ডুপ্লিকেট হয় না
    clear() { S.cart = {}; save(); }
  };
})();
