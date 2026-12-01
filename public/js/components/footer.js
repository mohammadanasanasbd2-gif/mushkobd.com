/* ===== COMPONENT: Footer ===== */
MB.components.footer = () => {
  const t = MB.t, e = MB.esc, c = MB.contact, F = MB.locales[MB.state.lang].foot;
  const col = (h, a) => `<div><h4>${h}</h4>${a}</div>`;
  return `<div class="w"><div class="fg"><div><span class="chip-logo"><img class="logo" src="${MB.brand.logo}" alt="Mushko BD" width="577" height="109"></span>
  <h4>Mushko BD — ${e(MB.L(MB.brand.business))}</h4><p>${e(MB.L(MB.brand.tagline))}.</p><p>${e(MB.L(c.address))}</p><a href="tel:${c.phoneIntl}">${c.phoneIntl}</a><a href="mailto:${c.email}">${e(c.email)}</a>${MB.components.socialIcons()}</div>
  ${col(t('foot.info'), F.i.map((x, i) => `<a href="${i === 0 ? '#about' : i === 1 ? '#contact' : '#info-i' + i}">${e(x)}</a>`).join(''))}
  ${col(t('foot.prod'), MB.state.categories.map(x => `<a href="#shop-${e(x.id)}">${e(MB.L(x.name))}</a>`).join(''))}
  ${col(t('foot.sup'), F.s.map((x, i) => i === 2 ? `<a href="#track">${e(x)}</a>` : `<a href="#info-s${i}">${e(x)}</a>`).join(''))}
  ${col(t('foot.pol'), F.p.map((x, i) => `<a href="#info-p${i}">${e(x)}</a>`).join('') + `<h4 style="margin-top:14px">${t('foot.soc')}</h4>${MB.components.socialIcons()}`)}</div>
  <p class="meta" style="margin-top:20px">${t('foot.pay')}</p><div class="fb">${t('foot.rights')}</div></div>`;
};
