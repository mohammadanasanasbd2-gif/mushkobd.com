/* ===== COMPONENT: Hero — ছবির ওপর লেখা HTML/CSS দিয়ে; ছবি বদলাতে brand.js এ heroImage বদলান ===== */
MB.components.hero = () => { const t = MB.t;
  return `<section class="hero" aria-label="Hero"><div class="hero-bg" style="background-image:url('${MB.brand.heroImage}')"></div><div class="hero-ov"></div>
  <div class="w"><div class="hero-tx"><p class="eyebrow a1">${t('hero.eyebrow')}</p><h1 class="a2">${t('hero.h1a')}<br>${t('hero.h1b')}</h1><p class="hp a3">${t('hero.p')}</p>
  <div class="row a4"><a class="btn t" href="#shop">${t('hero.b1')}</a><a class="btn ghost" href="#learning">${t('hero.b2')}</a></div></div></div></section>`; };
