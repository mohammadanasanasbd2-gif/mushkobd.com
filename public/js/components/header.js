/* ===== COMPONENT: Header (logo, search, account, cart, menu) & mobile bottom bar ===== */
MB.components = MB.components || {};
MB.components.header = () => {
  const S = MB.state, t = MB.t, e = MB.esc;
  const cats = `<option value="">${t('search.all')}</option>` + S.categories.map(c => `<option value="${e(c.id)}" ${S.qc === c.id ? 'selected' : ''}>${e(MB.L(c.name))}</option>`).join('');
  const h = location.hash || '#home';
  const nav = MB.nav.map(n => { const href = n.cat ? '#shop-' + n.cat : n.href, label = n.cat ? MB.catName(n.cat) : t('nav.' + n.key); return `<a href="${href}" class="${h === href ? 'on' : ''}">${e(label)}</a>`; }).join('');
  return `<div class="top"><a href="#home" aria-label="Mushko BD"><img class="logo" src="${MB.brand.logo}" alt="Mushko BD" width="577" height="109"></a>
  <form class="srch" id="sf" role="search"><select id="sc" aria-label="${t('nav.cats')}">${cats}</select><input id="sq" type="search" value="${e(S.q)}" placeholder="${e(t('search.ph'))}" aria-label="${e(t('search.ph'))}"><button aria-label="Search">⌕</button></form>
  <div class="acts"><button class="theme" id="th" role="switch" aria-checked="${MB.theme.get() === 'dark'}" aria-label="${t('nav.theme')}" title="${t('nav.theme')}"><span class="knob">${MB.theme.icon(MB.theme.get())}</span></button><button class="ib" id="lg" aria-label="Language">${S.lang === 'en' ? 'বাংলা' : 'EN'}</button>
  <a class="ib" href="#account"><span class="lb">${S.customer ? e(S.customer.name.split(' ')[0]) : t('nav.signin')}</span><span class="ico" aria-hidden="true">☺</span></a>
  <a class="ib lb2" href="#track"><span class="lb">${t('nav.orders')}</span></a>
  <a class="ib" href="#cart" aria-label="${t('nav.cart')}"><span class="ico" aria-hidden="true">🛒</span><span class="lb">${t('nav.cart')}</span><span class="badge">${MB.cart.count()}</span></a></div></div>
  <nav class="sec" aria-label="Main"><div class="in">${nav}</div></nav>`;
};
MB.components.bottomNav = () => {
  const h = location.hash || '#home', t = MB.t;
  return [['#home', t('nav.home'), '⌂'], ['#shop', t('nav.shop'), '▦'], ['#learning', t('nav.learn').split(' ').pop(), '▤'], ['#cart', t('nav.cart'), '🛒']]
    .map(([u, l, i]) => `<a href="${u}" class="${h.startsWith(u) ? 'on' : ''}"><span style="font-size:18px">${i}</span>${MB.esc(l)}${u === '#cart' && MB.cart.count() ? `<span class="badge" style="right:22%;top:2px">${MB.cart.count()}</span>` : ''}</a>`).join('');
};
