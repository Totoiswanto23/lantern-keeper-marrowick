// Mouse and keyboard for a point-and-click game: click to walk and use,
// Tab to cycle hotspots, Enter to use the highlighted one, Esc for the
// pause menu, M to mute. The canvas is scaled to the window, so every
// pointer position is mapped back into the 1280x720 logical field first.

import { FIELD } from './config.js';
import { hotspotAt } from './scenes.js';
import { activateHovered, clickAt, cycleHotspot } from './world.js';

/** Cursor per hotspot type, so the pointer says what will happen. */
const CURSORS = {
  walk: 'default',
  look: 'help',
  talk: 'pointer',
  use: 'pointer',
  enter: 'pointer',
};

/** Map a pointer event to logical field coordinates. */
export function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

export function attachInput(canvas, world, onFirstGesture) {
  let gestured = false;
  const gesture = () => {
    if (!gestured) {
      gestured = true;
      onFirstGesture();
    }
  };

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toLogical(canvas, event);
    if (world.screen === 'playing' && !world.dialogue) {
      const hotspot = hotspotAt(world.scene, x, y);
      world.hovered = hotspot;
      world.tabIndex = -1;
      canvas.style.cursor = hotspot ? CURSORS[hotspot.type] : CURSORS.walk;
    } else {
      world.hovered = null;
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    gesture();
    const { x, y } = toLogical(canvas, event);
    clickAt(world, x, y);
  });

  window.addEventListener('keydown', (event) => {
    gesture();
    if (event.key === 'm' || event.key === 'M') {
      world.muted = !world.muted;
      return;
    }
    if (event.key === 'Escape') {
      if (world.dialogue) {
        world.dialogue = null;
      } else if (world.screen === 'playing') {
        world.screen = 'paused';
      } else if (world.screen === 'paused') {
        world.screen = 'playing';
      }
      return;
    }
    if (world.screen !== 'playing' || world.dialogue) return;
    if (event.key === 'Tab') {
      event.preventDefault();
      cycleHotspot(world);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activateHovered(world);
    }
  });
}
