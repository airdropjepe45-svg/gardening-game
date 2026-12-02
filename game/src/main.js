// Sunhaven Garden's front door: builds the game state, runs the day clock and the
// frame loop, and turns input into garden actions — plant, water, harvest, buy,
// sell, refill and end the day. With ?shot=<name> in the address it stages a
// screenshot scene instead and draws it once, still and repeatable.

import { DAY_SECONDS, TOOL_HARVEST, TOOL_PLANT, TOOL_WATER, VIEW } from './config.js';
import { cropById, stageFor, STAGE_MATURE } from './crops.js';
import { Economy } from './economy.js';
import { Garden, plotRect } from './garden.js';
import { Input } from './input.js';
import { Gardener } from './player.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 7) || 7;

const state = {
  garden: new Garden(seed),
  economy: new Economy(),
  gardener: new Gardener(),
  selectedSeed: 'radish',
  dayProgress: 0,
  now: 0,
  hover: null,
  toast: null,
  toastUntil: 0,
};

function say(text) {
  state.toast = text;
  state.toastUntil = state.now + 3.2;
  const status = document.getElementById('status');
  if (status) status.textContent = text;
}

/** Use the current tool on one plot, walking the gardener to its edge first. */
function useToolOnPlot(bed, col, row) {
  const { garden, economy, gardener } = state;
  const rect = plotRect(bed, col, row);
  gardener.standAt(rect.x + rect.width / 2, rect.y + rect.height + 24, rect.x + rect.width / 2, rect.y);
  const plot = garden.plot(bed, col, row);
  if (gardener.tool === TOOL_PLANT) {
    if (plot.cropId !== null) {
      say('That plot is already growing something.');
      return;
    }
    if (!economy.takeSeed(state.selectedSeed)) {
      say(`No ${cropById(state.selectedSeed).name} seeds left — buy more in the panel.`);
      return;
    }
    garden.plant(bed, col, row, state.selectedSeed);
    say(`Planted ${cropById(state.selectedSeed).name}. Water it to start growing.`);
  } else if (gardener.tool === TOOL_WATER) {
    if (plot.moisture >= 100) {
      say('Already soaked.');
      return;
    }
    if (!gardener.spendWater(state.now)) {
      say('The can is empty — stand by the well and press E.');
      return;
    }
    garden.water(bed, col, row);
    say('Watered. Moist soil grows tonight.');
  } else if (gardener.tool === TOOL_HARVEST) {
    const picked = garden.harvest(bed, col, row);
    if (picked === null) {
      say(plot.cropId === null ? 'Nothing planted there.' : 'Not ripe yet — the gold ring marks ready crops.');
      return;
    }
    economy.addHarvest(picked.cropId, picked.count);
    say(`Harvested ${picked.count} × ${cropById(picked.cropId).name} into the basket.`);
  }
}

/** End the day now: night falls, the garden grows, and the calendar turns. */
function endDay() {
  const report = state.garden.advanceDay();
  state.dayProgress = 0;
  const { garden } = state;
  const bits = [`${garden.season} Day ${garden.day} dawns.`];
  if (report.ripened > 0) bits.push(`${report.ripened} crop(s) ripe!`);
  if (report.rained) bits.push('Rain soaked every bed.');
  if (report.newSeason) bits.push(`A new season: ${garden.season}.`);
  say(bits.join(' '));
}

/** Apply one classified click from input.js. */
function applyClick(click) {
  const { economy, gardener } = state;
  if (click.kind === 'plot') useToolOnPlot(click.bed, click.col, click.row);
  else if (click.kind === 'tool') gardener.tool = click.tool;
  else if (click.kind === 'seed') {
    state.selectedSeed = click.cropId;
    gardener.tool = TOOL_PLANT;
  } else if (click.kind === 'buy') {
    if (economy.buySeed(click.cropId)) say(`Bought a ${cropById(click.cropId).name} seed.`);
    else say('Not enough coins for that seed.');
  } else if (click.kind === 'sell') {
    const gained = economy.sellBasket();
    say(gained > 0 ? `Sold the basket for ${gained} coins.` : 'The basket is empty.');
  } else if (click.kind === 'end-day') endDay();
}

const shotName = params.get('shot');
if (shotName !== null) {
  // Screenshot mode: stage the scene and draw it once, frozen and repeatable.
  state.now = 12;
  stageShot(shotName, state);
  drawGame(ctx, state);
} else {
  const input = new Input(canvas, VIEW);
  let last = performance.now();
  say('Welcome to Sunhaven! Plant, water, and mind the calendar.');
  function frame(nowMs) {
    const dt = Math.min(0.05, (nowMs - last) / 1000);
    last = nowMs;
    state.now += dt;
    const direction = input.walkDirection();
    state.gardener.walk(direction.dx, direction.dy, dt);
    const pickedTool = input.toolKey();
    if (pickedTool) state.gardener.tool = pickedTool;
    if (input.refillKey()) {
      if (state.gardener.nearWell() && state.gardener.refillCan()) say('Watering can refilled at the well.');
      else if (!state.gardener.nearWell()) say('Stand by the well to refill the can.');
    }
    if (input.endDayKey()) endDay();
    for (const click of input.takeClicks()) applyClick(click);
    state.hover = input.hover;
    state.dayProgress += dt / DAY_SECONDS;
    if (state.dayProgress >= 1) endDay();
    if (state.toast !== null && state.now > state.toastUntil) state.toast = null;
    drawGame(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
