/* The sun in one real photograph. The room was measured from the picture (walls, floor, window panes, furniture relief),
   so each pixel can ask: from here, does the line to the sun go out through the glass? Drawn only when something changes. */
window.Light = function (canvas, src, box, ready) {
  var gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "default" });
  if (!gl) return null;
  var small = Math.min(innerWidth, innerHeight) < 700;
  var VS = "attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
  var FS = "precision highp float;varying vec2 p;uniform sampler2D T,M,N;" +
    "uniform vec4 view,box;uniform vec3 sun,sunC,amb,sky,haze;uniform float lamp,night,walk,px;" +
    // room, in metres from the camera: window wall at V=BW, far wall at U=AT
    "const float F=716.,AT=5.6725,BW=4.27,HC=1.39,HF=1.4153;const vec3 LA=vec3(.77,.565,2.41),LB=vec3(3.63,.53,2.29),U=vec3(.723,0.,.6902),V=vec3(-.6902,0.,.723);" +
    "vec2 uv(vec2 q){return q/vec2(1500.,1001.);}" +
    "vec3 ray(vec2 q){return vec3((q.x-750.)/F,(470.-q.y)/F,1.);}" +
    "vec3 room(vec3 r){return vec3(dot(r,U),r.y,dot(r,V));}" +
    "vec3 rel(vec2 q){return texture2D(M,uv(clamp(q,vec2(1.),vec2(1499.,1000.)))).rgb*vec3(.45,1.,1.)+vec3(.15,0.,0.);}" +
    "float band(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x));}" +
    // the panes, read off the photograph
    "float pane(vec2 w,float s){float y=band(w.y,-1.16,1.09,s);return y*(band(w.x,.40,.925,s)+band(w.x,1.66,2.23,s)+band(w.x,3.83,4.11,s))+band(w.x,1.0,1.58,s)*(band(w.y,-.42,.58,s)+band(w.y,.68,1.09,s)+band(w.y,-1.16,-.52,s))+band(w.x,4.2,4.83,s)*(band(w.y,-.48,.55,s)+band(w.y,.64,1.09,s)+band(w.y,-1.16,-.56,s));}" +
    "float hash(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}" +
    "void main(){vec2 q=view.xy+p*view.zw;vec3 m=rel(q);" +
    // a small step sideways: near things move more than far ones
    "for(int i=0;i<2;i++){vec3 r0=room(ray(q));float it=max(max(r0.x/AT,r0.z/BW),max(r0.y/HC,-r0.y/HF));it=mix(it,m.r,m.g);m=rel(view.xy+p*view.zw+vec2(walk*(it-.2),0.));q=view.xy+p*view.zw+vec2(walk*(it-.2),0.);}" +
    "vec3 r=room(ray(q));float iu=r.x/AT,iv=r.z/BW,iy=r.y>0.?r.y/HC:-r.y/HF,ip=max(iu,max(iv,iy));" +
    "float inv=mix(ip,max(m.r,ip),smoothstep(.25,.6,m.g));vec3 P=r/inv;" +
    "vec3 n=ip==iu?vec3(-1.,0.,0.):ip==iv?vec3(0.,0.,-1.):vec3(0.,r.y>0.?-1.:1.,0.);" +
    // furniture: the slope of its relief
    "if(m.g>.5){vec3 k=texture2D(N,uv(q)).rgb*2.-1.;n=normalize(k+vec3(0.,1e-4,0.));}" +
    "vec3 c=texture2D(T,(clamp(q,vec2(1.),vec2(1499.,1000.))-box.xy)/box.zw).rgb;c*=c*(.3+.7*c);" + // to light, roughly
    "float out_=0.;if(ip==iv&&m.g<.6)out_=pane(P.xy,.008)*(1.-smoothstep(.1,.6,m.g));" +
    "float beyond=step(1409.,q.x)*step(iy,iu);vec3 L=amb;" +
    // sunlight
    "float ndl=dot(n,sun);if(m.g>.5)ndl=smoothstep(.1,.85,ndl)*.95;" +
    "if(sun.z>.02&&sun.y>.0&&ndl>0.&&beyond<.5&&P.z<BW-.02){float t=(BW-P.z)/sun.z;vec3 h=P+sun*t;float s=.006+.0048*length(sun*t)+.03*step(.5,m.g);float v=pane(h.xy,s);" +
    "if(v>.004){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),sh=0.;float tm=min(t,4.2);" +
    "for(int i=0;i<STEPS;i++){vec3 w=P+sun*(tm*(float(i)+j)/float(STEPS)+.05);float z=w.x*.6902+w.z*.723;if(z<.4)continue;vec2 s2=vec2(750.+F*(w.x*.723-w.z*.6902)/z,470.-F*w.y/z);if(s2.x<0.||s2.x>1500.||s2.y>1001.||s2.y<0.)continue;vec3 o=rel(s2);float d=z-1./max(o.r,.01);if(o.g>.7&&o.b<.3)sh+=.4*smoothstep(.05,.2,d)*(1.-smoothstep(.6,.9,d));}sh=min(sh,1.);for(int i=0;i<2;i++){vec3 lp=i==0?LA:LB;vec3 e=lp-P;float tc=dot(e.xz,sun.xz)/max(dot(sun.xz,sun.xz),1e-4);if(tc>.3&&tc<t){vec3 w=P+sun*tc-lp;float x=length(w.xz);sh=max(sh,.8*(1.-smoothstep(.24-s,.24+s,x))*(1.-smoothstep(.19-s,.19+s,abs(w.y))));}}" +
    "v*=1.-sh;L+=sunC*v*ndl;}}" +
    // the two drum lamps: open above and below, softer through the cloth
    "if(lamp>.001){for(int i=0;i<2;i++){vec3 lp=i==0?LA:LB;float R=i==0?.25:.25;vec3 d=lp-P;float D=length(d);d/=D;float side=length(d.xz)/max(abs(d.y),.001);float open=1.-smoothstep(1.15,1.75,side);float nl=m.g>.5?max(dot(n,d),0.)*.7+.25:max(dot(n,d),0.);L+=lamp*vec3(1.,.66,.36)*(open*.95+.42)*nl/(D*D+.25)*(1.-beyond*.6);}L+=lamp*vec3(1.,.7,.42)*.055;}" +
    "vec3 o=c*L;" +
    "if(m.b>.01)o=mix(o,mix(o,c*vec3(1.75,1.2,.72)*1.25,lamp),m.b);" +
    // outside
    "if(out_>.001){float up=smoothstep(520.,250.,q.y);vec3 s=c*mix(haze,sky,up);vec2 g=vec2(4.5,6.);vec2 ce=floor(q/g),f=fract(q/g);float city=step(478.,q.y)*step(q.y,640.);float w=step(.93,hash(ce))*step(.25,f.x)*step(f.x,.75)*step(.25,f.y)*step(f.y,.7);s+=night*city*w*vec3(1.,.62,.28)*(.12+.4*hash(ce+7.));o=mix(o,s,out_);}" +
    "float mx=max(o.r,max(o.g,o.b));if(mx>.6){float y=.6+.4*(1.-exp(-(mx-.6)/.55));o*=y/mx;o=mix(o,vec3(y),smoothstep(1.,3.2,mx)*.45);}o=pow(clamp(o,0.,1.),vec3(1./2.2));o+=(hash(p*px)-.5)/255.;gl_FragColor=vec4(o,1.);}";
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; }
  var P;
  try {
    P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS.replace(/STEPS/g, small ? "16" : "32")));
    gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw gl.getProgramInfoLog(P);
  } catch (e) { if (window.console) console.warn(e); return null; }
  gl.useProgram(P);
  var u = {}; "T M N view box sun sunC amb sky haze lamp night walk px".split(" ").forEach(function (n) { u[n] = gl.getUniformLocation(P, n); });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(P, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(u.T, 0); gl.uniform1i(u.M, 1); gl.uniform1i(u.N, 2); gl.uniform4fv(u.box, box);
  function tex(unit, img) {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); });
  }
  function load(s) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = s; }); }
  var view = [0, 0, 1500, 1001], up = false, last = null, lost = false, size = [1, 1], q = 1, slow = 0, then = 0, rest = 0;
  function fit(k) { canvas.width = Math.round(size[0] * k); canvas.height = Math.round(size[1] * k); }
  // a phone that cannot follow gets fewer pixels while the light moves, and the full picture back when it stops
  function pace() {
    var t = performance.now(), gap = t - then; then = t;
    if (gap < 200) { slow = slow * .8 + (gap > 24 ? .2 : 0); if (slow > .6 && q > .5) { q -= .25; slow = 0; } }
    if (q < 1) { if (canvas.width !== Math.round(size[0] * q)) fit(q); clearTimeout(rest); rest = setTimeout(function () { fit(1); paint(); }, 160); }
  }
  var api = {
    frame: function (w, h, v) { // css size, view rectangle in the photograph
      var k = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.5, Math.sqrt((small ? 8e5 : 2.2e6) / (w * h)));
      size = [w * k, h * k]; fit(1); view = v; if (last) paint();
    },
    draw: function (s) { last = s; if (!up || lost) return; pace(); paint(); }
  };
  function paint() {
      var s = last; if (!up || lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform4fv(u.view, view); gl.uniform1f(u.px, canvas.width);
      gl.uniform3fv(u.sun, s.sun); gl.uniform3fv(u.sunC, s.sunC); gl.uniform3fv(u.amb, s.amb); gl.uniform3fv(u.sky, s.sky); gl.uniform3fv(u.haze, s.haze);
      gl.uniform1f(u.lamp, s.lamp); gl.uniform1f(u.night, s.night); gl.uniform1f(u.walk, s.walk || 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; canvas.classList.remove("on"); });
  Promise.all([load(src), load("images/relief.webp"), load("images/slope.webp")]).then(function (i) { tex(0, i[0]); tex(1, i[1]); tex(2, i[2]); up = true; if (last) paint(); ready(); }).catch(function () {});
  return api;
};
