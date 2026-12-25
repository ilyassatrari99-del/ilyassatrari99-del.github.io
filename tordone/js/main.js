/* The stairs: a canvas camera that climbs the seven letters of the name, with a real shoe on each. */
(() => {
  const { $, $$, clamp, money, Bag, calm } = Kit, bag = new Bag(), S = SITE.shoes, P = SITE.photos;
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pic = p => `images/shoes/${p}.webp`, cache = {};
  const get = (src) => cache[src] || (cache[src] = Object.assign(new Image(), { src, onload: () => wake() }));
  const ready = i => i.complete && i.naturalWidth;
  const ease = x => x * x * (3 - 2 * x);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = c => `rgb(${c.map(Math.round)})`;
  const WHITE = [255, 255, 255], INK = rgb('#1f1350');

  /* ---------- letters, drawn as blocks with a flat top to stand on ---------- */
  const LW = 300, GAP = 16, BASE = 300, DEEP = 78, ST = 84;
  const poly = (p, pts) => { pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); };
  const LETTER = {
    T: (p, h) => poly(p, [[0, 0], [LW, 0], [LW, ST], [LW / 2 + 50, ST], [LW / 2 + 50, h], [LW / 2 - 50, h], [LW / 2 - 50, ST], [0, ST]]),
    O: (p, h) => { p.roundRect(0, 0, LW, h, [34, 34, 110, 110]); p.roundRect(ST, ST, LW - 2 * ST, h - 2 * ST, [20, 20, 56, 56]); },
    R: (p, h) => { const m = Math.max(ST * 2 + 40, h * .52); poly(p, [[0, 0], [LW, 0], [LW, m - 26], [LW - 26, m], [LW, m + 26], [LW, h], [LW - ST, h], [LW - ST, m + ST * .5], [ST, m + ST * .5], [ST, h], [0, h]]); p.roundRect(ST, ST, LW - 2 * ST, m - ST * 1.5, 18); },
    D: (p, h) => { p.roundRect(0, 0, LW, h, [0, 34, 130, 0]); p.roundRect(ST, ST, LW - 2 * ST, h - 2 * ST, [0, 20, 60, 0]); },
    N: (p, h) => poly(p, [[0, 0], [LW - ST - 62, 0], [LW - ST, h * .6], [LW - ST, 0], [LW, 0], [LW, h], [ST + 62, h], [ST, h * .4], [ST, h], [0, h]]),
    E: (p, h) => { const g = (h - 3 * ST) / 2; poly(p, [[0, 0], [LW, 0], [LW, ST], [ST, ST], [ST, ST + g], [LW - 30, ST + g], [LW - 30, 2 * ST + g], [ST, 2 * ST + g], [ST, h - ST], [LW, h - ST], [LW, h], [0, h]]); }
  };
  const steps = [...SITE.name.toUpperCase()].map((c, i) => ({ c, i, s: S[i], x: i * (LW + GAP), h: 0, up: 0, v: 0, spin: 1, photo: 0, colour: 0 }));
  const photos = q => (q.s.colours ? q.s.colours[q.colour] : q.s).photos;
  const all = steps.length * (LW + GAP) - GAP, last = steps.length;

  /* ---------- camera ---------- */
  const view = $('#view'), ctx = view.getContext('2d'), walk = $('.walk'), card = $('#card'), nav = $('.nav');
  let W, H, D, keys, tall, u = 0, goal = 0, now = -1, raf = 0, before = 0, born = 0;
  function measure() {
    W = $('#room').clientWidth; H = $('#room').clientHeight; D = Math.min(2, devicePixelRatio || 1); view.width = W * D; view.height = H * D; tall = W <= 900 || W / H <= 1;
    const wide = (all + 120) , fit = W / wide, rise = clamp(((tall ? .66 : .8) * H / fit - BASE - 330) / 6, 120, 430);
    steps.forEach(q => { q.h = BASE + q.i * rise; q.path = new Path2D(); LETTER[q.c](q.path, q.h); });
    const top = steps[last - 1].h + 350, z0 = Math.min(fit, H * (tall ? .74 : .9) / top), full = { x: all / 2, y: -top / 2 + (top - H / z0) / 2 + (tall ? 70 : 60), z: z0 };
    const z = tall ? Math.min(.8 * W / LW, .36 * H / (LW * 1.02)) : Math.min(.32 * W / LW, .52 * H / (LW * 1.05)), ax = tall ? 1 - (LW / 2 + GAP) * Math.min(.8 * W / LW, .36 * H / (LW * 1.02)) / W : .67, ay = tall ? clamp(1 - (card.offsetHeight + 34) / H, .4, .56) : .72;
    keys = [full, ...steps.map(q => ({ x: q.x + LW / 2 + (.5 - ax) * W / z, y: -q.h + (.5 - ay) * H / z, z })), full];
    scroll(); if (calm.matches) u = goal; wake();
  }
  const scroll = () => { goal = clamp((scrollY - walk.offsetTop) / (walk.offsetHeight - innerHeight)) * (last + 1); };
  function camera(t) {
    const i = Math.min(last, Math.floor(t)), a = keys[i], b = keys[i + 1], e = ease(clamp((t - i - .2) / .6)), z = a.z * Math.pow(b.z / a.z, e);
    const k = Math.abs(b.z / a.z - 1) < .01 ? e : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z, i, e };
  }
  const skies = [SITE.sky.first, ...S.map(s => s.sky), SITE.sky.last].map(rgb);
  const stars = Array.from({ length: 110 }, (_, i) => { const r = n => { const v = Math.sin((i + 1) * n) * 43758.5; return v - Math.floor(v); }; return [r(12.98), r(78.23), .5 + r(37.7) * 1.1]; });

  function draw() {
    const c = camera(u), sky = mix(skies[c.i], skies[c.i + 1], c.e), night = clamp((c.i + c.e - last + 1.6) / 1.6), k = c.z * D, ox = view.width / 2 - c.x * k, oy = view.height / 2 - c.y * k;
    const put = (x, y) => ctx.setTransform(k, 0, 0, k, ox + x * k, oy + y * k);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = css(sky); ctx.fillRect(0, 0, view.width, view.height);
    if (night > 0) {
      ctx.fillStyle = '#fff'; stars.forEach(([x, y, r], n) => { ctx.globalAlpha = night * (.25 + .6 * ((n * 7) % 10) / 10); ctx.beginPath(); ctx.arc(x * view.width, (y * 1.05 - c.y * .00008 % .05) * view.height, r * D, 0, 7); ctx.fill(); });
      const m = get('images/moon.webp'), q = steps[last - 1], R = 290; ctx.globalAlpha = night; if (ready(m)) { put(q.x + LW / 2, -q.h - 190 - (1 - night) * -260); ctx.drawImage(m, -R, -R, 2 * R, 2 * R); } ctx.globalAlpha = 1;
    }
    put(0, 0); ctx.fillStyle = css(mix(sky, INK, .16)); ctx.fillRect(-9e3, -DEEP * .5, 2e4, 9e3);
    const tread = css(mix(WHITE, sky, night * .06)), front = mix(WHITE, sky, .13), low = mix(WHITE, sky, .62);
    for (const q of steps) {
      const l = ox + q.x * k, r = l + LW * k; if (r < -LW * .3 * k || l > view.width + LW * .3 * k) continue;
      const n = Math.max(8, Math.min(40, Math.ceil(DEEP * k / 4))); ctx.fillStyle = tread;
      for (let j = n; j > 0; j--) { put(q.x, -q.h - DEEP * j / n); ctx.fill(q.path, 'evenodd'); }
      const name = photos(q)[q.photo], im = get(pic(name)), [pw, ph, w] = P[name], bw = Math.min(w, tall ? 1.04 : 2) * LW, bh = bw * ph / pw, foot = /pair|top|lido|ruby|fiesta|nina/.test(name) ? 12 : 34, sunk = 1 - q.up;
      if (q.up > .01 && ready(im)) {
        const sh = get(`images/shade/${name}.webp`), sx = Math.abs(q.spin) < .02 ? .02 : q.spin; ctx.save(); put(q.x + LW / 2, -q.h);
        if (sunk > 0) { ctx.beginPath(); ctx.rect(-LW, -4e3, 2 * LW, 4e3); ctx.clip(); }
        if (ready(sh)) { ctx.save(); ctx.beginPath(); ctx.rect(-LW / 2, -DEEP, LW, DEEP); ctx.clip(); ctx.globalAlpha = clamp(1 - Math.abs(sunk) * 3); ctx.scale(Math.abs(sx), 1); ctx.drawImage(sh, -bw * .6, -foot - bh - bw * .1, bw * 1.2, bh + bw * .2); ctx.restore(); }
        ctx.translate(0, -foot + sunk * (bh + 60)); ctx.rotate(clamp(q.v * .012, -.12, .12)); ctx.scale(sx, 1); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, -bw / 2, -bh, bw, bh); ctx.restore();
      }
      put(q.x, -q.h); const g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, css(front)); g.addColorStop(1, css(low)); ctx.fillStyle = g; ctx.fill(q.path, 'evenodd');
    }
    return { c, night };
  }

  /* ---------- the clock: runs only while something moves ---------- */
  function tick(t) {
    raf = 0; const dt = Math.min(.05, (t - before) / 1000 || .016); before = t; born = born || t; let busy = false;
    if (calm.matches) u = goal; else { u += (goal - u) * (1 - Math.exp(-dt * 8)); if (Math.abs(goal - u) < .0004) u = goal; else busy = true; }
    const near = Math.round(u), out = u < .55 || u > last + .5;
    for (const q of steps) {
      const want = out ? (t - born > 200 + q.i * 110 ? 1 : 0) : near - 1 === q.i ? 1 : 0;
      if (calm.matches) { q.up = out || want ? 1 : 0; q.v = 0; q.spin = 1; }
      else { for (let n = 0; n < 2; n++) { q.v += ((want - q.up) * (want ? 170 : 260) - q.v * (want ? 15 : 30)) * dt / 2; q.up = Math.max(0, q.up + q.v * dt / 2); if (!q.up) q.v = Math.max(0, q.v); } }
      if (q.turning != null) { q.turning += dt / .42; if (q.turning >= .5 && q.next) { q.next(); q.next = null; tell(); } q.spin = Math.cos(Math.PI * Math.min(1, q.turning)); q.spin = Math.abs(q.spin); if (q.turning >= 1 || calm.matches) { q.turning = null; q.spin = 1; } busy = true; }
      if (Math.abs(want - q.up) > .001 || Math.abs(q.v) > .01 || (out && !want)) busy = true;
    }
    draw(); const at = clamp(near - 1, 0, last - 1), inn = u > .66 && u < last + .36; if (at !== now) { now = at; tell(); }
    card.classList.toggle('is-in', inn); $('#lead').style.opacity = clamp(1 - u * 3.4);
    const past = scrollY > walk.offsetTop + walk.offsetHeight - 40; nav.classList.toggle('is-past', past); nav.classList.toggle('is-light', past ? scrollY > $('footer').offsetTop - 30 : u > 4.5);
    if (busy) wake();
  }
  const wake = () => { raf = raf || requestAnimationFrame(tick); };

  /* ---------- the card ---------- */
  const inch = cm => `${(cm / 2.54).toFixed(1)} in`;
  S.forEach((s, i) => { const b = node('button'), bar = node('i'); b.type = 'button'; bar.style.setProperty('--h', `${s.heel / 10.5 * 62}%`); b.append(node('span', '', s.heel), bar); b.setAttribute('aria-label', `${s.heel} centimetres, ${s.name}`); b.addEventListener('click', () => go(i)); $('#steps').append(b); });
  SITE.sizes.forEach(n => { const l = node('label'), i = node('input'); i.type = 'radio'; i.name = 'size'; i.value = n; i.addEventListener('change', tell); l.append(i, node('span', '', n)); $('#sizes').append(l); });
  const size = () => ($('#sizes input:checked') || {}).value;
  function tell() {
    const q = steps[now], s = q.s; $('#name').textContent = `${s.name}, ${money(s.price)}`; $('#line').textContent = s.line; $('#heel').replaceChildren(String(s.heel), node('small', '', `cm heel`)); $('#heel').title = inch(s.heel);
    $$('#steps button').forEach((b, i) => b.setAttribute('aria-pressed', i === now)); card.classList.toggle('is-light', !!s.dark);
    const cols = $('#cols'), held = cols.contains(document.activeElement);
    cols.replaceChildren(...(s.colours || []).map((c, i) => { const b = node('button', '', c.name), dot = node('i'); b.type = 'button'; dot.style.setProperty('--c', c.swatch); b.prepend(dot); b.setAttribute('aria-pressed', i === q.colour); b.addEventListener('click', () => turn(q, () => { q.colour = i; q.photo = 0; })); return b; }));
    if (held) (cols.children[q.colour] || $('#buy')).focus();
    const n = photos(q).length; $('#turn').hidden = n < 2; $('#turn').textContent = q.photo ? 'Back to one' : photos(q)[1] === 'pip-top' ? 'See it from above' : 'See the pair';
    $('#buy').textContent = size() ? `Add size ${size()} to bag` : 'Pick a size';
  }
  const turn = (q, next) => { if (q.turning != null) return; q.next = next; q.turning = 0; wake(); };
  const flip = () => { const q = steps[now], n = photos(q).length; if (n > 1) turn(q, () => { q.photo = (q.photo + 1) % n; }); };
  $('#turn').addEventListener('click', flip);
  $('#buy').addEventListener('click', () => {
    if (!size()) { $('#sizes input').focus(); return; }
    const q = steps[now], s = q.s, col = s.colours ? `${s.colours[q.colour].name}, ` : ''; bag.add({ id: `${s.id}-${q.colour}-${size()}`, name: s.name, detail: `${col}EU ${size()}, ${s.heel} cm heel`, price: s.price, image: pic(photos(q)[0]) });
  });
  const go = i => scrollTo({ top: walk.offsetTop + (i + 1) / (last + 1) * (walk.offsetHeight - innerHeight), behavior: calm.matches ? 'auto' : 'smooth' });
  $('[data-climb]').addEventListener('click', e => { e.preventDefault(); go(0); });
  const hit = e => { const c = camera(u), x = (e.offsetX - W / 2) / c.z + c.x, y = (e.offsetY - H / 2) / c.z + c.y; return steps.find(q => x > q.x - 8 && x < q.x + LW + 8 && y > -q.h - 340); };
  view.addEventListener('click', e => { const q = hit(e); if (!q) return; if (q.i === now && u > .6 && u < last + .4) flip(); else go(q.i); });
  view.addEventListener('pointermove', e => { view.style.cursor = hit(e) ? 'pointer' : ''; });

  /* ---------- eye to eye ---------- */
  const you = $('#you'), them = $('#them'), posts = $('#posts'), LOW = 118, TOP = 242, pc = cm => (cm - LOW) / (TOP - LOW) * 100, feet = cm => { const n = Math.round(cm / 2.54); return `${Math.floor(n / 12)}′${n % 12}″`; };
  let best = 0;
  function level() {
    const a = +you.value, b = +them.value; best = S.reduce((m, s, i) => Math.abs(a + s.heel - b) < Math.abs(a + S[m].heel - b) - .01 ? i : m, 0);
    const s = S[best], gap = Math.round((b - a - s.heel) * 2) / 2, eye = b > a ? (Math.abs(gap) < 1 ? 'you’re level.' : gap > 0 ? `they’re still ${gap} cm up.` : `you’re ${-gap} cm up.`) : `you’re ${-gap} cm up, and that’s our lowest.`;
    $('#you-out').textContent = `${a} cm, ${feet(a)}`; $('#them-out').textContent = `${b} cm, ${feet(b)}`; $('#answer').textContent = `${s.name}, ${s.heel} cm. In these, ${eye}`; $('#see').textContent = `Take me to ${s.name}`;
    $('#post-you').style.setProperty('--h', pc(a)); $('#post-you').style.setProperty('--lift', s.heel / (a - LOW) * 100); $('#post-them').style.setProperty('--h', pc(b)); $('#level').style.setProperty('--y', pc(b));
    const p = (s.colours ? s.colours[0] : s).photos[0], im = $('#post-shoe'); if (im.dataset.p !== p) { im.dataset.p = p; im.src = pic(p); im.width = P[p][0]; im.height = P[p][1]; }
  }
  [[you, '#post-you'], [them, '#post-them']].forEach(([input, id]) => {
    input.addEventListener('input', level); const el = $(id); let from;
    el.addEventListener('pointerdown', e => { from = [e.clientY, +input.value]; el.setPointerCapture(e.pointerId); posts.classList.add('is-held'); });
    el.addEventListener('pointermove', e => { if (!from) return; input.value = Math.round(from[1] + (from[0] - e.clientY) / posts.clientHeight * (TOP - LOW)); level(); });
    ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, () => { from = null; posts.classList.remove('is-held'); }));
  });
  $('#see').addEventListener('click', () => go(best));

  addEventListener('scroll', () => { scroll(); wake(); }, { passive: true }); addEventListener('resize', measure);
  now = 0; tell(); measure(); level(); document.fonts.ready.then(measure);
  steps.forEach(q => get(pic(photos(q)[0]))); setTimeout(() => S.forEach(s => (s.colours || [s]).forEach(c => c.photos.forEach(p => { get(pic(p)); get(`images/shade/${p}.webp`); }))), 1500);
})();
