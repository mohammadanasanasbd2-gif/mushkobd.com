/* ===== PAGE: Admin Dashboard (route: #admin) =====
 * সুরক্ষা: লগইন সার্ভারে যাচাই হয় (signed token)। প্রতিটি /api/admin/* রিকোয়েস্ট সার্ভার নিজে অনুমতি যাচাই করে —
 * ফ্রন্টএন্ড লুকিয়ে রাখা নয়। Admin ইমেইল/পাসওয়ার্ড .env ফাইলে (ADMIN_EMAIL, ADMIN_PASSWORD)।
 * Admin UI শুধু ইংরেজিতে (মালিকের জন্য)। */
MB.admin = { tab: 'overview', d: {}, edit: null, loaded: false, msg: '' };
(function () {
  const A = MB.admin, e = MB.esc, api = (m, u, b) => MB.api.req(m, 'api/admin/' + u, b, 'admin');
  const token = () => sessionStorage.getItem('mb_admin');
  const ST = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'], STL = { pending: 'Pending Confirmation', confirmed: 'Confirmed', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };
  const re = () => MB.router.render();
  A.load = async () => {
    const r = await Promise.all(['stats', 'orders', 'products', 'customers', 'reviews'].map(x => api('GET', x)));
    if (r.some(x => x.status === 401)) { sessionStorage.removeItem('mb_admin'); A.loaded = false; return re(); }
    [A.d.stats, A.d.orders, A.d.products, A.d.customers, A.d.reviews] = r.map(x => x.data); A.d.categories = MB.state.categories; A.d.plans = MB.state.plans; A.loaded = true; re();
  };
  const card = (l, v) => `<div class="box stat"><div class="meta">${l}</div><div class="big2">${v}</div></div>`;
  const field = (id, l, v = '', ty = 'text', extra = '') => `<div><label for="${id}">${l}</label><input id="${id}" type="${ty}" value="${e(v)}" ${extra}></div>`;
  const views = {
    overview: () => { const s = A.d.stats; return `<div class="grid4">${card('Total Products', s.products)}${card('Active Products', s.activeProducts)}${card('Total Orders', s.orders)}${card('Pending Orders', s.pending)}${card('Completed (Delivered)', s.completed)}${card('Total Customers', s.customers)}${card('Reviews awaiting approval', s.pendingReviews)}</div><div class="box" style="margin-top:14px"><h3>Order notifications</h3><p>Email: <b>${s.notify.email ? 'configured' : 'NOT configured'}</b> → ${e(s.contact.email)}<br>WhatsApp Business API: <b>${s.notify.whatsapp ? 'configured' : 'NOT configured'}</b> → +${e(s.contact.whatsapp)}<br>Webhook: <b>${s.notify.webhook ? 'configured' : 'not configured'}</b></p><p class="meta">Set these in the server .env file (see README). Contact details come from js/config/contact.js. Each order below shows whether its notifications were sent or failed.</p></div><p class="meta">All numbers come from the real database — nothing here is sample data.</p>`; },
    products: () => { const p = A.edit; const form = p ? `<form id="prodForm" class="box"><h3>${p.isNew ? 'Add Product' : 'Edit Product'}</h3><div class="two-in">${field('pf-id', 'Product ID (letters, numbers, dashes)', p.id, 'text', p.isNew ? '' : 'disabled')}${field('pf-sku', 'SKU', p.sku)}${field('pf-en', 'Name (English)', p.name?.en)}${field('pf-bn', 'Name (Bangla)', p.name?.bn)}
      <div><label for="pf-cat">Category</label><select id="pf-cat" class="f">${A.d.categories.map(c => `<option value="${e(c.id)}" ${p.category === c.id ? 'selected' : ''}>${e(c.name.en)}</option>`).join('')}</select></div>${field('pf-w', 'Weight', p.weight)}${field('pf-price', 'Price (BDT)', p.price ?? '', 'number', 'min="0"')}${field('pf-stock', 'Stock quantity', p.stock ?? 0, 'number', 'min="0"')}</div>
      <label for="pf-de">Description (English)</label><textarea id="pf-de" rows="2">${e(p.description?.en)}</textarea><label for="pf-db">Description (Bangla)</label><textarea id="pf-db" rows="2">${e(p.description?.bn)}</textarea>
      <label for="pf-img">Images (paths, comma separated)</label><input id="pf-img" value="${e((p.images || []).join(', '))}"><label for="pf-file">Upload image (PNG/JPG/WEBP, max 4MB)</label><input id="pf-file" type="file" accept="image/png,image/jpeg,image/webp">
      <div class="checks"><label><input type="checkbox" id="pf-sample" ${p.sample ? 'checked' : ''}> Price is a sample (shows * note)</label><label><input type="checkbox" id="pf-active" ${p.active !== false ? 'checked' : ''}> Active (visible in shop)</label><label><input type="checkbox" id="pf-feat" ${p.featured ? 'checked' : ''}> Featured on home</label></div>
      <div class="row"><button class="btn t">Save product</button><button type="button" class="btn o" data-adm="pcancel">Cancel</button></div></form>` : '';
      return `<div class="row" style="margin-bottom:12px"><button class="btn t sm" data-adm="padd">+ Add Product</button></div>${form}<div class="scroll"><table class="tbl"><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr>${A.d.products.map(x => `<tr><td><img src="${e(MB.img(x))}" width="40" height="40" alt=""></td><td>${e(x.name.en)}<div class="meta">${e(x.id)}</div></td><td>${e(MB.catName(x.category))}</td><td>${MB.money(x.price)}${x.sample ? '*' : ''}</td><td>${x.stock}</td><td>${x.active ? 'Active' : 'Hidden'}</td><td><button class="btn o sm" data-adm="pedit" data-id="${e(x.id)}">Edit</button> <button class="btn o sm" data-adm="pdel" data-id="${e(x.id)}">Delete</button></td></tr>`).join('')}</table></div>`; },
    orders: () => !A.d.orders.length ? '<div class="empty">No orders yet.</div>' : A.d.orders.map(o => `<details class="box" style="margin-bottom:10px"><summary><b>${e(o.id)}</b> · ${e(o.customer.name)} · ${MB.money(o.total)} · <span class="tag">${STL[o.status]}</span> <span class="meta">${MB.date(o.createdAt)}</span></summary>
      <p><b>Phone:</b> <a href="tel:${e(o.customer.phone)}">${e(o.customer.phone)}</a> ${o.customer.email ? '· ' + e(o.customer.email) : ''}<br><b>Address:</b> ${e(o.customer.address)} ${e(o.customer.district)} ${e(o.customer.area)}<br><b>Notes:</b> ${e(o.customer.notes || '-')}</p>
      ${o.items.map(i => `<div class="sum"><span>${e(i.name.en)} × ${i.qty} @ ${MB.money(i.unitPrice)}</span><span>${MB.money(i.total)}</span></div>`).join('')}<div class="sum tt"><span>Total${o.delivery == null ? ' (delivery TBC)' : ''}</span><span>${MB.money(o.total)}</span></div>
      <p class="meta">Notifications: ${Object.entries(o.notifications || {}).map(([k, v]) => `${e(k)}: ${e(v.status)}${v.error ? ' (' + e(v.error) + ')' : ''}`).join(' · ') || 'none recorded'}</p><label>Status</label><select class="f" data-ostatus="${e(o.id)}">${ST.map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${STL[s]}</option>`).join('')}</select><label>Payment</label><select class="f" data-opay="${e(o.id)}"><option value="unpaid" ${o.paymentStatus === 'unpaid' ? 'selected' : ''}>Unpaid</option><option value="paid" ${o.paymentStatus === 'paid' ? 'selected' : ''}>Paid (marked manually)</option></select></details>`).join(''),
    categories: () => `<form id="catForm" class="box two-in">${field('cg-id', 'ID', '')}${field('cg-en', 'Name (English)')}${field('cg-bn', 'Name (Bangla)')}<div style="align-self:end"><button class="btn t">Add / update category</button></div></form>
      ${A.d.categories.map(c => `<div class="li sm" style="grid-template-columns:1fr auto"><div><b>${e(c.name.en)}</b> · ${e(c.name.bn)}<div class="meta">${e(c.id)}</div></div><button class="btn o sm" data-adm="cdel" data-id="${e(c.id)}">Delete</button></div>`).join('')}`,
    plans: () => A.d.plans.map(p => `<form class="box planF" data-id="${e(p.id)}" style="margin-bottom:12px"><h3>${e(p.name.en)}</h3><div class="two-in">${field('n-en-' + p.id, 'Name (English)', p.name.en)}${field('n-bn-' + p.id, 'Name (Bangla)', p.name.bn)}${field('pr-' + p.id, 'Price in BDT (empty = use label)', p.price ?? '', 'number')}<div></div>${field('l-en-' + p.id, 'Price label (English)', p.priceLabel.en)}${field('l-bn-' + p.id, 'Price label (Bangla)', p.priceLabel.bn)}</div>
      <label>Features (English, one per line)</label><textarea rows="3" id="fe-${e(p.id)}">${e(p.features.en.join('\n'))}</textarea><label>Features (Bangla, one per line)</label><textarea rows="3" id="fb-${e(p.id)}">${e(p.features.bn.join('\n'))}</textarea><button class="btn t sm" style="margin-top:10px">Save plan</button></form>`).join('') + '<p class="meta">Courses are defined in js/data/courses.js (course management structure). A course editor can be added later.</p>',
    reviews: () => !A.d.reviews.length ? '<div class="empty">No reviews submitted yet.</div>' : A.d.reviews.map(r => `<div class="box" style="margin-bottom:10px"><b>${'★'.repeat(r.rating)}</b> ${e(r.customerName)} · ${e(r.productId)} ${r.verified ? '· ✓ verified purchase' : '· (not verified)'} · <span class="tag">${e(r.status)}</span><p>${e(r.text)}</p><button class="btn t sm" data-adm="rok" data-id="${e(r.id)}">Approve</button> <button class="btn o sm" data-adm="rhide" data-id="${e(r.id)}">Hide</button> <button class="btn o sm" data-adm="rdel" data-id="${e(r.id)}">Delete</button></div>`).join(''),
    customers: () => !A.d.customers.length ? '<div class="empty">No registered customers yet.</div>' : `<div class="scroll"><table class="tbl"><tr><th>Name</th><th>Email</th><th>Phone</th></tr>${A.d.customers.map(c => `<tr><td>${e(c.name)}</td><td>${e(c.email)}</td><td>${e(c.phone)}</td></tr>`).join('')}</table></div>`
  };
  MB.pages.admin = () => {
    if (!MB.state.backend) return `<div class="w narrow"><h1 class="pt">Admin</h1><div class="warn">The Admin Dashboard needs the Mushko BD server (npm start). It is unavailable in static mode.</div></div>`;
    if (!token()) return `<div class="w narrow"><h1 class="pt">Admin Login</h1><form id="admLogin"><label for="ae">Email</label><input id="ae" type="email" autocomplete="username"><label for="aw">Password</label><input id="aw" type="password" autocomplete="current-password"><div class="err" id="admErr" role="alert">${e(A.msg)}</div><button class="btn t full" style="margin-top:12px">Sign in</button></form></div>`;
    if (!A.loaded) { A.load(); return '<div class="w"><div class="empty">Loading…</div></div>'; }
    const tabs = ['overview', 'products', 'orders', 'categories', 'plans', 'reviews', 'customers'];
    return `<div class="w"><div class="sh"><h1 class="pt" style="padding:0">Admin Dashboard</h1><button class="btn o sm" data-adm="logout">Sign out</button></div><div class="tabs">${tabs.map(k => `<button data-adm="tab" data-id="${k}" class="${A.tab === k ? 'on' : ''}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div><div style="padding:16px 0">${A.msg ? `<div class="warn">${e(A.msg)}</div>` : ''}${views[A.tab]()}</div></div>`;
  };
  const refreshPublic = async () => { await MB.productService.load(); A.d.categories = MB.state.categories; A.d.plans = MB.state.plans; };
  const v = id => document.getElementById(id).value.trim();
  document.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-adm]'); if (!b) return; const act = b.dataset.adm, id = b.dataset.id; A.msg = '';
    if (act === 'tab') { A.tab = id; A.edit = null; }
    else if (act === 'logout') { sessionStorage.removeItem('mb_admin'); A.loaded = false; }
    else if (act === 'padd') A.edit = { isNew: true, images: ['assets/products/spawn-bag.svg'], active: true, stock: 0, sample: true };
    else if (act === 'pedit') A.edit = { ...A.d.products.find(x => x.id === id) };
    else if (act === 'pcancel') A.edit = null;
    else if (act === 'pdel') { if (!confirm('Delete this product permanently?')) return; await api('DELETE', 'products/' + id); await A.load(); await refreshPublic(); }
    else if (act === 'cdel') { const r = await api('DELETE', 'categories/' + id); if (!r.ok) A.msg = r.data.error; await refreshPublic(); }
    else if (['rok', 'rhide'].includes(act)) { await api('PATCH', 'reviews/' + id, { status: act === 'rok' ? 'approved' : 'hidden' }); await A.load(); await refreshPublic(); }
    else if (act === 'rdel') { await api('DELETE', 'reviews/' + id); await A.load(); await refreshPublic(); }
    re();
  });
  document.addEventListener('change', async ev => {
    const t = ev.target;
    if (t.dataset.ostatus) { const r = await api('PATCH', 'orders/' + t.dataset.ostatus, { status: t.value }); A.msg = r.ok ? 'Order status updated.' : r.data.error; await A.load(); }
    else if (t.dataset.opay) { const o = A.d.orders.find(x => x.id === t.dataset.opay); const r = await api('PATCH', 'orders/' + o.id, { status: o.status, paymentStatus: t.value }); A.msg = r.ok ? 'Payment status updated.' : r.data.error; await A.load(); }
    else if (t.id === 'pf-file' && t.files[0]) {
      const f = t.files[0], rd = new FileReader(); rd.onload = async () => { const r = await api('POST', 'upload', { data: String(rd.result).split(',')[1] }); if (r.ok) { const i = document.getElementById('pf-img'); i.value = i.value ? i.value + ', ' + r.data.path : r.data.path; MB.toast('Image uploaded — now press Save product'); } else MB.toast(r.data.error || 'Upload failed'); }; rd.readAsDataURL(f);
    }
  });
  document.addEventListener('submit', async ev => {
    const f = ev.target;
    if (f.id === 'admLogin') { ev.preventDefault(); const r = await MB.api.req('POST', 'api/admin/login', { email: v('ae'), password: v('aw') }); if (r.ok) { sessionStorage.setItem('mb_admin', r.data.token); A.msg = ''; A.loaded = false; } else A.msg = r.data.error || 'Login failed'; re(); }
    else if (f.id === 'prodForm') { ev.preventDefault(); const p = A.edit, body = { id: p.isNew ? v('pf-id') : p.id, sku: v('pf-sku'), name: { en: v('pf-en'), bn: v('pf-bn') }, category: v('pf-cat'), weight: v('pf-w'), price: v('pf-price'), stock: v('pf-stock'), description: { en: v('pf-de'), bn: v('pf-db') }, images: v('pf-img').split(',').map(x => x.trim()).filter(Boolean), sample: document.getElementById('pf-sample').checked, active: document.getElementById('pf-active').checked, featured: document.getElementById('pf-feat').checked };
      const r = await api(p.isNew ? 'POST' : 'PUT', p.isNew ? 'products' : 'products/' + p.id, body); if (!r.ok) { A.msg = r.data.error || 'Save failed'; return re(); } A.edit = null; A.msg = 'Product saved.'; await A.load(); await refreshPublic(); re(); }
    else if (f.id === 'catForm') { ev.preventDefault(); const r = await api('POST', 'categories', { id: v('cg-id'), name: { en: v('cg-en'), bn: v('cg-bn') } }); A.msg = r.ok ? 'Category saved.' : r.data.error; await refreshPublic(); re(); }
    else if (f.classList.contains('planF')) { ev.preventDefault(); const id = f.dataset.id, lines = x => v(x).split('\n').map(s => s.trim()).filter(Boolean);
      const r = await api('PUT', 'plans/' + id, { name: { en: v('n-en-' + id), bn: v('n-bn-' + id) }, price: v('pr-' + id), priceLabel: { en: v('l-en-' + id), bn: v('l-bn-' + id) }, features: { en: lines('fe-' + id), bn: lines('fb-' + id) } }); A.msg = r.ok ? 'Plan saved.' : r.data.error; await refreshPublic(); re(); }
  });
})();
