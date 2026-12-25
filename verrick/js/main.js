/* The lift: a photographed button panel, two steel doors and ten floors with depth behind them.
   Scrolling or pressing a button sets where the lift should go; the lift then behaves like a lift. */
(() => {
  const { $, $$, clamp, money, calm } = Kit, F = SITE.floors, P = SITE.panel, N = SITE.route.length;
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const soft = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, at = id => F.findIndex(f => f.id === id), px = (e, o) => { for (const k in o) e.style[k] = `${o[k]}px`; };
  const photo = f => `images/floors/${f.id}.webp`, deep = f => `images/floors/${f.id}-d.jpg`, word = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const TAN = .414, NEAR = 1.2;

  const stage = $('#stage'), ride = $('#ride'), view = $('#view'), flat = $('#flat'), wall = $('#wall'), door = $('#door'), mat = $('#mat'), plate = $('#plate'), reel = $('#reel'), way = $('#way'), pass = $('#pass'), root = document.documentElement;
  let W, H, D, box, dialH = 60, gl = null, raf = 0, before = 0;
  try { gl = new Depth(view, () => wake()); } catch { view.hidden = true; flat.hidden = false; }

  /* here: floor at rest. pos: height of the lift. open: doors, 0 to 1. t: 0 in the lift, 1 out on the floor */
  let here = at(SITE.start), want = here, pos = here, open = 0, trip = null, hold = calm.matches ? 0 : performance.now() + 1300, wait = false, t = 0, out = 0;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 }, pan = { x: 0, y: 0, tx: 0, ty: 0, maxX: 0, maxY: 0 };

  /* ---------- the button panel ---------- */
  const labels = { open: 'Open the doors', close: 'Close the doors', help: 'Talk to reception', alarm: 'Alarm' }, pushes = {};
  Object.keys(P.buttons).sort((a, b) => P.buttons[a][1] - P.buttons[b][1]).forEach(k => {
    const b = node('button', 'push'), f = F.find(q => q.id === k); b.type = 'button'; b.setAttribute('aria-label', f ? `${f.id}, ${f.name}` : labels[k]); b.addEventListener('click', () => press(k)); plate.append(b); pushes[k] = b;
  });
  const reader = node('div', 'reader'); plate.append(reader);
  [...F].reverse().forEach(f => reel.append(node('span', '', f.id)));

  /* ---------- layout: door, marble and panel are laid out in pixels, the camera is fitted to the door ---------- */
  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; D = Math.min(W > 900 ? 1.75 : 2, devicePixelRatio || 1); view.width = Math.round(W * D); view.height = Math.round(H * D);
    const tall = W <= 820 || W < H, low = out > 0 ? box.low : H - mat.offsetHeight, top = tall ? 52 : Math.round(clamp(H * .1, 64, 92));
    const pw = tall ? W : Math.round(clamp(low * .56, W * .34, W * .46)), ph = tall ? Math.round(Math.min(W * .95, low * .52)) : low, right = tall ? W : W - pw, bottom = tall ? low - ph : low, side = tall ? 14 : Math.round(clamp(right * .075, 24, 90));
    box = { x: side, y: top, w: right - side * 2, h: bottom - top, low, cx: right / 2, cy: (top + bottom) / 2 };
    px(door, { left: box.x, top, width: box.w, height: box.h }); px($('#lintel'), { left: 0, top: 0, width: right, height: top }); px($('#jamb-l'), { left: 0, top, width: side, height: box.h }); px($('#jamb-r'), { left: right - side, top, width: side, height: box.h });
    px($('#panel'), { left: tall ? 0 : right, top: tall ? bottom : 0, width: pw, height: ph }); $('#nav').style.height = `${top}px`; $('#nav').style.right = tall ? '96px' : `${pw}px`;
    const [x0, y0, x1, y1] = tall ? P.tallBox : P.wideBox, [sw, sh] = P.size, k = Math.max(Math.min(pw / (x1 - x0), ph / (y1 - y0)), pw / sw, ph / sh);
    px(plate, { width: sw * k, height: sh * k, left: clamp(pw / 2 - (x0 + x1) / 2 * k, pw - sw * k, 0), top: clamp(ph / 2 - (y0 + y1) / 2 * k, ph - sh * k, 0) });
    for (const id in pushes) { const [x, y] = P.buttons[id], r = P.radius * k, b = pushes[id]; px(b, { left: x * k - r, top: y * k - r, width: r * 2, height: r * 2 }); b.hidden = y - P.radius * .6 > (ph - parseFloat(plate.style.top)) / k; b.style.backgroundSize = `${sw * k}px ${sh * k}px`; b.style.backgroundPosition = `${r - x * k}px ${r - y * k}px`; }
    const [rx, ry, rr] = P.reader; px(reader, { left: (rx - rr) * k, top: (ry - rr) * k, width: rr * 2 * k, height: rr * 2 * k });
    dialH = Math.round(top * .72); wall.style.setProperty('--dialh', `${dialH}px`); wall.style.setProperty('--dial', `${Math.round(dialH * .82)}px`); wall.style.setProperty('--name', `${Math.min(box.w * .23, box.h * .5)}px`); wall.style.transformOrigin = `${box.cx}px ${box.cy}px`;
    scroll(); wake();
  }
  const stopAt = i => ride.offsetTop + (SITE.route.indexOf(F[i].id) + .5) / N * (ride.offsetHeight - innerHeight);
  function scroll() { if (wait || out) return; const v = (scrollY - ride.offsetTop) / (ride.offsetHeight - innerHeight); if (v > 1.02) return; want = at(SITE.route[Math.floor(clamp(v, 0, .999) * N)]); }

  /* ---------- drawing what is behind the doors ---------- */
  function draw(time) {
    const f = F[here], tex = gl.get(photo(f), true), dep = gl.get(deep(f)); if (!tex || !dep) return;
    const e = soft(t), as = W / H, eye = H / (2 * TAN * box.h), z = mix(eye, -.16 * NEAR, e), live = calm.matches ? 0 : soft(clamp(t * 2 - 1));
    const lx = lean.x + Math.sin(time * .00042) * .5 * live, ly = lean.y + Math.cos(time * .00031) * .4 * live, k = mix(.16, .11 * NEAR, e), kd = mix(eye, NEAR * 1.9, e), ox = lx * k, oy = ly * k * .6;
    const base = TAN * 1.13 * Math.max(1, as / f.wide); pan.maxX = Math.max(0, base * f.wide / (TAN * as) - 1.02); pan.maxY = Math.max(0, base / TAN - 1.05);
    const sx = (2 * box.cx / W - 1) * (1 - e), sy = (1 - 2 * box.cy / H) * (1 - e);
    gl.start({ x: ox, y: oy, z }, TAN, ox / kd / (TAN * as) + pan.x * e + sx, oy / kd / TAN + pan.y * e + sy, [.05, .02, .02]);
    /* from inside the lift the room is drawn larger, so it always fills the doorway */
    let S = 1; if (z > .001) { const far = z + NEAR, need = Math.max(.5, box.w / box.h / 2 / f.wide) * 1.12 * far / z, seen = TAN * far * Math.max(1 + Math.abs(sy), as * (1 + Math.abs(sx)) / f.wide) * 1.06; S = Math.max(1, Math.min(need, seen) / (base * NEAR)); }
    gl.photo(0, tex, dep, [0, 0, 0, NEAR], [base * f.wide * S * 2, base * S * 2, .3, 0], mix(.93, 1, e), 1);
    /* the wall of the lift is ordinary HTML: it grows exactly as a wall would when you walk past it */
    const g = z > .05 ? eye / z : 99, gone = g > 7; wall.style.visibility = gone ? 'hidden' : ''; if (!gone) { wall.style.transform = t ? `translate(${(sx - 2 * box.cx / W + 1) * W / 2}px,${-(sy - 1 + 2 * box.cy / H) * H / 2}px) scale(${g})` : ''; wall.style.opacity = clamp((7 - g) / 3); }
  }

  /* ---------- the clock: runs only while something moves ---------- */
  function tick(time) {
    raf = 0; const dt = Math.min(.05, (time - before) / 1000 || .016), still = calm.matches; before = time; let busy = false;
    for (const o of [lean, pan]) for (const a of ['x', 'y']) { const g = o['t' + a]; if (still && o === lean) { o[a] = 0; continue; } o[a] += (g - o[a]) * (still ? 1 : 1 - Math.exp(-dt * (o === pan ? 12 : 5))); if (Math.abs(g - o[a]) < .0005) o[a] = g; else busy = true; }
    const leaving = want !== here || trip, shut = leaving || wait || time < hold; if (time < hold) busy = true;
    const f = F[here], ready = !gl ? true : gl.get(photo(f), true) && gl.get(deep(f));
    if (!out && !t) {
      if (shut && open > 0) { open = still ? 0 : Math.max(0, open - dt / .5); busy = true; }
      else if (leaving && !wait) {
        if (!trip || trip.to !== want) { trip = { from: pos, to: want, t: 0, long: .55 + .17 * Math.abs(want - pos) }; if (gl) { gl.get(photo(F[want]), true); gl.get(deep(F[want])); } sign(want); }
        trip.t = still ? 1 : Math.min(1, trip.t + dt / trip.long); pos = mix(trip.from, trip.to, soft(trip.t)); busy = true;
        if (trip.t >= 1) { here = want; pos = here; trip = null; mark(); }
      } else if (!shut && ready && open < 1) { open = still ? 1 : Math.min(1, open + dt / 1.05); busy = true; }
    }
    if (out) { t = still || !gl ? (out > 0 ? 1 : 0) : clamp(t + out * dt / (out > 0 ? 2 : 1.4)); if (out > 0 ? t < 1 : t > 0) busy = true; else if (out < 0) back(); if (!still && gl) busy = true; }
    const o = soft(open); $('.front').style.setProperty('--open', o); $('.back').style.setProperty('--open', soft(clamp(open * 1.25 - .06))); wall.style.setProperty('--shine', lean.x);
    reel.style.transform = `translateY(${-(F.length - 1 - pos) * dialH}px)`; const go = trip && trip.to !== trip.from ? (trip.to > trip.from ? 'up' : 'down') : ''; if (way.dataset.go !== go) way.dataset.go = go;
    /* light from the floors you pass, through the gap between the doors */
    const c = $('#crack'); c.style.opacity = trip ? .9 : 0; if (trip) c.style.setProperty('--pass', `${mix(-160, 260, pos * (trip.to > trip.from ? 1 : -1) - Math.floor(pos * (trip.to > trip.from ? 1 : -1)))}%`);
    if (gl && !gl.lost && (open > 0 || t > 0)) draw(time);
    if (!gl) { if (flat.dataset.src !== f.id) { flat.src = photo(f); flat.dataset.src = f.id; } wall.style.visibility = t > .5 ? 'hidden' : ''; }
    if (busy) wake();
  }
  const wake = () => { raf = raf || requestAnimationFrame(tick); };

  /* ---------- the doormat ---------- */
  const hour = h => `${String(h % 24).padStart(2, 0)}:00`;
  function sign(i) {
    const f = F[i]; $('#floor').textContent = f.name; $('#line').textContent = out && W < H ? 'Drag to look around.' : f.text; $('#fact').textContent = f.price ? `${money(f.price)} a night, sleeps ${f.sleeps}` : f.hours[1] - f.hours[0] === 24 ? 'Always open' : `Open ${hour(f.hours[0])} to ${hour(f.hours[1])}`;
    for (const k in pushes) { pushes[k].classList.toggle('is-lit', k === f.id && i !== here); pushes[k].removeAttribute('aria-current'); }
    $('#keep').hidden = !f.price || !out; $('#step').textContent = out ? 'Back to the lift' : 'Step out';
  }
  function mark() { sign(here); pushes[F[here].id].setAttribute('aria-current', 'true'); const i = SITE.route.indexOf(F[here].id); if (gl) [SITE.route[i + 1], SITE.route[i - 1]].forEach(id => { if (id) { gl.get(photo(F[at(id)]), true); gl.get(deep(F[at(id)])); } }); }

  function goTo(i) { const y = stopAt(i); if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' }); scroll(); wake(); }
  let talk = 0;
  function say(text) { $('#line').textContent = text; clearTimeout(talk); talk = setTimeout(() => { if (!trip) $('#line').textContent = F[here].text; }, 4200); }
  function press(k) {
    const b = pushes[k]; b.classList.add('is-down'); setTimeout(() => b.classList.remove('is-down'), 160); if (out) return;
    if (F.some(f => f.id === k)) { if (at(k) === here && !trip) { hold = 0; wake(); } else goTo(at(k)); }
    else if (k === 'open') { hold = 0; wake(); } else if (k === 'close') { hold = performance.now() + 1900; wake(); }
    else if (k === 'help') { $('#key').scrollIntoView(); }
    else { b.classList.add('is-lit'); setTimeout(() => b.classList.remove('is-lit'), 900); say('That one wakes the lift engineer. They’d rather you pressed 8.'); }
  }

  /* ---------- out of the lift and back ---------- */
  function enter() { if (out || trip || want !== here || open < .6) return; out = 1; open = 1; pan.tx = pan.ty = 0; root.classList.add('is-inside'); wall.inert = true; sign(here); wake(); }
  function leave() { if (out <= 0) return; out = -1; pan.tx = pan.ty = 0; wake(); }
  function back() { out = 0; t = 0; pan.x = pan.y = 0; root.classList.remove('is-inside'); wall.inert = false; wall.style.transform = ''; wall.style.opacity = ''; wall.style.visibility = ''; mark(); scroll(); }
  $('#step').addEventListener('click', () => { if (out) leave(); else { hold = 0; enter(); wake(); } }); door.addEventListener('click', enter);
  $('#keep').addEventListener('click', () => { stay.room = F[here].id; out = 0; back(); tell(); $('#key').scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth' }); });
  addEventListener('keydown', e => { if (e.key === 'Escape') leave(); });

  let grab = null;
  stage.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { lean.tx = e.clientX / W * 2 - 1; lean.ty = 1 - e.clientY / H * 2; }
    if (grab && out) { const dx = e.clientX - grab.x, dy = e.clientY - grab.y; pan.tx = clamp(grab.px + dx / W * 2, -pan.maxX, pan.maxX); pan.ty = clamp(grab.py - dy / H * 2, -pan.maxY, pan.maxY); if (e.pointerType !== 'mouse') { lean.tx = clamp(-dx / W * 2, -1, 1); lean.ty = clamp(dy / H * 2, -1, 1); } }
    wake();
  });
  view.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, px: pan.tx, py: pan.ty }; });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { grab = null; })); stage.addEventListener('pointerleave', () => { lean.tx = lean.ty = 0; wake(); });

  /* ---------- cut your key ---------- */
  const beds = F.filter(f => f.price), stay = { room: beds[0].id, nights: 2, guests: 2 }, iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`, date = $('#date'), day = (d, o) => d.toLocaleDateString('en-GB', o);
  date.value = iso(new Date(Date.now() + 14 * 864e5)); date.min = iso(new Date());
  beds.forEach(f => {
    const l = node('label'), i = node('input'), im = new Image(); i.type = 'radio'; i.name = 'room'; i.value = f.id; im.src = photo(f); im.alt = ''; im.loading = 'lazy'; i.addEventListener('change', () => { stay.room = f.id; tell(); });
    l.append(i, im, node('strong', '', f.name), node('small', '', `Floor ${f.id}, ${money(f.price)}`)); $('#rooms').append(l);
  });
  $$('[data-step]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.step; stay[k] = clamp(stay[k] + +b.dataset.d, 1, k === 'nights' ? 28 : bed().sleeps); tell(); }));
  date.addEventListener('change', () => tell());
  const bed = () => beds.find(f => f.id === stay.room), from = () => new Date((date.value || iso(new Date())) + 'T12:00');
  function tell() {
    const f = bed(), a = from(), b = new Date(+a + stay.nights * 864e5), o = { day: 'numeric', month: 'short' }; stay.guests = Math.min(stay.guests, f.sleeps); $('#note').textContent = '';
    $('#rooms').querySelector(`[value="${f.id}"]`).checked = true; $('[data-out=nights]').textContent = word(stay.nights, 'night', 'nights'); $('[data-out=guests]').textContent = word(stay.guests, 'guest', 'guests');
    const n = $('#numeral'); n.textContent = f.id; n.style.backgroundImage = `url("${photo(f)}")`; $('#stay').textContent = `${f.name}, ${day(a, o)} to ${day(b, o)}`; $('#ask').textContent = `Ask for this key, ${money(f.price * stay.nights)}`;
  }
  $('#book').addEventListener('submit', e => {
    e.preventDefault(); const f = bed(), when = day(from(), { weekday: 'long', day: 'numeric', month: 'long' }), text = `${f.name} on floor ${f.id}, from ${when}, ${word(stay.nights, 'night', 'nights')}, ${word(stay.guests, 'guest', 'guests')}, ${money(f.price * stay.nights)}`;
    if (SITE.whatsapp) window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hello ${SITE.name}, is this free? ${text}.`)}`, '_blank', 'noopener');
    else $('#note').textContent = `${text}. This is a demo, so no request was sent.`;
  });
  const holder = $('.holder'), card = $('#card'); holder.addEventListener('pointermove', e => { const r = holder.getBoundingClientRect(); card.style.setProperty('--rx', (e.clientX - r.left) / r.width * 2 - 1); card.style.setProperty('--ry', 1 - (e.clientY - r.top) / r.height * 2); });
  holder.addEventListener('pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });

  /* the key goes to the reader, the reader says yes, the lift goes to your floor */
  $('#tap').addEventListener('click', () => {
    const i = at(stay.room); wait = true; scrollTo({ top: stopAt(i), behavior: 'instant' }); open = 0; wake(); sign(i); $('#line').textContent = 'Your key opens your floor.'; pass.firstChild.textContent = stay.room; pass.hidden = false;
    const s = stage.getBoundingClientRect(), r = reader.getBoundingClientRect(), x = r.left - s.left + r.width / 2, y = r.top - s.top + r.height / 2, k = calm.matches ? 1 : 1500;
    const p = (a, b, z, tilt) => `translate(${a}px,${b}px) rotate(${tilt}deg) scale(${z})`;
    pass.animate([{ transform: p(W * .5, H + 200, 2, 14) }, { transform: p(x, y + 60, 1.5, 6), offset: .55, easing: 'ease-in' }, { transform: p(x, y, .9, -4), offset: .72 }, { transform: p(x, y, .9, -4), offset: .86 }, { transform: p(x - 60, H + 200, 1.6, -16) }], { duration: k, easing: 'cubic-bezier(.3,.7,.3,1)' }).onfinish = () => { pass.hidden = true; };
    setTimeout(() => { reader.classList.add('is-ok'); setTimeout(() => { wait = false; if (here === i) { hold = 0; } scroll(); wake(); }, 350); setTimeout(() => reader.classList.remove('is-ok'), 1500); }, k * .72);
  });

  /* ---------- the building, cut in half ---------- */
  const cuts = { P: 62, L: 66, 2: 62, 3: 58, 4: 56, 5: 60, 6: 64, 7: 74, 8: 62, 9: 72 }, SKY = [[0, '#1b1230'], [5, '#3a2352'], [7, '#e79a7c'], [9, '#a9cfe0'], [16, '#b7d6e2'], [18.5, '#d9805c'], [20.5, '#4a2350'], [24, '#1b1230']], hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const rows = [...F].reverse().map(f => { const li = node('li'), b = node('button'), im = new Image(), s = node('span'); b.type = 'button'; im.src = photo(f); im.alt = ''; im.loading = 'lazy'; im.style.setProperty('--cut', `${cuts[f.id]}%`); s.append(node('b', '', f.id), f.name); b.append(im, s); b.addEventListener('click', () => goTo(at(f.id))); li.append(b); $('#tower').append(li); return { f, li, b }; });
  const awake = (f, h) => { if (f.price) return h >= 7 && h < 23.5; const [a, b] = f.hours; return b > a ? h >= a && h < b : h >= a || h < b; };
  function look() {
    const h = +$('#hour').value, on = rows.filter(r => { const o = awake(r.f, h); r.li.classList.toggle('is-open', o); r.b.setAttribute('aria-label', `Floor ${r.f.id}, ${r.f.name}, ${r.f.price ? (o ? 'lights on' : 'asleep') : o ? 'open' : 'closed'}`); return o && !r.f.price; }).reverse().map(r => r.f.name.replace('The ', 'the ').replace('Breakfast', 'breakfast'));
    $('#time').textContent = `${String(Math.floor(h)).padStart(2, 0)}:${h % 1 ? '30' : '00'}`; const list = on.length > 1 ? `${on.slice(0, -1).join(', ')} and ${on.at(-1)}` : on[0];
    $('#awake').textContent = `${list[0].toUpperCase()}${list.slice(1)}. ${h >= 7 && h < 23.5 ? 'Tap a floor to ride there.' : 'Everyone else is asleep.'}`;
    const j = Math.max(1, SKY.findIndex(s => s[0] >= h)), [p, q] = [SKY[j - 1], SKY[j]], k = clamp((h - p[0]) / (q[0] - p[0])), a = hex(p[1]), b = hex(q[1]), c = a.map((v, i) => Math.round(mix(v, b[i], k)));
    $('#hours').style.setProperty('--sky', `rgb(${c.join(' ')})`); $('#hours').classList.toggle('is-day', c[0] * .3 + c[1] * .6 + c[2] * .1 > 128);
  }
  $('#hour').addEventListener('input', look);

  addEventListener('scroll', () => { scroll(); wake(); }, { passive: true }); addEventListener('resize', measure); new ResizeObserver(() => { if (!out && H - mat.offsetHeight !== box.low) measure(); }).observe(mat); calm.addEventListener?.('change', wake);
  tell(); look(); measure(); sign(here); mark(); document.fonts.ready.then(measure);
})();
