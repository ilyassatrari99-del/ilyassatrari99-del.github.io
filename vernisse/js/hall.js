/* Hall: one long painted wall, a gloss floor, six cars and an arch of light. WebGL2, no libraries.
   Each car is one photograph bent into its real shape (depth and surface direction were measured beforehand),
   so the light can slide over the bodywork and the floor can mirror it. */
(() => {
  const N = 6, WALL = -4.1;
  const COMMON = `#version 300 es
  precision highp float;
  const float PI = 3.14159265;
  uniform vec4 arch;   /* half width, height, where along the car, power */
  uniform vec4 frame;  /* where the car stands: x, z, cos, sin of its angle */
  vec3 toCar(vec3 p) { vec2 q = p.xz - frame.xy; return vec3(q.x * frame.z + q.y * frame.w, p.y, q.x * frame.w - q.y * frame.z); }
  vec3 turn(vec3 d) { return vec3(d.x * frame.z + d.z * frame.w, d.y, d.x * frame.w - d.z * frame.z); }
  const vec3 LAMP = vec3(1., .95, .88);
  float lit(vec3 q, vec3 n, float wrap) { /* light of the arch on a point, from five places along the tube */
    float s = 0.;
    for (int i = 0; i < 5; i++) {
      float k = float(i); vec3 a = i < 1 ? vec3(0., arch.y * .4, -arch.x) : i > 3 ? vec3(0., arch.y * .4, arch.x) : vec3(0., arch.y, (k - 2.) * arch.x * .75);
      a.x = arch.z; vec3 l = a - q; float d = dot(l, l) + .35; s += max((dot(n, l) / sqrt(d) + wrap) / (1. + wrap), 0.) / d;
    }
    return s * arch.w;
  }`,
  ROOM_V = `#version 300 es
  in vec2 uv; out vec2 t; void main() { t = uv * 2. - 1.; gl_Position = vec4(t, 0., 1.); }`,
  ROOM_F = COMMON + `
  in vec2 t; out vec4 o; uniform vec4 view, lens; uniform vec3 paint[${N}]; uniform sampler2D names; uniform vec4 sign[${N}]; uniform vec2 foot; uniform float res, bay; uniform float mark[${N}];
  vec3 coat(float x) { float k = x / bay + .5, i = floor(k), f = fract(k); int a = int(clamp(i, 0., ${N - 1}.)), b = int(clamp(f < .5 ? i - 1. : i + 1., 0., ${N - 1}.));
    float e = min(f, 1. - f) * bay, w = .012; return mix(paint[a], paint[b], .5 - .5 * smoothstep(0., w, e)); }
  vec3 wall(vec3 p, float far, float say) {
    vec3 c = coat(p.x); int i = int(clamp(floor(p.x / bay + .5), 0., ${N - 1}.)); vec4 s = sign[i];
    vec2 q = vec2((p.x - s.x) / s.z + .5, .5 - (p.y - s.y) / s.w); float a = 0.;
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) a = textureLod(names, vec2(q.x, (float(i) + q.y) / ${N}.), log2(max(1., far * 2048. / (s.z * lens.x * res)))).r;
    float l = lit(toCar(p), turn(vec3(0., 0., 1.)), .1), up = smoothstep(7., .0, p.y);
    vec3 base = c * (.32 + .5 * up) + c * LAMP * l * 3.4; float mk = mark[i]; vec3 ink = mix(c, vec3(1.), mk) * (.62 + .3 * up + l * 2.6);
    if (mk < 0.) ink = c * (.2 + l);
    return mix(base, ink, a * say);
  }
  void main() {
    vec3 d = normalize(vec3((t.x - lens.z) / lens.x, (t.y - lens.w) / lens.y, -1.)); vec3 e = view.xyz;
    float hw = (${WALL} - e.z) / d.z, hf = d.y < 0. ? -e.y / d.y : 1e9; vec3 c;
    if (hf < hw) {
      vec3 p = e + d * hf, r = vec3(d.x, -d.y, d.z), m = p + r * ((${WALL} - p.z) / r.z); vec3 q = toCar(p), base = coat(p.x);
      vec2 b = abs(q.xz) - foot; float sd = length(max(b, 0.)) + min(max(b.x, b.y), 0.); float near = smoothstep(-.35, .55, sd), wide = smoothstep(-.8, 2.4, sd);
      float fr = .3 + .6 * pow(1. - max(-d.y, 0.), 4.); vec3 diff = base * (.3 + lit(q, vec3(0., 1., 0.), 0.) * 2.6) * (.35 + .65 * wide);
      float far = smoothstep(16., 2., p.z - ${WALL});
      c = (diff * (1. - fr * .75) * far + wall(m, e.z - ${WALL}, .42) * fr * .8) * mix(.1, 1., near);
      float g = q.x - arch.z; c += LAMP * arch.w * .16 * exp(-g * g * 9.) * step(abs(q.z), arch.x + 1.) * near * smoothstep(arch.x + .9, arch.x * .3, abs(q.z));
    } else c = wall(e + d * hw, e.z - ${WALL}, .92);
    c = c / (1. + max(max(c.r, c.g), c.b) * .16); float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
    o = vec4(sqrt(max(c, 0.)) + n / 180., 1.);
  }`,
  CAR_V = COMMON + `
  in vec2 uv; uniform sampler2D map; uniform vec4 view, lens, shot, move; uniform vec2 range; uniform float flip; out vec2 t; out vec3 q; out vec3 eye;
  void main() { /* shot: focal length, lens centre x, horizon y, eye height, in pixels of the photo; move: size of the photo, x and z of the car's middle */
    t = uv; float iz = mix(range.x, range.y, texture(map, clamp(uv, .004, .996)).b), z = 1. / iz;
    vec3 p = vec3((uv.x * move.x - shot.y) / shot.x * z - move.z, max(shot.w - (uv.y * move.y - shot.z) / shot.x * z, 0.), -z - move.w);
    q = vec3(p.x * frame.z + p.z * frame.w, p.y, p.x * frame.w - p.z * frame.z); p.xz += frame.xy; p.y *= flip; eye = view.xyz;
    p -= view.xyz; float w = -p.z; gl_Position = vec4(p.x * lens.x + lens.z * w, p.y * lens.y + lens.w * w, (w * 60.5 - 60.) / 59.5, w);
  }`,
  CAR_F = COMMON + `
  in vec2 t; in vec3 q, eye; out vec4 o; uniform sampler2D photo, map, gloss; uniform vec3 tint; uniform float flip, show;
  void main() {
    vec4 c = texture(photo, t); if (c.a < .3) discard; vec3 m = texture(map, t).rgb; float g = texture(gloss, t).r;
    vec3 n = vec3(m.rg * 2. - 1., 0.); n.z = sqrt(max(1. - dot(n.xy, n.xy), .0025)); n = turn(normalize(n));
    vec3 e = toCar(eye), v = normalize(e - q), r = reflect(-v, n); vec3 p = c.rgb * c.rgb; float grey = min(min(p.r, p.g), p.b);
    p = (p - grey) + grey * mix(vec3(1.), tint, .5);
    float fr = .16 + .84 * pow(1. - clamp(dot(n, v), 0., 1.), 3.), k = (arch.z - q.x) / r.x, band = 0.;
    if (k > 0.) { vec3 h = q + r * k; vec2 b = abs(vec2(h.z, h.y)) - vec2(arch.x, arch.y); float sd = abs(length(max(b, 0.)) + min(max(b.x, b.y), 0.)), w = .09 + k * .05;
      band = (exp(-sd * sd / (w * w)) + .07 * exp(-sd / (w * 5.))) * smoothstep(-.3, .1, h.y) * exp(-k * .22) * smoothstep(.0, .7, k); }
    float l = lit(q, n, .15);
    p = p * (.42 + l * 3.1 * LAMP) + LAMP * band * g * (.35 + fr) * 1.2 * arch.w + tint * fr * g * .1;
    p *= mix(.45, 1., smoothstep(.0, .35, q.y)); p = p * 1.12 / (1. + max(max(p.r, p.g), p.b) * .36); p = sqrt(p);
    float a = smoothstep(.3, .75, c.a) * show; if (flip < 0.) a *= .42 * smoothstep(1.5, .0, q.y);
    o = vec4(p * a, a);
  }`,
  GLOW_V = `#version 300 es
  precision highp float; in vec4 pos; in vec2 side; uniform vec4 view, lens; out vec3 s; out float k;
  void main() { s = vec3(side, pos.w); k = pos.w; vec3 p = pos.xyz - view.xyz; float w = -p.z; gl_Position = vec4(p.x * lens.x + lens.z * w, p.y * lens.y + lens.w * w, (w * 60.5 - 60.) / 59.5, w); }`,
  GLOW_F = `#version 300 es
  precision highp float; in vec3 s; in float k; uniform float dot2; out vec4 o;
  void main() { float r = dot2 > .5 ? length(s.xy) : abs(s.x), e = dot2 > .5 ? pow(max(1. - r, 0.), 2.6) + .5 * exp(-s.y * s.y * 900.) * pow(max(1. - abs(s.x), 0.), 3.) : smoothstep(.17, .11, r) + .22 * pow(max(1. - r, 0.), 2.5);
    o = vec4(vec3(1., .96, .9) * e * k, 0.); }`;

  class Hall {
    constructor(canvas, wake) {
      const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 is not available');
      this.canvas = canvas; this.wake = wake; this.make();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.make(); wake(); });
    }
    make() {
      const gl = this.gl, program = (v, f, names) => {
        const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s.trim()); gl.compileShader(x); gl.attachShader(p, x); });
        names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error([gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s))].join(' '));
        const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u };
      };
      this.room = program(ROOM_V, ROOM_F, ['uv']); this.car = program(CAR_V, CAR_F, ['uv']); this.glow = program(GLOW_V, GLOW_F, ['pos', 'side']);
      const grid = (X, Y) => { const v = new Float32Array((X + 1) * (Y + 1) * 2), ix = new Uint16Array(X * Y * 6); let n = 0, k = 0;
        for (let y = 0; y <= Y; y++) for (let x = 0; x <= X; x++) { v[n++] = x / X; v[n++] = y / Y; }
        for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const i = y * (X + 1) + x; ix.set([i, i + X + 1, i + 1, i + 1, i + X + 1, i + X + 2], k); k += 6; }
        const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); return { a, n: ix.length }; };
      this.quad = grid(1, 1); this.mesh = grid(180, 90);
      this.free = gl.createVertexArray(); gl.bindVertexArray(this.free); this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); gl.bindVertexArray(null);
      this.tex = {}; this.names = null; if (this.sheet) this.letter(this.sheet);
    }
    upload(img, smooth = true) {
      const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      if (smooth) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smooth ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
    }
    letter(sheet) { this.sheet = sheet; this.names = this.upload(sheet); }
    /* pictures are decoded away from the main thread, then handed over one per frame so nothing stutters */
    load(id) {
      if (this.tex[id]) return this.tex[id]; const T = this.tex, e = T[id] = { ready: false, born: 0 }, dir = `images/cars/${id}`;
      const get = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = u; });
      Promise.all([get(`${dir}.webp`), get(`${dir}-n.webp`), get(`${dir}-g.webp`)]).then(async ([a, b, c]) => {
        const next = () => new Promise(r => requestAnimationFrame(r)); if (T !== this.tex || this.lost) return;
        e.map = this.upload(b, false); e.gloss = this.upload(c, false); await next(); if (T !== this.tex || this.lost) return; e.photo = this.upload(a); e.ready = true; this.wake();
      }).catch(() => { delete T[id]; }); return e;
    }
    use(p, s) { const gl = this.gl, u = p.u; gl.useProgram(p.p); gl.uniform4fv(u.view, s.view); gl.uniform4fv(u.lens, s.lens); if (u.arch) { gl.uniform4fv(u.arch, s.arch); gl.uniform4fv(u.frame, s.frame); } return u; }
    bind(n, t, loc) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, n); }
    /* s: view, lens, paint, sign, foot, mark, cars [{id, shell, frame, tint, arch, show}] , tube, flares. The first car owns the arch. */
    draw(s) {
      const gl = this.gl; if (this.lost || !this.names) return; gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      let u = this.use(this.room, s); gl.uniform3fv(u.paint, s.paint); gl.uniform4fv(u.sign, s.sign); gl.uniform2fv(u.foot, s.foot); gl.uniform1f(u.res, this.canvas.width / 2); gl.uniform1f(u.bay, s.bay); gl.uniform1fv(u.mark, s.mark); this.bind(0, this.names, u.names); gl.bindVertexArray(this.quad.a); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const flip of [-1, 1]) {
        gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
        for (const c of s.cars) { const T = this.tex[c.id]; if (!T || !T.ready) continue; const h = c.shell; u = this.use(this.car, { ...s, frame: c.frame, arch: c.arch });
          gl.uniform4f(u.shot, h.f, h.cx, h.hy, h.eye); gl.uniform4f(u.move, h.w, h.h, h.mid[0], h.mid[2]); gl.uniform2f(u.range, h.lo, h.hi); gl.uniform1f(u.flip, flip); gl.uniform1f(u.show, c.show); gl.uniform3fv(u.tint, c.tint);
          this.bind(0, T.photo, u.photo); this.bind(1, T.map, u.map); this.bind(2, T.gloss, u.gloss); gl.bindVertexArray(this.mesh.a); gl.drawElements(gl.TRIANGLES, this.mesh.n, gl.UNSIGNED_SHORT, 0); }
        gl.depthMask(false); u = this.use(this.glow, s); gl.bindVertexArray(this.free); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
        const put = (d, round) => { if (!d.length) return; if (flip < 0) { d = d.slice(); for (let i = 1; i < d.length; i += 6) { d[i] = -d[i]; d[i + 2] *= .3; } } gl.uniform1f(u.dot2, round); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, d.length / 6); };
        put(s.tube, 0); if (flip > 0) { gl.disable(gl.DEPTH_TEST); put(s.flares, 1); gl.enable(gl.DEPTH_TEST); }
      }
      gl.depthMask(true); gl.bindVertexArray(null);
    }
  }
  Hall.WALL = WALL; window.Hall = Hall;
})();
