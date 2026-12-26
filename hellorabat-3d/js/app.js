(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const APTS = CONFIG.apartments;

  /* ---------- Language ---------- */
  const stored = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const wanted = new URLSearchParams(location.search).get("lang") || stored("hellorabat-3d-lang");
  let lang = LANGS.includes(wanted) ? wanted : "fr";
  const pickLang = list => list[LANGS.indexOf(lang)];
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  const t = (key, v = {}) => fill(pickLang(TEXT[key]), v);
  /* Arabic has its own plurals: one, two, 3 to 10, 11 and more */
  const arabic = new Intl.PluralRules("ar");
  const many = (key, n) => { const w = pickLang(TEXT[key]); return fill(Array.isArray(w) ? w[Math.min(n, 2)] : w[arabic.select(n)] ?? w.many, { n }); };
  const locale = () => ({ fr: "fr-FR", en: "en-GB", es: "es-ES", ar: "ar-MA-u-nu-latn" })[lang];
  const day = (n, opts = { day: "numeric", month: "short" }) => new Intl.DateTimeFormat(locale(), { timeZone: "UTC", ...opts }).format(Store.date(n));
  const money = n => `<bdi>${new Intl.NumberFormat(locale(), { maximumFractionDigits: 0 }).format(n)} ${pickLang(CONFIG.currency)}</bdi>`;
  const plainMoney = n => `${Math.round(n)} ${pickLang(CONFIG.currency)}`;
  const nameOf = a => pickLang(a.name);
  const brand = () => CONFIG.brand;
  const area = a => pickLang(a.district);
  const photo = (a, room, small) => `images/apt/${a.photos || a.id}-${room}${small ? "-s" : ""}.webp`;

  const sizeOf = a => a.size ? `, <bdi>${a.size}\u00a0m²</bdi>` : "";
  const sample = a => CONFIG.demo && !a.real;

  /* ---------- Search state, shared by the walk, the list and the apartment page ---------- */
  const search = { mode: "short", from: null, to: null, months: 1, guests: 2 };
  const period = () => {
    if (search.from === null) return null;
    if (search.mode === "long") return { from: search.from, to: search.from + search.months * 30 };
    return search.to === null ? null : { from: search.from, to: search.to };
  };
  const fits = a => search.guests <= a.guests;
  const isFree = a => { const p = period(); return fits(a) && (!p || Store.isFree(a.id, p.from, p.to)); };

  /* ---------- Header and footer ---------- */
  const LANG_NAMES = [["fr", "Français", "FR"], ["en", "English", "EN"], ["es", "Español", "ES"], ["ar", "العربية", "عربي"]];
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-lang]"); if (!b || b.dataset.lang === lang) return;
    const from = b.closest(".foot") ? ".foot" : ".top", part = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    lang = b.dataset.lang;
    try { localStorage.setItem("hellorabat-3d-lang", lang); } catch { /* private mode: keep it for this visit only */ }
    chrome(); route(true);
    /* Stay at the same place of the page in the new language */
    scrollTo(0, part * (document.documentElement.scrollHeight - innerHeight));
    $(`${from} [data-lang=${lang}]`).focus({ preventScroll: true });
  });
  function chrome() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $("[data-t=skip]").textContent = t("skip");
    $("#strip").hidden = !CONFIG.demo; $("#strip").textContent = t("proposal");
    document.documentElement.style.setProperty("--strip", `${$("#strip").offsetHeight}px`);
    const links = [["apts", "navApts"], ["services", "navServices"], ["area", "navCity"], ["galerie", "navGallery"], ["prices", "navPrices"], ["lieu", "navPlace"]].map(([id, k]) => `<a href="#/${id}">${t(k)}</a>`).join("") + `<button type="button" data-contact>${t("contact")}</button>`;
    $("#top").innerHTML = `
      <a class="logo" href="#/"><img src="images/icon.svg" alt="" width="28" height="28">${esc(brand())}</a>
      <nav class="links" aria-label="${t("menu")}">${links}</nav>
      <div class="lang" role="group" aria-label="${t("language")}">${LANG_NAMES.map(([v, n, s]) => `<button type="button" data-lang="${v}" lang="${v}" aria-label="${n}" title="${n}"${v === lang ? ' aria-current="true"' : ""}>${s}</button>`).join("")}</div>
      <button type="button" class="cta" id="cta">${t("book")}</button>
      <details class="menu"><summary>${t("menu")}</summary><nav>${links}</nav></details>`;
    $("#cta").onclick = () => {
      if (page === "flat") { const b = $("#book"); b.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" }); return $("#ask, [data-cal]", b).focus({ preventScroll: true }); }
      if (!home.pickDates) { location.hash = "#/rooms"; return; }
      home.pickDates();
    };
    $(".menu nav").onclick = () => $(".menu").removeAttribute("open");
    $("#foot").innerHTML = `
      <div class="foot-top"><div><p class="foot-name"><img src="images/icon.svg" alt="" width="52" height="52">${esc(brand())}</p><p>${t("tagline")}</p></div>
        <nav aria-label="${t("menu")}">${links}<a href="#/faq">${t("navFaq")}</a></nav>
        <nav aria-label="${t("owner")}"><a href="proprietaire/">${t("owner")}</a><a href="#/credits">${t("credits")}</a></nav></div>
      <div class="foot-langs" role="group" aria-label="${t("language")}">${LANG_NAMES.map(([v, n]) => `<button type="button" data-lang="${v}" lang="${v}"${v === lang ? ' aria-current="true"' : ""}>${n}</button>`).join("")}</div>
      ${CONFIG.demo ? `<p class="foot-note">${t("demoNote")}</p>` : ""}`;
  }

  /* ---------- Controls used in the walk and in the booking box ---------- */
  /* Map with the exact pin of the apartment, directions, and what is near on foot */
  const mapOf = a => `<iframe title="${t("map")}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(a.pin || a.map)}&hl=${lang}&z=16&output=embed"></iframe>
            <div class="near"><a class="btn" target="_blank" rel="noopener" href="${a.mapLink}">${t("route")}</a>
            <ul>${[CONFIG.station, ...CONFIG.places.filter(p => p.min)].map(p => `<li><b>${esc(pickLang(p.name))}</b><span>${t("onFoot", { n: p.min })}</span></li>`).join("")}</ul><p class="fine">${t("aboutWalk")}</p></div>`;
  const modeSwitch = where => `<div class="switch" role="radiogroup">${["short", "long"].map(m =>
    `<label><input type="radio" name="mode-${where}" value="${m}"${search.mode === m ? " checked" : ""}><span>${t(m)}</span></label>`).join("")}</div>`;
  const stepper = (key, label, value, min, max) => `<div class="stepper" data-step="${key}" data-min="${min}" data-max="${max}"><span class="field-label">${label}</span>
    <button type="button" data-by="-1" aria-label="${t("less")}, ${label}"${value <= min ? " disabled" : ""}>−</button><output aria-live="polite">${value}</output>
    <button type="button" data-by="1" aria-label="${t("more")}, ${label}"${value >= max ? " disabled" : ""}>+</button></div>`;
  const controls = (where, maxGuests) => `${modeSwitch(where)}
    <div class="dates">
      <button type="button" class="date" data-cal><span class="field-label">${t("arrival")}</span><b>${search.from === null ? t("choose") : day(search.from, { weekday: "short", day: "numeric", month: "short" })}</b></button>
      ${search.mode === "short" ? `<button type="button" class="date" data-cal><span class="field-label">${t("departure")}</span><b>${search.to === null ? t("choose") : day(search.to, { weekday: "short", day: "numeric", month: "short" })}</b></button>`
      : `<div class="date">${stepper("months", t("duration"), search.months, 1, CONFIG.maxMonths).replace("<output aria-live=\"polite\">" + search.months, "<output aria-live=\"polite\">" + many("months", search.months))}</div>`}
    </div>
    ${stepper("guests", t("guests"), search.guests, 1, maxGuests)}`;
  function wireControls(root, aptId, refresh) {
    root.addEventListener("change", e => {
      if (!e.target.name?.startsWith("mode-")) return;
      search.mode = e.target.value; search.to = null;
      if (search.mode === "short") search.from = null;
      refresh(`[name="${e.target.name}"]:checked`);
    });
    root.addEventListener("click", e => {
      if (e.target.closest("[data-cal]")) return openCalendar(aptId, refresh);
      const b = e.target.closest("[data-by]"); if (!b) return;
      const box = b.parentElement, key = box.dataset.step;
      search[key] = Math.max(+box.dataset.min, Math.min(+box.dataset.max, search[key] + +b.dataset.by));
      refresh(`[data-step=${key}] [data-by="${b.dataset.by}"]`);
    });
  }
  const refocus = (root, sel) => { if (sel) { const el = $(sel, root); (el?.disabled ? $("button:not(:disabled)", el.parentElement) : el)?.focus({ preventScroll: true }); } };

  /* ---------- Calendar ---------- */
  function openCalendar(aptId, done) {
    const box = $("#calendar");
    const start = Store.date(search.from ?? Store.today);
    let y = start.getUTCFullYear(), m = start.getUTCMonth();
    let from = search.from, to = search.mode === "short" ? search.to : null, warn = "";
    const isLong = search.mode === "long";
    const freeCount = n => aptId ? (Store.night(aptId, n) === "free" ? 1 : 0) : APTS.filter(a => fits(a) && Store.night(a.id, n) === "free").length;
    const monthGrid = (yy, mm) => {
      const first = Date.UTC(yy, mm, 1) / 864e5, count = new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate();
      const pad = (Store.date(first).getUTCDay() + 6) % 7;
      const names = Array.from({ length: 7 }, (_, i) => `<span class="dow">${day(4 + i, { weekday: "narrow" })}</span>`).join("");
      let cells = "";
      for (let i = 0; i < count; i++) {
        const n = first + i, free = freeCount(n);
        const past = n < Store.today;
        /* a taken night can still be the morning of departure */
        const canEnd = !isLong && from !== null && to === null && n > from;
        const cls = [free ? "" : "off", n === from ? "from" : "", n === to ? "to" : "", from !== null && to !== null && n > from && n < to ? "in" : ""].join(" ");
        const label = `${day(n, { weekday: "long", day: "numeric", month: "long" })}${past ? "" : aptId ? (free ? "" : `, ${t("taken")}`) : `, ${free} ${t("freeWord")}`}`;
        cells += `<button type="button" data-n="${n}" class="${cls}"${i ? "" : ` style="grid-column:${pad + 1}"`} aria-label="${label}"${n === from || n === to ? ' aria-pressed="true"' : ""}${past || (!free && !canEnd) ? " disabled" : ""}>${i + 1}${!aptId && !past && free ? `<i>${free}</i>` : ""}</button>`;
      }
      return `<section><h3>${day(first, { month: "long", year: "numeric" })}</h3><div class="month">${names}${cells}</div></section>`;
    };
    const draw = focusN => {
      const n2 = new Date(Date.UTC(y, m + 1, 1));
      const isNow = Date.UTC(y, m, 1) / 864e5 <= Store.today;
      box.innerHTML = `<header><h2 id="cal-title">${t(isLong ? "calLong" : from !== null && to === null ? "calNext" : "calShort")}</h2><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header>
        <div class="cal-nav"><button type="button" data-go="-1" aria-label="${t("prev")}"${isNow ? " disabled" : ""}>‹</button><button type="button" data-go="1" aria-label="${t("next")}">›</button></div>
        <div class="months">${monthGrid(y, m)}${monthGrid(n2.getUTCFullYear(), n2.getUTCMonth())}</div>
        <footer><p role="status"${warn ? ' class="warn"' : ""}>${warn || t(aptId ? "calTaken" : "calCount")}</p><button type="button" class="text" data-clear>${t("clear")}</button></footer>`;
      if (focusN) $(`[data-n="${focusN}"]`, box)?.focus();
    };
    const finish = () => { search.from = from; search.to = to; box.close(); done("[data-cal]"); };
    box.onclick = e => {
      if (e.target === box || e.target.closest("[data-close]")) return box.close();
      if (e.target.closest("[data-clear]")) { from = to = null; return finish(); }
      const go = e.target.closest("[data-go]");
      if (go) { const d = new Date(Date.UTC(y, m + +go.dataset.go, 1)); y = d.getUTCFullYear(); m = d.getUTCMonth(); draw(); $(`[data-go="${go.dataset.go}"]:not(:disabled)`, box)?.focus(); return; }
      const c = e.target.closest("[data-n]"); if (!c) return;
      const n = +c.dataset.n; warn = "";
      if (isLong) { from = n; return finish(); }
      if (from === null || to !== null || n <= from) { from = n; to = null; return draw(n); }
      if (n - from < CONFIG.minNights) { warn = t("calMin"); return draw(n); }
      if (aptId && !Store.isFree(aptId, from, n)) { warn = t("calBlocked"); return draw(from); }
      to = n; finish();
    };
    box.onkeydown = e => {
      const c = e.target.closest?.("[data-n]"); if (!c) return;
      const rtl = document.documentElement.dir === "rtl" ? -1 : 1;
      const by = { ArrowRight: rtl, ArrowLeft: -rtl, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (!by) return;
      e.preventDefault();
      for (let n = +c.dataset.n + by, i = 0; i < 40; i++, n += by) { const b = $(`[data-n="${n}"]`, box); if (!b) break; if (!b.disabled) { b.focus(); break; } }
    };
    draw(); box.showModal();
  }

  /* ---------- Home: a day on foot, ending at the door of the apartments ---------- */
  let tour = null, unwatch = null, begun = false;
  const PLACES = CONFIG.places, STOPS = PLACES.length + APTS.length, STEP = .9; // STEP: screens of scroll per stop
  const small = () => innerWidth <= 900 || navigator.connection?.saveData;
  const portrait = () => innerWidth < innerHeight * .8;
  const files = path => ({ photo: `${path}${small() ? "-s" : ""}.webp`, depth: `${path}-d.webp`, behind: `${path}-b.webp` });
  const word = (text, [depth, y, high, x = 0]) => ({ lines: portrait() && text.includes(" ") && text.length > 7 ? split(text) : [text], font: `800 $px "Sofia Sans Extra Condensed", Cairo, sans-serif`, rtl: lang === "ar", depth, x: portrait() ? 0 : x, y: portrait() ? (text.includes(" ") && text !== pickLang(PLACES[0].big) ? .35 : Math.max(.27, y)) : y, high: portrait() ? .4 : high });
  const split = s => { const w = s.split(" "), n = Math.ceil(w.length / 2); return [w.slice(0, n).join(" "), w.slice(n).join(" ")]; };
  const placeScene = p => ({ ...p.scene, ...files(`images/places/${p.id}`), word: word(pickLang(p.big), p.scene.word) });
  /* On a wide screen the name keeps to the part the white panel leaves free */
  const beside = () => { const W = innerWidth, pad = Math.max(20, Math.min(56, W * .034)), wide = (W - 390 - pad * 3) / W; return { wide: Math.min(.64, wide), x: (.5 - pad / W - wide / 2) * (lang === "ar" ? 1 : -1) }; };
  const roomFile = a => CONFIG.roomScenes[a.id].photo || "living";
  const roomScene = a => { const s = CONFIG.roomScenes[a.id]; return { ...s, ...files(`images/apt/${a.id}-${roomFile(a)}`), word: { ...word(nameOf(a), s.word), dark: !!s.dark, ...(portrait() ? { high: .24, y: .2 } : beside()) } }; };
  function leaveTour() { unwatch?.(); unwatch = null; tour?.stop(); tour = null; home.pickDates = null; document.body.classList.remove("over"); }
  /* WebGL may be missing: null then, and the page keeps its photographs */
  function makeTour(canvas, scenes, options) { try { return new Tour(canvas, scenes, options); } catch { return null; } }
  /* Look around: the mouse leans, a finger drags sideways */
  function lookAround(el) {
    let x0 = null, from = 0;
    el.addEventListener("pointermove", e => {
      if (!tour || calm.matches) return;
      const r = el.getBoundingClientRect();
      if (e.pointerType === "mouse") tour.look = [((e.clientX - r.left) / r.width - .5) * 2, (.5 - (e.clientY - r.top) / r.height) * 2];
      else if (x0 !== null) tour.turnTo(from + (x0 - e.clientX) / r.width * 2.4);
    });
    el.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" && tour && !e.target.closest("button, a, input, .room-panel")) { x0 = e.clientX; from = tour.turn; } });
    ["pointerup", "pointercancel"].forEach(n => el.addEventListener(n, () => { x0 = null; }));
    el.addEventListener("pointerleave", () => { if (tour) tour.look = [0, 0]; });
  }
  const minutes = s => { const [h, m] = s.split(":"); return h * 60 + +m; };
  const onFoot = p => p.min ? t("fromSecret", { n: p.min }) : t("byRide");

  function home() {
    leaveTour();
    const real = APTS.find(a => a.real);
    document.title = `${brand()}, ${t("title", { city: pickLang(CONFIG.city) })}`;
    const first = PLACES.length, stops = [...PLACES.map(p => ({ p, name: pickLang(p.name), time: p.time, src: `images/places/${p.id}` })), ...APTS.map(a => ({ a, name: nameOf(a), time: CONFIG.homeTime, src: `images/apt/${a.id}-${roomFile(a)}` }))];
    $("#main").innerHTML = `
      <section class="walk" id="walk" aria-labelledby="sign" style="--stops:${STOPS - 1 + .6};--step:${STEP}">
        <div class="pin">
          <img class="still" src="${stops[0].src}-s.webp" alt="" fetchpriority="high">
          <canvas aria-hidden="true"></canvas>
          <h1 class="sr" id="sign">${esc(document.title)}</h1>
          <p class="fallword" aria-hidden="true"></p>
          <div class="hello"><p>${t("opening")}</p><div><button type="button" class="btn" id="start">${t("start")}</button><button type="button" class="btn light" id="to-rooms">${t("seeSix")}</button></div></div>
          <div class="cap" aria-live="polite"></div>
          <div class="room-panel" id="panel" hidden></div>
          <p class="clock" aria-hidden="true"><bdi></bdi></p>
          <nav class="rail" aria-label="${t("walkMenu")}">${stops.map((s, i) => `<button type="button" data-stop="${i}" class="${s.a ? "door" : ""}" aria-label="${esc(s.a ? s.name : `${s.time}, ${s.name}`)}"><span>${esc(s.name)}</span></button>`).join("")}</nav>
        </div>
      </section>
      <section class="block" id="apts"><div class="head"><h2>${t("sixTitle")}</h2><p id="state"></p></div><div id="floors"></div></section>
      <section class="block day" id="area"><div class="head"><h2>${t("dayTitle")}</h2><p>${t("dayText")}</p></div>
        <ol>${PLACES.map((p, i) => `<li><button type="button" data-stop="${i}"><span class="pic"><img src="images/places/${p.id}-s.webp" loading="lazy" alt="" width="1500" height="1000"></span><time>${p.time}</time><b>${esc(pickLang(p.name))}</b><small>${onFoot(p)}</small></button></li>`).join("")}</ol></section>
      <section class="services" id="services"><div class="services-in"><h2>${t("servicesTitle")}</h2><dl>${pickLang(TEXT.services).map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join("")}</dl></div></section>
      <section class="block place" id="lieu"><h2>${t("findUs")}</h2><p class="address"><a href="#/a/${real.id}">${esc(nameOf(real))}</a><br>${esc(pickLang(real.address))}</p>
        ${mapOf(real)}</section>
      <section class="block longer" id="prices">
        <div class="head"><h2>${t("longerTitle")}</h2><p>${t("longerText")}</p></div>
        <div class="longer-box">
          <label class="pick">${t("apartment")}<select id="l-apt">${APTS.map(a => `<option value="${a.id}">${esc(nameOf(a))}</option>`).join("")}</select></label>
          <div class="longer-out" aria-live="polite"></div>
          <label class="range">${t("stayLength")}<input type="range" id="l-n" min="2" max="90" value="10"></label>
          <div class="ticks" aria-hidden="true"><span style="--p:${5 / 88}">7</span><span style="--p:${26 / 88}">28</span><span style="--p:1">90</span></div>
        </div>
      </section>
      <section class="block how"><h2>${t("howTitle")}</h2><ol>${pickLang(TEXT.how).map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ol></section>
      <section class="block faq" id="faq"><h2>${t("faqTitle")}</h2><div>${pickLang(TEXT.faq).map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
      <section class="end"><h2>${t("endTitle")}</h2><div><button type="button" class="btn" id="end-cta">${t("endCta")}</button><button type="button" class="btn light" data-contact>${t("contactTitle")}</button></div></section>`;

    const walk = $("#walk"), pin = $(".pin"), panel = $("#panel"), cap = $(".cap"), clock = $(".clock"), still = $(".still"), rail = $$(".rail button");
    const unit = () => pin.offsetHeight * STEP, top = () => walk.offsetTop;
    let here = -1;
    const show = i => {
      here = i; const s = stops[i];
      walk.classList.toggle("first", i === 0); walk.classList.toggle("in-rooms", !!s.a);
      cap.innerHTML = s.p && i ? `<h2>${esc(s.name)}</h2><p>${esc(pickLang(s.p.text))}</p><p class="mins">${onFoot(s.p)}</p>` : "";
      panel.hidden = !s.a; $(".hello").inert = i !== 0;
      rail.forEach((b, k) => { b.classList.toggle("done", k <= i); k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); });
      if (s.a) drawPanel();
      if (!tour) { still.src = `${s.src}${small() ? "-s" : ""}.webp`; $(".fallword").textContent = s.a ? s.name : pickLang(s.p.big); }
    };
    const scenes = () => stops.map(s => s.a ? roomScene(s.a) : placeScene(s.p));
    const position = () => Math.max(0, Math.min(STOPS - 1 + .6, (scrollY - top()) / unit()));
    /* The clock runs with the steps: minute by minute from one stop to the next */
    let told = "";
    const read = () => {
      const p = position(), i = Math.min(STOPS - 1, Math.floor(p)), a = minutes(stops[i].time), b = minutes(stops[Math.min(STOPS - 1, i + 1)].time), n = Math.round(a + (b - a) * Math.max(0, Math.min(1, (p - i - .15) / .8)));
      const text = `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
      if (text !== told) { told = text; $("bdi", clock).textContent = text; }
      if (tour) tour.set(p); else { const k = Math.round(p); if (k !== here) show(Math.min(STOPS - 1, k)); }
      document.body.classList.toggle("over", scrollY < top() + walk.offsetHeight - pin.offsetHeight + 30);
    };
    const jump = i => {
      tour?.go(i); scrollTo({ top: top() + (i ? i + .06 : 0) * unit(), behavior: "instant" });
      if (!tour) show(i);
    };
    home.jump = jump; home.first = first;

    const drawPanel = sel => {
      const a = stops[here].a, p = period(), on = isFree(a), n = p ? p.to - p.from : 0, free = APTS.filter(isFree), other = free.length && !on;
      const status = on ? p ? `<b>${money(Store.quote(a.id, n).total)}</b> ${t("total")}, ${many("nights", n)}` : `<b>${money(Store.price(a.id))}</b> ${t("perNight")}` : fits(a) ? (x => x === null ? t("taken") : t("freeFrom", { d: day(x) }))(Store.nextFree(a.id, p.from, n)) : t("tooSmall", { n: a.guests });
      panel.classList.toggle("taken", !on);
      panel.innerHTML = `<div class="who"><h2>${esc(nameOf(a))}</h2><p>${esc(area(a))}. ${many("bedrooms", a.beds)}, ${many("people", a.guests)}</p><p class="status">${status}</p></div>
        <div class="tools">${controls("home", Math.max(...APTS.map(x => x.guests)))}</div>
        <div class="go"><a class="btn" href="#/a/${a.id}">${t("enter")}</a><p role="status">${many("freeN", free.length)}${other ? ` <button type="button" class="under" id="next-free">${t("showFree")}</button>` : ""}</p></div>`;
      $("#next-free")?.addEventListener("click", () => jump(first + APTS.indexOf(free[0])));
      refocus(panel, sel);
    };
    /* Dates or guests changed: taken apartments lose their light and their colour */
    const refresh = sel => {
      if (tour) { APTS.forEach((a, k) => Object.assign(tour.scenes[first + k], { light: isFree(a) ? 1 : .5, grey: isFree(a) ? 1 : .15, word: { ...roomScene(a).word, dark: isFree(a) && !!CONFIG.roomScenes[a.id].dark } })); tour.redraw(); }
      rail.forEach((b, k) => { if (k >= first) b.classList.toggle("off", !isFree(APTS[k - first])); });
      if (stops[here]?.a) drawPanel(sel);
      drawFloors(period());
    };
    home.refresh = refresh;
    home.pickDates = () => openCalendar(null, () => { refresh(); const f = APTS.findIndex(isFree); if (period()) jump(first + Math.max(0, f)); });
    wireControls(panel, null, refresh);

    const canvas = $("canvas", walk);
    const start = Math.min(STOPS - 1, Math.floor(position()));
    tour = makeTour(canvas, scenes(), { still: calm.matches, start, onShow: show, onReady: () => { walk.classList.add("seen"); if (begun) tour.intro = 1; begun = true; } });
    if (!tour) { walk.classList.add("nogl"); show(0); }
    /* Letters are drawn once their font is there */
    document.fonts.load('800 40px "Sofia Sans Extra Condensed"', "A").then(() => lang === "ar" ? document.fonts.load("800 40px Cairo", "ا") : null).catch(() => {}).then(() => { tour?.walk.words.clear(); tour?.redraw(); });
    lookAround(pin);
    let wide = innerWidth;
    const resized = () => { if (tour && innerWidth !== wide) { wide = innerWidth; tour.scenes = scenes(); refresh(); } read(); };
    addEventListener("scroll", read, { passive: true }); addEventListener("resize", resized);
    unwatch = () => { removeEventListener("scroll", read); removeEventListener("resize", resized); };
    read(); refresh();

    $("#start").onclick = () => scrollTo({ top: top() + 1.06 * unit(), behavior: calm.matches ? "auto" : "smooth" });
    $("#to-rooms").onclick = () => jump(first);
    $$("[data-stop]").forEach(b => { b.onclick = () => { jump(+b.dataset.stop); if (b.closest(".day")) rail[b.dataset.stop].focus({ preventScroll: true }); }; });
    $("#end-cta").onclick = () => home.pickDates();

    /* Price by length */
    const longer = () => {
      const n = +$("#l-n").value, id = $("#l-apt").value, q = Store.quote(id, n), per = (q.base - q.discount) / n;
      $("#l-n").setAttribute("aria-valuetext", many("nights", n));
      $("#l-n").style.setProperty("--p", (n - 2) / 88);
      $(".longer-out").innerHTML = `<p class="big">${money(per)} <small>${t("perNight")}</small></p><p>${many("nights", n)}, ${money(q.base - q.discount)}${q.discount ? ` <s>${money(q.base)}</s>` : ""}</p>`;
    };
    $("#l-n").oninput = $("#l-apt").onchange = longer; longer();
  }

  let kind = "";
  function drawFloors(p) {
    $("#state").innerHTML = p ? `${day(p.from)} – ${day(p.to)}, ${many("people", search.guests)}. <button type="button" class="under" data-dates>${t("change")}</button>` : `${t("allDates")} <button type="button" class="under" data-dates>${t("pick")}</button>`;
    $("[data-dates]").onclick = () => openCalendar(null, () => home.refresh());
    const card = a => {
      const on = isFree(a), n = p ? p.to - p.from : 0;
      let price = `${t("from")} <b>${money(Store.price(a.id))}</b> ${t("perNight")}`;
      let extra = "";
      if (p && on) price = `<b>${money(Store.quote(a.id, n).total)}</b> ${t("total")}`;
      else if (!fits(a)) price = t("tooSmall", { n: a.guests });
      else if (p && !on) {
        const next = Store.nextFree(a.id, p.from, n);
        price = next === null ? t("taken") : t("freeFrom", { d: day(next) });
        if (next !== null) extra = `<button type="button" class="under" data-use="${next}">${t("useDates")}</button>`;
      }
      return `<article class="apt ${on ? "on" : ""}"><a href="#/a/${a.id}" aria-label="${t("open", { n: nameOf(a) })}">
        <span class="shots" style="--n:${a.rooms.length}">${a.rooms.map((r, i) => `<img src="${photo(a, r, true)}"${a.real ? ` srcset="${photo(a, r, true)} 600w, ${photo(a, r)} 1080w" sizes="(min-width: 900px) 48vw, 90vw"` : ""} loading="lazy" width="800" height="533" alt="${i ? "" : esc(`${nameOf(a)}, ${pickLang(TEXT.rooms[r])}`)}" class="${i ? "" : "on"}">`).join("")}<span class="room">${pickLang(TEXT.rooms[a.rooms[0]])}</span></span>
        <h3>${esc(nameOf(a))}${pickLang(a.meaning) ? ` <small>${esc(pickLang(a.meaning))}</small>` : ""}</h3></a>
        <p class="facts">${esc(area(a))}. ${many("bedrooms", a.beds)}, ${many("people", a.guests)}${sizeOf(a)}${sample(a) ? `. ${t("samplePhotos")}` : ""}</p>
        <p class="facts">${esc(pickLang(a.sleeps))}</p>
        <p class="price">${price}</p>${extra}</article>`;
    };
    const sizes = [...new Set(APTS.map(a => a.beds))].sort();
    $("#floors").innerHTML = `<div class="chips" role="group" aria-label="${t("filter")}">${["", ...sizes].map(k => `<button type="button" data-kind="${k}" aria-pressed="${String(k) === String(kind)}">${k === "" ? t("all") : many("bedrooms", k)}</button>`).join("")}</div><div class="row">${APTS.filter(a => kind === "" || a.beds === kind).map(card).join("")}</div>`;
    $$("[data-kind]").forEach(b => { b.onclick = () => { kind = b.dataset.kind === "" ? "" : +b.dataset.kind; drawFloors(p); $(`[data-kind="${kind}"]`).focus({ preventScroll: true }); }; });
    $$("[data-use]").forEach(b => b.onclick = () => {
      const n = p.to - p.from; search.from = +b.dataset.use; if (search.mode === "short") search.to = search.from + n;
      home.refresh();
    });
    /* Moving the mouse across a photo walks through the rooms */
    $$(".shots").forEach(s => {
      const a = Store.apt(s.closest("a").getAttribute("href").split("/").pop()), imgs = $$("img", s);
      const at = i => { imgs.forEach((x, k) => x.classList.toggle("on", k === i)); $(".room", s).textContent = pickLang(TEXT.rooms[a.rooms[i]]); };
      s.onpointermove = e => { if (e.pointerType !== "mouse") return; const r = s.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width; if (document.documentElement.dir === "rtl") x = 1 - x; at(Math.max(0, Math.min(imgs.length - 1, Math.floor(x * imgs.length)))); };
      s.onpointerleave = () => at(0);
    });
  }

  /* ---------- Apartment page ---------- */
  /* Every photo of the visit is a room the camera can stand in */
  const shotsOf = a => a.gallery || a.rooms.map(r => ({ photo: r, room: r, wide: true, label: TEXT.rooms[r] }));
  function visit(a) {
    const list = shotsOf(a), lamps = list.some(g => g.night);
    return `<div class="visit-box"><div class="view" tabindex="0" role="group" aria-label="${esc(nameOf(a))}"><img class="still" src="${photo(a, list[0].photo, true)}" alt="${esc(`${nameOf(a)}, ${pickLang(list[0].label)}`)}"><canvas aria-hidden="true"></canvas>
        <p class="view-name" aria-live="polite"></p>${sample(a) ? `<span class="sample">${t("samplePhotos")}</span>` : ""}
        <div class="view-nav"><button type="button" data-by="-1" aria-label="${t("prevPhoto")}">‹</button><button type="button" data-by="1" aria-label="${t("nextPhoto")}">›</button></div></div>
      <div class="view-bar">${lamps ? `<div class="lamp" role="radiogroup" aria-label="${t("light")}">${["dayLight", "nightLight"].map((k, i) => `<label><input type="radio" name="lamp" value="${i}"${i ? "" : " checked"}><span>${t(k)}</span></label>`).join("")}</div>` : ""}
        <button type="button" class="under whole">${t("whole")}</button><a class="under" href="#/galerie/${a.id}">${t("photosN", { n: list.length + list.filter(g => g.night).length })}</a></div></div>`;
  }
  function wireVisit(a) {
    const list = shotsOf(a), box = $(".visit-box"), view = $(".view"), rtl = () => document.documentElement.dir === "rtl" ? -1 : 1;
    let current = 0, night = false;
    /* Scene 2i is photo i by day, 2i+1 the same place in the evening */
    const name = i => list[i >> 1][i % 2 ? "night" : "photo"] || list[i >> 1].photo;
    const scenes = list.flatMap((g, i) => [0, 1].map(k => ({ goal: [.5, .52], reach: .22, far: .34, focus: g.focus, ...files(`images/apt/${a.id}-${name(2 * i + k)}`) })));
    const mark = () => {
      $(".view-name", box).innerHTML = `<b>${pickLang(list[current].label)}</b> <bdi>${current + 1}/${list.length}</bdi>`;
      $$(".r").forEach(x => { x.classList.toggle("here", x.dataset.room === list[current].room); x.setAttribute("aria-pressed", x.dataset.room === list[current].room); });
    };
    const go = i => {
      current = (i + list.length) % list.length; mark();
      const n = 2 * current + (night && list[current].night ? 1 : 0);
      if (tour) tour.go(n); else { $(".still", view).src = photo(a, name(n)); $(".still", view).alt = `${nameOf(a)}, ${pickLang(list[current].label)}`; }
    };
    leaveTour();
    tour = makeTour($("canvas", view), scenes, { still: calm.matches, onReady: () => view.classList.add("seen") });
    /* Here one room is not followed by the next: only the chosen one loads */
    if (tour) tour.near = false;
    lookAround(view);
    $(".view-nav", box).onclick = e => { const b = e.target.closest("[data-by]"); if (b) go(current + +b.dataset.by); };
    view.onkeydown = e => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { e.preventDefault(); go(current + by * rtl()); } };
    $(".lamp", box)?.addEventListener("change", e => { night = e.target.value === "1"; go(list[current].night ? current : list.findIndex(g => g.night)); });
    $$(".r").forEach(g => {
      const enter = () => go(list.findIndex(x => x.room === g.dataset.room));
      g.onclick = enter; g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(); } };
    });
    /* Full screen, uncropped */
    const zoom = $("#zoom");
    const big = i => {
      const g = list[i];
      zoom.innerHTML = `<img src="${photo(a, night && g.night ? g.night : g.photo)}" alt="${esc(pickLang(g.label))}"><header><h2 id="zoom-t">${pickLang(g.label)} <bdi>${i + 1}/${list.length}</bdi></h2><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header>
        <button type="button" class="z prev" data-z="-1" aria-label="${t("prevPhoto")}">‹</button><button type="button" class="z next" data-z="1" aria-label="${t("nextPhoto")}">›</button>`;
      const move = by => { const n = (i + by + list.length) % list.length; big(n); go(n); };
      let x0 = null;
      zoom.onpointerdown = e => { x0 = e.clientX; };
      zoom.onclick = e => {
        const b = e.target.closest("[data-z]"), dx = x0 === null ? 0 : e.clientX - x0;
        if (e.target.closest("[data-close]")) return zoom.close();
        if (b) { const by = +b.dataset.z; move(by); return $(`[data-z="${by}"]`, zoom).focus(); }
        if (Math.abs(dx) > 40) move((dx < 0 ? 1 : -1) * rtl());
      };
      zoom.onkeydown = e => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!by) return; e.preventDefault(); move(by * rtl()); $("[data-close]", zoom).focus(); };
      if (!zoom.open) { zoom.showModal(); $("[data-close]", zoom).focus(); }
    };
    $(".whole", box).onclick = () => big(current);
    mark();
  }
  function apartment(a) {
    document.title = `${nameOf(a)}, ${brand()} ${pickLang(CONFIG.city)}`;
    search.guests = Math.min(search.guests, a.guests);
    const label = r => pickLang(TEXT.rooms[r]);
    $("#main").innerHTML = `<article class="flat">
      <a class="under back" href="#/apts">${t("back")}</a>
      <div class="flat-head"><h1>${esc(nameOf(a))}</h1><p>${esc(area(a))}, ${esc(pickLang(CONFIG.city))}. ${many("bedrooms", a.beds)}, ${many("people", a.guests)}${sizeOf(a)}</p></div>
      <div class="visit">
        ${visit(a)}
        <div class="plan"><div><p class="lead">${esc(pickLang(a.text))}</p>${a.sleeps ? `<ul class="key-facts">${[a.sleeps, a.floor, a.address].filter(Boolean).map(x => `<li>${esc(pickLang(x))}</li>`).join("")}</ul>` : ""}</div><svg viewBox="-1 -1 102 66" role="group" aria-label="${t("planOf", { n: esc(nameOf(a)) })}">
          ${a.plan.map(([r, x, y, w, h]) => {
            const has = a.gallery ? a.gallery.some(g => g.room === r) : a.rooms.includes(r), words = label(r).split(" "), lines = w < 38 && words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [label(r)];
            return `<g ${has ? `class="r" data-room="${r}" role="button" tabindex="0" aria-label="${label(r)}"` : 'class="r-no"'}><rect x="${x}" y="${y}" width="${w}" height="${h}"/>${lines.map((l, i) => `<text x="${x + w / 2}" y="${y + h / 2 + 1.4 + (i - (lines.length - 1) / 2) * 4.6}">${l}</text>`).join("")}</g>`;
          }).join("")}</svg><p>${t(a.gallery ? "planRough" : "planHint")}</p></div>
      </div>
      <div class="flat-body">
        <div class="flat-text">
          <div class="lists"><div><h2>${t("included")}</h2><ul>${pickLang(a.included || TEXT.includedList).map(x => `<li>${x}</li>`).join("")}</ul></div><div><h2>${t("rules")}</h2><ul>${pickLang(a.rules || TEXT.rulesList).map(x => `<li>${x}</li>`).join("")}</ul></div></div>
          ${a.address ? `<section class="place"><h2>${t("whereTitle")}</h2><p class="address">${esc(pickLang(a.address))}</p>
            ${mapOf(a)}</section>` : `<p class="where">${esc(area(a))}, ${esc(pickLang(CONFIG.city))}. <a class="under" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.map)}">${t("map")}</a></p>`}
        </div>
        <aside class="book" id="book"></aside>
      </div>
      <section class="others"><h2>${t("others")}</h2><nav>${APTS.filter(x => x !== a).map(x => `<a href="#/a/${x.id}"${isFree(x) ? "" : ' class="off"'}><b>${esc(nameOf(x))}</b><span>${esc(area(x))}, ${isFree(x) ? `${money(Store.price(x.id))} ${t("perNight")}` : fits(x) ? t("taken") : t("tooSmall", { n: x.guests })}</span></a>`).join("")}</nav></section>
    </article>`;

    wireVisit(a);

    const book = $("#book"), refresh = sel => {
      const p = period(), ok = p && Store.isFree(a.id, p.from, p.to);
      let body;
      if (!p) body = `<p class="book-price"><b>${money(Store.price(a.id))}</b> ${t("perNight")}</p><button type="button" class="btn wide" data-cal>${t("pick")}</button>`;
      else if (ok) {
        const n = p.to - p.from, q = Store.quote(a.id, n);
        body = `<dl><div><dt>${many("nights", n)}</dt><dd>${money(q.base)}</dd></div>${q.discount ? `<div class="less"><dt>${t("discount", { n: Math.round(q.rate * 100) })}</dt><dd>−${money(q.discount)}</dd></div>` : ""}<div><dt>${t("cleaning")}</dt><dd>${money(q.cleaning)}</dd></div><div class="sum"><dt>${t("totalLabel")}</dt><dd>${money(q.total)}</dd></div></dl>
          <button type="button" class="btn wide" id="ask">${t("request")}</button><p class="fine">${t("noPay")}</p>`;
      } else {
        const next = Store.nextFree(a.id, p.from, p.to - p.from);
        body = `<p class="dark">${t("notFree")}${next === null ? "" : ` ${t("freeFrom", { d: day(next) })}.`}</p>${next === null ? "" : `<button type="button" class="btn wide" id="next">${t("useDates")}</button>`}`;
      }
      book.classList.toggle("on", !p || !!ok);
      const airbnb = () => {
        const iso = n => Store.date(n).toISOString().slice(0, 10);
        return a.airbnb + (p ? `?check_in=${iso(p.from)}&check_out=${iso(p.to)}&adults=${search.guests}` : "");
      };
      book.innerHTML = controls("flat", a.guests) + `<p class="fine most">${t("tooSmall", { n: a.guests })}</p>` + body + (CONFIG.demo ? `<p class="fine">${t("samplePrice")}</p>` : "") + (a.airbnb ? `<a class="under" target="_blank" rel="noopener" href="${airbnb()}">${t("airbnb")}</a>` : "");
      /* On a phone the price and the next step stay in reach of the thumb */
      const dock = $("#dock"), q = ok ? Store.quote(a.id, p.to - p.from) : null;
      dock.innerHTML = `<p><b>${money(q ? q.total : Store.price(a.id))}</b> ${q ? t("total") : t("perNight")}</p><button type="button" class="btn">${q ? t("book") : t("pick")}</button>`;
      $("button", dock).onclick = () => (q ? askFor(a) : openCalendar(a.id, refresh));
      $("#ask", book)?.addEventListener("click", () => askFor(a));
      $("#next", book)?.addEventListener("click", () => { const n = p.to - p.from; search.from = Store.nextFree(a.id, p.from, n); if (search.mode === "short") search.to = search.from + n; refresh("#ask"); });
      refocus(book, sel);
    };
    book.replaceWith(book); wireControls(book, a.id, refresh); refresh();
  }

  /* ---------- Request ---------- */
  function askFor(a) {
    const box = $("#request"), p = period(), q = Store.quote(a.id, p.to - p.from);
    const long = { day: "numeric", month: "long", year: "numeric" };
    const head = title => `<header><h2 id="req-title">${title}</h2><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header>`;
    box.innerHTML = `${head(t("yourRequest"))}
      <p class="recap"><b>${esc(nameOf(a))}</b> ${day(p.from, long)} – ${day(p.to, long)}<br>${many("people", search.guests)}, ${money(q.total)}</p>
      <form novalidate>
        <label>${t("name")}<input name="name" autocomplete="name" maxlength="80" aria-describedby="e1"></label><p class="err" id="e1" role="alert"></p>
        <label>${t("phone")}<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" dir="ltr" aria-describedby="e2"></label><p class="err" id="e2" role="alert"></p>
        <label>${t("note")}<textarea name="note" rows="3" maxlength="500"></textarea></label>
        <button class="btn wide">${t("send")}</button></form>`;
    box.onclick = e => { if (e.target === box || e.target.closest("[data-close]")) box.close(); };
    $("form", box).onsubmit = e => {
      e.preventDefault();
      const f = e.target, name = f.name.value.trim(), phone = f.phone.value.trim(), note = f.note.value.trim();
      const bad = [[f.name, "#e1", name.length < 2, "errName"], [f.phone, "#e2", phone.replace(/\D/g, "").length < 8, "errPhone"]];
      bad.forEach(([el, err, no, key]) => { $(err, box).textContent = no ? t(key) : ""; el.setAttribute("aria-invalid", no); });
      const first = bad.find(b => b[2]); if (first) return first[0].focus();
      const saved = Store.addRequest({ apt: a.id, from: p.from, to: p.to, guests: search.guests, name, phone, note, total: q.total });
      const msg = t("wa", { name, apt: nameOf(a), a: day(p.from, long), b: day(p.to, long), g: many("people", search.guests), t: plainMoney(q.total) }) + (note ? `\n${note}` : "");
      box.innerHTML = `${head(saved ? t("sent") : t("yourRequest"))}<p>${saved ? t("sentText") : t("errStore")}</p><blockquote>${esc(msg)}</blockquote>
        <a class="btn wide" target="_blank" rel="noopener" href="https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}">${t("writeUs")}</a>
        ${CONFIG.demo && saved ? `<p class="fine">${t("sentDemo")}</p><a class="under" href="proprietaire/">${t("owner")}</a>` : ""}`;
      $(".btn", box).focus();
    };
    box.showModal();
  }

  /* ---------- Contact ---------- */
  function contact() {
    const box = $("#request");
    const head = title => `<header><h2 id="req-title">${title}</h2><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header>`;
    box.innerHTML = `${head(t("contactTitle"))}<p>${t("contactText")}</p><form novalidate>
      <label>${t("name")}<input name="name" autocomplete="name" maxlength="80" aria-describedby="e1"></label><p class="err" id="e1" role="alert"></p>
      <label>${t("reach")}<input name="phone" type="text" maxlength="80" dir="ltr" aria-describedby="e2"></label><p class="err" id="e2" role="alert"></p>
      <label>${t("message")}<textarea name="note" rows="4" maxlength="800" aria-describedby="e3"></textarea></label><p class="err" id="e3" role="alert"></p>
      <button class="btn wide">${t("sendMsg")}</button></form>`;
    box.onclick = e => { if (e.target === box || e.target.closest("[data-close]")) box.close(); };
    $("form", box).onsubmit = e => {
      e.preventDefault();
      const f = e.target, name = f.name.value.trim(), phone = f.phone.value.trim(), note = f.note.value.trim();
      const bad = [[f.name, "#e1", name.length < 2, "errName"], [f.phone, "#e2", phone.replace(/\D/g, "").length < 8 && !/^\S+@\S+\.\S+$/.test(phone), "errReach"], [f.note, "#e3", note.length < 3, "errMsg"]];
      bad.forEach(([el, err, no, key]) => { $(err, box).textContent = no ? t(key) : ""; el.setAttribute("aria-invalid", no); });
      const first = bad.find(b => b[2]); if (first) return first[0].focus();
      const saved = Store.addRequest({ apt: "", name, phone, note });
      box.innerHTML = `${head(saved ? t("msgSaved") : t("contactTitle"))}<p>${saved ? t("sentText") : t("errStore")}</p><blockquote>${esc(`${note}\n${name}`)}</blockquote>
        <a class="btn wide" target="_blank" rel="noopener" href="https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(`${note}\n${name}`)}">${t("writeUs")}</a>${CONFIG.demo && saved ? `<p class="fine">${t("msgDemo")}</p>` : ""}`;
      $(".btn", box).focus();
    };
    box.showModal();
  }
  document.addEventListener("click", e => { if (e.target.closest("[data-contact]")) contact(); });

  /* ---------- Gallery and photo credits ---------- */
  function gallery(id) {
    const apt = Store.apt(id);
    document.title = `${t("galleryTitle")}, ${brand()} ${pickLang(CONFIG.city)}`;
    const items = APTS.filter(a => !apt || a === apt).flatMap(a => a.gallery
      ? a.gallery.flatMap(g => [[g.photo, t("dayLight")], ...(g.night ? [[g.night, t("nightLight")]] : [])].map(([p, when]) => ({ a, p, wide: g.wide, text: pickLang(g.label) + (g.night ? `, ${when}` : "") })))
      : a.rooms.map(r => ({ a, p: r, wide: true, text: pickLang(TEXT.rooms[r]) })));
    $("#main").innerHTML = `<article class="flat album"><a class="under back" href="#/">${t("home")}</a><h1>${apt ? esc(nameOf(apt)) : t("galleryTitle")}</h1>
      <nav class="chips" aria-label="${t("filter")}"><a href="#/galerie"${apt ? "" : ' aria-current="page"'}>${t("all")}</a>${APTS.map(a => `<a href="#/galerie/${a.id}"${a === apt ? ' aria-current="page"' : ""}>${esc(nameOf(a))}</a>`).join("")}</nav>
      <div class="album-grid">${items.map((x, i) => `<button type="button" data-i="${i}" style="--r:${x.wide ? (x.a.gallery ? "4/3" : "3/2") : "3/4"}"><img src="${photo(x.a, x.p, true)}" srcset="${photo(x.a, x.p, true)} 700w, ${photo(x.a, x.p)} 1400w" sizes="(min-width: 900px) 31vw, 46vw" loading="lazy" alt=""><span><b>${esc(nameOf(x.a))}</b> ${esc(x.text)}${sample(x.a) ? `. ${t("samplePhotos")}` : ""}</span></button>`).join("")}</div></article>`;
    const zoom = $("#zoom"), rtl = () => document.documentElement.dir === "rtl" ? -1 : 1;
    const show = i => {
      const x = items[i];
      zoom.innerHTML = `<img src="${photo(x.a, x.p)}" alt="${esc(x.text)}"><header><h2 id="zoom-t">${esc(nameOf(x.a))}, ${esc(x.text)} <bdi>${i + 1}/${items.length}</bdi></h2><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header>
        <button type="button" class="z prev" data-z="-1" aria-label="${t("prevPhoto")}">‹</button><button type="button" class="z next" data-z="1" aria-label="${t("nextPhoto")}">›</button><a class="btn visit-it" href="#/a/${x.a.id}">${t("open", { n: esc(nameOf(x.a)) })}</a>`;
      const move = by => show((i + by + items.length) % items.length);
      let x0 = null; zoom.onpointerdown = e => { x0 = e.clientX; };
      zoom.onclick = e => {
        const b = e.target.closest("[data-z]"), dx = x0 === null ? 0 : e.clientX - x0;
        if (e.target.closest("[data-close]")) { zoom.close(); return $(`[data-i="${i}"]`).focus(); }
        if (b) { move(+b.dataset.z); return $(`[data-z="${b.dataset.z}"]`, zoom).focus(); }
        if (Math.abs(dx) > 40) move((dx < 0 ? 1 : -1) * rtl());
      };
      zoom.onkeydown = e => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { e.preventDefault(); move(by * rtl()); $("[data-close]", zoom).focus(); } };
      if (!zoom.open) { zoom.showModal(); $("[data-close]", zoom).focus(); }
    };
    $$("[data-i]").forEach(b => { b.onclick = () => show(+b.dataset.i); });
  }
  function credits() {
    document.title = `${t("credits")}, ${brand()}`;
    $("#main").innerHTML = `<article class="flat album"><a class="under back" href="#/">${t("home")}</a><h1>${t("credits")}</h1><p class="lead">${t("creditsText")}</p>
      <dl class="credit-list">${CONFIG.credits.map(([name, ids]) => `<div><dt>${esc(pickLang(name))}</dt><dd>${ids.map(n => `<a class="under" target="_blank" rel="noopener" href="https://www.pexels.com/photo/${n}/">Pexels ${n}</a>`).join(" ")}</dd></div>`).join("")}</dl></article>`;
  }

  /* ---------- Navigation ---------- */
  function goTo(id, now) { if (id === "rooms") return home.jump?.(home.first); document.getElementById(id)?.scrollIntoView({ behavior: now || calm.matches ? "instant" : "smooth" }); }
  let page = "";
  function route(force) {
    const [, a, b] = location.hash.split("/"), top = () => { if (force !== true) { scrollTo({ top: 0, behavior: "instant" }); $("#main").focus({ preventScroll: true }); } };
    $$("dialog[open]").forEach(d => d.close());
    if (a === "a" && Store.apt(b)) {
      document.body.dataset.page = page = "flat"; $("#dock").hidden = false;
      apartment(Store.apt(b)); top(); return;
    }
    if (a === "galerie" || a === "credits") {
      leaveTour(); document.body.dataset.page = page = "album"; $("#dock").hidden = true;
      a === "galerie" ? gallery(b) : credits(); top(); return;
    }
    document.body.dataset.page = "home"; $("#dock").hidden = true;
    if (page !== "home" || force === true) { if (page && force !== true && !a) scrollTo({ top: 0, behavior: "instant" }); home(); }
    else if (!a) scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" });
    const jumped = page !== "home"; page = "home";
    if (a && force !== true) requestAnimationFrame(() => goTo(a, jumped));
  }
  addEventListener("hashchange", route);
  /* The owner closed a night or accepted a request in another tab: the site follows */
  addEventListener("storage", () => { if (!$("dialog[open]")) { Store.reload(); route(true); } });
  addEventListener("pageshow", e => { if (e.persisted) { Store.reload(); route(true); } });
  chrome(); route();
})();
