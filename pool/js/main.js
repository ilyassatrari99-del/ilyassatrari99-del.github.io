/* The clock of the opening story, the sky of the planner, and the outing request. */
const showHour = h => { const m = Math.floor((h % 1) * 60 + 1e-6); return `${Math.floor(h) % 24}\u00a0h\u00a0${String(m).padStart(2, '0')}`; };
const NIGHT = 19.5;                 // the sun gives way to the moon
onStory = shown => {
  const i = Math.min(Math.floor(shown), STORY_HOURS.length - 2), h = STORY_HOURS[i] + (STORY_HOURS[i + 1] - STORY_HOURS[i]) * (shown - i);
  $('clock').textContent = showHour(Math.round(h * 12) / 12);
  const day = h < NIGHT, p = day ? (h - 8) / (NIGHT - 8) : (h - NIGHT) / (CLOSE + 1 - NIGHT), a = Math.PI * (1 - p);
  $('sun').setAttribute('cx', 150 + 136 * Math.cos(a)); $('sun').setAttribute('cy', 108 - 82 * Math.sin(a));
  $('sun').style.fill = day ? '#ffb224' : '#fff';
};

/* Sky colours by hour, mixed between two neighbours: [hour, top, bottom] */
const SKY = [[9, [190, 236, 242], [255, 255, 255]], [13, [128, 219, 232], [228, 246, 248]], [16, [150, 218, 226], [255, 236, 196]], [18.5, [255, 178, 96], [255, 220, 160]], [20, [22, 62, 92], [190, 92, 70]], [21.5, [4, 34, 52], [12, 74, 90]], [25, [2, 18, 32], [4, 49, 60]]];
function drawHour() {
  const h = +$('time').value; let i = 0; while (i < SKY.length - 2 && h > SKY[i + 1][0]) i++;
  const k = clamp((h - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0])), mix = c => `rgb(${SKY[i][c].map((v, n) => Math.round(v + (SKY[i + 1][c][n] - v) * k)).join()})`;
  const s = $('sortie').style; s.setProperty('--sky', `linear-gradient(${mix(1)},${mix(2)})`); s.setProperty('--text', h >= 19.5 ? '#fff' : '#04313c');
  $('hour').textContent = showHour(h); $('time').setAttribute('aria-valuetext', showHour(h));
  const m = MOMENTS.filter(x => x.from <= h).pop(); $('mtitle').textContent = m.title; $('mtext').textContent = m.text;
}
$('time').oninput = drawHour; drawHour();

const today = isoDay(new Date()); $('day').min = today; $('day').value = addDays(today, 1);
$('book').noValidate = true;
$('book').onsubmit = e => {
  e.preventDefault();
  const day = $('day').value, h = +$('time').value, now = new Date(), arrive = new Date(`${day || today}T00:00`); arrive.setMinutes(h * 60);
  const stop = !day ? ['Choisissez un jour.', 'day'] : arrive < now ? ['Ce moment est déjà passé. Choisissez un autre jour ou une autre heure.', 'day'] : !$('cname').value.trim() ? ['Écrivez votre nom.', 'cname'] : null;
  $('problem').hidden = !stop; $('problem').textContent = stop ? stop[0] : '';
  if (stop) { $(stop[1]).focus(); return; }
  const kids = counters.kids.value, adults = counters.adults.value;
  openRequest('Votre sortie', [`Bonjour ${SITE.name}, je voudrais réserver.`, ' ', `Jour : ${longDay(day)}`, `Arrivée : ${showHour(h)}${h >= 24 ? ' (après minuit)' : ''}`, `Lieu : ${document.querySelector('[name=place]:checked').value}`, `Personnes : ${adults} adulte${adults > 1 ? 's' : ''}${kids ? ` et ${kids} enfant${kids > 1 ? 's' : ''}` : ''}`, $('ahead').checked && 'Je veux commander les plats à l’avance. Pouvez-vous m’envoyer la carte ?', `Nom : ${$('cname').value.trim()}`]);
};
