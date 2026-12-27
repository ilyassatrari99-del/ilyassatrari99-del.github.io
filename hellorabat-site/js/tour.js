/* Tour: moves the camera of Walk along a list of scenes, by scroll (set) or by choice (go).
   A position is a number: 3 is the fourth scene at rest, 3.8 is on the way from the fourth to the fifth. */
(() => {
  "use strict";
  const LEAVE = .6, HOP = 700, ease = q => q * q * (3 - 2 * q), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  class Tour {
    /* scenes: see Walk. still: no movement at all. onShow(i) when another scene takes over, onReady when the first one is on screen */
    constructor(canvas, scenes, { still = false, onShow = () => {}, onReady = () => {}, start = 0, walk = null } = {}) {
      Object.assign(this, { canvas, scenes, still, onShow, onReady, shown: start, target: start, hop: null, now: -1, last: null, look: [0, 0], lean: [0, 0], pan: 0, turn: 0, intro: 0, dirty: true, alive: true, visible: true, near: true, slow: 0, count: 0 });
      this.kept = !!walk; this.walk = walk || new Walk(canvas, () => {}); this.walk.wake = () => { this.dirty = true; };
      this.eyes = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.dirty = true; }); this.eyes.observe(canvas);
      this.size = () => { this.dirty = true; }; addEventListener("resize", this.size);
      this.tick = this.tick.bind(this); requestAnimationFrame(this.tick);
    }
    set(p) { this.target = clamp(p, 0, this.scenes.length - 1 + LEAVE); }
    /* Straight to a scene, whatever lies between */
    go(i) {
      if (this.hop) this.shown = this.hop.to;
      this.target = i; if (Math.floor(this.shown) !== i) this.hop = { from: Math.floor(this.shown), k: this.shown % 1, to: i, t: null }; this.dirty = true;
    }
    turnTo(v) { this.turn = clamp(v, -1, 1); }
    redraw() { this.dirty = true; }
    tick(time) {
      if (!this.alive) return; requestAnimationFrame(this.tick);
      const dt = Math.min(100, time - (this.time ?? time)); this.time = time;
      if (!this.visible || this.walk.lost) return;
      const soft = 1 - Math.exp(-dt / 110), far = Math.abs(this.target - this.shown); let moving = false;
      if (!this.hop && far > 1.3) this.go(Math.floor(this.target));
      if (!this.hop && far > .0004) { this.shown = this.still ? Math.round(this.target) : this.shown + (this.target - this.shown) * soft; moving = true; if (this.still && this.shown === Math.round(this.target)) { moving = this.stay !== this.shown; this.stay = this.shown; } }
      [0, 1].forEach(i => { const d = this.look[i] - this.lean[i]; if (Math.abs(d) > .002) { this.lean[i] += d * soft; moving = true; } });
      if (Math.abs(this.turn - this.pan) > .002) { this.pan += (this.turn - this.pan) * soft * 1.4; moving = true; }
      const busy = this.hop || moving || this.intro < 1;
      /* Fewer pixels while it moves on a slow card, all of them as soon as it stands still */
      if (busy) { this.calm = 0; this.walk.sharp = false; } else if (this.walk.scale < 1 && !this.walk.sharp && (this.calm = (this.calm || 0) + dt) > 180) { this.walk.sharp = true; this.dirty = true; }
      if (busy || this.dirty) this.paint(time, dt, moving || this.hop);
    }
    pose(k, word = 1) { return { k, x: this.lean[0], y: this.lean[1], pan: this.pan, tilt: this.lean[1] * -.6, word }; }
    paint(time, dt, moving) {
      const S = this.scenes, W = this.walk, k = f => .05 * Math.min(1, f / LEAVE), leave = q => .17 * q * q; this.dirty = false; W.clock++; // what is asked for now is the last to leave the memory
      let i, j, q, f;
      if (this.hop) {
        const h = this.hop; i = h.from; j = h.to; f = Math.min(h.k, LEAVE);
        if (!W.ready(S[j])) { W.ready(S[i]); this.dirty = true; q = 0; } else { h.t ??= time; q = Math.min(1, (time - h.t) / (this.still ? 1 : HOP)); if (q === 1) { this.hop = null; this.shown = j; this.turn = 0; i = j; j = null; q = 0; f = 0; this.dirty = true; } }
      } else { i = Math.min(S.length - 1, Math.floor(this.shown)); f = this.shown - i; j = i + 1 < S.length ? i + 1 : null; q = this.still ? 0 : clamp((f - LEAVE) / (1 - LEAVE), 0, 1); }
      const here = j !== null && q > .22 ? j : i; if (here !== this.now) { this.now = here; if (!this.hop) this.turn = 0; this.onShow(here); }
      if (!W.ready(S[i])) { if (this.last === null || !W.ready(S[this.last])) return; i = this.last; j = null; q = 0; }
      const open = q > 0 && j !== null && W.ready(S[j]);
      if (this.last === null) { this.started = time; this.onReady(); }
      this.last = i; this.intro = this.still ? 1 : Math.min(1, (time - this.started) / 1100);
      const e = 1 - Math.pow(1 - this.intro, 3);
      W.draw({ scene: S[i], pose: this.pose(k(f) + (open ? leave(q) : 0) + (1 - e) * .1, e) }, open ? { scene: S[j], pose: this.pose(0) } : null, open ? ease(q) * 1.12 : 0);
      /* Neighbours load once the current place is on screen; what is far away leaves the memory */
      if (!this.hop) { [...(this.ahead || []), ...(this.near ? [i + 1, i - 1, i + 2] : [])].forEach(n => { if (S[n]) W.ready(S[n]); }); W.tidy(); }
      /* A slow graphics card gets fewer pixels rather than fewer images per second */
      if (moving && dt > 0) { this.slow = this.count ? this.slow * .9 + dt * .1 : dt; if (++this.count > 5 && this.slow > 24 && W.scale > .45) { W.scale = Math.max(.45, W.scale * .75); this.count = 0; } } else this.count = 0;
    }
    stop() { this.alive = false; this.eyes.disconnect(); removeEventListener("resize", this.size); this.kept ? this.walk.rest() : this.walk.stop(); }
  }
  window.Tour = Tour;
})();
