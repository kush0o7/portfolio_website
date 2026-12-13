// Original oil-stick drawings, painted in code, hung at different depths. Scrolling flies through them.
(() => {
  const C = { k: '#111', r: '#d9361e', b: '#1b46c2', y: '#f2b705', w: '#f6f0df', g: '#1f9e89', p: '#e8618c', o: '#f07c1c', v: '#8b4fc2' };
  let seed = 1;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const j = n => (rnd() - 0.5) * n;

  // ---- brushes, on a 200x200 sheet ----
  function line(c, pts, colour = C.k, width = 7) {
    c.strokeStyle = colour; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let pass = 0; pass < 3; pass++) {
      c.lineWidth = width * (pass ? 0.35 : 1) * (0.85 + rnd() * 0.3);
      c.beginPath();
      pts.forEach(([x, y], i) => {
        const o = pass ? width * 0.55 : 2.4;
        if (!i) return c.moveTo(x + j(o), y + j(o));
        const [px, py] = pts[i - 1];
        c.quadraticCurveTo((px + x) / 2 + j(o * 2), (py + y) / 2 + j(o * 2), x + j(o), y + j(o));
      });
      c.stroke();
    }
  }
  const ring = (cx, cy, rx, ry = rx, turns = 1.08) => Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2 * turns; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  function patch(c, x, y, w, h, colour) {
    c.fillStyle = colour; c.beginPath();
    [[x, y], [x + w / 2, y - 3], [x + w, y], [x + w + 4, y + h / 2], [x + w, y + h], [x + w / 2, y + h + 4], [x, y + h], [x - 4, y + h / 2]]
      .forEach(([a, b]) => c.lineTo(a + j(14), b + j(14)));
    c.fill();
  }
  function write(c, text, x, y, size, colour = C.k) {
    c.font = `${size}px 'Permanent Marker', cursive`; c.fillStyle = colour; c.textAlign = 'center';
    c.fillText(text, x + j(2), y + j(2));
  }

  // ---- the drawings, each used once ----
  const art = {
    crown(c) { patch(c, 40, 75, 120, 70, C.y); line(c, [[35, 150], [28, 55], [70, 105], [102, 35], [128, 105], [172, 50], [165, 150], [35, 150]], C.k, 9); write(c, '©', 180, 40, 34); },
    head(c) {
      patch(c, 45, 35, 110, 130, C.b); patch(c, 58, 55, 90, 90, C.w);
      line(c, ring(100, 95, 62, 70), C.k, 8);
      line(c, ring(75, 80, 17, 14), C.k, 6); line(c, ring(128, 78, 19, 17), C.r, 6); line(c, ring(77, 82, 4), C.r, 6); line(c, ring(126, 80, 5), C.k, 7);
      line(c, [[102, 92], [92, 118], [110, 118]], C.k, 5);
      line(c, [[62, 138], [142, 134]], C.k, 5); line(c, [[66, 162], [136, 160]], C.k, 5);
      for (let x = 68; x < 140; x += 12) line(c, [[x, 134], [x + 2, 164]], C.k, 4);
      for (let x = 60; x < 150; x += 17) line(c, [[x, 32], [x + j(16), 8]], C.k, 4);
    },
    build(c) { patch(c, 20, 60, 160, 70, C.y); write(c, 'BUILD', 100, 112, 52); line(c, [[16, 98], [186, 88]], C.r, 9); write(c, 'BUILD', 108, 158, 36); write(c, '©', 172, 52, 30); },
    arrows(c) { line(c, [[20, 160], [90, 90], [175, 40]], C.k, 9); line(c, [[130, 36], [178, 38], [168, 86]], C.k, 9); line(c, [[40, 185], [110, 140], [180, 120]], C.r, 6); line(c, [[150, 108], [182, 120], [162, 146]], C.r, 6); },
    ladder(c) { patch(c, 70, 40, 60, 120, C.r); line(c, [[65, 190], [80, 10]], C.k, 8); line(c, [[135, 188], [125, 12]], C.k, 8); for (let y = 32; y < 185; y += 27) line(c, [[72, y], [132, y + j(8)]], y === 86 ? C.w : C.k, 6); },
    spiral(c) { patch(c, 55, 50, 80, 75, C.g); line(c, Array.from({ length: 60 }, (_, i) => [100 + Math.cos(i / 3.3) * i * 1.4, 100 + Math.sin(i / 3.3) * i * 1.4]), C.k, 6); },
    boxes(c) { line(c, [[30, 30], [120, 34], [118, 118], [32, 115], [30, 30]]); line(c, [[80, 80], [176, 78], [178, 172], [82, 176], [80, 80]], C.r); line(c, [[38, 40], [112, 110]], C.r, 8); line(c, [[112, 40], [38, 108]], C.r, 8); write(c, 'NO. 1', 130, 135, 28); },
    list(c) { ['TEETH', 'MATHS', 'IDEAS', 'CODE©'].forEach((w, i) => { write(c, w, 100, 45 + i * 42, 30); if (i < 3) line(c, [[55, 34 + i * 42], [148, 38 + i * 42]], C.r, 5); }); },
    car(c) { patch(c, 30, 85, 140, 60, C.r); line(c, [[20, 145], [25, 108], [58, 100], [75, 62], [135, 64], [155, 102], [180, 110], [182, 145], [20, 145]]); line(c, ring(58, 150, 20), C.k, 9); line(c, ring(146, 150, 20), C.k, 9); line(c, [[100, 66], [102, 100]]); line(c, [[5, 90], [35, 88]], C.k, 4); },
    bone(c) { line(c, [[55, 140], [145, 60]], C.w, 22); [[42, 136], [62, 160], [138, 40], [162, 62]].forEach(([x, y]) => line(c, ring(x, y, 15), C.k, 6)); line(c, [[48, 124], [130, 48]]); line(c, [[72, 154], [156, 74]]); write(c, 'FEMUR', 130, 160, 24); },
    eye(c) { patch(c, 45, 75, 110, 55, C.y); line(c, [[18, 100], [60, 62], [120, 58], [184, 100]]); line(c, [[18, 100], [70, 140], [135, 140], [184, 100]]); line(c, ring(100, 100, 28), C.b, 10); line(c, ring(100, 100, 6), C.k, 9); for (let x = 50; x < 160; x += 26) line(c, [[x, 58], [x + (x - 100) / 4, 25]], C.r, 5); },
    plane(c) { patch(c, 60, 70, 80, 55, C.b); line(c, [[15, 110], [180, 45], [120, 165], [100, 118], [15, 110]]); line(c, [[100, 118], [180, 45]]); line(c, [[20, 150], [60, 140]], C.r, 5); line(c, [[30, 172], [75, 160]], C.r, 5); },
    camera(c) { patch(c, 35, 70, 130, 90, C.g); line(c, [[25, 62], [175, 58], [178, 160], [22, 162], [25, 62]]); line(c, ring(100, 112, 36), C.k, 9); line(c, ring(100, 112, 16), C.r, 8); line(c, [[60, 60], [72, 34], [122, 34], [134, 60]]); write(c, 'CLICK', 100, 192, 26); },
    halo(c) { line(c, ring(100, 60, 70, 22), C.y, 10); line(c, [[100, 92], [98, 170]]); line(c, [[50, 120], [150, 116]]); line(c, [[98, 168], [60, 196]]); line(c, [[98, 168], [142, 194]]); },
    tally(c) { patch(c, 40, 55, 120, 90, C.r); for (let x = 55; x < 150; x += 28) line(c, [[x, 40], [x - 6, 160]], C.k, 10); line(c, [[25, 130], [178, 70]], C.y, 12); },
    world(c) { patch(c, 55, 55, 90, 90, C.b); line(c, ring(100, 100, 66), C.k, 8); line(c, ring(100, 100, 28, 66), C.k, 4); line(c, [[36, 100], [164, 100]], C.k, 4); write(c, 'NOT FOR SALE', 100, 192, 22); },
  };

  // [drawing, x% , y%, size in vmin, depth, tilt]  — placed off-centre, never mirrored
  const hang = {
    home: [['crown', 14, 20, 30, 80, -9], ['head', 80, 62, 46, -60, 7], ['build', 76, 18, 26, -200, 4], ['arrows', 12, 74, 30, 140, -4], ['list', 37, 82, 22, -300, -7]],
    work: [['boxes', 90, 17, 20, 120, 8], ['ladder', 4, 66, 26, -40, -12], ['spiral', 33, 90, 17, 200, 0]],
    experience: [['car', 85, 17, 28, 100, -6], ['bone', 7, 24, 22, 180, 10]],
    photos: [['camera', 9, 22, 24, 110, -10], ['plane', 90, 76, 24, 190, 6]],
    cause: [['world', 87, 28, 27, 60, 9], ['eye', 10, 68, 26, 130, -8]],
    contact: [['halo', 20, 27, 32, -30, -6], ['tally', 78, 72, 30, 150, 5]],
  };

  // ---- the walls: every screen is a whole painting, built from words about that screen ----
  const walls = {
    home:       { base: ['y', 'r', 'b', 'g', 'p', 'o', 'v'], words: ['BUILD', 'TOOLS', 'CODE©', 'IDEAS', 'KING?', 'RUST', 'PYTHON', 'ORIGINAL'] },
    work:       { base: ['r', 'b', 'w', 'g', 'p', 'o', 'v'], words: ['SHIP', "DON'T SHIP", '0 DROPPED', 'REDLINE', 'QUBITS', 'ODDS', 'REPLAY©', '344,494'] },
    experience: { base: ['y', 'r', 'g', 'p', 'o', 'v', 'k'], words: ['21 GATES', '1,434 TESTS', 'ROBOT ARM', 'SOUND', 'LIGHTS', 'TELEMETRY', 'ASK FIRST', 'WORM©'] },
    photos:     { base: ['b', 'r', 'g', 'y', 'p', 'o', 'v'], words: ['CLICK', 'FLAMINGO', 'GIRAFFE', 'SKY', 'NIGHT', 'TRAVEL©', 'LOOK', 'AGAIN'] },
    cause:      { base: ['r', 'y', 'b', 'p', 'g', 'o', 'v'], words: ['WHOSE MAP?', 'NOT FOR SALE', 'EMPIRE', 'MORE, NOT LESS', 'GROW', 'NO KINGS', 'BORDERS', 'EVERYONE©'] },
    contact:    { base: ['b', 'y', 'p', 'g', 'v', 'o', 'k'], words: ['SAY HI', 'WRITE ME', 'HELLO', 'TALK©', 'NOW', 'YES', 'COFFEE?', 'SEND IT'] },
  };
  function wall(id, w, h, variant) {
    const sheet = document.createElement('canvas'); sheet.width = w; sheet.height = h;
    const c = sheet.getContext('2d'), { base, words } = walls[id];
    const cell = w < 700 ? 98 : 160, items = [];
    seed = 1000 + id.length * 977 + id.charCodeAt(0) * 31;           // where things go stays the same in every version
    const fields = Array.from({ length: w < 700 ? 18 : 28 }, (_, i) => [rnd() * w - 80, rnd() * h - 60, w * (0.1 + rnd() * 0.22), h * (0.08 + rnd() * 0.24), C[base[i % base.length]]]);
    for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) items.push([x + rnd() * cell, y + rnd() * cell, Math.floor(rnd() * 9), rnd(), rnd()]);
    seed = 5000 + variant * 7919 + id.charCodeAt(1);                   // only the hand wobbles
    fields.forEach(f => patch(c, ...f));
    let k = 0;
    for (const [x, y, kind, a, b] of items) {
      const u = cell * (0.34 + a * 0.3), ink = [C.k, C.k, C.w, C[base[(k + 1) % base.length]]][Math.floor(b * 4)];
      c.save(); c.translate(x, y); c.rotate((b - 0.5) * 0.7);
      if (kind < 3) {                                                  // a word, sometimes struck out
        const text = words[k++ % words.length], size = Math.max(15, u * 0.36);
        if (b > 0.45) patch(c, -text.length * size * 0.36, -size * 0.95, text.length * size * 0.72, size * 1.25, C[base[(k + 3) % base.length]]);
        write(c, text, 0, 0, size, ink);
        if (a > 0.55) line(c, [[-text.length * size * 0.32, -size * 0.3], [text.length * size * 0.32, -size * 0.42]], ink === C.r ? C.k : C.r, size * 0.13);
      } else if (kind === 3) { line(c, [[-u, 0], [u, -u * 0.3]], ink, 6); line(c, [[u * 0.5, -u * 0.6], [u, -u * 0.3], [u * 0.6, u * 0.15]], ink, 6); }
      else if (kind === 4) { line(c, Array.from({ length: 22 }, () => [j(u * 1.6), j(u)]), ink, 3); }
      else if (kind === 5) { line(c, [[-u / 2, -u / 2], [u / 2, -u / 2], [u / 2, u / 2], [-u / 2, u / 2], [-u / 2, -u / 2]], ink, 5); line(c, [[-u / 2, 0], [u / 2, 0]], ink, 4); line(c, [[0, -u / 2], [0, u / 2]], ink, 4); }
      else if (kind === 6) { line(c, [[-u / 2, u / 3], [-u / 2, -u / 3], [-u / 4, 0], [0, -u / 2], [u / 4, 0], [u / 2, -u / 3], [u / 2, u / 3], [-u / 2, u / 3]], a > 0.5 ? C.y : ink, 6); }
      else if (kind === 7) { line(c, ring(0, 0, u * 0.45, u * 0.5, 1.6), ink, 5); line(c, ring(-u * 0.15, -u * 0.08, u * 0.09), C.r, 5); line(c, ring(u * 0.17, -u * 0.08, u * 0.09), ink, 5); line(c, [[-u * 0.22, u * 0.22], [u * 0.22, u * 0.2]], ink, 4); }
      else { for (let i = 0; i < 5; i++) line(c, [[i * u * 0.18 - u * 0.4, -u * 0.35], [i * u * 0.18 - u * 0.45, u * 0.35]], ink, 5); line(c, [[-u * 0.6, u * 0.2], [u * 0.55, -u * 0.2]], C.r, 6); }
      c.restore();
    }
    for (let i = 0; i < (w < 700 ? 24 : 52); i++) {                     // drips
      const x = rnd() * w, y = rnd() * h * 0.8, len = 30 + rnd() * 140, colour = [C.k, C.r, C.b, C.w, C.y, C.p, C.o, C.v][i % 8];
      line(c, [[x, y], [x + j(4), y + len / 2], [x + j(4), y + len]], colour, 3 + rnd() * 5);
      c.fillStyle = colour; c.beginPath(); c.arc(x, y + len, 4 + rnd() * 6, 0, 7); c.fill();
    }
    return sheet;
  }

  const stage = document.getElementById('stage');
  const scenes = [...stage.querySelectorAll('.scene')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const boil = [], walled = [];                         // several versions of each drawing, swapped so the paint moves

  const breathe = () => new Promise(done => setTimeout(done, 16));
  async function paint() {
    for (const scene of scenes) {
      await breathe();
      scene.querySelectorAll('.doodle, .wall-paint').forEach(d => d.remove());
      const W = Math.round(innerWidth * 1.3), Ht = Math.round(innerHeight * 1.3);
      const versions = [0, 1].map(v => wall(scene.id, W, Ht, v));
      const back = document.createElement('div'); back.className = 'wall-paint'; back.setAttribute('aria-hidden', 'true');
      versions[1].style.opacity = 0;
      back.append(...versions);
      walled.push({ el: back, versions, scene });
      for (const [name, x, y, size, z, tilt] of hang[scene.id]) {
        const el = document.createElement('canvas');
        el.className = 'doodle'; el.width = el.height = 440; el.setAttribute('aria-hidden', 'true');
        const phone = innerWidth < 832, s = phone ? size * 0.6 : size;
        // phones keep the drawings to the top and bottom edges
        const py = phone && scene.id !== 'home' ? (y < 50 ? 10 : 90) : y;
        el.style.cssText = `left:${x}%;top:${py}%;width:${s}vmin;height:${s}vmin;margin:${-s / 2}vmin 0 0 ${-s / 2}vmin`;
        const sheets = [0, 1, 2].map(v => {
          const sheet = document.createElement('canvas'); sheet.width = sheet.height = 440;
          const c = sheet.getContext('2d'); c.scale(2, 2); c.translate(10, 10); c.scale(0.9, 0.9);
          seed = 97 + name.length * 131 + name.charCodeAt(0) * 7 + v * 1009;
          art[name](c);
          return sheet;
        });
        el.getContext('2d').drawImage(sheets[0], 0, 0);
        boil.push({ el, sheets, scene, z, tilt, phase: boil.length });
        scene.prepend(el);
      }
      scene.prepend(back);
    }
  }

  const framed = parent !== window;
  if (framed) document.documentElement.classList.add('framed');
  let frame = 0, lastBoil = 0, s = 0, target = 0, mx = 0, my = 0, H = innerHeight, here = -1, asleep = framed;
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const step = () => H * 1.3;

  document.fonts.load("30px 'Permanent Marker'").finally(async () => {
    await paint();
    if (still) { listen(); if (framed) parent.postMessage({ type: 'ready' }, '*'); return; }
    document.documentElement.classList.add('fly');
    const spacers = scenes.map(() => Object.assign(document.createElement('div'), { className: 'snap' }));
    document.body.append(...spacers);
    const nav = document.getElementById('index');
    const links = scenes.map((scene, i) => {
      const a = document.createElement('a'); a.href = `#${scene.id}`; a.textContent = scene.dataset.name;
      a.onclick = e => { e.preventDefault(); scrollTo({ top: i * step(), behavior: 'smooth' }); };
      nav.append(a); return a;
    });
    const start = scenes.findIndex(x => `#${x.id}` === location.hash);
    if (start > 0) { scrollTo(0, start * step()); s = start; }

    function render(now) {
      H = innerHeight;
      target = Math.min(scenes.length - 1, scrollY / step());
      s += (target - s) * 0.085;
      // the colour underneath slides from one painting's to the next
      const a = Math.floor(s), b = Math.min(scenes.length - 1, a + 1), f = s - a, to = rgb(scenes[b].dataset.bg);
      document.body.style.backgroundColor = `rgb(${rgb(scenes[a].dataset.bg).map((v, k) => Math.round(v + (to[k] - v) * f)).join()})`;
      const n = Math.round(s);
      scenes.forEach((scene, i) => {
        const d = s - i;
        const u = Math.min(1, Math.max(0, Math.abs(d) - 0.1) / 0.9);
        const e = Math.sign(d) * u * u * (3 - 2 * u);                        // flat while you read, eased in and out
        scene.style.display = Math.abs(e) < 0.98 ? '' : 'none';
        scene.style.opacity = Math.max(0, 1 - Math.abs(e) * 1.15);
        scene.style.transform = `translateZ(${e * 950}px) rotateZ(${e * 14}deg) rotateY(${e * -18}deg)`;
        const board = scene.querySelector('.board');
        board.style.setProperty('--tx', `${-my * 5}deg`); board.style.setProperty('--ty', `${mx * 7}deg`);
      });
      // the fourth dimension is time: the paint boils, turns and breathes
      const redraw = now - lastBoil > 140;
      if (redraw) { lastBoil = now; frame++; }
      for (const { el, versions, scene } of walled) {
        if (scene.style.display === 'none') continue;
        const e = s - scenes.indexOf(scene);
        el.style.transform = `translate3d(${mx * 60}px, ${my * 45 - e * 90}px, ${-320 - e * 300}px) rotate(${e * -9}deg)`;
        if (redraw && frame % 2 === 0) versions[1].style.opacity = (frame / 2) % 2;    // swap layers, nothing to redraw
      }
      for (const d of boil) {
        if (d.scene.style.display === 'none') continue;
        const t = now / 1000 + d.phase * 1.7, e = s - scenes.indexOf(d.scene);
        d.el.style.transform = `translate3d(${mx * d.z * -0.35}px, ${my * d.z * -0.3 + Math.sin(t * 0.8) * 9}px, ${d.z + e * d.z * 2.2}px) rotateY(${Math.sin(t * 0.55) * 34}deg) rotateX(${Math.cos(t * 0.4) * 12}deg) rotate(${d.tilt + e * 90}deg)`;
        if (redraw) { const c = d.el.getContext('2d'); c.clearRect(0, 0, 440, 440); c.drawImage(d.sheets[(frame + d.phase) % 3], 0, 0); }
      }
      if (n !== here) {
        here = n;
        document.body.style.setProperty('--ink', scenes[n].dataset.ink);
        scenes.forEach((scene, i) => {
          scene.classList.toggle('here', i === n);
          scene.querySelectorAll('video').forEach(v => i === n ? v.play().catch(() => {}) : v.pause());
        });
        links.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      }
    }
    requestAnimationFrame(function tick(now) {
      if (!asleep) render(now);
      requestAnimationFrame(tick);
    });
    listen(render);
    if (framed) parent.postMessage({ type: 'ready' }, '*');
  });

  // ---- arriving from, and leaving for, the clean site: everything travels in from far behind ----
  function cast(scene) {
    const all = sel => [...scene.querySelectorAll(sel)];
    return [
      ...all('.wall-paint').map(el => ({ el, z: -1100, wait: 0, wash: true })),
      ...all('.doodle').map((el, i) => ({ el, z: -2600, wait: 260 + i * 110 })),
      ...all('.board > h1, .board > h2').map(el => ({ el, z: -2200, wait: 300 })),
      ...all('.board > p, .board > .paper, .board > .wall').map((el, i) => ({ el, z: -1800, wait: 430 + i * 90 })),
      ...all('.grid > a, .wall > img').map((el, i) => ({ el, z: -700, wait: 620 + i * 55, solid: true })),
      ...[...document.querySelectorAll('header, #index')].map(el => ({ el, z: 0, wait: 800 })),
    ];
  }
  function listen(render) {
    let playing = [];
    const tint = () => getComputedStyle(document.body).backgroundColor;
    addEventListener('message', e => {
      if (e.source !== parent) return;
      const calm = !render;
      if (e.data?.type === 'enter') {
        const i = Math.max(0, scenes.findIndex(x => x.id === e.data.id));
        playing.forEach(a => a.cancel()); playing = [];
        asleep = false; here = -1;
        if (calm) scenes[i].scrollIntoView();
        else { scrollTo(0, i * step()); s = i; render(performance.now()); }
        const colour = calm ? scenes[i].dataset.bg : tint();
        const run = (el, frames, options) => playing.push(el.animate(frames, { fill: 'backwards', ...options }));
        if (!calm) {
          run(document.body, [{ backgroundColor: 'transparent' }, { backgroundColor: colour }], { duration: 1500, easing: 'ease-in-out' });
          for (const { el, z, wait, wash, solid } of cast(scenes[i])) {
            const timing = { duration: wash ? 1700 : 1300, delay: wait, easing: 'cubic-bezier(.16,1,.3,1)' };
            run(el, [{ translate: `0 0 ${z}px` }, { translate: '0 0 0px' }], timing);
            run(el, [{ opacity: solid ? 0.001 : 0 }, { opacity: getComputedStyle(el).opacity }], { ...timing, duration: wash ? 1400 : 700, easing: 'ease-out' });
            if (wash) run(el, [{ filter: 'saturate(0) brightness(1.7)' }, { filter: 'saturate(1) brightness(1)' }], { duration: 2000, easing: 'ease-in-out' });
          }
        }
        setTimeout(() => parent.postMessage({ type: 'entered' }, '*'), calm ? 0 : 1600);
      }
      if (e.data?.type === 'exit') {
        const scene = scenes[Math.max(0, here)];
        playing.forEach(a => a.cancel()); playing = [];
        if (!calm) {
          const run = (el, frames, options) => playing.push(el.animate(frames, { fill: 'forwards', easing: 'cubic-bezier(.55,0,.75,.2)', ...options }));
          run(document.body, [{ backgroundColor: tint() }, { backgroundColor: 'transparent' }], { duration: 1000, delay: 200 });
          for (const { el, z, wash } of cast(scene)) {
            const timing = { duration: wash ? 1100 : 800, delay: wash ? 250 : Math.random() * 250 };
            run(el, [{ translate: '0 0 0px' }, { translate: `0 0 ${z}px` }], timing);
            run(el, [{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], timing);
          }
        }
        setTimeout(() => {
          asleep = true;
          document.querySelectorAll('video').forEach(v => v.pause());
          parent.postMessage({ type: 'left' }, '*');
        }, calm ? 0 : 1350);
      }
    });
  }

  // ---- shown inside the clean site: links leave the frame, "Clean mode" swings back ----
  if (parent !== window) {
    document.querySelectorAll('a[href]:not([href^="#"])').forEach(a => a.target = '_top');
    document.querySelectorAll('header > a:first-child, #clean').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      parent.postMessage({ type: 'clean', id: scenes[Math.max(0, here)].id }, '*');
    }));
  }

  // ---- your own paint: the cursor drags a brush, a click splats; both fade ----
  if (still) return;
  const trail = document.getElementById('trail'), ink = trail.getContext('2d');
  const size = () => { trail.width = innerWidth; trail.height = innerHeight; };
  size();
  let last = null, hue = 0;
  const colours = [C.r, C.b, C.y, C.g, C.p, C.o, C.v];
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
    if (last && !e.target.closest('.paper, img')) line(ink, [last, [e.clientX, e.clientY]], colours[hue % colours.length], 9);
    last = [e.clientX, e.clientY];
  });
  addEventListener('click', e => {
    if (e.target.closest('a, .paper')) return;
    hue++; ink.fillStyle = colours[hue % colours.length];
    for (let i = 0; i < 26; i++) {
      const far = i ? rnd() * 75 : 0, a = rnd() * 7;
      ink.beginPath(); ink.arc(e.clientX + Math.cos(a) * far, e.clientY + Math.sin(a) * far, i ? 2 + rnd() * 7 : 24, 0, 7); ink.fill();
    }
  });
  setInterval(() => {
    ink.globalCompositeOperation = 'destination-out'; ink.fillStyle = 'rgba(0,0,0,.09)';
    ink.fillRect(0, 0, trail.width, trail.height); ink.globalCompositeOperation = 'source-over';
  }, 80);
  let w = innerWidth;
  addEventListener('resize', () => { size(); if (innerWidth !== w) { w = innerWidth; boil.length = 0; walled.length = 0; paint(); } });
})();
