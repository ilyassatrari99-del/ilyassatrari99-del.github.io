(() => {
  const $ = id => document.getElementById(id), root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('taktak-' + k)) || d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem('taktak-' + k, JSON.stringify(v)); } catch { /* private mode or full */ } };
  const byId = (list, id) => list.find(x => x.id === id) || list[0];
  const build = Object.assign({ way: 'grenadine', case: 'match', feel: 'semsem', azerty: false, paint: {} }, load('build', {}));
  let bag = load('bag', []), brush = null, muted = false, volume = .8, kb = null;

  try { kb = createKeyboard($('stage')); } catch (err) { console.warn('3D view unavailable.', err); }

  /* ---------- Look: colours for the page and the keyboard ---------- */
  const STEM = { zit: '#8bb83a', semsem: '#c98b4a', louz: '#36a3e0' };
  const price = b => SHOP.basePrice + byId(SHOP.cases, b.case).price + byId(SHOP.switches, b.feel).price;
  function restyle() {
    const w = byId(SHOP.colourways, build.way), c = byId(SHOP.cases, build.case), s = root.style;
    s.setProperty('--page', w.page); s.setProperty('--ink', w.ink); s.setProperty('--panel', w.panel); s.setProperty('--accent', w.accent);
    s.setProperty('--onink', w.ink === '#ffffff' || w.id === 'nana' ? '#1b1440' : w.page);
    document.querySelector('meta[name=theme-color]').content = w.page;
    if (kb) kb.style({ ...w, caseColour: c.colour || w.case, metal: c.metal, paint: build.paint, stem: STEM[build.feel], azerty: build.azerty, ink: w.id === 'majorelle' ? '#1b2a9c' : w.id === 'nana' ? '#0c5039' : w.ink });
    $('price').textContent = '€' + price(build); $('clearPaint').hidden = !Object.keys(build.paint).length;
    save('build', build); wake();
  }

  /* ---------- Keys: physical, mouse, touch ---------- */
  function down(code) { const k = kb && kb.press(code, true); if (k || !kb) { if (!muted) KeySound.down(build.feel, k ? k.w : 1); wake(); } return k; }
  function up(code) { const k = kb && kb.press(code, false); if (k && !muted) KeySound.up(build.feel); wake(); }
  const headline = $('hero'), typed = $('typed'); let text = '', idle;
  function show(ch) {
    text = ch === 'Backspace' ? text.slice(0, -1) : (text + ch).slice(-40);
    headline.classList.toggle('typing', text.length > 0); if (!text) return;
    typed.textContent = text; typed.style.transform = 'none';
    // keep the newest letters in view: shrink a little first, then drop the oldest
    const room = headline.clientWidth - parseFloat(getComputedStyle(headline).paddingLeft) * 2 - 8;
    const width = () => { const r = document.createRange(); r.selectNodeContents(typed); return r.getBoundingClientRect().width + 14; };
    while (width() * .5 > room && text.length > 1) { text = text.slice(1); typed.textContent = text; }
    typed.style.transform = `scale(${Math.min(1.6, room / width())})`;
    clearTimeout(idle); idle = setTimeout(() => { text = ''; headline.classList.remove('typing'); }, 9000);
  }
  const zone = () => zones[Math.round(current())];
  const busy = t => t && t.closest && t.closest('input, textarea, select, dialog');
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey && e.key.length > 1) return;
    const field = busy(e.target); if (field && field.id !== 'raceInput') return;
    const onControl = !field && e.target.closest && e.target.closest('a, button, summary, input');
    if (onControl && /^(Enter| |Tab)$/.test(e.key)) return;
    if (!e.repeat && e.key !== 'Tab') down(e.code);
    if (field) return;
    if (zone() === 'hero') {
      if (e.key.length === 1) { show(e.key); if (e.key === ' ' ? text.trim() : true) e.preventDefault(); }
      else if (e.key === 'Backspace') { show('Backspace'); e.preventDefault(); }
    } else if (zone() === 'race' && e.key.length === 1 && e.key !== ' ' && !$('raceInput').disabled) $('raceInput').focus({ preventScroll: true });
  });
  addEventListener('keyup', e => up(e.code));
  addEventListener('blur', () => { if (kb) { kb.keys.forEach(k => { k.down = false; }); wake(); } });

  const stage = $('stage'), CHARS = { Space: ' ' }; let held = null, start = null;
  const tap = code => {
    if (code === 'knob') { volume = volume >= 1 ? .2 : Math.min(1, volume + .2); setVolume(); toast(`Volume ${Math.round(volume * 100)}%`); return; }
    if (brush && zone() === 'build') { build.paint[code] = brush; restyle(); }
    if (zone() === 'hero') { const k = kb.keys.get(code), l = k.legend[build.azerty ? 1 : 0]; if (code === 'Backspace') show('Backspace'); else if (CHARS[code] || l.length === 1 && !code.startsWith('Arrow')) show(CHARS[code] || l.toLowerCase()); }
  };
  stage.addEventListener('pointerdown', e => {
    if (!kb) return; const code = kb.hit(e.clientX, e.clientY); start = [e.clientX, e.clientY]; if (!code) return;
    held = code; if (e.pointerType === 'mouse') { if (code !== 'knob') down(code); tap(code); }
  });
  addEventListener('pointerup', e => {
    if (!held) return; const code = held; held = null;
    if (e.pointerType === 'mouse') return code === 'knob' || up(code);
    if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 12) { if (code !== 'knob') { down(code); setTimeout(() => up(code), 90); } tap(code); }
  });
  addEventListener('pointercancel', () => { held = null; });
  stage.addEventListener('pointermove', e => { if (kb && !touch) stage.style.cursor = brush && zone() === 'build' ? 'crosshair' : kb.hit(e.clientX, e.clientY) ? 'pointer' : ''; });
  if (!touch && !reduced) addEventListener('pointermove', e => { if (kb) { kb.nudge(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); wake(); } }, { passive: true });
  function setVolume() { KeySound.volume(volume); if (kb) kb.knob(volume); wake(); }
  $('mute').onclick = () => { muted = !muted; $('mute').setAttribute('aria-pressed', muted); };
  if (touch) $('introText').textContent = 'This is the Taktak One. Tap its keys and hear them.';

  /* ---------- Camera path: one pose per section ---------- */
  const zones = ['hero', 'race', 'sound', 'inside', 'build', 'details'];
  const POSES = {
    wide: {
      hero: { az: -20, el: 36, width: 25.5, x: .085, y: .13, open: 0, tx: 0, tz: 0 }, race: { az: -24, el: 44, width: 26, x: .17, y: .2, open: 0, tx: 0, tz: 0 },
      sound: { az: -30, el: 24, width: 27, x: .07, y: .1, open: 0, tx: 0, tz: 0 }, inside: { az: -32, el: 19, width: 31, x: .06, y: .06, open: 1, tx: 0, tz: 0 },
      build: { az: -12, el: 56, width: 29.5, x: -.16, y: .03, open: 0, tx: 0, tz: 0 }, details: { az: 0, el: 62, width: 28, x: -.16, y: .02, open: 0, tx: 0, tz: 0 }
    },
    tall: {
      hero: { az: -52, el: 46, width: 15.5, x: .0, y: .05, open: 0, tx: 0, tz: 0 }, race: { az: -14, el: 48, width: 19, x: 0, y: .25, open: 0, tx: 0, tz: 0 },
      sound: { az: -40, el: 30, width: 19, x: 0, y: .1, open: 0, tx: 0, tz: 0 }, inside: { az: -44, el: 20, width: 20.5, x: 0, y: -.04, open: 1, tx: 0, tz: 0 },
      build: { az: 0, el: 60, width: 18.2, x: 0, y: -.22, open: 0, tx: 0, tz: 0 }, details: { az: 0, el: 60, width: 18.2, x: 0, y: -.22, open: 0, tx: 0, tz: 0 }
    }
  };
  // Position along the sections as a number: 0 is the hero, 1 the race, and so on
  function current() {
    const y = scrollY + innerHeight * .5, last = zones.length - 1;
    for (let i = 0; i < last; i++) {
      const a = $(zones[i]), b = $(zones[i + 1]), edge = b.offsetTop, blend = innerHeight * .5;
      if (y < edge - blend) return i;
      if (y < edge + blend * .4) return i + (y - edge + blend) / (blend * 1.4);
      if (a === b) return i;
    }
    return last;
  }
  const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, a[k] + (b[k] - a[k]) * t]));
  function aim() {
    const set = POSES[innerWidth / innerHeight > 1.05 ? 'wide' : 'tall'], c = current(), i = Math.floor(c), t = c - i;
    const p = mix(set[zones[i]], set[zones[Math.min(i + 1, zones.length - 1)]], t * t * (3 - 2 * t));
    const box = $('inside').getBoundingClientRect(), into = Math.min(1, Math.max(0, (-box.top + innerHeight * .1) / (innerHeight * .9)));
    p.open = box.top < innerHeight && box.bottom > 0 ? into * into * (3 - 2 * into) * Math.min(1, Math.max(0, (box.bottom - innerHeight * .55) / (innerHeight * .45))) : 0;
    p.az += Math.min(1, Math.max(0, -box.top / (box.height - innerHeight))) * 22 * (box.bottom > 0 ? 1 : 0) * (i === 3 && t === 0 ? 1 : 1 - t);
    const ratio = innerWidth / innerHeight; if (ratio <= 1.05) p.width *= Math.min(1.45, Math.max(1, ratio / .52)); // tablets: step back a little
    if (reduced) p.open = Math.round(p.open);
    Object.assign(kb.goal, p); if (reduced) kb.snap();
  }
  const tags = [...$('labels').children];
  function placeLabels() {
    const open = kb.goal.open;
    if (innerWidth <= 900) return tags.forEach(p => { p.style.transform = 'none'; p.style.opacity = Math.max(0, open * 3 - 2); }); // phones: a plain list under the picture
    const rect = $('labels').parentElement.getBoundingClientRect(); let floor = -1e9;
    tags.forEach(p => {
      const [x, y] = kb.project(p.dataset.layer, 8.8, -1);
      const X = Math.min(innerWidth - 224, x + 8), Y = Math.max(y - 14 - rect.top, floor + 74); floor = Y;
      p.style.transform = `translate(${X}px, ${Y}px)`; p.style.opacity = Math.max(0, open * 3 - 2);
    });
  }

  let running = false, last = 0, quiet = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    aim(); const moved = kb.step(dt); if (kb.goal.open > .3) placeLabels(); else tags.forEach(p => { p.style.opacity = 0; });
    quiet = moved ? 0 : quiet + 1;
    if (quiet > 5 || document.hidden) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function wake() { if (kb && !running) { running = true; quiet = 0; last = performance.now(); requestAnimationFrame(frame); } else quiet = 0; }
  const bar = document.querySelector('.bar');
  const onScroll = () => { bar.classList.toggle('on', scrollY > innerHeight * .4); if (brush && zone() !== 'build') pickBrush(null); wake(); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { if (kb) kb.resize(); wake(); });
  document.addEventListener('visibilitychange', wake);

  /* ---------- Race ---------- */
  const LINES = ['mint first, then sugar, then more sugar', 'the quick camel jumps over the lazy cat', 'pour it from high up or do not pour it', 'nobody leaves before the third glass'];
  const LIMIT = 20; let line = 0, began = 0, timer = 0, rest = 0; // rest: ignore leftover typing right after a race
  const input = $('raceInput');
  function paintLine() {
    const goal = LINES[line], v = input.value; $('line').textContent = '';
    [...goal].forEach((c, i) => { const s = document.createElement('span'); s.textContent = c; s.className = i < v.length ? (v[i] === c ? 'ok' : 'bad') : i === v.length ? 'now' : ''; $('line').append(s); });
  }
  function resetRace(message) { cancelAnimationFrame(timer); began = 0; rest = performance.now() + 1200; line = (line + 1) % LINES.length; input.value = ''; $('kettle').style.setProperty('--left', 1); paintLine(); if (message) $('result').textContent = message; }
  function tick() {
    const left = 1 - (performance.now() - began) / 1000 / LIMIT; $('kettle').style.setProperty('--left', Math.max(0, left));
    if (left <= 0) return resetRace('The kettle won. Here is another line, try again.');
    timer = requestAnimationFrame(tick);
  }
  input.addEventListener('input', () => {
    if (performance.now() < rest) { input.value = ''; return; }
    if (!began && input.value) { began = performance.now(); $('result').textContent = ''; tick(); }
    if (touch) { const c = 'Key' + input.value.slice(-1).toUpperCase(); if (kb && kb.keys.has(c)) { down(c); setTimeout(() => up(c), 90); } }
    paintLine();
    if (input.value === LINES[line]) {
      const s = (performance.now() - began) / 1000, wpm = Math.round(LINES[line].length / 5 / s * 60), best = Math.max(wpm, load('best', 0)); save('best', best);
      resetRace(`${wpm} words a minute, ${(LIMIT - s).toFixed(1)} seconds to spare. Your best is ${best}.`);
    }
  });
  paintLine();

  /* ---------- Three feels ---------- */
  const X = i => 6 + i / 8 * 288, Y = g => 128 - (g - 20) / 60 * 112;
  $('feels').innerHTML = SHOP.switches.map(s => {
    const p = s.curve.map((g, i) => [X(i), Y(g)]), at = i => p[Math.min(8, Math.max(0, i))]; let d = `M${p[0]}`;
    for (let i = 1; i < p.length; i++) { // Catmull-Rom spline
      const [a, b, c, e] = [at(i - 2), at(i - 1), at(i), at(i + 1)];
      d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`;
    }
    const peak = s.curve.indexOf(Math.max(...s.curve.slice(0, 5)));
    return `<article class="feel" data-feel="${s.id}"><h3>${s.name}</h3><b>${s.kind}</b><p>${s.text}</p>
      <svg viewBox="0 0 300 150" role="img" aria-label="Force curve: starts at ${s.curve[0]} grams, ${s.id === 'zit' ? 'rises evenly' : `peaks at ${s.curve[peak]} grams`}, ends at ${s.curve[8]} grams">
      <path class="area" d="${d}L294 134L6 134Z"/>${s.id === 'zit' ? '' : `<text x="${X(peak)}" y="${Y(s.curve[peak]) - 9}" text-anchor="middle">${s.curve[peak]} g</text>`}
      <text x="294" y="${Y(s.curve[8]) - 9}" text-anchor="end">${s.curve[8]} g</text><text x="6" y="149">0 mm</text><text x="294" y="149" text-anchor="end">4 mm</text><circle class="dot" r="7"/></svg>
      <button type="button" class="button">Hear ${s.name}</button></article>`;
  }).join('');
  $('feels').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const card = b.closest('.feel'), id = card.dataset.feel, s = byId(SHOP.switches, id);
    build.feel = id; syncForm(); restyle(); muted = false; $('mute').setAttribute('aria-pressed', false);
    const beat = [0, .13, .24, .42, .53, .74, .85, 1.02]; beat.forEach((t, i) => { KeySound.down(id, i === 7 ? 5 : 1, t); KeySound.up(id, t + .07); });
    if (reduced) return;
    const dot = card.querySelector('.dot'), t0 = performance.now(); card.classList.add('playing');
    (function run() {
      const t = (performance.now() - t0) / 1000; if (t > 1.2) return card.classList.remove('playing');
      const last = Math.max(...beat.filter(x => x <= t)), k = Math.max(0, 1 - Math.abs((t - last) / .05 - 1)) * 8, i = Math.min(7, Math.floor(k));
      dot.setAttribute('cx', X(k)); dot.setAttribute('cy', Y(s.curve[i] + (s.curve[i + 1] - s.curve[i]) * (k - i))); requestAnimationFrame(run);
    })();
  });

  /* ---------- Builder ---------- */
  const pill = (name, id, label) => `<label class="pill"><input type="radio" name="${name}" value="${id}" id="${name}-${id}">${label}</label>`;
  const extra = p => p ? `, +€${p}` : '';
  $('ways').innerHTML = SHOP.colourways.map(w => `<label class="way" style="--a:${w.letters};--b:${w.mods};--c:${w.accent};--case:${w.case}"><input type="radio" name="way" value="${w.id}" id="way-${w.id}"><i></i>${w.name}</label>`).join('');
  $('cases').innerHTML = SHOP.cases.map(c => pill('case', c.id, c.name + extra(c.price))).join('');
  $('switches').innerHTML = SHOP.switches.map(s => pill('feel', s.id, s.name + extra(s.price))).join('');
  $('letters').innerHTML = pill('letters', 'qwerty', 'QWERTY') + pill('letters', 'azerty', 'AZERTY');
  const PAINT_NAMES = ['White', 'Pink', 'Orange', 'Yellow', 'Green', 'Sky blue', 'Blue', 'Violet', 'Black'];
  $('paints').innerHTML = SHOP.paints.map((c, i) => `<button type="button" style="--c:${c}" data-c="${c}" aria-pressed="false" aria-label="Paint with ${PAINT_NAMES[i].toLowerCase()}"></button>`).join('');
  function syncForm() { [['way', build.way], ['case', build.case], ['feel', build.feel], ['letters', build.azerty ? 'azerty' : 'qwerty']].forEach(([n, v]) => { const r = $(`${n}-${v}`); if (r) r.checked = true; }); }
  function pickBrush(c) {
    brush = c; document.body.classList.toggle('painting', !!c);
    $('paints').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c));
    $('paintHint').textContent = c ? 'Now tap the keys' : 'Pick a colour first';
  }
  $('paints').onclick = e => { const c = e.target.dataset.c; if (c) pickBrush(brush === c ? null : c); };
  $('clearPaint').onclick = () => { build.paint = {}; restyle(); };
  $('builder').addEventListener('change', e => {
    const { name, value } = e.target; if (name === 'letters') build.azerty = value === 'azerty'; else build[name] = value;
    restyle(); if (name === 'feel' && !muted) [0, .12, .24].forEach(t => { KeySound.down(value, 1, t); KeySound.up(value, t + .06); });
  });
  $('builder').addEventListener('submit', e => {
    e.preventDefault(); pickBrush(null);
    const paint = { ...build.paint }, key = JSON.stringify([build.way, build.case, build.feel, build.azerty, paint]), same = bag.find(i => i.key === key);
    if (same) same.qty = Math.min(9, same.qty + 1);
    else bag.push({ key, ...build, paint, qty: 1, photo: kb ? kb.photo() : '', page: byId(SHOP.colourways, build.way).page });
    drawBag(); openBag();
  });

  /* ---------- Bag ---------- */
  const describe = i => [byId(SHOP.cases, i.case).name + ' case', byId(SHOP.switches, i.feel).name + ' feel', i.azerty ? 'AZERTY' : 'QWERTY', Object.keys(i.paint).length ? `${Object.keys(i.paint).length} painted key${Object.keys(i.paint).length > 1 ? 's' : ''}` : ''].filter(Boolean).join(', ');
  const total = () => bag.reduce((s, i) => s + price(i) * i.qty, 0);
  function drawBag() {
    $('items').textContent = '';
    bag.forEach((item, n) => {
      const li = document.createElement('li'), name = byId(SHOP.colourways, item.way).name;
      if (item.photo) { const im = new Image(); im.src = item.photo; im.alt = `Your Taktak One in ${name}`; im.style.background = item.page; li.append(im); }
      li.insertAdjacentHTML('beforeend', `<div class="row"><b>Taktak One, ${name}</b><b>€${price(item) * item.qty}</b></div><p>${describe(item)}</p>
        <div class="qty"><button type="button" data-n="${n}" data-by="-1" aria-label="${item.qty === 1 ? 'Remove' : 'One fewer'}">−</button><output>${item.qty}</output><button type="button" data-n="${n}" data-by="1" aria-label="One more">+</button></div>`);
      $('items').append(li);
    });
    $('bagCount').textContent = bag.reduce((s, i) => s + i.qty, 0); $('bagTotal').textContent = '€' + total();
    $('bagEmpty').hidden = bag.length > 0; $('bagFoot').hidden = !bag.length; save('bag', bag);
  }
  $('items').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const i = bag[b.dataset.n]; i.qty = Math.min(9, i.qty + +b.dataset.by); if (i.qty < 1) bag.splice(b.dataset.n, 1); drawBag(); };
  const openBag = () => $('bag').showModal();
  $('openBag').onclick = openBag; $('closeBag').onclick = () => $('bag').close();
  $('bag').addEventListener('click', e => { if (e.target === $('bag') || e.target.closest('[data-close]')) $('bag').close(); });
  function orderText() {
    const name = $('buyer').value.trim(), city = $('city').value.trim();
    if (!name || !city) { $('bagError').textContent = 'Add your name and city so we can reply with a delivery date.'; (name ? $('city') : $('buyer')).focus(); return null; }
    $('bagError').textContent = '';
    return [`Hello ${SHOP.name}, I would like to order:`, ...bag.map(i => {
      const p = Object.entries(i.paint).map(([k, c]) => `${k.replace(/^Key|^Digit/, '')} ${c}`).join(', ');
      return `${i.qty} x Taktak One, ${byId(SHOP.colourways, i.way).name} (${describe(i)}) €${price(i) * i.qty}${p ? `\n   Painted: ${p}` : ''}`;
    }), `Total: €${total()}`, `Name: ${name}`, `Deliver to: ${city}`].join('\n');
  }
  $('order').onclick = e => { const t = orderText(); if (!t) return e.preventDefault(); $('order').href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(t)}`; };
  $('copyOrder').onclick = async () => { const t = orderText(); if (!t) return; try { await navigator.clipboard.writeText(t); $('copyOrder').textContent = 'Order copied'; } catch { $('bagError').textContent = 'Your browser blocked copying. Use the WhatsApp button.'; } };
  let toastTimer; function toast(t) { $('toast').textContent = t; $('toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 1400); }

  /* ---------- Start ---------- */
  syncForm(); drawBag(); if (kb) { kb.resize(); kb.knob(volume); aim(); kb.snap(); }
  restyle(); onScroll();
  if (document.fonts) document.fonts.load("700 40px 'Anybody'").then(restyle, () => {});

  // Keep typed order details when a hosted preview reloads itself
  const hot = window.claude && window.claude.hot, fields = ['buyer', 'city'];
  if (hot && hot.snapshot) hot.snapshot(() => Object.fromEntries(fields.map(f => [f, $(f).value])));
  if (hot && hot.ready) hot.ready(d => fields.forEach(f => { if (d && d[f]) $(f).value = d[f]; }));
})();
