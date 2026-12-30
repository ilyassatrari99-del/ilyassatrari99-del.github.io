/* The steamed-up glass. One photograph with a depth map, steam that hides what is far,
   and a small canvas that remembers where a hand has wiped. One draw call per frame. */
(function () {
  const PLATE = {"gold": [1760, 1328, "data:image/webp;base64,UklGRhQBAABXRUJQVlA4IAgBAADQCQCdASowACQAPlkojUWjoyGePPwAOAWEsgBOmXHFc90/FXoQf5vDo2QRZjP4xWusrGfXTJMAYOVKVsOv6FLgmSXLe7z4u1uzci4mgfI6aQ5wWr39OtQA/ty9XH9yFgW0npMvGNnAFS97/0Ysh5hPwLvppv/h0SvFchs2A+NQ4dN5tfNHyB1Y7VlHakKU60KxxLNc7qXer3hgx5O7U3KtbekVHHle83mm+88YgwOg0YRhEg4wcN5mlttRhXUgyT4gblBadGLx6N8kpsaVGm4bP1MuX5Yzk6D0sYn+WDHvXI0OZZw1ENVlSzde6Yxh55zrOBfois2m0J3zGtVUu8iqnlIHqUhIAAA="],
    "gold-m": [860, 1492, "data:image/webp;base64,UklGRuYBAABXRUJQVlA4INoBAADQDwCdASowAFMAPmUokEWkIqGarAYAQAZEsQBYkoAc31y61X2Y6+20o3uTBiUBDOjXdgejRcLIfx5LrhAb6Z3HXdeCSH5eYerrcmWngDzo1U+Fb9sLUv9xMAoDxhHip7LB+WlPUeVqH+IS849cV3TFLxHFHBcGGWWND7kbHGR0l4+EPJtwIyAA/vobZnp70w4ksHV1z/Rl4J+YW/naft4f4LsBqo2bgmdJ+hPjtWr+E21w1ZtN0k1LVKGWLH/LfcMYwouongSNlSUj2rcGfFnuwrF/GjulPXf+R1BipYHLNUUGawGQ7bAlPnQpS32DftV36cNN+QyvlgrmonVzg26YtrxwIOOnxmhj/zZyL2P74PW947AYT1KAFkeKpHnyEZQiiaHfmGUNhXIRlwFGdMatgKSZO88HS826OvAGmN8/UNoEXzKgXxbCNGNM2pH/3Kfg2WCZQywpacA/b7gHDgHuiQbTB+UYfiTeQCmw7uA//gwMxQ2z2zMCQBOr+JtsUtebKW8aZSscCyAHeXOuWry0rC9qxhhPWn8D61mjXxqXZZS7tLN1xxe2TCXZaYT1UsdBvIX7fTyIEqf5vx7vYV/xc7FVoG8wEXwZFSLEpEJFmncEfCBilvAAAAA="],
    "rose": [1760, 1388, "data:image/webp;base64,UklGRv4AAABXRUJQVlA4IPIAAACwCACdASowACYAPmkokEWkIqGeOQQAQAaEsoBZ2e1gXlPjnOjGkD0azYpJN2iMrP/kDi+jcy4EgL92N6Z6zvqdSPDauLZjXjHu9S87ruAA/uJbrdRo8J/PQHypt9c/Cm8J/MU0QeMBre6EnK5E6942gX7GESYv3ONG9/vw267VI99KPYscQOP+8S/WTgsQvcc4/Nh0/dzDtgFqX9ctiLwjJWEl4kmBun2kaIIMag5bknJurA1lsewgSBnSiOQngb2oXMTjlYSztdS8mwiI2VKU/59yrYntmN0v9G0ZGiJDCtOPdjAAvcGeUfe4o0nApAAAAA=="],
    "rose-m": [860, 1495, "data:image/webp;base64,UklGRrgBAABXRUJQVlA4IKwBAAAwDgCdASowAFMAPmEojkWkIqEdWiQAQAYEsoBcqdMlrfIMNyDUDzsSuvikPBUIGbnzb8wzidYnU/ZoElZE+pZ0QjN5QI3hGPTVhf1VAZ44kqzves3TPoaXEYchfUan+GiYzdyYr4ePVMLLVGSoKAphm0wfvcxg1zFDgABjxwCsSvSMRLwr0qe3gjQ7gi4vxC/qSW4n9HymZ5fxHesYyC2R0qML8Hacap6h8hhyc0Pl53WMKYx+qfkDREJ7lKQaxjNY2BMuee857fujNw4cxWs6bIh8zsK1feNOFQsIAt3xRWozDxLKavcymBvR3TyBR+E0kEEOglSvsbGQQDwaCQFywvF2h5XkXBq8sLCnp3bEK8Qftz01caARJFxnXrCEHg4XbA2u6TeYyaErpt9mUIrWCiCYzz84u3OUw9VXw/rDgX6gX7PVx/a/jTAX13wimL04K/RaXD8mkb8QLNaMI6rAqa6iyJ4KmQHcto3iw+Kv1R1FL3qyKUCIOdVbFWCZj6ddHaMLXSHzLUGRhIF3qM4rxtb61W/tBkaqKSsJbBhMH92/e03GZiZT7ugAAA=="],
    "pool": [1760, 1132, "data:image/webp;base64,UklGRvwAAABXRUJQVlA4IPAAAABQBwCdASowAB8APmkqj0WkIqEYBqhABoSzAE6ZQj0EWxpQT1BNBXf44U8/HXpa1+phbMKDKKEz0hoJFI7ueGUG0VBAAP78mOFhsW0EaMWqs5h1+kzvKw6EJBd9T3V0JW9o/nCoNyu5e0Fa9LDpqoE2LIz+il9LDcJCqENs9xqWv22WLKsMPaA8H6G+C/y5UgVGb5OF2LvLSgEMdMq8/tOfCFiv1GdLvqNWo6Sn73Zee97BSlsK0E8RjfJR3u9uU9GwKl7NWA1rdWTJMIylSON3ohKjc1UPfmYLqixKTUypAv7iE6TN2UFE4SJH+7lwAAA="],
    "pool-m": [860, 1521, "data:image/webp;base64,UklGRsQBAABXRUJQVlA4ILgBAAAwDgCdASowAFUAPl0ojUWjoqEcbJYAOAXEsQBS8sDqjznzY8LaCAv4L63va+xO5jTxUiHJQVddVJUI/05cFjpj9cQfh9as2gGbsf7WM8sKV80ygFciGAxH4T0WpWS/RyeMLPGpIRa0fXkJnrsbXDbOLDYtKIolL+PUAAD8h2Jr7gdwpWO+MBmXqtA8POB4D/PgcWwZ1wh/WqX2uWOalwq607fF+8x2i8/tZdtIkz68dHcOkNpmPnZixzNBb/X5WQ78o9B0oCmcwKiriLK1ws0tubH9HtZyTY8a9v/6vW0rmICP6WycZ2+95uBegKCyyREFwFF48tbgOHhdvMbdisR53Cni95skanT1vjjTTFNOb6KbsF2o7yHGAefBpAHQfAp/3077VJ7YmiIMVdXNcWyMoB80+iajgAEwJ+aqhLYeBtZqWw0SPw5KwyMFgRs/KCvnh6G9754SF/Fv8oq5CmaFDap3SWqG6fuIdKIKMt9UFSigmA6DpIWKyCGUF4B8sO+oNcx9XijF0M/QZNlT5KYsUCLer75NxMqZ9fs0Foa1fTK+IuK+66eiBX/KJ6wrK9iSU4Ga5qgAAA=="]};
  const $ = document.getElementById.bind(document), root = document.documentElement;
  const sec = $("salles"), stage = $("stage"), cv = $("gl"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ROOMS = ["gold", "rose", "pool"], STEAM = [.62, .42, .14], EN = [...document.querySelectorAll("#rooms li")];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const gl = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });

  /* scroll plan: fog level, room, camera and text */
  const plan = p => {
    const fog = Math.max(1 - ease(.07, .19, p), ease(.36, .42, p) * (1 - ease(.44, .51, p)), ease(.66, .72, p) * (1 - ease(.74, .81, p)));
    const i = p < .43 ? 0 : p < .73 ? 1 : 2, s = [[0, .43], [.43, .73], [.73, 1]][i];
    return { fog, i, t: (p - s[0]) / (s[1] - s[0]), mixA: ease(.40, .46, p), mixB: ease(.70, .76, p) };
  };
  const show = p => {
    $("intro").style.opacity = 1 - ease(.03, .1, p); $("intro").inert = p > .1;
    [[.19, .36], [.5, .66], [.8, 1.2]].forEach(([a, b], k) => { const o = ease(a - .03, a + .02, p) * (1 - ease(b - .02, b + .02, p)); EN[k].style.opacity = o; EN[k].style.transform = `translateY(${(1 - ease(a - .03, a + .03, p)) * 24}px)`; });
  };
  const where = () => clamp((scrollY - sec.offsetTop) / (sec.offsetHeight - innerHeight));

  if (!gl) {
    root.classList.add("nogl");
    const im = ROOMS.map(n => { const e = new Image(); e.src = `images/${n}${innerWidth < innerHeight * .9 ? "-m" : ""}.webp`; e.alt = ""; stage.prepend(e); return e; });
    const f = () => { const p = where(), q = plan(p); show(p); im.forEach((e, k) => e.style.opacity = k === q.i ? 1 : 0); };
    addEventListener("scroll", f, { passive: true }); f(); window.GLASS = { tone: () => "light" }; return;
  }

  const VS = "#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0,1);}";
  const FS = `#version 300 es
precision highp float;precision highp sampler2D;
in highp vec2 q;out vec4 o;
uniform sampler2D P,D,A,B,M,N;uniform highp float T;uniform vec2 S,C,E,G;uniform float F,K,Z,H,W,Q;uniform vec3 L;
vec3 screen(vec3 a,vec3 b){return 1.-(1.-a)*(1.-b);}
void main(){
  vec2 px=(q-.5)*S;                                   // cover the frame, S = share of the photo shown
  float m=texture(M,q).r;
  vec2 g=vec2(texture(M,q+vec2(E.x,0)).r-texture(M,q-vec2(E.x,0)).r,texture(M,q+vec2(0,E.y)).r-texture(M,q-vec2(0,E.y)).r);
  vec3 n1=texture(N,q*G*1.1+vec2(.013,.045)*T).rgb,n2=texture(N,q*G*2.3+vec2(-.02,.075)*T+.4).rgb;
  float steam=n1.r*.65+n2.g*.35;
  float wip=smoothstep(.1,.62,m);
  float fog=smoothstep(0.,1.,clamp(F*1.7-(1.-steam)*.7,0.,1.))*(1.-wip);
  highp vec2 u=.5+px;float d=texture(D,u).r;
  for(int i=0;i<3;i++){u=.5+px/(1.+Z*(.12+d))+C*(d-.45);d=texture(D,u).r;}
  u-=g*.018*F;
  vec3 c=texture(P,u).rgb;
  float sea=W*smoothstep(.06,.2,c.g-c.r)*smoothstep(.5,.62,u.y);
  if(sea>.01){float k=1.+3.*d;vec2 r=vec2(texture(N,u*vec2(2.,7.)/k*1.6+vec2(.03,.05)*T).r-.5,texture(N,u*vec2(3.,9.)/k*1.6-vec2(.04,.03)*T).g-.5);
    vec3 w=texture(P,u+r*vec2(.02,.03)*sea).rgb;c=mix(c,w,step(.04,w.g-w.r))+max(0.,r.x*r.y*8.-.2)*sea*.5;}
  // steam between us and the back wall
  float far=1.-d,s=H*(1.-.75*F)*smoothstep(.32,.9,steam)*(.25+.95*far)*mix(1.,1.5,q.y);
  c=screen(c,L*s);
  c*=1.-.62*smoothstep(.45,1.,q.y)*(1.-F)-.42*(1.-smoothstep(0.,.2,q.y))*(1.-F)-.12*dot(q-.5,q-.5);
  // the fogged glass
  vec3 b=mix(texture(A,.5+px).rgb,texture(B,.5+px).rgb,K);
  vec3 dr=texture(N,q*G*3.4).rgb;
  vec3 f=mix(b*1.12+.05,vec3(.93,.915,.885),.66+.14*steam);
  f+=(dr.b-.12)*.085-(dr.b*dr.b)*.05;
  c=mix(c,f,fog*.97);
  float rim=smoothstep(.05,.5,m)*(1.-smoothstep(.5,.95,m));
  c*=1.-.16*F*wip;c+=rim*F*(g.y-g.x)*.2;
  o=vec4(c+(dr.g-.5)*.012,1);
}`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = {}; "PDABMNTSCEGFKZHWQL".split("").forEach(k => U[k] = gl.getUniformLocation(pr, k));
  "PDABMN".split("").forEach((k, i) => gl.uniform1i(U[k], i));
  const tex = (src, rep) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
    src ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, src) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128]));
    const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; [[gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    return t;
  };
  const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
  const get = async u => createImageBitmap(await (await fetch(u)).blob());
  const pic = u => new Promise((ok, no) => { const e = new Image(); e.onload = () => ok(e); e.onerror = no; e.src = u; });

  /* rooms, one after the other, so that the first one gets all the bandwidth */
  let sfx, store = {}, mist = tex(null, true), grey = tex(null);
  const load = async () => {
    const mine = sfx = innerWidth < innerHeight * .9 ? "-m" : "";
    for (const n of ROOMS) { const k = n + mine; store[k] = store[k] || { w: PLATE[k][0], h: PLATE[k][1] }; if (!store[k].b) store[k].b = tex(await pic(PLATE[k][2])); }
    dirty = true;
    for (const n of ROOMS) {
      const k = n + mine, r = store[k]; if (r.p || r.busy) continue; r.busy = 1;
      try { const [p, d] = await Promise.all([get(`images/${k}.webp`), get(`images/${k}-d.webp`)]); r.p = tex(p); r.d = tex(d); p.close(); d.close(); r.at = performance.now(); dirty = true; if (n === "gold") write(); } catch (e) { r.busy = 0; }
    }
  };

  /* the hand on the glass */
  const NAME = ["M70 62C130 42 230 40 306 52", "M122 62C112 160 110 262 98 376", "M114 208C160 196 206 194 252 200", "M402 226C342 200 296 250 302 306C308 368 388 380 422 330C452 284 436 236 390 225", "M494 228C486 292 486 364 542 366C592 366 612 318 618 228C614 284 620 334 646 368", "M808 246C756 204 692 240 690 304C688 368 754 386 792 330C804 308 808 270 810 230C806 290 812 340 838 368", "M890 228C895 280 894 322 888 372", "M892 300C902 248 938 222 986 242"];
  const mk = () => document.createElement("canvas"), nameC = mk(), handC = mk(), mask = mk(), nx = nameC.getContext("2d"), hx = handC.getContext("2d"), mx = mask.getContext("2d");
  let mw, mh, maskT = tex(null), drips = [], dirtyM = true, wrote = 0, box;
  const dot = (c, x, y, r, al = 1) => { c.globalAlpha = al; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const sample = () => { const o = []; for (const s of NAME) { const e = document.createElementNS("http://www.w3.org/2000/svg", "path"); e.setAttribute("d", s); const L = e.getTotalLength(), q = []; for (let i = 0; i <= L; i += 6) { const t = e.getPointAtLength(i); q.push([t.x, t.y]); } o.push(q); } return o; };
  const pts = sample(), total = pts.reduce((n, s) => n + s.length, 0);
  const drawName = upto => {
    nx.clearRect(0, 0, mw, mh); nx.strokeStyle = "#fff"; nx.lineCap = nx.lineJoin = "round"; let n = upto;
    for (const s of pts) { if (n <= 0) break; const k = Math.min(s.length, n); n -= s.length;
      [[46, .35], [35, 1]].forEach(([w, al]) => { nx.globalAlpha = al; nx.lineWidth = w * box.k; nx.beginPath(); for (let i = 0; i < k; i++) nx.lineTo(box.x + s[i][0] * box.k, box.y + s[i][1] * box.k); nx.stroke(); }); }
    dirtyM = true;
  };
  let writing = 0;
  const write = () => {
    if (wrote) return; wrote = 1; if (calm) { drawName(total); return; } writing = performance.now();
  };
  const drip = (c, x, y, len) => drips.push({ c, x, y, v: 0, end: y + len, r: mw < 200 ? 1 : 1.5, w: Math.random() * 6 });
  const stepDrips = () => { drips = drips.filter(d => { d.v = clamp(d.v + (Math.random() - .35) * .12, .05, .9); d.y += d.v; d.x += Math.sin(d.y * .12 + d.w) * .12; d.c.fillStyle = "#fff"; dot(d.c, d.x, d.y, d.r, .8); if (d.y >= d.end) dot(d.c, d.x, d.y, d.r * 1.7, 1); dirtyM = true; return d.y < d.end; }); };
  let last, wiped = 0;
  const wipe = (x, y, touch) => {
    const r = stage.getBoundingClientRect(), X = (x - r.left) / r.width * mw, Y = (y - r.top) / r.height * mh; if (Y < 0 || Y > mh) return;
    if (!touch && !last) { last = [X, Y]; return; }
    const R = clamp(r.width * (touch ? .062 : .03), 22, 46) / r.width * mw, L = last && Math.hypot(X - last[0], Y - last[1]) < mw * .4 ? last : [X, Y];
    hx.strokeStyle = "#fff"; hx.lineCap = "round"; [[2.7, .3], [2, .9]].forEach(([w, al]) => { hx.globalAlpha = al; hx.lineWidth = R * w; hx.beginPath(); hx.moveTo(...L); hx.lineTo(X + .01, Y); hx.stroke(); });
    wiped += Math.hypot(X - L[0], Y - L[1]); if (wiped > mw * .3 && drips.length < 6 && !calm) { wiped = 0; drip(hx, X, Y + R * .7, mh * (.08 + Math.random() * .16)); }
    last = [X, Y]; dirtyM = true;
  };
  stage.addEventListener("pointermove", e => { if (now.fog > .05) wipe(e.clientX, e.clientY, e.pointerType !== "mouse"); if (e.pointerType === "mouse") aim = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; }, { passive: true });
  stage.addEventListener("pointerdown", e => { last = null; if (now.fog > .05) wipe(e.clientX, e.clientY, e.pointerType !== "mouse"); }, { passive: true });
  ["pointerup", "pointerleave", "pointercancel"].forEach(t => stage.addEventListener(t, () => last = null));

  /* sizes. The picture is drawn at a modest resolution and gets lighter by itself on a slow phone */
  const phone = matchMedia("(pointer: coarse)").matches; let q = 1, VW, VH, dirty = true, aim = [0, 0], eye = [0, 0], now = plan(0);
  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight; const k = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.25, Math.sqrt((phone ? 9e5 : 1.9e6) / (w * h))) * q;
    cv.width = Math.round(w * k); cv.height = Math.round(h * k); gl.viewport(0, 0, cv.width, cv.height); dirty = true;
    if (w === VW && Math.abs(h - VH) < 130) { return; }
    VW = w; VH = h; mw = Math.round(w > h ? 420 : 240); mh = Math.round(mw * h / w); [nameC, handC, mask].forEach(c => { c.width = mw; c.height = mh; });
    const s = mw / w, W = Math.min(w * .9, 1000, h * 1.25); box = { k: W * s / 1000, x: (w - W) / 2 * s, y: ($("top").offsetHeight + Math.max(0, (innerHeight - W * .42) * (w > h ? .16 : .2))) * s };
    drips = []; if (wrote) drawName(total);
    if (sfx !== undefined && sfx !== (w < h * .9 ? "-m" : "")) load();
  };

  let vis = true, t0 = performance.now(), prev = 0, slow = 0, seen = 0, was = 0, locked = false, lastP = -1, tick = 0, tone;
  const frame = ms => {
    if (!vis || document.hidden) { prev = 0; run = 0; return; } run = requestAnimationFrame(frame);
    const p = where(), moved = p !== lastP; tick++;
    if (moved) { show(p); now = plan(p); }
    const busy = moved || writing || dirty || dirtyM || Math.abs(aim[0] - eye[0]) + Math.abs(aim[1] - eye[1]) > .004;
    if (!busy && (calm || (tick & 1))) return;                                   // idle steam: half the frames are enough
    if (prev && ms - prev < 200 && !locked) {
      slow += ms - prev;
      if (++seen === 50) { const m = slow / 50; seen = slow = 0;
        if (was && m > was * .9) { q /= .78; locked = true; size(); }            // no gain: the phone caps its frame rate, keep the sharper picture
        else if (m > 25 && q > .5) { was = m; q *= .78; size(); } else was = 0; }
    }
    prev = busy ? ms : 0;
    lastP = p; dirty = false;
    eye[0] += (aim[0] - eye[0]) * .08; eye[1] += (aim[1] - eye[1]) * .08;
    if (writing) { const n = (performance.now() - writing) / 1700 * total; drawName(n); if (n >= total) { writing = 0; [[98, 376], [402, 372], [648, 366], [838, 368], [890, 372], [306, 54]].forEach(([x, y]) => drip(nx, box.x + x * box.k, box.y + (y + 12) * box.k, mh * (.05 + Math.random() * .2))); } }
    stepDrips();
    if (tick % 14 === 0 && !last) { hx.globalAlpha = 1; hx.globalCompositeOperation = "destination-out"; hx.fillStyle = "rgba(0,0,0,.05)"; hx.fillRect(0, 0, mw, mh); hx.globalCompositeOperation = "source-over"; if (now.fog > .05) dirtyM = true; }
    if (dirtyM && now.fog > .01) { mx.globalAlpha = 1; mx.fillStyle = "#000"; mx.fillRect(0, 0, mw, mh); if (p < .3) mx.drawImage(nameC, 0, 0); mx.drawImage(handC, 0, 0); bind(4, maskT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, mask); }
    dirtyM = false;
    const A = store[ROOMS[now.i < 2 && p < .6 ? 0 : 1] + sfx], B = store[ROOMS[p < .6 ? 1 : 2] + sfx], R = store[ROOMS[now.i] + sfx]; if (!A || !A.b || !B.b) { dirty = true; return; }
    const ok = R.p; bind(0, ok ? R.p : R.b); bind(1, ok ? R.d : grey); bind(2, A.b); bind(3, B.b); bind(5, mist);
    const fr = cv.width / cv.height, ph = R.w / R.h, z = 1.07; gl.uniform2f(U.S, Math.min(1, fr / ph) / z, Math.min(1, ph / fr) / z);
    gl.uniform1f(U.T, calm ? 3 : (ms - t0) / 1000 % 4000); gl.uniform1f(U.F, ok ? now.fog : 1); gl.uniform1f(U.K, p < .6 ? now.mixA : now.mixB);
    gl.uniform1f(U.Z, calm ? 0 : ease(0, 1, now.t) * .34); gl.uniform1f(U.H, STEAM[now.i]); gl.uniform1f(U.W, now.i === 2 && !calm ? 1 : 0);
    gl.uniform2f(U.C, eye[0] * .03, eye[1] * .02); gl.uniform2f(U.E, 1.6 / mw, 1.6 / mh); gl.uniform2f(U.G, fr > 1 ? 1.6 : .8, fr > 1 ? 1.6 / fr : .8 / fr);
    gl.uniform3fv(U.L, [[1, .9, .62], [1, .93, .9], [1, .95, .86]][now.i]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  let run = 0; const wake = () => { if (!run && vis && !document.hidden) run = requestAnimationFrame(frame); };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; wake(); }).observe(stage);
  document.addEventListener("visibilitychange", wake);
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); location.hash || root.classList.add("lost"); });
  addEventListener("resize", size); size(); show(where()); load(); get("images/mist.webp").then(m => { mist = tex(m, true); dirty = true; }); wake();
  window.GLASS = { tone: () => now.fog > .5 ? "dark" : "light", state: () => ({ q, w: cv.width, h: cv.height, now }) };
})();
