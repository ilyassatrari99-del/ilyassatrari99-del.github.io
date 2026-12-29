/* Lights: the evening lamps switch on as you reach them, and every photograph opens full screen in 4K. */
(() => {
  const vue = document.querySelector('.vue'), lamp = vue.querySelector('.lampe');
  const words = () => { const l = document.documentElement.lang, d = WORDS.page[l] || {}; return { on: d.l_on || 'Allumer les lumières', off: d.l_off || 'Revenir en plein jour' }; };
  const light = on => { vue.classList.toggle('allume', on); lamp.dataset.t = on ? 'l_off' : 'l_on'; lamp.textContent = on ? words().off : words().on; };
  lamp.addEventListener('click', () => light(!vue.classList.contains('allume')));

  const once = (e, at, f) => new IntersectionObserver((es, o) => { if (es.some(x => x.isIntersecting)) { o.disconnect(); f(); } }, { threshold: at }).observe(e);
  once(vue, .75, () => setTimeout(() => light(true), 700));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('[data-lueur]').forEach(e => { e.classList.add('eteint'); once(e, .45, () => e.classList.replace('eteint', 'lueur')); });

  const box = document.querySelector('#grand'), pic = box.querySelector('img'), frame = box.querySelector('div');
  const open = i => {
    if (i.closest('.vue.allume')) i = vue.querySelector('.soir');
    const own = i.srcset ? i.srcset.split(',').pop().trim().split(' ')[0] : i.currentSrc;
    pic.src = i.currentSrc || i.src; pic.alt = i.alt; box.classList.remove('plein'); box.showModal();
    const full = new Image(); full.onload = () => { if (box.open && pic.alt === i.alt) pic.src = own; }; full.src = own;
  };
  document.querySelectorAll('main img[srcset]').forEach(i => {
    if (i.closest('.fond, .scene')) return;
    i.tabIndex = i.classList.contains('soir') ? -1 : 0; i.classList.add('ouvrable');
    i.addEventListener('click', () => open(i)); i.addEventListener('keydown', e => { if (e.key === 'Enter') open(i); });
  });
  pic.addEventListener('click', e => { // second click: real pixels, centred where you clicked
    const r = pic.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (box.classList.toggle('plein')) frame.scrollTo({ left: x * pic.offsetWidth - innerWidth / 2, top: y * pic.offsetHeight - innerHeight / 2, behavior: 'instant' });
  });
  box.addEventListener('click', e => { if (e.target === frame || e.target === box || e.target.closest('button')) box.close(); });
})();
