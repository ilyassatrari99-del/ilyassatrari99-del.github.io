/* Bookings, closed nights and prices.
   In this example everything is kept in the visitor's own browser (localStorage).
   For a real site, replace load() and save() with calls to a server. */
const Store = (() => {
  const KEY = "hellorabat-reservation-v1";
  const DAY = 864e5;
  const empty = () => ({ nights: {}, prices: {}, requests: [] });
  let data;
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return saved && Array.isArray(saved.requests) ? { ...empty(), ...saved } : empty();
    } catch { return empty(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
  }
  data = load();

  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY;
  const date = n => new Date(n * DAY);
  const apt = id => CONFIG.apartments.find(a => a.id === id);

  /* Status of one night: "free", "booked", "request" (accepted request) or "closed" */
  function night(id, n) {
    const set = data.nights[id]?.[n];
    if (data.requests.some(r => r.status === "accepted" && r.apt === id && n >= r.from && n < r.to)) return "request";
    if (set === 0) return "free";
    if (set === 1) return "closed";
    return apt(id).busy.some(([start, length]) => n >= today + start && n < today + start + length) ? "booked" : "free";
  }
  const isFree = (id, from, to) => {
    for (let n = from; n < to; n++) if (night(id, n) !== "free") return false;
    return true;
  };
  const price = id => data.prices[id] || apt(id).price;

  /* Total for a stay */
  function quote(id, nights) {
    const base = price(id) * nights;
    const rate = nights >= 28 ? CONFIG.monthDiscount : nights >= 7 ? CONFIG.weekDiscount : 0;
    const discount = Math.round(base * rate);
    return { base, rate, discount, cleaning: CONFIG.cleaningFee, total: base - discount + CONFIG.cleaningFee };
  }
  /* First later date when the apartment is free for the same number of nights */
  function nextFree(id, from, nights) {
    for (let n = from; n < from + 240; n++) if (isFree(id, n, n + nights)) return n;
    return null;
  }
  return {
    today, date, apt, night, isFree, price, quote, nextFree,
    get requests() { return data.requests; },
    reload() { data = load(); },
    toggleNight(id, n) {
      const state = night(id, n);
      if (state === "request") return false;
      (data.nights[id] ||= {})[n] = state === "free" ? 1 : 0;
      return save();
    },
    setPrice(id, value) { data.prices[id] = value; return save(); },
    /* A request has an apartment and dates; a message from the contact form has neither */
    addRequest(r) { data.requests.unshift({ ...r, key: Date.now().toString(36), status: "new" }); return save(); },
    answer(key, status) {
      const r = data.requests.find(x => x.key === key);
      if (!r || (status === "accepted" && !isFree(r.apt, r.from, r.to))) return false;
      r.status = status; return save();
    },
    reset() { data = empty(); return save(); }
  };
})();
