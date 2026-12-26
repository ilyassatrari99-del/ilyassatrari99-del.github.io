/* Sea: draws the water, the sky photograph, two yachts and their names standing in the sea, in one WebGL2 shader.
   The yachts are flat photographs set upright on the water; the water reflects them. No libraries. */
(() => {
  const VERT = `#version 300 es
  in vec2 p; out vec2 s; void main() { s = p; gl_Position = vec4(p, 0., 1.); }`;

  const FRAG = `#version 300 es
  precision highp float;
  in vec2 s; out vec4 o;
  uniform vec3 eye; uniform vec4 lens; /* tan x, tan y, shift y, turn */
  uniform float time, wind, haze, power, lamps, px;
  uniform sampler2D skyA, skyB, boatA, boatB, litA, litB, nameA, nameB;
  uniform vec4 skyBox; /* mix, aspect a, aspect b, drift */
  uniform vec3 light, deep, shoal, sun, glow;
  uniform vec4 posA, posB;   /* x, z, sin turn, cos turn */
  uniform vec4 cutA, cutB;   /* waterline u, v, width at rest distance, photo height / width */
  uniform vec4 rockA, rockB; /* sin roll, cos roll, heave, shown */
  uniform vec3 tintA, tintB; uniform vec4 wordA, wordB; /* x, z, width, height */
  uniform vec2 wordY;
  const float FAR = 20., HIGH = 1.6; /* where the photographs are seen from at rest */

  vec3 sky(vec3 d, float soft) {
    float el = max(asin(clamp(d.y, -1., 1.)), 0.), az = atan(d.x, -d.z) / 1.5 + .5 + skyBox.w;
    vec2 a = vec2(az, 1. - min(el / (1.5 * skyBox.y), .995)), b = vec2(az, 1. - min(el / (1.5 * skyBox.z), .995));
    vec3 c = mix(textureLod(skyA, a, soft).rgb, textureLod(skyB, b, soft).rgb, skyBox.x); return c * c;
  }
  float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.3); return fract(p.x * p.y); }
  float grain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
  vec4 boat(vec3 from, vec3 d, vec4 pos, vec4 cut, vec4 rock, vec3 tint, sampler2D photo, sampler2D lit, float soft, out vec3 hit, out float t) {
    vec3 n = vec3(-pos.z, 0., pos.w), base = vec3(pos.x, 0., pos.y); t = dot(n, base - from) / dot(n, d); hit = from + d * t;
    if (rock.w < .01 || t < 0. || t > 200.) return vec4(0.);
    vec3 q = hit - base; float along = q.x * pos.w + q.z * pos.z; vec2 r = vec2(along * rock.y + (q.y - rock.z) * rock.x, (q.y - rock.z) * rock.y - along * rock.x);
    float back = FAR - r.x * pos.z, x = r.x * pos.w / back * FAR, y = ((r.y - HIGH) / back + HIGH / FAR) * FAR;
    vec2 uv = vec2(cut.x + x / cut.z, cut.y - y / (cut.z * cut.w));
    if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return vec4(0.);
    vec4 c = soft < 0. ? texture(photo, uv, soft) : textureLod(photo, uv, soft); float w = soft < 0. ? texture(lit, uv, soft).r : textureLod(lit, uv, max(soft - 1., 0.)).r;
    c.rgb = c.rgb * c.rgb / max(c.a, .02) * tint; float room = .3 + .7 * grain(uv * vec2(34., 7.)) + .5 * smoothstep(.62, .95, grain(uv * vec2(90., 24.) + 7.));
    c.rgb += w * lamps * vec3(1.05, .46, .13) * room; return c * rock.w;
  }
  vec4 word(vec3 from, vec3 d, vec4 w, float low, sampler2D tex, float soft, out float t) {
    t = (w.y - from.z) / d.z; vec3 h = from + d * t; vec2 uv = vec2((h.x - w.x) / w.z + .5, 1. - (h.y - low) / w.w);
    if (t < 0. || uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return vec4(0.); return vec4(soft < 0. ? texture(tex, uv).a : textureLod(tex, uv, soft).a);
  }
  vec3 over(vec3 under, vec4 c) { return c.rgb + under * (1. - c.a); }

  /* waves: a handful of travelling ridges, each bent by the one before */
  vec3 waves(vec2 p, int many, float fade) {
    float a = 1., f = .55, sp = 1.1, sum = 0., h = 0., turn = 0.; vec2 g = vec2(0.);
    for (int i = 0; i < many; i++) {
      vec2 dir = vec2(sin(turn), cos(turn)); float x = dot(dir, p) * f + time * sp, e = exp(sin(x) - 1.), dx = e * cos(x);
      p -= dir * dx * a * .32; h += e * a; g += dir * dx * a * f; sum += a; a *= mix(.80, .72, fade); f *= 1.21; sp *= 1.06; turn += 1232.4;
    }
    return vec3(g, h - sum * .5) / sum;
  }
  float froth(vec2 p, vec4 pos, vec4 cut, vec4 rock) {
    vec2 q = p - pos.xy; float along = q.x * pos.w + q.y * pos.z, off = -q.x * pos.z + q.y * pos.w, half_ = cut.z * .46;
    float ends = smoothstep(half_ * 1.04, half_ * .8, abs(along)); return ends * smoothstep(.75, .0, abs(off - .1)) * rock.w;
  }

  void main() {
    vec3 d = normalize(vec3(s.x * lens.x, s.y * lens.y + lens.z, -1.)); float c0 = cos(lens.w), s0 = sin(lens.w); d = vec3(d.x * c0 - d.z * s0, d.y, d.x * s0 + d.z * c0);
    float amp = mix(.05, .95, wind * wind), tw = d.y < -.0004 ? -eye.y / d.y : 1e5; vec3 col, hA, hB; float tA, tB, tC, tD;
    vec4 A = boat(eye, d, posA, cutA, rockA, tintA, boatA, litA, -.4, hA, tA), B = boat(eye, d, posB, cutB, rockB, tintB, boatB, litB, -.4, hB, tB);
    vec4 wA = word(eye, d, wordA, wordY.x, nameA, -1., tC), wB = word(eye, d, wordB, wordY.y, nameB, -1., tD); vec3 paint = min(light * 1.12 + lamps * vec3(.22, .2, .2), 1.15);
    /* the sea covers whatever stands lower than the waves */
    if (hA.y < .5 && A.a > 0.) A *= smoothstep(-.02, .03, hA.y - waves(hA.xz, 9, .5).z * amp); if (hB.y < .5 && B.a > 0.) B *= smoothstep(-.02, .03, hB.y - waves(hB.xz, 9, .5).z * amp);
    if (tw < 1e4) {
      vec3 p = eye + d * tw; float foot = tw * px / max(.02, -d.y), calm = 1. / (1. + tw * .035); int many = tw < 14. ? 24 : tw < 50. ? 15 : 9;
      vec3 w = waves(p.xz, many, clamp(tw / 60., 0., 1.)); /* step to the raised surface once, so near waves have a back and a front */
      p = eye + d * max((eye.y - w.z * amp) / -d.y, .05); w = waves(p.xz, many, clamp(tw / 60., 0., 1.));
      float slope = mix(.45, 2.5, wind) * mix(.3, 1., calm); vec3 n = normalize(vec3(-w.x * slope, 1., -w.y * slope)), r = reflect(d, n); r.y = abs(r.y) + .004; r = normalize(r);
      float rough = clamp(2.2 + log2(1. + tw * .1) * .8, 0., 6.), f = .02 + .98 * pow(1. - max(dot(n, -d), 0.), 5.); f = mix(f, min(f, .62), clamp(tw / 40., 0., 1.));
      vec3 see = sky(r, rough), hh; float t0; vec3 rb = normalize(vec3(r.x * .55 + d.x * .45, r.y, r.z)), start = vec3(p.x, 0., p.z); float blur = clamp(1. + log2(1. + foot * 30.), 1., 3.);
      see = over(see, vec4(paint, 1.) * word(start, rb, wordA, wordY.x, nameA, blur, t0) * .9); see = over(see, vec4(paint, 1.) * word(start, rb, wordB, wordY.y, nameB, blur, t0) * .9);
      see = over(see, boat(start, rb, posA, cutA, rockA, tintA, boatA, litA, blur, hh, t0)); see = over(see, boat(start, rb, posB, cutB, rockB, tintB, boatB, litB, blur, hh, t0));
      vec3 body = deep + shoal * (.16 + .55 * smoothstep(-.1, .55, w.z)) * mix(1., .55, clamp(tw / 80., 0., 1.));
      vec3 sea = mix(body, see, f); float tip = max(dot(r, sun), 0.);
      sea += glow * power * (pow(tip, 420.) * 9. + pow(tip, 60.) * .35);
      float ft = max(froth(p.xz, posA, cutA, rockA), froth(p.xz, posB, cutB, rockB)), g = grain(p.xz * 5. + w.xy * 3. + time * .15) * .6 + grain(p.xz * 13. - time * .2) * .4;
      sea = mix(sea, light * .82, smoothstep(.5, .85, g + ft * .42 - .1) * ft * mix(.35, .9, wind));
      sea = mix(sea, light * .8, smoothstep(.62, .9, w.z + g * .3) * smoothstep(.45, 1., wind) * .75 * calm);
      float mist = 1. - exp(-pow(tw / haze, 1.4)); col = mix(sea, sky(vec3(d.x, .012, d.z), 3.), mist * .85);
    } else col = sky(d, 0.);
    if (tC < tw) col = over(col, vec4(paint, 1.) * wA); if (tD < tw) col = over(col, vec4(paint, 1.) * wB);
    if (tA < tw + 1.2) col = over(col, A); if (tB < tw + 1.2) col = over(col, B);
    col = sqrt(max(col, 0.)); o = vec4(col + (hash(gl_FragCoord.xy + fract(time)) - .5) / 160., 1.);
  }`;

  /* under water: one photograph that breathes, light nets on the sand, rays, bubbles. line = height of the surface on the screen */
  const DIVE = `#version 300 es
  precision highp float;
  in vec2 s; out vec4 o; uniform sampler2D photo; uniform vec4 fit; uniform vec2 look; uniform float time, line, rush; uniform vec3 light;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.3); return fract(p.x * p.y); }
  void main() {
    float edge = line + sin(s.x * 5. + time * 1.7) * .035 + sin(s.x * 11. - time * 2.3) * .018, under = edge - s.y; if (under < 0.) discard;
    vec2 uv = vec2(.5) + (s * vec2(.5, -.5)) * fit.xy + look * fit.zw; float low = smoothstep(.55, 1., uv.y), high = smoothstep(.42, 0., uv.y);
    uv += vec2(sin(uv.y * 21. + time * 1.1), cos(uv.x * 17. + time * .9)) * mix(.0022, .009, high) + look * vec2(.02, .008) * low;
    vec3 c = texture(photo, uv).rgb; c *= c; vec2 q = vec2((uv.x - .5) / (.25 + low), 1. / (.25 + low)) * 3.; float net = 0.;
    for (int i = 0; i < 3; i++) { float k = float(i); q += vec2(sin(q.y * 1.3 + time * .8 + k), cos(q.x * 1.5 - time * .7 + k * 2.)) * .5; net += pow(1. - abs(sin(q.x + q.y * .6 + k)), 5.); }
    c += net * low * .09 * vec3(.8, 1., .95); float a = (s.x + look.x * .3) * 3. - (1. - s.y) * .5; c += pow(max(sin(a * 3.1 + time * .3) * sin(a * 5.3 - time * .23), 0.), 2.) * .16 * smoothstep(-.9, 1., s.y) * vec3(.6, 1., 1.);
    for (int i = 0; i < 26; i++) { float k = float(i), r = mix(.004, .017, hash(vec2(k, 3.))), sp = mix(.3, .9, hash(vec2(k, 7.))); vec2 b = vec2(hash(vec2(k, 1.)) * 2.4 - 1.2 + sin(time * 2. + k) * .02, fract(hash(vec2(k, 5.)) + time * sp * .35) * 2.6 - 1.3);
      vec2 e = (s - b) * vec2(fit.x / max(fit.y, .01) * 1.33, 1.); float l = length(e); c += (smoothstep(r, r * .8, l) * .1 + smoothstep(r * .25, 0., abs(l - r * .85)) * .5 + smoothstep(r * .35, 0., length(e - r * .35)) * .7) * mix(.12, 1., rush); }
    c *= light; c = mix(c, vec3(.75, .97, 1.), smoothstep(.022, 0., under) * .75); o = vec4(sqrt(max(c, 0.)), 1.);
  }`;

  class Sea {
    constructor(canvas, wake) {
      const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 is not available');
      this.canvas = canvas; this.wake = wake; this.cache = {}; this.make();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.cache = {}; this.make(); wake(); });
    }
    make() {
      const gl = this.gl, build = frag => {
        const p = gl.createProgram(); [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].forEach(([k, t]) => { const x = gl.createShader(k); gl.shaderSource(x, t.trim()); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
        gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; } return { p, u };
      };
      this.sea = build(FRAG); this.dive = build(DIVE); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.blank = this.upload(new ImageData(1, 1));
    }
    upload(img, mirror) {
      const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mirror ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
    }
    /* asks for a picture; returns { t, w, h } once it is there, otherwise null */
    get(src, mirror) {
      const c = this.cache; if (c[src]) return c[src].t ? c[src] : null; const e = c[src] = { t: null }, i = new Image(); i.decoding = 'async';
      i.onload = () => { const up = () => { if (c === this.cache && !this.lost) { e.w = i.naturalWidth; e.h = i.naturalHeight; e.t = this.upload(i, mirror); this.wake(); } }; i.decode ? i.decode().then(up, up) : up(); };
      i.onerror = () => { e.bad = true; }; i.src = src; return null;
    }
    /* a word as a texture, drawn once */
    word(text, font) {
      const c = this.cache, k = 'word ' + text; if (c[k]) return c[k]; const v = document.createElement('canvas'), x = v.getContext('2d'); x.font = font; const m = x.measureText(text), pad = 20, up = m.actualBoundingBoxAscent, down = m.actualBoundingBoxDescent;
      v.width = Math.ceil(m.actualBoundingBoxRight + m.actualBoundingBoxLeft) + pad * 2; v.height = Math.ceil(up + down) + pad * 2; x.font = font; x.fillStyle = '#fff'; x.fillText(text, pad + m.actualBoundingBoxLeft, pad + up);
      return c[k] = { t: this.upload(v), w: v.width, h: v.height, base: (down + pad) / v.height };
    }
    run(prog, vals, pics) {
      const gl = this.gl; gl.useProgram(prog.p); gl.viewport(0, 0, this.canvas.width, this.canvas.height); let unit = 0;
      for (const [k, v] of Object.entries(vals)) { const q = prog.u[k]; if (!q) continue; const [l, t] = q; t === gl.FLOAT ? gl.uniform1f(l, v) : t === gl.FLOAT_VEC2 ? gl.uniform2fv(l, v) : t === gl.FLOAT_VEC3 ? gl.uniform3fv(l, v) : gl.uniform4fv(l, v); }
      for (const [k, v] of Object.entries(pics)) { if (!prog.u[k]) continue; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, (v && v.t) || this.blank); gl.uniform1i(prog.u[k][0], unit++); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  window.Sea = Sea;
})();
