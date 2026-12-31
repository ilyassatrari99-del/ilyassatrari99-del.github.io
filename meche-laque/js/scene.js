/* The two portraits that open the page, the row of nails, and the painted buttons. */
window.Scene = (function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var me = { live: false }, o, R, N, K, first, second, row = {}, kit = {}, sw = {};
  var p = 0, sel = 2, lift = [], from = 1, to = 1, t0 = -1e9, rimA, rimB, mx = 0, my = 0, tx = 0, ty = 0, moved = -1e9, dirty = 0, last = 0, seen = { stage: true, nails: false };
  var SWEEP = 1100;
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); }
  function ease(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function poke() { dirty = performance.now() + 1600; }

  me.scroll = function (x) { p = x; posters(); poke(); };
  me.wear = function (s, quick) {
    if (s.n !== to) { from = to; to = s.n; t0 = quick || calm ? -1e9 : performance.now(); }
    rimA = rimB || rgb(s.light); rimB = rgb(s.light); poke();
  };
  me.shape = function (i) { sel = i; poke(); };

  /* Where each portrait stands. Both photos are 2 wide by 3 high. */
  function wide() { return innerWidth > 760 && innerWidth > innerHeight; }
  function heroAt() {
    var W = $("stage").clientWidth, H = $("stage").clientHeight, w = wide() ? Math.min(Math.max(H * .86, W * .54), H * .98) : Math.min(W * 1.16, H * .62), h = w * 1.5;
    return { x: W - w / 2 + w * .04, y: h / 2, h: h };
  }
  function tryAt() {
    var W = $("stage").clientWidth, H = $("stage").clientHeight;
    if (wide()) { var w = Math.min(Math.max(H * .84, W * .50), H * .98), h = w * 1.5; return { x: w * .445, y: H - h * .92 + h / 2, h: h }; }
    var w2 = Math.min(W * 1.06, H * .56), h2 = w2 * 1.5; return { x: w2 / 2 + (W > w2 ? (W - w2) * .3 : 0), y: H * .675 - h2 * .92 + h2 / 2, h: h2 };
  }
  function leave() { return calm ? 0 : ease(.16, .52, p); }
  function posters() {
    if (me.live) return; var a = heroAt(), b = tryAt();
    [[$("poster"), a], [$("poster2"), b]].forEach(function (q) { q[0].style.height = q[1].h + "px"; q[0].style.left = q[1].x - q[1].h / 3 + "px"; q[0].style.top = q[1].y - q[1].h / 2 + "px"; });
    var k = ease(.24, .5, p); $("poster").style.opacity = 1 - k; $("poster2").style.opacity = k;
  }

  /* one nail, painted, as a small picture for the buttons */
  me.swatch = function (id, n) {
    var k = id + n; if (sw[k]) return sw[k]; if (!K || !K.ok || !kit[id]) return "";
    K.begin([0, 0, 0], 900); var s = kit[id], q = Math.max(s.ratio, .28); K.draw(s, { ratio: q, x: K.w / 2, y: K.h / 2, h: Math.min(K.h * .96, K.w * .94 / q), to: n });
    var c = document.createElement("canvas"); c.width = K.c.width; c.height = K.c.height; c.getContext("2d").drawImage(K.c, 0, 0); return (sw[k] = c.toDataURL());
  };

  function stage(now) {
    R.size(2); var W = R.w, k = Math.min(1, (now - t0) / SWEEP), t = calm ? 0 : now / 1000, go = leave(), a = heroAt(), b = tryAt(), rim = rimA.map(function (v, i) { return mix(v, rimB[i], k); });
    R.begin([.08, 0, .02]);
    var come = ease(.10, .47, p);
    if (second && come > .001) {
      // starts right on her nails, then moves back until you see her
      var z = calm ? 1 : mix(2.3, 1, come), nx = .37, ny = .70;
      R.draw(second, { x: b.x + (.5 - nx) * b.h / 1.5 * (z - 1) - (1 - come) * (calm ? 0 : W * .4 + b.h), y: b.y + (.5 - ny) * b.h * (z - 1), h: b.h * z, ry: mx * .10 + Math.sin(t * .5) * .025, rx: -my * .05, rel: .30, alpha: calm ? ease(.24, .40, p) : 1, light: mx * .9 + Math.sin(t * .7) * .35, rim: rim, from: from, to: to, sweep: k });
    }
    if (go < .999 && !(calm && p > .4)) {
      var g = 1 + go * .5;
      R.draw(first, { flip: true, x: a.x + go * a.h * .62, y: a.y + (g - 1) * a.h * .3, h: a.h * g, ry: mx * .12 + Math.sin(t * .5) * .03 + go * .35, rx: -my * .06, rel: .34, alpha: 1 - ease(.38, .5, p), light: -mx + Math.sin(t * .6) * .4, from: from, to: to, sweep: k });
    }
  }
  /* five real nails, standing in a row, on the buttons of the shapes */
  function nails(now, step) {
    N.size(2); N.begin([0, 0, 0], N.w * 1.6 + 900); var t = calm ? 0 : now / 1000, k = Math.min(1, (now - t0) / SWEEP), box = $("glNails").getBoundingClientRect();
    [].forEach.call($("shapes").children, function (b, i) {
      var s = row[o.shapes[i].id]; if (!s) return; var r = b.firstElementChild.getBoundingClientRect(), up = lift[i] = calm ? +(i === sel) : mix(lift[i] || 0, +(i === sel), step), q = Math.max(s.ratio, .25), h = Math.min(r.height * .84, r.width * .66 / q) * (1 + up * .16);
      N.draw(s, { ratio: q, x: r.left - box.left + r.width / 2, y: r.bottom - box.top - h / 2 - r.height * .02 - up * r.height * .03, h: h, ry: mx * .55 + Math.sin(t * .7 + i) * .22, rx: -my * .12, rz: calm ? 0 : Math.sin(t * .5 + i * 1.3) * .02, light: mx * 1.1 + Math.sin(t * .8 + i * .9) * .7, from: from, to: to, sweep: k });
    });
  }
  function loop(now) {
    var f = Math.min(6, (now - last) / 16.7); last = now; requestAnimationFrame(loop); if (document.hidden || (calm && now > dirty)) return;
    if (now - moved > 2500) { tx *= .97; ty *= .97; }
    mx += (tx - mx) * (1 - Math.pow(.93, f)); my += (ty - my) * (1 - Math.pow(.93, f));
    if (me.live && seen.stage) stage(now);
    if (N && N.ok && seen.nails) nails(now, 1 - Math.pow(.86, f));
  }

  me.start = function (opt) {
    o = opt; sel = o.shape; posters(); addEventListener("resize", function () { posters(); poke(); });
    addEventListener("pointermove", function (e) { if (calm || e.pointerType !== "mouse") return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; moved = performance.now(); });
    try { R = new window.Relief($("gl")); if (!R.ok) return; } catch (e) { return; }
    R.onlost = function () { me.live = false; document.body.classList.remove("live"); posters(); o.onchange(); };
    var dir = "images/", m = innerWidth * Math.min(devicePixelRatio || 1, 2) < 1150 ? "-m" : "";
    function photo(n, box) { return R.load({ pic: dir + n + m + ".webp", depth: dir + n + "-depth.webp", data: dir + n + "-nails.webp", box: box }); }
    photo("w142", o.heroBox).then(function (h) {
      first = h; me.live = true; document.body.classList.add("live"); poke(); o.onchange(); requestAnimationFrame(loop);
      photo("w144", o.tryBox).then(function (x) { second = x; poke(); }, function () { R.onlost(); });
    }, function () {});
    function each(r, into) { return Promise.all(o.shapes.map(function (s) { return r.load({ data: dir + "f-" + s.id + ".webp" }).then(function (b) { into[s.id] = b; }, function () {}); })); }
    try { K = new window.Relief(document.createElement("canvas")); K.c.width = 112; K.c.height = 208; K.w = 112; K.h = 208; each(K, kit).then(function () { o.onswatch(); }); } catch (e) { K = null; }
    function open() {
      if (N) return; try { N = new window.Relief($("glNails")); if (!N.ok) return; } catch (e) { return; }
      N.onlost = function () { document.body.classList.remove("nailed"); };
      each(N, row).then(function () { document.body.classList.add("nailed"); poke(); });
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (l) { l.forEach(function (e) { seen[e.target.id === "stage" ? "stage" : "nails"] = e.isIntersecting; if (e.target.id !== "stage" && e.isIntersecting) open(); }); poke(); }, { rootMargin: "60% 0px" });
      io.observe($("stage")); io.observe($("formes"));
    } else { seen.nails = true; open(); }
  };
  return me;
})();
