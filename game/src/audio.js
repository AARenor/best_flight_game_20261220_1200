// Local Web Audio synthesis: propeller, water wind, radio cues and warning tones.
export function createAudio() {
  let context = null;
  let engine = null;
  let engineGain = null;
  let windGain = null;
  let filter = null;
  function start() {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context = new Audio();
      engine = context.createOscillator();
      engine.type = 'sawtooth';
      engineGain = context.createGain();
      engineGain.gain.value = 0;
      engine.connect(engineGain).connect(context.destination);
      engine.start();
      const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
      const wind = context.createBufferSource();
      wind.buffer = buffer;
      wind.loop = true;
      filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      windGain = context.createGain();
      windGain.gain.value = 0;
      wind.connect(filter).connect(windGain).connect(context.destination);
      wind.start();
    }
    if (context.state === 'suspended') context.resume();
  }
  function tone(frequency, duration, level, type = 'sine') {
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    gain.gain.setValueAtTime(level, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }
  return {
    start,
    update(throttle, speed, active) {
      if (!context) return;
      const t = context.currentTime;
      engine.frequency.setTargetAtTime(42 + throttle * 78 + speed * 0.18, t, 0.12);
      engineGain.gain.setTargetAtTime(active ? 0.012 + throttle * 0.022 : 0, t, 0.12);
      windGain.gain.setTargetAtTime(active ? Math.min(0.04, speed * 0.00028) : 0, t, 0.2);
      filter.frequency.setTargetAtTime(240 + speed * 6, t, 0.2);
    },
    fire() { tone(190, 0.09, 0.04, 'square'); },
    recovery() { tone(660, 0.16, 0.05, 'triangle'); setTimeout(() => tone(990, 0.22, 0.04, 'triangle'), 110); },
    hit() { tone(88, 0.25, 0.09, 'sawtooth'); },
    decoy() { tone(420, 0.28, 0.04, 'triangle'); },
    win() { tone(523, 0.2, 0.05, 'triangle'); setTimeout(() => tone(784, 0.38, 0.05, 'triangle'), 180); },
    crash() { tone(52, 0.55, 0.11, 'sawtooth'); },
  };
}
