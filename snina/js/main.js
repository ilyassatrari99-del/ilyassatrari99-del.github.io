(function () {
  "use strict";
  var C = window.CABINET, $ = function (i) { return document.getElementById(i); }, root = document.documentElement;
  var small = Math.min(innerWidth, screen.width || innerWidth) <= 800, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var L = /[?&]lang=en/.test(location.search) ? "en" : "fr", en = L === "en";
  var EN = {
    skip: "Go to the appointment request", book: "Appointment", h1: "Say aaah.", lead: "A dental practice where you are shown everything before we touch it.", show: "Show where it hurts",
    said: "We look, we explain, and nothing starts without your yes.", hWhere: "Show us where.", sWhere: "Turn the model with your finger, then touch the tooth.", list: "Or choose from the list",
    feel: "What is bothering you?", since: "Since when?", when: "Which day suits you?", send: "Send on WhatsApp", note: "This site stores nothing: the message leaves from your own WhatsApp, and the practice confirms the time.",
    hTools: "Nothing hidden on the tray.", sTools: "Touch an instrument: what it is for, and what you will feel.", hCare: "The dentist’s words, made plain.", hFirst: "Your first visit",
    hHand: "Raise your hand, we stop.", sHand: "You cannot talk with your mouth open. So this is our rule: one raised hand and everything stops. We explain, we wait, and we carry on when you say so.",
    bye: "See you soon, teeth and all.", ask: "Ask for an appointment", hoursT: "Opening hours", addrT: "Address", telT: "Phone", demoT: "Example site", demo: "Invented practice, Pexels photos. Made by ilyas codes."
  };
  var T = en ? {
    open: "Open now", closed: "Closed now", close: "Closed", right: "Your right side", front: "Front", left: "Your left side", rs: "your right", ls: "your left", group: "View of the model",
    none: "Touch a tooth on the model. We will tell you what dentists call it.", pickp: "Choose…", gum: "The gums", all: "All over", dunno: "I don’t know", we: "for us, it is tooth ", rm: "Remove",
    am: "Morning", pm: "Afternoon", use: "What it is for: ", feel: "What you feel: ", needT: "Touch a tooth, or say what is bothering you.", quad: ["upper right", "upper left", "lower left", "lower right"],
    name: ["central incisor", "lateral incisor", "canine", "first premolar", "second premolar", "first molar", "second molar", "wisdom tooth"],
    alert: "Do not wait for a reply here. Call the practice now", alert2: "If you have trouble breathing or swallowing, go to the emergency room or call 141.",
    msg: ["Hello, I would like an appointment.", "Where: ", "What I feel: ", "Since: ", "Best day: "],
    steps: ["You tell us what is bothering you. If you sent the message, we have already read it.", "We look at every tooth, with an X-ray only if it is useful.", "We show you the picture and what we see, in everyday words.", "You leave with a written quote. You decide at home, without pressure."],
    alt: { xray: "A dentist points at a tooth on an X-ray for the patient", hand: "A smiling dentist raises a hand next to the chair" }, cap: { implant: "An implant on a demonstration model, between two natural teeth.", bagues: "Brackets and wire on a demonstration model." }
  } : {
    open: "Ouvert maintenant", closed: "Fermé en ce moment", close: "Fermé", right: "Votre côté droit", front: "De face", left: "Votre côté gauche", rs: "votre droite", ls: "votre gauche", group: "Vue du modèle",
    none: "Touchez une dent sur le modèle. On vous dira comment les dentistes l’appellent.", pickp: "Choisir…", gum: "La gencive", all: "Un peu partout", dunno: "Je ne sais pas", we: "pour nous, c’est la ", rm: "Retirer",
    am: "Le matin", pm: "L’après-midi", use: "À quoi ça sert : ", feel: "Ce que vous sentez : ", needT: "Touchez une dent, ou dites-nous ce qui vous gêne.", quad: ["en haut à droite", "en haut à gauche", "en bas à gauche", "en bas à droite"],
    name: ["incisive centrale", "incisive latérale", "canine", "première prémolaire", "deuxième prémolaire", "première molaire", "deuxième molaire", "dent de sagesse"],
    alert: "N’attendez pas une réponse ici. Appelez le cabinet maintenant", alert2: "Si vous avez du mal à respirer ou à avaler, allez aux urgences ou appelez le 141.",
    msg: ["Bonjour, je voudrais un rendez-vous.", "Où : ", "Ce que je sens : ", "Depuis : ", "Jour qui m’arrange : "],
    steps: ["Vous racontez ce qui vous gêne. Si vous avez envoyé le message, on l’a déjà lu.", "On regarde chaque dent, avec une radio seulement si elle est utile.", "On vous montre l’image et ce qu’on y voit, avec des mots de tous les jours.", "Vous repartez avec un devis écrit. Vous décidez chez vous, sans pression."],
    alt: { xray: "Une dentiste montre une dent à sa patiente sur une radio", hand: "Une dentiste souriante lève la main à côté du fauteuil" }, cap: { implant: "Un implant sur un modèle de démonstration, entre deux dents naturelles.", bagues: "Des attaches et un fil sur un modèle de démonstration." }
  };
  root.lang = L;
  if (en) { document.title = "Snina, dental practice"; document.querySelectorAll("[data-t]").forEach(function (e) { if (EN[e.dataset.t]) e.textContent = EN[e.dataset.t]; }); }
  document.querySelectorAll("[data-alt]").forEach(function (e) { e.alt = T.alt[e.dataset.alt]; });
  $("lang").textContent = en ? "Français" : "English"; $("lang").lang = en ? "fr" : "en";
  $("lang").onclick = function () { location.search = en ? "" : "?lang=en"; };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(txt, on) { var b = el("button", "", txt); b.type = "button"; b.setAttribute("aria-pressed", "false"); b.onclick = on; return b; }
  function press(b, v) { b.setAttribute("aria-pressed", v ? "true" : "false"); }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(p, a, b) { p = clamp((p - a) / (b - a)); return p * p * (3 - 2 * p); }

  /* opening hours, on the practice's clock */
  var now = new Date(new Date().toLocaleString("en-US", { timeZone: C.timeZone })), h = now.getHours() + now.getMinutes() / 60, today = C.hours[now.getDay()], isOpen = !!today && h >= today[0] && h < today[1];
  $("status").textContent = isOpen ? T.open : T.closed; $("status").classList.toggle("on", isOpen);
  function hm(x) { var m = Math.round(x % 1 * 60); return en ? Math.floor(x) + ":" + ("0" + m).slice(-2) : Math.floor(x) + " h" + (m ? " " + m : ""); }
  function wd(d, f) { var s = new Date(2023, 0, 1 + d).toLocaleDateString(en ? "en-GB" : "fr-FR", { weekday: f || "long" }); return s.charAt(0).toUpperCase() + s.slice(1); }
  var rows = [], d;
  [1, 2, 3, 4, 5, 6, 0].forEach(function (d) { var k = C.hours[d] ? hm(C.hours[d][0]) + (en ? " to " : " à ") + hm(C.hours[d][1]) : T.close, l = rows[rows.length - 1]; if (l && l.k === k) l.b = d; else rows.push({ a: d, b: d, k: k }); });
  $("hours").textContent = rows.map(function (r) { return wd(r.a) + (r.a !== r.b ? (en ? " to " : " à ") + (en ? wd(r.b) : wd(r.b).toLowerCase()) : "") + " : " + r.k; }).join("\n").replace(/ :/g, en ? ":" : " :");
  $("addr").textContent = C.address[L];
  if (C.phone) { var tl = el("a", "", C.phoneText[L]); tl.href = "tel:" + C.phone; $("tel").appendChild(tl); } else $("tel").textContent = C.phoneText[L];

  /* the header takes the colour of the section under it */
  var bars = [].slice.call(document.querySelectorAll("[data-bar]")), top_ = $("top"), theme = document.querySelector("meta[name=theme-color]");
  function bar(deep) {
    var c = "mint", first = false; bars.forEach(function (s, i) { if (s.getBoundingClientRect().top <= 78) { c = s.dataset.bar; first = !i; } });
    if (first && deep) c = "wine"; var k = "top " + c + (first ? " see" : ""); if (top_.className !== k) { top_.className = k; theme.content = c === "wine" ? "#35091f" : c === "milk" ? "#e9f4f1" : "#8fc7bb"; }
  }

  /* 1. the mouth opens with the scroll */
  var walk = $("accueil"), stage = $("stage"), hello = $("hello"), said = $("said"), aaa = $("aaa"), mouth = $("mouth"), jaw = null, W = 0, H = 0, wide = true, cur = 0, raf = 0, seen = true, t0 = 0, lastN = -1;
  try { jaw = Jaw($("jaw"), small); } catch (e) { jaw = null; }
  if (!jaw) { root.classList.add("flat"); $("still").src = "images/m-f-m.webp"; $("still2").src = "images/m-f-m.webp"; }
  function goal() { var r = walk.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); }
  function size() {
    W = stage.clientWidth; H = stage.clientHeight; wide = W > 800 && W > H; if (jaw) jaw.size(W, H);
    aaa.style.fontSize = "200px"; if (pk) pk.size();
  }
  function paint(p, t) {
    var hi = t0 && !calm ? clamp((t - t0) / 1500) : 1, yawn = hi < 1 ? Math.pow(Math.sin(hi * Math.PI), 2) * .2 : 0;
    var go = seg(p, 0, .42), end = seg(p, .62, .74);
    var hb = hello.getBoundingClientRect().height, r0, x0, y0;
    if (wide) { r0 = Math.min(H * .43, W * .25); x0 = W * .235; y0 = H * .03; }
    else { var free = H - hello.offsetTop - hb; r0 = Math.min(W * .56, free * .52); x0 = 0; y0 = H / 2 - free / 2 + 4; }
    var r1 = wide ? Math.max(H * .62, W * .34) : Math.max(W * .82, H * .36), r = r0 + (r1 - r0) * go;
    // once open, the jaws leave room for the words
    var s = { x: x0 * (1 - go), y: y0 * (1 - go), r: r, open: Math.max(seg(p, .1, .74) * H * (wide ? .62 : .52) / (1.5 * r1), yawn), turn: wide ? -6 * (1 - go) * (1 - yawn * 3) : 0, tilt: 0 };
    if (jaw) jaw.draw(s);
    var hide = 1 - seg(p, .03, .16); hello.style.opacity = hide; hello.style.visibility = hide ? "visible" : "hidden"; hello.style.translate = "0 " + (-60 * (1 - hide)).toFixed(1) + "px";
    var gap = s.open * 1.5 * r, big = Math.pow(seg(p, .1, .5), 1.5) * Math.sqrt(W * W + H * H) * .72;
    mouth.style.transform = "translate(" + (W / 2 + s.x - 500) + "px," + (H / 2 + s.y - 500) + "px) scale(" + (big / 500).toFixed(3) + ")";
    var a = Math.min(1, seg(p, .2, .3)) * (1 - seg(p, .58, .66)), n = 1 + Math.floor(seg(p, .2, .6) * 6.99);
    if (n !== lastN) { aaa.textContent = new Array(n + 1).join("a"); lastN = n; }
    var fs = Math.min(gap * .82, W * 1.45 / Math.max(3, n)); aaa.style.opacity = a; aaa.style.visibility = a ? "visible" : "hidden"; aaa.style.transform = "translate(" + s.x.toFixed(1) + "px," + s.y.toFixed(1) + "px) scale(" + (fs / 200).toFixed(3) + ") translateY(-59%)";
    said.style.opacity = end; said.style.visibility = end > .02 ? "visible" : "hidden";
    bar(big > H / 2 + s.y - 20); return hi < 1;
  }
  function frame(t) {
    raf = 0; var g = goal(), k = calm ? 1 : .2; cur += (g - cur) * k; if (Math.abs(g - cur) < .0004) cur = g;
    var more = paint(cur, t); if (seen && (more || cur !== g)) raf = requestAnimationFrame(frame);
  }
  function ask() { if (!raf && seen) raf = requestAnimationFrame(frame); }

  /* 2. turn the model, touch a tooth */
  var chosen = [], word = "", pk = null, host = $("turn");
  function where(id) { return T.quad[Math.floor(id / 10) - 1]; }
  function nameOf(id) { return T.name[id % 10 - 1]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function Picker() {
    var J; try { J = Jaw($("pick"), small); } catch (e) { return null; } if (!J) return null;
    var turn = 0, aim = 0, id = 0, run = false, vis = false, w = 1, hh = 1, lit = {}, hov = 0, down = null, tick = 0, last = 0;
    function st() { return { x: 0, y: 0, r: Math.min(hh * .52, w * .54), turn: turn, tilt: 0, open: 0 }; }
    // speed follows the clock, not the number of frames: a slow phone turns the model just as fast
    function loop(now) {
      var dt = last ? Math.min(400, now - last) / 1000 : .016, ease = function (v) { return calm ? 1 : 1 - Math.exp(-v * dt); };
      id = 0; var d = aim - turn, busy = false; turn += d * ease(11); if (Math.abs(d) < .15) turn = aim; else busy = true;
      Object.keys(lit).forEach(function (k) { var e = lit[k], on = chosen.indexOf(+k) >= 0 ? 1 : 0, ho = +k === hov ? 1 : 0; e.a += (on - e.a) * ease(22); e.b += (ho - e.b) * ease(26); if (Math.abs(on - e.a) < .01) e.a = on; if (Math.abs(ho - e.b) < .01) e.b = ho; if (e.a !== on || e.b !== ho) busy = true; J.light(+k, e.a, e.b); });
      J.draw(st()); $("sa").style.opacity = $("sb").style.opacity = Math.abs(turn) < 12 ? 1 : 0; last = busy ? now : 0; if (busy && vis) go();
    }
    function go() { if (!id && vis) id = requestAnimationFrame(loop); }
    function mark(k) { if (k && !lit[k]) lit[k] = { a: 0, b: 0 }; }
    function snap() { var v = aim > 35 ? 70 : aim < -35 ? -70 : 0; view(v); }
    function view(v) { aim = v; [70, 0, -70].forEach(function (x, i) { press($("views").children[i], x === v); }); go(); }
    function at(e) { var r = host.getBoundingClientRect(); return J.pick(e.clientX - r.left, e.clientY - r.top, e.pointerType === "mouse" ? 4 : 16, st()); }
    host.addEventListener("pointerdown", function (e) { if (e.button) return; down = { x: e.clientX, y: e.clientY, a: aim, m: 0 }; });
    host.addEventListener("pointermove", function (e) {
      if (down) { var dx = e.clientX - down.x; if (!down.m && Math.abs(dx) > 7) { down.m = 1; host.classList.add("drag"); try { host.setPointerCapture(e.pointerId); } catch (x) { } } if (down.m) { aim = Math.max(-82, Math.min(82, down.a + dx / w * 190)); go(); } return; }
      if (e.pointerType !== "mouse" || turn !== aim || tick) return;
      tick = requestAnimationFrame(function () { tick = 0; var k = at(e); if (k !== hov) { hov = k; mark(k); host.classList.toggle("hit", !!k); go(); } });
    });
    function up(e, off) { if (!down) return; var m = down.m; down = null; host.classList.remove("drag"); if (m) snap(); else if (!off && Math.abs(aim - turn) < 4) { var k = at(e); if (k) toggle(k); } }
    host.addEventListener("pointerup", function (e) { up(e); }); host.addEventListener("pointercancel", function (e) { up(e, true); });
    host.addEventListener("pointerleave", function () { if (hov) { hov = 0; host.classList.remove("hit"); go(); } });
    new IntersectionObserver(function (x) { vis = x[0].isIntersecting; if (vis) { if (!run) { run = true; J.load("f").then(function () { go(); return J.all(); }).then(go, function () { }); } go(); } }, { rootMargin: "300px" }).observe(host);
    return { size: function () { w = host.clientWidth; hh = host.clientHeight; J.size(w, hh); go(); }, go: go, mark: mark, view: view, face: function (k) { var n = k % 10, q = Math.floor(k / 10); view(n < 4 ? 0 : q === 1 || q === 4 ? 70 : -70); } };
  }
  $("views").setAttribute("aria-label", T.group);
  [[70, T.right], [0, T.front], [-70, T.left]].forEach(function (v) { var b = btn(v[1], function () { if (pk) pk.view(v[0]); }); press(b, !v[0]); $("views").appendChild(b); });
  $("sa").textContent = T.rs; $("sb").textContent = T.ls;

  function toggle(k) { var i = chosen.indexOf(k); word = ""; if (i >= 0) chosen.splice(i, 1); else { chosen.push(k); if (chosen.length > 4) chosen.shift(); } if (pk) { pk.mark(k); pk.go(); } card(); }
  function card() {
    var b = $("teeth"); b.textContent = ""; $("need").textContent = "";
    if (!chosen.length) { b.appendChild(el("p", "none", word || T.none)); if (word) b.firstChild.style.fontWeight = 700; return; }
    chosen.forEach(function (k) {
      var r = el("div", "tooth"), s = el("span"), x = btn("", function () { toggle(k); }); r.appendChild(el("b", "", k)); s.appendChild(el("i", "", cap(nameOf(k)) + ", " + where(k))); if (chosen.length === 1) s.appendChild(document.createTextNode(cap(T.we) + k + "."));
      x.removeAttribute("aria-pressed"); x.setAttribute("aria-label", T.rm + " " + k); x.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>'; r.appendChild(s); r.appendChild(x); b.appendChild(r);
    });
  }
  var list = $("list"), opt = function (p, v, t) { var o = el("option", "", t); o.value = v; p.appendChild(o); };
  opt(list, "", T.pickp); opt(list, "w0", T.dunno); opt(list, "w1", T.gum); opt(list, "w2", T.all);
  [1, 2, 4, 3].forEach(function (q) { var g = el("optgroup"); g.label = cap(T.quad[q - 1]); for (var n = 1; n < 9; n++) opt(g, q * 10 + n, cap(T.name[n - 1]) + " (" + (q * 10 + n) + ")"); list.appendChild(g); });
  list.onchange = function () { var v = list.value; list.value = ""; if (!v) return; if (v[0] === "w") { chosen.slice().forEach(function (k) { if (pk) pk.mark(k); }); chosen = []; word = [T.dunno, T.gum, T.all][+v[1]]; if (pk) pk.go(); card(); return; } if (chosen.indexOf(+v) < 0) toggle(+v); if (pk) pk.face(+v); };

  var feel = {}, since = "", day = null, half = "";
  function refresh() {
    [].forEach.call($("feel").children, function (b, i) { press(b, feel[C.feelings[i].id]); });
    [].forEach.call($("since").children, function (b, i) { press(b, since === C.since[i].id); });
    [].forEach.call($("days").children, function (b, i) { press(b, day === i); });
    [].forEach.call($("half").children, function (b, i) { press(b, half === "ap"[i]); });
    $("half").children[1].hidden = day != null && next[day].h[1] <= 13; $("fsSince").hidden = !!feel.none; $("need").textContent = "";
    var u = C.feelings.some(function (f) { return f.urgent && feel[f.id]; }), a = $("alert");
    if (u && a.hidden) { a.textContent = ""; a.append(T.alert + (en ? ": " : " : ")); if (C.phone) { var l = el("a", "", C.phoneText[L]); l.href = "tel:" + C.phone; a.append(l); } else a.append(C.phoneText[L]); a.append(". " + T.alert2); }
    a.hidden = !u;
  }
  C.feelings.forEach(function (f) { $("feel").appendChild(btn(f[L], function () { var v = !feel[f.id]; if (v && f.id === "none") feel = {}; if (v) feel.none = false; feel[f.id] = v; refresh(); })); });
  C.since.forEach(function (s) { $("since").appendChild(btn(s[L], function () { since = since === s.id ? "" : s.id; refresh(); })); });
  var next = [];
  for (d = 1; next.length < 6 && d < 21; d++) { var q = new Date(now); q.setDate(q.getDate() + d); if (C.hours[q.getDay()]) next.push({ d: q, h: C.hours[q.getDay()] }); }
  next.forEach(function (n, i) { var b = btn("", function () { day = day === i ? null : i; if (day != null && n.h[1] <= 13 && half === "p") half = ""; refresh(); }), loc = en ? "en-GB" : "fr-FR"; b.append(n.d.toLocaleDateString(loc, { weekday: "short" })); b.appendChild(el("b", "", n.d.getDate())); b.append(n.d.toLocaleDateString(loc, { month: "short" })); $("days").appendChild(b); });
  [["a", T.am], ["p", T.pm]].forEach(function (x) { $("half").appendChild(btn(x[1], function () { half = half === x[0] ? "" : x[0]; refresh(); })); });
  function message() {
    var m = [T.msg[0]], f = C.feelings.filter(function (x) { return feel[x.id]; }).map(function (x) { return x[L].toLowerCase(); }), s = C.since.filter(function (x) { return x.id === since; })[0], w = [];
    if (chosen.length) m.push(T.msg[1] + chosen.map(function (k) { return k + " (" + nameOf(k) + ", " + where(k) + ")"; }).join(" + ")); else if (word) m.push(T.msg[1] + word.toLowerCase());
    if (f.length) m.push(T.msg[2] + f.join(", ")); if (s && !feel.none) m.push(T.msg[3] + s[L].toLowerCase());
    if (day != null) w.push(next[day].d.toLocaleDateString(en ? "en-GB" : "fr-FR", { weekday: "long", day: "numeric", month: "long" })); if (half) w.push((half === "a" ? T.am : T.pm).toLowerCase());
    if (w.length) m.push(T.msg[4] + w.join(", ")); return m.join("\n");
  }
  $("card").onsubmit = function (e) {
    e.preventDefault(); var any = chosen.length || word || Object.keys(feel).some(function (k) { return feel[k]; });
    if (!any) { $("need").textContent = T.needT; return; }
    window.open("https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(message()), "_blank", "noopener");
  };

  /* 3. the tray */
  var HT = [797, 769, 727, 1020, 831];
  function tool(i) { var t = C.tools[i][L], b = $("tell"); b.textContent = ""; b.appendChild(el("h3", "", t[0])); [T.use, T.feel].forEach(function (k, j) { var p = el("p"); p.appendChild(el("strong", "", k)); p.append(t[j + 1]); b.appendChild(p); }); [].forEach.call($("rack").children, function (x, j) { press(x, i === j); }); }
  C.tools.forEach(function (t, i) { var b = btn("", function () { tool(i); }), m = el("img"); m.src = "images/tool" + t.id + ".webp"; m.alt = t[L][0]; m.loading = "lazy"; m.width = [85, 162, 89, 102, 375][t.id]; m.height = 620; m.style.setProperty("--s", HT[t.id] / 1020); b.appendChild(m); $("rack").appendChild(b); });
  tool(0);

  /* 4. plain words */
  function shot(n) { var i = $("shot").firstElementChild; i.src = "images/" + n + ".webp"; i.alt = ""; $("shotcap").textContent = T.cap[n]; }
  C.care.forEach(function (c, i) {
    var hd = el("h3"), b = el("button", "", c[L][0]), w = el("div"), p = el("p", "", c[L][1]); b.type = "button"; p.id = "care" + i; b.setAttribute("aria-controls", p.id); w.appendChild(p); hd.appendChild(b);
    function set(v) { hd.classList.toggle("on", v); b.setAttribute("aria-expanded", v); if (v && c.photo) shot(c.photo); }
    hd.set = set; set(i === 0); b.onclick = function () { var v = !hd.classList.contains("on"); [].forEach.call($("care").children, function (x) { if (x.set) x.set(false); }); set(v); };
    $("care").appendChild(hd); $("care").appendChild(w);
  });
  shot("implant");
  T.steps.forEach(function (s) { $("steps").appendChild(el("li", "", s)); });

  /* start */
  pk = Picker(); refresh(); card(); size(); cur = goal();
  var lw = innerWidth, lh = innerHeight;
  addEventListener("resize", function () { if (innerWidth === lw && small && Math.abs(innerHeight - lh) < 130) return; lw = innerWidth; lh = innerHeight; size(); ask(); });
  addEventListener("scroll", function () { if (seen) ask(); else bar(false); }, { passive: true });
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; ask(); }).observe(walk);
  if (jaw) { jaw.load("f").then(function () { if (cur < .02) t0 = performance.now(); ask(); }); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ask);
  ask();
})();
