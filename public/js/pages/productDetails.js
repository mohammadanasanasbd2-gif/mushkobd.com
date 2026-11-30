/* ===== PAGE: Product details (gallery, zoom, quantity, 4 buy actions, tabs) ===== */
MB.pages.product = id => { const S = MB.state, t = MB.t, e = MB.esc, p = MB.product(id); if (!p) return MB.pages.shop();
  const ok = MB.inStock(p), max = p.stock || 1; S.qty = Math.min(Math.max(1, S.qty), max); S.pimg = Math.min(S.pimg || 0, (p.images || []).length - 1);
  const tabs = [`<p>${e(MB.L(p.description))}</p>`, `<table class="kv"><tr><td>${t('prod.brand')}</td><td>${e(p.brand)}</td></tr><tr><td>${t('prod.weight')}</td><td>${e(p.weight)}</td></tr><tr><td>${t('prod.sku')}</td><td>${e(p.sku)}</td></tr></table>`,
    `<p>${t('prod.cat')}: ${e(MB.catName(p.category))}</p>`, MB.components.reviews(p.id)];
  return `<div class="w"><div class="pd"><div><div class="big" id="zoom"><img src="${e(MB.img(p, S.pimg))}" alt="${e(MB.L(p.name))}"></div>
  ${(p.images || []).length > 1 ? `<div class="thumbs">${p.images.map((im, i) => `<button data-img="${i}" class="${i === S.pimg ? 'on' : ''}" aria-label="Image ${i + 1}"><img src="${e(im)}" alt=""></button>`).join('')}</div>` : ''}</div>
  <div><span class="tag">${e(MB.catName(p.category))}</span><h1 style="margin-top:10px">${e(MB.L(p.name))}</h1><p class="meta">${t('prod.brand')}: ${e(p.brand)} · ${e(p.weight)}</p>
  <div class="pr" style="font-size:1.8rem">${MB.money(p.price)}</div>${p.sample ? `<p class="cr">* ${t('prod.sample')}</p>` : ''}<div class="${ok ? 'ok' : 'no'}">${ok ? t('prod.in') : t('prod.out')}</div>
  ${ok ? `<label>${t('prod.qty')}</label><div class="qty"><button data-pq="-1" aria-label="−">−</button><span aria-live="polite">${S.qty}</span><button data-pq="1" aria-label="+">+</button></div>${p.stock <= 10 ? `<div class="cr">${t('prod.stockOnly', { n: p.stock })}</div>` : ''}
  <div class="row pdbar"><button class="btn t" data-add="${e(p.id)}" data-qtyfrom="1">${t('prod.add')}</button><button class="btn" data-buy="${e(p.id)}">${t('prod.buy')}</button></div>
  <div class="row"><a class="btn wa" href="${MB.whatsapp.product(p, S.qty)}">${t('prod.wa')}</a><a class="btn o" href="tel:${MB.contact.phones[0]}">${t('prod.call')}</a></div>` : `<div class="row"><a class="btn o" href="tel:${MB.contact.phones[0]}">${t('prod.call')}</a></div>`}
  <div class="tabs" role="tablist">${t('prod.tabs').map((x, i) => `<button role="tab" data-tab="${i}" class="${S.tab === i ? 'on' : ''}">${x}</button>`).join('')}</div><div style="padding-top:14px">${tabs[S.tab]}</div></div></div></div>`; };
