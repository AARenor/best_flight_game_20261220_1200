// Tiny synthesized engine, wind and cue sounds; no audio files or network requests.
export function createAudio() {
  let context = null;
  let engine = null;
  let gain = null;
  function start() {
    try {
      context = context || new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === 'suspended') context.resume();
      if (!engine) {
        engine = context.createOscillator();
        gain = context.createGain();
        engine.type = 'sawtooth';
        engine.frequency.value = 72;
        gain.gain.value = 0.014;
        engine.connect(gain).connect(context.destination);
        engine.start();
      }
    } catch { context = null; }
  }
  function cue(kind) {
    if (!context || !gain) return;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const now = context.currentTime;
    oscillator.type = kind === 'hit' ? 'square' : 'sine';
    oscillator.frequency.setValueAtTime(kind === 'win' ? 660 : kind === 'hit' ? 110 : 440, now);
    oscillator.frequency.exponentialRampToValueAtTime(kind === 'win' ? 990 : 220, now + 0.18);
    envelope.gain.setValueAtTime(0.04, now);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    oscillator.connect(envelope).connect(context.destination);
    oscillator.start(now); oscillator.stop(now + 0.23);
  }
  return {
    start, cue,
    update(throttle, speed, active, wind = 0) {
      if (!context || !engine || !gain) return;
      engine.frequency.setTargetAtTime(54 + throttle * 72 + speed * 0.12 + wind * 0.8, context.currentTime, 0.08);
      gain.gain.setTargetAtTime(active ? 0.010 + throttle * 0.016 : 0.002, context.currentTime, 0.1);
    }
  };
}
