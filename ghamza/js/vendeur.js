(() => {
  const S = window.SHOP, O = window.Orders, P = S.products, $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const TX = {
    fr: { title: "Ghamza, côté vendeur", lead1: "{n} commandes attendent votre confirmation.", lead0: "Aucune commande n’attend votre confirmation.", lead: "Une commande attend votre confirmation.", all: "Toutes", new: "À confirmer", confirmed: "Confirmée", shipped: "Expédiée", delivered: "Livrée", returned: "Refusée", cancelled: "Annulée", mine: "Votre commande d’essai", ex: "exemple", confirm: "Confirmer", status: "État de la commande {n}",
      n1: "à confirmer", n2: "de commandes confirmées", n3: "de colis livrés et payés", n4: "encaissés à la livraison", now: "à l’instant", min: "il y a {n} min", h: "il y a {n} h", d: "il y a {n} j",
      spend: "Dépense pour {n}", wa: "Salam {name}, Ghamza m3ak. Bghina n2ekdo la commande {id}: {items}, {t} DH f livraison. L'adresse: {address}, {city}. Wach safi nsifto?" },
    ar: { title: "غمزة، جهة البائع", lead1: "{n} ديال الطلبات كتسنا التأكيد ديالك.", lead0: "ما كاين حتى طلب كيتسنا التأكيد.", lead: "طلب واحد كيتسنا التأكيد ديالك.", all: "الكل", new: "خاصها تأكيد", confirmed: "مؤكدة", shipped: "مشات", delivered: "توصلات", returned: "مرفوضة", cancelled: "ملغية", mine: "الطلب ديالك للتجربة", ex: "مثال", confirm: "أكد", status: "حالة الطلب {n}",
      n1: "خاصها تأكيد", n2: "من الطلبات مؤكدة", n3: "من الكوليات توصلات وتخلصات", n4: "تقبضات عند التوصيل", now: "دابا", min: "هادي {n} دقيقة", h: "هادي {n} ساعة", d: "هادي {n} يوم", spend: "مصروف {n}",
      wa: "السلام {name}، معاك غمزة. بغينا نأكدو الطلب {id}: {items}، {t} درهم عند التوصيل. العنوان: {address}، {city}. واش نصيفطوه؟",
      t: { back: "شوف المتجر", h1: "الطلبات ديالك", csv: "حملها لـ Excel", none: "ما كاين حتى طلب هنا دابا.", adsH: "أشمن إعلان كيربحك بصح؟", adsP: "كتب شحال صرفتي فكل إعلان. غير الطلبات اللي توصلات وتخلصات كتحسب ربح.", cPair: "ثمن شراء نظاظر", cShip: "توصيل كولية", thSrc: "الإعلان", thOrders: "الطلبات", thConf: "المؤكدة", thDel: "اللي توصلات", thSpend: "مصروف الإعلان", thCpd: "الإعلان لكل توصيلة", thNet: "الربح", foot: "مثال: الكليان اللي مكتوب حداهم «مثال» مخترعين. الطلبات اللي كدير هنا كتبقى فهاد المتصفح. فمتجر حقيقي هاد الصفحة كتكون محمية بكلمة السر." } },
    en: { title: "Ghamza, seller’s side", lead1: "{n} orders are waiting for your confirmation.", lead0: "No order is waiting for your confirmation.", lead: "One order is waiting for your confirmation.", all: "All", new: "To confirm", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", returned: "Refused", cancelled: "Cancelled", mine: "Your test order", ex: "example", confirm: "Confirm", status: "Status of order {n}",
      n1: "to confirm", n2: "of orders confirmed", n3: "of parcels delivered and paid", n4: "collected on delivery", now: "just now", min: "{n} min ago", h: "{n} h ago", d: "{n} d ago", spend: "Spend for {n}",
      wa: "Hello {name}, this is Ghamza. We would like to confirm order {id}: {items}, {t} DH on delivery. Address: {address}, {city}. Shall we send it?",
      t: { back: "See the shop", h1: "Your orders", csv: "Download for Excel", none: "No orders here for now.", adsH: "Which advert really makes you money?", adsP: "Enter what each advert cost. Only orders delivered and paid count as money earned.", cPair: "Buying one pair", cShip: "Sending one parcel", thSrc: "Advert", thOrders: "Orders", thConf: "Confirmed", thDel: "Delivered", thSpend: "Ad spend", thCpd: "Ad cost per delivery", thNet: "Profit", foot: "Example: customers marked “example” are invented. Orders you place here stay in this browser. In a real shop this page is behind a password." } }
  };
  const asked = new URLSearchParams(location.search).get("lang"), lang = TX[asked] ? asked : "fr", T = TX[lang], W = lang === "ar" ? "درهم" : "DH";
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; document.title = T.title;
  if (T.t) document.querySelectorAll("[data-t]").forEach(n => { if (T.t[n.dataset.t]) n.textContent = T.t[n.dataset.t]; });
  if (lang === "ar") { $("brandT").textContent = "غمزة"; document.querySelectorAll(".costs i").forEach(n => n.textContent = W); }
  document.querySelectorAll("#langs a").forEach(a => { if (a.lang === lang) a.setAttribute("aria-current", "true"); });
  if (lang !== "fr") ["back", "brandL"].forEach(i => $(i).href = "./?lang=" + lang);

  /* ---------- invented orders, so the page is not empty ---------- */
  const H = 36e5, ago = h => new Date(Date.now() - h * H).toISOString();
  const sample = [
    [.6, "Salma B.", "casablanca", ["kohl", "ward"], "tiktok", "new"], [2, "Yassine E.", "tanger", ["zitoun"], "facebook", "new"], [5, "Imane R.", "rabat", ["nana"], "tiktok", "new"],
    [9, "Hajar M.", "marrakech", ["yasmine", "kohl"], "instagram", "confirmed"], [14, "Anas T.", "fes", ["zitoun", "zitoun"], "facebook", "confirmed"], [26, "Nisrine A.", "agadir", ["safran"], "tiktok", "shipped"], [30, "Khadija L.", "sale", ["kohl", "ward", "safran"], "instagram", "shipped"],
    [52, "Othmane D.", "casablanca", ["zitoun"], "facebook", "returned"], [55, "Meryem H.", "casablanca", ["kohl", "nana"], "tiktok", "delivered"], [60, "Soukaina F.", "kenitra", ["ward"], "tiktok", "delivered"], [73, "Hamza O.", "oujda", ["zitoun", "kohl"], "facebook", "delivered"], [78, "Chaimae Z.", "rabat", ["yasmine", "safran", "ward"], "instagram", "delivered"],
    [81, "Reda K.", "meknes", ["zitoun"], "facebook", "cancelled"], [96, "Ikram S.", "casablanca", ["kohl"], "tiktok", "delivered"], [101, "Zineb N.", "tetouan", ["nana", "ward"], "instagram", "delivered"], [104, "Ayoub C.", "casablanca", ["zitoun"], "facebook", "returned"], [120, "Loubna G.", "marrakech", ["kohl", "yasmine"], "tiktok", "delivered"], [126, "Mehdi J.", "nador", ["zitoun", "nana"], "facebook", "delivered"], [131, "Asmae W.", "agadir", ["safran", "ward"], "tiktok", "cancelled"]
  ].map(([h, name, c, items, source, status], i) => { const ct = S.cities.find(x => x.id === c), sh = O.shipping(items.length, ct), pr = O.pairsPrice(items.length); return { id: "GH-EX" + String(19 - i).padStart(2, "0"), at: ago(h), name, phone: "", city: ct.fr, address: "", items, pairs: pr, shipping: sh, total: pr + sh, source, status, sample: true }; });
  const marks = O.read("ghamza-status", {}), money = O.read("ghamza-costs", { pair: 60, ship: 35, ads: { tiktok: 220, facebook: 260, instagram: 140 } });
  const known = o => o && typeof o.id === "string" && Array.isArray(o.items) && o.items.length && o.items.every(i => P.some(p => p.id === i));
  const all = () => [...O.read(O.KEY, []).filter(known), ...sample].map(o => ({ ...o, status: marks[o.id] || o.status })).sort((a, b) => b.at.localeCompare(a.at));

  /* ---------- view ---------- */
  const STATES = ["new", "confirmed", "shipped", "delivered", "returned", "cancelled"];
  const TONE = { new: ["#ffb300", "#2c1500"], confirmed: ["#9ce2b2", "#0d2a1a"], shipped: ["#2136d8", "#fff"], delivered: ["#0b6b3a", "#fff"], returned: ["#dc2318", "#fff"], cancelled: ["#e9e1e3", "#1a0c10"] };
  const label = s => T[s], nm = id => P.find(p => p.id === id)[lang][0], cityName = f => { const c = S.cities.find(x => x.fr === f); return c ? c[lang] || c.fr : f; };
  const since = at => { const m = Math.max(0, (Date.now() - new Date(at)) / 6e4); return m < 2 ? T.now : m < 60 ? fill(T.min, { n: Math.floor(m) }) : m < 2880 ? fill(T.h, { n: Math.floor(m / 60) }) : fill(T.d, { n: Math.floor(m / 1440) }); };
  const pct = (a, b) => b ? Math.round(a / b * 100) + " %" : "–", fmt = n => Math.round(n).toLocaleString(lang === "en" ? "en" : "fr") + " " + W;
  let tab = "all";
  const OKD = ["confirmed", "shipped", "delivered", "returned"];

  function row(o) {
    const li = el("li", o.sample ? "" : "fresh"), bands = el("div", "bands");
    o.items.forEach(id => { const p = P.find(x => x.id === id), b = el("span"), i = el("img"); b.style.setProperty("--b", p.bg); Object.assign(i, { src: `images/${id}.webp`, width: p.img.w, height: p.img.h, alt: nm(id) }); i.style.transform = `scale(${74 / 620}) translate(${-p.img.x}px,${-p.img.y}px)`; b.append(i); bands.append(b); });
    const who = el("div", "who"), w1 = el("span", o.sample ? "" : "mine", o.sample ? T.ex : T.mine);
    who.append(el("b", "", o.name), w1, el("span", "", o.items.map(nm).join(lang === "ar" ? "، " : ", ")));
    const where = el("div", "where"); where.append(el("div", "", cityName(o.city)));
    if (o.phone) { const ph = el("span"); const b = el("bdi", "", o.phone.replace(/(\d\d)(?=\d)/g, "$1 ")); ph.append(b); where.append(ph, el("span", "", o.address)); }
    where.append(el("span", "", `${o.source}, ${since(o.at)}`));
    const sum = el("div", "sum2", o.total + " "); sum.append(el("small", "", W));
    const acts = el("div", "acts");
    if (o.status === "new") {
      const a = el("a", "", T.confirm + " · WhatsApp"); a.target = "_blank"; a.rel = "noopener";
      a.href = `https://wa.me/${o.phone ? O.intl(o.phone) : ""}?text=` + encodeURIComponent(fill(T.wa, { name: o.name, id: o.id, items: o.items.map(nm).join(lang === "ar" ? "، " : ", "), t: o.total, address: o.address || "…", city: cityName(o.city) }));
      acts.append(a);
    }
    const s = el("select"); s.setAttribute("aria-label", fill(T.status, { n: o.id })); STATES.forEach(x => { const q = el("option", "", label(x)); q.value = x; s.append(q); }); s.value = o.status;
    s.style.setProperty("--st", TONE[o.status][0]); s.style.setProperty("--sc", TONE[o.status][1]);
    s.onchange = () => { marks[o.id] = s.value; O.write("ghamza-status", marks); draw(); [...document.querySelectorAll("#orders select")].find(x => x.dataset.id === o.id)?.focus(); };
    s.dataset.id = o.id; acts.append(s); li.append(bands, who, where, sum, acts); return li;
  }

  function draw() {
    const L = all(), n = s => L.filter(o => o.status === s).length, conf = L.filter(o => OKD.includes(o.status)).length, decided = L.length - n("new"), done = n("delivered"), back = n("returned");
    $("lead").textContent = n("new") > 1 ? fill(T.lead1, { n: n("new") }) : n("new") ? T.lead : T.lead0;
    $("nums").replaceChildren(...[[n("new"), T.n1], [pct(conf, decided), T.n2], [pct(done, done + back), T.n3], [fmt(L.filter(o => o.status === "delivered").reduce((a, o) => a + o.total, 0)), T.n4]].map(([a, b]) => { const d = el("div"); d.append(el("b", "", a), el("span", "", b)); return d; }));
    $("tabs").replaceChildren(...["all", ...STATES].map(s => { const b = el("button", "", `${label(s)} ${s === "all" ? L.length : n(s)}`); b.type = "button"; b.setAttribute("aria-pressed", tab === s); b.onclick = () => { tab = s; draw(); [...$("tabs").children].find(x => x.getAttribute("aria-pressed") === "true").focus(); }; return b; }));
    const V = L.filter(o => tab === "all" || o.status === tab); $("orders").replaceChildren(...V.map(row)); $("none").hidden = !!V.length;
    ads(L);
  }

  function ads(L) {
    const names = [...new Set([...Object.keys(money.ads), ...L.map(o => o.source)])];
    $("rows").replaceChildren(...names.map(src => {
      const A = L.filter(o => o.source === src), ok = A.filter(o => OKD.includes(o.status)).length, del = A.filter(o => o.status === "delivered"), back = A.filter(o => o.status === "returned").length, tr = el("tr");
      const i = el("input"); Object.assign(i, { type: "number", min: 0, inputMode: "decimal", value: money.ads[src] || 0 }); i.setAttribute("aria-label", fill(T.spend, { n: src }));
      const cpd = el("td"), net = el("td");
      // money in from delivered parcels, minus the glasses sold, the transport of every parcel sent, and the advert
      const calc = () => { const sp = money.ads[src] || 0, v = del.reduce((a, o) => a + o.total - o.items.length * money.pair, 0) - (del.length + back) * money.ship - sp; cpd.textContent = del.length ? fmt(sp / del.length) : "–"; net.textContent = fmt(v); net.className = v < 0 ? "loss" : v > 0 ? "win" : ""; };
      i.oninput = () => { money.ads[src] = Math.max(0, +i.value || 0); O.write("ghamza-costs", money); calc(); }; calc();
      const cell = el("td"); cell.append(i, el("i", "", " " + W)); tr.append(el("td", "", src), el("td", "", A.length), el("td", "", ok), el("td", "", del.length), cell, cpd, net); return tr;
    }));
  }
  [["cPair", "pair"], ["cShip", "ship"]].forEach(([id, k]) => { $(id).value = money[k]; $(id).oninput = () => { money[k] = Math.max(0, +$(id).value || 0); O.write("ghamza-costs", money); ads(all()); }; });

  $("csv").onclick = () => {
    // a leading = + - @ would run as a formula in Excel
    const safe = v => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const lines = [["id", "date", "name", "phone", "city", "address", "glasses", "total_dh", "source", "status"], ...all().map(o => [o.id, o.at.slice(0, 16).replace("T", " "), o.name, o.phone.replace(/(\d\d)(?=\d)/g, "$1 "), o.city, o.address, o.items.map(nm).join(", "), o.total, o.source, label(o.status)])];
    const a = el("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + lines.map(l => l.map(safe).join(";")).join("\r\n")], { type: "text/csv" })); a.download = "commandes-ghamza.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  addEventListener("storage", draw); draw();
})();
