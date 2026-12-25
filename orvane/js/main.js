(() => {
  const { $, $$, money, Film, Spin, Bag } = Kit;
  const film = new Film($('#film')), bag = new Bag();

  /* Labels on the opened watch. x and y are positions in the last picture. */
  const list = $('.tags'), items = LAYERS.map(l => { const li = document.createElement('li'); li.textContent = l.name; list.append(li); return { li, l }; });
  const place = () => {
    const tall = film.set === 'p';
    items.forEach(({ li, l }) => {
      li.hidden = tall && !l.p; if (li.hidden) return;
      const [x, y] = film.place(...(tall ? l.p : l.l), tall ? 540 / 1170 : 1440 / 810), h = tall ? 0 : l.stem * innerHeight;
      li.style.setProperty('--stem', tall ? '0px' : `${h}px`);
      li.style.transform = tall ? `translate(${Math.round(x)}px,${Math.round(y - 12)}px)${l.left ? ' translateX(-100%)' : ''}` : `translate(${Math.round(x)}px,${Math.round(y - h - 16)}px)`;
    });
  };
  place(); addEventListener('resize', place);

  /* Dial choice */
  const ids = Object.keys(SITE.dials), spin = new Spin($('#turn'), ids), sec = $('#choose');
  const faces = { emerald: ['#0b5a46', '#2aa885'], ivory: ['#cdbf9d', '#f8efd9'], plum: ['#4c143d', '#a34a81'] };
  let now;
  ids.forEach((id, i) => {
    const l = document.createElement('label'), r = document.createElement('input');
    r.type = 'radio'; r.name = 'dial'; r.value = id; r.checked = !i; r.setAttribute('aria-label', SITE.dials[id].name);
    l.style.setProperty('--a', faces[id][0]); l.style.setProperty('--b', faces[id][1]); l.append(r); $('#dials').append(l);
    r.addEventListener('change', () => choose(id));
  });
  function choose(id) {
    now = id; const d = SITE.dials[id];
    spin.show(id); sec.style.setProperty('--g', d.ground); sec.style.setProperty('--l', d.glow);
    $('#dial-name').textContent = d.name; $('#strap-name').textContent = d.strap;
  }
  choose(ids[0]); $('#price').textContent = money(SITE.price);
  $('#buy').addEventListener('click', () => bag.add({ id: now, name: 'Orvane 39', detail: SITE.dials[now].name, price: SITE.price, image: `spin/${now}/00.webp` }));

  /* Wrist size: a wrist is an oval about 1.35 times wider than deep, so its width is about 0.366 of the string */
  const wrist = $('#wrist');
  const fit = () => {
    const c = +wrist.value, w = c * .366, r = 46.5 / w;
    $('#arm').style.setProperty('--w', w); $('#wrist-out').textContent = `${(c / 10).toFixed(1)} cm (${(c / 25.4).toFixed(1)} in)`;
    $('#verdict').textContent = r > .86 ? 'Large on you. The lugs come close to the edge of your wrist.' : r > .7 ? 'A classic fit, with room on both sides.' : 'Slim on you. It will slip easily under a cuff.';
  };
  wrist.addEventListener('input', fit); fit();
})();
