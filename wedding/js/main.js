/* Floor plan drawn from the number of guests, evening order, and date request. */
const range = $('guestRange');
Object.assign(range, { min: GUESTS.min, max: GUESTS.max, step: GUESTS.step }); range.value = GUESTS.value;
const perTable = () => +document.querySelector('[name=per]:checked').value;
const tableCount = () => Math.ceil(range.value / perTable());

/* Free spots for n tables: the grid gets tighter until every table fits around the dance floor */
function spots(n) {
  const room = { x: 24, y: 24, w: 552, h: 412 }, free = [[185, 0, 230, 100], [195, 150, 210, 150]]; // throne, dance floor
  for (let cell = 100; cell > 14; cell -= 1) {
    const cols = Math.floor(room.w / cell), rows = Math.floor(room.h / cell), dx = room.w / cols, dy = room.h / rows, list = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = room.x + dx * (c + .5), y = room.y + dy * (r + .5), pad = cell * .42;
      if (!free.some(([fx, fy, fw, fh]) => x + pad > fx && x - pad < fx + fw && y + pad > fy && y - pad < fy + fh)) list.push([x, y]);
    }
    if (list.length >= n) return { cell, list: list.sort((a, b) => Math.hypot(a[0] - 300, a[1] - 225) - Math.hypot(b[0] - 300, b[1] - 225)).slice(0, n) };
  }
  return { cell: 14, list: [] };
}
function drawFloor() {
  const n = tableCount(), per = perTable(), { cell, list } = spots(n), r = cell * .25, chair = cell * .065;
  const seats = Array.from({ length: per }, (_, i) => { const a = i / per * 2 * Math.PI; return `<circle cx="${(Math.cos(a) * cell * .36).toFixed(1)}" cy="${(Math.sin(a) * cell * .36).toFixed(1)}" r="${chair.toFixed(1)}"/>`; }).join('');
  $('floor').innerHTML = `<defs><g id="tbl"><g fill="#d58b9a">${seats}</g><circle r="${r}" fill="#fff"/><circle r="${r * .35}" fill="#ffd98a"/></g></defs>
    <rect x="6" y="6" width="588" height="448" rx="26" fill="#5c1424"/>
    <path d="M230 84V52q0-30 30-30h80q30 0 30 30v32z" fill="#ffd98a"/><text x="300" y="62" fill="#3a0612">Les mariés</text>
    <rect x="205" y="160" width="190" height="130" rx="65" fill="#8f1230"/><text x="300" y="230" fill="#fff">Piste</text>
    ${list.map(([x, y], i) => `<g class="t" style="animation-delay:${Math.min(i * 12, 500)}ms" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><use href="#tbl"/></g>`).join('')}`;
  $('floor').setAttribute('aria-label', `Plan de salle : ${n} tables rondes autour de la piste, les mariés au fond`);
  $('guests').textContent = range.value; $('tables').textContent = `${n} tables de ${per}`;
  $('recap').textContent = `Votre demande reprend ${range.value} invités, ${n} tables de ${per} et les moments gardés plus haut.`;
}
range.oninput = drawFloor; all('[name=per]').forEach(r => r.onchange = drawFloor);

$('moments').innerHTML = EVENING.map((m, i) => `<li><label><input type="checkbox" data-moment="${i}" checked><span class="time">${m.time}</span><strong>${m.name}</strong><small>${m.text}</small></label></li>`).join('');

const today = isoDay(new Date()); $('day').min = today;
$('ask').onsubmit = e => {
  e.preventDefault();
  const late = $('day').value < today; $('problem').hidden = !late; $('problem').textContent = late ? 'Cette date est déjà passée. Choisissez une date à venir.' : '';
  if (late) { $('day').focus(); return; }
  openRequest('Votre demande', [`Bonjour ${SITE.name}, votre salle est-elle libre pour notre mariage ?`, ' ', `Date : ${longDay($('day').value)}${$('flexible').checked ? ' (peut bouger de quelques jours)' : ''}`, `Invités : ${range.value}`, `Tables : ${tableCount()} de ${perTable()} personnes`, `Soirée : ${EVENING.filter((_, i) => document.querySelector(`[data-moment="${i}"]`).checked).map(m => m.name).join(', ') || 'à définir'}`, `Nom : ${$('cname').value.trim()}`]);
};
drawFloor();
