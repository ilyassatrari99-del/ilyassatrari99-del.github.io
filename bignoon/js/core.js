/* Shared engine: scroll film, drag-to-turn product, shopping bag.
   No libraries. Everything site-specific lives in config.js and main.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const pad = (n, l) => String(n).padStart(l, '0');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- picture sequence: loads coarse first, then fills the gaps ---------- */
  class Sequence {
    constructor(count, url, onload) {
      this.count = count; this.url = url; this.onload = onload;
      this.img = new Array(count); this.ready = new Array(count).fill(false); this.dead = false;
    }
    one(i) {
      if (this.img[i]) return this.img[i].promise;
      const im = new Image(); im.decoding = 'async';
      im.promise = new Promise(done => {
        im.onload = () => { (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { this.ready[i] = true; if (!this.dead) this.onload(i); done(); }); };
        im.onerror = () => done();
      });
      this.img[i] = im;
      if (window.frameURL) window.frameURL(this.url(i)).then(u => { im.src = u; }); else im.src = this.url(i);   // frameURL: optional hook for hosts that want few files
      return im.promise;
    }
    async load(steps) {
      for (const step of steps) {
        const list = [];
        for (let i = 0; i < this.count; i += step) if (!this.img[i]) list.push(i);
        const work = async () => { while (list.length && !this.dead) await this.one(list.shift()); };
        await Promise.all([work(), work(), work(), work(), work(), work()]);
      }
    }
    nearest(i) {
      for (let d = 0; d < this.count; d++) {
        if (this.ready[i - d]) return this.img[i - d];
        if (this.ready[i + d]) return this.img[i + d];
      }
      return null;
    }
  }

  /* ---------- the film: scroll position chooses the frame ---------- */
  class Film {
    constructor(section, count = 96) {
      this.el = section; this.count = count; this.canvas = $('canvas', section); this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.notes = $$('[data-from]', section).map(el => ({ el, a: +el.dataset.from, b: +el.dataset.to }));
      this.nav = $('.nav'); this.p = 0; this.shown = -1; this.running = false; this.tick = this.tick.bind(this);
      this.pick(); this.size();
      addEventListener('resize', () => { this.pick(); this.size(); this.wake(); });
      addEventListener('scroll', () => this.wake(), { passive: true });
      this.wake();
    }
    pick() {
      const set = innerWidth / innerHeight < 0.8 ? 'p' : 'l';
      if (set === this.set) return;
      this.set = set; this.el.dataset.set = set;
      if (this.seq) this.seq.dead = true;
      this.seq = new Sequence(this.count, i => `film/${set}/${pad(i, 4)}.webp`, () => { this.shown = -1; this.wake(); });
      this.seq.one(0).then(() => { this.el.classList.add('is-ready'); this.seq.load([12, 4, 2, 1]); });
    }
    size() {
      const r = Math.min(devicePixelRatio || 1, 1.5), b = this.canvas.getBoundingClientRect();
      this.canvas.width = Math.round(b.width * r); this.canvas.height = Math.round(b.height * r); this.shown = -1;
    }
    target() {
      const b = this.el.getBoundingClientRect(), p = clamp(-b.top / (b.height - innerHeight));
      if (!calm.matches) return p;
      const still = [0, .5, 1];                       // reduced motion: three still pictures, no camera move
      return still.reduce((m, s) => Math.abs(s - p) < Math.abs(m - p) ? s : m);
    }
    wake() { if (!this.running) { this.running = true; this.last = 0; requestAnimationFrame(this.tick); } }
    tick(now) {
      const dt = this.last ? Math.min(60, now - this.last) : 16; this.last = now;
      const t = this.target(), d = t - this.p;
      this.p = calm.matches || Math.abs(d) < .0004 ? t : this.p + d * (1 - Math.exp(-dt / 110));
      this.draw(); this.captions();
      if (this.nav) this.nav.classList.toggle('is-solid', this.el.getBoundingClientRect().bottom < 80);
      if (this.p !== t) requestAnimationFrame(this.tick); else this.running = false;
    }
    /* .92 to 1 holds the last picture so its captions can be read */
    draw() {
      const i = Math.round(clamp(this.p / .92) * (this.count - 1)); if (i === this.shown) return;
      const im = this.seq.nearest(i); if (!im) return;
      const { width: W, height: H } = this.canvas, s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
      this.ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
      if (this.seq.ready[i]) this.shown = i;
    }
    captions() {
      const f = .022;
      for (const n of this.notes) {
        const o = clamp(Math.min(n.a <= 0 ? 1 : (this.p - n.a) / f, n.b >= 1 ? 1 : (n.b - this.p) / f));
        n.el.style.opacity = o; n.el.style.visibility = o > .01 ? 'visible' : 'hidden';
      }
    }
    /* keeps a point of the picture under its label, whatever the crop */
    place(x, y, ratio) {
      const W = innerWidth, H = this.canvas.clientHeight, s = Math.max(W / ratio, H), w = s * ratio;
      return [(W - w) / 2 + x * w, (H - s) / 2 + y * s];
    }
  }

  /* ---------- the product you turn with a finger ---------- */
  class Spin {
    constructor(el, ids, count = 36) {
      this.el = el; this.count = count; this.canvas = $('canvas', el); this.ctx = this.canvas.getContext('2d');
      this.sets = {}; this.angle = 0; this.speed = 0; this.id = ids[0];
      for (const id of ids) this.sets[id] = new Sequence(count, i => `spin/${id}/${pad(i, 2)}.webp`, () => this.id === id && this.draw());
      el.setAttribute('role', 'slider'); el.tabIndex = 0; el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', 359);
      this.canvas.width = this.canvas.height = 720;
      ids.forEach(id => this.sets[id].one(0));
      new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); this.sets[this.id].load([6, 2, 1]); this.near = true; } }, { rootMargin: '800px' }).observe(el);
      let x = null;
      el.addEventListener('pointerdown', e => { x = e.clientX; el.setPointerCapture(e.pointerId); el.classList.add('is-held', 'was-turned'); this.speed = 0; });
      el.addEventListener('pointermove', e => { if (x === null) return; const d = (e.clientX - x) * 360 / Math.max(320, el.clientWidth); x = e.clientX; this.speed = d; this.turn(d); });
      const drop = () => { if (x === null) return; x = null; el.classList.remove('is-held'); if (!calm.matches) this.coast(); };
      el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
      el.addEventListener('keydown', e => { const d = { ArrowLeft: -10, ArrowRight: 10 }[e.key]; if (d) { e.preventDefault(); el.classList.add('was-turned'); this.turn(d); } });
      this.draw();
    }
    turn(d) { this.angle = ((this.angle + d) % 360 + 360) % 360; this.draw(); }
    coast() { const go = () => { if (Math.abs(this.speed) < .15) return; this.turn(this.speed); this.speed *= .94; requestAnimationFrame(go); }; go(); }
    show(id) { this.id = id; this.sets[id].one(0); if (this.near) this.sets[id].load([6, 2, 1]); this.draw(); }
    draw() {
      const i = Math.round(this.angle / 360 * this.count) % this.count, im = this.sets[this.id].nearest(i);
      this.el.setAttribute('aria-valuenow', Math.round(this.angle)); this.el.setAttribute('aria-valuetext', `Turned ${Math.round(this.angle)} degrees`);
      if (!im) return; this.ctx.clearRect(0, 0, 720, 720); this.ctx.drawImage(im, 0, 0, 720, 720);
    }
  }

  /* ---------- bag ---------- */
  const money = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: SITE.currency, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  class Bag {
    constructor() {
      this.box = $('#bag'); this.key = SITE.name + '-bag'; this.items = [];
      try { this.items = JSON.parse(localStorage.getItem(this.key)) || []; } catch { /* private mode: the bag lives until the page closes */ }
      $$('[data-open-bag]').forEach(b => b.addEventListener('click', () => this.open()));
      $('[data-close-bag]', this.box).addEventListener('click', () => this.box.close());
      this.box.addEventListener('click', e => { if (e.target === this.box) this.box.close(); });
      $('ul', this.box).addEventListener('click', e => {
        const b = e.target.closest('button[data-d]'); if (!b) return;
        const it = this.items[+b.dataset.i]; it.qty += +b.dataset.d; if (it.qty < 1) this.items.splice(+b.dataset.i, 1); this.save();
      });
      $('[data-order]', this.box).addEventListener('click', () => this.order());
      this.render();
    }
    open() { $('[data-note]', this.box).textContent = ''; this.box.showModal(); }
    add(it) { const same = this.items.find(x => x.id === it.id); if (same) same.qty += 1; else this.items.push({ ...it, qty: 1 }); this.save(); this.open(); }
    save() { try { localStorage.setItem(this.key, JSON.stringify(this.items)); } catch { /* see above */ } this.render(); }
    total() { return this.items.reduce((s, x) => s + x.price * x.qty, 0); }
    render() {
      const n = this.items.reduce((s, x) => s + x.qty, 0), ul = $('ul', this.box); ul.replaceChildren();
      $$('[data-count]').forEach(e => { e.textContent = n; });
      this.items.forEach((x, i) => {
        const li = document.createElement('li'), im = new Image(72, 72), d = document.createElement('div'), h = document.createElement('strong'), p = document.createElement('span'), q = document.createElement('div');
        im.src = x.image; im.alt = ''; h.textContent = x.name; p.textContent = `${x.detail}, ${money(x.price)}`; q.className = 'qty';
        q.innerHTML = `<button type="button" data-i="${i}" data-d="-1" aria-label="Remove one">&minus;</button><span>${x.qty}</span><button type="button" data-i="${i}" data-d="1" aria-label="Add one">+</button>`;
        d.append(h, p); li.append(im, d, q); ul.append(li);
      });
      this.box.classList.toggle('is-empty', !n); $('[data-total]', this.box).textContent = money(this.total());
    }
    order() {
      const text = [`Hello ${SITE.name}, I would like to order:`, ...this.items.map(x => `${x.qty} x ${x.name}, ${x.detail}`), `Total: ${money(this.total())}`].join('\n');
      if (SITE.whatsapp) open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      else $('[data-note]', this.box).textContent = 'This is a demo shop, so nothing was sent or charged.';
    }
  }

  window.Kit = { $, $$, clamp, money, Film, Spin, Bag, calm };
})();
