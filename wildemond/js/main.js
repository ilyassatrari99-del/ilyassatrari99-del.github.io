(() => {
  const { $, $$, clamp, money, Bag, calm } = Kit;
  const bag = new Bag(), S = SITE.stems, V = SITE.vases, RAD = Math.PI / 180;
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const image = (src, cls) => { const i = new Image(); i.src = src; i.alt = ''; if (cls) i.className = cls; i.draggable = false; return i; };
  const flower = id => `images/stems/${id}.webp`, vase = (id, front) => `images/vases/${id}${front ? '-front' : ''}.webp`;
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* ---------- a scene: vase, stems standing in its mouth, front of the vase over them ---------- */
  class Scene {
    constructor(box) {
      this.box = box; box.classList.add('scene'); this.foot = node('i', 'foot'); this.back = image('', 'pot'); this.front = image('', 'pot'); this.stems = [];
      box.append(this.foot, this.back, this.front);
    }
    pot(id) { this.vase = id; this.back.src = vase(id); this.front.src = vase(id, true); }
    /* w: vase width in px, x: middle of the scene, y: floor */
    size(w, x, y) {
      const [pw, ph, mx, my, rx, ry] = V[this.vase].photo, k = w / pw; this.w = w; this.x = x; this.y = y; this.k = k; this.h = ph * k; this.rx = rx * k;
      this.mouth = { x, y: y - this.h + my * k, d: (ry + 60) * k + w * .05 };
      for (const i of [this.back, this.front]) { i.style.width = `${w}px`; i.style.height = `${ph * k}px`; }
      this.foot.style.width = `${w * 1.3}px`; this.foot.style.height = `${w * .16}px`; this.vaseAt(0); this.stems.forEach(s => this.fit(s));
    }
    vaseAt(up) { const t = `translate3d(${this.x - V[this.vase].photo[2] * this.k}px,${this.y - this.h + up}px,0)`; this.back.style.transform = this.front.style.transform = t; this.foot.style.transform = `translate3d(${this.x - this.w * .65}px,${this.y - this.w * .09 + up}px,0)`; this.up = up; }
    fit(s) {
      const [pw, ph, fx, fy, hx, hy] = S[s.id].photo, reach = Math.hypot(hx - fx, hy - fy), k = S[s.id].tall * s.long * this.w / reach;
      s.k = k; s.bend = Math.atan2(hx - fx, fy - hy) / RAD; s.reach = reach * k;
      s.img.style.width = `${pw * k}px`; s.img.style.height = `${ph * k}px`; s.img.style.transformOrigin = `${fx * k}px ${fy * k}px`;
    }
    add(id, lean, long, front = true) {
      const s = { id, lean, long, now: lean, v: 0, drop: 1, img: image(flower(id), 'stem') };
      if (front) { this.box.insertBefore(s.img, this.front); this.stems.push(s); } else { this.box.insertBefore(s.img, this.back.nextSibling); this.stems.unshift(s); }
      if (this.w) this.fit(s); return s;
    }
    remove(s) { s.img.remove(); this.stems.splice(this.stems.indexOf(s), 1); }
    clear() { this.stems.slice().forEach(s => this.remove(s)); }
    foothold(s) { return { x: this.mouth.x + clamp(s.now / 45, -1, 1) * this.rx * .42, y: this.mouth.y + this.mouth.d }; }
    head(s) { const f = this.foothold(s), a = s.now * RAD; return { x: f.x + Math.sin(a) * s.reach, y: f.y - Math.cos(a) * s.reach }; }
    /* t: 0 far above the vase, 1 in place */
    draw(s, t = 1) {
      const f = this.foothold(s), [, , fx, fy] = S[s.id].photo, e = ease(t), off = (1 - e), y = f.y - off * (this.y + s.reach * .4) + (this.up || 0), x = f.x + off * s.now * 5;
      s.img.style.transform = `translate3d(${x - fx * s.k}px,${y - fy * s.k}px,0) rotate(${s.now - s.bend + off * (s.now > 0 ? 70 : -70)}deg)`;
    }
    drawAll() { this.stems.forEach(s => this.draw(s)); }
  }

  /* ---------- the opening: flying through flowers ---------- */
  const walk = $('.walk'), room = $('.room'), title = $('#title'), lead = $('#lead'), table = $('#table'), nav = $('.nav');
  /* flower, x and y from the middle (parts of the screen), depth, turn */
  const FIELD = [['rose-cabbage', -.44, .3, -1500, -18], ['protea', .4, .38, 60, 14], ['gerbera-yellow', .33, -.42, -480, 30], ['tulip-lilac', -.2, -.4, -800, -24], ['poppy', .02, .42, -300, 10], ['gerbera-pink', -.52, -.12, -1300, -30], ['rose', .56, .08, -1700, 24], ['spider', -.12, .12, -2300, -12],
    ['craspedia', .22, -.12, -2700, 12], ['rain-lily', -.38, .26, -3000, -26], ['rose-yellow', .34, .22, -3400, 16], ['gerbera-white', -.1, -.24, -3900, -8], ['eucalyptus', -.5, 0, -4200, -20], ['tulip-pink', .2, .18, -4600, 14], ['protea', -.3, .3, -4900, -12], ['rose', .02, -.14, -5200, 6], ['gypsophila', .4, -.16, -5400, 20]];
  const FAR = 6300, LENS = 1000;
  const field = FIELD.map(([id, x, y, z, r]) => { const el = image(flower(id)), [w, h] = S[id].photo; $('#field').append(el); return { el, x, y, z, r, w, h }; }).sort((a, b) => a.z - b.z);
  field.forEach(f => $('#field').append(f.el));

  const scene = new Scene(table); let W, H, p = 0, last = 0, running = false, touched = false;
  scene.pot(SITE.bunches[0].vase); SITE.bunches[0].stems.forEach(s => scene.add(...s));

  function measure() {
    W = innerWidth; H = room.clientHeight; const slim = W <= 1100 || W / H <= 1, shelf = $('#shelf').offsetHeight, low = slim ? shelf + $('.pay').offsetHeight + 34 : shelf + 26, high = slim ? (W < 480 ? 168 : 136) : 64;
    const w = Math.min((H - low - high) / (slim ? 2.6 : 2.35), W * (slim ? .43 : .22)); scene.size(w, W / 2, H - low); wake();
  }
  const spot = () => clamp(-walk.getBoundingClientRect().top / (walk.offsetHeight - innerHeight));
  function wake() { if (!running) { running = true; last = 0; requestAnimationFrame(tick); } }

  function tick(now) {
    const dt = last ? Math.min(.04, (now - last) / 1000) : .016; last = now; const still = calm.matches, goal = still ? (spot() > .3 ? 1 : 0) : spot(), d = goal - p; let busy = false;
    p = still || Math.abs(d) < .0003 ? goal : p + d * (1 - Math.exp(-dt / .12)); if (p !== goal) busy = true;
    const fly = clamp(p / .55), cam = fly * fly * (3 - 2 * fly) * FAR * .55 + fly * FAR * .45;
    /* flowers in the air */
    for (const f of field) {
      const z = f.z + cam, s = LENS / (LENS - Math.min(z, 960)), show = clamp((z + 3300) / 1500) * clamp((820 - z) / 330) * (1 - clamp((fly - .93) / .07));
      f.el.style.opacity = show.toFixed(3); f.el.style.visibility = show > .004 ? 'visible' : 'hidden'; if (show <= .004) continue;
      f.el.style.transform = `translate(-50%,-50%) translate3d(${(f.x * W * s).toFixed(1)}px,${(f.y * H * s * (H > W ? .62 : 1)).toFixed(1)}px,0) rotate(${(f.r + z * .006).toFixed(2)}deg) scale(${s.toFixed(4)})`; f.el.style.zIndex = z > -420 ? 2 : 0;
    }
    const tz = Math.min(940, -420 + cam), ts = LENS / (LENS - tz) * (LENS + 420) / LENS, to = clamp((600 - tz) / 500); title.style.transform = `scale(${ts.toFixed(4)})`; title.style.opacity = to; title.style.visibility = to ? 'visible' : 'hidden'; lead.style.opacity = clamp(1 - p * 22); lead.style.visibility = p > .05 ? 'hidden' : 'visible';

    /* the vase comes up, the stems drop in one after the other */
    const q = clamp((p - .46) / .47), rise = 1 - ease(clamp(q / .3)), n = scene.stems.length; table.style.visibility = q > 0 ? 'visible' : 'hidden'; scene.vaseAt(rise * H * .9);
    scene.stems.forEach((s, i) => {
      if (s !== held) { s.v += (-(s.now - s.lean) * 90 - s.v * 7) * dt; s.now += s.v * dt; if (still || (Math.abs(s.now - s.lean) < .02 && Math.abs(s.v) < .1)) { s.now = s.lean; s.v = 0; } else busy = true; }
      if (s.drop < 1) { s.drop = still ? 1 : Math.min(1, s.drop + dt / .55); busy = busy || s.drop < 1; if (s.drop === 1) jostle(s); }
      const at = .1 + i / Math.max(1, n) * .62; scene.draw(s, Math.min(s.drop, clamp((q - at) / .25)));
    });
    room.classList.toggle('is-set', q > .97); nav.style.color = $('#bunches').getBoundingClientRect().top < 40 ? ($('footer').getBoundingClientRect().top < 40 ? '#ffe9c9' : '#123a2c') : '';
    if (busy || held) requestAnimationFrame(tick); else running = false;
  }
  const jostle = from => { if (!calm.matches) scene.stems.forEach(s => { if (s !== from) s.v += Math.sign(s.lean - from.lean || 1) * 26 / (1 + Math.abs(s.lean - from.lean) / 14); }); };

  /* ---------- arranging ---------- */
  let held = null, grab = null; const LEANS = [2, -16, 18, -30, 31, -8, 11, -40, 40, -23, 24, -3, 6, -35, 35, -12, 14, 0];
  /* a new stem goes where there is most room */
  function free() { let best = 0, gap = -1; for (const a of LEANS) { const g = Math.min(...scene.stems.map(s => Math.abs(s.lean - a)), 60); if (g > gap + .5) { gap = g; best = a; } } return best; }
  function put(id) {
    if (scene.stems.length >= SITE.most) return; const lean = free() + (scene.stems.length % 3 - 1) * 1.5, s = scene.add(id, lean, 1.04 - Math.abs(lean) / 190 - (S[id].back ? 0 : scene.stems.length % 4 * .06), !S[id].back);
    s.drop = 0; touched = true; tell(); wake();
  }
  function pull(s) { scene.remove(s); jostle(s); touched = true; tell(); wake(); }
  const nearest = e => { const b = table.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let hit = null, far = scene.w * .36; for (const s of scene.stems) { const h = scene.head(s), d = Math.hypot(h.x - x, h.y - y) - scene.stems.indexOf(s) * .5; if (d < far) { far = d; hit = s; } } return hit; };
  table.addEventListener('pointerdown', e => { if (e.button) return; const s = nearest(e); if (!s) return; grab = { s, x: e.clientX, y: e.clientY, id: e.pointerId }; });
  addEventListener('pointermove', e => {
    if (!grab || e.pointerId !== grab.id) return; if (!held && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 6) return;
    if (!held) { held = grab.s; table.classList.add('is-held'); try { table.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } }
    const b = table.getBoundingClientRect(), x = e.clientX - b.left - scene.mouth.x, y = scene.mouth.y + scene.mouth.d - (e.clientY - b.top), before = held.now, most = held.long * S[held.id].tall;
    held.lean = held.now = clamp(Math.atan2(x, Math.max(y, 20)) / RAD, -52, 52); held.v = (held.now - before) * 9;
    held.long = clamp(held.long * (Math.hypot(x, y) / held.reach), .72, 1.3); if (Math.abs(held.long * S[held.id].tall - most) > .001) scene.fit(held); touched = true; wake();
  });
  const drop = e => { if (!grab) return; const s = grab.s; grab = null; if (held) { held = null; table.classList.remove('is-held'); jostle(s); wake(); } else if (e.type === 'pointerup' && room.classList.contains('is-set')) pull(s); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  Object.entries(S).forEach(([id, f]) => {
    const li = node('li'), add = node('button', 'add'), less = node('button', 'less'), img = image(flower(id)); add.type = less.type = 'button'; add.dataset.id = less.dataset.id = id; const [w, h, , , hx, hy] = f.photo; img.style.setProperty('--o', `${clamp((hx - w * .1) / w * 100 - 0, 0, 100)}% 0`); if (w / h > .95) img.style.objectFit = 'contain';
    add.append(img, node('span', '', f.name), node('small', '', money(f.price))); less.append(node('span')); less.hidden = true; add.addEventListener('click', () => put(id));
    less.addEventListener('click', () => { const s = scene.stems.filter(x => x.id === id).pop(); if (s) pull(s); }); li.append(add, less); $('#shelf').append(li);
  });
  Object.entries(V).forEach(([id, v]) => { const b = node('button'); b.type = 'button'; b.dataset.id = id; b.setAttribute('aria-label', `${v.name}, ${money(v.price)}`); b.append(image(vase(id))); b.addEventListener('click', () => { scene.pot(id); scene.size(scene.w, scene.x, scene.y); jostle({ lean: 0 }); touched = true; tell(); wake(); }); $('#pots').append(b); });

  const price = (vaseId, ids) => V[vaseId].price + ids.reduce((n, id) => n + S[id].price, 0);
  const recipe = ids => Object.entries(ids.reduce((o, id) => ({ ...o, [id]: (o[id] || 0) + 1 }), {})).map(([id, n]) => (n > 1 ? `${n} × ` : '') + S[id].name.toLowerCase()).join(', ');
  function tell() {
    const ids = scene.stems.map(s => s.id), n = ids.length;
    $$('.less').forEach(b => { const c = ids.filter(i => i === b.dataset.id).length; b.hidden = !c; b.firstChild.textContent = `− ${c}`; b.setAttribute('aria-label', `Take out one ${S[b.dataset.id].name}, ${c} in the vase`); });
    $$('.add').forEach(b => { b.disabled = n >= SITE.most; }); $$('#pots button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === scene.vase));
    $('#sum').textContent = n >= SITE.most ? `${n} stems. That’s all the ${V[scene.vase].name.toLowerCase()} can hold.` : n ? `${n} ${n === 1 ? 'stem' : 'stems'} in the ${V[scene.vase].name.toLowerCase()}.` : 'An empty vase. Pick a stem below.';
    $('#buy').textContent = `Add to bag, ${money(price(scene.vase, ids))}`;
  }
  $('#buy').addEventListener('click', () => {
    const ids = scene.stems.map(s => s.id), note = $('#card').value.trim(), detail = `${V[scene.vase].name}${ids.length ? ` with ${recipe(ids)}` : ''}${note ? `. Card: “${note}”` : ''}`;
    bag.add({ id: detail, name: ids.length ? 'Your bouquet' : V[scene.vase].name, detail, price: price(scene.vase, ids), image: ids.length ? flower(ids[ids.length - 1]) : vase(scene.vase) });
  });

  /* ---------- ready-made ---------- */
  const toTable = () => scrollTo({ top: walk.offsetTop + walk.offsetHeight - innerHeight - 2, behavior: calm.matches ? 'auto' : 'smooth' });
  const trio = SITE.bunches.map(b => {
    const el = node('button', 'bunch'), box = node('span'), t = node('span'); el.type = 'button'; const sc = new Scene(box); sc.pot(b.vase); b.stems.forEach(s => sc.add(...s));
    t.append(node('span', 'name', b.name), node('span', '', `${b.stems.length} stems, ${money(price(b.vase, b.stems.map(s => s[0])))}`)); el.append(box, t); $('#trio').append(el);
    el.addEventListener('click', () => { scene.clear(); scene.pot(b.vase); b.stems.forEach((s, i) => { scene.add(...s).drop = -.6 - i * .16; }); scene.size(scene.w, scene.x, scene.y); tell(); toTable(); wake(); });
    return { el, sc };
  });
  function hang() { trio.forEach(({ el, sc }) => { const w = el.clientWidth, h = el.clientHeight; sc.size(Math.min(w * .42, (h - 130) / 2.45), w / 2, h - 118); sc.drawAll(); }); }

  $$('[data-to-table]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toTable(); }));
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { measure(); hang(); });
  tell(); measure(); hang(); document.fonts.ready.then(() => { measure(); hang(); });
})();
