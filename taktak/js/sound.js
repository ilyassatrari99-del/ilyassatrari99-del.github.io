/* Key sounds, synthesised with Web Audio. No audio files. */
const KeySound = (() => {
  let ctx, out, noise, volume = 0.8;
  function start() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); out = ctx.createGain(); out.gain.value = volume;
      const comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }
  function burst(t, freq, q, gain, decay) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.1, decay + 0.02);
  }
  function thump(t, freq, gain, decay) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + decay);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + decay + 0.02);
  }
  const VOICE = {
    zit: (t, k) => { burst(t, 950 * k, 1.1, 0.5, 0.045); thump(t, 210 * k, 0.5, 0.075); },
    semsem: (t, k) => { burst(t, 1900 * k, 2, 0.35, 0.018); burst(t + 0.012, 1250 * k, 1.2, 0.6, 0.05); thump(t + 0.012, 260 * k, 0.55, 0.07); },
    louz: (t, k) => { burst(t, 5200 * k, 5, 1.5, 0.012); burst(t + 0.009, 3600 * k, 4, 1, 0.02); burst(t + 0.02, 1500 * k, 1.2, 0.5, 0.045); thump(t + 0.02, 280 * k, 0.4, 0.06); }
  };
  return {
    start,
    down(type, size = 1, delay = 0) { if (!start()) return; VOICE[type](ctx.currentTime + delay, (0.94 + Math.random() * 0.12) * Math.pow(size, -0.22)); },
    up(type, delay = 0) { if (!ctx) return; const t = ctx.currentTime + delay; burst(t, type === 'louz' ? 4200 : 2300, 2, type === 'louz' ? 0.5 : 0.13, 0.02); },
    volume(v) { volume = v; if (out) out.gain.value = v; }
  };
})();
