(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const APTS = CONFIG.apartments;

  /* ---------- Language ---------- */
  const stored = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const wanted = new URLSearchParams(location.search).get("lang") || stored("hellorabat-lang");
  let lang = LANGS.includes(wanted) ? wanted : "fr";
  const pick = list => list[LANGS.indexOf(lang)];
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  const t = (key, v = {}) => fill(pick(TEXT[key]), v);
  /* Arabic has its own plurals: one, two, 3 to 10, 11 and more */
  const arabic = new Intl.PluralRules("ar");
  const many = (key, n) => { const w = pick(TEXT[key]); return fill(Array.isArray(w) ? w[Math.min(n, 2)] : w[arabic.select(n)] ?? w.many, { n }); };
  const locale = () => ({ fr: "fr-FR", en: "en-GB", es: "es-ES", ar: "ar-MA-u-nu-latn" })[lang];
  const day = (n, o = { day: "numeric", month: "short" }) => new Intl.DateTimeFormat(locale(), { timeZone: "UTC", ...o }).format(Store.date(n));
  const number = n => new Intl.NumberFormat(locale(), { maximumFractionDigits: 0 }).format(n);
  const plain = n => `${number(n)} ${pick(CONFIG.currency)}`;
  const money = n => `<bdi>${plain(n)}</bdi>`;
  const nameOf = a => pick(a.name);
  const photo = (a, file, small) => `images/apt/${a.id}-${file}${small ? "-s" : ""}.webp`;
  const paint = a => `--c:${a.color};--on:${a.onColor}`;
  const stayName = n => n >= 30 && n % 30 === 0 ? many("months", n / 30) : many("nights", n);
  /* Every photo of an apartment, in the order of the visit */
  const photosOf = a => a.gallery
    ? a.gallery.map(g => ({ file: g.photo, night: g.night, room: g.room, label: pick(g.label), wide: g.wide }))
    : a.rooms.map(r => ({ file: r, room: r, label: pick(TEXT.rooms[r]), wide: true }));

  /* ---------- One stay, shared by the panel, the board, the prices and the form ---------- */
  const stay = { id: APTS[0].id, from: null, to: null, guests: 2 };
  const flat = () => Store.apt(stay.id);
  const nights = () => stay.from !== null && stay.to !== null ? stay.to - stay.from : 0;
  const ready = () => nights() && Store.isFree(stay.id, stay.from, stay.to) && stay.guests <= flat().guests;
  let month = null, compare = "bed", priceNights = 7, boardStart = Store.today, evening = false;
  const say = text => { $("#live").textContent = text; };

  /* Choosing a day: first arrival, then departure. Same rule on the calendar and on the board. */
  function chooseDay(id, n) {
    if (id !== stay.id) { selectFlat(id, true); stay.from = stay.to = null; }
    let warn = "";
    if (stay.from === null || stay.to !== null || n <= stay.from) {
      if (Store.night(id, n) !== "free") return;
      stay.from = n; stay.to = null;
    } else if (n - stay.from < CONFIG.minNights) warn = t("calMin");
    else if (!Store.isFree(id, stay.from, n)) warn = t("calBlocked");
    else stay.to = n;
    refresh(warn);
  }
  function takeFirst(count) {
    const from = Store.nextFree(stay.id, stay.from ?? Store.today, count);
    if (from === null) return;
    stay.from = from; stay.to = from + count; month = null; refresh();
  }
  function selectFlat(id, quiet) {
    if (id === stay.id) return;
    stay.id = id; evening = false;
    stay.guests = Math.min(stay.guests, flat().guests);
    drawTabs(); drawStrip(); drawInside();
    if (!quiet) refresh();
  }
  /* Is a day still a possible departure? Everything before it must be free. */
  const canLeave = (id, n) => stay.id === id && stay.from !== null && stay.to === null && n > stay.from && Store.isFree(id, stay.from, n);
  const dayClass = (id, n) => stay.id !== id || stay.from === null ? "" : n === stay.from ? "from" : n === stay.to ? "to" : stay.to !== null && n > stay.from && n < stay.to ? "in" : "";

  /* ---------- Header and footer ---------- */
  const NAMES = [["fr", "Français", "FR"], ["en", "English", "EN"], ["es", "Español", "ES"], ["ar", "العربية", "عربي"]];
  const langButtons = long => NAMES.map(([v, n, s]) => `<button type="button" data-lang="${v}" lang="${v}" aria-label="${n}"${v === lang ? ' aria-current="true"' : ""}>${long ? n : s}</button>`).join("");
  function chrome() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t("title");
    $("#skip").textContent = t("skip");
    $("#proposal").hidden = !CONFIG.demo; $("#proposal").textContent = t("proposal");
    const links = [["rooms", "navRooms"], ["free", "navFree"], ["prices", "navPrices"], ["lieu", "navPlace"]].map(([id, k]) => `<a href="#${id}">${t(k)}</a>`).join("");
    $("#top").innerHTML = `<a class="logo" href="#book">${esc(CONFIG.brand)}</a><nav aria-label="${t("menu")}">${links}</nav><div class="lang" role="group" aria-label="${t("language")}">${langButtons()}</div>`;
    $("#foot").innerHTML = `<p class="foot-name">${esc(CONFIG.brand)}</p><nav aria-label="${t("menu")}">${links}<a href="proprietaire/">${t("owner")}</a></nav>
      <div class="lang" role="group" aria-label="${t("language")}">${langButtons(true)}</div>
      ${CONFIG.demo ? `<p class="fine">${t("demoNote")}</p>` : ""}
      <details class="fine"><summary>${t("credits")}</summary><p>${t("creditsText")}</p><ul>${CONFIG.credits.map(([n, ids]) => `<li>${esc(pick(n))} : ${ids.map(i => `<a href="https://www.pexels.com/photo/${i}/" target="_blank" rel="noopener">${i}</a>`).join(", ")}</li>`).join("")}</ul></details>`;
    $("#lead").textContent = t("lead");
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-lang]"); if (!b || b.dataset.lang === lang) return;
    const inFoot = !!b.closest(".foot");
    lang = b.dataset.lang;
    try { localStorage.setItem("hellorabat-lang", lang); } catch { /* private mode: this visit only */ }
    all();
    const next = $(`${inFoot ? ".foot" : ".top"} [data-lang=${lang}]`);
    next.focus({ preventScroll: true }); if (inFoot) next.scrollIntoView({ block: "center" });
  });

  /* ---------- First screen: apartments, photos, booking panel ---------- */
  function drawTabs() {
    const box = $("#tabs"); box.setAttribute("aria-label", t("flats"));
    box.innerHTML = APTS.map(a => `<button type="button" data-flat="${a.id}" style="${paint(a)}" aria-pressed="${a.id === stay.id}"><b>${esc(nameOf(a))}</b><span>${money(Store.price(a.id))}</span></button>`).join("");
    const on = $("[aria-pressed=true]", box), r = on.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (r.left < b.left || r.right > b.right) box.scrollBy({ left: r.left + r.width / 2 - b.left - b.width / 2 });
    $("#book").style.cssText = $("#dock").style.cssText = paint(flat());
  }
  $("#tabs").onclick = e => { const b = e.target.closest("[data-flat]"); if (b) { selectFlat(b.dataset.flat); $(`#tabs [data-flat=${stay.id}]`).focus({ preventScroll: true }); } };

  function drawStrip(room) {
    const a = flat(), list = photosOf(a), strip = $("#strip");
    strip.setAttribute("aria-label", t("stripOf", { n: nameOf(a) }));
    strip.innerHTML = list.map((p, i) => `<button type="button" class="shot${p.wide ? " wide" : ""}" data-i="${i}" aria-label="${esc(t("openPhoto", { n: p.label }))}">
      <img src="${photo(a, evening && p.night ? p.night : p.file)}" alt=""${i > 1 ? ' loading="lazy"' : ""} width="${p.wide ? 1500 : 1080}" height="${p.wide ? 1000 : 1440}"><span>${esc(p.label)}</span></button>`).join("");
    const seen = new Set();
    $("#room-nav").innerHTML = `<button type="button" class="arrow" data-step="-1" aria-label="${t("prevPhoto")}">‹</button><div>${list.map((p, i) => seen.has(p.room) ? "" : (seen.add(p.room), `<button type="button" data-go="${i}">${esc(pick(TEXT.rooms[p.room]))}</button>`)).join("")}</div>
      ${list.some(p => p.night) ? `<button type="button" class="lamp" role="switch" aria-checked="${evening}">${t("nightLight")}</button>` : ""}<button type="button" class="arrow" data-step="1" aria-label="${t("nextPhoto")}">›</button>`;
    strip.scrollLeft = 0;
    if (!calm.matches) strip.animate([{ opacity: 0 }, { opacity: 1 }], 350);
    if (room) goTo(list.findIndex(p => p.file === room), true);
    markRoom();
  }
  const rtl = () => document.documentElement.dir === "rtl";
  const edge = el => { const r = el.getBoundingClientRect(); return rtl() ? r.right : r.left; };
  function goTo(i, now) {
    const strip = $("#strip"), shot = $(`[data-i="${i}"]`, strip); if (!shot) return;
    strip.scrollBy({ left: edge(shot) - edge(strip), behavior: now || calm.matches ? "auto" : "smooth" });
  }
  /* The photo that starts nearest to the edge is the current one; at the end of the strip it is the last */
  function current() {
    const strip = $("#strip"), shots = $$(".shot", strip), at = edge(strip);
    if (Math.abs(strip.scrollLeft) + strip.clientWidth >= strip.scrollWidth - 4 && strip.scrollLeft) return shots.length - 1;
    return shots.reduce((best, s, i) => Math.abs(edge(s) - at) < Math.abs(edge(shots[best]) - at) ? i : best, 0);
  }
  function markRoom() {
    const i = current(), list = photosOf(flat()), room = list[i].room;
    $$("[data-go]", $("#room-nav")).forEach(b => {
      const on = list[b.dataset.go].room === room; if ((b.getAttribute("aria-current") === "true") === on) return;
      b.setAttribute("aria-current", on);
      const box = b.parentElement; if (on) { const r = b.getBoundingClientRect(), w = box.getBoundingClientRect(); if (r.left < w.left || r.right > w.right) box.scrollBy({ left: r.left - w.left - 20 }); }
    });
    $("[data-step='-1']").disabled = i === 0; $("[data-step='1']").disabled = i === list.length - 1;
  }
  let frame; $("#strip").addEventListener("scroll", () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(markRoom); }, { passive: true });
  $("#room-nav").onclick = e => {
    const go = e.target.closest("[data-go]"), step = e.target.closest("[data-step]");
    if (go) return goTo(+go.dataset.go);
    if (step) return goTo(current() + +step.dataset.step);
    if (e.target.closest(".lamp")) {
      evening = !evening; e.target.setAttribute("aria-checked", evening);
      photosOf(flat()).forEach((p, i) => { if (p.night) $(`#strip [data-i="${i}"] img`).src = photo(flat(), evening ? p.night : p.file); });
      if (evening && !photosOf(flat())[current()].night) goTo(0);
    }
  };
  $("#strip").onclick = e => { const b = e.target.closest("[data-i]"); if (b) openPhoto(+b.dataset.i); };
  function openPhoto(i) {
    const box = $("#zoom"), a = flat(), list = photosOf(a);
    const draw = () => {
      const p = list[i];
      box.innerHTML = `<header><h2 id="zoom-title">${esc(nameOf(a))}, ${esc(p.label)}</h2><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header>
        <img src="${photo(a, evening && p.night ? p.night : p.file)}" alt="${esc(p.label)}">
        <footer><button type="button" class="arrow" data-by="-1" aria-label="${t("prevPhoto")}"${i ? "" : " disabled"}>‹</button><span><bdi>${i + 1} / ${list.length}</bdi></span><button type="button" class="arrow" data-by="1" aria-label="${t("nextPhoto")}"${i < list.length - 1 ? "" : " disabled"}>›</button></footer>`;
    };
    const move = by => { if (list[i + by]) { i += by; draw(); ($(`[data-by="${by}"]:not(:disabled)`, box) || $("[data-close]", box)).focus(); goTo(i, true); } };
    box.onclick = e => { const b = e.target.closest("[data-by]"); if (b) return move(+b.dataset.by); if (e.target === box || e.target.closest("[data-close]")) box.close(); };
    box.onkeydown = e => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) move(rtl() ? -by : by); };
    draw(); box.showModal();
  }

  function priceLines() {
    const q = Store.quote(stay.id, nights());
    return { q, small: `${many("nights", nights())}, ${t("cleanLine")}${q.discount ? `<br>${t("offLine", { p: Math.round(q.rate * 100), d: money(-q.discount) })}` : ""}` };
  }
  function drawPanel(warn = "") {
    const a = flat(), start = Store.date(month ?? stay.from ?? Store.today), y = start.getUTCFullYear(), m = start.getUTCMonth();
    const first = Date.UTC(y, m, 1) / 864e5, count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), pad = (Store.date(first).getUTCDay() + 6) % 7;
    let cells = Array.from({ length: 7 }, (_, i) => `<span>${day(4 + i, { weekday: "narrow" })}</span>`).join("");
    /* Six full weeks: the first days of the next month are there too, so a stay across two months stays in view */
    for (let i = 0; i < 42 - pad; i++) {
      const n = first + i, past = n < Store.today, free = !past && Store.night(a.id, n) === "free", c = dayClass(a.id, n);
      cells += `<button type="button" data-n="${n}" class="${c}${past ? " past" : ""}${i >= count ? " after" : ""}"${i ? "" : ` style="grid-column:${pad + 1}"`} aria-label="${day(n, { weekday: "long", day: "numeric", month: "long" })}${free || past ? "" : `, ${t("taken")}`}"${c === "from" || c === "to" ? ' aria-pressed="true"' : ""}${free || canLeave(a.id, n) || c ? "" : " disabled"}>${i < count ? i + 1 : `${i - count + 1}${i === count ? `<i>${day(n, { month: "short" })}</i>` : ""}`}</button>`;
    }
    const n = nights(), ok = ready(), later = n && !ok ? Store.nextFree(a.id, stay.from, n) : null;
    let bottom;
    if (ok) { const { q, small } = priceLines(); bottom = `<p class="sum"><b>${money(q.total)}</b><span>${small}</span></p><button type="button" class="go" data-book>${t("book")}</button>`; }
    else if (n) bottom = `<p class="hint">${t("notFree", { n: esc(nameOf(a)) })}</p>${later === null ? "" : `<button type="button" class="go" data-next="${later}">${t("useNext", { d: day(later) })}</button>`}`;
    else bottom = `<p class="hint">${warn || t(stay.from === null ? "quick" : "pickOut")}</p><div class="quick">${CONFIG.quickNights.map(k => `<button type="button" data-first="${k}">${stayName(k)}</button>`).join("")}</div>`;
    $("#panel").innerHTML = `<div class="price"><p${Store.price(a.id) > 999 ? ' class="long"' : ""}><b>${number(Store.price(a.id))}</b> <span>${pick(CONFIG.currency)}<br>${t("perNight")}</span></p>
        <div class="guests"><span id="g-l">${t("guests")}</span><div><button type="button" data-g="-1" aria-label="${t("less")}, ${t("guests")}"${stay.guests <= 1 ? " disabled" : ""}>−</button><output aria-labelledby="g-l">${stay.guests}</output><button type="button" data-g="1" aria-label="${t("more")}, ${t("guests")}"${stay.guests >= a.guests ? " disabled" : ""}>+</button></div></div></div>
      <p class="facts">${[pick(a.district), pick(a.sleeps), t("tooSmall", { n: a.guests })].map(x => `<span>${esc(x)}</span>`).join("")}</p>
      <div class="cal"><div class="cal-top"><h2>${day(first, { month: "long", year: "numeric" })}</h2><button type="button" class="arrow" data-m="-1" aria-label="${t("prev")}"${first <= Store.today ? " disabled" : ""}>‹</button><button type="button" class="arrow" data-m="1" aria-label="${t("next")}"${first > Store.today + 330 ? " disabled" : ""}>›</button></div>
        <div class="days">${cells}</div></div>
      <p class="chosen">${stay.from === null ? t("pickIn") : `<span>${t("arrival")} <b>${day(stay.from)}</b></span><span>${t("departure")} <b>${stay.to === null ? "…" : day(stay.to)}</b></span><button type="button" class="text" data-clear>${t("clear")}</button>`}</p>
      <div class="pay">${bottom}</div>`;
    drawDock();
  }
  $("#panel").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset; let back;
    if (d.n) { month = month ?? +d.n; chooseDay(stay.id, +d.n); back = `[data-n="${d.n}"]`; }
    else if (d.g) { stay.guests = Math.max(1, Math.min(flat().guests, stay.guests + +d.g)); refresh(); back = `[data-g="${d.g}"]`; }
    else if (d.m) { const s = Store.date(month ?? stay.from ?? Store.today); month = Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + +d.m, 1) / 864e5; drawPanel(); back = `[data-m="${d.m}"]`; }
    else if (d.first) { takeFirst(+d.first); back = "[data-book]"; }
    else if (d.next) { const k = nights(); stay.from = +d.next; stay.to = stay.from + k; month = null; refresh(); back = "[data-book]"; }
    else if ("clear" in d) { stay.from = stay.to = null; month = null; refresh(); back = ".days button:not(:disabled)"; }
    else if ("book" in d) return openRequest();
    const el = $(back, $("#panel")); (el && !el.disabled ? el : $("button:not(:disabled)", el?.parentElement ?? $("#panel")))?.focus({ preventScroll: true });
  };
  $("#panel").onkeydown = e => {
    const c = e.target.closest("[data-n]"); if (!c) return;
    const dir = rtl() ? -1 : 1, by = { ArrowRight: dir, ArrowLeft: -dir, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (!by) return;
    e.preventDefault();
    for (let n = +c.dataset.n + by, i = 0; i < 40; i++, n += by) { const b = $(`#panel [data-n="${n}"]`); if (!b) break; if (!b.disabled) { b.focus(); break; } }
  };

  /* Bar at the bottom of the screen once the panel is out of sight */
  let panelSeen = true;
  function drawDock() {
    const dock = $("#dock"); dock.hidden = panelSeen;
    dock.innerHTML = `<p><b>${esc(nameOf(flat()))}${ready() ? ` ${money(Store.quote(stay.id, nights()).total)}` : ""}</b><span>${ready() ? `${day(stay.from)} – ${day(stay.to)}` : `${money(Store.price(stay.id))} ${t("perNight")}`}</span></p><button type="button" class="go">${ready() ? t("book") : t("pickDates")}</button>`;
    $("button", dock).onclick = () => ready() ? openRequest() : toBook("#panel");
  }
  new IntersectionObserver(([x]) => { panelSeen = x.isIntersecting; drawDock(); }).observe($("#panel"));
  const toBook = (sel = "#book") => $(innerWidth > 960 ? "#book" : sel).scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" });

  /* ---------- Compare the same room in the six apartments ---------- */
  function drawRooms() {
    $("#rooms").innerHTML = `<div class="head"><h2>${t("compareTitle")}</h2><p>${t("compareText")}</p>
      <div class="pick" role="group" aria-label="${t("compareTitle")}">${[["bed", "cmpBed"], ["living", "cmpLiving"], ["kitchen", "cmpKitchen"]].map(([k, w]) => `<button type="button" data-kind="${k}" aria-pressed="${k === compare}">${t(w)}</button>`).join("")}</div></div>
      <div class="wall">${APTS.map(a => `<button type="button" data-take="${a.id}" style="${paint(a)}"><img loading="lazy" src="${photo(a, a.compare[compare])}" alt=""><span class="tag"><b>${esc(nameOf(a))}</b><span>${money(Store.price(a.id))} ${t("perNight")}</span><small>${esc(pick(a.sleeps))}</small></span></button>`).join("")}</div>`;
  }
  $("#rooms").onclick = e => {
    const k = e.target.closest("[data-kind]"), a = e.target.closest("[data-take]");
    if (k) { compare = k.dataset.kind; drawRooms(); $(`[data-kind=${compare}]`).focus({ preventScroll: true }); }
    if (a) { selectFlat(a.dataset.take); drawStrip(flat().compare[compare]); toBook(); $(`#tabs [data-flat=${stay.id}]`).focus({ preventScroll: true }); }
  };

  /* ---------- Board of free nights: one row per apartment ---------- */
  const DAYS = 28;
  function drawBoard(warn = "") {
    const old = $("#free .scroll")?.scrollLeft ?? 0, list = Array.from({ length: DAYS }, (_, i) => boardStart + i), a = flat();
    const text = warn || (ready() ? `<b>${t("stay", { n: esc(nameOf(a)), a: day(stay.from), b: day(stay.to) })}</b> ${money(Store.quote(stay.id, nights()).total)}` : stay.from !== null && stay.to === null ? t("stayFrom", { n: esc(nameOf(a)), a: day(stay.from) }) : t("boardNone"));
    $("#free").innerHTML = `<div class="head"><h2>${t("boardTitle")}</h2><p>${t("boardText")}</p>
        <div class="pick"><button type="button" data-move="-14" aria-label="${t("earlier")}"${boardStart <= Store.today ? " disabled" : ""}>‹</button><button type="button" data-move="14" aria-label="${t("later")}"${boardStart > Store.today + 320 ? " disabled" : ""}>›</button></div></div>
      <div class="scroll" tabindex="0" role="region" aria-label="${t("boardTitle")}"><table><thead><tr><td></td>${list.map((n, i) => { const w = Store.date(n).getUTCDay(), d = Store.date(n).getUTCDate(); return `<th scope="col" class="${w === 0 || w === 6 ? "we" : ""}"><i>${i === 0 || d === 1 ? day(n, { month: "short" }) : ""}</i>${day(n, { weekday: "narrow" })}<b>${d}</b></th>`; }).join("")}</tr></thead>
      <tbody>${APTS.map(x => `<tr style="${paint(x)}"><th scope="row"><b>${esc(nameOf(x))}</b><span>${money(Store.price(x.id))}</span></th>${list.map(n => {
        const free = Store.night(x.id, n) === "free", c = dayClass(x.id, n);
        return `<td><button type="button" data-id="${x.id}" data-d="${n}" class="${free ? "free" : ""} ${c}" aria-label="${esc(nameOf(x))}, ${day(n, { day: "numeric", month: "long" })}${free ? "" : `, ${t("taken")}`}"${free || canLeave(x.id, n) || c ? "" : " disabled"}></button></td>`;
      }).join("")}</tr>`).join("")}</tbody></table></div>
      <div class="result" style="${paint(a)}"><p role="status">${text}</p>${ready() ? `<button type="button" class="go" data-book>${t("book")}</button>` : ""}</div>`;
    $("#free .scroll").scrollLeft = old;
  }
  let drag = null, dragged = false;
  $("#free").addEventListener("pointerdown", e => { const c = e.target.closest("[data-d]"); dragged = false; if (c && e.pointerType === "mouse" && c.classList.contains("free")) drag = { id: c.dataset.id, from: +c.dataset.d, last: +c.dataset.d }; });
  $("#free").addEventListener("pointermove", e => {
    if (!drag) return;
    const c = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("#free [data-d]"); if (!c || c.dataset.id !== drag.id) return;
    const n = +c.dataset.d; if (n === drag.last || n < drag.from + CONFIG.minNights || !Store.isFree(drag.id, drag.from, n)) return;
    drag.last = n; dragged = true;
    if (drag.id !== stay.id) selectFlat(drag.id, true);
    stay.from = drag.from; stay.to = n; month = null; refresh();
  });
  addEventListener("pointerup", () => { drag = null; });
  $("#free").onclick = e => {
    const c = e.target.closest("[data-d]"), m = e.target.closest("[data-move]");
    if (e.target.closest("[data-book]")) return openRequest();
    if (m) { boardStart = Math.max(Store.today, boardStart + +m.dataset.move); drawBoard(); const b = $(`[data-move="${m.dataset.move}"]`); return (b.disabled ? $("[data-move]:not(:disabled)") : b).focus({ preventScroll: true }); }
    if (!c || dragged) { dragged = false; return; }
    month = null; chooseDay(c.dataset.id, +c.dataset.d);
    $(`[data-id=${c.dataset.id}][data-d="${c.dataset.d}"]`)?.focus({ preventScroll: true });
  };

  /* ---------- Prices ---------- */
  function drawPrices() {
    const n = priceNights;
    $("#prices").innerHTML = `<div class="head"><h2>${t("pricesTitle")}</h2><p>${t("pricesText")}</p>
      <div class="pick" role="group" aria-label="${t("pricesText")}">${CONFIG.priceNights.map(k => `<button type="button" data-nights="${k}" aria-pressed="${k === n}">${stayName(k)}</button>`).join("")}</div></div>
      <ul class="rates">${APTS.map(a => { const q = Store.quote(a.id, n); return `<li style="${paint(a)}"><img loading="lazy" src="${photo(a, a.compare.bed, true)}" alt="" width="160" height="110">
        <h3>${esc(nameOf(a))}<small>${pick(a.district)}, ${many("people", a.guests)}</small></h3>
        <p class="each">${t("realNight", { p: money((q.base - q.discount) / n) })}${q.discount ? ` <s>${money(Store.price(a.id))}</s>` : ""}</p>
        <p class="total">${money(q.total)}</p><button type="button" data-rate="${a.id}" aria-label="${t("choose1")}, ${esc(nameOf(a))}">${t("choose1")}</button></li>`; }).join("")}</ul>
      <p class="fine">${t("rates")} ${t("cleaning")} : ${money(CONFIG.cleaningFee)}. ${CONFIG.demo ? t("samplePrice") : ""}</p>`;
  }
  $("#prices").onclick = e => {
    const k = e.target.closest("[data-nights]"), r = e.target.closest("[data-rate]");
    if (k) { priceNights = +k.dataset.nights; drawPrices(); $(`[data-nights="${priceNights}"]`).focus({ preventScroll: true }); }
    if (r) { selectFlat(r.dataset.rate, true); takeFirst(priceNights); toBook("#panel"); $("[data-book]", $("#panel"))?.focus({ preventScroll: true }); }
  };

  /* ---------- What the chosen apartment offers, and where it is ---------- */
  function drawInside() {
    const a = flat(), list = items => `<ul>${items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    $("#inside").style.cssText = paint(a);
    $("#inside").innerHTML = `<div class="head"><h2>${t("inside", { n: esc(nameOf(a)) })}</h2><p>${esc(pick(a.text).split(/ (?:Le soir, |In the evening |Por la noche |في المساء )/)[0])}</p>${a.airbnb ? `<a class="link" target="_blank" rel="noopener" href="${a.airbnb}">${t("airbnb")}</a>` : CONFIG.demo ? `<p class="fine">${t("sampleFacts")}</p>` : ""}</div>
      <div class="three"><div><h3>${t("included")}</h3>${list(a.included ? pick(a.included) : pick(TEXT.includedList))}</div><div><h3>${t("rules")}</h3>${list([...(a.floor ? [pick(a.floor)] : []), ...(a.rules ? pick(a.rules) : pick(TEXT.rulesList))])}</div><div><h3>${t("pay")}</h3>${list(pick(TEXT.payList))}</div></div>`;
  }
  function drawPlace() {
    const a = APTS.find(x => x.pin);
    $("#lieu").innerHTML = `<div class="head"><h2>${t("findUs")}</h2><p>${esc(nameOf(a))}, ${esc(pick(a.address))}</p></div>
      <div class="map"><iframe title="${t("map")}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(a.pin)}&hl=${lang}&z=16&output=embed"></iframe>
      <div><ul>${[CONFIG.station, ...CONFIG.places].sort((x, y) => x.min - y.min).map(p => `<li><span>${esc(pick(p.name))}</span><b>${t("onFoot", { n: p.min })}</b></li>`).join("")}</ul><a class="go" target="_blank" rel="noopener" href="${a.mapLink}">${t("route")}</a><p class="fine">${t("aboutWalk")}</p></div></div>`;
  }

  /* ---------- Booking form ---------- */
  function openRequest() {
    if (!ready()) return toBook("#panel");
    const box = $("#request"), a = flat(), { q, small } = priceLines(), from = stay.from, to = stay.to, guests = stay.guests;
    const long = { weekday: "short", day: "numeric", month: "long" };
    const recap = `<div class="recap"><img src="${photo(a, a.compare.bed, true)}" alt=""><div><b>${esc(nameOf(a))}</b><p>${t("arrival")} : ${day(from, long)}<br>${t("departure")} : ${day(to, long)}<br>${many("people", guests)}</p></div></div>
      <table class="bill"><tr><td>${money(Store.price(a.id))} × ${many("nights", to - from)}</td><td>${money(q.base)}</td></tr>${q.discount ? `<tr><td>−${Math.round(q.rate * 100)} %</td><td>${money(-q.discount)}</td></tr>` : ""}<tr><td>${t("cleaning")}</td><td>${money(q.cleaning)}</td></tr><tr class="t"><td>${t("totalLabel")}</td><td>${money(q.total)}</td></tr></table>`;
    const head = w => `<header><h2 id="req-title">${w}</h2><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header>`;
    const field = (id, label, extra) => `<label for="f-${id}">${label}</label>${id === "note" ? `<textarea id="f-note" rows="2" maxlength="400"></textarea>` : `<input id="f-${id}" ${extra} maxlength="60" aria-describedby="e-${id}">`}<p class="err" id="e-${id}"></p>`;
    box.style.cssText = paint(a);
    box.innerHTML = `${head(t("yourRequest"))}<div class="cols"><div>${recap}</div><form novalidate>${field("name", t("name"), 'autocomplete="name"')}${field("phone", t("phone"), 'type="tel" autocomplete="tel" inputmode="tel" dir="ltr"')}${field("note", t("note"))}<button class="go">${t("send")}</button><p class="fine">${t("noPay")}</p></form></div>`;
    box.onclick = e => { if (e.target === box || e.target.closest("[data-close]")) box.close(); };
    $("form", box).oninput = e => { const err = $(`#e-${e.target.id.slice(2)}`); if (err) { err.textContent = ""; e.target.removeAttribute("aria-invalid"); } };
    $("form", box).onsubmit = e => {
      e.preventDefault();
      const name = $("#f-name").value.trim(), phone = $("#f-phone").value.trim(), note = $("#f-note").value.trim();
      const bad = [["name", name.length < 2 && t("errName")], ["phone", (phone.replace(/\D/g, "").length < 8 || /[^\d\s+().-]/.test(phone)) && t("errPhone")]];
      bad.forEach(([id, err]) => { $(`#e-${id}`).textContent = err || ""; $(`#f-${id}`).setAttribute("aria-invalid", !!err); });
      const wrong = bad.find(x => x[1]); if (wrong) return $(`#f-${wrong[0]}`).focus();
      const saved = Store.addRequest({ apt: a.id, from, to, guests, name, phone, note, total: q.total }), ref = Store.requests[0].key.toUpperCase();
      const msg = `${t("wa", { name, apt: nameOf(a), a: day(from, long), b: day(to, long), g: many("people", guests), t: plain(q.total) })}${note ? `\n${note}` : ""}\n${t("ref", { r: ref })}`;
      box.innerHTML = `${head(t(saved ? "sent" : "yourRequest"))}<div class="cols"><div>${recap}</div><div class="done"><p class="ref">${t("ref", { r: `<bdi>${ref}</bdi>` })}</p><p>${t(saved ? "sentText" : "errStore")}</p><a class="go" target="_blank" rel="noopener" href="https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}">${t("writeUs")}</a>${CONFIG.demo && saved ? `<p class="fine">${t("sentDemo")} <a href="proprietaire/">${t("owner")}</a></p>` : ""}</div></div>`;
      $(".done .go", box).focus();
    };
    box.showModal(); $("#f-name").focus({ preventScroll: true });
  }

  /* ---------- Draw ---------- */
  function refresh(warn) { drawPanel(warn); drawBoard(warn); if (warn) say(warn); }
  function all() { chrome(); drawTabs(); drawStrip(); drawRooms(); drawPrices(); drawInside(); drawPlace(); refresh(); }
  addEventListener("storage", () => { Store.reload(); drawTabs(); drawRooms(); drawPrices(); refresh(); });
  all();
})();
