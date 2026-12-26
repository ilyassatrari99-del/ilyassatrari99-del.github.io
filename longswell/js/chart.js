/* The chart: islands drawn from numbers, routes that go round them, and a price that follows the route. */
(() => {
  const { $, $$, clamp, money, calm } = Kit, Y = SITE.yachts, C = SITE, NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, at, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); e.append(...kids); return e; };
  const node = (tag, text) => { const e = document.createElement(tag); if (text != null) e.textContent = text; return e; };
  const DAY = 10; /* hours between casting off and tying up */

  /* ---------- coastlines ---------- */
  const rnd = s => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
  const radius = (o, a) => { let r = 1; for (let k = 2; k < 12; k++) r += Math.sin(a * k + rnd(o.seed + k) * 6.28) * (rnd(o.seed * 3 + k) * .55 + .25) / k * .62; return o.r * r; };
  const coast = (o, grow, plus) => { let d = ''; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.2832, r = radius(o, a) * grow + plus; d += `${i ? 'L' : 'M'}${(o.at[0] + Math.cos(a) * r).toFixed(2)} ${(o.at[1] + Math.sin(a) * r * .86).toFixed(2)}`; } return d + 'Z'; };
  const land = (x, y, plus) => C.islands.some(o => { const dx = x - o.at[0], dy = (y - o.at[1]) / .86; return Math.hypot(dx, dy) < radius(o, Math.atan2(dy, dx)) + plus; });

  /* ---------- a way round the islands: search on a grid, then pull the string tight ---------- */
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2.5), far = p => Math.min(Math.hypot(p[0] - a[0], p[1] - a[1]), Math.hypot(p[0] - b[0], p[1] - b[1])); for (let i = 1; i < n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; if (land(p[0], p[1], Math.min(.8, far(p) * .3))) return false; } return true; };
  const memo = {};
  function route(a, b) {
    const key = [a, b].join('|'); if (memo[key]) return memo[key]; if (clear(a, b)) return memo[key] = [a, b];
    const GW = 72, GH = 72, id = (x, y) => y * GW + x, s = id(Math.round(a[0]), Math.round(a[1])), g = id(Math.round(b[0]), Math.round(b[1])), cost = new Float32Array(GW * GH).fill(1e9), from = new Int32Array(GW * GH).fill(-1), open = new Set([s]), guess = i => Math.hypot(i % GW - b[0], Math.floor(i / GW) - b[1]); cost[s] = 0;
    while (open.size) {
      let c = -1, best = 1e9; for (const i of open) { const v = cost[i] + guess(i); if (v < best) { best = v; c = i; } } if (c === g) break; open.delete(c); const cx = c % GW, cy = Math.floor(c / GW);
      for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const x = cx + dx, y = cy + dy; if ((!dx && !dy) || x < 1 || y < 1 || x >= GW - 1 || y >= GH - 1) continue; const n = id(x, y); if (n !== g && land(x, y, .9)) continue; const v = cost[c] + Math.hypot(dx, dy); if (v < cost[n] - 1e-4) { cost[n] = v; from[n] = c; open.add(n); } }
    }
    const raw = [b]; for (let i = from[g]; i > -1 && i !== s; i = from[i]) raw.push([i % GW, Math.floor(i / GW)]); raw.push(a); raw.reverse();
    const out = [raw[0]]; let i = 0; while (i < raw.length - 1) { let j = raw.length - 1; while (j > i + 1 && !clear(raw[i], raw[j])) j--; out.push(raw[j]); i = j; } return memo[key] = out;
  }
  const length = l => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);

  /* ---------- the sheet ---------- */
  const sheet = $('#sheet'), map = svg('svg', { viewBox: '0 0 72 72', preserveAspectRatio: 'xMidYMid meet', role: 'group', 'aria-label': 'Chart of the islands. Choose where to stop.' });
  const g = (cls, ...k) => svg('g', cls, ...k);
  for (let x = -48; x <= 120; x += 12) map.append(svg('path', { d: `M${x} -40V120`, stroke: '#9db4c0', 'stroke-width': .06, fill: 'none' })); for (let y = -36; y <= 108; y += 12) map.append(svg('path', { d: `M-50 ${y}H130`, stroke: '#9db4c0', 'stroke-width': .06, fill: 'none' }));
  map.append(g({ fill: '#d6eaf1' }, ...C.islands.map(o => svg('path', { d: coast(o, 1.12, 3.1) }))), g({ fill: '#b5d8e6', stroke: '#7fa9bc', 'stroke-width': .07 }, ...C.islands.map(o => svg('path', { d: coast(o, 1.04, 1.25) }))), g({ fill: '#c6cf97' }, ...C.islands.map(o => svg('path', { d: coast(o, 1, .3) }))), g({ fill: '#e9cf86', stroke: '#15293a', 'stroke-width': .13 }, ...C.islands.map(o => svg('path', { d: coast(o, 1, 0) }))), g({ fill: 'none', stroke: '#b99b52', 'stroke-width': .09 }, ...C.islands.filter(o => o.r > 3).flatMap(o => [.74, .5, .27].map(k => svg('path', { d: coast(o, k, 0) })))));
  /* depths in metres, deeper away from land */
  const deep = g({ class: 'deep', 'text-anchor': 'middle', opacity: .6, 'aria-hidden': true }); for (let i = 0; i < 420; i++) { const x = rnd(i + .3) * 140 - 34, y = rnd(i + 77.7) * 110 - 18; if (land(x, y, .9) || C.stops.some(s => Math.hypot(s.at[0] - x, (s.at[1] - y) * 1.3) < 5.5) || (x > 22 && x < 37 && y > 57 && y < 72) || Math.hypot(C.home.at[0] + 5 - x, (C.home.at[1] - y) * 2) < 7) continue; let k = 0; while (k < 9 && !land(x, y, 1 + k * 1.6)) k++; const t = svg('text', { x: x.toFixed(1), y: y.toFixed(1) }); t.textContent = Math.round(2 + k * k * .9 + rnd(i) * (2 + k)); deep.append(t); } map.append(deep);
  /* compass rose */
  const rose = g({ transform: 'translate(29.5 65)', fill: 'none', stroke: '#a8195f', 'stroke-width': .1, 'aria-hidden': true }, svg('circle', { r: 4.6 }), svg('circle', { r: 3.4 })); for (let i = 0; i < 72; i++) { const a = i * 5 * Math.PI / 180, r = i % 6 ? i % 2 ? 4.3 : 4.1 : 3.4; rose.append(svg('path', { d: `M${Math.sin(a) * 4.6} ${-Math.cos(a) * 4.6}L${Math.sin(a) * r} ${-Math.cos(a) * r}` })); } rose.append(svg('path', { d: 'M0 -5.9L.55 -3.4L0 0L-.55 -3.4Z', fill: '#a8195f' }), svg('path', { d: 'M0 3.4V-3.4M-3.4 0H3.4' })); map.append(rose);
  const casing = svg('path', { fill: 'none', stroke: '#fff', 'stroke-width': 1, 'stroke-linejoin': 'round', opacity: .8 }), line = svg('path', { fill: 'none', stroke: '#a8195f', 'stroke-width': .38, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), ship = svg('image', { width: 9, height: 7, preserveAspectRatio: 'xMidYMax meet', style: 'pointer-events:none' }); map.append(casing, line);
  const label = (at, text, low) => { const side = low ? -1 : 1, t = svg('text', { x: at[0] + (low ? 1.2 : 2), y: at[1] + (low ? 3.7 : .6), class: 'lab', 'text-anchor': side > 0 ? 'start' : 'end', stroke: '#f3f8f9', 'stroke-width': .5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }); t.textContent = text; return t; };
  map.append(svg('path', { d: `M${C.home.at[0] - .8} ${C.home.at[1] - .8}h1.6v1.6h-1.6z`, fill: '#15293a' }), label([C.home.at[0] - .6, C.home.at[1] + 2.2], C.home.name));
  const marks = C.stops.map(s => { const n = svg('text', { class: 'n', x: s.at[0], y: s.at[1] + .52 }), m = g({ class: 'stop', tabindex: 0, role: 'button', 'aria-label': s.name }, svg('circle', { class: 'hit', cx: s.at[0], cy: s.at[1], r: 3.2 }), svg('circle', { class: 'ring', cx: s.at[0], cy: s.at[1], r: 1.05 }), n, label(s.at, s.name, s.left)); m.addEventListener('click', () => toggle(s.id)); m.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(s.id); } }); map.append(m); return { s, m, n }; });
  map.append(ship); sheet.append(map);

  /* ---------- the day ---------- */
  const day = { yacht: 0, stops: ['lamp', 'widow'], guests: 4, days: 1 }; let touched = false, raf = 0, plan = null;
  const nm = n => `${n.toFixed(1)} nm`, hours = h => { const m = Math.round(h * 12) * 5; return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, 0)}` : ''}`; };
  function work(stops, y, days) { const pts = [C.home, ...stops.map(id => C.stops.find(s => s.id === id)), C.home], legs = pts.slice(1).map((p, i) => route(pts[i].at, p.at)), dist = stops.length ? legs.map(l => length(l) * C.scale) : [], sum = dist.reduce((a, b) => a + b, 0); return { pts, legs: stops.length ? legs : [], dist, sum, time: sum / y.knots, hire: y.day * days, fuel: Math.round(sum * y.fuel / 10) * 10 }; }
  function toggle(id) { const i = day.stops.indexOf(id); i < 0 ? day.stops.push(id) : day.stops.splice(i, 1); touched = true; tell(true); }
  function tell(go) {
    const y = Y[day.yacht], w = plan = work(day.stops, y, day.days), all = DAY * day.days, left = all - w.time, legs = $('#legs');
    marks.forEach(({ s, m, n }) => { const i = day.stops.indexOf(s.id); m.setAttribute('aria-pressed', i >= 0); n.textContent = i < 0 ? '' : i + 1; });
    legs.replaceChildren(...w.dist.map((d, i) => { const li = node('li'), p = w.pts[i + 1], a = node('span', i === w.dist.length - 1 ? `Home to ${p.name}` : p.name); if (p.line) a.append(node('small', p.line)); li.append(a, node('span', nm(d))); return li; })); $('#hint').textContent = day.stops.length ? 'Tap a place to add it, tap again to drop it.' : 'Tap a place on the chart. Tap more to add stops.';
    $('#way').textContent = `${nm(w.sum)}, ${hours(w.time)}`; $('#swim').textContent = left > 0 ? hours(left) : 'None'; $('#hire').textContent = money(w.hire); $('#fuel').textContent = money(w.fuel); $('#total').textContent = `${money(w.hire + w.fuel)} for ${day.days === 1 ? 'the day' : `${day.days} days`}`;
    const tip = $('#tip'); tip.hidden = true; const offer = (text, act) => { tip.hidden = false; tip.textContent = text; tip.onclick = () => { act(); tell(true); }; };
    if (day.days > 1 && w.time < DAY * .5) offer('This fits in one day. Make it one', () => { day.days = 1; });
    else if (left < all * .45 && day.days === 1) { const fast = Y.findIndex(q => q.sleeps >= day.guests && q.knots > y.knots * 1.3 && q.day <= y.day * 2); if (fast >= 0) offer(`${y.name} is slow for this. ${Y[fast].name} does it in ${hours(w.sum / Y[fast].knots)}`, () => { day.yacht = fast; }); else offer('That is a lot of sailing. Take two days', () => { day.days = 2; }); }
    $('#guests').textContent = day.guests; $$('.count button').forEach(b => { b.disabled = b.dataset.d > 0 ? day.guests >= y.sleeps : day.guests <= 1; }); $$('#fleet input').forEach((r, i) => { r.checked = i === day.yacht; }); $('#note').textContent = '';
    draw(go && !calm.matches);
  }
  /* the line draws itself and the yacht goes along it */
  function draw(move) {
    cancelAnimationFrame(raf); const all = plan.legs.flatMap((l, i) => i ? l.slice(1) : l), d = all.length ? 'M' + all.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L') : 'M0 0'; line.setAttribute('d', d); casing.setAttribute('d', d); const len = all.length ? line.getTotalLength() : 0, y = Y[day.yacht]; ship.setAttribute('href', `images/boats/${y.photo}.webp`);
    const put = k => { const p = len ? line.getPointAtLength(len * k) : { x: C.home.at[0], y: C.home.at[1] }; ship.setAttribute('x', p.x - 4.5); ship.setAttribute('y', p.y - 6.6); for (const e of [line, casing]) { e.setAttribute('stroke-dasharray', `${len * k + .001} ${len + 1}`); } }; if (!move || !len) { put(1); return; }
    let t0 = 0; const T = clamp(len * 26, 900, 3200), step = t => { t0 = t0 || t; const k = clamp((t - t0) / T), e = k * k * (3 - 2 * k); put(e); if (k < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
  }

  const fleet = $('#fleet'); Y.forEach((y, i) => { const l = node('label'), r = node('input'), im = new Image(), b = node('b', y.name), t = node('span'); r.type = 'radio'; r.name = 'yacht'; r.value = y.id; im.src = `images/boats/${y.photo}.webp`; im.alt = ''; im.loading = 'lazy'; t.append(b, ` ${money(y.day)}`); l.append(r, im, t); r.addEventListener('change', () => { day.yacht = i; touched = true; day.guests = Math.min(day.guests, y.sleeps); tell(true); }); fleet.append(l); });
  $$('.count button').forEach(b => b.addEventListener('click', () => { day.guests = clamp(day.guests + +b.dataset.d, 1, Y[day.yacht].sleeps); tell(); }));
  addEventListener('yacht', e => { if (!touched) { day.yacht = e.detail; day.guests = Math.min(day.guests, Y[day.yacht].sleeps); tell(); } });
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; $('#date').min = iso(new Date()); $('#date').value = iso(new Date(Date.now() + 21 * 864e5));
  $('#ask').addEventListener('submit', e => {
    e.preventDefault(); const note = $('#note'), y = Y[day.yacht], who = $('#name').value.trim(), date = $('#date'); if (!day.stops.length) { note.textContent = 'Choose at least one stop on the chart first.'; return; } if (!date.value || date.value < date.min) { note.textContent = 'Choose a date from today on.'; date.focus(); return; } if (!who) { note.textContent = 'Add your name so the crew knows who to look for.'; $('#name').focus(); return; }
    const when = new Date(date.value + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), via = day.stops.map(id => C.stops.find(s => s.id === id).name).join(', '), text = `Hello ${C.name}, this is ${who}. Is ${y.name} free on ${when} for ${day.days === 1 ? 'one day' : `${day.days} days`}, ${day.guests} ${day.guests === 1 ? 'guest' : 'guests'}? Stops: ${via}. Total shown: ${money(plan.hire + plan.fuel)}.`;
    if (C.whatsapp) open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); else note.textContent = `${y.name}, ${when}, ${via}. This is a demo, so no request was sent.`;
  });
  tell();
})();
