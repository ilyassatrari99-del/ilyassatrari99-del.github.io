(() => {
  const { $, $$, money, Film, Spin } = Kit;
  new Film($('#film'), 80);

  /* The island, hour by hour */
  const H = SITE.hours, ids = Object.keys(H), spin = new Spin($('#turn'), ids), day = $('#day');
  let hour = null;
  ids.forEach(id => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.id = id; b.textContent = H[id].label;
    b.addEventListener('click', () => at(id)); $('#hours').append(b);
  });
  $('#hours').addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault(); at(ids[(ids.indexOf(hour) + d + ids.length) % ids.length]); $(`#hours [data-id=${hour}]`).focus();
  });
  function at(id) {
    hour = id; day.dataset.hour = id; spin.show(id); $('#day-line').textContent = H[id].line;
    $$('#hours button').forEach(b => { const on = b.dataset.id === id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  }
  at(ids[0]);

  /* The plan */
  const rooms = $$('[data-room]');
  function enter(id) {
    const r = SITE.rooms[id]; rooms.forEach(g => { const on = g.dataset.room === id; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on); });
    $('#room-img').src = `film/l/${String(r.frame).padStart(4, '0')}.webp`; $('#room-name').textContent = r.name; $('#room-line').textContent = r.line;
  }
  rooms.forEach(g => {
    g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0); g.setAttribute('aria-label', SITE.rooms[g.dataset.room].name);
    g.addEventListener('click', () => enter(g.dataset.room));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(g.dataset.room); } });
  });
  enter('living');

  /* The dates */
  const show = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), say = $('#sumup'), ask = $('#ask'); let trip = null;
  say.textContent = `${money(SITE.night)} a night, ${SITE.minNights} nights or more.`;
  new Stay($('#cal'), {
    min: SITE.minNights, taken: d => SITE.taken.some(([a, b]) => d.getDate() >= a && d.getDate() <= b),
    change: t => {
      trip = t.to ? t : null; ask.disabled = !trip; $('#note').textContent = '';
      say.textContent = t.note || (trip ? `${show(t.from)} to ${show(t.to)}, ${t.nights} nights. ${money(t.nights * SITE.night + SITE.cleaning)} with cleaning.` : `Arriving ${show(t.from)}. Now tap the day you leave.`);
    }
  });
  ask.addEventListener('click', () => {
    if (!trip) return;
    const text = `Hello ${SITE.name}, is the villa free from ${show(trip.from)} to ${show(trip.to)} (${trip.nights} nights)?`;
    if (SITE.whatsapp) open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    else $('#note').textContent = 'This is a demo, so nothing was sent.';
  });
})();
