/* The round table: dishes placed on it, chairs for each guest, and the booking message. */
const table = [];             // dish ids, in the order they were placed
const MAX = 9;
const dishName = id => DISHES.find(d => d.id === id).name;

$('dishes').innerHTML = DISHES.map(d => `<li><button type="button" data-dish="${d.id}"><img src="images/plat-${d.id}.webp" alt="" width="480" height="480" loading="lazy">${d.name}<br><b hidden></b></button></li>`).join('');
$('time').innerHTML = TIMES.map(t => `<option value="${t}"${t === '20:00' ? ' selected' : ''}>${t.replace(':', ' h ')}</option>`).join('');

/* Where each plate goes: one in the middle, the others around it */
function places(n) {
  if (n === 1) return [[50, 50, 56]];
  if (n <= 4) return Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return [50 + 25 * Math.cos(a), 50 + 25 * Math.sin(a), n === 2 ? 44 : n === 3 ? 39 : 33]; });
  return [[50, 50, 31], ...Array.from({ length: n - 1 }, (_, i) => { const a = i / (n - 1) * 2 * Math.PI - Math.PI / 2; return [50 + 33 * Math.cos(a), 50 + 33 * Math.sin(a), n > 7 ? 24 : 28]; })];
}
function drawTable() {
  const p = places(table.length);
  $('plates').innerHTML = table.map((id, i) => `<button type="button" data-remove="${i}" aria-label="Retirer : ${dishName(id)}" style="--x:${p[i][0]}%;--y:${p[i][1]}%;--s:${p[i][2]}%"><img src="images/plat-${id}.webp" alt="" width="480" height="480"></button>`).join('');
  $('hint').hidden = table.length > 0;
  all('[data-dish]').forEach(b => { const n = table.filter(id => id === b.dataset.dish).length, tag = b.querySelector('b'); tag.hidden = !n; tag.textContent = `${n} sur la table`; b.disabled = table.length >= MAX; });
}
function drawChairs() {
  const n = counters.people.value;
  $('chairs').innerHTML = Array.from({ length: n }, (_, i) => `<i style="--a:${i * 360 / n}deg"></i>`).join('');
}
$('dishes').onclick = e => { const b = e.target.closest('[data-dish]'); if (b && table.length < MAX) { table.push(b.dataset.dish); drawTable(); } };
$('plates').onclick = e => { const b = e.target.closest('[data-remove]'); if (b) { table.splice(+b.dataset.remove, 1); drawTable(); } };
document.addEventListener('count', drawChairs);

/* Date: from today, never on the closing day */
const isClosed = iso => new Date(`${iso}T12:00`).getDay() === CLOSED_DAY;
const today = isoDay(new Date()); let first = addDays(today, 1); if (isClosed(first)) first = addDays(first, 1);
$('day').min = today; $('day').value = first;
function dayProblem() {
  const v = $('day').value;
  const text = !v ? 'Choisissez un jour.' : v < today ? 'Ce jour est déjà passé. Choisissez une autre date.' : isClosed(v) ? 'Le restaurant est fermé le vendredi. Choisissez un autre jour.' : '';
  $('problem').textContent = text; $('problem').hidden = !text; return text;
}
$('day').onchange = dayProblem;

$('book').onsubmit = e => {
  e.preventDefault();
  if (dayProblem()) { $('day').focus(); return; }
  const dishes = DISHES.map(d => [table.filter(id => id === d.id).length, d.name]).filter(([n]) => n);
  openRequest('Votre réservation', [
    `Bonjour ${SITE.name}, je voudrais réserver une table.`, ' ',
    `Jour : ${longDay($('day').value)}`, `Heure : ${$('time').value.replace(':', ' h ')}`, `Personnes : ${counters.people.value}`, `Nom : ${$('cname').value.trim()}`,
    dishes.length && ' ', dishes.length && 'Plats à préparer :', ...dishes.map(([n, name]) => `${n} x ${name}`)
  ]);
};
drawTable(); drawChairs();
