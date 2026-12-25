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

  // Hero lines: they part around the pointer and spring back, like strings. Same maths as build.py.
  if (!still) {
    const svg = $('#lines'), art = svg.parentElement, paths = $$('.fan path', svg);
    const X0 = 620, Y0 = 230, PEN = 8, STEPS = 44;
    const lines = paths.map((el, i) => {
      const k = i / (paths.length - 1), a = Y0 + (k - .5) * (PEN - 1.4), y = 12 + k * 436, pts = [];
      for (let s = 0; s <= STEPS; s++) {
        const t = s / STEPS, u = 1 - t, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
        pts.push([u * u * u * (X0 - 1) + b * (X0 + 190) + c * (X0 + 330) + d * 1470, (u * u * u + b) * a + (c + d) * y]);
      }
      return { el, pts, rest: el.getAttribute('d'), moved: false };
    });
    let ready = false, on = false, frame = 0, x = 0, y = 0, tx = 0, ty = 0, pull = 0, speed = 0;
    lines[0].el.addEventListener('animationend', () => { ready = true; }, { once: true });
    const place = e => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      tx = p.x; ty = p.y;
      if (!on && Math.abs(pull) < .05) { x = tx; y = ty; }
    };
    const step = () => {
      x += (tx - x) * .2; y += (ty - y) * .2;
      speed = (speed + ((on ? 1 : 0) - pull) * .09) * .84; pull += speed;
      const idle = !on && Math.abs(pull) < .004 && Math.abs(speed) < .004;
      for (const l of lines) {
        let d = '', most = 0;
        const q = idle ? null : l.pts.map(([px, py]) => {
          const gx = (px - x) / 130, near = Math.min(1, Math.max(0, (px - 690) / 160));
          const dy = py - y, off = pull * near * Math.exp(-gx * gx) * 62 * Math.tanh(dy / 16) * Math.exp(-Math.abs(dy) / 80);
          most = Math.max(most, Math.abs(off));
          return [px, py + off];
        });
        if (q && most > .15) {
          d = `M${q[0][0]} ${q[0][1].toFixed(1)}`;
          for (let i = 1; i < q.length - 1; i++) d += `Q${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)} ${((q[i][0] + q[i + 1][0]) / 2).toFixed(1)} ${((q[i][1] + q[i + 1][1]) / 2).toFixed(1)}`;
          l.el.setAttribute('d', d + `L${q[STEPS][0]} ${q[STEPS][1].toFixed(1)}`); l.moved = true;
        } else if (l.moved) { l.el.setAttribute('d', l.rest); l.moved = false; }
      }
      frame = idle ? 0 : requestAnimationFrame(step);
    };
    const touch = e => { if (!ready) return; place(e); on = true; if (!frame) frame = requestAnimationFrame(step); };
    art.addEventListener('pointermove', touch, { passive: true });
    art.addEventListener('pointerdown', touch, { passive: true });
    for (const n of ['pointerleave', 'pointerup', 'pointercancel']) art.addEventListener(n, e => { if (n === 'pointerleave' || e.pointerType !== 'mouse') on = false; });
  }
}
