/* Picture sequences packed as one JSON file each: hands the engine a blob address per frame. */
(() => {
  const packs = {};
  const load = dir => packs[dir] ||= fetch(dir + '.json').then(r => r.json()).then(a => a.map(b => URL.createObjectURL(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: 'image/webp' }))));
  window.frameURL = u => { const i = u.lastIndexOf('/'); return load(u.slice(0, i)).then(a => a[parseInt(u.slice(i + 1), 10)]); };
})();
