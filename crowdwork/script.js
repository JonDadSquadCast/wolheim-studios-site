{
const $ = (s, el = document) => el.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const restart = (el, cls) => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); };

/* The room: rows of people, one of them lit */
const room = $('#crowd'), svg = $('svg', room), tag = $('.tag', room);
const LINES = [
  'Maya just bought for the first time',
  'Theo is back for a third show',
  'Priya brought two friends',
  'Sam has been here since the start',
  'Lena hasn’t said hello yet',
  'Omar won the last one'
];
const TONES = ['#D9CDD9', '#BBA8BD', '#8E748F', '#5E4460', '#2A1A2B'];
let heads = [], line = 0, touched = 0;
function drawRoom() {
  const W = room.clientWidth, H = room.clientHeight, small = W < 700;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  heads = []; let out = '', seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  TONES.forEach((tone, row) => {
    const r = (small ? 11 : 15) + row * (small ? 4 : 6.5);
    const gap = r * 2.75, n = Math.ceil(W / gap) + 2;
    for (let i = 0; i < n; i++) {
      const x = (i - (row % 2) / 2) * gap + (rnd() - .5) * r * .5;
      const u = (x - W / 2) / (W / 2);
      const y = H * (.3 + row * .155) + u * u * H * .07 + (rnd() - .5) * r * .45;
      out += `<g><path d="M${(x - r * 1.3).toFixed(1)} ${H + 40}V${(y + r * 2.45).toFixed(1)}a${(r * 1.3).toFixed(1)} ${(r * 1.3).toFixed(1)} 0 0 1 ${(r * 2.6).toFixed(1)} 0V${H + 40}z" fill="${tone}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${tone}"/></g>`;
      heads.push({ x, y, r, row });
    }
  });
  svg.innerHTML = out;
  light(pick());
}
const pick = () => {
  const W = room.clientWidth, ok = heads.map((h, i) => i).filter(i => heads[i].row > 0 && heads[i].row < 4 && heads[i].x > W * .15 && heads[i].x < W * .85);
  return ok[Math.floor(Math.random() * ok.length)];
};
function light(i) {
  const old = $('g.lit', svg); if (old) old.classList.remove('lit');
  const h = heads[i]; if (!h) return;
  svg.children[i].classList.add('lit');
  tag.textContent = LINES[line++ % LINES.length];
  const w = tag.offsetWidth, W = room.clientWidth;
  const left = Math.max(12, Math.min(W - w - 12, h.x - w / 2));
  tag.style.transform = `translate(${left}px,${Math.max(0, h.y - h.r - 28 - tag.offsetHeight)}px)`;
  tag.classList.add('on');
}
room.addEventListener('pointermove', e => {
  const b = room.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  let best = -1;
  heads.forEach((h, i) => { if (Math.hypot(h.x - x, h.y - y) < h.r * 1.3) best = i; });
  if (best >= 0 && !svg.children[best].classList.contains('lit')) { touched = Date.now(); light(best); }
});
let lastW = 0;
new ResizeObserver(() => { if (room.clientWidth !== lastW) { lastW = room.clientWidth; drawRoom(); } }).observe(room);
if (!calm) setInterval(() => { if (!document.hidden && Date.now() - touched > 5000) light(pick()); }, 3800);

/* Demo 1: a sale */
const phone = $('#phone'), burst = $('.burst', phone), buyer = $('#buyer');
burst.innerHTML = [[-22, 62, 62], [22, 56, 66], [58, 64, 64], [-6, 74, 90], [38, 74, 90]].map(([x, y, w], i) =>
  `<i style="left:${x}%;top:${y}%;width:${w}%;aspect-ratio:1;--d:${i * 50}ms"></i>`).join('');
const WHAT = ['just bought. Say thank you!', 'is in. The room says hello!', 'got the last one!'];
let sale = 0, over;
function sell() {
  const name = buyer.value.trim() || 'Someone';
  $('.who', phone).textContent = name;
  $('.what', phone).textContent = WHAT[sale++ % WHAT.length];
  phone.style.setProperty('--fs', Math.min(4.75, 26 / Math.max(name.length, 3)) + 'rem');
  restart(phone, 'live');
  clearTimeout(over); over = setTimeout(() => phone.classList.remove('live'), 3700);
}
/* On a phone the picture sits below its buttons, so bring it into view */
const show = el => { if (innerWidth <= 820) el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); };
const tap = () => { buyer.blur(); show(phone); sell(); };
$('#sell').addEventListener('click', tap);
buyer.addEventListener('keydown', e => { if (e.key === 'Enter') tap(); });
document.querySelectorAll('[name=look]').forEach(r => r.addEventListener('change', () => { phone.dataset.look = r.value; }));
const seen = new IntersectionObserver(es => { if (es[0].isIntersecting) { seen.disconnect(); sell(); } }, { threshold: .6 });
seen.observe(phone);

/* Demo 2: a line to say */
const PEOPLE = [
  { n: 'Dana', w: 'First time in the room', c: '#8FA081', l: [
    'Dana, welcome in. First time here? Tell me what you’re hunting for and I’ll keep an eye out.',
    'Hi Dana. You picked a good night. Say hello, everybody.' ] },
  { n: 'Marcus', w: 'Back after a month away', c: '#A3695A', l: [
    'Marcus! It’s been a minute. Did that last one find a spot on the shelf?',
    'Look who’s back. Marcus, you missed a good one last week. I’ll catch you up.' ] },
  { n: 'Jo', w: 'Just bought their fifth', c: '#6B3557', l: [
    'That’s five now, Jo. At this point you should have your own chair in here.',
    'Jo, thank you. Which of the five is the favorite so far?' ] }
];
let who = 0, take = 0;
const people = $('#people'), quote = $('#cue blockquote');
people.innerHTML = PEOPLE.map((p, i) => `<button type="button" data-i="${i}" style="--c:${p.c}"><i></i><span><b>${p.n}</b>${p.w}</span></button>`).join('');
function cue() {
  const p = PEOPLE[who];
  [...people.children].forEach((b, i) => b.setAttribute('aria-pressed', i === who));
  $('.cue-who').textContent = `For ${p.n}`;
  quote.textContent = `“${p.l[take % p.l.length]}”`;
  restart(quote, 'swap');
}
people.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { who = +b.dataset.i; take = 0; cue(); show($('#cue')); } });
$('#another').addEventListener('click', () => { take++; cue(); });
cue();

/* Demo 3: saved moments */
const THINGS = {
  record: '<circle cx="200" cy="112" r="78" fill="#1D111E"/><circle cx="200" cy="112" r="58" fill="none" stroke="#3E2B40" stroke-width="3"/><circle cx="200" cy="112" r="44" fill="none" stroke="#3E2B40" stroke-width="3"/><circle cx="200" cy="112" r="28" fill="#F4B23C"/><circle cx="200" cy="112" r="5" fill="#1D111E"/>',
  vase: '<path d="M176 34h48v24c0 18 34 30 34 74 0 34-26 58-58 58s-58-24-58-58c0-44 34-56 34-74z" fill="#8DB3B8"/><path d="M144 118q56 22 112 0v18q-56 22-112 0z" fill="#F7F3F1"/>',
  mug: '<path d="M236 72h22a34 34 0 0 1 0 68h-22v-18h20a16 16 0 0 0 0-32h-20z" fill="#E08A6B"/><path d="M138 50h104v110a26 26 0 0 1-26 26h-52a26 26 0 0 1-26-26z" fill="#E08A6B"/><circle cx="190" cy="116" r="22" fill="#F7F3F1"/>',
  lamp: '<path d="M164 34h72l34 74H130z" fill="#F4B23C"/><rect x="194" y="108" width="12" height="60" fill="#EFCFC0"/><rect x="160" y="166" width="80" height="22" rx="11" fill="#EFCFC0"/>',
  book: '<path d="M134 36h122a10 10 0 0 1 10 10v144H134z" fill="#A9527F"/><rect x="134" y="36" width="20" height="154" fill="#7D3A5D"/><rect x="176" y="68" width="66" height="10" fill="#F7F3F1"/><rect x="176" y="88" width="44" height="10" fill="#F7F3F1"/><circle cx="210" cy="146" r="20" fill="#F4B23C"/>'
};
const SHOW = [
  { t: '7:12', p: 6, k: 'mug', item: 'The studio mug', to: 'Dana', note: 'First sale of the night, no chips.' },
  { t: '7:58', p: 27, k: 'record', item: 'The first pressing', to: 'Marcus', note: 'Both sides shown up close, clean.' },
  { t: '8:41', p: 48, k: 'vase', item: 'The blue vase', to: 'Priya', note: 'Unwrapped live. The room went wild.' },
  { t: '9:20', p: 69, k: 'book', item: 'The signed copy', to: 'Jo', note: 'Signature held up to the camera.' },
  { t: '9:55', p: 92, k: 'lamp', item: 'The last lamp', to: 'Theo', note: 'Tested on camera. It works.' }
];
const track = $('#track'), clip = $('#clip');
track.innerHTML = SHOW.map((m, i) => `<button type="button" data-i="${i}" style="left:${m.p}%" aria-label="${m.t} PM, ${m.item}">${m.t}</button>`).join('');
function keep(i) {
  const m = SHOW[i];
  [...track.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  $('#k-item').textContent = m.item; $('#k-for').textContent = m.to; $('#k-at').textContent = `${m.t} PM`; $('#k-note').textContent = m.note;
  clip.innerHTML = `<rect width="400" height="300" fill="#4A2F4A"/><circle cx="200" cy="112" r="132" fill="#5E4060"/><g class="thing">${THINGS[m.k]}</g><rect y="246" width="400" height="54" fill="#2A1A2B"/><path d="M104 204h192v66H104z" fill="#C99B7A"/><path d="M104 204h192v14H104z" fill="#A87C5D"/><path d="M190 218h20v52h-20z" fill="#EFCFC0"/>`;
  play();
}
const play = () => restart(clip, 'playing');
track.addEventListener('click', e => { const b = e.target.closest('button'); if (b) keep(+b.dataset.i); });
$('#play').addEventListener('click', play);
keep(2);

/* Waiting list */
document.querySelectorAll('form.join').forEach(f => {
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
      say('You’re on the list. We’ll email you when there’s a seat.');
    } catch {
      btn.disabled = false;
      say('That didn’t go through, so you’re not on the list yet. Check your connection and try again.', true);
    }
  });
});
}
