/* The chosen stone dresses the whole page, and a volume preview shows the project with its surface. */
let stone = STONES[0], kind = 'island';
const hero = document.querySelector('.hero');
$('slabs').innerHTML = STONES.map(s => `<i data-slab="${s.id}" style="background-image:url(images/s-${s.id}.webp)"></i>`).join('');
$('stones').innerHTML = STONES.map(s => `<button type="button" data-stone="${s.id}"><i style="background-image:url(images/s-${s.id}-m.webp)"></i>${s.name}</button>`).join('');
function choose(id) {
  all('[data-slab]').forEach(e => { e.classList.toggle('under', e.dataset.slab === stone.id && id !== stone.id); e.classList.toggle('on', e.dataset.slab === id); e.style.zIndex = e.dataset.slab === id ? 2 : e.dataset.slab === stone.id ? 1 : 0; });
  stone = STONES.find(s => s.id === id);
  all('[data-stone]').forEach(b => b.setAttribute('aria-pressed', b.dataset.stone === id));
  document.documentElement.style.setProperty('--stone', `url(${new URL(`images/s-${id}.webp`, location.href)})`);
  hero.classList.toggle('light', stone.ink === 'light');
  $('stoneName').textContent = stone.name;
}
$('stones').onclick = e => { const b = e.target.closest('[data-stone]'); if (b) choose(b.dataset.stone); };

/* Project sizes, in centimetres (steps: number) */
const SIZES = {
  island: [{ id: 'w', name: 'Longueur', min: 120, max: 400, step: 5, value: 260 }, { id: 'd', name: 'Profondeur', min: 60, max: 140, step: 5, value: 95 }, { id: 'h', name: 'Hauteur', min: 80, max: 110, step: 1, value: 90 }],
  stairs: [{ id: 'n', name: 'Nombre de marches', min: 3, max: 20, step: 1, value: 9 }, { id: 'w', name: 'Largeur', min: 70, max: 200, step: 5, value: 110 }, { id: 'd', name: 'Profondeur d’une marche', min: 24, max: 36, step: 1, value: 30 }, { id: 'h', name: 'Hauteur d’une marche', min: 14, max: 20, step: 1, value: 17 }]
};
const val = id => SIZES[kind].find(s => s.id === id).value;
const unit = s => s.id === 'n' ? s.value : `${s.value} cm`;
function drawSliders() {
  $('sliders').innerHTML = SIZES[kind].map(s => `<label><span>${s.name}<output>${unit(s)}</output></span><input type="range" data-size="${s.id}" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.value}"></label>`).join('');
}
const area = () => kind === 'island'
  ? (val('w') * val('d') + ($('sides').checked ? 2 * val('d') * val('h') : 0)) / 1e4
  : val('n') * val('w') * (val('d') + val('h')) / 1e4;

/* A box made of six faces. x, y, z: centre, y grows downwards. wood: faces left without stone */
function box(w, h, d, x, y, z, wood = '') {
  const face = (name, fw, fh, move, dark) => `<i class="${wood.includes(name) ? 'wood' : ''}" style="width:${fw}px;height:${fh}px;left:${-fw / 2}px;top:${-fh / 2}px;transform:${move};--dark:${dark};background-position:${Math.round(-x - z)}px ${Math.round(y * 2 - z)}px"></i>`;
  return `<div class="box" style="transform:translate3d(${x}px,${y}px,${z}px)">`
    + face('f', w, h, `translateZ(${d / 2}px)`, .1) + face('b', w, h, `rotateY(180deg) translateZ(${d / 2}px)`, .25)
    + face('r', d, h, `rotateY(90deg) translateZ(${w / 2}px)`, .22) + face('l', d, h, `rotateY(-90deg) translateZ(${w / 2}px)`, .22)
    + face('t', w, d, `rotateX(90deg) translateZ(${h / 2}px)`, 0) + '</div>';
}
let turn = -32, tilt = -26;
function drawProject() {
  let html, span;
  if (kind === 'island') {
    const w = val('w'), d = val('d'), h = val('h'), slab = 4, sides = $('sides').checked;
    span = w * .95 + d * .6;
    html = box(w, slab, d, 0, -h / 2 + slab / 2, 0);
    if (sides) html += box(slab, h - slab, d, -w / 2 + slab / 2, slab / 2, 0) + box(slab, h - slab, d, w / 2 - slab / 2, slab / 2, 0);
    html += box(w - (sides ? slab * 2 : 16), h - slab, d - 14, 0, slab / 2, 0, 'fbrl');
  } else {
    const n = val('n'), w = val('w'), d = val('d'), h = val('h');
    span = Math.max(w + n * d * .75, n * h * 1.75); html = '';
    for (let i = 0; i < n; i++) html += box(w, h * (i + 1), d, 0, n * h / 2 - h * (i + 1) / 2, (n / 2 - i - .5) * d);
  }
  const zoom = Math.min($('view').clientWidth * .84, $('view').clientHeight * 1.08) / span;
  $('spin').innerHTML = html; $('spin').dataset.zoom = zoom; spin();
  $('area').textContent = `${area().toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m²`;
}
const spin = () => { $('spin').style.transform = `scale3d(${$('spin').dataset.zoom},${$('spin').dataset.zoom},${$('spin').dataset.zoom}) rotateX(${tilt}deg) rotateY(${turn}deg)`; };
$('sliders').oninput = e => { const s = SIZES[kind].find(x => x.id === e.target.dataset.size); s.value = +e.target.value; e.target.previousElementSibling.querySelector('output').textContent = unit(s); drawProject(); };
$('sides').onchange = drawProject;
all('[data-kind]').forEach(b => b.onclick = () => { kind = b.dataset.kind; all('[data-kind]').forEach(k => k.setAttribute('aria-pressed', k === b)); $('sidesRow').hidden = kind !== 'island'; drawSliders(); drawProject(); });
let from = null;
$('view').onpointerdown = e => { from = { x: e.clientX, y: e.clientY, turn, tilt }; $('view').setPointerCapture(e.pointerId); };
$('view').onpointermove = e => { if (!from) return; turn = from.turn + (e.clientX - from.x) * .4; if (e.pointerType === 'mouse') tilt = clamp(from.tilt - (e.clientY - from.y) * .2, -50, -6); spin(); };
$('view').onpointerup = $('view').onpointercancel = () => { from = null; };
addEventListener('resize', drawProject);

$('quote').onsubmit = e => {
  e.preventDefault();
  openRequest('Votre demande de devis', [`Bonjour ${SITE.name}, je voudrais un devis.`, ' ', `Projet : ${kind === 'island' ? 'Îlot de cuisine' : 'Escalier'}`, ...SIZES[kind].map(s => `${s.name} : ${unit(s)}`), kind === 'island' && `Côtés habillés : ${$('sides').checked ? 'oui' : 'non'}`, `Pierre : ${stone.name}`, `Surface estimée : ${$('area').textContent}`, `Nom : ${$('cname').value.trim()}`]);
};
choose(stone.id); drawSliders(); drawProject();
