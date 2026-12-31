/* Hours, prices, cuts and the booking form. All choices end up in one WhatsApp message. */
(function () {
  "use strict";
  var S = window.SHOP, $ = function (i) { return document.getElementById(i); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  var st = { serv: [], cut: null, day: null, time: null };

  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function by(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function hour(m) { var r = m % 60; return Math.floor(m / 60) + "\u00a0h" + (r ? "\u00a0" + (r < 10 ? "0" : "") + r : ""); }
  function lasts(m) { return m < 60 ? m + " min" : hour(m).replace(/\u00a0/g, " "); }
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
  function dur() { return st.serv.reduce(function (a, id) { return a + by(S.services, id).min; }, 0); }
  function sum() { return st.serv.reduce(function (a, id) { return a + by(S.services, id).price; }, 0); }
  function names() { return st.serv.map(function (id) { return by(S.services, id).name; }); }
  function free(d) {
    var h = open(d), n = now(), out = []; if (!h) return out;
    for (var m = h[0]; m + Math.max(dur(), S.slotMinutes) <= h[1]; m += S.slotMinutes) if (+d !== +n.date || m > n.min + 15) out.push(m);
    return out;
  }
  function first() { var t = now().date; for (var i = 0; i < 9; i++) { var d = add(t, i), f = free(d); if (f.length) return { day: d, time: f[0] }; } }

  function drawHours() {
    var n = now(), h = open(n.date), isOpen = h && n.min >= h[0] && n.min < h[1], big, small;
    if (isOpen) { big = "Ouvert jusqu’à " + hour(h[1]) + "."; small = "Ouvert jusqu’à " + hour(h[1]); }
    else {
      var d = n.date; if (!h || n.min >= h[0]) { d = add(d, 1); while (!open(d)) d = add(d, 1); }
      small = "Ouvre " + near(d) + " à " + hour(open(d)[0]); big = "Fermé. On ouvre " + near(d) + " à " + hour(open(d)[0]) + ".";
    }
    $("stateBig").textContent = big; $("heroState").textContent = small; $("heroState").classList.toggle("on", !!isOpen);
    var ul = $("week"); ul.innerHTML = "";
    [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
      var x = S.hours[i], li = mk("li", (i === n.date.getUTCDay() ? "now" : "") + (x ? "" : " shut"), "<span>" + DAYS[i] + "</span><span>" + (x ? hour(x[0]) + " à " + hour(x[1]) : "Fermé") + "</span>");
      if (i === n.date.getUTCDay()) li.setAttribute("aria-current", "date"); ul.appendChild(li);
    });
    var f = first(); $("soon").textContent = "Réserver " + near(f.day) + " à " + hour(f.time);
    $("soon").onclick = function () { st.day = f.day; st.time = f.time; paint(); go("reserver"); };
  }

  function toggle(id) {
    var i = st.serv.indexOf(id), g = by(S.services, id).group;
    if (i > -1) st.serv.splice(i, 1);
    else st.serv = st.serv.filter(function (o) { return by(S.services, o).group !== g; }).concat(id);
    if (st.day && free(st.day).indexOf(st.time) < 0) st.time = null;
    say(""); paint();
  }
  function build() {
    S.services.forEach(function (s) {
      var li = mk("li"), b = mk("button", "item", "<i></i><span><b>" + s.name + "</b><small>" + s.note + ", " + s.min + " min</small></span><em>" + s.price + "<small> DH</small></em>");
      b.type = "button"; b.dataset.serv = s.id; b.onclick = function () { toggle(s.id); }; li.appendChild(b); $("menu").appendChild(li);
      var c = mk("button", "chip", s.name); c.type = "button"; c.dataset.serv = s.id; c.onclick = b.onclick; $("fServ").appendChild(c);
    });
    S.cuts.forEach(function (c) {
      var b = mk("button", "cut", '<img src="images/' + c.id + '.webp?v=1" alt="" loading="lazy" draggable="false"><span><b>' + c.name + "</b><small></small></span>");
      b.type = "button"; b.dataset.cut = c.id; b.onclick = function () { st.cut = st.cut === c.id ? null : c.id; paint(); }; $("rail").appendChild(b);
    });
  }
  function drawWhen() {
    var t = now().date, box = $("fDay"), x = box.scrollLeft; box.innerHTML = "";
    if (!st.day || st.day < t || !free(st.day).length) { var f = first(); st.day = f.day; st.time = null; }
    for (var i = 0; i < 8; i++) (function (d) {
      var ok = free(d).length > 0, b = mk("button", "day", "<small>" + fmt(d, { weekday: "short" }).replace(".", "") + "</small><b>" + d.getUTCDate() + "</b><small>" + (open(d) ? fmt(d, { month: "short" }).replace(".", "") : "Fermé") + "</small>");
      b.type = "button"; b.disabled = !ok; b.setAttribute("aria-pressed", +d === +st.day); b.setAttribute("aria-label", fmt(d, { weekday: "long", day: "numeric", month: "long" }) + (open(d) ? "" : ", fermé"));
      b.onclick = function () { st.day = d; if (free(d).indexOf(st.time) < 0) st.time = null; paint(); refocus(box, '[aria-pressed="true"]'); }; box.appendChild(b);
    })(add(t, i));
    box.scrollLeft = x;
    var tb = $("fTime"); tb.innerHTML = "";
    free(st.day).forEach(function (m) {
      var b = mk("button", "time", hour(m)); b.type = "button"; b.setAttribute("aria-pressed", m === st.time);
      b.onclick = function () { st.time = m; say(""); paint(); refocus(tb, '[aria-pressed="true"]'); }; tb.appendChild(b);
    });
  }
  function refocus(box, sel) { var e = box.querySelector(sel); if (e) e.focus({ preventScroll: true }); }

  function message() {
    var who = $("who").value.trim(), l = ["Bonjour Sellam Barber, je voudrais un rendez-vous."];
    if (st.serv.length) l.push("Prestation : " + names().join(" + "));
    if (st.cut) l.push("Coupe : " + by(S.cuts, st.cut).name);
    if (st.time != null) l.push("Quand : " + fmt(st.day, { weekday: "long", day: "numeric", month: "long" }) + " à " + hour(st.time));
    if (st.serv.length) l.push("Total : " + sum() + " DH, environ " + lasts(dur()));
    if (who) l.push("Prénom : " + who);
    return l.join("\n").replace(/\u00a0/g, " ");
  }
  function say(t, ok) { $("msg").textContent = t; $("msg").className = ok ? "ok" : ""; }
  function paint() {
    document.querySelectorAll("[data-serv]").forEach(function (b) { b.setAttribute("aria-pressed", st.serv.indexOf(b.dataset.serv) > -1); });
    document.querySelectorAll("[data-cut]").forEach(function (b) { var on = b.dataset.cut === st.cut; b.setAttribute("aria-pressed", on); b.querySelector("small").textContent = on ? "Ajoutée à la demande" : "Je veux celle-ci"; });
    var n = st.serv.length; $("tSum").textContent = sum() + " DH"; $("tDur").textContent = n ? "Environ " + lasts(dur()) : "Rien de choisi";
    drawWhen(); $("bubble").textContent = message();
    $("barT").textContent = n ? names().join(" + ") + ", " + sum() + " DH" : "Sellam Barber";
  }
  $("who").addEventListener("input", function () { $("bubble").textContent = message(); });
  $("desk").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!st.serv.length) { say("Choisissez une prestation."); return refocus($("fServ"), "button"); }
    if (st.time != null && free(st.day).indexOf(st.time) < 0) st.time = null, paint();
    if (st.time == null) { say("Choisissez une heure."); return refocus($("fTime"), "button"); }
    var url = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(message()), w = window.open(url, "_blank");
    if (w) { w.opener = null; say("Message prêt. Appuyez sur Envoyer dans WhatsApp.", true); } else location.href = url;
  });
  function go(id) { $(id).scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }

  var past = false, inBook = false;
  function bar() { $("bar").classList.toggle("show", past && !inBook); }
  new IntersectionObserver(function (es) { past = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; bar(); }).observe($("entree"));
  new IntersectionObserver(function (es) { inBook = es[0].isIntersecting || es[0].boundingClientRect.top < 0; bar(); }).observe($("reserver"));
  var bands = document.querySelectorAll(".stripes");
  if (!calm) addEventListener("scroll", function () { bands.forEach(function (b) { b.style.backgroundPositionX = (scrollY * .35 % 678.82) + "px"; }); }, { passive: true });

  build(); drawHours(); paint(); setInterval(drawHours, 30e3);
})();
