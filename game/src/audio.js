// Local Web Audio synthesis: wind, propeller, radio cues and warning tones.
export function createAudio() {
  let context = null;
  let master = null;
  let engine = null;
  let engineGain = null;
  let wind = null;
  let windGain = null;
  function ensure() {
    if (context) return true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    try {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.16;
      master.connect(context.destination);
      engine = context.createOscillator();
      engineGain = context.createGain();
      engine.type = 'sawtooth';
      engineGain.gain.value = 0;
      engine.connect(engineGain).connect(master);
      engine.start();
      wind = context.createOscillator();
      windGain = context.createGain();
      wind.type = 'triangle';
      windGain.gain.value = 0;
      wind.connect(windGain).connect(master);
      wind.start();
      return true;
    } catch { return false; }
  }
  function tone(frequency, duration, volume, type = 'sine', slide = 0) {
    if (!ensure()) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, frequency + slide), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain).connect(master);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }
  return {
    start() { if (ensure() && context.state === 'suspended') context.resume(); tone(330, 0.12, 0.12, 'square', 160); },
    recovery() { tone(660, 0.18, 0.16, 'sine', 440); },
    fire() { tone(150, 0.08, 0.1, 'square', -70); },
    hit() { tone(72, 0.22, 0.18, 'sawtooth', -30); },
    decoy() { tone(420, 0.28, 0.12, 'triangle', -260); },
    win() { tone(523, 0.25, 0.14, 'sine', 260); setTimeout(() => tone(784, 0.4, 0.12, 'sine', 180), 180); },
    crash() { tone(52, 0.55, 0.16, 'sawtooth', -25); },
    update(throttle, speed, active) {
      if (!ensure()) return;
      const now = context.currentTime;
      engine.frequency.setTargetAtTime(48 + throttle * 75 + speed * 0.2, now, 0.08);
      engineGain.gain.setTargetAtTime(active ? 0.035 + throttle * 0.045 : 0, now, 0.12);
      wind.frequency.setTargetAtTime(90 + speed * 1.4, now, 0.15);
      windGain.gain.setTargetAtTime(active ? Math.min(0.035, speed * 0.00025) : 0, now, 0.2);
    },
  };
}
