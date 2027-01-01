/* Small WebGL2 renderer, no libraries.
   Facade: a photograph cut into quads, with a second photograph of the same building with its lamps on.
   Room: a photograph pushed back by its depth map, seen through an opening of the facade. */
(() => {
  const VIEW = 'uniform vec4 view, lens; vec4 see(vec3 p) { p -= view.xyz; float w = -p.z; return vec4(p.x * lens.x + lens.z * w, p.y * lens.y + lens.w * w, (w * 80.05 - 8.) / 79.95, w); }',
  FV = `#version 300 es
  precision highp float; in vec3 pos; in vec4 dat; out vec2 t; out vec2 k; ${VIEW}
  void main() { t = dat.xy; k = dat.zw; gl_Position = see(pos); }`,
  FF = `#version 300 es
  precision highp float; in vec2 t; in vec2 k; uniform sampler2D dusk, lit; uniform vec2 size; uniform float hour; uniform vec4 hole[7]; uniform float rise[7]; uniform int holes; out vec4 o;
  void main() {
    vec2 uv = t / size; vec3 d = texture(dusk, uv).rgb, l = texture(lit, uv).rgb; float a = 1.;
    for (int i = 0; i < 7; i++) { if (i >= holes) break; vec4 h = hole[i]; float c = (t.x - (h.x + h.z) * .5) / ((h.z - h.x) * .5), e = h.y + rise[i] * c * c, s = max(fwidth(t.x), .3);
      float q = clamp((t.x - h.x) / s, 0., 1.) * clamp((h.z - t.x) / s, 0., 1.) * clamp((t.y - e) / s, 0., 1.) * clamp((h.w - t.y) / s, 0., 1.); a *= 1. - q; }
    if (a < .01) discard;
    vec3 day = pow(d, vec3(.6)) * vec3(1.14, 1.08, 1.) * 1.06, night = d * vec3(.34, .4, .58), c = hour < 0. ? mix(d, day, -hour) : mix(d, night, hour);
    float glow = hour < 0. ? mix(1., .5, -hour) : mix(1., .95, hour);
    c = max(c + (l - d) * k.x * glow, 0.); o = vec4(c * k.y * a, a);
  }`,
  RV = `#version 300 es
  precision highp float; in vec2 uv; uniform sampler2D depth; uniform vec3 eye; uniform vec4 pic; uniform vec2 far; out vec2 t; ${VIEW}
  void main() { t = uv; float m = texture(depth, clamp(uv, .004, .996)).r, n = (1. / (m * .74 + .26) - 1.) / 2.846;
    vec3 q = vec3(pic.x + (uv.x - .5) * pic.z, pic.y + (.5 - uv.y) * pic.w, eye.z - far.x); gl_Position = see(eye + (q - eye) * (1. + far.y * n / far.x)); }`,
  RF = `#version 300 es
  precision highp float; in vec2 t; uniform sampler2D photo; uniform vec2 light; uniform vec3 tint; out vec4 o;
  void main() { o = vec4(texture(photo, t).rgb * light.x * tint * light.y, light.y); }`,
  SV = `#version 300 es
  precision highp float; in vec3 pos; in vec4 dat; out vec4 c; ${VIEW}
  void main() { c = dat; gl_Position = see(pos); }`,
  SF = `#version 300 es
  precision highp float; in vec4 c; out vec4 o; void main() { o = vec4(c.rgb * c.a, c.a); }`;
  class Engine {
    constructor(canvas, wake) {
      const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 is not available');
      this.canvas = canvas; this.wake = wake; this.tex = {}; this.make();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.tex = {}; this.make(); wake(); });
    }
    make() {
      const gl = this.gl, prog = (v, f, names) => {
        const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s.trim()); gl.compileShader(x); gl.attachShader(p, x); });
        names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
        const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u };
      };
      this.face = prog(FV, FF, ['pos', 'dat']); this.room = prog(RV, RF, ['uv']); this.solid = prog(SV, SF, ['pos', 'dat']);
      const X = 240, Y = 160, v = new Float32Array((X + 1) * (Y + 1) * 2), ix = new Uint32Array(X * Y * 6); let n = 0, k = 0;   /* the mesh runs 10 % past the photo, mirrored, so a leaning camera never meets an edge */
      for (let y = 0; y <= Y; y++) for (let x = 0; x <= X; x++) { v[n++] = x / X * 1.2 - .1; v[n++] = y / Y * 1.2 - .1; }
      for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const i = y * (X + 1) + x; ix.set([i, i + X + 1, i + 1, i + 1, i + X + 1, i + X + 2], k); k += 6; }
      this.count = ix.length; this.grid = gl.createVertexArray(); gl.bindVertexArray(this.grid); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
      this.free = gl.createVertexArray(); gl.bindVertexArray(this.free); this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); gl.bindVertexArray(null);
      this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    }
    /* returns the texture once the picture is there, otherwise null */
    get(src, mirror) {
      const c = this.tex; if (c[src]) return c[src].t; const e = c[src] = { t: null }, i = new Image(); i.decoding = 'async';
      const up = () => { if (c !== this.tex || this.lost) return; const gl = this.gl, t = e.t = gl.createTexture(), w = mirror ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
        if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); this.wake(); };
      i.onload = () => i.decode ? i.decode().then(up, up) : up(); i.onerror = () => { delete c[src]; e.bad = true; }; i.src = src; return null;
    }
    drop(src) { const e = this.tex[src]; if (e && e.t) { this.gl.deleteTexture(e.t); delete this.tex[src]; } }
    start(view, tan, sx = 0) {
      const gl = this.gl, W = this.canvas.width, H = this.canvas.height; this.tan = tan; this.view = [view.x, view.y, view.z, 0]; this.lens = [H / W / tan, 1 / tan, sx, 0];
      gl.viewport(0, 0, W, H); gl.clearColor(.03, .025, .045, 1); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
    near() { this.gl.clear(this.gl.DEPTH_BUFFER_BIT); }
    /* world point to canvas fractions, null when behind the camera */
    spot(x, y, z) { const [a, b, c] = this.view, w = c - z; if (w < .06) return null; return [((x - a) * this.lens[0] / w + this.lens[2] + 1) / 2, (1 - (y - b) * this.lens[1] / w) / 2]; }
    clip(r) { const gl = this.gl, W = this.canvas.width, H = this.canvas.height; if (!r) return gl.disable(gl.SCISSOR_TEST), true; const x0 = Math.max(0, Math.floor(r[0] * W)), x1 = Math.min(W, Math.ceil(r[2] * W)), y0 = Math.max(0, Math.floor(r[1] * H)), y1 = Math.min(H, Math.ceil(r[3] * H)); if (x1 <= x0 || y1 <= y0) return false; gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, H - y1, x1 - x0, y1 - y0); return true; }
    use(p) { const gl = this.gl; gl.useProgram(p.p); gl.uniform4fv(p.u.view, this.view); gl.uniform4fv(p.u.lens, this.lens); }
    send(list) { const gl = this.gl, d = []; for (const q of list) for (const i of [0, 1, 2, 0, 2, 3]) d.push(...q[i]); gl.bindVertexArray(this.free); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, list.length * 6); }
    facade(list, dusk, lit, size, hour, holes = []) {
      const gl = this.gl, { u } = this.face; this.use(this.face); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lit); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dusk); gl.uniform1i(u.dusk, 0); gl.uniform1i(u.lit, 1); gl.uniform2f(u.size, size.w, size.h); gl.uniform1f(u.hour, hour); gl.uniform1i(u.holes, holes.length);
      if (holes.length) { gl.uniform4fv(u.hole, holes.flatMap(h => h.slice(0, 4))); gl.uniform1fv(u.rise, holes.map(h => h[4] || 0)); } this.send(list);
    }
    solids(list) { this.use(this.solid); this.send(list); }
    photo(photo, depth, eye, pic, far, light, alpha, tint) {
      const gl = this.gl, { u } = this.room; this.use(this.room); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, depth); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, photo); gl.uniform1i(u.photo, 0); gl.uniform1i(u.depth, 1);
      gl.uniform3fv(u.eye, eye); gl.uniform4fv(u.pic, pic); gl.uniform2fv(u.far, far); gl.uniform2f(u.light, light, alpha); gl.uniform3fv(u.tint, tint); gl.bindVertexArray(this.grid); gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_INT, 0);
    }
  }
  window.Engine = Engine;
})();
