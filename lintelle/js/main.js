/* The street: six photographed houses side by side. Scroll walks past them; a door opens and the camera goes in. */
(() => {
  const { $, $$, clamp, money, calm } = Kit, H = SITE.homes, N = H.length;
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const soft = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const art = n => `images/street/${n}.webp`, artDepth = n => `images/street/${n}-d.jpg`, room = n => `images/rooms/${n}.webp`, roomDepth = n => `images/rooms/${n}-d.jpg`;

  /* ---------- measurements: every house is one unit tall, y = 0 in the middle ---------- */
  let total = 0;
  const homes = H.map((h, i) => {
    const p = h.photo, left = total; total += p.wide; const xs = p.hole.map(q => q[0]), ys = p.hole.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    return { ...h, i, p, left, x: left + (x0 + x1) / 2 * p.wide, y: .5 - (y0 + y1) / 2, w: (x1 - x0) * p.wide, h: y1 - y0, top: .5 - y0, low: .5 - y1, ajar: 0 };
  });
  const TAN = .414, LEAF = 1.78;

  const view = $('#view'), stage = $('#stage'), walk = $('.walk'), band = $('#band'), card = $('#card'), inside = $('#inside'), flat = $('#flat');
  let W, HH, D, bandH, u = 0, goal = 0, now = -1, raf = 0, before = 0, gl = null, near = 0;
  /* inside: which house, t = 0 on the street, 1 in the room */
  let at = null, way = 0, t = 0, rooms = { now: 0, old: -1, f: 1 };
  const lean = { x: 0, y: 0, tx: 0, ty: 0 }, pan = { x: 0, y: 0, tx: 0, ty: 0 };
  try { gl = new Depth(view, () => wake()); } catch { view.hidden = true; flat.hidden = false; }

  function measure() {
    W = stage.clientWidth; HH = stage.clientHeight; D = Math.min(W > 900 ? 1.75 : 2, devicePixelRatio || 1); view.width = Math.round(W * D); view.height = Math.round(HH * D); bandH = band.offsetHeight; scroll(); if (calm.matches) u = goal; wake();
  }
  const scroll = () => { goal = clamp((scrollY - walk.offsetTop) / (walk.offsetHeight - innerHeight)) * (N - 1); };
  const stopAt = i => walk.offsetTop + i / (N - 1) * (walk.offsetHeight - innerHeight);
  /* the walk slows down in front of each door */
  function place(v) { const i = Math.min(N - 2, Math.floor(v)), f = v - i, e = mix(f, soft(clamp((f - .12) / .76)), .8); return { x: mix(homes[i].x, homes[i + 1].x, e), i, e }; }

  /* ---------- drawing ---------- */
  function leaves(h, X, open, fade) {
    const jamb = [], c = h.p.jamb.map(v => v / 255), pts = h.p.hole.map(([x, y]) => [X + x * h.p.wide, .5 - y]), deep = .035;
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], l = Math.abs(a[0] - b[0]) < .001 ? .62 : a[1] > h.y ? .42 : .8; jamb.push([[a[0], a[1], 0, 0, 0, l], [b[0], b[1], 0, 0, 0, l], [b[0], b[1], -deep, 0, 0, l * .5], [a[0], a[1], -deep, 0, 0, l * .5]]); });
    if (fade > .01) h.p.leaves.forEach(([a, b, side], j) => {
      const tex = gl.get(art(`${h.id}-${j}`)); if (!tex) return; const w = (b - a) * h.p.wide, hinge = X + (side === 'l' ? a : b) * h.p.wide, s = side === 'l' ? 1 : -1, x = hinge + s * w * Math.cos(open), z = -deep * .7 - w * Math.sin(open);
      const l = mix(1, .5, Math.sin(Math.min(open, 1.57))), u0 = side === 'l' ? 0 : 1, z0 = -deep * .7, th = .018, dx = -s * Math.sin(open) * th * -1, dz = -Math.cos(open) * th;
      gl.quads([[[hinge, h.top, z0, u0, 0, l * .92], [x, h.top, z, 1 - u0, 0, l], [x, h.low, z, 1 - u0, 1, l], [hinge, h.low, z0, u0, 1, l * .92]],
        [[x, h.top, z, 1 - u0 * 1, .2, l * .55], [x + dx, h.top, z + dz, 1 - u0, .2, l * .4], [x + dx, h.low, z + dz, 1 - u0, .8, l * .4], [x, h.low, z, 1 - u0, .8, l * .55]]], tex, [1, 1, 1, fade]);
    });
    if (fade > .01) gl.quads(jamb, null, [...c, 2]);
  }
  function drawRoom(h, X, r, cam, alpha, light, push) {
    const R = h.rooms[r], tex = gl.get(room(R.photo), true), dep = gl.get(roomDepth(R.photo)); if (!tex || !dep) return false;
    const as = W / HH, need = TAN * 1.13, high = need * Math.max(1, as / R.wide), wide = high * R.wide, d0 = h.h * 1.2, c = cam.z - push;
    /* seen from the street the room is drawn larger, so it always fills the doorway */
    const S = c > .001 ? Math.max(1, Math.min(h.h / 2 * (c + d0) / c, cam.tan * (c + d0) * 1.05) / (high * d0) * 1.04) : 1;
    gl.photo(0, tex, dep, [X, h.y, push, d0], [wide * S, high * S, .3, 0].map((v, i) => i < 2 ? v * 2 : v), light, alpha); return true;
  }
  function draw(time) {
    const p = place(u), h = at == null ? homes[near] : homes[at], e = soft(clamp((t - .2) / .8)), swing = at == null ? 0 : soft(clamp(t / .55)), as = W / HH;
    const eye = HH / (2 * TAN * (HH - bandH)), d0 = h.h * 1.2, zoom = eye * .985, end = -.16 * d0, z = t > 0 ? mix(zoom, end, e) : zoom, inn = t > .985;
    const drift = !calm.matches && t > .5 ? soft(clamp((t - .5) * 2)) : 0, lx = lean.x + Math.sin(time * .00042) * .5 * drift, ly = lean.y + Math.cos(time * .00031) * .4 * drift;
    /* the camera leans; the lens shifts back so the middle of the room stays put */
    const k = mix(.035, .11 * d0, e), kd = mix(eye, d0 * 1.9, e), ox = lx * k, oy = ly * k * .6 * e, X = t > 0 ? mix(p.x, h.x, soft(clamp(t / .5))) : p.x;
    const cam = { x: X + ox, y: h.y * e * (t > 0 ? 1 : 0) + oy, z, tan: TAN }, down = -bandH / HH * (1 - e);
    const R = h.rooms[Math.max(0, rooms.now)], high = TAN * 1.13 * Math.max(1, as / R.wide), reach = { x: Math.max(0, high * R.wide / (TAN * as) - 1.02), y: Math.max(0, high / TAN - 1.05) };
    pan.maxX = reach.x; pan.maxY = reach.y;
    gl.start(cam, TAN, ox / kd / (TAN * as) + pan.x * e, oy / kd / TAN + pan.y * e + down, rgb(h.wall).map(v => v / 255));
    let shown = true;
    if (at != null && t > 0) {
      const light = mix(.86, 1, e);
      if (rooms.f < 1 && rooms.old >= 0) { drawRoom(h, h.x, rooms.old, cam, 1, light, soft(rooms.f) * .3 * d0); gl.again(); shown = drawRoom(h, h.x, rooms.now, cam, soft(clamp(rooms.f * 1.5)), light, -(1 - soft(rooms.f)) * .25 * d0); if (!shown) rooms.f = Math.min(rooms.f, .02); }
      else shown = drawRoom(h, h.x, rooms.now, cam, 1, light, 0);
    } else if (h.ajar > .002) shown = drawRoom(h, h.x, 0, cam, 1, .8, 0);
    if (z > .02) {
      const half = (z + .3) * TAN * as + .1, cx = cam.x;
      for (const q of homes) for (const w of [-1, 0, 1]) {
        const L = q.left + w * total; if (L > cx + half || L + q.p.wide < cx - half) continue;
        const own = q === h && !w, open = own ? Math.max(q.ajar * .3, swing * LEAF) : q.ajar * .3 * (w ? 0 : 1), tex = gl.get(art(q.id)), dep = gl.get(artDepth(q.id)); if (!tex || !dep) continue;
        if (!own && q.ajar > .002 && !w) drawRoom(q, q.x, 0, cam, 1, .8, 0);
        leaves(q, L, shown || !own ? open : 0, own ? clamp((z - .06) / .2) : 1);
        gl.photo(1, tex, dep, [L, .5, q.p.wide, 1], [q.p.relief * .1, eye, L + (q.x - q.left), 0]);
      }
    }
    return shown;
  }

  /* ---------- the clock: runs only while something moves ---------- */
  function tick(time) {
    raf = 0; const dt = Math.min(.05, (time - before) / 1000 || .016); before = time; let busy = false; const still = calm.matches, ez = s => still ? 1 : 1 - Math.exp(-dt * s);
    if (still) u = goal; else { u += (goal - u) * ez(7); if (Math.abs(goal - u) < .0004) u = goal; else busy = true; }
    near = Math.round(u);
    for (const o of [lean, pan]) for (const a of ['x', 'y']) { const g = o['t' + a]; if (still && o === lean) { o[a] = 0; continue; } o[a] += (g - o[a]) * ez(o === pan ? 12 : 5); if (Math.abs(g - o[a]) < .0005) o[a] = g; else busy = true; }
    for (const q of homes) { const g = at == null && q.i === near && Math.abs(u - near) < .3 ? 1 : 0; q.ajar += (g - q.ajar) * ez(6); if (Math.abs(g - q.ajar) < .002) q.ajar = g; else busy = true; }
    if (at != null) {
      const ready = !gl || way < 0 || t > 0 || (gl.get(room(homes[at].rooms[0].photo), true) && gl.get(roomDepth(homes[at].rooms[0].photo)));
      if (ready) t = still || !gl ? (way > 0 ? 1 : 0) : clamp(t + way * dt / (way > 0 ? 2.3 : 1.5)); if (t < 1 || !still) busy = true;
      if (rooms.f < 1) rooms.f = still ? 1 : Math.min(1, rooms.f + dt / 1.1);
      if (way < 0 && t <= 0) { at = null; rooms = { now: 0, old: -1, f: 1 }; pan.x = pan.y = 0; document.documentElement.classList.remove('is-inside'); $('#open').focus({ preventScroll: true }); }
    }
    const inn = at != null && way > 0 && t > .86; if (card.hidden === inn) { card.hidden = inside.hidden = !inn; if (inn) $('#leave').focus({ preventScroll: true }); }
    const p = place(u), up = soft(clamp((t - .15) / .6)); band.style.transform = `translateY(${-up * 102}%)`; band.style.visibility = up > .99 ? 'hidden' : '';
    const a = rgb(homes[p.i].wall), b = rgb(homes[p.i + 1].wall), f = clamp((p.e - .4) / .2), c = `rgb(${a.map((v, i) => Math.round(mix(v, b[i], f))).join(' ')} / .998)`; band.style.background = c;
    if (now !== near) { now = near; sign(); }
    if (u > .06 !== sign.named) sign();
    if (gl && !gl.lost) draw(time); else if (!gl) { const src = at != null && t ? room(homes[at].rooms[rooms.now].photo) : art(H[near].id); if (flat.dataset.src !== src) flat.src = flat.dataset.src = src; }
    if (busy) wake();
  }
  const wake = () => { raf = raf || requestAnimationFrame(tick); };

  /* ---------- the sign above the street ---------- */
  function sign() {
    const h = homes[near]; sign.named = u > .06; $('#big').textContent = sign.named ? h.name : 'Open a door.';
    $('#facts').replaceChildren(node('span', '', h.place), node('span', '', `Sleeps ${h.sleeps}, ${money(h.price)} a night`));
    stage.style.setProperty('--wall', h.wall); stage.style.setProperty('--ink', h.ink); stage.style.setProperty('--soft', h.soft); stage.toggleAttribute('data-dark', rgb(h.soft)[1] < 128); const b = band.offsetHeight; if (b !== bandH) { bandH = b; wake(); }
    [near, near + 1].forEach(i => { if (gl && homes[i % N]) { gl.get(room(homes[i % N].rooms[0].photo), true); gl.get(roomDepth(homes[i % N].rooms[0].photo)); } });
  }

  /* ---------- in and out ---------- */
  function enter(i) {
    if (at != null) return; const y = stopAt(i); if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' }); scroll(); if (Math.abs(u - goal) > 1.2) u = goal; near = i;
    at = i; way = 1; t = 0; rooms = { now: 0, old: -1, f: 1 }; pan.tx = pan.ty = 0; document.documentElement.classList.add('is-inside'); if (trip.people > homes[i].sleeps) trip.people = homes[i].sleeps; $('#note').textContent = ''; tell(); wake();
    homes[i].rooms.forEach(r => { if (gl) { gl.get(room(r.photo), true); gl.get(roomDepth(r.photo)); } });
  }
  function leave() { if (at == null || way < 0) return; way = -1; t = Math.min(t, 1); pan.tx = pan.ty = 0; wake(); }
  function next() { if (at == null || rooms.f < 1) return; const n = homes[at].rooms.length; rooms = { old: rooms.now, now: (rooms.now + 1) % n, f: 0 }; pan.tx = pan.ty = 0; tell(); wake(); }
  $('#open').addEventListener('click', () => enter(near)); $('#leave').addEventListener('click', leave); $('#next').addEventListener('click', next);
  addEventListener('keydown', e => { if (e.key === 'Escape') leave(); if (at == null || e.target.matches('input')) return; if (e.key === 'ArrowRight') next(); });

  /* pointer: lean, drag to look around, click a door */
  let grab = null;
  const world = e => { const eye = HH / (2 * TAN * (HH - bandH)); return { x: place(u).x + (e.offsetX / W * 2 - 1) * eye * TAN * W / HH, y: -((e.offsetY - bandH) / (HH - bandH) - .5) }; };
  const hit = e => { if (at != null) return null; const q = world(e); return homes.find(h => { const d = ((q.x - h.x) % total + total * 1.5) % total - total / 2; return Math.abs(d) < h.w / 2 && Math.abs(q.y - h.y) < h.h / 2; }); };
  view.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, px: pan.tx, py: pan.ty, s: scrollY, moved: false }; });
  view.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { lean.tx = e.offsetX / W * 2 - 1; lean.ty = 1 - e.offsetY / HH * 2; view.classList.toggle('is-door', !!hit(e)); }
    if (grab) {
      const dx = e.clientX - grab.x, dy = e.clientY - grab.y; if (Math.hypot(dx, dy) > 6 && !grab.moved) { grab.moved = true; try { view.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } }
      if (grab.moved && at != null) { pan.tx = clamp(grab.px + dx / W * 2, -pan.maxX, pan.maxX); pan.ty = clamp(grab.py - dy / HH * 2, -pan.maxY, pan.maxY); if (e.pointerType !== 'mouse') lean.tx = clamp(-dx / W * 2, -1, 1); }
      else if (grab.moved) scrollTo({ top: grab.s - dx / W * innerHeight * 1.5, behavior: 'instant' });
    }
    wake();
  });
  const drop = e => { const g = grab; grab = null; if (e.pointerType !== 'mouse') { lean.tx = 0; wake(); } if (e.type === 'pointerup' && g && !g.moved) { const h = hit(e); if (h) enter(h.i); } };
  view.addEventListener('pointerup', drop); view.addEventListener('pointercancel', drop); view.addEventListener('pointerleave', () => { lean.tx = lean.ty = 0; wake(); });

  /* ---------- the trip ---------- */
  const trip = { people: 2, nights: 4 }, most = Math.max(...H.map(h => h.sleeps)), word = (n, one, many) => `${n} ${n === 1 ? one : many}`, cost = h => h.price * trip.nights + h.cleaning;
  const day = new Date(Date.now() + 14 * 864e5), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; $('#date').value = iso(day); $('#date').min = iso(new Date());
  $$('[data-step]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.step, top = k === 'nights' ? 28 : at != null ? homes[at].sleeps : most; trip[k] = clamp(trip[k] + +b.dataset.d, 1, top); $('#note').textContent = ''; tell(); }));
  const minis = homes.map(h => {
    const li = node('li'), b = node('button'), fr = node('span', 'frame'), im = new Image(), name = node('span', 'name', h.name), say = node('small'), r = h.w / h.h; b.type = 'button'; li.style.setProperty('--r', r.toFixed(3)); im.src = room(h.rooms[0].photo); im.alt = ''; im.loading = 'lazy'; fr.append(im);
    const [x0, x1] = [h.p.leaves[0][0], h.p.leaves.at(-1)[1]];
    h.p.leaves.forEach(([a, c, side], j) => { const l = node('span', 'leaf'), i = new Image(); i.src = art(`${h.id}-${j}`); i.alt = ''; i.loading = 'lazy'; l.style.left = `${(a - x0) / (x1 - x0) * 100}%`; l.style.right = `${(x1 - c) / (x1 - x0) * 100}%`; l.style.setProperty('--hinge', side === 'l' ? '0%' : '100%'); l.style.setProperty('--turn', side === 'l' ? 1 : -1); l.append(i); fr.append(l); });
    b.append(fr, name, say); b.addEventListener('click', () => enter(h.i)); li.append(b); $('#doors').append(li); return { li, say, b };
  });
  function tell() {
    $$('[data-out=people]').forEach(o => { o.textContent = word(trip.people, 'person', 'people'); }); $$('[data-out=nights]').forEach(o => { o.textContent = word(trip.nights, 'night', 'nights'); });
    homes.forEach((h, i) => { const ok = trip.people <= h.sleeps, m = minis[i]; m.li.classList.toggle('fits', ok); m.b.disabled = !ok; m.say.textContent = ok ? `${money(cost(h))} for ${word(trip.nights, 'night', 'nights')}` : `Shut. It sleeps ${h.sleeps}`; });
    const h = homes[at ?? near]; $('#home').textContent = h.name; $('#line').textContent = h.line; $('#room').textContent = h.rooms[rooms.now].text; $('#ask').textContent = `Ask for it, ${money(cost(h))}`;
  }
  $('#book').addEventListener('submit', e => {
    e.preventDefault(); const h = homes[at ?? near], d = new Date($('#date').value + 'T12:00'), when = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    const text = `Hello ${SITE.name}, is ${h.name} free from ${when} for ${word(trip.nights, 'night', 'nights')}, ${word(trip.people, 'person', 'people')}? Total shown: ${money(cost(h))} with ${money(h.cleaning)} cleaning.`;
    if (SITE.whatsapp) open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    else $('#note').textContent = `${when}, ${word(trip.nights, 'night', 'nights')}, ${word(trip.people, 'person', 'people')}. This is a demo, so no request was sent.`;
  });

  addEventListener('scroll', () => { scroll(); wake(); }, { passive: true }); addEventListener('resize', measure); calm.addEventListener?.('change', wake);
  tell(); near = 0; sign(); measure(); document.fonts.ready.then(measure);
  if (gl) setTimeout(() => homes.forEach(h => { gl.get(art(h.id)); gl.get(artDepth(h.id)); h.p.leaves.forEach((_, j) => gl.get(art(`${h.id}-${j}`))); }), 600);
})();
