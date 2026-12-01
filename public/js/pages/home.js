/* ===== PAGES: Home, Shop, About, Info ===== */
MB.pages = MB.pages || {};
MB.pages.home = () => { const t = MB.t, S = MB.state, e = MB.esc, feat = S.products.filter(p => p.featured && p.active);
  return MB.components.hero() +
  `<section class="s"><div class="w"><div class="sh rv"><div><h2>${t('home.exh')}</h2><p>${t('home.exp')}</p></div></div>
  <div class="cats rv">${S.categories.map(c => `<a class="cat" href="#shop-${e(c.id)}">${e(MB.L(c.name))}</a>`).join('')}</div>
  <h3 style="margin:34px 0 14px">${t('home.feat')}</h3>${MB.components.productGrid(feat)}</div></section>
  <section class="s alt"><div class="w"><h2 class="rv">${t('home.whyh')}</h2><div class="feat">${t('home.why').map(x => `<div class="rv"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6 9 17l-5-5"/></svg><h3>${e(x[0])}</h3><p class="meta">${e(x[1])}</p></div>`).join('')}</div></div></section>
  ${MB.pages.aboutBlock()}<section class="s" style="padding-top:0"><div class="w">${MB.components.reviews()}</div></section>`; };
MB.pages.aboutBlock = () => { const t = MB.t; return `<section class="s"><div class="w two"><div class="photo rv"><img src="${MB.brand.aboutImage}" alt="Mushroom growing shelves" loading="lazy"></div>
  <div class="rv"><img class="logo" src="${MB.brand.logo}" alt="Mushko BD" width="577" height="109" style="margin-bottom:14px"><h2>${t('home.abh')}</h2><p>${t('home.abp')}</p><h3 style="font-size:1.1rem">${t('home.mis')}</h3><p class="meta">${t('home.misp')}</p><h3 style="font-size:1.1rem">${t('home.vis')}</h3><p class="meta">${t('home.visp')}</p>${location.hash === '#about' ? '' : `<a class="btn o" href="#about">${t('home.more')}</a>`}</div></div></section>`; };
MB.pages.about = () => `<div class="w">${MB.pages.aboutBlock()}</div>`;
MB.pages.shop = cat => { const S = MB.state, t = MB.t, q = S.q.toLowerCase(); let ps = S.products.filter(p => p.active);
  if (cat) ps = ps.filter(p => p.category === cat); if (S.qc) ps = ps.filter(p => p.category === S.qc);
  if (q) ps = ps.filter(p => (p.name.en + p.name.bn + MB.catName(p.category)).toLowerCase().includes(q));
  return `<section class="s"><div class="w"><h2>${MB.esc(cat ? MB.catName(cat) : t('home.exh'))}</h2>${ps.length ? MB.components.productGrid(ps) : `<div class="empty">${t('prod.none')}</div>`}</div></section>`; };
MB.pages.info = () => `<div class="w"><section class="s"><div class="empty">${MB.t('info')}<br><br><a class="btn wa" href="${MB.whatsapp.plain('Hello Mushko BD')}">WhatsApp</a></div></section></div>`;
