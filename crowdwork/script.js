(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const phone = $('#phone'), over = $('#over'), chat = $('#chat'), priv = $('#priv'), said = $('#said'), burstBox = $('#burst'), hold = $('.hold');

/* What each kind of seller holds up, and what the crew knows about it */
const KIND = {
  cards:   { it: 'the gold star card', ask: 'Any wear on the corners?', ans: 'corners are clean, and it ships in a hard case.', ask2: 'Is that the first printing?', love: 'cards', q: 'what’s the one card you’d never sell?' },
  kicks:   { it: 'the red soles', ask: 'Do they run small?', ans: 'they fit true to size, and the box comes with them.', ask2: 'Are the extra laces in there?', love: 'sneakers', q: 'what pair do you wish you’d never sold?' },
  vintage: { it: 'the sunset tee', ask: 'What’s the pit to pit?', ans: 'it’s 21 inches across, and there’s no fading.', ask2: 'Is it single stitch?', love: 'vintage', q: 'what’s the best thing you ever thrifted?' },
  beauty:  { it: 'the pink serum', ask: 'Is it fragrance free?', ans: 'zero fragrance, and it’s sealed until it’s yours.', ask2: 'Can I use it with retinol?', love: 'skincare', q: 'what’s the one step you never skip?' }
};
let kind = 'cards', buyer = 'Maya', cue = '', timers = [], n = {};
const K = () => KIND[kind];
const later = (ms, f) => timers.push(setTimeout(f, ms));
const put = h => { over.innerHTML = h; };
const tell = t => { said.textContent = t; };

/* Sound, off until asked for. Made here, so nothing is downloaded. */
let ac, loud = false;
const tone = (f, t = 0, d = .12, type = 'square', v = .05, to) => {
  if (!loud) return;
  const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
  g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d);
};
const S = {
  sale: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .07, .22)),
  pop: () => tone(300, 0, .12, 'sine', .16, 800),
  hush: () => tone(880, 0, .3, 'sine', .06),
  horn: () => [0, .16, .32].forEach((t, i) => tone(466, t, i > 1 ? .55 : .12, 'sawtooth', .07)),
  back: () => tone(1200, 0, .5, 'sawtooth', .04, 90)
};
$('#sound').addEventListener('click', e => {
  loud = !loud; e.currentTarget.setAttribute('aria-pressed', loud); e.currentTarget.textContent = loud ? 'Sound on' : 'Sound off';
  if (loud) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); S.sale(); }
});

function burst(count = 34) {
  if (still) return;
  const c = ['#F4B23C', '#FF3D2E', '#6FD6A8', '#8FA8FF', '#FF7BAC', '#F7F3F1'];
  burstBox.innerHTML = Array.from({ length: count }, (_, i) => {
    const a = i / count * 6.283 + Math.random(), r = 150 + Math.random() * 260;
    return `<i style="--c:${c[i % 6]};--x:${Math.cos(a) * r | 0}px;--y:${Math.sin(a) * r + 90 | 0}px;--r:${Math.random() * 900 | 0}deg"></i>`;
  }).join('');
}

/* The chat */
const TALK = [['jules', 'hiiii we’re back'], ['tk', 'okay the energy tonight'], ['sam_v', 'show us the next one'], ['nina', 'I’m NOT buying anything'], ['nina', 'okay maybe one thing'], ['dre', 'hold it closer'], ['ollie', 'first time here, hey all'], ['rosa', 'this show >>>'], ['kit', 'who else is supposed to be asleep']];
let ti = 0;
function line(who, what, cls = '') {
  chat.insertAdjacentHTML('beforeend', `<li class="${cls}"><b>${esc(who)}</b>${esc(what)}</li>`);
  while (chat.children.length > 7) chat.firstChild.remove();
}
const chatter = () => line(...TALK[ti++ % TALK.length]);
chatter(); chatter(); chatter();
setInterval(() => { if (!still && !document.hidden && cue !== 'ears' && !(phone.classList.contains('solo') && ti % 3)) chatter(); else if (phone.classList.contains('solo')) ti++; }, 2100);

/* What the crew puts on */
function shout(name, what = 'just scored!') {
  name = (name || 'Somebody').trim() || 'Somebody';
  put(`<p class="shout" style="--fs:${Math.min(27, 118 / name.length).toFixed(1)}cqw"><b>${esc(name)}</b><br><span>${what}</span></p>`);
  burst(); line(name, `bought ${K().it}`, 'buy');
}
const only = (html, msg) => { priv.innerHTML = `<div class="card"><small>Only you see this</small>${html}</div>`; tell(`Only you see this: ${msg}`); S.hush(); };

const DOOR = [
  { n: 'Ollie', b: 'New face!', t: 'Ollie’s first show. Be nice.', c: '#6FD6A8', r: ['ollie', 'wait how did it know'] },
  { n: 'Tasha', b: 'Show no. 6', t: 'Tasha’s back. 6 in a row.', c: '#8FA8FF', r: ['tasha', 'you know I had to'] },
  { n: 'Big Len', b: '50 shows!', t: 'Everybody say hi to Big Len.', c: '#F4B23C', r: ['big_len', 'half my life is this show'] }
];
const LINES = [
  () => ['Tasha, back for her sixth show', `Tasha! Six shows straight. At this point you’re staff.`, ['tasha', 'where’s my badge']],
  () => ['Ollie, brand new here', `Ollie, welcome in! First things first: ${K().q}`, ['ollie', 'oh that’s a good question']],
  () => ['Dre, went quiet for a while', `Dre! We were about to file a report. You still into ${K().love}?`, ['dre', 'always']]
];
const ASKS = [
  () => ['sam_v', K().ask, `Sam, great question: ${K().ans}`],
  () => ['rosa', K().ask2, `Rosa, hang on, let me check that for you right now.`, true],
  () => ['kit', 'Does it ship this week?', `Kit, yes. Everything from tonight goes out tomorrow.`]
];
const CUTS = ['Wait for it…', 'The whole chat lost it', 'She said ONE thing'];
const mini = i => `<svg viewBox="0 0 400 500" class="host">${$('.host').innerHTML}</svg>`;
let cuts = 0, heat = 0, perms = { hype: true, sound: true };

const SCENE = {
  hero: { in() { crewOn($('#crew').getAttribute('aria-checked') === 'true', true); } },
  setup: { in() { put(''); } },
  hype: { act() { shout(buyer); S.sale(); tell(`${buyer} just scored! The whole room sees it.`); } },
  door: { act(a) {
    const i = a === undefined ? 1 : +a, d = DOOR[i];
    $$('#door [data-act]').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    put(`<div class="ticket" style="--c:${d.c}"><b>${d.b}</b><span>${d.t}</span></div>`); S.pop(); if (i === 2) { burst(); S.sale(); }
    line(...d.r); tell(`${d.b} ${d.t}`);
  } },
  whisper: { act(a) {
    n.w ||= 0;
    if (a === 'say') { const l = LINES[n.w](); priv.innerHTML = ''; put(`<p class="bubble">${esc(l[1])}</p>`); tell(`You say: ${l[1]}`); S.pop(); later(700, () => line(...l[2])); n.w = (n.w + 1) % 3; later(3600, () => SCENE.whisper.act()); return; }
    if (a === 'next') n.w = (n.w + 1) % 3;
    timers.forEach(clearTimeout); timers = []; put(''); const l = LINES[n.w](); only(`<p class="q">${l[0]}</p><p class="l">“${esc(l[1])}”</p>`, l[1]);
  } },
  ears: { act(a) {
    n.e ||= 0;
    if (a === 'say' && priv.innerHTML) { const q = ASKS[n.e](); priv.innerHTML = ''; put(`<p class="bubble">${esc(q[2])}</p>`); tell(`You say: ${q[2]}`); S.pop(); later(700, () => line(q[0], q[3] ? 'appreciate you' : 'sold, that’s all I needed')); n.e = (n.e + 1) % 3; return; }
    timers.forEach(clearTimeout); timers = []; put(''); priv.innerHTML = '';
    const q = ASKS[n.e](); chat.innerHTML = ''; line(q[0], q[1], 'missed');
    [350, 600, 850, 1100, 1350].forEach(t => later(t, chatter));
    later(1700, () => only(`<p class="q">${q[0]} asked 45 seconds ago: ${esc(q[1])}</p><p class="l">${q[3] ? 'No answer on file. Try: ' : ''}“${esc(q[2])}”</p>`, `${q[1]} ${q[2]}`));
  } },
  pulse: { in() { heat = 38; put(`<div class="meter" style="--v:${heat}"><i></i></div>`); }, act(a) {
    if (phone.classList.contains('full')) return;
    if (!$('.meter')) this.in();
    heat += 21; $('.meter').style.setProperty('--v', Math.min(100, heat)); const who = ['Jules', 'Dre', 'Nina', 'Kit'][ti++ % 4]; line(who, `bought ${K().it}`, 'buy'); tone(260 + heat * 5, 0, .18, 'square', .06);
    tell(`Another sale. The bar is ${Math.min(100, heat)} percent full.`);
    if (heat >= 100) later(500, () => {
      phone.classList.add('full', 'hot'); burst(60); S.horn(); tell('The bar is full. The room goes off.');
      over.insertAdjacentHTML('beforeend', '<p class="shout" style="--fs:17cqw"><b>WE DID IT</b></p>');
      later(2600, () => { phone.classList.remove('full', 'hot'); heat = 0; put('<div class="meter" style="--v:0"><i></i></div>'); });
    });
  } },
  witness: { act() {
    phone.classList.add('tape'); put(''); void over.offsetWidth;
    put(`<div class="rec"><p>9:42:17 PM</p></div><div class="slip"><b>Yep, that was Maya’s.</b>${K().it[0].toUpperCase() + K().it.slice(1)}, shown up close at 9:42 PM.<i></i></div>`); S.back();
    tell(`Yep, that was Maya’s. ${K().it}, shown up close at 9:42 PM.`);
  } },
  editor: { in() {
    cuts = 0; phone.classList.add('cuts');
    put(CUTS.map((t, i) => `<div class="cut" style="--k:${i};--c:${['#FF6B4A', '#8FA8FF', '#6FD6A8'][i]};z-index:${9 - i}">${mini(i)}<p><span>${t}</span></p></div>`).join(''));
  }, act(a) {
    if (!a) return;
    const c = $$('.cut'); if (cuts >= 3 || !c.length) { this.in(); return; }
    c[cuts].classList.add(a); S[a === 'yes' ? 'pop' : 'back'](); cuts++;
    c.slice(cuts).forEach((e, i) => e.style.setProperty('--k', i));
    tell(a === 'yes' ? 'Clip approved.' : 'Clip skipped.');
    if (cuts === 3) later(450, () => { over.insertAdjacentHTML('beforeend', '<p class="stamp">Done before<br>you’ve cleaned<br>your desk.</p>'); });
  } },
  eye: { act() {
    timers.forEach(clearTimeout); timers = []; put(''); hold.classList.add('up'); S.pop();
    later(480, () => { put('<div class="lock"></div>'); tone(1400, 0, .08); tone(1400, .12, .08); });
    later(1150, () => { phone.classList.add('hot'); burst(60); S.sale(); put(`<div class="lock"></div><p class="shout" style="--fs:18cqw"><b>LOOK AT IT</b></p>`); tell(`It’s ${K().it}. The lights go wild.`); line('rosa', 'THE LIGHTS???'); });
    later(3800, () => { phone.classList.remove('hot'); hold.classList.remove('up'); put(''); });
  } },
  copilot: { in() {
    put(`<div class="keys"><span data-k="hype">Hype</span><span data-k="sound">Horn</span></div><div class="hand" style="transform:translate(30cqw,70cqh)"><svg viewBox="0 0 34 40"><path d="M3 3l27 17-12 3-5 12z" fill="#6FD6A8" stroke="#2A1A2B" stroke-width="3" stroke-linejoin="round"/></svg><b>Riley</b></div>`);
    let i = 0; const go = () => {
      const ok = ['hype', 'sound'].filter(k => perms[k]); $$('.keys span').forEach(s => s.classList.toggle('off', !perms[s.dataset.k]));
      const k = ok[i++ % (ok.length || 1)], h = $('.hand'); if (!h) return;
      if (!k) { h.style.transform = 'translate(22cqw,62cqh)'; later(900, go); return; }
      const b = $(`.keys [data-k=${k}]`), r = b.getBoundingClientRect(), p = phone.getBoundingClientRect();
      h.style.transform = `translate(${r.left - p.left + r.width - 22}px,${r.top - p.top + r.height - 18}px)`;
      later(800, () => { if (!perms[k]) return go(); b.classList.add('hit'); $('.toot')?.remove(); if (k === 'hype') { burst(); S.sale(); } else S.horn(); over.insertAdjacentHTML('afterbegin', `<p class="toot">${k === 'hype' ? 'LET’S GO' : 'BWAAAMP'}</p>`); later(220, () => b.classList.remove('hit')); later(1900, () => { $('.toot')?.remove(); go(); }); });
    }; later(300, go);
  } },
  coach: { in() { phone.classList.add('coach'); $$('#tips input').forEach(tip); if (!$('#tips :checked')) shout('Jo'); } }
};
function tip(i) { phone.classList.toggle({ names: 'bignames', light: 'warm', chat: 'tuck' }[i.value], i.checked && cue === 'coach'); if (i.value === 'names' && i.checked && cue === 'coach') { put(''); shout('Jo'); } }

/* The crew behind the phone */
const figs = $$('.fig');
const SPOT = { witness: [0, -34], editor: [6, -17], copilot: [-3, 0], pulse: [0, 0, 1] };
function crewOn(on, quiet) {
  $('#crew').setAttribute('aria-checked', on); $('#crew b').textContent = on ? 'on' : 'off';
  if (cue !== 'hero') return;
  timers.forEach(clearTimeout); timers = [];
  phone.classList.toggle('solo', !on);
  figs.forEach((f, i) => {
    const s = SPOT[f.dataset.fig]; f.classList.toggle('left', !!(s && s[2])); f.classList.toggle('all', on && !!s);
    if (s) { f.style.setProperty('--fx', s[0] + '%'); f.style.setProperty('--fy', s[1] + 'svh'); f.style.transitionDelay = on ? `${i * 50}ms` : '0s'; }
  });
  if (on) { put(''); later(300, () => { shout(buyer); S.sale(); }); } else { put(''); burstBox.innerHTML = ''; if (!quiet) S.back(); }
  if (!quiet) tell(on ? 'Your crew is on. Lights up, names on screen, the room is awake.' : 'Your crew is off. It’s just you.');
}
let touched = false;
$('#crew').addEventListener('click', e => { touched = true; crewOn(e.currentTarget.getAttribute('aria-checked') !== 'true'); });

/* Scrolling moves the show to the next cue */
const ORDER = ['hype', 'door', 'whisper', 'ears', 'pulse', 'witness', 'editor', 'eye', 'copilot', 'coach'];
const segs = $$('.segs i');
function go(c) {
  if (c === cue) return;
  cue = c; document.body.dataset.cue = c;
  timers.forEach(clearTimeout); timers = [];
  ['solo', 'tape', 'cuts', 'hot', 'full', 'coach', 'bignames', 'warm', 'tuck'].forEach(k => phone.classList.remove(k));
  hold.classList.remove('up'); priv.innerHTML = ''; put(''); burstBox.innerHTML = '';
  figs.forEach(f => { f.classList.remove('all', 'left'); f.style.removeProperty('--fx'); f.style.removeProperty('--fy'); f.style.transitionDelay = '0s'; f.classList.toggle('in', f.dataset.fig === c); });
  const at = ORDER.indexOf(c); segs.forEach((s, i) => s.classList.toggle('on', i <= at || ['who', 'sheet', 'founding', 'join', 'foot'].includes(c)));
  const s = SCENE[c]; if (!s) return;
  s.in && s.in(); s.act && later(450, () => s.act());
}
const secs = $$('main [data-cue], footer[data-cue]');
let queued = false;
function where() {
  queued = false;
  const y = innerHeight * (innerWidth > 860 ? .5 : .7);
  let c = 'hero'; for (const s of secs) if (s.getBoundingClientRect().top <= y) c = s.dataset.cue;
  go(c);
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(where); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) SCENE[b.closest('[data-cue]').dataset.cue].act(b.dataset.act || undefined); });

$('#kinds').addEventListener('change', e => { kind = e.target.value; phone.dataset.kind = kind; S.pop(); if (!still) hold.animate([{ transform: 'translateY(60px) scale(.7)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.7,.5,1)' }); tell(`You’re holding ${K().it}.`); });
$('#name').addEventListener('input', e => { $('#showname').textContent = e.target.value.trim() || 'Your show'; });
$('#name').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
$('#buyer').addEventListener('input', e => { buyer = e.target.value.trim() || 'Somebody'; });
$('#buyer').addEventListener('keydown', e => { if (e.key === 'Enter') SCENE.hype.act(); });
$('#perms').addEventListener('change', e => { perms[e.target.value] = e.target.checked; $(`.keys [data-k=${e.target.value}]`)?.classList.toggle('off', !e.target.checked); });
$('#tips').addEventListener('change', e => { tip(e.target); S.pop(); });

where();
/* Open on the show without a crew, then bring them in once. */
if (cue === 'hero' && !still) { crewOn(false, true); setTimeout(() => { if (!touched && cue === 'hero') crewOn(true, true); else if (!touched) crewOn(true, true); }, 1500); }

$('#claim').addEventListener('click', () => { $('#want').checked = true; });

/* Waiting list */
$$('form.join').forEach(f => {
  const email = $('[name=email]', f), msg = $('.msg', f), btn = $('[type=submit]', f), hint = msg.textContent;
  const say = (t, bad) => { msg.textContent = t; msg.classList.toggle('bad', !!bad); email.setAttribute('aria-invalid', !!bad); };
  email.addEventListener('input', () => { if (msg.classList.contains('bad')) say(hint); });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    email.value = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value)) { say('Enter a full email address, like you@example.com.', true); email.focus(); return; }
    btn.disabled = true;
    try {
      const r = await fetch(f.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(f) });
      if (!r.ok) throw r.status;
      f.classList.add('done');
      say($('#want', f)?.checked ? 'You’re on the list, and we’ve got you down for a founding spot. We’ll email you either way.' : 'You’re on the list. We’ll email you when there’s a seat.');
    } catch {
      btn.disabled = false;
      say('That didn’t go through, so you’re not on the list yet. Check your connection and try again.', true);
    }
  });
});
})();
