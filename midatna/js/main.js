/* Language, the turning tray, and the booking sent on WhatsApp. */
(function () {
  "use strict";
  var R = window.RESTO, $ = function (i) { return document.getElementById(i); }, NB = "\u00a0";
  var T = { fr: {}, en: {
    skip: "Go to the menu", nMenu: "Menu", nRoom: "The room", book: "Book", h1: "Midatna, traditional Moroccan food to share",
    h2a: "Nobody eats alone here.", pa: "The dishes go in the middle, the bread gets broken, and everyone eats from their own side. That is the rule at home, and it is the rule here.",
    h2b: "Lay your table.", pb: "Tap a dish and it lands on the tray. Turn the tray with your finger.", clear: "Clear the table", next: "Choose a time",
    h2c: "Tea is poured from up high.", pc: "For the foam, and for the sound. It comes when the plates go, and nobody will rush you through the pot.", lunch: "Lunch", dinner: "Dinner", where: "Address",
    h2d: "Save us a place.", people: "How many of you?", day: "Which day?", time: "What time?", name: "What name?",
    demo: "Example site: the restaurant, prices and address are invented, photos from Pexels. Made by ilyas codes."
  } };
  var W = {
    fr: { title: "Midatna, cuisine beldia marocaine", groups: ["Pour commencer", "Au milieu de la table", "Pour finir"], put: function (p) { return "Mettre sur ma table, " + p; }, more: "Encore un", example: "Voici une table pour quatre. Touchez un plat pour dresser la vôtre.", empty: "", table: function (n) { return n + (n > 1 ? " plats" : " plat"); }, add: "Ajouter", less: "Retirer",
      today: "Aujourd’hui", tomorrow: "Demain", lunch: "Midi", dinner: "Soir", late: "Plus de place aujourd’hui, choisissez un autre jour.", friday: "Le couscous se sert le vendredi.", toFri: function (d) { return "Passer au " + d; }, send: "Envoyer sur WhatsApp", need: "Choisissez l’heure", ready: "WhatsApp s’ouvre avec le message écrit.", sent: "Message prêt. Appuyez sur Envoyer dans WhatsApp.", blocked: "WhatsApp ne s’est pas ouvert. Ouvrir le message", for_: function (n) { return n + (n > 1 ? " personnes" : " personne"); }, noDish: "Vous choisirez les plats sur place.", hi: "Bonjour Midatna, je voudrais réserver :", nm: "Nom", bye: "Merci de me confirmer.", total: "Total", minus: "Moins", plus: "Plus", at: " à ", to: " à " },
    en: { title: "Midatna, traditional Moroccan food", groups: ["To start", "In the middle of the table", "To finish"], put: function (p) { return "Put on my table, " + p; }, more: "One more", example: "Here is a table for four. Tap a dish to lay your own.", empty: "", table: function (n) { return n + (n > 1 ? " dishes" : " dish"); }, add: "Add", less: "Remove",
      today: "Today", tomorrow: "Tomorrow", lunch: "Lunch", dinner: "Dinner", late: "No room left today, pick another day.", friday: "Couscous is served on Fridays.", toFri: function (d) { return "Switch to " + d; }, send: "Send on WhatsApp", need: "Choose a time", ready: "WhatsApp opens with the message written.", sent: "Message ready. Press Send in WhatsApp.", blocked: "WhatsApp did not open. Open the message", for_: function (n) { return n + (n > 1 ? " people" : " person"); }, noDish: "You will choose the dishes when you arrive.", hi: "Hello Midatna, I would like to book:", nm: "Name", bye: "Please confirm.", total: "Total", minus: "Fewer", plus: "More", at: " at ", to: " to " }
  };
  var lang = "fr", cart = {}, st = { n: 2, day: null, time: null }, dish = null, calm = matchMedia("(prefers-reduced-motion: reduce)");
  var EX = { taktouka: 1, tajine: 1, harira: 1, chaaria: 1, gambas: 1, chebakia: 1, orange: 1 };
  try { if (localStorage.getItem("midatna-lang") === "en") lang = "en"; } catch (e) {}
  if (/[?&]lang=en/.test(location.search)) lang = "en"; if (/[?&]lang=fr/.test(location.search)) lang = "fr";
  document.querySelectorAll("[data-t]").forEach(function (e) { T.fr[e.dataset.t] = e.innerHTML; });
  function w(k) { return W[lang][k]; }
  function by(id) { return R.dishes.filter(function (d) { return d.id === id; })[0]; }
  function money(v) { return v + NB + R.currency; }
  function count() { return Object.keys(cart).reduce(function (a, k) { return a + cart[k]; }, 0); }
  function total() { return Object.keys(cart).reduce(function (a, k) { return a + cart[k] * by(k).price; }, 0); }
  function mk(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }

  /* ---- the tray ---- */
  var on = $("on"), disc = $("plate3d"), ang = 0, vel = 0, drag = null, vis = false, items = {};
  function places(ids) { // big plates outside, small bowls slip between them
    var n = ids.length, out = {}; if (!n) return out;
    if (n === 1) { out[ids[0]] = [0, 0, .5]; return out; }
    var inner = n > 6 ? ids.slice().sort(function (a, b) { return by(a).size - by(b).size; }).slice(0, n > 11 ? 4 : n > 8 ? 3 : 1) : [], ring = ids.filter(function (i) { return inner.indexOf(i) < 0; });
    var m = ring.length, tot = ring.reduce(function (a, i) { return a + by(i).size + .12; }, 0), r = m === 2 ? .235 : m === 3 ? .255 : .3, base = Math.min(m === 2 ? .43 : .39, 2 * Math.PI * r / tot * .97), a = -Math.PI / 2;
    ring.forEach(function (i) { var s = (by(i).size + .12) / tot * Math.PI * 2; a += s / 2; var d = base * by(i).size, rr = Math.min(r + .02, .465 - d / 2); if (m > 7) rr = .465 - d / 2; out[i] = [Math.cos(a) * rr, Math.sin(a) * rr, d]; a += s / 2; });
    inner.forEach(function (i, k) { var q = inner.length, e = k / q * 6.283, g = q === 1 ? 0 : .1; out[i] = [Math.cos(e) * g, Math.sin(e) * g, Math.min(.2, (q === 1 ? .22 : .17) * by(i).size * 1.1)]; });
    return out;
  }
  function lay() {
    var demo = !count(), src = demo ? EX : cart, ids = R.dishes.map(function (d) { return d.id; }).filter(function (i) { return src[i]; }), P = places(ids);
    Object.keys(items).forEach(function (k) { if (!P[k]) { var e = items[k]; delete items[k]; e.classList.add("gone"); setTimeout(function () { e.remove(); }, 420); } });
    ids.forEach(function (k, z) {
      var e = items[k], p = P[k];
      if (!e) { e = items[k] = mk("div", "dish in"); e.innerHTML = '<img src="images/t-' + k + '.webp" alt="" draggable="false"><b></b>'; e.dataset.id = k; on.appendChild(e); void e.offsetWidth; requestAnimationFrame(function () { requestAnimationFrame(function () { e.classList.remove("in"); }); }); }
      e.style.left = 50 + p[0] * 100 + "%"; e.style.top = 50 + p[1] * 100 + "%"; e.style.width = p[2] * 100 + "%"; e.querySelector("b").textContent = src[k] > 1 ? "×" + src[k] : "";
    });
    $("mida").classList.toggle("demo", demo);
  }
  function turn() { disc.style.setProperty("--a", ang + "deg"); }
  var before = 0;
  function loop(t) {
    if (!vis) return; requestAnimationFrame(loop); var dt = Math.min(50, t - before || 16); before = t; if (drag) return;
    vel *= Math.pow(.96, dt / 16); var idle = calm.matches ? 0 : .055; ang += (vel + (Math.abs(vel) < idle ? idle : 0)) * dt / 16; turn();
  }
  new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !vis) { vis = true; before = 0; requestAnimationFrame(loop); } else if (!v) vis = false; }).observe($("spin"));
  function at(e) { var b = $("spin").getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; }
  $("spin").addEventListener("pointerdown", function (e) { drag = { a: at(e), t: performance.now() }; vel = 0; $("spin").setPointerCapture(e.pointerId); });
  $("spin").addEventListener("pointermove", function (e) { if (!drag) return; var a = at(e), d = ((a - drag.a + 540) % 360) - 180, n = performance.now(); ang += d; vel = vel * .6 + d / Math.max(8, n - drag.t) * 16 * .4; drag = { a: a, t: n }; turn(); });
  ["pointerup", "pointercancel"].forEach(function (k) { $("spin").addEventListener(k, function () { drag = null; vel = Math.max(-14, Math.min(14, vel)); }); });

  /* ---- the menu ---- */
  function change(id, by_) { var v = Math.max(0, Math.min(20, (cart[id] || 0) + by_)); if (v) cart[id] = v; else delete cart[id]; paint(); }
  function build() {
    var L = $("list"); L.innerHTML = "";
    w("groups").forEach(function (g, i) {
      L.appendChild(mk("h3", "", g)); var ul = mk("ul");
      R.dishes.filter(function (d) { return d.group === i; }).forEach(function (d) {
        var li = mk("li"); li.dataset.id = d.id;
        var b = mk("button", "row", '<img src="images/t-' + d.id + '.webp" alt="" width="440" height="440" loading="lazy"><span class="nm">' + d[lang][0] + '</span><span class="aar" lang="ar" dir="rtl">' + d.ar + '</span><span class="ds">' + d[lang][1] + '</span><span class="pr">' + money(d.price) + "</span>");
        b.type = "button"; b.onclick = function () { change(d.id, 1); }; li.appendChild(b);
        var q = mk("span", "qty"), m = mk("button", "", "−"), n = mk("b"), p = mk("button", "", "+"); m.type = p.type = "button"; m.setAttribute("aria-label", w("less") + " " + d[lang][0]); p.setAttribute("aria-label", w("add") + " " + d[lang][0]);
        m.onclick = function () { change(d.id, -1); if (!cart[d.id]) b.focus({ preventScroll: true }); }; p.onclick = function () { change(d.id, 1); }; q.appendChild(m); q.appendChild(n); q.appendChild(p); li.appendChild(q); ul.appendChild(li);
      }); L.appendChild(ul);
    });
    var s = $("sets"); s.innerHTML = "";
    R.tables.forEach(function (t) { var b = mk("button", "set", t[lang]); b.type = "button"; b.onclick = function () { cart = Object.assign({}, t.items); st.n = t.people; if (t.friday) { st.day = friday(); st.time = null; } paint(); }; s.appendChild(b); });
  }

  /* ---- day and time, on the restaurant's clock ---- */
  function now() { var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: R.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; }); return { d: Date.UTC(p.year, p.month - 1, p.day), m: p.hour * 60 + p.minute }; }
  function slots(d) { var n = now(); return R.services.map(function (s) { var o = []; for (var m = s[0]; m <= s[1]; m += R.step) if (d !== n.d || m >= n.m + 45) o.push(m); return o; }); }
  function free(d) { return slots(d).some(function (s) { return s.length; }); }
  function friday() { var d = now().d; while (new Date(d).getUTCDay() !== R.couscousDay || !free(d)) d += 864e5; return d; }
  function fmt(d, o) { o.timeZone = "UTC"; return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", o).format(new Date(d)); }
  function hour(m) { var h = Math.floor(m / 60), x = m % 60, mm = (x < 10 ? "0" : "") + x; return lang === "fr" ? h + NB + "h" + (x ? NB + mm : "") : (h % 12 || 12) + (x ? ":" + mm : "") + (h < 12 ? NB + "am" : NB + "pm"); }
  function long(d) { return fmt(d, { weekday: "long", day: "numeric", month: "long" }); }
  function badDay() { return cart.couscous && R.couscousDay != null && new Date(st.day).getUTCDay() !== R.couscousDay; }

  function drawWhen() {
    var n = now(); if (st.day == null || st.day < n.d || !free(st.day)) { st.day = n.d; while (!free(st.day)) st.day += 864e5; }
    var box = $("days"), had = box.contains(document.activeElement); box.innerHTML = "";
    for (var i = 0; i < 7; i++) (function (d, i) {
      var b = mk("button", "", "<span>" + (i === 0 ? w("today") : i === 1 ? w("tomorrow") : fmt(d, { weekday: "long" })) + "</span><b>" + new Date(d).getUTCDate() + "</b>"); b.type = "button"; b.disabled = !free(d); b.setAttribute("aria-pressed", d === st.day);
      b.onclick = function () { st.day = d; paint(); }; box.appendChild(b); if (had && d === st.day) b.focus({ preventScroll: true });
    })(n.d + i * 864e5, i);
    var sl = slots(st.day), tb = $("times"), th = tb.contains(document.activeElement); tb.innerHTML = ""; if (!sl[0].concat(sl[1] || []).some(function (m) { return m === st.time; })) st.time = null;
    sl.forEach(function (s, k) { if (!s.length) return; var r = mk("div", "part", "<span>" + w(k ? "dinner" : "lunch") + "</span>"), c = mk("div", "chips"); s.forEach(function (m) { var b = mk("button", "", hour(m)); b.type = "button"; b.setAttribute("aria-pressed", m === st.time); b.onclick = function () { st.time = m; paint(); }; c.appendChild(b); if (th && m === st.time) setTimeout(function () { b.focus({ preventScroll: true }); }); }); r.appendChild(c); tb.appendChild(r); });
    var bad = badDay(); $("friday").hidden = !bad; if (bad) { $("friday").firstElementChild.textContent = w("friday"); $("toFri").textContent = w("toFri")(long(friday())); }
  }
  $("toFri").onclick = function () { st.day = friday(); paint(); };
  $("less").onclick = function () { st.n = Math.max(1, st.n - 1); paint(); }; $("more").onclick = function () { st.n = Math.min(R.maxPeople, st.n + 1); paint(); };

  function paint() {
    lay(); drawWhen(); var c = count();
    document.querySelectorAll("#list li").forEach(function (li) { var q = cart[li.dataset.id] || 0; li.classList.toggle("has", !!q); li.querySelector(".qty b").textContent = q || ""; });
    $("hint").textContent = c ? "" : w("example"); $("total").textContent = c ? w("table")(c) + ", " + money(total()) : ""; $("sum").hidden = !c;
    $("count").hidden = !c; $("count").textContent = c; $("n").textContent = st.n; $("less").disabled = st.n <= 1; $("more").disabled = st.n >= R.maxPeople;
    $("less").setAttribute("aria-label", w("minus")); $("more").setAttribute("aria-label", w("plus"));
    var h = "<p><b>" + w("for_")(st.n) + "</b><br>" + long(st.day) + (st.time != null ? w("at") + hour(st.time) : "") + "</p>";
    h += c ? "<ul>" + R.dishes.filter(function (d) { return cart[d.id]; }).map(function (d) { return "<li><span>" + (cart[d.id] > 1 ? cart[d.id] + " × " : "") + d[lang][0] + "</span><span>" + money(d.price * cart[d.id]) + "</span></li>"; }).join("") + "</ul><p class=tot><span>" + w("total") + "</span><span>" + money(total()) + "</span></p>" : "<p>" + w("noDish") + "</p>";
    $("slip").innerHTML = h; $("send").textContent = st.time == null ? w("need") : w("send"); $("note").textContent = st.time == null ? "" : w("ready"); putLabel();
  }
  function putLabel() { if (dish) $("put").textContent = cart[dish] ? w("more") + " (" + cart[dish] + ")" : w("put")(money(by(dish).price)); }
  $("clear").onclick = function () { cart = {}; paint(); };
  $("info").addEventListener("dish", function (e) { dish = e.detail.id; $("say").textContent = e.detail[lang]; $("say").dataset.i = R.scenes.indexOf(e.detail); putLabel(); });
  $("put").onclick = function () { change(dish, 1); $("put").classList.remove("pop"); void $("put").offsetWidth; $("put").classList.add("pop"); };

  function message() {
    var l = [w("hi"), w("for_")(st.n) + ", " + long(st.day) + w("at") + hour(st.time)], nm = $("who").value.trim(); if (nm) l.push(w("nm") + (lang === "fr" ? " : " : ": ") + nm);
    R.dishes.forEach(function (d) { if (cart[d.id]) l.push("- " + cart[d.id] + " " + d[lang][0]); }); if (count()) l.push(w("total") + (lang === "fr" ? " : " : ": ") + money(total())); l.push(w("bye")); return l.join("\n").replace(/\u00a0/g, " ");
  }
  $("form").addEventListener("submit", function (e) {
    e.preventDefault(); if (st.time != null && !slots(st.day).some(function (s) { return s.indexOf(st.time) > -1; })) { st.time = null; paint(); }
    var go = function (id) { var x = $(id); x.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" }); var b = x.querySelector("button:not(:disabled)"); if (b) b.focus({ preventScroll: true }); };
    if (st.time == null) return go("times"); if (badDay()) return go("friday");
    var url = "https://wa.me/" + R.whatsapp + "?text=" + encodeURIComponent(message()), win = window.open(url, "_blank"); if (win) { win.opener = null; $("note").textContent = w("sent"); }
    else { $("note").innerHTML = ""; var a = mk("a", "", w("blocked")); a.href = url; a.target = "_blank"; a.rel = "noopener"; $("note").appendChild(a); }
  });

  function speak() {
    document.documentElement.lang = lang; document.title = w("title"); document.querySelectorAll("[data-t]").forEach(function (e) { e.innerHTML = T[lang][e.dataset.t]; });
    var b = $("lang"); b.textContent = lang === "fr" ? "English" : "Français"; b.lang = lang === "fr" ? "en" : "fr"; $("addr").textContent = R.address[lang];
    [["hl", 0], ["hd", 1]].forEach(function (x) { var s = R.services[x[1]]; $(x[0]).textContent = hour(s[0]) + w("to") + hour(s[1]); });
    if ($("say").dataset.i) $("say").textContent = R.scenes[$("say").dataset.i][lang]; build(); paint();
  }
  $("lang").onclick = function () { lang = lang === "fr" ? "en" : "fr"; try { localStorage.setItem("midatna-lang", lang); } catch (e) {} speak(); };
  // header colours follow the section under it
  var secs = [].slice.call(document.querySelectorAll("main>section,footer")), head = $("top");
  function tint() { var y = 40, c = "repas"; secs.forEach(function (s) { if (s.getBoundingClientRect().top <= y) c = s.id || "foot"; }); if (head.dataset.on !== c) head.dataset.on = c; document.body.classList.toggle('atable', c === 'mida'); }
  addEventListener("scroll", tint, { passive: true }); tint(); speak();
})();
