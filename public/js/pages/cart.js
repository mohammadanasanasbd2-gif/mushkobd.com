/* ===== PAGES: Cart & Checkout ===== */
MB.pages.cart = () => { const t = MB.t, e = MB.esc, L = MB.cart.lines();
  if (!L.length) return `<div class="w"><h1 class="pt">${t('cart.title')}</h1><div class="empty">${t('cart.empty')}<br><br><a class="btn" href="#shop">${t('cart.cont')}</a></div></div>`;
  return `<div class="w"><h1 class="pt">${t('cart.title')}</h1><div class="cl"><div>${L.map(l => `<div class="li"><div class="t"><img src="${e(MB.img(l.p))}" alt=""></div><div><b>${e(MB.L(l.p.name))}</b><div class="meta">${e(l.p.weight)} · ${MB.money(l.p.price)}</div></div>
  <div class="lr"><div class="qty"><button data-cq="${e(l.p.id)}|-1" aria-label="−">−</button><span>${l.qty}</span><button data-cq="${e(l.p.id)}|1" aria-label="+">+</button></div><b>${MB.money(l.total)}</b><button class="btn o sm" data-crm="${e(l.p.id)}">${t('cart.rm')}</button></div></div>`).join('')}
  <a class="btn o" style="margin-top:16px" href="#shop">${t('cart.cont')}</a></div>
  <div class="box"><div class="sum"><span>${t('cart.sub')}</span><span>${MB.money(MB.cart.subtotal())}</span></div><div class="sum tt"><span>${t('cart.tot')}</span><span>${MB.money(MB.cart.total())}</span></div><a class="btn t full" style="margin-top:12px" href="#checkout">${t('cart.chk')}</a></div></div></div>`; };
MB.pages.checkout = () => { const t = MB.t; if (!MB.cart.count()) return MB.pages.cart();
  return `<div class="w"><h1 class="pt">${t('co.title')}</h1>${MB.state.backend ? '' : `<div class="warn">${t('co.noBackend')}</div>`}<div class="cl"><div>${MB.components.checkoutForm()}</div>${MB.components.orderSummary()}</div></div>`; };
// চেকআউট ভ্যালিডেশন + অর্ডার জমা (app.js থেকে কল হয়)
MB.submitOrder = async () => {
  const t = MB.t, v = id => document.getElementById(id).value.trim(), set = (id, m) => { document.getElementById(id + '-e').textContent = m || ''; return !m; };
  const ok = [set('cn', v('cn').length < 2 ? t('co.vName') : ''), set('cp', MB.validPhone(v('cp')) ? '' : t('co.vPhone')), set('ca', v('ca').length < 5 ? t('co.vAddr') : '')].every(Boolean);
  const msg = document.getElementById('coMsg'); msg.innerHTML = '';
  if (!MB.cart.count()) { msg.innerHTML = `<div class="warn">${t('co.vCart')}</div>`; return; }
  if (!ok) return;
  const btn = document.getElementById('coBtn'); btn.disabled = true; btn.textContent = t('co.sending');
  const r = await MB.orderService.create({ name: v('cn'), phone: v('cp'), email: v('ce'), address: v('ca'), district: v('cd'), area: v('cr'), notes: v('cx') });
  if (r.ok) { sessionStorage.setItem('mb_last', JSON.stringify(r.data)); MB.cart.clear(); location.hash = '#order-' + r.data.id; return; }
  btn.disabled = false; btn.textContent = '✔ ' + t('co.confirm');
  const f = r.data.fields; if (f) { set('cn', f.name ? t('co.vName') : ''); set('cp', f.phone ? t('co.vPhone') : ''); set('ca', f.address ? t('co.vAddr') : ''); }
  const wa = MB.whatsapp.plain('Hello Mushko BD, I could not place my order on the website. My cart:\n' + MB.cart.lines().map(l => `• ${l.p.name.en} × ${l.qty}`).join('\n'));   // শুধু ব্যর্থ হলে সহায়তার লিংক
  msg.innerHTML = `<div class="warn"><b>${t('co.fail')}</b> ${r.network ? t('co.failNet') : MB.esc(r.data.error || t('err.gen'))}<br><a class="btn wa sm" style="margin-top:8px" href="${wa}">${t('co.failWa')}</a></div>`;
};
// অর্ডার নিশ্চিতকরণ / বিস্তারিত পেজ
MB.pages.order = id => { const t = MB.t; let o = null; try { o = JSON.parse(sessionStorage.getItem('mb_last')); } catch {}
  if (o && o.id === id) return MB.components.orderConfirmation(o, Date.now() - new Date(o.createdAt) < 6e5);   // ১০ মিনিটের মধ্যে = নতুন অর্ডার
  const mine = (MB.state.myOrders || []).find(x => x.id === id); if (mine) return MB.components.orderConfirmation(mine, false);
  if (MB.authService.token() && !MB.state.myOrders) { MB.orderService.mine().then(r => { MB.state.myOrders = r.ok ? r.data : []; MB.router.render(); }); return `<div class="w"><div class="empty">…</div></div>`; }
  return `<div class="w"><section class="s"><div class="empty">${t('conf.notfound')}<br><br><a class="btn" href="#track">${t('track.title')}</a></div></section></div>`; };
MB.pages.track = () => { const t = MB.t, e = MB.esc, r = MB.state.tracked;
  return `<div class="w narrow"><h1 class="pt">${t('track.title')}</h1><form id="trackForm"><label for="ti">${t('track.id')}</label><input id="ti" placeholder="MB-251129-AB12"><label for="tp">${t('track.phone')}</label><input id="tp" type="tel"><button class="btn t full" style="margin-top:14px">${t('track.go')}</button></form>
  ${r === false ? `<div class="warn" style="margin-top:14px">${t('track.nf')}</div>` : ''}${r ? `<div style="margin-top:18px">${MB.components.orderConfirmation(r, false)}</div>` : ''}</div>`; };
