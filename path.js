// Every section is a flat screen placed somewhere in 3D space, facing its own way.
// Scrolling flies a camera from one to the next: it pulls back, swings or drops, then moves in.
// At each stop the screen is exactly flat, so it reads like a normal page.
(() => {
  const stops = [...document.querySelectorAll('.stop')];
  const clips = stops.map(s => [...s.querySelectorAll('video')]);
  const videos = clips.flat();
  const view = document.getElementById('view');
  const world = document.getElementById('world');
  const index = document.getElementById('index');
  const toggle = document.getElementById('mode');
  const pose = i => {
    const p = path[i];
    return `translate3d(${p[0] * W}px, ${p[1] * H}px, ${p[2]}px) rotateY(${p[4]}deg) rotateX(${p[3]}deg) rotateZ(${p[5]}deg)`;
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // [x, y] in screen widths and heights, z in pixels, then turn in degrees: [rotateX, rotateY, rotateZ]
  const path = [
    [0, 0, 0,             0, 0, 0],      // start
    [0.55, 0, -1300,      0, -30, 0],    // work: swing right
    [0.6, 0.6, -2500,     -24, -26, 0],  // experience: drop
    [-0.5, 0.2, -3700,    12, 28, -8],   // photos: swing left
    [0.3, -0.55, -5000,   18, -22, 7],   // cause: climb and turn
    [0, 0, -6500,         0, 0, 0],      // contact: straight in
  ];

  videos.forEach(v => {
    if (v.closest('a')) return;                  // grid tiles are links already
    const link = v.closest('.stop').querySelector('a');
    if (!link) return;
    v.style.cursor = 'pointer';
    v.addEventListener('click', () => link.click());
  });

  const names = [...new Set(stops.map(s => s.dataset.name))];
  const links = names.map(name => {
    const a = document.createElement('a');
    a.href = `#${stops.find(s => s.dataset.name === name).id}`; a.textContent = name;
    index.append(a);
    return a;
  });
  const spacers = stops.map(() => Object.assign(document.createElement('div'), { className: 'snap' }));

  let depth = false, W = 0, H = 0, cam = 0, target = 0, raf = 0, now = -1;
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const at = p => [p[0] * W, p[1] * H, p[2]];

  // Copies of each section's art float at their own depth, so they drift apart as the camera moves
  const floats = stops.flatMap((stop, i) => [...stop.querySelectorAll('.art')].map(src => {
    const el = src.cloneNode();
    el.classList.add('float');
    el.style.animationDelay = `${-i * 1.3}s`;
    el.addEventListener('error', () => el.remove());
    src.addEventListener('error', () => src.remove());
    world.append(el);
    el.style.setProperty('--s', el.dataset.s || 1);
    const nums = s => s.split(' ').map(Number);
    return { el, i, at: nums(el.dataset.at), m: nums(el.dataset.m) };
  }));

  function animate(img) {
    const moving = img.getAttribute('src').replace(/(-moving)?\.png$/, '-moving.png');
    if (img.getAttribute('src') !== moving) img.setAttribute('src', moving);
  }

  function place() {
    floats.forEach(({ el, i, at, m }) => {
      // phones have no side margins, so each shape has its own spot in the clear strips
      const [x, y, z] = W < 832 ? [m[0], m[1], 0] : at;
      el.style.transform = `translate(-50%, -50%) ${pose(i)} translate3d(${x * W}px, ${y * H}px, ${z}px)`;
    });
    stops.forEach((el, i) => {
      el.style.transform = `translate(-50%, -50%) ${pose(i)}`;
    });
  }

  function draw() {
    const i = Math.min(stops.length - 2, Math.floor(cam)), f = cam - i, t = ease(f);
    const a = path[i], b = path[i + 1], pa = at(a), pb = at(b);
    const [x, y, z] = pa.map((v, k) => lerp(v, pb[k], t));
    const [rx, ry, rz] = [3, 4, 5].map(k => lerp(a[k], b[k], t));
    const back = Math.sin(Math.PI * f) * 550;    // pull out mid-flight so the turn is visible
    world.style.transform = `translateZ(${-back}px) rotateZ(${-rz}deg) rotateX(${-rx}deg) rotateY(${-ry}deg) translate3d(${-x}px, ${-y}px, ${-z}px)`;
    stops.forEach((el, n) => { el.style.opacity = Math.max(0, Math.min(1, 1.3 - Math.abs(n - cam) * 1.22)); });
    floats.forEach(({ el, i }) => { el.style.opacity = stops[i].style.opacity; });
    arrive(Math.round(cam));
  }

  function arrive(n) {
    if (n === now) return;
    now = n;
    stops.forEach((el, i) => el.classList.toggle('here', i === n));
    if (!still) floats.forEach(f => { if (Math.abs(f.i - n) <= 1) animate(f.el); });
    links.forEach((a, i) => names[i] === stops[n].dataset.name ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    clips.forEach((set, i) => set.forEach(v => {
      if (i === n) v.play().catch(() => {});
      else v.pause();
      if (Math.abs(i - n) === 1) v.preload = 'auto';
    }));
  }

  function tick() {
    raf = 0;
    if (!depth) return;
    cam += (target - cam) * 0.11;
    if (Math.abs(target - cam) < 0.001) cam = target;
    draw();
    if (cam !== target) wake();                  // idle when nothing is moving
  }
  const wake = () => { if (!raf && depth) raf = requestAnimationFrame(tick); };
  const read = () => { target = Math.max(0, Math.min(stops.length - 1, scrollY / H)); wake(); };

  function goTo(i, smooth = true) {
    if (depth) scrollTo({ top: i * H, behavior: smooth ? 'smooth' : 'instant' });
    else stops[i].scrollIntoView({ behavior: smooth && !still ? 'smooth' : 'auto' });
  }

  function setMode(on) {
    const current = Math.max(0, now);
    depth = on;
    cancelAnimationFrame(raf); raf = 0;
    document.body.classList.toggle('depth', on);
    toggle.textContent = on ? 'List view' : '3D view';
    now = -1;
    if (on) {
      observer.disconnect();
      videos.forEach(v => v.controls = false);
      spacers.forEach(s => document.body.append(s));
      resize();
      goTo(current, false);
      cam = target = current; draw();
    } else {
      spacers.forEach(s => s.remove());
      if (!still) document.querySelectorAll('.stop > .art').forEach(animate);
      world.style.transform = '';
      stops.forEach(el => { el.style.transform = el.style.opacity = ''; el.classList.remove('here'); });
      videos.forEach(v => { if (!v.closest('a')) v.controls = still; if (!still) observer.observe(v); });
      if (current) goTo(current, false);
    }
  }

  // In list view, play whichever clips are on screen
  const observer = new IntersectionObserver(entries => entries.forEach(e => {
    now = Math.max(0, stops.indexOf(e.target.closest('.stop')));
    if (e.isIntersecting) e.target.play().catch(() => {});
    else e.target.pause();
  }), { threshold: 0.5 });

  function resize() {
    W = innerWidth; H = innerHeight;
    if (!depth) return;
    const i = Math.round(cam);
    place(); goTo(i, false); read(); draw();
  }

  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    goTo(stops.findIndex(s => `#${s.id}` === a.getAttribute('href')));
  }));
  view.addEventListener('focusin', e => {
    const i = stops.indexOf(e.target.closest('.stop'));
    if (depth && i !== Math.round(target) && e.target.matches(':focus-visible')) goTo(i);
  });
  addEventListener('keydown', e => {
    if (!depth) return;
    const step = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (step) { e.preventDefault(); goTo(Math.max(0, Math.min(stops.length - 1, Math.round(target) + step))); }
  });
  addEventListener('scroll', () => depth && read(), { passive: true });
  addEventListener('resize', resize);

  if (!still) addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    document.documentElement.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
    document.documentElement.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  toggle.hidden = still;
  toggle.addEventListener('click', () => setMode(!depth));
  setMode(!still);
  const start = stops.findIndex(s => `#${s.id}` === location.hash);
  if (start > 0) requestAnimationFrame(() => goTo(start, false));
})();
