/* Everything the visitor picks (services, barber, cut, time) lives in one state
   and ends up in one WhatsApp message. */
(function () {
  "use strict";
  var S = window.SHOP, $ = function (id) { return document.getElementById(id); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = { fr: {}, en: {
    skip: "Go to the prices", nP: "Prices", nB: "Barbers", nC: "Cuts", book: "Book",
    h1a: "The chair", h1b: "is free.", mid: "Take a seat.", midp: "Cuts, beards and hot towels, Tuesday to Sunday until 11 pm.", end: "Leave sharp.",
    chair: "Book my chair", prices: "See the prices", hint: "Scroll to sit down",
    hClub: "<span>Open when</span> <span class='hot'>the others close.</span>", sClub: "We cut after work, after the game, after dinner. Book in a minute, the shop confirms on WhatsApp.",
    hPrice: "<span>Prices in</span> <span>black and white.</span>", sPrice: "Tap a line and we stamp it. You can take more than one.", nextB: "Choose my barber", unit: "in dirhams", total: "Total",
    hBarb: "<span>You are in</span> <span>good hands.</span>", hCuts: "<span>Show us</span> <span>the cut.</span>", sCuts: "Tap a photo and your barber gets it with the booking.",
    hBook: "<span>Your chair,</span> <span class='hot'>your time.</span>", sBook: "This is the time you would like. The shop confirms it on WhatsApp.", demo: "Example site: shop, prices and team are invented.",
    bye: "<span>Walk in tired.</span> <span class='hot'>Walk out new.</span>", where: "Address", hours: "Hours", hoursv: "Tuesday to Sunday, 11 am to 11 pm<br>Closed on Monday",
    ex: "Example site", exv: "Shop, prices and team are invented, photos from Pexels.<br>Made by ilyas codes."
  } };
  var W = {
    fr: { title: "Damero, barbier ouvert tard", cur: "DH", take: "Je veux celle-ci", taken: "C’est noté", own: "Une autre idée ?", ownPick: "J’apporte ma photo", photo: "Ma photo",
      any: "Peu importe, le premier libre", anyS: "Premier libre", cut: "Coupe", barber: "Coiffeur", when: "Rendez-vous", serv: "Prestations", closed: "Fermé", today: "Aujourd’hui", tomorrow: "Demain",
      steps: ["Prestation", "Coiffeur", "Heure", "Envoi"], cont: "Continuer", back: "Retour", send: "Envoyer sur WhatsApp", need: "Choisissez au moins une prestation.", needT: "Choisissez une heure.",
      sent: "Message prêt. Appuyez sur Envoyer dans WhatsApp.", blocked: "WhatsApp ne s’est pas ouvert. Ouvrir le message", noSlots: "Plus de place ce jour-là pour cette durée. Essayez le lendemain.",
      openTill: "Ouvert, jusqu’à ", opens: "Fermé, ouvre à ", opensOn: "Fermé, ouvre ", at: " à ", am: "Journée", noon: "Après-midi", pm: "Soirée", next: "Prochaine heure", takeIt: "Je la prends",
      with_: function (n) { return "Réserver avec " + n; }, sel: function (n) { return n + " vous attend"; }, nothing: "Rien de tamponné pour l’instant.", prev: "Coiffeur précédent", nxt: "Coiffeur suivant",
      pick: "Choisir l’heure", done: "Envoyer", swap: function (a, b) { return b + " remplace " + a + "."; }, tape: ["Coupe", "Dégradé", "Barbe", "Serviette chaude", "Rasage"], tape2: ["Ouvert jusqu’à 23 h", "Du mardi au dimanche", "Réservez sur WhatsApp"],
      hi: "Bonjour Damero, je voudrais réserver :", byeMsg: "Merci de me confirmer l’heure." },
    en: { title: "Damero, barber open late", cur: "DH", take: "I want this one", taken: "Noted", own: "Something else?", ownPick: "I’ll bring my photo", photo: "My photo",
      any: "Any barber, first one free", anyS: "First one free", cut: "Cut", barber: "Barber", when: "Appointment", serv: "Services", closed: "Closed", today: "Today", tomorrow: "Tomorrow",
      steps: ["Service", "Barber", "Time", "Send"], cont: "Continue", back: "Back", send: "Send on WhatsApp", need: "Choose at least one service.", needT: "Choose a time.",
      sent: "Message ready. Press Send in WhatsApp.", blocked: "WhatsApp did not open. Open the message", noSlots: "No room left that day for this length. Try the next day.",
      openTill: "Open until ", opens: "Closed, opens at ", opensOn: "Closed, opens ", at: " at ", am: "Daytime", noon: "Afternoon", pm: "Evening", next: "Next time", takeIt: "I’ll take it",
      with_: function (n) { return "Book with " + n; }, sel: function (n) { return n + " is expecting you"; }, nothing: "Nothing stamped yet.", prev: "Previous barber", nxt: "Next barber",
      pick: "Choose a time", done: "Send", swap: function (a, b) { return b + " replaces " + a + "."; }, tape: ["Cuts", "Fades", "Beards", "Hot towel", "Shaves"], tape2: ["Open until 11 pm", "Tuesday to Sunday", "Book on WhatsApp"],
      hi: "Hello Damero, I would like to book:", byeMsg: "Please confirm the time." }
  };
  var lang = "fr", st = { serv: [], cut: null, barber: null, day: null, time: null }, step = 0, msg = "", link = "", cur = 0;
  try { if (localStorage.getItem("damero-lang") === "en") lang = "en"; } catch (e) {}
  if (/[?&]lang=en/.test(location.search)) lang = "en";
  document.querySelectorAll("[data-t]").forEach(function (el) { T.fr[el.dataset.t] = el.innerHTML; });
  function w(k) { return W[lang][k]; }
  function by(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function hour(min) {
    var h = Math.floor(min / 60), m = min % 60, mm = (m < 10 ? "0" : "") + m;
    return lang === "fr" ? h + "\u00a0h" + (m ? "\u00a0" + mm : "") : (h % 12 || 12) + (m ? ":" + mm : "") + (h < 12 ? "\u00a0am" : "\u00a0pm");
  }
  function lasts(m) { var h = Math.floor(m / 60), r = m % 60; return !h ? m + " min" : h + " h" + (r ? " " + (r < 10 ? "0" : "") + r : ""); }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* Salon time, wherever the visitor is. */
  function now() {
    var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: S.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { date: new Date(Date.UTC(p.year, p.month - 1, p.day)), min: p.hour * 60 + p.minute };
  }
  function addDays(d, n) { return new Date(d.getTime() + n * 864e5); }
  function isClosed(d) { return S.closedDays.indexOf(d.getUTCDay()) > -1; }
  function fmt(d, o) { o.timeZone = "UTC"; return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", o).format(d); }
  function dayName(d) {
    var k = Math.round((d - now().date) / 864e5);
    return k === 0 ? w("today") : k === 1 ? w("tomorrow") : fmt(d, { weekday: "long", day: "numeric", month: "long" });
  }
  function minutes() { return st.serv.reduce(function (a, id) { return a + by(S.services, id).min; }, 0); }
  function price() { return st.serv.reduce(function (a, id) { return a + by(S.services, id).price; }, 0); }
  function free(d) {
    var n = now(), out = [], len = Math.max(minutes(), S.slotMinutes), today = +d === +n.date;
    if (isClosed(d)) return out;
    for (var m = S.open * 60; m + len <= S.close * 60; m += S.slotMinutes) if (!today || m > n.min + 15) out.push(m);
    return out;
  }


  /* Split-flap digits */
  var CH = "0123456789";
  function face(c, ch) { c.dataset.c = ch; }
  function cell(ch) {
    var f = mk("span", "fl"); ["u", "d", "fu", "fd"].forEach(function (k) { var i = mk("i", k); face(i, ch); f.appendChild(i); });
    f.v = ch; return f;
  }
  function turn(f, to) {
    if (f.v === to && !f.q) return; f.q = to; if (calm) { f.v = to; f.q = 0; [].forEach.call(f.children, function (i) { face(i, to); }); return; }
    if (f.busy) return; f.busy = 1; var n = 2 + Math.floor(Math.random() * 3);
    (function go() {
      if (f.v === f.q && n <= 0) { f.busy = 0; f.q = 0; return; }
      var nx = n-- > 0 && /[0-9 ]/.test(f.q) ? CH[(CH.indexOf(f.v) + 1 + 10) % 10] : f.q, k = f.children, old = f.v; f.v = nx;
      face(k[0], nx); face(k[1], old); face(k[2], old); face(k[3], nx); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go");
      setTimeout(function () { face(k[1], nx); face(k[2], nx); f.classList.remove("go"); go(); }, 135);
    })();
  }
  function flaps(box, str) {
    if (box.children.length !== str.length || box.dataset.k !== str.replace(/[0-9 ]/g, "0")) {
      box.innerHTML = ""; box.dataset.k = str.replace(/[0-9 ]/g, "0");
      str.split("").forEach(function (c) { if (c === ":") box.appendChild(mk("span", "fl colon", ":")); else if (c === "_") box.appendChild(mk("span", "fl word-gap")); else box.appendChild(cell(/[0-9]/.test(c) ? "0" : c)); });
    }
    str.split("").forEach(function (c, i) { if (c !== ":" && c !== "_") turn(box.children[i], c); });
    box.setAttribute("role", "img"); box.setAttribute("aria-label", str.replace("_", " ").replace(/^0+(?=\d\d* )/, ""));
  }

  function firstFree() { var d = now().date, l; for (var i = 0; i < 9; i++) { l = free(addDays(d, i)); if (l.length) return { day: addDays(d, i), time: l[0] }; } }
  function drawBoard() {
    var n = now(), open = !isClosed(n.date) && n.min >= S.open * 60 && n.min < S.close * 60, txt, two = function (x) { return (x < 10 ? "0" : "") + x; };
    if (open) txt = w("openTill") + hour(S.close * 60);
    else if (!isClosed(n.date) && n.min < S.open * 60) txt = w("opens") + hour(S.open * 60);
    else { var d = addDays(n.date, 1), k = 1; while (isClosed(d)) { d = addDays(d, 1); k++; } txt = w("opensOn") + (k === 1 ? w("tomorrow").toLowerCase() : fmt(d, { weekday: "long" })) + w("at") + hour(S.open * 60); }
    $("state").textContent = txt; $("state").classList.toggle("on", open);
    if (seenBoard) flaps($("clock"), two(Math.floor(n.min / 60)) + ":" + two(n.min % 60)); else flaps($("clock"), "00:00");
    var ul = $("week"), back = (n.date.getUTCDay() + 6) % 7; ul.innerHTML = "";
    for (var i = 0; i < 7; i++) { var x = addDays(n.date, i - back), shut = isClosed(x); ul.appendChild(mk("li", (shut ? "shut" : "") + (+x === +n.date ? " now" : ""), fmt(x, { weekday: "short" }).replace(".", "") + "<small>" + (shut ? w("closed") : lang === "fr" ? S.open + " à " + S.close : S.open + " to " + S.close) + "</small>")); }
    var f = firstFree(); $("next").innerHTML = "<b>" + dayName(f.day) + ", " + hour(f.time) + "</b><span>" + w("takeIt") + "</span>"; $("next").setAttribute("aria-label", w("next") + ", " + dayName(f.day) + ", " + hour(f.time) + ". " + w("takeIt"));
    $("next").onclick = function () { st.day = f.day; st.time = f.time; step = st.serv.length ? (st.barber ? 3 : 1) : 0; paint(); go("reserver"); };
  }
  var seenBoard = false;

  var STAMP = '<svg class="stamp" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="46" stroke-width="4.5"/><circle cx="50" cy="50" r="38" stroke-width="1.6"/></g><g fill="currentColor"><text x="50" y="61" text-anchor="middle" font-family="Display,Impact,sans-serif" font-weight="900" font-size="33" textLength="66" lengthAdjust="spacingAndGlyphs">DAMERO</text><path d="M35 24h6v6h-6zM47 24h6v6h-6zM59 24h6v6h-6zM41 30h6v6h-6zM53 30h6v6h-6zM35 70h6v6h-6zM47 70h6v6h-6zM59 70h6v6h-6zM41 76h6v5h-6zM53 76h6v5h-6z"/></g></svg>';
  var CK = '<svg viewBox="0 0 24 24"><path d="M0 0h8v8H0zM16 0h8v8h-8zM8 8h8v8H8zM0 16h8v8H0zM16 16h8v8h-8z"/></svg>';

  function build() {
    var menu = $("menu"); menu.innerHTML = "";
    S.services.forEach(function (s, i) {
      var li = mk("li"), b = mk("button", "tl", "<span><b>" + s[lang][0] + "</b><small>" + s[lang][1] + "</small></span><em>" + s.price + "</em>" + STAMP);
      b.type = "button"; b.dataset.id = s.id; b.style.setProperty("--r", [-14, 9, -7, 16, -20, 6, -11][i % 7] + "deg"); b.onclick = function () { pick(s.id); }; li.appendChild(b); menu.appendChild(li);
    });
    var flow = $("flow"); flow.innerHTML = "";
    S.barbers.forEach(function (p, i) {
      var c = mk("div", "who", '<img src="images/' + p.id + '.webp?v=2" alt="' + p.name + '" width="760" height="1080" loading="lazy" draggable="false"><div><b>' + p.name + "</b><span>" + p[lang] + '</span><button type="button" class="btn big"></button></div>');
      c.dataset.id = p.id; c.querySelector("button").onclick = function (e) { e.stopPropagation(); if (i !== cur || moved) return; st.barber = st.barber === p.id ? null : p.id; paint(); };
      c.onclick = function () { if (!moved && i !== cur) { cur = i; spin(0); } }; flow.appendChild(c);
    });
    $("prev").setAttribute("aria-label", w("prev")); $("nxt").setAttribute("aria-label", w("nxt"));
    $("any").textContent = w("any"); $("any").onclick = function () { st.barber = st.barber === "any" ? null : "any"; paint(); }; spin(0);

    var box = $("bento"); box.innerHTML = "";
    ["c1", "g1", "c3", "c2", "c4", "g2", "g3", "own"].forEach(function (id) {
      var c = by(S.cuts, id), t;
      if (id === "own") t = mk("button", "tile own", "<p>" + w("own") + "<i></i></p>");
      else if (c) t = mk("button", "tile " + id, '<img src="images/' + id + '.webp?v=2" alt="" loading="lazy"><p>' + c[lang] + "<i></i></p>");
      else { t = mk("div", "tile " + id, '<img src="images/' + id + '.webp?v=2" alt="" loading="lazy">'); box.appendChild(t); return; }
      t.type = "button"; t.dataset.id = id; t.onclick = function () { st.cut = st.cut === id ? null : id; paint(); }; box.appendChild(t);
    });
    [["tape1", "tape"], ["tape2", "tape2"]].forEach(function (x) { var h = w(x[1]).map(function (s) { return "<span>" + s + "</span>" + CK; }).join(""), n = x[1] === "tape" ? 6 : 8, s = ""; while (n--) s += h; $(x[0]).innerHTML = s; });
  }

  /* Barbers, turning in depth. Drag, arrows or tap. */
  var moved = false;
  function spin(off) {
    var c = $("flow").children, n = c.length, wide = c[0].offsetWidth || 300, room = innerWidth;
    for (var i = 0; i < n; i++) {
      var d = ((i - cur + off) % n + n) % n; if (d > n / 2) d -= n;
      var a = Math.abs(d), s = d < 0 ? -1 : 1, m = Math.min(a, 1), gap = Math.min(wide * .80, room * .40);
      c[i].style.setProperty("--x", (s * (m * gap + Math.max(0, a - 1) * gap * .72)) + "px");
      c[i].style.setProperty("--z", (-m * 210 - Math.max(0, a - 1) * 190) + "px"); c[i].style.setProperty("--a", (-s * m * 34) + "deg");
      c[i].style.zIndex = 10 - Math.round(a * 2); c[i].style.opacity = a > 1.6 ? .55 : 1;
      var on = a < .5; c[i].classList.toggle("on", on); c[i].querySelector("button").tabIndex = on ? 0 : -1; c[i].querySelector("button").setAttribute("aria-hidden", !on);
    }
  }
  function shift(k) { var n = S.barbers.length; cur = ((cur + k) % n + n) % n; spin(0); }
  $("prev").onclick = function () { shift(-1); }; $("nxt").onclick = function () { shift(1); };
  (function () {
    var f = $("flow"), x0 = null, dx = 0;
    f.addEventListener("pointerdown", function (e) { if (e.button) return; x0 = e.clientX; dx = 0; moved = false; });
    addEventListener("pointermove", function (e) { if (x0 == null) return; dx = e.clientX - x0; if (Math.abs(dx) > 8) { moved = true; f.classList.add("drag"); spin(dx / (f.children[0].offsetWidth * .9)); } });
    function up() { if (x0 == null) return; x0 = null; f.classList.remove("drag"); if (moved) { var k = Math.round(-dx / (f.children[0].offsetWidth * .55)); shift(Math.max(-1, Math.min(1, k))); setTimeout(function () { moved = false; }, 30); } }
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
  })();

  function pick(id) {
    var s = by(S.services, id), i = st.serv.indexOf(id); msg = "";
    if (i > -1) st.serv.splice(i, 1);
    else {
      var out = st.serv.filter(function (o) { return by(S.services, o).uses.some(function (u) { return s.uses.indexOf(u) > -1; }); });
      if (out.length) msg = w("swap")(out.map(function (o) { return by(S.services, o)[lang][0]; }).join(" + "), s[lang][0]);
      st.serv = st.serv.filter(function (o) { return out.indexOf(o) < 0; }).concat(id);
      var p = document.querySelector(".paper"); p.classList.remove("thud"); void p.offsetWidth; p.classList.add("thud");
    }
    if (st.time != null && st.day && free(st.day).indexOf(st.time) < 0) st.time = null;
    paint(true);
  }
  function names() { return st.serv.map(function (id) { return by(S.services, id)[lang][0]; }); }
  function cutName() { return st.cut === "own" ? w("photo") : by(S.cuts, st.cut)[lang]; }
  function barberName() { return !st.barber || st.barber === "any" ? w("anyS") : by(S.barbers, st.barber).name; }

  /* Booking desk */
  function row(html, on, fn) { var b = mk("button", "row", html); b.type = "button"; b.setAttribute("aria-pressed", !!on); b.onclick = fn; return b; }
  function drawDesk(top) {
    var ol = $("steps"), body = $("body"), y = body.scrollTop; ol.innerHTML = "";
    var can = [true, !!st.serv.length, !!st.serv.length, !!st.serv.length && st.time != null];
    if (!can[step]) step = st.serv.length ? 2 : 0;
    var done = [!!st.serv.length, !!st.barber, st.time != null, false];
    w("steps").forEach(function (n, i) { var li = mk("li"), b = mk("button", done[i] ? "done" : "", n); b.type = "button"; b.disabled = !can[i]; if (i === step) b.setAttribute("aria-current", "step"); b.onclick = function () { to(i); }; li.appendChild(b); ol.appendChild(li); });
    body.innerHTML = "";
    if (step === 0) S.services.forEach(function (s) { body.appendChild(row("<b>" + s[lang][0] + "</b><span>" + lasts(s.min) + ", " + s.price + " " + w("cur") + "</span><i></i>", st.serv.indexOf(s.id) > -1, function () { pick(s.id); })); });
    if (step === 1) {
      body.appendChild(row("<b>" + w("anyS") + "</b><i></i>", st.barber === "any", function () { st.barber = "any"; paint(); }));
      S.barbers.forEach(function (p) { body.appendChild(row('<img src="images/' + p.id + '.webp?v=2" alt="" width="46" height="56"><b>' + p.name + "</b><span>" + p[lang] + "</span><i></i>", st.barber === p.id, function () { st.barber = p.id; paint(); })); });
    }
    if (step === 2) drawWhen(body);
    if (step === 3) {
      var h = '<dl class="recap">', r = function (a, b, c) { return '<div class="' + (c || "") + '"><dt>' + a + "</dt><dd>" + b + "</dd></div>"; };
      h += r(w("serv"), names().join("<br>")) + r(w("barber"), barberName()) + (st.cut ? r(w("cut"), cutName()) : "") + r(w("when"), dayName(st.day) + "<br>" + hour(st.time)) + r("Total", price() + " " + w("cur"), "tt") + "</dl>"; body.innerHTML = h;
    }
    body.scrollTop = top ? 0 : y;
    $("back").textContent = w("back"); $("back").style.visibility = step ? "visible" : "hidden";
    var g = $("go"), ok = step === 0 ? !!st.serv.length : step === 2 ? st.time != null : true;
    g.textContent = step === 3 ? w("send") : w("cont"); g.classList.toggle("wa", step === 3); g.setAttribute("aria-disabled", !ok);
    if (link) $("msg").innerHTML = link; else $("msg").textContent = msg;
  }
  function to(i) { step = i; msg = ""; link = ""; drawDesk(true); $("body").focus({ preventScroll: true }); }
  $("back").onclick = function () { to(Math.max(0, step - 1)); };
  $("go").onclick = function () {
    if (step === 0 && !st.serv.length) { msg = w("need"); return drawDesk(); }
    if (step === 2 && st.time == null) { msg = w("needT"); return drawDesk(); }
    if (step < 3) return to(step + 1);
    if (free(st.day).indexOf(st.time) < 0) { st.time = null; paint(); return to(2); }
    var url = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(message()), win = window.open(url, "_blank"); if (win) win.opener = null;
    if (win) { msg = w("sent"); link = ""; } else link = '<a target="_blank" rel="noopener" href="' + url + '">' + w("blocked") + "</a>";
    drawDesk();
  };
  function drawWhen(root) {
    var n = now(), box = mk("div", "days"); root.appendChild(box);
    if (!st.day || st.day < n.date) st.day = n.date;
    if (!free(st.day).length && st.time == null) { var g = 0; while (!free(st.day).length && g++ < 9) st.day = addDays(st.day, 1); }
    for (var i = 0; i < 7; i++) (function (d, i) {
      var b = mk("button", "day", (i === 0 && lang === "en" ? "Today" : fmt(d, { weekday: "short" }).replace(".", "")) + '<b class="dnum">' + d.getUTCDate() + "</b>" + (isClosed(d) ? w("closed") : fmt(d, { month: "short" }).replace(".", "")));
      b.type = "button"; b.disabled = !free(d).length; b.setAttribute("aria-pressed", +d === +st.day);
      b.onclick = function () { var x = box.scrollLeft; st.day = d; if (free(d).indexOf(st.time) < 0) st.time = null; paint(); var nb = $("body").querySelector(".days"); nb.scrollLeft = x; nb.children[i].focus({ preventScroll: true }); };
      box.appendChild(b);
    })(addDays(n.date, i), i);
    var list = free(st.day); if (!list.length) { root.appendChild(mk("p", "sub", w("noSlots"))); return; }
    [["am", 0, 840], ["noon", 840, 1080], ["pm", 1080, 1440]].forEach(function (g) {
      var part = list.filter(function (m) { return m >= g[1] && m < g[2]; }); if (!part.length) return;
      var p = mk("div", "part", "<h3>" + w(g[0]) + "</h3>"), r = mk("div", "times");
      part.forEach(function (m) { var b = mk("button", "time", hour(m)); b.type = "button"; b.dataset.m = m; b.setAttribute("aria-pressed", m === st.time); b.onclick = function () { st.time = m; paint(); var f = document.querySelector('.time[data-m="' + m + '"]'); if (f) f.focus({ preventScroll: true }); }; r.appendChild(b); });
      p.appendChild(r); root.appendChild(p);
    });
  }

  function paint(keep) {
    if (!keep) msg = ""; link = "";
    document.querySelectorAll(".tl").forEach(function (b) { b.setAttribute("aria-pressed", st.serv.indexOf(b.dataset.id) > -1); });
    document.querySelectorAll(".who").forEach(function (c) { var p = by(S.barbers, c.dataset.id), on = st.barber === p.id; c.dataset.sel = on; c.querySelector("button").textContent = on ? w("sel")(p.name) : w("with_")(p.name); c.querySelector("button").setAttribute("aria-pressed", on); });
    $("any").setAttribute("aria-pressed", st.barber === "any");
    document.querySelectorAll("button.tile").forEach(function (b) { var on = b.dataset.id === st.cut; b.setAttribute("aria-pressed", on); b.querySelector("i").textContent = on ? w("taken") : b.dataset.id === "own" ? w("ownPick") : w("take"); });
    var n = st.serv.length, tot = String(price());
    flaps($("total"), ("000" + tot).slice(-3) + "_" + w("cur")); $("ptotal").textContent = tot;
    $("sumText").innerHTML = n ? "<b>" + names().join(" + ") + "</b><br>" + (msg || lasts(minutes())) : w("nothing");
    $("pillT").textContent = tot + " " + w("cur") + (st.time != null ? ", " + hour(st.time) : ""); $("pillN").textContent = names().join(" + ");
    $("pillB").textContent = st.time == null ? w("pick") : w("done"); pill(); drawDesk();
  }
  $("pillB").onclick = function () { step = st.time == null ? 2 : 3; drawDesk(true); };
  var inBook = false; function pill() { $("pill").classList.toggle("show", !!st.serv.length && !inBook); }

  function message() {
    var l = [w("hi")];
    st.serv.forEach(function (id) { var s = by(S.services, id); l.push("- " + s[lang][0] + " (" + s.price + " " + w("cur") + ")"); });
    if (st.cut) l.push(w("cut") + " : " + cutName());
    l.push(w("barber") + " : " + (st.barber ? barberName() : w("anyS")));
    l.push(w("when") + " : " + fmt(st.day, { weekday: "long", day: "numeric", month: "long" }) + ", " + hour(st.time));
    l.push("Total : " + price() + " " + w("cur") + ", " + lasts(minutes()), w("byeMsg"));
    var t = l.join("\n").replace(/\u00a0/g, " "); return lang === "en" ? t.replace(/ : /g, ": ") : t;
  }
  function go(id) { $(id).scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }

  /* Scroll: panels stack, headings get their clean pass, tapes run */
  var cards = [].slice.call(document.querySelectorAll(".card")), heads, ti = 0, ly = 0, sw = 0, lamp = document.querySelector(".hang img");
  function measure() {
    cards.forEach(function (c) { c.style.top = Math.min(0, innerHeight - c.offsetHeight) + "px"; });
    var wd = $("word"); wd.style.fontSize = "100px"; var r = document.createRange(); r.selectNodeContents(wd); var k = r.getBoundingClientRect().width; wd.style.fontSize = (wd.clientWidth / k * 100 * .995) + "px"; spin(0); tick();
  }
  function tick() {
    ti = 0; var vh = innerHeight, y = scrollY;
    if (!calm) {
      heads.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top > vh * 1.2 || r.bottom < -200) return; s.style.setProperty("--p", Math.max(0, Math.min(1, (vh * .94 - r.top) / (vh * .36))).toFixed(3)); });
      cards.forEach(function (c, i) { var n = cards[i + 1]; if (!n) return; var t = n.getBoundingClientRect().top, q = Math.max(0, Math.min(1, 1 - t / vh)); c.style.setProperty("--shade", (q * .72).toFixed(3)); c.style.transform = q > 0 && q < 1 ? "scale(" + (1 - q * .05).toFixed(4) + ")" : ""; c.style.transformOrigin = "50% 100%"; });
      var tp = $("tape1").parentNode.parentNode.getBoundingClientRect().top;
      if (tp < vh * 1.3 && tp > -400) { $("tape1").style.transform = "translate3d(" + (-600 + tp * .7) + "px,0,0)"; $("tape2").style.transform = "translate3d(" + (-900 - tp * .7) + "px,0,0)"; }
      sw += (Math.max(-9, Math.min(9, (y - ly) * .12)) - sw) * .2; ly = y; lamp.style.setProperty("--sw", sw.toFixed(2) + "deg"); if (Math.abs(sw) > .05) ask();
    }
  }
  function ask() { if (!ti) ti = requestAnimationFrame(tick); }
  addEventListener("scroll", ask, { passive: true }); var rw = 0; addEventListener("resize", function () { if (innerWidth !== rw || innerWidth > 900) { rw = innerWidth; measure(); } });
  if ("ResizeObserver" in window) { var ro = new ResizeObserver(function () { cards.forEach(function (c) { c.style.top = Math.min(0, innerHeight - c.offsetHeight) + "px"; }); }); cards.forEach(function (c) { ro.observe(c); }); }
  new IntersectionObserver(function (es) { if (es[0].isIntersecting && !seenBoard) { seenBoard = true; drawBoard(); } }, { threshold: .4 }).observe($("board"));
  new IntersectionObserver(function (es) { inBook = es[0].isIntersecting || es[0].boundingClientRect.top < 0; pill(); }, { rootMargin: "0px 0px -35% 0px" }).observe(document.querySelector(".booking"));
  var lit = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("lit", e.isIntersecting); }); }, { rootMargin: "-38% 0px -38% 0px" });
  if (matchMedia("(hover: hover)").matches && !calm) $("sheet").addEventListener("pointermove", function (e) { var r = this.getBoundingClientRect(), p = this.querySelector(".paper"); p.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 9 + "deg"); p.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 6 + "deg"); });

  function speak() {
    document.documentElement.lang = lang; document.title = w("title"); msg = "";
    document.querySelectorAll("[data-t]").forEach(function (el) { el.innerHTML = T[lang][el.dataset.t]; });
    heads = [].slice.call(document.querySelectorAll(".cutin span"));
    var b = $("lang"); b.textContent = lang === "fr" ? "English" : "Français"; b.lang = lang === "fr" ? "en" : "fr"; b.setAttribute("aria-label", lang === "fr" ? "Read this page in English" : "Lire cette page en français");
    $("addr").textContent = S.address[lang]; build(); drawBoard(); paint(); if (matchMedia("(hover: none)").matches) document.querySelectorAll(".tile").forEach(function (t) { lit.observe(t); }); measure();
  }
  $("lang").onclick = function () { lang = lang === "fr" ? "en" : "fr"; try { localStorage.setItem("damero-lang", lang); } catch (e) {} speak(); };
  setInterval(drawBoard, 15e3);
  speak(); if (document.fonts) document.fonts.ready.then(measure); addEventListener("load", measure);
})();
