/* The opening shot. Real photos stand at different distances and one camera
   moves through them: the empty chair, the mirror, the barber, the clipper. */
(function () {
  "use strict";
  var cv = document.getElementById("scene"), cx = cv.getContext("2d"), film = document.getElementById("entree");
  var t1 = document.getElementById("t1"), t2 = document.getElementById("t2"), t3 = document.getElementById("t3"), hint = document.getElementById("hint");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, small = Math.min(innerWidth, innerHeight) < 700, sfx = small ? "-m" : "";
  var img = {}, left = 0, W = 0, H = 0, dpr = 1, phone = false, p = 0, goal = 0, mx = 0, my = 0, gx = 0, gy = 0, t0 = 0, raf = 0, seen = true;

  // unit = height of the chair photo, whose width is 2/3
  var PW = 2 / 3, M = { x: .475 * PW, y: .41 }, DW = 1.45, WH = .545, WWI = WH * 1700 / 1157, CWI = WWI * .107 / .31, CHI = CWI * 1467 / 2200;
  var c0, F;
  // rectangle in the chair photo, pushed to depth d but looking the same from the first camera position
  function place(x, y, w, h, d) { return { x: c0.x + (x - c0.x) * d, y: c0.y + (y - c0.y) * d, w: w * d, h: h * d, d: d }; }
  var L = {};
  function layout() {
    dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75); W = cv.clientWidth; H = cv.clientHeight; phone = W / H < .8;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var V = phone ? Math.max(1.22, .60 * H / W) : Math.max(.97, 0); F = H / V;
    c0 = { x: phone ? .33 : M.x + .01, y: phone ? V / 2 - .02 : .497 };
    L.room = place(-.41 * PW, 0, 1.88 * PW, 1, 1);
    L.chair = place(.25 * PW, .515, .75 * PW, .47, .74);
    L.lamp = place(.33 * PW, -.012, .22 * PW, .215, .86);
    // the barber seen in the mirror: photo point (.43,.40) sits behind the middle of the glass
    var a = { x: c0.x + (M.x - c0.x) * DW, y: c0.y + (M.y - .0 - c0.y) * DW };
    L.work = { x: a.x - .43 * WWI, y: a.y - .40 * WH, w: WWI, h: WH, d: DW };
    // the close-up is the same head: line the two up
    var hx = L.work.x + .303 * WWI, hy = L.work.y + .372 * WH;
    L.close = { x: hx - .365 * CWI, y: hy - .29 * CHI, w: CWI, h: CHI, d: DW };
  }
  function ease(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function camera(q) {
    var w = L.work, k = L.close;
    var A = { x: c0.x, y: c0.y, z: 0 };
    var g = phone ? .60 / F * H / 1 : 0;
    // distance at which the barber fills the frame, then the head
    var zb = phone ? DW - WH * F / (H * .74) : DW - WH * F / (H * 1.16);
    var B = { x: w.x + (phone ? .42 : .53) * w.w, y: w.y + (phone ? .60 : .46) * w.h, z: zb };
    var wide = phone ? 1.75 * W : Math.max(W * 1.04, H * 1.45), zc = DW - CWI * F / wide;
    var C = { x: k.x + (phone ? .50 : .47) * k.w, y: 0, z: zc };
    C.y = phone ? k.y + k.h * .5 + (H * .16) * (DW - zc) / F : k.y + k.h * .46;
    var a = ease(0, .46, q), b = ease(.58, .94, q), z = mix(mix(A.z, B.z, a), C.z, b);
    // steer towards the glass first so the frame is crossed in its middle
    var s = ease(.02, .26, q), t = ease(.30, .50, q);
    var gxx = mix(c0.x, M.x, s), gyy = mix(c0.y, M.y, s);
    return { x: mix(mix(gxx, B.x, t), C.x, b), y: mix(mix(gyy, B.y, t), C.y, b), z: z };
  }
  function draw(im, r, c, alpha) {
    var dz = r.d - c.z; if (dz < .03 || !im || alpha <= 0) return null;
    var s = F / dz, x = W / 2 + (r.x - c.x) * s, y = H / 2 + (r.y - c.y) * s, w = r.w * s, h = r.h * s;
    if (x > W || y > H || x + w < 0 || y + h < 0) return null;
    cx.globalAlpha = Math.min(1, alpha); cx.drawImage(im, x, y, w, h); return { x: x, y: y, w: w, h: h };
  }
  var FL = [[0, 0], [.5, 0], [.56, .8], [.62, .15], [.72, .1], [.78, 1], [.86, .45], [.94, 1]];
  function light(t) { if (calm) return 1; var v = 0; for (var i = 0; i < FL.length; i++) if (t >= FL[i][0]) v = FL[i][1]; return t > 1.05 ? 1 : v; }

  function frame(now) {
    raf = 0; if (!seen || left) return;
    if (!t0) t0 = now;
    p += (goal - p) * (calm ? 1 : .14); if (Math.abs(goal - p) < .0002) p = goal;
    mx += (gx - mx) * .06; my += (gy - my) * .06;
    var t = (now - t0) / 1000, on = light(t), c = camera(p), near = 1 - ease(.5, .95, p) * .7;
    c.x += mx * .035 * near * (1 - c.z * .4); c.y += my * .02 * near * (1 - c.z * .4);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; cx.fillStyle = "#030201"; cx.fillRect(0, 0, W, H);
    var amb = Math.min(1, t / .5), k = ease(.62, .80, p), into = ease(.05, .4, p);
    draw(img.work, L.work, c, (calm ? 1 : on) * mix(.72, 1, into) * (1 - ease(.80, .86, p)));
    if (k > 0) draw(img.close, L.close, c, k);
    var fade = function (d) { return Math.max(0, Math.min(1, (d - c.z - .05) / .12)); };
    draw(img.room, L.room, c, fade(1));
    if (on < 1) { cx.globalAlpha = (1 - on) * (1 - .35 * amb); cx.fillStyle = "#030201"; cx.fillRect(0, 0, W, H); }
    var b = draw(img.lamp, L.lamp, c, fade(.86) * (.25 + .75 * on));
    if (b && on > 0) {
      var bx = b.x + b.w * .49, by = b.y + b.h * .86, R = b.w * 2.6, g = cx.createRadialGradient(bx, by, 0, bx, by, R);
      cx.globalCompositeOperation = "screen"; cx.globalAlpha = on * fade(.86);
      g.addColorStop(0, "rgba(255,196,120,.55)"); g.addColorStop(.25, "rgba(255,130,50,.17)"); g.addColorStop(1, "rgba(120,30,10,0)");
      cx.fillStyle = g; cx.fillRect(bx - R, by - R, R * 2, R * 2); cx.globalCompositeOperation = "source-over";
    }
    draw(img.chair, L.chair, c, fade(.74) * (.12 + .88 * on));
    // floor falls into the dark, so words stay readable
    cx.globalAlpha = 1; var fl = cx.createLinearGradient(0, H * (phone ? .56 : .72), 0, H * (phone ? .80 : 1));
    fl.addColorStop(0, "rgba(5,3,2,0)"); fl.addColorStop(1, "rgba(5,3,2," + (phone ? 1 : .85) + ")"); cx.fillStyle = fl; cx.fillRect(0, H * .5, W, H * .5);

    // words
    var out = ease(.06, .22, p), show = calm ? 1 : ease(1.0, 1.5, t);
    var a = t1.children[0], d = t1.children[1];
    t1.style.opacity = show * (1 - out); t1.style.visibility = out < 1 ? "visible" : "hidden";
    if (phone) t1.style.transform = "scale(" + (1 + out * .5) + ")";
    else { a.style.transform = "translate3d(" + (-out * 40) + "vw,0,0) scale(" + (1 + out * .6) + ")"; d.style.transform = "translate3d(" + (out * 40) + "vw,0,0) scale(" + (1 + out * .6) + ")"; }
    hint.style.opacity = show * (1 - ease(.02, .08, p));
    var m = ease(.33, .41, p) * (1 - ease(.59, .67, p)); t2.style.opacity = m; t2.style.visibility = m > 0 ? "visible" : "hidden"; t2.style.transform = "translate3d(0," + ((1 - ease(.33, .41, p)) * 40) + "px,0)";
    var e = ease(.80, .90, p); t3.style.opacity = e; t3.style.visibility = e > 0 ? "visible" : "hidden"; t3.firstElementChild.style.clipPath = "inset(-10% " + (100 - e * 104) + "% -10% -2%)";
    if (t < 2 || p !== goal || Math.abs(gx - mx) + Math.abs(gy - my) > .002) ask();
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  function read() { var r = film.getBoundingClientRect(); goal = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))); ask(); }
  ["room", "chair", "lamp", "work", "close"].forEach(function (n) {
    left++; var i = new Image(); i.onload = i.onerror = function () { if (i.naturalWidth) img[n] = i; left--; read(); }; i.src = "images/" + n + sfx + ".webp?v=2";
  });
  var lastW = 0;
  addEventListener("resize", function () { if (innerWidth === lastW && small && Math.abs(cv.clientHeight - H) < 2) return; lastW = innerWidth; layout(); read(); });
  addEventListener("scroll", read, { passive: true });
  if (matchMedia("(hover: hover)").matches && !calm) film.addEventListener("pointermove", function (e) { gx = e.clientX / innerWidth * 2 - 1; gy = e.clientY / innerHeight * 2 - 1; ask(); });
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) read(); }).observe(film);
  layout(); read();
})();
