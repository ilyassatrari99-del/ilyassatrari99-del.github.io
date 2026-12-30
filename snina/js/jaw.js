/* A real dental model, photographed from five sides. Each photograph has a
   depth map, so it turns and opens as an object. Frames are drawn on demand. */
window.Jaw = function (canvas, small) {
  "use strict";
  var gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl || !gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) return null;
  var VIEWS = [["r2", 70], ["r1", 34], ["f", 0], ["l1", -34], ["l2", -70]], IDS = { r2: 1, f: 1, l2: 1 };
  var N = small ? 96 : 128, tex = {}, W = 1, H = 1, RAD = Math.PI / 180;
  var VS = "attribute vec2 p;uniform sampler2D d;uniform vec4 pos;uniform vec2 asp,rot;uniform vec3 jaw;varying vec2 uv;" +
    "void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);vec4 D=texture2D(d,uv);float h=jaw.z<-.5?D.g:D.r;vec3 v=vec3(p,(h-.62)*1.05);" +
    "float c=cos(jaw.x),s=sin(jaw.x);v.z+=1.1;v.yz=mat2(c,s,-s,c)*v.yz;v.z-=1.1;v.y+=jaw.y;" +
    "v.z+=.42;c=cos(rot.x);s=sin(rot.x);v.xz=mat2(c,-s,s,c)*v.xz;v.z-=.42;c=cos(rot.y);s=sin(rot.y);v.yz=mat2(c,s,-s,c)*v.yz;" +
    "float w=1.-v.z/5.;gl_Position=vec4((v.xy/w*pos.z+pos.xy)*asp,-v.z*.2,1.);}";
  var FS = "precision highp float;uniform sampler2D t,m,l;uniform vec3 jaw;uniform float a,ids,pick,glow;varying vec2 uv;" +
    "vec2 at(vec2 q){float i=floor(texture2D(m,q).r*51.+.5);return texture2D(l,vec2((i+.5)/64.,.5)).rg;}" +
    "void main(){vec4 c=texture2D(t,uv);if(c.a<.03)discard;vec3 k=vec3(0.);" +
    "if(ids>.5){k=texture2D(m,uv).rgb;if(abs(jaw.z)>.5){vec2 f=vec2(1./700.,0.);float g=(texture2D(m,uv+f.xy).g+texture2D(m,uv-f.xy).g+texture2D(m,uv+f.yx).g+texture2D(m,uv-f.yx).g+k.g)*.2;if(jaw.z<0.)g=1.-g;if(g<.35)discard;c.a*=smoothstep(.35,.75,g);}}" +
    "if(pick>.5){gl_FragColor=vec4(k.r,0.,0.,1.);return;}vec3 o=c.rgb*glow;" +
    "if(ids>.5){float e=1./700.;vec2 s=(at(uv+vec2(e,e))+at(uv+vec2(-e,e))+at(uv+vec2(e,-e))+at(uv-vec2(e,e)))*.25;" +
    "float L=dot(o,vec3(.3,.59,.11));o=mix(o,mix(vec3(.0,.42,.36),vec3(.62,1.,.9),smoothstep(.3,.95,L)),s.r*.9);o=mix(o,o*vec3(.8,1.06,1.),s.g*.8);}" +
    "gl_FragColor=vec4(o*c.a,c.a)*a;}";
  var P = gl.createProgram();
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(P, s); });
  gl.bindAttribLocation(P, 0, "p"); gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null;
  gl.useProgram(P);
  var u = {}, n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS), i, j, k = 0;
  for (i = 0; i < n; i++) { var nm = gl.getActiveUniform(P, i).name; u[nm] = gl.getUniformLocation(P, nm); }
  var v = new Float32Array(N * N * 2), ix = new Uint16Array((N - 1) * (N - 1) * 6);
  for (j = 0; j < N; j++) for (i = 0; i < N; i++) { v[k++] = i / (N - 1) * 2 - 1; v[k++] = j / (N - 1) * 2 - 1; }
  k = 0; for (j = 0; j < N - 1; j++) for (i = 0; i < N - 1; i++) { var o = j * N + i; ix[k++] = o; ix[k++] = o + 1; ix[k++] = o + N; ix[k++] = o + 1; ix[k++] = o + N + 1; ix[k++] = o + N; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.uniform1i(u.t, 0); gl.uniform1i(u.d, 1); gl.uniform1i(u.m, 2); gl.uniform1i(u.l, 3);

  function wrap(near) { var q = near ? gl.NEAREST : gl.LINEAR; [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, q], [gl.TEXTURE_MAG_FILTER, q]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); }
  function up(img, near) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); wrap(near); return t; }
  function pic(n) { return new Promise(function (ok, no) { var m = new Image(); m.onload = function () { (m.decode ? m.decode() : Promise.resolve()).then(function () { ok(m); }, function () { ok(m); }); }; m.onerror = no; m.src = "images/" + n + ".webp"; }); }
  var lut = new Uint8Array(256), lt = gl.createTexture(), dirty = true;
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, lt); wrap(true);

  function plate(e, rot, tilt, jaw, a, s, pick) {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.d);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, e.m || e.t);
    gl.uniform1f(u.ids, e.m ? 1 : 0); gl.uniform1f(u.pick, pick ? 1 : 0); gl.uniform1f(u.a, a); gl.uniform1f(u.glow, s.glow || 1);
    gl.uniform2f(u.asp, 2 / W, 2 / H); gl.uniform4f(u.pos, s.x, -s.y, s.r, 0); gl.uniform2f(u.rot, rot, tilt);
    if (!e.m || jaw == null) { gl.uniform3f(u.jaw, 0, 0, 0); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); return; }
    gl.uniform3f(u.jaw, jaw * -.3, jaw * .34, 1); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
    gl.uniform3f(u.jaw, jaw * .3, jaw * -.34, -1); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
  }
  var api = {
    lost: false,
    load: function (n) {
      if (tex[n]) return tex[n].wait;
      var e = tex[n] = {}, q = [pic("m-" + n + (small ? "-m" : "")), pic("d-" + n)]; if (IDS[n]) q.push(pic("t-" + n));
      return e.wait = Promise.all(q).then(function (r) { if (api.lost) return; e.t = up(r[0]); e.d = up(r[1]); if (r[2]) e.m = up(r[2], true); e.ok = true; });
    },
    all: function () { return Promise.all(VIEWS.map(function (v) { return api.load(v[0]); })); },
    size: function (w, h) { var r = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.6, Math.sqrt((small ? 1.1e6 : 2.6e6) / (w * h))); W = w; H = h; canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); api.k = r; },
    light: function (id, on, hover) { lut[id * 4] = on * 255; lut[id * 4 + 1] = hover * 255; lut[id * 4 + 3] = 255; dirty = true; },
    // s: x, y offset of the centre and r half height, in px; turn and tilt in degrees; open 0 to 1
    draw: function (s, pick) {
      if (api.lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, lt); if (dirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 64, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, lut); dirty = false; }
      var a = Math.max(-70, Math.min(70, s.turn || 0)), over = (s.turn || 0) - a, i = 0;
      while (i < 3 && a < VIEWS[i + 1][1]) i++;
      var A = tex[VIEWS[i][0]], B = tex[VIEWS[i + 1][0]], f = (VIEWS[i][1] - a) / (VIEWS[i][1] - VIEWS[i + 1][1]);
      function st(x, y, z) { z = Math.max(0, Math.min(1, (z - x) / (y - x))); return z * z * (3 - 2 * z); }
      var fb = st(.36, .5, f), fa = 1 - st(.5, .64, f);
      if (!(B && B.ok)) { fa = 1; fb = 0; } if (!(A && A.ok)) { fa = 0; fb = B && B.ok ? 1 : 0; }
      if (fa > 0) plate(A, (a + over - VIEWS[i][1]) * RAD, (s.tilt || 0) * RAD, VIEWS[i][0] === "f" ? s.open || 0 : null, fa, s, pick);
      if (fb > 0) { gl.clear(gl.DEPTH_BUFFER_BIT); plate(B, (a + over - VIEWS[i + 1][1]) * RAD, (s.tilt || 0) * RAD, VIEWS[i + 1][0] === "f" ? s.open || 0 : null, fb, s, pick); }
    },
    // the tooth nearest to a point of the canvas (css px), 0 when there is none
    pick: function (x, y, reach, s) {
      if (api.lost) return 0; api.draw(s, true);
      var R = Math.round(reach * api.k), w = R * 2 + 1, b = new Uint8Array(w * w * 4), best = 0, bd = 1e9;
      gl.readPixels(Math.round(x * api.k) - R, canvas.height - Math.round(y * api.k) - R, w, w, gl.RGBA, gl.UNSIGNED_BYTE, b);
      for (var j = 0; j < w; j++) for (var i = 0; i < w; i++) { var id = Math.round(b[(j * w + i) * 4] / 5), d = (i - R) * (i - R) + (j - R) * (j - R); if (id > 10 && d < bd && d <= R * R) { bd = d; best = id; } }
      api.draw(s); return best;
    }
  };
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); api.lost = true; document.documentElement.classList.add("flat"); });
  return api;
};
