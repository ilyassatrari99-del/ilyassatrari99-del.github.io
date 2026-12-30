/* Real photographs of dishes, given height. Each picture comes with a depth
   map, the grid is pushed up by it, so the food turns and tilts as an object. */
window.Plates = function (canvas) {
  "use strict";
  var gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl || !gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) return null;
  var N = 170, W = 1, H = 1, tex = {}, lost = false;
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; api.lost = true; canvas.style.display = "none"; document.documentElement.classList.add("flat"); });

  var VS = "attribute vec2 p;uniform sampler2D d;uniform vec4 pos;uniform vec3 rot;uniform vec2 asp;uniform float h,flat_;varying vec2 uv;varying float hh;" +
    "void main(){uv=p*.5+.5;hh=texture2D(d,vec2(uv.x,1.-uv.y)).r;vec3 v=vec3(p,(hh-.45)*h*(1.-flat_));" +
    "float c=cos(rot.z),s=sin(rot.z);v.xy=mat2(c,s,-s,c)*v.xy;c=cos(rot.x);s=sin(rot.x);v.yz=mat2(c,s,-s,c)*v.yz;c=cos(rot.y);s=sin(rot.y);v.xz=mat2(c,-s,s,c)*v.xz;" +
    "v*=pos.w;v.z+=pos.z;float w=1.-v.z/5.2;gl_Position=vec4((v.xy/w+pos.xy)*asp,-v.z*.15,1.);}";
  var FS = "precision highp float;uniform sampler2D t,d;uniform float spin,gloss,a,flat_;uniform vec2 light;varying vec2 uv;varying float hh;" +
    "void main(){vec2 q=vec2(uv.x,1.-uv.y);" +
    "if(flat_>.5){float r=length(uv*2.-1.);float k=smoothstep(1.,.45,r);gl_FragColor=vec4(0.,0.,0.,k*.42*a);return;}" +
    "vec4 c=texture2D(t,q);if(c.a<.02)discard;float e=1./384.;" +
    "vec2 g=vec2(texture2D(d,q+vec2(e*3.,0.)).r-texture2D(d,q-vec2(e*3.,0.)).r,texture2D(d,q-vec2(0.,e*3.)).r-texture2D(d,q+vec2(0.,e*3.)).r);" +
    "float s=sin(spin),k=cos(spin);g=mat2(k,s,-s,k)*g;vec3 n=normalize(vec3(-g*3.4,1.));vec3 l=normalize(vec3(light,1.1));" +
    "float df=dot(n,l)-l.z;float sp=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),40.);float lum=dot(c.rgb,vec3(.3,.6,.1));" +
    "vec3 o=c.rgb*(1.+df*.55)+sp*gloss*lum*vec3(1.,.95,.85);gl_FragColor=vec4(clamp(o,0.,1.)*c.a,c.a)*a;}";
  var SV = "attribute vec2 p;uniform vec4 box;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p*box.zw+box.xy,0.,1.);}";
  var SF = "precision highp float;uniform float time,a;varying vec2 uv;" +
    "float r(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}" +
    "float b(vec2 p){float v=0.,k=.5;for(int i=0;i<5;i++){v+=k*n(p);p=p*2.03+7.;k*=.5;}return v;}" +
    "void main(){vec2 q=uv;q.x+=(b(vec2(q.y*2.-time*.25,time*.07))-.5)*.45*q.y;float w=b(vec2(q.x*5.,q.y*2.6-time*.42)+b(vec2(q.x*3.,q.y*2.-time*.2))*1.4);" +
    "float m=smoothstep(.5,.1,abs(q.x-.5)*(1.25-q.y*.45))*smoothstep(0.,.22,uv.y)*smoothstep(1.,.45,uv.y);float s=smoothstep(.46,.86,w)*m*a;gl_FragColor=vec4(vec3(1.,.98,.94)*s,s);}";
  function prog(v, f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
    gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
    return { p: p, u: u };
  }
  var A, S; try { A = prog(VS, FS); S = prog(SV, SF); } catch (e) { return null; }
  var v = new Float32Array(N * N * 2), ix = new Uint16Array((N - 1) * (N - 1) * 6), i, j, k = 0;
  for (j = 0; j < N; j++) for (i = 0; i < N; i++) { v[k++] = i / (N - 1) * 2 - 1; v[k++] = j / (N - 1) * 2 - 1; }
  k = 0; for (j = 0; j < N - 1; j++) for (i = 0; i < N - 1; i++) { var o = j * N + i; ix[k++] = o; ix[k++] = o + 1; ix[k++] = o + N; ix[k++] = o + 1; ix[k++] = o + N + 1; ix[k++] = o + N; }
  var grid = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);

  function up(img) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    return t;
  }
  function pic(src) { return new Promise(function (ok, no) { var m = new Image(); m.onload = function () { (m.decode ? m.decode() : Promise.resolve()).then(function () { ok(m); }, function () { ok(m); }); }; m.onerror = no; m.src = src; }); }
  var api = {
    lost: false,
    load: function (n) {
      if (tex[n]) return tex[n].wait;
      var e = tex[n] = { ready: false };
      return e.wait = Promise.all([pic("images/" + n + ".webp"), pic("images/d-" + n + ".webp")]).then(function (r) { if (lost) return; e.t = up(r[0]); e.d = up(r[1]); e.ready = true; });
    },
    ready: function (n) { return !!(tex[n] && tex[n].ready); },
    size: function (w, h, r) { W = w; H = h; canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); },
    clear: function () { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
    // x, y: centre in px from the canvas centre, r: radius in px
    draw: function (n, x, y, r, tx, ty, spin, o) {
      var e = tex[n]; if (!e || !e.ready) return;
      gl.useProgram(A.p); gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.d); gl.uniform1i(A.u.d, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.uniform1i(A.u.t, 0);
      gl.uniform2f(A.u.asp, 2 * r / W, 2 * r / H); gl.uniform2f(A.u.light, o.lx, o.ly); gl.uniform1f(A.u.spin, spin); gl.uniform1f(A.u.gloss, o.gloss); gl.uniform1f(A.u.h, o.h); gl.uniform1f(A.u.a, o.a);
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.uniform1f(A.u.flat_, 1);
      gl.uniform4f(A.u.pos, x / r + .07, -y / r - .2, 0, 1.12 * (o.shade || 1)); gl.uniform3f(A.u.rot, tx, ty, 0); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
      gl.enable(gl.DEPTH_TEST); gl.uniform1f(A.u.flat_, 0); gl.uniform4f(A.u.pos, x / r, -y / r, 0, 1); gl.uniform3f(A.u.rot, tx, ty, spin); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
    },
    steam: function (x, y, r, time, a) {
      if (a < .01) return; gl.disable(gl.DEPTH_TEST); gl.useProgram(S.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform4f(S.u.box, 2 * x / W, -2 * (y - r * .75) / H, 2 * r * .8 / W, 2 * r * 1.05 / H); gl.uniform1f(S.u.time, time); gl.uniform1f(S.u.a, a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
  return api;
};
