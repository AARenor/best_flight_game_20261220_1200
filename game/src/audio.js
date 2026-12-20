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
        gain.gain.value = 0.002;
        engine.connect(gain).connect(context.destination);
        engine.start();
      }
    } catch { context = null; }
  }
  function cue(event) {
    if (!context || !gain) return;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const frequency = event === 'gate' ? 660 : event === 'win' ? 880 : 150;
    oscillator.type = event === 'hit' ? 'square' : 'sine';
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(70, frequency * 0.55), context.currentTime + 0.18);
    envelope.gain.setValueAtTime(event === 'hit' ? 0.035 : 0.025, context.currentTime);
    envelope.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.22);
    oscillator.connect(envelope).connect(context.destination);
    oscillator.start(); oscillator.stop(context.currentTime + 0.23);
  }
  return { start, cue, update(throttle, speed, active) {
    if (!context || !engine || !gain) return;
    engine.frequency.setTargetAtTime(48 + throttle * 82 + speed * 0.14, context.currentTime, 0.08);
    gain.gain.setTargetAtTime(active ? 0.008 + throttle * 0.014 : 0.001, context.currentTime, 0.1);
  } };
}
