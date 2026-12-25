/* Tarmalo: the drive, the driver's seat, the mileage counter. */
(() => {
  const { $, $$, clamp, money, calm } = Kit;
  const node = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), out3 = k => 1 - (1 - k) ** 3;
  const word = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
  const C = SITE.cars, R = SITE.roads, roadOf = id => R.find(r => r.id === id);
  const stage = $('#stage'), view = $('#view'), flat = $('#flat'), world = $('#world'), plate = $('#plate'), roadsBox = $('#roads');
  const small = Math.min(screen.width, screen.height) * (devicePixelRatio || 1) < 1100 && Math.min(screen.width, screen.height) < 700;

  /* ---------- the cars, with wheels of their own ---------- */
  function build(c, lazy) {
    const e = node('div', 'car'), im = new Image(); im.src = `images/cars/${c.id}.webp`; im.alt = ''; if (lazy) im.loading = 'lazy'; const sh = node('div', 'shade'); c.wheels.forEach(([x], i) => sh.style.setProperty(i ? '--b' : '--a', `${x * 100}%`)); e.append(sh, im);
    const rims = c.wheels.map(([x, y, rx, ry], i) => {
      const r = node('div', 'rim'); r.style.cssText = `left:${(x - rx) * 100}%;top:${(y - ry * c.wide) * 100}%;width:${rx * 200}%;height:${ry * c.wide * 200}%`;
      ['', '-b'].forEach((s, j) => { const w = new Image(); w.src = `images/cars/${c.id}-${i}${s}.webp`; w.alt = ''; if (j) w.className = 'fast'; if (lazy) w.loading = 'lazy'; r.append(w); }); e.append(r); return r;
    });
    // tyre radius in metres: from the hub down to the road
    const tyre = (1 - c.wheels[0][1]) * c.metres / c.wide;
    return { e, rims, turn(m, fast) { const a = m / tyre * 57.2958 % 360; rims.forEach(r => { r.firstChild.style.transform = r.lastChild.style.transform = `rotate(${a}deg)`; r.style.setProperty('--fast', fast.toFixed(2)); }); } };
  }
  const cast = C.map(c => {
    const n = node('div', 'name'), b = node('b', '', c.name); n.append(b); world.append(n); n.style.color = roadOf(c.road).ink || ''; return { c, n, b, road: c.road };
  });
  cast.forEach(a => { Object.assign(a, build(a.c)); world.append(a.e); });

  /* ---------- measure ---------- */
  let W = 0, H = 0, dpr = 1, hor = 0, ff = 0, ppm = 0, foot = 0, cx = 0, top = 0, tall = false, cab = null;
  const CAM = 1.3, NEAR = 5.8, LANE = 7, SEG = 1.5;
  const drive = $('#drive');
  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; tall = W < H; drive.style.height = `${(C.length - 1) * SEG * 100 + 175}vh`;
    ff = Math.min(1.34 * H, (tall ? 1.36 : 1.02) * W); hor = H * (tall ? (H < 700 ? .36 : .4) : .5185); ppm = ff / LANE; foot = hor + ff * CAM / LANE; cx = W * (tall ? .5 : .59);
    const px = Math.min(devicePixelRatio || 1, 2), lim = Math.sqrt(2.6e6 / (W * H)); dpr = Math.min(px, lim); view.width = Math.round(W * dpr); view.height = Math.round(H * dpr);
    const fs = Math.min(W * (tall ? .4 : .235), H * .43); stage.style.setProperty('--fs', `${fs}px`);
    cast.forEach(a => {
      const w = a.c.metres * ppm, h = w / a.c.wide; a.w = w; a.h = h; a.e.style.width = `${w}px`; a.e.style.height = `${h}px`;
      a.n.style.fontSize = ''; const z = Math.min(1, W * (tall ? .84 : .66) / (a.b.offsetWidth || 1)); a.n.style.fontSize = `${fs * z}px`;
      a.top = clamp(foot - h - fs * z * (tall ? .98 : .84), tall ? 62 : 50, H);
    });
    stage.style.setProperty('--roads', `${clamp(foot + 26, 0, H - plate.offsetHeight - 84)}px`);
    const K = Math.max(W / 3000, H / 2259), x0 = clamp(W / 2 - 1778 * K, W - 3000 * K, 0); cab = { K, x: x0, y: H - 2259 * K };
    top = drive.offsetTop; wake();
  }

  /* ---------- what is going on ---------- */
  let f = 0, want = 0, last = 0, on = false, here = -1, enter = 0, extra = 0, extraTo = 0, speedV = 0, sBefore = null, swap = null;
  let inside = 0, going = 0, v = 0, km = 0, sIn = 0, gas = false, steer = 0, steerTo = 0, side = 0, hopped = false; // inside: 0 outside, 1 in the seat
  const road = window.Road ? Road(view, 'images/roads/', small) : null;
  const ok = () => road && !road.lost();
  view.hidden = !road; flat.hidden = !!road;
  function fetchRoad(id) { if (!road) return Promise.resolve(); if (roadOf(id).id === 'bridge') { road.load('rail').then(wake); road.load('water').then(wake); } return road.load(id).then(wake); }

  function target() { const y = clamp((scrollY - top) / (innerHeight * SEG), 0, C.length - 1 + .5); return calm.matches ? Math.round(clamp(y, 0, C.length - 1)) + .1 : y; }
  const wake = () => { if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); } };

  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let busy = false;
    want = target(); const df = want - f; f = calm.matches ? want : f + df * (1 - Math.exp(-dt * 5.5)); if (Math.abs(df) > .0004) busy = true; else f = want;
    if (enter < 1) { enter = calm.matches ? 1 : Math.min(1, enter + dt / 1.9); busy = true; }
    const dx = extraTo - extra; extra += dx * (1 - Math.exp(-dt * 3)); if (Math.abs(dx) > .01) busy = true; else extra = extraTo;
    if (swap) { swap.t = calm.matches ? 1 : Math.min(1, swap.t + dt / .95); busy = true; }
    if (going) {
      inside = clamp(inside + going * dt / (calm.matches ? .01 : .95)); busy = true;
      if ((inside === 1 && going > 0) || (inside === 0 && going < 0)) { going = 0; landed(); }
    }
    if (inside > .5) {
      v = clamp(v + (gas ? 9 - v * .16 : -5 - v * .1) * dt, 0, 40); sIn += v * dt; km += v * dt / 1000;
      steer += (steerTo - steer) * (1 - Math.exp(-dt * 7)); side = clamp(side + steer * v * dt * .16, -1.5, 1.5); if (Math.abs(steer) < .08) side *= Math.exp(-dt * .5 * (v > 1));
      if (v > .02 || Math.abs(steerTo - steer) > .002 || gas) busy = true;
    }
    paint(dt); if (swap && swap.t >= 1) { swap = null; busy = true; }
    if (busy) requestAnimationFrame(tick); else { on = false; rest(); }
  }
  function rest() { speedV = 0; cast.forEach(a => a.rims.forEach(r => r.style.setProperty('--fast', '0'))); if (inside > .5) tale(); }

  /* where every car, name and landscape is, for the current f */
  function paint(dt) {
    const i = clamp(Math.floor(f), 0, C.length - 1), t = f - i, tt = i < C.length - 1 ? clamp((t - .42) / .58) : 0, g = ease(tt);
    const intro = 1 - out3(enter), s = f * 46 + extra - intro * 16, ds = sBefore == null ? 0 : (s - sBefore) / Math.max(dt, .008); sBefore = s; speedV = mix(speedV, Math.abs(ds), .4); const fast = clamp((speedV - 5) / 14);
    const A = cast[i], B = cast[Math.min(i + 1, C.length - 1)], xa = cx - intro * (cx + A.w) + g * (W - cx + A.w * .62), xb = cx - (1 - out3(clamp((tt - .12) / .88))) * (cx + B.w * .7);
    let wipe = tt > 0 ? mix(-2, xa, ease(clamp(tt / .3))) : -2, a = A.road, b = tt > 0 ? B.road : A.road;
    const near = tt > .4 ? i + 1 : i; if (near !== here) sign(near);
    if (swap && tt === 0) { a = swap.from; b = swap.to; wipe = W * 1.02 * ease(swap.t); }
    const z = inside < .5 ? ease(clamp(inside * 2)) : 0, zk = 1 + z * 3.4, me = cast[here], zx = cx + me.w * .24, zy = foot - me.h * .74;
    if (inside < .5) {
      world.style.transform = z ? `translate(${zx * (1 - zk)}px,${zy * (1 - zk)}px) scale(${zk})` : ''; world.style.display = '';
      cast.forEach((k, n) => {
        const isA = n === i, isB = n === i + 1 && tt > 0, show = isA || isB, x = isA ? xa : xb; k.e.style.visibility = show && !(isA && xa > W + k.w * .6) ? 'visible' : 'hidden'; k.n.style.visibility = show ? 'visible' : 'hidden'; if (!show) return;
        k.e.style.transform = `translate3d(${x - k.w / 2}px,${foot - k.h}px,0)`; k.turn(s + (x - cx) / ppm, fast);
        const nx = (isA ? -(t - .1) * W * .2 + intro * W * .3 : (1 - tt) * W * .12 + .02 * W) + (cx - W / 2) * .7; k.n.style.transform = `translate3d(${nx}px,${k.top}px,0)`;
        k.n.style.clipPath = tt > 0 ? (isA ? `inset(-20% -20% -20% ${wipe - nx}px)` : `inset(-20% ${W - wipe + nx}px -20% -20%)`) : 'none';
      });
    }
    // the driver's seat
    const c = clamp((inside - .5) * 2), q = c > 0; if (cabin.hidden === q) { cabin.hidden = !q; if (q) tale(); } if (q) {
      const m = 1 + (1 - ease(c)) * .22, sh = v * .012 * Math.sin(sIn * 2.1); world.style.display = 'none';
      const ox = 1778 * cab.K + cab.x, oy = 1230 * cab.K + cab.y; dash.style.transform = `translate(${ox - (ox - cab.x) * m}px,${oy - (oy - cab.y) * m + sh}px) scale(${cab.K * m})`;
      wheel.style.transform = `rotate(${-8 + steer * 62}deg)`; needle.setAttribute('transform', `rotate(${turnOf(v * 3.6)} 320 338)`);
      a = me.road; b = a; wipe = -2; if (swap) { a = swap.from; b = swap.to; wipe = W * 1.02 * ease(swap.t); }
    }
    blink.style.opacity = inside > 0 && inside < 1 ? clamp(1.25 - Math.abs(inside - .5) * 5) : 0;
    if (!ok()) { const src = `images/roads/${swap ? swap.to : tt > .3 ? b : a}.webp`; if (flat.getAttribute('src') !== src) flat.src = src; view.hidden = true; flat.hidden = false; return; }
    if (!road.has(a)) { if (road.has(b)) a = b; else return; } if (!road.has(b)) b = a;
    const d = dpr; road.draw({
      a, b, wipe: wipe * d, s: q ? sIn : s, mode: q ? 1 : 0, rest: q ? clamp(1 - v / 1.2) : 0, side: [hor * d, ff * d, CAM, NEAR],
      fwd: q ? [(cab.x + 1778 * cab.K) * d, (cab.y + 1230 * cab.K) * d, 3570 * cab.K * d, side] : [0, 0, 1, 0], zoom: [zx * d, zy * d, zk], yaw: q ? steer * .035 : 0, dim: 1
    });
    stage.dataset.ready = '1';
  }

  /* ---------- the sign and the roads ---------- */
  function sign(i) {
    here = i; const a = cast[i], c = a.c; $('#who').textContent = `${c.name}, the ${c.what}`; $('#line').textContent = `${c.text} ${word(c.seats, 'seat', 'seats')}, ${money(c.price)} a day.`; $('#take').textContent = `Price a trip`;
    $('#in').setAttribute('aria-label', `Get in ${c.name}`); $('#hello').hidden = i > 0; const r = roadsBox.querySelector(`[value=${a.road}]`); if (r) r.checked = true;
    fetchRoad(a.road); if (cast[i + 1]) fetchRoad(cast[i + 1].road); if (state.auto) choose(i, true);
  }
  R.forEach(r => {
    const l = node('label'), i = node('input'), im = new Image(); i.type = 'radio'; i.name = 'road'; i.value = r.id; i.setAttribute('aria-label', r.name); l.title = r.name; im.src = `images/roads/${r.id}-t.webp`; im.alt = '';
    i.addEventListener('change', () => { const a = cast[here], from = a.road; if (from === r.id) return; fetchRoad(r.id).then(() => { a.road = r.id; a.n.style.color = r.ink || ''; swap = { from, to: r.id, t: 0 }; extraTo += calm.matches ? 0 : 15; wake(); }); });
    l.append(i, im); roadsBox.append(l);
  });

  /* ---------- in the seat ---------- */
  const cabin = $('#cabin'), dash = $('#dash'), wheel = $('#wheel'), blink = $('#blink'), dial = $('#dial'), NS = 'http://www.w3.org/2000/svg';
  const turnOf = k => -59 + clamp(k / 160) * 118; let needle;
  (() => {
    const mk = (t, o, x) => { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); if (x != null) e.textContent = x; dial.append(e); return e; };
    for (let k = 0; k <= 160; k += 10) { const a = turnOf(k) * Math.PI / 180, r1 = k % 20 ? 238 : 226, p = r => [320 + Math.sin(a) * r * 1.12, 338 - Math.cos(a) * r].map(n => n.toFixed(1)).join(' '); mk('path', { d: `M${p(r1)}L${p(250)}` }); if (k % 20 === 0) { const [x, y] = p(276).split(' '); mk('text', { x, y: +y + 9 }, k); } }
    needle = mk('line', { x1: 320, y1: 338, x2: 320, y2: 108, class: 'needle' });
  })();
  let lastFocus = null;
  function getIn() { if (inside || going) return; km = 0; v = 0; side = steer = steerTo = 0; sIn = 0; gas = false; going = 1; lastFocus = document.activeElement; stage.classList.add('is-in'); fetchRoad(cast[here].road); wake(); }
  function getOut() { if (!inside && going <= 0) return; gas = false; v = 0; going = -1; wake(); }
  function landed() { if (inside === 1) $('#gas').focus({ preventScroll: true }); else { stage.classList.remove('is-in'); world.style.transform = ''; lastFocus?.focus({ preventScroll: true }); } }
  function tale() {
    const c = cast[here].c; $('#tale').textContent = km < .003 ? `You’re in ${c.name}’s seat. Hold the yellow button and steer.` : `${km < 1 ? `${Math.round(km * 1000)} metres` : `${km.toFixed(1)} km`} so far. ${c.name} includes ${SITE.included} km a day.`;
  }
  $('#in').addEventListener('click', getIn); $('#out').addEventListener('click', getOut);
  const press = d => { if (gas !== d && inside > .5) { gas = d; $('#gas').classList.toggle('is-down', d); if (!d) tale(); wake(); } };
  $('#gas').addEventListener('pointerdown', e => { e.preventDefault(); e.target.setPointerCapture?.(e.pointerId); press(true); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => $('#gas').addEventListener(n, () => press(false)));
  $('#gas').addEventListener('contextmenu', e => e.preventDefault());
  // steer: move the mouse, or drag the wheel with a finger. With one thumb on the pedal, sliding that thumb steers too.
  cabin.addEventListener('pointermove', e => { if (inside < 1) return; const r = stage.getBoundingClientRect(), mid = e.pointerType === 'mouse' ? cab.x + 1778 * cab.K : (hold.has(e.pointerId) ? hold.get(e.pointerId) : W / 2); steerTo = clamp((e.clientX - r.left - mid) / (e.pointerType === 'mouse' ? W * .42 : 130), -1, 1); wake(); });
  const hold = new Map(); cabin.addEventListener('pointerdown', e => { hold.set(e.pointerId, e.clientX - stage.getBoundingClientRect().left); }); ['pointerup', 'pointercancel'].forEach(n => cabin.addEventListener(n, e => { hold.delete(e.pointerId); if (e.pointerType !== 'mouse') { steerTo = 0; wake(); } }));
  addEventListener('keydown', e => { if (inside < 1) return; const k = e.key; if (k === 'Escape') getOut(); else if (k === 'ArrowLeft') steerTo = -.8; else if (k === 'ArrowRight') steerTo = .8; else if (k === 'ArrowUp' || (k === ' ' && document.activeElement === $('#gas'))) press(true); else return; e.preventDefault(); wake(); });
  addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { steerTo = 0; wake(); } else if (e.key === 'ArrowUp' || e.key === ' ') press(false); });
  addEventListener('blur', () => press(false));
  let air = null; $('#horn').addEventListener('click', () => {
    try {
      air = air || new (window.AudioContext || window.webkitAudioContext)(); air.resume?.(); const n = air.currentTime, g = air.createGain(), lo = air.createBiquadFilter(); lo.type = 'lowpass'; lo.frequency.value = 1700; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.16, n + .02); g.gain.setValueAtTime(.16, n + .34); g.gain.linearRampToValueAtTime(0, n + .42); lo.connect(g).connect(air.destination);
      [392, 494].forEach(h => { const o = air.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(h * .94, n); o.frequency.linearRampToValueAtTime(h, n + .05); o.connect(lo); o.start(n); o.stop(n + .45); });
    } catch { /* no sound here */ }
    $('#tale').textContent = `${cast[here].c.name} says hello.`; if (!calm.matches) wheel.animate([{ scale: 1 }, { scale: .985 }, { scale: 1 }], 160);
  });

  /* ---------- how far are you going ---------- */
  const state = { car: 0, km: 340, days: 3, auto: true }, garage = $('#garage'), kmIn = $('#km'), dayIn = $('#days');
  const rides = C.map((c, i) => {
    const l = node('label'), inp = node('input'), box = node('div', 'ride'), b = build(c, true), s = node('span'); inp.type = 'radio'; inp.name = 'car'; inp.value = c.id; l.style.setProperty('--len', c.metres);
    b.e.removeAttribute('class'); [...b.e.children].forEach(k => { if (!k.classList.contains('shade')) box.append(k); }); s.append(node('b', '', c.name), ` ${money(c.price)}`); inp.setAttribute('aria-label', `${c.name}, ${money(c.price)} a day`); l.append(inp, box, s); garage.append(l);
    inp.addEventListener('change', () => { state.auto = false; choose(i); if (!calm.matches) { const a = [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }]; b.rims.forEach(r => r.firstChild.animate(a, { duration: 700, easing: 'cubic-bezier(.2,.6,.3,1)' })); box.animate([{ transform: 'translateX(-26px)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.3,1)' }); } });
    return { l, inp };
  });
  function choose(i) { state.car = i; if (rides[i]) rides[i].inp.checked = true; reckon(); }
  R.forEach(r => { const b = node('button', '', `${r.name}, ${r.km.toLocaleString('en-US')}`); b.type = 'button'; b.dataset.km = r.km; b.addEventListener('click', () => { state.km = r.km; kmIn.value = r.km; reckon(); }); $('#there').append(b); });
  const reels = [...Array(5)].map((_, i) => { const r = node('div', 'reel'), n = node('i'); for (let k = 0; k < 11; k++) n.append(node('s', '', k % 10)); r.append(n); $('#counter').append(r); return n; });
  let shown = 0, spin = 0; const place = x => reels.forEach((n, i) => { // thousands to tenths; a digit only turns while the one after it goes from 9 to 0
    const p = 10 ** (3 - i), q = x / p, w = Math.floor(q + 1e-7) % 10, r = Math.max(0, q - Math.floor(q + 1e-7)), low = i === 4 ? 0 : 1 - .1 / p; n.style.transform = `translateY(${-(w + clamp((r - low) / (1 - low))) * 1.34}em)`;
  });
  function roll() { const d = state.km - shown; shown += Math.abs(d) < .02 ? d : d * .11; place(shown); spin = Math.abs(state.km - shown) > 0 ? requestAnimationFrame(roll) : 0; }
  const cost = (c, k, d) => c.price * d + Math.max(0, k - SITE.included * d) * SITE.extraKm;
  function reckon() {
    const c = C[state.car], { km: k, days: d } = state, over = Math.max(0, k - SITE.included * d), sum = cost(c, k, d); $('#km-out').textContent = `${k.toLocaleString('en-US')} km`; $('#days-out').textContent = word(d, 'day', 'days');
    $('#total').textContent = money(Math.round(sum)); $('#how').textContent = `${c.name} for ${word(d, 'day', 'days')} at ${money(c.price)}, with ${(SITE.included * d).toLocaleString('en-US')} km included${over ? `, plus ${over.toLocaleString('en-US')} km at ${money(SITE.extraKm)}` : ''}.`;
    let best = d; for (let n = d + 1; n <= 21; n++) if (cost(c, k, n) < cost(c, k, best) - .5) best = n; const tip = $('#tip'); tip.hidden = best === d; if (best !== d) { tip.textContent = `Keep ${c.name} ${word(best - d, 'day', 'days')} longer and pay ${money(Math.round(sum - cost(c, k, best)))} less`; tip.dataset.d = best; }
    $$('#there button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.km === k)); kmIn.style.setProperty('--turn', `${k * 1.4}deg`); dayIn.style.setProperty('--turn', `${d * 60}deg`);
    $('#pick').textContent = `${c.name}, ${word(d, 'day', 'days')}, ${k.toLocaleString('en-US')} km, ${money(Math.round(sum))}.`; $('#note').textContent = '';
    if (calm.matches) { shown = k; place(k); } else if (!spin) spin = requestAnimationFrame(roll);
  }
  kmIn.addEventListener('input', () => { state.km = +kmIn.value; reckon(); }); dayIn.addEventListener('input', () => { state.days = +dayIn.value; reckon(); });
  $('#tip').addEventListener('click', e => { state.days = +e.currentTarget.dataset.d; dayIn.value = state.days; reckon(); dayIn.focus({ preventScroll: true }); });
  $('#take').addEventListener('click', () => { state.auto = false; choose(here); });

  /* ---------- the keys ---------- */
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`, date = $('#date'); date.min = iso(new Date()); date.value = iso(new Date(Date.now() + 14 * 864e5));
  $('#ask').addEventListener('submit', e => {
    e.preventDefault(); const when = new Date(`${date.value}T12:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), text = `${$('#pick').textContent.slice(0, -1)}, from ${when}`;
    if (SITE.whatsapp) window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hello ${SITE.name}, this is ${$('#name').value.trim()}. Is this free? ${text}.`)}`, '_blank', 'noopener');
    else $('#note').textContent = `${text}. This is a demo, so no request was sent.`;
  });
  const wheelO = $('#roll'), footEl = $('#foot'); function rollFoot() { if (calm.matches) return; const r = footEl.getBoundingClientRect(); if (r.top < innerHeight) { const k = clamp((innerHeight - r.top) / Math.min(r.height, innerHeight)); wheelO.style.transform = `translateX(${(k - 1) * 60}vw) rotate(${(k - 1) * 900}deg)`; } }

  addEventListener('scroll', () => { if (inside && Math.abs(target() - f) > .12) getOut(); wake(); rollFoot(); }, { passive: true });
  addEventListener('resize', measure); view.addEventListener('webglcontextlost', e => { e.preventDefault(); wake(); }); calm.addEventListener?.('change', wake);
  f = want = target(); measure(); sign(clamp(Math.round(f), 0, C.length - 1)); measure(); f = target(); choose(here); place(0); rollFoot(); document.fonts.ready.then(measure);
})();
