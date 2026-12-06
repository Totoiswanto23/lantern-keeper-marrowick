// Every spoken line in Marrowick. Dialogue is data: a node names its
// speaker, its text, and its choices; each choice carries an action id
// that world.js runs. Tomas REMEMBERS what the player has done — the node
// he opens with depends on the world's flags, so his words change after
// the player shows him the logbook page or lights the lamp.

/** The dialogue node Tomas opens with, chosen from what happened so far. */
export function tomasNode(world) {
  if (world.flags.lampLit) {
    return {
      speaker: 'Old Tomas',
      text: 'There she burns! Look at her go, Elara — the Meridian will see that light from ten miles out. Your father would be proud.',
      choices: [
        { label: '"The crank did the rest."', action: 'tomas-lit-brag' },
        { label: '(Leave him to his grin.)', action: 'close' },
      ],
    };
  }
  if (world.flags.gotCrank) {
    return {
      speaker: 'Old Tomas',
      text: 'The crank handle, aye. Mind the lens — she turns stiff after three dark nights. Oil her first, then light her, then crank. In that order, mind.',
      choices: [
        { label: '"Oil, light, crank. Got it."', action: 'close' },
        { label: '"Why did the lamp go out?"', action: 'tomas-ask-lamp' },
      ],
    };
  }
  if (world.inventory.includes('logbook')) {
    return {
      speaker: 'Old Tomas',
      text: 'Is that — no. That page. Where did you find it, girl?',
      choices: [
        { label: '(Show him the logbook page.)', action: 'tomas-show-logbook' },
        { label: '"In the keeper\'s logbook, inside."', action: 'tomas-ask-lamp' },
      ],
    };
  }
  if (world.flags.metTomas) {
    return {
      speaker: 'Old Tomas',
      text: 'The Meridian rounds the point at storm\'s end, Elara. No light, no harbour — she\'ll run aground on the teeth. You know what must be done.',
      choices: [
        { label: '"Tell me about the lamp."', action: 'tomas-ask-lamp' },
        { label: '"I\'ll light her. I promise."', action: 'close' },
      ],
    };
  }
  return {
    speaker: 'Old Tomas',
    text: 'Elara. Three nights the lamp\'s been dark, and the Meridian comes in with the storm. Your father kept that light burning forty years. It\'s yours now.',
    choices: [
      { label: '"What happened to the lamp?"', action: 'tomas-ask-lamp' },
      { label: '"When does the ship arrive?"', action: 'tomas-ask-ship' },
      { label: '"I\'ll light her. I promise."', action: 'close' },
    ],
  };
}

/** Follow-up nodes, keyed by the action that opened them. */
export function dialogueNode(action, world) {
  switch (action) {
    case 'tomas-ask-lamp':
      return {
        speaker: 'Old Tomas',
        text: 'The wick\'s gone dry and the oil ran out the same week your father passed. The lamp room\'s locked — brass key\'s in the desk drawer, where he always kept it. And the logbook will tell you the rest.',
        choices: [
          { label: '"The logbook? Where is it?"', action: 'tomas-ask-logbook' },
          { label: '"I\'ll find the key."', action: 'close' },
        ],
      };
    case 'tomas-ask-ship':
      return {
        speaker: 'Old Tomas',
        text: 'The Meridian, out of Greyhaven, forty souls aboard. She rounds the point when the storm breaks — that\'s six minutes by my reckoning, no more. No light, and she\'ll never see the rocks.',
        choices: [
          { label: '"Six minutes. Then I\'d better hurry."', action: 'close' },
          { label: '"What happened to the lamp?"', action: 'tomas-ask-lamp' },
        ],
      };
    case 'tomas-ask-logbook':
      return {
        speaker: 'Old Tomas',
        text: 'On the desk, girl, where it\'s always been. Your father wrote the lighting order in it — oil, then wick, then crank. Read it before you climb.',
        choices: [
          { label: '"Oil, wick, crank. I\'ll remember."', action: 'close' },
        ],
      };
    case 'tomas-show-logbook':
      return {
        speaker: 'Old Tomas',
        text: 'That\'s my father\'s hand. "When the lamp dies, the crank turns the lens — but the lens turns for no one without the handle." Take it, girl. Take my crank handle, and light her.',
        choices: [
          { label: '(Take the crank handle.)', action: 'tomas-take-crank' },
        ],
      };
    case 'tomas-lit-brag':
      return {
        speaker: 'Old Tomas',
        text: 'Aye, and the sea remembers a keeper who keeps her word. Go on up, girl — watch her turn. The Meridian\'s already answering.',
        choices: [
          { label: '(Head back to the lamp room.)', action: 'close' },
        ],
      };
    default:
      return null;
  }
}

/** One-line narration for look/use hotspots that are not the puzzle chain. */
export const NARRATION = {
  gate: 'A rusty gate, chained shut. Beyond it, the old path down to the cove — nothing the lamp needs.',
  board: '"MARROWICK — SHIPS: MERIDIAN, DUE AT STORM\'S END. KEEPER: ELARA." Somebody underlined your name twice.',
  'lantern-post': 'The post lantern is dark too. Its glass is cracked from the last gale. The lighthouse matters more.',
  sea: 'Grey water, white teeth of rock. Somewhere out there, the Meridian is fighting toward the light that isn\'t lit yet.',
  boat: 'Tomas\'s boat, the Gull. He mends her nets in all weathers, but tonight he only watches the sky.',
  window: 'Rain lashes the glass. Through it, the sea heaves — and far off, a shape that might be a ship, or might be weather.',
  coat: 'Your father\'s oilskin coat, still smelling of salt and pipe smoke. You take a breath, then let it go.',
  'lamp-window': 'Lightning walks the horizon. The storm will break soon — and the Meridian with it.',
  lens: 'The great lens: rings of glass, dull with dust. When she turns, her light can be seen ten miles out.',
};
