/*
 * Tiny sound effects made with the Web Audio API (no audio files needed).
 * Sound.click(), Sound.error(), Sound.win()
 */
const Sound = (() => {
  let ctx = null;

  function tone(freq, dur, type, vol, delay = 0) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
    } catch {
      /* audio not available: stay silent */
    }
  }

  return {
    click: () => tone(1400 + Math.random() * 200, 0.035, "triangle", 0.035),
    error: () => tone(180, 0.14, "sine", 0.12),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "sine", 0.07, i * 0.1)),
  };
})();
