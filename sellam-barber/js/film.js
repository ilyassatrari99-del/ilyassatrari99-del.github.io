/* The opening shot: a real photo of a lit barber pole. Its stripes are redrawn on
   top of the photo so they can turn. Scrolling moves in until the stripes fill the
   screen, then they thin out one colour at a time and uncover the haircut. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  var cv = $("scene"), cx = cv.getContext("2d"), film = $("entree"), nameEl = $("name"), under = $("under"), turn = $("turn");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, dpr = 1, phone = false, p = 0, goal = 0, raf = 0, seen = true, img = {}, last = 0, spin = 0, t0 = 0;

  // Measured on the photo (884 x 2184): glass edges, one full turn of the stripes, and the curve they follow.
  var X0 = 217, X1 = 561, TOP = 836, BOT = 1769, PERIOD = 924, MX = 389, MY = 1302;
  var CX = [], CURVE = [1279.8, 1228.2, 1207.6, 1191.5, 1177.9, 1166.1, 1155.1, 1144.9, 1135.4, 1126.3, 1117.5, 1109.2, 1101.1, 1093.2, 1085.6, 1078.1, 1070.7, 1063.6, 1056.5, 1049.5, 1042.8, 1036, 1029.3, 1022.8, 1016.3, 1009.9, 1003.6, 997.3, 991.1, 984.9, 978.8, 972.6, 966.6, 960.5, 954.3, 948.2, 942, 935.7, 929.3, 922.7, 915.8, 908.7, 901.1, 892.8, 883.7, 873.1, 860.2, 842.7, 794.5];
  CURVE.forEach(function (_, i) { CX.push(217 + i * 344 / 48); });
  var BANDS = [{ c: "b", a: 0, h: 246 }, { c: "w", a: 246, h: 214 }, { c: "r", a: 460, h: 260 }, { c: "w", a: 720, h: 204 }];
  var TINT = {
    b: [[0, "#5f78dd"], [.07, "#7d95ef"], [.3, "#8ea6fa"], [.62, "#7f9af4"], [.85, "#5273e2"], [.96, "#2036a0"], [1, "#0a1450"]],
    r: [[0, "#b51f00"], [.07, "#e42b00"], [.3, "#ff2a0c"], [.62, "#ff1a03"], [.85, "#f50f02"], [.96, "#b00802"], [1, "#6d0301"]],
    w: [[0, "#d9d6c4"], [.07, "#f7f6ea"], [.3, "#fffff3"], [.7, "#fffdee"], [.88, "#e6e2c9"], [.96, "#c4bd9c"], [1, "#8f886c"]]
  };
  function ease(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; phone = W / H < .8;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var s = startScale(), half = 340 * s / 2 + (phone ? 6 : 22);
    nameEl.style.setProperty("--half", half + "px");
    // each half of the name fills the space beside the glass
    var a = nameEl.children[0], b = nameEl.children[1], room = W / 2 - half - (phone ? 9 : Math.max(24, W * .035));
    nameEl.style.fontSize = "100px"; var w = Math.max(a.offsetWidth, b.offsetWidth);
    nameEl.style.fontSize = Math.min(room / w * 100, H * .34) + "px";
  }
  function startScale() { return (phone ? .64 : .84) * H / 1990; }

  function frame(now) {
    raf = 0; if (!seen || !img.pole) return;
    var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; if (!t0) t0 = now;
    p += (goal - p) * (calm ? 1 : Math.min(1, dt * 9)); if (Math.abs(goal - p) < .0003) p = goal;
    if (!calm) spin += dt * 95;
    var z = ease(.04, .56, p), s0 = startScale(), s1 = W * 1.16 / (X1 - X0), s = s0 * Math.pow(s1 / s0, z);
    var cyStart = phone ? 1080 : 1105, camY = cyStart + (MY - cyStart) * ease(.04, .36, p), camX = 306 + 83 * 1;
    // on a wide screen a full turn would be taller than the window, so it tightens as we get close
    var tight = Math.min(1, 1.25 * H / (PERIOD * s1)), k = Math.pow(tight, ease(.2, .56, p));
    var open = [ease(.58, .74, p), ease(.70, .88, p), ease(.64, .81, p)]; // blue, white, red
    var on = calm ? 1 : Math.min(1, (now - t0) / 900); on = on * on;

    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.fillStyle = "#000"; cx.fillRect(0, 0, W, H);
    var shot = phone ? img["end-m"] : img.end;
    if (p > .57 && shot) {
      var g = Math.max(W / shot.width, H / shot.height) * (1.16 - .16 * ease(.58, .95, p)), iw = shot.width * g, ih = shot.height * g;
      cx.drawImage(shot, (W - iw) / 2, (H - ih) * (phone ? .5 : .5), iw, ih);
      var sh = cx.createLinearGradient(0, H * .3, 0, H); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(.75, "rgba(0,0,0," + (phone ? .74 : .42) + ")"); sh.addColorStop(1, phone ? "#000" : "rgba(0,0,0,.8)"); cx.fillStyle = sh; cx.fillRect(0, 0, W, H);
    }
    if (open[1] < 1) {
      cx.save(); cx.globalAlpha = on;
      cx.translate(W / 2, H / 2); cx.scale(s, s); cx.translate(-camX, -camY);
      if (p < .57) cx.drawImage(img.pole, 0, 0, 884, 2184);
      // glass outline
      cx.beginPath();
      if (z < 1) { cx.moveTo(X0, TOP + 4); cx.quadraticCurveTo(MX, TOP - 14, X1, TOP + 6); cx.lineTo(X1, BOT); cx.quadraticCurveTo(MX, BOT + 6, X0, BOT); cx.closePath(); cx.clip(); }
      var y0 = camY - H / 2 / s - 20, y1 = camY + H / 2 / s + 20; if (z < 1) { y0 = Math.max(y0, TOP - 20); y1 = Math.min(y1, BOT + 20); }
      if (!open[0] && !open[1] && !open[2]) { cx.fillStyle = grad("w"); cx.fillRect(X0, y0, X1 - X0, y1 - y0); }
      BANDS.forEach(function (b) {
        var shut = b.c === "b" ? open[0] : b.c === "r" ? open[2] : open[1], h = b.h * (1 - shut); if (h <= .5) return;
        if (b.c === "w" && !open[0] && !open[1] && !open[2]) return;
        cx.fillStyle = grad(b.c);
        var a = b.a + (b.h - h) / 2 + spin, slack = shut ? 0 : 1.2 / k;
        for (var n = -9; n < 10; n++) {
          var base = a + n * PERIOD, lo = MY + (base - 200 - slack) * k, hi = MY + (base + 200 + h + slack) * k;
          var m = Math.floor((spin) / PERIOD) * PERIOD; lo -= m * k; hi -= m * k; base -= m;
          if (hi < y0 || lo > y1) continue;
          cx.beginPath();
          for (var i = 0; i < CX.length; i++) cx[i ? "lineTo" : "moveTo"](CX[i], MY + (CURVE[i] - 1022 + base - slack) * k);
          for (i = CX.length - 1; i >= 0; i--) cx.lineTo(CX[i], MY + (CURVE[i] - 1022 + base + h + slack) * k);
          cx.closePath(); cx.fill();
        }
      });
      cx.restore();
      if (z < .6) glow(s, camX, camY, on * (1 - z / .6));
    }
    var out = ease(.05, .30, p);
    nameEl.style.opacity = on * (1 - ease(.16, .34, p)); nameEl.style.setProperty("--out", (out * W * .6).toFixed(1) + "px"); nameEl.style.setProperty("--grow", (1 + out * 1.1).toFixed(3));
    under.style.opacity = on * (1 - ease(.02, .12, p));
    var e = ease(.82, .93, p); turn.style.opacity = e; turn.style.visibility = e > 0 ? "visible" : "hidden"; turn.style.transform = "translate3d(0," + ((1 - e) * 36).toFixed(1) + "px,0)";
    if ((!calm && open[1] < 1) || p !== goal || on < 1) ask();
  }
  function grad(c) { var g = cx.createLinearGradient(X0, 0, X1, 0); TINT[c].forEach(function (x) { g.addColorStop(x[0], x[1]); }); return g; }
  function glow(s, ax, ay, a) {
    var x = W / 2 + (384 - ax) * s, y = H / 2 + (375 - ay) * s, R = 900 * s, g = cx.createRadialGradient(x, y, 200 * s, x, y, R);
    g.addColorStop(0, "rgba(255,248,225,.26)"); g.addColorStop(.4, "rgba(200,205,255,.08)"); g.addColorStop(1, "rgba(120,140,255,0)");
    cx.save(); cx.globalCompositeOperation = "lighter"; cx.globalAlpha = a; cx.fillStyle = g; cx.fillRect(x - R, y - R, R * 2, R * 2); cx.restore();
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  function read() { var r = film.getBoundingClientRect(); goal = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))); if (!raf) last = 0; ask(); }

  function load(n) { var i = new Image(); i.onload = function () { img[n] = i; read(); }; i.src = "images/" + n + ".webp?v=1"; }
  layout(); load("pole"); load(phone ? "end-m" : "end");
  var lw = innerWidth;
  addEventListener("resize", function () { if (innerWidth === lw && Math.abs(cv.clientHeight - H) < 2) return; lw = innerWidth; layout(); var n = phone ? "end-m" : "end"; if (!img[n]) load(n); read(); });
  addEventListener("scroll", read, { passive: true });
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) read(); }).observe(film);
  if (document.fonts) document.fonts.ready.then(function () { layout(); read(); });
})();
