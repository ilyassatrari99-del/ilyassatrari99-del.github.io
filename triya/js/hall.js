/* The hall: one photograph with a depth map. WebGL moves the camera in it, lights each chandelier, and dresses the tables. */
window.Hall = function (canvas, done) {
  var gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  // chandeliers: x, y in the photograph (0..1), nearness, glow radius
  var L = [[.349, .391, .09, .03], [.6875, .395, .089, .03], [.306, .355, .138, .042], [.731, .355, .144, .042], [.234, .289, .224, .06], [.806, .293, .231, .06], [.092, .164, .388, .09], [.948, .148, .396, .09]];
  var VS = "attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
  var FS = "precision highp float;varying vec2 p;uniform sampler2D H,M,A,ZA,B,ZB;uniform vec2 foc,ext,mv;uniform float t,cw,dw,bw,day,amb,seed;uniform vec4 lamp[8];uniform float on[8];uniform vec3 c0,c1;" +
    "const vec2 C=vec2(.5,.54);" +
    "float dep(vec2 u){return texture2D(M,vec2(u.x,(clamp(u.y,.002,.998)+1.)/3.)).r;}" +
    "vec2 dk(vec2 u){return vec2(u.x,(u.y-.45)/.4);}" +
    "float inr(vec2 u){return step(.452,u.y)*step(u.y,.848);}" +
    "float vis(float z,float w){float h=mix(.85,-.1,w);return smoothstep(h,h+.08,z);}" +
    "float hgt(vec2 u){float d=dep(u);if(u.y>.452&&u.y<.848){vec2 k=dk(u);float a=texture2D(ZA,k).r,b=texture2D(ZB,k).r;d=max(d,max(a*vis(a,dw)*(1.-vis(a,bw)),b*vis(b,bw)*step(.01,bw)));}return d;}" +
    "vec2 at(vec2 u,float d){return C+(u-C)*(1.-t*d)+mv*(d-.2);}" +
    "vec3 dye(vec3 k,float l,float w){float iv=step(.75,min(k.r,min(k.g,k.b)));vec3 a=pow(k,vec3(1.15))*l*1.5+pow(l,5.)*.12;return mix(a,k*l*1.22,iv);}" +
    "void main(){vec2 u=foc+(p-.5)*ext;float s=1./float(STEPS),d=1.,pd=1.;vec2 q=at(u,1.);float h=hgt(q);" +
    "float e=9.,bd=0.;for(int i=0;i<STEPS;i++){if(h>=d){float g=h-d;if(g<e){e=g;bd=d;}if(g<.05)break;}pd=d;d-=s;q=at(u,d);h=hgt(q);}" +
    "d=bd;float lo=bd,hi=bd+s;for(int i=0;i<4;i++){float m=(lo+hi)*.5;if(hgt(at(u,m))>=m)lo=m;else hi=m;}d=lo;q=clamp(at(u,d),.001,.999);" +
    "vec3 c=texture2D(H,q).rgb;float cl=texture2D(M,vec2(q.x,q.y/3.)).r,wn=texture2D(M,vec2(q.x,(q.y+2.)/3.)).r;float D=dep(q);" +
    "float l=max(c.r,max(c.g,c.b));vec3 k0=mix(c,dye(c0,l,0.),step(0.,c0.r)),k1=dye(c1,l,0.);c=mix(c,mix(k0,k1,vis(D,cw)),smoothstep(.1,.8,cl));" +
    "if(inr(q)>.5){vec2 e=dk(q);vec4 a=texture2D(A,e),b=texture2D(B,e);float za=texture2D(ZA,e).r,zb=texture2D(ZB,e).r;" +
    "float va=a.a*vis(max(za,D*step(za,.02)),dw),vb=b.a*vis(max(zb,D*step(zb,.02)),bw)*step(.01,bw);va*=1.-vis(max(za,.02),bw)*step(.01,bw);c=mix(c,a.rgb,va);c=mix(c,b.rgb,vb);D=max(D,max(za*step(.5,va),zb*step(.5,vb)));cl*=1.-max(va,vb);wn*=1.-max(va,vb);}" +
    "vec3 P=vec3((q.x-.5)*1.5,q.y-.54,1.)/(D+.07);float sum=0.,lit=0.;vec3 g=vec3(0.);" +
    "for(int i=0;i<8;i++){vec4 m=lamp[i];vec3 Q=vec3((m.x-.5)*1.5,m.y-.54,1.)/(m.z+.07);vec3 r=P-Q;float w=1./(dot(r,r)+.35);sum+=w;lit+=w*on[i];vec2 v=(q-m.xy)*vec2(1.5,1.);float n=dot(v,v)/(m.w*m.w);g+=on[i]*(exp(-n*.55)*.16+exp(-n*.09)*.055)*vec3(1.,.74,.42);" +
    "float tw=fract(sin(dot(floor(q*vec2(900.,600.)),vec2(12.9,78.2)))*43758.5+seed);c+=on[i]*exp(-n*1.6)*smoothstep(.6,.9,l)*step(.93,tw)*.45*vec3(1.,.93,.8);}" +
    "lit/=sum;vec3 night=c*amb*vec3(.62,.78,1.25);vec3 o=night+c*lit*(1.-amb*.6)*mix(1.,1.12,lit);" +
    "o=mix(o,c*mix(vec3(.13,.19,.34),vec3(.55,.8,1.15),day),wn);o+=g;" +
    "vec2 z=p-.5;o*=1.-dot(z,z)*.55;gl_FragColor=vec4(o,1.);}";
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; }
  var small = Math.min(innerWidth, innerHeight) < 700, P;
  try {
    P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS.replace(/STEPS/g, small ? "18" : "26")));
    gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw gl.getProgramInfoLog(P);
  } catch (e) { if (window.console) console.warn(e); return null; }
  gl.useProgram(P);
  var U = {}; "H M A ZA B ZB foc ext mv t cw dw bw day amb seed lamp on c0 c1".split(" ").forEach(function (n) { U[n] = gl.getUniformLocation(P, n === "lamp" || n === "on" ? n + "[0]" : n); });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(P, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.uniform4fv(U.lamp, new Float32Array([].concat.apply([], L)));
  ["H", "M", "A", "ZA", "B", "ZB"].forEach(function (n, i) { gl.uniform1i(U[n], i); });
  function tex(img) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img || new ImageData(1, 1));
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    return t;
  }
  function pic(n) { return new Promise(function (ok, no) { var m = new Image(); m.onload = function () { ok(m); }; m.onerror = no; m.src = "images/" + n + ".webp"; }); }
  function bind(i, t) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }
  var none = tex(), sets = {}, W = 1, Hh = 1, lost = false, ready = false;
  for (var i = 0; i < 6; i++) bind(i, none);
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; canvas.style.display = "none"; });
  Promise.all([pic(small ? "hall-m" : "hall"), pic("maps")]).then(function (r) { gl.activeTexture(gl.TEXTURE7); var a = tex(r[0]), b = tex(r[1]); bind(0, a); bind(1, b); ready = true; done(); }).catch(function () { canvas.style.display = "none"; });
  return {
    set: function (n) { return sets[n] || (sets[n] = Promise.all([pic("dec-" + n), pic("decz-" + n)]).then(function (r) { gl.activeTexture(gl.TEXTURE7); return [tex(r[0]), tex(r[1])]; })); },
    use: function (slot, pair) { bind(2 + slot * 2, pair[0]); bind(3 + slot * 2, pair[1]); },
    clear: function (slot) { bind(2 + slot * 2, none); bind(3 + slot * 2, none); },
    size: function () { var b = canvas.getBoundingClientRect(), r = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((small ? 9e5 : 2.1e6) / (b.width * b.height))); W = canvas.width = Math.round(b.width * r); Hh = canvas.height = Math.round(b.height * r); gl.viewport(0, 0, W, Hh); },
    draw: function (s) {
      if (!ready || lost) return;
      var a = W / Hh / 1.5, ex = Math.min(1, a) * .97, ey = Math.min(1, 1 / a) * .97;
      gl.uniform2f(U.ext, ex, ey); gl.uniform2f(U.foc, a < 1 ? s.fx : .5, a > 1 ? Math.min(.5 + (1 - ey) * s.fy, 1 - ey / 2) : .5);
      gl.uniform2f(U.mv, s.mx, s.my); gl.uniform1f(U.t, s.t); gl.uniform1f(U.cw, s.cw); gl.uniform1f(U.dw, s.dw); gl.uniform1f(U.bw, s.bw); gl.uniform1f(U.day, s.day); gl.uniform1f(U.amb, s.amb); gl.uniform1f(U.seed, s.seed);
      gl.uniform1fv(U.on, s.on); gl.uniform3fv(U.c0, s.c0); gl.uniform3fv(U.c1, s.c1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
};
