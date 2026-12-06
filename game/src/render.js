// Every pixel of Marrowick, drawn on one canvas in the 1280x720 logical
// field. Three painted scenes, Elara with her lantern, Old Tomas, hotspot
// glows, the HUD (objective, storm timer, satchel), the dialogue box and
// the title / win / lose / pause screens. No images, no fonts loaded in:
// gradients, shapes and system fonts only.

import { FIELD, FONT, ITEMS, PALETTE, UI_FONT } from './config.js';
import { CHOICE_RECT, DIALOGUE_PANEL, INVENTORY } from './world.js';
import { hotspotsOf } from './scenes.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function formatStorm(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Draw the whole frame for the world's current screen and scene. */
export function render(ctx, world) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (world.scene === 'cliff') drawCliff(ctx, world);
  else if (world.scene === 'interior') drawInterior(ctx, world);
  else drawLampRoom(ctx, world);
  drawElara(ctx, world);
  if (world.scene === 'cliff') drawTomas(ctx, world);
  drawHotspotGlow(ctx, world);
  drawHud(ctx, world);
  drawSatchel(ctx, world);
  if (world.dialogue) drawDialogue(ctx, world);
  else if (world.narration && world.screen === 'playing') drawNarration(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  else if (world.screen === 'paused') drawPaused(ctx, world);
  else if (world.screen === 'won') drawWon(ctx, world);
  else if (world.screen === 'lost') drawLost(ctx, world);
  // Soft vignette so the painted scenes read as one picture.
  const vig = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,6,14,0.35)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

// ---------------------------------------------------------------- cliff ---

function drawCliff(ctx, world) {
  const t = world.time;
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, PALETTE.duskTop);
  sky.addColorStop(0.55, PALETTE.duskMid);
  sky.addColorStop(1, PALETTE.duskLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 420);
  // Low sun, sinking into the sea haze.
  const sunGlow = ctx.createRadialGradient(950, 300, 10, 950, 300, 180);
  sunGlow.addColorStop(0, 'rgba(255,217,160,0.95)');
  sunGlow.addColorStop(0.35, 'rgba(255,157,92,0.55)');
  sunGlow.addColorStop(1, 'rgba(255,157,92,0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(740, 90, 420, 420);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(950, 300, 34, 0, Math.PI * 2);
  ctx.fill();
  // Thin dusk clouds.
  ctx.fillStyle = 'rgba(43,35,80,0.55)';
  for (const [cx, cy, cw] of [[120, 120, 260], [420, 80, 200], [700, 150, 300], [1080, 90, 220]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The Meridian, far out — a small dark shape with one lit window.
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.moveTo(300, 330);
  ctx.lineTo(392, 330);
  ctx.lineTo(378, 344);
  ctx.lineTo(316, 344);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(340, 306, 5, 26);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(352, 322, 6, 6);
  // Sea, with slow wave lines.
  const sea = ctx.createLinearGradient(0, 300, 0, 480);
  sea.addColorStop(0, PALETTE.seaLight);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, 1280, 180);
  ctx.strokeStyle = 'rgba(255,220,170,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = 322 + row * 30;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const yy = y + Math.sin(x * 0.02 + t * 0.9 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Sun path glittering on the water.
  ctx.fillStyle = 'rgba(255,180,110,0.25)';
  for (let i = 0; i < 7; i += 1) {
    const w = 60 + i * 22;
    ctx.fillRect(950 - w / 2, 312 + i * 20, w, 5);
  }
  // Rocks in the surf.
  ctx.fillStyle = '#2c2430';
  for (const [rx, ry, rw, rh] of [[180, 380, 90, 40], [560, 400, 120, 34], [820, 390, 70, 30]]) {
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw / 2, rh / 2, 0, Math.PI, 0);
    ctx.fill();
  }
  // Cliff: the dark headland the path runs along.
  ctx.fillStyle = PALETTE.cliffDark;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(300, 440, 620, 470);
  ctx.quadraticCurveTo(900, 495, 1280, 460);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cliffLight;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(300, 440, 620, 470);
  ctx.quadraticCurveTo(900, 495, 1280, 460);
  ctx.lineTo(1280, 478);
  ctx.quadraticCurveTo(900, 512, 620, 486);
  ctx.quadraticCurveTo(300, 458, 0, 486);
  ctx.closePath();
  ctx.fill();
  // The worn path.
  ctx.fillStyle = PALETTE.path;
  ctx.beginPath();
  ctx.moveTo(60, 720);
  ctx.quadraticCurveTo(420, 600, 760, 660);
  ctx.quadraticCurveTo(1000, 700, 1280, 660);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  // Grass tufts.
  ctx.strokeStyle = PALETTE.grass;
  ctx.lineWidth = 2;
  for (const [gx, gy] of [[120, 560], [240, 520], [380, 560], [700, 530], [900, 560], [1200, 540], [60, 620], [520, 610]]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 5, gy - 14);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 6, gy - 12);
    ctx.moveTo(gx + 9, gy);
    ctx.lineTo(gx + 12, gy - 10);
    ctx.stroke();
  }
  // Gulls.
  ctx.strokeStyle = '#1c1420';
  ctx.lineWidth = 2.5;
  for (const g of world.gulls) {
    const flap = Math.sin(world.time * 6 + g.phase) * 6;
    ctx.beginPath();
    ctx.moveTo(g.x - 10, g.y);
    ctx.quadraticCurveTo(g.x - 4, g.y - 6 - flap, g.x, g.y);
    ctx.quadraticCurveTo(g.x + 4, g.y - 6 - flap, g.x + 10, g.y);
    ctx.stroke();
  }
  drawLighthouse(ctx, world);
  drawGateBoardPost(ctx, world);
  drawBoat(ctx, world);
}

function drawLighthouse(ctx, world) {
  // Tower: white stone with a red band, gallery and lamp room.
  ctx.fillStyle = PALETTE.towerStone;
  ctx.beginPath();
  ctx.moveTo(1052, 560);
  ctx.lineTo(1072, 210);
  ctx.lineTo(1148, 210);
  ctx.lineTo(1168, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerBand;
  ctx.fillRect(1062, 330, 96, 44);
  ctx.fillRect(1066, 440, 88, 26);
  // Door.
  ctx.fillStyle = '#3a2a20';
  roundRect(ctx, 1086, 470, 48, 90, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1124, 516, 4, 0, Math.PI * 2);
  ctx.fill();
  // Gallery + lamp room.
  ctx.fillStyle = PALETTE.iron;
  ctx.fillRect(1058, 196, 104, 16);
  ctx.fillStyle = world.flags.lampLit ? PALETTE.lensGlass : '#3d3440';
  ctx.fillRect(1078, 148, 64, 48);
  ctx.strokeStyle = PALETTE.iron;
  ctx.lineWidth = 5;
  ctx.strokeRect(1078, 148, 64, 48);
  ctx.beginPath();
  ctx.moveTo(1078, 148, 64, 48);
  ctx.lineTo(1078, 148);
  ctx.moveTo(1142, 148);
  ctx.lineTo(1142, 196);
  ctx.stroke();
  ctx.fillStyle = PALETTE.towerRoof;
  ctx.beginPath();
  ctx.moveTo(1070, 148);
  ctx.lineTo(1110, 112);
  ctx.lineTo(1150, 148);
  ctx.closePath();
  ctx.fill();
  // The lamp's glow and beam, once she burns.
  if (world.flags.lampLit) {
    const glow = ctx.createRadialGradient(1110, 172, 4, 1110, 172, 90);
    glow.addColorStop(0, 'rgba(255,233,168,0.9)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(1020, 82, 180, 180);
  }
  if (world.flags.beamOn) {
    const a = world.beamAngle;
    ctx.save();
    ctx.translate(1110, 172);
    ctx.rotate(a);
    const haze = ctx.createLinearGradient(0, 0, -700, 0);
    haze.addColorStop(0, 'rgba(255,240,190,0.18)');
    haze.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = haze;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(-700, -130);
    ctx.lineTo(-700, 130);
    ctx.lineTo(0, 22);
    ctx.closePath();
    ctx.fill();
    const beam = ctx.createLinearGradient(0, 0, -700, 0);
    beam.addColorStop(0, 'rgba(255,240,190,0.4)');
    beam.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(-700, -70);
    ctx.lineTo(-700, 70);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawGateBoardPost(ctx, world) {
  // Rusty gate.
  ctx.strokeStyle = '#5a4a42';
  ctx.lineWidth = 5;
  ctx.strokeRect(560, 500, 110, 130);
  ctx.beginPath();
  ctx.moveTo(560, 542);
  ctx.lineTo(670, 542);
  ctx.moveTo(560, 586);
  ctx.lineTo(670, 586);
  ctx.moveTo(597, 500);
  ctx.lineTo(597, 630);
  ctx.moveTo(633, 500);
  ctx.lineTo(633, 630);
  ctx.stroke();
  ctx.strokeStyle = '#8a3b2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(575, 530);
  ctx.lineTo(655, 570);
  ctx.stroke();
  // Notice board.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(430, 470, 100, 130);
  ctx.fillStyle = PALETTE.deskPaper;
  ctx.fillRect(442, 482, 76, 56);
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(450, 492, 60, 4);
  ctx.fillRect(450, 504, 60, 4);
  ctx.fillRect(450, 516, 44, 4);
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.moveTo(430, 470);
  ctx.lineTo(480, 452);
  ctx.lineTo(530, 470);
  ctx.closePath();
  ctx.fill();
  // Lantern post, unlit.
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(180, 430, 10, 200);
  ctx.fillStyle = '#3d3440';
  ctx.beginPath();
  ctx.moveTo(168, 430);
  ctx.lineTo(202, 430);
  ctx.lineTo(196, 400);
  ctx.lineTo(174, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b5a52';
  ctx.fillRect(172, 408, 26, 18);
}

function drawBoat(ctx, world) {
  ctx.fillStyle = '#4a3120';
  ctx.beginPath();
  ctx.moveTo(690, 570);
  ctx.lineTo(820, 570);
  ctx.lineTo(800, 610);
  ctx.lineTo(710, 610);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(748, 520, 6, 52);
  ctx.fillStyle = '#d8cbb2';
  ctx.beginPath();
  ctx.moveTo(754, 524);
  ctx.lineTo(754, 566);
  ctx.lineTo(800, 566);
  ctx.closePath();
  ctx.fill();
}

// ------------------------------------------------------------- interior ---

function drawInterior(ctx, world) {
  // Walls and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, PALETTE.roomWall);
  wall.addColorStop(1, PALETTE.roomWallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = PALETTE.roomFloor;
  ctx.fillRect(0, 560, 1280, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 590; y < 720; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // Window with rain.
  ctx.fillStyle = '#1d3a52';
  ctx.fillRect(560, 190, 170, 190);
  ctx.fillStyle = '#2c4a63';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(600 + i * 40, 230 + (i % 2) * 60, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i += 1) {
    const rx = 566 + ((i * 37 + world.time * 60) % 158);
    const ry = 196 + ((i * 53 + world.time * 160) % 168);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 12);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 8;
  ctx.strokeRect(560, 190, 170, 190);
  ctx.beginPath();
  ctx.moveTo(645, 190);
  ctx.lineTo(645, 380);
  ctx.moveTo(560, 285);
  ctx.lineTo(730, 285);
  ctx.stroke();
  // Door out, left.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 60, 380, 100, 240, 8);
  ctx.fill();
  ctx.fillStyle = '#2e2018';
  roundRect(ctx, 76, 400, 68, 200, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(132, 500, 5, 0, Math.PI * 2);
  ctx.fill();
  // Desk with the logbook.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(190, 500, 260, 18);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(200, 518, 14, 100);
  ctx.fillRect(426, 518, 14, 100);
  // Logbook, open — it glows a little until it is read.
  ctx.save();
  ctx.translate(285, 470);
  ctx.rotate(-0.06);
  if (!world.inventory.includes('logbook')) {
    ctx.shadowColor = PALETTE.glow;
    ctx.shadowBlur = 18;
  }
  ctx.fillStyle = PALETTE.deskPaper;
  ctx.fillRect(-55, -28, 110, 56);
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-46, -16 + i * 10);
    ctx.lineTo(-6, -16 + i * 10);
    ctx.moveTo(8, -16 + i * 10);
    ctx.lineTo(46, -16 + i * 10);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, 28);
  ctx.stroke();
  ctx.restore();
  // Drawer, with the key's glint until it is taken.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(380, 500, 90, 70);
  ctx.strokeStyle = '#2e2018';
  ctx.lineWidth = 3;
  ctx.strokeRect(388, 508, 74, 54);
  if (!world.inventory.includes('key')) {
    ctx.fillStyle = PALETTE.glow;
    ctx.beginPath();
    ctx.arc(425, 535, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(414, 530, 22, 8);
  // Wall planks and a framed sea chart, so the room is not a brown void.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 92; y < 560; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(430, 210, 96, 128);
  ctx.fillStyle = '#7a94a8';
  ctx.fillRect(440, 220, 76, 108);
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(446, 312);
  ctx.quadraticCurveTo(478, 260, 510, 236);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.arc(506, 234, 4, 0, Math.PI * 2);
  ctx.fill();
  // Shelf with jars, right of the window.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(760, 300, 130, 10);
  for (const [jx, jh, jc] of [[772, 34, '#6b7a5a'], [806, 44, '#7a6a4a'], [842, 30, '#5a6a7a']]) {
    ctx.fillStyle = jc;
    roundRect(ctx, jx, 300 - jh, 24, jh, 5);
    ctx.fill();
  }
  // Coiled rope by the door.
  ctx.strokeStyle = '#8a7355';
  ctx.lineWidth = 5;
  for (const r of [26, 18, 10]) {
    ctx.beginPath();
    ctx.arc(200, 632, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2e2a26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(760, 0);
  ctx.lineTo(760, 150);
  ctx.stroke();
  ctx.fillStyle = '#3d3440';
  ctx.beginPath();
  ctx.moveTo(740, 150);
  ctx.lineTo(780, 150);
  ctx.lineTo(770, 185);
  ctx.lineTo(750, 185);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff9d5c';
  ctx.beginPath();
  ctx.arc(760, 178, 7, 0, Math.PI * 2);
  ctx.fill();
  const lampGlow = ctx.createRadialGradient(760, 178, 4, 760, 178, 80);
  lampGlow.addColorStop(0, 'rgba(255,180,110,0.35)');
  lampGlow.addColorStop(1, 'rgba(255,180,110,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(680, 98, 160, 160);
  // Keeper's coat on its hook.
  ctx.fillStyle = '#3a2f3d';
  ctx.beginPath();
  ctx.moveTo(850, 340);
  ctx.lineTo(890, 340);
  ctx.lineTo(898, 500);
  ctx.lineTo(842, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(862, 330, 16, 14);
  // Stairs up to the lamp room: wooden steps climbing the right wall,
  // a handrail, and the lamp-room door at the top.
  ctx.fillStyle = PALETTE.wood;
  for (let i = 0; i < 7; i += 1) {
    const sy = 548 - i * 36;
    const sx = 985 + i * 16;
    ctx.fillRect(sx, sy, 175 - i * 16, 14);
  }
  ctx.strokeStyle = '#2e2018';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(985, 540);
  ctx.lineTo(1105, 318);
  ctx.stroke();
  ctx.fillStyle = '#2e2018';
  ctx.fillRect(981, 520, 8, 44);
  // The lamp-room door at the top of the stairs.
  ctx.fillStyle = world.flags.doorUnlocked ? '#5d4230' : '#3a2a20';
  roundRect(ctx, 1020, 190, 100, 110, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1104, 246, 6, 0, Math.PI * 2);
  ctx.fill();
  if (!world.flags.doorUnlocked) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1020, 246);
    ctx.lineTo(1120, 246);
    ctx.stroke();
  }
  // Warm rug.
  ctx.fillStyle = '#6b3a2e';
  ctx.beginPath();
  ctx.ellipse(640, 640, 220, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 640, 190, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
}

// ------------------------------------------------------------ lamp room ---

function drawLampRoom(ctx, world) {
  const f = world.flags;
  // Round room: dark walls, arched storm windows.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#2c2430');
  wall.addColorStop(1, '#1c1620');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = '#3a2f3d';
  ctx.fillRect(0, 560, 1280, 160);
  // Storm windows.
  for (const wx of [80, 340, 980, 1120]) {
    ctx.fillStyle = '#1d3a52';
    ctx.beginPath();
    ctx.moveTo(wx, 350);
    ctx.lineTo(wx, 190);
    ctx.quadraticCurveTo(wx + 70, 130, wx + 140, 190);
    ctx.lineTo(wx + 140, 350);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c4a63';
    ctx.beginPath();
    ctx.arc(wx + 70, 240, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(wx, 350);
    ctx.lineTo(wx, 190);
    ctx.quadraticCurveTo(wx + 70, 130, wx + 140, 190);
    ctx.lineTo(wx + 140, 350);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + 70, 150);
    ctx.lineTo(wx + 70, 350);
    ctx.stroke();
  }
  // Lightning flash, now and then.
  if (Math.sin(world.time * 0.7) > 0.985) {
    ctx.fillStyle = 'rgba(220,235,255,0.25)';
    ctx.fillRect(0, 0, 1280, 560);
  }
  // The sweeping beam, once the lens turns: a soft core and a wider haze.
  if (f.beamOn) {
    ctx.save();
    ctx.translate(640, 310);
    ctx.rotate(world.beamAngle);
    const haze = ctx.createLinearGradient(0, 0, 640, 0);
    haze.addColorStop(0, 'rgba(255,240,190,0.16)');
    haze.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = haze;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(640, -220);
    ctx.lineTo(640, 220);
    ctx.lineTo(0, 40);
    ctx.closePath();
    ctx.fill();
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, 'rgba(255,240,190,0.45)');
    beam.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(640, -120);
    ctx.lineTo(640, 120);
    ctx.lineTo(0, 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Shelf with the oil can.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(150, 480, 150, 14);
  ctx.fillRect(160, 494, 12, 60);
  ctx.fillRect(278, 494, 12, 60);
  if (!world.inventory.includes('oil')) {
    ctx.fillStyle = '#5a5a60';
    ctx.beginPath();
    ctx.moveTo(200, 480);
    ctx.lineTo(200, 420);
    ctx.lineTo(240, 420);
    ctx.lineTo(240, 480);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3c3c40';
    ctx.fillRect(214, 408, 12, 14);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(222, 450, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // The great lens: rings of glass in a brass frame.
  const lit = f.lampLit;
  if (lit) {
    const glow = ctx.createRadialGradient(640, 310, 20, 640, 310, 260);
    glow.addColorStop(0, 'rgba(255,233,168,0.85)');
    glow.addColorStop(0.5, 'rgba(255,200,110,0.35)');
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(380, 50, 520, 520);
  }
  ctx.fillStyle = PALETTE.lensFrame;
  ctx.beginPath();
  ctx.arc(640, 310, 165, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#ffe9a8' : '#4a4450';
  ctx.beginPath();
  ctx.arc(640, 310, 148, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#c9a227' : '#6b5a52';
  ctx.lineWidth = 4;
  for (const r of [110, 74, 40]) {
    ctx.beginPath();
    ctx.arc(640, 310, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(640, 162);
  ctx.lineTo(640, 458);
  ctx.moveTo(492, 310);
  ctx.lineTo(788, 310);
  ctx.stroke();
  ctx.fillStyle = lit ? '#fff6d8' : '#8a8494';
  ctx.beginPath();
  ctx.arc(640, 310, 26, 0, Math.PI * 2);
  ctx.fill();
  // Lamp base and wick, under the lens.
  ctx.fillStyle = PALETTE.iron;
  ctx.fillRect(600, 460, 80, 90);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(580, 452, 120, 14);
  if (lit) {
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.ellipse(640, 446, 10, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.ellipse(640, 450, 5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2e2a26';
    ctx.fillRect(636, 430, 8, 24);
  }
  // Crank mechanism, right.
  ctx.fillStyle = PALETTE.iron;
  ctx.fillRect(980, 470, 100, 80);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(1030, 500, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1030, 500, 18, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + (f.beamOn ? world.beamSweep * 2 : 0);
    ctx.beginPath();
    ctx.moveTo(1030 + Math.cos(a) * 42, 500 + Math.sin(a) * 42);
    ctx.lineTo(1030 + Math.cos(a) * 54, 500 + Math.sin(a) * 54);
    ctx.stroke();
  }
  if (f.crankAttached) {
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(1030, 500);
    ctx.lineTo(1075, 455 + Math.sin(world.beamSweep * 2) * 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.wood;
    ctx.beginPath();
    ctx.arc(1075, 455 + Math.sin(world.beamSweep * 2) * 8, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 15px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('HANDLE MISSING', 1030, 575);
  }
  // Stairs down, far right.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(1120, 560);
  ctx.lineTo(1120, 400);
  ctx.quadraticCurveTo(1175, 360, 1230, 400);
  ctx.lineTo(1230, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(1130, 520 - i * 28, 90, 10);
  }
}

// ------------------------------------------------------------- characters ---

function drawElara(ctx, world) {
  const e = world.elara;
  const bob = e.walking ? Math.abs(Math.sin(e.phase)) * 3 : Math.sin(world.time * 2) * 1;
  const x = e.x;
  const y = e.y - bob;
  ctx.save();
  ctx.translate(x, y);
  // Lantern glow first, so it sits behind her hand.
  const glow = ctx.createRadialGradient(16 * e.dir, -58, 2, 16 * e.dir, -58, 46);
  glow.addColorStop(0, 'rgba(255,210,122,0.5)');
  glow.addColorStop(1, 'rgba(255,210,122,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(16 * e.dir - 46, -104, 92, 92);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Walking legs.
  const swing = e.walking ? Math.sin(e.phase) * 7 : 0;
  ctx.strokeStyle = '#241a2e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(4, -34);
  ctx.lineTo(4 - swing, 0);
  ctx.stroke();
  // Cloak: deep amber, readable against the dusk.
  ctx.fillStyle = '#a34d2e';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(20, -88, 22, -58);
  ctx.quadraticCurveTo(24, -34, 18, -28);
  ctx.lineTo(-18, -28);
  ctx.quadraticCurveTo(-24, -34, -22, -58);
  ctx.quadraticCurveTo(-20, -88, 0, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7e3a22';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.lineTo(6, -60);
  ctx.lineTo(-6, -60);
  ctx.closePath();
  ctx.fill();
  // Hood and face in shadow, one lit cheek.
  ctx.fillStyle = '#8a3a22';
  ctx.beginPath();
  ctx.arc(0, -92, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(3 * e.dir, -91, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(0, -94, 13, Math.PI, 0);
  ctx.fill();
  // Lantern in her hand.
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(12 * e.dir - 3, -66, 7, 12);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(13 * e.dir - 4, -62, 9, 10);
  ctx.restore();
  // Walk target marker.
  if (e.walking) {
    const pulse = 0.6 + 0.4 * Math.sin(world.time * 8);
    ctx.strokeStyle = `rgba(232,194,104,${pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(e.tx, e.ty + 2, 14, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawTomas(ctx, world) {
  const x = 885;
  const y = 628;
  const bob = Math.sin(world.time * 1.4) * 1;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long grey coat.
  ctx.fillStyle = '#3d4450';
  ctx.beginPath();
  ctx.moveTo(0, -128);
  ctx.quadraticCurveTo(26, -118, 28, -80);
  ctx.quadraticCurveTo(30, -40, 24, -6);
  ctx.lineTo(-24, -6);
  ctx.quadraticCurveTo(-30, -40, -28, -80);
  ctx.quadraticCurveTo(-26, -118, 0, -128);
  ctx.closePath();
  ctx.fill();
  // White beard and weathered face.
  ctx.fillStyle = '#d8cbb2';
  ctx.beginPath();
  ctx.ellipse(-4, -118, 12, 16, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a586';
  ctx.beginPath();
  ctx.arc(-4, -138, 11, 0, Math.PI * 2);
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#2e2a26';
  ctx.beginPath();
  ctx.ellipse(-4, -146, 15, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-19, -148, 30, 4);
  // Pipe, with a wisp of smoke.
  ctx.strokeStyle = '#5a4a42';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -128);
  ctx.lineTo(-24, -118);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,220,220,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, -120);
  ctx.quadraticCurveTo(-30, -140 - Math.sin(world.time * 2) * 4, -22, -158);
  ctx.stroke();
  ctx.restore();
  // Name tag.
  ctx.font = `600 13px ${UI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(20,14,22,0.7)';
  const w = ctx.measureText('Old Tomas').width + 16;
  roundRect(ctx, x - w / 2, y - 176, w, 22, 11);
  ctx.fill();
  text(ctx, 'Old Tomas', x, y - 161, `600 13px ${UI_FONT}`, PALETTE.text, 'center');
}

// ------------------------------------------------------------------ HUD ---

function drawHotspotGlow(ctx, world) {
  if (world.screen !== 'playing' || world.dialogue) return;
  const h = world.hovered;
  if (!h) return;
  const pulse = 0.55 + 0.35 * Math.sin(world.time * 5);
  ctx.strokeStyle = `rgba(255,210,122,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  const verbs = { walk: 'Walk to', look: 'Look at', talk: 'Talk to', use: 'Use', enter: 'Enter' };
  const label = `${verbs[h.type] || 'Use'} ${h.label}`;
  ctx.font = `600 15px ${UI_FONT}`;
  const w = ctx.measureText(label).width + 20;
  const lx = clamp(h.x + h.w / 2 - w / 2, 8, 1280 - w - 8);
  const ly = Math.max(64, h.y - 34);
  ctx.fillStyle = 'rgba(20,14,22,0.85)';
  roundRect(ctx, lx, ly, w, 26, 13);
  ctx.fill();
  text(ctx, label, lx + w / 2, ly + 18, `600 15px ${UI_FONT}`, PALETTE.gold, 'center');
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(20,14,22,0.78)';
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 54, 1280, 2);
  const sceneName = world.scene === 'cliff' ? 'Cliff Path' : world.scene === 'interior' ? 'Lighthouse Interior' : 'Lamp Room';
  text(ctx, `MARROWICK  ·  ${sceneName}`, 16, 22, `700 15px ${UI_FONT}`, PALETTE.gold);
  ctx.font = `13px ${UI_FONT}`;
  const ow = ctx.measureText(world.objective).width;
  text(ctx, world.objective, 16, 42, `13px ${UI_FONT}`, ow > 640 ? PALETTE.text : PALETTE.muted);
  // Storm timer, right.
  const urgent = world.stormLeft < 60 && world.screen === 'playing';
  const timerColor = urgent ? PALETTE.danger : PALETTE.text;
  const pulse = urgent ? 0.6 + 0.4 * Math.sin(world.time * 6) : 1;
  ctx.globalAlpha = pulse;
  text(ctx, 'STORM IN', 1064, 20, `700 12px ${UI_FONT}`, PALETTE.muted, 'right');
  text(ctx, formatStorm(world.stormLeft), 1264, 44, `700 30px ${UI_FONT}`, timerColor, 'right');
  ctx.globalAlpha = 1;
  text(ctx, world.muted ? 'M — muted' : 'M — mute', 1064, 44, `12px ${UI_FONT}`, PALETTE.muted, 'right');
}

function drawSatchel(ctx, world) {
  ctx.fillStyle = 'rgba(20,14,22,0.82)';
  ctx.fillRect(0, 656, 1280, 64);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 656, 1280, 2);
  text(ctx, 'SATCHEL', 16, 690, `700 13px ${UI_FONT}`, PALETTE.muted);
  world.inventory.forEach((id, i) => {
    const x = INVENTORY.x + 90 + i * (INVENTORY.slot + INVENTORY.gap);
    const y = INVENTORY.y;
    const selected = world.selected === id;
    ctx.fillStyle = selected ? '#3a2f3d' : '#241c28';
    roundRect(ctx, x, y, INVENTORY.slot, INVENTORY.slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, x, y, INVENTORY.slot, INVENTORY.slot, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 28, y + 28);
  });
  if (world.inventory.length === 0) {
    text(ctx, 'Empty — click things to pick them up.', 110, 692, `italic 14px ${FONT}`, PALETTE.muted);
  } else if (world.selected) {
    const item = ITEMS[world.selected];
    text(ctx, `${item.name} — ${item.blurb}`, 110 + world.inventory.length * 64, 692, `italic 14px ${FONT}`, PALETTE.text);
  }
  // Scene hint, right side.
  text(ctx, 'Click to walk · Tab cycles hotspots · Esc pauses', 1264, 692, `12px ${UI_FONT}`, PALETTE.muted, 'right');
}

export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, -6, 8, 0, Math.PI * 2);
    ctx.moveTo(0, -6);
    ctx.lineTo(16, -6);
    ctx.moveTo(10, -6);
    ctx.lineTo(10, 2);
    ctx.moveTo(16, -6);
    ctx.lineTo(16, 2);
    ctx.stroke();
  } else if (id === 'logbook') {
    // An open book: two pages tilted apart, ruled lines on each.
    ctx.fillStyle = PALETTE.deskPaper;
    ctx.save();
    ctx.translate(-7, 0);
    ctx.rotate(-0.12);
    ctx.fillRect(-8, -12, 15, 24);
    ctx.restore();
    ctx.save();
    ctx.translate(7, 0);
    ctx.rotate(0.12);
    ctx.fillRect(-7, -12, 15, 24);
    ctx.restore();
    ctx.strokeStyle = '#4a3428';
    ctx.lineWidth = 1.5;
    for (const px of [-9, 4]) {
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(px, -6 + i * 6);
        ctx.lineTo(px + 9, -6 + i * 6);
        ctx.stroke();
      }
    }
  } else if (id === 'oil') {
    // A squat can with a spout and a brass band.
    ctx.fillStyle = '#6a6a72';
    ctx.beginPath();
    ctx.moveTo(-13, 12);
    ctx.lineTo(-13, -6);
    ctx.lineTo(9, -6);
    ctx.lineTo(9, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a4a52';
    ctx.beginPath();
    ctx.moveTo(9, -6);
    ctx.lineTo(17, -14);
    ctx.lineTo(17, -6);
    ctx.lineTo(9, -2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a8a90';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-2, -9, 6, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-13, 0, 22, 3);
  } else if (id === 'crank') {
    ctx.strokeStyle = '#8a8a90';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-6, -4, 9, 0, Math.PI * 2);
    ctx.moveTo(3, -4);
    ctx.lineTo(14, -4);
    ctx.lineTo(14, 10);
    ctx.stroke();
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(10, 8, 8, 10);
  }
  ctx.restore();
}

function drawDialogue(ctx, world) {
  const d = world.dialogue;
  const p = DIALOGUE_PANEL;
  ctx.fillStyle = 'rgba(10,6,14,0.3)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.stroke();
  text(ctx, d.speaker.toUpperCase(), p.x + 24, p.y + 28, `700 15px ${UI_FONT}`, PALETTE.gold);
  ctx.font = `16px ${FONT}`;
  const lines = wrapText(ctx, d.text, 572);
  lines.forEach((line, i) => {
    text(ctx, line, p.x + 24, p.y + 54 + i * 22, `16px ${FONT}`, PALETTE.text);
  });
  d.choices.forEach((choice, i) => {
    const r = CHOICE_RECT(i);
    ctx.fillStyle = '#3a2f3d';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    ctx.font = `15px ${UI_FONT}`;
    const label = choice.label.length > 72 ? `${choice.label.slice(0, 69)}…` : choice.label;
    text(ctx, label, r.x + 12, r.y + 20, `15px ${UI_FONT}`, PALETTE.text);
  });
}

function drawNarration(ctx, world) {
  // Top-centre, under the HUD, so it never covers Elara or Tomas.
  ctx.font = `italic 17px ${FONT}`;
  const lines = wrapText(ctx, world.narration, 860);
  const h = lines.length * 26 + 24;
  const y = 66;
  ctx.fillStyle = 'rgba(20,14,22,0.85)';
  roundRect(ctx, 190, y, 900, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, 190, y, 900, h, 10);
  ctx.stroke();
  lines.forEach((line, i) => {
    text(ctx, line, 640, y + 28 + i * 26, `italic 17px ${FONT}`, PALETTE.text, 'center');
  });
}

// ------------------------------------------------------------- overlays ---

function overlayPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,6,14,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
}

function drawButton(ctx, rect, label) {
  ctx.fillStyle = '#3a2f3d';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 7, `700 18px ${UI_FONT}`, PALETTE.text, 'center');
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(16,10,22,0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'A POINT-AND-CLICK TALE', 640, 150, `700 18px ${UI_FONT}`, PALETTE.gold, 'center');
  text(ctx, 'THE LANTERN KEEPER', 640, 235, `bold 64px ${FONT}`, PALETTE.text, 'center');
  text(ctx, 'of Marrowick', 640, 295, `italic 40px ${FONT}`, PALETTE.gold, 'center');
  ctx.font = `18px ${FONT}`;
  const lines = wrapText(ctx, 'The lamp has been dark three nights, and the Meridian comes in with the storm. Light her before the ship reaches the rocks.', 760);
  lines.forEach((line, i) => text(ctx, line, 640, 360 + i * 28, `18px ${FONT}`, PALETTE.text, 'center'));
  drawButton(ctx, { x: 490, y: 470, w: 300, h: 56 }, 'BEGIN THE WATCH');
  text(ctx, 'Click to walk & use  ·  Tab cycles hotspots  ·  Esc pauses  ·  M mutes', 640, 580, `14px ${UI_FONT}`, PALETTE.muted, 'center');
  if (world.best) {
    text(ctx, `Fastest light kept: ${world.best}s to spare`, 640, 612, `14px ${UI_FONT}`, PALETTE.gold, 'center');
  }
}

function drawPaused(ctx, world) {
  overlayPanel(ctx, 440, 220, 400, 300);
  text(ctx, 'PAUSED', 640, 275, `bold 36px ${FONT}`, PALETTE.text, 'center');
  text(ctx, 'The storm waits for no one. Well — it waits now.', 640, 305, `italic 15px ${FONT}`, PALETTE.muted, 'center');
  drawButton(ctx, { x: 490, y: 330, w: 300, h: 50 }, 'RESUME');
  drawButton(ctx, { x: 490, y: 392, w: 300, h: 50 }, 'RESTART');
  drawButton(ctx, { x: 490, y: 454, w: 300, h: 50 }, world.muted ? 'UNMUTE  (M)' : 'MUTE  (M)');
}

function drawWon(ctx, world) {
  overlayPanel(ctx, 340, 160, 600, 380);
  text(ctx, 'THE LIGHT IS LIT', 640, 235, `bold 44px ${FONT}`, PALETTE.gold, 'center');
  text(ctx, 'The great lens turns. Out on the grey sea,', 640, 285, `19px ${FONT}`, PALETTE.text, 'center');
  text(ctx, 'the Meridian sees the beam — and turns for harbour.', 640, 312, `19px ${FONT}`, PALETTE.text, 'center');
  text(ctx, `The ship is safe with ${world.winTimeLeft}s of storm to spare.`, 640, 360, `17px ${FONT}`, PALETTE.text, 'center');
  if (world.best) text(ctx, `Best: ${world.best}s to spare`, 640, 390, `15px ${UI_FONT}`, PALETTE.gold, 'center');
  drawButton(ctx, { x: 440, y: 430, w: 200, h: 52 }, 'PLAY AGAIN');
  drawButton(ctx, { x: 660, y: 430, w: 200, h: 52 }, 'TITLE');
}

function drawLost(ctx, world) {
  overlayPanel(ctx, 340, 160, 600, 380);
  text(ctx, 'THE SHIP PASSED', 640, 235, `bold 44px ${FONT}`, PALETTE.danger, 'center');
  text(ctx, 'IN THE DARK', 640, 285, `bold 44px ${FONT}`, PALETTE.danger, 'center');
  text(ctx, 'The storm broke. The Meridian rounded the point', 640, 340, `19px ${FONT}`, PALETTE.text, 'center');
  text(ctx, 'and found no light — only teeth of rock.', 640, 367, `19px ${FONT}`, PALETTE.text, 'center');
  text(ctx, 'A keeper tries again.', 640, 405, `italic 17px ${FONT}`, PALETTE.muted, 'center');
  drawButton(ctx, { x: 440, y: 430, w: 200, h: 52 }, 'TRY AGAIN');
  drawButton(ctx, { x: 660, y: 430, w: 200, h: 52 }, 'TITLE');
}
