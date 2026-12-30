/* The walk from the street to the mirror: three real photographs set at
   different distances from one camera, drawn on a canvas. */
(function () {
  "use strict";
  var cv = document.getElementById("scene"), g = cv.getContext("2d", { alpha: false });
  var walk = document.getElementById("entree"), w1 = document.getElementById("w1"), w2 = document.getElementById("w2"), hint = document.getElementById("hint");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = Math.min(innerWidth, innerHeight) < 700, m = small ? "-m" : "";
  var img = {}, vw = 0, vh = 0, dpr = 1, S = 1, x0 = 0, y0 = 0, dEnd = .2;
  var t = 0, goal = 0, px = 0, pxg = 0, lamp = calm ? 1 : 0, born = 0, running = false, visible = true;

  // World units are the pixels of the shop front photo (1500 wide), at distance 1.
  var FAR = 2.2, K = 1.414;                       // salon distance, and its size
  var AX = 900 - 1134 * K, AY = 585 - 1239 * K;   // salon photo's top left corner
  var quad = [[1602, 736], [1870, 732], [1852, 1238], [1587, 1238]];
  var MX = AX + 1728 * K, MY = AY + 987 * K;      // middle of the mirror
  var DOOR = [1255, 610];

  function load(k, src) {
    var i = new Image();
    i.onload = function () { img[k] = i; if (k === "salon") born = performance.now(); wake(); };
    i.src = "images/" + src + ".webp";
  }
  load("front", "front" + m); load("salon", "salon" + m); load("cut", "cut" + m);

  function size() {
    vw = cv.clientWidth; vh = cv.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    var tall = vw < vh;
    S = tall ? vw / 830 : Math.max(vw / 1700, vh / 1150);
    x0 = tall ? 605 : 810;
    y0 = 535 + (tall ? .12 : .07) * vh / S;
    dEnd = Math.min(353 * S / vw, 700 * S / vh) / 1.05;
    measure(); wake();
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function measure() {
    var r = walk.getBoundingClientRect(), len = r.height - innerHeight;
    goal = calm || len <= 0 ? 0 : clamp(-r.top / len);
    visible = r.bottom > 0;
  }

  function draw(now) {
    var e = clamp(t / .84); e = mix(e, ease(e), .55);
    var d = FAR * Math.pow(dEnd / FAR, e), cz = FAR - d, front = 1 - cz;
    var toDoor = ease(cz / .72), toGlass = ease((Math.log(1.2) - Math.log(d)) / (Math.log(1.2) - Math.log(.5)));
    var cx = mix(mix(x0, DOOR[0], toDoor), MX, toGlass) + px * 16 * (1 - toGlass);
    var cy = mix(mix(y0, DOOR[1], toDoor), MY, toGlass);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = "#0b0f0c"; g.fillRect(0, 0, vw, vh);

    var s = S / d, ox = vw / 2, oy = vh / 2;
    if (img.salon) {
      var sx = ox + (AX - cx) * s, sy = oy + (AY - cy) * s, u = K * s;
      g.imageSmoothingQuality = "high";
      g.drawImage(img.salon, sx, sy, 2268 * u, 2900 * u);
      var on = lights(now);
      if (on < 1) { g.fillStyle = "rgba(6,9,7," + (.88 * (1 - on)) + ")"; g.fillRect(0, 0, vw, vh); }
      if (img.cut) {
        g.save(); g.beginPath();
        quad.forEach(function (q, i) { g[i ? "lineTo" : "moveTo"](sx + q[0] * u, sy + q[1] * u); });
        g.closePath(); g.clip();
        var iw = img.cut.width, ih = img.cut.height, cover = Math.max(vw / iw, vh / ih) * 1.02;
        var fs = cover * (dEnd + .5) / (d + .5) * (1 + .07 * ease((t - .8) / .2));
        // keep the face in the frame on narrow screens
        var dx = Math.min(Math.max((.5 - (vw < vh ? .575 : .53)) * iw * cover, (vw - iw * cover) / 2), (iw * cover - vw) / 2) * fs / cover;
        var ax = ox + (MX - cx) * s + dx, ay = oy + (MY - cy) * s;
        // never shorter than the part of the mirror on screen
        var half = Math.max(ay - Math.max(0, sy + 730 * u), Math.min(vh, sy + 1240 * u) - ay);
        fs = Math.max(fs, 2.02 * half / ih);
        g.globalAlpha = on * mix(.55, 1, ease((1.6 - d) / 1.1));
        g.fillStyle = "#0b0f0c";
        g.drawImage(img.cut, ax - iw * fs / 2, ay - ih * fs / 2, iw * fs, ih * fs);
        g.restore();
      }
    }
    if (img.front && front > .03) {
      var f = S / front, L = ox - cx * f, U = oy - cy * f;
      // the street around the photo is dark
      g.fillStyle = "#0b0f0c"; g.beginPath(); g.rect(0, 0, vw, vh); g.rect(L + 72 * f, U + 62 * f, 1356 * f, 964 * f); g.fill("evenodd");
      g.drawImage(img.front, ox - cx * f, oy - cy * f, 1500 * f, 1500 * f * img.front.height / img.front.width);
      sign(ox - cx * f, oy - cy * f, f);
    }
    // words
    show(w1, 1 - ease((t - .05) / .1)); show(w2, ease((t - .76) / .1));
    hint.style.opacity = 1 - ease(t / .04);
  }
  // Name painted on the glass, thick to thin like a fade.
  function sign(x, y, f) {
    if (f > S * 5) return;
    g.save(); g.fillStyle = "#f3efdf"; g.textBaseline = "alphabetic";
    var name = "DAMERO", w = [900, 760, 620, 480, 340, 200], at = 246 * f + x, i;
    g.shadowColor = "rgba(6,12,8,.75)"; g.shadowBlur = 14 * f;
    for (i = 0; i < 6; i++) {
      g.font = w[i] + " " + 158 * f + "px Anybody";
      g.fillText(name[i], at, y + 440 * f);
      at += g.measureText(name[i]).width + 7 * f;
    }
    g.restore();
  }
  function show(el, k) { el.style.opacity = k; el.style.visibility = k < .02 ? "hidden" : "visible"; }
  // The lamps catch once when the page opens.
  function lights(now) {
    if (calm) return 1;
    if (!born) return 0;
    var a = (now - born) / 1000;
    if (a > 1.5 || t > .2) { lamp = 1; return 1; }
    lamp = 0;
    return a < .35 ? .12 : a < .43 ? .75 : a < .6 ? .2 : a < .68 ? .85 : a < .8 ? .45 : mix(.6, 1, ease((a - .8) / .7));
  }
  function frame(now) {
    t += (goal - t) * .14; px += (pxg - px) * .08;
    if (Math.abs(goal - t) < .0004) t = goal;
    draw(now);
    if (visible && (t !== goal || Math.abs(pxg - px) > .004 || (!lamp && born))) requestAnimationFrame(frame);
    else running = false;
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }

  addEventListener("scroll", function () { var was = visible; measure(); if (visible || was) wake(); }, { passive: true });
  addEventListener("resize", size);
  if (matchMedia("(hover: hover)").matches && !calm) addEventListener("pointermove", function (e) {
    if (!visible) return; pxg = e.clientX / innerWidth * 2 - 1; wake();
  }, { passive: true });
  size(); t = goal;
  if (document.fonts) Promise.all([document.fonts.load("900 40px Anybody"), document.fonts.load("200 40px Anybody")]).then(wake);
})();
