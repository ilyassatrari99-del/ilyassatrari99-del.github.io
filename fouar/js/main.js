/* Bucket, opening hours, booking and the WhatsApp message. */
(function () {
  const H = window.HAMMAM, $ = document.getElementById.bind(document), all = s => [...document.querySelectorAll(s)];
  const FR = {}; all("[data-t]").forEach(e => FR[e.dataset.t] = e.textContent);
  let L = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "fr";
  const T = (fr, en) => L === "fr" ? fr : en, loc = () => T("fr-FR", "en-GB");
  const S = { items: new Set(["savon", "clay"]), who: "f", n: 1, day: 0, time: null };
  const dur = m => m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : "");
  const hm = h => { const a = Math.floor(h), b = Math.round((h - a) * 60); return L === "fr" ? a + " h" + (b ? " " + String(b).padStart(2, "0") : "") : a + ":" + String(b).padStart(2, "0"); };
  const money = n => n.toLocaleString(loc()).replace(/\u202f/g, "\u00a0") + "\u00a0" + H.currency;
  const picked = () => H.care.filter(c => S.items.has(c.id)), mins = () => picked().reduce((a, c) => a + c.min, 0), each = () => picked().reduce((a, c) => a + c.price, 0);
  const cost = () => each() * S.n + (S.who === "p" ? H.privateRoom.price : 0);

  // The hammam's own clock, whatever the visitor's time zone
  const clock = () => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: H.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map(x => [x.type, x.value])); return { d: new Date(Date.UTC(+p.year, p.month - 1, +p.day, 12)), h: +p.hour + p.minute / 60 }; };
  const date = i => new Date(+clock().d + i * 864e5), fmt = (d, o) => new Intl.DateTimeFormat(loc(), { timeZone: "UTC", ...o }).format(d);
  const who = k => ({ f: T("Femmes", "Women"), h: T("Hommes", "Men"), p: T("Hammam privé", "Private hammam") })[k];

  /* bucket */
  const list = $("list"), inside = $("in");
  H.care.forEach(c => {
    const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.dataset.id = c.id;
    const src = `images/${c.id}.webp`; b.innerHTML = `<span class="pic"><img src="${src}" alt="" loading="lazy"></span><span class="txt"><b></b><small></small></span><span class="cost"></span>`;
    b.onclick = () => { if (c.fixed) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); return; } S.items.has(c.id) ? S.items.delete(c.id) : S.items.add(c.id); bucket(); booking(); };
    li.append(b); list.append(li);
    const im = new Image(); im.src = src; im.loading = "lazy"; im.alt = ""; im.dataset.id = c.id; im.style.cssText = `--x:${c.x}%;--w:${c.w * 1.12}%;--up:${c.up * 1.12}cqw;--r:${c.r}deg;z-index:${c.z}`; inside.append(im);
  });
  H.sets.forEach(s => { const b = document.createElement("button"); b.type = "button"; b.onclick = () => { S.items = new Set(["savon", ...s.items]); bucket(); booking(); }; $("sets").append(b); });
  const same = s => S.items.size === s.items.length + 1 && s.items.every(i => S.items.has(i));
  function bucket() {
    H.care.forEach((c, i) => { const b = list.children[i].firstChild, on = S.items.has(c.id); b.setAttribute("aria-pressed", on); if (c.fixed) b.setAttribute("aria-disabled", "true");
      b.querySelector("b").textContent = c[L][0]; b.querySelector("small").textContent = c[L][1]; b.querySelector(".cost").innerHTML = `${c.price} ${H.currency}<i>${c.min ? c.min + " min" : T("à emporter", "take home")}</i>`; });
    let k = 0; [...inside.children].forEach(e => { const on = S.items.has(e.dataset.id); if (on && !e.classList.contains("on")) e.style.transitionDelay = k++ * 70 + "ms"; if (!on) e.style.transitionDelay = "0ms"; e.classList.toggle("on", on); });
    H.sets.forEach((s, i) => { const b = $("sets").children[i]; b.textContent = s[L]; b.setAttribute("aria-pressed", same(s)); });
    $("min").textContent = dur(mins()); $("sum").textContent = money(each()) + T(" par personne", " per person");
  }

  /* hours */
  const day0 = 8, day1 = 23, pc = h => (h - day0) / (day1 - day0) * 100;
  function week() {
    const c = clock(), dow = c.d.getUTCDay(), order = [1, 2, 3, 4, 5, 6, 0];
    $("week").innerHTML = order.map(d => `<div class="row${d === dow ? " today" : ""}"><span>${fmt(new Date(Date.UTC(2024, 0, 7 + d, 12)), { weekday: "long" })}</span><div>${H.week[d].map(([w, a, b]) => `<i class="${w}" style="left:${pc(a)}%;width:${pc(b) - pc(a)}%"><em class="sr">${who(w)} </em>${hm(a)}<s> – </s><u>${hm(b)}</u></i>`).join("")}${d === dow && c.h > day0 && c.h < day1 ? `<mark style="left:${pc(c.h)}%"></mark>` : ""}</div></div>`).join("");
    const cur = H.week[dow].find(([, a, b]) => c.h >= a && c.h < b); let nx = null; for (let i = 0; i < 8 && !nx; i++) { const s = H.week[(dow + i) % 7].find(([, a]) => i || a > c.h); if (s) nx = [i, s]; }
    $("now").textContent = cur ? T(`En ce moment, c’est l’heure des ${cur[0] === "f" ? "femmes" : "hommes"}, jusqu’à ${hm(cur[2])}.`, `Right now it is ${cur[0] === "f" ? "women" : "men"}’s time, until ${hm(cur[2])}.`)
      : T(`Fermé pour l’instant. On rouvre ${nx[0] ? nx[0] === 1 ? "demain " : fmt(date(nx[0]), { weekday: "long" }) + " " : ""}à ${hm(nx[1][1])} pour les ${nx[1][0] === "f" ? "femmes" : "hommes"}.`, `Closed for now. We open again ${nx[0] ? nx[0] === 1 ? "tomorrow " : "on " + fmt(date(nx[0]), { weekday: "long" }) + " " : ""}at ${hm(nx[1][1])} for ${nx[1][0] === "f" ? "women" : "men"}.`);
    $("addr").textContent = H.address[L];
  }

  /* booking */
  const slots = i => { const c = clock(), d = date(i).getUTCDay(), len = mins() / 60, R = S.who === "p" ? [["p", ...H.privateRoom.open]] : H.week[d].filter(w => w[0] === S.who), o = [];
    R.forEach(([, a, b]) => { for (let t = a; t + len <= b + .001; t += H.slot / 60) if (i || t > c.h + .5) o.push(t); }); return o; };
  const chip = (group, val, html, on, off) => { const l = document.createElement("label"); l.innerHTML = `<input type="radio" name="${group}"${on ? " checked" : ""}${off ? " disabled" : ""}><span>${html}</span>`; l.firstChild.onchange = val; return l; };
  const keep = (box, make) => { const i = [...box.querySelectorAll("input")].indexOf(document.activeElement); box.replaceChildren(...make()); if (i > -1) (box.querySelector("input:checked") || box.querySelectorAll("input")[i] || {}).focus?.({ preventScroll: true }); };
  function booking() {
    const max = S.who === "p" ? H.privateRoom.people : H.maxPeople; S.n = Math.min(S.n, max);
    if (!slots(S.day).length) { for (let i = 0; i < H.daysAhead; i++) if (slots(i).length) { S.day = i; break; } }
    const sl = slots(S.day); if (!sl.includes(S.time)) S.time = null;
    keep($("who"), () => ["f", "h", "p"].map(k => chip("who", () => { S.who = k; booking(); }, who(k), S.who === k)));
    keep($("days"), () => Array.from({ length: H.daysAhead }, (_, i) => chip("day", () => { S.day = i; booking(); }, `<small>${i ? fmt(date(i), { weekday: "short" }) : T("auj.", "today")}</small>${fmt(date(i), { day: "numeric" })}`, S.day === i, !slots(i).length)));
    keep($("times"), () => sl.map(t => chip("time", () => { S.time = t; $("err").textContent = ""; slip(); }, hm(t), S.time === t)));
    $("n").textContent = S.n; $("less").disabled = S.n < 2; $("more").disabled = S.n >= max; slip();
  }
  const when = () => fmt(date(S.day), { weekday: "long", day: "numeric", month: "long" }) + (S.time === null ? "" : T(" à ", " at ") + hm(S.time));
  function slip() {
    const rows = [[T("Pour", "For"), `${who(S.who)}, ${S.n}`], [T("Quand", "When"), when()], [T("Le seau", "Bucket"), picked().map(c => c[L][0]).join(", ")], [T("Durée", "Length"), dur(mins())]];
    if (S.who === "p") rows.push([T("La salle", "Room"), money(H.privateRoom.price)]);
    rows.push(["Total", money(cost())]);
    $("slip").replaceChildren(...rows.map(([a, b]) => { const d = document.createElement("div"), t = document.createElement("dt"), v = document.createElement("dd"); t.textContent = a; v.textContent = b; d.append(t, v); return d; }));
  }
  $("less").onclick = () => { S.n--; booking(); }; $("more").onclick = () => { S.n++; booking(); };
  $("priv").onclick = () => { S.who = "p"; S.n = Math.max(2, S.n); booking(); $("reserver").scrollIntoView(); };
  $("form").onsubmit = e => {
    e.preventDefault(); const name = $("name").value.trim(), err = $("err"); err.textContent = "";
    if (S.time === null) { err.textContent = T("Il manque l’heure.", "Pick a time first."); $("times").querySelector("input")?.focus(); return; }
    if (!name) { err.textContent = T("Il manque votre nom.", "We need a name."); $("name").focus(); return; }
    const m = [T("Bonjour, je voudrais réserver au hammam Fouar.", "Hello, I would like to book at Fouar hammam."), "", `${T("Nom", "Name")} : ${name}`, ...[...$("slip").children].map(d => `${d.children[0].textContent} : ${d.children[1].textContent}`)].join("\n");
    open(`https://wa.me/${H.whatsapp}?text=${encodeURIComponent(m)}`, "_blank", "noopener");
  };
  $("name").oninput = () => $("err").textContent = "";

  /* language, header colour */
  function say() {
    document.documentElement.lang = L; all("[data-t]").forEach(e => e.textContent = L === "fr" ? FR[e.dataset.t] : EN[e.dataset.t]);
    $("lang").textContent = T("English", "Français"); $("lang").lang = T("en", "fr"); $("priv").textContent = T(`Réserver la salle, ${money(H.privateRoom.price)}`, `Book the room, ${money(H.privateRoom.price)}`);
    document.title = T("Fouar, hammam et spa", "Fouar, hammam and spa"); bucket(); week(); booking();
  }
  $("lang").onclick = () => { L = T("en", "fr"); const u = new URL(location); L === "en" ? u.searchParams.set("lang", "en") : u.searchParams.delete("lang"); history.replaceState(null, "", u); say(); };
  const top = $("top"), secs = [["salles", null], ["seau", "dark"], ["heures", "light"], ["prive", "light"], ["reserver", "dark"]].map(([i, t]) => [$(i), t]);
  let wait = 0; const tone = () => { wait = 0; let t = "dark", at = ""; for (const [e, k] of secs) if (e.getBoundingClientRect().top < 40) { t = k || GLASS.tone(); at = e.id; } if (top.dataset.at !== at) top.dataset.at = at; if (top.dataset.tone !== t) top.dataset.tone = t; top.classList.toggle("go", scrollY > $("salles").offsetHeight - innerHeight * .5); };
  addEventListener("scroll", () => { if (!wait) wait = requestAnimationFrame(tone); }, { passive: true });
  say(); tone(); setInterval(week, 6e4);
})();
