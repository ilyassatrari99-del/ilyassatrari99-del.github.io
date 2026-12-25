/* The horseshoe door that opens on scroll, the coloured windows, and the stay request. */
const PANES = ['#c22a35', '#2456a8', '#3f7d3a', '#1f9c93'];
const DROP = 28 * Math.PI / 180;     // how far the horseshoe curls in under its centre
const firstWords = document.querySelector('.stage+.chapter .say');

/* Door geometry in pixels: centre, radius and foot of the arch when closed */
function door() {
  const W = $('door').clientWidth, H = $('door').clientHeight, wide = W > 860;
  const r = wide ? Math.min(W * .19, H * .31) : Math.min(W * .3, H * .17);
  return { W, H, r, cx: wide ? Math.min(W * .74, W / 2 + 390) : W / 2, cy: wide ? H * .47 : H - r * 1.75, foot: H + 4 };
}
const spot = (cx, cy, r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;

onStory = shown => {
  const { W, H, r, cx, cy, foot } = door(), open = calm ? (shown > .2 ? 1 : 0) : clamp(shown / .42), ease = open * open * (3 - 2 * open);
  const full = Math.hypot(W, H) * .62 / (r * Math.cos(DROP)), s = Math.pow(full, ease);
  const x = cx + (W / 2 - cx) * ease, y = cy + (H / 2 - cy) * ease, R = r * s, base = y + (foot - cy) * Math.max(1, s);
  const left = Math.PI - DROP, right = DROP;
  $('door').style.clipPath = open >= 1 ? 'none' : `path("M ${x - R * Math.cos(DROP)} ${base} L ${spot(x, y, R, left)} A ${R} ${R} 0 1 1 ${spot(x, y, R, right)} L ${x + R * Math.cos(DROP)} ${base} Z")`;
  $('door').style.setProperty('--open', ease);
  firstWords.style.opacity = clamp(1 - shown * 6); firstWords.style.visibility = shown > .17 ? 'hidden' : 'visible';

  /* Ring of coloured panes around the door */
  const ring = $('glass'); ring.style.display = open >= 1 ? 'none' : '';
  if (open >= 1) return;
  const N = 13, start = left, sweep = Math.PI + 2 * DROP, outer = R * 1.24; let d = '';
  for (let i = 0; i < N; i++) {
    const a = start + sweep * i / N, b = start + sweep * (i + 1) / N;
    d += `<path fill="${PANES[i % 4]}" d="M ${spot(x, y, R, a)} A ${R} ${R} 0 0 1 ${spot(x, y, R, b)} L ${spot(x, y, outer, b)} A ${outer} ${outer} 0 0 0 ${spot(x, y, outer, a)} Z"/>`;
  }
  const top = y + R * Math.sin(DROP), wIn = R * Math.cos(DROP), wOut = outer * Math.cos(DROP), step = R * .5;
  for (let i = 0, yy = top; yy < H && i < 8; i++, yy += step) for (const side of [-1, 1]) {
    const slant = i ? 0 : outer * Math.sin(DROP) - R * Math.sin(DROP);
    d += `<path fill="${PANES[(i + (side > 0 ? 1 : 3)) % 4]}" d="M ${x + side * wIn} ${yy} L ${x + side * wOut} ${yy + slant} L ${x + side * wOut} ${yy + step} L ${x + side * wIn} ${yy + step} Z"/>`;
  }
  ring.innerHTML = d;
};

/* Coloured windows: one open at a time */
const iron = `<svg aria-hidden="true"><defs><pattern id="iron" width="56" height="56" patternUnits="userSpaceOnUse"><g fill="none" stroke="#1a1f28" stroke-width="3"><path d="M0 0H56M0 0V56"/><circle cx="28" cy="28" r="14"/><path d="M28 0V14M28 42V56M0 28H14M42 28H56"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#iron)"/></svg>`;
$('windows').innerHTML = WINDOWS.map((w, i) => `<button type="button" aria-expanded="${i === 0}" style="--c:${w.color}">${w.photo ? `<img src="images/${w.photo}-m.webp" alt="" loading="lazy">` : ''}<span class="pane">${iron}</span><span class="tag">${w.name}</span><span class="words"><b>${w.name}</b>${w.text}</span></button>`).join('');
all('button', $('windows')).forEach(b => b.onclick = () => all('button', $('windows')).forEach(o => o.setAttribute('aria-expanded', o === b)));

/* Stay */
const today = isoDay(new Date());
$('from').min = today; $('from').value = addDays(today, 7); $('to').value = addDays(today, 9);
const nights = () => Math.round((new Date(`${$('to').value}T12:00`) - new Date(`${$('from').value}T12:00`)) / 864e5);
function stayProblem() {
  const a = $('from').value, b = $('to').value, n = nights();
  const text = !a || !b ? 'Choisissez une date d’arrivée et une date de départ.' : a < today ? 'Cette date d’arrivée est déjà passée.' : n < 1 ? 'Le départ doit être après l’arrivée.' : n > MAX_NIGHTS ? `Pour plus de ${MAX_NIGHTS} nuits, appelez le riad.` : '';
  $('problem').textContent = text; $('problem').hidden = !text;
  $('nights').textContent = text ? '' : `${n} nuit${n > 1 ? 's' : ''}, petit déjeuner compris`;
  return text;
}
$('from').onchange = () => { if ($('from').value) { $('to').min = addDays($('from').value, 1); if ($('to').value <= $('from').value) $('to').value = addDays($('from').value, 1); } stayProblem(); };
$('to').onchange = stayProblem; $('to').min = addDays($('from').value, 1); stayProblem();
$('book').noValidate = true;
$('book').onsubmit = e => {
  e.preventDefault();
  if (stayProblem()) { $('from').focus(); return; }
  if (!$('cname').value.trim()) { $('problem').textContent = 'Écrivez votre nom.'; $('problem').hidden = false; $('cname').focus(); return; }
  const n = nights();
  openRequest('Votre demande de séjour', [`Bonjour ${SITE.name}, avez-vous une chambre pour ces dates ?`, ' ', `Arrivée : ${longDay($('from').value)}`, `Départ : ${longDay($('to').value)} (${n} nuit${n > 1 ? 's' : ''})`, `Chambre : ${document.querySelector('[name=room]:checked').value}`, `Voyageurs : ${counters.guests.value}`, `Nom : ${$('cname').value.trim()}`, ' ', 'Pouvez-vous me confirmer le prix ?']);
};
