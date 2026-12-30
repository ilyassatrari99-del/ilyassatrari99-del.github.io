(function () {
  var C = window.SALLE, en = /[?&]lang=en/.test(location.search), lg = en ? "en" : "fr", T = window.L[lg], $ = function (i) { return document.getElementById(i); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;
  if (en) {
    root.lang = "en"; document.title = "Triya, event hall and catering | Example site by ilyas codes";
    document.querySelectorAll("[data-t]").forEach(function (e) { if (window.EN[e.dataset.t]) e.innerHTML = window.EN[e.dataset.t]; });
    $("lang").textContent = "Français"; $("lang").href = "?lang=fr"; $("lang").lang = $("lang").hreflang = "fr"; document.querySelector(".poster img").alt = "Large reception hall, round tables and eight crystal chandeliers";
    $("cloths").setAttribute("aria-label", "Cloth colour"); $("centres").setAttribute("aria-label", "Centrepiece"); $("plan").setAttribute("aria-label", "Hall plan seen from above");
  }
  var S = { cloth: "paon", centre: "hydra", guests: C.guests.start, seats: 10, menu: {}, extras: {}, occ: "" };
  C.menu.forEach(function (m) { S.menu[m.id] = !!m.on; });
  function by(l, id) { return l.filter(function (x) { return x.id === id; })[0]; }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function css(c, k) { return "rgb(" + c.map(function (v) { return Math.round((k > 0 ? v + (1 - v) * k : v * (1 + k)) * 255); }) + ")"; }
  function money(n) { return Math.round(n).toLocaleString(en ? "en-GB" : "fr-FR").replace(/\u202f/g, "\u00a0") + "\u00a0" + C.currency; }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; }

  /* ---- choices ---- */
  function radios(box, list, name, cls, inner, pick) {
    list.forEach(function (o) {
      var l = el("label", cls, '<input type="radio" name="' + name + '" value="' + o.id + '">' + inner(o)); box.appendChild(l);
      l.firstChild.addEventListener("change", function () { pick(o.id); });
    });
  }
  radios($("cloths"), C.cloths, "cloth", "sw", function (o) { return '<i style="background:' + o.hex + '"></i><span>' + o[lg] + "</span>"; }, function (id) { S.cloth = id; update(); });
  radios($("centres"), C.centres, "centre", "ct", function (o) { return '<img src="images/t-' + o.id + '.webp" alt="" width="84" height="84"><span>' + o[lg] + "</span>"; }, function (id) { S.centre = id; update(); });
  radios($("occ"), C.occasions, "occ", "chip", function (o) { return "<span>" + o[lg] + "</span>"; }, function (id) {
    var o = by(C.occasions, id); S.occ = id; S.cloth = o.cloth; S.centre = o.centre; S.extras = {}; o.extras.forEach(function (x) { S.extras[x] = true; }); update();
  });
  var gi = $("guests"); gi.min = C.guests.min; gi.max = C.guests.max; gi.step = C.guests.step; gi.value = S.guests;
  gi.addEventListener("input", function () { S.guests = +gi.value; force = 1; update(); });
  document.querySelectorAll("[name=seats]").forEach(function (r) { r.addEventListener("change", function () { S.seats = +r.value; force = 0; update(); }); });
  C.menu.forEach(function (m) {
    var li = el("li", "", '<label><input type="checkbox"><span class="pic"><img src="images/m-' + m.id + '.webp" alt="" loading="lazy" width="260" height="260"></span><b>' + m[lg][0] + "</b><small>" + m[lg][1] + '</small><em>' + money(m.price) + "</em></label>");
    li.querySelector("input").addEventListener("change", function (e) { S.menu[m.id] = e.target.checked; update(); }); m.box = li.querySelector("input"); $("dishes").appendChild(li);
  });
  C.extras.forEach(function (x) {
    var d = el("article", "ex ex-" + x.id, '<img src="images/s-' + x.id + '.webp" alt="" loading="lazy" width="1000" height="667"><div><h3>' + x[lg][0] + "</h3><p>" + x[lg][1] + '</p><label class="tog"><input type="checkbox"><span class="sr">' + x[lg][0] + '</span><i aria-hidden="true"></i><b></b><em>' + money(x.price) + "</em></label></div>");
    x.box = d.querySelector("input"); x.lab = d.querySelector(".tog b"); x.box.addEventListener("change", function () { S.extras[x.id] = x.box.checked; update(); }); $("extraGrid").appendChild(d);
  });

  var plan = window.Plan($("plan"), C.hall, { stage: T.stage, dance: T.dance }), force = null;
  function sums() {
    var tb = Math.ceil(S.guests / S.seats), w = Math.ceil(tb / C.tablesPerWaiter), per = 0; C.menu.forEach(function (m) { if (S.menu[m.id]) per += m.price; });
    var ex = C.extras.filter(function (x) { return S.extras[x.id]; }), r = { tables: tb, waiters: w, per: per, ex: ex };
    r.lines = [[T.hall, S.guests + " " + T.guests, C.hall.price], [T.cover, tb + " " + T.by + " " + S.seats, S.guests * C.cover], [T.cloth, by(C.cloths, S.cloth)[lg], null], [T.centre, by(C.centres, S.centre)[lg], tb * by(C.centres, S.centre).price], [T.menu, per ? C.menu.filter(function (m) { return S.menu[m.id]; }).map(function (m) { return m[lg][0]; }).join(", ") : T.none, S.guests * per], [T.staff, w + " " + T.waiter[w > 1 ? 1 : 0], w * C.waiter]];
    ex.forEach(function (x) { r.lines.push([x[lg][0], "", x.price]); });
    r.total = r.lines.reduce(function (a, l) { return a + (l[2] || 0); }, 0); return r;
  }
  function update() {
    var c = by(C.cloths, S.cloth), v = rgb(c.hex), light = Math.min.apply(0, v) > .75, lum = .3 * v[0] + .59 * v[1] + .11 * v[2], r = sums();
    var deep = light ? [.29, .2, .13] : v.map(function (x) { return x * Math.min(1, .3 / lum); });
    root.style.setProperty("--cloth", c.hex); root.style.setProperty("--deep", css(deep, -.08)); root.style.setProperty("--ink", css(deep, -.62)); root.style.setProperty("--ground", css(deep, .9)); root.style.setProperty("--tint", css(deep, .78)); root.style.setProperty("--on", lum > .5 ? css(deep, -.7) : "#fff");
    document.querySelectorAll("[name=cloth]").forEach(function (i) { i.checked = i.value === S.cloth; }); document.querySelectorAll("[name=centre]").forEach(function (i) { i.checked = i.value === S.centre; });
    C.menu.forEach(function (m) { m.box.checked = S.menu[m.id]; }); C.extras.forEach(function (x) { x.box.checked = !!S.extras[x.id]; x.lab.textContent = S.extras[x.id] ? T.added : T.add; });
    $("gOut").textContent = S.guests; gi.style.setProperty("--v", (S.guests - C.guests.min) / (C.guests.max - C.guests.min));
    plan.set({ tables: r.tables, seats: S.seats, cloth: c.hex, centre: S.centre, floor: css(deep, .8), line: css(deep, -.1), dance: css(deep, .62) });
    $("count").innerHTML = "<b>" + r.tables + "</b> " + T.table[r.tables > 1 ? 1 : 0] + ", <b>" + r.waiters + "</b> " + T.waiter[r.waiters > 1 ? 1 : 0] + ", <b>" + plan.info().floor + "&nbsp;m²</b> " + T.floor;
    $("menuSum").innerHTML = r.per ? "<b>" + money(r.per) + "</b> " + T.per : T.noMenu;
    $("lines").innerHTML = r.lines.map(function (l) { return "<div><dt>" + l[0] + (l[1] ? "<small>" + l[1] + "</small>" : "") + "</dt><dd>" + (l[2] === null ? "" : money(l[2])) + "</dd></div>"; }).join("");
    $("total").textContent = money(r.total); $("dockTxt").textContent = S.guests + " " + T.guests + ", " + money(r.total);
    dress(c, light);
  }

  /* ---- the request ---- */
  var d = new Date(); d.setDate(d.getDate() + 1); function iso(x) { return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2); } $("date").min = iso(d);
  $("form").addEventListener("submit", function (e) {
    e.preventDefault(); var n = $("name").value.trim(), dt = $("date").value, bad = !dt || dt < $("date").min ? ["date", T.eDate] : !n ? ["name", T.eName] : null;
    ["date", "name"].forEach(function (i) { $(i).removeAttribute("aria-invalid"); });
    if (bad) { $("err").textContent = bad[1]; $(bad[0]).setAttribute("aria-invalid", "true"); $(bad[0]).focus(); return; }
    $("err").textContent = ""; var r = sums(), day = new Date(dt + "T12:00").toLocaleDateString(en ? "en-GB" : "fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }), m = [T.hello + " " + C.name + (S.occ ? " (" + by(C.occasions, S.occ)[lg] + ")" : "") + ".", "", day + ", " + T.arr + " " + $("hour").value];
    r.lines.forEach(function (l) { m.push("- " + l[0] + (l[1] ? " : " + l[1] : "")); }); m.push("", T.est + " : " + money(r.total), T.name + " : " + n); if ($("note").value.trim()) m.push(T.note + " : " + $("note").value.trim());
    window.open("https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(m.join("\n")), "_blank", "noopener");
  });

  /* ---- the hall by scroll ---- */
  var sec = $("hall"), tab = $("tables"), beats = sec.querySelectorAll(".beat"), hall = window.Hall($("view"), function () { live = true; hall.size(); kick(); });
  if (!hall) { var ps = document.querySelector(".poster"); ps.querySelector("source").remove(); ps.querySelector("img").src = "images/hall.webp"; document.querySelector(".dim").hidden = true; }
  function small() { return innerWidth < 700; }
  var live = false, cur = { c0: [-1, 0, 0], c1: [.05, .4, .4], cw: 0, slot: "", bw: 0 }, want = { mx: 0, my: 0 }, now = { mx: 0, my: 0, p: 0 }, dim = 1, dimNow = 1, intro = calm ? 1 : 0, wave = 1, fl = 0, loop = 0, lastT = 0, nextSet = null, busy = false;
  function seg(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function dress(c, light) {
    if (!hall) return; var v = rgb(c.hex);
    if (v.join() !== cur.c1.join()) { if (wave >= 1 || !cur.old) cur.old = cur.c1; cur.c1 = v; wave = now.p > .5 && !calm ? 0 : 1; }
    if (S.centre !== cur.slot) { nextSet = S.centre; swap(); } kick();
  }
  function swap() {
    if (busy || !nextSet || nextSet === cur.slot) return; busy = true; var n = nextSet, first = !cur.slot;
    hall.set(n).then(function (t) { if (first) { hall.use(0, t); cur.slot = n; busy = false; swap(); } else { hall.use(1, t); cur.bw = .001; cur.slot = n; cur.pair = t; } kick(); }, function () { busy = false; });
  }
  var box = {}, vh = innerHeight; function measure() { vh = innerHeight; ["hall", "tables", "fiche"].forEach(function (i) { var b = $(i).getBoundingClientRect(); box[i] = [b.top + scrollY, b.height]; }); }
  function prog(b, y) { var h = b[1] - vh; return h > 0 ? Math.max(0, Math.min(1, (y - b[0]) / h)) : 0; }
  function frame(t) {
    loop = 0; var dt = Math.min(60, t - lastT || 16); lastT = t; var more = false, k = calm ? 1 : 1 - Math.exp(-dt / 80);
    var y = scrollY, p = prog(box.hall, y), end = box.hall[0] + box.hall[1] - y, tEnd = box.tables[0] + box.tables[1] - y, vis = end > 0; now.p += (p - now.p) * k; if (Math.abs(p - now.p) > .0005) more = true; else now.p = p;
    ["mx", "my"].forEach(function (a) { now[a] += (want[a] - now[a]) * k * .6; if (Math.abs(want[a] - now[a]) > .0002) more = true; });
    dimNow += (dim - dimNow) * k; if (Math.abs(dim - dimNow) > .003) more = true;
    if (live && intro < 1) { intro = Math.min(1, intro + dt / 1800); more = true; }
    if (wave < 1) { wave = Math.min(1, wave + dt / 1100); more = true; }
    if (cur.bw > 0) { cur.bw = calm ? 1 : Math.min(1, cur.bw + dt / 1100); more = true; if (cur.bw >= 1) { hall.use(0, cur.pair); cur.bw = 0; hall.clear(1); busy = false; swap(); } }
    var q = now.p, b = q < .1 ? 0 : q < .36 ? 1 : q < .62 ? 2 : 3;
    beats.forEach(function (e, i) { if (e.classList.contains("on") !== (i === b)) { e.classList.toggle("on", i === b); } });
    if (hall && live && vis) {
      var on = []; for (var i = 0; i < 4; i++) on.push(Math.max(.3 * seg(.1 * i, .1 * i + .5, intro), seg(.1 + .045 * i, .17 + .045 * i, q)) * (q > .1 ? dimNow : 1));
      var cw = seg(.36, .54, q);
      hall.draw({ mx: now.mx, my: now.my, t: -.07 + .17 * q, fx: .3 + .06 * seg(.5, .8, q), fy: .1 + .5 * seg(.3, .7, q), on: on, day: 1 - seg(.1, .3, q), amb: .3 - .14 * seg(.1, .3, q),
        cw: wave < 1 ? wave : cw, c0: wave < 1 ? cur.old : [-1, 0, 0], c1: cur.c1, dw: seg(.62, .84, q), bw: seg(.62, .84, q) > .9 ? cur.bw : 0 });
      $("view").classList.add("in");
    }
    var tp = prog(box.tables, y), c = force === null ? seg(.12, .72, tp) : camNow + (force - camNow) * k * .8; if (force !== null && Math.abs(force - c) > .002) more = true; if (Math.abs(c - camNow) > 1e-4) camNow = c; if (box.tables[0] - y < vh && tEnd > 0) plan.cam(camNow, tp * 1.6 - .4);
    var hide = !(tEnd < vh * .4 && box.fiche[0] - y > vh * .6), solid = end < 70;
    if (hide !== ui.hide) $("dock").hidden = ui.hide = hide; if (solid !== ui.solid) $("bar").classList.toggle("solid", ui.solid = solid);
    if (more) kick();
  }
  var camNow = 0, ui = {};
  function kick() { if (!loop) { loop = requestAnimationFrame(frame); } }
  addEventListener("scroll", function () { if (force !== null && !document.activeElement.matches("[type=range]:active")) force = null; kick(); }, { passive: true });
  if (matchMedia("(hover:hover)").matches && !calm) sec.addEventListener("pointermove", function (e) { want.mx = (e.clientX / innerWidth - .5) * -.05; want.my = (e.clientY / innerHeight - .5) * -.02; kick(); });
  $("dim").addEventListener("input", function () { dim = this.value / 100; this.style.setProperty("--v", (this.value - 15) / 85); kick(); }); $("dim").style.setProperty("--v", 1);
  var wW = 0; function resize() { if (innerWidth === wW && small()) return; wW = innerWidth; hall && hall.size(); measure(); plan.size(); kick(); }
  addEventListener("resize", resize); update(); resize(); addEventListener("load", function () { measure(); kick(); }); if (window.ResizeObserver) new ResizeObserver(function () { measure(); kick(); }).observe(document.body);
  if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); plan.wake(); } }, { rootMargin: "120% 0px" }); io.observe(tab); } else plan.wake();
  window.__triya = { S: S, update: update };
})();
