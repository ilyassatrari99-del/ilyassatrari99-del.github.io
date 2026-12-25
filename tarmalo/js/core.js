/* Shared helpers.
   No libraries. Everything site-specific lives in config.js and main.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const money = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: SITE.currency, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  window.Kit = { $, $$, clamp, money, calm };
})();
