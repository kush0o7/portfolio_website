// Paint mode: the clean page sinks back, the painted one floats forward out of the same space, and back again.
(() => {
  const dot = document.getElementById('paint');
  if (!dot) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stops = [...document.querySelectorAll('.stop')];
  const parts = () => [...document.querySelectorAll('body > header, body > main, body > nav')];
  let frame = null, ready = null, painted = false, busy = false, sunk = [];

  const here = () => (document.querySelector('.stop.here')
    || stops.find(s => s.getBoundingClientRect().bottom > innerHeight / 2) || stops[0]).id || 'home';
  const say = message => frame.contentWindow.postMessage(message, '*');
  const heard = (type, patience) => new Promise(done => {
    const on = e => { if (e.source === frame?.contentWindow && e.data?.type === type) finish(e.data); };
    const finish = data => { removeEventListener('message', on); clearTimeout(timer); done(data); };
    const timer = setTimeout(() => finish({}), patience);
    addEventListener('message', on);
  });

  // the painted page is built quietly ahead of time, so the switch itself has nothing to wait for
  function prepare() {
    if (ready) return ready;
    frame = document.createElement('iframe');
    frame.title = 'Painted version of this site';
    frame.className = 'painted-site';
    frame.src = 'basquiat/index.html';
    ready = heard('ready', 12000);
    document.body.append(frame);
    return ready;
  }
  if (!calm && !navigator.connection?.saveData) {
    addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(prepare), 2500));
  }
  dot.addEventListener('pointerenter', prepare);

  const back = { transform: 'perspective(1200px) translateZ(-1500px)', opacity: 0 };
  const front = { transform: 'perspective(1200px) translateZ(0px)', opacity: 1 };

  dot.addEventListener('click', async () => {
    if (busy || painted) return;
    busy = true;
    dot.classList.add('mixing');
    await prepare();
    dot.classList.remove('mixing');
    frame.style.visibility = 'visible';
    const done = heard('entered', 3500);
    say({ type: 'enter', id: here() });
    sunk = parts().map(el => {
      el.style.transformOrigin = `50% ${innerHeight / 2 - el.getBoundingClientRect().top}px`;   // middle of what's on screen
      return el.animate([front, back], { duration: calm ? 1 : 1300, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
    });
    await done;
    painted = true; busy = false;
    parts().forEach(el => { el.inert = true; el.style.visibility = 'hidden'; });
    document.querySelectorAll('video').forEach(v => v.pause());
    frame.contentWindow.focus();
  });

  addEventListener('message', async e => {
    if (!frame || e.source !== frame.contentWindow || e.data?.type !== 'clean' || busy || !painted) return;
    busy = true;
    parts().forEach(el => { el.inert = false; el.style.visibility = ''; });
    const i = stops.findIndex(s => s.id === e.data.id);
    if (i >= 0) document.body.classList.contains('depth') ? scrollTo({ top: i * innerHeight, behavior: 'instant' }) : stops[i].scrollIntoView();
    const left = heard('left', 2500);
    say({ type: 'exit' });
    const rising = sunk.map((old, k) => {
      const a = parts()[k].animate([back, front], { duration: calm ? 1 : 1200, delay: calm ? 0 : 450, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
      old.cancel();
      return a;
    });
    await Promise.all([left, ...rising.map(a => a.finished)]);
    rising.forEach(a => a.cancel());
    frame.style.visibility = 'hidden';
    document.querySelector('.stop.here video')?.play().catch(() => {});
    painted = false; busy = false;
    dot.focus({ preventScroll: true });
  });
})();
