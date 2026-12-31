/* Real photos with real depth. Every photo comes with a depth map: the picture is laid on a fine
   mesh that follows it, so it turns, and near things pass in front of far ones.
   Nails come with their own data image, in three panels side by side:
     1  R light on the nail, G reflections, B position from cuticle to tip
     2  R nail shape, G position across the nail, B distance to the edge
     3  R which nail, G how long it is
   The varnish is painted from these numbers, so a design follows each real nail and its light moves. */
(function () {
  "use strict";
  var NX = 170, NY = 212;
  var VS = "precision highp float;attribute vec2 a;uniform sampler2D uDepth;uniform vec2 uRes,uAt,uSize;uniform vec3 uRot;uniform float uZ,uRel,uF,uNail,uBend;varying vec2 v;" +
    "void main(){v=a;vec2 q=a-.5;float d;if(uNail>.5){d=sqrt(max(0.,1.-4.*q.x*q.x))*.3*uSize.x-q.y*q.y*uSize.y*.22;}else d=(texture2D(uDepth,a).r-.5)*uRel*abs(uSize.x);" +
    "vec3 p=vec3(q*uSize,d);float c=cos(uRot.z),s=sin(uRot.z);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);" +
    "c=cos(uRot.y);s=sin(uRot.y);p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);c=cos(uRot.x);s=sin(uRot.x);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);" +
    "p.xy+=uAt;p.z+=uZ;float k=uF/(uF-p.z);vec2 m=uRes*.5,o=(m+(p.xy-m)*k)/uRes*2.-1.;gl_Position=vec4(o.x,-o.y,clamp(-p.z/4000.,-.99,.99),1.);}";
  var FS = "precision highp float;varying vec2 v;uniform sampler2D uPic,uData;uniform vec4 uBox;uniform vec2 uLight,uFade;uniform vec3 uFog,uRim;uniform float uNail,uAlpha,uDim,uHas,uSweep;uniform float uA,uB;" +
    "float bell(float x,float m,float s){x=(x-m)/s;return exp(-x*x);}" +
    "vec2 hash(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}" +
    "vec3 paint(float n,vec3 A,vec3 B,vec3 C){" +
    " float D=A.r*1.25,S=A.g,T=A.b,U=B.g,E=B.b*.25,V=T*C.g*8.;vec3 o;float g=1.,L=uLight.x;" +
    " if(n<.5){float x=U+.25*(T-.5)-L*.42,b=bell(x,.5,.17),w=bell(x,.5,.42);o=vec3(.047,.353,.243)*(.22+.9*w+.9*b)+vec3(.72,1.,.85)*.32*b*b;g=.55;}" + /* velvet cat eye */
    " else if(n<1.5){o=vec3(.66,.018,.085);}" + /* cherry */
    " else if(n<2.5){o=mix(vec3(.94,.77,.40)*(.72+.6*bell(U+T*.3,.5+L*.7,.22)),vec3(.66,.05,.12),smoothstep(.055,.085,E));}" + /* gold halo */
    " else if(n<3.5){float t=T+.62*(U-.5)*(U-.5);vec3 i=vec3(.74,.86,.96)*(.8+.42*bell(U,.32+L*.5,.18)+.25*bell(U,.8+L*.3,.12));o=mix(vec3(.92,.73,.65),i,smoothstep(.60,.65,t));}" + /* frosted tips */
    " else if(n<4.5){o=vec3(.265,.14,.10);}" + /* espresso */
    " else if(n<5.5){o=vec3(.89,.69,.51);vec2 p=vec2(U,V)*3.1+C.r*37.,c=floor(p);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 k=c+vec2(float(x),float(y)),h=hash(k),q=p-k-.2-.6*h;q.y*=.85;float an=atan(q.y,q.x)+h.x*6.3,r=length(q)*(1.+.16*sin(an*3.+h.y*6.));" +
    "   o=mix(o,vec3(.62,.36,.17),(1.-smoothstep(.16,.24,r))*.95);o=mix(o,vec3(.15,.07,.04),bell(r,.3,.085)*smoothstep(-.55,-.15,sin(an)+.35*sin(an*2.+h.y*5.)));}}" + /* leopard */
    " else if(n<6.5){o=vec3(.44,.06,.13);vec3 G=vec3(.075,.21,.165),I=vec3(.95,.89,.77);o=mix(o,G,.8*(1.-smoothstep(.10,.12,abs(U-.28))));o=mix(o,G,.8*(1.-smoothstep(.07,.09,abs(U-.82))));" +
    "   float r=abs(fract(V/.62+.2)-.5)*.62;o=mix(o,G,.72*(1.-smoothstep(.10,.12,r)));o=mix(o,I,.92*(1.-smoothstep(.012,.026,abs(U-.55))));o=mix(o,I,.92*(1.-smoothstep(.012,.026,abs(r-.31))));}" + /* tartan */
    " else{float x=U+.14*sin(T*5.)-L*.35,z=.36+.62*bell(x,.26,.13)+.5*bell(x,.82,.1)-.2*bell(x,.54,.12)+.15*T;o=vec3(.875,.90,.95)*z*1.05;}" + /* icy chrome */
    " float e=2.*U-1.;o*=D*(.72+.28*sqrt(max(0.,1.-.9*e*e)));" +
    " float s=U-.05*sin(T*3.)-L*.3,gl=.5*bell(s,.27,.055)*smoothstep(.12,.25,T)*smoothstep(.93,.75,T)+.12*bell(s,.78,.05)*smoothstep(.2,.4,T)*smoothstep(.9,.6,T);" +
    " return clamp(o+S*.6+gl*g,0.,1.);}" +
    "void main(){vec4 c=vec4(0.);if(uNail<.5){c=texture2D(uPic,v);if(uRim.r+uRim.b>.01&&c.a>.01){vec2 q=vec2(uLight.x*.05,-.012);float e=.8*max(0.,c.a-texture2D(uPic,v+q*.35,4.).a)+.75*max(0.,c.a-texture2D(uPic,v+q,5.6).a)+.4*max(0.,c.a-texture2D(uPic,v-q*.8,5.).a);" +
    "float l=dot(c.rgb,vec3(.34));c.rgb=c.a-(c.a-c.rgb)*(1.-min(uRim*(.4+1.1*sqrt(l))*e*1.1,vec3(1.)));}}" + /* coloured light on the outline, it follows the pointer */
    " if(uHas>.5){vec2 q=(v-uBox.xy)/uBox.zw;if(q.x>.002&&q.x<.998&&q.y>.002&&q.y<.998){" +
    "  vec3 B=texture2D(uData,vec2((q.x+1.)/3.,q.y)).rgb;if(B.r>.004){vec3 A=texture2D(uData,vec2(q.x/3.,q.y)).rgb,C=texture2D(uData,vec2((q.x+2.)/3.,q.y)).rgb;" +
    "   vec3 n=paint(uB,A,B,C);if(uSweep<1.){float k=clamp((uSweep*1.18-A.b)/.16,0.,1.);n=mix(paint(uA,A,B,C),n,k);}" +
    "   c=vec4(mix(c.rgb,n,B.r),max(c.a,B.r));}}}" +
    " c*=1.-smoothstep(uFade.x,uFade.y,v.y);c.rgb=mix(c.rgb,uFog*c.a,uDim);c*=uAlpha;if(c.a<.004)discard;gl_FragColor=c;}";

  function Relief(canvas) {
    var g = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false }) || canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!g || !g.getParameter(g.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) return;
    var me = this; this.c = canvas; this.g = g; this.two = typeof WebGL2RenderingContext !== "undefined" && g instanceof WebGL2RenderingContext;
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); me.ok = false; if (me.onlost) me.onlost(); });
    function sh(t, s) { var x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; }
    var p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    g.useProgram(p); this.u = {}; for (var i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { var k = g.getActiveUniform(p, i).name; this.u[k] = g.getUniformLocation(p, k); }
    var a = new Float32Array((NX + 1) * (NY + 1) * 2), e = new Uint16Array(NX * NY * 6), x, y, j = 0;
    for (y = 0; y <= NY; y++) for (x = 0; x <= NX; x++) { a[j++] = x / NX; a[j++] = y / NY; }
    j = 0; for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) { var q = y * (NX + 1) + x; e[j++] = q; e[j++] = q + 1; e[j++] = q + NX + 1; e[j++] = q + 1; e[j++] = q + NX + 2; e[j++] = q + NX + 1; }
    this.n = e.length; g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, e, g.STATIC_DRAW);
    var l = g.getAttribLocation(p, "a"); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    g.uniform1i(this.u.uPic, 0); g.uniform1i(this.u.uDepth, 1); g.uniform1i(this.u.uData, 2);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); this.ok = true;
  }
  Relief.prototype.tex = function (src, pic) {
    var g = this.g, me = this;
    return new Promise(function (ok, no) {
      var im = new Image(); im.onerror = no; im.onload = function () {
        if (!me.ok) return no();
        var t = g.createTexture(); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, t);
        g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pic); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, pic ? g.BROWSER_DEFAULT_WEBGL : g.NONE);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
        if (pic && me.two) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); } else g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
        t.w = im.width; t.h = im.height; ok(t);
      }; im.src = src;
    });
  };
  /* pic + depth, with or without nail data; or one single nail (data only) */
  Relief.prototype.load = function (o) {
    return Promise.all([o.pic ? this.tex(o.pic, true) : null, o.depth ? this.tex(o.depth) : null, o.data ? this.tex(o.data) : null]).then(function (t) {
      return { pic: t[0], depth: t[1], data: t[2], box: o.box || [0, 0, 1, 1], nail: !o.pic, ratio: t[0] ? t[0].w / t[0].h : t[2].w / 3 / t[2].h };
    });
  };
  Relief.prototype.size = function (max) {
    var c = this.c, r = Math.min(window.devicePixelRatio || 1, max || 2), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    this.w = w; this.h = h;
  };
  Relief.prototype.begin = function (fog, focal) {
    var g = this.g, u = this.u; g.viewport(0, 0, this.c.width, this.c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.uniform2f(u.uRes, this.w, this.h); g.uniform1f(u.uF, focal || Math.max(this.w, this.h) * 1.25); g.uniform3fv(u.uFog, fog || [0, 0, 0]);
  };
  /* s: what load() gave. d: x, y (middle), h, z, rx, ry, rz, rel, alpha, dim, light, rim, flip, from, to, sweep, fade */
  Relief.prototype.draw = function (s, d) {
    if (!s || d.alpha < .01) return; var g = this.g, u = this.u;
    g.clear(g.DEPTH_BUFFER_BIT);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, s.pic); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, s.depth); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, s.data);
    g.uniform2f(u.uAt, d.x, d.y); g.uniform2f(u.uSize, d.h * (d.ratio || s.ratio) * (d.flip ? -1 : 1), d.h); g.uniform3f(u.uRot, d.rx || 0, d.ry || 0, d.rz || 0); g.uniform1f(u.uZ, d.z || 0); g.uniform1f(u.uRel, d.rel || 0);
    g.uniform1f(u.uNail, s.nail ? 1 : 0); g.uniform1f(u.uHas, s.data ? 1 : 0); g.uniform4fv(u.uBox, s.box); var rim = d.rim || [0, 0, 0]; g.uniform3f(u.uRim, rim[0], rim[1], rim[2]); g.uniform1f(u.uAlpha, d.alpha == null ? 1 : d.alpha); g.uniform1f(u.uDim, d.dim || 0);
    g.uniform2f(u.uLight, d.light || 0, 0); g.uniform2f(u.uFade, d.fade ? d.fade[0] : 2, d.fade ? d.fade[1] : 3);
    g.uniform1f(u.uA, d.from || 0); g.uniform1f(u.uB, d.to || 0); g.uniform1f(u.uSweep, d.sweep == null ? 1 : d.sweep);
    g.drawElements(g.TRIANGLES, this.n, g.UNSIGNED_SHORT, 0);
  };
  window.Relief = Relief;
})();
