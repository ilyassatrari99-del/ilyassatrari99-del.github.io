/* Real nails, repainted. Each photo comes with a small data image made from it:
   left half  = R: light on the nail, G: reflections, B: position from cuticle to tip
   right half = R: nail shape, G: position across the nail
   So a new varnish keeps the real light, and goes on from cuticle to tip. */
(function () {
  "use strict";
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function bell(x, m, s) { x = (x - m) / s; return Math.exp(-x * x); }

  function Nails(canvas, src) {
    this.c = canvas; this.ready = false; this.want = null;
    var me = this, im = new Image();
    im.onload = function () { me.read(im); if (me.want) me.paint(me.want, true); };
    im.src = src;
  }
  Nails.prototype.read = function (im) {
    var w = im.width / 2, h = im.height, t = document.createElement("canvas"); t.width = im.width; t.height = h;
    var x = t.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
    var d = x.getImageData(0, 0, im.width, h).data, at = [], i, j, a;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { a = d[(j * im.width + i + w) * 4]; if (a > 2) at.push(j * im.width + i); }
    var n = at.length; this.n = n; this.w = w; this.h = h;
    this.px = new Uint32Array(n); this.D = new Float32Array(n); this.S = new Float32Array(n); this.T = new Float32Array(n); this.U = new Float32Array(n);
    this.c.width = w; this.c.height = h; this.x = this.c.getContext("2d"); this.out = this.x.createImageData(w, h);
    for (i = 0; i < n; i++) {
      var p = at[i] * 4, q = (at[i] + w) * 4, y = Math.floor(at[i] / im.width), k = (y * w + at[i] % im.width) * 4;
      this.px[i] = k; this.D[i] = d[p] / 204; this.S[i] = d[p + 1] / 255; this.T[i] = d[p + 2] / 255; this.U[i] = d[q + 1] / 255; this.out.data[k + 3] = d[q];
    }
    this.now = new Uint8ClampedArray(n * 3); this.ready = true;
  };
  Nails.prototype.mix = function (s) {
    var c = rgb(s.color), o = new Uint8ClampedArray(this.n * 3), f = s.finish, i, D, S, T, U, r, g, b, k;
    for (i = 0; i < this.n; i++) {
      D = this.D[i]; S = this.S[i]; T = this.T[i]; U = this.U[i];
      if (f === "chrome") {
        // a mirror: dark horizon, bright sky, following the curve of the nail
        var v = U + .16 * Math.sin(T * 5) - .05;
        k = .34 + .62 * bell(v, .24, .13) + .5 * bell(v, .8, .1) - .26 * bell(v, .52, .1) + .2 * bell(T, .95, .12);
        k *= .3 + .8 * Math.min(D, 1.15); r = c[0] * k; g = c[1] * k; b = c[2] * (k + .02); S *= 1.1;
      } else if (f === "cateye") {
        // the light gathers in one soft band, slightly bent like a real magnet leaves it
        var m = .36 + T * .26 + .09 * Math.sin(T * 3.14), sp = .3 * D * bell(U, m, .12);
        k = D * (.36 + .8 * bell(U, m, .2) + .3 * bell(U, m, .42));
        r = c[0] * k + 225 * sp; g = c[1] * k + 160 * sp; b = c[2] * k + 215 * sp;
      } else {
        k = D; r = c[0] * k; g = c[1] * k; b = c[2] * k;
        if (f === "pearl") { var h = .3 * D * bell(U, .3, .24); r += (255 - r) * h; g += (246 - g) * h; b += (250 - b) * h; }
      }
      S *= 255; r += S; g += S; b += S;
      o[i * 3] = r; o[i * 3 + 1] = g; o[i * 3 + 2] = b;
    }
    return o;
  };
  Nails.prototype.paint = function (s, quick) {
    this.want = s; if (!this.ready) return;
    var me = this, from = this.now.slice(), to = this.mix(s), t0 = performance.now(), len = calm || quick ? 0 : 850;
    cancelAnimationFrame(this.f);
    (function step(t) {
      var p = len ? Math.min(1, Math.max(0, (t - t0) / len)) : 1, e = p * 1.16, i, a, j, d = me.out.data;
      for (i = 0; i < me.n; i++) {
        a = (e - me.T[i]) / .16; a = p === 1 || a > 1 ? 1 : a < 0 ? 0 : a; j = me.px[i];
        d[j] = me.now[i * 3] = from[i * 3] + (to[i * 3] - from[i * 3]) * a;
        d[j + 1] = me.now[i * 3 + 1] = from[i * 3 + 1] + (to[i * 3 + 1] - from[i * 3 + 1]) * a;
        d[j + 2] = me.now[i * 3 + 2] = from[i * 3 + 2] + (to[i * 3 + 2] - from[i * 3 + 2]) * a;
      }
      me.x.putImageData(me.out, 0, 0);
      if (p < 1) me.f = requestAnimationFrame(step);
    })(t0);
  };
  window.Nails = Nails;
})();
