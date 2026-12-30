/* The hall: one photograph stretched over a mesh that follows its depth map. The mesh carries the light of the chandeliers,
   so each pixel only reads the photograph and a mask. The table settings are a second mesh in front. */
window.Hall = function (canvas, done) {
  var small = Math.min(innerWidth, innerHeight) < 700;
  var gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: true, stencil: false });
  if (!gl) return null;
  // chandeliers in pairs, far to near: x, y in the photograph (0..1), nearness, glow radius
  var L = [[.349, .391, .09, .03], [.6875, .395, .089, .03], [.306, .355, .138, .042], [.731, .355, .144, .042], [.234, .289, .224, .06], [.806, .293, .231, .06], [.092, .164, .388, .09], [.948, .148, .396, .09]];
  var HEAD = "uniform vec2 foc,ext,mv;uniform float t,amb;uniform vec4 on;attribute vec4 a;attribute vec4 w,g;varying vec2 q;varying float d,lit;varying vec3 glow;" +
    "void main(){q=a.xy;d=a.z;vec2 C=vec2(.5,.54);vec2 u=C+(q-C-mv*(d-.2))/(1.-t*d);vec2 p=(u-foc)/ext;lit=dot(w,on);";
  var VS = HEAD + "glow=dot(g,on)*vec3(1.,.74,.42);gl_Position=vec4(p.x*2.,-p.y*2.,.9-d*1.6,1.);}";
  var LIGHT = "vec3 light(vec3 c){return c*amb*vec3(.62,.78,1.25)+c*lit*(1.-amb*.6)*(1.+.12*lit);}float vis(float w){float h=mix(.85,-.1,w);return smoothstep(h,h+.08,d);}";
  var FS = "precision mediump float;varying vec2 q;varying float d,lit;varying vec3 glow;uniform sampler2D H,M;uniform float cw,day,amb;uniform vec3 c0,c1;" + LIGHT +
    "vec3 dye(vec3 k,float l){float iv=step(.75,min(k.r,min(k.g,k.b)));return mix(pow(k,vec3(1.15))*l*1.5+l*l*l*l*l*.12,k*l*1.22,iv);}" +
    "void main(){vec3 c=texture2D(H,q).rgb;float m=texture2D(M,q).r,top=step(q.y,.601);if(top<.5&&m>.08){float l=max(c.r,max(c.g,c.b));vec3 k0=c0.r<0.?c:dye(c0,l);c=mix(c,mix(k0,dye(c1,l),vis(cw)),smoothstep(.1,.8,m));}" +
    "vec3 o=light(c);o=mix(o,c*mix(vec3(.13,.19,.34),vec3(.55,.8,1.15),day),m*top);gl_FragColor=vec4(o+glow,1.);}";
  var FD = "precision mediump float;varying vec2 q;varying float d,lit;varying vec3 glow;uniform sampler2D A;uniform float dw,amb,out_;" + LIGHT +
    "void main(){vec4 c=texture2D(A,vec2(q.x,(q.y-.45)/.4));float a=c.a*vis(dw)*(1.-vis(out_)*step(.001,out_));if(a<.01)discard;gl_FragColor=vec4((light(c.rgb)+glow)*a,a);}";
  function prog(vs, fs, names) {
    var p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { var o = gl.createShader(x[0]); gl.shaderSource(o, x[1].replace(/^precision[^;]*;/, "precision highp float;")); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); gl.attachShader(p, o); });
    ["a", "w", "g"].forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p);
    var u = {}; names.split(" ").forEach(function (n) { u[n] = gl.getUniformLocation(p, n); }); return { p: p, u: u };
  }
  var A, B;
  try { A = prog(VS, FS, "foc ext mv t amb on H M cw day c0 c1"); B = prog(VS, FD, "foc ext mv t amb on A dw out_"); } catch (e) { if (window.console) console.warn(e); return null; }
  gl.useProgram(A.p); gl.uniform1i(A.u.M, 1); gl.depthFunc(gl.LEQUAL); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  for (var i = 0; i < 3; i++) gl.enableVertexAttribArray(i);

  function img(n) { return new Promise(function (ok, no) { var m = new Image(); m.onload = function () { (m.decode ? m.decode() : Promise.resolve()).then(function () { ok(m); }, function () { ok(m); }); }; m.onerror = no; m.src = "images/" + n + ".webp"; }); }
  function tex(m) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    return t;
  }
  // depth map to mesh: x, y, nearness, then for each pair of chandeliers its share of the light and its glow
  function mesh(m, y0, y1, nx, ny) {
    var c = document.createElement("canvas"), w = c.width = m.width, h = c.height = m.height, x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(m, 0, 0);
    var px = x.getImageData(0, 0, w, h).data, v = new Float32Array((nx + 1) * (ny + 1) * 11), ix = new Uint16Array(nx * ny * 6), o = 0, k = 0, i, j, n;
    var Q = L.map(function (l) { var z = 1 / (l[2] + .07); return [(l[0] - .5) * 1.5 * z, (l[1] - .54) * z, z]; });
    for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) {
      var u = i / nx, r = j / ny, d = px[(Math.min(h - 1, Math.round(r * (h - 1))) * w + Math.min(w - 1, Math.round(u * (w - 1)))) * 4] / 255, y = y0 + (y1 - y0) * r, z = 1 / (d + .07), X = (u - .5) * 1.5 * z, Y = (y - .54) * z, s = 0, W = [0, 0, 0, 0], G = [0, 0, 0, 0];
      for (n = 0; n < 8; n++) { var e = Q[n], a = X - e[0], b = Y - e[1], f = z - e[2], q = 1 / (a * a + b * b + f * f + .35), l = L[n], gx = (u - l[0]) * 1.5, gy = y - l[1], R = (gx * gx + gy * gy) / (l[3] * l[3]); s += q; W[n >> 1] += q; G[n >> 1] += Math.exp(-R * .55) * .16 + Math.exp(-R * .09) * .055; }
      v[o++] = u; v[o++] = y; v[o++] = d; for (n = 0; n < 4; n++) v[o++] = W[n] / s; for (n = 0; n < 4; n++) v[o++] = G[n];
    }
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var t = j * (nx + 1) + i, dn = t + nx + 1; ix[k++] = t; ix[k++] = dn; ix[k++] = t + 1; ix[k++] = t + 1; ix[k++] = dn; ix[k++] = dn + 1; }
    var vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    return { v: vb, i: ib, n: k };
  }
  function show(m) { gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 44, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 44, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 44, 28); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
  function bind(i, t) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }
  var sets = {}, slot = [null, null], W = 1, Hh = 1, lost = false, ready = false, base, th, tm;
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; canvas.style.display = "none"; });
  Promise.all([img(small ? "hall-m" : "hall"), img("mask"), img("depth")]).then(function (r) { th = tex(r[0]); tm = tex(r[1]); base = mesh(r[2], 0, 1, small ? 150 : 240, small ? 100 : 160); ready = true; done(); }).catch(function () { canvas.style.display = "none"; });
  function common(P, s, ex, ey, fx, fy) { gl.useProgram(P.p); gl.uniform2f(P.u.ext, ex, ey); gl.uniform2f(P.u.foc, fx, fy); gl.uniform2f(P.u.mv, s.mx, s.my); gl.uniform1f(P.u.t, s.t); gl.uniform1f(P.u.amb, s.amb); gl.uniform4fv(P.u.on, s.on); }
  return {
    set: function (n) { return sets[n] || (sets[n] = Promise.all([img("dec-" + n + (small ? "-m" : "")), img("decz-" + n)]).then(function (r) { return { t: tex(r[0]), m: mesh(r[1], .45, .85, small ? 120 : 200, small ? 32 : 54) }; })); },
    use: function (i, s) { slot[i] = s; },
    clear: function (i) { slot[i] = null; },
    size: function () { var b = canvas.getBoundingClientRect(), r = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((small ? 8e5 : 2.1e6) / (b.width * b.height))); W = canvas.width = Math.round(b.width * r); Hh = canvas.height = Math.round(b.height * r); gl.viewport(0, 0, W, Hh); },
    draw: function (s) {
      if (!ready || lost) return;
      var a = W / Hh / 1.5, ex = Math.min(1, a) * .94, ey = Math.min(1, 1 / a) * .94, fx = a < 1 ? s.fx : .5, fy = a > 1 ? Math.min(.5 + (1 - ey) * s.fy, 1 - ey / 2) : .5;
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      common(A, s, ex, ey, fx, fy); bind(0, th); bind(1, tm); gl.uniform1f(A.u.cw, s.cw); gl.uniform1f(A.u.day, s.day); gl.uniform3fv(A.u.c0, s.c0); gl.uniform3fv(A.u.c1, s.c1); show(base);
      if (s.dw > 0 && slot[0]) {
        gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); common(B, s, ex, ey, fx, fy);
        gl.uniform1f(B.u.dw, s.dw); gl.uniform1f(B.u.out_, slot[1] ? s.bw : 0); bind(0, slot[0].t); show(slot[0].m);
        if (slot[1] && s.bw > 0) { gl.uniform1f(B.u.dw, s.bw); gl.uniform1f(B.u.out_, 0); bind(0, slot[1].t); show(slot[1].m); }
      }
    }
  };
};
