// Getränkekarte: one category at a time. Without script every category shows in order.
(() => {
  const tabs = [...document.querySelectorAll('.karte__tabs [role="tab"]')];
  if (!tabs.length) return;
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  const hour = new Date().getHours();
  const evening = hour >= 17 || hour < 4;
  select(document.getElementById(evening ? 'tab-spritz' : 'tab-kaffee') || tabs[0], false);
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t, false));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      select(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });
  // Links elsewhere on the page that open a category, e.g. the to-go band.
  document.querySelectorAll('[data-tab]').forEach((a) => a.addEventListener('click', (e) => {
    const tab = document.getElementById(a.dataset.tab);
    if (!tab) return;
    e.preventDefault();
    select(tab, false);
    document.getElementById('karte').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));
})();

// Visit bar: slides in once the hero has scrolled past.
(() => {
  const bar = document.querySelector('.visit-bar');
  const hero = document.querySelector('.hero');
  if (!bar || !hero) return;
  new IntersectionObserver(([e]) => bar.classList.toggle('is-shown', !e.isIntersecting), { threshold: 0.15 }).observe(hero);
})();

// Floating stickers: run only while visible, pause on hover, focus and on request.
document.querySelectorAll('[data-loop]').forEach((el) => {
  const btn = el.querySelector('[data-loop-toggle]');
  const s = { seen: false, hover: false, focus: false, held: matchMedia('(prefers-reduced-motion: reduce)').matches };
  const sync = () => {
    el.classList.toggle('is-running', s.seen && !s.hover && !s.focus && !s.held);
    if (btn) btn.textContent = s.held ? 'Animation abspielen' : 'Animation pausieren';
  };
  if (btn) btn.addEventListener('click', () => { s.held = !s.held; sync(); });
  [['focusin', 'focus', true], ['focusout', 'focus', false]].forEach(([t, k, v]) => el.addEventListener(t, () => { s[k] = v; sync(); }));
  new IntersectionObserver(([e]) => { s.seen = e.isIntersecting; sync(); }).observe(el);
});

// Comic drift: each sticker walks a loose loop inside its --dx, --dy box, redrawn ten times a second
// like hand-drawn animation. Runs only while the hero is running; reduced motion leaves them still.
(() => {
  const hero = document.querySelector('.hero[data-loop]');
  if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stickers = [...hero.querySelectorAll('.sticker')].map((el, i) => ({
    el,
    a: 0.31 + i * 0.047, b: 0.27 + i * 0.061, c: 0.5 + i * 0.09,
    p: [i * 1.7, i * 2.3 + 1, i * 0.9 + 2, i * 1.3 + 0.5, i * 2.9],
  }));
  const read = () => stickers.forEach((s) => {
    const cs = getComputedStyle(s.el);
    s.dx = parseFloat(cs.getPropertyValue('--dx')) || 0;
    s.dy = parseFloat(cs.getPropertyValue('--dy')) || 0;
    s.r = parseFloat(cs.getPropertyValue('--r')) || 0;
  });
  read();
  addEventListener('resize', read);
  let t = 0, last = 0;
  const frame = (now) => {
    if (now - last >= 100) {
      if (hero.classList.contains('is-running')) t += Math.min(now - last, 200) / 1000;
      last = now;
      stickers.forEach((s) => {
        const x = s.dx * (0.7 * Math.sin(t * s.a + s.p[0]) + 0.3 * Math.sin(t * s.a * 2.3 + s.p[1]));
        const y = s.dy * (0.7 * Math.sin(t * s.b + s.p[2]) + 0.3 * Math.sin(t * s.b * 1.7 + s.p[3]));
        const r = s.r + 6 * Math.sin(t * s.c + s.p[4]);
        s.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${r.toFixed(1)}deg)`;
      });
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  // touch or point at a sticker and it hops
  stickers.forEach(({ el }) => {
    const hit = () => { el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit'); };
    el.addEventListener('pointerenter', hit);
    el.addEventListener('pointerdown', hit);
    el.addEventListener('animationend', (e) => { if (e.animationName === 'hop') el.classList.remove('is-hit'); });
  });
})();
