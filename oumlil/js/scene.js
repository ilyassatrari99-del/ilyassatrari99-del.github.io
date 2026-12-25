/*
 * The dunes, the sky and the camp. Everything is generated in code: no photos, no model files.
 * scene.set(progress) moves through one night: 0 afternoon, 1 sunset, 2 dinner, 3 deep night, 4 sunrise.
 */
function createScene(canvas) {
  const T = THREE;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = T.LinearSRGBColorSpace; // shaders below already output display colours
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(50, 1, 0.3, 4000);

  /* ---------- Dune height field ---------- */
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // One family of ridges: long windward slope, short steep lee slope, sharp crest between them.
  const ridge = (x, z, len, dir, warp, seed) => {
    const c = Math.cos(dir), s = Math.sin(dir), along = -x * s + z * c;
    const u = (x * c + z * s) / len + warp * (noise(x / len * 0.7 + seed, z / len * 0.7) - 0.5) + 0.12 * Math.sin(along / len * 2.1 + seed);
    const f = u - Math.floor(u);
    const p = f < 0.7 ? Math.pow(f / 0.7, 1.55) : 1 - smooth(0, 1, (f - 0.7) / 0.3) * 0.35 - 0.65 * (f - 0.7) / 0.3;
    return p * (0.35 + 0.85 * noise(along / len * 0.55 + seed * 3, Math.floor(u) * 7.3 + seed));
  };
  const rawHeight = (x, z) => {
    const far = Math.hypot(x, z);
    const h = 30 * ridge(x, z, 165, 1.15, 1.5, 3.1) + 11 * ridge(x, z, 62, 0.75, 1.3, 8.4) + 2.2 * ridge(x, z, 21, 1.4, 1.0, 1.7)
      + 26 * smooth(230, 620, far) * noise(x / 240 + 5, z / 240);
    return h * (0.05 + 0.95 * smooth(26, 105, far)); // flat basin for the camp
  };

  const SIZE = 1024, SPAN = 1500;
  const heights = new Float32Array(SIZE * SIZE);
  for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++)
    heights[j * SIZE + i] = rawHeight((i / (SIZE - 1) - 0.5) * SPAN, (j / (SIZE - 1) - 0.5) * SPAN);
  for (let pass = 0; pass < 2; pass++) { // light blur so crests do not look jagged on the mesh
    const src = heights.slice();
    for (let j = 1; j < SIZE - 1; j++) for (let i = 1; i < SIZE - 1; i++) {
      const k = j * SIZE + i;
      heights[k] = (src[k] * 4 + (src[k - 1] + src[k + 1] + src[k - SIZE] + src[k + SIZE]) * 2 + src[k - SIZE - 1] + src[k - SIZE + 1] + src[k + SIZE - 1] + src[k + SIZE + 1]) / 16;
    }
  }
  const at = (i, j) => heights[Math.min(SIZE - 1, Math.max(0, j)) * SIZE + Math.min(SIZE - 1, Math.max(0, i))];
  const heightAt = (x, z) => {
    const u = (x / SPAN + 0.5) * (SIZE - 1), v = (z / SPAN + 0.5) * (SIZE - 1), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  };
  const cell = SPAN / (SIZE - 1), map = new Uint16Array(SIZE * SIZE * 4), half = T.DataUtils.toHalfFloat;
  for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
    const k = (j * SIZE + i) * 4, dx = (at(i + 1, j) - at(i - 1, j)) / (2 * cell), dz = (at(i, j + 1) - at(i, j - 1)) / (2 * cell);
    const l = Math.hypot(dx, 1, dz);
    map[k] = half(heights[k / 4]); map[k + 1] = half(-dx / l); map[k + 2] = half(-dz / l); map[k + 3] = map[k]; // alpha: ground plus tents, used for shadows
  }
  const heightMap = new T.DataTexture(map, SIZE, SIZE, T.RGBAFormat, T.HalfFloatType);
  heightMap.magFilter = heightMap.minFilter = T.LinearFilter;
  heightMap.needsUpdate = true;
  const PHONE = Math.min(innerWidth, innerHeight) < 700;

  /* ---------- Shared shader code ---------- */
  const uniforms = {
    uTime: { value: 0 }, uMap: { value: heightMap }, uCam: { value: new T.Vector3() },
    uZenith: { value: new T.Color() }, uHorizon: { value: new T.Color() }, uSunColor: { value: new T.Color() },
    uAmbient: { value: new T.Color() }, uSun: { value: new T.Vector3() }, uMoon: { value: new T.Vector3(0, 1, 0) },
    uSunLight: { value: 1 }, uNight: { value: 0 }, uFire: { value: 0 }, uMoonLit: { value: 0.3 }, uMoonPhase: { value: 0.1 },
    uFirePos: { value: new T.Vector3(0, heightAt(0, 0) + 0.8, 0) }, uFlicker: { value: 1 }, uPixel: { value: 1 }
  };
  const COMMON = /* glsl */`
    precision highp float;
    uniform float uTime, uSunLight, uNight, uFire, uMoonLit, uMoonPhase, uFlicker, uPixel;
    uniform vec3 uCam, uZenith, uHorizon, uSunColor, uAmbient, uSun, uMoon, uFirePos;
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
    float vn3(vec3 p){ float i = floor(p.z), f = fract(p.z); f = f*f*(3.-2.*f); vec2 o = vec2(37.2, 17.7);
      return mix(vn(p.xy + o * i), vn(p.xy + o * (i + 1.)), f); }
    vec3 skyBase(vec3 d){
      float up = max(d.y, 0.);
      vec3 c = mix(uHorizon, uZenith, 1. - exp(-up * 4.2));
      float s = max(dot(d, uSun), 0.);
      float low = exp(-up * 5.);
      c += uSunColor * (pow(s, 6.) * .22 * low + pow(s, 60.) * .35) * uSunLight;
      return c;
    }
    vec3 finish(vec3 c){
      c = c / (1. + max(max(c.r, max(c.g, c.b)) - .82, 0.));      // soft shoulder, keeps hue
      return c + (h21(gl_FragCoord.xy + fract(uTime)) - .5) / 160.; // dither against banding
    }
    vec3 light(vec3 albedo, vec3 n, vec3 p, float sunShadow, float moonShadow){
      vec3 c = albedo * uAmbient * (.72 + .28 * n.y);
      c += albedo * uSunColor * uSunLight * max(dot(n, uSun), 0.) * sunShadow * 1.35;
      c += albedo * vec3(.42, .52, .85) * uNight * (.05 + .55 * uMoonLit) * max(dot(n, uMoon), 0.) * moonShadow;
      vec3 toFire = uFirePos + vec3(0, 1.2, 0) - p; float fd = length(toFire);
      c += albedo * vec3(1., .46, .14) * uFire * uFlicker * (.35 + .65 * max(dot(n, toFire / fd), 0.)) * 34. / (10. + fd * fd);
      return c;
    }
    vec3 haze(vec3 c, vec3 p){
      vec3 v = p - uCam; float dist = length(v);
      vec3 d = v / dist; d.y = max(d.y, 0.);
      return mix(c, skyBase(normalize(d)), 1. - exp(-pow(dist / 720., 1.6)));
    }`;
  const material = (vertexShader, fragmentShader, extra) =>
    new T.ShaderMaterial(Object.assign({ uniforms, vertexShader: vertexShader, fragmentShader: COMMON + fragmentShader }, extra));

  /* ---------- Sky ---------- */
  const sky = new T.Mesh(new T.PlaneGeometry(2, 2), material(
    `varying vec3 vDir; uniform vec3 uCam;
     void main(){ vec4 p = inverse(projectionMatrix * mat4(mat3(viewMatrix))) * vec4(position.xy, 1., 1.); vDir = p.xyz / p.w; gl_Position = vec4(position.xy, 1., 1.); }`,
    /* glsl */`
    varying vec3 vDir;
    float stars(vec3 d, float scale, float keep){
      vec3 a = abs(d); vec2 uv; float face;
      if (a.x > a.y && a.x > a.z) { uv = d.yz / d.x; face = 1. + step(0., d.x); }
      else if (a.y > a.z) { uv = d.xz / d.y; face = 3. + step(0., d.y); }
      else { uv = d.xy / d.z; face = 5. + step(0., d.z); }
      uv *= scale; vec2 id = floor(uv); vec2 f = fract(uv) - .5;
      float r = h21(id + face * 17.3); if (r > keep) return 0.;
      vec2 o = (vec2(h21(id + 3.1 + face), h21(id + 7.7 + face)) - .5) * .7;
      float mag = pow(h21(id + 11.9), 5.) + .16;
      float px = scale * length(fwidth(d)) * .62;
      float size = max(px * (1. + mag), .02 + .05 * mag);
      float tw = .8 + .2 * sin(uTime * (1.5 + 3. * r / keep) + r * 900.);
      return mag * tw * smoothstep(size, 0., length(f - o)) * 1.25;
    }
    void main(){
      vec3 d = normalize(vDir);
      vec3 c = skyBase(d);
      float sunD = dot(d, uSun), disc = 0.;
      disc = smoothstep(.99930, .99945, sunD) * step(-.02, d.y) * uSunLight;
      if (uNight > .01 && d.y > -.05) {
        float clear = uNight * smoothstep(0., .22, d.y);
        vec3 axis = normalize(vec3(.72, .28, .62));
        float band = dot(d, axis);
        vec3 q = d * 5.;
        float cloud = vn3(q * 1.6) * .45 + vn3(q * 4.1) * .3 + vn3(q * 10.) * .25;
        float rift = smoothstep(.36, .62, vn3(q * 2.2 + 9.) * .6 + vn3(q * 5.3) * .4);
        float milky = exp(-band * band * 16.) * smoothstep(.25, .8, cloud) * mix(.35, 1., rift);
        float wash = 1. - .75 * uMoonLit;                              // moonlight hides faint stars
        c += vec3(.50, .48, .66) * milky * .8 * clear * wash;
        c += vec3(.95, .55, .38) * milky * milky * .3 * clear * wash;
        c += vec3(1., .95, .88) * stars(d, 34., .5) * 2.1 * clear;
        c += vec3(.8, .88, 1.) * stars(d.zxy, 90., .28 + .5 * milky) * 1.3 * clear * wash;
        // Moon with its real phase
        vec3 mx = normalize(cross(vec3(0, 1, 0), uMoon)), my = cross(uMoon, mx);
        vec2 m = vec2(dot(d, mx), dot(d, my)) / .036; float r = length(m);
        if (dot(d, uMoon) > 0.) {
          float glow = exp(-r * .55) * uMoonLit;
          c += vec3(.55, .62, .85) * glow * .5 * uNight;
          if (r < 1.) {
            vec3 n = vec3(m, sqrt(1. - r * r));
            float a = (uMoonPhase - .5) * 6.28318;
            float lit = smoothstep(-.06, .12, dot(n, vec3(-sin(a), 0., cos(a))));
            float seas = .78 + .22 * smoothstep(.3, .7, vn(m * 2.3 + 4.) * .7 + vn(m * 6.) * .3);
            c = mix(c, mix(vec3(.07, .09, .17), vec3(1., .97, .9) * seas, lit), smoothstep(1., .94, r) * uNight);
          }
        }
      }
      gl_FragColor = vec4(mix(finish(c), mix(uSunColor, vec3(1., .98, .88), .8), disc), 1.);
    }`, { depthTest: false, depthWrite: false }));
  sky.frustumCulled = false; sky.renderOrder = -10;
  scene.add(sky);

  /* ---------- Sand: a polar grid that follows the camera, dense near it and coarse far away ---------- */
  const RINGS = PHONE ? 330 : 470, SEGMENTS = PHONE ? 380 : 580, pos = new Float32Array((RINGS + 1) * SEGMENTS * 3), index = [];
  for (let r = 0; r <= RINGS; r++) {
    const d = r === 0 ? 0 : 1.2 * Math.pow(1500 / 1.2, (r - 1) / (RINGS - 1));
    for (let s = 0; s < SEGMENTS; s++) {
      const a = s / SEGMENTS * Math.PI * 2, k = (r * SEGMENTS + s) * 3;
      pos[k] = Math.cos(a) * d; pos[k + 2] = Math.sin(a) * d;
      if (r < RINGS) { const n = (s + 1) % SEGMENTS, A = r * SEGMENTS + s, B = r * SEGMENTS + n; index.push(A, B, A + SEGMENTS, B, B + SEGMENTS, A + SEGMENTS); }
    }
  }
  const sandGeo = new T.BufferGeometry();
  sandGeo.setAttribute('position', new T.BufferAttribute(pos, 3)); sandGeo.setIndex(index);
  const SAMPLE = `uniform sampler2D uMap; vec4 ground(vec2 p){ return texture2D(uMap, p / ${SPAN}. * ${((SIZE - 1) / SIZE).toFixed(6)} + .5); }`;
  const sand = new T.Mesh(sandGeo, material(
    `${SAMPLE} uniform vec3 uCam; varying vec3 vP;
     void main(){ vP = position; vP.xz += uCam.xz; vP.y = ground(vP.xz).r; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
    SAMPLE + /* glsl */`
    varying vec3 vP;
    float shade(vec3 l){
      if (l.y < .004) return 0.;
      float s = 1., t = 1.2; vec3 o = vec3(vP.x, ground(vP.xz).r, vP.z);
      for (int i = 0; i < 22; i++) {
        vec3 q = o + l * t; float gap = q.y + .15 - ground(q.xz).a;
        s = min(s, gap / t * 26. + .5); if (s < 0.) return 0.;
        t *= 1.27;
      }
      return clamp(s, 0., 1.);
    }
    void main(){
      vec4 g = ground(vP.xz);
      vec3 n = normalize(vec3(g.g, sqrt(max(0., 1. - g.g*g.g - g.b*g.b)), g.b));
      float dist = length(vP - uCam);
      // Wind ripples: real geometry is too fine, so bend the normal instead
      float near = exp(-dist / 34.) * smoothstep(.80, .93, n.y);
      vec2 w = vP.xz + 1.3 * vec2(vn(vP.xz * .35), vn(vP.xz * .35 + 7.)) + .25 * vec2(vn(vP.xz * 1.7), 0.);
      float wave = dot(w, normalize(vec2(.55, .83))) * 21.;
      n = normalize(n + vec3(.55, 0., .83) * cos(wave) * .2 * near);
      float grain = h21(floor(vP.xz * 90.));
      n = normalize(n + (vec3(grain, h21(floor(vP.zx * 90.)), .5) - .5) * .16 * exp(-dist / 9.));
      float tone = vn(vP.xz * .018) * .6 + vn(vP.xz * .11) * .4;
      vec3 albedo = mix(vec3(.80, .45, .23), vec3(.95, .64, .37), tone);
      albedo *= .95 + .05 * sin(wave) * near + .05 * (grain - .5) * exp(-dist / 14.);
      vec3 c = light(albedo, n, vP, uSunLight > .01 ? shade(uSun) : 0., uNight > .2 ? shade(uMoon) : 0.);
      vec3 v = normalize(uCam - vP);
      c += uSunColor * uSunLight * pow(max(dot(reflect(-uSun, n), v), 0.), 9.) * .13;   // low sun sheen
      gl_FragColor = vec4(finish(haze(c, vP)), 1.);
    }`));
  sand.frustumCulled = false;
  scene.add(sand);

  /* ---------- Camp: tents, rugs, cushions and lanterns merged into one mesh ---------- */
  const P = [], N = [], C = [], G = [];
  const v3 = (x, y, z) => new T.Vector3(x, y, z);
  function tri(m, a, b, c, col, glow) {
    const p = [a, b, c].map(q => q.clone().applyMatrix4(m));
    const n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
    p.forEach((q, i) => { P.push(q.x, q.y, q.z); N.push(n.x, n.y, n.z); C.push(col.r, col.g, col.b); G.push(Array.isArray(glow) ? glow[i] : glow || 0); });
  }
  const quad = (m, a, b, c, d, col, glow = 0) => {
    const g = Array.isArray(glow) ? glow : [glow, glow, glow, glow];
    tri(m, a, b, c, col, [g[0], g[1], g[2]]); tri(m, a, c, d, col, [g[0], g[2], g[3]]);
  };
  const box = (m, x, y, z, w, h, d, col, glow) => {
    const [a, b, c, e, f, g, i, j] = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(k => v3(x + k[0]*w/2, y + k[1]*h/2, z + k[2]*d/2));
    quad(m, f, g, i, j, col, glow); quad(m, b, a, e, c, col, glow); quad(m, a, f, j, e, col, glow); quad(m, g, b, c, i, col, glow); quad(m, j, i, c, e, col, glow); quad(m, a, b, g, f, col, glow);
  };
  const col = h => { const c = new T.Color(); const n = parseInt(h.slice(1), 16); c.r = (n >> 16) / 255; c.g = (n >> 8 & 255) / 255; c.b = (n & 255) / 255; return c; };
  const CANVAS = col('#efe3d0'), TRIM = col('#3a2430'), LIGHT = col('#ffb765'), RUG = [col('#a5283a'), col('#c8742c'), col('#2f4a6d')], WOOD = col('#4a2f22');
  const lanterns = [];

  function tent(x, z, w, d, face) {
    const y = heightAt(x, z) - 0.05;
    const m = new T.Matrix4().makeRotationY(face).setPosition(x, y, z);
    const W = w / 2, D = d / 2, H = 2.15, peak = 1.5 + d * 0.28, door = Math.min(1.5, w * 0.2);
    { // stamp the tent into the shadow height map
      const cs = Math.cos(face), sn = Math.sin(face);
      for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) {
        const gi = Math.round((x / SPAN + .5) * (SIZE - 1)) + i, gj = Math.round((z / SPAN + .5) * (SIZE - 1)) + j;
        const wx = (gi / (SIZE - 1) - .5) * SPAN - x, wz = (gj / (SIZE - 1) - .5) * SPAN - z;
        const lx = Math.abs(wx * cs - wz * sn) / W, lz = Math.abs(wx * sn + wz * cs) / D;
        if (lx < 1 && lz < 1) map[(gj * SIZE + gi) * 4 + 3] = half(y + H + peak * .8 * (1 - Math.max(lx, lz)));
      }
    }
    // walls, lit from inside: glow is strongest low down
    const wall = (ax, az, bx, bz) => {
      const n = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / 0.8));
      for (let i = 0; i < n; i++) {
        const a = i / n, b = (i + 1) / n, X = t => ax + (bx - ax) * t, Z = t => az + (bz - az) * t;
        quad(m, v3(X(a), 0, Z(a)), v3(X(b), 0, Z(b)), v3(X(b), H * .8, Z(b)), v3(X(a), H * .8, Z(a)), CANVAS, [.2, .2, .1, .1]);
        quad(m, v3(X(a), H * .8, Z(a)), v3(X(b), H * .8, Z(b)), v3(X(b), H, Z(b)), v3(X(a), H, Z(a)), i % 2 ? TRIM : CANVAS, .04);
      }
    };
    wall(-W, D, -door, D); wall(door, D, W, D); wall(W, D, W, -D); wall(W, -D, -W, -D); wall(-W, -D, -W, D);
    // doorway: warm room behind two tied curtains
    quad(m, v3(-door, 0, D - .5), v3(door, 0, D - .5), v3(door, H, D - .5), v3(-door, H, D - .5), LIGHT, [.75, .75, 1.15, 1.15]);
    quad(m, v3(-door, 0, D), v3(-door, 0, D - .5), v3(-door, H, D - .5), v3(-door, H, D), LIGHT, .6);
    quad(m, v3(door, 0, D - .5), v3(door, 0, D), v3(door, H, D), v3(door, H, D - .5), LIGHT, .6);
    tri(m, v3(-door, H, D + .02), v3(-door, .7, D + .02), v3(-door * .1, H, D + .02), CANVAS, .16);
    tri(m, v3(door, H, D + .02), v3(door * .1, H, D + .02), v3(door, .7, D + .02), CANVAS, .16);
    // roof: sags between the eaves and the ridge poles
    const nx = 18, nz = 12, e = .45, ridge = Math.max(0, W - D);
    const roof = (i, j) => {
      const px = (i / nx * 2 - 1) * (W + e), pz = (j / nz * 2 - 1) * (D + e);
      const tx = Math.max(0, Math.abs(px) - ridge) / (D + e), tz = Math.abs(pz) / (D + e);
      const t = 1 - Math.min(1, Math.max(tx, tz));
      return v3(px, H - .12 + peak * (t * .45 + .55 * Math.pow(t, 2.4)), pz);
    };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) quad(m, roof(i, j), roof(i, j + 1), roof(i + 1, j + 1), roof(i + 1, j), CANVAS, .07);
    // scalloped edge
    const edge = (ax, az, bx, bz) => { const n = Math.round(Math.hypot(bx - ax, bz - az) / .5);
      for (let i = 0; i < n; i++) { const p = t => [ax + (bx - ax) * t / n, az + (bz - az) * t / n], [q, r] = [p(i), p(i + 1)], s = p(i + .5);
        tri(m, v3(q[0], H - .1, q[1]), v3(s[0], H - .5, s[1]), v3(r[0], H - .1, r[1]), i % 2 ? TRIM : CANVAS, .03); } };
    const a = W + e, b = D + e; edge(-a, b, a, b); edge(a, b, a, -b); edge(a, -b, -a, -b); edge(-a, -b, -a, b);
    // porch rug and lanterns
    const L = 2.6, rw = door * 1.5;
    for (let i = 0; i < 7; i++) quad(m, v3(-rw, .1, D + .3 + L * i / 7), v3(-rw, .1, D + .3 + L * (i + 1) / 7), v3(rw, .1, D + .3 + L * (i + 1) / 7), v3(rw, .1, D + .3 + L * i / 7), RUG[[0, 1, 0, 2, 0, 1, 0][i]]);
    for (const s of [-1, 1]) lantern(m, s * (rw + .4), D + 1.6);
  }
  function lantern(m, x, z) {
    box(m, x, .3, z, .26, .4, .26, LIGHT, 1.2); box(m, x, .53, z, .32, .06, .32, WOOD); box(m, x, .08, z, .32, .06, .32, WOOD);
    lanterns.push(v3(x, .35, z).applyMatrix4(m));
  }

  const RADIUS = 21;
  [[-2.62, 7, 5], [-2.05, 7, 5], [-1.5, 12, 6.5], [-.95, 7, 5], [-.4, 7, 5], [.2, 5, 4.4], [-3.2, 5, 4.4]].forEach(([a, w, d]) => {
    const r = w > 10 ? RADIUS + 4 : RADIUS, x = Math.cos(a) * r, z = Math.sin(a) * r;
    tent(x, z, w, d, Math.atan2(-x, -z));
  });
  for (let i = 0; i < 26; i++) { // lantern path out of the camp
    const t = i >> 1, x = (i % 2 ? 1.4 : -1.4) + Math.sin(t * .35) * 2.4, z = 9 + t * 3.1;
    lantern(new T.Matrix4().setPosition(0, heightAt(x, z), 0), x, z);
  }
  // fire pit seating
  const y0 = heightAt(0, 0);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + .13, r = 4.2, m = new T.Matrix4().makeRotationY(-a).setPosition(Math.cos(a) * r, y0, Math.sin(a) * r);
    box(m, 0, .02, 0, 1.7, .06, 2.1, RUG[i % 3]); box(m, .15, .24, 0, .75, .36, .75, i % 2 ? CANVAS : RUG[(i + 1) % 3]);
  }
  for (let i = 0; i < 7; i++) box(new T.Matrix4().makeRotationY(i * .9).multiply(new T.Matrix4().makeRotationZ(.5)).setPosition(0, y0 + .22, 0), 0, 0, 0, 1.3, .17, .17, WOOD, .15);

  const campGeo = new T.BufferGeometry();
  [['position', P, 3], ['normal', N, 3], ['aColor', C, 3], ['aGlow', G, 1]].forEach(([n, a, s]) => campGeo.setAttribute(n, new T.Float32BufferAttribute(a, s)));
  scene.add(new T.Mesh(campGeo, material(
    `attribute vec3 aColor; attribute float aGlow; varying vec3 vP, vN, vC; varying float vG;
     void main(){ vP = position; vN = normal; vC = aColor; vG = aGlow; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
    /* glsl */`
    varying vec3 vP, vN, vC; varying float vG;
    void main(){
      vec3 n = normalize(vN); if (dot(n, uCam - vP) < 0.) n = -n;
      vec3 c = light(vC, n, vP, 1., 1.);
      c += vC * vec3(1., .62, .30) * vG * uFire * 1.25;
      gl_FragColor = vec4(finish(haze(c, vP)), 1.);
    }`, { side: T.DoubleSide })));

  /* ---------- Contact shadows under tents would need a shadow map; lantern halos do more for the mood ---------- */
  const haloGeo = new T.BufferGeometry().setFromPoints(lanterns);
  const halos = new T.Points(haloGeo, material(
    `uniform float uPixel; void main(){ vec4 p = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = clamp(uPixel * 1.9 / -p.z, 3., 260.); }`,
    `void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 2.6); gl_FragColor = vec4(vec3(1., .58, .24) * a * uFire * .6, 1.); }`,
    { blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
  halos.frustumCulled = false; scene.add(halos);

  /* ---------- Fire ---------- */
  const flame = new T.Mesh(new T.PlaneGeometry(2.1, 2.9), material(
    `varying vec2 vUv; uniform vec3 uFirePos, uCam;
     void main(){ vUv = uv; vec3 f = normalize(vec3(uCam.x - uFirePos.x, 0., uCam.z - uFirePos.z)); vec3 r = vec3(f.z, 0., -f.x);
       vec3 p = uFirePos + r * position.x + vec3(0., position.y + .75, 0.) + f * .3; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    /* glsl */`
    varying vec2 vUv;
    void main(){
      vec2 u = vec2((vUv.x - .5) * 2., vUv.y);
      float n = vn(vec2(u.x * 2.4, u.y * 2.2 - uTime * 2.4)) * .6 + vn(vec2(u.x * 5., u.y * 4.6 - uTime * 4.1)) * .4;
      u.x += (n - .5) * .75 * u.y;
      float body = 1. - abs(u.x) / (.62 * pow(1. - u.y, .75) + .001) ;
      float a = smoothstep(0., .55, body + (n - .55) * 1.1) * smoothstep(0., .08, u.y) * smoothstep(1., .5, u.y);
      vec3 c = mix(vec3(1., .26, .04), vec3(1., .83, .42), smoothstep(.25, .95, a * (1.25 - u.y)));
      gl_FragColor = vec4(c * a * uFire, a);
    }`, { blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
  flame.frustumCulled = false; scene.add(flame);

  const sparkGeo = new T.BufferGeometry(), sp = [];
  for (let i = 0; i < 46; i++) sp.push(Math.random(), Math.random(), Math.random());
  sparkGeo.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  const sparks = new T.Points(sparkGeo, material(
    `uniform float uTime, uPixel; uniform vec3 uFirePos; varying float vA;
     void main(){ float t = fract(position.x + uTime * (.12 + .12 * position.y)); float a = position.z * 6.283;
       vec3 p = uFirePos + vec3(cos(a + t * 3.) * (.2 + t * 1.5), .4 + t * 7., sin(a + t * 4.) * (.2 + t * 1.5)); vA = (1. - t) * smoothstep(0., .1, t);
       vec4 q = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp(uPixel * .07 / -q.z, 1.5, 9.); }`,
    `varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .6, .25) * max(0., 1. - d) * vA * 1.6 * uFire, 1.); }`,
    { blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
  sparks.frustumCulled = false; scene.add(sparks);

  /* ---------- Camel caravan ---------- */
  function camelTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    // body with one hump, long neck and head facing right
    g.beginPath(); g.moveTo(96, 262);
    g.bezierCurveTo(92, 214, 128, 196, 164, 190); g.bezierCurveTo(190, 150, 214, 126, 238, 130); g.bezierCurveTo(264, 134, 276, 176, 304, 200);
    g.bezierCurveTo(340, 222, 366, 214, 380, 176); g.bezierCurveTo(390, 146, 392, 122, 404, 104);
    g.bezierCurveTo(408, 92, 420, 88, 432, 92); g.bezierCurveTo(452, 98, 470, 104, 480, 116); g.bezierCurveTo(482, 128, 470, 134, 456, 131);
    g.bezierCurveTo(440, 130, 430, 134, 424, 146); g.bezierCurveTo(414, 190, 404, 238, 372, 262); g.bezierCurveTo(350, 278, 330, 284, 312, 286);
    g.bezierCurveTo(260, 300, 190, 300, 150, 286); g.bezierCurveTo(120, 284, 100, 280, 96, 262); g.fill();
    g.beginPath(); g.moveTo(408, 98); g.lineTo(404, 78); g.lineTo(418, 90); g.fill();              // ear
    g.lineWidth = 7; g.beginPath(); g.moveTo(98, 232); g.quadraticCurveTo(78, 260, 84, 306); g.stroke(); // tail
    const leg = (pts, w) => { for (let i = 1; i < pts.length; i++) { g.lineWidth = w[i - 1]; g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); } };
    leg([[130, 262], [112, 352], [128, 408], [112, 492]], [40, 21, 14]); leg([[160, 270], [176, 352], [170, 410], [190, 490]], [38, 20, 14]);
    leg([[326, 266], [312, 356], [314, 410], [296, 492]], [34, 19, 14]); leg([[350, 256], [366, 350], [372, 410], [384, 488]], [34, 19, 14]);
    [[112, 494], [190, 492], [296, 494], [386, 490]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x + 5, y, 15, 8, 0, 0, 7); g.fill(); });
    // saddle blanket and rider
    g.beginPath(); g.moveTo(176, 172); g.quadraticCurveTo(236, 104, 290, 178); g.lineTo(296, 262); g.lineTo(178, 262); g.fill();
    g.beginPath(); g.moveTo(206, 150); g.quadraticCurveTo(204, 72, 236, 66); g.quadraticCurveTo(268, 72, 270, 150); g.fill();
    g.beginPath(); g.ellipse(238, 46, 20, 23, 0, 0, 7); g.fill();
    const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
  }
  const caravan = [], caravanMat = new T.ShaderMaterial({
    uniforms: Object.assign({ uTex: { value: camelTexture() } }, uniforms), transparent: true, side: T.DoubleSide,
    vertexShader: `varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: COMMON + `uniform sampler2D uTex; varying vec2 vUv; varying vec3 vP;
      void main(){ float a = texture2D(uTex, vUv).a; if (a < .06) discard; vec3 c = light(vec3(.20, .11, .09), vec3(0., 1., 0.), vP, .35, 1.); gl_FragColor = vec4(finish(haze(c, vP)), a); }`
  });
  const camelGeo = new T.PlaneGeometry(3.1, 3.1).scale(-1, 1, 1).translate(0, 1.42, 0);
  for (let i = 0; i < 6; i++) { const m = new T.Mesh(camelGeo, caravanMat); caravan.push(m); scene.add(m); }
  // Follow the crest between the camp and the setting sun
  const crest = x => { let best = -1e9, bz = 0; for (let z = -165; z < -70; z += 1) { const h = heightAt(x, z) - Math.abs(z + 112) * .12; if (h > best) { best = h; bz = z; } } return bz; };
  const crestZ = []; for (let x = -160; x <= 160; x += 4) crestZ.push(crest(x));
  for (let k = 0; k < 6; k++) for (let i = 1; i < crestZ.length - 1; i++) crestZ[i] = (crestZ[i - 1] + 2 * crestZ[i] + crestZ[i + 1]) / 4;
  const crestAt = x => { const u = Math.min(79.9, Math.max(0, (x + 160) / 4)), i = Math.floor(u); return crestZ[i] + (crestZ[i + 1] - crestZ[i]) * (u - i); };

  /* ---------- One night, as keyframes ---------- */
  const rgb = h => { const c = col(h); return [c.r, c.g, c.b]; };
  //    t     zenith     horizon    sun        ambient    sunLight night fire  sun elevation / azimuth (0 = west)
  const LOOK = [
    [0.0, '#2c67a3', '#eec08a', '#ffdfae', '#93a0b8', 1.00, 0.0, 0.0, 27, 66],
    [0.55, '#4a6fa6', '#ffb666', '#ffbe72', '#8a86a4', 1.00, 0.0, 0.1, 17, 34],
    [1.0, '#434a86', '#ff9350', '#ff9444', '#7f6a90', 1.0, 0.0, 0.5, 10.5, 11],
    [1.3, '#262a62', '#d9606a', '#ff6a3a', '#5a4a78', 0.3, 0.12, 0.8, 5, 9],
    [1.65, '#10153f', '#4d3566', '#ff6a3a', '#2c2a56', 0.0, 0.75, 1.0, -9, 5],
    [2.0, '#070b26', '#1f2350', '#000000', '#2b3166', 0.0, 1.0, 1.0, -20, 0],
    [3.1, '#050820', '#171c45', '#000000', '#262c5e', 0.0, 1.0, 0.8, -20, 0],
    [3.5, '#1c2759', '#8a5478', '#ff9a6a', '#3c3a66', 0.0, 0.45, 0.5, -8, 180],
    [3.75, '#38508c', '#f08f78', '#ffa46a', '#6f6a92', 0.35, 0.05, 0.2, 0.5, 176],
    [4.0, '#38699f', '#fbb87c', '#ffc27e', '#8a8cab', 1.00, 0.0, 0.0, 10, 168]
  ].map(k => [k[0], rgb(k[1]), rgb(k[2]), rgb(k[3]), rgb(k[4]), ...k.slice(5)]);
  //    t   camera x, metres above ground, z   look-at x, y, z   field of view
  const PATH = [
    [0.0, -44, 7, 83, 4, 6, -14, 48],
    [1.0, 14, 5.5, 58, -4, 12, -110, 44],
    [1.5, 9, 3.2, 30, -1, 5, -20, 50],
    [2.0, 6.5, 2.1, 13.5, -2.5, 4.4, -14, 58],
    [2.6, 9, 1.8, 10, -14, 26, -20, 64],
    [3.1, 2, 1.8, 13, -26, 40, 12, 66],
    [3.5, 22, 6, -40, -6, 15, 20, 56],
    [4.0, 30, 7, -84, 2, 9, 20, 48]
  ];
  const lerp = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;
  function sample(keys, t, ease) {
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    let k = Math.min(1, Math.max(0, (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]))); if (ease) k = k * k * (3 - 2 * k);
    return keys[i].map((v, n) => lerp(v, keys[i + 1][n], k));
  }

  let quality = 1, progress = 0, pointerX = 0, pointerY = 0, px = 0, py = 0;
  const deg = Math.PI / 180, look = new T.Vector3();
  const direction = (el, az, out) => out.set(Math.sin(az * deg) * Math.cos(el * deg), Math.sin(el * deg), -Math.cos(az * deg) * Math.cos(el * deg));

  function render(time) {
    const L = sample(LOOK, progress), p = sample(PATH, progress, true), U = uniforms;
    U.uTime.value = time;
    U.uZenith.value.fromArray(L[1]); U.uHorizon.value.fromArray(L[2]); U.uSunColor.value.fromArray(L[3]); U.uAmbient.value.fromArray(L[4]);
    U.uSunLight.value = L[5]; U.uNight.value = L[6]; U.uFire.value = L[7]; direction(L[8], L[9], U.uSun.value);
    direction(38, -62 + progress * 6, U.uMoon.value);
    U.uFlicker.value = 1 + .1 * Math.sin(time * 9.1) + .07 * Math.sin(time * 15.7 + 1);
    px += (pointerX - px) * .05; py += (pointerY - py) * .05;
    camera.position.set(p[1] + px * 2.2, 0, p[3]);
    camera.position.y = heightAt(camera.position.x, camera.position.z) + p[2] - py * .5;
    look.set(p[4], heightAt(0, 0) + p[5], p[6]);
    const portrait = camera.aspect < 1;
    camera.fov = p[7] * (portrait ? 1.32 : 1); camera.updateProjectionMatrix();
    camera.lookAt(look); camera.updateMatrixWorld();
    U.uCam.value.copy(camera.position);
    U.uPixel.value = renderer.domElement.height / (2 * Math.tan(camera.fov * deg / 2));

    const showCaravan = progress < 1.7;
    caravan.forEach((m, i) => {
      m.visible = showCaravan; if (!showCaravan) return;
      const x = 46 - progress * 58 - time * .12 % 40 + i * 5.2, z = crestAt(x);
      m.position.set(x, heightAt(x, z) - .12 + Math.abs(Math.sin(time * 1.6 + i)) * .07, z);
      m.rotation.set(0, 0, Math.sin(time * 1.6 + i) * .018);
    });
    renderer.render(scene, camera);
  }
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.5 : 1.6) * quality);
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize();
  return {
    render, resize,
    slower() { if (quality > .5) { quality *= .75; resize(); } },
    set(t) { progress = Math.min(4, Math.max(0, t)); },
    pointer(x, y) { pointerX = x; pointerY = y; },
    moon(lit, phase) { uniforms.uMoonLit.value = lit; uniforms.uMoonPhase.value = phase; }
  };
}
