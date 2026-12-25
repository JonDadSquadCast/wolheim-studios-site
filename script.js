// The Unpaused board: PAUSED flips to UNPAUSED once, when it comes into view.
{
  const board = document.getElementById('flaps');
  const from = '  PAUSED', to = 'UNPAUSED', letters = 'ABCDEFGHIKLMNOPRSTUW';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiles = [...(still ? to : from)].map((c, i) => {
    const b = document.createElement('b');
    b.textContent = c === ' ' ? '\u00a0' : c;
    if (i < 2) b.className = 'hot';
    return board.appendChild(b);
  });
  const flip = (b, c) => { b.classList.remove('f'); void b.offsetWidth; b.classList.add('f'); b.textContent = c; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const run = async (b, c, delay) => {
    await wait(delay);
    for (let k = 0; k < 7; k++) { flip(b, letters[(k * 7 + delay) % letters.length]); await wait(105); }
    flip(b, c);
  };
  if (!still) new IntersectionObserver((seen, io) => {
    if (!seen[0].isIntersecting) return;
    io.disconnect();
    run(tiles[0], 'U', 500); run(tiles[1], 'N', 760);
  }, { threshold: .7 }).observe(board);
}
