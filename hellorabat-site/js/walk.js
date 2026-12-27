/* Walk: photographs with a depth map become places the camera walks through. Small WebGL2 renderer, no libraries.
   Every pixel follows its own ray through the depth map until it meets the photo, so outlines stay sharp.
   Leaving a scene, its farthest parts dissolve first: the sky opens, the next place appears behind it, and what was
   close to you slides past the camera. */
(() => {
  "use strict";
  const VERTEX = `#version 300 es
  in vec2 uv; out vec2 s; void main() { s = uv; gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;
  /* scene: size = width, height (as tangents), far ratio. eye = where the visitor stands. lens = scale and shift of the picture. */
  const FRAGMENT = `#version 300 es
  precision highp float; precision highp sampler2D;
  in vec2 s; out vec4 o;
  struct Scene { vec4 size, eye, lens, box, show; };
  uniform Scene A, B; uniform sampler2D photoA, depthA, behindA, wordA, photoB, depthB, behindB, wordB;
  uniform vec4 state; uniform vec2 shade; uniform vec3 rim;
  vec2 fold(vec2 t) { t = abs(t); return 1. - abs(1. - t); }
  float deep(sampler2D map, vec2 t) { return textureLod(map, clamp(fold(t), .002, .998), 0.).r; }
  float side; /* how much of the last pixel is the unseen side of something near */
  vec4 trace(Scene c, sampler2D photo, sampler2D map, sampler2D behind) {
    side = 0.; vec2 dir = (s * 2. - 1. - c.lens.zw) / c.lens.xy; float walked = -c.eye.z, f = c.size.z;
    vec2 at0 = vec2(.5 + dir.x / c.size.x, .5 - dir.y / c.size.y), go = vec2((c.eye.x - dir.x * walked) / c.size.x, -(c.eye.y - dir.y * walked) / c.size.y);
    /* photo position moves in a straight line while the ray goes from near to far */
    float top = walked > .0 ? min(1., (1. / (walked * 1.03) - f) / (1. - f)) : 1.; if (top <= 0.) return vec4(0., 0., 0., -1.);
    float len = length(go * (1. - f) * vec2(1200., 800.)); int n = int(clamp(len * top * .22, 6., 24.)); /* few steps: any phone keeps up; the halving below finds the exact edge */
    float dm = top / float(n), hi = top, lo = top; bool found = deep(map, at0 + go * (top * (1. - f) + f)) >= top + .004;
    if (found && top < 1.) return vec4(0., 0., 0., -1.); /* already behind you */
    for (int i = 1; i <= n && !found; i++) { lo = max(0., top - dm * float(i)); if (deep(map, at0 + go * (lo * (1. - f) + f)) >= lo) found = true; else hi = lo; }
    for (int i = 0; i < 6; i++) { float c = (hi + lo) * .5; if (deep(map, at0 + go * (c * (1. - f) + f)) >= c) lo = c; else hi = c; }
    float m = lo; vec2 t = at0 + go * (m * (1. - f) + f), z = fold(t);
    /* Along the ray, a sudden step in depth is the side of something near. Nothing was photographed there: show what lies behind. */
    float by = min(.2, 2.5 / max(len, .01)), far = deep(map, at0 + go * ((m + by) * (1. - f) + f)), step_ = deep(map, at0 + go * ((m - by) * (1. - f) + f)) - far, wall = len < 1. ? 0. : smoothstep(.05, .1, step_ - by * .3);
    vec2 gx = dFdx(at0), gy = dFdy(at0); vec3 col = mix(textureGrad(photo, z, gx, gy).rgb, textureGrad(behind, z, gx, gy).rgb, wall); m = mix(m, min(m, far), wall); side = wall;
    /* Past the edge of the photograph: the same room, out of focus and dark */
    vec2 out_ = max(abs(t - .5) - .5, 0.); float past = smoothstep(0., .004, max(out_.x, out_.y)); if (past > 0.) col = mix(col, textureLod(photo, vec2(s.x, 1. - s.y), 6.).rgb * .32, past);
    return vec4(col, m);
  }
  vec3 finish(vec4 c, Scene k, sampler2D word) {
    vec3 col = mix(vec3(dot(c.rgb, vec3(.3, .59, .11))), c.rgb, k.show.z) * k.show.w; vec2 q = (s - k.box.xy) / k.box.zw * .5 + .5;
    float a = textureGrad(word, vec2(q.x, 1. - q.y), dFdx(q), dFdy(q)).a * k.show.y * (1. - smoothstep(k.show.x, k.show.x + .03, c.a));
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) col = mix(col, mix(vec3(1., .992, .975), vec3(.03, .33, .25), k.size.w), a);
    return col;
  }
  void main() { /* state: edge of the dissolve, both scenes drawn */
    vec4 a = trace(A, photoA, depthA, behindA); float gone = side; vec3 col = finish(a, A, wordA);
    if (state.y > .5) {
      float e = state.x, k = smoothstep(e - .07, e, a.a); if (a.a < 0.) k = 0.; k *= 1. - gone * min(1., e * 9.);
      if (k < 1.) { vec4 b = trace(B, photoB, depthB, behindB); col = mix(finish(b, B, wordB), col, k); }
      float glow = smoothstep(e - .03, e + .005, a.a) * (1. - smoothstep(e + .005, e + .07, a.a)) * smoothstep(0., .08, e) * (1. - smoothstep(.6, 1., e)); col += rim * glow * .4;
    }
    float down = smoothstep(.62, 0., s.y); col *= 1. - down * down * shade.x; col *= 1. - smoothstep(.8, 1., s.y) * shade.y;
    o = vec4(col + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160., 1.);
  }`;
  const TAN = .5, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  class Walk {
    /* wake: called when a picture arrives and a new frame is worth drawing */
    constructor(canvas, wake) {
      this.gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" });
      if (!this.gl) throw new Error("WebGL2 is not available");
      this.canvas = canvas; this.wake = wake; this.cache = new Map(); this.words = new Map(); this.clock = 0; this.scale = 1; this.make();
      this.onlost = e => { e.preventDefault(); this.lost = true; };
      this.onback = () => { this.lost = false; this.cache.clear(); this.words.clear(); this.make(); wake(); };
      canvas.addEventListener("webglcontextlost", this.onlost); canvas.addEventListener("webglcontextrestored", this.onback);
    }
    make() {
      const gl = this.gl, p = this.program = gl.createProgram(), u = this.u = {};
      [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([k, src]) => { const x = gl.createShader(k); gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(p, x); });
      gl.bindAttribLocation(p, 0, "uv"); gl.linkProgram(p);
      this.linking = gl.getExtension("KHR_parallel_shader_compile"); this.built = false;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.aniso = gl.getExtension("EXT_texture_filter_anisotropic"); this.blank = this.upload(new ImageData(1, 1));
    }
    /* The graphics card prepares the program on its own; the page never waits for it */
    finish() {
      if (this.built) return true; const gl = this.gl, p = this.program, u = this.u; if (this.linking && !gl.getProgramParameter(p, this.linking.COMPLETION_STATUS_KHR)) return false;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "shader");
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
      return this.built = true;
    }
    upload(img, map) {
      const gl = this.gl, t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, map ? gl.R8 : gl.RGBA, map ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, img); if (!map) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, map ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (this.aniso && !map) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return t;
    }
    get(src, map) {
      const c = this.cache, had = c.get(src); if (had) { had.used = this.clock; return had.t; }
      const e = { t: null, used: this.clock }; c.set(src, e);
      const put = (pic, w, h) => { if (c.get(src) !== e || this.lost) return; e.t = this.upload(pic, map); e.aspect = w / h; this.wake(); };
      /* Unpacked away from the page, so that nothing stutters when a room arrives */
      const old = () => {
        const i = new Image(); i.decoding = "async";
        i.onload = () => { const up = () => put(i, i.naturalWidth, i.naturalHeight); i.decode().then(up, up); };
        i.onerror = () => { c.delete(src); }; i.src = src;
      };
      if (window.createImageBitmap) { fetch(src).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(x => createImageBitmap(x, { colorSpaceConversion: "none", premultiplyAlpha: "none" })).then(x => { put(x, x.width, x.height); x.close(); }).catch(() => old()); return null; }
      old(); return null;
    }
    /* True once everything a scene needs is on the graphics card */
    ready(s) { if (!this.finish()) { this.wake(); return false; } if (s.flat) return !!this.get(s.photo); const a = this.get(s.photo), b = this.get(s.depth, true), c = this.get(s.behind); return !!(a && b && c); }
    /* Pictures not used for a while leave the memory */
    tidy(keep = 21) {
      if (this.cache.size <= keep) return;
      [...this.cache].filter(([, e]) => e.t).sort((a, b) => a[1].used - b[1].used).slice(0, this.cache.size - keep).forEach(([k, e]) => { this.gl.deleteTexture(e.t); this.cache.delete(k); });
    }
    /* Big letters, drawn once and kept as a picture */
    word(lines, font, rtl) {
      const key = `${lines.join("|")}${font}`; let w = this.words.get(key); if (w) return w;
      const c = document.createElement("canvas"), g = c.getContext("2d"), px = 300, set = () => { g.font = font.replace("$", px); g.direction = rtl ? "rtl" : "ltr"; g.textAlign = "center"; g.textBaseline = "alphabetic"; };
      set(); const all = lines.map(l => g.measureText(l)), wide = Math.max(...all.map(x => x.actualBoundingBoxLeft + x.actualBoundingBoxRight)), up = all[0].actualBoundingBoxAscent, down = Math.max(0, all.at(-1).actualBoundingBoxDescent), step = px * (/[\u0600-\u06ff]/.test(lines[0]) ? 1.1 : .8);
      c.width = Math.ceil(wide + 24); c.height = Math.ceil(up + down + step * (lines.length - 1) + 16); set(); g.fillStyle = "#fff";
      lines.forEach((l, i) => g.fillText(l, c.width / 2 + (all[i].actualBoundingBoxLeft - all[i].actualBoundingBoxRight) / 2, up + 8 + i * step));
      w = { t: this.upload(c), aspect: c.width / c.height }; this.words.set(key, w); return w;
    }
    resize() {
      const c = this.canvas, big = c.clientWidth > 900, D = Math.min(1.5, Math.max(1, devicePixelRatio || 1)) * (this.sharp ? 1 : this.scale), w = Math.round(c.clientWidth * D), h = Math.round(c.clientHeight * D);
      if (!w || !h) return false; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return true;
    }
    /* s: photo, depth, behind, goal [x, y] in the photo, reach (depth of the goal), far (0 deep to 1 flat), focus (part kept in view on narrow screens)
       pose: k part of the way to the goal, x y lean of the visitor, pan and tilt -1 to 1 */
    lay(name, s, pose, unit) {
      const gl = this.gl, u = this.u, as = this.canvas.width / this.canvas.height; gl.activeTexture(gl.TEXTURE0);
      const photo = this.cache.get(s.photo), far = s.far ?? .16;
      /* A tall photograph on a wide screen (or the opposite) keeps most of itself in view */
      const seen = Math.min(as / photo.aspect, photo.aspect / as), least = as > 1 ? .74 : .52;
      const base = TAN * 1.03 * Math.max(1, as / photo.aspect) * Math.min(1, seen / least), w = base * photo.aspect * 2, h = base * 2;
      const roomX = Math.max(0, w / 2 / (TAN * as) - 1.01), roomY = Math.max(0, h / 2 / TAN - 1.01), gd = 1 / ((s.reach ?? .3) * (1 - far) + far);
      const goal = [(s.goal[0] - .5) * w * gd, (.5 - s.goal[1]) * h * gd, -gd], k = pose.k, lean = .05, hold = 2.2;
      const eye = [goal[0] * k + pose.x * lean, goal[1] * k + pose.y * lean * .6, goal[2] * k, 0];
      const px = clamp(-((s.focus ?? .5) - .5) * w / (TAN * as) - (pose.pan || 0) * roomX, -roomX, roomX), py = clamp(((s.focusY ?? .5) - .5) * h / TAN + (pose.tilt || 0) * roomY, -roomY, roomY);
      const lens = [1 / (TAN * as), 1 / TAN, px + pose.x * lean / hold / (TAN * as), py + pose.y * lean * .6 / hold / TAN];
      /* The word hangs in the scene at its own depth, so it moves with it */
      const box = [.5, .5, 1, 1], show = [0, 0, s.grey ?? 1, s.light ?? 1]; let word = this.blank;
      if (s.word) {
        const t = this.word(s.word.lines, s.word.font, s.word.rtl), wd = 1 / (s.word.depth * (1 - far) + far), z = Math.max(.05, (wd + eye[2]) / wd);
        const hw = Math.min((s.word.wide ?? (as < 1 ? .92 : .9)) / 2, (s.word.high ?? .4) * t.aspect / as / 2), hh = hw * as / t.aspect, y = (1 - s.word.y) * 2 - 1;
        box[0] = .5 + (s.word.x || 0) + (-eye[0] / (TAN * as * wd) / z + (lens[2] - px)) / 2; box[1] = .5 + ((y - eye[1] / (TAN * wd)) / z + (lens[3] - py)) / 2; box[2] = hw / z; box[3] = hh / z; show[0] = s.word.depth; show[1] = pose.word ?? 1; word = t.t;
      }
      gl.uniform4f(u[`${name}.size`], w, h, far, s.word?.dark ? 1 : 0); gl.uniform4fv(u[`${name}.eye`], eye); gl.uniform4fv(u[`${name}.lens`], lens); gl.uniform4fv(u[`${name}.box`], box); gl.uniform4fv(u[`${name}.show`], show);
      [["photo", photo.t], ["depth", s.flat ? this.blank : this.cache.get(s.depth).t], ["behind", s.flat ? photo.t : this.cache.get(s.behind).t], ["word", word]].forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + unit + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[n + name], unit + i); });
    }
    /* a: scene you are in, b: scene behind it, edge: 0 nothing gone, 1.1 all gone */
    draw(a, b, edge, shade = [.72, .3], rim = [1, .8, .52]) {
      if (this.lost || !this.resize()) return;
      this.clock++; [a, b].forEach(x => { const w = x?.scene.word; if (w) this.word(w.lines, w.font, w.rtl); }); const gl = this.gl, u = this.u; gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.useProgram(this.program);
      this.lay("A", a.scene, a.pose, 0); this.lay("B", (b || a).scene, (b || a).pose, 4);
      gl.uniform4f(u.state, edge, b ? 1 : 0, 0, 0); gl.uniform2f(u.shade, ...shade); gl.uniform3f(u.rim, ...rim); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    /* One tiny picture nobody sees: the card finishes its preparation before the visit, not during it */
    prime() {
      if (this.lost || !this.finish()) return false; const gl = this.gl, u = this.u; this.canvas.width = this.canvas.height = 8; gl.viewport(0, 0, 8, 8); gl.useProgram(this.program);
      for (const n of ["A", "B"]) { for (const k of ["size", "eye", "lens", "box", "show"]) gl.uniform4f(u[`${n}.${k}`], 1, 1, k === "eye" ? 0 : .5, 0); ["photo", "depth", "behind", "word"].forEach((k, i) => { const at = i + (n === "B" ? 4 : 0); gl.activeTexture(gl.TEXTURE0 + at); gl.bindTexture(gl.TEXTURE_2D, this.blank); gl.uniform1i(u[k + n], at); }); }
      gl.uniform4f(u.state, .5, 1, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true;
    }
    /* Between two visits: the program stays ready, the pictures leave the memory */
    rest() { [...this.cache.values()].forEach(e => { if (e.t) this.gl.deleteTexture(e.t); }); this.cache.clear(); this.wake = () => {}; }
    stop() {
      this.canvas.removeEventListener("webglcontextlost", this.onlost); this.canvas.removeEventListener("webglcontextrestored", this.onback);
      this.lost = true; this.cache.clear(); this.words.clear(); this.gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  }
  window.Walk = Walk;
})();
