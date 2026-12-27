(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let APTS = Store.flats();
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
  const photo = (a, file, small) => file.startsWith("p:") ? `/media/${file.slice(2)}${small ? "-s" : ""}` : `/hellorabat-site/images/apt/${a.id}-${file}${small ? "-s" : ""}.webp`;
  /* Every photo of an apartment, in the order of the visit */
  const base = a => a.gallery ? a.gallery.map(g => ({ file: g.photo, night: g.night, room: g.room, wide: g.wide, label: pick(g.label) })) : (a.rooms || []).map(r => ({ file: r, room: r, wide: true, label: pick(TEXT.rooms[r]) }));
  /* The agency can add its own photos and choose the order (owner's page) */
  const shots = a => { const own = base(a); return a.photos?.length ? a.photos.map(f => own.find(s => s.file === f) || { file: f, room: "living", wide: true, added: true, label: nameOf(a) }) : own; };
  const has3d = a => shots(a).some(s => !s.added);
  const say = text => { $("#live").textContent = text; };

  /* ---------- The stay the visitor is looking for ---------- */
  const stay = { mode: "short", from: null, to: null, months: 1, guests: 2 };
  let compare = [];
  const period = () => stay.from === null ? null : stay.mode === "long" ? { from: stay.from, to: stay.from + stay.months * 30 } : stay.to === null ? null : { from: stay.from, to: stay.to };
  const span = p => stay.mode === "long" ? many("months", stay.months) : many("nights", p.to - p.from);
  const fits = a => stay.guests <= a.guests;
  const open = a => { const p = period(); return fits(a) && (!p || Store.isFree(a.id, p.from, p.to)); };

  /* ---------- Header, footer ---------- */
  const NAMES = [["fr", "Français", "FR"], ["en", "English", "EN"], ["es", "Español", "ES"], ["ar", "العربية", "ع"]];
  const LOGO = '<i class="mark" aria-hidden="true"></i>';
  function chrome() {
    const d = document.documentElement; d.lang = lang; d.dir = lang === "ar" ? "rtl" : "ltr";
    $("#skip").textContent = t("skip"); $("#strip").hidden = Store.open; $("#strip").textContent = ["Aperçu du site : appartements et prix d’exemple, aucune demande n’est envoyée.", "Preview: sample apartments and prices, no request is sent.", "Vista previa: pisos y precios de ejemplo, no se envía ninguna solicitud.", "نسخة للعرض: شقق وأثمنة للمثال، ولا يرسل أي طلب."][LANGS.indexOf(lang)]; d.style.setProperty("--strip", `${$("#strip").offsetHeight}px`);
    const links = [["appartements", "navApts"], ["services", "navServices"], ["rabat", "navCity"], ["galerie", "navGallery"], ["tarifs", "navPrices"], ["adresse", "navPlace"], ["contact", "navContact"]].filter(([h]) => h !== "adresse" || APTS.some(a => a.pin && a.address)).map(([h, k]) => `<a href="/hellorabat-site/${h}">${t(k)}</a>`).join("");
    const mine = Store.mine[0], pass = mine ? `<a href="/hellorabat-site/billet/?t=${mine}">${t("myStay")}</a>` : "";
    $("#top").innerHTML = `<a class="logo" href="/hellorabat-site/">${LOGO}<b>${esc(CONFIG.brand)}</b></a><nav class="links" aria-label="${t("menu")}">${links}${pass}</nav>
      <button type="button" class="money" data-euro aria-label="${t("currency")}"><span${euro ? "" : ' class="on"'}>${pick(CONFIG.currency)}</span><span${euro ? ' class="on"' : ""}>€</span></button>
      <details class="lang"><summary aria-label="${t("language")}">${NAMES.find(n => n[0] === lang)[2]}</summary><div>${NAMES.map(([v, n]) => `<button type="button" data-lang="${v}" lang="${v}"${v === lang ? ' aria-current="true"' : ""}>${n}</button>`).join("")}</div></details>
      <a class="pill" href="/hellorabat-site/appartements">${t("book")}</a>
      <details class="menu"><summary>${t("menu")}</summary><nav>${links}${pass}<button type="button" data-euro>${euro ? pick(CONFIG.currency) : "€"}</button></nav></details>`;
    $("#foot").innerHTML = `<div class="foot-in"><div class="foot-brand"><span>${LOGO}<b>${esc(CONFIG.brand)}</b></span><p>${t("tagline")}</p></div><nav aria-label="${t("menu")}">${links}</nav><nav>${pass}<a href="/hellorabat-site/confidentialite">${t("privacy")}</a></nav></div>
      <div class="foot-end"><details><summary>${t("credits")}</summary><p>${t("creditsText")}</p><ul>${CONFIG.credits.map(([n, ids]) => `<li>${esc(pick(n))} : ${ids.map(i => `<a href="https://www.pexels.com/photo/${i}/" target="_blank" rel="noopener">${i}</a>`).join(", ")}</li>`).join("")}</ul></details>
      <div class="foot-lang" role="group" aria-label="${t("language")}">${NAMES.map(([v, n]) => `<button type="button" data-lang="${v}" lang="${v}"${v === lang ? ' aria-current="true"' : ""}>${n}</button>`).join("")}</div></div>
      <p class="fine">${Store.owner ? `${esc(Store.owner)}. ` : ""}${t("euroNote", { n: number(Store.set.euro) })} ${t("aboutWalk")}.</p>`;
    $("#wa").hidden = !Store.whatsapp; $("#wa").href = chat(t("waHello")) || "/hellorabat-site/contact"; $("#wa").setAttribute("aria-label", t("waLabel"));
    mark();
  }
  const mark = () => $$("#top a, #foot a").forEach(a => { const h = a.getAttribute("href"); h.length > 17 && !h.startsWith("/gestion") && location.pathname.startsWith(h) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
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
  function calendar(from, id, done) {
    const el = openPop(from, "cal"); if (!el) return;
    const first = Store.date(stay.from ?? Store.today); let y = first.getUTCFullYear(), m = first.getUTCMonth(), warn = "";
    if (stay.to !== null && from.dataset.open === "in") { /* start again from the arrival */ }
    let a = stay.from, b = stay.mode === "short" ? stay.to : null; const long = stay.mode === "long";
    const free = n => id ? +(Store.night(id, n) === "free") : APTS.filter(x => fits(x) && Store.night(x.id, n) === "free").length;
    const grid = (yy, mm) => {
      const one = Date.UTC(yy, mm, 1) / 864e5, count = new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate(), pad = (Store.date(one).getUTCDay() + 6) % 7; let s = "";
      for (let i = 0; i < count; i++) {
        const n = one + i, past = n < Store.today, f = past ? 0 : free(n), out = !long && a !== null && b === null && n > a;
        s += `<button type="button" data-n="${n}" class="${past ? "past" : f ? "" : "off"}${n === a ? " from" : n === b ? " to" : a !== null && b !== null && n > a && n < b ? " in" : ""}${n === Store.today ? " today" : ""}"${i ? "" : ` style="grid-column:${pad + 1}"`} aria-label="${day(n, LONG)}${past ? "" : f ? (id ? "" : `, ${many("flatsN", f)}`) : `, ${t("taken")}`}"${past || (!f && !out) ? " disabled" : ""}>${i + 1}${!id && f ? `<i>${f}</i>` : ""}</button>`;
      }
      return `<section><h3>${day(one, { month: "long", year: "numeric" })}</h3><div class="days">${Array.from({ length: 7 }, (_, i) => `<span>${day(4 + i, { weekday: "short" })}</span>`).join("")}${s}</div></section>`;
    };
    const draw = focus => {
      const nx = new Date(Date.UTC(y, m + 1, 1));
      el.innerHTML = `<button type="button" class="go-l" data-m="-1" aria-label="${t("prev")}"${Date.UTC(y, m, 1) / 864e5 <= Store.today ? " disabled" : ""}>‹</button><button type="button" class="go-r" data-m="1" aria-label="${t("next")}">›</button>
        <div class="two">${grid(y, m)}${grid(nx.getUTCFullYear(), nx.getUTCMonth())}</div><footer><p role="status"><b>${warn || t(!long && a !== null && b === null ? "pickOut" : "pickIn")}</b><br>${t(id ? "calOne" : "calAll")}</p>${a === null ? "" : `<button type="button" class="line" data-clear>${t("clear")}</button>`}</footer>`;
      $(focus ? `[data-n="${focus}"]` : "[data-n]:not(:disabled)", el)?.focus({ preventScroll: true });
    };
    const end = () => { stay.from = a; stay.to = b; closePop(true); done(); };
    el.onclick = e => {
      const c = e.target.closest("[data-n]"), g = e.target.closest("[data-m]");
      if (e.target.closest("[data-clear]")) { a = b = null; return end(); }
      if (g) { const d = new Date(Date.UTC(y, m + +g.dataset.m, 1)); y = d.getUTCFullYear(); m = d.getUTCMonth(); draw(); return ($(`[data-m="${g.dataset.m}"]:not(:disabled)`, el) || $("[data-m]:not(:disabled)", el)).focus({ preventScroll: true }); }
      if (!c) return; const n = +c.dataset.n; warn = "";
      if (long) { a = n; return end(); }
      if (a === null || b !== null || n <= a) { a = n; b = null; stay.from = a; stay.to = null; done(true); return draw(n); }
      if (n - a < Store.set.minNights) { warn = t("atLeast", { n: many("nights", Store.set.minNights) }); return draw(n); }
      if (id && !Store.isFree(id, a, n)) { warn = t("calBlocked"); return draw(a); }
      b = n; end();
    };
    el.onkeydown = e => { const c = e.target.closest?.("[data-n]"), k = rtl() ? -1 : 1, by = { ArrowRight: k, ArrowLeft: -k, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (!c || !by) return; e.preventDefault(); for (let n = +c.dataset.n + by, i = 0; i < 40; i++, n += by) { const x = $(`[data-n="${n}"]`, el); if (!x) break; if (!x.disabled) { x.focus(); break; } } };
    draw(stay.from); 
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
    return `<article class="card${ok ? "" : " no"}" data-card="${a.id}"><div class="pics"><a href="/hellorabat-site/appartement/${a.id}" tabindex="-1" aria-hidden="true"><img src="${photo(a, list[0].file, false)}" alt="" loading="lazy" data-k="0"></a>
        <button type="button" class="round l" data-pic="-1" aria-label="${t("prevPhoto")}">‹</button><button type="button" class="round r" data-pic="1" aria-label="${t("nextPhoto")}">›</button><span class="dots" aria-hidden="true">${list.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</span></div>
      <div class="card-in"><p>${esc(area(a))}</p><h3><a href="/hellorabat-site/appartement/${a.id}">${esc(nameOf(a))}</a></h3><p>${many("people", a.guests)}, ${many("bedrooms", a.beds)}<br>${esc(pick(a.sleeps))}</p>
        <div class="card-end"><p class="cost">${!fits(a) ? t("tooSmall", { n: a.guests }) : q ? `<b>${money(q.total)}</b> <span>${span(p)}</span>` : p ? `${t("taken")}${next === null ? "" : `. ${t("freeFrom", { d: day(next) })}`}` : `<b>${t("fromPrice", { p: money(Store.price(a.id)) })}</b> <span>${t("perNight")}</span>`}</p>
        <button type="button" class="cmp" data-cmp="${a.id}" aria-pressed="${on}">${t("compare")}</button></div></div></article>`;
  }
  function wireCards(box) {
    box.addEventListener("click", e => {
      const p = e.target.closest("[data-pic]"), c = e.target.closest("[data-cmp]");
      if (p) { const el = p.closest(".card"), a = Store.apt(el.dataset.card), list = shots(a).filter(s => s.wide || !a.gallery || s.file !== "cupboard").slice(0, 5), img = $("img", el), k = (+img.dataset.k + +p.dataset.pic + list.length) % list.length; img.dataset.k = k; img.src = photo(a, list[k].file); if (!calm.matches) img.animate([{ opacity: .3 }, { opacity: 1 }], 260); $$(".dots i", el).forEach((d, i) => d.classList.toggle("on", i === k)); }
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
      ${row(t("price"), a => `<strong${Store.price(a.id) === cheap ? ' class="best"' : ""}>${money(Store.price(a.id))}</strong> ${t("perNight")}`)}${p ? row(t("totalLabel"), a => open(a) ? `<strong>${money(Store.quote(a.id, p.from, p.to).total)}</strong><br>${span(p)}` : t("taken")) : ""}${row(t("month"), a => money(Store.quote(a.id, p?.from ?? Store.today + 1, (p?.from ?? Store.today + 1) + 30).total))}
      ${row(t("district"), a => esc(pick(a.district)))}${row(t("capacity"), a => many("people", a.guests))}${row(t("beds"), a => esc(pick(a.sleeps)))}${row(t("size"), a => a.size ? `<bdi>${a.size} m²</bdi>` : t("toAsk"))}
      <tr><td></td>${list.map(a => `<td><a class="pill" href="/hellorabat-site/appartement/${a.id}">${t("choose")}</a></td>`).join("")}</tr></tbody></table></div>`);
  }

  /* ---------- The camera: photos with a depth map become places to walk through (walk.js, tour.js) ---------- */
  let tour = null, unwatch = null, begun = false;
  const small = () => innerWidth <= 900 || navigator.connection?.saveData, portrait = () => innerWidth < innerHeight * .8;
  const files = path => ({ photo: `${path}${small() ? "-s" : ""}.webp`, depth: `${path}-d.webp`, behind: `${path}-b.webp` });
  /* A photo added by the agency has no depth map: the camera only moves closer */
  const roomScene = (a, file, added, more = {}) => ({ goal: [.5, .52], reach: .22, far: .34, ...more, ...(added ? { photo: photo(a, file, small()), flat: true, reach: .1, far: .6 } : files(`/hellorabat-site/images/apt/${a.id}-${file}`)) });
  function leaveTour() { unwatch?.(); unwatch = null; tour?.stop(); tour = null; document.body.classList.remove("over"); }
  /* WebGL may be missing: null then, and the page keeps its photographs */
  function makeTour(canvas, scenes, options) { try { return new Tour(canvas, scenes, options); } catch (e) { console.warn("3D:", e.message); return null; } }
  /* Look around: the mouse leans, a finger drags sideways */
  function lookAround(el) {
    let x0 = null, from = 0;
    el.addEventListener("pointermove", e => {
      if (!tour || calm.matches) return; const r = el.getBoundingClientRect();
      if (e.pointerType === "mouse") tour.look = [((e.clientX - r.left) / r.width - .5) * 2, (.5 - (e.clientY - r.top) / r.height) * 2];
      else if (x0 !== null) tour.turnTo(from + (x0 - e.clientX) / r.width * 2.4);
    });
    el.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" && tour && !e.target.closest("button, a, input, .room-panel")) { x0 = e.clientX; from = tour.turn; } });
    ["pointerup", "pointercancel"].forEach(n => el.addEventListener(n, () => { x0 = null; }));
    el.addEventListener("pointerleave", () => { if (tour) tour.look = [0, 0]; });
  }

  /* ---------- Home: a day on foot in Rabat, ending at the door of the apartments ---------- */
  const PLACES = CONFIG.places, STEP = .9; // STEP: screens of scroll per stop
  const START = () => APTS.find(a => a.id === CONFIG.walkFrom); // walking times are counted from this apartment
  const onFoot = p => p.min ? START() ? t("fromFlat", { n: p.min, a: esc(nameOf(START())) }) : "" : t("byRide");
  const halves = s => { const w = s.split(" "), n = Math.ceil(w.length / 2); return [w.slice(0, n).join(" "), w.slice(n).join(" ")]; };
  const word = (text, [depth, y, high, x = 0], hello) => ({ lines: portrait() && text.includes(" ") && text.length > 7 ? halves(text) : [text], font: `800 $px "Sofia Sans Extra Condensed", Cairo, sans-serif`, rtl: lang === "ar", depth, x: portrait() ? 0 : x, y: portrait() ? (text.includes(" ") && !hello ? .35 : Math.max(hello ? .31 : .27, y)) : y, high: portrait() ? .4 : high });
  const placeScene = (p, i) => ({ ...p.scene, ...files(`/hellorabat-site/images/places/${p.id}`), word: word(pick(p.big), p.scene.word, !i) });
  /* On a wide screen the name keeps to the part the white panel leaves free */
  const beside = () => { const W = innerWidth, pad = Math.max(20, Math.min(56, W * .034)), wide = (W - 390 - pad * 3) / W; return { wide: Math.min(.64, wide), x: (.5 - pad / W - wide / 2) * (rtl() ? 1 : -1) }; };
  /* The room that stands for an apartment: the one of its 3D pack, else its first photo */
  const lead = a => { const l = shots(a), s = CONFIG.scenes[a.id], own = s && l.some(x => !x.added && [x.file, x.night].includes(s.photo)); return own ? { file: s.photo, scene: s } : { file: l[0].file, added: l[0].added, scene: {} }; };
  const doorScene = a => { const { file, added, scene } = lead(a), { photo: _, plan, dark, word: w = [.3, .3, .4], ...s } = scene; return { ...roomScene(a, file, added, s), word: { ...word(nameOf(a), w), dark: !!dark && open(a), ...(portrait() ? { high: .24, y: .2 } : beside()) }, light: open(a) ? 1 : .5, grey: open(a) ? 1 : .15 }; };
  const minutes = s => { const [h, m] = s.split(":"); return h * 60 + +m; };
  const near = () => `<ul>${[...(START() ? [CONFIG.station, ...PLACES.filter(p => p.min)] : [])].map(p => `<li><b>${esc(pick(p.name))}</b><span>${t("onFoot", { n: p.min })}</span></li>`).join("")}</ul>`;
  const mapOf = a => `<iframe title="${t("map")}" loading="lazy" referrerpolicy="strict-origin" src="https://www.google.com/maps?q=${encodeURIComponent(a.pin || `${a.district[0]}, ${a.city}`)}&hl=${lang}&z=${a.pin ? 16 : 14}&output=embed"></iframe><div class="near"><div>${a.mapLink ? `<a class="pill" target="_blank" rel="noopener" href="${esc(a.mapLink)}">${t("route")}</a>` : ""}${a.airbnb && location.pathname.startsWith("/hellorabat-site/appartement/") ? `<a class="line" target="_blank" rel="noopener" href="${esc(a.airbnb)}">${t("airbnb")}</a>` : ""}</div>${a === START() ? `${near()}<p class="fine">${t("aboutWalk")}</p>` : ""}</div>`;

  function home() {
    /* Eight doors at most: the walk stays short, the list below has them all */
    const doors = APTS.slice(0, 8), first = PLACES.length, address = APTS.find(a => a.pin && a.address), bed = START() && shots(START()).some(s => s.file === "sleep");
    const stops = [...PLACES.map(p => ({ p, name: pick(p.name), time: p.time, src: `/hellorabat-site/images/places/${p.id}` })), ...doors.map(a => ({ a, name: nameOf(a), time: CONFIG.homeTime }))], LAST = stops.length - 1;
    const still = s => s.p ? `${s.src}${small() ? "-s" : ""}.webp` : photo(s.a, lead(s.a).file, small());
    document.title = `${CONFIG.brand}, ${t("title").toLowerCase()}`;
    $("#main").innerHTML = `<section class="walk" id="walk" aria-labelledby="sign" style="--stops:${LAST + .6};--step:${STEP}"><div class="pin">
          <img class="still" src="${stops[0].src}-s.webp" alt="" fetchpriority="high"><canvas aria-hidden="true"></canvas><h1 class="sr" id="sign">${esc(document.title)}</h1><p class="fallword" aria-hidden="true"></p>
          <div class="hello"><p>${t("opening")}</p><div><button type="button" class="pill" id="start">${t("start")}</button>${doors.length ? `<button type="button" class="pill light" id="to-rooms">${t("seeAll")}</button>` : ""}</div></div>
          <div class="cap" aria-live="polite"></div>
          <div class="room-panel holds-pop" id="panel" hidden><div class="who"></div><div class="tools"></div><div class="go"></div></div>
          <p class="clock" aria-hidden="true"><bdi></bdi></p>
          <nav class="rail" aria-label="${t("walkMenu")}">${stops.map((s, i) => `<button type="button" data-stop="${i}" class="${s.a ? "door" : ""}${i === first ? " first-door" : ""}" aria-label="${esc(s.a ? s.name : `${s.time}, ${s.name}`)}"><span>${esc(s.name)}</span></button>`).join("")}</nav></div></section>
      <section class="block" id="appartements"><div class="head"><h2>${t("aptsTitle")}</h2><p>${t("allDates")}</p></div><div class="bar still holds-pop" id="bar"></div><p class="found" role="status"></p><div class="cards"></div><a class="line more" href="/hellorabat-site/appartements">${t("aptsAll")}</a></section>
      <section class="block hours" id="rabat"><div class="head"><h2>${t("dayTitle")}</h2><p>${t("dayText")}</p></div><ol>${PLACES.map((p, i) => `<li><button type="button" data-stop="${i}"><span class="pic"><img src="/hellorabat-site/images/places/${p.id}-s.webp" loading="lazy" alt="" width="1500" height="1000"></span><time>${p.time}</time><b>${esc(pick(p.name))}</b><small>${onFoot(p)}</small></button></li>`).join("")}</ol></section>
      <section class="services" id="services">${APTS[0] ? `<img src="${bed ? photo(START(), "sleep") : photo(APTS[0], shots(APTS[0])[0].file)}" alt="" loading="lazy">` : ""}<div><h2>${t("servicesTitle")}</h2><dl>${pick(TEXT.services).map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join("")}</dl></div></section>
      ${address ? `<section class="block spot" id="adresse"><h2>${t("findUs")}</h2><p class="address"><a href="/hellorabat-site/appartement/${address.id}">${esc(nameOf(address))}</a><br>${esc(pick(address.address))}</p>${mapOf(address)}</section>` : ""}
      ${APTS[0] ? `<section class="block longer" id="tarifs"><div class="head"><h2>${t("longerTitle")}</h2><p>${t("longerText", { w: Store.set.weekDiscount, m: Store.set.monthDiscount })}</p></div><div class="longer-box"><label class="pick">${t("apartment")}<select id="l-apt">${APTS.map(a => `<option value="${a.id}">${esc(nameOf(a))}</option>`).join("")}</select></label><div class="longer-out" aria-live="polite"></div>
          <label class="range">${t("stayLength")}<input type="range" id="l-n" min="${Store.set.minNights}" max="90" value="10"></label></div></section>` : ""}
      <section class="block how"><h2>${t("howTitle")}</h2><ol>${pick(TEXT.how).map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ol></section>
      <section class="block faq"><h2>${t("faqTitle")}</h2><div>${pick(TEXT.faq).map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${fill(a, { m: Store.set.monthDiscount })}</p></details>`).join("")}</div></section>
      <section class="end"><h2>${t("endTitle")}</h2><div><a class="pill" href="/hellorabat-site/appartements">${t("endCta")}</a><a class="pill light" href="/hellorabat-site/contact">${t("contactTitle")}</a></div></section>`;

    const walk = $("#walk"), pin = $(".pin"), panel = $("#panel"), cap = $(".cap"), clock = $(".clock"), img = $(".still"), rail = $$(".rail button"), unit = () => pin.offsetHeight * STEP, top = () => walk.offsetTop; let here = -1;
    const show = i => {
      if (pop && panel.contains(pop.el)) closePop(); here = i; const s = stops[i]; walk.classList.toggle("first", i === 0); walk.classList.toggle("in-rooms", !!s.a);
      cap.innerHTML = s.p && i ? `<h2>${esc(s.name)}</h2><p>${esc(pick(s.p.text))}</p><p class="mins">${onFoot(s.p)}</p>` : ""; panel.hidden = !s.a; $(".hello").inert = i !== 0;
      rail.forEach((b, k) => { b.classList.toggle("done", k <= i); k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); }); if (s.a) drawPanel();
      if (!tour) { img.src = still(s); $(".fallword").textContent = s.a ? s.name : pick(s.p.big); }
    };
    const scenes = () => stops.map((s, i) => s.a ? doorScene(s.a) : placeScene(s.p, i)), position = () => Math.max(0, Math.min(LAST + .6, (scrollY - top()) / unit()));
    /* The clock runs with the steps: minute by minute from one stop to the next */
    let told = "";
    const read = () => {
      const p = position(), i = Math.min(LAST, Math.floor(p)), a = minutes(stops[i].time), b = minutes(stops[Math.min(LAST, i + 1)].time), n = Math.round(a + (b - a) * Math.max(0, Math.min(1, (p - i - .15) / .8))), text = `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
      if (text !== told) { told = text; $("bdi", clock).textContent = text; }
      if (tour) tour.set(p); else { const k = Math.min(LAST, Math.round(p)); if (k !== here) show(k); }
      document.body.classList.toggle("over", scrollY < top() + walk.offsetHeight - pin.offsetHeight + 30);
    };
    const jump = i => { tour?.go(i); scrollTo({ top: top() + (i ? i + .06 : 0) * unit(), behavior: "instant" }); if (!tour) show(i); };
    const drawPanel = soft => {
      const a = stops[here]?.a; if (!a) return; const p = period(), ok = open(a), free = doors.filter(open), next = p && fits(a) && !ok ? Store.nextFree(a.id, p.from, p.to - p.from) : null;
      panel.classList.toggle("taken", !ok);
      $(".who", panel).innerHTML = `<h2>${esc(nameOf(a))}</h2><p>${esc(area(a))}. ${many("bedrooms", a.beds)}, ${many("people", a.guests)}</p><p class="status">${ok ? p ? `<b>${money(Store.quote(a.id, p.from, p.to).total)}</b> ${t("total")}, ${span(p)}` : `<b>${money(Store.price(a.id))}</b> ${t("perNight")}` : !fits(a) ? t("tooSmall", { n: a.guests }) : next === null ? t("taken") : t("freeFrom", { d: day(next) })}</p>`;
      if (!soft) $(".tools", panel).innerHTML = `${modes()}<div class="fields">${fields()}</div>`;
      $(".go", panel).innerHTML = `<a class="pill" href="/hellorabat-site/appartement/${a.id}">${t("enter")}</a><p role="status">${many("freeN", free.length)}${free.length && !ok ? ` <button type="button" class="under" data-free>${t("showFree")}</button>` : ""}</p>`;
    };
    const bar = $("#bar"), cards = $(".cards"), drawBar = soft => {
      const p = period(), n = APTS.filter(open).length; if (!soft) bar.innerHTML = `${modes()}${fields()}<button type="button" class="pill" data-search></button>`;
      $("[data-search]", bar).textContent = p || stay.guests > 2 ? t("see", { n: many("flatsN", n) }) : t("search");
      cards.innerHTML = [...APTS].sort((a, b) => open(b) - open(a)).slice(0, 8).map(card).join(""); $(".found").textContent = p ? t("foundFor", { n: many("flatsN", n), p: many("people", stay.guests), a: day(p.from), b: day(p.to) }) : "";
    };
    /* Dates or guests changed: taken apartments lose their light and their colour */
    const dim = () => { if (tour) { doors.forEach((a, k) => { tour.scenes[first + k] = doorScene(a); }); tour.redraw(); } rail.forEach((b, k) => { if (k >= first) b.classList.toggle("off", !open(doors[k - first])); }); };
    home.refresh = () => { dim(); drawPanel(); drawBar(); longer(); };
    wire(panel, null, soft => { dim(); drawPanel(soft); drawBar(); }); wire(bar, null, soft => { dim(); drawBar(soft); drawPanel(); }); wireCards(cards);
    panel.addEventListener("click", e => { if (e.target.closest("[data-free]")) jump(first + doors.findIndex(open)); });
    bar.addEventListener("click", e => { if (!e.target.closest("[data-search]")) return; if (!period()) return $("[data-open=in]", bar).click(); cards.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" }); });

    tour = makeTour($("canvas", walk), scenes(), { still: calm.matches, start: Math.min(LAST, Math.floor(position())), onShow: show, onReady: () => { walk.classList.add("seen"); if (begun) tour.intro = 1; begun = true; } });
    if (!tour) { walk.classList.add("nogl"); show(0); }
    /* Letters are drawn once their font is there */
    const now = tour; document.fonts.load('800 40px "Sofia Sans Extra Condensed"', "A").then(() => lang === "ar" ? document.fonts.load("800 40px Cairo", "ا") : null).catch(() => {}).then(() => { now?.walk.words.clear(); now?.redraw(); });
    lookAround(pin); let wide = innerWidth;
    const resized = () => { if (tour && innerWidth !== wide) { wide = innerWidth; tour.scenes = scenes(); tour.redraw(); } read(); };
    addEventListener("scroll", read, { passive: true }); addEventListener("resize", resized); unwatch = () => { removeEventListener("scroll", read); removeEventListener("resize", resized); };
    $("#start").onclick = () => scrollTo({ top: top() + 1.06 * unit(), behavior: calm.matches ? "auto" : "smooth" }); if (doors.length) $("#to-rooms").onclick = () => jump(first);
    $$("[data-stop]").forEach(b => { b.onclick = () => { jump(+b.dataset.stop); if (b.closest(".hours")) rail[b.dataset.stop].focus({ preventScroll: true }); }; });
    /* Price by length, from the dates chosen or from tomorrow */
    const longer = () => {
      const r = $("#l-n"); if (!r) return; const n = +r.value, from = stay.from ?? Store.today + 1, q = Store.quote($("#l-apt").value, from, from + n), base = q.total - q.cleaning;
      r.setAttribute("aria-valuetext", many("nights", n)); r.style.setProperty("--p", (n - r.min) / (90 - r.min)); $(".longer-out").innerHTML = `<p class="huge">${money(base / n)} <small>${t("perNight")}</small></p><p>${many("nights", n)}, ${money(base)}${q.discount ? ` <s>${money(base + q.discount)}</s>` : ""}</p>`;
    };
    if (APTS[0]) $("#l-n").oninput = $("#l-apt").onchange = longer; drawBar(); longer(); dim(); read();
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
      $("output", form).innerHTML = money(max); $(".cards").innerHTML = keep.map(card).join("");
      $(".found").textContent = !keep.length ? t("noneFound") : p ? t("foundFor", { n: many("flatsN", n), p: many("people", stay.guests), a: day(p.from), b: day(p.to) }) : many("flatsN", n);
    };
    form.oninput = e => { const k = e.target.name; want[k] = k === "max" ? (+e.target.value === top ? 0 : +e.target.value) : e.target.value; if (k === "city") { want.district = ""; want.beds = ""; fields2(); $("[name=city]", form).focus(); } results(); };
    form.onreset = e => { e.preventDefault(); Object.assign(want, { city: "", district: "", beds: "", max: 0, sort: "" }); fields2(); results(); $("[type=reset]", form).focus(); }; form.onsubmit = e => e.preventDefault();
    const draw = soft => { if (!soft) bar.innerHTML = `${modes()}${fields()}`; results(); };
    wire(bar, null, draw); wireCards($(".cards")); fields2(); draw();
  }

  /* ---------- One apartment ---------- */
  /* The plan of a 3D pack: touch a room to stand in it */
  function plan(a, list) {
    const P = CONFIG.scenes[a.id]?.plan, label = r => pick(TEXT.rooms[r]); if (!P || !list.some(s => !s.added)) return "";
    return `<svg viewBox="-1 -1 102 66" role="group" aria-label="${esc(t("planOf", { n: nameOf(a) }))}">${P.map(([r, x, y, w, h]) => {
      const has = list.some(s => s.room === r && !s.added), words = label(r).split(" "), k = Math.ceil(words.length / 2), lines = w < 38 && words.length > 1 ? [words.slice(0, k).join(" "), words.slice(k).join(" ")] : [label(r)];
      return `<g ${has ? `class="r" data-room="${r}" role="button" tabindex="0" aria-label="${label(r)}"` : 'class="r-no"'}><rect x="${x}" y="${y}" width="${w}" height="${h}"/>${lines.map((l, i) => `<text x="${x + w / 2}" y="${y + h / 2 + 1.4 + (i - (lines.length - 1) / 2) * 4.6}">${l}</text>`).join("")}</g>`;
    }).join("")}</svg><p class="fine">${t("planRough")}</p>`;
  }
  function flat(a) {
    document.title = `${nameOf(a)}, ${CONFIG.brand}`; stay.guests = Math.min(stay.guests, a.guests);
    const list = shots(a), total = list.length + list.filter(s => s.night).length, hasNight = list.some(s => s.night), deep = has3d(a), ul = (items, c) => `<ul class="${c}">${items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`; let night = false, now = 0;
    $("#main").innerHTML = `<article class="block page flat"><a class="line" href="/hellorabat-site/appartements">${t("aptsAll")}</a><div class="flat-head"><h1>${esc(nameOf(a))}</h1><p>${esc(area(a))}. ${many("bedrooms", a.beds)}, ${many("people", a.guests)}${a.size ? `, <bdi>${a.size}&nbsp;m²</bdi>` : ""}</p></div>
        <div class="visit"><div class="visit-box"><div class="view" id="view" tabindex="0" role="group" aria-label="${esc(nameOf(a))}"><img class="still" src="${photo(a, list[0].file)}" alt="${esc(`${nameOf(a)}, ${list[0].label}`)}" fetchpriority="high">${deep ? '<canvas aria-hidden="true"></canvas>' : ""}
              <p class="view-name" aria-live="polite"></p>${list.length > 1 ? `<div class="view-nav"><button type="button" data-by="-1" aria-label="${t("prevPhoto")}">‹</button><button type="button" data-by="1" aria-label="${t("nextPhoto")}">›</button></div>` : ""}</div>
            <div class="view-bar">${hasNight ? `<button type="button" class="lamp" role="switch" aria-checked="false">${t("nightLight")}</button>` : ""}${deep ? `<button type="button" class="line" data-3d>${t("enter3d")}</button>` : ""}<button type="button" class="line" data-big>${t("photosN", { n: total })}</button></div></div>
          <div class="sketch"><div><p class="lead">${esc(pick(a.text))}</p><ul class="key-facts">${[a.sleeps, a.floor, a.address].filter(Boolean).map(x => `<li>${esc(pick(x))}</li>`).join("")}</ul>${a.sample ? `<p class="fine">${t("sampleFacts")}</p>` : ""}</div>${plan(a, list)}</div></div>
        <div class="cols"><div><div class="lists"><div><h2>${t("included")}</h2>${ul(a.included ? pick(a.included) : pick(TEXT.includedList), "yes")}</div><div><h2>${t("rules")}</h2>${ul([...(Store.set.minNights > 1 ? [t("atLeast", { n: many("nights", Store.set.minNights) })] : []), ...pick(a.rules || TEXT.rulesList)], "")}</div></div>
            <section class="spot"><h2>${t("findUs")}</h2><p class="address">${esc(a.address ? pick(a.address) : area(a))}</p>${mapOf(a)}</section></div>
          <aside class="box holds-pop" id="box"></aside></div></article>
      <section class="block others"><h2>${t("others")}</h2><div class="cards">${APTS.filter(x => x !== a).slice(0, 4).map(card).join("")}</div></section><div class="dock"><p></p><button type="button" class="pill" data-dock></button></div>`;
    const box = $("#box"), dock = $(".dock"), body = () => {
      const p = period(), ok = p && Store.isFree(a.id, p.from, p.to); if (!p) return `<p class="ask"><b>${money(Store.price(a.id))}</b> ${t("perNight")}<br><small>${euro ? dirham(Store.price(a.id)) : t("aboutEuro", { p: inEuro(Store.price(a.id)) })}</small></p>`;
      if (!ok) return `<p class="ask">${t("notFree", { n: esc(nameOf(a)) })}</p>`;
      const q = Store.quote(a.id, p.from, p.to); return `<p class="ask"><b>${money(q.total)}</b> ${span(p)}<br><small>${day(p.from)} – ${day(p.to)}, ${euro ? dirham(q.total) : t("aboutEuro", { p: inEuro(q.total) })}</small></p>`;
    };
    const lines = () => { const p = period(); if (!p || !Store.isFree(a.id, p.from, p.to)) return ""; return bill(a, p); };
    const go = () => { const p = period(); if (!p) return `<button type="button" class="pill" data-dates>${t("endCta")}</button>`; if (Store.isFree(a.id, p.from, p.to)) return `<button type="button" class="pill" data-ask>${t("book")}</button>`; const nx = Store.nextFree(a.id, p.from, p.to - p.from); return nx === null ? "" : `<button type="button" class="pill" data-nx="${nx}">${t("useNext", { d: day(nx) })}</button>`; };
    const draw = soft => {
      if (!soft) box.innerHTML = `${modes()}<div data-a></div><div class="fields">${fields()}</div><div data-b></div><div data-c></div><p class="fine">${t("noPay")}</p>`; $("[data-a]", box).innerHTML = body(); $("[data-b]", box).innerHTML = lines(); $("[data-c]", box).innerHTML = go();
      const p = period(), ok = p && Store.isFree(a.id, p.from, p.to); $("p", dock).innerHTML = ok ? `<b>${money(Store.quote(a.id, p.from, p.to).total)}</b> ${span(p)}` : `<b>${money(Store.price(a.id))}</b> ${t("perNight")}`; $("button", dock).textContent = ok ? t("book") : t("pick");
    };
    wire(box, a.id, draw); draw();
    /* On a phone the price stays at the bottom until the booking box is on screen */
    const eye = new IntersectionObserver(([e]) => dock.classList.toggle("off", e.isIntersecting)); eye.observe(box); $("[data-dock]").onclick = () => { box.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" }); $("[data-ask], [data-open=in]", box).focus({ preventScroll: true }); };
    box.addEventListener("click", e => {
      if (e.target.closest("[data-dates]")) return $("[data-open=in]", box).click(); if (e.target.closest("[data-ask]")) return request(a);
      const x = e.target.closest("[data-nx]"); if (x) { const p = period(); stay.from = +x.dataset.nx; if (stay.mode === "short") stay.to = stay.from + p.to - p.from; draw(); $("[data-ask]", box).focus({ preventScroll: true }); }
    });

    /* The visit. Scene 2i is photo i by day, 2i + 1 the same place in the evening */
    const view = $("#view"), vbox = $(".visit-box"), full = $("#visit"), file = n => list[n >> 1][n % 2 ? "night" : "file"] || list[n >> 1].file, lamp = $(".lamp");
    const to = i => {
      now = (i + list.length) % list.length; const s = list[now], n = 2 * now + (night && s.night ? 1 : 0); $(".view-name", view).innerHTML = `<b>${esc(s.label)}</b> <bdi>${now + 1}/${list.length}</bdi>`;
      $$(".sketch .r").forEach(x => { const on = !s.added && x.dataset.room === s.room; x.classList.toggle("here", on); x.setAttribute("aria-pressed", on); });
      if (tour) tour.go(n); else { const img = $(".still", view); img.src = photo(a, file(n)); img.alt = `${nameOf(a)}, ${s.label}`; }
    };
    /* Here one room is not followed by the next: only the chosen one loads */
    if (deep) tour = makeTour($("canvas", view), list.flatMap((s, i) => [0, 1].map(k => roomScene(a, file(2 * i + k), s.added))), { still: calm.matches, onReady: () => view.classList.add("seen") }); if (tour) tour.near = false;
    unwatch = () => { eye.disconnect(); if (full.open) full.close(); }; lookAround(view);
    view.onclick = e => { const b = e.target.closest("[data-by]"); if (b) to(now + +b.dataset.by); };
    view.onkeydown = e => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { e.preventDefault(); to(now + (rtl() ? -by : by)); } };
    if (lamp) lamp.onclick = () => { night = !night; lamp.setAttribute("aria-checked", night); to(list[now].night ? now : list.findIndex(s => s.night)); };
    $$(".sketch .r").forEach(g => { const enter = () => to(list.findIndex(s => s.room === g.dataset.room && !s.added)); g.onclick = enter; g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(); } }; });
    $("[data-big]", vbox).onclick = () => zoom(list.flatMap(s => [{ src: photo(a, s.file), label: s.label }, ...(s.night ? [{ src: photo(a, s.night), label: `${s.label}, ${t("nightLight").toLowerCase()}` }] : [])]), list.slice(0, now).reduce((n, s) => n + (s.night ? 2 : 1), 0) + (night && list[now].night ? 1 : 0), nameOf(a));
    /* Full screen: the same view moves into a dialog and comes back */
    if (deep) $("[data-3d]", vbox).onclick = () => {
      full.innerHTML = `<header><h2 id="visit-t">${esc(nameOf(a))}</h2><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header><p class="hint">${t("hint3d")}</p>`; full.prepend(view); full.showModal(); view.focus({ preventScroll: true }); tour?.redraw();
      full.onclick = e => { if (e.target.closest("[data-close]")) full.close(); }; full.onclose = () => { vbox.prepend(view); full.innerHTML = ""; tour?.redraw(); $("[data-3d]", vbox)?.focus({ preventScroll: true }); };
    };
    to(0); wireCards($(".others .cards"));
  }
  const bill = (a, p) => { const q = Store.quote(a.id, p.from, p.to); return `<table class="bill">${q.lines.map(l => `<tr><td>${money(l.price)} × ${many("nights", l.nights)}</td><td>${money(l.price * l.nights)}</td></tr>`).join("")}${q.discount ? `<tr class="off"><td>${t("discount", { n: Math.round(q.rate * 100) })}</td><td>−${money(q.discount)}</td></tr>` : ""}<tr><td>${t("cleaning")}</td><td>${money(q.cleaning)}</td></tr><tr class="t"><td>${t("totalLabel")}</td><td>${money(q.total)}</td></tr></table>`; };

  /* Photos on the whole screen */
  function zoom(list, i, title) {
    const d = $("#zoom"), draw = () => { d.innerHTML = `<header><h2 id="zoom-t">${esc(title)}, ${esc(list[i].label)}</h2><bdi>${i + 1} / ${list.length}</bdi><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header><img src="${list[i].src}" alt="${esc(list[i].label)}"><button type="button" class="round l" data-by="-1" aria-label="${t("prevPhoto")}">‹</button><button type="button" class="round r" data-by="1" aria-label="${t("nextPhoto")}">›</button>`; };
    const move = by => { i = (i + by + list.length) % list.length; draw(); $(`[data-by="${by}"]`, d).focus(); };
    d.onclick = e => { const b = e.target.closest("[data-by]"); if (b) move(+b.dataset.by); else if (e.target === d || e.target.closest("[data-close]")) d.close(); };
    d.onkeydown = e => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) move(rtl() ? -by : by); }; draw(); d.showModal();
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
  function request(a) {
    const p = period(), guests = stay.guests; let q = Store.quote(a.id, p.from, p.to);
    const d = sheet(`${top(t("yourRequest"))}<div class="ask-cols"><div class="recap"><img src="${photo(a, shots(a)[0].file, true)}" alt=""><h3>${esc(nameOf(a))}</h3><p>${day(p.from, LONG)}<br>${day(p.to, LONG)}<br>${many("people", guests)}</p>${bill(a, p)}</div><form novalidate>${field("name", t("name"), 'autocomplete="name"')}${field("phone", t("phone"), 'type="tel" autocomplete="tel" dir="ltr"')}${field("mail", t("mail"), 'type="email" autocomplete="email" dir="ltr"')}${field("note", t("note"), null)}${TRAP}<button class="pill">${t("send")}</button><p class="err" id="e-all" role="alert"></p><p class="fine">${t("noPay")} ${t("privacyShort")} <a href="/hellorabat-site/confidentialite">${t("privacy")}</a></p></form></div>`);
    const form = $("form", d);
    form.onsubmit = async e => {
      e.preventDefault(); if (busy(form)) return; const name = value("name"), phone = value("phone"), mail = value("mail"); if (!check(form, [["name", name.length < 2, "errName"], ["phone", phoneWrong(phone), "errPhone"], ["mail", mail && !/^\S+@\S+\.\S+$/.test(mail), "errMail"]])) return;
      busy(form, true); const r = await Store.ask({ apt: a.id, from: p.from, to: p.to, guests, name, phone, mail, lang, note: value("note"), total: q.total, site: value("site") }); busy(form, false);
      if (r.key) { d.close(); chrome(); return go(`/hellorabat-site/billet/?t=${r.key}`); }
      /* The dates or the price moved while the form was open: show what is true now */
      if (r.error === "price") { q = Store.quote(a.id, p.from, p.to); $(".bill", d).outerHTML = bill(a, p); }
      $("#e-all").textContent = problem(r); if (r.error === "taken") { d.close(); route(true); say(problem(r)); $("#box .ask").textContent = problem(r); }
    };
    $("#f-name").focus();
  }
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
  function pass(key) {
    document.title = `${t("passTitle")}, ${CONFIG.brand}`; const r = ticket?.key === key ? ticket : null;
    if (!r && gone !== key) { $("#main").innerHTML = `<section class="block page"><h1>${t("passTitle")}</h1><p>${t("loading")}</p></section>`; return look(key); }
    if (!r) { $("#main").innerHTML = `<section class="block page"><h1>${t("passTitle")}</h1><p>${t("noPass")}</p><a class="pill" href="/hellorabat-site/appartements">${t("aptsAll")}</a></section>`; return; }
    const a = r.flat || { id: "", name: Array(4).fill(CONFIG.brand), district: Array(4).fill("Rabat"), city: "Rabat" }, cover = r.flat && shots(a)[0], ref = r.ref.toUpperCase(), n = r.to - r.from;
    const msg = `${t("wa", { name: r.name, apt: nameOf(a), a: day(r.from, LONG), b: day(r.to, LONG), g: many("people", r.guests), t: dirham(r.total) })}\n${t("ref", { r: ref })}`;
    $("#main").innerHTML = `<section class="block page pass"><h1>${t("passTitle")}</h1><div class="ticket ${r.status}"><div class="door">${cover ? `<img src="${photo(a, cover.file)}" alt="">` : ""}</div><div class="ticket-in"><p class="state" role="status">${t(`st_${r.status}`)}</p><h2>${esc(nameOf(a))}</h2><p>${esc(a.address ? pick(a.address) : area(a))}</p>
        <dl><div><dt>${t("arrival")}</dt><dd>${day(r.from, SHORT)}<small>${t("from15")}</small></dd></div><div><dt>${t("departure")}</dt><dd>${day(r.to, SHORT)}<small>${t("before11")}</small></dd></div><div><dt>${t("guests")}</dt><dd>${r.guests}<small>${esc(r.name)}</small></dd></div><div><dt>${t("totalLabel")}</dt><dd>${money(r.total)}<small>${many("nights", n)}</small></dd></div></dl></div><div class="stub"><bdi>${ref}</bdi></div></div>
      <p>${t(`sent_${r.status}`)}</p><div class="acts">${Store.whatsapp ? `<a class="pill" target="_blank" rel="noopener" href="${chat(msg)}">${t("writeUs")}</a>` : ""}<button type="button" class="pill ghost" data-ics>${t("toCal")}</button></div></section>`;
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
    $("#main").innerHTML = `<section class="block page contact"><div><h1>${t("contactTitle")}</h1><p>${t("contactText")}</p>${Store.mail ? `<p><a href="mailto:${esc(Store.mail)}">${esc(Store.mail)}</a></p>` : ""}</div><form novalidate>${field("name", t("name"), 'autocomplete="name"')}${field("reach", t("reach"), 'autocomplete="email"')}${field("msg", t("message"), null)}${TRAP}<button class="pill">${t("sendMsg")}</button><p class="err" id="e-all" role="alert"></p><p class="fine">${t("privacyShort")} <a href="/hellorabat-site/confidentialite">${t("privacy")}</a></p></form></section>`;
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
    $("#main").innerHTML = `<section class="block page prose"><h1>${t("privacy")}</h1>${pick(TEXT.privacyText).map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join("")}<p>${esc([Store.owner, Store.mail].filter(Boolean).join(", "))}</p><a class="pill" href="/hellorabat-site/contact">${t("navContact")}</a></section>`;
  }
  function lost() { document.title = `${t("notFound")}, ${CONFIG.brand}`; $("#main").innerHTML = `<section class="block page"><h1>${t("notFound")}</h1><a class="pill" href="/hellorabat-site/appartements">${t("aptsAll")}</a></section>`; }

  /* ---------- Pages ---------- */
  const PARTS = ["", "services", "rabat", "tarifs", "adresse"]; // parts of the home page with their own address
  function route(stayHere) {
    closePop(); leaveTour(); const [page = "", id = new URLSearchParams(location.search).get("t")] = location.pathname.slice(17).split("/").filter(Boolean), a = page === "appartement" && APTS.find(x => x.id === id);
    if (a) flat(a); else if (page === "appartements") flats(); else if (page === "galerie") gallery(); else if (page === "contact") contact(); else if (page === "billet") pass(id); else if (page === "confidentialite") privacy(); else if (PARTS.includes(page)) home(); else lost();
    document.body.dataset.page = PARTS.includes(page) ? "" : page; mark(); tray();
    if (stayHere) return;
    const part = page && PARTS.includes(page) && $(`#${page}`);
    if (part) { part.scrollIntoView({ behavior: "instant" }); } else { scrollTo({ top: 0, behavior: "instant" }); if (page) $("#main").focus({ preventScroll: true }); }
  }
  $("#skip").onclick = e => { e.preventDefault(); $("#main").focus(); $("#main").scrollIntoView(); };
  /* Links inside the site change the page without reloading it */
  const go = to => { history.pushState(null, "", to); route(); };
  document.addEventListener("click", e => {
    const l = e.target.closest('a[href^="/hellorabat-site/"]'); if (!l || l.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || l.pathname.startsWith("/gestion")) return;
    e.preventDefault(); if (l.href === location.href) route(); else go(l.getAttribute("href"));
  });
  addEventListener("popstate", () => { $$("dialog[open]").forEach(d => d.close()); route(); });
  addEventListener("scroll", () => document.body.classList.toggle("moved", scrollY > 30), { passive: true });
  /* Coming back to the page: prices and nights may have changed meanwhile */
  Store.onchange = () => {
    const same = Store.flats().map(a => a.id).join() === APTS.map(a => a.id).join(); APTS = Store.flats(); compare = compare.filter(id => APTS.some(a => a.id === id)); if ($("dialog[open]") || pop || document.activeElement?.closest("form")) return; if (same && document.body.dataset.page === "") return home.refresh(); // the walk goes on
    const y = scrollY; chrome(); route(true); scrollTo({ top: y, behavior: "instant" });
  };
  const back = () => { if (document.hidden) return; Store.refresh(); if (location.pathname.startsWith("/hellorabat-site/billet")) look(new URLSearchParams(location.search).get("t")); };
  document.addEventListener("visibilitychange", back); setInterval(back, 120000);
  chrome(); route();
})();
