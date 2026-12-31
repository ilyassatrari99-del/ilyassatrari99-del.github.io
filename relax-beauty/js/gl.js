/* Petit moteur WebGL : une image plein cadre, un shader, des textures. */
const PALETTE = `
vec3 or(float v){v=clamp(v,0.,1.);
 vec3 c=mix(vec3(.165,.05,.012),vec3(.48,.205,.063),smoothstep(0.,.25,v));
 c=mix(c,vec3(.79,.48,.17),smoothstep(.25,.5,v));c=mix(c,vec3(.94,.718,.4),smoothstep(.5,.72,v));
 c=mix(c,vec3(1.,.937,.69),smoothstep(.72,.9,v));return mix(c,vec3(1.,.973,.85),smoothstep(.9,1.,v));}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
/* p : unités du logo. L'écran suit cadre = centre + échelle. */
const FS_HERO = `precision highp float;uniform vec2 R;uniform vec3 V;uniform vec2 F;uniform float P,T,L;uniform sampler2D A,B;${PALETTE}
void main(){vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 p=(s-F*R)/V.z+V.xy;
 vec2 e=p/vec2(300.,500.);vec2 m=vec2(0.);if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.)m=texture2D(A,e).rg;
 float d=p.x*.62+p.y*.86,q=-p.x*.86+p.y*.62;
 float v=d*.0072+.16*sin(q*.011+1.)+.05*sin(q*.03+d*.02)+L;
 float foil=(.5+.5*sin(v*6.28))*.66+(.5+.5*sin(v*16.+q*.008))*.34;
 vec3 f=or(.14+foil*.92);
 vec2 g=(p-vec2(-160.,44.))/vec2(700.,530.);float ph=0.;if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.)ph=texture2D(B,g).r;
 /* la lumière part du nez et passe sur le visage */
 float w=(290.-p.x+(p.y-290.)*.22)/330.+(bruit(p*.05)-.5)*.16;
 float k=P*1.75-.2;float a=smoothstep(k,k-.34,w);
 float bord=exp(-pow((w-k+.12)/.075,2.))*step(.002,P)*step(P,.998);
 vec3 femme=or(.02+pow(ph,.82)*.98)*smoothstep(.05,.17,ph)*1.04;
 vec3 c=f*m.r*(1.-a)+femme*a;
 c+=vec3(1.,.8,.45)*bord*(m.r*(1.-a)*.7+ph*1.1);
 c=mix(c,f,m.g);
 c*=1.-smoothstep(.62,.80,s.y/R.y)*P*step(R.x,R.y)*.9;
 gl_FragColor=vec4(c+(h21(s)-.5)/255.,1.);}`;
/* Visage : B peau nue, M couleurs (lèvres, paupières, joues), N lumière (éclat, peau, oeil) */
const FS_VISAGE = `precision highp float;uniform vec2 R,F,O;uniform vec3 V;uniform float T;uniform vec4 Z;uniform vec2 K;uniform vec3 LA,LB,YA,YB;uniform sampler2D A,B,C;${PALETTE}
float passe(float x,float t,vec2 u){float n=(bruit(u*38.)-.5)*.22+(bruit(u*120.)-.5)*.08;return 1.-smoothstep(t*1.5-.28,t*1.5-.04,x+n);}
float front(float x,float t,vec2 u){float n=(bruit(u*38.)-.5)*.22;return exp(-pow((x+n-t*1.5+.16)/.09,2.))*step(.001,t)*step(t,.999);}
void main(){vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 u=(s-F*R)/V.z+V.xy;u.x/=.8;
 float rel=exp(-dot((u-vec2(.42,.56))*vec2(1.,1.1),(u-vec2(.42,.56))*vec2(1.,1.1))*7.);u+=O*(rel-.35)*.012;
 vec2 uc=clamp(u,0.,1.);vec3 c=texture2D(A,uc).rgb,m=texture2D(B,uc).rgb,n=texture2D(C,uc).rgb;
 float l=dot(c,vec3(.3,.59,.11));
 /* teint */
 float te=passe(1.-uc.y*1.1+.1,Z.x,uc);
 vec3 flou=(texture2D(A,uc+vec2(.0045,0.)).rgb+texture2D(A,uc-vec2(.0045,0.)).rgb+texture2D(A,uc+vec2(0.,.0036)).rgb+texture2D(A,uc-vec2(0.,.0036)).rgb+c)*.2;
 vec3 t=mix(c,flou,.16*n.g);t=mix(t,t*vec3(1.07,1.02,.97)+.012,n.g);
 t=mix(t,t*vec3(1.05,.84,.82),m.b*.62);
 t+=vec3(1.,.80,.55)*n.r*n.r*(.12+.05*sin(O.x*2.))*(.4+l);
 c=mix(c,t,te);c+=vec3(1.,.75,.4)*front(1.-uc.y*1.1+.1,Z.x,uc)*n.g*.28;
 /* yeux : chaque paupière du coin interne vers l'extérieur */
 float g=step(.49,uc.x);float ex=mix((.395-uc.x)/.19,(uc.x-.53)/.19,g);
 float ya=passe(ex,Z.y,uc),yk=passe(ex,K.y,uc);vec3 y=mix(YA,YB,yk);
 float ly=dot(c,vec3(.3,.59,.11));float met=smoothstep(.12,.62,ly);
 vec2 gr=floor(uc*vec2(560.,700.));float r=h21(gr);float ec=pow(max(0.,sin(r*40.+T*.9+O.x*5.+O.y*4.)),18.)*step(.62,r);
 y*=mix(vec3(1.),vec3(.50,.34,.26),smoothstep(.45,1.05,ex)*.75);float gm=bruit(uc*vec2(260.,190.));
 vec3 om=mix(y*vec3(.92,.62,.50),y,smoothstep(.05,.55,met))*(.16+met*(.80+.42*gm))+vec3(1.,.86,.6)*pow(met,3.)*(.08+.10*gm)+(y*.6+.4)*ec*.42*(.2+met);
 c=mix(c,om,m.g*ya*.80*(1.-n.b));
 c+=vec3(1.,.78,.4)*(front(ex,Z.y,uc)+front(ex,K.y,uc)*step(.5,Z.y))*m.g*.55*(1.-n.b);
 /* lèvres */
 float lx=(uc.x-.30)/.23;float la=passe(lx,Z.z,uc),lk=passe(lx,K.x,uc);vec3 lc=mix(LA,LB,lk);
 float ll=dot(texture2D(A,uc).rgb,vec3(.3,.59,.11));
 vec3 lv=lc*(.10+ll*1.72)+vec3(1.,.86,.80)*pow(smoothstep(.40,.74,ll),2.)*.46;lv=mix(lv,vec3(dot(lv,vec3(.3,.59,.11))),.06);
 c=mix(c,lv,m.r*la*.93);
 c+=vec3(1.,.72,.4)*(front(lx,Z.z,uc)+front(lx,K.x,uc)*step(.5,Z.z))*m.r*.5;
 /* cadre : fond noir, lumière chaude */
 vec2 q=(u-vec2(.47,.47))*vec2(1.,1.);float vg=1.-smoothstep(.40,.78,length(q*vec2(1.05,.92)));
 float bo=smoothstep(0.,mix(.40,.16,step(R.x,R.y)),u.x)*smoothstep(1.,mix(.70,.84,step(R.x,R.y)),u.x)*smoothstep(-.001,.05,u.y)*smoothstep(1.,.80,u.y);
 c*=mix(.10,1.,vg)*bo;c=pow(c,vec3(1.06))*vec3(1.05,1.,.93);
 c*=1.-Z.w*smoothstep(.50,.80,s.y/R.y)*.95;
 gl_FragColor=vec4(c+(h21(s)-.5)/255.,1.);}`;

function scene(canvas, fs, images) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "a");
  const loc = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = {}, U = n => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)));
  const load = Promise.all(Object.entries(images).map(([n, src], i) => new Promise((ok, ko) => {
    const im = new Image(); im.onerror = ko;
    im.onload = () => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.uniform1i(U(n), i); ok(); };
    im.src = src;
  })));
  let q = 2; // finesse maximale, baisse si le téléphone est lent
  return {
    load, get dpr() { return Math.min(devicePixelRatio || 1, q); },
    slower() { if (q > 1) { q = Math.max(1, q - .35); return true; } return false; },
    draw(vals) {
      const d = this.dpr, w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.uniform2f(U("R"), w, h);
      for (const n in vals) { const v = vals[n]; if (typeof v === "number") gl.uniform1f(U(n), v); else gl["uniform" + v.length + "fv"](U(n), v); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
