(() => {
  const { $, $$, clamp, money, Bag, calm } = Kit;
  const bag = new Bag(), M = SITE.models, P = SITE.photo, pic = id => `images/bags/${id}.webp`, cast = id => `images/shade/${id}.webp`;
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const image = (src, cls, alt = '') => { const i = new Image(); i.src = src; i.alt = alt; if (cls) i.className = cls; i.draggable = false; return i; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => `rgb(${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t)).join()})`;

  /* ---------- the rail: real photographs on pegs, each one a small pendulum ---------- */
  const walk = $('#rail'), room = $('.room'), hang = $('#hang'), door = $('#door'), nav = $('.nav');
  const rail = SITE.bags.filter(b => !b.shoulder).map((b, i) => {
    const m = M[b.model], [w, h, px, py] = P[b.photos[0]], li = node('li'), btn = node('button'), sw = node('span', 'swing'), tag = node('p', 'tag');
    btn.type = 'button'; btn.setAttribute('aria-label', `${m.name} in ${b.colour}, ${money(m.price)}`);
    sw.style.setProperty('--r', w / h); sw.append(image(cast(b.photos[0]), 'cast'), image(pic(b.photos[0]), 'pic')); sw.style.transformOrigin = `${px / w * 100}% ${py / h * 100}%`;
    tag.append(node('span', 'name', m.name), node('span', '', `${b.colour}, ${money(m.price)}`)); tag.setAttribute('aria-hidden', 'true');
    btn.append(sw); li.append(btn, node('i', 'hook'), tag); hang.append(li);
    const o = { ...b, m, w, h, px, py, li, btn, sw, slot: i, y: 0, on: true, a: 0, v: 0 };
    btn.addEventListener('click', () => { if (!dragged) show(b.id); });
    btn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !calm.matches) { o.v += (e.movementX >= 0 ? 1 : -1) * .9; wake(); } });
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) go(o.at); });
    return o;
  });
  walk.style.setProperty('--n', rail.length);

  let lean = 0, glide = 1, W, H, D, zoomLen, runLen, x = 0, vx = 0, running = false, last = 0, dragged = false, entered = false;
  function measure() {
    W = innerWidth; H = room.clientHeight; const tag = $('.tag'), bh = tag.offsetTop - parseFloat(getComputedStyle(tag).marginTop);
    D = Math.min(W * (W / H < .8 ? .92 : .4), bh * 1.24); zoomLen = innerHeight * 1.2; runLen = walk.offsetHeight - innerHeight - zoomLen;
    for (const o of rail) {
      const k = Math.min(bh / o.h, D * .93 / o.w); o.btn.style.cssText = `width:${o.w * k}px;height:${o.h * k}px;left:${-o.px * k}px;top:${-o.py * k + 2}px`;
    }
    sizeDoor();
  }
  const order = () => { let n = 0; for (const o of rail) if (o.on) o.at = n++; return n; };
  let count = order();
  const spot = () => { const p = -walk.getBoundingClientRect().top; return { zoom: clamp(p / zoomLen), run: clamp((p - zoomLen) / runLen) }; };
  const go = i => scrollTo({ top: walk.offsetTop + zoomLen + runLen * (count > 1 ? i / (count - 1) : 0) + 1, behavior: calm.matches ? 'auto' : 'smooth' });

  function wake() { if (!running) { running = true; last = 0; requestAnimationFrame(tick); } }
  function tick(now) {
    const dt = last ? Math.min(.04, (now - last) / 1000) : .016; last = now;
    const was = glide, s = spot(), goal = s.run * (count - 1), before = x, still = calm.matches; let busy = false;
    x = still || Math.abs(goal - x) < .0005 ? goal : x + (goal - x) * (1 - Math.exp(-dt / .11));
    const nv = (x - before) / dt, push = still ? 0 : clamp((nv - vx) * .55, -7, 7); vx = nv; if (x !== goal) busy = true;
    if (s.zoom >= 1 && !entered) { entered = true; if (!still) rail.forEach((o, i) => { o.v += .8 - i * .12; }); } else if (s.zoom < .6) entered = false;

    for (const o of rail) {
      if (o.on) { const d = o.at - o.slot; o.slot = still || Math.abs(d) < .001 ? o.at : o.slot + d * (1 - Math.exp(-dt / .16)); if (d) busy = true; }
      const up = o.on ? 0 : 1, dy = up - o.y; o.y = still || Math.abs(dy) < .002 ? up : o.y + dy * (1 - Math.exp(-dt / .14)); if (o.y !== up) busy = true;
      o.v += (-30 * o.a - 1.5 * o.v) * dt + push * .16; o.a = clamp(o.a + o.v * dt, -.5, .5);
      if (still || (Math.abs(o.a) < .0006 && Math.abs(o.v) < .004)) o.a = o.v = 0; else busy = true;
      const px = W / 2 + (o.slot - x) * D + lean * (1 - glide), off = px < -D * 1.2 || px > W + D * 1.2 || o.y > .985;
      o.li.style.visibility = off ? 'hidden' : 'visible'; if (off) continue;
      o.li.style.transform = `translate3d(${px.toFixed(1)}px,${(-o.y * H * .95).toFixed(1)}px,0)`; o.sw.style.transform = `rotate(${o.a.toFixed(4)}rad)`;
    }
    paint(s); drawDoor(s.zoom); if (glide !== was) busy = true;
    if (busy) requestAnimationFrame(tick); else { running = false; vx = 0; }
  }

  /* the room takes the colour of the bag in front of you */
  function paint(s) {
    const live = rail.filter(o => o.on), i = clamp(Math.floor(x), 0, live.length - 1), a = live[i], b = live[Math.min(i + 1, live.length - 1)], f = x - i, t = clamp((f - .28) / .44);
    room.style.setProperty('--ground', mix(a.wall, b.wall, t)); room.style.setProperty('--ink', t < .5 ? a.ink : b.ink);
    const end = $('#shoulder').getBoundingClientRect().top < 40, foot = $('footer').getBoundingClientRect().top < 40;
    nav.classList.toggle('is-past', end); const first = $('.block', $('#blocks')); $('.mark', nav).style.color = end && !foot && blockInk() && W >= 761 ? first.style.getPropertyValue('--i') : '';
    nav.style.setProperty('--nav', foot ? '#ffd3cd' : end ? (blockInk() || '#4a0717') : s.zoom < .42 ? '#ffd3cd' : t < .5 ? a.ink : b.ink);
  }
  const blockInk = () => { const r = $('#blocks').getBoundingClientRect(); if (r.top > 40) return null; const c = [...$('#blocks').children].filter(e => { const q = e.getBoundingClientRect(); return q.top < 40 && q.bottom > 40; }).pop(); return c && c.dataset.ink; };

  /* pull the rail sideways: the page scrolls with your hand */
  let grab = null;
  room.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.fit')) return; grab = { x: e.clientX, id: e.pointerId }; dragged = false; });
  addEventListener('pointermove', e => {
    if (!grab || e.pointerId !== grab.id) return; const d = e.clientX - grab.x;
    if (!dragged && Math.abs(d) < 7) return; dragged = true; room.classList.add('is-held'); grab.x = e.clientX;
    scrollBy({ top: -d / D * runLen / Math.max(1, count - 1), behavior: 'instant' });
  });
  const letGo = () => { grab = null; room.classList.remove('is-held'); setTimeout(() => { dragged = false; }, 0); };
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);

  /* ---------- does it fit? ---------- */
  const need = new Set(), line = $('#fit-line');
  SITE.carry.forEach(c => {
    const b = node('button', 'chip', c.name); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => { need.has(c.id) ? need.delete(c.id) : need.add(c.id); b.setAttribute('aria-pressed', need.has(c.id)); sift(); }); $('#carry').append(b);
  });
  $('#fit').addEventListener('submit', e => e.preventDefault());
  function sift() {
    const here = rail.filter(o => o.on)[Math.round(x)];
    for (const o of rail) { o.on = [...need].every(n => o.m.fits.includes(n)); o.btn.tabIndex = o.on ? 0 : -1; }
    count = order(); const was = x, keep = here && here.on ? here.at : clamp(Math.round(x), 0, count - 1);
    if (scrollY > walk.offsetTop + zoomLen * .98) scrollTo({ top: walk.offsetTop + zoomLen + runLen * (count > 1 ? keep / (count - 1) : 0) + 1, behavior: 'instant' });
    /* keep the picture still while the numbers change under it */
    if (here && here.on) { const shift = keep - Math.round(was); x = was + shift; rail.forEach(o => { o.slot += shift; }); }
    if (!calm.matches) rail.forEach((o, i) => { if (o.on) o.v += (i % 2 ? 1 : -1) * .7; });
    line.textContent = !need.size ? '' : count === rail.length ? 'All of them manage that.' : count === 1 ? 'One bag takes all that.' : `${count} of ${rail.length} bags take that.`; wake();
  }

  /* ---------- the opening: a real bag, and a real gap under its handle ---------- */
  const cv = $('canvas', door), g = cv.getContext('2d'), G = SITE.door, hero = image(pic(G.photo)), note = $('p', door), gap = new Path2D();
  for (let i = 0; i < G.gap.length; i += 2) gap[i ? 'lineTo' : 'moveTo'](G.gap[i], G.gap[i + 1]); gap.closePath();
  let R = 1, fontReady = false;
  function sizeDoor() { R = Math.min(devicePixelRatio || 1, 1.75); cv.width = Math.round(W * R); cv.height = Math.round(H * R); }
  hero.onload = () => wake(); document.fonts.load('80px Chonburi', 'Odalie').then(() => { fontReady = true; wake(); });
  const wide = t => { g.setTransform(1, 0, 0, 1, 0, 0); g.font = '100px Chonburi'; return g.measureText(t).width; };
  function drawDoor(z) {
    const open = z >= 1; door.style.visibility = open ? 'hidden' : 'visible'; if (open || !hero.naturalWidth) return;
    const [pw, ph] = P[G.photo], tall = W / H < .8, k = tall ? Math.min(W * .84 / pw, H * .56 / ph) : Math.min(H * .83 / ph, W * .46 / pw), [cx, cy] = G.centre;
    const S = 1.12 * Math.max(W / ((tall ? 185 : 255) * k), H / ((tall ? 330 : 160) * k)), e = calm.matches ? (z > .5 ? 1 : 0) : z * z * (3 - 2 * z), s = Math.pow(S, e);
    if (calm.matches && e) { door.style.visibility = 'hidden'; return; }
    const f = tall ? 0 : Math.min(100 * (W / 2 - 232 * k - W * .012) / 191, H * .46);
    glide = clamp(e * 2.2); lean = tall ? 0 : (wide('Oda') - wide('lie')) / 200 * f;
    const bx = (W - pw * k) / 2 + lean, by = tall ? H * .27 : H * .985 - ph * k, ax = bx + cx * k, ay = by + cy * k, q = glide, tx = ax + (W / 2 - ax) * q, ty = ay + (H / 2 - ay) * q;
    const T = (x0, y0, sc) => g.setTransform(R * sc, 0, 0, R * sc, R * x0, R * y0);
    T(0, 0, 1); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#d8341c'; g.fillRect(0, 0, W, H);
    /* the name stands behind the handles and grows a little slower than the bag */
    if (fontReady) {
      const sw = Math.pow(s, .8); T(tx, ty, sw); g.translate(-ax, -ay); g.fillStyle = '#ffd3cd'; g.textBaseline = 'alphabetic';
      if (tall) { g.font = '100px Chonburi'; const f = 100 * W * .93 / g.measureText('Odalie').width; g.font = `${f}px Chonburi`; g.textAlign = 'center'; g.fillText('Odalie', W / 2, H * .235); }
      else { g.font = `${f}px Chonburi`; const y = by + 372 * k, mid = W / 2 + lean; g.textAlign = 'right'; g.fillText('Oda', mid - 232 * k, y); g.textAlign = 'left'; g.fillText('lie', mid + 232 * k, y); }
    }
    const kk = k * s; T(tx, ty, kk); g.translate(-cx, -cy);
    /* soft contact shadow */
    g.save(); g.translate(pw / 2, ph - 12); g.scale(1, .07); const sh = g.createRadialGradient(0, 0, 40, 0, 0, 640); sh.addColorStop(0, 'rgba(60,0,0,.6)'); sh.addColorStop(1, 'rgba(60,0,0,0)'); g.fillStyle = sh; g.fillRect(-700, -700, 1400, 1400); g.restore();
    g.globalCompositeOperation = 'destination-out'; g.fill(gap); g.lineWidth = 12; g.lineJoin = 'round'; g.stroke(gap); g.globalCompositeOperation = 'source-over';
    g.imageSmoothingQuality = 'high'; g.drawImage(hero, 0, 0, pw, ph);
    note.style.opacity = clamp(1 - z * 6);
  }

  /* ---------- one bag, close up ---------- */
  const view = $('#view'), look = $('#look'), big = $('#pic'), shade = $('.cast', look), loupe = $('.loupe'); let now, photo;
  function show(id) {
    now = SITE.bags.find(b => b.id === id); const m = M[now.model], same = SITE.bags.filter(b => b.model === now.model);
    view.style.setProperty('--under', now.wall); view.style.setProperty('--on', now.ink);
    $('#view-h').textContent = m.name; $('#view-line').textContent = m.line; $('#size').textContent = `${m.w} × ${m.h} × ${m.d} cm`;
    const list = m.fits.map(f => SITE.carry.find(c => c.id === f).name.toLowerCase()).join(', '); $('#takes').textContent = list[0].toUpperCase() + list.slice(1); $('#buy').textContent = `Add to bag, ${money(m.price)}`;
    $('#cols').replaceChildren(...same.map(b => { const e = node('button', 'chip', b.colour); e.type = 'button'; e.setAttribute('aria-pressed', b.id === id); e.addEventListener('click', () => { show(b.id); $('#cols [aria-pressed=true]').focus(); }); return e; }));
    $('#angles').replaceChildren(...(now.photos.length > 1 ? now.photos.map((p, i) => { const e = node('button'); e.type = 'button'; e.append(image(pic(p))); e.setAttribute('aria-label', `Photo ${i + 1}`); e.dataset.p = p; e.addEventListener('click', () => turn(p)); return e; }) : []));
    turn(now.photos[0]); if (!view.open) { view.showModal(); view.scrollTop = 0; }
  }
  function turn(p) {
    photo = p; big.src = pic(p); big.width = P[p][0]; big.height = P[p][1]; big.alt = `${M[now.model].name} in ${now.colour}`; shade.src = cast(p); loupe.style.backgroundImage = `url(${pic(p)})`;
    $$('#angles button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p)); lay();
  }
  function lay() { if (!big.offsetWidth) return; const w = big.offsetWidth, h = big.offsetHeight; shade.style.cssText = `left:${big.offsetLeft - w * .08}px;top:${big.offsetTop}px;width:${w * 1.28}px;height:${h + w * .26}px`; }
  new ResizeObserver(lay).observe(big);
  look.addEventListener('pointermove', e => {
    const r = big.getBoundingClientRect(), o = look.getBoundingClientRect(), x0 = (e.clientX - r.left) / r.width, y0 = (e.clientY - r.top) / r.height, inside = x0 > 0 && x0 < 1 && y0 > 0 && y0 < 1; look.classList.toggle('is-close', inside); if (!inside) return;
    const [w, h] = P[photo], z = Math.max(1.15, 2.1 * r.width / w), c = loupe.clientWidth / 2, up = e.pointerType === 'mouse' ? 0 : 95;
    loupe.style.transform = `translate(${e.clientX - o.left - c - 5}px,${e.clientY - o.top - c - 5 - up}px)`; loupe.style.backgroundSize = `${w * z}px ${h * z}px`; loupe.style.backgroundPosition = `${c - x0 * w * z}px ${c - y0 * h * z}px`;
  });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(t => look.addEventListener(t, e => { if (t === 'pointerleave' || e.pointerType !== 'mouse') look.classList.remove('is-close'); }));
  $('[data-shut]').addEventListener('click', () => view.close());
  $('#buy').addEventListener('click', () => { const m = M[now.model]; view.close(); bag.add({ id: now.id, name: m.name, detail: now.colour, price: m.price, image: pic(now.photos[0]) }); });

  /* ---------- shoulder bags ---------- */
  [['pleat-wine', 'pleat-grey'], ['reel-brown', 'reel-black'], ['flap-cognac', null]].forEach(([one, two]) => {
    const a = SITE.bags.find(b => b.id === one), b = two && SITE.bags.find(z => z.id === two), m = M[a.model], el = node('button', 'block'), t = node('span'), box = node('span', 'pics');
    el.type = 'button'; el.dataset.ink = a.ink; const dress = c => { el.style.setProperty('--b', c.wall); el.style.setProperty('--i', c.ink); }; dress(a);
    const other = b ? b.photos[0] : a.photos[1]; [a.photos[0], other].forEach(p => { const i = image(pic(p)); i.width = P[p][0]; i.height = P[p][1]; i.loading = 'lazy'; box.append(i); });
    t.append(node('span', 'name', m.name), node('span', '', `${b ? `${a.colour} or ${b.colour.toLowerCase()}` : a.colour}, ${money(m.price)}`));
    el.append(box, t); el.addEventListener('click', () => show(b && matchMedia('(hover:hover)').matches ? b.id : a.id));
    if (b) { el.addEventListener('pointerenter', () => dress(b)); el.addEventListener('pointerleave', () => dress(a)); } $('#blocks').append(el);
  });

  $$('[data-to-rail]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(0); }));
  addEventListener('resize', () => { measure(); wake(); }); addEventListener('scroll', wake, { passive: true });
  measure(); wake();
})();
