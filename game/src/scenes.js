// The three painted scenes of Marrowick and the hotspots that live in them.
// A hotspot is a labelled, visible thing the player can click: its type
// decides the cursor (walk / look / talk / use / enter), its approach point
// is where Elara walks before the action fires, and its `action` id is what
// world.js runs when she arrives. Positions are logical 1280x720 pixels.

export const SCENES = {
  cliff: {
    name: 'Cliff Path',
    subtitle: 'Marrowick Point — dusk',
    hotspots: [
      {
        id: 'tomas', label: 'Old Tomas', type: 'talk',
        x: 830, y: 470, w: 110, h: 170,
        approach: { x: 800, y: 620 },
      },
      {
        id: 'gate', label: 'Rusty gate', type: 'look',
        x: 560, y: 500, w: 110, h: 130,
        approach: { x: 615, y: 640 },
      },
      {
        id: 'board', label: 'Notice board', type: 'look',
        x: 430, y: 470, w: 100, h: 150,
        approach: { x: 480, y: 640 },
      },
      {
        id: 'lantern-post', label: 'Lantern post', type: 'look',
        x: 150, y: 420, w: 70, h: 200,
        approach: { x: 185, y: 640 },
      },
      {
        id: 'lighthouse-door', label: 'Lighthouse door', type: 'enter',
        x: 1060, y: 470, w: 90, h: 160,
        approach: { x: 1105, y: 640 },
      },
      {
        id: 'sea', label: 'The grey sea', type: 'look',
        x: 60, y: 250, w: 420, h: 130,
        approach: { x: 300, y: 600 },
      },
      {
        id: 'boat', label: 'Tomas\'s boat', type: 'look',
        x: 690, y: 560, w: 130, h: 70,
        approach: { x: 755, y: 640 },
      },
    ],
  },
  interior: {
    name: 'Lighthouse Interior',
    subtitle: 'The keeper\'s room',
    hotspots: [
      {
        id: 'logbook', label: 'Logbook', type: 'look',
        x: 210, y: 430, w: 150, h: 90,
        approach: { x: 285, y: 620 },
      },
      {
        id: 'drawer', label: 'Desk drawer', type: 'use',
        x: 380, y: 500, w: 90, h: 70,
        approach: { x: 425, y: 620 },
      },
      {
        id: 'stairs-up', label: 'Spiral stairs', type: 'enter',
        x: 980, y: 300, w: 180, h: 330,
        approach: { x: 1070, y: 620 },
      },
      {
        id: 'window', label: 'Rainy window', type: 'look',
        x: 560, y: 190, w: 170, h: 190,
        approach: { x: 645, y: 620 },
      },
      {
        id: 'coat', label: 'Keeper\'s coat', type: 'look',
        x: 830, y: 330, w: 80, h: 160,
        approach: { x: 870, y: 620 },
      },
      {
        id: 'door-out', label: 'Door to the cliff', type: 'enter',
        x: 60, y: 380, w: 100, h: 240,
        approach: { x: 110, y: 620 },
      },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    subtitle: 'The great lens',
    hotspots: [
      {
        id: 'lens', label: 'The great lens', type: 'look',
        x: 490, y: 150, w: 300, h: 330,
        approach: { x: 640, y: 620 },
      },
      {
        id: 'lamp', label: 'Lamp & wick', type: 'use',
        x: 560, y: 460, w: 160, h: 90,
        approach: { x: 640, y: 620 },
      },
      {
        id: 'crank', label: 'Crank mechanism', type: 'use',
        x: 960, y: 430, w: 130, h: 150,
        approach: { x: 1025, y: 620 },
      },
      {
        id: 'oil-can', label: 'Oil can', type: 'use',
        x: 170, y: 380, w: 110, h: 110,
        approach: { x: 225, y: 620 },
      },
      {
        id: 'lamp-window', label: 'Storm window', type: 'look',
        x: 80, y: 150, w: 180, h: 200,
        approach: { x: 170, y: 620 },
      },
      {
        id: 'stairs-down', label: 'Stairs down', type: 'enter',
        x: 1120, y: 380, w: 110, h: 240,
        approach: { x: 1175, y: 620 },
      },
    ],
  },
};

/** Hotspots of a scene, in the order Tab cycles through them. */
export function hotspotsOf(scene) {
  return SCENES[scene].hotspots;
}

/** The hotspot whose rectangle contains (x, y) in the given scene, or null. */
export function hotspotAt(scene, x, y) {
  const list = SCENES[scene].hotspots;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
