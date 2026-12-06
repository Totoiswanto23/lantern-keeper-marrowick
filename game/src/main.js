// Bootstrap for The Lantern Keeper of Marrowick: build the world, wire
// input, sound and the render loop, and expose a small handle for the
// screenshot and playtest tools. ?shot=start|play|dialogue|end stages a
// scene through the game's own functions; ?seed=N fixes the gulls.

import { FIELD, STEP } from './config.js';
import { chime, ensureAudio, fanfare, knock, lampWhoosh, setMuted, updateAmbience } from './audio.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { settleShot, stageShot } from './shots.js';
import { createWorld, update } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7');
const shot = params.get('shot');
const world = createWorld(Number.isFinite(seed) ? seed : 7);

// Sound hooks: the world tells us when a puzzle step lands, and the loop
// below watches the flags change.
let lastLit = false;
let lastKey = false;
let lastCrank = false;
let lastScreen = world.screen;

if (shot) {
  stageShot(shot, world);
  settleShot(world, 1.2);
} else {
  try {
    world.best = Number(localStorage.getItem('lantern-keeper.best-seconds-left')) || null;
  } catch {
    world.best = null;
  }
}

attachInput(canvas, world, () => {
  ensureAudio(world.muted);
});

function announce() {
  const line = world.screen === 'won'
    ? 'The light is lit. The Meridian is safe.'
    : world.screen === 'lost'
      ? 'The ship passed in the dark.'
      : world.dialogue
        ? `${world.dialogue.speaker}: ${world.dialogue.text}`
        : world.objective;
  if (status && status.textContent !== line) status.textContent = line;
}

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update(world, STEP);
    acc -= STEP;
  }
  updateAmbience(world, dt);
  setMuted(world.muted);
  // Sound the puzzle steps exactly once, when their flags flip.
  if (world.flags.lampLit && !lastLit) lampWhoosh();
  lastLit = world.flags.lampLit;
  if ((world.inventory.includes('key') || world.flags.doorUnlocked) && !lastKey) knock();
  lastKey = world.inventory.includes('key') || world.flags.doorUnlocked;
  if (world.flags.beamOn && !lastCrank) chime();
  lastCrank = world.flags.beamOn;
  if (world.screen === 'won' && lastScreen !== 'won') fanfare();
  lastScreen = world.screen;
  render(ctx, world);
  announce();
  requestAnimationFrame(frame);
}

// The canvas is fixed to the logical field; CSS scales it to the window.
function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}
window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);

// Handle for the screenshot and playtest tools (and for a curious player).
window.__lantern = {
  world,
  get ready() {
    return true;
  },
};
