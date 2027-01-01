// The request form: every choice rewrites the WhatsApp message shown beside it.
(() => {
  const V = window.VILLA, $ = id => document.getElementById(id);
  const state = { mode: 'space', use: '', course: '', slot: 'jour', date: null };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let view = new Date(today.getFullYear(), today.getMonth(), 1);
  const MODES = [['space', 'Réserver la villa'], ['course', 'Suivre une formation'], ['coach', 'Être accompagné']];

  function chips(box, items, key) {
    box.replaceChildren(...items.map(([id, label, sub]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.dataset.id = id; b.textContent = label;
      if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
      b.onclick = () => { state[key] = id; render(); };
      return b;
    }));
    box.sync = () => [...box.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === state[key]));
    return box;
  }
  const groups = [
    chips($('modes'), MODES, 'mode'),
    chips($('c-use'), V.usages.map(u => [u, u]), 'use'),
    chips($('c-course'), [...V.formations.map(f => [f.title, f.title]), ['autre', 'Un autre sujet']], 'course'),
    chips($('c-slot'), V.slots.map(s => [s.id, s.label, `${s.from} h à ${s.to} h`]), 'slot')
  ];

  const toForm = () => $('demande').scrollIntoView();
  $('uses').append(...V.usages.map(u => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.textContent = u;
    b.onclick = () => { state.mode = 'space'; state.use = u; render(); toForm(); };
    li.append(b); return li;
  }));
  $('forms').append(...V.formations.map(f => {
    const li = document.createElement('li'), t = document.createElement('strong'), d = document.createElement('span'), b = document.createElement('button');
    t.textContent = f.title; d.textContent = f.length; b.type = 'button'; b.textContent = 'Demander une place';
    b.setAttribute('aria-label', 'Demander une place : ' + f.title);
    b.onclick = () => { state.mode = 'course'; state.course = f.title; render(); toForm(); };
    li.append(t, d, b); return li;
  }));
  document.querySelector('[data-mode=coach]').onclick = () => { state.mode = 'coach'; render(); toForm(); };

  function calendar() {
    const y = view.getFullYear(), m = view.getMonth();
    $('month').textContent = view.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    $('prev').disabled = view <= today;
    const cells = ['lu', 'ma', 'me', 'je', 've', 'sa', 'di'].map(d => { const s = document.createElement('span'); s.textContent = d; return s; });
    const pad = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= n; d++) {
      const date = new Date(y, m, d), b = document.createElement('button');
      b.type = 'button'; b.textContent = d; b.disabled = date < today;
      b.setAttribute('aria-label', date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
      b.setAttribute('aria-pressed', !!state.date && +date === +state.date);
      if (d === 1) b.style.gridColumnStart = pad + 1;
      b.onclick = () => { state.date = date; render(); $('grid').querySelector('[aria-pressed=true]')?.focus(); };
      cells.push(b);
    }
    $('grid').replaceChildren(...cells);
  }
  const move = k => { view = new Date(view.getFullYear(), view.getMonth() + k, 1); calendar(); };
  $('prev').onclick = () => move(-1);
  $('next').onclick = () => move(1);

  const people = () => Math.max(1, Math.min(500, parseInt($('people').value, 10) || 1));
  const bump = k => { const n = people(); $('people').value = Math.max(1, Math.min(500, k > 0 ? (n < 5 ? n + 1 : n + 5) : (n <= 5 ? n - 1 : n - 5))); render(); };
  $('less').onclick = () => bump(-1);
  $('more').onclick = () => bump(1);
  $('people').onchange = () => { $('people').value = people(); render(); };
  ['people', 'need', 'name'].forEach(id => $(id).addEventListener('input', () => render()));

  // Parts between * are the visitor's choices: highlighted on the page, plain in WhatsApp
  function message() {
    const n = people(), who = $('name').value.trim(), persons = `*${n} ${n > 1 ? 'personnes' : 'personne'}*`;
    let t = 'Bonjour Villa 21,\n';
    if (state.mode === 'space') {
      const s = V.slots.find(x => x.id === state.slot);
      const day = state.date ? `le *${state.date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}*` : 'à une date à choisir';
      t += `je souhaite réserver la villa${state.use ? ` pour : *${state.use.toLowerCase()}*` : ''}, ${day}, de *${s.from} h à ${s.to} h*, pour ${persons}.\nEst-ce possible, et à quel tarif ?`;
    } else if (state.mode === 'course') {
      t += state.course && state.course !== 'autre'
        ? `je souhaite suivre la formation *${state.course}*, pour ${persons}.\nQuelles sont les prochaines dates et le tarif ?`
        : `je cherche une formation pour ${persons}.\nPouvez-vous m’envoyer votre programme ?`;
    } else {
      const need = $('need').value.trim();
      t += `je cherche un accompagnement.\n${need ? `*${need.replaceAll('*', '')}*` : 'Pouvez-vous me dire comment cela se passe ?'}`;
    }
    return t + (who ? `\n\n*${who.replaceAll('*', '')}*` : '');
  }
  function render() {
    groups.forEach(g => g.sync());
    document.querySelectorAll('[data-for]').forEach(e => { e.hidden = !e.dataset.for.split(' ').includes(state.mode); });
    calendar();
    $('err').textContent = '';
    $('text').replaceChildren(...message().split('*').map((part, i) => {
      if (i % 2 === 0) return document.createTextNode(part);
      const m = document.createElement('mark'); m.textContent = part; return m;
    }));
  }
  $('form').onsubmit = e => {
    e.preventDefault();
    if (state.mode === 'space' && !state.date) { $('err').textContent = 'Choisissez d’abord un jour dans le calendrier.'; return; }
    window.open(`https://wa.me/${V.whatsapp}?text=${encodeURIComponent(message().replaceAll('*', ''))}`, '_blank', 'noopener');
  };
  render();
})();
