// Tiny synthesized sound effects (WebAudio, no audio files, no network).
// Everything is generated at run time; the game works with sound off too.

export function createAudio() {
  let context = null;
  let enabled = true;

  function ensure() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, dur, type, gain, when = 0) {
    if (!enabled) return;
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + when);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + dur);
  }

  return {
    unlock() {
      ensure();
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    isEnabled() {
      return enabled;
    },
    playKick() {
      tone(140, 0.09, 'sine', 0.25);
      tone(70, 0.12, 'triangle', 0.2);
    },
    playPass() {
      tone(320, 0.06, 'sine', 0.12);
    },
    playGoal() {
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.2, i * 0.09));
    },
    playWhistle() {
      tone(2200, 0.18, 'square', 0.08);
      tone(2200, 0.28, 'square', 0.08, 0.22);
    },
    playClick() {
      tone(600, 0.05, 'sine', 0.1);
    },
  };
}
