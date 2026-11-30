/* ===== PAGE: Contact Us — সব তথ্য MB.contact (js/config/contact.js) থেকে ===== */
MB.pages.contact = () => { const t = MB.t, e = MB.esc, c = MB.contact;
  return `<div class="w narrow"><h1 class="pt">${t('contact.h')}</h1><p class="meta">${t('contact.p')}</p><div class="box" style="margin:18px 0">
  <div class="sum"><span>${t('contact.phone')}</span><a href="tel:${c.phoneIntl}"><b>${c.phoneIntl}</b></a></div>
  <div class="sum"><span>WhatsApp</span><a href="${e(c.waUrl)}" target="_blank" rel="noopener noreferrer"><b>+${c.whatsapp}</b></a></div>
  <div class="sum"><span>${t('contact.email')}</span><a href="mailto:${e(c.email)}"><b>${e(c.email)}</b></a></div>
  <div class="sum"><span>${t('contact.addr')}</span><span style="text-align:right">${e(MB.L(c.address))}</span></div></div>
  <h3>${t('foot.soc')}</h3>${MB.components.socialIcons()}</div>`; };
