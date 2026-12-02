// Everything the player sees: the garden scene (grass, beds, crops at every growth
// stage, the well, the scarecrow and the gardener with her tool in hand) and the
// panel column (season calendar, tools, seed inventory and the harvest basket).
// The panel's button rectangles are exported so input.js hit-tests the same layout.

import {
  BED_COLS, BED_ROWS, BEDS, CAN_CAPACITY, DAYS_PER_SEASON, PALETTE, PANEL, PLOT_GAP,
  PLOT_SIZE, SCARECROW, SCENE, SEASONS, TOOL_HARVEST, TOOL_PLANT, TOOL_WATER, VIEW, WELL,
} from './config.js';
import { CROPS, cropById, stageFor, STAGE_MATURE, STAGE_SEED, STAGE_SPROUT, STAGE_YOUNG } from './crops.js';
import { plotRect } from './garden.js';

export const PANEL_LAYOUT = {
  calendar: { x: PANEL.x + 16, y: PANEL.y + 14, width: PANEL.width - 32, height: 196 },
  tools: { x: PANEL.x + 16, y: PANEL.y + 222, width: PANEL.width - 32, height: 100 },
  seeds: { x: PANEL.x + 16, y: PANEL.y + 334, width: PANEL.width - 32, height: 248 },
  basket: { x: PANEL.x + 16, y: PANEL.y + 594, width: PANEL.width - 32, height: 122 },
};

const SEASON_TINT = ['#67a84e', '#5d9b4a', '#7fa04c', '#a8b8a0'];
const SEASON_ICON = ['❀', '☀', '🍂', '❄'];

/** The rectangle of one tool button inside the tools card. */
export function toolButtonRect(index) {
  const card = PANEL_LAYOUT.tools;
  const width = (card.width - 32) / 3;
  return { x: card.x + 8 + index * (width + 8), y: card.y + 28, width, height: 50 };
}

/** The rectangle of one seed row inside the seed inventory card. */
export function seedRowRect(index) {
  const card = PANEL_LAYOUT.seeds;
  return { x: card.x + 8, y: card.y + 34 + index * 26, width: card.width - 16, height: 24 };
}

/** The small "+" buy button at the right end of a seed row. */
export function buyButtonRect(index) {
  const row = seedRowRect(index);
  return { x: row.x + row.width - 64, y: row.y + 1, width: 60, height: 22 };
}

/** The Sell All button inside the harvest basket card. */
export function sellButtonRect() {
  const card = PANEL_LAYOUT.basket;
  return { x: card.x + card.width - 128, y: card.y + card.height - 40, width: 112, height: 30 };
}

/** The End Day button in the top bar. */
export function endDayRect() {
  return { x: VIEW.width - 150, y: 12, width: 134, height: 40 };
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function card(ctx, rect, title) {
  ctx.fillStyle = PALETTE.cream;
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, rect.x + 14, rect.y + 24);
}

/** Soil colour for a moisture level: pale and dusty when dry, dark and rich when soaked. */
function soilColor(moisture) {
  const t = Math.min(1, Math.max(0, moisture / 100));
  const dry = [160, 113, 79];
  const wet = [110, 74, 48];
  const mix = dry.map((v, i) => Math.round(v + (wet[i] - v) * t));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size * 0.32, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One plant of `crop` at `stage`, centred on (x, y) with `scale` for plot jitter. */
function drawPlant(ctx, crop, stage, x, y, scale) {
  const leaf = crop.leafColor;
  if (stage === STAGE_SEED) {
    ctx.fillStyle = '#e8dcc0';
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * scale, y, 2.6 * scale, 1.8 * scale, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === STAGE_SPROUT) {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 8 * scale);
    ctx.stroke();
    drawLeaf(ctx, x - 3 * scale, y - 8 * scale, 9 * scale, -0.7, leaf);
    drawLeaf(ctx, x + 3 * scale, y - 8 * scale, 9 * scale, 0.7, leaf);
    return;
  }
  const big = stage === STAGE_MATURE;
  const s = scale * (big ? 1.15 : 0.9);
  // Leafy base shared by every crop, denser once mature.
  drawLeaf(ctx, x - 8 * s, y - 4 * s, 15 * s, -0.8, leaf);
  drawLeaf(ctx, x + 8 * s, y - 4 * s, 15 * s, 0.8, leaf);
  drawLeaf(ctx, x, y - 8 * s, 17 * s, 0, leaf);
  if (!big) return;
  // The fruit that names the crop, drawn only when it is ready to pick.
  ctx.fillStyle = crop.color;
  if (crop.id === 'tomato') {
    for (const [dx, dy] of [[-8, -10], [7, -14]]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + dy * s, 4.8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff8a75';
      ctx.beginPath();
      ctx.arc(x + dx * s - 1.4 * s, y + dy * s - 1.4 * s, 1.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f8f3a';
      ctx.beginPath();
      ctx.arc(x + dx * s, y + (dy - 4.4) * s, 1.6 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
    }
  } else if (crop.id === 'carrot') {
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(x + (dx - 3) * s, y - 2 * s);
      ctx.lineTo(x + (dx + 3) * s, y - 2 * s);
      ctx.lineTo(x + dx * s, y + 6 * s);
      ctx.closePath();
      ctx.fill();
    }
  } else if (crop.id === 'radish') {
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y - 2 * s, 4.6 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fdf3f3';
      ctx.beginPath();
      ctx.arc(x + dx * s, y + 0.5 * s, 2.4 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
    }
  } else if (crop.id === 'strawberry') {
    for (const [dx, dy] of [[-8, -6], [0, -10], [8, -6]]) {
      ctx.beginPath();
      ctx.moveTo(x + (dx - 4) * s, y + dy * s);
      ctx.quadraticCurveTo(x + dx * s, y + (dy + 8) * s, x + (dx + 4) * s, y + dy * s);
      ctx.quadraticCurveTo(x + dx * s, y + (dy - 3) * s, x + (dx - 4) * s, y + dy * s);
      ctx.fill();
    }
  } else if (crop.id === 'sunflower') {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 30 * s);
    ctx.stroke();
    ctx.fillStyle = crop.color;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 8 * s, y - 34 * s + Math.sin(a) * 8 * s, 5 * s, 2.6 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath();
    ctx.arc(x, y - 34 * s, 5.4 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'wheat') {
    ctx.strokeStyle = crop.color;
    ctx.lineWidth = 2.4 * s;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * s, y);
      ctx.lineTo(x + dx * s, y - 26 * s);
      ctx.stroke();
      ctx.fillStyle = crop.color;
      for (let g = 0; g < 3; g += 1) {
        ctx.beginPath();
        ctx.ellipse(x + dx * s, y - (20 + g * 4) * s, 2.6 * s, 4 * s, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (crop.id === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(x, y - 6 * s, 13 * s, 9.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c25e14';
    ctx.lineWidth = 1.6 * s;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y - 6 * s, 4 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#5d7a35';
    ctx.fillRect(x - 1.6 * s, y - 18 * s, 3.2 * s, 4.5 * s);
  } else if (crop.id === 'kale') {
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i - 2) * 0.55;
      drawLeaf(ctx, x + Math.cos(a) * 6 * s, y - 6 * s + Math.sin(a) * 3 * s, 15 * s, a + Math.PI / 2, crop.color);
    }
  }
}

/** The three plants of one plot, jittered the same way every frame from its address. */
function drawPlotCrop(ctx, plot, rect, bed, col, row) {
  if (plot.cropId === null) return;
  const crop = cropById(plot.cropId);
  const stage = stageFor(crop, plot.growth);
  const spots = [[0.28, 0.62], [0.55, 0.42], [0.76, 0.66]];
  const jitter = ((bed * 7 + col * 3 + row * 5) % 5) - 2;
  for (const [fx, fy] of spots) {
    drawPlant(ctx, crop, stage, rect.x + rect.width * fx + jitter, rect.y + rect.height * fy, 1.15);
  }
  if (stage === STAGE_MATURE) {
    // A soft golden ring so ready crops read at a glance in a small screenshot.
    ctx.strokeStyle = 'rgba(245,185,33,0.85)';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x + 3, rect.y + 3, rect.width - 6, rect.height - 6, 8);
    ctx.stroke();
  }
}

function drawBed(ctx, garden, bed) {
  const origin = BEDS[bed];
  const x = SCENE.x + origin.x - 12;
  const y = SCENE.y + origin.y - 12;
  const width = BED_COLS * PLOT_SIZE + (BED_COLS - 1) * PLOT_GAP + 24;
  const height = BED_ROWS * PLOT_SIZE + (BED_ROWS - 1) * PLOT_GAP + 24;
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x, y, width, height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let row = 0; row < BED_ROWS; row += 1) {
    for (let col = 0; col < BED_COLS; col += 1) {
      const rect = plotRect(bed, col, row);
      const plot = garden.plot(bed, col, row);
      ctx.fillStyle = soilColor(plot.moisture);
      roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 7);
      ctx.fill();
      // Tilled furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.14)';
      ctx.lineWidth = 2;
      for (let f = 1; f <= 3; f += 1) {
        ctx.beginPath();
        ctx.moveTo(rect.x + 8, rect.y + (rect.height / 4) * f);
        ctx.lineTo(rect.x + rect.width - 8, rect.y + (rect.height / 4) * f);
        ctx.stroke();
      }
      drawPlotCrop(ctx, plot, rect, bed, col, row);
      if (plot.cropId !== null && plot.moisture < 30) {
        // A thirsty crop asks for water with a droplet in the corner.
        ctx.fillStyle = PALETTE.water;
        ctx.beginPath();
        ctx.moveTo(rect.x + rect.width - 12, rect.y + 6);
        ctx.quadraticCurveTo(rect.x + rect.width - 5, rect.y + 16, rect.x + rect.width - 12, rect.y + 20);
        ctx.quadraticCurveTo(rect.x + rect.width - 19, rect.y + 16, rect.x + rect.width - 12, rect.y + 6);
        ctx.fill();
      }
    }
  }
}

function drawWell(ctx) {
  const { x, y } = WELL;
  ctx.fillStyle = '#8d9299';
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a4a52';
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.arc(x, y, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 6);
  ctx.lineTo(x - 30, y - 44);
  ctx.moveTo(x + 30, y - 6);
  ctx.lineTo(x + 30, y - 44);
  ctx.stroke();
  ctx.fillStyle = '#b5522f';
  ctx.beginPath();
  ctx.moveTo(x - 40, y - 42);
  ctx.lineTo(x, y - 62);
  ctx.lineTo(x + 40, y - 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 7, y - 30, 14, 12);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', x, y + 52);
}

function drawScarecrow(ctx) {
  const { x, y } = SCARECROW;
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y + 34);
  ctx.lineTo(x, y - 26);
  ctx.moveTo(x - 26, y - 14);
  ctx.lineTo(x + 26, y - 14);
  ctx.stroke();
  ctx.fillStyle = '#c94f38';
  ctx.fillRect(x - 13, y - 24, 26, 30);
  ctx.fillStyle = '#f2d38a';
  ctx.beginPath();
  ctx.arc(x, y - 34, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e3b341';
  ctx.fillRect(x - 15, y - 42, 30, 5);
  ctx.fillRect(x - 8, y - 50, 16, 9);
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(x - 3.5, y - 35, 1.4, 0, Math.PI * 2);
  ctx.arc(x + 3.5, y - 35, 1.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#3f7fbf';
  roundRect(ctx, -11, -8, 22, 17, 4);
  ctx.fill();
  ctx.fillStyle = '#2f639c';
  ctx.beginPath();
  ctx.moveTo(9, -4);
  ctx.lineTo(24, -12);
  ctx.lineTo(27, -8);
  ctx.lineTo(12, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f639c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-4, -10, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#bcd9f2';
  ctx.fillRect(-8, -3, 6, 9);
  ctx.restore();
}

function drawGardener(ctx, gardener, now) {
  const bob = gardener.moving ? Math.abs(Math.sin(gardener.walkPhase)) * 3 : 0;
  // Shadow at her feet, unscaled.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(gardener.x, gardener.y + 5, 21, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(gardener.x, gardener.y - bob);
  ctx.scale(1.3, 1.3);
  const x = 0;
  const y = 0;
  // Legs.
  ctx.fillStyle = '#5a4632';
  const swing = gardener.moving ? Math.sin(gardener.walkPhase) * 5 : 0;
  ctx.fillRect(x - 8, y - 14, 6, 14 + swing * 0.4);
  ctx.fillRect(x + 2, y - 14, 6, 14 - swing * 0.4);
  // Dress / overalls.
  ctx.fillStyle = '#e07a3f';
  roundRect(ctx, x - 11, y - 34, 22, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(x - 11, y - 20, 22, 9);
  // Arms; the tool arm reaches forward toward the facing side.
  const side = gardener.facing === 'left' ? -1 : 1;
  ctx.strokeStyle = '#f0c297';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 30);
  ctx.lineTo(x - 15, y - 18);
  ctx.moveTo(x + 10, y - 30);
  ctx.lineTo(x + 10 + side * 8, y - 20);
  ctx.stroke();
  // Head and sun hat.
  ctx.fillStyle = '#f0c297';
  ctx.beginPath();
  ctx.arc(x, y - 42, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e3b341';
  ctx.beginPath();
  ctx.ellipse(x, y - 48, 15, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 8, y - 56, 16, 8);
  // The tool in hand.
  const handX = x + 10 + side * 10;
  const handY = y - 20;
  if (gardener.tool === TOOL_WATER) {
    const pouring = now < gardener.pourUntil;
    drawWateringCan(ctx, handX + side * 4, handY, pouring ? side * 0.55 : 0);
    if (pouring) {
      ctx.fillStyle = PALETTE.water;
      for (let i = 0; i < 8; i += 1) {
        const t = ((now * 2.4 + i / 8) % 1);
        ctx.beginPath();
        ctx.arc(handX + side * (26 + t * 18), handY - 8 + t * t * 38, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (gardener.tool === TOOL_PLANT) {
    ctx.fillStyle = '#c9a86a';
    roundRect(ctx, handX - 6, handY - 6, 13, 15, 4);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.ellipse(handX, handY - 7, 6, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (gardener.tool === TOOL_HARVEST) {
    ctx.fillStyle = '#b98a52';
    ctx.beginPath();
    ctx.moveTo(handX - 10, handY - 2);
    ctx.lineTo(handX + 10, handY - 2);
    ctx.lineTo(handX + 7, handY + 11);
    ctx.lineTo(handX - 7, handY + 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6136';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(handX, handY - 2, 9, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#d93a2b';
    ctx.beginPath();
    ctx.arc(handX - 3, handY - 4, 3.4, 0, Math.PI * 2);
    ctx.arc(handX + 4, handY - 4, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawScene(ctx, state) {
  const { garden, gardener, now, hover } = state;
  ctx.fillStyle = SEASON_TINT[garden.seasonIndex];
  ctx.fillRect(SCENE.x, SCENE.y, SCENE.width, SCENE.height);
  // Mow stripes.
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 8; i += 2) ctx.fillRect(SCENE.x + i * 110, SCENE.y, 110, SCENE.height);
  // Stone paths between the beds.
  ctx.fillStyle = PALETTE.path;
  ctx.fillRect(SCENE.x + 24, SCENE.y + 392, SCENE.width - 48, 26);
  ctx.fillRect(SCENE.x + 420, SCENE.y + 96, 26, SCENE.height - 140);
  // Fence.
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 7;
  ctx.strokeRect(SCENE.x + 8, SCENE.y + 8, SCENE.width - 16, SCENE.height - 16);
  ctx.fillStyle = PALETTE.woodDark;
  for (let x = SCENE.x + 30; x < SCENE.x + SCENE.width - 20; x += 52) {
    ctx.fillRect(x, SCENE.y + 2, 8, 18);
    ctx.fillRect(x, SCENE.y + SCENE.height - 20, 8, 18);
  }
  // Flower dots, placed from the garden's seed so they never jump between frames.
  const deco = [42, 118, 205, 318, 402, 515, 620, 733, 96, 260, 470, 680, 790, 160, 560];
  for (let i = 0; i < deco.length; i += 1) {
    const fx = SCENE.x + 24 + (deco[i] * 37) % (SCENE.width - 48);
    const fy = SCENE.y + 24 + (deco[i] * 53) % (SCENE.height - 48);
    ctx.fillStyle = ['#f28bb4', '#f5d76e', '#ffffff'][i % 3];
    ctx.beginPath();
    ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let bed = 0; bed < BEDS.length; bed += 1) drawBed(ctx, garden, bed);
  drawWell(ctx);
  drawScarecrow(ctx);
  if (hover) {
    const rect = plotRect(hover.bed, hover.col, hover.row);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x + 2, rect.y + 2, rect.width - 4, rect.height - 4, 8);
    ctx.stroke();
  }
  drawGardener(ctx, gardener, now);
  if (garden.raining) {
    ctx.strokeStyle = 'rgba(120,180,240,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 60; i += 1) {
      const rx = SCENE.x + ((i * 137 + now * 320) % SCENE.width);
      const ry = SCENE.y + ((i * 89 + now * 520) % SCENE.height);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 13);
      ctx.stroke();
    }
  }
}

function drawTopBar(ctx, state) {
  const { garden, economy, dayProgress } = state;
  ctx.fillStyle = PALETTE.creamDark;
  ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(VIEW.width, 64);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sunhaven Garden', 18, 40);
  ctx.font = 'bold 20px Georgia, serif';
  const seasonLabel = `${SEASON_ICON[garden.seasonIndex]} ${garden.season} · Day ${garden.day} of ${DAYS_PER_SEASON} · Year ${garden.year}`;
  ctx.fillText(seasonLabel, 330, 40);
  // Day progress.
  ctx.fillStyle = '#d8c9a3';
  roundRect(ctx, 330, 48, 320, 8, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 330, 48, Math.max(8, 320 * dayProgress), 8, 4);
  ctx.fill();
  // Coins and weather.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`🪙 ${economy.coins}`, 900, 40);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(garden.raining ? '🌧 Rain today' : '☀ Dry today', 1050, 40);
  const end = endDayRect();
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, end.x, end.y, end.width, end.height, 9);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('End Day 🌙', end.x + end.width / 2, end.y + 27);
}

function drawCalendar(ctx, garden) {
  const rect = PANEL_LAYOUT.calendar;
  card(ctx, rect, '📅 Season Calendar');
  // Four season chips; the current season is filled.
  const chipW = (rect.width - 40) / 4;
  for (let i = 0; i < SEASONS.length; i += 1) {
    const x = rect.x + 12 + i * (chipW + 5);
    ctx.fillStyle = i === garden.seasonIndex ? PALETTE.accent : '#efe3c8';
    roundRect(ctx, x, rect.y + 36, chipW, 40, 8);
    ctx.fill();
    ctx.fillStyle = i === garden.seasonIndex ? '#ffffff' : PALETTE.ink;
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(SEASON_ICON[i], x + chipW / 2, rect.y + 53);
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(SEASONS[i], x + chipW / 2, rect.y + 69);
  }
  // The seven days of the current season.
  const cellW = (rect.width - 40) / DAYS_PER_SEASON;
  for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
    const x = rect.x + 12 + (d - 1) * (cellW + 4);
    ctx.fillStyle = d === garden.day ? PALETTE.leaf : d < garden.day ? '#d9e6c8' : '#efe3c8';
    roundRect(ctx, x, rect.y + 86, cellW, 34, 7);
    ctx.fill();
    ctx.fillStyle = d === garden.day ? '#ffffff' : PALETTE.ink;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cellW / 2, rect.y + 108);
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${garden.season}, Day ${garden.day} of ${DAYS_PER_SEASON} — Year ${garden.year}`, rect.x + 14, rect.y + 142);
  ctx.font = '12.5px system-ui, sans-serif';
  ctx.fillStyle = '#6b543e';
  ctx.fillText('In-season crops grow faster and yield +1.', rect.x + 14, rect.y + 162);
  ctx.fillText('Rain soaks every bed. Dry soil stalls growth.', rect.x + 14, rect.y + 180);
}

const TOOL_LABELS = { [TOOL_PLANT]: '🌱 Plant', [TOOL_WATER]: '💧 Water', [TOOL_HARVEST]: '🧺 Harvest' };

function drawTools(ctx, gardener) {
  const rect = PANEL_LAYOUT.tools;
  card(ctx, rect, 'Tools');
  [TOOL_PLANT, TOOL_WATER, TOOL_HARVEST].forEach((tool, index) => {
    const btn = toolButtonRect(index);
    ctx.fillStyle = gardener.tool === tool ? PALETTE.accent : '#efe3c8';
    roundRect(ctx, btn.x, btn.y, btn.width, btn.height, 9);
    ctx.fill();
    ctx.fillStyle = gardener.tool === tool ? '#ffffff' : PALETTE.ink;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(TOOL_LABELS[tool], btn.x + btn.width / 2, btn.y + 23);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`key ${index + 1}`, btn.x + btn.width / 2, btn.y + 40);
  });
  // Watering-can level, shown under the tools.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Can:', rect.x + 14, rect.y + rect.height - 9);
  for (let i = 0; i < CAN_CAPACITY; i += 1) {
    ctx.fillStyle = i < gardener.canWater ? PALETTE.water : '#d8c9a3';
    ctx.beginPath();
    ctx.arc(rect.x + 52 + i * 16, rect.y + rect.height - 13, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (gardener.canWater === 0) {
    ctx.fillStyle = '#b5522f';
    ctx.fillText('empty — refill at the well (E)', rect.x + 160, rect.y + rect.height - 9);
  }
}

function drawSeedInventory(ctx, state) {
  const { economy, selectedSeed } = state;
  const rect = PANEL_LAYOUT.seeds;
  card(ctx, rect, `Seed Inventory (${economy.seedCount()})`);
  CROPS.forEach((crop, index) => {
    const row = seedRowRect(index);
    const selected = selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#f7e3b0' : 'rgba(255,255,255,0.45)';
    roundRect(ctx, row.x, row.y, row.width, row.height, 6);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // A tiny seed-packet swatch in the crop's colour.
    ctx.fillStyle = crop.color;
    roundRect(ctx, row.x + 6, row.y + 4, 16, 16, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${crop.name}`, row.x + 28, row.y + 16);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#6b543e';
    ctx.fillText(`${crop.growDays}d · ${crop.season}`, row.x + 118, row.y + 16);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${economy.seeds[crop.id]}`, row.x + row.width - 72, row.y + 16);
    const buy = buyButtonRect(index);
    ctx.fillStyle = economy.coins >= crop.seedCost ? PALETTE.leaf : '#cbbd9d';
    roundRect(ctx, buy.x, buy.y, buy.width, buy.height, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Buy ${crop.seedCost}🪙`, buy.x + buy.width / 2, buy.y + 15);
  });
}

function drawBasket(ctx, state) {
  const { economy } = state;
  const rect = PANEL_LAYOUT.basket;
  card(ctx, rect, `Harvest Basket (${economy.harvestCount()})`);
  const stocked = CROPS.filter((crop) => economy.harvest[crop.id] > 0);
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  if (stocked.length === 0) {
    ctx.fillStyle = '#6b543e';
    ctx.fillText('Empty — harvest a ripe crop (gold ring).', rect.x + 14, rect.y + 52);
  } else {
    stocked.slice(0, 2).forEach((crop, i) => {
      const y = rect.y + 50 + i * 20;
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(rect.x + 20, y - 4, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText(`${crop.name} ×${economy.harvest[crop.id]}`, rect.x + 32, y);
      ctx.textAlign = 'right';
      ctx.fillText(`${economy.harvest[crop.id] * crop.sellPrice}🪙`, rect.x + rect.width - 14, y);
      ctx.textAlign = 'left';
    });
    if (stocked.length > 2) {
      ctx.fillStyle = '#6b543e';
      const more = stocked.length - 2;
      ctx.fillText(`…and ${more} more kind${more === 1 ? '' : 's'}`, rect.x + 32, rect.y + 90);
    }
  }
  const sell = sellButtonRect();
  ctx.fillStyle = economy.basketValue() > 0 ? PALETTE.accent : '#cbbd9d';
  roundRect(ctx, sell.x, sell.y, sell.width, sell.height, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Sell ${economy.basketValue()}🪙`, sell.x + sell.width / 2, sell.y + 20);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Earned so far: ${economy.earnedTotal}🪙`, rect.x + 14, rect.y + rect.height - 18);
}

function drawPanel(ctx, state) {
  ctx.fillStyle = '#3c5a34';
  ctx.fillRect(PANEL.x, PANEL.y, PANEL.width, PANEL.height);
  drawCalendar(ctx, state.garden);
  drawTools(ctx, state.gardener);
  drawSeedInventory(ctx, state);
  drawBasket(ctx, state);
  ctx.fillStyle = '#e9f2dd';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD/arrows walk · click a plot to use the tool · E refills the can', PANEL.x + 16, VIEW.height - 7);
}

function drawToast(ctx, state) {
  if (!state.toast) return;
  ctx.fillStyle = 'rgba(40,30,18,0.88)';
  const width = 460;
  roundRect(ctx, (SCENE.width - width) / 2, SCENE.y + 16, width, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, SCENE.width / 2, SCENE.y + 41);
}

/** Draw one whole frame from the game state. */
export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawScene(ctx, state);
  drawPanel(ctx, state);
  drawTopBar(ctx, state);
  drawToast(ctx, state);
}
