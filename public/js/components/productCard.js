/* ===== COMPONENTS: ProductCard & ProductGrid ===== */
MB.components.productCard = p => { const t = MB.t, e = MB.esc, ok = MB.inStock(p);
  return `<article class="card rv" data-href="#p-${e(p.id)}"><a class="im" href="#p-${e(p.id)}" aria-label="${e(MB.L(p.name))}"><img src="${e(MB.img(p))}" alt="${e(MB.L(p.name))}" loading="lazy" width="400" height="400"></a>
  <div class="bd"><h3><a href="#p-${e(p.id)}">${e(MB.L(p.name))}</a></h3><div class="meta">${e(p.weight)}</div><div class="pr">${MB.money(p.price)}${p.sample ? ' <small>*</small>' : ''}</div>
  <div class="${ok ? 'ok' : 'no'}">${ok ? t('prod.in') : t('prod.out')}</div>
  <div class="ac"><button class="btn t sm" data-add="${e(p.id)}" ${ok ? '' : 'disabled'}>${t('prod.add')}</button><a class="btn o sm" href="#p-${e(p.id)}">${t('prod.view')}</a></div></div></article>`; };
MB.components.productGrid = list => `<div class="grid">${list.map(MB.components.productCard).join('')}</div>${list.some(p => p.sample) ? `<p class="cr">* ${MB.t('prod.sample')}</p>` : ''}`;
