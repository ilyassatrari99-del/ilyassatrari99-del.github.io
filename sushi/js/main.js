{
  const $ = id => document.getElementById(id);
  const all = q => [...document.querySelectorAll(q)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menu data ---------- */
  const products = new Map();   // id -> { label, price }
  const dishes = [];
  for (const cat of MENU) for (const row of cat.items.trim().split('\n')) {
    const [name, prices, text = ''] = row.split('|');
    const dish = { cat, name, text, ings: text.split(',').map(s => s.trim()).filter(Boolean), options: [] };
    const single = /^\d+$/.test(prices);
    const prefix = /^(maki|nigiri|sashimi|aromaki|california|brochettes)$/.test(cat.id) && !/maki|roll|salmon/i.test(name) ? `${cat.id === 'brochettes' ? 'Brochettes' : cat.name} ` : '';
    for (const part of single ? [prices] : prices.split(',')) {
      const m = part.trim().match(/^(.*?)\s*(\d+)$/), id = `${cat.id}/${name}${m[1] ? '/' + m[1] : ''}`;
      products.set(id, { label: prefix + name + (m[1] ? `, ${m[1]}` : ''), price: +m[2] });
      dish.options.push({ id, variant: m[1], price: +m[2] });
    }
    dish.search = plain(`${cat.name} ${name} ${text} ${prices}`);
    dishes.push(dish);
  }
  for (const p of PLATTERS) for (const g of ['classic', 'premium']) products.set(`plateau/${p.pieces}/${g}`, { label: `Plateau ${g === 'classic' ? 'Classic' : 'Premium'} ${p.pieces} pièces`, price: p[g] });

  /* ---------- Cart ---------- */
  const KEY = 'sushi-cart';
  let cart = {};
  try { for (const [id, n] of Object.entries(JSON.parse(localStorage.getItem(KEY)) || {})) if (products.has(id) && n > 0) cart[id] = Math.min(99, Math.floor(n)); } catch { cart = {}; }
  const total = () => Object.entries(cart).reduce((t, [id, n]) => t + n * products.get(id).price, 0);

  function change(id, by) {
    const n = Math.min(99, Math.max(0, (cart[id] || 0) + by));
    if (n) cart[id] = n; else delete cart[id];
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* private mode: the cart lasts for this visit */ }
    sync();
  }
  const stepInner = id => { const n = cart[id] || 0, l = esc(products.get(id).label); return `${n ? `<button type="button" data-id="${esc(id)}" data-by="-1" aria-label="Retirer ${l}">−</button><output>${n}</output>` : ''}<button type="button" data-id="${esc(id)}" data-by="1" aria-label="Ajouter ${l}">+</button>`; };
  const stepper = id => `<span class="step${cart[id] ? ' on' : ''}" data-step="${esc(id)}">${stepInner(id)}</span>`;

  function sync() {
    const focus = document.activeElement?.dataset, count = Object.values(cart).reduce((a, b) => a + b, 0);
    all('[data-step]').forEach(s => { const id = s.dataset.step; s.classList.toggle('on', !!cart[id]); s.innerHTML = stepInner(id); });
    all('.dish').forEach(d => { const n = cart[d.dataset.id]; d.querySelector('i').hidden = !n; d.querySelector('i').textContent = n || ''; });
    all('[data-count]').forEach(e => e.textContent = count);
    $('floatTotal').textContent = `${total()} DH`;
    $('total').textContent = `${total()} DH`;
    $('float').hidden = !count;
    $('order').hidden = !count;
    const inCart = $('cart').open && document.activeElement === document.body;
    $('lines').innerHTML = count ? Object.keys(cart).map(id => `<div class="line"><div>${esc(products.get(id).label)}<br><b>${products.get(id).price * cart[id]} DH</b></div>${stepper(id)}</div>`).join('') : '<p class="empty">Rien ici pour l’instant. Ajoutez un plat avec le bouton +.</p>';
    if (focus?.by) { const scope = inCart ? $('lines') : document; [...scope.querySelectorAll('[data-by]')].filter(b => b.dataset.id === focus.id).sort((a, b) => (b.dataset.by === focus.by) - (a.dataset.by === focus.by))[0]?.focus({ preventScroll: true }); }
  }
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-by]');
    if (add) change(add.dataset.id, +add.dataset.by);
    if (e.target.closest('[data-open]')) { $('status').textContent = ''; $('cart').showModal(); }
  });
  $('closeCart').onclick = () => $('cart').close();
  $('cart').addEventListener('click', e => { if (e.target === $('cart') && e.clientX < $('cart').getBoundingClientRect().left) $('cart').close(); });

  /* ---------- Menu list ---------- */
  const plateFor = price => PLATES.find(p => price <= p.max).colour;
  const photoOf = d => PHOTOS[`${d.cat.id}/${d.name}`];
  const picture = d => photoOf(d) ? `<span class="photo${d.cat.id === 'poissons' ? ' full' : ''}" style="border-color:${plateFor(d.options[0].price)}"><img src="${esc(photoOf(d))}" alt="" loading="lazy"></span>` : '';
  const thumb = d => photoOf(d) ? `<img class="thumb" src="${esc(photoOf(d))}" alt="" loading="lazy">` : '';
  let current = MENU[0].id;

  function card(d) {
    const o = d.options[0], text = d.text && !plain(d.name).endsWith(plain(d.text.replace(',', ''))) ? `<p>${esc(d.text)}</p>` : '';
    if (!d.cat.list) return `<article class="item">${picture(d)}<h4>${esc(d.name)}</h4>${text || '<p></p>'}<div class="buy"><span class="price">${o.price} DH</span>${stepper(o.id)}</div></article>`;
    if (!o.variant) return `<article class="row"><div class="one">${thumb(d)}<div><h4>${esc(d.name)}</h4>${text}</div><span class="price">${o.price} DH</span>${stepper(o.id)}</div></article>`;
    return `<article class="row"><div class="one">${thumb(d)}<div><h4>${esc(d.name)}</h4>${text}</div></div>${d.options.map(v => `<div class="variant"><span>${esc(v.variant[0].toUpperCase() + v.variant.slice(1))}</span><span class="price">${v.price} DH</span>${stepper(v.id)}</div>`).join('')}</article>`;
  }
  function group(list) {
    const pics = list.filter(d => !d.cat.list), rows = list.filter(d => d.cat.list);
    return (pics.length ? `<div class="grid">${pics.map(card).join('')}</div>` : '') + (rows.length ? `<div class="rows">${rows.map(card).join('')}</div>` : '');
  }
  function showList() {
    const words = plain($('search').value.trim()).split(/\s+/).filter(Boolean);
    const cat = MENU.find(c => c.id === current);
    const found = words.length ? dishes.filter(d => words.every(w => d.search.includes(w))) : dishes.filter(d => d.cat === cat);
    $('listTitle').innerHTML = words.length ? `${found.length} plat${found.length > 1 ? 's' : ''} trouvé${found.length > 1 ? 's' : ''}` : `${esc(cat.name)}${cat.unit ? `<small>${esc(cat.unit)}</small>` : ''}`;
    $('legend').hidden = !found.some(d => !d.cat.list);
    if (words.length) {
      $('list').innerHTML = found.length ? MENU.map(c => { const l = found.filter(d => d.cat === c); return l.length ? `<h3 style="margin:32px 0 16px">${esc(c.name)}</h3>${group(l)}` : ''; }).join('') : '<p class="empty">Aucun plat ne correspond. Essayez un autre ingrédient, par exemple « crevette ».</p>';
    } else $('list').innerHTML = group(found);
    all('#tabs button').forEach(b => b.setAttribute('aria-pressed', !words.length && b.dataset.cat === current));
  }
  $('tabs').innerHTML = MENU.map(c => `<button type="button" data-cat="${c.id}">${esc(c.name)}</button>`).join('');
  $('tabs').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    current = b.dataset.cat; $('search').value = ''; showList();
    $('tabs').scrollTo({ left: b.offsetLeft - $('tabs').clientWidth / 2 + b.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' });
    const top = $('list').getBoundingClientRect().top; if (top < 0) scrollBy({ top: top - 220, behavior: 'auto' });
  };
  all('[data-goto]').forEach(a => a.addEventListener('click', () => { current = a.dataset.goto; $('search').value = ''; showList(); }));
  $('search').oninput = showList;
  $('legend').innerHTML = PLATES.map(p => `<li><span style="border-color:${p.colour}"></span>${p.label}</li>`).join('');

  /* ---------- Conveyor belt ---------- */
  const belt = $('belt'), onBelt = BELT.map(k => dishes.find(d => `${d.cat.id}/${d.name}` === k)).filter(Boolean);
  if (!onBelt.length) onBelt.push(...dishes.slice(0, 12)); // every dish of the belt was renamed
  const plates = copy => onBelt.map(d => `<button type="button" class="dish" data-by="1" data-id="${esc(d.options[0].id)}"${copy ? ' tabindex="-1" aria-hidden="true"' : ''} aria-label="Ajouter ${esc(products.get(d.options[0].id).label)}, ${d.options[0].price} dirhams">${picture(d)}<b>${esc(products.get(d.options[0].id).label)}</b><span>${d.options[0].price} DH</span><i hidden></i></button>`).join('');
  belt.innerHTML = plates(false) + plates(true);
  let running = !calm, hold = false, visible = true, pos = 0, last = 0;
  const loop = () => belt.children[onBelt.length].offsetLeft - belt.children[0].offsetLeft;
  function move(t) {
    const dt = Math.min(50, t - last); last = t;
    if (running && !hold && visible) {
      if (Math.abs(belt.scrollLeft - pos) > 2) pos = belt.scrollLeft;
      pos += dt * .035; if (pos >= loop()) pos -= loop();
      belt.scrollLeft = pos;
    }
    requestAnimationFrame(move);
  }
  const pauseLabel = () => { $('pause').textContent = running ? 'Arrêter le tapis' : 'Relancer le tapis'; };
  $('pause').onclick = () => { running = !running; pauseLabel(); };
  pauseLabel();
  let release;
  const grab = () => { hold = true; clearTimeout(release); }, letGo = () => { clearTimeout(release); release = setTimeout(() => { hold = false; pos = belt.scrollLeft; }, 1200); };
  belt.addEventListener('pointerenter', grab); belt.addEventListener('pointerleave', letGo);
  belt.addEventListener('touchstart', grab, { passive: true }); belt.addEventListener('touchend', letGo); belt.addEventListener('touchcancel', letGo);
  belt.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) grab(); }); belt.addEventListener('focusout', letGo);
  const watcher = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); watcher.observe(belt);
  requestAnimationFrame(move);

  /* ---------- Party platters ---------- */
  let size = 0, grade = 'classic';
  function showPlatter() {
    const p = PLATTERS[size];
    $('platterPieces').textContent = `${p.pieces} pièces`; $('platterPrice').textContent = `${p[grade]} DH`;
    all('#people button').forEach((b, i) => b.setAttribute('aria-pressed', i === size));
    all('[data-grade]').forEach(b => b.setAttribute('aria-pressed', b.dataset.grade === grade));
  }
  $('people').innerHTML = PLATTERS.map(p => `<button type="button">${p.people}</button>`).join('');
  all('#people button').forEach((b, i) => b.onclick = () => { size = i; showPlatter(); });
  all('[data-grade]').forEach(b => b.onclick = () => { grade = b.dataset.grade; showPlatter(); });
  $('addPlatter').onclick = () => { change(`plateau/${PLATTERS[size].pieces}/${grade}`, 1); $('addPlatter').textContent = 'Plateau ajouté'; setTimeout(() => $('addPlatter').textContent = 'Ajouter ce plateau', 1600); };

  /* ---------- Order ---------- */
  const mode = () => document.querySelector('[name=mode]:checked').value;
  all('[name=mode]').forEach(r => r.onchange = () => { const d = mode() === 'Livraison'; $('addrRow').hidden = !d; $('caddr').required = d; });
  const message = () => [`Bonjour ${SHOP.name}, je voudrais commander :`, '', ...Object.entries(cart).map(([id, n]) => `${n} x ${products.get(id).label} : ${n * products.get(id).price} DH`), '', `Total : ${total()} DH`, `Mode : ${mode()}`, $('cname').value.trim() && `Nom : ${$('cname').value.trim()}`, mode() === 'Livraison' && `Adresse : ${$('caddr').value.trim()}`, $('cnote').value.trim() && `Remarque : ${$('cnote').value.trim()}`].filter(l => l !== false && l !== undefined && l !== null).join('\n').trim();
  $('order').onsubmit = e => {
    e.preventDefault();
    const a = document.createElement('a'); a.href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message())}`; a.target = '_blank'; a.rel = 'noopener'; a.click();
    $('status').textContent = SHOP.demo ? 'Démonstration : le message est prêt dans WhatsApp, mais rien n’est envoyé au restaurant. ' : 'WhatsApp s’ouvre avec votre commande. Appuyez sur Envoyer pour la transmettre. ';
    a.textContent = 'Ouvrir WhatsApp'; $('status').append(a); // for browsers that block the automatic opening
  };
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(message()); $('status').textContent = 'Commande copiée.'; } catch { $('status').textContent = `Copie impossible ici. Appelez le ${SHOP.phone}.`; } };

  /* ---------- Restaurant details ---------- */
  $('demo').hidden = !SHOP.demo; all('[data-demo]').forEach(e => e.hidden = !SHOP.demo);
  if (SHOP.logo) for (const place of [$('brand'), $('footBrand')]) { const img = new Image(); img.alt = SHOP.name; img.onload = () => place.replaceChildren(img); img.src = SHOP.logo; }
  $('hours').textContent = SHOP.hours;
  all('[data-tel]').forEach(a => a.href = `tel:${SHOP.phoneLink}`);
  showList(); showPlatter(); sync();

  /* ---------- Opening photographs, driven by scroll ---------- */
  const story = $('story'), stage = $('stage'), scenes = all('.scene'), chapters = all('.chapter');
  const clamp = v => Math.min(1, Math.max(0, v));
  const goal = () => { // 0 to 3: which chapter sits in the middle of the screen
    const mid = scrollY + innerHeight / 2 - story.offsetTop, c = chapters.map(e => e.offsetTop + e.offsetHeight / 2); c[0] = innerHeight / 2;
    for (let i = 0; i < 3; i++) if (mid < c[i + 1]) return Math.max(0, i + (mid - c[i]) / (c[i + 1] - c[i]));
    return 3;
  };
  let shown = goal(), ticking = false, tick = 0;
  function paint() {
    scenes.forEach((s, i) => {
      const seen = i ? clamp((shown - i + .72) / .34) : 1, covered = i < 3 && shown > i + .62;
      s.style.opacity = seen; s.style.visibility = seen && !covered ? 'visible' : 'hidden';
      s.inert = Math.round(shown) !== i;
      s.style.setProperty('--t', calm ? .5 : clamp(i ? (shown - i + .72) / 1.4 : shown / .7).toFixed(4)); // the slow camera move inside a photo
    });
  }
  function step(now) {
    const g = goal(), dt = Math.min(60, now - tick); tick = now;
    shown = calm || Math.abs(g - shown) < .0008 ? g : shown + (g - shown) * (1 - Math.exp(-dt / 120));
    paint();
    if (shown !== g) requestAnimationFrame(step); else ticking = false;
  }
  const wake = () => { if (!ticking) { ticking = true; tick = performance.now(); requestAnimationFrame(step); } };
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake);
  paint();

  /* Dishes to order straight from a photo */
  all('[data-spot]').forEach(b => {
    const p = products.get(b.dataset.spot); if (!p) { b.hidden = true; return; } // dish renamed or taken off the menu
    const text = `${p.label}, ${p.price} DH`; let timer;
    b.innerHTML = `<span>${esc(text)}</span>`; b.setAttribute('aria-label', `Ajouter ${text}`);
    b.onclick = () => { change(b.dataset.spot, 1); b.firstChild.textContent = 'Ajouté à la commande'; b.classList.add('done'); clearTimeout(timer); timer = setTimeout(() => { b.firstChild.textContent = text; b.classList.remove('done'); }, 1400); };
  });
}
