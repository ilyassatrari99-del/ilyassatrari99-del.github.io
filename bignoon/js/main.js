(() => {
  const { $, money, Film, Spin, Bag, calm } = Kit;
  new Film($('#film'), 80); new Spin($('#turn'), ['noon']); const bag = new Bag();
  const L = SITE.layers, pile = $('#pile'), list = $('#layers'), UNIT = 21.7;   // one unit of height = 21.7 % of the picture width
  let mine = [...SITE.start];
  const pic = n => `images/layers/${n}.webp`;

  /* rows with + and - */
  Object.keys(L).forEach(id => {
    const li = document.createElement('li');
    li.innerHTML = `<img src="${pic(L[id].pic)}" alt="" width="76" height="76"><span>${L[id].name}<small>${money(L[id].price)}</small></span><button type="button" data-d="-1" aria-label="Take off ${L[id].name}">&minus;</button><b data-n></b><button type="button" data-d="1" aria-label="Add ${L[id].name}">+</button>`;
    li.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (+b.dataset.d > 0) { if (mine.length < SITE.most) mine.push(id); } else { const i = mine.lastIndexOf(id); if (i >= 0) mine.splice(i, 1); }
      draw(+b.dataset.d > 0);
    });
    li.dataset.id = id; list.append(li);
  });

  /* every ingredient was photographed by the same camera, so the pictures only need lifting */
  function draw(fell) {
    let z = .41; const all = [['0000', 0]];
    mine.forEach(id => { all.push([L[id].pic, z]); z += L[id].high; });
    all.push(['0008', z]);
    while (pile.children.length > all.length) pile.children[1].remove();
    while (pile.children.length < all.length) { const im = new Image(720, 720); im.alt = ''; pile.append(im); }
    const size = Math.min(1, 2.9 / (z + 1.15));
    pile.style.setProperty('--size', size);
    all.forEach(([p, h], i) => { const im = pile.children[i]; if (!im.src.endsWith(pic(p))) im.src = pic(p); im.style.setProperty('--y', `${-h * UNIT}%`); });
    if (fell && !calm.matches) for (const im of [...pile.children].slice(-2)) im.animate([{ translate: '0 -34%' }, { translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    [...list.children].forEach(li => { const n = mine.filter(x => x === li.dataset.id).length; $('[data-n]', li).textContent = n; $('[data-d="-1"]', li).disabled = !n; $('[data-d="1"]', li).disabled = mine.length >= SITE.most; });
    $('#price').textContent = money(cost());
    $('#tall').textContent = mine.length >= SITE.most ? 'That is as tall as a mouth goes.' : mine.length ? `${mine.length + 2} layers with the buns` : 'Just bread. Brave.';
  }
  const cost = () => mine.reduce((s, id) => s + L[id].price, SITE.bun);
  $('#buy').addEventListener('click', () => {
    const what = Object.keys(L).map(id => [mine.filter(x => x === id).length, L[id].name.toLowerCase()]).filter(x => x[0]).map(([n, t]) => n > 1 ? `${n} x ${t}` : t).join(', ') || 'plain';
    bag.add({ id: what, name: 'Your burger', detail: what, price: cost(), image: 'spin/noon/00.webp' });
  });
  draw(false);

  /* time left until the next noon, in the visitor's own time */
  const time = $('#time'), two = n => String(n).padStart(2, '0');
  const tick = () => {
    const now = new Date(), noon = new Date(now); noon.setHours(12, 0, 0, 0); if (now >= noon) noon.setDate(noon.getDate() + 1);
    const s = Math.floor((noon - now) / 1000); time.textContent = `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
  };
  tick(); setInterval(tick, 1000);
})();
