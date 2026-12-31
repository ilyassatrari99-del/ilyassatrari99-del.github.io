/* Heads, prices, hours and the booking sentence. The sentence on screen is the WhatsApp message. */
(function () {
  "use strict";
  var S = window.SHOP, $ = function (i) { return document.getElementById(i); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  var st = { who: "", serv: [], look: null, day: null, time: null }, slot = "serv";

  function mk(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = mk("button", cls, text); b.type = "button"; b.onclick = fn; return b; }
  function by(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function hour(m) { var r = m % 60; return Math.floor(m / 60) + "\u00a0h" + (r ? "\u00a0" + (r < 10 ? "0" : "") + r : ""); }
  /* Shop time, wherever the visitor is. */
  function now() {
    var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: S.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { date: new Date(Date.UTC(p.year, p.month - 1, p.day)), min: p.hour * 60 + p.minute };
  }
  function add(d, n) { return new Date(d.getTime() + n * 864e5); }
  function open(d) { return S.hours[d.getUTCDay()]; }
  function fmt(d, o) { o.timeZone = "UTC"; return new Intl.DateTimeFormat("fr-FR", o).format(d); }
  function near(d) { var k = Math.round((d - now().date) / 864e5); return k === 0 ? "aujourd’hui" : k === 1 ? "demain" : fmt(d, { weekday: "long" }); }
  function total(key) { return st.serv.reduce(function (a, id) { return a + by(S.services, id)[key]; }, 0); }
  function join(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " et " + a[a.length - 1]; }
  function want() { return join(S.services.filter(function (s) { return st.serv.indexOf(s.id) > -1; }).map(function (s) { return s.say; })); }
  function free(d) {
    var h = open(d), n = now(), out = []; if (!h) return out;
    for (var m = h[0]; m + Math.max(total("min"), S.slotMinutes) <= h[1]; m += S.slotMinutes) if (+d !== +n.date || m > n.min + 15) out.push(m);
    return out;
  }
  function go(id) { $(id).scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }
  function say(t) { $("msg").textContent = t || "Vous proposez, Tarek confirme sur WhatsApp."; }

  /* Heads */
  function look(i) {
    var h = S.heads[i]; $("lookName").textContent = h.name;
    $("lookBtn").textContent = st.look === h.id ? "Choisie, prendre l’heure" : "Je veux celle-ci";
    $("pick").childNodes.forEach(function (b, j) { b.setAttribute("aria-pressed", j === i); });
  }
  S.heads.forEach(function (h, i) {
    var b = btn("", null, function () { FILM.show(i, look); }), im = new Image(); im.src = "images/" + h.id + "-s.webp?v=1"; im.alt = ""; im.width = im.height = 92;
    b.setAttribute("aria-label", h.name); b.appendChild(im); $("pick").appendChild(b);
  });
  $("lookBtn").onclick = function () {
    var h = S.heads[FILM.current()]; st.look = h.id; st.serv = h.serv.slice(); fix(); slot = "day"; paint(); go("reserver");
  };
  var x0 = null, stage = $("stage");
  stage.addEventListener("pointerdown", function (e) { x0 = stage.classList.contains("ready") && !e.target.closest(".panel") ? e.clientX : null; });
  addEventListener("pointerup", function (e) {
    if (x0 == null) return; var d = e.clientX - x0; x0 = null;
    FILM.show(FILM.current() + (d > 30 ? -1 : 1), look);
  });
  addEventListener("pointercancel", function () { x0 = null; });

  /* Prices */
  function toggle(id) {
    var i = st.serv.indexOf(id), g = by(S.services, id).group;
    if (i > -1) st.serv.splice(i, 1);
    else st.serv = st.serv.filter(function (o) { return by(S.services, o).group !== g; }).concat(id);
    st.look = null; fix(); paint();
  }
  /* A longer service can push a chosen time past closing. */
  function fix() { if (st.day && free(st.day).indexOf(st.time) < 0) st.time = null; }
  S.services.forEach(function (s) {
    var li = mk("li"), b = btn("row", null, function () { toggle(s.id); }), n = mk("span", "n", s.name), t = mk("small", "", s.min + " min");
    b.dataset.serv = s.id; b.append(n, t, mk("b", "", s.price + " DH")); li.appendChild(b); $("menu").appendChild(li);
  });

  /* Hours */
  function hours() {
    var n = now(), h = open(n.date);
    if (h && n.min >= h[0] && n.min < h[1]) $("state").textContent = "Ouvert jusqu’à " + hour(h[1]);
    else { var d = n.date; if (!h || n.min >= h[0]) do d = add(d, 1); while (!open(d)); $("state").textContent = "Ouvre " + near(d) + " à " + hour(open(d)[0]); }
    var ul = $("week"); ul.innerHTML = "";
    [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
      var x = S.hours[i], li = mk("li"); li.append(mk("span", "", DAYS[i]), mk("span", "", x ? hour(x[0]) + " à " + hour(x[1]) : "Fermé"));
      if (i === n.date.getUTCDay()) li.setAttribute("aria-current", "date"); ul.appendChild(li);
    });
  }

  /* The sentence */
  function dayText() { return st.day ? fmt(st.day, { weekday: "long", day: "numeric", month: "long" }) : ""; }
  function parts() {
    return [
      "Salam Tarek, c’est ", { k: "who", v: st.who.trim(), e: "votre prénom" },
      ". Je voudrais ", { k: "serv", v: want(), e: "quoi" },
      st.look ? " comme la photo « " + by(S.heads, st.look).name + " »," : "",
      " ", { k: "day", v: dayText(), e: "quel jour" }, " à ", { k: "time", v: st.time == null ? "" : hour(st.time), e: "quelle heure" }, "."
    ];
  }
  function message() {
    return parts().map(function (p) { return p.k ? p.v : p; }).join("").replace(/\u00a0/g, " ") + "\nTotal affiché : " + total("price") + " DH";
  }
  function next() { slot = !st.serv.length ? "serv" : !st.day ? "day" : st.time == null ? "time" : !st.who.trim() ? "who" : slot; }
  function sentence() {
    var p = $("phrase"); p.innerHTML = "";
    parts().forEach(function (x) {
      if (!x.k) return p.append(x);
      var b = btn("blank" + (x.v ? " full" : ""), x.v || x.e, function () { slot = x.k; say(""); paint(); if (x.k === "who") $("who").focus(); });
      b.dataset.k = x.k; b.setAttribute("aria-expanded", slot === x.k); b.setAttribute("aria-controls", "tray"); p.append(b);
    });
  }
  function tray() {
    var t = $("tray"); t.innerHTML = ""; t.className = "tray t-" + slot;
    if (slot === "who") {
      var l = mk("label", "", "Votre prénom"), i = mk("input"); l.htmlFor = i.id = "who"; i.type = "text"; i.autocomplete = "given-name"; i.maxLength = 30; i.value = st.who; i.enterKeyHint = "done";
      i.oninput = function () { st.who = i.value; sentence(); }; i.onkeydown = function (e) { if (e.key === "Enter") i.blur(); };
      return t.append(l, i);
    }
    if (slot === "serv") return S.services.forEach(function (s) {
      var b = btn("opt", s.name, function () { toggle(s.id); again('[data-id="' + s.id + '"]'); }); b.dataset.id = s.id;
      b.setAttribute("aria-pressed", st.serv.indexOf(s.id) > -1); b.appendChild(mk("small", "", s.price + " DH")); t.appendChild(b);
    });
    if (slot === "day") {
      for (var k = 0, d0 = now().date; k < 8; k++) (function (d) {
        var b = btn("opt", k === 0 ? "Aujourd’hui" : k === 1 ? "Demain" : fmt(d, { weekday: "long" }), function () { st.day = d; fix(); say(""); if (st.time == null) slot = "time"; paint(); again("button"); });
        b.disabled = !free(d).length; b.setAttribute("aria-pressed", +d === +st.day); b.appendChild(mk("small", "", fmt(d, { day: "numeric", month: "short" }))); t.appendChild(b);
      })(add(d0, k));
      return;
    }
    if (!st.day) { slot = "day"; return tray(); }
    free(st.day).forEach(function (m) {
      var b = btn("opt", hour(m), function () { st.time = m; say(""); next(); paint(); if (slot === "time") again('[aria-pressed="true"]'); });
      b.setAttribute("aria-pressed", m === st.time); t.appendChild(b);
    });
  }
  function again(sel) { var e = $("tray").querySelector(sel); if (e) e.focus({ preventScroll: true }); }
  function paint() {
    document.querySelectorAll("[data-serv]").forEach(function (b) { b.setAttribute("aria-pressed", st.serv.indexOf(b.dataset.serv) > -1); });
    $("sumTxt").textContent = st.serv.length ? total("price") + " DH, environ " + total("min") + " min" : "Touchez ce que vous voulez.";
    look(FILM.current()); tray(); sentence();
  }
  $("send").onclick = function () {
    fix();
    if (!st.serv.length || !st.day || st.time == null || !st.who.trim()) {
      say(!st.serv.length ? "Dites ce que vous voulez." : !st.day ? "Choisissez le jour." : st.time == null ? "Choisissez l’heure." : "Écrivez votre prénom.");
      next(); paint(); return again("input,button");
    }
    var url = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(message()), w = window.open(url, "_blank");
    if (w) { w.opener = null; say("Message prêt. Appuyez sur Envoyer dans WhatsApp."); } else location.href = url;
  };

  /* Round button, hidden while the film or the booking is on screen */
  var past = false, inBook = false;
  function float() { $("float").classList.toggle("show", past && !inBook); }
  new IntersectionObserver(function (e) { past = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; float(); }).observe($("tetes"));
  new IntersectionObserver(function (e) { inBook = e[0].isIntersecting || e[0].boundingClientRect.top < 0; float(); }).observe($("reserver"));

  hours(); paint(); setInterval(hours, 30e3); FILM.measure();
})();
