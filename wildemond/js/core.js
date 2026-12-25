/* Shared helpers and the shopping bag.
   No libraries. Everything site-specific lives in config.js and main.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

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

  window.Kit = { $, $$, clamp, money, Bag, calm };
})();
