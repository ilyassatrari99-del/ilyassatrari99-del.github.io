(function () {
  var C = window.TIZERG, en = /[?&]lang=en/.test(location.search), l = en ? 1 : 0, T = window.L[en ? "en" : "fr"], $ = function (i) { return document.getElementById(i); };
  if (en) {
    document.documentElement.lang = "en"; document.title = "Tizerg, Sahara trips from Marrakech and Fes | Example site by ilyas codes";
    document.querySelectorAll("[data-t]").forEach(function (e) { if (window.EN[e.dataset.t]) e.innerHTML = window.EN[e.dataset.t]; });
    var a = $("lang"); a.href = "./"; a.textContent = "Français"; a.lang = a.hreflang = "fr";
    $("days").setAttribute("aria-label", "Number of days"); $("bars").setAttribute("aria-label", "Month of the trip"); $("less").setAttribute("aria-label", "One traveller less"); $("more").setAttribute("aria-label", "One traveller more");
  }
  var S = { days: 4, from: "M", back: "M", month: C.months.start, n: C.people.start, camp: "simple", car: "bus" }, M = C.months[en ? "en" : "fr"];
  function num(x) { return Math.round(x).toLocaleString(en ? "en" : "fr"); }
  function by(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }

  /* Radio groups, one helper for all of them. */
  function radios(box, name, items, key) {
    box.innerHTML = items.map(function (it) { return '<label class="' + (it.c || "") + '"' + (it.s ? ' style="' + it.s + '"' : "") + '><input type="radio" name="' + name + '" value="' + it.v + '"' + (String(S[key]) === String(it.v) ? " checked" : "") + ">" + it.h + "</label>"; }).join("");
    box.addEventListener("change", function (e) { S[key] = isNaN(e.target.value) ? e.target.value : +e.target.value; draw(key); });
  }
  radios($("days"), "days", [2, 3, 4, 5, 6].map(function (d) { return { v: d, h: "<span>" + d + "</span>" }; }), "days");
  ["from", "back"].forEach(function (k) { radios($(k), k, ["M", "F"].map(function (c) { return { v: c, h: "<span>" + C.cities[c][l] + "</span>" }; }), k); });
  radios($("bars"), "month", C.months.max.map(function (m, i) { return { v: i, s: "--h:" + (m / 43).toFixed(3), h: "<b>" + m + '°</b><i></i><span aria-hidden="true">' + C.months.short[l][i] + '</span><span class="sr">' + M[i] + "</span>" }; }), "month");
  radios($("oCamp"), "camp", C.camps.map(function (c) { return { v: c.id, h: "<span><b>" + c.n[l] + "</b>" + c.d[l] + "</span>" }; }), "camp");
  radios($("oCar"), "car", C.cars.map(function (c) { return { v: c.id, h: "<span><b>" + c.n[l] + "</b>" + c.d[l] + "</span>" }; }), "car");

  /* A trip = way out from one city, days in the sand, way back to either city. */
  function trip() {
    var out = [], end = C.roads[S.from][C.roads[S.from].length - 1][0], pos = 0;
    C.plans[S.days][S.from].forEach(function (p) {
      if (p === "sand") return out.push(Object.assign({ km: 0, city: S.from, pos: pos }, C.sand));
      var go = p[0] === "o", city = go ? S.from : S.back; if (!go) pos = 0;
      var full = C.roads[city][C.roads[city].length - 1][0], prev = go ? 0 : full;
      C.legs[city][p].forEach(function (g) { var km = Math.abs(g.at - prev); prev = g.at; out.push(Object.assign({}, g, { km: km, city: city, back: !go })); });
    });
    return out;
  }
  function price(days) {
    var p = C.prices, camps = days.filter(function (d) { return d.camp; }).length, rooms = days.length - 1 - camps, n = S.n;
    var car = S.car === "bus" ? p.seat * n * days.length : Math.ceil(n / p.carSeats) * p.car * days.length;
    return car + n * (p.board * days.length + camps * by(C.camps, S.camp).price + rooms * p.room);
  }

  /* The real relief of the chosen trip, filled with a photograph of sand. */
  function profile(days) {
    var A = C.roads[S.from], B = C.roads[S.back].slice().reverse(), la = A[A.length - 1][0], lb = B[0][0], sand = days.filter(function (d) { return !d.km; }).length, flat = 60 + sand * 60, W = la + flat + lb;
    var tall = innerWidth < 761, B0 = tall ? 520 : 330, X = function (k) { return k / W * 1200; }, Y = function (a) { return B0 - 30 - a / 2260 * (tall ? 330 : 235); };
    var pts = A.map(function (p) { return [X(p[0]), Y(p[1])]; }).concat(B.map(function (p) { return [X(la + flat + lb - p[0]), Y(p[1])]; }));
    var d = "M" + pts[0]; for (var i = 1; i < pts.length; i++) { var p = pts[i - 1], q = pts[i], m = (p[0] + q[0]) / 2; d += "C" + [m, p[1], m, q[1], q[0], q[1]].map(function (v) { return v.toFixed(1); }); }
    function alt(R, k) { for (var i = 1; i < R.length; i++) if (k <= R[i][0]) return R[i - 1][1] + (R[i][1] - R[i - 1][1]) * (k - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); return R[R.length - 1][1]; }
    var marks = "", ns = 0, km = 0;
    days.forEach(function (g, i) { km += g.km; if (i === days.length - 1) return;
      var x, a; if (g.camp) { x = X(la + 30 + 60 * ns++); a = 700; } else { a = alt(C.roads[g.city], g.at); x = g.back ? X(la + flat + lb - g.at) : X(g.at); }
      var y = Y(a); marks += '<g class="nt" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ')"><g><path d="M0 0V-44"/><circle cy="-60" r="21"/><text y="-52">' + (i + 1) + "</text></g></g>"; });
    var hi = S.from === "M" || S.back === "M" ? 2260 : 2178;
    $("prof").innerHTML = '<defs><clipPath id="cp"><path d="' + d + 'V' + B0 + 'H0Z"/></clipPath></defs><image href="images/sand.webp" width="1200" height="' + B0 + '" preserveAspectRatio="xMidYMax slice" clip-path="url(#cp)"/>' + marks;
    $("prof").setAttribute("viewBox", "0 0 1200 " + B0); $("prof").setAttribute("aria-label", num(km) + " " + T.total + ", " + T.high + " " + num(hi) + " m");
    $("profCap").innerHTML = "<span>" + C.cities[S.from][l] + "</span><span>Merzouga</span><span>" + C.cities[S.back][l] + "</span><p><b>" + num(km) + "</b> " + T.total + " · " + T.high + " <b>" + num(hi) + " m</b></p>";
    return km;
  }
  function level() { var m = C.months.max[S.month]; return m < 24 ? 0 : m < 32 ? 1 : m < 38 ? 2 : 3; }
  function ppl() { return S.n + " " + T.people[S.n > 1 ? 1 : 0]; }

  var now = null, saw = false;
  function draw(why) {
    var ok = S.days > 2; $("no").hidden = ok; $("trip").hidden = !ok; $("form").classList.toggle("idle", !ok);
    $("mSay").textContent = T.say[level()]; $("bag").textContent = T.bag[level()]; $("n").value = S.n; $("less").disabled = S.n <= C.people.min; $("more").disabled = S.n >= C.people.max;
    if (!ok) { now = null; $("sDays").textContent = T.min; dock(); return; }
    var d = trip();
    if (!why || /days|from|back/.test(why)) {
      profile(d);
      $("list").innerHTML = d.map(function (g, i) {
        var cells = ""; for (var c = 0; c < 12; c++) cells += '<i style="--f:' + Math.max(0, Math.min(1, g.h - c)) + '"></i>';
        return '<li><img src="images/' + g.img + '.webp" width="480" height="360" loading="lazy" decoding="async" alt=""><div><h3><span>' + T.day + " " + (i + 1) + "</span>" + g.n[l] + "</h3><p>" + g.d[l] + '</p></div><div class="drive"><span class="cells" aria-hidden="true">' + cells + "</span><b>" + (g.h ? T.hours(g.h) + " " + T.drive : T.none) + "</b>" + (g.km ? "<span>" + num(g.km) + " km</span>" : "") + "</div></li>";
      }).join("");
    }
    var p = price(d); now = { days: d, p: p, route: C.cities[S.from][l] + " – Merzouga – " + C.cities[S.back][l] };
    $("sDays").textContent = S.days + " " + T.days;
    $("sum").innerHTML = [[T.route, now.route], [T.month, M[S.month]], [T.camp, by(C.camps, S.camp).n[l]], [T.car, by(C.cars, S.car).n[l]]].map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("");
    $("tot").textContent = num(p) + " DH"; $("per").textContent = num(p / S.n) + " DH " + T.per + ", " + T.about + " " + num(p / S.n / C.euro) + " €";
    dock();
  }
  function dock() { $("dock").classList.toggle("on", saw && !!now); if (now) $("dockT").innerHTML = "<b>" + num(now.p) + " DH</b> " + S.days + " " + T.days + ", " + ppl(); }
  $("less").onclick = function () { S.n--; draw("n"); }; $("more").onclick = function () { S.n++; draw("n"); };
  $("to3").onclick = function () { S.days = 3; var r = document.querySelector('[name=days][value="3"]'); r.checked = true; r.focus(); draw("days"); };
  $("lamp").addEventListener("input", function () { $("off").style.opacity = 1 - this.value / 100; this.style.setProperty("--v", this.value + "%"); });

  $("form").addEventListener("submit", function (e) {
    e.preventDefault(); if (!now) return $("voyage").scrollIntoView();
    var who = $("name").value.trim(), at = $("where").value.trim(); $("err").textContent = who ? "" : T.needName; $("name").setAttribute("aria-invalid", !who); if (!who) return $("name").focus();
    var m = [T.hello, "", T.route + " : " + now.route + ", " + S.days + " " + T.days, T.month + " : " + M[S.month], ppl(), T.camp + " : " + by(C.camps, S.camp).n[l], T.car + " : " + by(C.cars, S.car).n[l]]
      .concat(at ? [T.pick + " : " + at] : [], ["", T.price + " : " + num(now.p) + " DH", who]);
    window.open("https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(m.join("\n")), "_blank", "noopener");
  });
  if ("IntersectionObserver" in window) {
    var seen = {}, io = new IntersectionObserver(function (es) { es.forEach(function (x) { seen[x.target.id] = x.isIntersecting; }); saw = !!(seen.trip || seen.mois) && !seen.demande; dock(); }, { rootMargin: "-25% 0px -35% 0px" });
    ["trip", "mois", "demande"].forEach(function (i) { io.observe($(i)); });
  }
  var small = innerWidth < 761; addEventListener("resize", function () { if (small !== innerWidth < 761) { small = !small; draw(); } });
  draw();
})();
