(() => {
  const { $, $$, money, Film, Spin, Bag, calm } = Kit;
  new Film($('#film'), 80); const bag = new Bag();

  /* Colours */
  const C = SITE.colours, ids = Object.keys(C), spin = new Spin($('#turn'), ids), sec = $('#pick'); let now = null;
  ids.forEach(id => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.id = id; b.textContent = C[id].name; b.style.setProperty('--dot', C[id].dot);
    b.addEventListener('click', () => choose(id)); $('#cols').append(b);
  });
  $('#cols').addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault(); choose(ids[(ids.indexOf(now) + d + ids.length) % ids.length]); $(`#cols [data-id=${now}]`).focus();
  });
  function choose(id) {
    now = id; spin.show(id); sec.style.setProperty('--bg', C[id].bg); sec.style.setProperty('--on', C[id].ink); $('#col-line').textContent = C[id].line;
    $$('#cols button').forEach(b => { const on = b.dataset.id === id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  }
  choose(ids[0]);
  $('#buy').textContent = `Add to bag, ${money(SITE.price)}`;
  $('#buy').addEventListener('click', () => bag.add({ id: now, name: 'Noctave One', detail: C[now].name, price: SITE.price, image: `spin/${now}/00.webp` }));

  /* Sound test: the street and the music are both synthesised here, no audio files */
  const hear = $('#hear'), play = $('#play'), quiet = $('#quiet'), line = $('#hear-line'), cv = $('#wave'), g = cv.getContext('2d');
  let ac = null, street, music, an, timer, on = false, off = false, step = 0, next = 0, raf = 0;
  const NOTES = [220, 277.18, 329.63, 415.3, 329.63, 277.18, 246.94, 293.66, 369.99, 440, 369.99, 293.66];
  function build() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const out = ac.createDynamicsCompressor(); an = ac.createAnalyser(); an.fftSize = 2048; out.connect(an); an.connect(ac.destination);
    street = ac.createGain(); street.gain.value = off ? .012 : .5; street.connect(out); music = ac.createGain(); music.gain.value = .5; music.connect(out);
    const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let low = 0;
    for (let i = 0; i < len; i++) { low = low * .985 + (Math.random() * 2 - 1) * .015; const fade = Math.min(1, i / 4000, (len - i) / 4000); d[i] = (low * 6 + (Math.random() * 2 - 1) * .045) * (.65 + .35 * Math.sin(i / len * 6.283)) * fade; }
    const noise = ac.createBufferSource(); noise.buffer = buf; noise.loop = true; noise.connect(street); noise.start();
    [82, 123.5].forEach((f, i) => { const o = ac.createOscillator(), a = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; a.gain.value = .07; l.frequency.value = 5 + i * 1.7; lg.gain.value = 3; l.connect(lg); lg.connect(o.frequency); const lp = ac.createBiquadFilter(); lp.frequency.value = 320; o.connect(lp); lp.connect(a); a.connect(street); o.start(); l.start(); });
  }
  function note(f, t, len, v) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), a = ac.createGain(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .02); a.gain.exponentialRampToValueAtTime(.0008, t + len);
    o.connect(a); o2.connect(a); a.connect(music); o.start(t); o2.start(t); o.stop(t + len); o2.stop(t + len);
  }
  function queue() { while (next < ac.currentTime + .3) { note(NOTES[step % 12], next, 1.4, .16); if (step % 6 === 0) note(NOTES[step % 12] / 2, next, 2.8, .2); step++; next += .3; } }
  function draw() {
    const W = cv.width, H = cv.height, data = new Uint8Array(1024); g.clearRect(0, 0, W, H); g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = getComputedStyle(hear).color; g.beginPath();
    if (on) an.getByteTimeDomainData(data); else data.fill(128);
    for (let i = 0; i < 400; i++) { const x = i / 399 * W, edge = Math.sin(i / 399 * Math.PI), y = H / 2 + (data[i * 2] - 128) / 128 * H * 1.1 * edge; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); if (on && !calm.matches) raf = requestAnimationFrame(draw);
  }
  const tell = () => { line.textContent = !on ? 'Paused.' : off ? 'Same street. It’s still there, you’re just not.' : 'Bus, wind, one scooter. There’s music in there somewhere.'; };
  play.addEventListener('click', async () => {
    if (!ac) build(); on = !on; play.textContent = on ? 'Pause' : 'Play the street';
    if (on) { await ac.resume(); next = ac.currentTime + .05; queue(); timer = setInterval(queue, 100); } else { clearInterval(timer); await ac.suspend(); cancelAnimationFrame(raf); }
    draw(); tell();
  });
  quiet.addEventListener('click', () => {
    off = !off; quiet.setAttribute('aria-checked', off); hear.dataset.on = off; if (ac) street.gain.setTargetAtTime(off ? .012 : .5, ac.currentTime, .18);
    if (on) tell(); if (!on || calm.matches) draw();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && on) play.click(); });
  draw();
})();
