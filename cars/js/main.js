/* Location de voitures page: showroom, price list and leasing request. */
(function () {
  'use strict';
  const SITE = window.SITE;
  const { state, sync, car, waLink } = window.Booking;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('stage');

  $('picker').innerHTML = SITE.cars.map((c) =>
    `<button type="button" data-pick="${c.id}">
      <img src="images/${c.id}-m.jpg" alt="" width="900" height="600" style="object-position:${c.pos}">
      <span>${c.name}</span></button>`).join('');

  $('list').innerHTML = [...SITE.cars].sort((a, b) => a.price - b.price).map((c) =>
    `<li>
      <img src="images/${c.id}-m.jpg" alt="${c.brand} ${c.name}" width="900" height="600" loading="lazy" style="object-position:${c.pos}">
      <h3><span>${c.brand}</span> ${c.name}</h3>
      <p class="spec">${c.kind}, ${c.seats} places<br><span data-rate="${c.id}"></span></p>
      <p class="price" data-total="${c.id}"></p>
      <button type="button" class="button line" data-book="${c.id}" aria-label="Réserver ${c.art} ${c.brand} ${c.name}">Réserver</button>
    </li>`).join('');

  let shown = '';
  function show() {
    const c = car(state.car);
    if (shown === c.id) return;
    const first = !shown;
    shown = c.id;
    $('brand').textContent = c.brand;
    $('model').textContent = c.name;
    document.querySelectorAll('[data-pick]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.pick === c.id)));

    const img = new Image();
    img.alt = `${c.brand} ${c.name}`;
    img.sizes = '(max-width:820px) 100vw, 66vw';
    img.srcset = `images/${c.id}-m.jpg 900w, images/${c.id}.jpg 1800w`;
    img.src = `images/${c.id}.jpg`;
    img.style.objectPosition = c.pos;
    const place = () => {
      if (shown !== c.id) return; // another car was picked while this one loaded
      const old = [...stage.children];
      stage.append(img);
      const clear = () => old.forEach((el) => el.remove());
      if (first || calm.matches) return clear();
      img.animate(
        [{ clipPath: 'polygon(100% 0,130% 0,115% 100%,85% 100%)' }, { clipPath: 'polygon(0 0,130% 0,115% 100%,-15% 100%)' }],
        { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }
      ).finished.then(clear, clear);
    };
    img.decode().then(place, place);
  }

  $('picker').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]');
    if (!b) return;
    state.car = b.dataset.pick;
    sync();
  });
  document.addEventListener('booking:change', show);
  $('lease').href = waLink(`Bonjour ${SITE.name}, je cherche une voiture en leasing. Pouvez-vous me donner un tarif ?`);
  sync(true);
})();
