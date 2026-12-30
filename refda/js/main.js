(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "fr", en = lang === "en", T = (f, e) => en ? e : f;
  if (en) {
    document.documentElement.lang = "en"; document.title = "Refda, gym";
    $$("[data-t]").forEach(e => { if (EN[e.dataset.t]) e.innerHTML = EN[e.dataset.t]; });
    $("#s1 img").alt = "An athlete standing behind a barbell on the floor";
    [["r1", "Rows of dumbbells on their racks"], ["r2", "A boxer facing a red heavy bag"], ["r3", "A woman in a hijab at the cable machine, in a bright room"], ["r4", "A man doing push-ups on two yellow kettlebells"]].forEach(([c, t]) => { $("." + c + " img").alt = t; });
    $("#filters").setAttribute("aria-label", "Filter classes");
  }
  const L = $("#lang"); L.textContent = en ? "Français" : "English"; L.lang = en ? "fr" : "en"; L.setAttribute("aria-label", en ? "Lire cette page en français" : "Read this page in English");
  L.onclick = () => { location.search = en ? "" : "?lang=en"; };
  $("#addr").textContent = GYM.address[lang];

  // ---- time at the gym, whatever the visitor's clock says
  const parts = d => { const o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: GYM.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).forEach(p => { o[p.type] = p.value; }); return o; };
  const n = parts(new Date()), today = new Date(Date.UTC(+n.year, n.month - 1, +n.day)), mins = +n.hour * 60 + +n.minute;
  const hour = h => en ? (h % 12 || 12) + (h < 12 ? " am" : " pm") : h + " h";
  const [o, c] = GYM.hours[today.getUTCDay()], open = mins >= o * 60 && mins < c * 60;
  const nx = mins < o * 60 ? o : GYM.hours[(today.getUTCDay() + 1) % 7][0];
  $("#status").textContent = open ? T("Ouvert jusqu’à ", "Open until ") + hour(c) : T("Fermé, ouvre à ", "Closed, opens at ") + hour(nx);

  // ---- plates
  let months = 1, pick = null, who = "";
  const plate = id => GYM.plates.find(p => p.id === id), money = v => Math.round(v).toLocaleString(en ? "en-GB" : "fr-FR");
  const full = () => GYM.base.price + BAR.order.reduce((t, id) => t + plate(id).price, 0);
  const term = () => GYM.terms.find(t => t.months === months);
  $("#plates").innerHTML = `<li class="fixed"><i class="dot base"></i><span><b>${GYM.base[lang]}</b></span><em>${GYM.base.price}</em></li>` +
    GYM.plates.map(p => `<li><label><input type="checkbox" value="${p.id}"><i class="dot ${p.id}"></i><span><b>${p[lang][0]}</b><small>${p[lang][1]}</small></span><em>+${p.price}</em></label></li>`).join("");
  $("#plates").addEventListener("change", e => { BAR.set(e.target.value, e.target.checked); refresh(); });

  // ---- the coming seven days
  const fmt = (d, opt) => new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", { timeZone: "UTC", ...opt }).format(d);
  const week = [...Array(7)].map((_, i) => {
    const d = new Date(today.getTime() + i * 864e5), w = d.getUTCDay();
    return { d, list: GYM.classes.map((k, x) => ({ ...k, key: i + "-" + x, d })).filter(k => k.days.includes(w) && !(i === 0 && +k.at.slice(0, 2) * 60 + +k.at.slice(3) <= mins)).sort((a, b) => a.at < b.at ? -1 : 1) };
  });
  let day = week.findIndex(w => w.list.length);
  const clock = t => en ? t : t.replace(":", " h ").replace(" h 00", " h");
  const dayName = (d, long) => fmt(d, { weekday: long ? "long" : "short" }).replace(".", "");
  $("#days").innerHTML = week.map((w, i) => `<button type="button" data-i="${i}" aria-pressed="${i === day}"><span>${dayName(w.d)}</span><b>${w.d.getUTCDate()}</b></button>`).join("");
  $("#grid").innerHTML = week.map((w, i) => `<div class="day${i === day ? " on" : ""}" data-i="${i}"><h3>${i === 0 ? T("Aujourd’hui", "Today") : dayName(w.d, true)} <span>${w.d.getUTCDate()}</span></h3>` +
    w.list.map(k => `<button type="button" class="class ${k.plate}" data-key="${k.key}" data-who="${k.who}" data-plate="${k.plate}" aria-pressed="false"><span class="at">${clock(k.at)}</span><b>${k[lang]}</b><small>${k.coach}, ${k.min} min${k.who === "women" ? `<br>${T("Femmes uniquement", "Women only")}` : ""}</small></button>`).join("") +
    `<p class="none" hidden></p></div>`).join("");
  $("#days").onclick = e => { const b = e.target.closest("button"); if (!b) return; day = +b.dataset.i; $$("#days button").forEach(x => x.setAttribute("aria-pressed", x === b)); $$(".day").forEach((x, i) => x.classList.toggle("on", i === day)); };
  $("#filters").onclick = e => { const b = e.target.closest("button"); if (!b) return; who = b.dataset.who; $$("#filters button").forEach(x => x.setAttribute("aria-pressed", x === b)); filter();
    if (!$(`.day[data-i="${day}"] .class:not([hidden])`)) { const i = $$(".day").findIndex(x => x.querySelector(".class:not([hidden])")); if (i >= 0) $$("#days button")[i].click(); } };
  function filter() {
    $$(".day").forEach((x, i) => {
      let k = 0; x.querySelectorAll(".class").forEach(b => { b.hidden = !!who && b.dataset.who !== who; if (!b.hidden) k++; });
      const q = x.querySelector(".none"); q.hidden = k > 0; q.textContent = who ? T("Rien ce jour-là", "Nothing that day") : T("Plus de cours aujourd’hui", "No more classes today");
      $$("#days button")[i].classList.toggle("empty", !k);
    });
  }
  $("#grid").onclick = e => {
    const b = e.target.closest(".class"); if (!b) return; const same = pick && pick.key === b.dataset.key;
    pick = same ? null : week.flatMap(w => w.list).find(k => k.key === b.dataset.key);
    $$(".class").forEach(x => x.setAttribute("aria-pressed", !!pick && x.dataset.key === pick.key)); refresh();
  };

  // ---- the bar shown beside the form uses the same cut-outs
  const box = $("#mybar .barbox");
  GYM.plates.forEach(p => { const i = new Image(); i.alt = ""; i.loading = "lazy"; i.dataset.id = p.id; i.src = `images/plate3-${p.id}.webp`; box.append(i); });

  // ---- commitment
  $("#terms").innerHTML = GYM.terms.map(t => `<label><input type="radio" name="term" value="${t.months}"${t.months === months ? " checked" : ""}><span>${t[lang]}${t.off ? `<small>−${t.off * 100} %</small>` : ""}</span></label>`).join("");
  $("#terms").addEventListener("change", e => { months = +e.target.value; refresh(); });

  const when = k => `${dayName(k.d, true)} ${fmt(k.d, { day: "numeric", month: "long" })}, ${clock(k.at)}`;
  const esc = document.createElement("span");
  function refresh() {
    const f = full(), t = term(), v = f * (1 - t.off);
    $("#total").textContent = money(f); BAR.price(money(f));
    $("#mine").innerHTML = `${[GYM.base[lang], ...BAR.order.map(id => plate(id)[lang][0])].join(", ")}.<br><b>${money(v)} ${T("DH par mois", "DH a month")}</b>${t.off ? ` <s>${money(f)}</s>` : ""} <a href="#barre">${T("Changer", "Change")}</a>`;
    $("#pick").innerHTML = pick ? `<b>${pick[lang]}</b><br>${when(pick)}, ${T("avec", "with")} ${pick.coach}. <a href="#planning">${T("Changer", "Change")}</a>` : `${T("Pas encore choisie.", "Not chosen yet.")} <a href="#planning">${T("Voir le planning", "See the timetable")}</a>`;
    $("#go").hidden = !pick; if (pick) $("#go span").innerHTML = `<b>${pick[lang]}</b>, ${when(pick)}`;
    $$(".class").forEach(b => b.classList.toggle("mine", BAR.order.includes(b.dataset.plate)));
    box.querySelectorAll("[data-id]").forEach(i => { const j = BAR.order.indexOf(i.dataset.id); i.style.setProperty("--j", j < 0 ? 7 : j + 1); i.style.opacity = j < 0 ? 0 : 1; i.style.zIndex = j + 2; });
    $("#mybar").setAttribute("aria-label", T("Ta barre avec ", "Your bar with ") + (BAR.order.length ? BAR.order.map(id => plate(id)[lang][0]).join(", ") : T("un disque", "one plate")));
  }
  filter(); refresh();

  $("#form").onsubmit = e => {
    e.preventDefault(); const name = $("#name").value.trim(), err = $("#err");
    if (!pick) { err.textContent = T("Choisis d’abord un cours dans le planning.", "Pick a class in the timetable first."); return; }
    if (!name) { err.textContent = T("Écris ton prénom, pour qu’on sache qui accueillir.", "Add your first name, so we know who to welcome."); $("#name").focus(); return; }
    err.textContent = ""; const t = term(), f = full() * (1 - t.off), opts = [GYM.base[lang], ...BAR.order.map(id => plate(id)[lang][0])].join(", ");
    const msg = en
      ? `Hello Refda, I'm ${name}.\nI'd like a free first session: ${pick.en}, ${when(pick)}, with ${pick.coach}.\nThe membership I have in mind: ${opts}, ${t.en}, ${money(f)} DH a month.`
      : `Bonjour Refda, c'est ${name}.\nJe voudrais une première séance offerte : ${pick.fr}, ${when(pick)}, avec ${pick.coach}.\nL'abonnement qui m'intéresse : ${opts}, ${t.fr}, ${money(f)} DH par mois.`;
    window.open(`https://wa.me/${GYM.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };
})();
