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
  const pickLang = list => list[LANGS.indexOf(lang)];
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  const t = (key, v = {}) => fill(pickLang(TEXT[key]), v);
  const many = (key, n) => fill(pickLang(TEXT[key])[Math.min(n, 2)], { n });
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
  const ORDER = [...APTS].sort((a, b) => !!b.real - !!a.real || [2, 1, 0, 5, 4, 3].indexOf(a.window) - [2, 1, 0, 5, 4, 3].indexOf(b.window));

  /* ---------- Search state, shared by the building, the list and the apartment page ---------- */
  const search = { mode: "short", from: null, to: null, months: 1, guests: 2 };
  const period = () => {
    if (search.from === null) return null;
    if (search.mode === "long") return { from: search.from, to: search.from + search.months * 30 };
    return search.to === null ? null : { from: search.from, to: search.to };
  };
  const fits = a => search.guests <= a.guests;
  const isLit = a => { const p = period(); return fits(a) && (!p || Store.isFree(a.id, p.from, p.to)); };

  /* ---------- Header and footer ---------- */
  function chrome() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $("[data-t=skip]").textContent = t("skip");
    $("#strip").hidden = !CONFIG.demo; $("#strip").textContent = t("proposal");
    const links = [["apts", "navApts"], ["prices", "navPrices"], ["area", "navArea"], ["faq", "navFaq"]].map(([id, k]) => `<a href="#/${id}">${t(k)}</a>`).join("") + `<button type="button" data-contact>${t("contact")}</button>`;
    $("#top").innerHTML = `
      <a class="logo" href="#/">${esc(brand())}</a>
      <nav class="links" aria-label="${t("menu")}">${links}</nav>
      <label class="lang"><span class="sr">${t("language")}</span><select id="lang">
        ${[["fr", "Français"], ["en", "English"], ["es", "Español"], ["ar", "العربية"]].map(([v, n]) => `<option value="${v}"${v === lang ? " selected" : ""}>${n}</option>`).join("")}
      </select></label>
      <button type="button" class="cta" id="cta">${t("book")}</button>
      <details class="menu"><summary>${t("menu")}</summary><nav>${links}</nav></details>`;
    $("#lang").onchange = e => {
      lang = e.target.value;
      try { localStorage.setItem("hellorabat-lang", lang); } catch { /* private mode: keep it for this visit only */ }
      chrome(); route(true); $("#lang").focus();
    };
    $("#cta").onclick = () => {
      if (page === "flat") { const b = $("#book"); b.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" }); return $("#ask, [data-cal]", b).focus({ preventScroll: true }); }
      scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }); $("#panel [data-cal]").click();
    };
    $(".menu nav").onclick = () => $(".menu").removeAttribute("open");
    $("#foot").innerHTML = `
      <p class="foot-name">${esc(brand())}</p>
      <p>${esc(pickLang(CONFIG.address))}</p>
      <nav>${links}<a href="proprietaire/">${t("owner")}</a></nav>
      ${CONFIG.demo ? `<p class="foot-note">${t("demoNote")}</p>` : ""}`;
  }

  /* ---------- Controls used on the building and in the booking box ---------- */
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

  /* ---------- Home ---------- */
  let dusk = false; // The evening falls once per visit
  function home() {
    document.title = `${brand()}, ${t("title", { city: pickLang(CONFIG.city) })}`;
    $("#main").innerHTML = `
      <section class="hero" aria-labelledby="sign">
        <div class="stage" id="stage">
          <img class="facade" src="images/facade.webp" srcset="images/facade-s.webp 1900w, images/facade.webp 3400w" sizes="(min-width: 1100px) 200vh, 200vw" width="3400" height="1718" alt="" fetchpriority="high">
          ${APTS.map(a => {
            const w = WINDOWS[a.window], css = r => `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`;
            const [fx, fy, fw, fh] = w.frame, [gx, gy, gw, gh] = w.glass;
            const inner = `left:${(gx - fx) / fw * 100}%;top:${(gy - fy) / fh * 100}%;width:${gw / fw * 100}%;height:${gh / fh * 100}%`;
            return `<a class="win ${a.window > 2 ? "low" : ""}" id="win-${a.id}" href="#/a/${a.id}" data-apt="${a.id}" style="${css(w.frame)}">
              <span class="lit" aria-hidden="true"><span class="glass" style="${inner}"><img src="${photo(a, "living", true)}" alt="" style="object-position:${a.focus}"></span><img class="frame" src="images/frame${a.window}.webp" alt=""></span>
              <span class="glow" aria-hidden="true"></span>
              <span class="plate"><b>${esc(nameOf(a))}</b><small></small></span></a>`;
          }).join("")}
          <img class="facade day" src="images/facade-day-s.webp" srcset="images/facade-day-s.webp 1500w, images/facade-day.webp 2600w" sizes="(min-width: 1100px) 200vh, 200vw" alt="">
        </div>
        <div class="intro">
          <h1 class="sign" id="sign"><span aria-hidden="true" dir="ltr">${CONFIG.brandLines.map(l => `<i>${esc(l)}</i>`).join("")}</span><span class="sr">${esc(document.title)}</span></h1>
          <p class="tagline">${t("tagline")}</p>
          <div class="panel" id="panel"></div>
        </div>
      </section>
      <section class="block" id="apts"><div class="head"><h2>${t("behind")}</h2><p id="state"></p></div><div id="floors"></div></section>
      <section class="block longer" id="prices">
        <div class="head"><h2>${t("longerTitle")}</h2><p>${t("longerText")}</p></div>
        <div class="longer-box">
          <label class="pick">${t("apartment")}<select id="l-apt">${APTS.map(a => `<option value="${a.id}">${esc(nameOf(a))}</option>`).join("")}</select></label>
          <div class="longer-out" aria-live="polite"></div>
          <label class="range">${t("stayLength")}<input type="range" id="l-n" min="2" max="90" value="10"></label>
          <div class="ticks" aria-hidden="true"><span style="--p:${5 / 88}">7</span><span style="--p:${26 / 88}">28</span><span style="--p:1">90</span></div>
        </div>
      </section>
      <section class="walk" id="area">
        <div class="walk-photos">${CONFIG.places.map((p, i) => `<img src="images/quartier/${p.photo}.webp" srcset="images/quartier/${p.photo}-s.webp 600w, images/quartier/${p.photo}.webp 1200w" sizes="(min-width: 900px) 50vw, 100vw" loading="lazy" alt="${esc(pickLang(p.name))}" data-i="${i}">`).join("")}</div>
        <div class="walk-text">
          <h2>${t("walkTitle")}</h2><p>${t("walkLabel")}</p>
          <ol>${CONFIG.places.map((p, i) => `<li><button type="button" data-i="${i}"><b>${esc(pickLang(p.name))}</b><span>${t("onFoot", { n: p.min })}</span><em>${esc(pickLang(p.text))}</em></button></li>`).join("")}</ol>
          <a class="under" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Hassan, Rabat")}">${t("map")}</a>
        </div>
      </section>
      <section class="block how"><h2>${t("howTitle")}</h2><ol>${pickLang(TEXT.how).map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ol></section>
      <section class="block faq" id="faq"><h2>${t("faqTitle")}</h2><div>${pickLang(TEXT.faq).map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
      <section class="end"><h2>${t("endTitle")}</h2><div><button type="button" class="btn" id="end-cta">${t("endCta")}</button><button type="button" class="btn ghost" data-contact>${t("contactTitle")}</button></div></section>`;

    const hero = $(".hero"), stage = $("#stage"), panel = $("#panel");
    const refresh = sel => {
      const list = APTS.filter(isLit), p = period();
      panel.innerHTML = `${controls("home", Math.max(...APTS.map(a => a.guests)))}<div class="panel-foot"><p role="status" class="${list.length ? "" : "none"}">${many("litN", list.length)}</p><button type="button" class="btn" id="see">${t("see")}</button></div>`;
      $("#see").onclick = () => goTo("apts");
      APTS.forEach(a => {
        const el = $(`#win-${a.id}`), on = isLit(a);
        el.classList.toggle("on", on);
        const small = $("small", el);
        small.innerHTML = on ? `${money(Store.price(a.id))}` : fits(a) ? t("taken") : t("tooSmall", { n: a.guests });
        el.setAttribute("aria-label", `${t("open", { n: nameOf(a) })}, ${small.textContent}`);
      });
      drawFloors(p); refocus(panel, sel);
    };
    wireControls(panel, null, refresh);
    refresh();

    /* Evening falls, then the free windows light up one after the other */
    if (dusk || calm.matches) hero.classList.add("dusk", "ready");
    else {
      const order = [4, 0, 5, 2, 3, 1];
      APTS.forEach(a => $(`#win-${a.id}`).style.setProperty("--wait", `${1500 + order[a.window] * 230}ms`));
      const start = () => { hero.classList.add("dusk"); dusk = true; setTimeout(() => { hero.classList.add("ready"); }, 3600); };
      const img = $(".facade", stage);
      Promise.race([img.decode?.().catch(() => {}), new Promise(r => setTimeout(r, 2500))]).then(() => setTimeout(start, 500));
    }
    /* The rooms move a little behind the glass, as they do in a real window */
    if (matchMedia("(hover: hover)").matches && !calm.matches) hero.onpointermove = e => {
      stage.style.setProperty("--mx", (e.clientX / innerWidth - .5).toFixed(3));
      stage.style.setProperty("--my", (e.clientY / innerHeight - .5).toFixed(3));
    };
    stage.onclick = e => {
      const w = e.target.closest(".win"); if (!w || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); stepIn(w);
    };

    /* Price by length */
    const longer = () => {
      const n = +$("#l-n").value, id = $("#l-apt").value, q = Store.quote(id, n), per = (q.base - q.discount) / n;
      $("#l-n").setAttribute("aria-valuetext", many("nights", n));
      $("#l-n").style.setProperty("--p", (n - 2) / 88);
      $(".longer-out").innerHTML = `<p class="big">${money(per)} <small>${t("perNight")}</small></p><p>${many("nights", n)}, ${money(q.base - q.discount)}${q.discount ? ` <s>${money(q.base)}</s>` : ""}</p>`;
    };
    $("#l-n").oninput = $("#l-apt").onchange = longer; longer();

    /* Walk */
    const show = i => {
      $$(".walk-photos img").forEach(x => { x.classList.toggle("on", +x.dataset.i === i); if (+x.dataset.i === i) x.loading = "eager"; });
      $$(".walk li button").forEach(x => { x.setAttribute("aria-pressed", +x.dataset.i === i); });
    };
    $$(".walk li button").forEach(b => { b.onclick = b.onfocus = () => show(+b.dataset.i); b.onpointerenter = e => { if (e.pointerType === "mouse") show(+b.dataset.i); }; });
    show(0);
    $("#end-cta").onclick = () => { scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }); $("[data-cal]", panel).focus({ preventScroll: true }); };
  }

  function drawFloors(p) {
    $("#state").innerHTML = p ? `${day(p.from)} – ${day(p.to)}, ${many("people", search.guests)}. <button type="button" class="under" data-dates>${t("change")}</button>` : `${t("allDates")} <button type="button" class="under" data-dates>${t("pick")}</button>`;
    $("[data-dates]").onclick = () => openCalendar(null, () => { home(); goTo("apts", true); });
    const card = a => {
      const on = isLit(a), n = p ? p.to - p.from : 0;
      let price = `${t("from")} <b>${money(Store.price(a.id))}</b> ${t("perNight")}`;
      let extra = "";
      if (p && on) price = `<b>${money(Store.quote(a.id, n).total)}</b> ${t("total")}`;
      else if (!fits(a)) price = t("tooSmall", { n: a.guests });
      else if (p && !on) {
        const next = Store.nextFree(a.id, p.from, n);
        price = next === null ? t("taken") : t("freeFrom", { d: day(next) });
        if (next !== null) extra = `<button type="button" class="under" data-use="${next}">${t("useDates")}</button>`;
      }
      return `<article class="apt ${on ? "on" : ""}${a.real ? " main" : ""}"><a href="#/a/${a.id}" aria-label="${t("open", { n: nameOf(a) })}">
        <span class="shots" style="--n:${a.rooms.length}">${a.rooms.map((r, i) => `<img src="${photo(a, r, true)}"${a.real ? ` srcset="${photo(a, r, true)} 600w, ${photo(a, r)} 1080w" sizes="(min-width: 900px) 62vw, 78vw"` : ""} loading="lazy" width="800" height="533" alt="${i ? "" : esc(`${nameOf(a)}, ${pickLang(TEXT.rooms[r])}`)}" class="${i ? "" : "on"}">`).join("")}<span class="room">${pickLang(TEXT.rooms[a.rooms[0]])}</span></span>
        <h4>${esc(nameOf(a))}${pickLang(a.meaning) ? `<small>${esc(pickLang(a.meaning))}</small>` : ""}</h4></a>
        <p class="facts">${esc(area(a))}. ${many("bedrooms", a.beds)}, ${many("people", a.guests)}${sizeOf(a)}${sample(a) ? `. ${t("samplePhotos")}` : ""}</p>
        <p class="price">${price}</p>${extra}</article>`;
    };
    $("#floors").innerHTML = `<div class="row">${ORDER.map(card).join("")}</div>`;
    $$("[data-use]").forEach(b => b.onclick = () => {
      const n = p.to - p.from; search.from = +b.dataset.use; if (search.mode === "short") search.to = search.from + n;
      home(); goTo("apts", true);
    });
    /* Moving the mouse across a photo walks through the rooms */
    $$(".shots").forEach(s => {
      const a = Store.apt(s.closest("a").getAttribute("href").split("/").pop()), imgs = $$("img", s);
      const at = i => { imgs.forEach((x, k) => x.classList.toggle("on", k === i)); $(".room", s).textContent = pickLang(TEXT.rooms[a.rooms[i]]); };
      s.onpointermove = e => { if (e.pointerType !== "mouse") return; const r = s.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width; if (document.documentElement.dir === "rtl") x = 1 - x; at(Math.max(0, Math.min(imgs.length - 1, Math.floor(x * imgs.length)))); };
      s.onpointerleave = () => at(0);
    });
  }

  /* Walk through the window: the building rushes towards you while the room opens to full screen */
  let moving = false;
  function stepIn(w) {
    if (moving) return;
    const id = w.dataset.apt, a = Store.apt(id);
    if (calm.matches || !w.animate) { location.hash = `#/a/${id}`; return; }
    moving = true;
    const stage = $("#stage"), portal = $("#portal"), g = $(".glass", w).getBoundingClientRect(), s = stage.getBoundingClientRect();
    const big = new Image(); big.src = photo(a, a.cover || "living"); big.alt = "";
    big.style.objectPosition = a.focus;
    portal.replaceChildren(big); portal.className = "open";
    const W = document.documentElement.clientWidth, H = innerHeight, ox = g.left + g.width / 2, oy = g.top + g.height / 2;
    const scale = Math.max(W / g.width, H / g.height), ease = "cubic-bezier(.6,0,.2,1)", ms = 1150;
    stage.style.transformOrigin = `${ox - s.left}px ${oy - s.top}px`;
    document.body.classList.add("diving");
    stage.animate([{ transform: "none" }, { transform: `translate(${W / 2 - ox}px,${H / 2 - oy}px) scale(${scale})` }], { duration: ms, easing: ease, fill: "forwards" });
    portal.animate([{ left: `${g.left}px`, top: `${g.top}px`, width: `${g.width}px`, height: `${g.height}px`, opacity: 0 }, { opacity: 1, offset: .55 }, { left: 0, top: 0, width: `${W}px`, height: `${H}px`, opacity: 1 }], { duration: ms, easing: ease, fill: "forwards" })
      .finished.catch(() => {}).then(() => {
        moving = false; document.body.classList.remove("diving"); location.hash = `#/a/${id}`;
        const end = () => portal.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: "forwards" }).finished.catch(() => {}).then(() => { portal.getAnimations().forEach(x => x.cancel()); portal.className = ""; portal.replaceChildren(); });
        setTimeout(end, 120);
      });
  }

  /* ---------- Apartment page ---------- */
  /* Real photos stand side by side at full height, uncropped. A wall switch changes the light where the client has both pictures. */
  const film = a => {
    const pic = (g, name, cls, i) => `<img class="${cls}" src="${photo(a, name)}" srcset="${photo(a, name, true)} ${g.wide ? 800 : 600}w, ${photo(a, name)} ${g.wide ? 1440 : 1080}w" sizes="${g.wide ? "(min-width: 900px) 56vw, 150vw" : "(min-width: 900px) 32vw, 84vw"}" width="${g.wide ? 1440 : 1080}" height="${g.wide ? 1080 : 1440}" alt="${cls === "by-night" ? "" : esc(`${nameOf(a)}, ${pickLang(g.label)}`)}"${i > 1 ? ' loading="lazy"' : ""}>`;
    return `<div class="film-box"><div class="film" tabindex="0" role="group" aria-label="${esc(nameOf(a))}">${a.gallery.map((g, i) => `<span class="${g.wide ? "wide" : ""}">${pic(g, g.photo, "by-day", i)}${g.night ? pic(g, g.night, "by-night", i) : ""}</span>`).join("")}</div>
      <div class="film-bar"><p aria-live="polite"></p>
        <div class="lamp" role="radiogroup" aria-label="${t("light")}">${["dayLight", "nightLight"].map((k, i) => `<label><input type="radio" name="lamp" value="${i}"${i ? "" : " checked"}><span>${t(k)}</span></label>`).join("")}</div>
        <div class="film-nav"><button type="button" data-by="-1" aria-label="${t("prevPhoto")}">‹</button><button type="button" data-by="1" aria-label="${t("nextPhoto")}">›</button></div></div></div>`;
  };
  function wireFilm(a) {
    const box = $(".film-box"), strip = $(".film", box), shots = $$("span", strip);
    let current = -1;
    const max = () => strip.scrollWidth - strip.clientWidth;
    /* Middle of a photo, measured from the side where reading starts */
    const middle = el => {
      const r = el.getBoundingClientRect(), s = strip.getBoundingClientRect(), x = r.left + r.width / 2;
      return (document.documentElement.dir === "rtl" ? s.right - x : x - s.left) + Math.abs(strip.scrollLeft);
    };
    const mark = i => {
      if (i === current) return; current = i;
      const g = a.gallery[i];
      $(".film-bar p", box).innerHTML = `<b>${pickLang(g.label)}</b> <bdi>${i + 1}/${shots.length}</bdi>`;
      $$(".r").forEach(x => { x.classList.toggle("here", x.dataset.room === g.room); x.setAttribute("aria-pressed", x.dataset.room === g.room); });
      $$("[data-by]", $(".film-nav", box)).forEach(b => { b.disabled = +b.dataset.by < 0 ? i === 0 : i === shots.length - 1; });
    };
    /* The reading point slides from the first edge to the last, so every photo gets its turn */
    const read = () => {
      const s = Math.abs(strip.scrollLeft), at = s + (max() > 0 ? s / max() : 0) * strip.clientWidth;
      const gaps = shots.map(el => Math.abs(middle(el) - at));
      mark(s < 4 ? 0 : gaps.indexOf(Math.min(...gaps)));
    };
    const go = (i, now) => {
      const s = i === 0 ? 0 : middle(shots[i]) * max() / strip.scrollWidth;
      strip.scrollTo({ left: document.documentElement.dir === "rtl" ? -s : s, behavior: now || calm.matches ? "auto" : "smooth" });
    };
    strip.addEventListener("scroll", read, { passive: true });
    $(".film-nav", box).onclick = e => { const b = e.target.closest("[data-by]"); if (b) go(Math.max(0, Math.min(shots.length - 1, current + +b.dataset.by))); };
    $(".lamp", box).onchange = e => {
      box.classList.toggle("night", e.target.value === "1");
      if (!a.gallery[current].night) go(0);
    };
    $$(".r").forEach(g => {
      const visit = () => go(a.gallery.findIndex(x => x.room === g.dataset.room));
      g.onclick = visit; g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); visit(); } };
    });
    /* Full screen, uncropped */
    const zoom = $("#zoom");
    const big = i => {
      const g = a.gallery[i], night = g.night && box.classList.contains("night");
      zoom.innerHTML = `<img src="${photo(a, night ? g.night : g.photo)}" alt="${esc(pickLang(g.label))}"><header><h2 id="zoom-t">${pickLang(g.label)} <bdi>${i + 1}/${shots.length}</bdi></h2><button type="button" class="x" data-close aria-label="${t("close")}">×</button></header>
        <button type="button" class="z prev" data-z="-1" aria-label="${t("prevPhoto")}">‹</button><button type="button" class="z next" data-z="1" aria-label="${t("nextPhoto")}">›</button>`;
      const move = by => { const n = (i + by + shots.length) % shots.length; big(n); go(n, true); };
      let x0 = null;
      zoom.onpointerdown = e => { x0 = e.clientX; };
      zoom.onclick = e => {
        const b = e.target.closest("[data-z]"), dx = x0 === null ? 0 : e.clientX - x0;
        if (e.target.closest("[data-close]")) return zoom.close();
        if (b) { const by = +b.dataset.z; move(by); return $(`[data-z="${by}"]`, zoom).focus(); }
        if (Math.abs(dx) > 40) move((dx < 0 ? 1 : -1) * (document.documentElement.dir === "rtl" ? -1 : 1));
      };
      zoom.onkeydown = e => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!by) return;
        e.preventDefault(); move(by * (document.documentElement.dir === "rtl" ? -1 : 1)); $("[data-close]", zoom).focus();
      };
      if (!zoom.open) { zoom.showModal(); $("[data-close]", zoom).focus(); }
    };
    shots.forEach((s, i) => { s.onclick = () => big(i); });
    strip.onkeydown = e => { if (e.key === "Enter") big(current); };
    mark(0);
  }
  function apartment(a) {
    document.title = `${nameOf(a)}, ${brand()} ${pickLang(CONFIG.city)}`;
    search.guests = Math.min(search.guests, a.guests);
    const label = r => pickLang(TEXT.rooms[r]);
    $("#main").innerHTML = `<article class="flat">
      <a class="under back" href="#/">${t("back")}</a>
      <div class="flat-head"><h1>${esc(nameOf(a))}</h1><p>${esc(area(a))}, ${esc(pickLang(CONFIG.city))}. ${many("bedrooms", a.beds)}, ${many("people", a.guests)}${sizeOf(a)}</p></div>
      <div class="visit">
        ${a.gallery ? film(a) : `<figure class="view">${a.rooms.map((r, i) => `<img src="${photo(a, r)}" srcset="${photo(a, r, true)} 800w, ${photo(a, r)} 1800w" sizes="(min-width: 1100px) 64vw, 100vw" width="1800" height="1200" alt="${esc(`${nameOf(a)}, ${label(r)}`)}" class="${i ? "" : "on"}" ${i ? 'loading="lazy"' : ""}>`).join("")}<figcaption aria-live="polite">${label(a.rooms[0])}</figcaption>${sample(a) ? `<span class="sample">${t("samplePhotos")}</span>` : ""}</figure>`}
        <div class="plan"><div><p class="lead">${esc(pickLang(a.text))}</p>${a.sleeps ? `<ul class="key-facts">${[a.sleeps, a.floor, a.address].map(x => `<li>${esc(pickLang(x))}</li>`).join("")}</ul>` : ""}</div><svg viewBox="-1 -1 102 66" role="group" aria-label="${t("planOf", { n: esc(nameOf(a)) })}">
          ${a.plan.map(([r, x, y, w, h]) => {
            const has = a.gallery ? a.gallery.some(g => g.room === r) : a.rooms.includes(r), words = label(r).split(" "), lines = w < 38 && words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [label(r)];
            return `<g ${has ? `class="r" data-room="${r}" role="button" tabindex="0" aria-label="${label(r)}"` : 'class="r-no"'}><rect x="${x}" y="${y}" width="${w}" height="${h}"/>${lines.map((l, i) => `<text x="${x + w / 2}" y="${y + h / 2 + 1.4 + (i - (lines.length - 1) / 2) * 4.6}">${l}</text>`).join("")}</g>`;
          }).join("")}</svg><p>${t(a.gallery ? "planRough" : "planHint")}</p></div>
      </div>
      <div class="flat-body">
        <div class="flat-text">
          <div class="lists"><div><h2>${t("included")}</h2><ul>${pickLang(a.included || TEXT.includedList).map(x => `<li>${x}</li>`).join("")}</ul></div><div><h2>${t("rules")}</h2><ul>${pickLang(a.rules || TEXT.rulesList).map(x => `<li>${x}</li>`).join("")}</ul></div></div>
          ${a.address ? `<section class="place"><h2>${t("whereTitle")}</h2><p class="address">${esc(pickLang(a.address))}</p>
            <iframe title="${t("map")}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(a.map)}&hl=${lang}&z=15&output=embed"></iframe>
            <a class="btn" target="_blank" rel="noopener" href="${a.mapLink}">${t("route")}</a>
            <ul>${[CONFIG.station, ...CONFIG.places].map(p => `<li><b>${esc(pickLang(p.name))}</b><span>${t("onFoot", { n: p.min })}</span></li>`).join("")}</ul><p class="fine">${t("aboutWalk")}</p></section>` : `<p class="where">${esc(area(a))}, ${esc(pickLang(CONFIG.city))}. <a class="under" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.map)}">${t("map")}</a></p>`}
        </div>
        <aside class="book" id="book"></aside>
      </div>
      <section class="others"><h2>${t("otherWindows")}</h2><nav>${[2, 1, 0, 5, 4, 3].map(w => APTS.find(x => x.window === w)).map(x => `<a href="#/a/${x.id}" class="mini${isLit(x) ? " on" : ""}"${x === a ? ' aria-current="page"' : ""}><span><img src="${photo(x, "living", true)}" alt="" style="object-position:${x.focus}"></span><b>${esc(nameOf(x))}</b></a>`).join("")}</nav></section>
    </article>`;

    if (a.gallery) wireFilm(a); else {
    const view = $(".view"), enter = r => {
      const i = a.rooms.indexOf(r);
      $$("img", view).forEach((x, k) => { if (k === i) x.loading = "eager"; x.classList.toggle("on", k === i); });
      $("figcaption", view).textContent = label(r);
      $$(".r").forEach(g => { g.classList.toggle("here", g.dataset.room === r); g.setAttribute("aria-pressed", g.dataset.room === r); });
    };
    let current = 0;
    $$(".r").forEach(g => {
      const go = () => { current = a.rooms.indexOf(g.dataset.room); enter(g.dataset.room); };
      g.onclick = go; g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
    });
    const step = by => { current = (current + by + a.rooms.length) % a.rooms.length; enter(a.rooms[current]); };
    let down = null;
    view.onpointerdown = e => { down = e.clientX; };
    view.onpointerup = e => { if (down === null) return; const dx = e.clientX - down; down = null; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); else step(1); };
    enter(a.rooms[0]);
    }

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
      book.innerHTML = controls("flat", a.guests) + body + (CONFIG.demo ? `<p class="fine">${t("samplePrice")}</p>` : "") + (a.airbnb ? `<a class="under" target="_blank" rel="noopener" href="${airbnb()}">${t("airbnb")}</a>` : "");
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
      <label>${t("phone")}<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" dir="ltr" aria-describedby="e2"></label><p class="err" id="e2" role="alert"></p>
      <label>${t("message")}<textarea name="note" rows="4" maxlength="800" aria-describedby="e3"></textarea></label><p class="err" id="e3" role="alert"></p>
      <button class="btn wide">${t("sendMsg")}</button></form>`;
    box.onclick = e => { if (e.target === box || e.target.closest("[data-close]")) box.close(); };
    $("form", box).onsubmit = e => {
      e.preventDefault();
      const f = e.target, name = f.name.value.trim(), phone = f.phone.value.trim(), note = f.note.value.trim();
      const bad = [[f.name, "#e1", name.length < 2, "errName"], [f.phone, "#e2", phone.replace(/\D/g, "").length < 8, "errPhone"], [f.note, "#e3", note.length < 3, "errMsg"]];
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

  /* ---------- Navigation ---------- */
  function goTo(id, now) { document.getElementById(id)?.scrollIntoView({ behavior: now || calm.matches ? "auto" : "smooth" }); }
  let page = "";
  function route(force) {
    const [, a, b] = location.hash.split("/");
    $$("dialog[open]").forEach(d => d.close());
    if (a === "a" && Store.apt(b)) {
      document.body.dataset.page = "flat"; page = "flat"; $("#dock").hidden = false;
      apartment(Store.apt(b)); if (force !== true) { scrollTo(0, 0); $("#main").focus({ preventScroll: true }); }
      return;
    }
    document.body.dataset.page = "home"; $("#dock").hidden = true;
    if (page !== "home" || force === true) { home(); if (page && force !== true && !a) scrollTo(0, 0); }
    else if (!a) scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" });
    const jumped = page !== "home"; page = "home";
    if (a && force !== true) requestAnimationFrame(() => goTo(a, jumped));
  }
  addEventListener("hashchange", route);
  /* The owner closed a night or accepted a request in another tab: the building follows */
  addEventListener("storage", () => { if (!$("dialog[open]")) { Store.reload(); route(true); } });
  addEventListener("pageshow", e => { if (e.persisted) { Store.reload(); route(true); } });
  chrome(); route();
})();
