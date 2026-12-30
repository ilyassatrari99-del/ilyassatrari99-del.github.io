(function () {
  "use strict";
  var A = window.AGENCE, S = window.Sun, $ = function (i) { return document.getElementById(i); };
  var en = /[?&]lang=en/.test(location.search), W = window.SAY[en ? "en" : "fr"], L = en ? 1 : 0;
  var DAY = 864e5, now = new Date(), today = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / DAY);
  var state = { season: "hiver", face: 180, hour: 8.5, when: [], deal: "", beds: 1, odeal: "sell", dir: 160 };
  var still = matchMedia("(prefers-reduced-motion: reduce)");

  /* language */
  if (en) {
    document.documentElement.lang = "en"; document.title = "Dawya, estate agency in Casablanca | Example site by ilyas codes";
    document.querySelectorAll("[data-t]").forEach(function (e) { e.innerHTML = window.EN[e.dataset.t]; });
    document.querySelectorAll("[data-a]").forEach(function (e) { e.setAttribute("aria-label", window.EN[e.dataset.a]); });
    document.querySelector("[data-alt]").alt = window.EN.aimg; $("poster").alt = "Living room of an apartment in Racine, the morning sun draws the windows on the white wall";
    document.querySelectorAll("#when span").forEach(function (e, i) { e.textContent = ["7:00 to 11:00", "11:00 to 14:00", "14:00 to 17:00", "17:00 to 20:00"][i]; });
    var l = $("lang"); l.href = "?lang=fr"; l.hreflang = l.lang = "fr"; l.textContent = "Français";
  }

  /* small writers */
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); }
  function clock(h, pad) { var m = Math.round(h * 60), a = Math.floor(m / 60), b = ("0" + m % 60).slice(-2); return en ? a + ":" + b : a + "\u00a0h" + (b === "00" && !pad ? "" : "\u00a0" + b); }
  function span(h) { var m = Math.round(h * 12) * 5, a = Math.floor(m / 60), b = m % 60; return (a ? a + "\u00a0h" : "") + (b ? (a ? "\u00a0" : "") + b + (a ? "" : "\u00a0min") : a ? "" : "0"); }
  function money(n) { return Math.round(n).toLocaleString(en ? "en-US" : "fr-FR").replace(/\u202f/g, "\u00a0") + "\u00a0" + (en ? "MAD" : "DH"); }
  function pct(x) { return (x * 100).toLocaleString(en ? "en-US" : "fr-FR", { maximumFractionDigits: 1 }); }
  function wa(lines) { window.open("https://wa.me/" + A.whatsapp + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener"); }
  function win(h) { return [{ facing: h.facing, low: h.low }]; }
  function press(box, v) { box.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === String(v))); }); }
  function seg(id, v, fn) { var box = $(id); press(box, v); box.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; press(box, b.dataset.v); fn(b.dataset.v); }); }
  function bits(l, a, b) { return l.map(function (x) { return "<i style=\"left:" + ((x[0] - a) / (b - a) * 100).toFixed(2) + "%;width:" + ((x[1] - x[0]) / (b - a) * 100).toFixed(2) + "%\"></i>"; }).join(""); }
  function bar(l, bands) {
    return "<div class=\"bar24\"><div class=\"rail\">" + (bands || []).map(function (x) { return "<u style=\"left:" + (x[0] - 6) / 15 * 100 + "%;width:" + (x[1] - x[0]) / 15 * 100 + "%\"></u>"; }).join("") + bits(l, 6, 21) + "</div><div class=\"tick\" aria-hidden=\"true\">" +
      [8, 12, 16, 20].map(function (t) { return "<span style=\"left:" + (t - 6) / 15 * 100 + "%\">" + clock(t) + "</span>"; }).join("") + "</div></div>";
  }
  function range(l) { return l.length ? fill(W.from, { a: clock(l[0][0]), b: clock(l[l.length - 1][1]) }) : W.never; }

  /* the room: one hour, one picture */
  var day = $("day"), view = document.querySelector(".view"), canvas = $("room"), hour = $("hour"), H0 = +hour.min, H1 = +hour.max, dark = null;
  var tall = matchMedia("(max-aspect-ratio:1/1)"), room = null, queued = false;
  function frame() {
    var w = view.clientWidth, h = view.clientHeight, r = tall.matches ? [560, -160, 760, 1020, .5, 0] : [0, -60, 1500, 1061, .5, .15], k = Math.max(w / r[2], h / r[3]), vw = w / k, vh = h / k;
    room.frame(w, h, [r[0] + (r[2] - vw) * r[4], r[1] + (r[3] - vh) * r[5], vw, vh]);
  }
  function show() {
    queued = false;
    var d = S.DAYS[state.season], s = S.at(d, state.hour), m = window.Mood(s, state.face), lit = s.alt > 2 && m.sun[2] > .12;
    m.walk = still.matches ? 0 : (state.hour - 14) / 6 * -14;
    if (room) room.draw(m);
    $("clock").textContent = clock(state.hour, true); hour.value = state.hour; hour.setAttribute("aria-valuetext", clock(state.hour, true));
    var t = s.alt < -1 ? (state.hour < 12 ? W.dawn : W.night) : lit ? W.sunin : W.nosun; if ($("now").textContent !== t) $("now").textContent = t;
    var n = s.alt < 12; if (n !== dark) { dark = n; document.body.classList.toggle("dusk", n); }
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(show); } }
  function hero() { $("lit").innerHTML = bits(S.hours([{ facing: state.face, low: 0 }], S.DAYS[state.season]).map(function (x) { return [Math.max(x[0], H0), Math.min(x[1], H1)]; }).filter(function (x) { return x[1] > x[0]; }), H0, H1); ask(); }
  function run() { return day.offsetHeight - innerHeight; }
  function scrolled() {
    var r = run(); if (r < 50) return;
    var h = H0 + Math.max(0, Math.min(1, scrollY / r)) * (H1 - H0); if (Math.abs(h - state.hour) > .008) { state.hour = h; ask(); }
  }
  addEventListener("scroll", scrolled, { passive: true });
  hour.addEventListener("input", function () { state.hour = +hour.value; var r = run(); if (r >= 50) scrollTo({ top: (state.hour - H0) / (H1 - H0) * r, behavior: "instant" }); ask(); });
  function begin() {
    var m = tall.matches;
    room = window.Light(canvas, m ? "images/salon-m.webp" : "images/salon.webp", m ? [560, 0, 760, 1001] : [0, 0, 1500, 1001], function () { canvas.classList.add("on"); });
    if (!room) { document.documentElement.classList.add("flat"); return; }
    frame(); show(); var was = [innerWidth, tall.matches];
    addEventListener("resize", function () { if (innerWidth === was[0] && Math.abs(view.clientHeight - canvas.clientHeight) < 1 && was[2] === view.clientHeight) return; was = [innerWidth, tall.matches, view.clientHeight]; if (tall.matches !== m) { location.reload(); return; } frame(); });
  }
  seg("face", state.face, function (v) { state.face = +v; hero(); });
  seg("season", state.season, setSeason); $("season2").addEventListener("change", function () { setSeason(this.value); });
  function setSeason(v) { state.season = v; press($("season"), v); $("season2").value = v; hero(); list(); }

  /* the homes */
  var SLOT = [[7, 11], [11, 14], [14, 17], [17, 20]];
  function facts(h) { return [h.area + "\u00a0m²", h.beds + "\u00a0" + W.bed[h.beds > 1 ? 1 : 0], h.floor[L]].join(", "); }
  function price(h) { return money(h.price) + (h.deal === "rent" ? " <small>" + W.month + "</small>" : ""); }
  function overlap(l) { var n = 0; l.forEach(function (x) { state.when.forEach(function (i) { n += Math.max(0, Math.min(x[1], SLOT[i][1]) - Math.max(x[0], SLOT[i][0])); }); }); return n; }
  var cards = {};
  A.homes.forEach(function (h, i) {
    var a = document.createElement("a"); a.className = "home"; a.href = "#" + h.id;
    a.innerHTML = "<span class=\"ph\"><img src=\"images/" + h.id + ".webp\" width=\"900\" height=\"600\" alt=\"" + h.rooms[L][0] + ", " + h.place + "\" loading=\"" + (i < 2 ? "eager" : "lazy") + "\" decoding=\"async\"></span><span class=\"hd\"><h3>" + h.type[L] + ", " + h.place + "</h3><b>" + price(h) + "</b></span><span class=\"fx\">" + facts(h) + "</span><span class=\"sn\"></span>";
    cards[h.id] = a;
  });
  function list() {
    var d = S.DAYS[state.season], bands = state.when.map(function (i) { return SLOT[i]; });
    var l = A.homes.filter(function (h) { return (!state.deal || h.deal === state.deal) && h.beds >= state.beds; }).map(function (h, i) { var s = S.hours(win(h), d); return { h: h, s: s, i: i, n: overlap(s) }; });
    if (state.when.length) l.sort(function (a, b) { return Math.round((b.n - a.n) * 12) || a.i - b.i; });
    var box = $("list"); l.forEach(function (x, i) {
      var c = cards[x.h.id], cold = state.when.length && x.n < .25; c.classList.toggle("cold", !!cold);
      c.querySelector(".sn").innerHTML = bar(x.s, bands) + "<em>" + range(x.s) + " " + W.inSeason[state.season] + (state.when.length ? ". " + (cold ? W.shade : fill(W.with_, { h: span(x.n) })) : "") + "</em>";
      if (box.children[i] !== c) box.insertBefore(c, box.children[i] || null);
    });
    while (box.children.length > l.length) box.removeChild(box.lastChild);
    $("count").textContent = l.length === 1 ? W.one : fill(W.many, { n: l.length }); $("none").hidden = l.length > 0;
  }
  $("when").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var v = +b.dataset.v, k = state.when.indexOf(v); if (k < 0) state.when.push(v); else state.when.splice(k, 1);
    b.setAttribute("aria-pressed", String(k < 0)); list();
  });
  seg("deal", "", function (v) { state.deal = v; list(); });
  $("beds").addEventListener("change", function () { state.beds = +this.value; list(); });
  $("reset").addEventListener("click", function () { state.deal = ""; state.beds = 1; $("beds").value = "1"; press($("deal"), ""); list(); });

  /* one home */
  var dlg = $("home"), sheet = $("sheet"), back = null;
  function row(a, b, k) { return "<div" + (k ? " class=\"" + k + "\"" : "") + "><dt>" + a + "</dt><dd>" + b + "</dd></div>"; }
  function days() { var o = [], t = new Date(now.getFullYear(), now.getMonth(), now.getDate()); while (o.length < 6) { t = new Date(t.getTime()); t.setDate(t.getDate() + 1); if (t.getDay()) o.push(t); } return o; }
  function doy(t) { return Math.floor((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(t.getFullYear(), 0, 0)) / DAY); }
  function open(h) {
    var c, D = days(), pick = { d: 0, t: null }, V = A.buy, seasons = ["hiver", "printemps", "ete"];
    if (h.deal === "buy") {
      var reg = h.price * V.registration, land = h.price * V.land + V.landFixed, ag = h.price * V.agency * (1 + V.vat);
      c = "<h3>" + W.costT + "</h3><dl class=\"sum\">" + row(W.price, money(h.price)) + row(fill(W.reg, { p: pct(V.registration) }), money(reg)) + row(fill(W.land, { p: pct(V.land), f: V.landFixed }), money(land)) + row(fill(W.ag, { p: pct(V.agency) }), money(ag)) + row(W.total, money(h.price + reg + land + ag), "tt") + "</dl><p class=\"nt\">" + W.notary + "</p>" +
        "<h3>" + W.loanT + "</h3><div class=\"loan\"><label><span>" + W.down + " <output></output></span><input type=\"range\" id=\"ld\" min=\"10\" max=\"80\" step=\"5\" value=\"" + A.loan.down + "\"></label><label><span>" + W.years + " <output></output></span><input type=\"range\" id=\"ly\" min=\"5\" max=\"25\" step=\"1\" value=\"" + A.loan.years + "\"></label><label><span>" + W.rate + " <output></output></span><input type=\"range\" id=\"lr\" min=\"3\" max=\"8\" step=\"0.1\" value=\"" + A.loan.rate + "\"></label><p><b id=\"lm\"></b> " + W.monthly + "</p></div>";
    } else {
      var r = A.rent;
      c = "<h3>" + W.rentT + "</h3><dl class=\"sum\">" + row(W.first, money(h.price)) + row(fill(W.dep, { n: r.deposit }), money(h.price * r.deposit)) + row(fill(W.agr, { n: r.agency }), money(h.price * r.agency)) + row(W.totr, money(h.price * (1 + r.deposit + r.agency)), "tt") + "</dl>";
    }
    var pics = ""; for (var i = 1; i <= h.photos; i++) pics += "<figure><img src=\"images/" + h.id + "-" + i + ".webp\" alt=\"" + h.rooms[L][i - 1] + "\" decoding=\"async\"" + (i > 2 ? " loading=\"lazy\"" : "") + "><figcaption>" + h.rooms[L][i - 1] + "</figcaption></figure>";
    sheet.innerHTML = "<div class=\"shut\"><span aria-hidden=\"true\">" + h.type[L] + ", " + h.place + "</span><button type=\"button\" id=\"shut\">" + W.close + "</button></div><div class=\"pics\" tabindex=\"0\" role=\"region\" aria-label=\"" + W.photos + "\">" + pics + "</div>" +
      "<div class=\"cols\"><div><h2 id=\"hname\">" + h.type[L] + ", " + h.place + "</h2><p class=\"pr\">" + price(h) + "</p><p>" + h.text[L] + "</p><dl class=\"fa\">" +
      row(W.area, h.area + "\u00a0m²") + row(W.beds, h.beds) + row(W.baths, h.baths) + row(W.level, h.floor[L]) + row(W.year, h.year) + row(W.syndic, h.deal === "rent" ? W.yes : h.fees ? money(h.fees) + " " + W.month : W.none) + "</dl>" +
      "<h3>" + W.sunT + "</h3><div class=\"sea\">" + seasons.map(function (s) { var l = S.hours(win(h), S.DAYS[s]); return "<div><p><b>" + W.seasons[s] + "</b> " + (l.length ? fill(W.perday, { h: span(S.sum(l)) }) : W.never) + "</p>" + bar(l) + "</div>"; }).join("") + "</div></div>" +
      "<div>" + c + "<h3>" + W.visT + "</h3><p id=\"vp\"></p><div class=\"dd\" role=\"group\" aria-label=\"" + W.day + "\">" + D.map(function (t, i) { return "<button type=\"button\" data-d=\"" + i + "\" aria-pressed=\"" + !i + "\">" + t.toLocaleDateString(en ? "en-GB" : "fr-FR", { weekday: "short", day: "numeric", month: "short" }) + "</button>"; }).join("") + "</div><div class=\"tt24\" id=\"vt\" role=\"group\" aria-label=\"" + W.at + "\"></div><button type=\"button\" class=\"btn\" id=\"va\">" + W.ask + "</button></div></div>";
    function times() {
      var l = S.hours(win(h), doy(D[pick.d])), best = null, o = ""; $("vp").textContent = l.length ? W.visP : W.visP0;
      var mid = l.length ? (l[0][0] + l[0][1]) / 2 : 11.5;
      for (var t = 9; t <= 18; t++) { var s = l.some(function (x) { return t >= x[0] - .01 && t < x[1]; }); if (best === null || Math.abs(t - mid) < Math.abs(best - mid)) best = t; o += "<button type=\"button\" data-t=\"" + t + "\"" + (s ? " class=\"su\"" : "") + ">" + clock(t) + (s ? "<span class=\"vh\"> (" + W.sunny + ")</span>" : "") + "</button>"; }
      $("vt").innerHTML = o; if (pick.t === null) pick.t = best; mark();
    }
    function mark() { sheet.querySelectorAll("[data-t]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.t === pick.t)); }); sheet.querySelectorAll("[data-d]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.d === pick.d)); }); }
    function loan() {
      if (!$("ld")) return; var d = +$("ld").value, y = +$("ly").value, r = +$("lr").value, p = h.price * (1 - d / 100), m = r / 1200, n = y * 12, o = sheet.querySelectorAll(".loan output");
      o[0].textContent = money(h.price * d / 100); o[1].textContent = y + "\u00a0" + W.yr; o[2].textContent = r.toLocaleString(en ? "en-US" : "fr-FR", { minimumFractionDigits: 1 }) + (en ? "%" : "\u00a0%"); $("lm").textContent = money(p * m / (1 - Math.pow(1 + m, -n)));
    }
    sheet.oninput = loan;
    sheet.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.id === "shut") dlg.close();
      else if (b.dataset.d) { pick.d = +b.dataset.d; pick.t = null; times(); }
      else if (b.dataset.t) { pick.t = +b.dataset.t; mark(); }
      else if (b.id === "va") wa([W.mVisit, W.m[0] + (en ? ": " : " : ") + h.type[L] + ", " + h.place, W.m[1] + (en ? ": " : " : ") + money(h.price) + (h.deal === "rent" ? " " + W.month : ""), W.m[2] + (en ? ": " : " : ") + D[pick.d].toLocaleDateString(en ? "en-GB" : "fr-FR", { weekday: "long", day: "numeric", month: "long" }), W.m[3] + (en ? ": " : " : ") + clock(pick.t)]);
    };
    times(); loan(); dlg.showModal(); sheet.scrollTop = 0; document.documentElement.classList.add("lock");
  }
  function route() { var h = A.homes.filter(function (x) { return "#" + x.id === location.hash; })[0]; if (h) { if (dlg.open) dlg.close(); open(h); } else if (dlg.open) dlg.close(); }
  dlg.addEventListener("close", function () { document.documentElement.classList.remove("lock"); if (A.homes.some(function (x) { return "#" + x.id === location.hash; })) history.pushState(null, "", location.pathname + location.search); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  addEventListener("hashchange", route); addEventListener("popstate", route);
  $("list").addEventListener("click", function (e) { var a = e.target.closest("a.home"); if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); history.pushState(null, "", a.hash); route(); } });

  /* the owner's compass */
  function pt(az, r) { var a = az * Math.PI / 180; return (150 + Math.sin(a) * r).toFixed(1) + " " + (150 - Math.cos(a) * r).toFixed(1); }
  var e = S.edge(today), a0 = S.at(today, e[0]).az, a1 = S.at(today, e[1]).az, bestT = null;
  $("arc").setAttribute("d", "M" + pt(a0, 112) + "A112 112 0 " + (a1 - a0 > 180 ? 1 : 0) + " 1 " + pt(a1, 112));
  $("ticks").innerHTML = W.card.map(function (c, i) { var p = pt(i * 90, 135).split(" "); return "<text x=\"" + p[0] + "\" y=\"" + (+p[1] + 6) + "\">" + c + "</text>"; }).join("");
  function mine() {
    var l = S.hours([{ facing: state.dir, low: 0 }], today), f = state.dir, d = $("dot"); l.sort(function (a, b) { return b[1] - b[0] - a[1] + a[0]; });
    $("needle").setAttribute("transform", "rotate(" + f + " 150 150)"); $("cone").setAttribute("d", "M150 150L" + pt(f - 80, 112) + "A112 112 0 0 1 " + pt(f + 80, 112) + "Z");
    $("dir").value = f; $("dirn").textContent = W.dirs[Math.round(f / 45) % 8]; $("dir").setAttribute("aria-valuetext", W.dirs[Math.round(f / 45) % 8]);
    bestT = l.length ? Math.round((l[0][0] + l[0][1]) / 2 * 4) / 4 : null;
    $("best").textContent = bestT === null ? W.bestNo : fill(W.bestMe, { t: clock(bestT) }); d.style.display = bestT === null ? "none" : "";
    if (bestT !== null) { var p = pt(S.at(today, bestT).az, 112).split(" "); d.setAttribute("cx", p[0]); d.setAttribute("cy", p[1]); }
    $("mybar").innerHTML = bar(l).replace(/^<div class="bar24">|<\/div>$/g, "");
  }
  $("dir").addEventListener("input", function () { state.dir = +this.value; mine(); });
  var svg = document.querySelector("#rose svg"), hold = false;
  function turn(ev) { var b = svg.getBoundingClientRect(), x = ev.clientX - b.left - b.width / 2, y = ev.clientY - b.top - b.height / 2; state.dir = Math.round((Math.atan2(x, -y) * 180 / Math.PI + 360) / 5) * 5 % 360; mine(); }
  svg.addEventListener("pointerdown", function (ev) { hold = true; svg.setPointerCapture(ev.pointerId); turn(ev); });
  svg.addEventListener("pointermove", function (ev) { if (hold) turn(ev); });
  ["pointerup", "pointercancel"].forEach(function (n) { svg.addEventListener(n, function () { hold = false; }); });
  seg("odeal", "sell", function (v) { state.odeal = v; });
  $("owhere").addEventListener("input", function () { $("oerr").hidden = true; this.removeAttribute("aria-invalid"); });
  $("mine").addEventListener("submit", function (ev) {
    ev.preventDefault(); var w = $("owhere"), q = w.value.trim(), c = en ? ": " : " : "; if (!q) { $("oerr").hidden = false; w.setAttribute("aria-invalid", "true"); w.focus(); return; }
    var m = [W.mOwner[state.odeal], W.m[4] + c + $("otype").value], a = $("oarea").value.replace(/\D/g, ""); if (a) m.push(W.m[5] + c + a + " m²");
    m.push(W.m[6] + c + q, W.m[7] + c + W.dirs[Math.round(state.dir / 45) % 8], W.m[8] + c + clock(bestT === null ? 12 : bestT)); wa(m);
  });
  $("write").addEventListener("click", function () { wa([W.mHello]); });

  scrolled(); hero(); list(); mine(); route();
  if (document.readyState === "complete") begin(); else addEventListener("load", begin);
  window.DAWYA = { state: state, show: show };
})();
