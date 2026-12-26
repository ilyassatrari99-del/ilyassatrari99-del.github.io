/* Depth: a small WebGL2 renderer for photographs with a depth map.
   A photo becomes a fine mesh pushed back by its depth, so a camera can move inside it. No libraries. */
(() => {
  const MESH_V = `#version 300 es
  precision highp float;
  in vec2 uv; uniform sampler2D depth; uniform vec4 view, lens; uniform vec4 a, b, c; uniform int kind; out vec2 t;
  void main() {
    t = uv; float m = texture(depth, clamp(uv, .002, .998)).r; vec3 p;
    if (kind == 0) { /* room: a.xyz = where the photo was taken from, a.w = nearest depth, b = width, height (as tangents), far ratio */
      float d = a.w / (m * (1. - b.z) + b.z); p = a.xyz + vec3((uv.x - .5) * b.x * d, (.5 - uv.y) * b.y * d, -d);
    } else { /* wall: a = left, top, width, height; b = relief, eye distance, eye x, eye y */
      float e = smoothstep(0., .16, uv.x) * smoothstep(0., .16, 1. - uv.x), z = m * b.x * e;
      vec2 q = vec2(a.x + uv.x * a.z, a.y - uv.y * a.w); p = vec3(b.zw + (q - b.zw) * (b.y - z) / b.y, z);
    }
    p -= view.xyz; float w = -p.z; gl_Position = vec4(p.x * lens.x + lens.z * w, p.y * lens.y + lens.w * w, (w * 40.01 - .8) / 39.99, w);
  }`, MESH_F = `#version 300 es
  precision highp float; in vec2 t; uniform sampler2D photo; uniform vec2 light; out vec4 o;
  void main() { vec4 c = texture(photo, t); if (c.a < .01) discard; o = vec4(c.rgb * light.x, c.a) * light.y; }`,
  FLAT_V = `#version 300 es
  precision highp float; in vec3 pos; in vec3 uvl; uniform vec4 view, lens; out vec3 t;
  void main() { t = uvl; vec3 p = pos - view.xyz; float w = -p.z; gl_Position = vec4(p.x * lens.x + lens.z * w, p.y * lens.y + lens.w * w, (w * 40.01 - .8) / 39.99, w); }`,
  FLAT_F = `#version 300 es
  precision highp float; in vec3 t; uniform sampler2D photo; uniform vec4 tint; out vec4 o;
  void main() { vec4 c = tint.a > 1.5 ? vec4(tint.rgb, 1.) : texture(photo, t.xy); if (c.a < .3) discard; o = vec4(c.rgb * t.z, c.a) * min(tint.a, 1.); }`;

  class Depth {
    constructor(canvas, wake) {
      const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false }); if (!gl) throw new Error('WebGL2 is not available');
      this.canvas = canvas; this.wake = wake; this.cache = {}; this.make();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.cache = {}; this.make(); wake(); });
    }
    make() {
      const gl = this.gl, program = (v, f, names) => {
        const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s.trim()); gl.compileShader(x); gl.attachShader(p, x); });
        names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
        const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
      };
      this.mesh = program(MESH_V, MESH_F, ['uv']); this.flat = program(FLAT_V, FLAT_F, ['pos', 'uvl']);
      /* the grid runs a little past the photo; the texture mirrors there, so a leaning camera never sees an edge */
      const X = 260, Y = 180, v = new Float32Array((X + 1) * (Y + 1) * 2), ix = new Uint32Array(X * Y * 6); let n = 0, k = 0;
      for (let y = 0; y <= Y; y++) for (let x = 0; x <= X; x++) { v[n++] = x / X; v[n++] = y / Y; }
      for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const i = y * (X + 1) + x; ix.set([i, i + X + 1, i + 1, i + 1, i + X + 1, i + X + 2], k); k += 6; }
      const w = v.map(q => q * 1.2 - .1), vao = data => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); return a; };
      this.exact = vao(v); this.wider = vao(w); this.count = ix.length;
      this.free = gl.createVertexArray(); gl.bindVertexArray(this.free); this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindVertexArray(null);
      this.aniso = gl.getExtension('EXT_texture_filter_anisotropic'); this.blank = this.upload(new ImageData(1, 1));
    }
    upload(img, mirror) {
      const gl = this.gl, t = gl.createTexture(), wrap = mirror ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t;
    }
    /* asks for a picture; returns its texture once it is there, otherwise null */
    get(src, mirror) {
      const c = this.cache; if (c[src]) return c[src].t; const e = c[src] = { t: null }, i = new Image(); i.decoding = 'async';
      i.onload = () => { const up = () => { if (c === this.cache && !this.lost) { e.t = this.upload(i, mirror); this.wake(); } }; i.decode ? i.decode().then(up, up) : up(); };
      i.onerror = () => { e.bad = true; }; i.src = src; return null;
    }
    /* view: {x, y, z}, tan: half the height of the view as a tangent, sx sy: lens shift in half screens */
    start(view, tan, sx, sy, back, keep) {
      const gl = this.gl, W = this.canvas.width, H = this.canvas.height; this.view = [view.x, view.y, view.z, 0]; this.lens = [H / W / tan, 1 / tan, sx, sy];
      gl.viewport(0, 0, W, H); gl.clearColor(...back, 1); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clear((keep ? 0 : gl.COLOR_BUFFER_BIT) | gl.DEPTH_BUFFER_BIT);
    }
    again() { this.gl.clear(this.gl.DEPTH_BUFFER_BIT); }
    use(p) { const gl = this.gl; gl.useProgram(p.p); gl.uniform4fv(p.u.view, this.view); gl.uniform4fv(p.u.lens, this.lens); }
    photo(kind, photo, depth, a, b, light = 1, alpha = 1) {
      const gl = this.gl, { u } = this.mesh; this.use(this.mesh); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, depth || this.blank); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, photo);
      gl.uniform1i(u.photo, 0); gl.uniform1i(u.depth, 1); gl.uniform1i(u.kind, kind); gl.uniform4fv(u.a, a); gl.uniform4fv(u.b, b); gl.uniform2f(u.light, light, alpha);
      gl.bindVertexArray(kind ? this.exact : this.wider); gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_INT, 0);
    }
    /* quads: arrays of four corners [x, y, z, u, v, light], in order around the quad */
    quads(list, photo, tint = [1, 1, 1, 1]) {
      const gl = this.gl, { u } = this.flat, d = []; for (const q of list) for (const i of [0, 1, 2, 0, 2, 3]) d.push(...q[i]);
      this.use(this.flat); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, photo || this.blank); gl.uniform1i(u.photo, 0); gl.uniform4fv(u.tint, tint);
      gl.bindVertexArray(this.free); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, list.length * 6);
    }
  }
  window.Depth = Depth;
})();
