(() => {
  const $ = id => document.getElementById(id);
  const DAY = 864e5, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const today = midnight(new Date());
  const cache = new Map();
  const nightOf = d => { const k = d.getTime(); if (!cache.has(k)) cache.set(k, Astro.night(d)); return cache.get(k); };
  const longDate = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const store = {
    get() { try { return JSON.parse(localStorage.getItem('oumlil-booking')) || {}; } catch { return {}; } },
    set(v) { try { localStorage.setItem('oumlil-booking', JSON.stringify(v)); } catch { /* private mode */ } }
  };

  /* ---------- Booking state ---------- */
  const saved = store.get();
  const state = {
    date: saved.date && new Date(saved.date) >= today ? midnight(new Date(saved.date)) : null,
    tent: CAMP.tents.some(t => t.id === saved.tent) ? saved.tent : 'caid',
    guests: saved.guests || 2, nights: saved.nights || 1, extras: saved.extras || [], dirham: !!saved.dirham
  };
  const tent = () => CAMP.tents.find(t => t.id === state.tent);
  const stayIsFree = (id, date, nights) => { for (let i = 0; i < nights; i++) if (CAMP.isFull(id, addDays(date, i))) return false; return true; };
  const firstFree = from => { let d = from; for (let i = 0; i < 400 && !stayIsFree(state.tent, d, state.nights); i++) d = addDays(d, 1); return d; };
  if (!state.date) state.date = firstFree(addDays(today, 1));
  let month = new Date(state.date.getFullYear(), state.date.getMonth(), 1);
  const lastMonth = new Date(today.getFullYear(), today.getMonth() + 12, 1);

  /* ---------- Moon drawing ---------- */
  function moonSVG({ lit, phase }) {
    const r = 20, rx = Math.abs(1 - 2 * lit) * r, waxing = phase < .5;
    const outer = waxing ? 1 : 0, inner = lit > .5 ? outer : 1 - outer;
    const shape = lit > .985 ? `<circle cx="24" cy="24" r="${r}" fill="#fbf3e4"/>` : lit < .015 ? ''
      : `<path fill="#fbf3e4" d="M24 4A${r} ${r} 0 0 ${outer} 24 44A${rx.toFixed(2)} ${r} 0 0 ${inner} 24 4Z"/>`;
    return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="${r}" fill="#352f66"/>${shape}</svg>`;
  }
  const phaseName = ({ lit, phase }) => lit < .03 ? 'New moon' : lit > .97 ? 'Full moon'
    : Math.abs(lit - .5) < .08 ? (phase < .5 ? 'First quarter' : 'Last quarter')
    : (phase < .5 ? 'Waxing ' : 'Waning ') + (lit < .5 ? 'crescent' : 'gibbous');
  const hours = h => `${Math.floor(h)} h ${String(Math.round(h % 1 * 60 / 5) * 5 % 60).padStart(2, '0')}`;
  function advice(n) {
    if (n.darkHours > 8) return 'Dark all night. The Milky Way at its best.';
    if (n.darkHours > 4) return n.phase < .5 ? 'The moon sets early, then the stars take over.' : 'Dark until the moon rises. Look up after dinner.';
    if (n.lit > .9) return 'Bright enough to walk the ridge without a torch.';
    return n.phase < .5 ? 'Moonlit dunes in the evening, stars before dawn.' : 'A short dark spell after dinner, then moonlight.';
  }

  /* ---------- Calendar ---------- */
  function drawCalendar() {
    $('monthName').textContent = month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    $('prev').disabled = month <= today; $('next').disabled = month >= lastMonth;
    const lead = (month.getDay() + 6) % 7, count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    let html = '';
    for (let i = 1; i <= count; i++) {
      const d = new Date(month.getFullYear(), month.getMonth(), i), n = nightOf(d), past = d < today, full = !past && CAMP.isFull(state.tent, d);
      const chosen = d >= state.date && d < addDays(state.date, state.nights);
      html += `<button type="button" class="day${full ? ' full' : ''}" data-day="${i}" ${i === 1 ? `style="grid-column-start:${lead + 1}"` : ''} ${past || full ? 'disabled' : ''}
        aria-pressed="${chosen}" aria-label="${longDate(d)}, ${phaseName(n).toLowerCase()}, ${full ? 'full' : hours(n.darkHours) + ' of moonless dark'}">
        ${moonSVG(n)}<span>${i}</span><i style="--dark:${Math.round(n.darkHours / 12 * 100)}%"></i></button>`;
    }
    $('days').innerHTML = html;
  }
  $('days').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = new Date(month.getFullYear(), month.getMonth(), +b.dataset.day);
    if (!stayIsFree(state.tent, d, state.nights)) state.nights = 1;
    state.date = d; update(); $('days').querySelector(`[data-day="${b.dataset.day}"]`).focus();
  });
  $('days').addEventListener('keydown', e => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], b = e.target.closest('button'); if (!by || !b) return;
    e.preventDefault();
    for (let n = +b.dataset.day + by; ; n += by) { const t = $('days').querySelector(`[data-day="${n}"]`); if (!t) break; if (!t.disabled) { t.focus(); break; } }
  });
  const turn = by => { month = new Date(month.getFullYear(), month.getMonth() + by, 1); drawCalendar(); };
  $('prev').onclick = () => turn(-1); $('next').onclick = () => turn(1);
  $('darkest').onclick = () => {
    for (let i = 1; i < 60; i++) {
      const d = addDays(state.date, i);
      if (nightOf(d).lit < .06 && stayIsFree(state.tent, d, state.nights)) { state.date = d; month = new Date(d.getFullYear(), d.getMonth(), 1); return update(); }
    }
  };

  /* ---------- Form ---------- */
  $('tentChoice').insertAdjacentHTML('beforeend', CAMP.tents.map(t =>
    `<label><input type="radio" name="tent" value="${t.id}"><b>${t.name}</b><span>up to ${t.guests}</span><span data-price="${t.price}"></span></label>`).join(''));
  $('extras').insertAdjacentHTML('beforeend', CAMP.extras.map(x =>
    `<label><input type="checkbox" id="x-${x.id}" value="${x.id}"${state.extras.includes(x.id) ? ' checked' : ''}><span>${x.name}</span><span data-price="${x.price}" data-per="${x.per === 'guest' ? ' each' : ''}"></span></label>`).join(''));
  const money = eur => state.dirham ? `${(Math.round(eur * CAMP.madPerEuro / 10) * 10).toLocaleString('en-GB')} DH` : `€${eur}`;

  function price() {
    const t = tent();
    let total = (t.price + Math.max(0, state.guests - 2) * t.extraGuest) * state.nights;
    CAMP.extras.forEach(x => { if (state.extras.includes(x.id)) total += x.price * (x.per === 'guest' ? state.guests : 1); });
    return total;
  }
  function update() {
    state.guests = Math.min(state.guests, tent().guests);
    const n = nightOf(state.date), [, low] = CAMP.temps[state.date.getMonth()], t = tent();
    $('night').innerHTML = `${moonSVG(n)}<div><h3>${longDate(state.date)}</h3><p>${advice(n)}</p></div>
      <dl><div><dt>Sunset</dt><dd>${Astro.clock(n.sunset)}</dd></div><div><dt>Sunrise</dt><dd>${Astro.clock(n.sunrise)}</dd></div>
      <div><dt>Moon lit</dt><dd>${Math.round(n.lit * 100)}%</dd></div><div><dt>Moonless</dt><dd>${hours(n.darkHours)}</dd></div></dl>`;
    document.querySelectorAll('[name=tent]').forEach(r => { r.checked = r.value === state.tent; r.disabled = !stayIsFree(r.value, state.date, state.nights); });
    document.querySelectorAll('[data-price]').forEach(e => { e.textContent = money(+e.dataset.price) + (e.dataset.per || ''); });
    $('guests').textContent = state.guests; $('nights').textContent = state.nights;
    const set = (k, by, off) => { document.querySelector(`[data-step=${k}][data-by="${by}"]`).disabled = off; };
    set('guests', -1, state.guests <= 1); set('guests', 1, state.guests >= t.guests);
    set('nights', -1, state.nights <= 1); set('nights', 1, state.nights >= 5 || !stayIsFree(state.tent, state.date, state.nights + 1));
    $('sum').textContent = `${t.name}, ${state.nights} night${state.nights > 1 ? 's' : ''}, ${state.guests} guest${state.guests > 1 ? 's' : ''}`;
    $('total').textContent = money(price());
    $('currency').textContent = state.dirham ? 'Show in euro' : 'Show in dirham'; $('currency').setAttribute('aria-pressed', state.dirham);
    $('coldLine').textContent = `In ${state.date.toLocaleDateString('en-GB', { month: 'long' })}, nights drop to around ${low} °C and afternoons reach about ${CAMP.temps[state.date.getMonth()][0]} °C. ${low < 10 ? 'Every bed has two wool blankets, and there are more in the chest.' : 'The tents stay open on both sides so the air moves.'}`;
    drawCalendar(); if (view) { view.moon(n.lit, n.phase); wake(); }
    store.set({ ...state, date: state.date.getTime() });
  }
  $('tentChoice').addEventListener('change', e => { state.tent = e.target.value; update(); });
  $('extras').addEventListener('change', () => { state.extras = [...$('extras').querySelectorAll(':checked')].map(i => i.value); update(); });
  document.querySelectorAll('[data-step]').forEach(b => { b.onclick = () => { state[b.dataset.step] += +b.dataset.by; update(); }; });
  $('currency').onclick = () => { state.dirham = !state.dirham; update(); };

  $('request').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('guestName').value.trim();
    if (!name) { $('error').textContent = 'Add your name so we know who to expect.'; $('guestName').focus(); return; }
    $('error').textContent = '';
    const extras = CAMP.extras.filter(x => state.extras.includes(x.id)).map(x => x.name), n = nightOf(state.date);
    const text = [`Hello ${CAMP.name}, I would like to request a stay.`, `Name: ${name}`, `Arrival: ${longDate(state.date)} ${state.date.getFullYear()} (${phaseName(n).toLowerCase()})`,
      `Nights: ${state.nights}`, `Tent: ${tent().name}`, `Guests: ${state.guests}`, extras.length ? `Extras: ${extras.join(', ')}` : '', `Total shown: ${money(price())}`].filter(Boolean).join('\n');
    $('message').value = text; $('whatsapp').href = `https://wa.me/${CAMP.whatsapp}?text=${encodeURIComponent(text)}`; $('copy').textContent = 'Copy text';
    $('done').showModal();
  });
  $('guestName').addEventListener('input', () => { $('error').textContent = ''; });
  $('close').onclick = () => $('done').close();
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText($('message').value); $('copy').textContent = 'Copied'; }
    catch { $('message').select(); $('copy').textContent = 'Press Ctrl+C to copy'; }
  };
  $('phone').textContent = CAMP.phoneLabel;

  /* ---------- Tent floor plans (1 unit = 1 metre) ---------- */
  const bed = (x, y, w, h, pillows = 2) => `<rect class="soft" x="${x}" y="${y}" width="${w}" height="${h}" rx=".12"/><path class="ink" d="M${x} ${y + h * .42}h${w}"/>` +
    Array.from({ length: pillows }, (_, i) => `<rect class="soft" x="${x + .12 + i * (w - .12) / pillows}" y="${y + .12}" width="${(w - .12) / pillows - .12}" height=".42" rx=".12"/>`).join('');
  const rug = (x, y, w, h) => `<rect class="rug" x="${x}" y="${y}" width="${w}" height="${h}"/><path class="ink" d="M${x + .15} ${y + h / 2}l${(w - .3) / 4} ${-h / 2 + .15}l${(w - .3) / 4} ${h / 2 - .15}l${(w - .3) / 4} ${-h / 2 + .15}l${(w - .3) / 4} ${h / 2 - .15}l${-(w - .3) / 4} ${h / 2 - .15}l${-(w - .3) / 4} ${-h / 2 + .15}l${-(w - .3) / 4} ${h / 2 - .15}z"/>`;
  const bath = (x, y, w, h) => `<path class="ink" d="M${x} ${y}v${h * .62}M${x} ${y + h}h0"/><rect class="soft" x="${x + w - 1.05}" y="${y + .15}" width=".9" height=".9"/><circle class="solid" cx="${x + w - .6}" cy="${y + .6}" r=".07"/>
    <ellipse class="soft" cx="${x + .75}" cy="${y + .75}" rx=".24" ry=".32"/><rect class="soft" x="${x + .5}" y="${y + .15}" width=".5" height=".22"/><rect class="soft" x="${x + w - .65}" y="${y + h - 1.5}" width=".5" height=".8" rx=".1"/>`;
  const table = (x, y) => `<circle class="soft" cx="${x}" cy="${y}" r=".32"/><circle class="solid" cx="${x}" cy="${y}" r=".08"/>`;
  const inside = {
    poste: rug(1.4, 2.35, 2.2, 1.2) + bed(1.7, .25, 1.6, 2) + table(1.2, .7) + table(3.8, .7),
    caid: rug(1.1, 2.9, 3.2, 1.5) + bed(1.75, .25, 1.9, 2.1) + table(1.2, .7) + table(4.2, .7) + `<rect class="soft" x=".3" y="2.6" width=".85" height="2" rx=".12"/>` + bath(5.4, 0, 2.6, 5) + table(4.75, 2.9),
    famille: rug(4.55, 3.4, 3.1, 1.9) + bed(1.2, .25, 1.9, 2.1) + table(.7, .7) + table(3.6, .7) + bed(4.9, .25, 1, 2, 1) + bed(6.15, .25, 1, 2, 1) + bed(7.4, .25, 1, 2, 1)
      + `<path class="ink" stroke-dasharray=".25 .18" d="M4.35 0v6"/>` + rug(1, 3.4, 2.4, 1.6) + bath(9.1, 0, 2.9, 6)
  };
  const widest = Math.max(...CAMP.tents.map(t => t.width));
  const drawPlans = () => {
    $('plans').innerHTML = CAMP.tents.map(t => {
      const w = t.width, d = t.depth, m = .5, door = t.id === 'caid' ? 2.7 : w / 2, ropes = [];
      for (let x = 0; x <= w + .01; x += w / Math.round(w / 2)) ropes.push(`M${x} 0v-${m}M${x} ${d}v${Math.abs(x - door) < 1 ? 0 : m}`);
      return `<article class="plan" style="--share:${(t.width + 1) / (widest + 1) * 100}">
        <div class="draw"><svg viewBox="${-m} ${-m} ${w + 2 * m} ${d + 2 * m + .75}" stroke-width=".045" role="img" aria-label="Floor plan of the ${t.name} tent, ${w} by ${d} metres">
          <path class="ink" d="${ropes.join('')}M0 0l-${m} -${m}M${w} 0l${m} -${m}M0 ${d}l-${m} ${m}M${w} ${d}l${m} ${m}"/>
          <rect class="cloth" width="${w}" height="${d}" stroke-width=".12"/>${inside[t.id]}
          <path stroke="#eba75f" stroke-width=".2" d="M${door - .6} ${d}h1.2"/><path class="ink" d="M${door - .6} ${d}q.1 .55 -.1 .75M${door + .6} ${d}q-.1 .55 .1 .75"/>
          <path class="ink" d="M0 ${d + .82}h${w}M0 ${d + .7}v.24M${w} ${d + .7}v.24"/>
          <rect x="${w / 2 - .62}" y="${d + .6}" width="1.24" height=".45" fill="#eba75f"/><text x="${w / 2}" y="${d + .97}" text-anchor="middle">${w} m</text>
        </svg></div>
        <h3>${t.name}</h3><p>${t.line}</p><p class="price">€${t.price} a night, sleeps ${t.guests}</p>
        <a class="plain" href="#book" data-choose="${t.id}">Choose ${t.name}</a></article>`;
    }).join('');
  };
  drawPlans();
  $('plans').addEventListener('click', e => {
    const id = e.target.dataset.choose; if (!id) return;
    state.tent = id; if (!stayIsFree(id, state.date, state.nights)) { state.date = firstFree(state.date); month = new Date(state.date.getFullYear(), state.date.getMonth(), 1); }
    update();
  });

  /* ---------- Roads ---------- */
  const ROADS = [['Errachidia airport', 130, '2 h'], ['Fes', 470, '7 h 30'], ['Marrakech', 560, '9 h 30'], ['Casablanca', 640, '10 h']];
  $('roads').innerHTML = ROADS.map(([n, km, h]) => `<li><b>${n}</b><div><i style="--w:${(km / 640 * 74).toFixed(1)}%"></i><span>${h}, ${km} km</span></div></li>`).join('');

  /* ---------- 3D night, driven by scroll ---------- */
  let view = null, wake = () => {};
  const tonight = nightOf(today), chapters = [...document.querySelectorAll('.chapter')], header = document.querySelector('.bar');
  const times = [tonight.sunset - 2 * 36e5, tonight.sunset, tonight.sunset + 2.25 * 36e5, tonight.sunset + 7.5 * 36e5, tonight.sunrise + 15 * 60e3];
  const labels = ['Afternoon', 'Sunset', 'Dinner', 'Deep night', 'Sunrise'];
  $('moonLine').textContent = `At one o’clock the camp is dark. Tonight the moon is ${Math.round(tonight.lit * 100)}% lit, and there are ${hours(tonight.darkHours)} without it in the sky.`
    .replace(/there are 0 h 00 without it in the sky/, 'it stays up all night, so the dunes glow');

  function progress() {
    const mid = scrollY + innerHeight / 2, c = chapters.map(e => e.offsetTop + e.offsetHeight / 2); c[0] = innerHeight / 2;
    if ($('end').getBoundingClientRect().top < innerHeight * 1.2) return 4;
    for (let i = 0; i < 4; i++) if (mid < c[i + 1]) return i + Math.max(0, (mid - c[i]) / (c[i + 1] - c[i]));
    return 4;
  }
  function tick(p) {
    const i = Math.min(3, Math.floor(p)), k = p - i, u = p / 4;
    $('clockTime').textContent = Astro.clock(times[i] + (times[i + 1] - times[i]) * k);
    $('clockLabel').textContent = labels[Math.round(p)];
    const x = 6 + 188 * u, y = (1 - u) ** 2 * 62 + 2 * u * (1 - u) * -34 + u * u * 62;
    $('clockDot').setAttribute('cx', x); $('clockDot').setAttribute('cy', y);
  }
  try { view = createScene($('scene')); } catch (err) { console.warn('3D view unavailable, using the plain background.', err); }

  let shown = progress(), running = false, last = 0;
  const visible = () => !document.hidden && ($('story').getBoundingClientRect().bottom > 0 || $('end').getBoundingClientRect().top < innerHeight);
  let frames = 0, spent = 0; // slow phones get fewer pixels instead of a slow page
  function frame(now) {
    if (!visible()) { running = false; return; }
    const goal = progress(), dt = Math.min(.1, (now - last) / 1000); last = now;
    if (dt > 0 && dt < .1) { spent += dt; if (++frames === 40) { if (view && spent / 40 > .03) view.slower(); frames = spent = 0; } }
    shown = reduced || Math.abs(goal - shown) > 1.6 ? goal : shown + (goal - shown) * (1 - Math.exp(-dt * 5));
    tick(shown);
    if (view) { view.set(shown); view.render(reduced ? 20 : now / 1000); }
    if (reduced && Math.abs(goal - shown) < .001) { running = false; return; }
    requestAnimationFrame(frame);
  }
  wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', () => { header.classList.toggle('solid', $('story').getBoundingClientRect().bottom < 80 && $('end').getBoundingClientRect().top > 60); wake(); }, { passive: true });
  addEventListener('resize', () => { if (view) view.resize(); wake(); });
  document.addEventListener('visibilitychange', wake);
  if (view && !reduced && matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => view.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });

  update(); wake();

  // Keep a half-typed name when a hosted preview reloads itself
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ name: $('guestName').value }));
  if (hot && hot.ready) hot.ready(d => { if (d && d.name) $('guestName').value = d.name; });
})();
