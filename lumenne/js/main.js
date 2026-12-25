(() => {
  const { $, $$, money, Film, Spin, Bag } = Kit;
  new Film($('#film'), 80); const bag = new Bag();
  const M = SITE.metals, ids = Object.keys(M), spin = new Spin($('#turn'), ids), carat = $('#carat'), words = $('#words');
  let metal = null, size = null;

  ids.forEach(id => {
    const l = document.createElement('label'); l.innerHTML = `<input type="radio" name="metal" value="${id}"><span>${M[id].name}</span>`; l.style.setProperty('--tint', M[id].tint);
    $('input', l).addEventListener('change', () => wear(id)); $('#metals').append(l);
  });
  function wear(id) {
    metal = id; $(`#metals [value=${id}]`).checked = true; spin.show(id);
    $('.band').style.setProperty('--tint', M[id].tint); $('.band').style.setProperty('--cut', M[id].cut); price();
  }
  const ct = () => +carat.value, priceOf = () => Math.round((M[metal].price + SITE.perCarat * ct() ** 1.35) / 10) * 10;
  function price() { $('#carat-out').textContent = `${ct().toFixed(1)} carat`; $('#price').textContent = money(priceOf()); }
  carat.addEventListener('input', price);
  const cut = () => { $('#cut').textContent = words.value.trim() || words.placeholder; }; words.addEventListener('input', cut); cut();
  wear(ids[0]);
  $('#buy').addEventListener('click', () => {
    const w = words.value.trim(), detail = [M[metal].name, `${ct().toFixed(1)} carat`, size && `EU size ${size}`, w && `engraved “${w}”`].filter(Boolean).join(', ');
    bag.add({ id: detail, name: 'Solitaire', detail, price: priceOf(), image: `spin/${metal}/00.webp` });
  });

  /* Ring sizer. A bank card is 85.6 mm wide everywhere, so it tells us how big a millimetre is on this screen. */
  const CARD = 85.6, cal = $('#cal'), dia = $('#dia'), room = () => Math.min(620, $('.ruler').clientWidth);
  cal.value = Math.min(room(), Math.round(CARD * 96 / 25.4));
  function measure(e) {
    if (+cal.value > room()) cal.value = room();
    const mm = cal.value / CARD, d = +dia.value, eu = Math.round(d * Math.PI), us = Math.round((d - 11.63) / .8128 * 2) / 2;
    $('#card').style.width = `${cal.value}px`; $('#hole').style.width = `${d * mm}px`;
    if (e) size = eu;
    $('#result').textContent = `${d.toFixed(1)} mm across. EU ${eu}, US ${us}.`;
  }
  cal.addEventListener('input', measure); dia.addEventListener('input', measure); addEventListener('resize', () => measure()); measure();
})();
