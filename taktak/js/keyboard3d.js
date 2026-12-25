/*
 * The keyboard, modelled in code with Three.js. 1 unit = one key (19.05 mm).
 * Groups can be pulled apart with pose.open (0 closed, 1 exploded).
 */
function createKeyboard(canvas) {
  const T = THREE;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, 1, 200);

  /* ---------- Studio light: soft boxes baked into an environment map ---------- */
  {
    const room = new T.Scene(), box = new T.BoxGeometry();
    room.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(.5, .5, .54), side: T.BackSide })));
    const lamp = (x, y, z, w, h, d, k) => { const m = new T.Mesh(box, new T.MeshBasicMaterial({ color: new T.Color(k, k, k) })); m.position.set(x, y, z); m.scale.set(w, h, d); room.add(m); };
    lamp(0, 18, -4, 22, .5, 7, 5); lamp(-19, 8, 4, .5, 9, 16, 3); lamp(18, 7, -8, .5, 7, 10, 2.2); lamp(0, -16, 0, 40, .5, 40, .25);
    const pmrem = new T.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(room, .03).texture; pmrem.dispose();
  }
  const sun = new T.DirectionalLight('#fff', 1.55);
  sun.position.set(-9, 17, -5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 45 });
  scene.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(120, 120), new T.ShadowMaterial({ opacity: .27 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const board = new T.Group(); board.rotation.x = .1; board.position.y = .42; scene.add(board);
  const layers = {}; ['case', 'pcb', 'plate', 'switches', 'caps'].forEach(n => { layers[n] = new T.Group(); board.add(layers[n]); });
  const REST = { case: 0, pcb: .32, plate: .62, switches: .72, caps: 1.06 }, OPEN = { case: 0, pcb: 1.7, plate: 3.2, switches: 4.4, caps: 6.3 };

  /* ---------- Geometry helpers ---------- */
  function roundedRing(hw, hd, r, y, out, dish) {
    r = Math.max(.001, Math.min(r, hw, hd));
    for (let c = 0; c < 4; c++) for (let i = 0; i < 9; i++) {
      const a = (c + i / 8) * Math.PI / 2, sx = c === 0 || c === 3 ? 1 : -1, sz = c < 2 ? 1 : -1;
      const x = sx * (hw - r) + Math.cos(a) * r, z = sz * (hd - r) + Math.sin(a) * r;
      out.push(x, y + (dish ? dish(x) : 0), z);
    }
  }
  const TOP = .47, DISH = .045;
  const dishFor = w => { const h = w / 2 - .16; return x => w > 5 ? .02 : -DISH * Math.max(0, 1 - (x / h) ** 2); };
  const capCache = {};
  function capGeometry(w) {
    if (capCache[w]) return capCache[w];
    const hw = w / 2 - .035, hd = .465, p = [], idx = [], N = 36, dish = dishFor(w);
    // [inset, height, corner radius, follows the dish]
    const rings = [[0, 0, .07], [.004, .04, .08], [.09, .36, .13], [.105, .42, .15], [.125, .455, .16], [.155, TOP, .16, 1], [.19, TOP, .15, 1], [.26, TOP, .1, 1], [.34, TOP, .06, 1], [.42, TOP, .02, 1]];
    rings.forEach(([i, y, r, d]) => roundedRing(hw - i, hd - i * .86, r, y, p, d ? dish : null));
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < N; i++) { const a = r * N + i, b = r * N + (i + 1) % N; idx.push(a, a + N, b, b, a + N, b + N); }
    const last = (rings.length - 1) * N; // close the thin strip that is left in the middle
    for (let i = 1; i < N - 1; i++) idx.push(last, last + i + 1, last + i);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
    return capCache[w] = g;
  }
  const slabShape = (w, d, r) => { const s = new T.Shape(), x = w / 2, y = d / 2;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
    s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const slab = (shape, h, bevel) => { const g = new T.ExtrudeGeometry(shape, { depth: h - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: 12 }); g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0); return g; };
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  /* ---------- Case, board and plate ---------- */
  const W = 16, D = 5, caseMat = new T.MeshPhysicalMaterial({ roughness: .36, metalness: .15, clearcoat: .25, clearcoatRoughness: .4 });
  const frame = slabShape(W + 1.1, D + 1.1, .62); frame.holes.push(slabShape(W + .12, D + .12, .16));
  add(layers.case, slab(slabShape(W + 1.1, D + 1.1, .62), .34, .1), caseMat);
  add(layers.case, slab(frame, 1.02, .1), caseMat, 0, .22, 0);
  const rubber = new T.MeshStandardMaterial({ color: '#2a2730', roughness: .9 });
  for (const x of [-7, 7]) add(layers.case, new T.CylinderGeometry(.34, .38, .3, 24), rubber, x, -.05, 2.3);
  const pcbMat = new T.MeshStandardMaterial({ color: '#1d3f8f', roughness: .5, metalness: .1 });
  add(layers.pcb, slab(slabShape(W, D, .12), .09, .015), pcbMat);
  add(layers.pcb, new T.BoxGeometry(.9, .1, .9), new T.MeshStandardMaterial({ color: '#1b1a20', roughness: .4 }), 2.6, .13, 1.5);
  const plateMat = new T.MeshStandardMaterial({ color: '#e6c06a', roughness: .3, metalness: .85 });
  add(layers.plate, slab(slabShape(W, D, .12), .08, .015), plateMat);

  /* ---------- Keys ---------- */
  const keys = new Map(), pick = [], TILT = [.13, .06, 0, -.05, -.05], LIFT = [.1, .04, 0, .01, .02];
  const atlas = document.createElement('canvas'), CELL = 128, COLS = 10; atlas.width = CELL * COLS; atlas.height = CELL * 7;
  const legendTex = new T.CanvasTexture(atlas); legendTex.anisotropy = 8; legendTex.colorSpace = T.SRGBColorSpace;
  const legendMat = new T.MeshStandardMaterial({ map: legendTex, transparent: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, depthWrite: false });
  const spots = [], gold = new T.MeshStandardMaterial({ color: '#e0b050', roughness: .3, metalness: .9 });
  let n = 0;
  LAYOUT.forEach((row, r) => {
    let x = -W / 2;
    row.forEach(([code, qwerty, w = 1, azerty = qwerty]) => {
      const g = new T.Group(); g.position.set(x + w / 2, LIFT[r], r - D / 2 + .5); g.rotation.x = TILT[r]; layers.caps.add(g);
      const cap = add(g, capGeometry(w), new T.MeshStandardMaterial({ roughness: .62, shadowSide: T.DoubleSide })); cap.userData.code = code; pick.push(cap);
      if (qwerty) {
        const s = .66, p = new T.PlaneGeometry(s, s, 8, 1), u = n % COLS, v = Math.floor(n / COLS), uv = p.attributes.uv, pos = p.attributes.position, dish = dishFor(w);
        for (let i = 0; i < uv.count; i++) { uv.setXY(i, (u + uv.getX(i)) / COLS, 1 - (v + 1 - uv.getY(i)) / 7); pos.setZ(i, dish(pos.getX(i))); }
        p.rotateX(-Math.PI / 2); const m = new T.Mesh(p, legendMat); m.position.y = TOP + .004; m.receiveShadow = true; g.add(m);
      }
      keys.set(code, { code, group: g, cap, w, row: r, base: LIFT[r], y: 0, v: 0, down: false, legend: [qwerty, azerty], cell: qwerty ? n++ : -1 });
      spots.push([x + w / 2, r - D / 2 + .5]); x += w;
    });
  });
  const housing = new T.InstancedMesh(slab(slabShape(.72, .72, .08), .3, .05), new T.MeshStandardMaterial({ color: '#f6f1ff', roughness: .35 }), spots.length);
  const stemShape = new T.Shape(); [[-.05,-.17],[.05,-.17],[.05,-.05],[.17,-.05],[.17,.05],[.05,.05],[.05,.17],[-.05,.17],[-.05,.05],[-.17,.05],[-.17,-.05],[-.05,-.05]].forEach(([a, b], i) => i ? stemShape.lineTo(a, b) : stemShape.moveTo(a, b));
  const stemMat = new T.MeshStandardMaterial({ roughness: .45 }), stems = new T.InstancedMesh(slab(stemShape, .26, 0), stemMat, spots.length);
  const m4 = new T.Matrix4();
  spots.forEach(([x, z], i) => { housing.setMatrixAt(i, m4.makeTranslation(x, 0, z)); stems.setMatrixAt(i, m4.makeTranslation(x, .28, z)); });
  housing.castShadow = stems.castShadow = housing.receiveShadow = true; layers.switches.add(housing, stems);

  // Volume knob
  const knob = new T.Group(); knob.position.set(W / 2 - .5, -.08, -D / 2 + .5); layers.caps.add(knob);
  const knobMat = new T.MeshStandardMaterial({ color: '#e0b050', roughness: .28, metalness: .9 });
  const knurl = new T.Shape(); for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, q = .41 + (i % 2 ? .016 : 0); knurl[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  add(knob, slab(knurl, .62, .04), knobMat).userData.knob = true; pick.push(knob.children[0]);
  add(knob, new T.BoxGeometry(.05, .02, .22), rubber, 0, .63, -.22);

  /* ---------- Coiled cable ---------- */
  const cableMat = new T.MeshStandardMaterial({ roughness: .55 });
  {
    const pts = [], S = new T.CatmullRomCurve3([[-4, .5, -3], [-4, .42, -4.6], [-2.4, .42, -6.2], [2, .42, -6.6], [7, .42, -6.1], [13, .3, -7.8], [24, .3, -12]].map(p => new T.Vector3(...p)));
    const up = new T.Vector3(0, 1, 0);
    for (let i = 0; i <= 900; i++) {
      const t = i / 900, p = S.getPoint(t), coil = Math.min(1, Math.max(0, (t - .2) * 25)) * Math.min(1, Math.max(0, (.62 - t) * 25));
      const side = S.getTangent(t).cross(up).normalize(), a = t * 420;
      pts.push(p.addScaledVector(side, Math.cos(a) * .3 * coil).add(new T.Vector3(0, Math.sin(a) * .3 * coil, 0)));
    }
    const cable = add(scene, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 2200, .085, 7), cableMat); cable.receiveShadow = false;
    add(board, new T.CylinderGeometry(.17, .17, .7, 20).rotateX(Math.PI / 2), knobMat, -4, .42, -3);
  }

  /* ---------- Look ---------- */
  function drawLegends(azerty, ink) {
    const g = atlas.getContext('2d'); g.clearRect(0, 0, atlas.width, atlas.height); g.textAlign = 'center'; g.textBaseline = 'middle';
    keys.forEach(k => {
      if (k.cell < 0) return; const t = k.legend[azerty ? 1 : 0], word = t.length > 1;
      g.font = word ? "700 38px 'Anybody', sans-serif" : "700 74px 'Anybody', sans-serif";
      g.fillStyle = ink(k); g.fillText(t, (k.cell % COLS + .5) * CELL, (Math.floor(k.cell / COLS) + .54) * CELL, CELL * .94);
    });
    legendTex.needsUpdate = true;
  }
  const dark = hex => { const c = new T.Color(hex); return c.r * .3 + c.g * .59 + c.b * .11 < .32; };
  function style({ letters, mods, accent, caseColour, metal, paint, ink, stem, azerty }) {
    const colourOf = k => paint[k.code] || (IS_ACCENT.test(k.code) ? accent : IS_LETTER.test(k.code) ? letters : mods);
    keys.forEach(k => k.cap.material.color.set(colourOf(k)));
    drawLegends(azerty, k => dark(colourOf(k)) ? '#ffffff' : ink);
    caseMat.color.set(caseColour); caseMat.metalness = metal ? .92 : .12; caseMat.roughness = metal ? .27 : .36;
    cableMat.color.set(mods); stemMat.color.set(stem); dirty = true;
  }

  /* ---------- Pose, picking and drawing ---------- */
  let dirty = true, width = 1, height = 1, turnTo = 0;
  const DEFAULT = { az: 0, el: 40, width: 22, x: 0, y: 0, open: 0, tx: 0, tz: 0 };
  const pose = { ...DEFAULT }, goal = { ...DEFAULT }, nudge = { x: 0, y: 0, tx: 0, ty: 0 }, target = new T.Vector3(), rad = Math.PI / 180;
  function applyPose() {
    const o = pose.open; Object.keys(layers).forEach(n => { layers[n].position.y = REST[n] + (OPEN[n] - REST[n]) * o; });
    const az = (pose.az + nudge.x * 5) * rad, el = Math.min(89.5, Math.max(4, pose.el - nudge.y * 4)) * rad, half = Math.tan(camera.fov * rad / 2);
    const dist = pose.width / 2 / (half * camera.aspect);
    target.set(pose.tx, .6 + o * 3, pose.tz);
    camera.position.set(target.x + Math.sin(az) * Math.cos(el) * dist, target.y + Math.sin(el) * dist, target.z + Math.cos(az) * Math.cos(el) * dist);
    camera.far = dist + 90; camera.near = Math.max(1, dist - 40); camera.lookAt(target);
    camera.setViewOffset(width, height, -pose.x * width, -pose.y * height, width, height); camera.updateMatrixWorld();
  }
  function step(dt) {
    let moving = dirty; dirty = false;
    const k = 1 - Math.exp(-dt * 6);
    for (const p in goal) { const d = goal[p] - pose[p]; if (Math.abs(d) > .0004) { pose[p] += d * k; moving = true; } }
    for (const [a, b] of [['x', 'tx'], ['y', 'ty']]) { const d = nudge[b] - nudge[a]; if (Math.abs(d) > .002) { nudge[a] += d * k * .7; moving = true; } }
    let pressed = false;
    keys.forEach(q => { const to = q.down ? -.2 : 0; if (Math.abs(q.y - to) > .001 || Math.abs(q.v) > .01) {
      q.v += ((to - q.y) * 1900 - q.v * 62) * Math.min(dt, .016); q.y += q.v * Math.min(dt, .016); q.y = Math.max(-.22, q.y); q.group.position.y = q.base + q.y; pressed = true; } });
    const kd = turnTo - knob.rotation.y; if (Math.abs(kd) > .002) { knob.rotation.y += kd * k * 1.6; pressed = true; }
    if (moving || pressed) draw();
    return moving || pressed;
  }
  function draw() { applyPose(); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); }
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  return {
    keys, style, step, draw, goal,
    snap() { Object.assign(pose, goal); dirty = true; },
    touch() { dirty = true; },
    press(code, on) { const k = keys.get(code); if (k) { k.down = on; if (on) k.v = Math.min(k.v, -6); } return k; },
    knob(v) { turnTo = -(v - .5) * 4.6; },
    nudge(x, y) { nudge.tx = x; nudge.ty = y; },
    hit(cx, cy) {
      v2.set(cx / width * 2 - 1, 1 - cy / height * 2); ray.setFromCamera(v2, camera);
      const h = ray.intersectObjects(pick, false)[0]; return h ? (h.object.userData.knob ? 'knob' : h.object.userData.code) : null;
    },
    project(layer, x, z) { const p = new T.Vector3(x, .1, z).applyMatrix4(layers[layer].matrixWorld).project(camera); return [(p.x + 1) / 2 * width, (1 - p.y) / 2 * height]; },
    resize() {
      width = canvas.clientWidth; height = canvas.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(width, height, false);
      camera.aspect = width / height; camera.updateProjectionMatrix(); dirty = true;
    },
    photo() { // small picture of the current build for the bag
      const keep = { ...pose }, w = width, h = height, a = camera.aspect;
      Object.assign(pose, { az: -18, el: 42, width: 20.5, x: 0, y: 0, open: 0, tx: 0, tz: 0 });
      renderer.setPixelRatio(1); renderer.setSize(480, 280, false); width = 480; height = 280; camera.aspect = 480 / 280; camera.updateProjectionMatrix(); draw();
      const url = canvas.toDataURL('image/webp', .85);
      Object.assign(pose, keep); width = w; height = h; camera.aspect = a; this.resize(); draw(); return url;
    }
  };
}
