/* The road: five real photographs with their sky removed, stacked like ridges.
   Scrolling drives over one and the next one rises behind it. Only transform and opacity change, so it stays light on phones. */
(function () {
  var C = window.TIZERG, en = /[?&]lang=en/.test(location.search), $ = function (i) { return document.getElementById(i); };
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches, sec = $("road"), intro = $("intro"), borne = $("borne"), dot = $("dot"), dusk = $("dusk"), bar = $("bar");
  var els = []; document.querySelectorAll(".ly").forEach(function (e) { els[+e.dataset.l] = e; });
  /* y = top edge of the picture in screen heights: fold (first screen), peek (just behind the ridge in front), here (arrived). */
  var wide = [
    { fold: .25, peek: .25, here: .25 }, { fold: .60, peek: .60, here: .30 }, { fold: .62, peek: .22, here: .27 }, { fold: -.2, peek: -.2, here: -.3 }, { fold: .54, peek: .40, here: .40 }];
  var tall = [
    { fold: .50, peek: .50, here: .50 }, { fold: .60, peek: .60, here: .27 }, { fold: .60, peek: .22, here: .25 }, { fold: .04, peek: .04, here: -.03 }, { fold: .54, peek: .34, here: .22 }];
  var H, W, G, top, len, ready = false, last = -1, cur = -2, loop = 0, P = C.roads.M;
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function altAt(km) { for (var i = 1; i < P.length; i++) if (km <= P[i][0]) return mix(P[i - 1][1], P[i][1], (km - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; }
  function py(a) { return 96 - a / 2260 * 90; }
  var d = P.map(function (p, i) { return (i ? "L" : "M") + p[0] + " " + py(p[1]).toFixed(1); }).join("");
  $("lineBg").setAttribute("d", d); $("lineOn").setAttribute("d", d); $("lineOn").setAttribute("pathLength", 1);
  var total, on = $("lineOn");
  function size() {
    var st = $("stage"); H = st.offsetHeight; W = st.clientWidth; G = W < 761 ? tall : wide; tall[0].fold = tall[0].peek = tall[0].here = H < 700 ? .62 : .5; top = sec.offsetTop; len = sec.offsetHeight - innerHeight; last = -1;
    els.forEach(function (e, i) { e.style.setProperty("--y", Math.min(G[i].here, G[i].fold)); });
    frame();
  }
  function stage(i) {
    if (i === cur) return; cur = i; borne.classList.toggle("on", i > 0); intro.classList.toggle("off", i !== 0); if (i < 1) return;
    var s = C.stops[i]; $("bRoad").textContent = s.road; $("bAr").textContent = s.ar; $("bName").textContent = en && s.en || s.n; $("bSay").textContent = s.t[en ? 1 : 0];
  }
  function frame() {
    loop = 0; var y = scrollY - top; if (y > len + H && last === 4) return;
    var raw = Math.max(0, Math.min(1, y / len)) * 4.35, base = Math.min(4, Math.floor(raw)), t = base >= 4 ? 4 : base + ease((raw - base - .12) / .76); /* short rest at each stop */
    if (calm) t = Math.round(t);
    if (raw === last) return; last = raw;
    els.forEach(function (e, i) {
      var g = G[i], yy, s = 1, o = 1;
      if (t <= i - 1) { yy = mix(g.fold, g.peek, i > 1 ? ease(t / (i - 1)) : 1); s = .94; if (i === 3) o = 0; }
      else if (t <= i) { var k = t - i + 1; yy = mix(i ? g.peek : g.here, g.here, k); s = mix(.94, 1, k); if (i === 3) o = ease((k - .12) / .5); }
      else { var q = t - i; if (q >= 1) { e.style.visibility = "hidden"; return; }
        if (i === 3) { s = 1 + 2.6 * q * q + .5 * q; yy = g.here + q * .25; o = q > .55 ? 1 - (q - .55) / .45 : 1; } else { s = 1 + .75 * q; yy = g.here + q * 1.0; } }
      if (i === 0 && t <= 0) s = 1;
      if (i < 4 || t < 4) s *= 1 + (raw - base) * .015 * (t > i - 1 && t <= i ? 1 : 0);
      e.style.visibility = o ? "" : "hidden"; e.style.opacity = o; e.style.transform = "translate3d(var(--x,-50%)," + (yy * H).toFixed(1) + "px,0) scale(" + s.toFixed(4) + ")";
    });
    dusk.style.opacity = ease(t - 3);
    var i = Math.round(t), a = Math.min(3, Math.floor(t)), km = mix(C.stops[a].km, C.stops[a + 1].km, t - a), al = altAt(km);
    stage(i); $("bKm").textContent = Math.round(km); $("bAlt").textContent = (Math.abs(t - i) < .01 ? C.stops[i].alt : Math.round(al / 10) * 10).toLocaleString(en ? "en" : "fr");
    on.style.strokeDashoffset = 0; on.parentNode.style.setProperty("--cut", km / 560 * 100 + "%");
    var L = $("line"), lh = L.clientHeight; dot.style.transform = "translate(" + (km / 560 * L.clientWidth).toFixed(1) + "px," + (-lh + py(al) / 100 * lh).toFixed(1) + "px)";
    bar.classList.toggle("solid", y > len + H - 70);
  }
  function kick() { if (!loop) loop = requestAnimationFrame(frame); var y = scrollY - top; bar.classList.toggle("solid", y > len + H - 70); }
  var w0 = innerWidth; addEventListener("scroll", kick, { passive: true }); addEventListener("resize", function () { if (innerWidth === w0 && W < 761) return; w0 = innerWidth; size(); });
  /* The gorge is the heaviest picture and is hidden on the first screen, so it comes after everything else. */
  addEventListener("load", function () { sec.classList.add("live"); var s = els[3].querySelector("source"), m = els[3].querySelector("img"); s.srcset = s.dataset.srcset; m.src = m.dataset.src; m.decode && m.decode().catch(function () {}); });
  $("stopsSr").innerHTML = C.stops.slice(1).map(function (s) { return "<li>" + (en && s.en || s.n) + ", " + s.km + " km, " + s.alt + " m. " + s.t[en ? 1 : 0] + "</li>"; }).join("");
  size();
})();
