const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pas = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const rgb = c => `rgb(${c.map(v => Math.round(Math.pow(v, .82) * 255)).join(" ")})`;

/* ---------- Contenu tiré de la configuration ---------- */
const etat = { levres: 0, yeux: 0, look: null, occasion: SALON.occasions[0].nom };
const K = [1, 1], coul = { levres: [SALON.levres[0].c, SALON.levres[0].c], yeux: [SALON.yeux[0].c, SALON.yeux[0].c] };
for (const [z, i] of [["levres", 0], ["yeux", 1]]) {
  $("#t-" + z).innerHTML = SALON[z].map((t, n) => `<label title="${t.nom}"><input type="radio" name="${z}" value="${n}" aria-label="${t.nom}" ${n ? "" : "checked"}><span style="--c:${rgb(t.c)}"></span></label>`).join("");
  $("#o-" + z).textContent = SALON[z][0].nom;
  $("#t-" + z).addEventListener("change", e => {
    const n = +e.target.value; etat[z] = n; $("#o-" + z).textContent = SALON[z][n].nom;
    coul[z] = [K[i] > .5 ? coul[z][1] : coul[z][0], SALON[z][n].c]; K[i] = calme ? 1 : 0;
  });
}
$("#occ").innerHTML = SALON.occasions.map(o => `<article><img src="images/${o.img}.webp" alt="${o.alt}" loading="lazy" width="1100" height="1500"><div><h3>${o.nom}</h3><p>${o.texte}</p><a class="btn btn-or" href="#rdv" data-occ="${o.nom}">Choisir</a></div></article>`).join("");
$("#p-occ").innerHTML = SALON.occasions.map((o, i) => `<label><input type="radio" name="occasion" value="${o.nom}" ${i ? "" : "checked"}><span>${o.nom}</span></label>`).join("");

if (SALON.tarifs.length) {
  $("#l-tarifs").innerHTML = SALON.tarifs.map(t => `<li><div><h3>${t.nom}</h3>${t.detail ? `<p>${t.detail}</p>` : ""}</div><strong>${t.des ? "<small>dès</small> " : ""}${t.prix.toLocaleString("fr-FR")} <small>DH</small></strong></li>`).join("");
  $("#tarifs").hidden = false;
}

/* ---------- Rendez-vous ---------- */
const f = $("#f"), iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
f.jour.min = iso(new Date());
const min = t => { const [h, m] = t.split(":"); return h * 60 + +m; };
for (let t = min(SALON.ouverture); t <= min(SALON.dernier); t += SALON.pas) {
  const v = `${t / 60 | 0} h${t % 60 ? " " + String(t % 60).padStart(2, "0") : ""}`; f.heure.add(new Option(v, v));
}
function message() {
  const j = f.jour.value && new Date(f.jour.value + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const l = [`Bonjour Relax Beauty${f.nom.value.trim() ? ", je suis " + f.nom.value.trim() : ""}.`,
    `Je voudrais un rendez-vous maquillage (${f.occasion.value.toLowerCase()})${j ? " le " + j : ""}${f.heure.value ? " à " + f.heure.value : ""}.`];
  if (etat.look) l.push(`Le maquillage que j’aime : lèvres ${etat.look[0].toLowerCase()}, yeux ${etat.look[1].toLowerCase()}.`);
  l.push("Est-ce que c’est possible ?");
  return l.join("\n");
}
const maj = () => { $("#msg").textContent = message(); };
const erreur = (n, t) => { $("#e-" + n).textContent = t; f[n].toggleAttribute("aria-invalid", false); if (t) f[n].setAttribute("aria-invalid", "true"); else f[n].removeAttribute("aria-invalid"); };
function verifie(n) {
  const v = f[n].value.trim();
  const t = n === "jour" ? (!v ? "Choisissez un jour." : v < f.jour.min ? "Ce jour est passé." : "") : n === "heure" ? (v ? "" : "Choisissez une heure.") : (v ? "" : "Écrivez votre prénom.");
  erreur(n, t); return !t;
}
f.addEventListener("input", e => { f.jour.classList.toggle("plein", !!f.jour.value); if (f[e.target.name] && e.target.getAttribute("aria-invalid")) verifie(e.target.name); maj(); });
f.addEventListener("submit", e => {
  e.preventDefault();
  const faux = ["jour", "heure", "nom"].filter(n => !verifie(n));
  if (faux.length) return f[faux[0]].focus();
  open(`https://wa.me/${SALON.whatsapp}?text=${encodeURIComponent(message())}`, "_blank", "noopener");
});
const versRdv = () => $("#rdv").scrollIntoView();
$("#garder").addEventListener("click", () => {
  const a = SALON.levres[etat.levres], b = SALON.yeux[etat.yeux]; etat.look = [a.nom, b.nom];
  $("#l1").style.background = rgb(a.c); $("#l2").style.background = rgb(b.c);
  $("#look-t").textContent = `Lèvres ${a.nom.toLowerCase()}, yeux ${b.nom.toLowerCase()}`; $("#look").hidden = false; maj(); versRdv();
});
$("#look-x").addEventListener("click", () => { etat.look = null; $("#look").hidden = true; maj(); });
$("#occ").addEventListener("click", e => { const o = e.target.closest("[data-occ]"); if (!o) return; f.occasion.value = o.dataset.occ; maj(); });
maj();

/* ---------- Défilement et lumière ---------- */
const hero = $(".hero"), vis = $(".visage"), top_ = $(".top"), etapes = $$("[data-e]", vis);
const avance = s => { const r = s.getBoundingClientRect(); return lim(-r.top / (r.height - $(".pin", s).offsetHeight)); };
const visible = s => { const r = s.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
const montre = (el, o, dy = 0) => { el.style.opacity = o; el.style.visibility = o > .02 ? "visible" : "hidden"; el.style.transform = dy ? `translateY(${dy}px)` : ""; };
const vise = [0, 0], doigt = [0, 0];
addEventListener("pointermove", e => { vise[0] = e.clientX / innerWidth * 2 - 1; vise[1] = e.clientY / innerHeight * 2 - 1; }, { passive: true });
addEventListener("deviceorientation", e => { if (e.gamma != null) { vise[0] = lim(e.gamma / 28, -1, 1); vise[1] = lim((e.beta - 45) / 28, -1, 1); } });

let H, X;
const bandes = [[-.1, .10], [.15, .30], [.35, .54], [.59, .76], [.83, 2]];
/* Caméras du visage : x, y du point visé (image 0.8 x 1), hauteur visible, position du point à l'écran */
function camera(p, port, ratio) {
  const large = Math.max(1.02, .69 / ratio), fx = port ? .5 : .70;
  const C = port
    ? [[0, .375, .50, large, .5, .5 / large], [.17, .375, .50, large * .97, .5, .5 / large], [.36, .495, .452, .33 / ratio, .5, .40], [.52, .495, .452, .30 / ratio, .5, .40], [.61, .328, .70, .33 / ratio, .5, .42], [.74, .328, .70, .30 / ratio, .5, .42], [.84, .375, .50, Math.max(1.5, .69 / ratio), .5, .335], [1, .375, .50, Math.max(1.5, .69 / ratio), .5, .335]]
    : [[0, .40, .46, .92, fx, .5], [.17, .40, .46, .86, fx, .5], [.36, .43, .455, .50, fx, .5], [.52, .43, .455, .46, fx, .5], [.61, .33, .70, .50, fx, .5], [.74, .33, .70, .46, fx, .5], [.84, .40, .46, .88, fx, .5], [1, .40, .46, .88, fx, .5]];
  let i = 0; while (i < C.length - 2 && p > C[i + 1][0]) i++;
  const t = pas(C[i][0], C[i + 1][0], p); return C[i].map((v, k) => mix(v, C[i + 1][k], t));
}
function image(t) {
  doigt[0] += (vise[0] - doigt[0]) * .06; doigt[1] += (vise[1] - doigt[1]) * .06;
  const s = t / 1000, sway = calme ? 0 : Math.sin(s * .5) * .35, y = scrollY;
  document.documentElement.style.setProperty("--foil", (-y * .12).toFixed(1) + "px");
  const r = $("#rdv").getBoundingClientRect(); top_.classList.toggle("on", y > innerHeight * 2.2); top_.classList.toggle("off", r.top < 70 && r.bottom > 70);
  if (visible(hero)) {
    const p = avance(hero), P = pas(.10, .62, p), w = hero.clientWidth, h = $(".pin", hero).clientHeight, sv = innerHeight, port = w < h;
    const s0 = Math.min(w * .60 / 300, sv * .50 / 500), s1 = port ? Math.min(w / 330, (h * .43 - 62) / 262) : h / 640;
    const k = pas(.18, .85, p), z = mix(s0, s1, k);
    if (H && H.pret) H.draw({ V: [mix(150, port ? 178 : 190, k), mix(250, port ? 275 : 300, k), z * H.dpr], F: [mix(.5, port ? .5 : .68, k), mix(port ? .40 : .37, port ? .43 : .54, k)], P, T: s, L: doigt[0] * .10 + sway * .10 + y * .00035 + (calme ? 0 : Math.max(0, 1 - s * .7) * .9) });
    const a = 1 - pas(.08, .24, p); montre($(".hero-a"), a, -40 * (1 - a));
    const b = pas(.60, .76, p); montre($(".hero-b"), b, 30 * (1 - b));
  }
  if (visible(vis)) {
    const p = avance(vis), w = vis.clientWidth, h = $(".pin", vis).clientHeight, port = w < h;
    for (const i of [0, 1]) K[i] = Math.min(1, K[i] + .022);
    if (X && X.pret) {
      const c = camera(p, port, w / h);
      X.draw({ V: [c[1], c[2], h / c[3] * X.dpr], F: [c[4], c[5]], O: [doigt[0] + sway, doigt[1]], T: s, K,
        Z: [lim((p - .13) / .14), lim((p - .37) / .13), lim((p - .60) / .12), port ? mix(.82, 1, pas(.76, .86, p)) : 0],
        LA: coul.levres[0], LB: coul.levres[1], YA: coul.yeux[0], YB: coul.yeux[1] });
    }
    etapes.forEach((e, i) => { const [a, b] = bandes[i], o = pas(a, a + .035, p) * (1 - pas(b - .03, b, p)); montre(e, o, calme ? 0 : (p < (a + b) / 2 ? 24 : -24) * (1 - o)); });
  }
}
let av = 0, lent = 0, n = 0;
function boucle(t) {
  if (!document.hidden) { image(t); const d = t - av; av = t;
    if (n++ > 40 && d < 400) { lent = lent * .95 + d * .05; if (lent > 30) { let x = 0; for (const g of [H, X]) if (g && g.slower()) x = 1; lent = 0; n = x ? 0 : -1e6; } } }
  requestAnimationFrame(boucle);
}
function monte(id, fs, tex) {
  try { const g = scene($(id), fs, tex); if (!g) return null;
    g.load.then(() => { g.pret = true; $(id).parentElement.classList.add("gl"); }).catch(() => {}); return g;
  } catch (e) { console.error(e); return null; }
}
H = monte("#c-hero", FS_HERO, { A: "images/embleme.webp", B: "images/profil.webp" });
const pretVisage = () => { X = X || monte("#c-visage", FS_VISAGE, { A: "images/visage.webp", B: "images/m-couleurs.webp", C: "images/m-lumiere.webp" }); };
if (document.readyState === "complete") pretVisage(); else addEventListener("load", pretVisage);
requestAnimationFrame(boucle);
