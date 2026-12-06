// All sound is synthesized with WebAudio — no audio files. Waves are
// looped filtered noise, gulls are little pitch slides, the lamp hums when
// it burns, and puzzle steps answer with a chime. Everything is guarded:
// a browser that refuses audio just plays silent.

let ctx = null;
let master = null;
let waveNodes = null;
let humNodes = null;
let gullTimer = 0;

/** Create the audio context on the first user gesture. */
export function ensureAudio(muted) {
  if (ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    startWaves();
  } catch {
    ctx = null;
  }
}

export function setMuted(muted) {
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.05);
}

function startWaves() {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  source.start();
  // Slow swell, like surf breathing.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  lfo.start();
  waveNodes = { source, lfo };
}

/** A short sine blip with an envelope. */
function blip(freq, dur, vol, type = 'sine', when = 0) {
  if (!ctx || !master) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** A gull cry: two quick descending slides. */
export function gullCry() {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(1150, t);
  osc.frequency.exponentialRampToValueAtTime(760, t + 0.16);
  osc.frequency.setValueAtTime(1080, t + 0.2);
  osc.frequency.exponentialRampToValueAtTime(700, t + 0.38);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.035, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 950;
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + 0.45);
}

/** Call every frame: a gull cries now and then while on the cliff. */
export function updateAmbience(world, dt) {
  if (!ctx || world.scene !== 'cliff' || world.muted) return;
  gullTimer -= dt;
  if (gullTimer <= 0) {
    gullTimer = 6 + Math.random() * 9;
    if (world.screen === 'playing' || world.screen === 'title') gullCry();
  }
}

/** Two-note chime when a puzzle step lands. */
export function chime() {
  blip(659, 0.5, 0.12);
  blip(988, 0.7, 0.1, 'sine', 0.12);
}

/** A dull wooden knock (drawer, door, crank seating). */
export function knock() {
  blip(140, 0.12, 0.2, 'triangle');
  blip(90, 0.16, 0.16, 'triangle', 0.05);
}

/** The lamp catching: a soft whoosh up. */
export function lampWhoosh() {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(80, t);
  osc.frequency.exponentialRampToValueAtTime(320, t + 0.5);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(400, t);
  filter.frequency.exponentialRampToValueAtTime(2400, t + 0.5);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.08, t + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + 0.8);
  startHum();
}

/** The lamp's low hum while it burns. */
function startHum() {
  if (!ctx || humNodes) return;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 110;
  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.value = 220.5;
  const gain = ctx.createGain();
  gain.gain.value = 0.018;
  osc.connect(gain);
  osc2.connect(gain);
  gain.connect(master);
  osc.start();
  osc2.start();
  humNodes = { osc, osc2, gain };
}

/** Three rising notes for the win. */
export function fanfare() {
  blip(523, 0.5, 0.12);
  blip(659, 0.5, 0.12, 'sine', 0.15);
  blip(784, 0.9, 0.14, 'sine', 0.3);
}
