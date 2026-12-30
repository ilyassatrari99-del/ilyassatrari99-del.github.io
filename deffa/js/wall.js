/* The window, drawn at true size into one real photograph.
   Everything is placed in centimetres and projected with the camera of the photo:
   X from the middle of the opening, Y up from the floor, Z out through the wall. */
(function () {
  "use strict";
  var S = 2.6, D = 450, FX = 713, FY = 742, VX = 700, VY = 296, IW = 1310, IH = 1040; // measured on the photo
  var ZF = 15; // how deep the frame sits in the wall
  var c, g, cv, cw = 0, ch = 0, dpr = 1, cam = { x: 655, y: 440, s: 1 }, img = {}, wood, grain, st, lastCol;

  function P(X, Y, Z) {
    var k = D / (D + Z), x = VX + (FX + X * S - VX) * k, y = VY + (FY - Y * S - VY) * k;
    return [x, y + (x - FX) * (.012 + (y - VY) * 4e-5)]; // the photo is very slightly turned
  }
  function scr(p) { return [(p[0] - cam.x) * cam.s + cw / 2, (p[1] - cam.y) * cam.s + ch / 2]; }
  function path(pts) { g.beginPath(); pts.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); }
  function area(q) { var a = 0; for (var i = 0; i < q.length; i++) { var n = q[(i + 1) % q.length]; a += q[i][0] * n[1] - n[0] * q[i][1]; } return a; }
  function fill(pts, col) { path(pts); g.fillStyle = col; g.fill(); }

  // a surface of colour b under light f
  function tone(b, f) {
    var d = (b[0] + b[1] + b[2]) / 765, add = (f - .8) * (d < .45 ? 62 : 16);
    return "rgb(" + b.map(function (v) { return Math.max(0, Math.min(255, Math.round(v * Math.min(f, 1.06) + add))); }).join() + ")";
  }
  // light from the big window on the left of the room, daylight from outside on what faces the glass
  var FACE = { L: { inn: .74, out: 1.04 }, R: { inn: 1.07, out: .7 }, T: { inn: .6, out: 1.05 }, B: { inn: 1.1, out: .62 } };

  var FALL = { L: [1.03, .95], R: [.93, 1], T: [.97, .91], B: [.95, 1.04] }; // light falls off along each bar

  /* A rectangle of profiles. map(u,v,d) gives a projected point; strips are [from, to, depthFrom, depthTo, colour?, light?] */
  function ring(map, w, h, strips, col, fr) {
    var hair = .6 / dpr;
    strips.forEach(function (s) {
      var a = s[0], b = s[1], za = s[2], zb = s[3], base = s[4] || col, t = Math.abs(zb - za) / (Math.abs(zb - za) + Math.abs(b - a) + 1e-6), way = zb >= za ? "inn" : "out";
      [["L", [a, a], [a, h - a], [b, h - b], [b, b]], ["T", [a, h - a], [w - a, h - a], [w - b, h - b], [b, h - b]],
       ["R", [w - a, h - a], [w - a, a], [w - b, b], [w - b, h - b]], ["B", [w - a, a], [a, a], [b, b], [w - b, b]]].forEach(function (q) {
        var z = [za, za, zb, zb], pts = [1, 2, 3, 4].map(function (i) { return scr(map(q[i][0], q[i][1], z[i - 1])); });
        var ar = area(pts); if (ar < -.5) return;
        var side = q[0], f = (s[5] || .93) * (1 - t) + FACE[side][way] * t;
        f *= side === "L" ? 1.02 : side === "R" ? .97 : side === "T" ? .98 : 1;
        if (!s[4] && wood && fr.wood) paintWood(pts, side, f); else {
          var m1 = [(pts[0][0] + pts[3][0]) / 2, (pts[0][1] + pts[3][1]) / 2], m2 = [(pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2], gr = g.createLinearGradient(m1[0], m1[1], m2[0], m2[1]), e = FALL[side];
          gr.addColorStop(0, tone(base, f * e[0])); gr.addColorStop(1, tone(base, f * e[1])); fill(pts, gr);
        }
        g.strokeStyle = g.fillStyle; g.lineWidth = hair; if (!(fr.wood && !s[4])) g.stroke();
      });
    });
    if (!strips.miter) return;
    // mitre joints, the thin line every aluminium corner has
    var m = strips.miter; g.strokeStyle = "rgba(0,0,0,.32)"; g.lineWidth = Math.max(.5, .07 * S * cam.s);
    [[m[0], m[0], m[1], m[1]], [w - m[0], m[0], w - m[1], m[1]], [m[0], h - m[0], m[1], h - m[1]], [w - m[0], h - m[0], w - m[1], h - m[1]]].forEach(function (l) {
      var p = scr(map(l[0], l[1], 0)), q = scr(map(l[2], l[3], 0)); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
    });
  }
  function paintWood(pts, side, f) {
    g.save(); path(pts); g.clip();
    var k = cam.s * S * 34 / 348, h = side === "T" || side === "B";
    g.fillStyle = wood; g.translate(pts[0][0], pts[0][1]); if (h) g.rotate(-Math.PI / 2); g.scale(k, k * 1.6);
    g.fillRect(-9999, -9999, 19998, 19998); g.restore();
    fill(pts, f < .93 ? "rgba(25,12,4," + Math.min(.75, (.93 - f) * 1.9) + ")" : "rgba(255,236,205," + Math.min(.4, (f - .93) * 1.6) + ")");
  }

  // ---- glass
  function backdrop(pts, soft) {
    var v = st.view, im = soft ? img[v.id + "-flou"] : img[v.id]; if (!im) return;
    var h = v.size, w = h * im.width / im.height, p = scr([FX - w / 2, VY - v.horizon * h]);
    g.save(); path(pts); g.clip(); g.drawImage(im, p[0], p[1], w * cam.s, h * cam.s); g.restore();
  }
  function pane(map, w, h, a, z) {
    var pts = [[a, a], [a, h - a], [w - a, h - a], [w - a, a]].map(function (q) { return scr(map(q[0], q[1], z)); });
    if (area(pts) < 1) return;
    if (st.look === "sable") { backdrop(pts, true); fill(pts, "rgba(238,243,244,.46)"); }
    if (st.look === "reflet") { path(pts); g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = "rgb(128,140,150)"; g.fill(); g.restore(); }
    g.save(); path(pts); g.clip();
    // the room, faint, in the glass
    if (img.room) { g.globalCompositeOperation = "screen"; g.globalAlpha = st.look === "sable" ? .04 : st.look === "reflet" ? .2 : .085; var q = scr([1650, -60]); g.translate(q[0], q[1]); g.scale(-1, 1); g.drawImage(img.room, 0, 0, IW * 1.25 * cam.s, IH * 1.25 * cam.s); }
    g.restore();
    var x0 = pts[0][0], x1 = pts[2][0], y0 = pts[1][1], y1 = pts[0][1], gr = g.createLinearGradient(x0, y0, x1, y1), e = st.look === "sable" ? .5 : 1;
    gr.addColorStop(0, "rgba(255,255,255," + .17 * e + ")"); gr.addColorStop(.34, "rgba(255,255,255," + .05 * e + ")"); gr.addColorStop(.345, "rgba(255,255,255,0)"); gr.addColorStop(.6, "rgba(255,255,255,0)"); gr.addColorStop(.605, "rgba(255,255,255," + .06 * e + ")"); gr.addColorStop(1, "rgba(190,215,210,.05)");
    fill(pts, gr);
  }

  // ---- parts
  var RUB = [38, 39, 41];
  function sash(map, w, h, col, fr, prof, back) { // one opening leaf
    var p = prof, bead = [214, 217, 219], strips;
    pane(map, w, h, p + 2, 1.6);
    if (st.glass !== "simple") ring(map, w, h, [[p + 1.7, p + 2.5, 2.9, 2.9, bead, .84], [p + 2.5, p + 2.7, 2.9, 2.9, [70, 74, 78], .8]], col, fr);
    strips = [[0, .35, .5, 0], [.35, p, 0, 0], [p, p + .5, 0, .5], [p + .5, p + 1.5, .5, .9], [p + 1.5, p + 1.95, .9, 1.5, RUB, .8]];
    if (back) strips.unshift([0, 0, 4.6, .5]);
    strips.miter = [.1, p]; ring(map, w, h, strips, col, fr);
    // the bead line around the glass
    ring(map, w, h, [[p - .06, p + .06, 0, 0, col.map(function (v) { return v * .55; }), .8]], col, fr);
  }
  function flat(x0, y0, z) { return function (u, v, d) { return P(x0 + u, y0 + v, z + d); }; }
  function shade(x, y0, y1, z, wide, a) { // soft shadow falling to the right of a leaf
    var p = scr(P(x, y0, z)), q = scr(P(x + wide, y1, z)), gr = g.createLinearGradient(p[0], 0, q[0], 0);
    gr.addColorStop(0, "rgba(8,10,14," + a + ")"); gr.addColorStop(1, "rgba(8,10,14,0)"); g.fillStyle = gr; g.fillRect(p[0], q[1], q[0] - p[0], p[1] - q[1]);
  }
  function rod(a, b, wide, col, dark) { // a rounded bar: shadow, body, light
    var u = wide * S * cam.s; g.lineCap = "round";
    [[u * 1.12, "rgba(0,0,0,.34)", u * .2, u * .32], [u, dark, 0, 0], [u * .78, col, -u * .04, -u * .05], [u * .22, "rgba(255,255,255,.34)", -u * .2, -u * .2]].forEach(function (l) {
      g.beginPath(); g.moveTo(a[0] + l[2], a[1] + l[3]); g.lineTo(b[0] + l[2], b[1] + l[3]); g.lineWidth = l[0]; g.strokeStyle = l[1]; g.stroke();
    });
  }
  function handle(map, u, v, turn, side, fr) {
    var m = fr.wood || fr.id === "champ" || fr.id === "brun" ? [170, 164, 154] : fr.rgb, c1 = tone(m, .99), c2 = tone(m, m[0] > 200 ? .84 : .62);
    rod(scr(map(u, v - 4.6, -.8)), scr(map(u, v + 4.6, -.8)), 2.7, c1, c2);
    var a = turn * Math.PI / 2, L = 11.5; rod(scr(map(u, v, -4)), scr(map(u + side * Math.sin(a) * L, v - Math.cos(a) * L, -4.4)), 1.9, c1, c2);
  }
  function pull(map, u, v, fr) { // flush pull of a sliding leaf
    var a = scr(map(u, v - 7, 0)), b = scr(map(u, v + 7, 0)), w = 2.5 * S * cam.s; g.lineCap = "round";
    [[w * 1.16, tone(fr.rgb, 1.12)], [w, tone(fr.rgb, .5)], [w * .62, tone(fr.rgb, .3)]].forEach(function (l, i) { g.beginPath(); g.moveTo(a[0] + (i ? w * .04 : 0), a[1]); g.lineTo(b[0] + (i ? w * .04 : 0), b[1]); g.lineWidth = l[0]; g.strokeStyle = l[1]; g.stroke(); });
  }

  function shutter(W, H, y0, roll, fr) {
    var z = ZF + 9, top = y0 + H, bot = top - H * roll, n = 0, col = fr.rgb;
    for (var y = top; y > bot + .01; y -= 4.4) {
      var b = Math.max(bot, y - 4.4), q = function (v0, v1) { return [scr(P(-W / 2, v0, z)), scr(P(-W / 2, v1, z)), scr(P(W / 2, v1, z)), scr(P(W / 2, v0, z))]; }, p = q(b, y);
      var gr = g.createLinearGradient(0, p[1][1], 0, p[0][1]); [[0, .34], [.12, .56], [.45, .74], [.8, .6], [.93, .42], [1, .22]].forEach(function (s) { gr.addColorStop(s[0], tone(col, s[1])); });
      fill(p, gr); n++;
    }
    if (roll > 0 && roll < 1) { var e = [scr(P(-W / 2, bot - 3, z)), scr(P(-W / 2, bot, z)), scr(P(W / 2, bot, z)), scr(P(W / 2, bot - 3, z))]; fill(e, tone(col, .66)); }
  }
  function mesh(W, H, y0) {
    var z = ZF + 7, p = [[-W / 2, y0], [-W / 2, y0 + H], [W / 2, y0 + H], [W / 2, y0]].map(function (q) { return scr(P(q[0], q[1], z)); });
    fill(p, "rgba(34,38,42,.2)");
    var u = .9 * S * cam.s; if (u < 3.4) return;
    g.save(); path(p); g.clip(); g.strokeStyle = "rgba(28,30,34," + Math.min(.4, (u - 3) * .07) + ")"; g.lineWidth = Math.max(.5, u * .1); g.beginPath();
    for (var x = p[0][0]; x < p[2][0]; x += u) { g.moveTo(x, p[1][1]); g.lineTo(x, p[0][1]); }
    for (var y = p[1][1]; y < p[0][1]; y += u) { g.moveTo(p[0][0], y); g.lineTo(p[2][0], y); }
    g.stroke(); g.restore();
  }

  function slab(p, stops) {
    var q = p.map(function (v) { return scr(P(v[0], v[1], v[2])); }), gr = g.createLinearGradient(0, (q[0][1] + q[1][1]) / 2, 0, (q[2][1] + q[3][1]) / 2);
    stops.forEach(function (c, i) { gr.addColorStop(i / (stops.length - 1), c); }); fill(q, gr);
  }
  function sill(W, y0) { // marble, 3 cm proud of the wall
    var a = W / 2, o = 3.5, e = 3;
    slab([[-a - o, y0 - e, 0], [a + o, y0 - e, 0], [a + o - 1, y0 - e - 9, 0], [-a - o + 1, y0 - e - 9, 0]], ["rgba(40,34,30,.36)", "rgba(40,34,30,.12)", "rgba(40,34,30,.03)", "rgba(40,34,30,0)"]);
    slab([[-a - o, y0, -e], [a + o, y0, -e], [a + o, y0, 0], [-a - o, y0, 0]], ["#e4e2df", "#efeeec"]);
    slab([[-a - o, y0, -e], [a + o, y0, -e], [a + o, y0 - e, -e], [-a - o, y0 - e, -e]], ["#dcd9d5", "#c3bfba"]);
  }
  function reveal(W, H, y0) { // the thickness of the wall
    var a = W / 2, y1 = y0 + H, door = y0 <= 0;
    function quad(p, stops) {
      var q = p.map(function (v) { return scr(P(v[0], v[1], v[2])); }), m = function (i, j) { return [(q[i][0] + q[j][0]) / 2, (q[i][1] + q[j][1]) / 2]; }, s = m(0, 1), e = m(2, 3);
      var gr = g.createLinearGradient(s[0], s[1], e[0], e[1]); stops.forEach(function (c, i) { gr.addColorStop(i / (stops.length - 1), c); }); fill(q, gr); g.strokeStyle = gr; g.lineWidth = .7; g.stroke();
    }
    var dim = st.roll > .8 ? " " : "";
    quad([[-a, y0, 0], [-a, y1, 0], [-a, y1, ZF], [-a, y0, ZF]], dim ? ["#a9a6a2", "#8d8b88"] : ["#bfbbb6", "#d6d4d0", "#e6e6e4"]);
    quad([[a, y0, 0], [a, y1, 0], [a, y1, ZF], [a, y0, ZF]], dim ? ["#c9c5c0", "#a5a29e"] : ["#dcd8d3", "#e9e7e3", "#f3f3f1"]);
    quad([[-a, y1, 0], [a, y1, 0], [a, y1, ZF], [-a, y1, ZF]], dim ? ["#8c8986", "#6f6d6b"] : ["#a19d99", "#b0adaa", "#c2c1bf"]);
    if (door) { quad([[-a, 0, 0], [a, 0, 0], [a, 0, ZF], [-a, 0, ZF]], ["#8f8a85", "#b9b5b0", "#d4d2ce"]); return; }
    quad([[-a, y0, 0], [a, y0, 0], [a, y0, ZF], [-a, y0, ZF]], dim ? ["#dedbd7", "#b4b2af"] : ["#efeeec", "#f8f8f7", "#fff"]);
  }

  // ---- the whole window
  function windowAt() {
    var W = st.w, H = st.h, y0 = st.model.door ? 0 : Math.max(20, 220 - H), a = W / 2, fr = st.colour, col = fr.rgb, o = st.open, kind = st.model.draw, n = st.model.leaves;
    st.y0 = y0;
    var hole = [[-a, y0], [-a, y0 + H], [a, y0 + H], [a, y0]], h0 = hole.map(function (q) { return scr(P(q[0], q[1], 0)); });
    // a soft darkening where the wall turns, then everything inside the opening
    g.save(); path(h0); g.shadowColor = "rgba(60,52,46,.42)"; g.shadowBlur = 5 * cam.s * dpr; g.fillStyle = "#777"; g.fill(); g.restore();
    g.save(); path(h0); g.clip();
    var hz = hole.map(function (q) { return scr(P(q[0] * 1.02, q[1] > y0 ? q[1] + 2 : q[1] - 2, ZF)); });
    backdrop(hz);
    var fy = st.model.door ? 3 : 4.2, F = 4.2, iw = W - 2 * F, ih = H - F - fy, dor = flat(-a, y0, ZF), base = y0 + fy;
    if (st.roll > 0) shutter(W - 5, H - 4, y0 + 1, st.roll, fr);
    if (st.extras.mous) mesh(iw, ih, base);
    // rails and outer frame
    var rail = kind === "slide" ? 2 + n * 3.6 : 5.5;
    var dst = [[0, .3, .4, 0], [.3, F - .4, 0, 0], [F - .4, F, 0, .4], [F, F, .4, rail]]; dst.miter = [.1, F];
    ring(dor, W, H, dst, col, fr);
    if (kind === "slide") for (var r = 0; r < n; r++) ring(dor, W, H, [[F, F + .5, 1.4 + r * 3.6, 1.4 + r * 3.6]], col, fr);
    var free = [];
    if (kind === "slide") {
      var lap = 5.2, lw = (iw + (n - 1) * lap) / n, step = lw - lap, i;
      for (i = n - 1; i >= 0; i--) { // the first leaf runs on the rail nearest the room
        var x = -a + F + i * step + o * (n - 1 - i) * step, z = ZF + 1 + i * 3.6, m = flat(x, base, z);
        sash(m, lw, ih, col, fr, 5.2, false);
        if (i > 0) shade(-a + F + (i - 1) * step + o * (n - i) * step + lw, base, base + ih, z - .1, 5, .42);
        if (i === 0) pull(m, 2.7, st.model.door ? 104 : Math.min(ih / 2, 100), fr);
        if (i === n - 1 && o < .5) pull(m, lw - 2.7, st.model.door ? 104 : Math.min(ih / 2, 100), fr);
      }
    } else if (kind === "fixed") {
      sash(flat(-a + F - .6, base - .6, ZF + 1.6), iw + 1.2, ih + 1.2, col, fr, 1.6, false);
    } else {
      shade(-a + F, base, base + ih, ZF + 3, 3, .3);
    }
    reveal(W, H, y0);
    g.restore(); if (y0 > 0) sill(W, y0);
    if (kind === "slide" || kind === "fixed") { reveal2(); }
    // leaves that swing into the room come after the wall
    if (kind === "turn" || kind === "tilt") {
      reveal2();
      var th = o * (kind === "tilt" ? .42 : 1.2), cs = Math.cos(th), sn = Math.sin(th), lp = .7, zz = ZF - .6, L = [];
      if (kind === "tilt") L.push([function (u, v, d) { return P(-a + F - lp + u, base - lp + v * cs - d * sn * 0, zz - v * sn + d * cs); }, iw + 2 * lp, 0]);
      else if (n === 1) L.push([function (u, v, d) { return P(-a + F - lp + u * cs + d * sn, base - lp + v, zz - u * sn + d * cs); }, iw + 2 * lp, 1]);
      else {
        var hw = iw / 2 + lp;
        L.push([function (u, v, d) { return P(a - F + lp - (hw - u) * cs - d * sn, base - lp + v, zz - (hw - u) * sn + d * cs); }, hw, -1]);
        L.push([function (u, v, d) { return P(-a + F - lp + u * cs + d * sn, base - lp + v, zz - u * sn + d * cs); }, hw + (n === 2 ? .9 : 0), 1]);
      }
      L.forEach(function (l) {
        var m = l[0], w = l[1], h = ih + 2 * lp, hy = st.model.door ? 104 : Math.min(h / 2, 100);
        if (o > .02) sashSide(m, w, h, l[2], fr);
        sash(m, w, h, col, fr, 5.4, false);
        if (l[2] === 1) handle(m, w - 2.8, hy, Math.min(1, o * 6), -1, fr);
        if (l[2] === 0) handle(m, w / 2, h - 2.8, Math.min(1, o * 6), 1, fr);
      });
    }
    function reveal2() { // the worn plaster edge of the opening
      g.lineWidth = Math.max(.8, .5 * S * cam.s); g.strokeStyle = "rgba(250,247,243,.5)"; g.beginPath(); g.moveTo(h0[0][0], h0[0][1]); g.lineTo(h0[1][0], h0[1][1]); g.lineTo(h0[2][0], h0[2][1]); g.lineTo(h0[3][0], h0[3][1]); g.stroke();
    }
  }
  function sashSide(m, w, h, side, fr) { // the thickness of an open leaf
    var q = side === 0 ? [[0, h, 0], [0, h, 4.6], [w, h, 4.6], [w, h, 0]] : side === 1 ? [[w, 0, 0], [w, h, 0], [w, h, 4.6], [w, 0, 4.6]] : [[0, 0, 4.6], [0, h, 4.6], [0, h, 0], [0, 0, 0]];
    var p = q.map(function (v) { return scr(m(v[0], v[1], v[2])); }); if (area(p) < 0) return;
    if (fr.wood) paintWood(p, side ? "L" : "T", .7); else fill(p, tone(fr.rgb, side === 1 ? .7 : 1));
    var r = [[.32, .5]].map(function (t) { return side ? [[q[0][0], 0, 4.6 * t[0]], [q[0][0], h, 4.6 * t[0]], [q[0][0], h, 4.6 * t[1]], [q[0][0], 0, 4.6 * t[1]]] : [[0, h, 4.6 * t[0]], [w, h, 4.6 * t[0]], [w, h, 4.6 * t[1]], [0, h, 4.6 * t[1]]]; })[0];
    fill(r.map(function (v) { return scr(m(v[0], v[1], v[2])); }), "rgba(15,16,18,.7)");
  }

  function sizes() { // dimension lines, as on a workshop drawing
    var a = st.w / 2, y0 = st.y0, y1 = y0 + st.h, al = st.marks; if (al < .02) return;
    var pt = function (x, y) { return scr(P(x, y, 0)); }, gap = 13, u = Math.max(11, Math.min(15, cw / 46));
    g.save(); g.globalAlpha = al; g.strokeStyle = "#1c2126"; g.fillStyle = "#1c2126"; g.lineWidth = 1.2; g.lineCap = "butt";
    var l = function (p, q) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }, tick = function (p) { l([p[0] - 5, p[1] + 5], [p[0] + 5, p[1] - 5]); };
    var A = pt(-a, y1 + gap), B = pt(a, y1 + gap), C = pt(a + gap, y1), E = pt(a + gap, y0);
    l(pt(-a, y1 + 3), pt(-a, y1 + gap + 4)); l(pt(a, y1 + 3), pt(a, y1 + gap + 4)); l(pt(a + 5, y1), pt(a + gap + 4, y1)); l(pt(a + 5, y0), pt(a + gap + 4, y0));
    l(A, B); l(C, E); [A, B, C, E].forEach(tick);
    g.font = "650 " + u * 1.35 + "px Sofia, sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.fillText(st.fmt(st.w), (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 6);
    g.translate((C[0] + E[0]) / 2 + u * 1.35, (C[1] + E[1]) / 2); g.rotate(Math.PI / 2 * -1); g.fillText(st.fmt(st.h), 0, 0); g.restore();
  }

  function hole(m) { var a = st.w / 2 + (m || 0), b = st.y0 - (m || 0), t = st.y0 + st.h; path([[-a, b], [-a, t], [a, t], [a, b]].map(function (q) { return scr(P(q[0], q[1], 0)); })); }
  function draw() {
    if (!cw || !img.room) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = "high";
    var o = scr([0, 0]); g.drawImage(img.room, o[0], o[1], IW * cam.s, IH * cam.s);
    var near = cam.s / (ch / IH) - 1.6;
    if (near > 0 && grain && !st.rough) { g.save(); g.globalAlpha = Math.min(.22, near * .07); g.globalCompositeOperation = "overlay"; g.translate(o[0] % 256, o[1] % 256); g.fillStyle = grain; g.fillRect(-256, -256, cw + 512, ch + 512); g.restore(); }
    windowAt();
    if (grain && near > .4 && !st.rough) { // the fine speckle of powder coat, only seen up close
      var a = st.w / 2, p = scr(P(-a, st.y0 + st.h, ZF)), q = scr(P(a, st.y0, ZF)); g.save(); g.globalAlpha = Math.min(.16, near * .05); g.globalCompositeOperation = "overlay"; g.fillStyle = grain; g.beginPath(); g.rect(p[0], p[1], q[0] - p[0], q[1] - p[1]); g.clip(); g.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]); g.restore();
    }
    if (img.front && (st.model.door || st.h > 160)) { var f = scr([170, 550]); g.save(); hole(3); g.clip(); g.drawImage(img.front, f[0], f[1], 1140 * cam.s, 220 * cam.s); g.restore(); }
    if (st.roll > 0) { hole(); g.rect(0, 0, cw, ch); g.fillStyle = "rgba(14,16,24," + .24 * st.roll + ")"; g.fill("evenodd"); }
    sizes();
  }

  function size(q) { // q: share of the full sharpness, lowered while a slow phone is moving the picture
    var r = cv.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, r.width < 700 ? 2 : 1.75) * (q || 1); cw = r.width; ch = r.height;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    if (wood === undefined && img.chene) wood = g.createPattern(img.chene, "repeat");
  }
  // fit a rectangle of the photo in the frame, never showing past its edges
  function frame(x0, y0, x1, y1, low) { // low: pixels kept free at the bottom for the buttons
    low = low || 0;
    var s = Math.max(cw / IW, ch / IH, Math.min(cw / (x1 - x0), (ch - low) / (y1 - y0))), hx = cw / 2 / s, hy = ch / 2 / s;
    return { s: s, x: Math.max(hx, Math.min(IW - hx, (x0 + x1) / 2)), y: Math.max(hy, Math.min(IH - hy, (y0 + y1) / 2 + low / 2 / s)) };
  }
  function noise() {
    var n = document.createElement("canvas"); n.width = n.height = 256; var x = n.getContext("2d"), d = x.createImageData(256, 256), i, v, s = 7;
    for (i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; v = 128 + ((s / 2147483647) - .5) * 150; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); return g.createPattern(n, "repeat");
  }
  window.WALL = {
    init: function (canvas, state) { cv = canvas; g = cv.getContext("2d", { alpha: false }); st = state; grain = noise(); },
    size: size, draw: draw, frame: frame, cam: cam, img: img,
    project: function (x, y, z) { return scr(P(x, y, z || 0)); }, room: function (x, y, z) { return P(x, y, z || 0); },
    perCm: function () { return S * cam.s; }
  };
})();
