// Everything here is an extra: the page reads finished without it.
{
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const onSight = (els, fn, threshold = .5) => {
    const io = new IntersectionObserver(seen => seen.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { threshold });
    els.forEach(el => io.observe(el));
  };
  if (!still) onSight([...$$('.ground dl div'), ...$$('.route, .crest, .gather')], el => el.classList.add('seen'));

  // Statement: the words light up as they are read past.
  if (!still) {
    const p = $('#econ p');
    p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<i>${w}</i>`).join(' ');
    const words = $$('i', p);
    let asked = false;
    const light = () => {
      asked = false;
      const r = p.getBoundingClientRect(), h = innerHeight;
      if (r.top > h || r.bottom < -h * .2) return;
      const from = h * .88, to = h * .42, done = (from - r.top) / (from - to + r.height * .75) * (words.length + 5);
      words.forEach((w, i) => w.style.setProperty('--on', `${Math.round(Math.min(1, Math.max(0, (done - i) / 5)) * 100)}%`));
    };
    addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(light); } }, { passive: true });
    addEventListener('resize', light);
    light();
  }

  // Crowdwork: the crowd moves again when you point at the panel.
  if (!still) {
    const crest = $('.crest');
    $('.crowd').addEventListener('pointerenter', () => {
      if (!crest.classList.contains('seen') || crest.getAnimations({ subtree: true }).some(a => a.playState === 'running')) return;
      crest.classList.remove('wave'); void crest.getBoundingClientRect(); crest.classList.add('wave');
    });
  }

  // Unpaused: the board flips from PAUSED to UNPAUSED, and again when you point at the panel.
  {
    const board = $('#flaps'), letters = 'ABCDEFGHIKLMNOPRSTUW';
    const tiles = [...(still ? 'UNPAUSED' : '\u00a0\u00a0PAUSED')].map((c, i) => {
      const b = document.createElement('b');
      b.textContent = c;
      if (i < 2) b.className = 'hot';
      return board.appendChild(b);
    });
    const flip = (b, c) => { b.classList.remove('f'); void b.offsetWidth; b.classList.add('f'); b.textContent = c; };
    const roll = async (b, c, delay, n = 7) => {
      await wait(delay);
      for (let k = 0; k < n; k++) { flip(b, letters[(k * 7 + delay) % letters.length]); await wait(95); }
      flip(b, c);
    };
    let busy = false;
    const run = async whole => {
      if (busy) return;
      busy = true;
      await Promise.all([...'UNPAUSED'].map((c, i) => i < 2 ? roll(tiles[i], c, whole ? i * 60 : 450 + i * 240) : whole && roll(tiles[i], c, i * 60, 4)));
      busy = false;
    };
    if (!still) {
      onSight([board], () => run(false), .7);
      $('.paused').addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && tiles[0].textContent === 'U') run(true); });
    }
  }

  // The people rise a little as the pointer passes, like a crowd doing the wave.
  if (!still) for (const art of $$('.art')) {
    const svg = $('svg', art), people = $$('.pp', svg).map(g => {
      const m = g.parentElement.getAttribute('transform') ? 1440 - g.dataset.x : +g.dataset.x;
      return { el: g.firstElementChild, x: m, y: 0, v: 0, last: 0 };
    });
    let x = null, frame = 0;
    const step = () => {
      let busy = false;
      for (const p of people) {
        const d = x === null ? 9 : (p.x - x) / 95, goal = -26 * Math.exp(-d * d);
        p.v = (p.v + (goal - p.y) * .07) * .8; p.y += p.v;
        if (Math.abs(p.v) > .02 || Math.abs(goal - p.y) > .05) busy = true; else p.y = goal;
        if (Math.abs(p.y - p.last) > .03 || !busy) { p.el.setAttribute('transform', `translate(0 ${p.y.toFixed(2)})`); p.last = p.y; }
      }
      frame = busy ? requestAnimationFrame(step) : 0;
    };
    const go = () => { if (!frame) frame = requestAnimationFrame(step); };
    const move = e => { x = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x; go(); };
    art.addEventListener('pointermove', move, { passive: true });
    art.addEventListener('pointerdown', move, { passive: true });
    for (const n of ['pointerleave', 'pointerup', 'pointercancel']) art.addEventListener(n, e => { if (n === 'pointerleave' || e.pointerType !== 'mouse') { x = null; go(); } });
  }
}
