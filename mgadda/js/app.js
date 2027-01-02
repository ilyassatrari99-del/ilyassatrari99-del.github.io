(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const SHOPS = window.SHOPS, NOTES = window.DENOMINATIONS;
  const LEVEL_RANGE = 300; // gap in DH that sends the bubble to the end of the vial

  const params = new URLSearchParams(location.search);
  let lang = params.get('lang') === 'ar' ? 'ar' : 'fr';
  let run = 0; // increases on each new ticket, so a late reading never overwrites a newer one
  let state = fresh();

  function fresh() {
    return { shop: null, photo: null, phase: 'pick', progress: 0, pass: 1, error: null, reading: null, edited: false,
      total: null, cash: null, card: null, tickets: null, items: [], date: null,
      float: 0, count: {}, outs: [], why: '' };
  }

  /* ---------- words and numbers ---------- */
  const T = () => window.TEXT[lang];
  const round = (n) => Math.round(n * 100) / 100;
  function num(n) {
    const v = round(n), whole = Number.isInteger(v);
    return v.toLocaleString('fr-FR', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 }).replace(/[\u202f\u00a0 ]/g, '\u00a0');
  }
  const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n));
  const money = (n) => `${num(n)}\u00a0${T().dh}`;
  const ltr = (s) => (lang === 'ar' ? `\u2066${s}\u2069` : s);
  const quantity = (n, unit) => (Math.round(n * 10) / 10).toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0') + (unit ? `\u00a0${unit}` : '');
  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").toLowerCase().trim();
  const parse = (s) => {
    const clean = String(s).replace(/[\s\u202f\u00a0]/g, '').replace(',', '.');
    return /^\d+(\.\d*)?$/.test(clean) ? parseFloat(clean) : null;
  };
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const dateOf = () => (state.date ? new Date(state.date + 'T12:00:00') : new Date());
  const locale = () => (lang === 'ar' ? 'ar-MA' : 'fr-FR');
  const dayText = (d, options) => d.toLocaleDateString(locale() + '-u-nu-latn', options);

  /* ---------- the sums ---------- */
  const isCounted = () => NOTES.some((n) => state.count[n] > 0);
  const counted = () => NOTES.reduce((s, n) => s + n * (state.count[n] || 0), 0);
  const outsTotal = () => state.outs.reduce((s, o) => s + o.amount, 0);
  const expected = () => round(state.float + (state.cash || 0) - outsTotal());
  // Less than one dirham is only missing small change.
  const gap = () => { const g = round(counted() - expected()); return Math.abs(g) < 1 ? 0 : g; };
  const hasTicket = () => state.phase === 'read' && state.total !== null && state.cash !== null;
  const shopName = () => (state.shop ? SHOPS[state.shop].name : T().yourShop);

  function stockLines() {
    if (!state.shop) return [];
    return SHOPS[state.shop].stock.map((s) => {
      const used = state.items.reduce((sum, i) => sum + (s.uses[plain(i.name)] || 0) * (i.qty || 0), 0);
      const left = Math.max(0, s.start - used);
      const low = left < s.min;
      const raw = s.full - left;
      return { name: s[lang], unit: s.unit, left, low, share: Math.min(1, left / s.full), minShare: s.min / s.full, buy: low ? Math.ceil(raw - 1e-9) : 0 };
    });
  }

  function dayLines() {
    if (!state.shop) return [];
    const last = dateOf();
    const days = SHOPS[state.shop].days.map(([sales, g], i) => {
      const d = new Date(last); d.setDate(d.getDate() - (13 - i));
      return { date: d, sales, gap: g };
    });
    days.push({ date: last, sales: state.total || 0, gap: isCounted() ? gap() : null, today: true });
    return days;
  }

  /* ---------- message for the owner ---------- */
  function messageText() {
    const t = T(), m = t.msg, g = gap();
    const lines = [m.head(shopName(), dateOf().toLocaleDateString('fr-FR')), ''];
    lines.push(`${m.sales} : ${money(state.total)}${state.tickets ? ` (${state.tickets} ${m.tk})` : ''}`);
    lines.push(`${t.cash} ${money(state.cash)}, ${t.card} ${money(state.card || 0)}`);
    if (state.outs.length) lines.push(`${m.outs} : ${money(outsTotal())} (${state.outs.map((o) => `${o.name} ${num(o.amount)}`).join(', ')})`);
    lines.push(`${m.drawer} : ${m.counted} ${money(counted())}, ${m.expected} ${money(expected())}`);
    lines.push(`*${verdictText(g)}*`);
    if (g && state.why.trim()) lines.push(`${m.why} : ${state.why.trim()}`);
    const top = [...state.items].sort((a, b) => b.amount - a.amount).slice(0, 3);
    if (top.length) lines.push('', `${m.best} : ${top.map((i) => `${i.name}${i.qty ? ` (${i.qty})` : ''}`).join(', ')}`);
    const buy = stockLines().filter((s) => s.low);
    if (buy.length) lines.push(`${m.buy} : ${buy.map((s) => `${s.name} ${quantity(s.buy, s.unit)}`).join(', ')}`);
    const text = lines.join('\n');
    return lang === 'ar' ? text.replace(/, /g, '، ').replace(/ :/g, ':') : text;
  }
  const verdictText = (g) => (g === 0 ? T().vOk : g < 0 ? T().vShort(money(-g)) : T().vOver(money(g)));

  /* ---------- drawing ---------- */
  function drawWords() {
    const t = T();
    document.documentElement.lang = lang === 'ar' ? 'ar-MA' : 'fr';
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = t[n.dataset.t]; });
    document.querySelectorAll('[data-tp]').forEach((n) => { n.placeholder = t[n.dataset.tp]; if (!n.labels || !n.labels.length) n.setAttribute('aria-label', t[n.dataset.tp]); });
    $('lang').textContent = t.langButton;
    $('lang').lang = lang === 'ar' ? 'fr' : 'ar';
    drawSamples(); drawNotes(); draw();
  }

  function drawSamples() {
    $('samples').replaceChildren(...Object.entries(SHOPS).map(([id, shop]) => {
      const b = el('button', 'sample'); b.type = 'button';
      const img = el('img'); img.src = shop.photo; img.alt = ''; img.width = 240; img.height = 300;
      b.append(img, el('span', '', shop.kind[lang]));
      b.addEventListener('click', () => startSample(id));
      return b;
    }));
  }

  function drawNotes() {
    $('notes').replaceChildren(...NOTES.map((n) => {
      const li = el('li'), t = T();
      const slab = el('span', `money m${n}`, n);
      const less = el('button', 'pm', '−'); less.type = 'button'; less.setAttribute('aria-label', t.less(n));
      const more = el('button', 'pm', '+'); more.type = 'button'; more.setAttribute('aria-label', t.more(n));
      const input = el('input'); input.inputMode = 'numeric'; input.autocomplete = 'off'; input.dataset.note = n;
      input.setAttribute('aria-label', t.howMany(n)); input.value = state.count[n] || ''; input.placeholder = '0';
      const sub = el('output', '', ''); sub.dataset.sub = n;
      const set = (v) => { state.count[n] = Math.min(999, Math.max(0, v)); input.value = state.count[n] || ''; draw(); };
      less.addEventListener('click', () => set((state.count[n] || 0) - 1));
      more.addEventListener('click', () => set((state.count[n] || 0) + 1));
      input.addEventListener('input', () => { state.count[n] = Math.min(999, parseInt(input.value.replace(/\D/g, ''), 10) || 0); draw(); });
      input.addEventListener('blur', () => { input.value = state.count[n] || ''; });
      li.append(slab, less, input, more, sub);
      return li;
    }));
  }

  function draw() {
    const t = T(), ready = hasTicket(), done = ready && isCounted();
    $('pick').hidden = state.phase !== 'pick';
    $('reading').hidden = state.phase === 'pick';
    $('photo').classList.toggle('busy', state.phase === 'reading');
    $('photo-img').alt = t.photoAlt;
    $('read-result').hidden = state.phase !== 'read';
    $('read-status').textContent = statusText();
    $('read-status').className = 'status' + (state.phase === 'read' ? (statusIsGood() ? ' good' : ' check') : '');
    $('photo').style.setProperty('--p', state.progress);

    $('step-count').hidden = !ready;
    $('step-outs').hidden = $('step-send').hidden = !done;
    $('fill').hidden = !state.shop;
    $('counted').textContent = money(counted());
    NOTES.forEach((n) => { const o = document.querySelector(`[data-sub="${n}"]`); if (o) o.textContent = state.count[n] ? num(n * state.count[n]) : ''; });

    if (done) { drawOuts(); drawSend(); }
    drawReport(ready, done);
  }

  function statusIsGood() {
    const sum = state.items.reduce((n, i) => n + i.amount, 0);
    return state.total !== null && state.cash !== null
      && Math.abs(state.cash + (state.card || 0) - state.total) < 0.01
      && (state.edited || (state.items.length > 0 && Math.abs(sum - state.total) < 0.01));
  }
  function statusText() {
    const t = T();
    if (state.phase === 'reading') return `${state.pass > 1 ? t.reading2 : t.reading}, ${Math.round(state.progress * 100)} %`;
    if (state.phase !== 'read') return '';
    if (state.error) return t[state.error];
    if (state.total === null || state.cash === null) return t.readFail;
    if (statusIsGood()) return state.edited ? t.readManual : t.readOk;
    const pay = state.cash + (state.card || 0);
    if (Math.abs(pay - state.total) >= 0.01) return t.readPay(money(pay), money(state.total));
    const sum = round(state.items.reduce((n, i) => n + i.amount, 0));
    return state.items.length ? t.readGap(money(sum), money(state.total)) : t.readPart;
  }

  function drawOuts() {
    const t = T(), g = gap();
    $('outs-hint').textContent = g < 0 ? t.outsMissing(money(-g)) : t.outsNone;
    const offers = state.shop ? SHOPS[state.shop].outs.filter((o) => !state.outs.some((x) => x.id === o.fr)) : [];
    $('chips').replaceChildren(...offers.map((o) => {
      const b = el('button', 'chip', `${o[lang]} ${money(o.amount)}`); b.type = 'button';
      b.addEventListener('click', () => { state.outs.push({ id: o.fr, name: o[lang], amount: o.amount }); draw(); });
      return b;
    }));
    $('outs').replaceChildren(...state.outs.map((o, i) => {
      const li = el('li'), b = el('button', 'link', t.remove); b.type = 'button';
      b.setAttribute('aria-label', `${t.remove} ${o.name}`);
      b.addEventListener('click', () => { state.outs.splice(i, 1); draw(); });
      li.append(el('span', '', o.name), el('strong', '', money(o.amount)), b);
      return li;
    }));
  }

  function drawSend() {
    const t = T(), g = gap();
    $('ask').hidden = g === 0;
    $('ask-label').textContent = g < 0 ? t.askShort(money(-g)) : t.askOver(money(g));
    const text = messageText();
    $('message').textContent = text;
    $('send').href = 'https://wa.me/?text=' + encodeURIComponent(text.replace(/\u00a0/g, ' '));
  }

  function drawReport(ready, done) {
    const t = T(), g = done ? gap() : 0;
    $('empty').hidden = ready; $('filled').hidden = !ready;
    $('shop').textContent = ready ? `${shopName()}${lang === 'ar' ? '،' : ','} ${dayText(dateOf(), { weekday: 'long', day: 'numeric', month: 'long' })}` : '';
    $('verdict').textContent = done ? verdictText(g) : ready ? t.vCount : t.vWait;
    const shift = done ? Math.max(-1, Math.min(1, g / LEVEL_RANGE)) : 0;
    // A small gap must still be visibly off centre.
    const visible = g === 0 ? 0 : Math.sign(g) * (0.42 + 0.58 * Math.abs(shift));
    $('bubble').style.setProperty('--x', visible);
    document.querySelector('.level-box').dataset.state = !done ? 'wait' : g === 0 ? 'ok' : 'off';
    $('dot').hidden = !ready || document.body.dataset.view === 'report';
    if (!ready) return;

    $('b-math').hidden = !done;
    if (done) {
      const rows = [[t.mFloat, num(state.float)], [t.mCash, '+' + num(state.cash)]];
      if (state.outs.length) rows.push([t.mOuts, '−' + num(outsTotal())]);
      rows.push([t.mExpected, num(expected()), 'line'], [t.mCounted, num(counted())], [t.mGap, signed(g), 'line strong']);
      if (g && state.why.trim()) rows.push([t.mWhy, state.why.trim(), 'text']);
      $('math').replaceChildren(...rows.map(([a, b, c]) => { const d = el('div', c || ''); const v = el('dd', '', b); if (c !== 'text') v.dir = 'ltr'; d.append(el('dt', '', a), v); return d; }));
    }

    $('sales').textContent = money(state.total);
    const more = [];
    if (state.tickets) more.push(t.ticketsN(num(state.tickets), money(Math.round(state.total / state.tickets))));
    more.push(t.split(money(state.cash), money(state.card || 0)));
    const days = dayLines();
    if (days.length) {
      const before = days[days.length - 8].sales, change = Math.round((state.total / before - 1) * 100);
      more.push(change === 0 ? t.weekSame : t.week(Math.abs(change), change > 0));
    }
    $('sales-more').textContent = more.join(' ');

    const items = [...state.items].sort((a, b) => b.amount - a.amount), max = items.length ? items[0].amount : 1;
    $('bars').hidden = !items.length;
    $('bars').replaceChildren(...items.map((i) => {
      const row = el('div', 'bar'), track = el('div', 'track'), fill = el('i');
      fill.style.width = `${(i.amount / max) * 100}%`; track.append(fill);
      row.append(el('span', 'name', i.name), el('span', 'qty', i.qty ? ltr(`× ${i.qty}`) : ''), track, el('span', 'val', num(i.amount)));
      tip(row, `${i.name} : ${money(i.amount)}, ${Math.round((i.amount / state.total) * 100)} %`);
      return row;
    }));

    const stock = stockLines().sort((a, b) => b.low - a.low);
    $('stock-note').textContent = !state.shop ? t.stockOwn : stock.some((s) => s.low) ? t.stockNote : t.stockNone;
    $('stock').replaceChildren(...stock.map((s) => {
      const li = el('li', s.low ? 'low' : ''), gauge = el('span', 'gauge'), fill = el('i'), mark = el('b');
      fill.style.width = `${s.share * 100}%`; mark.style.insetInlineStart = `${s.minShare * 100}%`; gauge.append(fill, mark);
      li.append(el('span', 'name', s.name), gauge, el('span', 'left', t.left(quantity(s.left, s.unit))), el('strong', '', s.low ? t.buy(quantity(s.buy, s.unit)) : t.enough));
      return li;
    }));

    drawDays(days);
  }

  function drawDays(days) {
    const t = T(), own = !days.length;
    $('days').hidden = own; document.querySelector('#b-days details').hidden = own;
    if (own) { $('days-note').textContent = t.daysOwn; return; }
    const off = days.filter((d) => d.gap);
    let note = off.length ? t.daysNote(off.length, ltr(signed(off.reduce((s, d) => s + d.gap, 0))) + '\u00a0' + t.dh) : t.daysNone;
    const perDay = {};
    off.forEach((d) => { const k = d.date.getDay(); (perDay[k] = perDay[k] || []).push(d); });
    const most = Object.values(perDay).sort((a, b) => b.length - a.length)[0];
    if (most && most.length >= 2 && off.length >= 3 && most.length * 2 >= off.length) note += t.daysWeek(most.length, off.length, dayText(most[0].date, { weekday: 'long' }));
    $('days-note').textContent = note;

    const top = Math.max(100, ...days.map((d) => Math.abs(d.gap || 0)));
    $('days').replaceChildren(...days.map((d) => {
      const col = el('div', 'day' + (d.today ? ' today' : '')), plot = el('div', 'plot'), bar = el('i', d.gap > 0 ? 'up' : d.gap < 0 ? 'down' : 'zero');
      if (d.gap) bar.style.height = `${(Math.abs(d.gap) / top) * 50}%`;
      plot.append(bar);
      col.append(plot, el('span', '', dayText(d.date, { day: 'numeric' })));
      const label = dayText(d.date, { weekday: 'long', day: 'numeric', month: 'long' });
      tip(col, `${label} : ${d.gap === null ? t.vCount : verdictText(d.gap)}`);
      return col;
    }));
    const head = el('tr'); [t.day, t.sales, t.gap].forEach((h) => head.append(el('th', '', h)));
    $('days-table').replaceChildren(head, ...days.map((d) => {
      const tr = el('tr'), g = el('td', '', d.gap === null ? '' : signed(d.gap)); g.dir = 'ltr';
      tr.append(el('td', '', d.today ? t.tonight : dayText(d.date, { weekday: 'short', day: 'numeric', month: 'short' })), el('td', '', num(d.sales)), g);
      return tr;
    }));
  }

  /* ---------- small tooltip, mouse and touch ---------- */
  function tip(node, text) {
    const show = () => {
      const box = $('tip'), r = node.getBoundingClientRect();
      box.textContent = text; box.hidden = false;
      const w = box.offsetWidth;
      box.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`;
      box.style.top = `${Math.max(8, r.top - box.offsetHeight - 6)}px`;
    };
    node.addEventListener('pointerenter', show);
    node.addEventListener('pointerleave', () => { $('tip').hidden = true; });
  }
  addEventListener('scroll', () => { $('tip').hidden = true; }, { passive: true });

  /* ---------- actions ---------- */
  async function startSample(id) {
    const shop = SHOPS[id];
    begin({ shop: id, float: shop.float }, shop.photo);
    await read(() => fetch(shop.photo).then((r) => { if (!r.ok) throw new Error('photo'); return r.blob(); }));
  }

  function begin(values, url) {
    run++;
    if (state.photo && state.photo.startsWith('blob:')) URL.revokeObjectURL(state.photo);
    state = Object.assign(fresh(), values, { photo: url, phase: 'reading' });
    $('photo-img').src = url;
    $('f-float').value = num(state.float);
    $('why').value = '';
    drawNotes(); draw();
    $('read-status').scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
  }
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function read(getFile) {
    const mine = run;
    try {
      const r = await window.TicketReader.readTicket(await getFile(), (p, pass) => {
        if (mine !== run) return;
        state.progress = p; state.pass = pass; draw();
      });
      if (mine !== run) return;
      Object.assign(state, { total: r.total, cash: r.cash, card: r.card, tickets: r.tickets, items: r.items, date: r.date });
      // A till without payment details: everything is taken as cash, and the field stays open to correction.
      if (state.total !== null && state.cash === null) { state.cash = state.total; state.card = 0; }
    } catch (error) {
      if (mine !== run) return;
      console.error('Ticket reading failed', error);
      state.error = error && /decode|image/i.test(`${error.name} ${error.message}`) ? 'badImage' : 'readFail';
    }
    state.phase = 'read';
    fillFields(); draw();
  }

  function fillFields() {
    ['total', 'cash', 'card', 'tickets'].forEach((k) => { $('f-' + k).value = state[k] === null ? '' : num(state[k]); });
  }

  ['total', 'cash', 'card', 'tickets'].forEach((k) => {
    $('f-' + k).addEventListener('input', () => {
      state[k] = parse($('f-' + k).value); state.edited = true; state.error = null; draw();
    });
  });
  $('f-float').addEventListener('input', () => { state.float = parse($('f-float').value) || 0; draw(); });
  $('file').addEventListener('change', (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    begin({ float: 0 }, URL.createObjectURL(file));
    read(async () => file);
  });
  $('restart').addEventListener('click', () => { run++; state = fresh(); drawNotes(); draw(); $('samples').querySelector('button').focus(); });
  $('fill').addEventListener('click', () => { state.count = Object.assign({}, SHOPS[state.shop].count); drawNotes(); draw(); });
  $('out-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('out-name').value.trim(), amount = parse($('out-amount').value);
    if (!name) { $('out-name').focus(); return; }
    if (!amount) { $('out-amount').focus(); return; }
    state.outs.push({ name, amount }); e.target.reset(); $('out-name').focus(); draw();
  });
  $('why').addEventListener('input', () => { state.why = $('why').value; draw(); });
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(messageText());
      $('copy').textContent = T().copied;
      setTimeout(() => { $('copy').textContent = T().copy; }, 2000);
    } catch { getSelection().selectAllChildren($('message')); }
  });
  $('lang').addEventListener('click', () => {
    lang = lang === 'ar' ? 'fr' : 'ar';
    const url = new URL(location.href);
    if (lang === 'ar') url.searchParams.set('lang', 'ar'); else url.searchParams.delete('lang');
    history.replaceState(null, '', url);
    state.outs.forEach((o) => { const s = o.id && SHOPS[state.shop].outs.find((x) => x.fr === o.id); if (s) o.name = s[lang]; });
    drawWords();
  });
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    document.body.dataset.view = b.dataset.go;
    document.querySelectorAll('[data-go]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    draw(); scrollTo(0, 0);
  }));

  drawWords();
  // Load the reader while the visitor looks around, so the first ticket is quick.
  if (!(navigator.connection && navigator.connection.saveData)) setTimeout(window.TicketReader.warmUp, 1200);
})();
