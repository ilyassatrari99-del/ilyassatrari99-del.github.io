/* The dome opens as you scroll, then you look around inside it.
   Each view is one real photograph with a depth map (see depth.js). Without WebGL2 the plain photograph stays. */
(() => {
  const S = document.querySelector('.visite'), stage = S.querySelector('.scene'), canvas = S.querySelector('canvas'), img = S.querySelector('.scene img');
  const tabs = [...S.querySelectorAll('[data-vue]')], calm = matchMedia('(prefers-reduced-motion: reduce)');
  const views = SITE.photos, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let gl, raf = 0, on = false, now = innerWidth > innerHeight ? 0 : 1, prev = -1, mix = 1, p = 0;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };

  const wake = () => { if (!raf && on) raf = requestAnimationFrame(draw); };
  const big = Math.min(innerWidth, 2560) * devicePixelRatio > 1500 ? '4k/' : ''; // large screens get the 3840 px file
  const src = v => `images/${big}${v.src}.webp?v=5`, dep = v => `images/${v.src}-depth.webp?v=5`;

  function measure() {
    const r = S.getBoundingClientRect(), run = r.height - innerHeight;
    p = calm.matches || run < 50 ? 1 : clamp(-r.top / run, 0, 1);
    S.style.setProperty('--p', p.toFixed(4)); S.classList.toggle('ouvert', p > .5);
    wake();
  }

  function paint(i, alpha) {
    const v = views[i], t = gl.get(src(v), true), d = gl.get(dep(v)); if (!t || !d) return false;
    const as = canvas.width / canvas.height, long = .74, w = v.w > v.h ? long : long * v.w / v.h, h = v.w > v.h ? long * v.h / v.w : long;
    const tan = Math.min(h, w / as) * .93, push = .38 * p;
    const px = Math.max(0, w / (tan * as) - 1), py = Math.max(0, h / tan - 1);
    gl.start({ x: look.x * .13, y: -look.y * .07, z: -push }, tan, -look.x * (px * .8 + .05), look.y * (py * .85), [.35, .24, .14]);
    gl.photo(0, t, d, [0, 0, 0, 1], [w * 2, h * 2, .3, 0], 1, alpha); return true;
  }

  function draw() {
    raf = 0; if (!gl || gl.lost) return;
    const k = devicePixelRatio > 1 ? Math.min(devicePixelRatio, 1.75) : 1, W = Math.round(stage.clientWidth * k), H = Math.round(canvas.clientHeight * k);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    look.x += (look.tx - look.x) * .09; look.y += (look.ty - look.y) * .09;
    if (paint(now, 1)) { canvas.classList.add('pret'); prev = now; } else if (prev >= 0) paint(prev, 1);
    if (Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > .002) wake();
  }

  function show(i) {
    now = i; look.tx = look.ty = 0; tabs.forEach((t, n) => t.setAttribute('aria-pressed', n === i));
    img.src = src(views[i]); img.alt = tabs[i].dataset.alt || tabs[i].textContent;
    wake();
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));

  /* look around: mouse position on a computer, sideways drag on a phone, arrow keys on the scene */
  let grab = null;
  const aim = (x, y) => { look.tx = clamp(x, -1, 1); look.ty = clamp(y, -1, 1); wake(); };
  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    if (e.pointerType === 'mouse') { if (!calm.matches) aim((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); }
    else if (grab) aim(grab.x - (e.clientX - grab.px) / r.width * 2.4, grab.y);
  });
  stage.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') grab = { px: e.clientX, x: look.tx, y: look.ty }; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => stage.addEventListener(n, () => { grab = null; }));
  stage.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-.35, 0], ArrowRight: [.35, 0], ArrowUp: [0, -.35], ArrowDown: [0, .35] }[e.key];
    if (d) { e.preventDefault(); aim(look.tx + d[0], look.ty + d[1]); }
  });

  new IntersectionObserver(([e]) => {
    on = e.isIntersecting; if (!on) return;
    if (!gl) try { gl = new Depth(canvas, wake); } catch { canvas.remove(); gl = null; }
    measure();
  }, { rootMargin: '60% 0px' }).observe(S);
  addEventListener('scroll', () => on && measure(), { passive: true }); addEventListener('resize', measure);
  show(now); measure();
})();
