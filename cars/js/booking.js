/* Booking logic shared by the page: dates, prices, form and WhatsApp message.
   Reads window.SITE (js/config.js). Markup hooks are data-* attributes, see README. */
(function () {
  'use strict';
  const SITE = window.SITE;
  const DAY = 86400000;
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const toIso = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const toUtc = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  const addDays = (iso, n) => new Date(toUtc(iso) + n * DAY).toISOString().slice(0, 10);
  const longDate = (iso) =>
    new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
      .format(toUtc(iso));

  const today = toIso(new Date());
  const last = addDays(today, 540);
  const state = {
    from: addDays(today, 7),
    to: addDays(today, 14),
    place: SITE.places[0].id,
    car: SITE.cars[0].id,
    currency: 'DH',
    trip: ''
  };

  const days = () => Math.round((toUtc(state.to) - toUtc(state.from)) / DAY);
  const car = (id) => SITE.cars.find((c) => c.id === id);
  const number = (n) => new Intl.NumberFormat('fr-FR').format(n);
  const money = (dh) =>
    state.currency === 'EUR' ? `≈ ${number(Math.round(dh / SITE.eurRate))} €` : `${number(dh)} DH`;
  const plural = (n) => `${n} jour${n > 1 ? 's' : ''}`;

  /* Write the state into every bound element. The focused date field is left
     alone so that typing a date by hand is never interrupted. */
  function sync(force) {
    $$('[data-from]').forEach((el) => {
      el.min = today; el.max = last;
      if (force || el !== document.activeElement) el.value = state.from;
    });
    $$('[data-to]').forEach((el) => {
      el.min = addDays(state.from, 1); el.max = addDays(last, 90);
      if (force || el !== document.activeElement) el.value = state.to;
    });
    $$('[data-place]').forEach((el) => { el.value = state.place; });
    $$('[data-car-select]').forEach((el) => { el.value = state.car; });
    $$('[data-days]').forEach((el) => { el.textContent = plural(days()); });
    $$('[data-total]').forEach((el) => {
      const c = car(el.dataset.total || state.car);
      el.textContent = money(c.price * days());
    });
    $$('[data-rate]').forEach((el) => {
      const c = car(el.dataset.rate || state.car);
      el.textContent = `${money(c.price)} par jour`;
    });
    $$('[data-currency]').forEach((el) =>
      el.setAttribute('aria-pressed', String(el.dataset.currency === state.currency)));
    document.dispatchEvent(new CustomEvent('booking:change'));
  }

  function setFrom(v) {
    if (!v || v < today || v > last) return;
    const length = days();
    state.from = v;
    if (state.to <= v) state.to = addDays(v, length);
    sync();
  }
  function setTo(v) {
    if (!v || v <= state.from || v > addDays(last, 90)) return;
    state.to = v;
    sync();
  }

  /* ---------- Form ---------- */
  const dialog = document.getElementById('book');
  const form = dialog.querySelector('form');
  const result = dialog.querySelector('[data-result]');

  function placeFields() {
    const p = SITE.places.find((x) => x.id === state.place);
    $$('[data-extra]', form).forEach((el) => {
      const on = p.ask === el.dataset.extra;
      el.hidden = !on;
      el.querySelector('input').disabled = !on;
    });
    checkSunday();
  }

  function checkSunday() {
    const hint = form.querySelector('[data-hours-hint]');
    const time = form.elements.time.value;
    const sunday = new Date(toUtc(state.from)).getUTCDay() === 0;
    const closed = SITE.sunday && sunday && time && (time < SITE.sunday[0] || time > SITE.sunday[1]);
    hint.hidden = !closed;
  }

  function open(carId, trip) {
    if (carId) state.car = carId;
    if (trip !== undefined) state.trip = trip;
    result.hidden = true;
    sync(true);
    placeFields();
    dialog.showModal();
  }

  function setError(name, text) {
    const input = form.elements[name];
    const box = document.getElementById(`${name}-error`);
    input.setAttribute('aria-invalid', String(Boolean(text)));
    box.textContent = text;
    box.hidden = !text;
    return text ? input : null;
  }

  function message() {
    const f = form.elements;
    const c = car(state.car);
    const p = SITE.places.find((x) => x.id === state.place);
    const lines = [
      `Bonjour ${SITE.name}, je voudrais réserver une voiture.`,
      '',
      `Voiture : ${c.brand} ${c.name}`,
      `Départ : ${longDate(state.from)} à ${f.time.value}`,
      `Retour : ${longDate(state.to)} (${plural(days())})`,
      `Prise en charge : ${p.label}`
    ];
    if (p.ask === 'flight' && f.flight.value.trim()) lines.push(`Vol : ${f.flight.value.trim()}`);
    if (p.ask === 'address') lines.push(`Adresse : ${f.address.value.trim()}`);
    if (state.trip) lines.push(`Trajet prévu : ${state.trip}`);
    lines.push(`Prix affiché : ${number(c.price * days())} DH, à confirmer`, '',
      `Nom : ${f.name.value.trim()}`, `Téléphone : ${f.phone.value.trim()}`);
    if (f.note.value.trim()) lines.push(`Remarque : ${f.note.value.trim()}`);
    return lines.join('\n');
  }

  /* In demo mode no number is set, so WhatsApp asks who to send the message to
     and the real agency never receives a test booking. */
  const waLink = (text) =>
    `https://wa.me/${SITE.demo ? '' : SITE.whatsapp}?text=${encodeURIComponent(text)}`;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = form.elements;
    const p = SITE.places.find((x) => x.id === state.place);
    const errors = [
      p.ask === 'address' &&
        setError('address', f.address.value.trim() ? '' : 'Écrivez l’adresse où livrer la voiture.'),
      setError('time', f.time.value ? '' : 'Choisissez une heure de départ.'),
      setError('name', f.name.value.trim().length > 1 ? '' : 'Écrivez votre nom.'),
      setError('phone', f.phone.value.replace(/\D/g, '').length >= 8 ? '' :
        'Écrivez un numéro complet, avec l’indicatif si vous êtes à l’étranger.')
    ].filter(Boolean);
    if (errors.length) { errors[0].focus(); return; }

    const url = waLink(message());
    const link = result.querySelector('a');
    link.href = url;
    result.hidden = false;
    link.focus();
    const tab = window.open(url, '_blank');
    if (tab) tab.opener = null;
  });

  /* ---------- Wiring ---------- */
  $$('[data-place]').forEach((el) => {
    el.innerHTML = SITE.places.map((p) => `<option value="${p.id}">${p.label}</option>`).join('');
  });
  $$('[data-car-select]').forEach((el) => {
    el.innerHTML = SITE.cars.map((c) => `<option value="${c.id}">${c.brand} ${c.name}</option>`).join('');
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-from]')) setFrom(t.value);
    else if (t.matches('[data-to]')) setTo(t.value);
    else if (t.matches('[data-place]')) { state.place = t.value; sync(); }
    else if (t.matches('[data-car-select]')) { state.car = t.value; sync(); }
    if (form.contains(t)) placeFields();
  });
  document.addEventListener('focusout', (e) => {
    if (e.target.matches('[data-from],[data-to]')) sync(true);
  });
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-book]');
    if (opener) return open(opener.dataset.book || undefined);
    const cur = e.target.closest('[data-currency]');
    if (cur) { state.currency = cur.dataset.currency; return sync(); }
    if (e.target.closest('[data-close]') || e.target === dialog) dialog.close();
  });

  $$('[data-tel]').forEach((el) => { el.href = `tel:+${SITE.phone}`; });
  $$('[data-phone]').forEach((el) => { el.textContent = SITE.phoneLabel; });
  $$('[data-demo]').forEach((el) => { el.hidden = !SITE.demo; });

  window.Booking = { state, sync, open, days, car, money, waLink };
})();
