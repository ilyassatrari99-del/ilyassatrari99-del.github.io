/* The opening: the badge grows past the screen, its moustache stays and lands on a real face.
   Every head image has the upper lip at (700, 860) in a 1400 x 1300 frame, so the moustache always fits. */
(function () {
  "use strict";
  var S = window.SHOP, $ = function (i) { return document.getElementById(i); };
  var film = $("tetes"), stage = $("stage"), ring = $("ring"), mou = $("mou"), heads = $("heads"), panel = $("panel"), intro = $("intro");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 1400, H = 1300, AX = 700, AY = 860, cur = 0, g = {}, pos = -1, busy = 0;
  var art = ring.querySelectorAll(".let, .arcs");

  var imgs = S.heads.map(function (h, i) {
    var im = new Image(); im.src = "images/" + h.id + ".webp?v=1"; im.alt = ""; im.width = 1120; im.height = 1040; im.draggable = false;
    im.className = i ? "" : "on"; heads.appendChild(im); return im;
  });

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function part(p, a, b) { p = clamp((p - a) / (b - a)); return p * p * (3 - 2 * p); }
  function mix(a, b, t) { return a + (b - a) * t; }

  function measure() {
    var w = stage.clientWidth, h = stage.clientHeight, ph = panel.offsetHeight, area = h - ph;
    var k = Math.min((area - (w < 700 ? 30 : 16)) / H, w * 2.05 / W);
    // wide screens: the badge stops around the man and stays his frame
    var frame = w > 1340 * k; if (frame) k = (area - 28) / 1486;
    var free = h - intro.offsetHeight, d = Math.min(w * .9, free * .86, 640);
    g = { w: w, h: h, k: k, d: d, rx: w / 2, ry: Math.max(d / 2 + 44, free * .52), fx: w / 2, fy: frame ? area / 2 + (AY - 640) * k : area - (H - AY) * k, frame: frame };
    heads.style.width = W * k + "px"; heads.style.height = H * k + "px";
    heads.style.left = g.fx - AX * k + "px"; heads.style.top = g.fy - AY * k + "px";
    ring.style.width = ring.style.height = d + "px";
    g.mw = 325 * k; mou.style.width = g.mw + "px"; mou.style.height = g.mw * .28 + "px";
    draw(true);
  }

  function draw(force) {
    var run = film.offsetHeight - stage.offsetHeight, p = clamp((scrollY - film.offsetTop) / run);
    if (calm) p = p > .3 ? 1 : 0;
    if (!force && Math.abs(p - pos) < .0004) return; pos = p;
    var s = g.d / 980, go = part(p, .02, .62), land = part(p, .06, .5);
    // the badge: grows from its moustache until its rings leave the screen
    var big = Math.pow(g.frame ? 660 * g.k / (435 * s) : Math.hypot(g.w, g.h) * 1.25 / (g.d * .9) + 1, go);
    var mx0 = g.rx - 2 * s, my0 = g.ry + 178 * s;                       // moustache centre inside the badge
    var mx = mix(mx0, g.fx, land), my = mix(my0, g.fy, land);
    var cx = mix(g.rx, g.fx, land), cy = mix(g.ry, g.frame ? g.fy - (AY - 640) * g.k : g.h * .45, land);
    ring.style.transform = "translate(" + (cx - g.d / 2) + "px," + (cy - g.d / 2) + "px) scale(" + big + ")";
    ring.style.visibility = go >= 1 && !g.frame ? "hidden" : "visible";
    art.forEach(function (a) { a.style.opacity = 1 - part(p, .02, .2); });
    mou.style.transform = "translate(" + (mx - g.mw / 2) + "px," + (my - g.mw * .14) + "px) scale(" + mix(400 * s / g.mw, 1, land) + ")";
    // the face shows inside the inner ring of the badge
    var r = 435 * s * big, left = g.fx - AX * g.k, top = g.fy - AY * g.k;
    heads.style.clipPath = go >= 1 && !g.frame ? "none" : "circle(" + r + "px at " + (cx - left) + "px " + (cy - top) + "px)";
    heads.style.opacity = part(p, .14, .4);
    if (!busy) mou.style.opacity = 1 - part(p, .74, .92);
    intro.style.opacity = 1 - part(p, .02, .14); intro.style.visibility = p > .14 ? "hidden" : "visible";
    var up = part(p, .5, .72); panel.style.transform = "translateY(" + (1 - up) * 101 + "%)"; panel.inert = up < .9;
    stage.classList.toggle("ready", p > .9);
  }

  /* Changing head: the moustache comes back, holds its place, and the man behind it changes. */
  var timers = [];
  function show(i, done) {
    i = (i + imgs.length) % imgs.length; if (i === cur) return;
    timers.forEach(clearTimeout); timers = []; cur = i; busy = 1;
    function swap() { imgs.forEach(function (m, j) { m.classList.toggle("on", j === i); }); }
    if (calm) { swap(); busy = 0; draw(true); return done(i); }
    mou.classList.add("snap"); mou.style.opacity = 1; done(i);
    timers.push(setTimeout(swap, 170));
    timers.push(setTimeout(function () { mou.classList.remove("snap"); busy = 0; mou.classList.add("melt"); draw(true); }, 760));
    timers.push(setTimeout(function () { mou.classList.remove("melt"); }, 1300));
  }

  window.FILM = { show: show, current: function () { return cur; }, measure: measure };
  addEventListener("scroll", function () { requestAnimationFrame(function () { draw(); }); }, { passive: true });
  new ResizeObserver(measure).observe(stage);
})();
