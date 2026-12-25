/* Shared behaviour: business details, full-screen photo story, WhatsApp request window. */
const $ = id => document.getElementById(id);
const all = (q, root = document) => [...root.querySelectorAll(q)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (iso, n) => { const d = new Date(`${iso}T12:00`); d.setDate(d.getDate() + n); return isoDay(d); };
const longDay = iso => new Date(`${iso}T12:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/* Details from config.js */
all('[data-demo]').forEach(e => e.hidden = !SITE.demo);
all('[data-tel]').forEach(a => a.href = `tel:${SITE.phoneLink}`);
all('[data-phone]').forEach(e => e.textContent = SITE.phone);
all('[data-address]').forEach(e => e.textContent = SITE.address);
all('[data-map]').forEach(a => { a.href = SITE.map; a.target = '_blank'; a.rel = 'noopener'; });

/* Minus / plus counters: <div class="count" data-count="id" data-min data-max data-value> */
const counters = {};
all('[data-count]').forEach(box => {
  const name = box.dataset.count, min = +box.dataset.min, max = +box.dataset.max, label = box.dataset.label;
  let value = +box.dataset.value;
  box.innerHTML = `<button type="button" aria-label="Moins : ${label}">−</button><output aria-live="polite"></output><button type="button" aria-label="Plus : ${label}">+</button>`;
  const [less, out, more] = box.children;
  const set = v => { value = clamp(v, min, max); out.textContent = value; less.disabled = value === min; more.disabled = value === max; };
  const move = by => { set(value + by); document.dispatchEvent(new CustomEvent('count', { detail: name })); };
  less.onclick = () => move(-1); more.onclick = () => move(1); set(value);
  counters[name] = { get value() { return value; }, set };
});

/* Request window: shows the message, then opens WhatsApp with it */
function openRequest(title, lines) {
  const text = lines.filter(Boolean).join('\n');
  let box = $('request');
  if (!box) { box = document.createElement('dialog'); box.id = 'request'; box.setAttribute('aria-labelledby', 'requestTitle'); document.body.append(box); box.onclick = e => { if (e.target === box) box.close(); }; }
  box.innerHTML = `<h2 id="requestTitle"></h2><pre></pre>${SITE.demo ? '<p><strong>Démonstration : personne ne reçoit cette demande.</strong> WhatsApp vous laisse choisir à qui l’envoyer.</p>' : ''}<div class="acts"><a class="button" target="_blank" rel="noopener">Envoyer sur WhatsApp</a><button type="button" class="button quiet" data-copy>Copier</button><button type="button" class="button quiet" data-close>Fermer</button></div><p class="status" role="status"></p>`;
  box.querySelector('h2').textContent = title; box.querySelector('pre').textContent = text;
  box.querySelector('a').href = `https://wa.me/${SITE.demo ? '' : SITE.whatsapp}?text=${encodeURIComponent(text)}`;
  box.querySelector('[data-close]').onclick = () => box.close();
  box.querySelector('[data-copy]').onclick = async () => { const s = box.querySelector('.status'); try { await navigator.clipboard.writeText(text); s.textContent = 'Message copié.'; } catch { s.textContent = 'Copie impossible ici. Sélectionnez le texte ci-dessus.'; } };
  box.showModal();
}

/* Photo story: each .chapter shows the .scene with the same position. onStory(position) receives 0 to n-1 */
let onStory = () => {};
const story = document.querySelector('.story');
if (story) {
  const scenes = all('.scene', story), chapters = all('.chapter', story), last = scenes.length - 1;
  const goal = () => {
    const mid = scrollY + innerHeight / 2 - (story.getBoundingClientRect().top + scrollY);
    const c = chapters.map(e => e.offsetTop + e.offsetHeight / 2); c[0] = innerHeight / 2;
    for (let i = 0; i < last; i++) if (mid < c[i + 1]) return Math.max(0, i + (mid - c[i]) / (c[i + 1] - c[i]));
    return last;
  };
  let shown = goal(), ticking = false, tick = 0;
  const bar = document.querySelector('.bar');
  const paint = () => {
    bar.classList.toggle('past', story.getBoundingClientRect().bottom < bar.offsetHeight);
    scenes.forEach((s, i) => {
      const seen = i ? clamp((shown - i + .7) / .36) : 1, covered = i < last && shown > i + .66;
      s.style.opacity = seen; s.style.visibility = seen && !covered ? 'visible' : 'hidden';
      s.style.setProperty('--t', calm ? .5 : clamp(i ? (shown - i + .7) / 1.4 : shown / .7).toFixed(4));
    });
    chapters.forEach((c, i) => { const say = c.querySelector('.say'); say.style.opacity = clamp(1.9 - Math.abs(shown - i) * 3.4); });
    onStory(shown);
  };
  const step = now => {
    const g = goal(), dt = clamp(now - tick, 0, 60); tick = now;
    shown = calm || Math.abs(g - shown) < .0008 ? g : shown + (g - shown) * (1 - Math.exp(-dt / 110));
    paint();
    if (shown !== g) requestAnimationFrame(step); else ticking = false;
  };
  const wake = () => { if (!ticking) { ticking = true; tick = performance.now(); requestAnimationFrame(step); } };
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake);
  document.addEventListener('DOMContentLoaded', paint);   // after main.js has set onStory
}
