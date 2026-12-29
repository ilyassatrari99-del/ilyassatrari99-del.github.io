/* Languages, currency, stay request. Edit prices and contacts in config.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get: k => { try { return localStorage.getItem('dr-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('dr-' + k, v); } catch { /* private mode */ } } };
  const form = $('#sejour'), quick = $('.vite'), F = form.elements, error = $('#erreur'), wishes = new Set();
  const french = { title: document.title }; $$('[data-t]').forEach(e => { french[e.dataset.t] = e.textContent; });
  $$('[data-ta]').forEach(e => { french[e.dataset.ta] = e.tagName === 'IMG' ? e.alt : e.getAttribute('aria-label'); });
  let lang = 'fr', cur = 'eur', tried = false;
  const W = () => WORDS.ui[lang];

  const money = (eur, mad = eur * SITE.rate) => cur === 'eur' ? `${eur.toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR')} €` : `${mad.toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR')} ${lang === 'ar' ? 'درهم' : 'DH'}`;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const plus = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
  const pretty = s => new Date(s + 'T12:00').toLocaleDateString({ fr: 'fr-FR', en: 'en-GB', ar: 'ar-MA' }[lang], { day: 'numeric', month: 'long', year: 'numeric' });
  const count = () => { const n = Math.round((new Date(F.out.value + 'T12:00') - new Date(F.in.value + 'T12:00')) / 864e5); return Number.isFinite(n) ? n : 0; };

  function options(sel, list) { const v = sel.value; sel.replaceChildren(...list.map(([k, t]) => new Option(t, k))); if (v) sel.value = v; }

  function check() {
    const s = SITE.stays[F.stay.value], who = +F.who.value;
    if (!F.in.value || !F.out.value) return [W().eDates, F.in.value ? F.out : F.in];
    if (F.in.value < iso(new Date())) return [W().ePast, F.in];
    if (count() < 1) return [W().eOrder, F.out];
    if (!(who >= 1)) return [W().eWho0, F.who];
    if (who > s.max) return [W().eWho(s.max), F.who];
    if (F.ride.value !== '0' && !(+F.quads.value >= 1 && +F.quads.value <= SITE.quad.max)) return [W().eQuads, F.quads];
    return null;
  }

  function sums() {
    const s = SITE.stays[F.stay.value], n = Math.max(0, count()), ride = +F.ride.value, q = +F.quads.value || 0, rows = []; let eur = 0, mad = 0;
    const add = (label, e, m = e * SITE.rate) => { rows.push([label, money(e, m)]); eur += e; mad += m; };
    if (n) s.eur ? add(`${W().stays[F.stay.value]}, ${W().nights(n)}`, s.eur * n, s.mad * n) : rows.push([`${W().stays[F.stay.value]}, ${W().nights(n)}`, W().onreq]);
    if (ride && q) add(`${W().rides[ride]}, ${W().quads(q)}`, SITE.quad['h' + ride] * q);
    return { rows, eur, mad, n };
  }

  const wishText = () => [...wishes].map(k => { const [g, i] = k.split(':'); return W()[g === 'ride' ? 'ride_' : g][i]; });

  function refresh() {
    F.quads.disabled = F.ride.value === '0'; F.who.max = SITE.stays[F.stay.value].max;
    const { rows, eur, mad } = sums(), w = wishText(), bad = check();
    if (w.length) rows.push([`${W().wishes} : ${w.join(lang === 'ar' ? '، ' : ', ')}`, W().onreq]);
    $('.note dl').replaceChildren(...rows.map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; }));
    $('.total').textContent = eur ? `${W().total} : ${money(eur, mad)}` : count() > 0 ? '' : W().empty;
    [F.in, F.out, F.who, F.quads].forEach(e => e.removeAttribute('aria-invalid'));
    /* before the first send, only speak up about mistakes, not about empty fields */
    const say = bad && (tried || (F.in.value && F.out.value)); error.textContent = say ? bad[0] : ''; if (say) bad[1].setAttribute('aria-invalid', 'true');
    return bad;
  }

  function dates(f) { const e = f.elements, today = iso(new Date()); e.in.min = today; e.out.min = plus(e.in.value || today, 1); if (e.in.value && e.out.value && e.out.value <= e.in.value) e.out.value = plus(e.in.value, 1); }
  const copy = (a, b) => { ['in', 'out', 'who'].forEach(k => { b.elements[k].value = a.elements[k].value; }); dates(b); };
  const go = () => $('#demande').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  form.addEventListener('input', () => refresh());
  form.addEventListener('change', e => { if (e.target === F.in) dates(form); copy(form, quick); refresh(); });
  quick.addEventListener('change', () => { dates(quick); copy(quick, form); const n = +F.who.value; if (n > SITE.stays[F.stay.value].max) F.stay.value = n > 4 ? 'villa' : 'duplex'; refresh(); });
  quick.addEventListener('submit', e => { e.preventDefault(); copy(quick, form); refresh(); go(); });
  $$('[data-pick]').forEach(b => b.addEventListener('click', () => { F.stay.value = b.dataset.pick; refresh(); go(); }));

  $$('[data-ride]').forEach(b => b.addEventListener('click', () => { F.ride.value = b.dataset.ride; refresh(); go(); }));
  $$('[data-wish]').forEach(b => b.addEventListener('click', () => { wishes.add(b.dataset.wish); $('.plus').open = true; chips(); refresh(); go(); }));

  form.addEventListener('submit', e => {
    e.preventDefault(); tried = true; const bad = refresh(); if (bad) { bad[1].focus(); return; }
    const w = W(), { eur, mad } = sums(), wish = wishText(), t = [w.hello, '', w.stays[F.stay.value], `${w.from} ${pretty(F.in.value)} ${w.to} ${pretty(F.out.value)} (${w.nights(count())})`, `${w.who} : ${F.who.value}`];
    if (F.ride.value !== '0') t.push(`${w.ride} : ${w.rides[F.ride.value]}, ${w.quads(+F.quads.value)}`);
    if (wish.length) t.push(`${w.wishes} : ${wish.join(', ')}`);
    if (eur) t.push(`${w.total} : ${money(eur, mad)}`);
    if (F.name.value.trim()) t.push(`${w.name} : ${F.name.value.trim()}`);
    if (F.note.value.trim()) t.push(`${w.note} : ${F.note.value.trim()}`);
    const url = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t.join('\n'))}`; const l = $('#ouvrir'); l.href = url; l.hidden = false; l.click(); // the link stays, in case WhatsApp did not open
  });

  function chips() {
    $$('[data-list]').forEach(box => { const g = box.dataset.list; box.replaceChildren(...W()[g === 'ride' ? 'ride_' : g].map((t, i) => {
      const l = document.createElement('label'), c = document.createElement('input'), s = document.createElement('span'); c.type = 'checkbox'; c.checked = wishes.has(`${g}:${i}`); s.textContent = t;
      c.addEventListener('change', () => { c.checked ? wishes.add(`${g}:${i}`) : wishes.delete(`${g}:${i}`); refresh(); }); l.append(c, s); return l; })); });
  }
  function prices() {
    $$('[data-price]').forEach(e => { const s = SITE.stays[e.dataset.price]; e.textContent = money(s.eur, s.mad); });
    $$('[data-eur]').forEach(e => { e.textContent = money(+e.dataset.eur); });
    $$('[data-cur]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cur === cur));
  }
  function speak(l) {
    lang = WORDS.ui[l] ? l : 'fr'; const d = lang === 'fr' ? french : WORDS.page[lang];
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = d.title;
    $$('[data-t]').forEach(e => { e.textContent = d[e.dataset.t] ?? french[e.dataset.t]; });
    $$('[data-ta]').forEach(e => { const t = d[e.dataset.ta] ?? french[e.dataset.ta]; e.tagName === 'IMG' ? e.alt = t : e.setAttribute('aria-label', t); });
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    options(F.stay, Object.keys(SITE.stays).map(k => [k, W().stays[k]])); options(F.ride, W().rides.map((t, i) => [i, t]));
    chips(); prices(); refresh();
  }
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => { speak(b.dataset.lang); store.set('lang', lang); }));
  $$('[data-cur]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.cur; store.set('cur', cur); prices(); refresh(); }));

  const menu = $('.menu'); document.addEventListener('click', e => { if (!e.target.closest('summary')) menu.open = false; }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });

  const cta = $('.collant'), seen = new Set();
  const near = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); cta.classList.toggle('cache', seen.size > 0); });
  [$('.accueil'), $('.rideau'), $('#demande'), $('footer')].forEach(e => near.observe(e));

  cur = store.get('cur') === 'mad' ? 'mad' : 'eur'; dates(form); dates(quick);
  const asked = new URLSearchParams(location.search).get('lang'); speak(asked || store.get('lang') || 'fr');

  /* the brass door: opens once the two leaves are ready, once per visit */
  const root = document.documentElement, leaves = $$('.porte img');
  const open = () => { root.classList.add('ouvre'); try { sessionStorage.setItem('dr-porte', '1'); } catch { /* private mode */ } };
  if (!root.classList.contains('vu')) Promise.race([Promise.all([...leaves, $('.fond')].map(i => i.decode().catch(() => 0))), new Promise(r => setTimeout(r, 4000))]).then(() => setTimeout(open, 700));
  $('.porte').addEventListener('transitionend', () => root.classList.add('vu'));

  const bar = $('.tete'), top = new IntersectionObserver(([e]) => bar.classList.toggle('pose', !e.isIntersecting), { rootMargin: '-90px 0px 0px 0px' }); top.observe($('.scene'));

  /* the four rooms: one panel is open at a time */
  const rooms = $$('.rideau article'), show = a => rooms.forEach(r => { r.classList.toggle('ouvert', r === a); $('.titre', r).setAttribute('aria-expanded', r === a); });
  rooms.forEach(a => { a.addEventListener('click', () => show(a)); a.addEventListener('focusin', () => show(a)); a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(a); }); });
})();
