// The Lantern Keeper of Marrowick — state and rules.
// One world, three scenes, one chained puzzle: talk to Tomas, find the
// brass key, unlock the lamp room, oil the lamp, light it, crank the lens
// before the storm breaks. The storm timer is the lose condition; the
// beam is the win. Nothing here draws or listens — render.js and input.js
// do that — so a playtest can drive this module through its functions.

import { FIELD, STORM_SECONDS, WALK_BAND, WALK_SPEED } from './config.js';
import { mulberry32, range } from './random.js';
import { hotspotAt, hotspotsOf } from './scenes.js';
import { NARRATION, dialogueNode, tomasNode } from './dialogue.js';

/** The dialogue panel (left half, so the speaker stays visible) and its
 * choice buttons, in logical pixels. */
export const DIALOGUE_PANEL = { x: 60, y: 420, w: 620, h: 230 };
export const CHOICE_RECT = (i) => ({ x: 84, y: 544 + i * 34, w: 572, h: 30 });
/** The inventory strip at the bottom of the screen. */
export const INVENTORY = { x: 16, y: 660, slot: 56, gap: 8 };
/** Title / win / lose / pause buttons, in logical pixels. */
export const BUTTONS = {
  title: { x: 490, y: 470, w: 300, h: 56 },
  again: { x: 440, y: 430, w: 200, h: 52 },
  titleBtn: { x: 660, y: 430, w: 200, h: 52 },
  resume: { x: 490, y: 330, w: 300, h: 50 },
  restart: { x: 490, y: 392, w: 300, h: 50 },
  mute: { x: 490, y: 454, w: 300, h: 50 },
};

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const gulls = [];
  for (let i = 0; i < 5; i += 1) {
    gulls.push({ x: range(rng, 0, 1280), y: range(rng, 90, 260), speed: range(rng, 18, 42), phase: range(rng, 0, 6) });
  }
  return {
    seed,
    rng,
    screen: 'title', // title | playing | paused | won | lost
    scene: 'cliff',
    time: 0,
    elapsed: 0,
    stormLeft: STORM_SECONDS,
    elara: { x: 300, y: 620, tx: 300, ty: 620, walking: false, dir: 1, phase: 0 },
    flags: {
      metTomas: false,
      doorUnlocked: false,
      lampOiled: false,
      lampLit: false,
      gotCrank: false,
      crankAttached: false,
      beamOn: false,
    },
    inventory: [],
    selected: null,
    dialogue: null,
    narration: null,
    narrationUntil: 0,
    objective: 'Speak with Old Tomas on the cliff.',
    gulls,
    beamAngle: -0.5,
    beamSweep: 0,
    winPending: 0,
    winTimeLeft: 0,
    tabIndex: -1,
    hovered: null,
    muted: false,
    best: null,
  };
}

/** Fresh start from the title screen, keeping the seed. */
export function restart(world) {
  const fresh = createWorld(world.seed);
  fresh.best = world.best;
  fresh.muted = world.muted;
  Object.assign(world, fresh);
  world.screen = 'playing';
  updateObjective(world);
}

/** Begin a run from the title screen. */
export function startGame(world) {
  world.screen = 'playing';
  world.elapsed = 0;
  world.stormLeft = STORM_SECONDS;
  updateObjective(world);
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function giveItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
  world.selected = id;
}

export function say(world, text, seconds = 5) {
  world.narration = text;
  world.narrationUntil = world.time + seconds;
}

export function openDialogue(world, node) {
  world.dialogue = node;
}

/** Close the dialogue box. */
export function closeDialogue(world) {
  world.dialogue = null;
}

/** The current objective line, from the furthest puzzle step reached. */
export function updateObjective(world) {
  const f = world.flags;
  if (f.beamOn) world.objective = 'The light is turning — watch the Meridian answer.';
  else if (f.lampLit && f.gotCrank) world.objective = 'Turn the crank and sweep the light across the sea.';
  else if (f.lampLit) world.objective = 'The lamp burns! Tomas has the crank — show him the logbook page.';
  else if (f.lampOiled) world.objective = 'Light the lamp — the wick is ready.';
  else if (hasItem(world, 'oil')) world.objective = 'Pour the oil into the lamp.';
  else if (f.doorUnlocked) world.objective = 'Take the oil can in the lamp room.';
  else if (hasItem(world, 'key')) world.objective = 'Unlock the lamp-room door at the top of the stairs.';
  else if (f.metTomas) world.objective = 'Find the brass key in the lighthouse — check the desk drawer.';
  else world.objective = 'Speak with Old Tomas on the cliff.';
}

/** Run one dialogue choice's action. Returns true when the box should close. */
export function chooseDialogue(world, action) {
  if (action === 'close') {
    closeDialogue(world);
    return true;
  }
  if (action === 'tomas-take-crank') {
    giveItem(world, 'crank');
    world.flags.gotCrank = true;
    world.dialogue = {
      speaker: 'Old Tomas',
      text: 'The crank handle is yours. Oil the lamp, light her, then crank the lens — in that order, mind. Six minutes, girl. Go.',
      choices: [{ label: '"Oil, light, crank. Go!"', action: 'close' }],
    };
    updateObjective(world);
    return false;
  }
  if (action === 'tomas-show-logbook') {
    world.inventory = world.inventory.filter((id) => id !== 'logbook');
    world.selected = null;
    world.flags.metTomas = true;
    const node = dialogueNode('tomas-show-logbook', world);
    if (node) world.dialogue = node;
    updateObjective(world);
    return false;
  }
  const node = dialogueNode(action, world);
  if (node) {
    world.dialogue = node;
    return false;
  }
  closeDialogue(world);
  return true;
}

/** Walk Elara to a point (clamped to this scene's walk band). */
export function walkTo(world, x, y) {
  const band = WALK_BAND[world.scene];
  const ty = Math.max(band.min, Math.min(band.max, y));
  const tx = Math.max(24, Math.min(FIELD.width - 24, x));
  world.elara.tx = tx;
  world.elara.ty = ty;
  world.elara.walking = true;
  world.elara.dir = tx >= world.elara.x ? 1 : -1;
  world.pendingAction = null;
}

/** Walk to a hotspot, then run its action on arrival. */
export function walkToHotspot(world, hotspot) {
  walkTo(world, hotspot.approach.x, hotspot.approach.y);
  world.pendingAction = hotspot.id;
}

/** The hotspot action itself, run when Elara arrives. */
export function runHotspotAction(world, id) {
  const f = world.flags;
  switch (id) {
    case 'tomas': {
      // Choose his line BEFORE marking him met — otherwise the
      // first-meeting node never shows.
      const node = tomasNode(world);
      f.metTomas = true;
      openDialogue(world, node);
      updateObjective(world);
      break;
    }
    case 'logbook': {
      if (!hasItem(world, 'logbook')) {
        giveItem(world, 'logbook');
        say(world, 'You tear out the page your father marked: "Oil, then wick, then crank — and the lens turns for no one without the handle."', 7);
      } else {
        say(world, 'The logbook lies open at your father\'s lighting order: oil, wick, crank.');
      }
      updateObjective(world);
      break;
    }
    case 'drawer': {
      if (!hasItem(world, 'key')) {
        giveItem(world, 'key');
        say(world, 'In the drawer, under a coil of wick: the brass key, warm as a held hand.', 6);
      } else {
        say(world, 'The drawer is empty now, save for dust and a coil of spare wick.');
      }
      updateObjective(world);
      break;
    }
    case 'lighthouse-door':
      world.scene = 'interior';
      world.elara.x = 150; world.elara.y = 620;
      world.elara.tx = 150; world.elara.ty = 620;
      world.elara.walking = false;
      say(world, 'Inside: salt, old wood, and your father\'s logbook on the desk.', 5);
      break;
    case 'door-out':
      world.scene = 'cliff';
      world.elara.x = 1060; world.elara.y = 620;
      world.elara.tx = 1060; world.elara.ty = 620;
      world.elara.walking = false;
      break;
    case 'stairs-up': {
      if (f.doorUnlocked) {
        world.scene = 'lamp';
        world.elara.x = 1150; world.elara.y = 620;
        world.elara.tx = 1150; world.elara.ty = 620;
        world.elara.walking = false;
      } else if (hasItem(world, 'key')) {
        f.doorUnlocked = true;
        world.selected = null;
        say(world, 'The brass key turns with a sigh. The lamp-room door stands open.', 5);
        world.scene = 'lamp';
        world.elara.x = 1150; world.elara.y = 620;
        world.elara.tx = 1150; world.elara.ty = 620;
        world.elara.walking = false;
        updateObjective(world);
      } else {
        say(world, 'Locked. The lamp-room door takes a brass key — your father kept it in the desk drawer.', 6);
      }
      break;
    }
    case 'stairs-down':
      world.scene = 'interior';
      world.elara.x = 1070; world.elara.y = 620;
      world.elara.tx = 1070; world.elara.ty = 620;
      world.elara.walking = false;
      break;
    case 'oil-can': {
      if (!hasItem(world, 'oil')) {
        giveItem(world, 'oil');
        say(world, 'The oil can, half full. Enough for one good burning.', 5);
      } else {
        say(world, 'The oil can is in your satchel already.');
      }
      updateObjective(world);
      break;
    }
    case 'lamp': {
      if (!f.lampOiled) {
        if (hasItem(world, 'oil')) {
          f.lampOiled = true;
          say(world, 'You pour the oil slow, trim the wick, and step back. She is ready to burn.', 6);
        } else {
          say(world, 'The reservoir is dry as bone. She needs oil — there is a can on the shelf.', 6);
        }
      } else if (!f.lampLit) {
        f.lampLit = true;
        say(world, 'The wick catches. The lamp flares — gold, alive — and the lens drinks the light.', 6);
      } else {
        say(world, 'The lamp burns steady and gold. Now the lens must turn.');
      }
      updateObjective(world);
      break;
    }
    case 'crank': {
      if (!f.lampLit) {
        say(world, 'The crank shaft is stiff and cold. No use turning a dark lens — light the lamp first.', 6);
      } else if (!hasItem(world, 'crank')) {
        say(world, 'The crank shaft is bare — the handle is gone. Tomas was fiddling with it yesterday...', 6);
      } else if (!f.crankAttached) {
        f.crankAttached = true;
        f.beamOn = true;
        world.winPending = 2.5;
        say(world, 'The handle seats with a clunk. You crank — and the great lens begins to turn!', 5);
        updateObjective(world);
      }
      break;
    }
    default:
      if (NARRATION[id]) say(world, NARRATION[id], 6);
      break;
  }
}

/** Advance the world one fixed step. */
export function update(world, dt) {
  world.time += dt;
  if (world.screen !== 'playing') {
    // Gulls still drift behind the title screen.
    if (world.screen === 'title') driftGulls(world, dt);
    return;
  }
  world.elapsed += dt;
  world.stormLeft -= dt;
  if (world.stormLeft <= 0 && !world.flags.beamOn) {
    world.stormLeft = 0;
    world.screen = 'lost';
    return;
  }
  driftGulls(world, dt);
  if (world.flags.beamOn) {
    world.beamSweep += dt;
    world.beamAngle = -0.1 + 0.45 * Math.sin(world.beamSweep * 0.9);
  }
  if (world.winPending > 0) {
    world.winPending -= dt;
    if (world.winPending <= 0) winGame(world);
  }
  if (world.narration && world.time > world.narrationUntil) world.narration = null;
  // Walk toward the target; run the queued hotspot action on arrival.
  const e = world.elara;
  if (e.walking) {
    const dx = e.tx - e.x;
    const dy = e.ty - e.y;
    const dist = Math.hypot(dx, dy);
    const step = WALK_SPEED * dt;
    e.phase += dt * 9;
    if (dist <= step) {
      e.x = e.tx;
      e.y = e.ty;
      e.walking = false;
      if (world.pendingAction) {
        const action = world.pendingAction;
        world.pendingAction = null;
        runHotspotAction(world, action);
      }
    } else {
      e.x += (dx / dist) * step;
      e.y += (dy / dist) * step;
      e.dir = dx >= 0 ? 1 : -1;
    }
  }
}

function driftGulls(world, dt) {
  for (const g of world.gulls) {
    g.x += g.speed * dt;
    if (g.x > 1320) g.x = -40;
    g.y += Math.sin(world.time * 0.8 + g.phase) * 6 * dt;
  }
}

function winGame(world) {
  world.screen = 'won';
  world.winTimeLeft = Math.max(0, Math.ceil(world.stormLeft));
  try {
    const prev = Number(localStorage.getItem('lantern-keeper.best-seconds-left'));
    if (!prev || world.winTimeLeft > prev) {
      localStorage.setItem('lantern-keeper.best-seconds-left', String(world.winTimeLeft));
      world.best = world.winTimeLeft;
    } else {
      world.best = prev;
    }
  } catch {
    world.best = world.winTimeLeft;
  }
}

/** One click at logical (x, y). Returns 'consumed' or 'walked' or 'ignored'. */
export function clickAt(world, x, y) {
  if (world.screen === 'title') {
    if (inside(x, y, BUTTONS.title)) startGame(world);
    return 'consumed';
  }
  if (world.screen === 'won' || world.screen === 'lost') {
    if (inside(x, y, BUTTONS.again)) restart(world);
    else if (inside(x, y, BUTTONS.titleBtn)) {
      const fresh = createWorld(world.seed);
      fresh.muted = world.muted;
      fresh.best = world.best;
      Object.assign(world, fresh);
    }
    return 'consumed';
  }
  if (world.screen === 'paused') {
    if (inside(x, y, BUTTONS.resume)) world.screen = 'playing';
    else if (inside(x, y, BUTTONS.restart)) restart(world);
    else if (inside(x, y, BUTTONS.mute)) world.muted = !world.muted;
    return 'consumed';
  }
  // Playing.
  if (world.dialogue) {
    for (let i = 0; i < world.dialogue.choices.length; i += 1) {
      if (inside(x, y, CHOICE_RECT(i))) {
        chooseDialogue(world, world.dialogue.choices[i].action);
        return 'consumed';
      }
    }
    return 'consumed';
  }
  // Inventory slots select an item.
  for (let i = 0; i < world.inventory.length; i += 1) {
    const slot = { x: INVENTORY.x + i * (INVENTORY.slot + INVENTORY.gap), y: INVENTORY.y, w: INVENTORY.slot, h: INVENTORY.slot };
    if (inside(x, y, slot)) {
      const id = world.inventory[i];
      world.selected = world.selected === id ? null : id;
      return 'consumed';
    }
  }
  const hotspot = hotspotAt(world.scene, x, y);
  if (hotspot) {
    // A selected item only steers the click when it pairs with the
    // hotspot; otherwise the click is just the hotspot's own action and
    // the selection clears. A wrong pair must never swallow the click.
    if (world.selected && pairsWith(world.selected, hotspot.id)) {
      walkToHotspot(world, hotspot);
      return 'consumed';
    }
    world.selected = null;
    walkToHotspot(world, hotspot);
    return 'consumed';
  }
  walkTo(world, x, y);
  return 'walked';
}

/** The item/hotspot pairs that belong together; the hotspot's own action
 * does the rest (the key unlocks the door, the oil pours into the lamp). */
function pairsWith(item, hotspotId) {
  return (item === 'key' && hotspotId === 'stairs-up')
    || (item === 'oil' && hotspotId === 'lamp')
    || (item === 'crank' && hotspotId === 'crank')
    || (item === 'logbook' && hotspotId === 'tomas');
}

export function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Tab cycles the highlighted hotspot; Enter walks to it and uses it. */
export function cycleHotspot(world) {
  const list = hotspotsOf(world.scene);
  world.tabIndex = (world.tabIndex + 1) % list.length;
  world.hovered = list[world.tabIndex];
}

export function activateHovered(world) {
  if (world.hovered) walkToHotspot(world, world.hovered);
}
