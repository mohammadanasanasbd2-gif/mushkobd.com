/* ===== COMPONENT: CheckoutForm + order summary ===== */
MB.components.orderSummary = () => { const t = MB.t, e = MB.esc, d = MB.cart.delivery();
  return `<div class="box"><h3>${t('co.sum')}</h3>${MB.cart.lines().map(l => `<div class="li sm"><div class="t"><img src="${e(MB.img(l.p))}" alt="${e(MB.L(l.p.name))}"></div><div><b>${e(MB.L(l.p.name))}</b><div class="meta">${t('co.qty')}: ${l.qty} × ${MB.money(l.p.price)}</div></div><b>${MB.money(l.total)}</b></div>`).join('')}
  <div class="sum"><span>${t('cart.sub')}</span><span>${MB.money(MB.cart.subtotal())}</span></div>
  <div class="sum"><span>${t('co.deliv')}</span><span>${d == null ? t('co.delivTbc') : MB.money(d)}</span></div>
  <div class="sum tt"><span>${t('cart.tot')}</span><span>${MB.money(MB.cart.total())}</span></div></div>`; };
MB.components.checkoutForm = () => { const t = MB.t, c = MB.state.customer || {}, e = MB.esc;
  const f = (id, l, v = '', ty = 'text', ac = '') => `<label for="${id}">${l}</label><input id="${id}" type="${ty}" value="${e(v)}" autocomplete="${ac}"><div class="err" id="${id}-e" role="alert"></div>`;
  return `<form id="coForm" novalidate><h3>${t('co.cust')}</h3>${f('cn', t('co.name') + ' *', c.name, 'text', 'name')}${f('cp', t('co.phone') + ' *', c.phone, 'tel', 'tel')}${f('ce', t('co.email'), c.email, 'email', 'email')}${f('ca', t('co.addr') + ' *', c.addresses?.[0]?.address, 'text', 'street-address')}
  <div class="two-in">${f('cd', t('co.dist'), c.addresses?.[0]?.district)}${f('cr', t('co.area'), c.addresses?.[0]?.area)}</div>
  <label for="cx">${t('co.notes')}</label><textarea id="cx" rows="3"></textarea><div id="coMsg" role="alert"></div>
  <button class="btn wa full" id="coBtn" type="submit" style="margin-top:14px">✔ ${t('co.confirm')}</button><p class="cr">${t('co.note')}</p></form>`; };
