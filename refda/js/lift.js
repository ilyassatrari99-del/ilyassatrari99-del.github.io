/* The bar. Three photographs of the same lift, locked on the near plate, and
   plates cut from the photograph itself that slide along the real sleeve.
   Units are pixels of the 2400 x 1600 originals, scaled by --s. */
(function () {
  const $ = s => document.querySelector(s), stage = $("#stage"), view = $("#view"), lift = $("#barre");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // near plate centre, sprite box, sleeve direction, far plate (centre, radii) for each shot
  const G = {
    1: { a: [663, 1080], box: [446, 719, 500, 733], d: [-0.9919, 0.1278], far: [1754, 963, 193, 200], set: 2 },
    2: { a: [668, 1130], box: [451, 769, 500, 733], d: [-0.9919, 0.1278], far: [1757, 1013, 190, 202], set: 2 },
    3: { a: [536, 940],  box: [313, 566, 516, 757], d: [-0.9996, -0.0261], far: [1653, 991, 190, 200], set: 3 }
  };
  const px = n => `calc(var(--s) * ${n}px)`, STEP = 50, order = [];
  const shots = [1, 2, 3].map(n => {
    const g = G[n], el = $("#s" + n), host = n === 3 ? $("#s4") : el, behind = el;
    const far = {}, near = {};
    GYM.plates.forEach(p => {
      const f = document.createElement("i"); f.className = "far " + p.id;
      f.style.cssText = `left:${px(g.far[0] - g.far[2])};top:${px(g.far[1] - g.far[3])};width:${px(g.far[2] * 2)};height:${px(g.far[3] * 2)}`;
      behind.append(f); far[p.id] = f;
    });
    if (n < 3) {
      const c = new Image(); c.src = `images/far${n}.webp`; c.alt = ""; c.className = "farcut";
      c.style.cssText = `left:${px(g.far[0] - g.far[2] - 10)};top:${px(g.far[1] - g.far[3] - 10)};width:${px(g.far[2] * 2 + 20)}`;
      host.append(c);
    }
    GYM.plates.forEach(p => {
      const i = new Image(); i.alt = ""; i.className = "plate"; i.decoding = "async"; i.dataset.src = `images/plate${g.set}-${p.id}.webp`;
      i.style.cssText = `left:${px(g.box[0])};top:${px(g.box[1])};width:${px(g.box[2])};height:${px(g.box[3])}`;
      host.append(i); near[p.id] = i;
    });
    return { n, g, el, host, far, near };
  });
  const load = () => shots.forEach(s => Object.values(s.near).forEach(i => { if (!i.src) i.src = i.dataset.src; }));

  function place() {
    shots.forEach(s => GYM.plates.forEach(p => {
      const j = order.indexOf(p.id), on = j >= 0, i = s.near[p.id], k = on ? STEP * (j + 1) : 470, z = on ? 1 + .012 * (j + 1) : 1.06;
      i.style.transform = `translate(${px((s.g.d[0] * k).toFixed(1))}, ${px((s.g.d[1] * k).toFixed(1))}) scale(${z})`;
      i.style.opacity = on ? 1 : 0; i.style.zIndex = on ? j + 2 : 9;
      const f = s.far[p.id], q = on ? 17 * (j + 1) : 90;
      f.style.transform = `translate(${px((-s.g.d[0] * q).toFixed(1))}, ${px((-s.g.d[1] * q * .5).toFixed(1))})`;
      f.style.opacity = on ? 1 : 0; f.style.zIndex = on ? 9 - j : 0;
    }));
  }

  let s = 1, W = 0, H = 0, now = 0, narrow = false, queued = false;
  const cl = (v, a, b) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t), seg = (p, a, b) => ease(Math.min(1, Math.max(0, (p - a) / (b - a))));
  function size() {
    W = view.clientWidth; H = view.clientHeight; narrow = matchMedia("(max-width: 800px), (max-aspect-ratio: 1/1)").matches;
    s = Math.max(W / (narrow ? 1290 : 2160), H / 1395);
    stage.style.setProperty("--s", s.toFixed(4)); draw();
  }
  function draw() {
    queued = false;
    const span = lift.offsetHeight - stage.offsetHeight, p = Math.min(1, Math.max(0, (scrollY - lift.offsetTop) / Math.max(1, span)));
    const n = p < .3 ? 1 : p < .62 ? 2 : 3;
    // where the near plate sits on screen: low while it rests, higher once lifted
    const x = mix(s * (narrow ? 580 : 640), s * (narrow ? 480 : 536), seg(p, .45, .8));
    const y1 = Math.min(765 * s + (narrow ? 0 : 66), H - 180 * s), y = mix(Math.max(H - 440 * s, y1 + 30 * s), y1, seg(p, .5, .82));
    shots.forEach(q => {
      const [ax, ay] = q.g.a, tx = cl(x - ax * s, W - 2400 * s, 0), ty = cl(y - ay * s, H - 1600 * s, 0), t = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`;
      q.el.style.transform = t; if (q.host !== q.el) q.host.style.transform = t;
    });
    if (n !== now) {
      now = n; stage.dataset.shot = n;
      shots.forEach(q => { q.el.classList.toggle("on", q.n <= n); q.host.classList.toggle("on", q.n <= n); });
    }
    const up = calm ? (n === 3 ? 1 : 0) : seg(p, .62, .84);
    $("#behind").style.transform = `translate3d(-50%,${((1 - up) * 60).toFixed(1)}%,0)`;
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener("resize", size);
  if (window.ResizeObserver) new ResizeObserver(size).observe(view);
  size(); place();
  // coloured plates come after the first photo, so the page opens quickly
  if (document.readyState === "complete") load(); else addEventListener("load", load);

  window.BAR = {
    order, load,
    set(id, on) { load(); const j = order.indexOf(id); if (on && j < 0) order.push(id); if (!on && j >= 0) order.splice(j, 1); place(); },
    price(v) { $("#behind").textContent = v; }
  };
})();
