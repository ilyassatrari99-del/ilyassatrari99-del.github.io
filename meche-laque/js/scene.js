/* The 3D scenes: the opening portrait, the ring of five hands, the floating nails and the haircuts. */
window.Scene = (function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var me = { live: false }, o, R, H, K, hero, ring = [], bits = {}, faces = [], sw = {};
  var p = 0, sel = 2, rot = 2, want = 2, from = 0, to = 0, t0 = -1e9, fogA = [0, 0, 0], fogB = [0, 0, 0], cut = 1, fa = [], mx = 0, my = 0, tx = 0, ty = 0, moved = -1e9, dirty = 0, seen = { stage: true, chair: false };
  var SWEEP = 1100;
  // shape, model, x, y (share of the stage), height, turn, depth, on phones too
  var FLOAT = [["almond", 0, .13, .56, .28, -.35, 60, [.10, .60, .15]], ["coffin", 6, .335, .78, .22, .2, 0, [.88, .20, .11]], ["oval", 7, .325, .47, .13, .5, -120, 0], ["almond", 5, .93, .70, .30, .3, 120, [.93, .50, .14]], ["square", 2, .89, .28, .15, -.3, -60, 0], ["stiletto", 1, .965, .45, .25, .28, -80, [.07, .30, .16]]];
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); }
  function ease(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function poke() { dirty = performance.now() + 1600; }
  function mod(i) { var n = o.shapes.length; return ((i % n) + n) % n; }

  me.scroll = function (x) { p = x; poke(); };
  me.wear = function (s, quick) { if (s.n !== to) { from = to; to = s.n; fogA = fogB; t0 = quick || calm ? -1e9 : performance.now(); } fogB = rgb(s.deep); if (quick) fogA = fogB; poke(); };
  me.shape = function (i) { // the short way round
    var n = o.shapes.length, d = mod(i - Math.round(want)); if (d > n / 2) d -= n; want = Math.round(want) + d; sel = i; if (calm) rot = want; fallback(); poke();
  };
  me.cut = function (i) { cut = i; poke(); };
  function fallback() { if (!me.live && o) { $("handImg").src = "images/" + o.shapes[sel].id + "-flat.webp"; $("handImg").hidden = false; } }

  /* one nail, painted, as a small picture for the buttons */
  me.swatch = function (id, n) {
    var k = id + n; if (sw[k]) return sw[k]; if (!K || !K.ok || !bits[id]) return "";
    K.begin([0, 0, 0], 900); var s = bits[id], q = Math.max(s.ratio, .28); K.draw(s, { ratio: q, x: K.w / 2, y: K.h / 2, h: Math.min(K.h * .96, K.w * .94 / q), ry: 0, to: n, light: 0 });
    var c = document.createElement("canvas"); c.width = K.c.width; c.height = K.c.height; c.getContext("2d").drawImage(K.c, 0, 0); return (sw[k] = c.toDataURL());
  };

  function stage(now) {
    R.size(2); var W = R.w, h = R.h, wide = W > 760 && W > h, k = Math.min(1, (now - t0) / SWEEP), fog = fogA.map(function (v, i) { return mix(v, fogB[i], k); }), t = calm ? 0 : now / 1000;
    var out = ease(.32, .54, p), zoom = ease(0, .5, p), up = ease(.3, .68, p), i, d;
    R.begin(fog);
    // the ring, furthest hand first
    if (up > .001) {
      var cx = wide ? W * .30 : W * .5, cy = wide ? h * .53 : h * .33, hh = wide ? Math.min(h * .95, W * .62) : Math.min(h * .60, W * 1.18), rad = wide ? W * .34 : W * .62, l = [];
      for (i = 0; i < ring.length; i++) if (ring[i]) { d = (i - rot - (1 - up) * (calm ? 0 : 1.6)) * Math.PI * 2 / ring.length; l.push([Math.cos(d), Math.sin(d), ring[i], i]); }
      l.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (q) {
        var back = (1 - q[0]) / 2, side = q[1];
        R.draw(q[2], { x: cx + rad * side, y: cy + (1 - up) * h * (calm ? 0 : 1.05) + Math.sin(t * .8 + q[3]) * 5, h: hh * (o.shapes[q[3]].id === "oval" ? .86 : 1), z: rad * (q[0] - 1) * 1.15, ry: side * .55 + mx * .26 + Math.sin(t * .45) * .07, rx: -my * .16, rel: .30,
          dim: Math.min(.92, back * 1.9 + (wide && side > .3 ? .16 : 0)), alpha: calm ? up : Math.min(1, up * 3), light: mx + side * .9 + Math.sin(t * .6) * .35, from: from, to: to, sweep: k });
      });
    }
    // floating nails and the portrait, sorted by depth
    if (out < .999) {
      var hs = wide ? Math.min(h * 1.06, W * .74) : Math.min(h * .64, W * 1.22), hx = wide ? W * .64 : W * .54, hy = wide ? h * .545 : h * .48, g = 1 + zoom * (calm ? 0 : .55);
      var list = FLOAT.map(function (f, j) { return [f[6], f, j]; }).concat([[0.5, null]]).sort(function (a, b) { return a[0] - b[0]; });
      list.forEach(function (e) {
        var f = e[1];
        if (!f) return R.draw(hero, { x: mix(hx, hx + hs * .8 * .16 * g, zoom), y: hy - zoom * h * .02, h: hs * g, ry: mx * .2 - zoom * .22 + Math.sin(t * .5) * .045, rx: -my * .08, rel: .36, alpha: 1 - out, light: mx + Math.sin(t * .6) * .4, from: from, to: to, sweep: k, fade: wide ? null : [.80, .99] });
        var at = wide ? [f[2], f[3], f[4]] : f[7]; if (!at) return;
        var j = e[2], far = 1 + f[6] / 160;
        R.draw(bits[f[0]], { x: at[0] * W + mx * 14 * far, y: at[1] * h + Math.sin(t * .9 + j * 1.7) * 10 - zoom * h * (.45 + .5 * far) * (calm ? 0 : 1), h: at[2] * (wide ? Math.min(h, W * .7) : h) , z: f[6], rz: f[5] + Math.sin(t * .4 + j) * .06, ry: mx * .7 + Math.sin(t * .55 + j * 2) * .5, rx: -my * .3 + Math.cos(t * .5 + j) * .14, alpha: 1 - out, light: mx + Math.sin(t * .55 + j * 2) * .9, to: f[1] });
      });
    }
  }
  function chair(now, step) {
    H.size(2); H.begin([0, 0, 0], Math.max(H.w, H.h) * 1.5); var t = calm ? 0 : now / 1000, i, q;
    for (i = 0; i < faces.length; i++) fa[i] = calm ? +(i === cut) : mix(fa[i] || 0, +(i === cut), step);
    for (i = 0; i < faces.length; i++) if (faces[i] && fa[i] > .01) { q = o.spot(i); H.draw(faces[i], { x: q.x, y: q.y, h: q.h, ry: mx * .24 + Math.sin(t * .5) * .06 + (1 - fa[i]) * (i < cut ? -.4 : .4), rx: -my * .07, rel: .42, alpha: Math.min(1, fa[i] * 1.15), fade: [.80, .985] }); }
  }
  var last = 0;
  function loop(now) {
    var f = Math.min(6, (now - last) / 16.7); last = now; requestAnimationFrame(loop); if (document.hidden || (calm && now > dirty)) return;
    if (now - moved > 2500) { tx *= .97; ty *= .97; }
    mx += (tx - mx) * (1 - Math.pow(.93, f)); my += (ty - my) * (1 - Math.pow(.93, f)); if (!drag) rot += (want - rot) * (1 - Math.pow(.915, f));
    if (me.live && seen.stage) stage(now);
    if (H && H.ok && seen.chair && faces.length) chair(now, 1 - Math.pow(.87, f));
  }

  var drag = null;
  function hands() {
    var s = $("stage");
    addEventListener("pointermove", function (e) { if (calm) return; if (e.pointerType === "mouse") { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; moved = performance.now(); } });
    s.addEventListener("pointerdown", function (e) { if (!me.live || p < .55 || e.button || e.target.closest(".words")) return; drag = { x: e.clientX, rot: rot, far: 0 }; s.setPointerCapture(e.pointerId); s.classList.add("grab"); });
    s.addEventListener("pointermove", function (e) { if (!drag) return; var d = e.clientX - drag.x; drag.far = Math.max(drag.far, Math.abs(d)); rot = drag.rot - d / Math.min(420, innerWidth * .55); poke(); });
    ["pointerup", "pointercancel"].forEach(function (n) { s.addEventListener(n, function (e) {
      if (!drag) return; var d = e.clientX - drag.x, r = drag.rot, cx = R.w > 760 && R.w > R.h ? R.w * .3 : R.w * .5; s.classList.remove("grab");
      if (n === "pointerup" && drag.far < 8) { var a = (e.clientX - cx) / R.w; want = Math.round(r) + (Math.abs(a) < .17 ? 0 : a > 0 ? 1 : -1); }
      else { want = Math.round(rot); if (want === Math.round(r) && Math.abs(d) > 40) want += d < 0 ? 1 : -1; }
      drag = null; if (mod(want) !== sel) { sel = mod(want); o.onshape(sel); } poke();
    }); });
  }

  me.start = function (opt) {
    o = opt; sel = rot = want = o.shape; hands(); fallback();
    try { R = new window.Relief($("gl")); if (!R.ok) return; } catch (e) { return; }
    R.onlost = function () { me.live = false; document.body.classList.remove("live"); fallback(); o.onchange(); };
    try { K = new window.Relief(document.createElement("canvas")); K.c.width = 112; K.c.height = 208; K.w = 112; K.h = 208; } catch (e) { K = null; }
    var small = innerHeight * Math.min(devicePixelRatio || 1, 2) < 1250 || innerWidth < 760, m = small ? "-m" : "", dir = "images/", kit = {};
    function photo(r, n, box) { return r.load({ pic: dir + n + (box ? m : "") + ".webp", depth: dir + n + "-depth.webp", data: box ? dir + n + "-nails.webp" : null, box: box }); }
    o.shapes.forEach(function (s) {
      if (K) K.load({ data: dir + "f-" + s.id + ".webp" }).then(function (b) { kit[s.id] = b; }, function () {});
    });
    photo(R, "hero", o.heroBox).then(function (h) {
      hero = h; me.live = true; document.body.classList.add("live"); poke(); o.onchange(); requestAnimationFrame(loop);
      // the hand on show first, then its neighbours
      var order = [2, 3, 1, 4, 0];
      (function next() { if (!order.length) return; var i = order.shift(); photo(R, o.shapes[i].id, o.shapes[i].box).then(function (x) { ring[i] = x; poke(); next(); }, next); })();
    }, function () {});
    // nails for the scene live in one context, nails for the buttons in the other
    var mine = {};
    Promise.all(o.shapes.map(function (s) { return R.load({ data: dir + "f-" + s.id + ".webp" }).then(function (b) { mine[s.id] = b; }, function () {}); })).then(function () {
      bits = mine; poke();
      var paint = me.swatch; me.swatch = function (id, n) { var keep = bits; bits = kit; var u = paint(id, n); bits = keep; return u; };
      (function wait(k) { if (Object.keys(kit).length === o.shapes.length || k > 40) o.onswatch(); else setTimeout(wait, 100, k + 1); })(0);
    });
    ring.length = o.shapes.length;
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (l) { l.forEach(function (e) { seen[e.target.id] = e.isIntersecting; if (e.target.id === "chair" && e.isIntersecting) hair(); }); poke(); }, { rootMargin: "30% 0px" }); io.observe($("stage")); io.observe($("chair"));
    } else { seen.chair = true; hair(); }
    function hair() {
      if (H) return; try { H = new window.Relief($("glHair")); if (!H.ok) return; } catch (e) { return; }
      H.onlost = function () { $("chair").classList.remove("solid"); };
      Promise.all(o.cuts.map(function (c) { return photo(H, c.id); })).then(function (l) { faces = l; fa[cut] = 1; $("chair").classList.add("solid"); poke(); }, function () {});
    }
    addEventListener("resize", poke);
  };
  return me;
})();
