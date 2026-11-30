/* ===== COMPONENT: OrderConfirmation (শুধু সার্ভার অর্ডার সংরক্ষণ করলেই দেখানো হয়) ===== */
const notif = o => { const n = o.notifications || {}, t = MB.t, row = (k, l) => n[k] && n[k].status !== 'not_configured' ? `<span>${l}: ${t('conf.n_' + n[k].status)}</span>` : '', r = row('email', 'Email') + row('whatsapp', 'WhatsApp');
  return `<p class="cr" style="max-width:60ch;margin:14px auto">${r ? t('conf.notifTitle') + ' — ' + r : t('conf.notifNone')}</p>`; };
MB.components.orderConfirmation = (o, fresh) => { const t = MB.t, e = MB.esc, cu = o.customer;
  return `<div class="w conf"><div class="okring" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="none" stroke="#14989a" stroke-width="3"/><path d="M14 27l9 9 16-18" fill="none" stroke="#14989a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
  ${fresh ? `<h1>${t('conf.h')}</h1><p class="meta" style="max-width:56ch;margin:0 auto 12px">${t('conf.p')}</p><span class="tag">${t('status.pending')}</span>` : `<h1>${t('conf.id')}: ${e(o.id)}</h1>`}
  <div class="box" style="text-align:left;margin:22px auto;max-width:640px">
  <div class="sum"><span>${t('conf.id')}</span><b>${e(o.id)}</b></div><div class="sum"><span>${t('conf.status')}</span><b>${t('status.' + o.status)}</b></div>
  <div class="sum"><span>${t('conf.date')}</span><span>${MB.date(o.createdAt)}</span></div><div class="sum"><span>${t('conf.cust')}</span><span>${e(cu.name)}</span></div><div class="sum"><span>${t('conf.phone')}</span><span>${e(cu.phone)}</span></div>
  <div class="sum"><span>${t('conf.addr')}</span><span style="text-align:right">${e(cu.address)}${cu.district ? ', ' + e(cu.district) : ''}${cu.area ? ', ' + e(cu.area) : ''}</span></div><hr>
  ${o.items.map(i => `<div class="sum"><span>${e(MB.L(i.name))} × ${i.qty}</span><span>${MB.money(i.total)}</span></div>`).join('')}
  <div class="sum"><span>${t('co.deliv')}</span><span>${o.delivery == null ? t('co.delivTbc') : MB.money(o.delivery)}</span></div><div class="sum tt"><span>${t('cart.tot')}</span><span>${MB.money(o.total)}</span></div>
  <div class="sum"><span>${t('conf.payment')}</span><span class="meta" style="text-align:right">${t('conf.unpaid')}</span></div></div>
  <div class="row" style="justify-content:center"><a class="btn t" href="#shop">${t('conf.cont')}</a><a class="btn o" href="#order-${e(o.id)}">${t('conf.view')}</a></div>${fresh ? notif(o) : ''}</div>`; };
