/* road.js: turns ONE photograph of a straight road into a road you can drive.
   Side view: the ground in the photo is laid flat, then seen from the verge, so a car can cross it.
   Driver's view: the same ground slides towards you for as long as you like.
   No library, one small WebGL2 program. Distances are in metres. */
(function () {
  'use strict';
  // vx, vy: where the road disappears in the photo. edge: tarmac half width. z0, z1: clean stretch of tarmac to repeat.
  // dash: how far apart the painted dashes are, so the painted line stays continuous while driving.
  const ROADS = {
    valley: { vx: .63, vy: .725, asp: 1.5, edge: 2.9, z0: 9.2, z1: 17, dash: 11.3, lo: -1.45, sky: .10 },
    bridge: { vx: .5, vy: .512, asp: 1.5, edge: 2.7, z0: 5, z1: 8, dash: 7, lo: -2, sky: 0, water: 1 },
    desert: { vx: .5, vy: .535, asp: 3000 / 1688, edge: 2.9, z0: 5, z1: 12, dash: 16.3, lo: -1.9, sky: .02 },
    pass: { vx: .4995, vy: .5555, asp: 1.5, edge: 2.7, z0: 5, z1: 12, dash: 9.6, lo: -2, sky: .06 }
  };

  const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `#version 300 es
precision highp float;
uniform sampler2D A, B, Rail, Water;
uniform vec4 a0, a1, a2, b0, b1, b2; // (vx, vy, aspect, edge) (z0, z1, loop, sky shift) (water, where plain tarmac starts, -, -)
uniform vec2 res;
uniform vec4 side;   // horizon px, focal px, camera height, metres to the near edge
uniform vec4 fwd;    // vanishing point x, y, photo width px, sideways metres
uniform vec4 zoom;   // centre x, y, amount, standing still 0..1
uniform float s, wipe, mode, yaw, dim;
out vec4 o;
float tri(float x, float T){ return abs(mod(x, 2. * T) - T); }
float ss(float a, float b, float x){ return smoothstep(a, b, x); }

vec3 ground(sampler2D t, vec4 a, float gx, float z, vec2 dx, vec2 dy){
  // dx, dy: how gx and z change over one pixel to the right and one pixel down
  vec2 uv = vec2(a.x + .9 * gx / z, a.y + 1.35 * a.z / z);
  vec2 gX = vec2(.9 * (dx.x / z - gx * dx.y / (z * z)), -1.35 * a.z * dx.y / (z * z));
  vec2 gY = vec2(.9 * (dy.x / z - gx * dy.y / (z * z)), -1.35 * a.z * dy.y / (z * z));
  return textureGrad(t, uv, gX, gY).rgb;
}

vec3 across(sampler2D t, vec4 a, vec4 b, vec4 c, vec2 p){
  float ff = side.y, cam = side.z, d = max(p.y - side.x, .5), D = ff * cam / d;
  float X = (p.x - .5 * res.x) * D / ff + s, g = D - side.w, m = D / ff, n = D * D / (ff * cam);
  if (p.y < side.x) {
    float k = 1. / max(1.784 * ff, side.x * a.z / a.y * 1.02);
    vec2 uv = vec2(a.x + (p.x - .5 * res.x) * k + b.w + s * .00042, a.y + (p.y - side.x) * k * a.z);
    return texture(t, uv).rgb;
  }
  if (g < c.y) g = c.y + 1.2 - abs(mod(c.y - g, 2.4) - 1.2); // plain tarmac on the near side
  float T = b.y - b.x;
  vec3 q = ground(t, a, g, b.x + tri(X, T), vec2(0., m), vec2(-n, 0.));
  if (c.x > .5) {
    vec2 uv = vec2(.5 + (tri(X, 12.) - 6.) * .9 / D, min(12.2 / D, .985));
    vec3 w = textureGrad(Water, uv, vec2(.9 / ff, 0.), vec2(0., 12.2 / (ff * cam)) ).rgb;
    q = mix(q, w, ss(a.w + 1.6, a.w + 1.7, g));
  } else {
    float z = 13. + tri(X + 3., 9.);
    q = mix(q, ground(t, a, min(g, z * .40), z, vec2(0., m), vec2(-n, 0.)), ss(a.w + .1, a.w + .5, g));
    float e = a.w + .9;
    q = mix(q, ground(t, a, e + tri(X + 1., 4.2), D, vec2(m, 0.), vec2(0., -n)), ss(6., 9., g));
    q = mix(q, ground(t, a, e + tri(X + 5., 15.), D, vec2(m, 0.), vec2(0., -n)), ss(18., 30., g));
  }
  return q;
}
vec4 railing(vec2 p){
  float D = side.w + 4.35, u = ((p.x - .5 * res.x) * D / side.y + s) / 6.094;
  float y = side.z - (p.y - side.x) * D / side.y;       // height above the road
  float v = (1.35 - y) / 1.6;
  if (v < 0. || v > .985) return vec4(0.);
  float k = D / side.y;
  return textureGrad(Rail, vec2(u, v), vec2(k / 6.094, 0.), vec2(0., k / 1.6));
}
vec3 ahead(sampler2D t, vec4 a, vec4 b, vec2 p){
  vec2 q = (p - fwd.xy) / fwd.z; q.x += yaw;
  if (q.y <= .0006) return textureLod(t, a.xy + vec2(q.x, q.y * a.z), 0.).rgb;
  float z = 1.35 / q.y, gx = q.x * z / .9 + fwd.w, L = b.z;
  float px = 1. / fwd.z; vec2 dx = vec2(z / .9 * px, 0.), dy = vec2(-gx * px / q.y, -z * px / q.y);
  float f1 = fract(s / L + .5), f2 = fract(f1 + .5), w = 1. - abs(2. * f1 - 1.);
  w = mix(ss(.12, .88, w), step(.5, w), zoom.w);
  float near = 1.35 * a.z / (1. - a.y) + .1, mid = min(.5 * L, 4.);
  float z1 = max(z + (f1 - .5) * L + mid * .6, near), z2 = max(z + (f2 - .5) * L + mid * .6, near);
  vec3 c = mix(ground(t, a, gx, z2, dx, dy), ground(t, a, gx, z1, dx, dy), w);
  return mix(textureLod(t, a.xy + vec2(q.x, q.y * a.z), 0.).rgb, c, ss(.0006, .006, q.y));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  p = zoom.xy + (p - zoom.xy) / zoom.z;
  bool isB = p.x < wipe;
  vec3 c;
  if (mode < .5) {
    c = isB ? across(B, b0, b1, b2, p) : across(A, a0, a1, a2, p);
    if ((isB ? b2.x : a2.x) > .5) { vec4 r = railing(p); c = mix(c, r.rgb, r.a); }
  } else c = isB ? ahead(B, b0, b1, p) : ahead(A, a0, a1, p);
  o = vec4(c * dim, 1.);
}`;

  window.Road = function (canvas, base, small) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const mk = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram();
    try { gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); } catch (e) { console.warn(e.message); return null; }
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; const u = n => U[n] || (U[n] = gl.getUniformLocation(pr, n));
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const tex = {}, wait = {};
    const blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([38, 38, 43, 255]));
    function load(name) {
      if (wait[name]) return wait[name];
      return wait[name] = new Promise(done => {
        const im = new Image();
        im.onload = () => {
          const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, name === 'rail' ? gl.REPEAT : gl.MIRRORED_REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, name === 'rail' ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT);
          if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(12, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
          tex[name] = t; done(true);
        };
        im.onerror = () => done(false);
        im.src = base + name + (small && ROADS[name] ? '-s' : '') + '.webp';
      });
    }
    const bind = (n, t, name) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t || blank); gl.uniform1i(u(name), n); };
    const put = (k, r) => {
      gl.uniform4f(u(k + '0'), r.vx, r.vy, r.asp, r.edge); gl.uniform4f(u(k + '1'), r.z0, r.z1, r.dash * 2, r.sky); gl.uniform4f(u(k + '2'), r.water || 0, r.lo, 0, 0);
    };
    return {
      load, has: n => !!tex[n], lost: () => gl.isContextLost(),
      // o: { a, b, wipe (px), s, mode, side:[4], fwd:[4], zoom:[3], yaw, dim }  all in canvas pixels
      draw(o) {
        const w = canvas.width, h = canvas.height; gl.viewport(0, 0, w, h);
        bind(0, tex[o.a], 'A'); bind(1, tex[o.b], 'B'); bind(2, tex.rail, 'Rail'); bind(3, tex.water, 'Water');
        put('a', ROADS[o.a]); put('b', ROADS[o.b]);
        gl.uniform2f(u('res'), w, h); gl.uniform4f(u('side'), ...o.side); gl.uniform4f(u('fwd'), ...o.fwd);
        gl.uniform4f(u('zoom'), o.zoom[0], o.zoom[1], o.zoom[2], o.rest || 0);
        gl.uniform1f(u('s'), o.s); gl.uniform1f(u('wipe'), o.wipe); gl.uniform1f(u('mode'), o.mode); gl.uniform1f(u('yaw'), o.yaw || 0); gl.uniform1f(u('dim'), o.dim == null ? 1 : o.dim);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  };
})();
