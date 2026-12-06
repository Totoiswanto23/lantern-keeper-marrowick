// Every tuning number and colour for The Lantern Keeper of Marrowick.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** How fast Elara walks, in logical pixels per second. */
export const WALK_SPEED = 230;

/** Storm countdown, in seconds: the ship comes when it runs out. */
export const STORM_SECONDS = 360;

/** Walk band per scene: the y range Elara may stand in. */
export const WALK_BAND = {
  cliff: { min: 540, max: 640 },
  interior: { min: 560, max: 640 },
  lamp: { min: 540, max: 640 },
};

/** Item ids, in the order they appear in the inventory strip. */
export const ITEM_ORDER = ['logbook', 'key', 'oil', 'crank'];

export const ITEMS = {
  logbook: { name: 'Logbook page', blurb: 'A torn page, in Tomas\'s father\'s hand.' },
  key: { name: 'Brass key', blurb: 'Warm from the drawer. Fits the lamp-room door.' },
  oil: { name: 'Oil can', blurb: 'Lamp oil, half full. Smells of whale and rain.' },
  crank: { name: 'Crank handle', blurb: 'Iron, with a wooden grip worn smooth.' },
};

export const PALETTE = {
  // dusk sky over the cliff
  duskTop: '#2b2350',
  duskMid: '#7a4a6e',
  duskLow: '#e07a4e',
  sunCore: '#ffd9a0',
  sunGlow: '#ff9d5c',
  seaDeep: '#1d3a52',
  seaLight: '#3f6d8a',
  cliffDark: '#3a2f3d',
  cliffLight: '#5d4653',
  path: '#8a6a58',
  grass: '#4d6b4a',
  // lighthouse
  towerStone: '#cfc4b4',
  towerBand: '#8a3b2e',
  towerRoof: '#3a2f3d',
  lampGlass: '#ffe9a8',
  // interior
  roomWall: '#4a3428',
  roomWallDark: '#33241c',
  roomFloor: '#5d4230',
  wood: '#6b4a2f',
  woodDark: '#4a3120',
  deskPaper: '#e8dcc0',
  // lamp room
  lensGlass: '#ffe9a8',
  lensFrame: '#2e2a26',
  brass: '#c9a227',
  iron: '#3c3c40',
  // ui
  panel: '#1c1620',
  panelEdge: '#6b5a72',
  text: '#f4ead8',
  muted: '#b8a894',
  gold: '#e8c268',
  danger: '#e5534b',
  glow: '#ffd27a',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) win is kept between visits, this browser only. */
export const BEST_KEY = 'lantern-keeper.best-seconds-left';
