/* Tables from above, drawn with real photographs: plate, chair and flowers. One table is painted once, then repeated. */
window.Plan = function (canvas, cfg, text) {
  var g = canvas.getContext("2d"), img = {}, big, small, W = 1, H = 1, R = 1, cam = 0, spin = 0, list = [], st = {}, free = [], tall = false, raf = 0, last = 0, hero = 0;
  var TABLE = .9, PITCH = 3.25, SPAN = 3.1;
  // a photograph with its shadow, drawn once per size
  function stamp(p, w, dy, blur, m) {
    var h = w * p.height / p.width, b = Math.ceil(blur * m * 2), c = document.createElement("canvas"), x = c.getContext("2d"); c.width = Math.ceil(w) + b * 2; c.height = Math.ceil(h) + b * 2;
    x.shadowColor = "rgba(10,6,4,.5)"; x.shadowBlur = blur * m; x.shadowOffsetY = .03 * m; x.drawImage(p, b, b, w, h); return { c: c, x: -w / 2 - b, y: dy - b };
  }
  var awake = false;
  function pic(n) { return new Promise(function (ok) { var m = new Image(); m.onload = function () { img[n] = m; ok(); }; m.onerror = ok; m.src = "images/t-" + n + ".webp"; }); }
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), a = [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); }); return "rgb(" + a + ")"; }
  function paint(px) {
    var c = document.createElement("canvas"), x = c.getContext("2d"), m = px / SPAN, n = st.seats, i, a;
    c.width = c.height = px; x.translate(px / 2, px / 2);
    function put(o) { if (o) x.drawImage(o.c, o.x, o.y); }
    var cw = (n > 10 ? .44 : .5) * m, q = (n > 10 ? .36 : .42) * m, chair = img.chair && stamp(img.chair, cw, -(TABLE - .06) * m - cw * img.chair.height / img.chair.width, .12, m), plate = img.plate && stamp(img.plate, q, -q / 2, .05, m), dish = img.bonbon && stamp(img.bonbon, .13 * m, -.4 * m, .03, m);
    for (i = 0; i < n; i++) { x.save(); x.rotate((i + .5) / n * Math.PI * 2); put(chair); x.restore(); }
    // cloth, with the folds that show past the edge
    x.beginPath(); for (a = 0; a <= 360; a += 2) { var t = a * Math.PI / 180, r = (TABLE + .035 + .007 * Math.sin(t * 34) + .005 * Math.sin(t * 21 + 1)) * m; x[a ? "lineTo" : "moveTo"](Math.cos(t) * r, Math.sin(t) * r); }
    x.shadowColor = "rgba(10,6,4,.55)"; x.shadowBlur = .22 * m; x.shadowOffsetY = .06 * m; x.fillStyle = shade(st.cloth, -.38); x.fill(); x.shadowColor = "transparent"; x.shadowBlur = 0;
    var f = x.createRadialGradient(-.3 * m, -.4 * m, .05 * m, 0, 0, TABLE * m); f.addColorStop(0, shade(st.cloth, .2)); f.addColorStop(.6, st.cloth); f.addColorStop(1, shade(st.cloth, -.2));
    x.beginPath(); x.arc(0, 0, TABLE * m, 0, 7); x.fillStyle = f; x.fill();
    for (i = 0; i < n; i++) { x.save(); x.rotate((i + .5) / n * Math.PI * 2); x.translate(0, -.655 * m); x.rotate(-(i + .5) / n * Math.PI * 2); put(plate); x.restore(); }
    for (i = 0; i < 4; i++) { x.save(); x.rotate((i + .5) * Math.PI / 2); put(dish); x.restore(); }
    var k = img[st.centre]; if (k) { var z = (st.centre === "candel" ? .52 : .6) * m; put(stamp(k, z, -z * k.height / k.width / 2, .14, m)); }
    return c;
  }
  // Widest spacing that still leaves a dance floor in front of the stage. Tables take the places furthest from it.
  function lay() {
    var w = tall ? cfg.depth : cfg.width, h = tall ? cfg.width : cfg.depth, cells, i, j, n = st.tables, want = Math.max(45, n * st.seats * .38);
    for (PITCH = 5; PITCH >= 3.1; PITCH -= .1) {
      cells = []; var ax = tall ? w : w - 3.4, ay = tall ? h - 3.4 : h, nx = Math.floor(ax / PITCH), ny = Math.floor(ay / PITCH), px = ax / nx, py = ay / ny;
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
        var x = (i - (nx - 1) / 2) * px + (tall ? 0 : 1.7), y = (j - (ny - 1) / 2) * py + (tall ? 1.7 : 0), along = tall ? y + h / 2 - 3.4 : x + w / 2 - 3.4, side = tall ? x : y;
        cells.push({ x: x, y: y, w: px, h: py, d: Math.hypot(along, side * 1.15) });
      }
      if ((cells.length - n) * px * py >= want) break;
    }
    cells.sort(function (a, b) { return b.d - a.d || a.x - b.x || a.y - b.y; }); n = Math.min(n, cells.length); free = cells.slice(n);
    for (i = 0; i < Math.max(n, list.length); i++) { var c = cells[Math.min(i, cells.length - 1)], o = list[i] || (list[i] = { x: c.x, y: c.y, a: 0 }); o.on = i < n; if (o.on) { o.tx = c.x; o.ty = c.y; } }
    hero = 0; list.forEach(function (o, i) { if (o.on && Math.abs(tall ? o.tx : o.ty) < Math.abs(tall ? list[hero].tx : list[hero].ty) - .1) hero = i; });
    return { floor: Math.round(free.reduce(function (a, c) { return a + c.w * c.h; }, 0) / 5) * 5 };
  }
  function draw(now) {
    raf = 0; var dt = Math.min(50, now - last || 16); last = now; if (!small) return;
    var again = false, w = tall ? cfg.depth : cfg.width, h = tall ? cfg.width : cfg.depth, wide = W > H * 1.05;
    var bx = wide ? .37 * W : 0, bw = W - bx, by = wide ? .1 * H : 64, bh = wide ? H * .84 : H * .56 - 64;     // room left by the panel
    var s0 = Math.min(bw, bh * (wide ? 1.1 : 1)) / SPAN * .98, s1 = Math.min(bw / (w + 1.2), bh / (h + 1.2)), e = cam * cam * (3 - 2 * cam), s = Math.exp(Math.log(s0) * (1 - e) + Math.log(s1) * e);
    var f = list[hero] || { x: 0, y: 0 }, z1 = 1 - s1 * e / s, cx = f.x * z1, cy = f.y * z1, ox = bx + bw / 2, oy = by + bh / 2;
    g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, W, H); g.save(); g.translate(ox, oy); g.scale(s, s); g.translate(-cx, -cy);
    g.globalAlpha = e; g.fillStyle = st.floor; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = st.line; if (tall) g.fillRect(-4.5, -h / 2, 9, 2.6); else g.fillRect(-w / 2, -4.5, 2.6, 9);
    g.fillStyle = st.dance; free.forEach(function (c) { g.fillRect(c.x - c.w / 2, c.y - c.h / 2, c.w + .02, c.h + .02); });
    g.globalAlpha = 1;
    list.forEach(function (o, i) {
      var t = o.on ? 1 : 0; if (Math.abs(o.a - t) > .01) { o.a += (t - o.a) * Math.min(1, dt / 140); again = true; } else o.a = t;
      ["x", "y"].forEach(function (q) { var v = o["t" + q] - o[q]; if (Math.abs(v) > .01) { o[q] += v * Math.min(1, dt / 160); again = true; } else o[q] = o["t" + q]; });
      if (o.a < .02) return; var z = SPAN * (.6 + .4 * o.a), src = s * SPAN * R > small.width * 1.15 ? big : small;
      var me = i === hero; if (!me && e < .01) return;
      g.save(); g.translate(o.x, o.y); g.rotate(me ? spin * (1 - e) : (i * 1.7) % 6.28); g.globalAlpha = o.a * (me ? 1 : Math.min(1, e * 5)); g.drawImage(src, -z / 2, -z / 2, z, z); g.restore();
    });
    g.restore();
    if (e > .6) { // words stay readable at any size
      g.globalAlpha = (e - .6) / .4; g.font = "600 " + Math.max(12, Math.min(16, s * .8)) + "px Commissioner,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      function word(t, x, y, c, r) { g.save(); g.translate(ox + x * s, oy + y * s); if (r) g.rotate(r); g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); }
      if (tall) word(text.stage, 0, -h / 2 + 1.3, st.floor); else word(text.stage, -w / 2 + 1.3, 0, st.floor, -Math.PI / 2);
      if (free.length > 2) { var m = free, ax = 0, ay = 0; m.forEach(function (c) { ax += c.x / m.length; ay += c.y / m.length; }); word(text.dance, tall ? 0 : ax, tall ? ay : 0, st.line); }
      g.globalAlpha = 1;
    }
    if (again) ask();
  }
  function ask() { if (!raf) raf = requestAnimationFrame(draw); }
  var key = "", info = { max: 0, floor: 0 };
  function repaint() { if (!img.plate) return; big = paint(Math.min(1100, Math.round(Math.min(W, H) * R))); small = paint(Math.round(Math.min(W, H) < 700 ? 200 : 300)); }
  return {
    load: function (c) { return Promise.all(["plate", "chair", "bonbon", c].map(function (n) { return img[n] || pic(n); })); },
    set: function (s) { var k = [s.seats, s.cloth, s.centre].join(); st = s; info = lay(); if (!awake) { ask(); return; } this.load(s.centre).then(function () { if (k !== key) { key = k; repaint(); } ask(); }); },
    wake: function () { awake = true; this.set(st); },
    info: function () { return info; },
    size: function () { var b = canvas.getBoundingClientRect(); if (!b.width) return; W = b.width; R = Math.min(W < 700 ? 2 : 1.5, window.devicePixelRatio || 1); W = b.width; H = b.height; canvas.width = W * R; canvas.height = H * R; tall = W < H * 1.05; info = lay(); key && repaint(); ask(); },
    cam: function (c, r) { if (Math.abs(c - cam) + Math.abs(r - spin) < .0004) return; cam = c; spin = r; ask(); }
  };
};
