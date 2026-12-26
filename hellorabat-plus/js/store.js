/* Everything the agency manages: apartments, prices, bookings, commissions, team, tasks, history.
   In this example it is all kept in the visitor's own browser (localStorage).
   For a real site, replace load() and save() with calls to a server, and check rights there too. */
const Store = (() => {
  const KEY = "hellorabat-plus-v2", FROM = "hellorabat-plus-from", DAY = 864e5;
  const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY;
  const date = n => new Date(n * DAY), num = iso => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY), iso = n => date(n).toISOString().slice(0, 10);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 4);
  let data, who = "Site";
  const blank = () => ({ day: today, touched: false, closed: {}, flats: {}, added: [], weekend: 0, seasons: [], requests: [], partners: [], staff: [], tasks: {}, log: [] });

  /* ---------- Invented example: team, partners, bookings of the last months ---------- */
  function sample() {
    const d = blank(), y = now.getFullYear();
    d.weekend = 10;
    const summer = Date.UTC(now.getMonth() > 7 ? y + 1 : y, 6, 1) / DAY;
    d.seasons = [{ id: "ete", name: "Été", from: summer, to: summer + 61, pct: 20 }];
    d.partners = [
      { id: "p1", name: "Salma T.", kind: "Commercial", code: "salma", type: "pct", value: 10, per: {}, active: true },
      { id: "p2", name: "Youssef B.", kind: "Commercial", code: "youssef", type: "pct", value: 8, per: { romane: { type: "pct", value: 12 } }, active: true },
      { id: "p3", name: "Agence Médina", kind: "Intermédiaire", code: "medina", type: "fix", value: 150, per: {}, active: true }];
    d.staff = [
      { id: "s0", name: "Propriétaire", role: "admin", active: true },
      { id: "s1", name: "Salma T.", role: "commercial", partner: "p1", active: true },
      { id: "s2", name: "Youssef B.", role: "commercial", partner: "p2", active: true },
      { id: "s3", name: "Hind R.", role: "accueil", active: true },
      { id: "s4", name: "Khadija M.", role: "menage", active: true }];
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, one = l => l[Math.floor(rnd() * l.length)];
    const guests = ["Nadia B.", "Thomas L.", "Omar K.", "Lucía G.", "Karim A.", "Emma W.", "Sofia M.", "Mehdi Z.", "Claire D.", "Hamza E.", "Inès R.", "David P."];
    data = d;
    CONFIG.apartments.forEach(a => {
      const add = (from, len) => {
        const by = one([null, null, "p1", "p1", "p2", "p3"]), q = quote(a.id, from, from + len), r = { key: `ex${(++add.n + CONFIG.apartments.indexOf(a) * 100).toString(36)}`, apt: a.id, from, to: from + len, guests: 1 + Math.floor(rnd() * a.guests), name: one(guests), phone: "06 00 00 00 00", note: "", total: q.total, by, status: "accepted", at: (from - 6) * DAY };
        if (by) { r.com = commission(by, a.id, q.total); r.paid = from + len < today - 25 ? (from + len + 5) * DAY : null; }
        d.requests.push(r);
      };
      add.n = 0;
      for (let n = today - 150 + Math.floor(rnd() * 6); n < today - 7;) { const len = 2 + Math.floor(rnd() * 5); add(n, len); n += len + 1 + Math.floor(rnd() * 5); }
      (a.busy || []).forEach(([s, l]) => add(today + s, l));
    });
    [["zitoun", 12, 4, "Camille F.", "p3", 3, "Nous arrivons tard, vers 23 h."], ["yasmine", 20, 3, "Rachid O.", null, 26, ""]].forEach(([apt, s, l, name, by, ago, note], i) => { if (isFree(apt, today + s, today + s + l)) d.requests.push({ key: `exn${i}`, apt, from: today + s, to: today + s + l, guests: 2, name, phone: "06 00 00 00 00", note, by, total: quote(apt, today + s, today + s + l).total, status: "new", at: Date.now() - ago * 36e5 }); });
    d.requests.sort((a, b) => b.at - a.at);
    d.log = [{ at: Date.now(), who: "Exemple", what: "Données d’exemple créées" }];
    return d;
  }
  function load() {
    let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* unreadable: start again */ }
    /* An untouched example follows the calendar, so its dates never grow old */
    data = saved && Array.isArray(saved.requests) && (saved.touched || saved.day === today) ? { ...blank(), ...saved } : CONFIG.demo ? sample() : blank();
  }
  function save() { data.touched = true; try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } }
  /* A change that cannot be stored is undone, so the screen never lies */
  function change(what, fn) {
    const before = JSON.stringify(data); if (fn() === false) { data = JSON.parse(before); return false; }
    data.log.unshift({ at: Date.now(), who, what }); data.log.length = Math.min(data.log.length, 300);
    if (save()) return true; data = JSON.parse(before); return false;
  }

  /* ---------- Apartments ---------- */
  const four = s => [s, s, s, s];
  const merge = a => ({ city: "Rabat", online: true, ...a, ...data.flats[a.id] });
  const every = () => [...CONFIG.apartments, ...data.added].map(merge);
  const flats = () => every().filter(a => a.online);
  const apt = id => { const a = [...CONFIG.apartments, ...data.added].find(x => x.id === id); return a && merge(a); };
  const label = id => apt(id)?.name[0] || "Appartement";

  /* ---------- Nights and prices ---------- */
  function night(id, n) {
    if (data.requests.some(r => r.status === "accepted" && r.apt === id && n >= r.from && n < r.to)) return "booked";
    return data.closed[id]?.[n] ? "closed" : "free";
  }
  const isFree = (id, from, to) => { for (let n = from; n < to; n++) if (night(id, n) !== "free") return false; return to > from; };
  const price = id => apt(id).price;
  const season = n => data.seasons.find(s => n >= s.from && n <= s.to);
  /* Friday and Saturday nights count as the weekend */
  function rate(id, n) {
    const a = apt(id), w = date(n).getUTCDay(), we = w === 5 || w === 6 ? a.weekend ?? data.weekend : 0;
    return Math.round(a.price * (1 + (season(n)?.pct || 0) / 100) * (1 + we / 100));
  }
  function quote(id, from, to) {
    const lines = []; let base = 0;
    for (let n = from; n < to; n++) { const p = rate(id, n), l = lines.find(x => x.price === p); base += p; l ? l.nights++ : lines.push({ price: p, nights: 1 }); }
    const nights = to - from, r = nights >= 28 ? CONFIG.monthDiscount : nights >= 7 ? CONFIG.weekDiscount : 0, discount = Math.round(base * r);
    return { lines, base, rate: r, discount, cleaning: CONFIG.cleaningFee, total: base - discount + CONFIG.cleaningFee };
  }
  function nextFree(id, from, nights) { for (let n = from; n < from + 240; n++) if (isFree(id, n, n + nights)) return n; return null; }

  /* ---------- Commissions: per person, or per person and apartment; cleaning fee left out ---------- */
  const partner = id => data.partners.find(p => p.id === id);
  function commission(id, flat, total) {
    const p = partner(id); if (!p) return 0; const c = p.per[flat] || p;
    return c.type === "fix" ? c.value : Math.round(Math.max(0, total - CONFIG.cleaningFee) * c.value / 100);
  }
  const request = key => data.requests.find(r => r.key === key);

  /* A personal link (?de=code) remembers for 30 days who sent the visitor */
  const code = new URLSearchParams(location.search).get("de");
  load();
  if (code && data.partners.some(p => p.code === code && p.active)) try { localStorage.setItem(FROM, JSON.stringify([code, Date.now()])); } catch { /* not remembered */ }
  function sentBy() { try { const [c, at] = JSON.parse(localStorage.getItem(FROM)); return Date.now() - at < 30 * DAY ? data.partners.find(p => p.code === c && p.active)?.id || null : null; } catch { return null; } }

  return {
    today, date, num, iso, apt, every, flats, label, night, isFree, price, rate, quote, nextFree, season, partner, commission,
    get requests() { return data.requests; }, get mine() { return data.requests.filter(r => r.mine && r.apt); },
    get partners() { return data.partners; }, get staff() { return data.staff; }, get seasons() { return data.seasons; }, get weekend() { return data.weekend; }, get tasks() { return data.tasks; }, get log() { return data.log; },
    as(name) { who = name; }, reload: load,
    /* ----- bookings ----- */
    addRequest(r) { return change(r.apt ? `Demande de ${r.name}, ${label(r.apt)}` : `Message de ${r.name}`, () => { data.requests.unshift({ by: r.apt ? sentBy() : null, ...r, mine: true, key: uid(), at: Date.now(), status: "new" }); }); },
    addBooking(r) { return isFree(r.apt, r.from, r.to) && change(`Réservation ajoutée : ${r.name}, ${label(r.apt)}`, () => { data.requests.unshift({ note: "", ...r, key: uid(), at: Date.now(), status: "accepted", com: r.by ? commission(r.by, r.apt, r.total) : 0, paid: null }); }); },
    answer(key, status) {
      const r = request(key); if (!r || (status === "accepted" && !isFree(r.apt, r.from, r.to))) return false;
      return change(`${{ accepted: "Acceptée", refused: "Refusée", cancelled: "Annulée", done: "Message lu" }[status]} : ${r.name}${r.apt ? `, ${label(r.apt)}` : ""}`, () => { r.status = status; if (status === "accepted") { r.com = r.by ? commission(r.by, r.apt, r.total) : 0; r.paid = null; } });
    },
    credit(key, by) { const r = request(key); return !r.paid && change(`Apporteur de ${r.name} : ${partner(by)?.name || "aucun"}`, () => { r.by = by || null; r.com = by ? commission(by, r.apt, r.total) : 0; }); },
    pay(keys) { const l = data.requests.filter(r => keys.includes(r.key) && r.by && r.status === "accepted" && !r.paid); return l.length > 0 && change(`Commission payée à ${partner(l[0].by).name} : ${l.reduce((s, r) => s + r.com, 0)} DH`, () => { l.forEach(r => { r.paid = Date.now(); }); }); },
    /* ----- calendar and prices ----- */
    close(id, from, to, shut) { return change(`${label(id)} ${shut ? "fermé" : "rouvert"} : ${to - from} nuit${to - from > 1 ? "s" : ""} dès le ${iso(from)}`, () => { const c = data.closed[id] ||= {}; for (let n = from; n < to; n++) if (night(id, n) !== "booked") shut ? c[n] = 1 : delete c[n]; }); },
    setWeekend(v) { return change(`Week-end : ${v} %`, () => { data.weekend = v; }); },
    addSeason(s) { return !data.seasons.some(x => s.from <= x.to && s.to >= x.from) && change(`Saison ajoutée : ${s.name}`, () => { data.seasons.push({ ...s, id: uid() }); data.seasons.sort((a, b) => a.from - b.from); }); },
    dropSeason(id) { return change("Saison supprimée", () => { data.seasons = data.seasons.filter(s => s.id !== id); }); },
    /* ----- apartments: texts typed once serve the four languages until they are translated ----- */
    saveFlat(id, f) {
      const old = id && apt(id), set = {};
      for (const k of ["name", "district", "sleeps", "text"]) if (!old || f[k] !== old[k]?.[0]) set[k] = four(f[k]);
      for (const k of ["city", "price", "guests", "beds", "size", "weekend", "online", "photos"]) if (f[k] !== undefined) set[k] = f[k];
      return change(`${old ? "Appartement modifié" : "Appartement ajouté"} : ${f.name}`, () => { if (old) data.flats[id] = { ...data.flats[id], ...set }; else data.added.push({ id: `a${uid()}`, color: "#111", beds: 1, size: 0, busy: [], rooms: [], ...set }); });
    },
    online(id, on) { return change(`${label(id)} ${on ? "affiché sur le site" : "retiré du site"}`, () => { data.flats[id] = { ...data.flats[id], online: on }; }); },
    /* ----- people ----- */
    savePartner(id, p) { const o = id && partner(id); return !data.partners.some(x => x.code === p.code && x !== o) && change(`Fiche ${o ? "modifiée" : "ajoutée"} : ${p.name}`, () => { if (o) Object.assign(o, p); else data.partners.push({ per: {}, active: true, ...p, id: uid() }); }); },
    saveStaff(id, s) { const o = id && data.staff.find(x => x.id === id); return change(`Compte ${o ? "modifié" : "ajouté"} : ${s.name}`, () => { if (o) Object.assign(o, s); else data.staff.push({ active: true, ...s, id: uid() }); return data.staff.some(x => x.role === "admin" && x.active); }); },
    /* ----- tasks ----- */
    tick(id, what, done) { return change(`${done ? "Fait" : "À refaire"} : ${what}`, () => { data.tasks[id] = { ...data.tasks[id], done: done ? { who, at: Date.now() } : null }; }); },
    assign(id, what, staff) { return change(`${what} : confié à ${data.staff.find(s => s.id === staff)?.name || "personne"}`, () => { data.tasks[id] = { ...data.tasks[id], staff }; }); },
    reset() { data = CONFIG.demo ? sample() : blank(); try { localStorage.removeItem(KEY); return true; } catch { return false; } }
  };
})();
