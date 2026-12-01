/* Curupira Software — movimento do site.
   Conceito: a chama da marca é a única coisa viva. Brasas sobem dela, folhas da floresta descem devagar,
   a luz respira. Tudo é decorativo (aria-hidden), pausa fora da tela e respeita "reduzir movimento". */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 760px)').matches;
  const base = d.currentScript ? new URL('.', d.currentScript.src).href : '/assets/';

  /* ---------- 1. brasas e folhas ---------- */
  const EMBER = [[248, 85, 2], [254, 138, 30], [255, 178, 40]], LEAF = [111, 191, 149];
  const sprites = {};
  const sprite = (rgb) => {
    const k = rgb.join();
    if (sprites[k]) return sprites[k];
    const c = d.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${k},1)`); g.addColorStop(.22, `rgba(${k},.6)`); g.addColorStop(1, `rgba(${k},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (sprites[k] = c);
  };
  const rnd = (a, b) => a + Math.random() * (b - a);

  function embers(host, power) {
    const cv = d.createElement('canvas');
    cv.className = 'embers'; cv.setAttribute('aria-hidden', 'true');
    host.prepend(cv);
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, running = false, last = 0, parts = [], px = -999, py = -999, acc = 0;
    const maxEmber = Math.round((small ? 34 : 80) * power), rate = (small ? 12 : 34) * power;

    const origin = () => {
      const hr = host.getBoundingClientRect(), mark = host.querySelector('.hero-mark img');
      if (mark) {
        const r = mark.getBoundingClientRect();
        if (r.width > 0)
          return { x: r.left + r.width * .5 - hr.left, y: r.top + r.height * .5 - hr.top, s: r.width * .34 };
      }
      return { x: w * .84, y: h * .92, s: w * .14 };
    };
    const spawnEmber = (o) => {
      const max = rnd(3.2, 7.4);
      parts.push({ e: 1, x: o.x + rnd(-o.s, o.s), y: o.y + rnd(-o.s * 1.5, o.s * .5), vx: rnd(-14, 14), vy: -rnd(44, 118),
        s: rnd(4, 11), t: 0, max, ph: rnd(0, 6.28), f: rnd(.7, 1.7), c: EMBER[(Math.random() * 3) | 0] });
    };
    const spawnLeaf = () => {
      parts.push({ e: 0, x: rnd(0, w), y: -12, vx: rnd(-6, 6), vy: rnd(10, 24), s: rnd(2, 4.2), t: 0, max: rnd(9, 16),
        ph: rnd(0, 6.28), f: rnd(.3, .8), c: LEAF });
    };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = host.clientWidth; h = host.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) still();
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        const k = p.t / p.max, fade = Math.min(1, k * 7) * Math.pow(1 - k, p.e ? 1.3 : .8);
        const s = p.s * (p.e ? 1 - k * .55 : 1) * 3.1;
        ctx.globalAlpha = fade * (p.e ? .95 : .26);
        ctx.drawImage(sprite(p.c), p.x - s, p.y - s, s * 2, s * 2);
        if (p.e) { ctx.globalAlpha = fade * .8; const c = s * .38; ctx.drawImage(sprite([255, 226, 150]), p.x - c, p.y - c, c * 2, c * 2); }
      }
      ctx.globalAlpha = 1;
    };
    function still() {
      parts = []; const o = origin();
      for (let i = 0; i < maxEmber * .45; i++) { spawnEmber(o); const p = parts[i]; p.t = rnd(0, p.max * .8); p.x += rnd(-30, 30); p.y -= p.vy * -p.t * .4; }
      for (let i = 0; i < 8; i++) { spawnLeaf(); const p = parts[parts.length - 1]; p.y = rnd(0, h); p.t = rnd(0, p.max * .5); }
      draw();
    }
    const step = (now) => {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, .05); last = now;
      const o = origin();
      acc += dt * rate;
      while (acc >= 1) { acc--; if (parts.filter((p) => p.e).length < maxEmber) spawnEmber(o); }
      if (Math.random() < dt * (small ? .7 : 1.4)) spawnLeaf();
      for (const p of parts) {
        p.t += dt;
        const sway = Math.sin(p.t * p.f * 2 + p.ph);
        if (p.e) { p.vy -= dt * 6; p.vx += sway * dt * 22; } else p.vx += sway * dt * 5;
        const dx = p.x - px, dy = p.y - py, dist = Math.hypot(dx, dy);
        if (dist < 150 && dist > 1) { const f = (1 - dist / 150) * 260 * dt; p.vx += (dx / dist) * f; p.vy += (dy / dist) * f * .6; }
        p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt;
      }
      parts = parts.filter((p) => p.t < p.max && p.y > -40 && p.y < h + 40);
      draw();
      requestAnimationFrame(step);
    };
    const run = (on) => {
      if (reduce || on === running) return;
      running = on;
      if (on) { last = performance.now(); requestAnimationFrame(step); }
    };
    host.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }, { passive: true });
    host.addEventListener('pointerleave', () => { px = py = -999; });
    new ResizeObserver(size).observe(host); size();
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => run(en.isIntersecting && !d.hidden)).observe(host); else run(true);
    d.addEventListener('visibilitychange', () => run(!d.hidden));
  }
  d.querySelectorAll('.hero').forEach((h) => embers(h, h.classList.contains('compact') ? .55 : 1));
  d.querySelectorAll('.section.contact, .closing').forEach((h) => embers(h, .5));

  /* ---------- 2. cabeçalho, progresso e paralaxe da chama ---------- */
  const bar = d.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); d.body.append(bar);
  const hdr = d.querySelector('.site-header'), mark = d.querySelector('.hero-mark');
  let tick = false;
  const onScroll = () => {
    tick = false;
    const y = scrollY, max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    if (hdr) hdr.classList.toggle('is-scrolled', y > 24);
    if (mark && !reduce) mark.style.setProperty('--sy', Math.min(y, 900) * .1 + 'px');
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  const hero = d.querySelector('.hero');
  if (hero && mark && !reduce) hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect(), img = mark.querySelector('img');
    img.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * -26 + 'px');
    img.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * -20 + 'px');
  }, { passive: true });

  /* ---------- 3. revelar ao rolar + brilho que segue o cursor ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const sel = '.section-head,.section-heading,.company-copy,.context-panel,.capability-list article,.flow-grid > div,.flow-track li,.product-card,.case-disclaimer,.method-copy,.steps li,.principle-grid article,.faq-copy,.faq details,.contact-grid > *,.contact-box > *,.card,.prose > *,.project-card,.benefit-grid > *,.argument-grid > *,.discovery-grid > *,.closing-grid > *';
    const io = new IntersectionObserver((items) => items.forEach((it) => {
      if (!it.isIntersecting) return;
      const el = it.target; io.unobserve(el); el.classList.add('is-in');
      setTimeout(() => el.removeAttribute('data-reveal'), 1400 + (+el.style.getPropertyValue('--i') || 0) * 90);
    }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    const counts = new Map();
    d.querySelectorAll(sel).forEach((el) => {
      if (el.closest('.hero, dialog, .site-header')) return;
      const n = counts.get(el.parentElement) || 0; counts.set(el.parentElement, n + 1);
      el.style.setProperty('--i', Math.min(n, 5));
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * .92 && r.bottom > 0) return;
      el.setAttribute('data-reveal', ''); io.observe(el);
    });
  }
  d.addEventListener('pointermove', (e) => {
    const c = e.target.closest && e.target.closest('.product-card,.card,.capability-list article,.principle-grid article');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
  }, { passive: true });

  /* ---------- 4. ignição: a chama acende na primeira visita da sessão ---------- */
  if (d.body.classList.contains('home-page') && !d.body.classList.contains('sites-page') && !reduce) {
    let seen = false;
    try { seen = !!sessionStorage.getItem('cs-intro'); sessionStorage.setItem('cs-intro', '1'); } catch (e) {}
    if (!seen) {
      const o = d.createElement('div'); o.className = 'ignite'; o.setAttribute('aria-hidden', 'true');
      o.innerHTML = `<img src="${base}flame.webp" alt="" width="487" height="620">`;
      d.body.append(o); root.classList.add('is-igniting');
      const end = () => { if (o.classList.contains('is-out')) return; o.classList.add('is-out'); root.classList.remove('is-igniting'); setTimeout(() => o.remove(), 1300); };
      setTimeout(end, 1500); o.addEventListener('click', end);
    }
  }
})();
