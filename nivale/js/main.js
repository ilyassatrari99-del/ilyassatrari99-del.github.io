(() => {
  const { $, $$, money, Film, Spin, calm } = Kit;
  new Film($('#film'), 80);
  const radios = (box, ids, make, pick) => {
    const btn = ids.map(id => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.id = id; make(b, id); b.addEventListener('click', () => set(id)); box.append(b); return b; });
    const set = id => { btn.forEach(b => { const on = b.dataset.id === id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); pick(id); };
    box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (btn.indexOf(document.activeElement) + d + ids.length) % ids.length; set(ids[i]); btn[i].focus(); });
    return set;
  };

  /* The globe and its light */
  const T = SITE.lights, spin = new Spin($('#turn'), ['night', 'dawn', 'day']);
  radios($('#lights'), Object.keys(T), (b, id) => { b.textContent = T[id].label; }, id => { $('#shake').dataset.light = id; spin.show(id); $('#light-line').textContent = T[id].line; })('night');

  /* Snow you can shake: flakes fly up inside the circle of the glass, then settle */
  const cv = $('#flakes'), c = cv.getContext('2d'), R = 252, CX = 320, CY = 262, FLOOR = 372;
  let flakes = [], moving = false;
  function shake(force = 1) {
    if (calm.matches) return;
    const add = Math.min(420 - flakes.length, Math.round(260 * force));
    for (let i = 0; i < add; i++) { const a = Math.random() * 6.283, r = Math.random() * 180; flakes.push({ x: CX + Math.cos(a) * r, y: FLOOR - Math.random() * 60, vx: (Math.random() - .5) * 13 * force, vy: -Math.random() * 15 * force, s: 1.2 + Math.random() * 2.8, d: Math.random() * 6 }); }
    flakes.forEach(f => { f.vx += (Math.random() - .5) * 9 * force; f.vy -= Math.random() * 8 * force; });
    if (!moving) { moving = true; requestAnimationFrame(fall); }
  }
  function fall(t) {
    c.clearRect(0, 0, 640, 640); c.fillStyle = '#fff'; c.beginPath();
    flakes = flakes.filter(f => {
      f.vx = f.vx * .965 + Math.sin(t / 600 + f.d) * .05; f.vy = f.vy * .965 + .055; f.x += f.vx; f.y += f.vy;
      const dx = f.x - CX, dy = f.y - CY, d = Math.hypot(dx, dy);
      if (d > R) { f.x = CX + dx / d * R; f.y = CY + dy / d * R; f.vx *= -.4; f.vy *= -.3; }
      c.moveTo(f.x + f.s, f.y); c.arc(f.x, f.y, f.s, 0, 6.283); return f.y < FLOOR + 40 * (f.d / 6);
    });
    c.fill(); if (flakes.length) requestAnimationFrame(fall); else moving = false;
  }
  $('#shaker').addEventListener('click', () => { shake(); if (!calm.matches) $('#globe').animate([{ transform: 'none' }, { transform: 'rotate(-7deg) translateX(-3%)' }, { transform: 'rotate(6deg) translateX(3%)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' }); });
  let last = 0; $('#turn').addEventListener('pointermove', () => { if (Math.abs(spin.speed) > 5 && performance.now() - last > 160) { last = performance.now(); shake(.35); } });

  /* Rooms and nights */
  const A = SITE.rooms, say = $('#sumup'), ask = $('#ask'), show = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); let room = null, trip = null, stay = null;
  function sum() {
    const r = A[room]; ask.disabled = !trip; $('#note').textContent = '';
    say.textContent = stay && stay.note ? stay.note : trip ? `${r.name}, ${show(trip.from)} to ${show(trip.to)}. ${trip.nights} nights, ${money(trip.nights * r.price)}.` : stay ? `Arriving ${show(stay.from)}. Now tap the day you leave.` : `${r.name}, ${money(r.price)} a night. Tap the day you arrive, then the day you leave.`;
  }
  radios($('#doors'), Object.keys(A), (b, id) => {
    const r = A[id]; b.innerHTML = `<img src="film/l/${String(r.frame).padStart(4, '0')}.webp" alt="" loading="lazy" width="1440" height="810"><span class="name">${r.name}</span><span>${r.line}</span><span class="price">${money(r.price)} a night</span>`;
  }, id => { room = id; sum(); })('porch');
  new Stay($('#cal'), { min: SITE.minNights, taken: d => SITE.taken.some(([a, b]) => d.getDate() >= a && d.getDate() <= b), change: t => { stay = t; trip = t.to ? t : null; sum(); } });
  ask.addEventListener('click', () => {
    if (!trip) return;
    const text = `Hello ${SITE.name}, is ${A[room].name} free from ${show(trip.from)} to ${show(trip.to)} (${trip.nights} nights)?`;
    if (SITE.whatsapp) open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    else $('#note').textContent = 'This is a demo, so nothing was sent.';
  });
})();
