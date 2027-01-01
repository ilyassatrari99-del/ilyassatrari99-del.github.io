// The doors of the villa slide on their rail as the visitor scrolls.
(() => {
  const root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('rail');
  const tour = document.querySelector('.tour'), stage = tour.querySelector('.stage');
  const rooms = [...tour.querySelectorAll('.room')], tabs = tour.querySelector('.tabs');
  // Lengths in viewport heights: doors open, pause, then one slide and one pause per room
  const OPEN = .6, HOLD = .2, SLIDE = .6, REST = .25, STEP = SLIDE + REST;
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  const top = () => tour.offsetTop - parseFloat(getComputedStyle(root).getPropertyValue('--beam'));
  const goTo = k => scrollTo({ top: top() + (k ? OPEN + HOLD + (k - 1) * STEP + SLIDE + .08 : OPEN + .05) * innerHeight, behavior: 'smooth' });

  rooms.forEach((r, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = r.querySelector('h2').textContent;
    b.onclick = () => goTo(k);
    tabs.append(b);
  });
  document.getElementById('open').onclick = () => goTo(0);

  let ajar = 0, queued = false;
  function draw() {
    queued = false;
    const W = stage.clientWidth, s = (scrollY - top()) / innerHeight, small = innerWidth <= 820;
    const o = ease(clamp(s / OPEN));
    const gap = W * (small ? .07 : .06) * ajar, half = (W / 2 + 40) * o;
    stage.style.setProperty('--g', gap + 'px');
    stage.style.setProperty('--l', -half + 'px');
    stage.style.setProperty('--r', half + 'px');
    stage.style.setProperty('--t', (small ? -(W + 40) * o : -half) + 'px');
    stage.classList.toggle('closed', o < .9);
    let now = 0;
    rooms.forEach((r, k) => {
      const p = k ? ease(clamp((s - OPEN - HOLD - (k - 1) * STEP) / SLIDE)) : 1;
      r.style.setProperty('--x', (1 - p) * (W + 20) + 'px');
      if (p > .5) now = k;
    });
    [...tabs.children].forEach((b, k) => b.setAttribute('aria-current', k === now));
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  draw();
  // The doors come ajar once, after the page is ready
  const t0 = performance.now() + 350;
  (function nudge(t) {
    const p = clamp((t - t0) / 1100);
    ajar = 1 - (1 - p) ** 3;
    draw();
    if (p < 1) requestAnimationFrame(nudge);
  })(performance.now());
})();
