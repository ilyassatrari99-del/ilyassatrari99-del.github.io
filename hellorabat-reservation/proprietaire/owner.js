(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const DAYS = 14;
  let start = Store.today, timer;
  const fmt = (n, o) => new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", ...o }).format(Store.date(n));
  const name = a => a.name[0];
  const LABEL = { free: "libre", booked: "réservé", request: "réservé par une demande acceptée", closed: "fermé" };
  const say = text => { $("#say").textContent = text; clearTimeout(timer); timer = setTimeout(() => { $("#say").textContent = ""; }, 4500); };
  const FAIL = "Votre navigateur bloque l’enregistrement. Le changement sera perdu en quittant la page.";

  function grid(focus) {
    const days = Array.from({ length: DAYS }, (_, i) => start + i);
    $("#prev").disabled = start <= Store.today;
    $("#grid").innerHTML = `<thead><tr><td></td>${days.map(n => { const w = Store.date(n).getUTCDay(); return `<th scope="col" class="${w === 0 || w === 6 ? "we" : ""}">${fmt(n, { weekday: "short" })}<br>${fmt(n, { day: "numeric", month: "short" })}</th>`; }).join("")}</tr></thead><tbody>${CONFIG.apartments.map(a =>
      `<tr style="--c:${a.color}"><th scope="row"><b>${name(a)}</b><label><input type="number" inputmode="numeric" min="50" max="20000" step="10" value="${Store.price(a.id)}" data-price="${a.id}" aria-label="Prix d’une nuit, ${name(a)}">DH</label></th>${days.map(n => {
        const s = Store.night(a.id, n);
        return `<td><button type="button" class="${s}" data-apt="${a.id}" data-n="${n}" aria-label="${name(a)}, ${fmt(n, { day: "numeric", month: "long" })}, ${LABEL[s]}"></button></td>`;
      }).join("")}</tr>`).join("")}</tbody>`;
    if (focus) $(`[data-apt="${focus[0]}"][data-n="${focus[1]}"]`)?.focus();
  }
  function requests() {
    const box = $("#requests"); box.replaceChildren();
    if (!Store.requests.length) {
      const p = document.createElement("p"); p.className = "empty"; p.textContent = "Aucune demande. Faites-en une depuis le site, elle arrivera ici."; box.append(p); return;
    }
    for (const r of Store.requests) {
      const a = Store.apt(r.apt); if (!a && r.apt) continue;
      const el = document.createElement("article"), info = document.createElement("div"), acts = document.createElement("div");
      el.className = `req ${r.status}`; acts.className = "acts";
      /* Visitor text goes in as text only, never as HTML */
      const add = (tag, text) => { const x = document.createElement(tag); x.textContent = text; info.append(x); };
      add("b", a ? `${r.name}, ${name(a)}` : `${r.name}, message`);
      if (a) add("p", `Du ${fmt(r.from, { day: "numeric", month: "long" })} au ${fmt(r.to, { day: "numeric", month: "long" })}, ${r.guests} pers., ${r.total} DH`);
      add("p", r.phone); if (r.note) add("p", r.note);
      if (r.status === "new") {
        for (const [status, text, cls] of a ? [["accepted", "Accepter", "btn"], ["refused", "Refuser", "btn no"]] : [["done", "Marquer comme lu", "btn no"]]) {
          const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = text;
          b.onclick = () => {
            const free = status !== "accepted" || Store.isFree(r.apt, r.from, r.to), saved = Store.answer(r.key, status);
            say(!free ? "Ces nuits ne sont plus libres. Rouvrez-les ou refusez la demande." : !saved ? FAIL : status === "accepted" ? `Accepté. ${name(a)} n’est plus proposé à ces dates.` : status === "done" ? "Message lu." : "Demande refusée.");
            requests(); grid();
          };
          acts.append(b);
        }
      } else acts.textContent = { accepted: "Acceptée", refused: "Refusée", done: "Lu" }[r.status];
      el.append(info, acts); box.append(el);
    }
  }
  $("#grid").onclick = e => {
    const b = e.target.closest("[data-n]"); if (!b) return;
    const { apt, n } = b.dataset;
    if (Store.night(apt, +n) === "request") return say("Cette nuit vient d’une demande acceptée. Elle reste réservée.");
    say(Store.toggleNight(apt, +n) ? `${name(Store.apt(apt))}, ${fmt(+n, { day: "numeric", month: "long" })} : ${LABEL[Store.night(apt, +n)]}.` : FAIL);
    grid([apt, n]);
  };
  $("#grid").onchange = e => {
    const id = e.target.dataset.price; if (!id) return;
    const v = Math.round(+e.target.value);
    if (!(v >= 50 && v <= 20000)) { e.target.value = Store.price(id); return say("Le prix doit être entre 50 et 20 000 DH."); }
    say(Store.setPrice(id, v) ? `${name(Store.apt(id))} : ${v} DH la nuit.` : FAIL);
  };
  $("#prev").onclick = () => { start = Math.max(Store.today, start - DAYS); grid(); };
  $("#next").onclick = () => { start += DAYS; grid(); };
  $("#reset").onclick = () => { say(Store.reset() ? "L’exemple est remis à zéro." : FAIL); requests(); grid(); };
  addEventListener("storage", () => { Store.reload(); requests(); grid(); });
  requests(); grid();
})();
