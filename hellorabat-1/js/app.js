(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let APTS = Store.flats();
  const ROOMS = APTS.find(a => a.id === "secret") || { id: "secret" }; // its photos illustrate the services
  const chat = text => Store.whatsapp ? `https://wa.me/${Store.whatsapp}?text=${encodeURIComponent(text)}` : "";

  /* ---------- Language, money, dates ---------- */
  const stored = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const keep = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode: this visit only */ } };
  const wanted = new URLSearchParams(location.search).get("lang") || stored("hellorabat-lang");
  let lang = LANGS.includes(wanted) ? wanted : "fr", euro = stored("hellorabat-euro") === "1";
  const pick = list => list[LANGS.indexOf(lang)];
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  const t = (key, v = {}) => fill(pick(TEXT[key]), v);
  /* Arabic has its own plurals: one, two, 3 to 10, 11 and more */
  const arabic = new Intl.PluralRules("ar");
  const many = (key, n) => { const w = pick(TEXT[key]); return fill(Array.isArray(w) ? w[Math.min(n, 2)] : (n === 0 ? w.zero : w[arabic.select(n)]) ?? w.many, { n }); };
  const locale = () => ({ fr: "fr-FR", en: "en-GB", es: "es-ES", ar: "ar-MA-u-nu-latn" })[lang];
  const day = (n, o = { day: "numeric", month: "short" }) => new Intl.DateTimeFormat(locale(), { timeZone: "UTC", ...o }).format(Store.date(n));
  const LONG = { weekday: "long", day: "numeric", month: "long" }, SHORT = { weekday: "short", day: "numeric", month: "short" };
  const number = n => new Intl.NumberFormat(locale(), { maximumFractionDigits: 0 }).format(n);
  const dirham = n => `${number(n)} ${pick(CONFIG.currency)}`, inEuro = n => `${number(n / Store.set.euro)} €`;
  const money = n => `<bdi>${euro ? inEuro(n) : dirham(n)}</bdi>`;
  const nameOf = a => pick(a.name), cityOf = a => a.city === "Rabat" ? pick(["Rabat", "Rabat", "Rabat", "الرباط"]) : a.city, area = a => `${pick(a.district)}, ${cityOf(a)}`;
  const rtl = () => document.documentElement.dir === "rtl";
  const photo = (a, file, small) => file.startsWith("p:") ? `/media/${file.slice(2)}${small ? "-s" : ""}` : `/hellorabat-1/images/apt/${a.id}-${file}${small ? "-s" : ""}.webp`;
  /* Every photo of an apartment, in the order of the visit */
  const base = a => a.gallery ? a.gallery.map(g => ({ file: g.photo, night: g.night, room: g.room, wide: g.wide, label: pick(g.label) })) : (a.rooms || []).map(r => ({ file: r, room: r, wide: true, label: pick(TEXT.rooms[r]) }));
  /* The agency can add its own photos and choose the order (owner's page) */
  const shots = a => { const own = base(a); return a.photos?.length ? a.photos.map(f => own.find(s => s.file === f) || { file: f, room: "living", wide: true, added: true, label: nameOf(a) }) : own; };
  const has3d = a => shots(a).some(s => !s.added);
  const say = text => { $("#live").textContent = text; };

  /* ---------- The stay the visitor is looking for ---------- */
  const stay = { mode: "short", from: null, to: null, months: 1, guests: 2 };
  let evening = false, compare = [], hero = null, watchers = [];
  const period = () => stay.from === null ? null : stay.mode === "long" ? { from: stay.from, to: stay.from + stay.months * 30 } : stay.to === null ? null : { from: stay.from, to: stay.to };
  const span = p => stay.mode === "long" ? many("months", stay.months) : many("nights", p.to - p.from);
  const fits = a => stay.guests <= a.guests;
  const open = a => { const p = period(); return fits(a) && (!p || Store.isFree(a.id, p.from, p.to)); };

  /* ---------- Header, footer ---------- */
  const NAMES = [["fr", "Français", "FR"], ["en", "English", "EN"], ["es", "Español", "ES"], ["ar", "العربية", "ع"]];
  const LOGO = '<i class="mark" aria-hidden="true"></i>';
  function chrome() {
    const d = document.documentElement; d.lang = lang; d.dir = lang === "ar" ? "rtl" : "ltr";
    $("#skip").textContent = t("skip"); $("#strip").hidden = Store.open; $("#strip").textContent = ["Aperçu du site : prix d’exemple, à confirmer.", "Preview: example prices, to be confirmed.", "Vista previa: precios de ejemplo, por confirmar.", "نسخة للعرض: أثمنة للمثال، في انتظار التأكيد."][LANGS.indexOf(lang)];
    const links = [["appartements", "navApts"], ["services", "navServices"], ["galerie", "navGallery"], ["adresse", "navPlace"], ["contact", "navContact"]].filter(([h]) => h !== "adresse" || APTS.some(a => a.pin && a.address)).map(([h, k]) => `<a href="/hellorabat-1/${h}">${t(k)}</a>`).join("");
    const mine = Store.mine[0], pass = mine ? `<a href="/hellorabat-1/billet/?t=${mine}">${t("myStay")}</a>` : "";
    $("#top").innerHTML = `<a class="logo" href="/hellorabat-1/">${LOGO}<b>${esc(CONFIG.brand)}</b></a><nav class="links" aria-label="${t("menu")}">${links}${pass}</nav>
      <button type="button" class="money" data-euro aria-label="${t("currency")}"><span${euro ? "" : ' class="on"'}>${pick(CONFIG.currency)}</span><span${euro ? ' class="on"' : ""}>€</span></button>
      <details class="lang"><summary aria-label="${t("language")}">${NAMES.find(n => n[0] === lang)[2]}</summary><div>${NAMES.map(([v, n]) => `<button type="button" data-lang="${v}" lang="${v}"${v === lang ? ' aria-current="true"' : ""}>${n}</button>`).join("")}</div></details>
      <a class="pill" href="/hellorabat-1/appartements">${t("book")}</a>
      <details class="menu"><summary>${t("menu")}</summary><nav>${links}${pass}<button type="button" data-euro>${euro ? pick(CONFIG.currency) : "€"}</button></nav></details>`;
    $("#foot").innerHTML = `<div class="foot-in"><div class="foot-brand"><span>${LOGO}<b>${esc(CONFIG.brand)}</b></span><p>${t("tagline")}</p></div><nav aria-label="${t("menu")}">${links}</nav><nav>${pass}<a href="/hellorabat-1/confidentialite">${t("privacy")}</a></nav></div>
      <div class="foot-end"><details><summary>${t("credits")}</summary><p>${t("creditsText")}</p><ul>${CONFIG.credits.map(([n, ids]) => `<li>${esc(pick(n))} : ${ids.map(i => `<a href="https://www.pexels.com/photo/${i}/" target="_blank" rel="noopener">${i}</a>`).join(", ")}</li>`).join("")}</ul></details>
      <div class="foot-lang" role="group" aria-label="${t("language")}">${NAMES.map(([v, n]) => `<button type="button" data-lang="${v}" lang="${v}"${v === lang ? ' aria-current="true"' : ""}>${n}</button>`).join("")}</div></div>
      <p class="fine">${Store.owner ? `${esc(Store.owner)}. ` : ""}${t("euroNote", { n: number(Store.set.euro) })} ${t("aboutWalk")}.</p>`;
    $("#wa").hidden = !Store.whatsapp; $("#wa").href = chat(t("waHello")) || "/hellorabat-1/contact"; $("#wa").setAttribute("aria-label", t("waLabel"));
    mark();
  }
  const mark = () => $$("#top a, #foot a").forEach(a => { const h = a.getAttribute("href"); h.length > 14 && !h.startsWith("/gestion") && location.pathname.startsWith(h) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  document.addEventListener("click", e => {
    const l = e.target.closest("[data-lang]"), m = e.target.closest("[data-euro]");
    $$("details.lang[open], details.menu[open]").forEach(d => { if (!d.contains(e.target) || e.target.closest("a, [data-lang], [data-euro]")) d.open = false; });
    if (!l && !m) return;
    const y = scrollY, part = y / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (l) { lang = l.dataset.lang; keep("hellorabat-lang", lang); const u = new URL(location.href); if (u.searchParams.has("lang")) { u.searchParams.delete("lang"); history.replaceState(null, "", u); } } else { euro = !euro; keep("hellorabat-euro", euro ? "1" : "0"); }
    chrome(); route(true); scrollTo({ top: l ? part * (document.documentElement.scrollHeight - innerHeight) : y, behavior: "instant" });
    $(l ? (l.closest("#foot") ? `#foot [data-lang=${lang}]` : "#top .lang summary") : "#top [data-euro]")?.focus({ preventScroll: true });
  });

  /* ---------- Popovers: calendar, months, guests ---------- */
  let pop = null;
  const closePop = back => { if (!pop) return; const p = pop; pop = null; p.el.remove(); p.from.setAttribute("aria-expanded", "false"); if (back) p.from.focus({ preventScroll: true }); };
  document.addEventListener("pointerdown", e => { if (pop && !pop.el.contains(e.target) && !pop.from.contains(e.target)) closePop(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && pop) { e.preventDefault(); closePop(true); } });
  function openPop(from, cls) {
    const same = pop?.from === from; closePop(); if (same) return null;
    const el = document.createElement("div"); el.className = `pop ${cls}`; el.setAttribute("role", "dialog"); from.closest(".holds-pop").append(el); from.setAttribute("aria-expanded", "true");
    pop = { el, from }; return el;
  }
  /* In a popover, or always open inside the booking box (host) */
  function calendar(from, id, done, host) {
    const el = host || openPop(from, "cal"); if (!el) return;
    const first = Store.date(stay.from ?? Store.today); let y = first.getUTCFullYear(), m = first.getUTCMonth(), warn = "";
    let a = stay.from, b = stay.mode === "short" ? stay.to : null; const long = stay.mode === "long";
    const least = () => long || stay.mode === "long" ? 30 : Store.set.minNights;
    const free = n => host ? +Store.isFree(id, n, n + least()) : id ? +(Store.night(id, n) === "free") : APTS.filter(x => fits(x) && Store.night(x.id, n) === "free").length;
    const grid = (yy, mm) => {
      const one = Date.UTC(yy, mm, 1) / 864e5, count = new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate(), pad = (Store.date(one).getUTCDay() + 6) % 7; let s = "";
      const top = host && one < Store.today ? Math.max(0, Store.today - one - (Store.date(Store.today).getUTCDay() + 6) % 7) : 0; // weeks gone by are not shown
      for (let i = top; i < count; i++) {
        const n = one + i, past = n < Store.today, f = past ? 0 : free(n), out = !host && !long && a !== null && b === null && n > a;
        s += `<button type="button" data-n="${n}" class="${past ? "past" : f ? "" : "off"}${n === a ? " from" : n === b ? " to" : a !== null && b !== null && n > a && n < b ? " in" : ""}${n === Store.today ? " today" : ""}"${i > top ? "" : ` style="grid-column:${(pad + top) % 7 + 1}"`} aria-label="${day(n, LONG)}${past ? "" : f ? (id ? "" : `, ${many("flatsN", f)}`) : `, ${t("taken")}`}"${past || (!f && !out) ? " disabled" : ""}>${i + 1}${!id && f ? `<i>${f}</i>` : ""}</button>`;
      }
      return `<section><h3>${day(one, { month: "long", year: "numeric" })}</h3><div class="days">${Array.from({ length: 7 }, (_, i) => `<span>${day(4 + i, { weekday: "short" })}</span>`).join("")}${s}</div></section>`;
    };
    const draw = focus => {
      const nx = new Date(Date.UTC(y, m + 1, 1));
      el.innerHTML = `<button type="button" class="go-l" data-m="-1" aria-label="${t("prev")}"${Date.UTC(y, m, 1) / 864e5 <= Store.today ? " disabled" : ""}>‹</button><button type="button" class="go-r" data-m="1" aria-label="${t("next")}">›</button>
        <div class="two">${grid(y, m)}${host && nx / 864e5 - Store.today > 14 ? "" : host && Date.UTC(y, m, 1) / 864e5 > Store.today ? "" : grid(nx.getUTCFullYear(), nx.getUTCMonth())}</div>${host ? `<p class="fine">${t("calOne")}</p>` : `<footer><p role="status"><b>${warn || t(!long && a !== null && b === null ? "pickOut" : "pickIn")}</b><br>${t(id ? "calOne" : "calAll")}</p>${a === null ? "" : `<button type="button" class="line" data-clear>${t("clear")}</button>`}</footer>`}`;
      if (focus || !host) $(focus ? `[data-n="${focus}"]` : "[data-n]:not(:disabled)", el)?.focus({ preventScroll: true });
    };
    const end = () => { stay.from = a; stay.to = b; closePop(true); done(); };
    el.onclick = e => {
      const c = e.target.closest("[data-n]"), g = e.target.closest("[data-m]");
      if (e.target.closest("[data-clear]")) { a = b = null; return end(); }
      if (g) { const d = new Date(Date.UTC(y, m + +g.dataset.m, 1)); y = d.getUTCFullYear(); m = d.getUTCMonth(); draw(); return ($(`[data-m="${g.dataset.m}"]:not(:disabled)`, el) || $("[data-m]:not(:disabled)", el)).focus({ preventScroll: true }); }
      if (!c) return; const n = +c.dataset.n; warn = ""; if (host) return done(n);
      if (long) { a = n; return end(); }
      if (a === null || b !== null || n <= a) { a = n; b = null; stay.from = a; stay.to = null; done(true); return draw(n); }
      const last = Math.max(n, a + Store.set.minNights); // too short a stay is lengthened, never refused
      if (id && !Store.isFree(id, a, last)) { warn = t("calBlocked"); return draw(a); }
      b = last; end();
    };
    el.onkeydown = e => { const c = e.target.closest?.("[data-n]"), k = rtl() ? -1 : 1, by = { ArrowRight: k, ArrowLeft: -k, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (!c || !by) return; e.preventDefault(); for (let n = +c.dataset.n + by, i = 0; i < 40; i++, n += by) { const x = $(`[data-n="${n}"]`, el); if (!x) break; if (!x.disabled) { x.focus(); break; } } };
    draw(host ? 0 : stay.from);
    return n => { a = stay.from; b = stay.to; draw(n); };
  }
  function counter(from, key, max, done) {
    const el = openPop(from, "count"); if (!el) return;
    const draw = by => {
      el.innerHTML = `<div><p><b>${t(key === "guests" ? "guests" : "duration")}</b>${key === "guests" ? `<br><small>${t("tooSmall", { n: max })}</small>` : ""}</p><button type="button" data-by="-1" aria-label="${t("less")}"${stay[key] <= 1 ? " disabled" : ""}>−</button><output aria-live="polite">${stay[key]}</output><button type="button" data-by="1" aria-label="${t("more")}"${stay[key] >= max ? " disabled" : ""}>+</button></div><button type="button" class="pill" data-ok>${t("ok")}</button>`;
      (by && $(`[data-by="${by}"]:not(:disabled)`, el) || $("[data-ok]", el)).focus({ preventScroll: true });
    };
    el.onclick = e => { const b = e.target.closest("[data-by]"); if (b) { stay[key] = Math.max(1, Math.min(max, stay[key] + +b.dataset.by)); done(true); draw(b.dataset.by); } else if (e.target.closest("[data-ok]")) closePop(true); };
    draw();
  }
  const fields = () => { const L = stay.mode === "long"; return `<button type="button" data-open="in" aria-expanded="false"><small>${t("arrival")}</small><b>${stay.from === null ? t("choose") : day(stay.from, SHORT)}</b></button>
      ${L ? `<button type="button" data-open="months" aria-expanded="false"><small>${t("duration")}</small><b>${many("months", stay.months)}</b></button>` : `<button type="button" data-open="out" aria-expanded="false"><small>${t("departure")}</small><b>${stay.to === null ? t("choose") : day(stay.to, SHORT)}</b></button>`}
      <button type="button" data-open="guests" aria-expanded="false"><small>${t("guests")}</small><b>${many("people", stay.guests)}</b></button>`; };
  const modes = () => `<div class="modes" role="group">${["short", "long"].map(k => `<button type="button" data-mode="${k}" aria-pressed="${stay.mode === k}">${t(k)}</button>`).join("")}</div>`;
  /* One set of controls for the search bar and for the booking box */
  function wire(box, id, draw) {
    box.addEventListener("click", e => {
      const o = e.target.closest("[data-open]"), m = e.target.closest("[data-mode]"), max = id ? Store.apt(id).guests : Math.max(1, ...APTS.map(a => a.guests));
      if (m) { closePop(); stay.mode = m.dataset.mode; if (stay.mode === "long") stay.to = null; draw(); return $(`[data-mode=${stay.mode}]`, box).focus({ preventScroll: true }); }
      if (!o) return; const k = o.dataset.open, soft = () => { const p = pop; $$("[data-open]", box).forEach(b => { b.querySelector("b").textContent = { in: stay.from === null ? t("choose") : day(stay.from, SHORT), out: stay.to === null ? t("choose") : day(stay.to, SHORT), months: many("months", stay.months), guests: many("people", stay.guests) }[b.dataset.open]; }); draw(true); pop = p; };
      if (k === "in" || k === "out") calendar(o, id, keepPop => { if (keepPop) return soft(); draw(); $("[data-open=in]", box)?.focus({ preventScroll: true }); });
      else counter(o, k, k === "guests" ? max : CONFIG.maxMonths, soft);
    });
  }

  /* ---------- Cards ---------- */
  function card(a) {
    const p = period(), ok = open(a), list = shots(a).filter(s => s.wide || !a.gallery || s.file !== "cupboard").slice(0, 5), next = p && fits(a) && !ok ? Store.nextFree(a.id, p.from, p.to - p.from) : null;
    const q = p && ok ? Store.quote(a.id, p.from, p.to) : null, on = compare.includes(a.id);
    return `<article class="card${ok ? "" : " no"}" data-card="${a.id}"><div class="pics"><a href="/hellorabat-1/appartement/${a.id}" tabindex="-1" aria-hidden="true"><img src="${photo(a, evening && list[0].night || list[0].file, true)}" alt="" loading="lazy" decoding="async" data-k="0"></a>
        <button type="button" class="round l" data-pic="-1" aria-label="${t("prevPhoto")}">‹</button><button type="button" class="round r" data-pic="1" aria-label="${t("nextPhoto")}">›</button><span class="dots" aria-hidden="true">${list.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</span></div>
      <div class="card-in"><p>${esc(area(a))}</p><h3><a href="/hellorabat-1/appartement/${a.id}">${esc(nameOf(a))}</a></h3><p>${many("people", a.guests)}, ${many("bedrooms", a.beds)}<br>${esc(pick(a.sleeps))}</p>
        <div class="card-end"><p class="cost">${!fits(a) ? t("tooSmall", { n: a.guests }) : q ? `<b>${money(q.total)}</b> <span>${span(p)}</span>` : p ? `${t("taken")}${next === null ? "" : `. ${t("freeFrom", { d: day(next) })}`}` : `<b>${t("fromPrice", { p: money(Store.price(a.id)) })}</b> <span>${t("perNight")}</span>`}${a.sample ? ` <small class="ex">${t("exPrice")}</small>` : ""}</p>
        <button type="button" class="cmp" data-cmp="${a.id}" aria-pressed="${on}">${t("compare")}</button></div><a class="pill" href="/hellorabat-1/appartement/${a.id}#box">${t("book")}</a></div></article>`;
  }
  /* New dates change the words of a card, not its photographs: nothing blinks, nothing loads again */
  function fillCards(box, list) {
    const old = new Map($$(".card", box).map(c => [c.dataset.card, c])), hold = document.createElement("div"); hold.innerHTML = list.map(card).join("");
    const next = [...hold.children].map(n => { const o = old.get(n.dataset.card); if (!o || o.dataset.night !== String(evening)) { n.dataset.night = evening; return n; } if (o.innerHTML !== n.innerHTML) { o.className = n.className; $(".card-in", o).replaceWith($(".card-in", n)); } return o; });
    if (next.length !== box.children.length || next.some((n, i) => box.children[i] !== n)) box.replaceChildren(...next);
  }
  function wireCards(box) {
    box.addEventListener("click", e => {
      const p = e.target.closest("[data-pic]"), c = e.target.closest("[data-cmp]");
      if (p) { const el = p.closest(".card"), a = Store.apt(el.dataset.card), list = shots(a).filter(s => s.wide || !a.gallery || s.file !== "cupboard").slice(0, 5), img = $("img", el), k = (+img.dataset.k + +p.dataset.pic + list.length) % list.length; img.dataset.k = k; img.src = photo(a, evening && list[k].night || list[k].file, true); if (!calm.matches) img.animate([{ opacity: .3 }, { opacity: 1 }], 260); $$(".dots i", el).forEach((d, i) => d.classList.toggle("on", i === k)); }
      if (c) { const id = c.dataset.cmp; compare = compare.includes(id) ? compare.filter(x => x !== id) : [...compare.slice(-2), id]; $$("[data-cmp]").forEach(b => b.setAttribute("aria-pressed", compare.includes(b.dataset.cmp))); tray(); }
    });
  }
  function tray() {
    const el = $("#tray"); el.hidden = !compare.length;
    el.innerHTML = `<div>${compare.map(id => `<img src="${photo(Store.apt(id), shots(Store.apt(id))[0].file, true)}" alt="${esc(nameOf(Store.apt(id)))}">`).join("")}</div>${compare.length > 1 ? `<button type="button" class="pill light" data-go>${t("compareN", { n: compare.length })}</button>` : `<p>${t("compareHint")}</p>`}<button type="button" class="x" aria-label="${t("clear")}">×</button>`;
    $(".x", el).onclick = () => { compare = []; $$("[data-cmp]").forEach(b => b.setAttribute("aria-pressed", "false")); tray(); };
    if ($("[data-go]", el)) $("[data-go]", el).onclick = sideBySide;
  }
  function sheet(html) {
    const d = $("#sheet"); d.innerHTML = html; d.onclick = e => { if (e.target === d || e.target.closest("[data-close], a[href^='/']")) d.close(); }; if (!d.open) d.showModal(); return d;
  }
  const top = title => `<header><h2 id="sheet-t">${title}</h2><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header>`;
  function sideBySide() {
    const list = compare.map(Store.apt), p = period(), row = (k, f) => `<tr><th scope="row">${k}</th>${list.map(a => `<td>${f(a)}</td>`).join("")}</tr>`;
    const cheap = Math.min(...list.map(a => Store.price(a.id)));
    sheet(`${top(t("compareTitle"))}<div class="table" style="--n:${list.length}"><table><thead><tr><td></td>${list.map(a => `<th scope="col"><img src="${photo(a, shots(a)[0].file, true)}" alt=""><b>${esc(nameOf(a))}</b></th>`).join("")}</tr></thead><tbody>
      ${row(t("price"), a => `<strong${Store.price(a.id) === cheap ? ' class="best"' : ""}>${money(Store.price(a.id))}</strong> ${t("perNight")}${a.sample ? ` <small class="ex">${t("exPrice")}</small>` : ""}`)}${p ? row(t("totalLabel"), a => open(a) ? `<strong>${money(Store.quote(a.id, p.from, p.to).total)}</strong><br>${span(p)}` : t("taken")) : ""}${row(t("month"), a => money(Store.quote(a.id, p?.from ?? Store.today + 1, (p?.from ?? Store.today + 1) + 30).total))}
      ${row(t("district"), a => esc(pick(a.district)))}${row(t("capacity"), a => many("people", a.guests))}${row(t("beds"), a => esc(pick(a.sleeps)))}${row(t("size"), a => a.size ? `<bdi>${a.size} m²</bdi>` : t("toAsk"))}
      <tr><td></td>${list.map(a => `<td><a class="pill" href="/hellorabat-1/appartement/${a.id}">${t("choose")}</a></td>`).join("")}</tr></tbody></table></div>`);
  }

  /* ---------- Rabat on foot: list, photo, sketch with rings of minutes ---------- */
  function walk() {
    const P = CONFIG.places, first = P.findIndex(p => p.photo === "tour"), R = 128, at = p => { const r = p.min / 30 * R, w = p.angle * Math.PI / 180; return [150 + Math.sin(w) * r, 150 - Math.cos(w) * r]; };
    return `<section class="walk" id="rabat"><div class="walk-pic">${P.map((p, i) => `<img src="/hellorabat-1/images/rabat/${p.photo}.webp" alt="" loading="lazy"${i === first ? ' class="on"' : ""}>`).join("")}
        <figure><svg viewBox="0 0 300 300" role="img" aria-label="${t("walkMap")}">${[10, 20, 30].map(m => `<circle cx="150" cy="150" r="${m / 30 * R}" class="ring"/><text x="150" y="${150 + m / 30 * R - 5}" class="min">${m}</text>`).join("")}${P.map((p, i) => { const [x, y] = at(p); return `<g data-dot="${i}"${i === first ? ' class="on"' : ""}><path d="M150 150L${x.toFixed(1)} ${y.toFixed(1)}" pathLength="1"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/></g>`; }).join("")}<rect x="143" y="143" width="14" height="14" rx="3" class="home"/></svg><figcaption>${t("walkMap")}</figcaption></figure></div>
      <div class="walk-in"><h2>${t("walkTitle")}</h2><p>${t("walkText")}</p><ul>${P.map((p, i) => `<li><button type="button" data-place="${i}" aria-pressed="${i === first}"><span><b>${esc(pick(p.name))}</b><small>${esc(pick(p.text))}</small></span><em>${p.min} min</em></button></li>`).join("")}</ul><p class="fine">${t("aboutWalk")}. ${ROOMS.mapLink ? `<a href="${esc(ROOMS.mapLink)}" target="_blank" rel="noopener">${t("seeMap")}</a>` : ""}</p></div></section>`;
  }
  function wireWalk() {
    const box = $("#rabat"); if (!box) return;
    const on = i => { $$(".walk-pic > img", box).forEach((x, k) => x.classList.toggle("on", k === i)); $$("[data-dot]", box).forEach((x, k) => x.classList.toggle("on", k === i)); $$("[data-place]", box).forEach((x, k) => x.setAttribute("aria-pressed", k === i)); };
    $$("[data-place]", box).forEach((b, i) => { b.onpointerenter = e => { if (e.pointerType === "mouse") on(i); }; b.onfocus = b.onclick = () => on(i); });
  }

  /* ---------- Home, look 1: sunset on the Hassan Tower, night falls with the scroll, a lit window is a free apartment ---------- */
  /* Position of each window on images/facade.webp, in percent. 0-2 top row, 3-5 lower row, right to left */
  const WINDOWS = [
    { frame: [77.497, 5.073, 8.097, 27.036], glass: [79.234, 7.744, 5.01, 23.531] },
    { frame: [59.514, 5.073, 8.097, 27.036], glass: [61.336, 8.144, 4.993, 23.131] },
    { frame: [40.705, 5.073, 8.097, 27.036], glass: [42.594, 7.844, 4.993, 23.331] },
    { frame: [77.497, 50.134, 8.097, 32.877], glass: [78.93, 52.937, 5.348, 28.571] },
    { frame: [59.514, 50.134, 8.097, 32.877], glass: [61.032, 52.804, 5.28, 28.538] },
    { frame: [40.621, 50.134, 8.097, 32.877], glass: [42.173, 52.67, 5.246, 28.672] }
  ], SEATS = [4, 5, 3, 1, 2, 0]; // which window the first, second… apartment gets
  const ARRIVED = .84; // part of the opening after which the building is in place
  const ramp = (x, a, b) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const still = () => calm.matches;
  function opening(box, enter) {
    const pin = $(".pin", box), wrap = $(".arrive", box), line = $(".opening", box), canvas = $("#city"), room = enter && $(".enter-pin", enter);
    let city = City(canvas, { folder: `/hellorabat-1/images/ville/`, lines: ["Hello", "Rabat"], font: "Alexandria", onReady: () => box.classList.add("seen") }), inside = null;
    const fail = () => { box.classList.add("nogl"); city?.stop(); city = null; };
    if (city) canvas.addEventListener("cityfail", fail); else fail();
    const read = () => {
      const calmly = still(), p = calmly ? 1 : Math.max(0, Math.min(1, scrollY / Math.max(1, box.offsetHeight - pin.offsetHeight))), near = ramp(p, .54, .68);
      if (near < 1 || calmly) city?.set({ night: calmly ? 0 : ramp(p, .04, .46), dolly: calmly ? 0 : .97 * Math.pow(ramp(p, .02, .86), 1.15), rise: 1 });
      if (!calmly) {
        wrap.style.opacity = near; wrap.style.visibility = near ? "visible" : "hidden"; wrap.style.transform = p < ARRIVED ? `scale(${(.42 + .58 * ramp(p, .46, ARRIVED)).toFixed(4)})` : "none";
        line.style.opacity = 1 - ramp(p, .02, .14); canvas.style.visibility = near === 1 ? "hidden" : "visible";
      }
      const now = p > .66; if (now !== inside) { inside = now; box.classList.toggle("dusk", now); wrap.inert = !now; }
      let deep = false;
      if (room) { // the window opens, the visitor goes in, evening comes
        const w = calmly ? 1 : Math.max(0, Math.min(1, (scrollY - enter.offsetTop) / Math.max(1, enter.offsetHeight - room.offsetHeight)));
        room.style.setProperty("--swing", ramp(w, .02, .3).toFixed(4)); room.style.setProperty("--open", ramp(w, .12, .46).toFixed(4)); room.style.setProperty("--late", calmly ? 0 : ramp(w, .62, .9).toFixed(4));
        room.classList.toggle("in", w > .42); $(".told", room).inert = w <= .42; deep = scrollY >= enter.offsetTop - 70 && scrollY < enter.offsetTop + enter.offsetHeight - 70;
      }
      document.body.classList.toggle("over", scrollY < box.offsetTop + box.offsetHeight - pin.offsetHeight + 20 || deep);
    };
    let next = 0; const soon = () => { if (!next) next = requestAnimationFrame(() => { next = 0; read(); }); };
    addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon); read();
    return { look: (x, y) => city?.look(x, y), stop() { cancelAnimationFrame(next); removeEventListener("scroll", soon); removeEventListener("resize", soon); document.body.classList.remove("over"); city?.stop(); city = null; } };
  }
  const atBuilding = () => { const h = $(".hero"); return still() || scrollY > (h.offsetHeight - $(".pin").offsetHeight) * .8; };
  const toBuilding = () => { const h = $(".hero"); scrollTo({ top: still() ? $("#building").getBoundingClientRect().top + scrollY - 60 : h.offsetTop + h.offsetHeight - $(".pin").offsetHeight, behavior: still() ? "instant" : "smooth" }); };
  /* Through the window: the building rushes towards the visitor while the room grows to full screen */
  const NIGHT = k => `/hellorabat-1/images/ville/nuit-${k}.webp`;
  let moving = false;
  function stepIn(w) {
    const to = w.getAttribute("href"); if (moving) return; if (still() || !w.animate) return go(to);
    moving = true; const a = Store.apt(w.dataset.apt), stage = $("#stage"), door = document.createElement("div"), g = $(".glass", w).getBoundingClientRect(), s = stage.getBoundingClientRect(), W = document.documentElement.clientWidth, H = innerHeight, ox = g.left + g.width / 2, oy = g.top + g.height / 2, ease = "cubic-bezier(.6,0,.2,1)", ms = 850;
    door.id = "portal"; door.innerHTML = `<img src="${photo(a, shots(a)[0].file, innerWidth < 761)}" alt="">`; document.body.append(door); document.body.classList.add("diving"); stage.style.transformOrigin = `${ox - s.left}px ${oy - s.top}px`;
    stage.animate([{ transform: "none" }, { transform: `translate(${W / 2 - ox}px,${H / 2 - oy}px) scale(${Math.max(W / g.width, H / g.height)})` }], { duration: ms, easing: ease, fill: "forwards" });
    door.animate([{ left: `${g.left}px`, top: `${g.top}px`, width: `${g.width}px`, height: `${g.height}px`, opacity: 0 }, { opacity: 1, offset: .55 }, { left: 0, top: 0, width: `${W}px`, height: `${H}px`, opacity: 1 }], { duration: ms, easing: ease, fill: "forwards" });
    setTimeout(() => { moving = false; document.body.classList.remove("diving"); go(to); door.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" }); setTimeout(() => door.remove(), 360); }, ms + 40);
  }
  function home() {
    const s = APTS.find(a => a.pin && a.address), real = APTS.find(a => a.id === "secret"), five = ["room", "desk", "hall", "sleep", "coffee"], shown = APTS.slice(0, WINDOWS.length), box4 = r => `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`;
    document.title = `${CONFIG.brand}, ${t("title").toLowerCase()}`; evening = false;
    $("#main").innerHTML = `<section class="hero" style="--strip:${$("#strip").offsetHeight}px"><div class="pin"><canvas id="city" aria-hidden="true"></canvas>
        <h1 aria-label="${esc(CONFIG.brand)}. ${t("title")}"><span class="fallname" dir="ltr" aria-hidden="true">Hello Rabat</span></h1><p class="opening">${t("opening")}</p>
        <div class="arrive" id="building"><div class="stage" id="stage"><img class="facade" src="/hellorabat-1/images/facade-s.webp" alt="" fetchpriority="low" decoding="async">
          ${shown.map((a, i) => {
            const k = SEATS[i], w = WINDOWS[k], [fx, fy, fw, fh] = w.frame, [gx, gy, gw, gh] = w.glass;
            return `<a class="win${k > 2 ? " low" : ""}" href="/hellorabat-1/appartement/${a.id}" data-apt="${a.id}" style="${box4(w.frame)};--wait:${60 + i * 110}ms"><span class="lit" aria-hidden="true"><span class="glass" style="${box4([(gx - fx) / fw * 100, (gy - fy) / fh * 100, gw / fw * 100, gh / fh * 100])}"><img src="${photo(a, shots(a)[0].file, true)}" alt="" fetchpriority="low"></span><img class="frame" fetchpriority="low" src="/hellorabat-1/images/frame${k}.webp" alt=""></span><span class="glow" aria-hidden="true"></span><span class="plate"><b>${esc(nameOf(a))}</b><small></small></span></a>`;
          }).join("")}</div><div class="say"><div><h2>${t("sayTitle")}</h2><p class="lit-n" role="status"></p></div></div></div>
        <div class="bar holds-pop" id="bar"></div></div></section>
      ${real ? `<section class="enter" id="enter"><div class="enter-pin"><p class="enter-line">${esc(nameOf(real))}${real.address ? `, ${esc(pick(real.address))}` : ""}. ${t("enterLine")}</p>
        <div class="opened"><img src="${photo(real, "room", innerWidth < 761)}" alt="" loading="lazy"><img class="late" src="${photo(real, "room-night", innerWidth < 761)}" alt="" loading="lazy"></div><div class="leaves" aria-hidden="true"><i></i><i></i></div>
        <div class="told"><h2>${esc(nameOf(real))}</h2><p>${esc([pick(real.district), pick(real.sleeps), real.floor && pick(real.floor)].filter(Boolean).join(". "))}.</p><a class="pill light" href="/hellorabat-1/appartement/${real.id}">${t("enterCta")}</a></div><p class="when-in" aria-hidden="true"><b>${t("enterDay")}</b><b>${t("enterNight")}</b></p></div></section>` : ""}
      <section class="block" id="appartements"><div class="head"><h2>${t("behind")}</h2><a class="line" href="/hellorabat-1/appartements">${t("aptsAll")}</a></div><p class="found" role="status"></p><div class="cards"></div></section>
      <section class="services" id="services"><h2>${t("servicesTitle")}</h2><div class="panes">${pick(TEXT.services).map(([h, p], i) => `<button type="button" class="pane" aria-expanded="${!i}"><img src="${photo(ROOMS, five[i], true)}" alt="" loading="lazy" decoding="async"><span><b>${h}</b><em>${p}</em></span></button>`).join("")}</div></section>
      ${ROOMS.pin ? walk() : ""}
      ${s ? `<section class="block where-is" id="adresse"><div><h2>${t("findUs")}</h2><p>${esc(nameOf(s))}<br>${esc(pick(s.address))}</p>${s.mapLink ? `<a class="pill" target="_blank" rel="noopener" href="${esc(s.mapLink)}">${t("route")}</a>` : ""}</div><button type="button" class="map" data-map="https://www.google.com/maps?q=${encodeURIComponent(s.pin)}&hl=${lang}&z=16&output=embed"><span class="pill light">${t("showMap")}</span></button></section>` : ""}
      <section class="block grey faq"><h2>${t("faqTitle")}</h2><div>${pick(TEXT.faq).map(([q, a], i) => [q, Store.pay && i < 2 ? pick(TEXT.faqPay)[i] : a]).map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${fill(a, { m: Store.set.monthDiscount })}</p></details>`).join("")}</div></section>
      <section class="town-night"><picture><source media="(max-aspect-ratio:4/5)" srcset="${NIGHT("p")}"><img src="${NIGHT("l")}" alt="" loading="lazy" decoding="async"></picture><h2>${t("endTitle")}</h2><div><a class="pill" href="/hellorabat-1/appartements">${t("endCta")}</a><a class="pill ghost" href="/hellorabat-1/contact">${t("navContact")}</a></div></section>`;
    const first = $(".hero"), stage = $("#stage"), bar = $("#bar"), show = opening(first, $("#enter")); hero = show;
    const cards = () => {
      const p = period(), n = APTS.filter(open).length; fillCards($(".cards"), [...APTS].sort((a, b) => open(b) - open(a)));
      $(".found").textContent = p ? t("foundFor", { n: many("flatsN", n), p: many("people", stay.guests), a: day(p.from), b: day(p.to) }) : "";
      $(".lit-n").textContent = many("litN", shown.filter(open).length);
      $$(".win").forEach(w => { const a = Store.apt(w.dataset.apt), on = open(a), small = $("small", w); w.classList.toggle("on", on); small.innerHTML = on ? money(Store.price(a.id)) : fits(a) ? t("taken") : t("tooSmall", { n: a.guests }); w.setAttribute("aria-label", `${nameOf(a)}, ${small.textContent}`); });
    };
    const draw = soft => {
      if (!soft) bar.innerHTML = `${modes()}${fields()}<button type="button" class="pill" data-search></button>`;
      $("[data-search]", bar).textContent = period() || stay.guests > 2 ? t("see", { n: many("flatsN", APTS.filter(open).length) }) : t("search"); cards();
      if (!soft && period() && !atBuilding()) setTimeout(() => { if (bar.isConnected) toBuilding(); }, 60); // dates chosen: the windows answer
    };
    wire(bar, null, draw); wireCards($(".cards"));
    bar.innerHTML = `${modes()}${fields()}<button type="button" class="pill" data-search></button>`; draw(true);
    bar.addEventListener("click", e => { if (!e.target.closest("[data-search]")) return; if (!period()) return $("[data-open=in]", bar).click(); const to = $("#appartements"); to.scrollIntoView({ behavior: still() || to.getBoundingClientRect().top > innerHeight * 2 ? "instant" : "smooth" }); });
    stage.onclick = e => { const w = e.target.closest(".win"); if (!w || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); stepIn(w); };
    /* The rooms move a little behind the glass, as they do in a real window */
    if (matchMedia("(hover: hover)").matches && !still()) first.onpointermove = e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; stage.style.setProperty("--mx", x.toFixed(3)); stage.style.setProperty("--my", y.toFixed(3)); show.look(x, y); };
    const panes = $$(".pane"), unfold = b => panes.forEach(x => x.setAttribute("aria-expanded", x === b)); panes.forEach(b => { b.onclick = b.onfocus = () => unfold(b); b.onpointerenter = e => { if (e.pointerType === "mouse") unfold(b); }; });
    wireWalk();
  }

  /* ---------- All apartments, with filters ---------- */
  const want = { city: "", district: "", beds: "", max: 0, sort: "" };
  function flats() {
    document.title = `${t("navApts")}, ${CONFIG.brand}`;
    const top = Math.ceil(Math.max(100, ...APTS.map(a => Store.price(a.id))) / 50) * 50, low = Math.floor(Math.min(top, ...APTS.map(a => Store.price(a.id))) / 50) * 50;
    $("#main").innerHTML = `<section class="block page"><h1>${t("navApts")}</h1><div class="bar still holds-pop" id="bar"></div><form class="filters" aria-label="${t("filter")}"></form><p class="found" role="status"></p><div class="cards"></div></section>`;
    const bar = $("#bar"), form = $(".filters"), once = l => [...new Map(l).entries()];
    const list = (k, label, opts) => `<label>${label}<select name="${k}"><option value="">${t("all")}</option>${opts.map(([v, w]) => `<option value="${esc(v)}"${String(want[k]) === String(v) ? " selected" : ""}>${esc(w)}</option>`).join("")}</select></label>`;
    const fields2 = () => {
      const here = APTS.filter(a => !want.city || a.city === want.city);
      form.innerHTML = `${list("city", t("city"), once(APTS.map(a => [a.city, cityOf(a)])))}${list("district", t("district"), once(here.map(a => [a.district[0], pick(a.district)])))}${list("beds", t("rooms2"), once([...here].sort((a, b) => a.beds - b.beds).map(a => [String(a.beds), many("bedrooms", a.beds)])))}
        <label>${t("maxPrice")} <output></output><input type="range" name="max" min="${low}" max="${top}" step="50" value="${want.max || top}"></label>
        <label>${t("sort")}<select name="sort"><option value="">${t("sortFree")}</option><option value="up"${want.sort === "up" ? " selected" : ""}>${t("sortUp")}</option><option value="down"${want.sort === "down" ? " selected" : ""}>${t("sortDown")}</option></select></label><button type="reset" class="line">${t("clear")}</button>`;
    };
    const results = () => {
      const p = period(), max = want.max || top, keep = APTS.filter(a => (!want.city || a.city === want.city) && (!want.district || a.district[0] === want.district) && (want.beds === "" || a.beds === +want.beds) && Store.price(a.id) <= max), n = keep.filter(open).length, by = want.sort === "up" ? 1 : -1;
      keep.sort((a, b) => want.sort ? by * (Store.price(a.id) - Store.price(b.id)) : open(b) - open(a));
      $("output", form).innerHTML = money(max); fillCards($(".cards"), keep);
      $(".found").textContent = !keep.length ? t("noneFound") : p ? t("foundFor", { n: many("flatsN", n), p: many("people", stay.guests), a: day(p.from), b: day(p.to) }) : many("flatsN", n);
    };
    form.oninput = e => { const k = e.target.name; want[k] = k === "max" ? (+e.target.value === top ? 0 : +e.target.value) : e.target.value; if (k === "city") { want.district = ""; want.beds = ""; fields2(); $("[name=city]", form).focus(); } results(); };
    form.onreset = e => { e.preventDefault(); Object.assign(want, { city: "", district: "", beds: "", max: 0, sort: "" }); fields2(); results(); $("[type=reset]", form).focus(); }; form.onsubmit = e => e.preventDefault();
    const draw = soft => { if (!soft) bar.innerHTML = `${modes()}${fields()}`; results(); };
    wire(bar, null, draw); wireCards($(".cards")); fields2(); draw();
  }

  /* ---------- One apartment ---------- */
  function flat(a) {
    document.title = `${nameOf(a)}, ${CONFIG.brand}`; stay.guests = Math.min(stay.guests, a.guests);
    const list = shots(a), total = list.length + list.filter(s => s.night).length, hasNight = list.some(s => s.night), ul = (items, c) => `<ul class="${c}">${items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    let night = evening && hasNight; const five = [0, 1, 2, 3, 4].map(i => list[i % list.length]);
    const src = i => photo(a, night && five[i].night || five[i].file, i > 0 || innerWidth < 761);
    $("#main").innerHTML = `<article class="block page flat"><div class="cols"><div class="intro-flat"><div class="mosaic n${Math.min(5, list.length)}">${five.slice(0, list.length < 5 ? Math.min(3, list.length) : 5).map((s, i) => `<button type="button" data-big="${i}" aria-label="${esc(t("openPhoto", { n: s.label }))}"><img src="${src(i)}" alt=""${i ? "" : ' fetchpriority="high"'}></button>`).join("")}
          <div class="mosaic-bar">${hasNight ? `<button type="button" class="lamp" role="switch" aria-checked="${night}">${t("nightLight")}</button>` : ""}${has3d(a) ? `<button type="button" class="pill" data-3d>${t("enter3d")}</button>` : ""}<button type="button" class="pill light" data-big="0">${t("photosN", { n: total })}</button></div></div>
        <p class="where">${esc(area(a))}</p><h1>${esc(nameOf(a))}</h1><p class="facts">${[`${many("people", a.guests)}, ${many("bedrooms", a.beds)}`, pick(a.sleeps), a.floor && pick(a.floor), a.size && `${a.size} m²`].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("")}</p></div>
          <aside class="box holds-pop" id="box"></aside>
          <div><p class="big">${esc(pick(a.text))}</p>
            <div class="lists"><div><h2>${t("included")}</h2>${ul(a.included ? pick(a.included) : pick(TEXT.includedList), "yes")}</div><div><h2>${t("rules")}</h2>${ul([...(Store.set.minNights > 1 ? [t("atLeast", { n: many("nights", Store.set.minNights) })] : []), ...pick(a.rules || TEXT.rulesList)], "")}</div></div>
            <h2 class="addr">${esc(a.address ? pick(a.address) : area(a))}</h2><button type="button" class="map" data-map="https://www.google.com/maps?q=${encodeURIComponent(a.pin || `${a.district[0]}, ${a.city}`)}&hl=${lang}&z=${a.pin ? 16 : 14}&output=embed"><span class="pill light">${t("showMap")}</span></button>
            ${a.mapLink ? `<a class="line" target="_blank" rel="noopener" href="${esc(a.mapLink)}">${t("route")}</a>` : ""}${a.airbnb ? ` <a class="line" target="_blank" rel="noopener" href="${esc(a.airbnb)}">${t("airbnb")}</a>` : ""}</div></div></article>
      ${a.id === "secret" ? walk() : ""}<section class="block"><h2>${t("others")}</h2><div class="cards">${APTS.filter(x => x !== a).slice(0, 3).map(card).join("")}</div></section>`;
    const box = $("#box"), body = () => {
      const p = period(), ok = p && Store.isFree(a.id, p.from, p.to); if (!p) return `<p class="ask"><b>${money(Store.price(a.id))}</b> ${t("perNight")}<br><small>${euro ? dirham(Store.price(a.id)) : t("aboutEuro", { p: inEuro(Store.price(a.id)) })}</small>${a.sample ? ` <small class="ex">${t("exPrice")}</small>` : ""}</p>`;
      if (!ok) return `<p class="ask">${t("notFree", { n: esc(nameOf(a)) })}</p>`;
      const q = Store.quote(a.id, p.from, p.to); return `<p class="ask"><b>${money(q.total)}</b> ${span(p)}<br><small>${day(p.from)} – ${day(p.to)}, ${euro ? dirham(q.total) : t("aboutEuro", { p: inEuro(q.total) })}</small>${a.sample ? ` <small class="ex">${t("exPrice")}</small>` : ""}</p>`;
    };
    const go = () => { const p = period(); if (!p || Store.isFree(a.id, p.from, p.to)) return ""; const nx = Store.nextFree(a.id, p.from, p.to - p.from); return nx === null ? "" : `<button type="button" class="pill" data-nx="${nx}">${t("useNext", { d: day(nx) })}</button>`; };
    let nights = stay.from !== null && stay.to !== null ? stay.to - stay.from : Math.max(2, Store.set.minNights), shown;
    /* How many nights in a row are free from this day */
    const run = n => { let k = 0; while (k < 90 && Store.night(a.id, n + k) === "free") k++; return k; };
    const step = (k, words, value, least, max) => `<div class="step"><span>${words}</span><button type="button" data-step="${k},-1" aria-label="${t("less")}"${value <= least ? " disabled" : ""}>−</button><b aria-live="polite">${value}</b><button type="button" data-step="${k},1" aria-label="${t("more")}"${value >= max ? " disabled" : ""}>+</button></div>`;
    /* Three steps, always all in sight: the day, how long, who. One button. */
    const draw = focus => {
      const long = stay.mode === "long"; if (stay.from !== null && !long) { nights = Math.max(Store.set.minNights, Math.min(nights, run(stay.from))); stay.to = stay.from + nights; }
      const p = period(), ok = p && Store.isFree(a.id, p.from, p.to);
      if (!shown) {
        box.innerHTML = `<div data-a></div><h3><i>1</i>${t("step1")}</h3><div class="cal in-page"></div><h3 data-how><i>2</i>${t("step2")}</h3><div data-steps></div><h3><i>3</i>${t("step3")}</h3>${bookForm()}${Store.whatsapp ? `<a class="line ask-wa" target="_blank" rel="noopener" href="${chat(`${t("waHello")} (${nameOf(a)})`)}">${t("waLabel")}</a>` : ""}`;
        shown = calendar(null, a.id, n => { stay.from = n; $("#e-all").textContent = ""; draw(n); if (innerWidth < 901) $("[data-how]", box).scrollIntoView({ block: "start" }); }, $(".in-page", box)); request(a, $("form", box));
      } else shown(focus);
      $("[data-a]", box).innerHTML = body();
      $("[data-steps]", box).innerHTML = `<div class="modes" role="group">${["short", "long"].map(k => `<button type="button" data-mode="${k}" aria-pressed="${stay.mode === k}">${t(k === "short" ? "byNight" : "byMonth")}</button>`).join("")}</div>${long ? step("months", t("byMonth"), stay.months, 1, CONFIG.maxMonths) : step("nights", t("byNight"), nights, Store.set.minNights, stay.from === null ? 90 : run(stay.from))}${step("guests", t("guests"), stay.guests, 1, a.guests)}
        ${!p ? "" : ok ? `<p class="when"><b>${day(p.from)} – ${day(p.to)}</b></p><details class="sum"><summary>${t("detail")}</summary>${bill(a, p)}</details>` : go()}`;
      $("form .pill", box).innerHTML = ok ? `${t(bookWord())}, ${money(Store.quote(a.id, p.from, p.to).total)}` : t(bookWord());
      if ($("[data-pay-note]", box)) $("[data-pay-note]", box).textContent = ok ? t("payNote", { p: dirham(Store.quote(a.id, p.from, p.to).total) }) : t("payNoteNone");
    };
    draw();
    box.addEventListener("click", e => {
      const m = e.target.closest("[data-mode]"), s = e.target.closest("[data-step]"), x = e.target.closest("[data-nx]");
      if (m) { stay.mode = m.dataset.mode; stay.to = null; draw(); $(`[data-mode=${stay.mode}]`, box).focus({ preventScroll: true }); }
      if (s) { const [k, by] = s.dataset.step.split(","); if (k === "nights") nights += +by; else stay[k] += +by; draw(); const same = $(`[data-step="${s.dataset.step}"]`, box); (same.disabled ? $("[data-step]:not(:disabled)", same.parentNode) : same)?.focus({ preventScroll: true }); }
      if (x) { stay.from = +x.dataset.nx; draw(); }
    });
    const door3d = $("[data-3d]"); if (door3d) { const first = () => { warm(); fetchRoom(scene3d(a, night && list[0].night || list[0].file)); }; for (const ev of ["pointerenter", "touchstart", "focus"]) door3d.addEventListener(ev, first, { once: true, passive: true }); setTimeout(() => (window.requestIdleCallback || setTimeout)(warm), 1500); }
    if (location.hash === "#box") requestAnimationFrame(() => box.scrollIntoView({ behavior: "instant", block: "start" }));
    $(".mosaic").onclick = e => {
      const b = e.target.closest("[data-big]"), l = e.target.closest(".lamp"); if (l) { night = !night; l.setAttribute("aria-checked", night); $$(".mosaic [data-big] img").forEach((x, i) => { x.src = src(i); }); return; }
      if (e.target.closest("[data-3d]")) return visit(a, night); if (b) zoom(list.flatMap(s => [{ src: photo(a, s.file), label: s.label }, ...(s.night ? [{ src: photo(a, s.night), label: `${s.label}, ${t("nightLight").toLowerCase()}` }] : [])]), list.slice(0, +b.dataset.big).reduce((n, s) => n + (s.night ? 2 : 1), 0) + (night && five[+b.dataset.big].night ? 1 : 0), nameOf(a));
    };
    wireCards($("#main .block:last-child .cards")); wireWalk();
  }
  const bill = (a, p) => { const q = Store.quote(a.id, p.from, p.to); return `<table class="bill">${q.lines.map(l => `<tr><td>${money(l.price)} × ${many("nights", l.nights)}</td><td>${money(l.price * l.nights)}</td></tr>`).join("")}${q.discount ? `<tr class="off"><td>${t("discount", { n: Math.round(q.rate * 100) })}</td><td>−${money(q.discount)}</td></tr>` : ""}<tr><td>${t("cleaning")}</td><td>${money(q.cleaning)}</td></tr><tr class="t"><td>${t("totalLabel")}</td><td>${money(q.total)}</td></tr></table>`; };

  /* Photos on the whole screen */
  function zoom(list, i, title) {
    const d = $("#zoom"), draw = () => { d.innerHTML = `<header><h2 id="zoom-t">${esc(title)}, ${esc(list[i].label)}</h2><bdi>${i + 1} / ${list.length}</bdi><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header><img src="${list[i].src}" alt="${esc(list[i].label)}"><button type="button" class="round l" data-by="-1" aria-label="${t("prevPhoto")}">‹</button><button type="button" class="round r" data-by="1" aria-label="${t("nextPhoto")}">›</button>`; };
    const move = by => { i = (i + by + list.length) % list.length; draw(); $(`[data-by="${by}"]`, d).focus(); };
    d.onclick = e => { const b = e.target.closest("[data-by]"); if (b) move(+b.dataset.by); else if (e.target === d || e.target.closest("[data-close]")) d.close(); };
    d.onkeydown = e => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) move(rtl() ? -by : by); }; draw(); d.showModal();
  }

  /* The camera walks into the photos: each one has a depth map (walk.js, tour.js) */
  /* One canvas for every visit. It gets ready while the page is read, so the room opens at once. */
  let room = null;
  function warm() { if (room) return; try { const c = document.createElement("canvas"); room = { canvas: c, walk: new Walk(c, () => {}) }; const w = room.walk, prime = () => { if (!w.primed && !$("#visit").open && !(w.primed = w.prime())) setTimeout(prime, 120); }; setTimeout(prime, 60); } catch (e) { room = { canvas: document.createElement("canvas"), walk: null }; console.warn("3D:", e.message); } }
  const scene3d = (a, name) => { const f = `/hellorabat-1/images/apt/${a.id}-${name}`; return { photo: `${f}.webp`, depth: `${f}-d.webp`, behind: `${f}-b.webp`, small: `${f}-s.webp`, goal: [.5, .52], reach: .22, far: .34 }; };
  const fetchRoom = s => [s.photo, s.depth, s.behind].forEach(x => { new Image().src = x; });
  function visit(a, night) {
    if (!room) { warm(); room ??= { canvas: document.createElement("canvas"), walk: null }; }
    const d = $("#visit"), list = shots(a).filter(s => !s.added), hasNight = list.some(s => s.night), last = list.length - 1; let now = 0, tour = null, swing = 0, drag = null, wait = 0;
    const scenes = list.flatMap(s => [scene3d(a, s.file), scene3d(a, s.night || s.file)]), at = i => 2 * i + (night && list[i].night ? 1 : 0);
    d.innerHTML = `<img class="flat-pic" src="${scenes[at(0)].small}" alt=""><header><h2 id="visit-t"></h2><span class="nth"></span>${hasNight ? `<button type="button" class="lamp" role="switch" aria-checked="${night}">${t("nightLight")}</button>` : ""}<button type="button" class="x" data-close aria-label="${t("close")}">×</button></header>
      <button type="button" class="step-l" data-by="-1" aria-label="${t("prevRoom")}">‹</button><button type="button" class="step-r" data-by="1" aria-label="${t("nextRoom")}">›</button><p>${t("hint3d")}</p><nav>${list.map((s, i) => `<button type="button" data-to="${i}"><img src="${scenes[2 * i].small}" alt="" loading="lazy">${esc(s.label)}</button>`).join("")}</nav>`;
    const pic = $(".flat-pic", d), ready = s => !tour || tour.walk.ready(s), canvas = room.canvas; canvas.setAttribute("aria-hidden", "true"); pic.after(canvas);
    const go = i => {
      now = (i + list.length) % list.length; const s = scenes[at(now)]; $("#visit-t").textContent = `${nameOf(a)}, ${list[now].label}`; $(".nth", d).textContent = `${now + 1} / ${list.length}`;
      $$("[data-to]", d).forEach((b, k) => { b.setAttribute("aria-current", k === now); if (k === now) b.parentNode.scrollTo({ left: b.offsetLeft - (b.parentNode.clientWidth - b.clientWidth) / 2, behavior: "smooth" }); });
      clearInterval(wait); if (!tour) { pic.src = s.photo; return; }
      tour.ahead = [at((now + 1) % list.length), at((now + last) % list.length)];
      /* The room is not here yet: its small photograph shows at once and the depth joins it */
      if (tour.last === null || !ready(s)) { pic.src = s.small; d.classList.remove("live3d"); tour.hop = null; tour.shown = tour.target = at(now); wait = setInterval(() => { if (ready(s)) { clearInterval(wait); tour.intro = 0; tour.started = performance.now(); tour.dirty = true; requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("live3d"))); } }, 40); } else tour.go(at(now));
    };
    d.showModal(); $("[data-close]", d).blur();
    if (room.walk && !room.walk.lost) { tour = new Tour(canvas, scenes, { still: calm.matches, start: at(0), walk: room.walk }); tour.near = false; } else d.classList.add("no3d");
    const look = (x, y) => { if (!tour) return; x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y)); tour.look = [x * 1.5, -y * 1.2]; tour.turnTo(x); tour.redraw(); }, eye = [0, 0];
    /* A slow look from side to side until the visitor takes over */
    if (tour && !calm.matches) { const t0 = performance.now(); swing = setInterval(() => { const q = (performance.now() - t0) / 1000; if (q > 7 || tour.walk.scale < .6) { clearInterval(swing); swing = 0; return look(0, 0); } look(Math.sin(q * .9) * .55, 0); }, 33); }
    const mine = () => { if (swing) { clearInterval(swing); swing = 0; } d.classList.add("moved3d"); };
    d.onpointerdown = e => { if (e.pointerType === "mouse" || e.target.closest("button, nav")) return; mine(); drag = [e.clientX, e.clientY, eye[0], eye[1]]; };
    d.onpointermove = e => { if (e.pointerType === "mouse") { mine(); eye[0] = e.clientX / innerWidth * 2 - 1; eye[1] = e.clientY / innerHeight * 2 - 1; } else if (drag) { eye[0] = Math.max(-1, Math.min(1, drag[2] - (e.clientX - drag[0]) / innerWidth * 2.4)); eye[1] = Math.max(-1, Math.min(1, drag[3] - (e.clientY - drag[1]) / innerHeight * 2)); } else return; look(...eye); };
    d.onpointerup = d.onpointercancel = () => { drag = null; };
    d.onclick = e => { const b = e.target.closest("[data-to]"), l = e.target.closest(".lamp"), s = e.target.closest("[data-by]"); if (b) go(+b.dataset.to); if (s) go(now + +s.dataset.by); if (l) { night = !night; l.setAttribute("aria-checked", night); go(list[now].night ? now : 0); } if (e.target.closest("[data-close]")) d.close(); };
    d.onkeydown = e => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { e.preventDefault(); go(now + (rtl() ? -by : by)); } };
    d.onclose = () => { clearInterval(wait); clearInterval(swing); tour?.stop(); canvas.remove(); d.classList.remove("live3d", "moved3d", "no3d"); d.innerHTML = ""; }; go(0);
  }

  /* ---------- Booking, then the ticket ---------- */
  const field = (id, label, extra) => `<div class="field"><label for="f-${id}">${label}</label>${extra === null ? `<textarea id="f-${id}" rows="${id === "msg" ? 5 : 2}" maxlength="600" aria-describedby="e-${id}"></textarea>` : `<input id="f-${id}" ${extra} maxlength="80" aria-describedby="e-${id}">`}<p class="err" id="e-${id}"></p></div>`;
  /* A field people never see: only robots fill it in */
  const TRAP = `<p class="trap" aria-hidden="true"><label>Site<input name="site" id="f-site" tabindex="-1" autocomplete="off"></label></p>`;
  function check(form, rules) {
    form.oninput = e => { const x = $(`#e-${e.target.id.slice(2)}`); if (x) { x.textContent = ""; e.target.removeAttribute("aria-invalid"); } };
    let bad = null; rules.forEach(([id, wrong, text]) => { $(`#e-${id}`).textContent = wrong ? t(text) : ""; $(`#f-${id}`).setAttribute("aria-invalid", wrong); if (wrong && !bad) bad = id; }); if (bad) $(`#f-${bad}`).focus(); return !bad;
  }
  const value = id => $(`#f-${id}`).value.trim(), phoneWrong = v => v.replace(/\D/g, "").length < 8 || /[^\d\s+().-]/.test(v);
  let asked = {}; // the last request sent from this page
  const draft = {}; // what the visitor typed, kept when the dates change
  const bookWord = () => Store.pay === "demo" ? "cardNext" : Store.pay ? "payBook" : "book";
  const bookForm = () => `<form novalidate>${field("name", t("name"), 'autocomplete="name"')}${field("phone", t("phone"), 'type="tel" autocomplete="tel" dir="ltr"')}<details${draft.mail || draft.note ? " open" : ""}><summary>${t("moreFields")}</summary>${field("mail", t("mail"), 'type="email" autocomplete="email" dir="ltr"')}${field("note", t("note"), null)}</details>${TRAP}<button class="pill">${t(bookWord())}</button><p class="err" id="e-all" role="alert"></p><p class="fine">${Store.pay ? `${Store.pay === "demo" ? t("cardNote") : `<span data-pay-note>${t("payNoteNone")}</span>`}${Store.pay === "test" ? ` <b>${t("payTest")}</b>` : ""}` : t("noPay")} ${t("privacyShort")} <a href="/hellorabat-1/confidentialite">${t("privacy")}</a></p></form>`;
  function request(a, form) {
    for (const k of ["name", "phone", "mail", "note"]) $(`#f-${k}`).value = draft[k] || "";
    form.addEventListener("input", e => { draft[e.target.id.slice(2)] = e.target.value; });
    form.onsubmit = async e => {
      e.preventDefault(); if (busy(form)) return; const p = period(), guests = stay.guests, name = value("name"), phone = value("phone"), mail = value("mail"), note = value("note"); if (!check(form, [["name", name.length < 2, "errName"], ["phone", phoneWrong(phone), "errPhone"], ["mail", mail && !/^\S+@\S+\.\S+$/.test(mail), "errMail"]])) return;
      if (!p || !Store.isFree(a.id, p.from, p.to)) { $("#e-all").textContent = t(p ? "calBlocked" : "errDay"); return $(p ? "[data-how]" : "#box h3").scrollIntoView({ block: "center" }); }
      const q = Store.quote(a.id, p.from, p.to); busy(form, true); const r = await Store.ask({ apt: a.id, from: p.from, to: p.to, guests, name, phone, mail, lang, note, total: q.total, site: value("site") }); busy(form, false);
      if (r.key) asked = { key: r.key, phone, mail, note }; if (r.pay) { busy(form, true); return leave(r.pay); } if (r.key && Store.pay === "demo") return inside(a, { key: r.key, total: q.total, from: p.from, to: p.to }); if (r.key) { chrome(); direct = true; return go(`/hellorabat-1/billet/?t=${r.key}`); }
      /* The dates or the price moved while the form was open: show what is true now */
      if (r.error === "price") { route(true); say(problem(r)); return $("#e-all").textContent = problem(r); }
      $("#e-all").textContent = problem(r); if (r.error === "taken") { route(true); say(problem(r)); $("#box .ask").textContent = problem(r); }
    };
  }
  /* To the bank's page. Coming back with the browser's arrow shows the ticket, where payment can go on. */
  const leave = url => { location.href = url; };
  addEventListener("pageshow", e => { if (e.persisted) { if (asked.key) go(`/hellorabat-1/billet/?t=${asked.key}`); else route(true); } });
  /* While the answer is on its way the button waits, so nothing is sent twice */
  function busy(form, on) { const b = $("button.pill", form); if (on === undefined) return b.disabled; if (on) { b.dataset.word = b.textContent; b.textContent = t("sending"); } else b.textContent = b.dataset.word; b.disabled = on; return on; }
  const problem = r => ({ taken: t("errTaken"), price: t("errPrice"), many: t("errMany"), net: t("errNet") })[r.error] || (lang === "fr" && r.error) || t("errNet");

  /* The ticket is read from the server, on any device that has its link */
  let ticket = null, gone = "";
  async function look(key) {
    const r = await Store.ticket(key), was = ticket; if (new URLSearchParams(location.search).get("t") !== key) return;
    if (r.error && r.error !== "gone") { if (!ticket) $("#main p").textContent = t("errNet"); return; }
    ticket = r.key ? r : null; gone = r.key ? "" : key; if (r.key) Store.remember(key); if (JSON.stringify(was) !== JSON.stringify(ticket) || gone) { chrome(); pass(key); }
  }
  /* The card form, inside the site. Demonstration only: a test card that cannot be changed, so nobody types a real one here.
     On the real site the payment company draws its own form in this same place. */
  function payForm(el, r) {
    const box = (id, label, v, more = "") => `<label class="${id}">${label}<input value="${v}" readonly autocomplete="off" dir="ltr">${more}</label>`, price = t("cardPay", { p: dirham(r.total) });
    el.innerHTML = `<div class="card-pay"><p class="demo"><b>${t("demoPay")}.</b> ${t("demoText")}</p>${box("no", t("cardNo"), "4242 4242 4242 4242", '<span aria-hidden="true">VISA</span>')}${box("exp", t("cardExp"), "12 / 29")}${box("cvc", t("cardCvc"), "123")}<p class="err" role="alert"></p><button type="button" class="pill" data-demo="paid">${price}</button><p class="fine">${t("cardNote")}</p><button type="button" class="line" data-demo="no">${t("demoNo")}</button></div>`;
    const pay = $("[data-demo=paid]", el), all = $$("button", el), err = $(".err", el);
    all.forEach(b => { b.onclick = () => {
      all.forEach(x => { x.disabled = true; }); err.textContent = ""; pay.textContent = t("cardBusy");
      setTimeout(() => {
        if (!el.isConnected) return;
        if (b === pay) { Store.demo(r.key); ticket = null; if (r.key) { chrome(); direct = true; return go(`/hellorabat-1/billet/?t=${r.key}`); } }
        all.forEach(x => { x.disabled = false; }); pay.textContent = price; err.textContent = t("cardBad");
      }, 1200);
    }; });
  }
  /* Fourth step, in the same box as the dates and the name */
  function inside(a, r) {
    const box = $("#box"); box.innerHTML = `<p class="ask"><b>${money(r.total)}</b> ${span(r)}<br><small>${day(r.from)} – ${day(r.to)}, ${esc(nameOf(a))}</small></p><button type="button" class="line" data-edit>${t("cardEdit")}</button><h3 tabindex="-1"><i>4</i>${t("cardTitle")}</h3><div data-card></div>`;
    payForm($("[data-card]", box), r); $("[data-edit]", box).onclick = () => { route(true); $("#box").scrollIntoView({ block: "start" }); };
    $("h3", box).focus({ preventScroll: true }); box.scrollIntoView({ block: "start" });
  }
  /* The ticket while the payment is not done */
  let watch = 0;
  const tick = key => { clearTimeout(watch); watch = setTimeout(async () => { if (!$(".till")) return; if (!document.hidden) await look(key); if (ticket?.key === key && ticket.status === "paying" && $(".till")) tick(key); }, 4000); };
  function till(r, a, ref) {
    const wait = r.status === "paying", again = `<button type="button" class="pill" data-again>${t("payAgain")}</button>`; clearTimeout(watch);
    $("#main").innerHTML = `<section class="block page pass till"><h1>${t(wait ? "payTitle" : "payFail")}</h1><p>${t(wait ? "payWait" : "payFailText")}</p>${Store.pay === "test" ? `<p><b>${t("payTest")}</b></p>` : ""}
      <div class="till-box"><p><strong>${money(r.total)}</strong> ${esc(nameOf(a))}<br>${day(r.from)} – ${day(r.to)}, ${many("nights", r.to - r.from)}</p>${wait && Store.pay === "demo" ? `<div data-card></div>` : wait && r.payUrl ? `<a class="pill" href="${esc(r.payUrl)}">${t("payNow", { p: dirham(r.total) })}</a>` : Store.pay ? again : ""}<p class="err" role="alert"></p>${Store.whatsapp ? `<a class="line" target="_blank" rel="noopener" href="${chat(summary(r, a, ref))}">${t("writeUs")}</a>` : ""}</div></section>`;
    if ($("[data-card]")) payForm($("[data-card]"), r);
    const b = $("[data-again]"); if (b) b.onclick = async () => { b.disabled = true; const x = await Store.payAgain(r.key); if (x.pay) return leave(x.pay); b.disabled = false; if (x.error) $(".till .err").textContent = t(x.error === "taken" ? "payGone" : x.error === "many" ? "errMany" : "payNet"); if (x.error !== "taken") look(r.key); };
    if (wait && Store.pay !== "demo") tick(r.key);
  }
  /* The whole request in one WhatsApp message, line by line. Phone, e-mail and note are known only to the browser that asked. */
  function summary(r, a, ref) {
    const mine = r.key === asked.key ? asked : {}, date = n => day(n, { ...LONG, year: "numeric" }), q = Store.apt(a.id) && Store.quote(a.id, r.from, r.to), line = (k, v) => v ? `${k} : ${v}` : "";
    return [`*${t("waTitle")}*`, "", line(t("waFlat"), `*${nameOf(a)}*, ${a.address ? pick(a.address) : area(a)}`), line(t("arrival"), date(r.from)), line(t("departure"), date(r.to)), line(t("duration"), many("nights", r.to - r.from)), line(t("guests"), r.guests), "",
      line(t("waName"), r.name), line(t("waPhone"), mine.phone), line(t("waMail"), mine.mail), line(t("waNote"), mine.note), "",
      ...(q && q.total === r.total ? [...q.lines.map(l => `${dirham(l.price)} × ${many("nights", l.nights)} = ${dirham(l.price * l.nights)}`), q.discount ? `${t("discount", { n: Math.round(q.rate * 100) })} : −${dirham(q.discount)}` : "", line(t("cleaning"), q.cleaning ? dirham(q.cleaning) : "")] : []).filter(Boolean),
      `*${t("totalLabel")} : ${dirham(r.total)}*`, r.card === "paid" ? `*${t("paidLine")}${Store.pay === "demo" ? ` (${t("demoPay")})` : ""}*` : "", Store.apt(a.id)?.sample ? t("exPrice") : "", "", t("ref", { r: ref })].filter((x, i, all) => x || all[i - 1]).join("\n");
  }
  let direct = false; // opens WhatsApp once, right after the request
  function pass(key) {
    document.title = `${t("passTitle")}, ${CONFIG.brand}`; const r = ticket?.key === key ? ticket : null;
    if (!r && gone !== key) { $("#main").innerHTML = `<section class="block page"><h1>${t("passTitle")}</h1><p>${t("loading")}</p></section>`; return look(key); }
    if (!r) { $("#main").innerHTML = `<section class="block page"><h1>${t("passTitle")}</h1><p>${t("noPass")}</p><a class="pill" href="/hellorabat-1/appartements">${t("aptsAll")}</a></section>`; return; }
    const a = r.flat || { id: "", name: Array(4).fill(CONFIG.brand), district: Array(4).fill("Rabat"), city: "Rabat" }, cover = r.flat && shots(a)[0], ref = r.ref.toUpperCase(), n = r.to - r.from;
    if (["paying", "unpaid"].includes(r.status)) return till(r, a, ref);
    const msg = summary(r, a, ref), how = ["paid", "late"].includes(r.card) ? r.card : r.status;
    const acts = `<p>${["WhatsApp s’ouvre avec votre demande déjà écrite. Appuyez sur la flèche d’envoi : l’agence la reçoit.", "WhatsApp opens with your request already written. Press the send arrow: the agency receives it.", "WhatsApp se abre con su solicitud ya escrita. Pulse la flecha de envío: la agencia la recibe.", "يفتح واتساب وطلبك مكتوب مسبقا. اضغط على سهم الإرسال لتتوصل به الوكالة."][LANGS.indexOf(lang)]}</p><div class="acts">${Store.whatsapp ? `<a class="pill" target="_blank" rel="noopener" href="${chat(msg)}">${["Envoyer sur WhatsApp", "Send on WhatsApp", "Enviar por WhatsApp", "أرسل عبر واتساب"][LANGS.indexOf(lang)]}</a>` : ""}<button type="button" class="pill ghost" data-ics>${t("toCal")}</button></div>`;
    $("#main").innerHTML = `<section class="block page pass"><h1>${r.card === "paid" ? `${t("paidLine")}. ${t("demoPay")}` : ["Envoyez votre demande", "Send your request", "Envíe su solicitud", "أرسل طلبك"][LANGS.indexOf(lang)]}</h1>${acts}<div class="ticket ${r.status}"><div class="door">${cover ? `<img src="${photo(a, cover.file)}" alt="">` : ""}</div><div class="ticket-in"><p class="state" role="status">${r.card === "paid" ? `${t("paidLine")} (${t("demoPay")})` : ["Demande à envoyer", "Request to send", "Solicitud por enviar", "طلب في انتظار الإرسال"][LANGS.indexOf(lang)]}</p><h2>${esc(nameOf(a))}</h2><p>${esc(a.address ? pick(a.address) : area(a))}</p>
        <dl><div><dt>${t("arrival")}</dt><dd>${day(r.from, SHORT)}<small>${t("from15")}</small></dd></div><div><dt>${t("departure")}</dt><dd>${day(r.to, SHORT)}<small>${t("before11")}</small></dd></div><div><dt>${t("guests")}</dt><dd>${r.guests}<small>${esc(r.name)}</small></dd></div><div><dt>${t("totalLabel")}</dt><dd>${money(r.total)}<small>${r.card === "paid" ? t("paidLine") : many("nights", n)}</small></dd></div></dl></div><div class="stub"><bdi>${ref}</bdi></div></div></section>`;
    if (direct) { direct = false; const w = window.open(chat(msg), "_blank"); if (w) w.opener = null; else location.href = chat(msg); }
    $("[data-ics]").onclick = () => {
      const d = x => Store.date(x).toISOString().slice(0, 10).replaceAll("-", ""), clean = s => s.replace(/([,;\\])/g, "\\$1");
      const file = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HelloRabat//FR", "BEGIN:VEVENT", `UID:${r.ref}@hellorabat`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${d(r.from)}`, `DTEND;VALUE=DATE:${d(r.to)}`, `SUMMARY:${clean(`${CONFIG.brand}, ${nameOf(a)}`)}`, `LOCATION:${clean(a.address ? pick(a.address) : area(a))}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([file], { type: "text/calendar" })); l.download = `hellorabat-${r.ref}.ics`; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 2000);
    };
  }

  /* ---------- Gallery and contact ---------- */
  let kind = "";
  function gallery() {
    document.title = `${t("navGallery")}, ${CONFIG.brand}`;
    const groups = [["bed", ["sleep", "bedroom", "twin"]], ["living", ["living", "dining", "desk", "dressing", "hall"]], ["kitchen", ["kitchen"]], ["bath", ["bath", "wc"]]], name = { bed: "bedroom", living: "living", kitchen: "kitchen", bath: "bath" };
    const list = APTS.flatMap(a => shots(a).flatMap(s => [s.file, s.night].filter(Boolean).map(f => ({ a, s, src: photo(a, f), small: photo(a, f, true), label: `${nameOf(a)}, ${s.label}`, group: groups.find(g => g[1].includes(s.room))[0] }))));
    const draw = () => {
      const now = list.filter(x => !kind || x.group === kind);
      $("#main").innerHTML = `<section class="block page"><h1>${t("galleryTitle")}</h1><div class="chips" role="group" aria-label="${t("filter")}">${[["", t("all")], ...groups.map(([g]) => [g, pick(TEXT.rooms[name[g]])])].map(([k, w]) => `<button type="button" data-kind="${k}" aria-pressed="${k === kind}">${w} <small>${k ? list.filter(x => x.group === k).length : list.length}</small></button>`).join("")}</div>
        <div class="masonry">${now.map((x, i) => `<button type="button" data-i="${i}" aria-label="${esc(t("openPhoto", { n: x.label }))}"><img loading="lazy" src="${x.small}" alt="" width="${x.s.wide ? 800 : 600}" height="${x.s.wide ? (x.a.gallery ? 600 : 534) : 800}"><span>${esc(x.label)}</span></button>`).join("")}</div></section>`;
      $("#main .chips").onclick = e => { const b = e.target.closest("[data-kind]"); if (b) { kind = b.dataset.kind; draw(); $(`[data-kind="${kind}"]`).focus({ preventScroll: true }); } };
      $(".masonry").onclick = e => { const b = e.target.closest("[data-i]"); if (b) zoom(now.map(x => ({ src: x.src, label: x.s.label })), +b.dataset.i, nameOf(now[+b.dataset.i].a)); };
    };
    draw();
  }
  function contact() {
    document.title = `${t("navContact")}, ${CONFIG.brand}`;
    $("#main").innerHTML = `<section class="block page contact"><div><h1>${t("contactTitle")}</h1><p>${t("contactText")}</p>${Store.mail ? `<p><a href="mailto:${esc(Store.mail)}">${esc(Store.mail)}</a></p>` : ""}</div><form novalidate>${field("name", t("name"), 'autocomplete="name"')}${field("reach", t("reach"), 'autocomplete="email"')}${field("msg", t("message"), null)}${TRAP}<button class="pill">${t("sendMsg")}</button><p class="err" id="e-all" role="alert"></p><p class="fine">${t("privacyShort")} <a href="/hellorabat-1/confidentialite">${t("privacy")}</a></p></form></section>`;
    const f = $("#main form");
    f.onsubmit = async e => {
      e.preventDefault(); if (busy(f)) return; const name = value("name"), reach = value("reach"), msg = value("msg");
      if (!check(f, [["name", name.length < 2, "errName"], ["reach", !/^\S+@\S+\.\S+$/.test(reach) && phoneWrong(reach), "errReach"], ["msg", msg.length < 3, "errMsg"]])) return;
      busy(f, true); const r = await Store.write({ name, reach, note: msg, site: value("site") }); busy(f, false);
      if (!r.ok) { $("#e-all").textContent = problem(r); return; }
      f.innerHTML = `<h2 tabindex="-1">${t("msgSaved")}</h2>${Store.whatsapp ? `<a class="pill" target="_blank" rel="noopener" href="${chat(`${msg}\n${name}`)}">${t("writeUs")}</a>` : ""}`; $("h2", f).focus();
    };
  }

  function privacy() {
    document.title = `${t("privacy")}, ${CONFIG.brand}`;
    $("#main").innerHTML = `<section class="block page prose"><h1>${t("privacy")}</h1>${pick(TEXT.privacyText).map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join("")}${Store.pay ? `<p>${t("privacyPay")}</p>` : ""}<p>${esc([Store.owner, Store.mail].filter(Boolean).join(", "))}</p><a class="pill" href="/hellorabat-1/contact">${t("navContact")}</a></section>`;
  }
  function lost() { document.title = `${t("notFound")}, ${CONFIG.brand}`; $("#main").innerHTML = `<section class="block page"><h1>${t("notFound")}</h1><a class="pill" href="/hellorabat-1/appartements">${t("aptsAll")}</a></section>`; }

  /* ---------- Pages ---------- */
  function route(stayHere) {
    closePop(); hero?.stop(); hero = null; if (!stayHere) document.body.classList.remove("evening"); const [page = "", id = new URLSearchParams(location.search).get("t")] = location.pathname.slice(14).split("/").filter(Boolean), a = page === "appartement" && APTS.find(x => x.id === id);
    if (a) flat(a); else if (page === "appartements") flats(); else if (page === "galerie") gallery(); else if (page === "contact") contact(); else if (page === "billet") pass(id); else if (page === "confidentialite") privacy(); else if (["", "services", "rabat", "adresse"].includes(page)) home(); else lost();
    document.body.dataset.page = page; mark(); tray();
    if (stayHere) return;
    const part = ["services", "rabat", "adresse"].includes(page) && $(`#${page}`);
    if (part) { part.scrollIntoView({ behavior: "instant" }); } else { scrollTo({ top: 0, behavior: "instant" }); if (page) $("#main").focus({ preventScroll: true }); }
  }
  $("#skip").onclick = e => { e.preventDefault(); $("#main").focus(); $("#main").scrollIntoView(); };
  /* Links inside the site change the page without reloading it */
  const go = to => { history.pushState(null, "", to); route(); };
  document.addEventListener("click", e => {
    const l = e.target.closest('a[href^="/hellorabat-1/"]'); if (!l || l.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || l.pathname.startsWith("/gestion")) return;
    e.preventDefault(); if (l.href === location.href) route(); else go(l.getAttribute("href"));
  });
  /* Google's map is the heaviest thing here: it comes when it is asked for */
  document.addEventListener("click", e => { const m = e.target.closest("[data-map]"); if (m) { const f = document.createElement("iframe"); f.title = t("map"); f.referrerPolicy = "strict-origin"; f.src = m.dataset.map; m.replaceWith(f); f.focus(); } });
  addEventListener("popstate", () => { $$("dialog[open]").forEach(d => d.close()); route(); });
  addEventListener("scroll", () => document.body.classList.toggle("moved", scrollY > 30), { passive: true });
  /* Coming back to the page: prices and nights may have changed meanwhile */
  Store.onchange = () => { APTS = Store.flats(); compare = compare.filter(id => APTS.some(a => a.id === id)); if ($("dialog[open]") || pop || document.activeElement?.closest("form")) return; const y = scrollY; chrome(); route(true); scrollTo({ top: y, behavior: "instant" }); };
  const back = () => { if (document.hidden) return; Store.refresh(); if (location.pathname.startsWith("/hellorabat-1/billet")) look(new URLSearchParams(location.search).get("t")); };
  document.addEventListener("visibilitychange", back); setInterval(back, 120000);
  chrome(); route();
})();
