// The staged scenes behind ?shot=cover|planting|harvest|calendar. Each one builds a
// real game state through the garden's own rules — seeds planted, plots watered,
// nights passed with advanceDay — then poses the gardener mid-action, so the frame
// is exactly what that moment of play looks like and the same seed repeats it.

import { TOOL_HARVEST, TOOL_PLANT, TOOL_WATER } from './config.js';
import { cropById } from './crops.js';
import { plotRect } from './garden.js';

/** Plant a whole bed with one crop and water every plot. */
function fillBed(garden, bed, cropId) {
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      garden.plant(bed, col, row, cropId);
      garden.water(bed, col, row);
    }
  }
}

/** Water every plot in the garden, as a diligent player would before nightfall. */
function waterAll(garden) {
  for (let bed = 0; bed < 3; bed += 1) {
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 4; col += 1) garden.water(bed, col, row);
    }
  }
}

/** Pass `nights` nights, watering before each so everything keeps growing. */
function passNights(garden, nights) {
  for (let i = 0; i < nights; i += 1) {
    waterAll(garden);
    garden.advanceDay();
  }
}

/** Stand the gardener beside a plot, facing it, tool in hand. */
function poseAt(gardener, bed, col, row, tool) {
  const rect = plotRect(bed, col, row);
  gardener.standAt(rect.x + rect.width / 2, rect.y + rect.height + 26, rect.x + rect.width / 2, rect.y);
  gardener.tool = tool;
}

/**
 * The cover scene: high summer, every bed at a different growth stage, the gardener
 * mid-pour with the watering can over a thirsty tomato row, and a basket with the
 * morning's radishes in it.
 */
function stageCover(state) {
  const { garden, economy, gardener } = state;
  garden.seasonIndex = 1; // Summer
  garden.day = 5;
  fillBed(garden, 0, 'tomato');
  passNights(garden, 1);
  fillBed(garden, 2, 'sunflower');
  passNights(garden, 1);
  fillBed(garden, 1, 'carrot');
  passNights(garden, 1);
  // A fresh row of strawberry seeds in the tomato bed's last row for the seed stage.
  for (let col = 0; col < 4; col += 1) {
    const plot = garden.plot(0, col, 2);
    plot.cropId = 'strawberry';
    plot.growth = 0;
    plot.moisture = 100;
  }
  garden.day = 5;
  garden.seasonIndex = 1;
  garden.raining = false;
  economy.coins = 184;
  economy.seeds.tomato = 5;
  economy.seeds.carrot = 7;
  economy.seeds.strawberry = 4;
  economy.seeds.pumpkin = 2;
  economy.seeds.wheat = 6;
  economy.seeds.radish = 3;
  economy.harvest.radish = 6;
  economy.harvest.carrot = 4;
  economy.harvest.tomato = 3;
  economy.earnedTotal = 96;
  state.selectedSeed = 'tomato';
  poseAt(gardener, 0, 1, 2, TOOL_WATER);
  gardener.canWater = 4;
  gardener.pourUntil = state.now + 10;
  const thirsty = garden.plot(0, 1, 0);
  thirsty.moisture = 18;
  state.dayProgress = 0.45;
  state.toast = 'Summer Day 5 — the tomatoes are thirsty!';
}

/** Spring planting: fresh beds, the seed pouch in hand, first sprouts up. */
function stagePlanting(state) {
  const { garden, economy, gardener } = state;
  garden.seasonIndex = 0; // Spring
  garden.day = 2;
  fillBed(garden, 0, 'radish');
  passNights(garden, 1);
  fillBed(garden, 2, 'carrot');
  garden.day = 2;
  garden.seasonIndex = 0;
  garden.raining = false;
  economy.coins = 52;
  economy.seeds.radish = 2;
  economy.seeds.carrot = 3;
  economy.seeds.tomato = 3;
  economy.seeds.wheat = 4;
  state.selectedSeed = 'carrot';
  poseAt(gardener, 2, 2, 1, TOOL_PLANT);
  state.dayProgress = 0.3;
  state.toast = 'Spring Day 2 — sow the carrots while the soil is warm';
}

/** Autumn harvest: pumpkins and wheat ripe, basket in hand, coins climbing. */
function stageHarvest(state) {
  const { garden, economy, gardener } = state;
  garden.seasonIndex = 2; // Autumn
  garden.day = 6;
  fillBed(garden, 0, 'pumpkin');
  fillBed(garden, 2, 'wheat');
  passNights(garden, 4);
  fillBed(garden, 1, 'kale');
  passNights(garden, 1);
  garden.day = 6;
  garden.seasonIndex = 2;
  garden.raining = false;
  economy.coins = 267;
  economy.harvest.pumpkin = 3;
  economy.harvest.wheat = 8;
  economy.harvest.tomato = 5;
  economy.harvest.sunflower = 2;
  economy.seeds.kale = 5;
  economy.seeds.wheat = 2;
  economy.earnedTotal = 312;
  state.selectedSeed = 'kale';
  poseAt(gardener, 0, 2, 2, TOOL_HARVEST);
  state.dayProgress = 0.62;
  state.toast = 'Autumn Day 6 — pumpkins ready! Harvest before frost';
}

/** Winter: frost kale under a pale sky, the calendar near the year's end. */
function stageCalendar(state) {
  const { garden, economy, gardener } = state;
  garden.seasonIndex = 3; // Winter
  garden.day = 3;
  fillBed(garden, 0, 'kale');
  fillBed(garden, 2, 'kale');
  passNights(garden, 3);
  fillBed(garden, 1, 'radish');
  garden.day = 3;
  garden.seasonIndex = 3;
  garden.raining = false;
  economy.coins = 391;
  economy.harvest.kale = 4;
  economy.harvest.pumpkin = 2;
  economy.seeds.radish = 8;
  economy.seeds.carrot = 6;
  economy.seeds.tomato = 4;
  economy.earnedTotal = 540;
  state.selectedSeed = 'radish';
  poseAt(gardener, 0, 1, 2, TOOL_WATER);
  gardener.canWater = 5;
  gardener.pourUntil = state.now + 10;
  state.dayProgress = 0.25;
  state.toast = 'Winter Day 3 — frost kale thrives, plan spring seeds';
}

const STAGERS = {
  cover: stageCover,
  planting: stagePlanting,
  harvest: stageHarvest,
  calendar: stageCalendar,
};

/** Stage the named screenshot scene on a fresh state; unknown names fall back to cover. */
export function stageShot(name, state) {
  const stager = STAGERS[name] ?? stageCover;
  stager(state);
  return state;
}

/** The crop the cover scene leaves selected, for the seed panel highlight. */
export function shotSeed(name) {
  return cropById(name === 'planting' ? 'carrot' : name === 'calendar' ? 'radish' : 'tomato').id;
}
