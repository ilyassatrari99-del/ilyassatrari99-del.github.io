(() => {
  const C = window.MANZEH, $ = id => document.getElementById(id), body = document.body, stage = $('stage'), canvas = $('view');
  const P = C.photo, TAN = .36, OUT = 1.5, GAP = .62, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
  const X = px => (px - 975) / 100, Yp = py => -py / 100, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const L = (() => { const q = new URLSearchParams(location.search).get('lang'); return q === 'en' || q === 'fr' ? q : (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : q || 'fr'; })(), T = C.text[L];
  const num = n => n.toLocaleString(L === 'fr' ? 'fr-FR' : 'en-US'), price = n => num(n) + '\u00a0' + T.cur, byId = id => C.homes.find(h => h.id === id);

  /* words */
  document.documentElement.lang = L; document.title = T.title; document.querySelector('meta[name=description]').content = T.desc;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; });
  $('lang').href = '?lang=' + (L === 'fr' ? 'en' : 'fr'); $('lang').lang = $('lang').hreflang = L === 'fr' ? 'en' : 'fr';
  $('prev').setAttribute('aria-label', T.prev); $('next').setAttribute('aria-label', T.next); $('hour').setAttribute('aria-label', T.time); $('lift').setAttribute('aria-label', T.floors);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let toastT; const toast = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 3200); };

  /* state: S is what moves, the rest says where we are */
  const S = { x: 0, y: -5.6, z: 15, o: 0, v: 0, r: 0, q: 1, pan: 0 }, light = {}, goal = {}; C.homes.forEach(h => { light[h.id] = 0; goal[h.id] = 1; });
  let seenHome = null, where = 'building', F = 0, home = null, room = 0, from = null, side = null, hour = 0, busy = false, maxPan = 0, ptr = { x: 0, y: 0, tx: 0, ty: 0 }, scale = 1, dirty = true, eng = null, dragX = 0, lightsOn = false;
  const moves = new Map(), now = () => performance.now();
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, soft = t => 1 - Math.pow(1 - t, 3);
  const to = (key, val, ms, e = ease, wait = 0, obj = S) => new Promise(ok => { const old = moves.get(key); if (old) old.ok(); if (calm) { ms = Math.min(ms, 1); wait = 0; } moves.set(key, { obj, k: obj === S ? key : key.slice(2), a: null, b: val, t: now() + wait, ms, e, ok }); wake(); });
  const step = t => { for (const [key, m] of moves) { if (t < m.t) continue; if (m.a == null) m.a = m.obj[m.k]; const p = clamp((t - m.t) / m.ms, 0, 1); m.obj[m.k] = mix(m.a, m.b, m.e(p)); if (p >= 1) { moves.delete(key); m.ok(); } } };

  const asp = () => canvas.width / canvas.height || 1.6, tall = () => asp() < 1;
  const wide = { d: () => tall() ? P.h / 100 / (2 * TAN) / .7 : Math.min(19.5 / (2 * TAN * asp()), P.h / 100 / (2 * TAN)) * .955, y: () => { const h = TAN * wide.d(); return tall() ? -h - .06 : Math.max(-P.h / 100 + h + .2, Math.min(-h - .28, -5.3)); }, slack: () => Math.max(0, 9.75 - TAN * asp() * wide.d() - .1) };
  const near = { d: () => Math.max((tall() ? 4.4 : 9.2) / (2 * TAN * asp()), F === 5 ? 6.2 : 4.6), slack: () => Math.max(0, 8.4 - TAN * asp() * near.d()) };
  const mid = f => (Yp(C.floors[f].top) + Yp(C.floors[f].bottom)) / 2;
  const bayOf = (h, i) => h.bays[Math.min(i, h.bays.length - 1)], bx = b => X((b[0] + b[2]) / 2), by = b => Yp((b[1] + b[3]) / 2), bh = b => (b[3] - b[1]) / 100;
  const last = b => .92 * bh(b) / (2 * TAN), ROOF = { z: -.6, y: 6.35, d: () => Math.min(19.5 / (2 * TAN * asp()), 13 / (2 * TAN)) * .93 };
  const src = (r, q) => `img/${r}-${q}.webp`, load = (r, q) => eng && (eng.get(src(r, q), true), eng.get(src(r, 'd')));

  /* ---------- drawing ---------- */
  const SKIN = () => innerWidth * Math.min(devicePixelRatio, 2) > 1500 ? 3900 : 2200; let skin = 2200;
  const quad = (x0, y0, x1, y1, z, dy, l, b, ux = 0) => [[X(x0), Yp(y0) + dy, z, x0 + ux, y0, l, b], [X(x1), Yp(y0) + dy, z, x1 + ux, y0, l, b], [X(x1), Yp(y1) + dy, z, x1 + ux, y1, l, b], [X(x0), Yp(y1) + dy, z, x0 + ux, y1, l, b]];
  const cells = (f, z, dy, b) => { const { top, bottom } = C.floors[f], out = []; let x = 0; for (const h of C.homes.filter(h => h.floor === f).sort((a, b) => a.x[0] - b.x[0])) { if (h.x[0] > x) out.push(quad(x, top, h.x[0], bottom, z, dy, 0, b)); out.push(quad(h.x[0], top, h.x[1], bottom, z, dy, light[h.id], b)); x = h.x[1]; } out.push(quad(x, top, P.w, bottom, z, dy, 0, b)); return out; };
  const openBay = (h, i) => { const k = clamp((X(h.bays[i][0]) - S.x) / 16 + .5, 0, 1); return sm((S.o * 1.75 - .55 - Math.abs(k - .5) * .4) / 1); };
  const tint = () => hour > 0 ? [1, mix(1, .93, hour), mix(1, .84, hour)] : [1, 1, 1];

  function drawRoom(h, i, cam, diving) {
    const b = bayOf(h, i), r = h.rooms[i][0], big = diving && eng.get(src(r, 'l'), true), tx = big || eng.get(src(r, 's'), true), dp = eng.get(src(r, 'd')); if (!tx || !dp) return;
    const zs = OUT * S.o, v = diving ? S.v : 0, c = cam.z - zs; if (!diving && c < .06) return;   /* the camera is already past the openings of the other rooms */
    const H = bh(b), W = (b[2] - b[0]) / 100, ratio = C.ratio[r] || 1.499, s = (last(b) + .12) * sm(v), D = c + s, cc = Math.max(c, .05), a = asp();
    const ex = bx(b) + (cam.x - bx(b)) * .78 * (1 - v), ey = mix(cam.y, by(b), v), w = sm((c - .15) / .5), qx = mix(bx(b), ex + (bx(b) - ex) * D / cc, w), qy = mix(by(b), ey + (by(b) - ey) * D / cc, w);
    const nw = Math.min(W * D / cc, 2 * TAN * a * D), nh = Math.min(H * D / cc, 2 * TAN * D), k = Math.max(nw / (ratio * H), nh / H) * 1.05;
    const R = mix(1.7, D * 1.15, v), e = c > .2 ? clip(b, zs) : null; if (e === false) return;
    if (v > .98) maxPan = Math.max(0, ratio * H * k / 2 / (D * TAN * a) - 1);
    eng.photo(tx, dp, [ex, ey, cam.z], [qx, qy, ratio * H * k, H * k], [D, R], mix(.35 + .65 * openAmt(h, i), 1, v) * mix(1, .9, Math.max(0, hour)), from ? S.q : 1, tint()); eng.clip(null);
  }
  const openAmt = (h, i) => openBay(h, Math.min(i, h.bays.length - 1));
  const clip = (b, z) => { const p = eng.spot(X(b[0]), Yp(b[1]), z), q = eng.spot(X(b[2]), Yp(b[3]), z); return p && q ? eng.clip([p[0], p[1], q[0], q[1]]) ? true : false : (eng.clip(null), true); };
  function roomFull(h, i, cam, alpha, push) {   /* a room seen from inside, used while one room melts into the next */
    const b = bayOf(h, i), keep = [from, S.q, S.x]; from = alpha < 1 ? {} : null; S.q = alpha; drawRoom(h, i, { x: bx(b), y: cam.y, z: cam.z - push }, true); [from, S.q] = keep;
  }
  function draw() {
    const a = asp(), inside = S.v, cam = { x: S.x, y: S.y, z: S.z }, zs = OUT * S.o; let sx = 0;
    if (S.v > 0 && home) { const b = bayOf(home, room); cam.z = mix(S.z, zs - .12, S.v); cam.y = mix(S.y, by(b), sm(S.v * 1.5)); }
    if (S.v > .98 || S.r > .98) sx = clamp(S.pan, -maxPan, maxPan) * (S.r > .98 ? 1 : 1);
    const amp = mix(mix(tall() ? 0 : .3, .22, S.o), .13, inside), view = { x: cam.x + ptr.x * amp * (S.r ? 1.6 : 1), y: cam.y - ptr.y * mix(.16, .06, Math.max(inside, S.o)), z: cam.z };
    eng.start(view, TAN, sx);
    if (S.r > 0 || F === 5 && S.o > 0 && S.v < 1) roof(where === 'roof' ? room : 0);
    const dusk = eng.get(`img/dusk-${skin}.webp`) || eng.get('img/dusk-2200.webp'), lit = eng.get(`img/lit-${skin}.webp`) || eng.get('img/lit-2200.webp');
    if (!dusk || !lit || S.v >= 1 && !side || S.r >= 1) { if (S.v >= 1 && home) inner(cam); return; }
    const o = S.o, dim = 1 - .55 * sm(o * 1.4), back = -.7 * o, up = GAP * o * (F === 5 ? .6 : 1), dn = -GAP * o, list = [quad(0, 0, P.w, C.floors[5].top, back, F ? up : 0, 0, dim)];
    for (const f of [5, 4, 3, 2, 1]) if (f !== F || o <= .005) list.push(...cells(f, !F ? 0 : back, !F ? 0 : f > F ? up : dn, F ? dim : 1));
    list.push(quad(0, C.floors[1].bottom, P.w, P.h, back, F ? dn : 0, 0, dim)); eng.facade(list, dusk, lit, P, hour);
    if (o > .005 && F) {
      const { top, bottom } = C.floors[F], yu = Yp(top) + up, yl = Yp(bottom) + dn, s = [], x = X(0), xx = X(P.w), slab = (y, z0, z1, b0, b1, v) => s.push([[x, y, z0, 0, v, 0, b0], [xx, y, z0, P.w, v, 0, b0], [xx, y, z1, P.w, v + 14, 0, b1], [x, y, z1, 0, v + 14, 0, b1]]);
      for (const y of [yu, yl]) { slab(y, back, back - 1.3, .95 * o, .34 * o, 359); slab(y, back - 1.3, back - 5, .34 * o, .05, 359); }
      eng.solids([[[x, yu, back - 5, .02, .016, .024, 1], [xx, yu, back - 5, .02, .016, .024, 1], [xx, yl, back - 5, .02, .016, .024, 1], [x, yl, back - 5, .02, .016, .024, 1]]]); eng.facade(s, dusk, lit, P, hour); eng.near();
      const open = C.homes.filter(h => h.floor === F && light[h.id] > .5), holes = [], doors = [], lintel = [];
      for (const h of open) h.bays.forEach((b, i) => { const w = openBay(h, i); if (w <= 0) return; const active = home === h && S.v > 0 && (bayOf(h, room) === b || side && side.b === b); drawRoom(h, active ? (bayOf(h, room) === b ? room : side.i) : i, cam, active); holes.push(b);
        const m = (b[0] + b[2]) / 2, t = (b[2] - b[0]) / 2 * w; if (w < .999) doors.push(quad(b[0], b[1], m - t, b[3], zs, 0, light[h.id], 1, t), quad(m + t, b[1], b[2], b[3], zs, 0, light[h.id], 1, -t));
      });
      eng.near(); if (doors.length) eng.facade(doors, dusk, lit, P, hour); eng.near(); eng.facade(cells(F, zs, 0, 1), dusk, lit, P, hour, holes);
    }
  }
  function inner(cam) { if (from) { roomFull(from.h, from.i, cam, 1, .22 * S.q); eng.near(); roomFull(home, room, cam, S.q, -.1 * (1 - S.q)); } else drawRoom(home, room, cam, true); }
  function roof(n) {
    const D = ROOF.d(), one = (i, alpha, z) => { const r = C.roof.rooms[i][0], tx = eng.get(src(r, 'l'), true) || eng.get(src(r, 's'), true), dp = eng.get(src(r, 'd')); if (tx && dp) eng.photo(tx, dp, [0, ROOF.y, ROOF.z + D], [0, ROOF.y, 19.5, 13], [D, D * .9], 1, alpha, tint()); };
    if (S.r > 0) maxPan = Math.max(0, 9.75 / (D * TAN * asp()) - 1); if (from && where === 'roof') { one(from.i, 1); eng.near(); one(n, S.q); } else one(n, 1); eng.near();
  }

  /* ---------- loop ---------- */
  let raf = 0, slow = 0, lastT = 0; function wake() { dirty = true; if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
  function frame(t) {
    raf = 0; if (!eng || eng.lost) return; step(t = now()); const sway = touch && !calm && (S.v >= 1 || S.r >= 1) && seen;
    if (sway) { ptr.tx = Math.sin(t / 2600) * .8; ptr.ty = Math.sin(t / 3700) * .4; }
    const dx = ptr.tx - ptr.x, dy = ptr.ty - ptr.y; ptr.x += dx * .07; ptr.y += dy * .07;
    if (where === 'floor' && !touch && !busy) { const g = clamp(aim + ptr.tx * near.slack() * .9, -near.slack(), near.slack()); S.x += (g - S.x) * .045; if (Math.abs(g - S.x) > .004) dirty = true; }
    draw(); place(); const more = moves.size || sway || Math.abs(dx) + Math.abs(dy) > .002 || dirty; dirty = false;
    if (lastT && t - lastT < 200) { slow = slow * .9 + (t - lastT > 30 ? .1 : 0); if (slow > .6 && scale > .55) { scale *= .8; slow = 0; size(); } } lastT = more ? t : 0;
    if (more && !raf) raf = requestAnimationFrame(frame);
  }
  let aim = 0, seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  function size() { const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio, touch ? 1.75 : 2) * scale; canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); if (!moves.size) settle(); wake(); }
  function settle() { if (where === 'building') { S.z = wide.d(); S.y = wide.y(); S.x = clamp(S.x, -wide.slack(), wide.slack()); } else if (where === 'roof') S.z = ROOF.z + ROOF.d(); else { S.z = OUT + near.d(); S.y = mid(F); } }

  /* ---------- labels on the building ---------- */
  const tags = C.homes.map(h => { const b = el('button', 'tag'); b.type = 'button'; b.append(el('b', '', h.id), el('span', '', `${h.area} m², ${T.bedn(h.beds)}`), el('i', '', price(h.price))); b.onclick = () => where === 'floor' && F === h.floor ? enter(h, h.start || 0) : openFloor(h.floor, h); b.onmouseenter = () => b.classList.add('hot'); b.onmouseleave = () => b.classList.remove('hot'); $('tags').append(b); return { h, b }; });
  function place() {
    const W = stage.clientWidth, H = stage.clientHeight, boxes = where === 'building' ? [...document.querySelectorAll('.say > *, #find, #lift')].map(e => { const r = e.getBoundingClientRect(), t = stage.getBoundingClientRect(); return [r.left - 20, r.top - t.top - 10, r.right + 20, r.bottom - t.top + 10]; }) : []; for (const { h, b } of tags) { const on = goal[h.id] && lightsOn && S.v < .02 && S.r < .02 && (where === 'building' || F === h.floor), z = F === h.floor ? OUT * S.o : 0, p = on && eng.spot(X(where === 'building' ? (h.bays[h.bays.length - 1][0] + h.bays[h.bays.length - 1][2]) / 2 : (h.bays[0][0] + h.bays[h.bays.length - 1][2]) / 2), Yp(C.floors[h.floor].bottom - (h.floor === 1 ? 10 : 12)), z);
      const ok = p && p[0] > -.1 && p[0] < 1.1 && p[1] < .99 && !boxes.some(q => p[0] * W > q[0] && p[0] * W < q[2] && p[1] * H > q[1] && p[1] * H < q[3]); b.hidden = !ok; if (ok) b.style.transform = `translate(${(p[0] * W).toFixed(1)}px,${(p[1] * H).toFixed(1)}px) translate(-50%,-50%)`; }
  }
  function show() {
    body.dataset.state = where; $('lift').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(where === 'roof' ? b.dataset.f === 'roof' : where !== 'building' && +b.dataset.f === F)));
    if (where === 'floor') { $('fh').textContent = T.floor(F); $('fp').textContent = T.pick; }
    if (where === 'room' || where === 'roof') {
      const list = where === 'roof' ? C.roof.rooms : home.rooms; $('rid').textContent = where === 'roof' ? '' : home.id; $('rh').textContent = T.rooms[list[room][1]]; $('rp').textContent = where === 'roof' ? T.roofp : `${home.area} m², ${T.bedn(home.beds)}, ${price(home.price)}`;
      $('rvisit').textContent = where === 'roof' ? T.visit : T.visitx(home.id); $('doors').replaceChildren(...list.map(([, n], i) => { const b = el('button', '', T.rooms[n]); b.type = 'button'; b.setAttribute('aria-pressed', String(i === room)); b.onclick = () => goRoom(i); return b; }));
    }
    document.documentElement.classList.toggle('hold', where === 'room' || where === 'roof'); wake();
  }

  /* ---------- moving around ---------- */
  const run = async job => { if (busy || !eng) return; busy = true; try { await job(); } finally { busy = false; wake(); } };
  async function shut(ms = 750) { if (S.v > 0) await leave(900); if (S.r > 0) { from = null; S.pan = 0; where = 'building'; show(); to('r', 0, 1500, ease); to('x', 0, 1500); to('z', wide.d(), 1500); await to('y', wide.y(), 1500); S.r = 0; } if (S.o > 0) { where = 'building'; show(); await to('o', 0, ms); } F = 0; }
  async function raise(f, h) {
    if (S.r > 0 || S.v > 0 || S.o > 0) await shut(600); F = f; home = h || null; C.homes.filter(q => q.floor === f).forEach(q => q.rooms.slice(0, q.bays.length).forEach(r => load(r[0], 's')));
    where = 'floor'; aim = tall() ? 0 : 0; const x = h ? bx(h.bays[h.start && tall() ? h.start : 0]) * (tall() ? 1 : .5) + (tall() ? 0 : 0) : 0, D = near.d(); show(); to('x', clamp(x, -near.slack(), near.slack()), 1500); to('y', mid(f), 1400); to('z', OUT + D, 1700); await to('o', 1, 1700, ease, 120);
    if (h) load(h.rooms[h.start || 0][0], 'l');
  }
  const openFloor = (f, h) => run(() => raise(f, h));
  const enter = (h, i = 0) => run(async () => {
    if (!goal[h.id]) { goal[h.id] = 1; light[h.id] = 1; }
    if (where !== 'floor' || F !== h.floor) await raise(h.floor, h); i = Math.min(i, h.bays.length - 1); home = seenHome = h; room = i; from = side = null; S.pan = 0; load(h.rooms[i][0], 'l'); where = 'room'; show(); moves.delete('x');
    to('x', bx(bayOf(h, i)), 1150); await to('v', 1, 1900, t => t < .5 ? 2.6 * t * t * (1 - t * .46) : 1 - Math.pow(1 - t, 2.4) * 2.64 * .9); S.v = 1; h.rooms.forEach(r => load(r[0], 'l'));
  });
  async function leave(ms = 1300) { from = side = null; S.pan = 0; if (where === 'room') { where = 'floor'; show(); } to('x', clamp(S.x * .8, -near.slack(), near.slack()), ms); await to('v', 0, ms); S.v = 0; }
  const goRoom = i => run(async () => {
    const list = where === 'roof' ? C.roof.rooms : home.rooms; i = (i + list.length) % list.length; if (i === room) return; const old = room; load(list[i][0], 'l'); S.pan = 0;
    if (where === 'room' && i < home.bays.length && old < home.bays.length && Math.abs(i - old) === 1 && !calm) {   /* next door: step back, walk past the wall, go in */
      side = { b: bayOf(home, old), i: old }; room = i; show(); to('x', bx(bayOf(home, i)), 1000, ease, 380); await to('v', .5, 800, t => sm(t)); await to('v', 1, 950, t => sm(t)); S.v = 1; side = null;
    } else { from = { h: home, i: old }; room = i; S.q = 0; show(); if (where === 'room') S.x = bx(bayOf(home, i)); await to('q', 1, 800, t => sm(t)); from = null; }
  });
  const goRoof = () => run(async () => { if (where === 'roof') return; C.roof.rooms.forEach(r => load(r[0], 'l')); await shut(600); home = null; room = 0; where = 'roof'; S.r = .001; show(); to('x', 0, 2200); to('z', ROOF.z + ROOF.d(), 2200); to('r', 1, 2250, t => t < 1 ? t * .9 : 1); await to('y', ROOF.y, 2200); });
  const back = () => run(async () => { if (where === 'room') return leave(); if (where === 'building') return; if (S.r > 0) return shut(); where = 'building'; show(); to('x', 0, 1300); to('y', wide.y(), 1300); to('z', wide.d(), 1300); await to('o', 0, 1200); F = 0; home = null; });

  /* ---------- hands ---------- */
  const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  function under(e) { const [u, w] = at(e), z = where === 'floor' ? OUT * S.o : 0, d = S.z - z, amp = where === 'floor' ? .22 : tall() ? 0 : .3, px = (S.x + ptr.x * amp + (u * 2 - 1) * TAN * asp() * d) * 100 + 975, py = -(S.y - ptr.y * .16 + (1 - w * 2) * TAN * d) * 100; for (const f in C.floors) { const q = C.floors[f]; if (py < q.top || py > q.bottom || where === 'floor' && +f !== F) continue; const h = C.homes.find(h => h.floor === +f && px > h.x[0] && px < h.x[1]); return { f: +f, h: h && goal[h.id] ? h : null, px, py }; } return null; }
  let down = null, drag = false;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, s: S.x, p: S.pan }; drag = false; });
  addEventListener('pointermove', e => {
    if (!touch) { ptr.tx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); ptr.ty = clamp(e.clientY / innerHeight * 2 - 1, -1, 1); wake(); }
    if (down && !busy) { const dx = e.clientX - down.x; if (Math.abs(dx) > 8) drag = true; if (drag) { const W = stage.clientWidth; if (where === 'room' || where === 'roof') S.pan = clamp(down.p + dx / W * 2, -maxPan, maxPan); else { const d = S.z - (where === 'floor' ? OUT : 0), s = where === 'floor' ? near.slack() : wide.slack(); S.x = clamp(down.s - dx / W * 2 * TAN * asp() * d, -s, s); aim = S.x; } wake(); } }
    else if (e.target === canvas && where !== 'room' && where !== 'roof' && eng) { const u = under(e); tags.forEach(t => t.b.classList.toggle('hot', !!u && u.h === t.h)); canvas.style.cursor = u && u.h ? 'pointer' : ''; }
  }, { passive: true });
  const up = e => { const was = down, d = drag; down = null; if (!was || d || e.type === 'pointercancel' || e.target !== canvas) return; if (where === 'room' || where === 'roof') return; const u = under(e); if (!u) return where === 'floor' ? back() : 0; if (!u.h) return toast(C.homes.some(h => h.floor === u.f && u.px > h.x[0] && u.px < h.x[1]) ? T.nofit : T.soldmsg);
    if (where === 'building') openFloor(u.f, u.h); else { let i = 0, best = 1e9; u.h.bays.forEach((b, k) => { const q = Math.abs((b[0] + b[2]) / 2 - u.px); if (q < best) { best = q; i = k; } }); enter(u.h, i); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if ($('book').open || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.key === 'Escape') back(); if (where === 'room' || where === 'roof') { if (e.key === 'ArrowRight') goRoom(room + 1); if (e.key === 'ArrowLeft') goRoom(room - 1); } });
  $('prev').onclick = () => goRoom(room - 1); $('next').onclick = () => goRoom(room + 1); $('rout').onclick = $('fclose').onclick = back; $('logo').onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); run(() => shut().then(() => { S.x = 0; settle(); })); };
  [['roof', T.roof], [5, '5'], [4, '4'], [3, '3'], [2, '2'], [1, '1']].forEach(([f, n]) => { const b = el('button', '', n); b.type = 'button'; b.dataset.f = f; if (f !== 'roof') b.setAttribute('aria-label', T.floor(f)); b.onclick = () => f === 'roof' ? goRoof() : where !== 'building' && F === f ? back() : openFloor(f); $('lift').append(b); });
  $('hour').oninput = e => { hour = e.target.value / 100; stage.style.setProperty('--h', hour); wake(); };

  /* ---------- lights = homes that fit ---------- */
  let beds = 0; const filter = first => { const max = +$('budget').value; let n = 0; C.homes.forEach((h, i) => { const on = h.price <= max && (!beds || h.beds === beds); n += on; if (goal[h.id] !== +on || first) { goal[h.id] = +on; to('l:' + h.id, +on, 420, t => on ? (t < .18 ? t * 4 : t < .3 ? .2 : sm((t - .25) / .75)) : sm(t), (first ? 300 : 0) + i * (first ? 190 : 50), light); } }); $('bud').textContent = T.upto + ' ' + price(max); $('count').textContent = T.lit(n); document.querySelectorAll('#rows tr').forEach(r => { r.classList.toggle('off', !goal[r.dataset.id]); }); wake(); };
  [[0, T.any], [1, '1'], [2, '2'], [3, '3']].forEach(([n, t]) => { const b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(!n)); b.onclick = () => { beds = n; $('beds').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); filter(); }; $('beds').append(b); });
  $('budget').oninput = () => filter();

  /* ---------- list, payment, visit ---------- */
  T.lc.forEach(c => { const th = el('th', '', c); th.scope = 'col'; $('lhead').append(th); });
  C.homes.forEach(h => { const tr = el('tr'); tr.dataset.id = h.id; const go = el('button', 'ghost', T.see); go.type = 'button'; go.setAttribute('aria-label', `${T.see} ${h.id}`); go.onclick = () => { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); enter(h, h.start || 0); }; const th = el('th', '', h.id); th.scope = 'row'; tr.append(th, ...[T.floor(h.floor), T.bedn(h.beds), h.area + ' m²', h.out + ' m²', price(h.price)].map((t, i) => { const d = el('td', '', t); if (i === 3) d.dataset.u = T.lc[4].toLowerCase(); return d; })); const td = el('td'); td.append(go); tr.append(td); $('rows').append(tr); $('bw').append(new Option(`${h.id}, ${h.area} m², ${price(h.price)}`, h.id)); });
  T.pays.forEach(([a, b]) => { const li = el('li'); li.append(el('b', '', a), el('span', '', b)); li.style.setProperty('--p', parseInt(a)); $('pays').append(li); });
  ['10:00', '11:30', '15:00', '16:30', '18:00'].forEach(t => $('bt').append(new Option(t)));
  const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), tomorrow = () => iso(new Date(Date.now() + 864e5));
  const book = () => { $('bw').value = home || seenHome ? (home || seenHome).id : $('bw').value; $('bd').min = tomorrow(); if (!$('bd').value) $('bd').value = tomorrow(); $('be').textContent = ''; $('bs').hidden = true; $('book').showModal(); };
  $('visit0').onclick = $('rvisit').onclick = book; $('bx').onclick = () => $('book').close(); $('book').addEventListener('click', e => { if (e.target === $('book')) $('book').close(); });
  $('bf').onsubmit = e => { e.preventDefault(); const n = $('bn').value.trim(), d = $('bd').value; $('be').textContent = ''; if (!n) { $('be').textContent = T.need; return $('bn').focus(); } if (!d || d < tomorrow()) { $('be').textContent = T.needd; return $('bd').focus(); }
    const day = new Date(d + 'T12:00').toLocaleDateString(L === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), m = T.msg(n, $('bw').value, day, $('bt').value); if (C.whatsapp) return void open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(m)}`, '_blank', 'noopener'); $('bm').textContent = m; $('bs').hidden = false; $('bs').scrollIntoView({ block: 'nearest' }); };

  /* ---------- start ---------- */
  try { eng = new Engine(canvas, wake); } catch { body.classList.add('flat'); document.querySelector('.say p').textContent = T.nogl; filter(true); return; }
  skin = touch ? 2200 : SKIN(); size(); addEventListener('resize', size); show(); filter(); moves.clear(); C.homes.forEach(h => { light[h.id] = 0; });
  const ready = setInterval(() => { if (!eng.get('img/dusk-2200.webp') && !eng.get(`img/dusk-${skin}.webp`) || !eng.get('img/lit-2200.webp') && !eng.get(`img/lit-${skin}.webp`)) return; clearInterval(ready); wake(); canvas.classList.add('on'); body.classList.add('ready'); filter(true); setTimeout(() => { lightsOn = true; body.classList.add('lit'); wake(); const h = byId(location.hash.slice(1).toUpperCase()); if (h) enter(h, h.start || 0); load('p2', 's'); C.homes.forEach(h => h.rooms.slice(0, h.bays.length).forEach(r => load(r[0], 's'))); }, calm ? 50 : 1500); }, 60);
  window.manzeh = { enter: (id, i) => enter(byId(id), i), openFloor, goRoom, goRoof, back, S, get where() { return where; }, get busy() { return busy; } };
})();
