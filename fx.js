// Small touches on top of the pages: headings get painted, things arrive one by one and lean toward the mouse.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('fx');
  const stops = [...document.querySelectorAll('.stop')];

  // a different brush stroke under every heading
  const strokes = [
    ['M3 12 C40 4 90 16 197 6', '#e5351b'],
    ['M4 8 L60 13 L58 7 L196 11', '#1f4fd8'],
    ['M3 9 q12 -9 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0', '#f5c400'],
    ['M5 6 C70 14 150 3 195 10 M22 15 C80 11 140 17 176 13', '#141414'],
    ['M4 11 C50 9 70 2 84 9 S112 18 122 9 S160 6 196 8', '#e5351b'],
  ];
  document.querySelectorAll('.stop h2').forEach((h, i) => {
    const [d, colour] = strokes[i % strokes.length];
    h.classList.add('painted');
    h.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${d}" stroke="${colour}"/></svg>`);
  });

  // the greeting lands letter by letter
  const hello = document.querySelector('.intro h1');
  if (hello) {
    const text = hello.textContent.trim();
    hello.setAttribute('aria-label', text);
    let k = 0;
    hello.innerHTML = text.split(' ').map(word =>
      `<span class="word" aria-hidden="true">${[...word].map(c => `<span style="--k:${k++}">${c}</span>`).join('')}</span>`).join(' ');
  }

  document.querySelectorAll('.grid, .gallery').forEach(g => [...g.children].forEach((c, k) => c.style.setProperty('--k', k)));

  // a stop comes alive the first time you reach it (3D view) or scroll to it (list view)
  const arrive = el => { if (!el.classList.contains('in')) el.classList.add('in'); };
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !document.body.classList.contains('depth')) arrive(e.target);
  }), { threshold: 0.15 });
  const flown = new MutationObserver(ms => ms.forEach(m => { if (m.target.classList.contains('here')) arrive(m.target); }));
  stops.forEach(s => { seen.observe(s); flown.observe(s, { attributeFilter: ['class'] }); if (s.classList.contains('here')) arrive(s); });

  // cards lean toward the mouse
  document.querySelectorAll('.grid a, .project > video, .project > .toss').forEach(el => {
    el.classList.add('lean');
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
      el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -14}deg`);
    });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
  });
})();
