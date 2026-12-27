/* Prices and commissions. The browser shows them, the server decides them: same file for both.
   Days are whole numbers: days since 1 January 1970. */
globalThis.Pricing = (() => {
  const weekend = n => { const d = (n + 4) % 7; return d === 5 || d === 6; }; // Friday and Saturday nights
  const season = (n, set) => set.seasons.find(s => n >= s.from && n <= s.to);
  const rate = (flat, n, set) => Math.round(flat.price * (1 + (season(n, set)?.pct || 0) / 100) * (1 + (weekend(n) ? flat.weekend ?? set.weekend : 0) / 100));
  function quote(flat, from, to, set) {
    const lines = []; let base = 0;
    for (let n = from; n < to; n++) { const p = rate(flat, n, set), l = lines.find(x => x.price === p); base += p; l ? l.nights++ : lines.push({ price: p, nights: 1 }); }
    const nights = to - from, off = nights >= 28 ? set.monthDiscount : nights >= 7 ? set.weekDiscount : 0, discount = Math.round(base * off / 100);
    return { lines, base, rate: off / 100, discount, cleaning: set.cleaningFee, total: base - discount + set.cleaningFee };
  }
  /* Per person, or per person and apartment. The cleaning fee is left out. */
  function commission(partner, flat, total, cleaning) {
    if (!partner) return 0; const c = partner.per?.[flat] || partner;
    return c.type === "fix" ? Math.round(c.value) : Math.round(Math.max(0, total - cleaning) * c.value / 100);
  }
  return { rate, quote, season, commission };
})();
