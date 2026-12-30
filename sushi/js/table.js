/* The opening: a turning table of dishes, then four pieces held in chopsticks. All of it is photographs in relief (relief.js). */

/* One world per dish. id: the product in menu.js. word: the big word behind the plate. size: plate width.
   around: what floats near it, [picture, x, y, z, size, turn]; x and y from the middle of the plate, in plate widths. */
const WORLDS = [
  { id: 'plateau/70/premium', word: '', pic: 'plateau', colour: '#a81420', size: .74, name: 'Plateau Premium, 70 pièces', text: 'Nigiri, maki, sashimi et rolls pour 4 à 5 personnes.',
    around: [['crevette', -.98, -.2, 120, .2, .5], ['citron', .94, -.24, -80, .15, -.6], ['concombre', .86, .2, 240, .17, .4], ['avocat', -.9, .3, 260, .27, -.35], ['roll', .56, .32, -200, .13, .7]] },
  { id: 'sashimi/Saumon', word: 'Saumon', pic: 'saumon-plat', colour: '#dd4a1c', size: 1, name: 'Sashimi saumon', text: 'Des tranches de saumon cru, 4 pièces.',
    around: [['saumon', -.6, -.34, 200, .3, .5], ['citron', .56, -.36, 60, .13, -.6], ['concombre', .6, .24, 260, .16, .4], ['lime', -.52, .3, 120, .11, .8], ['concombre', -.2, -.46, -260, .1, -.7]] },
  { id: 'california/Thon roll', word: 'Thon', pic: 'thon', colour: '#8d1246', size: 1, name: 'California thon roll', text: 'Thon, avocat, cheese et sésame, 4 pièces.',
    around: [['avocat2', -.55, -.36, 180, .2, .5], ['lime', .56, -.34, 40, .12, -.7], ['piment', .62, .22, 260, .16, .5], ['citron', -.58, .28, 200, .14, .4], ['concombre', .18, -.46, -260, .1, .6]] },
  { id: 'speciaux/Avocado', word: 'Avocat', pic: 'avocat-plat', colour: '#2f6a26', size: .84, name: 'Avocado roll', text: 'Avocat, crevette panée, saumon et cheese, 5 pièces.',
    around: [['avocat', -.68, -.36, 220, .34, .4], ['avocat2', .66, -.34, -40, .18, -.6], ['crevette', .72, .28, 240, .2, .5], ['concombre', -.7, .3, 140, .14, -.5], ['lime', .1, -.5, -260, .09, .8]] },
  { id: 'speciaux/Crunchy roll', word: 'Crunchy', pic: 'croquant', colour: '#c0700f', size: 1, name: 'Crunchy roll', text: 'Double crevette panée, avocat, shichimi et cheese, 5 pièces.',
    around: [['roll', -.56, -.36, 200, .2, .6], ['crevette', .56, -.34, 20, .17, -.5], ['tempura', .62, .24, 240, .3, .3], ['piment', -.6, .26, 180, .14, -.5], ['avocat2', -.1, -.46, -260, .1, .7]] },
  { id: 'speciaux/Fresh', word: 'Fresh', pic: 'fresh', colour: '#0c6470', size: 1, name: 'Fresh roll', text: 'Saumon et cheese, 5 pièces.',
    around: [['citron', -.56, -.36, 180, .17, .5], ['saumon', .58, -.32, 40, .2, -.4], ['concombre', .62, .24, 260, .18, .5], ['lime', -.6, .28, 200, .14, -.6], ['citron', .12, -.47, -260, .08, .7]] },
  { id: 'speciaux/Anaconda', word: 'Anaconda', pic: 'anaconda', colour: '#2b2f66', size: 1, name: 'Anaconda', text: 'Anguille, crevettes, avocat, concombre et cheese, 5 pièces.',
    around: [['crevette', -.56, -.34, 200, .2, .5], ['concombre', .56, -.36, 20, .13, -.6], ['avocat', .64, .24, 250, .26, .4], ['citron', -.6, .28, 170, .13, .5], ['avocat2', 0, -.47, -260, .1, .6]] }
];
/* Pieces in chopsticks, one per .bite in index.html. from: the side the chopsticks come from. */
const BITES = [
  { pic: 'pince-nigiri', from: 'left', w: .5, wPhone: .98, colour: '#c43c12' },
  { pic: 'pince-oeufs', from: 'bottom', colour: '#7d0f1b' },
  { pic: 'pince-roll', from: 'bottom', colour: '#28591f' },
  { pic: 'pince-braise', from: 'right', w: .56, wPhone: .96, colour: '#17100e' }
];

function openTable({ products, change, esc, calm }) {
  const $ = id => document.getElementById(id), story = $('story'), stage = $('stage'), canvas = $('scene'), word = $('word'), hero = $('hero');
  const N = WORLDS.length, bites = [...document.querySelectorAll('.bite')], header = document.querySelector('.bar');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const colours = WORLDS.map(w => rgb(w.colour)), biteColours = BITES.map(b => rgb(b.colour));
  let relief, pics = {}, current = 0, turn = 0, goal = 0, scroll = 0, intro = calm ? 1 : 0, drag = null, rest = 0, mx = 0, my = 0, px = 0, py = 0, onScreen = true, last = 0, quality = 1.75, slow = 0, frames = 0, auto = !calm, drawn = '';

  /* ---- Words, buttons and thumbnails ---- */
  $('thumbs').innerHTML = WORLDS.map((w, i) => `<button type="button" data-world="${i}" aria-label="${esc(w.name)}"><img src="images/3d/${w.pic}-s.webp" alt="" width="120" height="80"></button>`).join('');
  function show(i, first) {
    current = i; const w = WORLDS[i], p = products.get(w.id);
    $('dish').textContent = w.name; $('dishText').textContent = w.text; $('dishPrice').textContent = `${p.price} DH`; $('dishAdd').dataset.id = w.id;
    $('dishAdd').setAttribute('aria-label', `Ajouter ${w.name}, ${p.price} dirhams`);
    document.querySelectorAll('[data-world]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const t = w.word || word.dataset.home;
    word.innerHTML = t.split(' ').map(x => `<span class="w">${[...x].map((c, k) => `<span class="l" style="--k:${k}">${esc(c)}</span>`).join('')}</span>`).join(' ');
    word.style.setProperty('--n', Math.max(...t.split(' ').map(x => x.length))); word.style.setProperty('--all', t.length);
    word.classList.toggle('two', t.includes(' ')); word.classList.toggle('still', !!first);
  }
  const go = i => { const k = ((i % N) + N) % N, d = ((k - goal) % N + N * 1.5) % N - N / 2; goal += Math.round(d); rest = performance.now(); if (k !== current) show(k); };
  story.addEventListener('pointerdown', () => { auto = false; }); story.addEventListener('keydown', () => { auto = false; });
  $('prev').onclick = () => go(Math.round(goal) - 1); $('next').onclick = () => go(Math.round(goal) + 1);
  $('thumbs').onclick = e => { const b = e.target.closest('[data-world]'); if (b) go(+b.dataset.world); };
  $('dishAdd').onclick = () => { const b = $('dishAdd'); change(b.dataset.id, 1); b.textContent = 'Ajouté'; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = 'Ajouter'; }, 1300); };
  hero.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { go(Math.round(goal) + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(Math.round(goal) - 1); e.preventDefault(); } });
  bites.forEach(b => { const a = b.querySelector('[data-bite]'), p = products.get(a.dataset.bite); b.querySelector('.cost').textContent = `${p.price} DH`; a.onclick = () => { change(a.dataset.bite, 1); a.textContent = 'Ajouté'; setTimeout(() => { a.textContent = 'Ajouter'; }, 1300); }; });
  show(0, true);

  /* ---- Turning the table by hand ---- */
  const nearest = () => { const i = ((Math.round(goal) % N) + N) % N; goal = Math.round(goal); if (i !== current) show(i); };
  stage.addEventListener('pointerdown', e => { if (scroll > .3 || e.target.closest('button,a')) return; drag = { x: e.clientX, y: e.clientY, from: goal, moved: 0, id: e.pointerId, v: 0, t: e.timeStamp }; });
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }
    if (!drag || e.pointerId !== drag.id) return;
    const d = e.clientX - drag.x; drag.v = (d - drag.moved) / Math.max(1, e.timeStamp - drag.t); drag.t = e.timeStamp; drag.moved = d; rest = performance.now();
    if (Math.abs(d) > 6) { stage.classList.add('dragging'); goal = drag.from - d / (Math.min(innerWidth, 1100) * .42); const i = ((Math.round(goal) % N) + N) % N; if (i !== current) show(i); }
  });
  const drop = e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; stage.classList.remove('dragging');
    if (Math.abs(d.moved) > 6) { if (Math.abs(d.v) > .45 && Math.round(goal) === Math.round(d.from)) goal = d.from - Math.sign(d.v); nearest(); }
    else if (e.type === 'pointerup') { const x = e.clientX / innerWidth; if (x < .27) go(current - 1); else if (x > .73 && e.clientY < innerHeight * .8) go(current + 1); }
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  /* ---- Drawing ---- */
  const tint = (a, b, t) => a.map((v, k) => mix(v, b[k], t));
  function paint(now, dt) {
    const w = relief.w, h = relief.h, phone = w < 821, m = Math.min(w, h * 1.5), f = Math.max(w, h) * 1.35, s = scroll, out = ease(clamp(s / .75)), t = now / 1000;
    const plate = phone ? Math.min(w * 1.12, h * .6) : Math.min(w * .52, h * .98), cx = w * .5, cy = phone ? h * .47 : h * .55;
    const idx = ((turn % N) + N) % N, a0 = Math.floor(idx) % N, a1 = (a0 + 1) % N, fr = idx - Math.floor(idx);
    let bg = tint(colours[a0], colours[a1], ease(fr));
    if (s > .45) { let k = clamp(s - 1, 0, BITES.length - 1), i = Math.floor(k), b = tint(biteColours[i], biteColours[Math.min(i + 1, BITES.length - 1)], ease(clamp((k - i - .3) / .4))); bg = tint(bg, b, ease(clamp((s - .45) / .4))); }
    stage.style.setProperty('--bg', `rgb(${bg.map(Math.round)})`); const fog = bg.map(v => v / 255 * .35);
    word.style.transform = `translate3d(${-px * 14}px,${-out * h * .5 - py * 8}px,0)`; word.style.opacity = 1 - out;
    hero.style.opacity = 1 - clamp(s / .4); stage.style.setProperty('--lift', `${Math.max(0, story.offsetTop - scrollY)}px`); hero.inert = s > .4; hero.style.visibility = s > .42 ? 'hidden' : '';
    stage.style.setProperty('--dusk', phone ? ease(clamp((s - .5) / .4)) : 0);
    relief.begin(f);

    /* the ring of dishes */
    if (s < 1) {
      const list = WORLDS.map((W, i) => { let d = ((i - turn) % N + N * 1.5) % N - N / 2; return { W, i, d, a: d / N * Math.PI * 2 }; }).sort((p, q) => Math.cos(p.a) - Math.cos(q.a));
      const RX = phone ? w * .62 : w * .5, RZ = f * 1.25, I = 1 - ease(intro);
      const floats = [];
      for (const o of list) {
        const near = clamp(1 - Math.abs(o.d)), z = (Math.cos(o.a) - 1) * RZ, x = cx + Math.sin(o.a) * RX * (1 + RZ / f * (1 - Math.cos(o.a)) * .8), bob = calm ? 0 : Math.sin(t * .9 + o.i) * 5 * near;
        const y = cy - (1 - Math.cos(o.a)) * h * (phone ? .02 : .03) + bob + out * h * 1.05 * (1 + o.i * .05) + I * h * .5, W = plate * (phone && !o.i ? .68 : o.W.size) * (1 + out * .35);
        const pic = pics[o.W.pic]; if (!pic) continue; const alpha = clamp(intro * 3) * (1 - clamp((s - .5) / .35)) * (phone ? clamp(1.7 - Math.abs(o.d) * .75) : 1), ry = -o.a * .32 + px * .22 * near, rx = py * .16 * near - out * .7, rz = o.i ? Math.sin(o.a) * .05 : turn * -.55 + (calm ? 0 : t * .03) + I * 1.4;
        relief.draw(pic, { x: x + W * .01, y: y + W * (o.i ? .07 : .06), z: z - 30, w: W * 1.03, ry, rx, rz, alpha: alpha * .42, dim: 1, fog: [0, 0, 0], blur: 5.2 });
        relief.draw(pic, { x, y, z, w: W, ry, rx, rz, rel: o.i ? .2 : .06, alpha, dim: clamp(-z / f * .22, 0, .4), fog, blur: clamp(-z / f * 1.1, 0, 1.6) - .6, shade: 2.6, lx: -px * 1.1 + Math.sin(o.a) * 1.2, ly: .8 });
        if (near > 0) floats.push([o, near]);
      }
      for (const [o, near] of floats) for (const [k, [name, fx, fy, fz, size, spin]] of o.W.around.entries()) {
        const pic = pics[name]; if (!pic) continue; const e = ease(clamp(near * 1.5 - .5)), S = Math.min(m, phone ? w * 1.05 : m), burst = 1 + (1 - e) * 1.3 + out * 1.8, sx = phone ? .56 : (o.i ? .72 : .46);
        const drift = calm ? 0 : Math.sin(t * .7 + k * 2.1), z = fz * S / 900 + out * 420 + (1 - e) * 300, I2 = 1 - ease(clamp(intro * 1.6 - .6));
        relief.draw(pic, { x: cx + fx * (phone ? w * 1.05 : Math.min(w, h * 1.7)) * sx * burst - px * (18 + fz * .09) - o.d * S * .35, y: cy + (phone ? (fx < 0 && fy > 0 ? fy * .3 : fy) * S * 1.02 : Math.max(-.41, fx < 0 && fy > 0 ? fy * .3 : fy * .9) * h) * burst + drift * 9 - py * (12 + fz * .05) + I2 * h * .7, z, w: S * size * (phone ? .92 : .78),
          rz: spin * .6 + (calm ? 0 : Math.sin(t * .35 + k) * .14) + (1 - e) * spin * 2 + out * spin * 2, ry: Math.sin(t * .5 * (calm ? 0 : 1) + k * 1.7) * .4 + px * .3, rx: Math.cos(t * .42 * (calm ? 0 : 1) + k) * .28,
          rel: .28, alpha: e * (1 - clamp(out * 1.5 - .5)), blur: fz > 230 ? 1.7 : fz < -200 ? 1.8 : -.4, dim: fz < -200 ? .25 : 0, fog, shade: 2, lx: -px, ly: .8 });
      }
    }

    /* the pieces in chopsticks */
    if (s > .5) BITES.forEach((b, i) => {
      const d = s - 1 - i, pic = pics[b.pic]; if (!pic || Math.abs(d) > .86) return;
      const e = d < 0 ? ease(clamp((d + .86) / .66)) : 1, x2 = i === BITES.length - 1 ? 0 : ease(clamp((d - .22) / .62)), tall = b.from === 'bottom', shape = 1.2 / pic.ratio - .2, W = tall ? h * .87 / shape : phone ? w * b.wPhone : Math.min(w * b.w, h * .95), H = W * shape, sway = calm ? 0 : Math.sin(t * .8 + i) * .035;
      let x, y; const k = 1 - e, over = 10;
      if (b.from === 'left') { x = W / 2 - over - k * W * 1.1 - x2 * W * 1.1; y = phone ? h * .36 : h * .5; }
      else if (b.from === 'right') { x = w - W / 2 + over + k * W * 1.1 + x2 * W * 1.1; y = phone ? h * .36 : h * .52; }
      else { x = phone ? w * .5 : (i % 2 ? w * .7 : w * .32); y = h + over - H / 2 + (k + x2) * H * 1.05; }
      relief.draw(pic, { x: x + 26, y: y + 40, z: -60, w: W, rz: sway, ry: d * .5, alpha: .34, dim: 1, blur: 5.4 });
      relief.draw(pic, { x, y, z: 30, w: W, ry: d * .75 + px * .22 + sway, rx: py * .14, rz: sway * .5, rel: .3, alpha: 1, blur: -.4, shade: 2.8, lx: -px * 1.4 - d * 2, ly: .7 });
    });
  }
  const measure = () => { const y = scrollY + innerHeight * .5 - story.offsetTop, c = [innerHeight * .5, ...bites.map(e => e.offsetTop + e.offsetHeight / 2)]; for (let i = 0; i < c.length - 1; i++) if (y < c[i + 1]) return Math.max(0, i + (y - c[i]) / (c[i + 1] - c[i])); return c.length - 1; };
  function frame(now) {
    requestAnimationFrame(frame); if (!relief.ok) return;
    const dt = Math.min(60, now - last || 16); last = now;
    header.classList.toggle('clear', scrollY < story.offsetTop + story.offsetHeight - 80);
    if (!onScreen || document.hidden) return;
    if (++frames > 40 && dt < 60) { slow = slow * .95 + dt * .05; if (slow > 30 && quality > .8) { quality -= .3; slow = 16; frames = 0; relief.size(quality); } }
    const k = 1 - Math.exp(-dt / 170); scroll = calm ? measure() : mix(scroll, measure(), 1 - Math.exp(-dt / 110)); turn = drag ? mix(turn, goal, .5) : mix(turn, goal, calm ? 1 : k); px = mix(px, calm ? 0 : mx, k * .6); py = mix(py, calm ? 0 : my, k * .6);
    if (pics[WORLDS[0].pic]) intro = Math.min(1, intro + dt / 1500);
    if (auto && !drag && scroll < .1 && now - rest > 5200 && !hero.matches(':focus-within') && !hero.matches(':hover')) go(Math.round(goal) + 1);
    if (calm) { const k = [scroll, turn, relief.w, relief.h, scrollY < 300 ? scrollY : 300, Object.keys(pics).length].join(); if (k === drawn) return; drawn = k; } /* reduced motion: draw only when something changed */
    paint(now, dt);
  }
  /* The header already shows the order here, so the floating button stays away from the arrows */
  const opening = () => document.body.classList.toggle('opening', scrollY < story.offsetTop + story.offsetHeight - innerHeight * .6);
  addEventListener('scroll', opening, { passive: true }); opening();
  const flat = err => { if (err) console.info('Flat version:', err.message); story.classList.add('flat'); stage.style.setProperty('--lift', `${story.offsetTop}px`); word.style.transform = ''; word.style.opacity = 1; hero.style.opacity = 1; hero.style.visibility = ''; hero.inert = false; const im = $('flat'); const set = () => { im.src = `images/3d/${WORLDS[current].pic}.webp`; stage.style.setProperty('--bg', WORLDS[current].colour); }; set(); new MutationObserver(set).observe($('dish'), { childList: true, characterData: true, subtree: true }); header.classList.remove('clear'); };
  try { relief = new Relief(canvas); } catch (err) { flat(err); return; }
  relief.onlost = () => flat(new Error('graphics context lost')); relief.size(quality);
  new ResizeObserver(() => relief.size(quality)).observe(stage);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(stage);
  const need = []; const want = n => { if (!need.includes(n)) need.push(n); };
  want(WORLDS[0].pic); WORLDS[0].around.forEach(a => want(a[0])); [1, 6, 2, 5, 3, 4].forEach(i => want(WORLDS[i].pic)); WORLDS.forEach(w => w.around.forEach(a => want(a[0]))); BITES.forEach(b => want(b.pic));
  (async () => { for (let i = 0; i < need.length; i += i ? 3 : 1) await Promise.all(need.slice(i, i + (i ? 3 : 1)).map(async n => { try { pics[n] = await relief.load(n); } catch (e) { console.info('Picture not loaded:', n); } })); window.__ready = true; })();
  requestAnimationFrame(frame);
  window.__table = { go, get state() { return { current, turn, goal, scroll, intro, quality }; } };
}
