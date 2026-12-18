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
