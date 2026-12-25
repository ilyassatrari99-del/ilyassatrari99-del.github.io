{
  const $ = id => document.getElementById(id);
  const all = q => [...document.querySelectorAll(q)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dh = n => `${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')} DH`;

  /* ---------- Products: id -> { label, price } ---------- */
  const products = new Map();
  for (const b of BURGERS) products.set(`n${b.no}`, { label: `N° ${b.no} ${b.name}`, price: b.price });
  for (const s of SIDES) for (const [name, price] of s.items) products.set(`${s.id}/${name}`, { label: name === 'Menu enfant' ? name : s.label.replace('{}', s.label === '{}' ? name : name[0].toLowerCase() + name.slice(1)), price });

  /* ---------- Cart ---------- */
  const KEY = 'burgers-cart';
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
    const active = document.activeElement, focus = active?.dataset?.by ? { id: active.dataset.id, by: active.dataset.by, scope: active.closest('#cart') ? $('cart') : document } : null;
    const count = Object.values(cart).reduce((a, b) => a + b, 0);
    all('main [data-step]').forEach(s => { const id = s.dataset.step; s.classList.toggle('on', !!cart[id]); s.innerHTML = stepInner(id); });
    all('[data-count]').forEach(e => { e.textContent = count; });
    $('floatTotal').textContent = $('total').textContent = dh(total());
    $('float').hidden = $('order').hidden = !count;
    $('lines').innerHTML = count ? Object.keys(cart).map(id => `<div class="line"><div>${esc(products.get(id).label)}<br><b>${dh(products.get(id).price * cart[id])}</b></div>${stepper(id)}</div>`).join('') : '<p class="empty">Rien ici pour l’instant. Choisissez un numéro et ajoutez-le.</p>';
    if (focus && !active.isConnected) { // the buttons were redrawn: put the keyboard focus back where it was
      const same = [...focus.scope.querySelectorAll('[data-by]')].filter(b => b.dataset.id === focus.id);
      (same.find(b => b.dataset.by === focus.by) || same[0] || (focus.scope === $('cart') ? $('closeCart') : null))?.focus({ preventScroll: true });
    }
  }
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-by]');
    if (add) change(add.dataset.id, +add.dataset.by);
    if (e.target.closest('[data-open]')) { $('status').textContent = ''; $('cart').showModal(); }
  });
  $('closeCart').onclick = () => $('cart').close();
  $('cart').addEventListener('click', e => { if (e.target === $('cart') && e.clientX < $('cart').getBoundingClientRect().left) $('cart').close(); });

  /* ---------- Hero: one burger on the table, chosen by its number ---------- */
  const heart = '<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 29C5 20 1 15 1 9a8 8 0 0 1 15-4A8 8 0 0 1 31 9c0 6-4 11-15 20z"/></svg>';
  let at = 0;
  const photo = b => `images/n${b.no}.webp`;
  $('rail').innerHTML = BURGERS.map((b, i) => `<button type="button" data-i="${i}" aria-label="N° ${b.no}, ${esc(b.name)}">${heart}<span>${b.no}</span></button>`).join('');
  function show(i, dir) {
    at = (i + BURGERS.length) % BURGERS.length;
    const b = BURGERS[at], plate = $('plate'), old = [...plate.children];
    const el = document.createElement('div'); el.className = 'burger';
    const img = new Image(); img.src = photo(b); img.alt = `Photo d’illustration pour le ${b.name}`; el.append(img); plate.append(el);
    old.slice(0, -1).forEach(o => o.remove());
    const out = old.at(-1);
    if (out) {
      if (calm || !dir) out.remove();
      else {
        const opt = { duration: 520, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'both' }, far = plate.clientWidth * .9;
        out.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * far}px)`, opacity: 0 }], opt).finished.then(() => out.remove(), () => {});
        const enter = () => el.animate([{ transform: `translateX(${dir * far}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], opt);
        enter();
      }
    }
    $('pick').innerHTML = `<p class="no">N° ${b.no}</p><h3>${esc(b.name)}</h3><p class="what">${esc(b.text)}.</p><p class="buy"><b>${dh(b.price)}</b>${stepper(`n${b.no}`)}</p>`;
    all('#rail button').forEach((r, k) => { r.setAttribute('aria-pressed', k === at); });
    const r = $('rail').children[at]; $('rail').scrollTo({ left: r.offsetLeft - ($('rail').clientWidth - r.clientWidth) / 2, behavior: calm || !dir ? 'auto' : 'smooth' });
    for (const k of [at + 1, at - 1]) new Image().src = photo(BURGERS[(k + BURGERS.length) % BURGERS.length]); // neighbours ready before the next tap
  }
  $('rail').onclick = e => { const r = e.target.closest('button'); if (r && +r.dataset.i !== at) show(+r.dataset.i, +r.dataset.i > at ? 1 : -1); };
  $('next').onclick = () => show(at + 1, 1);
  $('prev').onclick = () => show(at - 1, -1);
  let x0 = null, y0 = 0;
  $('stage').addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  addEventListener('pointercancel', () => { x0 = null; });

  /* ---------- Burger grid and filters ---------- */
  let craving = 0;
  function grid() {
    const list = BURGERS.filter(CRAVINGS[craving].test);
    $('grid').innerHTML = list.map(b => `<article class="card"><div class="frame"><span class="num">${b.no}</span><img src="${photo(b)}" alt="" loading="lazy"></div><h3>${esc(b.name)}</h3><p>${esc(b.text)}</p><div class="buy"><b>${dh(b.price)}</b>${stepper(`n${b.no}`)}</div></article>`).join('');
    all('#chips button').forEach((c, i) => c.setAttribute('aria-pressed', i === craving));
    $('found').textContent = `${list.length} burgers`;
  }
  $('chips').innerHTML = CRAVINGS.map((c, i) => `<button type="button" data-c="${i}">${esc(c.label)} <small>${BURGERS.filter(c.test).length}</small></button>`).join('');
  $('chips').onclick = e => { const c = e.target.closest('button'); if (c) { craving = +c.dataset.c; grid(); } };

  all('[data-craving]').forEach(a => a.addEventListener('click', () => { craving = +a.dataset.craving; grid(); }));

  $('sides').innerHTML = SIDES.map(s => `<article class="side${s.photo ? '' : ' bare'}">${s.photo ? `<img src="images/${s.photo}.webp" alt="" loading="lazy">` : ''}<h3>${esc(s.name)}</h3>${s.note ? `<p>${esc(s.note)}</p>` : ''}<ul>${s.items.map(([n, p, t]) => `<li><span>${esc(n)}${t ? `<small>${esc(t)}</small>` : ''}</span><b>${dh(p)}</b>${stepper(`${s.id}/${n}`)}</li>`).join('')}</ul></article>`).join('');

  /* ---------- Order ---------- */
  const mode = () => document.querySelector('[name=mode]:checked').value;
  all('[name=mode]').forEach(r => { r.onchange = () => { const d = mode() === 'Livraison'; $('addrRow').hidden = !d; $('caddr').required = d; }; });
  function message() {
    const lines = [`Bonjour ${SHOP.name}, je voudrais commander :`, ''];
    for (const [id, n] of Object.entries(cart)) lines.push(`${n} x ${products.get(id).label} : ${dh(n * products.get(id).price)}`);
    lines.push('', `Total : ${dh(total())}`, `Mode : ${mode()}`);
    if ($('cname').value.trim()) lines.push(`Nom : ${$('cname').value.trim()}`);
    if (mode() === 'Livraison') lines.push(`Adresse : ${$('caddr').value.trim()}`);
    if ($('cnote').value.trim()) lines.push(`Remarque : ${$('cnote').value.trim()}`);
    return lines.join('\n');
  }
  $('order').onsubmit = e => {
    e.preventDefault();
    const a = document.createElement('a'); a.href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message())}`; a.target = '_blank'; a.rel = 'noopener'; a.click();
    $('status').textContent = SHOP.demo ? 'Démonstration : le message est prêt dans WhatsApp, rien n’est envoyé au restaurant. ' : 'WhatsApp s’ouvre avec votre commande. Appuyez sur Envoyer pour la transmettre. ';
    a.textContent = 'Ouvrir WhatsApp'; $('status').append(a); // for browsers that block the automatic opening
  };
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(message()); $('status').textContent = 'Commande copiée.'; } catch { $('status').textContent = 'Copie impossible dans ce navigateur. Utilisez le bouton WhatsApp.'; } };

  /* ---------- Restaurant details ---------- */
  all('[data-demo]').forEach(e => { e.hidden = !SHOP.demo; });
  $('hours').textContent = SHOP.hours;
  all('[data-tel]').forEach(a => { a.href = `tel:${SHOP.phoneLink}`; });
  show(6, 0); // opens on N° 7, one of the two burgers from their own menu cover
  grid(); sync();

  /* ---------- Opening photographs, driven by scroll ---------- */
  const story = $('story'), scenes = all('.scene'), chapters = all('.chapter');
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

  /* Burgers to order straight from a photo */
  all('[data-spot]').forEach(b => {
    const p = products.get(b.dataset.spot); if (!p) { b.hidden = true; return; } // dish renamed or taken off the menu
    const text = `${p.label}, ${dh(p.price)}`; let timer;
    b.innerHTML = `<span>${esc(text)}</span>`; b.setAttribute('aria-label', `Ajouter ${text}`);
    b.onclick = () => { change(b.dataset.spot, 1); b.firstChild.textContent = 'Ajouté à la commande'; b.classList.add('done'); clearTimeout(timer); timer = setTimeout(() => { b.firstChild.textContent = text; b.classList.remove('done'); }, 1400); };
  });
}
