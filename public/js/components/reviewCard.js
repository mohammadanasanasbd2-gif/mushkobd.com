/* ===== COMPONENT: ReviewCard & reviews section ===== */
MB.components.reviewCard = r => { const e = MB.esc, p = MB.product(r.productId);
  return `<article class="card rv" style="padding:18px"><div class="stars" aria-label="${r.rating}/5">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div><p>${e(r.text)}</p>
  <div class="meta"><b>${e(r.customerName || MB.t('rev.anon'))}</b>${p ? ' · ' + e(MB.L(p.name)) : ''} · ${e(r.date || '')}${r.verified ? ` · <span class="ok">✓ ${MB.t('rev.verified')}</span>` : ''}</div></article>`; };
MB.components.reviews = (productId) => { const t = MB.t, list = MB.state.reviews.filter(r => !productId || r.productId === productId);
  return `<div class="sh"><h2>${t('rev.h')}</h2><button class="btn o sm" data-review="${MB.esc(productId || '')}">${t('rev.write')}</button></div>
  ${list.length ? `<div class="grid3">${list.map(MB.components.reviewCard).join('')}</div>` : `<div class="empty">${t('rev.empty')}</div>`}<div id="rvform"></div>`; };
