(() => {
  const S = window.SHOP, O = window.Orders, $ = id => document.getElementById(id), P = S.products;
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);

  /* ---------- language ---------- */
  const asked = new URLSearchParams(location.search).get("lang");
  const lang = ["fr", "ar", "en"].includes(asked) ? asked : "fr", T = window.TEXT[lang], W = lang === "ar" ? "درهم" : "DH";
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; document.title = T.title;
  if (T.t) document.querySelectorAll("[data-t]").forEach(n => { if (T.t[n.dataset.t]) n.textContent = T.t[n.dataset.t]; });
  if (lang === "ar") { $("brandT").textContent = "غمزة"; document.querySelectorAll(".cash small").forEach(n => n.textContent = W); }
  document.querySelectorAll("#langs a").forEach(a => { if (a.lang === lang) a.setAttribute("aria-current", "true"); });
  document.querySelectorAll('a[href="vendeur.html"]').forEach(a => a.href = "vendeur.html" + (lang === "fr" ? "" : "?lang=" + lang));
  const nm = p => p[lang][0], cityName = c => c[lang] || c.fr;
  const src = O.source();

  /* ---------- pixels (only when an id is set in config.js) ---------- */
  function pixels() {
    const add = u => { const s = el("script"); s.async = true; s.src = u; document.head.append(s); };
    if (S.pixels.meta) {
      const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      window._fbq = f; f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
      add("https://connect.facebook.net/en_US/fbevents.js"); f("init", S.pixels.meta); f("track", "PageView");
    }
    if (S.pixels.tiktok) {
      window.TiktokAnalyticsObject = "ttq"; const q = window.ttq = window.ttq || [];
      ["page", "track", "identify"].forEach(m => q[m] = (...a) => q.push([m, ...a]));
      const u = "https://analytics.tiktok.com/i18n/pixel/events.js", id = S.pixels.tiktok;
      q._i = { [id]: [] }; q._i[id]._u = u; q._t = { [id]: +new Date() }; q._o = { [id]: {} };
      add(u + "?sdkid=" + encodeURIComponent(id) + "&lib=ttq"); q.page();
    }
  }
  function track(name, value, ids) {
    const d = { value, currency: "MAD", content_ids: ids, content_type: "product" };
    if (window.fbq) window.fbq("track", name, d);
    if (window.ttq) window.ttq.track(name === "Purchase" ? "PlaceAnOrder" : name, d);
  }
  pixels();

  /* ---------- six strips of eyes: scrolling opens one at a time ---------- */
  const looks = $("looks"), stage = $("stage"), calm = matchMedia("(prefers-reduced-motion:reduce)");
  const strips = P.map((p, i) => {
    const s = el("article", "look"); s.style.setProperty("--bg", p.bg); s.style.setProperty("--ink", p.ink);
    const word = el("span", "word", nm(p)); word.setAttribute("aria-hidden", "true");
    const img = el("img"); Object.assign(img, { src: `images/${p.id}.webp`, width: p.img.w, height: p.img.h, alt: p[lang][0] + " : " + p[lang][1], decoding: "sync" });
    const peek = el("button", "peek"); peek.type = "button"; peek.append(el("span", "", nm(p)), el("span", "", S.ladder[0] + " " + W));
    peek.onclick = () => scrollTo({ top: start() + i * step(), behavior: calm.matches ? "auto" : "smooth" });
    const info = el("div", "info"), a = el("div"), b = el("div", "buy"), pr = el("div", "price", S.ladder[0] + " "); pr.append(el("small", "", W));
    a.append(el("h2", "", nm(p)), el("p", "", p[lang][1]), el("p", "", p[lang][2]));
    const buy = el("button", "btn", T.order); buy.type = "button"; buy.onclick = () => { if (!bag.includes(p.id)) add(p.id); wink(i); $("commande").scrollIntoView(); };
    b.append(pr, buy); info.append(a, b);
    s.append(word, img, el("i"), el("i"), peek, info); stage.append(s);
    s.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && !s.classList.contains("on")) wink(i); });
    s.addEventListener("animationend", () => s.classList.remove("wink"));
    return { p, s, word, img, info };
  });
  const wink = i => { const c = strips[i].s.classList; c.remove("wink"); void strips[i].s.offsetWidth; c.add("wink"); };
  $("brand").addEventListener("click", () => wink(on));
  // the sticky stage starts moving here; on phones the headline sits above it
  const start = () => looks.offsetTop + (small ? $("claim").offsetHeight : 0) - TOP;
  const step = () => (looks.offsetHeight - stage.offsetHeight - (small ? $("claim").offsetHeight : 0)) / (P.length - 1);
  const TOP = document.querySelector(".top").offsetHeight;
  let H, VW, C, small, wide = [], foot = 0, claimW = 0, on = -1;
  function measure() {
    H = stage.clientHeight; VW = document.documentElement.clientWidth; small = VW <= 820; C = H < 480 ? 22 : Math.max(40, Math.min(66, Math.round(H * .077)));
    stage.classList.toggle("low", H < 480);
    stage.style.setProperty("--c", C + "px");
    claimW = $("claim").offsetWidth + $("claim").offsetLeft * (lang === "ar" ? 0 : 1) + (lang === "ar" ? VW - $("claim").offsetLeft - $("claim").offsetWidth : 0);
    wide = strips.map(x => x.word.offsetWidth); foot = small ? Math.max(...strips.map(x => x.info.offsetHeight)) - 14 : 0;
  }
  const mix = (a, b, t) => a + (b - a) * t;
  function draw() {
    const at = Math.min(P.length - 1, Math.max(0, (scrollY - start()) / step() || 0));
    // hold each pair open for a moment before the next one takes over
    const k = Math.floor(at), r = at - k, t = Math.min(1, Math.max(0, (r - .28) / .44)), e = t * t * (3 - 2 * t), pos = k + e, full = H - C * (P.length - 1);
    let y = 0, now = Math.round(pos);
    strips.forEach((x, i) => {
      const o = Math.max(0, 1 - Math.abs(i - pos)), h = C + o * (full - C), { img: m, size } = x.p, person = full - foot;
      x.s.style.height = h + 1 + "px"; x.s.style.transform = `translateY(${y}px)`; y += h;
      const G = Math.min(person * size, small ? VW * .62 * size / .5 : VW * .36), g = mix(Math.min(C * 2.5, VW * .3), G, o) / 620;
      const eye = mix(C / 2, Math.min(person * .43, m.y * G / 620 - 1), o);
      x.img.style.transform = `translate(${VW / 2 - m.x * g}px,${eye - m.y * g}px) scale(${g})`;
      // on a wide screen the first name leaves room for the headline beside it
      const room = !i && !small ? claimW : 0, f = Math.min((VW * .94 - room) / wide[i], person * (small ? .9 : .98) / 100) * mix(.6, 1, o), side = lang === "ar" ? -1 : 1;
      const shift = room ? side * Math.max(0, room + VW * .02 + wide[i] * f / 2 - VW / 2) : 0;
      x.word.style.transform = `translate(${shift - wide[i] * f / 2}px,${person * (small ? .33 : .44) - 50 * f}px) scale(${f})`; x.word.style.opacity = o < .15 ? 0 : .96; x.info.style.opacity = Math.max(0, (o - .8) * 5);
    });
    if (now !== on) { on = now; strips.forEach((x, i) => x.s.classList.toggle("on", i === on)); document.querySelector("meta[name=theme-color]").content = P[on].bg; }
    $("claim").style.opacity = small ? 1 : Math.max(0, 1 - at * 5);
  }

  /* ---------- through the lens ---------- */
  const view = $("view"), lens = $("lens"), ns = { w: 0, h: 0 };
  let tint = P[0];
  function rims() {
    const w = ns.w = view.clientWidth, h = ns.h = view.clientHeight, cx = w / 2, lw = Math.min(w * .43, h * .92), lh = Math.min(h * .74, lw * .86), gap = lw * .07, y0 = (h - lh) / 2;
    const one = s => { const a = cx + s * gap, b = cx + s * (gap + lw), m = (a + b) / 2; return `M${a} ${y0 + lh * .2}Q${a + s * lw * .03} ${y0} ${m - s * lw * .1} ${y0}L${b - s * lw * .1} ${y0 - lh * .04}Q${b + s * lw * .03} ${y0} ${b - s * lw * .01} ${y0 + lh * .3}Q${b - s * lw * .06} ${y0 + lh} ${m + s * lw * .02} ${y0 + lh}Q${a + s * lw * .04} ${y0 + lh} ${a} ${y0 + lh * .2}Z`; };
    const both = one(-1) + one(1);
    $("hole").setAttribute("d", both);
    $("rim").setAttribute("d", both + `M${cx - gap} ${y0 + lh * .2}Q${cx} ${y0 + lh * .08} ${cx + gap} ${y0 + lh * .2}M${cx - gap - lw} ${y0 + lh * .12}L${-60} ${y0 + lh * .05}M${cx + gap + lw} ${y0 + lh * .12}L${w + 60} ${y0 + lh * .05}`);
    $("rim").setAttribute("stroke-width", Math.max(16, lw * .075));
  }
  function wear() {
    const run = lens.offsetHeight - lens.firstElementChild.offsetHeight, t = Math.min(1, Math.max(0, (scrollY - lens.offsetTop + innerHeight * .25) / (run * .75))), e = 1 - (1 - t) ** 3;
    const d = `translate(0 ${(-1.25 * (1 - e) * ns.h).toFixed(1)})`;
    $("hole").setAttribute("transform", d); $("rim").setAttribute("transform", d);
    // Safari repaints a clip-path only when the clipped element itself changes
    $("seen").style.opacity = t > .999 ? 1 : .999;
  }
  function setTint(p) {
    tint = p; const l = p.lens.match(/\w\w/g).map(x => parseInt(x, 16)), hi = Math.max(...l), c = l.map(v => Math.round(255 * Math.min(1, Math.sqrt(p.pass) * (.55 + .45 * v / hi) * (v / hi) ** .35)));
    $("seen").style.setProperty("--tint", `rgb(${c})`); $("rim").style.stroke = p.frame;
    [...$("tints").children].forEach((b, i) => b.setAttribute("aria-pressed", P[i] === p));
  }
  P.forEach(p => { const b = el("button", "", nm(p)); b.type = "button"; b.style.setProperty("--tint", p.lens); b.style.setProperty("--frame", p.frame); b.onclick = () => setTint(p); $("tints").append(b); });

  /* ---------- order ---------- */
  const MAX = S.ladder.length; let bag = [];
  const face = (p, px) => { const i = el("img"); Object.assign(i, { src: `images/${p.id}.webp`, width: p.img.w, height: p.img.h, alt: "", loading: "lazy" }); const k = px / 620; i.style.transform = `scale(${k}) translate(${-p.img.x}px,${-p.img.y}px)`; return i; };
  const tiles = P.map(p => {
    const b = el("button", "pick"); b.type = "button"; b.style.setProperty("--b", p.bg); b.style.setProperty("--i", p.ink);
    const n = el("span"); b.append(face(p, 200), el("b", "", nm(p)), n); b.onclick = () => add(p.id); $("picks").append(b); return { p, b, n };
  });
  function fit() { tiles.forEach(({ p, b }) => { const k = b.clientWidth * .5 / 620; b.firstChild.style.transform = `scale(${k}) translate(${-p.img.x}px,${-p.img.y}px)`; }); }
  function add(id) { if (bag.length >= MAX) return; bag.push(id); render(); track("AddToCart", S.ladder[0], [id]); }
  function city() { return S.cities.find(c => c.id === $("city").value); }
  function total() { return O.pairsPrice(bag.length) + (O.shipping(bag.length, city()) || 0); }
  const count = n => lang === "ar" ? n + " " + T.pairs : n + " " + (n > 1 ? T.pairs : T.pair);
  function render() {
    const n = bag.length, c = city(), last = P.find(p => p.id === bag[n - 1]) || P[0];
    $("commande").style.setProperty("--bg", last.bg); $("commande").style.setProperty("--on", last.ink);
    tiles.forEach(({ p, b, n: s }) => { const q = bag.filter(x => x === p.id).length; s.textContent = q || "+"; b.setAttribute("aria-label", `${T.add} ${nm(p)}${q ? ", " + q : ""}`); b.setAttribute("aria-disabled", n >= MAX); });
    $("lines").replaceChildren(...(n ? bag.map((id, i) => {
      const p = P.find(x => x.id === id), li = el("li"), sw = el("span", "sw"), x = el("button", "", "×"); sw.style.setProperty("--b", p.bg); sw.append(face(p, 54));
      x.type = "button"; x.setAttribute("aria-label", fill(T.remove, { n: nm(p) })); x.onclick = () => { bag.splice(i, 1); render(); };
      li.append(sw, el("span", "", nm(p)), x); return li;
    }) : [el("li", "none", T.choose)]));
    $("nudge").textContent = !n ? "" : n >= MAX ? T.full : fill(n + 1 === S.freeFrom ? T.more : T.more2, { n: S.ladder[n] - S.ladder[n - 1] });
    const sh = O.shipping(n, c);
    $("sPairs").textContent = O.pairsPrice(n) + " " + W; $("sShip").textContent = n >= S.freeFrom ? T.free : sh == null ? T.pickCity : sh + " " + W;
    $("sTotal").textContent = total(); $("slipCity").textContent = c ? fill(T.hours, { h: "\u2066" + c.h + "\u2069" }) : "";
    $("barT").textContent = fill(T.bar, { n: count(n), t: total() }); if (n) $("formErr").textContent = "";
    bars();
  }
  const first = el("option", "", T.pickCity); first.value = ""; $("city").append(first, ...S.cities.map(c => { const o = el("option", "", cityName(c)); o.value = c.id; return o; }));
  $("send").textContent = T.send; $("barB").textContent = T.order;

  const checks = { name: v => v.trim().length > 1 ? "" : T.eName, phone: v => O.phone(v) ? "" : T.ePhone, city: v => v ? "" : T.eCity, addr: v => v.trim().length > 3 ? "" : T.eAddr };
  const check = id => { const m = checks[id]($(id).value); $("e-" + id).textContent = m; m ? $(id).setAttribute("aria-invalid", "true") : $(id).removeAttribute("aria-invalid"); return !m; };
  let begun = false;
  Object.keys(checks).forEach(id => {
    $(id).addEventListener("blur", () => { if ($(id).value) check(id); });
    $(id).addEventListener("input", () => { if ($(id).hasAttribute("aria-invalid")) check(id); if (!begun) { begun = true; track("InitiateCheckout", total(), bag); } });
  });
  $("city").addEventListener("change", render);

  $("form").addEventListener("submit", async ev => {
    ev.preventDefault(); const btn = $("send"); if (btn.getAttribute("aria-busy") === "true") return;
    const bad = Object.keys(checks).filter(id => !check(id));
    $("formErr").textContent = bag.length ? "" : T.ePair;
    if (bad.length) return $(bad[0]).focus();
    if (!bag.length) return $("picks").firstChild.focus();
    const c = city(), o = { id: "GH-" + Date.now().toString(36).slice(-6).toUpperCase(), at: new Date().toISOString(), name: $("name").value.trim().slice(0, 80), phone: O.phone($("phone").value), city: c.fr, address: $("addr").value.trim().slice(0, 200), items: [...bag], pairs: O.pairsPrice(bag.length), shipping: O.shipping(bag.length, c), total: total(), source: src, lang, status: "new" };
    btn.setAttribute("aria-busy", "true"); btn.textContent = T.sending;
    try { await O.send(o); } catch { $("formErr").textContent = T.fail; return; } finally { btn.removeAttribute("aria-busy"); btn.textContent = T.send; }
    track("Purchase", o.total, o.items);
    $("dId").textContent = o.id; $("dH").textContent = fill(T.thanks, { n: o.name.split(/\s+/)[0] }); $("dTotal").textContent = o.total;
    const msg = fill(T.wa, { id: o.id, items: o.items.map(i => nm(P.find(p => p.id === i))).join(lang === "ar" ? "، " : ", "), t: o.total, name: o.name, city: cityName(c) });
    $("dWa").href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`; $("dSeller").hidden = !!S.ordersEndpoint;
    $("form").hidden = true; $("done").hidden = false; $("done").focus({ preventScroll: true }); $("done").scrollIntoView({ block: "center" });
  });
  $("again").onclick = () => { bag = []; $("done").hidden = true; $("form").hidden = false; render(); $("commande").scrollIntoView(); };

  function bars() { const r = $("commande").getBoundingClientRect(); $("bar").hidden = !bag.length || (r.top < innerHeight * .8 && r.bottom > 0); }

  /* ---------- go ---------- */
  let queued = false;
  const frame = () => { queued = false; draw(); wear(); bars(); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  const resize = () => { measure(); rims(); fit(); frame(); };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", resize);
  setTint(P[0]); render(); resize(); document.fonts.ready.then(resize); track("ViewContent", S.ladder[0], P.map(p => p.id));
})();
