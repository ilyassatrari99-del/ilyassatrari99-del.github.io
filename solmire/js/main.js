(() => {
  const { $, $$, clamp, money, Film, Spin, Bag } = Kit;
  new Film($('#film')); const bag = new Bag();
  const ids = Object.keys(SITE.scents), spin = new Spin($('#turn'), ids), sec = $('#bottle');
  let now = ids[0], size = Object.keys(SITE.sizes)[0];

  ids.forEach(id => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.textContent = SITE.scents[id].name; b.dataset.id = id;
    b.addEventListener('click', () => choose(id)); $('#names').append(b);
  });
  $('#names').addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); choose(ids[(ids.indexOf(now) + d + ids.length) % ids.length]); $(`#names [data-id=${now}]`).focus();
  });
  Object.keys(SITE.sizes).forEach((s, i) => {
    const l = document.createElement('label'), r = document.createElement('input'); r.type = 'radio'; r.name = 'size'; r.checked = !i;
    l.append(r, s); $('#sizes').append(l); r.addEventListener('change', () => { size = s; label(); });
  });
  const label = () => { $('#buy').textContent = `Add to bag, ${money(SITE.sizes[size])}`; };
  function choose(id) {
    now = id; const s = SITE.scents[id];
    $$('#names button').forEach(b => { const on = b.dataset.id === id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    spin.show(id); sec.style.setProperty('--t', s.top); sec.style.setProperty('--l', s.low);
    $('#scent-name').textContent = s.name; $('#scent-line').textContent = s.line; $('#ev-name').textContent = s.name; evening();
  }
  $('#buy').addEventListener('click', () => bag.add({ id: `${now}-${size}`, name: SITE.scents[now].name, detail: size, price: SITE.sizes[size], image: `spin/${now}/00.webp` }));
  $('#kit').addEventListener('click', () => bag.add({ id: 'kit', name: 'Sample set', detail: 'Three 2 ml vials', price: 12, image: 'spin/rose/00.webp' }));

  /* The evening: ten hours, from late sun to night */
  const sky = $('#sky'), time = $('#time');
  const stops = [
    [0, '#ff9d73', '#ffd79a', '#c4517c', '#fff0c4'], [2.5, '#d9578a', '#ffab7d', '#8c2f68', '#ffd98a'],
    [5, '#6d2f83', '#e0668e', '#521a52', '#ffb277'], [10, '#1d1546', '#4c2f80', '#150c30', '#efe6ff']];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const blend = (a, b, t) => `rgb(${hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t)).join(' ')})`;
  function evening() {
    const h = +time.value, k = Math.max(0, stops.findIndex((s, i) => i && h <= s[0]) - 1), a = stops[k], b = stops[k + 1], t = (h - a[0]) / (b[0] - a[0]);
    ['--s1', '--s2', '--hill', '--disc'].forEach((n, i) => sky.style.setProperty(n, blend(a[i + 1], b[i + 1], t)));
    /* the sun sets at hour five, then the moon climbs */
    const W = sky.clientWidth, H = sky.clientHeight, d = $('#sun').offsetWidth, x = (W - d) * (.08 + .84 * h / 10);
    const y = h < 5 ? H * (.1 + .72 * (h / 5) ** 1.5) : H * (.82 - .7 * ((h - 5) / 5) ** .8);
    $('#sun').style.transform = `translate(${x}px,${y}px)`;
    const s = SITE.scents[now], n = h < 1 ? 0 : h < 5 ? 1 : 2, text = s.hours[n];
    if ($('#note').textContent !== text) $('#note').textContent = text;
    const m = Math.round(h * 60), say = m < 60 ? `${m} minutes in` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} in`;
    $('#hour').textContent = say; time.setAttribute('aria-valuetext', `${say}: ${text}`);
  }
  time.addEventListener('input', evening); addEventListener('resize', evening);
  choose(now); label();
})();
