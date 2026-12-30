(function () {
  "use strict";
  var A = window.ATELIER, W = window.WALL, $ = function (i) { return document.getElementById(i); }, all = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var en = /[?&]lang=en/.test(location.search), L = en ? 1 : 0, T = en ? window.EN.ui : window.FR, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var t = function (k, o) { return T[k].replace(/\{(\w)\}/g, function (m, x) { return o[x]; }); }, say = function (v) { return Array.isArray(v) ? v[L] : v; };
  var num = function (v, d) { return v.toLocaleString(en ? "en-GB" : "fr-FR", { maximumFractionDigits: d === undefined ? 1 : d }); }, cash = function (v) { return num(Math.round(v / 10) * 10, 0) + " DH"; };
  var by = function (list, id) { return list.filter(function (x) { return x.id === id; })[0] || list[0]; }, esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };

  if (en) {
    document.documentElement.lang = "en"; document.title = window.EN.title;
    all("[data-t]").forEach(function (e) { var v = window.EN.t[e.dataset.t]; if (v) e.innerHTML = v; });
    all("[data-a]").forEach(function (e) { var v = window.EN.aria[e.dataset.a]; if (v) e.setAttribute("aria-label", v); });
    var lg = $("lang"); lg.href = location.pathname; lg.textContent = "Français"; lg.lang = lg.hreflang = "fr";
  }

  // ---- what the visitor has chosen
  var st = { model: A.models[0], w: 140, h: 120, colour: A.colours[1], glass: "double", look: "clair", extras: {}, view: A.views[0], open: 0, roll: 0, marks: 0, y0: 100, fmt: function (v) { return num(v) + " cm"; } };
  var editing = null, items = [], openTo = 0, rollTo = 0, step = "wide";
  try { items = JSON.parse(localStorage.getItem("deffa") || "[]"); if (!Array.isArray(items)) items = []; } catch (e) { items = []; }
  items = items.filter(function (i) { return i && i.w > 0 && i.h > 0; });
  function keep() { try { localStorage.setItem("deffa", JSON.stringify(items)); } catch (e) { /* private mode: the list lives until the page closes */ } }

  function price(o) {
    var m = by(A.models, o.model), c = by(A.colours, o.colour), a = Math.max(A.minArea, o.w * o.h / 1e4);
    var s = m.perM2 * (1 + c.extra) + by(A.glass, o.glass).perM2 + by(A.looks, o.look).perM2;
    A.extras.forEach(function (x) { if (o.extras.indexOf(x.id) >= 0) s += x.perM2; }); return a * s;
  }
  function pick() { return { model: st.model.id, w: st.w, h: st.h, colour: st.colour.id, glass: st.glass, look: st.look, extras: A.extras.filter(function (x) { return st.extras[x.id]; }).map(function (x) { return x.id; }) }; }

  // ---- workshop drawing. The dashed triangle has its base on the hinges, its point on the handle.
  function elev(m, w, h, dims) {
    var k = 100 / Math.max(w, h), a = w * k, b = h * k, s = "", f = 4, n = m.leaves, i, iw = a - 2 * f, lw = iw / n;
    s += '<rect x="0" y="0" width="' + a + '" height="' + b + '"/>';
    for (i = 0; i < n; i++) {
      var x = f + i * lw, y = f, hh = b - 2 * f; s += '<rect x="' + x + '" y="' + y + '" width="' + lw + '" height="' + hh + '"/>'; var g = Math.min(4, lw / 6); s += '<rect class="gl" x="' + (x + g) + '" y="' + (y + g) + '" width="' + (lw - 2 * g) + '" height="' + (hh - 2 * g) + '"/>';
      var cx = x + lw / 2, cy = b / 2;
      if (m.draw === "slide" && i < n - 1) s += '<path d="M' + (cx - 7) + " " + cy + "h14m-5 -5l5 5l-5 5" + '"/>';
      if (m.draw === "slide" && i === n - 1) s += '<path d="M' + (cx + 7) + " " + cy + "h-14m5 -5l-5 5l5 5" + '"/>';
      if (m.draw === "turn") s += '<path class="sw" d="' + (i === 0 ? "M" + x + " " + y + "L" + (x + lw) + " " + cy + "L" + x + " " + (y + hh) : "M" + (x + lw) + " " + y + "L" + x + " " + cy + "L" + (x + lw) + " " + (y + hh)) + '"/>';
      if (m.draw === "tilt") s += '<path class="sw" d="M' + x + " " + (y + hh) + "L" + cx + " " + y + "L" + (x + lw) + " " + (y + hh) + '"/>';
    }
    if (!dims) return '<svg class="elev" viewBox="-2 -2 ' + (a + 4) + " " + (b + 4) + '" aria-hidden="true">' + s + "</svg>";
    s += '<path class="d" d="M0 -5V-18M' + a + " -5V-18M0 -12H" + a + "M" + (a + 5) + " 0H" + (a + 18) + "M" + (a + 5) + " " + b + "H" + (a + 18) + "M" + (a + 12) + " 0V" + b + "M-3 -9l6 -6M" + (a - 3) + " -9l6 -6M" + (a + 9) + " 3l6 -6M" + (a + 9) + " " + (b + 3) + 'l6 -6"/><text x="' + a / 2 + '" y="-19">' + num(w) + '</text><text transform="translate(' + (a + 28) + " " + b / 2 + ') rotate(-90)">' + num(h) + "</text>";
    return '<svg class="elev" viewBox="-6 -36 ' + (a + 44) + " " + (b + 42) + '" role="img" aria-label="' + esc(say(m.name) + ", " + num(w) + " × " + num(h) + " cm") + '">' + s + "</svg>";
  }

  // ---- choices
  function radios(box, list, html, get, set) {
    box.setAttribute("role", "radiogroup"); box.innerHTML = list.map(function (x) { return '<button type="button" role="radio" data-id="' + x.id + '">' + html(x) + "</button>"; }).join("");
    var bs = all("button", box);
    box.sync = function () { bs.forEach(function (b) { var on = b.dataset.id === get(); b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; }); };
    box.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { set(by(list, b.dataset.id)); box.sync(); } });
    box.addEventListener("keydown", function (e) {
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault();
      var i = (bs.indexOf(document.activeElement) + d + bs.length) % bs.length; bs[i].focus(); set(by(list, bs[i].dataset.id)); box.sync();
    });
    box.sync();
  }
  radios($("models"), A.models, function (m) { return elev(m, m.start[0], m.start[1]) + "<span>" + say(m.name) + "</span>"; }, function () { return st.model.id; }, function (m) {
    if (m === st.model) return; var was = st.model; st.model = m; st.open = 0;
    // keep the visitor's own figures when the new model accepts them
    if (!touched || !!m.door !== !!was.door) { st.w = m.start[0]; st.h = m.start[1]; }
    st.w = clamp(st.w, m.w); st.h = clamp(st.h, m.h); $("wm").textContent = $("hm").textContent = ""; showSizes(); openTo = 0; if (m.draw !== "fixed") peek(); changed(); aim();
  });
  radios($("colours"), A.colours, function (c) { return "<i " + (c.wood ? 'class="wood"' : 'style="--c:rgb(' + c.rgb + ')"') + '></i><span><b>' + say(c.name) + "</b><small>" + say(c.ref) + "</small></span>"; }, function () { return st.colour.id; }, function (c) { st.colour = c; changed(); });
  radios($("looks"), A.looks, function (x) { return say(x.name); }, function () { return st.look; }, function (x) { st.look = x.id; if (x.id === "sable") load(st.view.id + "-flou"); changed(); });
  radios($("views"), A.views, function (x) { return say(x.name); }, function () { return st.view.id; }, function (x) { load(x.id, function () { st.view = x; $("views").sync(); ask(); }); load(x.id + "-flou"); });
  $("glass").innerHTML = A.glass.map(function (x) { return '<label><input type="radio" name="glass" value="' + x.id + '"' + (x.id === st.glass ? " checked" : "") + "><div><b>" + say(x.name) + "</b><span>" + say(x.use) + "</span></div></label>"; }).join("");
  $("extras").innerHTML = A.extras.map(function (x) { return '<label><input type="checkbox" value="' + x.id + '"><div><b>' + say(x.name) + "</b><span>" + say(x.use) + "</span></div></label>"; }).join("");
  $("glass").addEventListener("change", function (e) { st.glass = e.target.value; changed(); });
  $("extras").addEventListener("change", function (e) { st.extras[e.target.value] = e.target.checked; if (e.target.value === "volet") { $("rollBox").hidden = !e.target.checked; rollTo = e.target.checked ? $("roll").value / 100 : 0; } changed(); });
  $("roll").addEventListener("input", function () { rollTo = st.roll = this.value / 100; ask(); });
  $("where").innerHTML = A.rooms.map(function (r, i) { return '<option value="' + i + '">' + r[L] + "</option>"; }).join("");
  $("where").addEventListener("change", fiche); $("qty").addEventListener("change", fiche);

  // ---- sizes: a tape measure, a figure, or the window itself
  var touched = false, tapes = {};
  function clamp(v, r) { return Math.max(r[0], Math.min(r[1], v)); }
  function parse(s) { s = String(s).trim().replace(",", ".").replace(/\s*cm$/i, ""); return /^\d+(\.\d+)?$/.test(s) ? Math.round(parseFloat(s) * 10) / 10 : NaN; }
  function put(k, v, quiet) { $(k + "m").textContent = ""; st[k] = clamp(v, st.model[k]); touched = true; showSizes(quiet); changed(); aim(); }
  function showSizes(quiet) { ["w", "h"].forEach(function (k) { if (quiet !== k) $(k).value = num(st[k]); if (tapes[k]) tapes[k].draw(); }); }
  ["w", "h"].forEach(function (k) {
    var inp = $(k), msg = $(k + "m"), c = $("t" + k), g = c.getContext("2d"), wide = 0, px = 8, from = null, vel = 0, lastX = 0, lastT = 0, fling = 0;
    inp.addEventListener("focus", function () { inp.select(); });
    inp.addEventListener("input", function () { var v = parse(inp.value), r = st.model[k]; msg.textContent = ""; if (v >= r[0] && v <= r[1]) put(k, v, k); });
    inp.addEventListener("change", function () {
      var v = parse(inp.value), r = st.model[k], note = "";
      if (isNaN(v)) { note = t("bad"); v = st[k]; }
      else if (v > r[1] && v / 10 >= r[0] && v / 10 <= r[1]) { note = t("mm", { a: num(v), b: num(v / 10) }); v = Math.round(v) / 10; }
      else if (v < r[0] || v > r[1]) note = t("range", { a: r[0], b: r[1] });
      put(k, v); msg.textContent = note;
    });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } });
    function draw() {
      var b = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); if (!b.width) return; wide = b.width; var H = b.height;
      if (c.width !== Math.round(wide * d)) { c.width = Math.round(wide * d); c.height = Math.round(H * d); }
      g.setTransform(d, 0, 0, d, 0, 0); var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#f2bf00"); gr.addColorStop(.16, "#ffd21c"); gr.addColorStop(.6, "#ffdb45"); gr.addColorStop(1, "#e9b500"); g.fillStyle = gr; g.fillRect(0, 0, wide, H);
      var r = st.model[k], v = st[k], a = Math.floor(v - wide / 2 / px) - 1, z = Math.ceil(v + wide / 2 / px) + 1; g.textAlign = "center"; g.lineCap = "butt";
      for (var i = Math.max(0, a); i <= z; i++) {
        var x = wide / 2 + (i - v) * px, ten = i % 10 === 0, five = i % 5 === 0; g.globalAlpha = i < r[0] || i > r[1] ? .28 : 1;
        g.fillStyle = "#1c2126"; g.fillRect(x - .6, 0, 1.2, ten ? 30 : five ? 21 : 14); g.fillRect(x + px / 2 - .4, 0, .8, 8);
        if (ten) { g.fillStyle = i % 100 === 0 ? "#b81f18" : "#1c2126"; g.font = "800 25px SofiaX, sans-serif"; g.fillText(i, x, 55); }
      }
      g.globalAlpha = 1; g.fillStyle = "#b81f18"; g.fillRect(wide / 2 - 1.25, 0, 2.5, H); g.beginPath(); g.moveTo(wide / 2 - 8, 0); g.lineTo(wide / 2 + 8, 0); g.lineTo(wide / 2, 10); g.fill();
      c.setAttribute("aria-valuemin", r[0]); c.setAttribute("aria-valuemax", r[1]); c.setAttribute("aria-valuenow", v); c.setAttribute("aria-valuetext", num(v) + " cm");
    }
    c.addEventListener("pointerdown", function (e) { cancelAnimationFrame(fling); from = [e.clientX, st[k]]; vel = 0; lastX = e.clientX; lastT = e.timeStamp; c.setPointerCapture(e.pointerId); msg.textContent = ""; });
    c.addEventListener("pointermove", function (e) {
      if (!from) return; var dt = e.timeStamp - lastT; if (dt > 0) vel = .6 * vel + .4 * (lastX - e.clientX) / dt; lastX = e.clientX; lastT = e.timeStamp;
      put(k, Math.round(from[1] + (from[0] - e.clientX) / px));
    });
    function drop(e) {
      if (!from) return; from = null; if (calm || e.type === "pointercancel" || e.timeStamp - lastT > 80 || Math.abs(vel) < .25) return;
      var v0 = st[k], u = vel * 190 / px, s = performance.now(); (function go(n) { var p = Math.min(1, (n - s) / 620); put(k, Math.round(v0 + u * (1 - Math.pow(1 - p, 3)))); if (p < 1) fling = requestAnimationFrame(go); })(s);
    }
    c.addEventListener("pointerup", drop); c.addEventListener("pointercancel", drop);
    c.addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; if (e.key === "Home") d = -999; if (e.key === "End") d = 999; if (d) { e.preventDefault(); msg.textContent = ""; put(k, st[k] + d); } });
    tapes[k] = { draw: draw };
  });
  // drag the window by its edge
  [["gw", "w"], ["gh", "h"]].forEach(function (q) {
    var b = $(q[0]), k = q[1], s = null;
    b.addEventListener("pointerdown", function (e) { s = { p: k === "w" ? e.clientX : e.clientY, v: st[k], c: W.perCm() }; b.setPointerCapture(e.pointerId); e.preventDefault(); });
    b.addEventListener("pointermove", function (e) { if (!s) return; var d = ((k === "w" ? e.clientX : e.clientY) - s.p) / s.c; st[k] = clamp(Math.round(s.v + (k === "w" ? 2 * d : st.model.door ? -d : d)), st.model[k]); touched = true; showSizes(); changed(); });
    ["pointerup", "pointercancel"].forEach(function (n) { b.addEventListener(n, function () { if (s) { s = null; aim(); } }); });
  });
  // three points
  var pts = all("[data-p]");
  $("three").addEventListener("input", function (e) {
    var out = [], left = 0; all(".ln").forEach(function (l) { l.classList.remove("on"); });
    ["w", "h"].forEach(function (k) {
      var f = pts.filter(function (i) { return i.dataset.p[0] === k; }), v = f.map(function (i) { return parse(i.value); }), ok = v.filter(function (x) { return x >= st.model[k][0] && x <= st.model[k][1]; });
      if (ok.length < 3) { if (v.some(function (x) { return !isNaN(x); })) left += 3 - ok.length; return; }
      var m = Math.min.apply(0, v), gap = Math.max.apply(0, v) - m; document.querySelector(".ln." + k + (v.indexOf(m) + 1)).classList.add("on");
      if (e.target.dataset.p[0] === k) put(k, m); out.push(t(k) + " : " + (gap > .5 ? t("gap", { a: num(m), g: num(gap) }) : t("keep", { a: num(m) })));
    });
    if (en) out = out.map(function (x) { return x.replace(" : ", ": "); });
    if (left) out.push(left === 1 ? t("missing1") : t("missing", { n: left })); $("pm").textContent = out.join(" ");
  });

  // ---- the sheet
  function lines(o) {
    var x = A.extras.filter(function (e) { return o.extras.indexOf(e.id) >= 0; }).map(function (e) { return say(e.name).toLowerCase(); });
    return { model: say(by(A.models, o.model).name), colour: say(by(A.colours, o.colour).name), ref: say(by(A.colours, o.colour).ref), glass: say(by(A.glass, o.glass).name) + (o.look === "clair" ? "" : ", " + say(by(A.looks, o.look).name).toLowerCase()), extras: x.join(", ") };
  }
  function fiche() {
    var o = pick(), l = lines(o), a = o.w * o.h / 1e4, q = +$("qty").value, rows = [[t("model"), l.model], [t("hole"), num(o.w) + " × " + num(o.h) + " cm"], [t("made"), num(o.w - A.play) + " × " + num(o.h - A.play) + " cm"], [t("colour"), l.colour + ", " + l.ref], [t("glass"), l.glass], [t("extra"), l.extras || t("none")], [t("area"), num(a, 2) + " m²" + (a < A.minArea && A.showPrices ? ", " + t("billed", { a: A.minArea }) : "")]];
    $("draw").innerHTML = elev(st.model, o.w, o.h, true);
    $("spec").innerHTML = rows.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("");
    $("modelUse").textContent = say(st.model.use);
    document.querySelector(".sum").hidden = !A.showPrices; $("sumL").textContent = t("est"); $("sum").textContent = $("dockP").textContent = A.showPrices ? cash(price(o) * q) : "";
    $("dockT").textContent = num(o.w) + " × " + num(o.h) + " cm";
  }
  function changed() { fiche(); ask(); }

  // ---- the list
  var gone = null;
  function render() {
    $("lempty").hidden = items.length > 0; $("items").hidden = !items.length && !gone;
    $("items").innerHTML = items.map(function (o, i) {
      var l = lines(o); return "<li>" + elev(by(A.models, o.model), o.w, o.h) + "<div><b>" + A.rooms[o.where || 0][L] + (o.qty > 1 ? " × " + o.qty : "") + "</b><p>" + l.model + "<br>" + num(o.w) + " × " + num(o.h) + " cm, " + l.colour.toLowerCase() + ", " + l.glass.toLowerCase() + (l.extras ? ", " + l.extras : "") + '</p><button type="button" class="txt" data-e="' + i + '">' + t("edit") + '</button><button type="button" class="txt" data-d="' + i + '">' + t("del") + '</button></div><span class="pr">' + (A.showPrices ? cash(price(o) * o.qty) : "") + "</span></li>";
    }).join("") + (gone ? '<li><span></span><p>' + t("undo") + ' <button type="button" class="txt" data-u>' + t("back") + "</button></p></li>" : "");
    var n = items.reduce(function (s, o) { return s + o.qty; }, 0), p = items.reduce(function (s, o) { return s + price(o) * o.qty; }, 0);
    $("total").hidden = !n; $("total").textContent = t((n === 1 ? "total1" : "total") + (A.showPrices ? "" : "N"), { n: n, p: cash(p) }); keep();
  }
  $("add").addEventListener("click", function () {
    var o = pick(); o.where = +$("where").value; o.qty = +$("qty").value; gone = null;
    if (editing !== null && items[editing]) { items[editing] = o; $("added").textContent = t("saved"); } else { items.push(o); $("added").textContent = t("added", { n: items.reduce(function (s, x) { return s + x.qty; }, 0) }); }
    editing = null; $("add").textContent = t("add"); $("qty").value = "1"; render(); fiche(); dock();
  });
  $("items").addEventListener("click", function (e) {
    var d = e.target.dataset; if ("u" in d && gone) { items.splice(gone[0], 0, gone[1]); gone = null; editing = null; render(); $("add").textContent = t("add"); }
    if (d.d) { gone = [+d.d, items.splice(+d.d, 1)[0]]; editing = null; $("add").textContent = t("add"); render(); var u = document.querySelector("[data-u]"); if (u) u.focus({ preventScroll: true }); dock(); }
    if (d.e) {
      var o = items[+d.e]; editing = +d.e; st.model = by(A.models, o.model); st.w = clamp(o.w, st.model.w); st.h = clamp(o.h, st.model.h); st.colour = by(A.colours, o.colour); st.glass = by(A.glass, o.glass).id; st.look = by(A.looks, o.look).id; touched = true; st.open = openTo = 0;
      A.extras.forEach(function (x) { st.extras[x.id] = o.extras.indexOf(x.id) >= 0; }); all("#extras input").forEach(function (i) { i.checked = !!st.extras[i.value]; }); all("#glass input").forEach(function (i) { i.checked = i.value === st.glass; });
      $("rollBox").hidden = !st.extras.volet; rollTo = st.extras.volet ? $("roll").value / 100 : 0; ["models", "colours", "looks"].forEach(function (i) { $(i).sync(); });
      $("where").value = o.where || 0; $("qty").value = o.qty; $("add").textContent = t("save"); $("added").textContent = ""; showSizes(); changed(); $("modele").scrollIntoView();
    }
  });
  $("send").addEventListener("submit", function (e) {
    e.preventDefault(); if (!items.length) { $("sent").textContent = t("empty"); return; }
    var m = [t("hello"), ""];
    items.forEach(function (o, i) { var l = lines(o); m.push(i + 1 + ". " + A.rooms[o.where || 0][L] + ", " + o.qty + " × " + l.model, "   " + t("W") + " " + num(o.w) + " × " + t("H") + " " + num(o.h) + " cm (" + t("hole").toLowerCase() + ")", "   " + l.colour + " " + l.ref + ", " + l.glass.toLowerCase() + (l.extras ? ", " + l.extras : ""), ""); });
    if (A.showPrices) m.push(t("est") + " : " + cash(items.reduce(function (s, o) { return s + price(o) * o.qty; }, 0)));
    if ($("who").value.trim()) m.push(t("name") + " : " + $("who").value.trim()); if ($("town").value.trim()) m.push(t("town") + " : " + $("town").value.trim());
    var txt = m.join("\n"); if (en) txt = txt.replace(/ : /g, ": ");
    $("sent").textContent = t("sent"); window.open("https://wa.me/" + A.whatsapp + "?text=" + encodeURIComponent(txt), "_blank", "noopener");
  });

  // ---- the wall
  var need = false, ready = false, last = 0, slow = 0, sharp = 1, cam = W.cam, from = null, to = null, camT = 0, box = $("stage");
  function load(n, done) { if (W.img[n]) { if (done) done(); return; } var i = new Image(); i.decoding = "async"; i.onload = function () { W.img[n] = i; if (done) done(); ask(); }; i.src = "images/" + n + ".webp"; }
  function ask() { if (!need && ready) { need = true; requestAnimationFrame(tick); } }
  function target() {
    var a = st.w / 2, y0 = st.model.door ? 0 : Math.max(20, 220 - st.h), p = W.room(-a, y0 + st.h), q = W.room(a, y0), big = innerWidth > 900, cy = (p[1] + q[1]) / 2;
    if (step === "size") return W.frame(p[0] - 62, p[1] - (big ? 62 : 74), q[0] + 82, q[1] + 26, big ? 84 : 70);
    if (step === "corner") return W.frame(p[0] - 34, q[1] - 130, p[0] + 165, q[1] + 34);
    if (step === "glass") return W.frame(p[0] - 6, cy - 92, Math.min(q[0] + 6, p[0] + 300), cy + 92);
    return big ? W.frame(Math.min(p[0] - 150, 230), p[1] - 110, Math.max(q[0] + 110, 1160), 880) : W.frame(p[0] - 170, p[1] - 85, q[0] + 170, Math.max(q[1] + 30, 660), 40);
  }
  function aim(now) {
    if (!ready) return; to = target(); st.marksTo = step === "size" ? 1 : 0; box.classList.toggle("sizing", step === "size"); box.classList.toggle("near", step !== "wide");
    if (now || calm) { cam.x = to.x; cam.y = to.y; cam.s = to.s; from = null; if (calm) st.marks = st.marksTo; } else { from = { x: cam.x, y: cam.y, s: cam.s }; camT = performance.now(); } ask();
  }
  function ease(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function tick(n) {
    need = false; var dt = Math.min(60, n - last || 16), more = false; last = n;
    if (from) { var p = Math.min(1, Math.max(0, (n - camT) / 850)), e = ease(p), s = from.s * Math.pow(to.s / from.s, e), k = Math.abs(to.s - from.s) < 1e-4 ? e : (s - from.s) / (to.s - from.s) * from.s === 0 ? e : (1 / from.s - 1 / s) / (1 / from.s - 1 / to.s); cam.s = s; cam.x = from.x + (to.x - from.x) * k; cam.y = from.y + (to.y - from.y) * k; if (p < 1) more = true; else from = null; }
    function run(key, goal, ms) { var d = goal - st[key]; if (!d) return; var v = dt / ms; if (Math.abs(d) <= v || calm) st[key] = goal; else { st[key] += Math.sign(d) * v; more = true; } }
    run("o", openTo, 900); st.open = ease(st.o); run("roll", rollTo, 1700); run("marks", st.marksTo || 0, 260);
    if (more) { slow = dt > 30 ? slow + 1 : Math.max(0, slow - .2); if (slow > 1.5 && sharp === 1) { st.rough = true; W.size(sharp = .5); } } else { slow = 0; if (sharp < 1) { st.rough = false; W.size(sharp = 1); } }
    W.draw(); grabs(); if (more) { need = true; requestAnimationFrame(tick); } else last = 0;
  }
  st.o = 0;
  function grabs() { if (step !== "size") return; var a = st.w / 2, m = st.y0 + st.h / 2, p = W.project(a, m), q = st.model.door ? W.project(0, st.h) : W.project(0, st.y0); $("gw").style.left = p[0] + "px"; $("gw").style.top = p[1] + "px"; $("gh").style.left = q[0] + "px"; $("gh").style.top = q[1] + "px"; }
  var peekT = 0; function peek() { clearTimeout(peekT); st.o = st.open = 0; openTo = 0; if (calm) return; openTo = .55; label(); peekT = setTimeout(function () { if (openTo === .55) { openTo = 0; label(); ask(); } }, 1500); }
  function label() { $("open").textContent = t(openTo === 1 ? "close" : "open"); $("open").hidden = st.model.draw === "fixed"; }
  function swing() { clearTimeout(peekT); if (st.model.draw === "fixed") return; openTo = openTo === 1 ? 0 : 1; label(); ask(); }
  $("open").addEventListener("click", swing); $("wall").addEventListener("click", swing);
  var chg = changed; changed = function () { label(); chg(); };

  function resize() { sharp = 1; W.size(); showSizes(); aim(true); }
  addEventListener("resize", function () { if (ready) resize(); }); if (window.ResizeObserver) new ResizeObserver(function () { if (ready) resize(); }).observe(box);
  // the step nearest the reading line moves the camera
  var steps = all("[data-cam]"), wait = false;
  function where() {
    wait = false; var line = innerWidth > 900 ? innerHeight * .5 : box.offsetHeight + (innerHeight - box.offsetHeight) * .42, s = "wide"; steps.forEach(function (e) { if (e.getBoundingClientRect().top < line) s = e.dataset.cam; });
    if (s !== step) { step = s; aim(); } dock();
  }
  function dock() {
    var f = $("fiche").getBoundingClientRect(), l = $("liste").getBoundingClientRect(), m = $("mesures").getBoundingClientRect(); $("dock").classList.toggle("on", m.top < innerHeight * .75 && f.top > innerHeight * .72 && l.top > 0);
  }
  addEventListener("scroll", function () { if (!wait) { wait = true; requestAnimationFrame(where); } }, { passive: true });

  showSizes(); fiche(); render(); label();
  var room = $("room");
  (room.decode ? room.decode() : Promise.resolve()).catch(function () { }).then(function () {
    W.img.room = room; W.init($("wall"), st); load("chene"); load("front");
    load("ville", function () { ready = true; if (!calm && scrollY < 200) { st.roll = 1; rollTo = 0; } W.size(); step = "wide"; aim(true); where(); if (st.roll) { last = 0; } });
    if (document.fonts) document.fonts.load("800 25px SofiaX").then(function () { showSizes(); ask(); });
  });
})();
