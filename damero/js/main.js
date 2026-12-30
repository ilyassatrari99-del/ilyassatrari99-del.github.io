/* The ticket: services, cut, barber, day and hour end up on one receipt,
   which is then sent on WhatsApp. */
(function () {
  "use strict";
  var S = window.SHOP, $ = function (id) { return document.getElementById(id); };
  var T = {
    fr: {}, // filled from the page itself
    en: {
      skip: "Go to the services", book: "Book", h1: "Barber, open late.",
      lead: "Cuts, beards and hot towels, Tuesday to Sunday until 11 pm.",
      make: "Start my ticket", end: "Clean to the last millimetre.", prices: "See the prices", hint: "Scroll to step inside",
      hServ: "What are we doing today?", sServ: "Tap a line and it prints on your ticket.",
      hCuts: "Show us the cut.", sCuts: "Pick a photo and it goes on your ticket.",
      hBarb: "Which mirror?", sBarb: "Four barbers, one mirror each. Light the one you want.",
      hWhen: "Which day, what time?", sWhen: "This is the time you would like, the shop confirms it on WhatsApp.",
      total: "Total", bye: "Your chair is free.", where: "Address", hours: "Hours", hoursv: "Tuesday to Sunday, 11 am to 11 pm<br>Closed on Monday",
      demo: "Example site", demov: "Shop, prices and team are invented, photos from Pexels.<br>Made by ilyas codes."
    }
  };
  var W = {
    fr: { title: "Damero, barbier ouvert tard", cur: "DH", empty: "Votre ticket est vide", take: "Je veux celle-ci", taken: "Sur le ticket", own: "Une autre idée ?", ownSub: "Envoyez votre photo avec le message.", ownPick: "J’apporte ma photo",
      any: "Peu importe, le premier libre", cut: "Coupe", barber: "Coiffeur", when: "Rendez-vous", anyS: "Premier libre", photo: "Ma photo", closed: "Fermé", today: "Aujourd’hui", tomorrow: "Demain",
      send: "Envoyer sur WhatsApp", nServ: "Choisir une prestation", nWhen: "Choisir l’heure", view: "Voir le ticket", hide: "Fermer le ticket", remove: "Retirer",
      note: "WhatsApp s’ouvre avec le message déjà écrit.", sent: "Ticket prêt. Appuyez sur Envoyer dans WhatsApp.", blocked: "WhatsApp ne s’est pas ouvert. Ouvrir le message", noSlots: "Plus de place ce jour-là pour cette durée. Essayez le lendemain.",
      openTill: "Ouvert jusqu’à ", opens: "Ouvre à ", opensOn: "Ouvre ", at: " à ", am: "Journée", pm: "Soirée", noon: "Après-midi",
      swap: function (a, b) { return b + " remplace " + a + "."; },
      hi: "Bonjour Damero, je voudrais réserver :", byeMsg: "Merci de me confirmer l’heure." },
    en: { title: "Damero, barber open late", cur: "DH", empty: "Your ticket is empty", take: "I want this one", taken: "On the ticket", own: "Something else?", ownSub: "Send your photo with the message.", ownPick: "I’ll bring my photo",
      any: "Any barber, first one free", cut: "Cut", barber: "Barber", when: "Appointment", anyS: "First one free", photo: "My photo", closed: "Closed", today: "Today", tomorrow: "Tomorrow",
      send: "Send on WhatsApp", nServ: "Choose a service", nWhen: "Choose a time", view: "See the ticket", hide: "Close the ticket", remove: "Remove",
      note: "WhatsApp opens with the message already written.", sent: "Ticket ready. Press Send in WhatsApp.", blocked: "WhatsApp did not open. Open the message", noSlots: "No room left that day for this length. Try the next day.",
      openTill: "Open until ", opens: "Opens at ", opensOn: "Opens ", at: " at ", am: "Daytime", pm: "Evening", noon: "Afternoon",
      swap: function (a, b) { return b + " replaces " + a + "."; },
      hi: "Hello Damero, I would like to book:", byeMsg: "Please confirm the time." }
  };
  var lang = "fr", st = { serv: [], cut: null, barber: null, day: null, time: null }, msg = "";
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

  /* Headings go from heavy to light, like a fade. */
  function fade(el) {
    var txt = el.textContent, n = txt.replace(/\s/g, "").length, i = 0, vis = mk("span");
    vis.setAttribute("aria-hidden", "true");
    // French puts "?" after a space: keep it with the word before.
    txt.replace(/ ([?!:])/g, "\u00a0$1").split(" ").forEach(function (word, k) {
      if (k) vis.appendChild(document.createTextNode(" "));
      var b = mk("span", "wd");
      word.split("").forEach(function (c) {
        if (c === "\u00a0") { b.appendChild(document.createTextNode(c)); return; }
        var s = mk("span"); s.textContent = c; s.style.fontWeight = Math.round(900 - 700 * Math.pow(i++ / Math.max(1, n - 1), .9)); b.appendChild(s);
      });
      vis.appendChild(b);
    });
    var sr = mk("span", "sr"); sr.textContent = txt;
    el.textContent = ""; el.appendChild(sr); el.appendChild(vis);
  }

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

  function drawStatus() {
    var n = now(), open = !isClosed(n.date) && n.min >= S.open * 60 && n.min < S.close * 60, txt;
    if (open) txt = w("openTill") + hour(S.close * 60);
    else if (!isClosed(n.date) && n.min < S.open * 60) txt = w("opens") + hour(S.open * 60);
    else { var d = addDays(n.date, 1), k = 1; while (isClosed(d)) { d = addDays(d, 1); k++; } txt = w("opensOn") + (k === 1 ? w("tomorrow").toLowerCase() : fmt(d, { weekday: "long" })) + w("at") + hour(S.open * 60); }
    $("status").textContent = txt; $("status").classList.toggle("on", open);
  }

  /* Build the lists */
  function build() {
    var menu = $("menu"); menu.innerHTML = "";
    S.services.forEach(function (s) {
      var li = mk("li"), b = mk("button", "item", '<span class="nm">' + s[lang][0] + '</span><span class="ds">' + s[lang][1] + '</span><span class="mn">' + lasts(s.min) + '</span><span class="pr">' + s.price + " " + w("cur") + "</span>");
      b.type = "button"; b.dataset.id = s.id; b.onclick = function () { pick(s.id); }; li.appendChild(b); menu.appendChild(li);
    });
    var grid = $("grid"); grid.innerHTML = "";
    S.cuts.forEach(function (c) {
      var b = mk("button", "cut" + (c.wide ? " wide" : ""), '<img src="images/' + c.id + '.webp" alt="" loading="lazy" width="' + (c.wide ? 1300 : 800) + '" height="' + (c.wide ? 855 : 1066) + '"><span class="cap"><b>' + c[lang] + '</b><i></i></span>');
      b.type = "button"; b.dataset.id = c.id; b.onclick = function () { st.cut = st.cut === c.id ? null : c.id; paint(); }; grid.appendChild(b);
    });
    var o = mk("button", "cut own wide", "<span><b>" + w("own") + "</b>" + w("ownSub") + "</span><i></i>");
    o.type = "button"; o.dataset.id = "own"; o.onclick = function () { st.cut = st.cut === "own" ? null : "own"; paint(); }; grid.appendChild(o);

    var wall = $("wall"); wall.innerHTML = "";
    S.barbers.forEach(function (p, i) {
      var b = mk("button", "post" + (i % 2 ? " flip" : ""), '<span class="view"><img class="bg" src="images/station.webp" alt="" loading="lazy" width="680" height="850"><span class="glass"><img src="images/' + p.id + '.webp" alt="" loading="lazy" width="560" height="980"></span></span><span class="who"><b>' + p.name + "</b>" + p[lang] + "</span>");
      b.type = "button"; b.dataset.id = p.id; b.onclick = function () { st.barber = st.barber === p.id ? null : p.id; paint(); }; wall.appendChild(b);
    });
    $("any").textContent = w("any"); $("any").onclick = function () { st.barber = "any"; paint(); };
  }

  function pick(id) {
    var s = by(S.services, id), i = st.serv.indexOf(id); msg = "";
    if (i > -1) st.serv.splice(i, 1);
    else {
      var out = st.serv.filter(function (o) { return by(S.services, o).uses.some(function (u) { return s.uses.indexOf(u) > -1; }); });
      if (out.length) msg = w("swap")(out.map(function (o) { return by(S.services, o)[lang][0]; }).join(" + "), s[lang][0]);
      st.serv = st.serv.filter(function (o) { return out.indexOf(o) < 0; }).concat(id);
    }
    if (st.time != null && st.day && free(st.day).indexOf(st.time) < 0) st.time = null;
    paint(true);
  }

  function drawWhen() {
    var n = now(), box = $("days"); box.innerHTML = "";
    if (!st.day || st.day < n.date) { st.day = n.date; while (!free(st.day).length) st.day = addDays(st.day, 1); }
    for (var i = 0; i < 7; i++) (function (d, i) {
      var shut = !free(d).length, b = mk("button", "day", "<span>" + (i === 0 ? w("today") : fmt(d, { weekday: "short" }).replace(".", "")) + "</span><b>" + d.getUTCDate() + "</b><small>" + (isClosed(d) ? w("closed") : fmt(d, { month: "short" }).replace(".", "")) + "</small>");
      b.type = "button"; b.disabled = shut; b.setAttribute("aria-pressed", +d === +st.day);
      b.onclick = function () { st.day = d; if (free(d).indexOf(st.time) < 0) st.time = null; var y = [].indexOf.call(box.children, b); paint(); box.children[y].focus({ preventScroll: true }); };
      box.appendChild(b);
    })(addDays(n.date, i), i);
    var sl = $("slots"), list = free(st.day); sl.innerHTML = "";
    if (!list.length) { sl.appendChild(mk("p", "none", w("noSlots"))); return; }
    [["am", 0, 14 * 60], ["noon", 14 * 60, 18 * 60], ["pm", 18 * 60, 1440]].forEach(function (g) {
      var part = list.filter(function (m) { return m >= g[1] && m < g[2]; }); if (!part.length) return;
      var row = mk("div", "part", "<h3>" + w(g[0]) + "</h3>"), r = mk("div", "times");
      part.forEach(function (m) {
        var b = mk("button", "time", hour(m)); b.type = "button"; b.dataset.m = m; b.setAttribute("aria-pressed", m === st.time);
        b.onclick = function () { st.time = m; paint(); var f = document.querySelector('.time[data-m="' + m + '"]'); if (f) f.focus({ preventScroll: true }); }; r.appendChild(b);
      });
      row.appendChild(r); sl.appendChild(row);
    });
  }

  function cutName() { return st.cut === "own" ? w("photo") : by(S.cuts, st.cut)[lang]; }
  function barberName() { return st.barber === "any" ? w("anyS") : by(S.barbers, st.barber).name; }

  function paint(keep) {
    if (!keep) msg = "";
    document.querySelectorAll(".item").forEach(function (b) { b.setAttribute("aria-pressed", st.serv.indexOf(b.dataset.id) > -1); });
    document.querySelectorAll(".cut").forEach(function (b) { var on = b.dataset.id === st.cut; b.setAttribute("aria-pressed", on); b.querySelector("i").textContent = on ? w("taken") : b.dataset.id === "own" ? w("ownPick") : w("take"); });
    document.querySelectorAll(".post").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.id === st.barber); });
    $("wall").classList.toggle("chosen", !!st.barber && st.barber !== "any");
    $("any").setAttribute("aria-pressed", st.barber === "any");
    drawWhen();

    // ticket: keep the lines already printed, add or drop the others
    var ul = $("lines"), have = {};
    [].slice.call(ul.children).forEach(function (li) { if (st.serv.indexOf(li.dataset.id) < 0) li.remove(); else have[li.dataset.id] = li; });
    st.serv.forEach(function (id) {
      var s = by(S.services, id), li = have[id];
      if (!li) { li = mk("li", "in"); li.dataset.id = id; ul.appendChild(li); }
      li.innerHTML = '<div><span>' + s[lang][0] + '</span><b>' + s.price + "</b></div>";
      var x = mk("button", "x", '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>');
      x.type = "button"; x.setAttribute("aria-label", w("remove") + " " + s[lang][0]); x.onclick = function () { pick(id); }; li.firstChild.appendChild(x);
    });
    var f = "";
    if (st.cut) f += "<div><dt>" + w("cut") + "</dt><dd>" + cutName() + "</dd></div>";
    if (st.barber) f += "<div><dt>" + w("barber") + "</dt><dd>" + barberName() + "</dd></div>";
    if (st.time != null) f += "<div><dt>" + w("when") + "</dt><dd>" + dayName(st.day) + ", " + hour(st.time) + "</dd></div>";
    $("facts").innerHTML = f;
    var n = st.serv.length;
    $("tmeta").textContent = n ? lasts(minutes()) : w("empty");
    $("total").textContent = price() + " " + w("cur");
    $("need").textContent = msg;
    $("send").textContent = !n ? w("nServ") : st.time == null ? w("nWhen") : w("send");
    $("send").classList.toggle("ready", !!n && st.time != null);
    $("note").textContent = w("note");
    $("printer").classList.remove("sent");
    $("barTotal").textContent = price() + " " + w("cur");
    barLabel();
    document.body.classList.toggle("has", !!n);
  }
  function barLabel() { $("barText").textContent = $("printer").classList.contains("openup") ? w("hide") : w("view"); }

  function message() {
    var l = [w("hi")];
    st.serv.forEach(function (id) { var s = by(S.services, id); l.push("- " + s[lang][0] + " (" + s.price + " " + w("cur") + ")"); });
    if (st.cut) l.push(w("cut") + " : " + cutName());
    l.push(w("barber") + " : " + (st.barber ? barberName() : w("anyS")));
    l.push(w("when") + " : " + fmt(st.day, { weekday: "long", day: "numeric", month: "long" }) + ", " + hour(st.time));
    l.push("Total : " + price() + " " + w("cur") + ", " + lasts(minutes()), w("byeMsg"));
    var t = l.join("\n").replace(/\u00a0/g, " "); return lang === "en" ? t.replace(/ : /g, ": ") : t;
  }
  function go(id) { sheet(false); var el = $(id); el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  $("send").onclick = function () {
    if (!st.serv.length) return go("prestations");
    if (st.time != null && free(st.day).indexOf(st.time) < 0) { st.time = null; paint(); }
    if (st.time == null) return go("heure");
    var url = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(message());
    var win = window.open(url, "_blank"); if (win) win.opener = null;
    $("printer").classList.add("sent");
    if (win) $("note").textContent = w("sent");
    else { $("note").innerHTML = ""; var a = mk("a", "", w("blocked")); a.href = url; a.target = "_blank"; a.rel = "noopener"; $("note").appendChild(a); }
  };
  function sheet(open) { $("printer").classList.toggle("openup", open); $("bar").setAttribute("aria-expanded", open); barLabel(); }
  $("bar").onclick = function () { sheet(!$("printer").classList.contains("openup")); };
  addEventListener("keydown", function (e) { if (e.key === "Escape" && $("printer").classList.contains("openup")) { sheet(false); $("bar").focus(); } });

  function speak() {
    document.documentElement.lang = lang; document.title = w("title"); msg = "";
    document.querySelectorAll("[data-t]").forEach(function (el) { el.innerHTML = T[lang][el.dataset.t]; if (el.classList.contains("fade")) fade(el); });
    var b = $("lang"); b.textContent = lang === "fr" ? "English" : "Français"; b.lang = lang === "fr" ? "en" : "fr"; b.setAttribute("aria-label", lang === "fr" ? "Read this page in English" : "Lire cette page en français");
    $("addr").textContent = S.address[lang]; drawStatus(); build(); paint();
  }
  $("lang").onclick = function () { lang = lang === "fr" ? "en" : "fr"; try { localStorage.setItem("damero-lang", lang); } catch (e) {} speak(); };
  setInterval(drawStatus, 6e4);

  // the header gets a ground once the walk is over
  var io = new IntersectionObserver(function (es) { document.body.classList.toggle("inside", es[0].isIntersecting || es[0].boundingClientRect.top < 0); }, { rootMargin: "0px 0px -88% 0px" });
  io.observe($("shop"));
  speak();
})();
