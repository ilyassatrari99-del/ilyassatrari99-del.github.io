/* Page logic: scroll moves along the wall, the slider moves the light, one box books the car. */
(() => {
  const $ = s => document.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const soft = t => t * t * t * (t * (t * 6 - 15) + 10), calm = matchMedia('(prefers-reduced-motion: reduce)'), CARS = SITE.cars, LAST = CARS.length - 1;
  const cash = n => new Intl.NumberFormat('en-GB', { style: 'currency', currency: SITE.currency, maximumFractionDigits: 0 }).format(n);
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const stage = $('#stage'), hallBox = $('#hall'), view = $('#view'), lamp = $('#lamp'), root = document.documentElement;
  const rgb = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2);
  root.style.setProperty('--cars', CARS.length);

  /* ---------- the hall ---------- */
  let bay = 16, hall = null, W = 1, H = 1, now = -1, raf = 0, last = 0, seat = null, dpr = 1, slow = 0, seen = true;
  const poses = [], P = CARS.map(c => rgb(c.wall)), tint = P.map(p => { const m = Math.max(...p); return p.map(v => v / m * .9 + .1); });
  const cam = { p: 0, x: 0, tx: 0 }, light = { v: 0, to: 0, held: false, t: -1 }, blink = { t: 9 };
  try { hall = new Hall(view, () => wake()); } catch { view.hidden = true; $('#flat').hidden = false; stage.classList.add('nogl'); }

  const span = c => SHELLS[c.id].L / 2 + 1.7;
  /* the resting place of the camera for every car: exactly where the photographer stood, with a lens that fits the screen */
  function layout() {
    const r = stage.getBoundingClientRect(); W = r.width; H = r.height; const wide = W > 820 && W > H; dpr = Math.min(devicePixelRatio || 1, wide ? 1.5 : 2) * (slow ? .7 : 1);
    view.width = Math.round(W * dpr); view.height = Math.round(H * dpr);
    const measure = () => { let reach = 0; CARS.forEach((c, i) => {
      const s = SHELLS[c.id], up = clamp(.75 - s.eye, 0, .15), away = Math.max(1, 4.7 / -s.mid[2]), dist = -s.mid[2] * away, hw = s.w / 2 / s.f / away, hh = s.h / 2 / s.f / away, tx = Math.max(hw / (wide ? .52 : .93), hh / (wide ? .5 : .4) * W / H), ty = tx * H / W;
      const cx = (s.w / 2 - s.cx) / s.f / away, cy = (s.hy - s.h / 2) / s.f / away - (up + s.eye * (1 - 1 / away)) / dist;
      const at = wide ? -.1 : .06, pose = poses[i] = { x: i * bay - s.mid[0] * away, y: s.eye + up, z: dist, tx, sx: -cx / tx, sy: at - cy / ty };
      const back = dist - Hall.WALL, sy = wide ? .57 : .62, ratio = names[i] || 4, w = Math.min(2 * tx * back * (wide ? .74 : .88), 2 * ty * back * (wide ? .25 : .17) / .72 * (names.fill[i] || 1) * ratio * (names.size[i] ? 384 / names.size[i] : 1));
      pose.sign = [pose.x + (0 - pose.sx) * tx * back, pose.y + (sy - pose.sy) * ty * back, w / names.fill[i], w / ratio / names.fill[i]]; const mid = pose.x - i * bay - pose.sx * tx * back; reach = Math.max(reach, Math.abs(mid) + tx * back);
    }); return reach; };
    /* paints are just far enough apart that a resting camera sees one of them */
    bay = measure() * 2 + .4; measure(); scroll(); wake();
  }
  /* names painted on the wall: drawn once on a sheet, one row for each car */
  const names = Object.assign([], { fill: [], size: [] });
  function letters() {
    const w = 2048, h = 384, s = document.createElement('canvas'); s.width = w; s.height = h * CARS.length; const g = s.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, s.height); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = '-8px';
    CARS.forEach((c, i) => { let px = 330; g.font = `700 ${px}px Display, sans-serif`; const m = g.measureText(c.name).width; if (m > w - 40) { px *= (w - 40) / m; g.font = `700 ${px}px Display, sans-serif`; } names.fill[i] = Math.min(m, w - 40) / w; names[i] = w / h; names.size[i] = px; g.fillText(c.name, w / 2, h * i + h / 2 + px * .34); });
    hall.letter(s);
  }
  function scroll() {
    const r = hallBox.getBoundingClientRect(), f = clamp(-r.top / Math.max(1, r.height - H) * LAST, 0, LAST), i = Math.min(Math.floor(f), LAST - 1), t = clamp((f - i - .27) / .46);
    seen = r.bottom > 0; cam.p = calm.matches ? Math.round(f) : i + soft(t); const n = Math.round(cam.p); if (n !== now) arrive(n); stage.style.setProperty('--calm', clamp(1.25 - Math.abs(cam.p - n) * 5).toFixed(2)); wake();
  }
  function arrive(n) {
    now = n; const c = CARS[n]; stage.classList.toggle('dark', !!c.dark);
    stage.style.setProperty('--room', c.dark ? '#33240f' : c.wall); stage.style.setProperty('--on', c.dark ? '#33240f' : '#fff'); stage.style.background = c.wall; $('meta[name=theme-color]').content = c.wall;
    $('#name').textContent = c.name; $('#kind').textContent = c.kind; $('#holds').textContent = `${c.seats} seats, ${c.bags} ${c.bags > 1 ? 'bags' : 'bag'}`; $('#cost').innerHTML = `${cash(c.day)} <small>a day</small>`;
    document.querySelectorAll('#chips button').forEach((b, i) => b.setAttribute('aria-current', i === n));
    if (hall) [n, n + 1, n - 1].forEach(i => CARS[i] && hall.load(CARS[i].id)); else { $('#flat').src = `images/cars/${c.id}.webp`; $('#flat').alt = `${c.name}, ${c.kind.toLowerCase()}`; }
    light.held = false; light.t = calm.matches ? 9 : -.25; if (calm.matches) light.v = light.to = .62; else { light.v = light.to = 0; } blink.t = -.9;
  }
  const point = (f, u, y, v) => [f[0] + u * f[2] + v * f[3], y, f[1] + u * f[3] - v * f[2]];
  function tube(f, a, eye) { /* the arch as a glowing ribbon that always faces the camera */
    const [w, h, s, power] = a, R = .55, path = []; for (let i = 0; i <= 3; i++) path.push([0 + i / 3 * (h - R), -w]); for (let i = 1; i <= 10; i++) { const k = i / 10 * Math.PI / 2; path.push([h - R + Math.sin(k) * R, -w + R - Math.cos(k) * R]); } for (let i = 10; i >= 0; i--) { const k = i / 10 * Math.PI / 2; path.push([h - R + Math.sin(k) * R, w - R + Math.cos(k) * R]); } for (let i = 2; i >= 0; i--) path.push([i / 3 * (h - R), w]);
    const pts = path.map(([y, v]) => point(f, s, y, v)), d = [], B = .2, sides = pts.map((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], t = [q[0] - o[0], q[1] - o[1], q[2] - o[2]], e = [eye[0] - p[0], eye[1] - p[1], eye[2] - p[2]], c = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], l = Math.hypot(...c) || 1; return c.map(k => k / l * B); });
    for (let i = 0; i < pts.length - 1; i++) { const V = (j, k) => [...pts[j].map((p, n) => p + sides[j][n] * k), power, k, 0]; d.push(...V(i, -1), ...V(i + 1, -1), ...V(i, 1), ...V(i, 1), ...V(i + 1, -1), ...V(i + 1, 1)); } return d;
  }
  function flares(i, k, tx) { if (k < .01) return []; const s = SHELLS[CARS[i].id], d = [], S = tx * -s.mid[2] * (W > H ? .16 : .3); for (const l of s.lamp) { const x = i * bay + l[0], z = l[2] + .1, V = (a, b) => [x + a * S, l[1] + b * S, z, k, a, b]; d.push(...V(-1, -1), ...V(1, -1), ...V(-1, 1), ...V(-1, 1), ...V(1, -1), ...V(1, 1)); } return d; }

  function frame(t) {
    raf = 0; const dt = Math.min((t - last) / 1000, .05); last = t; let busy = false; if (!hall || !names.length) return;
    const n = now, e = hall.tex[CARS[n].id], near = Math.abs(cam.p - n);
    if (e && e.ready) { e.show = e.show === undefined ? (calm.matches ? 1 : 0) : Math.min(1, e.show + dt * 3); if (e.show < 1) busy = true;
      if (near < .12 && light.t < 2.4) { light.t += dt; busy = true; if (!light.held) light.to = .06 + .62 * soft(clamp(light.t / 2.4)); }
      if (near < .12 && blink.t < 1.2 && !calm.matches) { blink.t += dt; busy = true; } }
    [n - 1, n + 1].forEach(i => { const q = CARS[i] && hall.tex[CARS[i].id]; if (q && q.ready) q.show = 1; });
    light.v += (light.to - light.v) * (1 - Math.exp(-dt * 9)); if (Math.abs(light.to - light.v) > .0008) busy = true; if (document.activeElement !== lamp || !light.held) lamp.value = light.v * 100;
    cam.x += (cam.tx - cam.x) * (1 - Math.exp(-dt * 5)); if (Math.abs(cam.tx - cam.x) > .001) busy = true;
    const a = Math.min(Math.floor(cam.p), LAST - 1), k = cam.p - a, A = poses[a], B = poses[a + 1] || A, v = {}; for (const q of ['x', 'y', 'z', 'sx', 'sy']) v[q] = mix(A[q], B[q], k); v.tx = Math.exp(mix(Math.log(A.tx), Math.log(B.tx), k)); v.z += Math.sin(k * Math.PI) * 1.2;
    const lean = cam.x * v.z * .035, view4 = [v.x + lean, v.y, v.z, 0], lens = [1 / v.tx, W / H / v.tx, v.sx - -lean / v.z / v.tx, v.sy];
    const make = i => { const s = SHELLS[CARS[i].id], g = clamp(1 - Math.abs(cam.p - i) * 3.2), S = span(CARS[i]); return { id: CARS[i].id, shell: s, frame: [i * bay, 0, Math.cos(s.yaw), Math.sin(s.yaw)], tint: tint[i], show: hall.tex[CARS[i].id]?.show || 0, arch: [s.T / 2 + .75, Math.max(2, 1.75 + s.T * .2), i === n ? mix(-S, S, light.v) : -S, .12 + .88 * (i === n ? g : 0)] }; };
    const own = make(n), cars = [own]; [n - 1, n + 1].forEach(i => { if (CARS[i] && Math.abs(cam.p - i) < 1.35) cars.push(make(i)); });
    const b = blink.t, pulse = q => Math.max(0, 1 - Math.abs(b - q) * 7), flash = Math.min(1, pulse(.18) + pulse(.52));
    hall.draw({ view: view4, lens, bay, frame: own.frame, arch: own.arch, foot: [own.shell.L / 2 + .55, own.shell.T / 2 + .02], paint: P.flat(), sign: poses.flatMap(p => p.sign), mark: CARS.map(c => c.dark ? -1 : .34), cars, tube: tube(own.frame, own.arch, view4), flares: flares(n, flash, v.tx) });
    if (busy) { gauge(dt); wake(); }
  }
  /* a phone that cannot keep up gets fewer pixels, once */
  let beats = 0, late = 0; const gauge = dt => { if (slow || ++beats < 20) return; if (dt > .034) late++; if (beats > 80) { if (late > 30) { slow = 1; layout(); } beats = 20; late = 0; } };
  function wake() { if (!raf && hall && seen && !document.hidden && !seat) { if (performance.now() - last > 100) last = performance.now() - 16; raf = requestAnimationFrame(frame); } }

  /* the light follows the mouse, a sideways finger, or the slider */
  const aim = x => { light.held = true; light.t = 9; light.to = clamp((x / W - .5) / (W > 820 ? .62 : 1) + .5); wake(); };
  stage.addEventListener('pointermove', e => { if (e.target.closest('.card,.buy,.rail,.top')) return; if (e.pointerType === 'mouse') { cam.tx = calm.matches ? 0 : e.clientX / W * 2 - 1; aim(e.clientX); } else if (drag != null) aim(e.clientX); });
  let drag = null; stage.addEventListener('pointerdown', e => { if (e.target.closest('.card,.buy,.rail,.top')) return; drag = e.clientX; });
  ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { drag = null; }));
  lamp.addEventListener('input', () => { light.held = true; light.t = 9; light.to = lamp.value / 100; wake(); });

  const go = i => { const r = hallBox.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - H) * i / LAST, behavior: calm.matches ? 'auto' : 'smooth' }); };
  $('#chips').innerHTML = CARS.map((c, i) => `<li><button type="button" data-i="${i}" aria-label="${esc(c.name)}, ${esc(c.kind.toLowerCase())}"><i style="--c:${c.wall}"></i></button></li>`).join('');
  $('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  addEventListener('scroll', scroll, { passive: true }); let size = 0; addEventListener('resize', () => { cancelAnimationFrame(size); size = requestAnimationFrame(layout); });
  document.addEventListener('visibilitychange', wake);

  /* ---------- inside ---------- */
  const cabin = $('#cabin'), box = $('#seat'), pan = { x: 0, y: 0, tx: 0, ty: 0 }; let rooms = null, spin = 0;
  function look() {
    spin = 0; if (!seat || !rooms) return; const id = seat, pic = `images/seats/${id}.webp`, tex = rooms.get(pic, true), dep = rooms.get(`images/seats/${id}-d.jpg`); pan.x += (pan.tx - pan.x) * .12; pan.y += (pan.ty - pan.y) * .12;
    if (tex && dep) {
      const w = innerWidth, h = innerHeight, r = seats[id] || 1.5, high = .5, wide = high * r, D0 = 1, tan = Math.min(high, wide * h / w) * .86, mx = Math.max(0, wide - tan * w / h), my = Math.max(0, high - tan);
      rooms.start({ x: pan.x * .1, y: pan.y * .06, z: 0 }, tan, -pan.x * mx * .9 / (tan * w / h), -pan.y * my * .9 / tan, [.03, .025, .02]); rooms.photo(0, tex, dep, [0, 0, 0, D0], [wide * 2, high * 2, .4, 0], 1, 1);
    }
    if (Math.abs(pan.tx - pan.x) + Math.abs(pan.ty - pan.y) > .002) turn();
  }
  const seats = {}, turn = () => { if (!spin && seat) spin = requestAnimationFrame(look); };
  const early = id => { if (!seats[id]) { const i = new Image(); i.onload = () => { seats[id] = i.naturalWidth / i.naturalHeight; turn(); }; i.src = `images/seats/${id}.webp`; } };
  const fit = () => { if (!seat) return; const d = Math.min(devicePixelRatio || 1, 2); box.width = innerWidth * d; box.height = innerHeight * d; turn(); };
  function enter() {
    const c = CARS[now]; early(c.id); if (hall && !rooms) try { rooms = new Depth(box, turn); } catch { /* flat picture instead */ }
    seat = c.id; if (!rooms) { box.hidden = true; $('#seatflat').hidden = false; $('#seatflat').src = `images/seats/${c.id}.webp`; }
    cabin.hidden = false; root.style.overflow = 'hidden'; $('#seatname').textContent = `${c.name}. Drag to look around.`; pan.x = calm.matches ? 0 : -.9; pan.y = 0; pan.tx = pan.ty = 0; document.querySelectorAll('main,footer').forEach(m => { m.inert = true; }); if (rooms) fit(); $('#out').focus({ preventScroll: true });
  }
  function leave() { if (!seat) return; seat = null; cabin.hidden = true; root.style.overflow = ''; document.querySelectorAll('main,footer').forEach(m => { m.inert = false; }); $('#sit').focus({ preventScroll: true }); wake(); }
  $('#sit').addEventListener('click', enter); $('#sit').addEventListener('pointerenter', () => early(CARS[now].id)); $('#out').addEventListener('click', leave);
  let grab = null; cabin.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; grab = [e.clientX, e.clientY, pan.tx, pan.ty]; });
  cabin.addEventListener('pointermove', e => { if (!rooms) return; if (grab) { pan.tx = clamp(grab[2] - (e.clientX - grab[0]) / innerWidth * 2.4, -1, 1); pan.ty = clamp(grab[3] + (e.clientY - grab[1]) / innerHeight * 2.4, -1, 1); turn(); } });
  ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { grab = null; })); addEventListener('resize', fit);
  addEventListener('keydown', e => { if (!seat) return; if (e.key === 'Escape') leave(); const d = { ArrowLeft: [-.3, 0], ArrowRight: [.3, 0], ArrowUp: [0, .3], ArrowDown: [0, -.3] }[e.key]; if (d) { pan.tx = clamp(pan.tx + d[0], -1, 1); pan.ty = clamp(pan.ty + d[1], -1, 1); turn(); } });

  /* ---------- prices and booking ---------- */
  $('#lead').textContent = SITE.longer.slice().reverse().map(([d, o], i) => `${i ? 'from' : 'From'} ${d} days you pay ${o * 100}% less`).join(', ') + '.';
  $('#included').textContent = `Insurance, delivery in town and ${SITE.kmPerDay} km a day.`;
  $('#rows').innerHTML = CARS.map((c, i) => `<li><button type="button" data-i="${i}" style="--c:${c.wall};--t:${c.dark ? '#33240f' : '#fff'}"><img src="images/cars/${c.id}.webp" width="${SHELLS[c.id].w}" height="${SHELLS[c.id].h}" loading="lazy" alt=""><b>${esc(c.name)}</b><span class="k">${esc(c.kind)}</span><span class="p">${cash(c.day)}</span><span class="go">Book</span></button></li>`).join('');
  $('#rows').addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(+b.dataset.i); });

  const form = $('#form'), order = { car: 0, days: 3 }, iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, nice = d => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }).format(d);
  $('#paints').innerHTML = CARS.map((c, i) => `<label><input type="radio" name="car" value="${i}" aria-label="${esc(c.name)}"><i style="--c:${c.wall}"></i></label>`).join('');
  $('#where').innerHTML = SITE.places.map((p, i) => `<label><input type="radio" name="where" value="${esc(p)}"${i ? '' : ' checked'}><span>${esc(p)}</span></label>`).join('');
  const price = () => { const c = CARS[order.car], off = (SITE.longer.find(([d]) => order.days >= d) || [0, 0])[1]; return { off, sum: Math.round(c.day * order.days * (1 - off)) }; };
  const dates = () => { const [y, m, d] = $('#from').value.split('-').map(Number), a = new Date(y, m - 1, d), b = new Date(y, m - 1, d + order.days); return [a, b]; };
  function tally() {
    const c = CARS[order.car], { off, sum } = price(); $('#form-title').textContent = `Book ${c.name}`; $('#days').textContent = order.days; $('#total').textContent = cash(sum); const back = $('#from').value ? `Back on ${nice(dates()[1])}` : '';
    $('#how').textContent = [off ? `${off * 100}% off included` : '', back].filter(Boolean).join('. '); $('#less').disabled = order.days < 2; $('#more').disabled = order.days >= SITE.maxDays; const n = $('#note'); n.textContent = ''; n.className = 'note';
  }
  function open(i) { order.car = i; const t = new Date(); $('#from').min = iso(t); if (!$('#from').value) { t.setDate(t.getDate() + 1); $('#from').value = iso(t); } $('#paints').querySelectorAll('input')[i].checked = true; tally(); form.showModal(); }
  $('#book').addEventListener('click', () => open(now)); $('#close').addEventListener('click', () => form.close()); form.addEventListener('click', e => { if (e.target === form) form.close(); });
  $('#paints').addEventListener('change', e => { order.car = +e.target.value; tally(); }); $('#from').addEventListener('change', tally);
  $('#less').addEventListener('click', () => { order.days = Math.max(1, order.days - 1); tally(); }); $('#more').addEventListener('click', () => { order.days = Math.min(SITE.maxDays, order.days + 1); tally(); });
  $('#ask').addEventListener('submit', e => {
    e.preventDefault(); const n = $('#note'), from = $('#from'), who = $('#who'), old = !from.value || from.value < iso(new Date()), blank = !who.value.trim(); from.setAttribute('aria-invalid', old); who.setAttribute('aria-invalid', blank);
    if (old || blank) { n.className = 'note bad'; n.textContent = old ? 'Pick a first day from today on.' : 'Add your name so we know who to answer.'; (old ? from : who).focus(); return; }
    const [a, b] = dates(), c = CARS[order.car], text = `Hello ${SITE.name}, I would like to book ${c.name} (${c.kind.toLowerCase()}) for ${order.days} ${order.days > 1 ? 'days' : 'day'}, ${nice(a)} to ${nice(b)}. Handover: ${$('#where input:checked').value.toLowerCase()}. Price shown: ${cash(price().sum)}. ${who.value.trim()}`;
    n.className = 'note'; if (SITE.whatsapp) { window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); n.textContent = 'WhatsApp is open with your request. Press send there.'; } else n.textContent = `Example site, nothing was sent. The company would receive:\n${text}`;
    n.scrollIntoView({ block: 'nearest' });
  });

  /* ---------- start ---------- */
  if (!hall) { H = stage.clientHeight; scroll(); } else { hall.load(CARS[0].id); (document.fonts ? Promise.race([document.fonts.load('700 100px Display'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).catch(() => {}).then(() => { letters(); layout(); }); arrive(0); }
  window.HALL_TEST = { light, cam, blink, go, draw: () => frame(performance.now()) };
})();
