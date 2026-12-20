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
        engine = context.createOscillator(); gain = context.createGain();
        engine.type = 'sawtooth'; gain.gain.value = 0.002;
        engine.connect(gain); gain.connect(context.destination); engine.start();
      }
    } catch { context = null; }
  }
  function cue(kind) {
    if (!context) return;
    const oscillator = context.createOscillator(); const volume = context.createGain();
    oscillator.type = kind === 'hit' ? 'square' : 'sine';
    oscillator.frequency.setValueAtTime(kind === 'hit' ? 92 : kind === 'win' ? 660 : 420, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(kind === 'win' ? 990 : 180, context.currentTime + 0.18);
    volume.gain.setValueAtTime(0.035, context.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.2);
    oscillator.connect(volume); volume.connect(context.destination);
    oscillator.start(); oscillator.stop(context.currentTime + 0.21);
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
