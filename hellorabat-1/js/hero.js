/* The opening: a real photograph of the Hassan Tower with depth, the name standing behind the columns,
   evening falling as the visitor scrolls, and the camera flying in. Plain WebGL, no library.
   City(canvas, options) -> { set({ night, dolly, rise }), stop() } or null when WebGL is missing. */
const City = (canvas, { folder, lines, font, onReady }) => {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const ASPECT = 2900 / 1230;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const FRAG = `
  precision highp float;
  uniform sampler2D town, relief, spill, sky, name;
  uniform vec2 size, eye, aim, land; uniform vec4 place, skyBox, nameBox; uniform float night, dolly, rise, clock;
  const float A = .80, B = .28;
  float near(vec2 u){ return texture2D(relief, clamp(u, .001, .999)).r; }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
    /* ---- sky ---- */
    vec2 s = (land + (p - land) * (1. - dolly * .10) - skyBox.xy) / skyBox.zw - eye * .010;
    vec3 day = texture2D(sky, clamp(s, .002, .998)).rgb;
    /* soften the darkest clouds, they would fight with the name */
    day += vec3(1., .72, .66) * max(.62 - dot(day, vec3(.3, .59, .11)), 0.) * .5;
    day = mix(day, day * vec3(1.05, .96, .92), .6);
    float up = clamp(p.y / size.y / .5, 0., 1.);
    vec3 dark = mix(vec3(.035, .055, .155), vec3(.20, .25, .47), up * up) + (day.b - .55) * .10;
    vec3 c = mix(day, dark, night);
    /* ---- the name, standing behind the town ---- */
    vec2 mid = nameBox.xy + nameBox.zw * .5;
    vec2 q = (mid + (p - mid + vec2(0., size.y * dolly * .16)) * (1. - dolly * .30) - nameBox.xy) / nameBox.zw - eye * .022;
    q.y -= (1. - rise) * 1.02;
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) {
      vec4 n = texture2D(name, q);
      vec3 ink = mix(vec3(1., .985, .95), vec3(1., .955, .85), night);
      float halo = n.g * (.18 + night * .75);
      c += vec3(1., .66, .28) * halo * (1. - n.r) * mix(.35, .8, night);
      c = mix(c, ink, n.r);
    }
    /* ---- the town: walk from near to far until the ray meets the relief ---- */
    vec2 u = vec2(-1.); float hit = 0., prev = 1.;
    for (int i = 0; i < 26; i++) {
      float d = 1. - (float(i) + .5) / 26.; d *= d;
      float k = 1. - dolly * (A + B * d);
      if (k < .03) { prev = d; continue; }
      vec2 v = (aim + (p - land) * k - place.xy) / place.zw + eye * (d - .16) * .05;
      float h = near(v);
      if (h >= d) {
        /* settle between the last two steps */
        float a = d, b = prev;
        for (int j = 0; j < 4; j++) { float m = (a + b) * .5; float km = max(1. - dolly * (A + B * m), .03); vec2 w = (aim + (p - land) * km - place.xy) / place.zw + eye * (m - .16) * .05; if (near(w) >= m) { a = m; v = w; } else b = m; }
        u = v; hit = 1.; break;
      }
      prev = d; u = v;
    }
    if (u.x > -.2 && u.x < 1.2 && u.y > 0.) {
      vec2 e = vec2(u.x < 0. ? -u.x : u.x > 1. ? 2. - u.x : u.x, min(u.y, .998));
      vec4 t = texture2D(town, e); vec3 m = texture2D(relief, e).rgb; vec3 l = texture2D(spill, e).rgb;
      vec3 g = pow(t.rgb, vec3(1.18)), sun = pow(t.rgb, vec3(1.02));
      vec3 gold = sun * vec3(1.16, .99, .84) * 1.08 + vec3(.05, .018, .0) * (1. - e.y);
      float luma = dot(g, vec3(.3, .59, .11));
      vec3 blue = mix(vec3(luma), g, .4) * vec3(.13, .215, .46) + vec3(.004, .012, .04);
      float lamps = smoothstep(.35, .95, night);
      blue += t.rgb * l * vec3(1.9, 1.75, .9) * lamps;
      vec3 k = mix(gold, blue, night);
      /* each window has its own moment */
      float on = smoothstep(m.b * .72 + .16, m.b * .72 + .22, night) * step(.02, m.b);
      vec3 lit = mix(vec3(1., .66, .27), vec3(1., .84, .52), fract(m.b * 7.)) * (1.02 + .3 * luma);
      k = mix(k, lit, clamp(m.g * 1.15, 0., 1.) * on);
      float shade = smoothstep(.55, 1., p.y / size.y);
      k *= 1. - shade * .5;
      c = mix(c, k, t.a);
    }
    gl_FragColor = vec4(c, 1.);
  }`;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }"));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn("HelloRabat opening:", e.message); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
  const at = {}; ["town", "relief", "spill", "sky", "name", "size", "eye", "aim", "land", "place", "skyBox", "nameBox", "night", "dolly", "rise", "clock"].forEach(k => { at[k] = gl.getUniformLocation(prog, k); });
  const textures = {};
  const upload = (unit, key, source) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textures[key] ||= gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.uniform1i(at[key], unit);
  };

  let ease = 1, last = 0, slow = 0; // a slow machine gets fewer pixels, not fewer images
  let W = 0, H = 0, ratio = 1, box = {}, ready = false, dead = false, queued = false, drawn = false;
  const state = { night: 0, dolly: 0, rise: 0 }, eye = { x: 0, y: 0, tx: 0, ty: 0 };
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    ratio = Math.min(devicePixelRatio || 1, W > 1500 ? 1.25 : 1.6) * ease;
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const tall = W / H < 1;
    /* The tower keeps its place: left of the name on a wide screen, under it on a tall one */
    const TOWER = .258, w = tall ? Math.max(H * .56 * ASPECT, W * 1.6) : Math.max(W * 1.08, H * .93 * ASPECT), h = w / ASPECT, roof = tall ? H * .905 - h : H * 1.03 - h;
    const left = Math.min(-W * .03, Math.max(W * 1.03 - w, W * (tall ? .5 : .235) - w * TOWER));
    box.place = [left, roof, w, h];
    box.aim = [left + w * .269, roof + h * .325];
    const sh = roof + h * .80 + H * .02, sw = Math.max(W * 1.12, sh * 4.9);
    box.sky = [W * .5 - sw * .4, -H * .02, sw, sh];
    if (box.sky[0] > -W * .05) box.sky[0] = -W * .05;
    /* The name is drawn once, as large as the screen allows */
    const text = lines, cv = document.createElement("canvas"), cx = cv.getContext("2d");
    const side = left + w * .334; // Right edge of the tower
    const base = tall ? roof + h * .085 : roof + h * .70, head = W < 600 ? 122 : 104; // Kept clear of the menu
    const spec = px => `750 ${px}px ${font}`;
    cx.font = spec(100); cx.letterSpacing = "-4.5px";
    const widest = Math.max(...text.map(l => cx.measureText(l).width)) / 100;
    const px = Math.min((tall ? W * .90 : W * .965 - side) / widest, H * (tall ? .19 : .36), (base - head) / 1.6), lead = px * .84;
    const pad = px * .35, nw = widest * px + pad * 2, nh = lead * (text.length - 1) + px * .82 + pad * 2, q = Math.min(ratio, 2400 / nw);
    cv.width = Math.ceil(nw * q); cv.height = Math.ceil(nh * q);
    const write = () => { cx.setTransform(q, 0, 0, q, 0, 0); cx.font = spec(px); cx.letterSpacing = `${-.045 * px}px`; cx.textAlign = "left"; cx.textBaseline = "alphabetic"; text.forEach((l, i) => cx.fillText(l, pad, pad + px * .74 + i * lead)); };
    /* red: the letters, green: their halo */
    cx.fillStyle = "#000"; cx.fillRect(0, 0, cv.width, cv.height);
    cx.globalCompositeOperation = "lighter";
    cx.fillStyle = "#0b0"; cx.filter = `blur(${px * .09 * q}px)`; write(); cx.filter = "none";
    cx.fillStyle = "#f00"; write();
    box.name = [tall ? (W - nw) / 2 : (side + W * .965 - nw) / 2, base - (pad + px * .74 + (text.length - 1) * lead), nw, nh];
    upload(4, "name", cv);
  }
  function draw() {
    queued = false; if (!ready || dead || !W) return;
    eye.x += (eye.tx - eye.x) * .08; eye.y += (eye.ty - eye.y) * .08;
    const r = ratio, m = v => v.map(x => x * r);
    gl.uniform2f(at.size, canvas.width, canvas.height); gl.uniform2f(at.eye, eye.x, eye.y);
    gl.uniform4fv(at.place, m(box.place)); gl.uniform4fv(at.skyBox, m(box.sky)); gl.uniform4fv(at.nameBox, m(box.name));
    gl.uniform2fv(at.aim, m(box.aim));
    const go = Math.min(1, state.dolly * 1.25), k = go * go * (3 - 2 * go);
    gl.uniform2fv(at.land, m([box.aim[0] + (W * .5 - box.aim[0]) * k, box.aim[1] + (H * .45 - box.aim[1]) * k]));
    gl.uniform1f(at.night, state.night); gl.uniform1f(at.dolly, state.dolly * .93); gl.uniform1f(at.rise, state.rise);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const now = performance.now(), gap = now - last; last = now;
    if (drawn && gap < 300) { slow = gap > 30 ? slow + 1 : Math.max(0, slow - .5); if (slow > 3 && ease > .45) { slow = 0; ease *= .75; layout(); ask(); } }
    if (!drawn) { drawn = true; onReady?.(); }
    if (Math.abs(eye.tx - eye.x) + Math.abs(eye.ty - eye.y) > .002) ask();
  }
  const ask = () => { if (!queued && !dead) { queued = true; requestAnimationFrame(draw); } };
  const load = file => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = folder + file; });
  const resize = () => { if (dead) return; const w = canvas.clientWidth, h = canvas.clientHeight; if (w === W && Math.abs(h - H) < 1) return; layout(); ask(); };
  const watch = new ResizeObserver(resize);
  Promise.all([load(small ? "tour-hassan-s.webp" : "tour-hassan.webp"), load("relief.webp"), load("lueur.webp"), load("ciel.webp"), document.fonts.load(`750 100px ${font}`, lines.join(""))]).then(([town, relief, spill, sky]) => {
    if (dead) return;
    upload(0, "town", town); upload(1, "relief", relief); upload(2, "spill", spill); upload(3, "sky", sky);
    layout(); ready = true; watch.observe(canvas); ask();
  }).catch(e => { console.warn("HelloRabat opening:", e.message); canvas.dispatchEvent(new Event("cityfail")); });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); if (dead) return; dead = true; canvas.dispatchEvent(new Event("cityfail")); });
  return {
    set(next) { let moved = false; for (const k in next) if (state[k] !== next[k]) { state[k] = next[k]; moved = true; } if (moved) ask(); },
    look(x, y) { eye.tx = x; eye.ty = y; ask(); },
    stop() { dead = true; watch.disconnect(); gl.getExtension("WEBGL_lose_context")?.loseContext(); }
  };
};
