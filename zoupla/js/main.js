(() => {
  const { $, $$, money, Film, Spin, Bag } = Kit;
  new Film($('#film')); const bag = new Bag();
  const F = SITE.flavours, ids = Object.keys(F), turn = $('#turn'), spin = new Spin(turn, ids), sec = $('#flavours'), front = id => `spin/${id}/00.webp`;
  let now = null;

  ids.forEach(id => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.id = id; b.textContent = F[id].name;
    b.addEventListener('click', () => choose(id)); $('#tabs').append(b);
  });
  $('#tabs').addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault(); choose(ids[(ids.indexOf(now) + d + ids.length) % ids.length]); $(`#tabs [data-id=${now}]`).focus();
  });
  function choose(id) {
    if (now === id) return;
    if (now) { turn.classList.remove('swap'); void turn.offsetWidth; turn.classList.add('swap'); }
    now = id; const f = F[id];
    $$('#tabs button').forEach(b => { const on = b.dataset.id === id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    spin.show(id); sec.style.setProperty('--bg', f.bg); sec.style.setProperty('--fi', f.ink);
    $('#huge').textContent = f.name.split(' ')[1]; $('#fl-name').textContent = f.name; $('#fl-line').textContent = f.line;
    $('#juice').textContent = `${f.juice}%`; $('#sugar').textContent = `${f.sugar} g`; $('#kcal').textContent = f.kcal;
  }
  choose(ids[0]);
  $('#one').textContent = `Add one can, ${money(SITE.can)}`;
  $('#one').addEventListener('click', () => bag.add({ id: now, name: F[now].name, detail: 'One 330 ml can', price: SITE.can, image: front(now) }));

  /* The box of twelve */
  const N = 12, slots = Array(N).fill(null), crate = $('#crate');
  ids.forEach(id => {
    const b = document.createElement('button'), im = new Image(64, 64); b.type = 'button'; im.src = front(id); im.alt = ''; b.append(im, F[id].name); b.setAttribute('aria-label', `Add a can of ${F[id].name}`);
    b.style.setProperty('--c', F[id].bg); b.style.setProperty('--i', F[id].ink); b.addEventListener('click', () => put(id)); $('#adders').append(b);
  });
  for (let i = 0; i < N; i++) {
    const s = document.createElement('button'); s.type = 'button'; s.className = 'slot'; crate.append(s);
    s.addEventListener('click', () => { if (slots[i]) { slots[i] = null; draw(i); state(); } });
    draw(i);
  }
  function draw(i) {
    const s = crate.children[i], id = slots[i]; s.replaceChildren(); s.classList.toggle('full', !!id); s.tabIndex = id ? 0 : -1;
    s.setAttribute('aria-label', id ? `Take out ${F[id].name}` : 'Empty place');
    if (id) { const im = new Image(); im.src = front(id); im.alt = ''; s.append(im); }
  }
  function put(id) { const i = slots.indexOf(null); if (i < 0) return; slots[i] = id; draw(i); state(); }
  function state() {
    const n = slots.filter(Boolean).length, left = N - n;
    $('#count').textContent = n === 0 ? 'Twelve places to fill.' : left ? `${n} in, ${left} to go.` : 'Full. Ready to chill.';
    $('#buy').disabled = !!left; $('#buy').textContent = `Add the box, ${money(SITE.box)}`; $('#surprise').disabled = !left;
  }
  $('#surprise').addEventListener('click', () => { const go = () => { if (slots.includes(null)) { put(ids[Math.floor(Math.random() * ids.length)]); setTimeout(go, 70); } }; go(); });
  $('#buy').addEventListener('click', () => {
    const mix = ids.map(id => [slots.filter(s => s === id).length, F[id].name]).filter(x => x[0]).map(x => `${x[0]} ${x[1]}`).join(', ');
    bag.add({ id: 'box ' + mix, name: 'Box of twelve', detail: mix, price: SITE.box, image: front(slots[0]) }); slots.fill(null); for (let i = 0; i < N; i++) draw(i); state();
  });
  state();
})();
