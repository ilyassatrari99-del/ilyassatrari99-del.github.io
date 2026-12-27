/* Hero: the Hassan Tower between the two halves of the name, at any hour of the day.
   Sky, sun, moon, stars, photo and letters all follow one number: the hour. */
const Hero = (box, { calm }) => {
  const $ = s => box.querySelector(s), mix = (a, b, k) => a + (b - a) * k, step = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  /* hour, colour at the top, in the middle, at the horizon */
  const SKY = [[7, [222, 222, 236], [250, 226, 214], [255, 214, 178]], [9, [236, 241, 246], [250, 246, 238], [250, 232, 206]], [14, [232, 240, 247], [250, 248, 242], [248, 238, 220]], [17, [238, 226, 206], [252, 228, 186], [255, 206, 142]], [19, [150, 122, 160], [240, 142, 104], [255, 178, 92]], [20.25, [38, 40, 88], [104, 72, 120], [214, 120, 92]], [21.5, [9, 14, 40], [18, 28, 70], [48, 52, 100]], [23, [6, 10, 30], [13, 21, 56], [32, 38, 82]]];
  const name = $(".name"), half = [...name.children];
  let hour = 10;
  function set(h) {
    hour = h; let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < h) i++;
    const a = SKY[i], b = SKY[i + 1], k = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))), rgb = n => `rgb(${a[n].map((v, j) => Math.round(mix(v, b[n][j], k)))})`;
    const night = step(19, 20.75, h), gold = step(15.5, 18.6, h) * (1 - step(19.4, 20.6, h)), day = (h - 6) / 13.4, moon = (h - 19.6) / 6;
    const s = box.style; s.setProperty("--a", rgb(1)); s.setProperty("--b", rgb(2)); s.setProperty("--c", rgb(3));
    s.setProperty("--night", night); s.setProperty("--stars", step(20, 21.5, h)); s.setProperty("--ink", h < 19.35 ? "#111" : "#fff6e6");
    s.setProperty("--sun-x", `${mix(8, 92, day)}%`); s.setProperty("--sun-y", `${74 - Math.sin(Math.PI * Math.max(0, Math.min(1, day))) * 56}%`); s.setProperty("--sun", 1 - step(19, 19.8, h)); s.setProperty("--sun-c", `rgb(255,${Math.round(mix(238, 150, gold))},${Math.round(mix(190, 70, gold))})`);
    const low = box.classList.contains("narrow"); s.setProperty("--moon-x", `${low ? mix(80, 94, moon) : mix(6, 88, moon)}%`); s.setProperty("--moon-y", `${(low ? 67 : 58) - Math.sin(Math.PI * moon) * (low ? 5 : 40)}%`); s.setProperty("--moon", step(19.9, 20.8, h));
    $(".by-day").style.filter = `sepia(${gold * .45}) saturate(${1 + gold * .35}) brightness(${1 - gold * .16})`;
    document.body.classList.toggle("evening", h >= 19.35);
    return night;
  }
  /* The letters fill the room on each side of the tower; on a narrow screen the name stands above it */
  function fit() {
    const W = box.clientWidth, H = box.clientHeight, narrow = W < 760 || W < H * .95, img = $(".by-day"); if (!W) return;
    const w = Math.max(W, narrow ? H * 1.18 : Math.min(H * 2.12, W * 1.32)), h = w * .41;
    box.style.setProperty("--pic", `${w}px`);
    const tower = w * .0655, pad = parseFloat(getComputedStyle(name).paddingLeft);
    name.style.fontSize = "100px"; const wide = half.map(x => x.getBoundingClientRect().width / 100), room = narrow ? W - pad * 2 : W / 2 - pad - tower * .86;
    const px = Math.min(room / Math.max(...wide), H * (narrow ? .21 : .5));
    name.style.fontSize = `${px}px`; box.style.setProperty("--tower", `${tower * .86}px`);
    box.classList.toggle("narrow", narrow); box.style.setProperty("--pic-h", `${h}px`); set(hour);
  }
  const look = e => { if (e.pointerType !== "mouse" || calm) return; const r = box.getBoundingClientRect(); box.style.setProperty("--x", (e.clientX - r.left) / r.width - .5); box.style.setProperty("--y", (e.clientY - r.top) / r.height - .5); };
  box.addEventListener("pointermove", look); const watch = new ResizeObserver(fit); watch.observe(box); document.fonts.ready.then(fit);
  fit();
  return { set, get hour() { return hour; }, stop() { watch.disconnect(); } };
};
