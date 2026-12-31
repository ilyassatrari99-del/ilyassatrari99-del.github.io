/* Heads, prices, hours and the booking sentence. The sentence on screen is the WhatsApp message. */
(function () {
  "use strict";
  var S = window.SHOP, $ = function (i) { return document.getElementById(i); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  var st = { who: "", serv: [], look: null, day: null, time: null };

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
    var h = S.heads[FILM.current()]; st.look = h.id; st.serv = h.serv.slice(); fix(); paint(); go("reserver");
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
  function fix() {
    if (!st.day || !free(st.day).length) for (var i = 0, d = now().date; i < 8; i++) if (free(add(d, i)).length) { st.day = add(d, i); break; }
    if (free(st.day).indexOf(st.time) < 0) st.time = null;
  }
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
  function sentence() {
    var p = $("phrase"); p.innerHTML = "";
    parts().forEach(function (x) {
      if (!x.k) return p.append(x);
      var b = btn("blank" + (x.v ? " full" : ""), x.v || x.e, function () { ask(x.k); });
      b.dataset.k = x.k; p.append(b);
    });
  }
  /* Bring one of the four questions to the visitor */
  function ask(k) {
    $("g-" + k).scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    (k === "who" ? $("who") : $("f-" + k).querySelector('[aria-pressed="true"]') || $("f-" + k).querySelector("button:not(:disabled)")).focus({ preventScroll: true });
  }
  function fill(id, list) {
    var box = $(id), old = box.contains(document.activeElement) ? [].indexOf.call(box.children, document.activeElement) : -1;
    box.innerHTML = ""; list.forEach(function (b) { box.appendChild(b); });
    if (old > -1 && box.children[old]) box.children[old].focus({ preventScroll: true });
  }
  function choices() {
    var d0 = now().date, days = [];
    for (var k = 0; k < 8; k++) (function (d) {
      var b = btn("opt day", null, function () { st.day = d; fix(); say(""); paint(); }), ok = free(d).length > 0;
      b.append(mk("small", "", k === 0 ? "Aujourd’hui" : k === 1 ? "Demain" : fmt(d, { weekday: "long" })), mk("b", "", d.getUTCDate()), mk("small", "", ok ? fmt(d, { month: "short" }) : open(d) && k === 0 ? "Terminé" : "Fermé"));
      b.disabled = !ok; b.setAttribute("aria-pressed", +d === +st.day); days.push(b);
    })(add(d0, k));
    fill("f-day", days);
    $("timeOf").textContent = "Heure, " + dayText();
    fill("f-time", free(st.day).map(function (m) {
      var b = btn("opt", hour(m), function () { st.time = m; say(""); paint(); }); b.setAttribute("aria-pressed", m === st.time); return b;
    }));
    fill("f-serv", S.services.map(function (s) {
      var b = btn("opt", s.name, function () { toggle(s.id); say(""); }); b.dataset.serv = s.id; b.appendChild(mk("small", "", s.price + " DH")); return b;
    }));
  }
  $("who").oninput = function () { st.who = $("who").value; sentence(); };
  $("who").onkeydown = function (e) { if (e.key === "Enter") $("who").blur(); };
  function paint() {
    choices();
    document.querySelectorAll("[data-serv]").forEach(function (b) { b.setAttribute("aria-pressed", st.serv.indexOf(b.dataset.serv) > -1); });
    $("sumTxt").textContent = st.serv.length ? total("price") + " DH, environ " + total("min") + " min" : "Touchez ce que vous voulez.";
    look(FILM.current()); sentence();
  }
  $("send").onclick = function () {
    var had = st.time; fix();
    var miss = st.time == null ? "time" : !st.serv.length ? "serv" : !st.who.trim() ? "who" : "";
    if (miss) {
      if (had !== st.time) paint();
      say(miss === "time" ? "Choisissez l’heure." : miss === "serv" ? "Dites ce que vous voulez." : "Écrivez votre prénom.");
      return ask(miss);
    }
    var url = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(message()), w = window.open(url, "_blank");
    if (w) { w.opener = null; say("Message prêt. Appuyez sur Envoyer dans WhatsApp."); } else location.href = url;
  };

  /* Round button, hidden while the film or the booking is on screen */
  function float() { $("float").classList.toggle("show", $("tetes").getBoundingClientRect().bottom < 0 && $("reserver").getBoundingClientRect().top > innerHeight * .9); }
  addEventListener("scroll", float, { passive: true });

  hours(); fix(); paint(); setInterval(hours, 30e3); FILM.measure();
})();
