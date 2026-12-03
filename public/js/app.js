/* ===== APP: router + global events. বাকি সব কিছু components/ ও pages/ ফোল্ডারে ===== */
MB.router = {
  chrome() {                                      // হেডার, ফুটার, বটম-নেভ আবার আঁকে
    const S = MB.state; document.documentElement.lang = S.lang;
    MB.$('#hd').innerHTML = MB.components.header(); MB.$('#ft').innerHTML = MB.components.footer(); MB.$('#bn').innerHTML = MB.components.bottomNav();
  },
  render() {
    const h = (location.hash || '#home').slice(1), P = MB.pages; let v;
    if (h === 'home') v = P.home(); else if (h === 'shop') v = P.shop(); else if (h.startsWith('shop-')) v = P.shop(h.slice(5)); else if (h.startsWith('p-')) v = P.product(h.slice(2));
    else if (h === 'learning') v = P.learning(); else if (h === 'cart') v = P.cart(); else if (h === 'checkout') v = P.checkout(); else if (h === 'about') v = P.about(); else if (h === 'contact') v = P.contact();
    else if (h === 'account') v = P.account(); else if (h === 'track') v = P.track(); else if (h.startsWith('order-')) v = P.order(h.slice(6)); else if (h === 'admin') v = P.admin(); else v = P.info();
    MB.$('#app').innerHTML = v; this.chrome(); this.reveal();
  },
  reveal() {                                      // স্ক্রল করলে হালকা fade-in; reduced-motion হলে CSS বন্ধ করে দেয়
    const els = document.querySelectorAll('.rv'); if (!('IntersectionObserver' in window)) { els.forEach(x => x.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .08 }); els.forEach(x => io.observe(x));
  }
};
(function () {
  const S = MB.state, R = () => MB.router.render(), $ = MB.$;
  // ---- clicks ----
  document.addEventListener('click', async ev => {
    // পণ্যের কার্ডের যেকোনো ফাঁকা জায়গায় চাপলেও বিস্তারিত পেজে যায় (বাটন/লিংকে চাপলে সেগুলোর নিজের কাজ হয়)
    const card = ev.target.closest('.card[data-href]'); if (card && !ev.target.closest('button,a,input,select,textarea,label')) { location.hash = card.dataset.href; return; }
    const c = ev.target.closest('button,a'); if (!c) return; const d = c.dataset;
    if (d.add) { MB.cart.add(d.add, d.qtyfrom ? S.qty : 1); MB.toast(MB.t('prod.added')); }
    else if (d.buy) MB.cart.buyNow(d.buy, S.qty);
    else if (d.pq) { S.qty += +d.pq; R(); }
    else if (d.tab) { S.tab = +d.tab; R(); }
    else if (d.img) { S.pimg = +d.img; R(); }
    else if (d.cq) { const [id, dl] = d.cq.split('|'); MB.cart.set(id, (S.cart[id] || 0) + +dl); R(); }
    else if (d.crm) { MB.cart.set(d.crm, 0); R(); }
    else if (d.review !== undefined) openReview(d.review);
    else if (d.auth) { ev.preventDefault(); S.authMode = d.auth; R(); }
    else if (d.acct) { S.acctTab = d.acct; if (d.acct === 'hist') loadOrders(); R(); }
    else if (d.logout !== undefined) { MB.authService.logout(); S.myOrders = null; location.hash = '#home'; R(); }
    else if (d.raddr !== undefined) { const a = S.customer.addresses.filter((_, i) => i !== +d.raddr); await saveProfile({ addresses: a }); }
    else if (c.id === 'th') { const n = MB.theme.toggle(); c.setAttribute('aria-checked', n === 'dark'); c.querySelector('.knob').innerHTML = MB.theme.icon(n); }
    else if (c.id === 'lg') { S.lang = S.lang === 'en' ? 'bn' : 'en'; MB.sv('mb_lang', S.lang); R(); }
    else if (c.id === 'mm') { const b = $('#mb'), a = MB.t('mm'); S.mi = (S.mi || 0); b.textContent = a[S.mi++ % a.length]; b.hidden = false; c.classList.remove('wig'); void c.offsetWidth; c.classList.add('wig'); clearTimeout(S.mt); S.mt = setTimeout(() => b.hidden = true, 4500); }
  });
  // ---- forms ----
  document.addEventListener('submit', async ev => {
    const f = ev.target, v = id => document.getElementById(id).value.trim();
    if (f.id === 'sf') { ev.preventDefault(); S.q = $('#sq').value; S.qc = $('#sc').value; location.hash === '#shop' ? R() : location.hash = '#shop'; }
    else if (f.id === 'coForm') { ev.preventDefault(); MB.submitOrder(); }
    else if (f.id === 'trackForm') { ev.preventDefault(); const r = await MB.orderService.track(v('ti'), v('tp')); S.tracked = r.ok ? r.data : false; R(); }
    else if (f.id === 'loginForm' || f.id === 'regForm') { ev.preventDefault(); const reg = f.id === 'regForm';
      const r = reg ? await MB.authService.register({ name: v('rn'), phone: v('rp'), email: v('re'), password: v('rw') }) : await MB.authService.login(v('le'), v('lw'));
      if (r.ok) { S.acctTab = 'profile'; R(); } else $('#authMsg').textContent = r.network ? MB.t('acc.offline') : (r.data.error || MB.t('err.gen')); }
    else if (f.id === 'profForm') { ev.preventDefault(); await saveProfile({ name: v('pn'), phone: v('pp') }); }
    else if (f.id === 'addrForm') { ev.preventDefault(); if (v('aa').length < 5) return; await saveProfile({ addresses: [...(S.customer.addresses || []), { label: v('al'), address: v('aa'), district: v('ad'), area: v('ar') }] }); }
    else if (f.id === 'reviewForm') { ev.preventDefault(); const r = await MB.api.req('POST', 'api/reviews', { productId: v('rvp'), rating: v('rvr'), text: v('rvt') }, 'customer'); $('#rvform').innerHTML = `<div class="${r.ok ? 'ok' : 'warn'}" style="margin-top:12px">${r.ok ? MB.t('rev.thanks') : MB.esc(r.data.error || MB.t('err.gen'))}</div>`; }
  });
  // মোবাইলে স্ক্রল করার সময় মাসকট লুকায় (পণ্যের বাটন ঢাকে না), থামলে ফিরে আসে
  let st; addEventListener('scroll', () => { const w = $('#mw'); if (!w) return; w.classList.add('away'); clearTimeout(st); st = setTimeout(() => w.classList.remove('away'), 700); }, { passive: true });
  // ---- product image zoom (hover) ----
  document.addEventListener('mousemove', ev => { const z = ev.target.closest('#zoom'); if (z) { const r = z.getBoundingClientRect(); z.style.setProperty('--ox', ((ev.clientX - r.left) / r.width * 100) + '%'); z.style.setProperty('--oy', ((ev.clientY - r.top) / r.height * 100) + '%'); } });
  async function saveProfile(b) { const r = await MB.api.req('PUT', 'api/me', b, 'customer'); if (r.ok) { S.customer = r.data; MB.toast(MB.t('acc.saved')); } R(); }
  async function loadOrders() { const r = await MB.orderService.mine(); S.myOrders = r.ok ? r.data : []; R(); }
  function openReview(pid) {
    const box = $('#rvform'); if (!S.customer) { box.innerHTML = `<div class="warn" style="margin-top:12px">${MB.t('rev.signin')} <a href="#account">${MB.t('nav.signin')}</a></div>`; return; }
    box.innerHTML = `<form id="reviewForm" class="box" style="margin-top:12px"><label for="rvr">${MB.t('rev.rating')}</label><select id="rvr" class="f">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select>
    <label for="rvp">${MB.t('rev.product')}</label><select id="rvp" class="f">${S.products.map(p => `<option value="${MB.esc(p.id)}" ${p.id === pid ? 'selected' : ''}>${MB.esc(MB.L(p.name))}</option>`).join('')}</select>
    <label for="rvt">${MB.t('rev.text')}</label><textarea id="rvt" rows="3"></textarea><button class="btn t sm" style="margin-top:10px">${MB.t('rev.submit')}</button></form>`;
  }
  // ---- boot ----
  (async function () {
    MB.theme.apply(MB.theme.get());          // brand.js এর রঙ ও সংরক্ষিত থিম প্রয়োগ
    $('#mascot').innerHTML = MB.components.mascot();
    await MB.productService.load(); await MB.authService.restore(); MB.router.render();
    window.addEventListener('hashchange', () => { S.qty = 1; S.tab = 0; S.pimg = 0; S.tracked = undefined; R(); scrollTo(0, 0); });
  })();
})();
