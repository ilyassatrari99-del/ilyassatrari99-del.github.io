/* The sea: scroll sails past four yachts, the hour and the wind are yours, rooms and the water below open from the same stage. */
(() => {
  const { $, clamp, money, calm } = Kit, Y = SITE.yachts, S = SITE.skies, N = Y.length;
  const soft = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, mixv = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const TAN = .36, FAR = 20, GAP = 43, LETTERS = '330 260px Ysabeau';
  const boatPic = y => `images/boats/${y.photo}.webp`, litPic = y => `images/boats/${y.photo}-lit.webp`, skyPic = s => `images/sky/${s.photo}.webp`, roomPic = n => `images/rooms/${n}.webp`, roomDep = n => `images/rooms/${n}-d.jpg`;

  const stage = $('#stage'), sail = $('#sail'), view = $('#view'), room = $('#room'), flat = $('#flat'), hourIn = $('#hour'), windIn = $('#wind'), inside = $('#inside'), below = $('#below');
  let W, H, sea = null, rooms = null, raf = 0, before = 0, clock = 0, u = 0, goal = 0, near = -1, ready = false, seen = true, scale = 1, slow = 0; const FULL = /[?&]full/.test(location.search); /* ?full keeps every pixel, for filming */
  let hour = Y[0].hour, own = null, wind = +windIn.value, windGoal = wind;
  /* aboard: t 0 on the water, 1 in the room. dive: 0 above, 1 below */
  let at = null, way = 0, t = 0, shown = { now: 0, old: -1, f: 1 }, dive = 0, diving = 0;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 }, pan = { x: 0, y: 0, tx: 0, ty: 0, maxX: 0, maxY: 0 };
  try { sea = new Sea(view, () => wake()); } catch (e) { console.warn(e.message); view.hidden = true; flat.hidden = false; }

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; const D = Math.min(W > 900 ? 1.25 : 1.6, devicePixelRatio || 1) * scale, R = Math.min(2, devicePixelRatio || 1);
    view.width = Math.round(W * D); view.height = Math.round(H * D); room.width = Math.round(W * R); room.height = Math.round(H * R); scroll(); if (calm.matches) u = goal; wake();
  }
  const scroll = () => { goal = clamp((scrollY - sail.offsetTop) / (sail.offsetHeight - innerHeight)) * (N - 1); };
  const stopAt = i => sail.offsetTop + i / (N - 1) * (sail.offsetHeight - innerHeight);
  /* the sail slows down beside each yacht */
  const place = v => { const i = Math.min(N - 2, Math.floor(v)), f = v - i; return i + soft(clamp((f - .2) / .6)); };

  function skyAt(h) {
    let i = 0; while (i < S.length - 2 && h > S[i + 1].hour) i++; const a = S[i], b = S[i + 1], f = soft(clamp((h - a.hour) / (b.hour - a.hour))), sun = mixv(a.sun, b.sun, f);
    return { a, b, f, light: mixv(a.light, b.light, f), deep: mixv(a.deep, b.deep, f), shoal: mixv(a.shoal, b.shoal, f), glow: mixv(a.glow, b.glow, f), power: mix(a.power, b.power, f), lamps: mix(a.lamps, b.lamps, f), sun: [Math.sin(sun[0]) * Math.cos(sun[1]), Math.sin(sun[1]), -Math.cos(sun[0]) * Math.cos(sun[1])] };
  }
  const bigWord = y => sea.word(y.name, LETTERS);

  function drawSea() {
    const p = place(u), i = Math.min(N - 2, Math.floor(p)), a = Y[i], b = Y[i + 1], k = skyAt(hour), as = W / H, tall = as < .9;
    const skyA = sea.get(skyPic(k.a), true), skyB = sea.get(skyPic(k.b), true); if (!skyA && !skyB) return false;
    /* narrow screens stand further back so the whole yacht fits */
    const fits = y => Math.max(0, y.wide * (tall ? 1.1 : 1.35) / (2 * TAN * as) - FAR) , back = mix(fits(a), fits(b), p - i), push = soft(t) * 9 + soft(dive) * 5, low = mix(1.6, .32, soft(clamp(dive * 1.6)));
    const roll = y => { const w = wind * wind, n = y.wide; return [Math.sin(clock * .83 + n) * .085 * w + Math.sin(clock * .41) * .02 * wind, Math.sin(clock * .97 + n * 2) * .42 * w]; };
    const boat = y => { const [r, h] = roll(y), pic = sea.get(boatPic(y)); return { pic, lit: sea.get(litPic(y)), pos: [Y.indexOf(y) * GAP, 0, Math.sin(y.turn), Math.cos(y.turn)], cut: [y.at[0], y.at[1], y.wide, y.size[1] / y.size[0]], rock: [Math.sin(r), Math.cos(r), h, pic ? 1 : 0], tint: k.light.map((v, j) => clamp(v / y.own[j], .1, 1.55)), y }; };
    const word = y => { const w = bigWord(y), L = y.letters, wide = Math.min(L.wide, (FAR + back - L.z) * 2 * TAN * as * (tall ? .97 : .94)), high = wide * w.h / w.w; return { w, box: [Y.indexOf(y) * GAP + (tall ? 0 : L.x), L.z, wide, high], low: L.y - w.base * high + (tall ? Math.max(0, y.wide * y.size[1] / y.size[0] * .72 - high * .3) : 0) }; };
    const A = boat(a), B = boat(b), wa = word(a), wb = word(b), drift = lean.x * 1.5;
    const eye = [p * GAP + drift, low + lean.y * .35, FAR + back - push], vals = {
      eye, lens: [TAN * as, TAN, TAN * (tall ? -.02 : .1) + lean.y * .01, -drift / (FAR + back)], time: clock, wind, haze: 230, power: k.power, lamps: k.lamps, px: 2 * TAN / view.height,
      skyBox: [k.f, (skyA || skyB).h / (skyA || skyB).w, (skyB || skyA).h / (skyB || skyA).w, p * .045], light: k.light, deep: k.deep, shoal: k.shoal, sun: k.sun, glow: k.glow,
      posA: A.pos, posB: B.pos, cutA: A.cut, cutB: B.cut, rockA: A.rock, rockB: B.rock, tintA: A.tint, tintB: B.tint, wordA: wa.box, wordB: wb.box, wordY: [wa.low, wb.low] };
    if (dive < .995) sea.run(sea.sea, vals, { skyA: skyA || skyB, skyB: skyB || skyA, boatA: A.pic, boatB: B.pic, litA: A.lit, litB: B.lit, nameA: wa.w, nameB: wb.w });
    if (dive > .002) {
      const q = sea.get(roomPic('sea')); if (q) { const pa = q.w / q.h, z = 1.16, fx = as > pa ? 1 / z : as / pa / z, fy = as > pa ? pa / as / z : 1 / z; sea.run(sea.dive, { fit: [fx, fy, (1 - fx) * .45, -(1 - fy) * .45], look: [lean.x, lean.y], time: clock, line: mix(-1.12, 1.16, soft(dive)), rush: clamp(1 - Math.abs(dive - .7) * 1.6), light: k.light.map(v => Math.min(1, .22 + v * .8)) }, { photo: q }); }
    }
    return A.pic && (p % 1 === 0 || B.pic);
  }

  function drawRoom() {
    const list = Y[at].rooms, r = rooms, as = W / H, D0 = 1, one = (n, alpha, push) => {
      const [name, , mid, side = .5] = list[n], tex = r.get(roomPic(name), true), dep = r.get(roomDep(name)); if (!tex || !dep) return false; const e = r.cache[roomPic(name)], wide = e.ratio || 1.5, need = TAN * 1.12, high = need * Math.max(1, as / wide);
      const lx = lean.x + Math.sin(clock * .42) * .3, ly = lean.y + Math.cos(clock * .31) * .25, cam = { x: lx * .1, y: ly * .06, z: -.1 - push };
      const maxX = Math.max(0, high * wide / (TAN * as) - 1.06), maxY = Math.max(0, high / TAN - 1.08); if (n === shown.now) { pan.maxX = maxX; pan.maxY = maxY; }
      r.start(cam, TAN, cam.x / 1.9 / (TAN * as) + clamp(pan.x + (.5 - side) * 2 * maxX, -maxX, maxX), cam.y / 1.9 / TAN + clamp(pan.y + (mid - .5) * 2 * maxY, -maxY, maxY), [.05, .1, .15], alpha < 1);
      r.photo(0, tex, dep, [0, 0, 0, D0], [wide * high * 2, high * 2, .3, 0], 1, alpha); return true;
    };
    const f = shown.f; if (f < 1 && shown.old >= 0) { one(shown.old, 1, soft(f) * .25); return one(shown.now, soft(clamp(f * 1.4)), -(1 - soft(f)) * .22); } return one(shown.now, 1, -(1 - soft(t)) * .3);
  }

  /* ---------- the clock ---------- */
  function tick(time) {
    raf = 0; const real = time - before, dt = Math.min(.05, real / 1000 || .016); before = time; const still = calm.matches, ez = s => still ? 1 : 1 - Math.exp(-dt * s); if (!still) clock += dt * mix(.75, 1.25, wind);
    /* slow machines get fewer pixels instead of fewer pictures */
    if (real > 34 && real < 400) slow++; else slow = Math.max(0, slow - .5); if (!FULL && slow > 24 && scale > .5) { scale *= .8; slow = 0; measure(); }
    u += (goal - u) * ez(5); if (Math.abs(goal - u) < .0004) u = goal; const p = place(u), i = Math.min(N - 2, Math.floor(p)), auto = mix(Y[i].hour, Y[i + 1].hour, soft(clamp(p - i))), h = own ?? auto;
    hour += (h - hour) * ez(own == null ? 6 : 9); wind += (windGoal - wind) * ez(2.5);
    for (const o of [lean, pan]) for (const a of ['x', 'y']) o[a] += ((still && o === lean ? 0 : o['t' + a]) - o[a]) * ez(o === pan ? 11 : 3);
    if (at != null) {
      if (rooms) { const n = Y[at].rooms[shown.now][0], ok = rooms.get(roomPic(n), true) && rooms.get(roomDep(n)); if (way < 0 || ok) t = still ? (way > 0 ? 1 : 0) : clamp(t + way * dt / 1.25); if (ok && shown.f < 1) shown.f = still ? 1 : Math.min(1, shown.f + dt / .95); } else t = way > 0 ? 1 : 0;
      if (rooms) { rooms.gl.isContextLost() || drawRoom(); room.style.opacity = soft(clamp(t * 1.7 - .55)).toFixed(3); }
      if (way < 0 && t <= 0) { at = null; room.hidden = true; open(false); $('#aboard').focus({ preventScroll: true }); }
    }
    const inn = at != null && way > 0 && t > .7; if (inside.hidden === inn) { inside.hidden = !inn; if (inn) $('#next').focus({ preventScroll: true }); }
    if (dive !== diving) { dive = still ? diving : clamp(dive + Math.sign(diving - dive) * dt / 1.9); if (dive === 0) { open(false); $('#jump').focus({ preventScroll: true }); } }
    const wet = diving === 1 && dive > .85; if (below.hidden === wet) { below.hidden = !wet; if (wet) $('#up').focus({ preventScroll: true }); }
    const n = Math.round(p); if (n !== near) { near = n; own = null; plate(); } $('#hello').style.opacity = clamp(1 - u * 6);
    if (own == null) hourIn.value = hour; tell();
    if (sea && !sea.lost && t < .99) ready = drawSea() || ready; else if (!sea) { const src = at != null ? roomPic(Y[at].rooms[shown.now][0]) : diving ? roomPic('sea') : boatPic(Y[near]); if (flat.dataset.src !== src) { flat.src = flat.dataset.src = src; flat.style.objectFit = at != null || diving ? 'cover' : 'contain'; } }
    if (seen && !still) wake(); else if (still && (Math.abs(h - hour) > .01 || dive !== diving)) wake();
  }
  const wake = () => { raf = raf || requestAnimationFrame(tick); };
  const open = on => document.documentElement.classList.toggle('is-inside', on);

  const say = (e, s) => { if (e.textContent !== s) e.textContent = s; }, FORCE = ['Flat calm', 'Light air', 'Breeze', 'Fresh', 'Strong'];
  function tell() {
    const m = Math.round(hour * 12) * 5; say($('#hour-out'), `${String(Math.floor(m / 60)).padStart(2, 0)}:${String(m % 60).padStart(2, 0)}`); const w = FORCE[Math.min(4, Math.floor(windGoal * 5))]; say($('#wind-out'), w); hourIn.setAttribute('aria-valuetext', $('#hour-out').textContent); windIn.setAttribute('aria-valuetext', w);
  }
  function plate() { const y = Y[near]; $('#who').textContent = y.name; $('#kind').textContent = `${y.kind}. Sleeps ${y.sleeps}, from ${money(y.day)} a day.`; $('#line').textContent = y.line; dispatchEvent(new CustomEvent('yacht', { detail: near })); if (sea) [near, (near + 1) % N].forEach(i => { sea.get(boatPic(Y[i])); sea.get(litPic(Y[i])); }); }

  /* ---------- aboard, below ---------- */
  function hold() { const y = stopAt(near); if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: calm.matches ? 'instant' : 'smooth' }); }
  function aboard() {
    if (at != null || diving) return; if (!rooms && sea) { try { rooms = new Depth(room, () => wake()); const up = rooms.upload.bind(rooms); rooms.upload = (img, m) => { const q = up(img, m), e = Object.values(rooms.cache).find(c => !c.t && !c.ratio && img.src && c === rooms.cache[img.getAttribute('src')]); if (e) e.ratio = img.naturalWidth / img.naturalHeight; return q; }; } catch { rooms = null; } }
    hold(); at = near; way = 1; t = 0; shown = { now: 0, old: -1, f: 1 }; pan.x = pan.y = pan.tx = pan.ty = 0; room.hidden = !rooms; open(true); name(); wake(); if (rooms) Y[at].rooms.forEach(([n]) => { rooms.get(roomPic(n), true); rooms.get(roomDep(n)); });
  }
  const name = () => { const L = Y[at].rooms; $('#place').textContent = `${L[shown.now][1]}.`; $('#next').textContent = shown.now === L.length - 1 ? 'Back to the first' : 'Next room'; };
  function next() { if (at == null || shown.f < 1) return; const n = Y[at].rooms.length; shown = { old: shown.now, now: (shown.now + 1) % n, f: 0 }; pan.tx = pan.ty = 0; name(); wake(); }
  function leave() { if (at != null && way > 0) { way = -1; wake(); } if (diving) { diving = 0; wake(); } }
  function jump() { if (at != null || diving) return; hold(); diving = 1; if (sea) sea.get(roomPic('sea')); open(true); wake(); }
  $('#aboard').addEventListener('click', aboard); $('#next').addEventListener('click', next); $('#leave').addEventListener('click', leave); $('#jump').addEventListener('click', jump); $('#up').addEventListener('click', leave);
  addEventListener('keydown', e => { if (e.key === 'Escape') leave(); if (at != null && e.key === 'ArrowRight' && !e.target.matches('input')) next(); });
  hourIn.addEventListener('input', () => { own = +hourIn.value; wake(); }); windIn.addEventListener('input', () => { windGoal = +windIn.value; wake(); });

  stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; lean.tx = e.clientX / W * 2 - 1; lean.ty = 1 - e.clientY / H * 2; wake(); });
  stage.addEventListener('pointerleave', () => { lean.tx = lean.ty = 0; });
  let grab = null; room.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, px: pan.tx, py: pan.ty }; try { room.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } });
  room.addEventListener('pointermove', e => { if (!grab) return; pan.tx = clamp(grab.px + (e.clientX - grab.x) / W * 2, -pan.maxX * 2, pan.maxX * 2); pan.ty = clamp(grab.py - (e.clientY - grab.y) / H * 2, -pan.maxY * 2, pan.maxY * 2); wake(); });
  ['pointerup', 'pointercancel'].forEach(k => room.addEventListener(k, () => { grab = null; }));

  addEventListener('scroll', () => { scroll(); if (Math.abs(goal - Math.round(goal)) > .3) leave(); wake(); }, { passive: true }); addEventListener('resize', measure); calm.addEventListener?.('change', wake);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { before = performance.now(); wake(); } else { u = goal; const n = Math.round(place(u)); if (n !== near) { near = n; own = null; plate(); } } }).observe(stage);
  document.addEventListener('visibilitychange', () => { before = performance.now(); });
  near = 0; plate(); document.fonts.load(LETTERS, 'Longswell').finally(measure);
  if (sea) setTimeout(() => { S.forEach(s => sea.get(skyPic(s), true)); Y.forEach(y => { sea.get(boatPic(y)); sea.get(litPic(y)); }); }, 900);
})();
