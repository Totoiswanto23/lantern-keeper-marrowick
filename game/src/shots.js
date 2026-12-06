// The screenshot scenes behind ?shot=start|play|dialogue|end. Each one
// plays the real rules forward from a fresh world — talking, taking,
// lighting — through the game's own functions, so the frame is what a real
// game looks like and the same seed always gives the same frame. The storm
// timer is frozen mid-countdown for staging, so the number on the HUD is
// stable shot to shot.

import { giveItem, runHotspotAction, startGame, update, updateObjective } from './world.js';

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the cover — cliff at dusk, Tomas mid-dialogue, satchel full.
 * play: inside the lighthouse, logbook read, key in hand.
 * dialogue: the lamp room, lamp lit, crank in hand, lens about to turn.
 * end: the win — beam sweeping, the Meridian answering.
 */
export function stageShot(name, world) {
  startGame(world);
  if (name === 'start') {
    // Talk to Tomas, then take the logbook page and the key, so the satchel
    // shows two objects and the dialogue box is open on his first line.
    world.elara.x = 780;
    world.elara.y = 620;
    world.elara.tx = 780;
    world.elara.ty = 620;
    runHotspotAction(world, 'tomas');
    giveItem(world, 'logbook');
    giveItem(world, 'key');
    world.selected = 'key';
    world.stormLeft = 312;
    return { screen: 'playing' };
  }
  if (name === 'play') {
    world.scene = 'interior';
    world.elara.x = 285;
    world.elara.y = 620;
    world.elara.tx = 285;
    world.elara.ty = 620;
    runHotspotAction(world, 'logbook');
    runHotspotAction(world, 'drawer');
    world.stormLeft = 287;
    return { screen: 'playing' };
  }
  if (name === 'dialogue') {
    world.scene = 'lamp';
    world.elara.x = 640;
    world.elara.y = 620;
    world.elara.tx = 640;
    world.elara.ty = 620;
    giveItem(world, 'oil');
    giveItem(world, 'crank');
    world.flags.doorUnlocked = true;
    world.flags.gotCrank = true;
    runHotspotAction(world, 'lamp'); // pour the oil
    runHotspotAction(world, 'lamp'); // light the wick
    world.stormLeft = 198;
    return { screen: 'playing' };
  }
  if (name === 'end') {
    world.scene = 'lamp';
    world.elara.x = 1000;
    world.elara.y = 620;
    world.elara.tx = 1000;
    world.elara.ty = 620;
    giveItem(world, 'oil');
    giveItem(world, 'crank');
    world.flags.doorUnlocked = true;
    world.flags.gotCrank = true;
    world.flags.lampOiled = true;
    world.flags.lampLit = true;
    world.flags.crankAttached = true;
    world.flags.beamOn = true;
    world.beamSweep = 1.2;
    world.stormLeft = 143;
    world.screen = 'won';
    world.winTimeLeft = 143;
    updateObjective(world);
    return { screen: 'won' };
  }
  return { screen: 'title' };
}

// The staging loop advances the world a few fixed steps (gulls, beam)
// without touching the frozen storm clock.
export function settleShot(world, seconds = 1.5) {
  const steps = Math.round(seconds / (1 / 60));
  for (let i = 0; i < steps; i += 1) {
    const storm = world.stormLeft;
    update(world, 1 / 60);
    world.stormLeft = storm;
  }
}
