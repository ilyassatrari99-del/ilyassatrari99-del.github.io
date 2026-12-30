/* The meal: one dish per scroll step. The next colour arrives as zellige stars. */
(function () {
  "use strict";
  var S = window.RESTO.scenes, $ = function (i) { return document.getElementById(i); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)"), sec = $("repas"), stage = $("stage"), tiles = $("tiles"), cx = tiles.getContext("2d");
  var P = null; try { P = window.Plates($("gl")); } catch (e) {}
  if (!P) document.documentElement.classList.add("flat");
  var W, H, D, CX, CY, R, words = [], bits = [], cur = -1, mx = 0, my = 0, sx = 0, sy = 0, lid = calm.matches ? 1 : 0, lidGo = 0, last = "", seen = true, t0 = performance.now(), tall = false;

  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }
  function out(v) { return 1 - Math.pow(1 - cl(v), 3); }

  // words and ingredients are built from the config
  S.forEach(function (s, i) {
    var w = document.createElement("div"); w.className = "word"; w.style.color = s.ink;
    s.word.toUpperCase().split("").forEach(function (c) { var b = document.createElement("span"); b.textContent = c; w.appendChild(b); });
    $("words").appendChild(w); words.push({ el: w, sp: [].slice.call(w.children) });
    var L = s.bits.map(function (b) {
      var m = new Image(); m.alt = ""; m.className = "bit"; m.decoding = "async"; m.draggable = false; if (i < 1) m.src = "images/i-" + b[0] + ".webp"; else m.dataset.src = "images/i-" + b[0] + ".webp";
      (b[4] > 1 ? $("near") : $("far")).appendChild(m); return { el: m, b: b };
    }); bits.push(L);
  });
  function wake(i) { if (!S[i]) return; if (P) P.load(S[i].img).catch(function () {}); bits[i].forEach(function (o) { if (o.el.dataset.src) { o.el.src = o.el.dataset.src; delete o.el.dataset.src; } }); }

  function size() {
    var r = Math.min(devicePixelRatio || 1, 2); W = stage.clientWidth; H = stage.clientHeight; tall = W < H * .86;
    D = tall ? Math.min(W * .86, H * .48) : Math.min(H * .63, W * .42); R = D / 2; CX = W / 2; CY = tall ? H * .49 : H * .59;
    var tr = Math.min(r, 1.5); tiles.width = W * tr; tiles.height = H * tr; cx.setTransform(tr, 0, 0, tr, 0, 0); if (P) P.size(W, H, r);
    words.forEach(function (w) {
      w.el.style.fontSize = "100px"; var b = w.el.scrollWidth, f = Math.min(W * (tall ? .93 : .9) / b * 100, H * (tall ? .3 : .46)); w.el.style.fontSize = f + "px";
      w.el.style.top = (tall ? CY - R * 1.02 : CY - R * .8) + "px";
    });
    $("lid").style.width = D * .93 / 557 * 1336 + "px"; last = ""; document.documentElement.style.setProperty("--plate", D + "px");
  }

  function star(x, y, a, turn) { // two squares: the khatam
    cx.beginPath();
    for (var k = 0; k < 16; k++) { var g = turn + k * Math.PI / 8, q = k % 2 ? a * 1.0823 : a * 1.4142, X = x + Math.cos(g + Math.PI / 4) * q, Y = y + Math.sin(g + Math.PI / 4) * q; k ? cx.lineTo(X, Y) : cx.moveTo(X, Y); }
    cx.closePath();
  }
  function paintTiles(i, t) {
    var key = i + ":" + t.toFixed(3) + W + H; if (key === last) return; last = key;
    var a = S[i], b = S[i + 1], s = Math.max(64, Math.min(118, W / 13)), nx = Math.ceil(W / 2 / s) + 1, ny = Math.ceil(H / 2 / s) + 2, far = Math.hypot(W / 2, H * .6), x, y, g;
    cx.fillStyle = a.bg; cx.fillRect(0, 0, W, H);
    function lines(c, m) { // the same star, engraved in the ground, stronger towards the edges
      cx.strokeStyle = c; cx.lineWidth = 1.2;
      for (y = -ny; y <= ny; y++) for (x = -nx; x <= nx; x++) { var q = cl(Math.hypot(x * s, y * s) / far); cx.globalAlpha = m * .2 * q * q; star(CX + x * s, CY + y * s, s * .354, 0); cx.stroke(); }
      cx.globalAlpha = 1;
    }
    lines(a.ink, 1);
    if (t <= 0 || !b) return;
    if (t >= 1) { cx.fillStyle = b.bg; cx.fillRect(0, 0, W, H); lines(b.ink, 1); return; }
    [[b.edge, .16], [b.bg, 0]].forEach(function (l) {
      cx.fillStyle = l[0];
      for (y = -ny; y <= ny; y++) for (x = -nx; x <= nx; x++) {
        g = cl(t * 1.75 + l[1] * Math.min(1, t * 6) - Math.hypot(x * s, y * s) / far * .8 - .02) / .9; if (g <= 0) continue; g = ease(g);
        star(CX + x * s, CY + y * s, s * .503 * g, (1 - g) * Math.PI / 2); cx.fill();
      }
    });
    lines(b.ink, ease((t - .6) / .4));
  }

  var info = $("info"), shown = -1, dimmed = 1;
  function label(i) {
    if (i === shown) return; shown = i; var s = S[i];
    stage.style.setProperty("--ink", s.ink); stage.style.setProperty("--bg", s.bg); document.documentElement.style.setProperty("--ink", s.ink); document.documentElement.style.setProperty("--bg", s.bg);
    $("ar").textContent = s.ar; info.dispatchEvent(new CustomEvent("dish", { detail: s, bubbles: true }));
    [].forEach.call($("steps").children, function (b, k) { b.setAttribute("aria-current", k === i ? "step" : "false"); });
    wake(i); wake(i + 1); wake(i - 1);
  }

  function frame(now) {
    if (!seen) return; requestAnimationFrame(frame);
    var time = (now - t0) / 1000, max = sec.offsetHeight - H, p = cl((scrollY - sec.offsetTop) / max) * (S.length - 1), i = Math.min(S.length - 1, Math.floor(p)), f = p - i, t = i < S.length - 1 ? cl((f - .3) / .6) : 0;
    sx += (mx - sx) * .07; sy += (my - sy) * .07;
    paintTiles(i, t); label(t > .5 ? i + 1 : i); var dim = t > 0 && t < 1 ? cl(Math.abs(t - .5) * 2.6 - .3) : 1; if (dim !== dimmed) { dimmed = dim; info.style.opacity = dim; $('ar').style.opacity = dim; }
    if (P && !P.lost) P.clear();
    words.forEach(function (w, k) {
      var en = k === i ? (i === 0 ? 1 : 1) : k === i + 1 ? cl((t - .42) / .58) : 0, lv = k === i ? cl(t / .5) : 0, on = en > 0 && lv < 1; w.el.style.visibility = on ? "visible" : "hidden"; if (!on) return;
      var n = w.sp.length; w.sp.forEach(function (c, q) {
        var o = Math.abs(q - (n - 1) / 2) / n, a = out((en - o * .5) / .6), l = ease((lv - o * .4) / .7);
        c.style.transform = "translate3d(" + sx * -6 + "px," + ((1 - a) * 70 - l * 70) + "%,0) scale(" + (.7 + .3 * a) + ")"; c.style.opacity = Math.min(a, 1 - l);
      });
    });
    bits.forEach(function (L, k) {
      var en = k === i ? 1 : k === i + 1 ? cl((t - .45) / .55) : 0, lv = k === i ? cl(t / .55) : 0; if (k === 0) en = Math.min(en, out((lid - .25) / .6));
      L.forEach(function (o, q) {
        var b = o.b, e = o.el, on = en > 0 && lv < 1; if (tall && b[4] < .5) on = false; e.style.visibility = on ? "visible" : "hidden"; if (!on) return;
        var a = out((en - q * .05) / .75), g = 1 + (lv * lv) * 1.6 * b[4], x = b[1], y = b[2]; if (tall) { x *= .66; y = b[2] * 1.75 + (b[2] < 0 ? .02 : .05); }
        var bob = calm.matches ? 0 : Math.sin(time * .8 + q * 1.7) * .012, w = b[3] * D * (tall ? .92 : 1);
        x = CX + (x * a * g + sx * -.035 * b[4]) * D; y = CY + ((y * a + bob) * g - lv * .5 * b[4] + sy * -.035 * b[4] - (k === i ? (f - 0) * .12 * b[4] : 0)) * D;
        e.style.width = w + "px"; e.style.transform = "translate3d(" + x + "px," + y + "px,0) translate(-50%,-50%) rotate(" + (b[5] + (1 - a) * 160 + lv * 60 + (f * 22 + sx * 4) * b[4]) + "deg) scale(" + (.2 + .8 * a) * (1 + lv * .5) + ")";
        e.style.opacity = Math.min(cl(a * 3), 1 - lv * lv); e.style.filter = b[4] > 1.45 || b[4] < .5 ? "blur(" + (b[4] < .5 ? 2 : 1.4) * D / 520 + "px)" : "";
      });
    });
    S.forEach(function (s, k) {
      if (k !== i && !(k === i + 1 && t > .22)) return;
      var en = k === i ? 1 : cl((t - .22) / .78), lv = k === i ? cl(t / .62) : 0, a = out(en), l = lv * lv * (1.4 - .4 * lv), y = CY + (1 - a) * (H * .5 + D) - l * (CY + D * .8), sway = calm.matches ? 0 : Math.sin(time * .5) * .035;
      var local = k === i ? f : f - 1, spin = calm.matches ? 0 : local * -.75 + (1 - a) * 1.6 + (k === 0 ? 0 : 0), tx = -.27 - (1 - a) * .75 + l * .7 - sy * .22 + sway, ty = sx * .3 + sway * .8;
      if (P && P.ready(s.img)) P.draw(s.img, CX - W / 2, y - H / 2, R * (1 + (1 - a) * .25) * (s.img === "pot" ? 1.12 : 1), tx, ty, spin, { h: s.height, shade: s.shade, gloss: .55, lx: -.55 + sx * .8, ly: .6 - sy * .8, a: 1 });
      var im = $("p" + k); if (im) { var use = !(P && P.ready(s.img)); im.style.opacity = use ? 1 : 0; if (use) im.style.transform = "translate3d(" + CX + "px," + y + "px,0) translate(-50%,-50%) perspective(1100px) rotateX(" + (-tx * 57) + "deg) rotate(" + -spin * 57 + "deg)"; }
      if (P && s.steam && !calm.matches) P.steam(CX - W / 2, y - H / 2, R, time + k * 9, s.steam * .62 * a * (1 - lv) * (k === 0 ? cl((lid - .1) * 3) : 1));
    });
    for (var z = 0; z < S.length; z++) if (z !== i && !(z === i + 1 && t > .22)) $("p" + z).style.opacity = 0;
    // the hand lifts the lid once, when the page opens
    var L = $("lid"); if (lidGo && lid < 1) lid = cl((now - lidGo) / 2100);
    if (lid < 1 && i === 0) {
      var q = lid < .16 ? -Math.sin(lid / .16 * Math.PI) * .008 : ease((lid - .16) / .84), u = Math.pow(cl(q), 1.35);
      L.style.visibility = "visible"; L.style.transform = "translate3d(" + (CX + (u * .42 - .02) * D) + "px," + (CY + (.045 - u * 2.25 - (q < 0 ? q : 0)) * D) + "px,0) translate(-22.8%,-87.4%) rotate(" + u * -7 + "deg)";
    } else L.style.visibility = "hidden";
  }
  function go() { if (!seen) { seen = true; } requestAnimationFrame(frame); }

  $("steps").innerHTML = ""; S.forEach(function (s, k) {
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", s.word); b.innerHTML = '<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-9.6 2.8-6.8H6.8V-2.8L9.6 0 6.8 2.8V6.8H2.8L0 9.6-2.8 6.8H-6.8V2.8L-9.6 0-6.8-2.8V-6.8H-2.8Z"/></svg>';
    b.onclick = function () { scrollTo({ top: sec.offsetTop + (sec.offsetHeight - H) * k / (S.length - 1), behavior: calm.matches ? "auto" : "smooth" }); }; $("steps").appendChild(b);
  });
  addEventListener("pointermove", function (e) { if (e.pointerType === "touch" || calm.matches) return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  var w0 = 0; function re() { if (innerWidth === w0 && stage.clientHeight === H) return; w0 = innerWidth; size(); } addEventListener("resize", re);
  new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !seen) { seen = true; requestAnimationFrame(frame); } else if (!v) seen = false; }).observe(sec);
  size(); wake(0); document.documentElement.classList.add("on");
  if (document.fonts) document.fonts.ready.then(size);
  // wait for the first dish, but never for long
  var opened = false; function open() { if (opened) return; opened = true; setTimeout(function () { lidGo = performance.now(); }, 650); }
  Promise.all([P ? P.load(S[0].img) : 0, $("lid").decode ? $("lid").decode() : 0]).then(open, open); setTimeout(open, 3500);
  go();
  window.addEventListener("load", function () { S.forEach(function (s, k) { setTimeout(function () { wake(k); }, 900 + k * 350); }); });
})();
