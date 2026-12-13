// Red spreads across the map, flag by flag. Paint a country to take it back; stop, and it creeps back.
(() => {
  const art = document.querySelector('.atlas');
  if (!art) return;
  const canvas = art.querySelector('canvas'), ink = canvas.getContext('2d');
  const stains = [...art.querySelectorAll('.stain circle')], flags = [...art.querySelectorAll('.flag')];

  // Hand-drawn wobble, worked out once. A live SVG filter does the same job but struggles on phones.
  const rough = path => {
    const probe = path.cloneNode();
    const d = path.getAttribute('d').split('M').filter(Boolean).map((part, k) => {
      probe.setAttribute('d', 'M' + part);
      const length = probe.getTotalLength(), steps = Math.max(2, Math.ceil(length / 9));
      const points = Array.from({ length: steps + 1 }, (_, i) => {
        const { x, y } = probe.getPointAtLength(length * i / steps);
        const wobble = n => Math.sin((x + k) * n) * 2.6 + Math.sin((y - k) * n * 2.7) * 1.4;
        return `${(x + wobble(0.11)).toFixed(1)} ${(y + wobble(0.17)).toFixed(1)}`;
      });
      return 'M' + points.join(' L') + (/z/i.test(part) ? ' Z' : '');
    }).join(' ');
    path.setAttribute('d', d);
    return d;
  };
  art.querySelectorAll('.coast, .word path').forEach(rough);
  const shapes = [...art.querySelectorAll('clipPath path')].map(p => new Path2D(rough(p)));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colours = ['#1f4fd8', '#f5c400', '#141414'];
  const FULL = 190;                                   // radius that fills the largest country
  let lands, last = null, n = 0, raf = 0, then = 0, age = 0;

  const reset = () => {
    // level: how red a country is; wait: seconds before red (re)appears
    lands = stains.map((_, i) => ({ level: still ? 1 : 0, wait: still ? 0 : 0.6 + i * 0.9 }));
    ink.clearRect(0, 0, canvas.width, canvas.height);
    age = 0; draw();
  };
  const draw = () => lands.forEach(({ level }, i) => {
    const r = String(Math.round(level * FULL));
    if (stains[i].getAttribute('r') !== r) stains[i].setAttribute('r', r);   // redraw only what changed
    flags[i].classList.toggle('down', level < 0.25);
  });
  function tick(now) {
    const dt = Math.min(0.05, (now - then) / 1000 || 0); then = now; age += dt;
    for (const land of lands) {
      if (land.wait > 0) land.wait -= dt;
      else if (!still) land.level = Math.min(1, land.level + dt * 0.45);
    }
    ink.globalCompositeOperation = 'destination-out';  // old paint fades so the map stays readable
    ink.fillStyle = `rgba(0, 0, 0, ${dt * 1.1})`; ink.fillRect(0, 0, canvas.width, canvas.height);
    ink.globalCompositeOperation = 'source-over';
    draw();
    raf = requestAnimationFrame(tick);
  }

  new IntersectionObserver(([e]) => {
    art.classList.toggle('go', e.isIntersecting);
    cancelAnimationFrame(raf);
    if (e.isIntersecting) { then = performance.now(); raf = requestAnimationFrame(tick); }
    else reset();
  }, { threshold: 0.6 }).observe(art);

  const point = e => {
    const box = canvas.getBoundingClientRect();         // the screen is flat when you're on it
    return [(e.clientX - box.left) * canvas.width / box.width, (e.clientY - box.top) * canvas.height / box.height];
  };
  const push = ([x, y], amount) => shapes.forEach((shape, i) => {
    if (!ink.isPointInPath(shape, x, y)) return;
    lands[i].level = Math.max(0, lands[i].level - amount);
    lands[i].wait = 2.5;
    draw();
  });
  const blob = (x, y, r) => {
    ink.beginPath();
    for (let i = 0; i <= 14; i++) {
      const a = i / 14 * Math.PI * 2, k = r * (0.65 + Math.random() * 0.6);
      ink.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    ink.fill();
  };

  canvas.addEventListener('click', e => {
    const [x, y] = point(e);
    ink.fillStyle = colours[n++ % colours.length];
    blob(x, y, 24);
    for (let i = 0; i < 9; i++) blob(x + (Math.random() - 0.5) * 100, y + (Math.random() - 0.5) * 100, 2 + Math.random() * 6);
    push([x, y], 1);
  });
  const lift = () => { if (last) n++; last = null; };
  canvas.addEventListener('pointerdown', e => { last = point(e); });
  canvas.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') lift(); });
  canvas.addEventListener('pointercancel', lift);        // an up-or-down swipe turns into scrolling
  canvas.addEventListener('pointermove', e => {          // mouse moves and finger drags both leave a brush mark
    const p = point(e);
    if (last) {
      ink.strokeStyle = colours[n % colours.length]; ink.lineCap = 'round';
      for (const off of [-7, 0, 6]) {
        ink.lineWidth = 3 + Math.random() * 7;
        ink.beginPath(); ink.moveTo(last[0] + off, last[1] + off / 2); ink.lineTo(p[0] + off, p[1] + off / 2); ink.stroke();
      }
      push(p, Math.hypot(p[0] - last[0], p[1] - last[1]) / (e.pointerType === 'mouse' ? 150 : 65));   // one finger swipe is enough
    }
    last = p;
  });
  canvas.addEventListener('pointerleave', lift);
  reset();
})();
