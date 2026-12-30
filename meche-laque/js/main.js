/* One visit: a varnish, a cut, extras, a day and an hour, sent on WhatsApp. */
(function () {
  "use strict";
  var S = window.SALON, $ = function (id) { return document.getElementById(id); }, root = document.documentElement;
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = {
    fr: {}, // filled from the page itself
    en: {
      skip: "Go to the haircuts", nav1: "Nails", nav2: "Hair", nav3: "Prices", book: "Book",
      h1: "<span>Lovely down to the</span> <b>nails</b>", lead: "Nails and hair in the same chair, in Oujda.", "try": "Try the models",
      hTry: "Turn it, try it.", hHair: "Show us where to cut.", sHair: "Drag the line to the height you want.",
      hBoth: "Your hands and your hair, at the same time.", sBoth: "Two people look after you. Tap a line to add it to your visit.",
      lNails: "Nails", lHair: "Hair", hVisit: "Your visit", hFan: "Bring a photo, or take one of ours.",
      where: "Address", hours: "Hours", hoursv: "Tuesday to Sunday, 10 am to 8 pm<br>Closed on Monday",
      demo: "Example site", demov: "Salon and prices are invented, photos from Pexels.<br>Made by ilyas codes."
    }
  };
  var W = {
    fr: { title: "Mèche & Laque, coiffure et onglerie", cur: "DH", keepN: "Je prends ce modèle", keptN: "Dans ma visite", keepC: "Je prends cette coupe", keptC: "Dans ma visite", keepL: "Montrer cette photo au salon", keptL: "Photo jointe à ma visite",
      tN: "Mains", tH: "Cheveux", none: "Rien pour l’instant", wait: "Choisissez un modèle ou une coupe pour voir la durée.", inst: " au lieu de ", total: "de visite", visit: "Votre visite", addN: "Choisir un modèle", addC: "Choisir une coupe", ex: "Suppléments", photo: "Photo",
      rem: "Retirer", today: "Auj.", noSlots: "Plus de place ce jour-là. Essayez le lendemain.", goPick: "Choisir une prestation", goTime: "Choisir l’heure", send: "Envoyer sur WhatsApp", note: "Rien à payer maintenant.",
      done: "Message prêt", doneP: "Appuyez sur Envoyer dans WhatsApp. Le salon vous confirme l’heure.", blocked: "WhatsApp ne s’est pas ouvert ? Ouvrir le message", cal: "Ajouter au calendrier", edit: "Modifier ma visite",
      day: "Votre jour", hour: "Votre heure", hi: "Bonjour Mèche & Laque, je voudrais réserver :", nail: "Ongles", cut: "Coupe", when: "Rendez-vous", idea: "Photo choisie sur le site", bye: "Merci de me confirmer l’heure.",
      prev: "Photo précédente", next: "Photo suivante", grip: "Longueur de coupe", langL: "Read this page in English",
      aHero: "", aShapes: "", aTips: "", aCuts: "", shape: "forme " },
    en: { title: "Mèche & Laque, hair and nails", cur: "DH", keepN: "I’ll take this one", keptN: "In my visit", keepC: "I’ll take this cut", keptC: "In my visit", keepL: "Show this photo to the salon", keptL: "Photo added to my visit",
      tN: "Hands", tH: "Hair", none: "Nothing yet", wait: "Choose a nail model or a cut to see how long it takes.", inst: " instead of ", total: "in the chair", visit: "Your visit", addN: "Choose a nail model", addC: "Choose a cut", ex: "Extras", photo: "Photo",
      rem: "Remove", today: "Today", noSlots: "No room left that day. Try the next one.", goPick: "Choose a service", goTime: "Choose a time", send: "Send on WhatsApp", note: "Nothing to pay now.",
      done: "Message ready", doneP: "Press Send in WhatsApp. The salon confirms the time.", blocked: "WhatsApp did not open? Open the message", cal: "Add to calendar", edit: "Change my visit",
      day: "Your day", hour: "Your time", hi: "Hello Mèche & Laque, I would like to book:", nail: "Nails", cut: "Cut", when: "Appointment", idea: "Photo picked on the site", bye: "Please confirm the time.",
      prev: "Previous photo", next: "Next photo", grip: "Hair length", langL: "Lire cette page en français",
      aHero: "A woman with long blonde hair, hands near her face, nails varnished", aShapes: "Nail shape", aTips: "Model", shape: "shape: ", aCuts: "Haircut length" }
  };
  var lang = "fr", st = { shade: S.shades[0], shape: S.shapes[2], nail: false, view: 1, cut: null, extra: [], look: null, day: null, time: null, sent: null }, li = 0;
  try { if (localStorage.getItem("meche-lang") === "en") lang = "en"; } catch (e) {}
  if (/[?&]lang=en/.test(location.search)) lang = "en";
  document.querySelectorAll("[data-t]").forEach(function (el) { T.fr[el.dataset.t] = el.innerHTML; });
  document.querySelectorAll("[data-alt]").forEach(function (el) { W.fr[el.dataset.alt] = el.alt; });
  document.querySelectorAll("[data-label]").forEach(function (el) { W.fr[el.dataset.label] = el.getAttribute("aria-label"); });

  function w(k) { return W[lang][k]; }
  function by(l, id) { return l.filter(function (x) { return x.id === id; })[0]; }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (tag === "button") e.type = "button"; return e; }
  function hour(m) { var h = Math.floor(m / 60), r = m % 60, mm = (r < 10 ? "0" : "") + r; return lang === "fr" ? h + "\u00a0h" + (r ? "\u00a0" + mm : "") : (h % 12 || 12) + (r ? ":" + mm : "") + (h < 12 ? "\u00a0am" : "\u00a0pm"); }
  function lasts(m) { var h = Math.floor(m / 60), r = m % 60; return !h ? m + "\u00a0min" : h + "\u00a0h" + (r ? "\u00a0" + (r < 10 ? "0" : "") + r : ""); }
  function money(n) { return n + "\u00a0" + w("cur"); }
  function sum(l, k) { return l.reduce(function (a, x) { return a + x[k]; }, 0); }

  /* ---------- varnish ---------- */
  var phone = new Nails($("nailsPhone"), "images/phone-nails.webp");
  function nailName() { return st.shade[lang][0] + ", " + w("shape") + (lang === "fr" ? st.shape.fr.toLowerCase() : st.shape.en.toLowerCase()); }
  function nailPrice() { return st.shade.price + st.shape.price; }
  function nailMin() { return st.shade.min + st.shape.min; }
  function wear(s, quick) {
    st.shade = s;
    ["deep", "glow", "pale", "polish"].forEach(function (k) { root.style.setProperty("--" + k, s[k]); });
    document.querySelector('meta[name="theme-color"]').content = s.deep;
    phone.paint(s, quick); Scene.wear(s, quick); st.sent = null; paint();
  }
  function reshape(i, fromScene) { st.shape = S.shapes[i]; if (!fromScene) Scene.shape(i); swatches(); st.sent = null; paint(); }
  /* the model buttons are the real nail of the chosen shape, painted */
  function swatches() {
    [].forEach.call($("tips").children, function (b, i) { var u = Scene.swatch(st.shape.id, S.shades[i].n); b.style.backgroundImage = u ? "url(" + u + ")" : ""; b.classList.toggle("plain", !u); });
  }
  /* arrow keys inside a group of choices */
  function arrows(box, pick) {
    box.addEventListener("keydown", function (e) {
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); var b = [].slice.call(box.querySelectorAll("[role=radio]")), i = b.indexOf(document.activeElement);
      i = (i + d + b.length) % b.length; pick(i); b[i].focus({ preventScroll: true });
    });
  }
  arrows($("tips"), function (i) { wear(S.shades[i]); });
  arrows($("shapes"), function (i) { reshape(i); });
  arrows($("cutNames"), function (i) { trim(i); });

  /* ---------- the cut line ---------- */
  var CH = .52, F = .18; // chin height and eyes-to-chin size, as a share of the chair
  function tipY(c) { return CH + (c.tip - c.chin) / (c.chin - c.eyes) * F * c.size; }
  function spot(i) {
    var c = S.cuts[i], H = $("chair").clientHeight, Wd = $("chair").clientWidth, h = F * c.size / (c.chin - c.eyes) * H;
    return { x: Wd * (Wd < 620 ? .46 : .47) + (.5 - c.x) * h * c.ratio, y: CH * H + (.5 - c.chin) * h, h: h };
  }
  function place() {
    var H = $("chair").clientHeight, Wd = $("chair").clientWidth, narrow = Wd < 620;
    S.cuts.forEach(function (c, i) {
      var im = $("faces").children[i], h = F * c.size / (c.chin - c.eyes) * H;
      im.style.height = h + "px"; im.style.width = h * c.ratio + "px"; im.style.top = CH * H - c.chin * h + "px";
      im.style.left = Wd * (narrow ? .46 : .47) - c.x * h * c.ratio + "px";
    });
  }
  function trim(i, dragging) {
    var ch = i !== st.view; st.view = i; var c = S.cuts[i];
    [].forEach.call($("faces").children, function (im, k) { im.classList.toggle("on", k === i); }); Scene.cut(i);
    if (!dragging) $("line").style.top = tipY(c) * 100 + "%";
    if (ch) { if (st.cut) st.cut = c; st.sent = null; paint(); }
    var g = $("grip"); g.setAttribute("aria-valuemax", S.cuts.length); g.setAttribute("aria-valuenow", i + 1); g.setAttribute("aria-valuetext", c[lang][0]);
  }
  (function () {
    var box = $("chair"), on = false;
    function move(e) {
      var r = box.getBoundingClientRect(), y = Math.min(.975, Math.max(.33, (e.clientY - r.top) / r.height)), best = 0;
      S.cuts.forEach(function (c, i) { if (Math.abs(tipY(c) - y) < Math.abs(tipY(S.cuts[best]) - y)) best = i; });
      $("line").style.top = y * 100 + "%"; trim(best, true);
    }
    function start(e) { if (e.button) return; on = true; box.setPointerCapture(e.pointerId); $("line").classList.add("drag"); move(e); }
    // with a finger only the handle drags, so the page can still scroll over the photo
    box.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" || $("grip").contains(e.target)) start(e); });
    box.addEventListener("pointermove", function (e) { if (on) move(e); });
    ["pointerup", "pointercancel"].forEach(function (k) { box.addEventListener(k, function () { if (!on) return; on = false; $("line").classList.remove("drag"); trim(st.view); }); });
    $("grip").addEventListener("keydown", function (e) {
      var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault();
      trim(Math.min(S.cuts.length - 1, Math.max(0, st.view + d)));
    });
  })();
  addEventListener("resize", place);

  /* ---------- the two tracks ---------- */
  function track(side) {
    var l = [];
    if (side === "nails" && st.nail) l.push({ name: nailName(), min: nailMin(), price: nailPrice() });
    if (side === "hair" && st.cut) l.push({ name: st.cut[lang][0], min: st.cut.min, price: st.cut.price });
    st.extra.forEach(function (id) { var x = by(S.extras, id); if (x.side === side) l.push({ name: x[lang][0], min: x.min, price: x.price }); });
    return l;
  }
  function minutes() { return Math.max(sum(track("nails"), "min"), sum(track("hair"), "min")); }
  function price() { return sum(track("nails"), "price") + sum(track("hair"), "price"); }
  function drawTracks() {
    var box = $("tracks"), n = track("nails"), h = track("hair"), a = sum(n, "min"), b = sum(h, "min"), long = Math.max(a, b, 60);
    if (!box.children.length) box.innerHTML = '<div class="track n"><span></span><div class="rail"></div></div><div class="track h"><span></span><div class="rail"></div></div><p class="sum"></p>';
    [[n, "tN"], [h, "tH"]].forEach(function (g, k) {
      var row = box.children[k], rail = row.lastChild; row.firstChild.textContent = w(g[1]); rail.innerHTML = "";
      if (!g[0].length) rail.appendChild(mk("span", "empty", w("none")));
      g[0].forEach(function (x) { var s = mk("div", "seg", "<span>" + x.name + "</span>"); s.style.width = x.min / long * 100 + "%"; s.title = x.name + ", " + lasts(x.min); rail.appendChild(s); });
    });
    var m = minutes();
    box.lastChild.innerHTML = !m ? w("wait") : "<b>" + lasts(m) + "</b><span>" + w("total") + (a && b ? w("inst") + lasts(a + b) : "") + "</span><b>" + money(price()) + "</b>";
  }

  /* ---------- salon time, wherever the visitor is ---------- */
  function now() {
    var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: S.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { date: new Date(Date.UTC(p.year, p.month - 1, p.day)), min: p.hour * 60 + p.minute };
  }
  function addDays(d, n) { return new Date(d.getTime() + n * 864e5); }
  function fmt(d, o) { o.timeZone = "UTC"; return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", o).format(d); }
  function free(d) {
    var n = now(), out = [], len = Math.max(minutes(), S.slotMinutes);
    if (S.closedDays.indexOf(d.getUTCDay()) > -1) return out;
    for (var m = S.open * 60; m + len <= S.close * 60; m += S.slotMinutes) if (+d !== +n.date || m > n.min + 30) out.push(m);
    return out;
  }

  /* ---------- the phone ---------- */
  var X = '<svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  function line(img, name, sub, pr, off) {
    var d = mk("div", "pick", (img || "<span></span>") + "<div><b>" + name + "</b><small>" + sub + "</small></div><em>" + money(pr) + "</em>"), x = mk("button", "x", X);
    x.setAttribute("aria-label", w("rem") + " : " + name); x.onclick = function () { off(); st.sent = null; paint(); }; d.appendChild(x); return d;
  }
  function drawPhone() {
    var box = $("screen"), keep = box.querySelector(".slots"), top = keep ? keep.scrollTop : 0, foc = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    box.innerHTML = "";
    if (st.sent) {
      var d = mk("div", "done", '<div class="ok"><svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><path d="m9 21 8 8 15-17" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h3>' + w("done") + "</h3><p>" + w("doneP") + '</p><p><a href="' + st.sent.replace(/"/g, "%22") + '" target="_blank" rel="noopener">' + w("blocked") + "</a></p>");
      var c = mk("button", "go ready", w("cal")); c.onclick = calendar; d.appendChild(c);
      var e = mk("button", "alt", w("edit")); e.onclick = function () { st.sent = null; paint(); }; d.appendChild(e); box.appendChild(d); return;
    }
    box.appendChild(mk("h3", "", w("visit")));
    if (st.nail) { var sw = Scene.swatch(st.shape.id, st.shade.n); box.appendChild(line('<span class="th nail" style="background-color:' + st.shade.deep + (sw ? ";background-image:url(" + sw + ")" : "") + '"></span>', st.shade[lang][0], st.shape[lang], nailPrice(), function () { st.nail = false; })); }
    else box.appendChild(mk("div", "pick", '<span class="th" style="background:#e8dadf"></span><a href="#ongles">' + w("addN") + "</a>"));
    if (st.cut) box.appendChild(line('<img class="th" src="images/' + st.cut.id + '-t.webp" alt="" width="42" height="42">', st.cut[lang][0], lasts(st.cut.min), st.cut.price, function () { st.cut = null; }));
    else box.appendChild(mk("div", "pick", '<span class="th" style="background:#e8dadf"></span><a href="#cheveux">' + w("addC") + "</a>"));
    if (st.extra.length) box.appendChild(line('<img class="th" src="images/' + (st.look || "g7") + '.webp" alt="" width="42" height="42">', w("ex"), st.extra.length + " × ", sum(st.extra.map(function (i) { return by(S.extras, i); }), "price"), function () { st.extra = []; })).querySelector("small").textContent = st.extra.map(function (i) { return by(S.extras, i)[lang][0]; }).join(", ");

    var n = now(), days = mk("div", "days"), first = n.date; if (!free(first).length && n.min > S.close * 60 - 60) first = addDays(first, 1);
    if (!st.day || st.day < first) { st.day = first; while (!free(st.day).length) st.day = addDays(st.day, 1); }
    if (st.time != null && free(st.day).indexOf(st.time) < 0) st.time = null;
    for (var i = 0; i < 6; i++) (function (d) {
      var b = mk("button", "", (+d === +n.date ? w("today") : fmt(d, { weekday: "short" })) + "<b>" + d.getUTCDate() + "</b>"); b.disabled = !free(d).length; b.dataset.k = "d" + +d;
      b.setAttribute("aria-pressed", +d === +st.day); b.setAttribute("aria-label", fmt(d, { weekday: "long", day: "numeric", month: "long" })); b.onclick = function () { st.day = d; paint(); }; days.appendChild(b);
    })(addDays(first, i));
    box.appendChild(days);
    var sl = mk("div", "slots"), list = free(st.day); sl.tabIndex = -1; if (!list.length) sl.appendChild(mk("p", "none", w("noSlots")));
    list.forEach(function (m) { var b = mk("button", "", hour(m)); b.dataset.k = "t" + m; b.setAttribute("aria-pressed", m === st.time); b.onclick = function () { st.time = m; paint(); }; sl.appendChild(b); });
    box.appendChild(sl); sl.scrollTop = top;
    var any = minutes() > 0, ok = any && st.time != null, go = mk("button", "go" + (ok ? " ready" : ""), !any ? w("goPick") : st.time == null ? w("goTime") : w("send") + "<br>" + money(price()) + ", " + lasts(minutes())); go.dataset.k = "go";
    go.onclick = function () { if (!any) return jump("ongles"); if (!ok) { var f = sl.querySelector("button"); if (f) f.focus({ preventScroll: true }); return; } send(); };
    box.appendChild(go); box.appendChild(mk("p", "tiny", w("note")));
    if (foc) { var f = box.querySelector('[data-k="' + foc + '"]'); if (f) f.focus({ preventScroll: true }); }
  }
  function message() {
    var l = [w("hi")], c = lang === "fr" ? " : " : ": ";
    if (st.nail) l.push("- " + w("nail") + c + nailName() + " (" + money(nailPrice()) + ")");
    if (st.cut) l.push("- " + w("cut") + c + st.cut[lang][0] + " (" + money(st.cut.price) + ")");
    st.extra.forEach(function (id) { var x = by(S.extras, id); l.push("- " + x[lang][0] + " (" + money(x.price) + ")"); });
    if (st.look) l.push(w("idea") + c + by(S.looks, st.look)[lang]);
    l.push(w("when") + c + fmt(st.day, { weekday: "long", day: "numeric", month: "long" }) + ", " + hour(st.time), "Total" + c + money(price()) + ", " + lasts(minutes()), w("bye"));
    return l.join("\n").replace(/\u00a0/g, " ");
  }
  function send() {
    var url = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(message()), win = window.open(url, "_blank"); if (win) win.opener = null;
    st.sent = url; paint(); var b = $("screen").querySelector("button"); if (b) b.focus({ preventScroll: true });
  }
  function calendar() {
    function z(d, m) { return d.toISOString().slice(0, 10).replace(/-/g, "") + "T" + ("0" + Math.floor(m / 60)).slice(-2) + ("0" + m % 60).slice(-2) + "00"; }
    var t = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Meche et Laque//FR", "BEGIN:VEVENT", "UID:" + Date.now() + "@meche-laque", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), "DTSTART;TZID=" + S.timeZone + ":" + z(st.day, st.time), "DTEND;TZID=" + S.timeZone + ":" + z(st.day, st.time + minutes()), "SUMMARY:Mèche & Laque", "LOCATION:" + S.address[lang].replace(/,/g, "\\,"), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = mk("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/calendar" })); a.download = "meche-laque.ics"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5e3);
  }
  function jump(id) { $(id).scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }

  /* ---------- swatch fan ---------- */
  function fan(d) {
    li = (li + d + S.looks.length) % S.looks.length; var n = S.looks.length;
    [].forEach.call($("deck").children, function (c, i) {
      var k = ((i - li) % n + n) % n; if (k > n / 2) k -= n;
      c.style.setProperty("--k", k); c.style.setProperty("--a", Math.abs(k)); c.classList.toggle("on", !k); c.classList.toggle("far", Math.abs(k) > 2); c.style.zIndex = 10 - Math.abs(k); c.tabIndex = -1;
    });
    $("lookName").textContent = S.looks[li][lang]; keepBtn($("keepLook"), st.look === S.looks[li].id, "keepL", "keptL");
  }
  $("prev").onclick = function () { fan(-1); }; $("next").onclick = function () { fan(1); };
  (function () { var x = null, d = $("deck"); d.addEventListener("pointerdown", function (e) { x = e.clientX; }); addEventListener("pointerup", function (e) { if (x == null) return; var m = e.clientX - x; x = null; if (Math.abs(m) > 40) fan(m < 0 ? 1 : -1); else { var c = e.target.closest && e.target.closest(".card"); if (c) { var k = +c.style.getPropertyValue("--k"); if (k) fan(k); } } }); d.addEventListener("pointercancel", function () { x = null; }); d.addEventListener("dragstart", function (e) { e.preventDefault(); }); })();

  function keepBtn(b, on, a, z) { b.textContent = w(on ? z : a); b.classList.toggle("kept", on); b.setAttribute("aria-pressed", on); }
  $("keepNail").onclick = function () { st.nail = !st.nail; st.sent = null; paint(); };
  $("keepCut").onclick = function () { st.cut = st.cut ? null : S.cuts[st.view]; st.sent = null; paint(); };
  $("keepLook").onclick = function () { var id = S.looks[li].id; st.look = st.look === id ? null : id; st.sent = null; paint(); fan(0); };

  /* ---------- draw everything that depends on the choices ---------- */
  function paint() {
    var s = st.shade, c = S.cuts[st.view];
    [].forEach.call($("tips").children, function (b, i) { var on = S.shades[i] === s; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
    [].forEach.call($("shapes").children, function (b, i) { var on = S.shapes[i] === st.shape; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
    $("shName").textContent = s[lang][0]; $("shMeta").textContent = s[lang][1] + ". " + lasts(nailMin()) + ", " + money(nailPrice());
    keepBtn($("keepNail"), st.nail, "keepN", "keptN");
    [].forEach.call($("cutNames").children, function (b, i) { var on = i === st.view; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollTo({ left: b.offsetLeft - 20, behavior: calm ? "auto" : "smooth" }); });
    $("cutAbout").innerHTML = c[lang][1] + "<br>" + lasts(c.min) + ", " + money(c.price); keepBtn($("keepCut"), !!st.cut, "keepC", "keptC");
    document.querySelectorAll(".row").forEach(function (b) { b.setAttribute("aria-pressed", st.extra.indexOf(b.dataset.id) > -1); });
    drawTracks(); drawPhone();
    $("bigDay").textContent = st.time != null ? fmt(st.day, { weekday: "long" }) : w("day"); $("bigHour").textContent = st.time != null ? hour(st.time) : w("hour");
    var n = (st.nail ? 1 : 0) + (st.cut ? 1 : 0) + st.extra.length; $("count").hidden = !n; $("count").textContent = n;
  }

  var SHAPE = {}; [["square", "M7 40V8q0-4 4-4h10q4 0 4 4v32q0 6-9 6t-9-6Z"], ["oval", "M7 38V16Q7 3 16 3t9 13v22q0 8-9 8t-9-8Z"], ["almond", "M7 38V22Q7 10 16 2q9 8 9 20v16q0 8-9 8t-9-8Z"], ["coffin", "M7 38 6 26 11 4q.4-2 2-2h6q1.600 0 2 2l5 22-1 12q0 8-9 8t-9-8Z"], ["stiletto", "M7 38V28L16 1l9 27v10q0 8-9 8t-9-8Z"]].forEach(function (x) { SHAPE[x[0]] = '<svg viewBox="0 0 32 48" width="24" height="36" aria-hidden="true"><path d="' + x[1] + '" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round"/></svg>'; });

  function build() {
    $("shapes").innerHTML = ""; S.shapes.forEach(function (s, i) { var b = mk("button", "", SHAPE[s.id] + "<span>" + s[lang] + "</span>"); b.setAttribute("role", "radio"); b.onclick = function () { reshape(i); }; $("shapes").appendChild(b); });
    $("tips").innerHTML = ""; S.shades.forEach(function (s) { var b = mk("button", "tip"); b.setAttribute("role", "radio"); b.setAttribute("aria-label", s[lang][0] + ", " + s[lang][1]); b.title = s[lang][0]; b.style.setProperty("--c", s.color); b.onclick = function () { wear(s); }; $("tips").appendChild(b); }); swatches();
    $("cutNames").innerHTML = ""; S.cuts.forEach(function (c, i) { var b = mk("button", "", c[lang][0]); b.setAttribute("role", "radio"); b.onclick = function () { trim(i); }; $("cutNames").appendChild(b); });
    if (!$("faces").children.length) S.cuts.forEach(function (c) { var im = mk("img", "face"); im.src = "images/" + c.id + ".webp"; im.alt = ""; im.draggable = false; $("faces").appendChild(im); });
    [["nails", "exNails"], ["hair", "exHair"]].forEach(function (g) {
      $(g[1]).innerHTML = ""; S.extras.filter(function (x) { return x.side === g[0]; }).forEach(function (x) {
        var l = mk("li"), b = mk("button", "row", "<b>" + x[lang][0] + "</b><small>" + x[lang][1] + "</small><em>" + money(x.price) + "<span>" + lasts(x.min) + "</span></em><i aria-hidden='true'></i>"); b.dataset.id = x.id;
        b.onclick = function () { var i = st.extra.indexOf(x.id); if (i < 0) st.extra.push(x.id); else st.extra.splice(i, 1); st.sent = null; paint(); }; l.appendChild(b); $(g[1]).appendChild(l);
      });
    });
    if (!$("deck").children.length) S.looks.forEach(function (x) { $("deck").appendChild(mk("div", "card", '<img src="images/' + x.id + '.webp" alt="" loading="lazy" width="760" height="1027">')); });
    S.looks.forEach(function (x, i) { $("deck").children[i].firstChild.alt = x[lang]; });
  }

  function speak() {
    root.lang = lang; document.title = w("title");
    document.querySelectorAll("[data-t]").forEach(function (el) { el.innerHTML = T[lang][el.dataset.t]; });
    document.querySelectorAll("[data-alt]").forEach(function (el) { el.alt = w(el.dataset.alt); });
    document.querySelectorAll("[data-label]").forEach(function (el) { el.setAttribute("aria-label", w(el.dataset.label)); });
    var b = $("lang"); b.innerHTML = lang === "fr" ? '<span class="l">English</span><span class="s">EN</span>' : '<span class="l">Français</span><span class="s">FR</span>'; b.lang = lang === "fr" ? "en" : "fr"; b.setAttribute("aria-label", w("langL"));
    $("addr").textContent = S.address[lang]; $("prev").setAttribute("aria-label", w("prev")); $("next").setAttribute("aria-label", w("next")); $("grip").setAttribute("aria-label", w("grip"));
    build(); place(); trim(st.view); paint(); fan(0);
  }
  $("lang").onclick = function () { lang = lang === "fr" ? "en" : "fr"; try { localStorage.setItem("meche-lang", lang); } catch (e) {} speak(); };

  /* ---------- opening: she turns in front of the big word, then the ring of hands comes up ---------- */
  var scene = $("accueil"), tick = false;
  function ease(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function show(el, o, y) { el.style.opacity = o; el.style.visibility = o < .02 ? "hidden" : "visible"; if (y != null) el.style.translate = "0 " + y + "px"; }
  function roll() {
    tick = false; var r = scene.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    var out = ease(.3, .52, p), off = calm ? 0 : -90 * ease(0, .5, p);
    Scene.scroll(p); show($("giant"), 1 - ease(.18, .42, p), off * 1.6); show($("hello"), 1 - ease(.03, .2, p), off);
    if (!Scene.live) { show($("poster"), 1 - out); show($("handImg"), ease(.42, .62, p)); }
    show($("try"), ease(.6, .78, p));
    var t = $("tarifs").getBoundingClientRect(); document.body.classList.toggle("light", t.top < 38 && t.bottom > 38);
  }
  function ask() { if (!tick) { tick = true; requestAnimationFrame(roll); } }
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  Scene.start({ shapes: S.shapes, shape: 2, heroBox: S.heroBox, cuts: S.cuts, spot: spot, onshape: function (i) { reshape(i, true); }, onswatch: function () { swatches(); paint(); }, onchange: ask });

  wear(S.shades[0], true); speak(); roll();
})();
