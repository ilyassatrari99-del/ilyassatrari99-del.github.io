/* Real photographs with real depth. Each picture comes with a depth map: it is laid on a fine mesh that
   follows the map, so it turns, near pieces pass in front of far ones, and the light slides over the food. */
(function () {
  'use strict';
  const NX = 150, NY = 150;
  const VS = `precision highp float;attribute vec2 a;uniform sampler2D uDepth;uniform vec2 uRes,uAt,uSize;uniform vec3 uRot;uniform float uZ,uRel,uF;varying vec2 v;
void main(){v=a;vec3 p=vec3((a-.5)*uSize,(texture2D(uDepth,a).r-.5)*uRel*uSize.x);
float c=cos(uRot.z),s=sin(uRot.z);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);
c=cos(uRot.y);s=sin(uRot.y);p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);
c=cos(uRot.x);s=sin(uRot.x);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);
p.xy+=uAt;p.z+=uZ;float w=max(uF-p.z,1.)/uF;vec2 m=uRes*.5,o=(m*w+(p.xy-m))/uRes*2.-w;
gl_Position=vec4(o.x,-o.y,clamp(-p.z/6000.,-.99,.99)*w,w);}`;
  const FS = `precision highp float;varying vec2 v;uniform sampler2D uPic,uDepth;uniform vec2 uLight;uniform vec3 uFog;uniform float uAlpha,uDim,uBlur,uShade;
void main(){vec4 c=texture2D(uPic,v,uBlur);
if(uBlur>3.){for(int i=0;i<8;i++){float t=float(i)*.785;c+=texture2D(uPic,v+vec2(cos(t),sin(t))*(mod(float(i),2.)<.5?.02:.036),uBlur-.7);}c/=9.;}
vec2 m=smoothstep(vec2(0.),vec2(.07),min(v,1.-v));c*=m.x*m.y;
if(uShade>0.){float e=.006;vec2 g=vec2(texture2D(uDepth,v+vec2(e,0.)).r-texture2D(uDepth,v-vec2(e,0.)).r,texture2D(uDepth,v+vec2(0.,e)).r-texture2D(uDepth,v-vec2(0.,e)).r);
float l=dot(g,uLight)*uShade;c.rgb*=1.+clamp(l,-.28,.4);}
c.rgb=mix(c.rgb,uFog*c.a,uDim);c*=uAlpha;if(c.a<.004)discard;gl_FragColor=c;}`;

  class Relief {
    constructor(canvas) {
      const g = this.g = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
      if (!g || !g.getParameter(g.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) throw new Error('WebGL 2 is not available');
      this.c = canvas; this.ok = true;
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; if (this.onlost) this.onlost(); });
      const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
      const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
      g.useProgram(p); this.u = {};
      for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const k = g.getActiveUniform(p, i).name; this.u[k] = g.getUniformLocation(p, k); }
      const a = [], e = [];
      for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) a.push(x / NX, y / NY);
      for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const q = y * (NX + 1) + x; e.push(q, q + 1, q + NX + 1, q + 1, q + NX + 2, q + NX + 1); }
      this.n = e.length;
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(a), g.STATIC_DRAW);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(e), g.STATIC_DRAW);
      const l = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
      g.uniform1i(this.u.uPic, 0); g.uniform1i(this.u.uDepth, 1);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL);
    }
    async texture(src, picture) {
      const im = new Image(); im.src = src; await im.decode();
      if (!this.ok) throw new Error('WebGL context lost');
      const g = this.g, t = g.createTexture(); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, t);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, picture);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      if (picture) g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, picture ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR);
      t.ratio = im.width / im.height; return t;
    }
    async load(name) {
      const [pic, depth] = await Promise.all([this.texture(`images/3d/${name}.webp`, true), this.texture(`images/3d/${name}-d.jpg`, false)]);
      return { pic, depth, ratio: pic.ratio };
    }
    size(max) {
      const c = this.c, r = Math.min(devicePixelRatio || 1, max), w = c.clientWidth, h = c.clientHeight, W = Math.round(w * r), H = Math.round(h * r);
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      this.w = w; this.h = h; this.r = r;
    }
    begin(focal) {
      const g = this.g, u = this.u; g.viewport(0, 0, this.c.width, this.c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      this.f = focal; g.uniform2f(u.uRes, this.w, this.h); g.uniform1f(u.uF, focal);
    }
    /* d: x, y, w (px at z = 0), z, rx, ry, rz, rel (relief), alpha, dim, fog, blur, shade, lx, ly */
    draw(s, d) {
      if (!s || d.alpha < .01 || d.z > this.f * .8) return;
      const g = this.g, u = this.u; g.clear(g.DEPTH_BUFFER_BIT);
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, s.pic); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, s.depth);
      g.uniform2f(u.uAt, d.x, d.y); g.uniform2f(u.uSize, d.w * 1.2, d.w * 1.2 / s.ratio); /* pictures carry a 10% clear margin, so a blurred shadow never shows its frame */ g.uniform3f(u.uRot, d.rx || 0, d.ry || 0, d.rz || 0);
      g.uniform1f(u.uZ, d.z || 0); g.uniform1f(u.uRel, d.rel || 0); g.uniform1f(u.uAlpha, d.alpha ?? 1); g.uniform1f(u.uDim, d.dim || 0);
      g.uniform3fv(u.uFog, d.fog || [0, 0, 0]); g.uniform1f(u.uBlur, d.blur || 0); g.uniform1f(u.uShade, d.shade || 0); g.uniform2f(u.uLight, d.lx || 0, d.ly || 0);
      g.drawElements(g.TRIANGLES, this.n, g.UNSIGNED_SHORT, 0);
    }
  }
  window.Relief = Relief;
})();
