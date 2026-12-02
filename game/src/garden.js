// The garden itself: the beds and their plots, the soil moisture each plot carries
// from day to day, the weather, and the calendar of days, seasons and years.
// Planting, watering and harvesting are actions on a plot; advanceDay is the one
// place where a night passes and everything grows, dries or soaks.

import {
  BED_COLS, BED_ROWS, BEDS, DAYS_PER_SEASON, DRY_PER_DAY, MOISTURE_TO_GROW,
  PLOT_GAP, PLOT_SIZE, RAIN_CHANCE, SCENE, SEASONS,
} from './config.js';
import { cropById, inSeason, stageFor, STAGE_MATURE } from './crops.js';
import { createRandom } from './random.js';

/** The pixel rectangle of one plot, from its bed index and its column and row. */
export function plotRect(bed, col, row) {
  const origin = BEDS[bed];
  return {
    x: SCENE.x + origin.x + col * (PLOT_SIZE + PLOT_GAP),
    y: SCENE.y + origin.y + row * (PLOT_SIZE + PLOT_GAP),
    width: PLOT_SIZE,
    height: PLOT_SIZE,
  };
}

/** The plot under a scene point, as {bed, col, row}, or null when the point is on grass. */
export function plotAt(x, y) {
  for (let bed = 0; bed < BEDS.length; bed += 1) {
    for (let row = 0; row < BED_ROWS; row += 1) {
      for (let col = 0; col < BED_COLS; col += 1) {
        const rect = plotRect(bed, col, row);
        if (x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height) {
          return { bed, col, row };
        }
      }
    }
  }
  return null;
}

function emptyPlot() {
  return { cropId: null, growth: 0, moisture: 25 };
}

export class Garden {
  constructor(seed) {
    this.random = createRandom(seed);
    this.plots = BEDS.map(() =>
      Array.from({ length: BED_ROWS }, () => Array.from({ length: BED_COLS }, emptyPlot)));
    this.day = 1;          // day within the season, 1..DAYS_PER_SEASON
    this.seasonIndex = 0;  // index into SEASONS
    this.year = 1;
    this.raining = false;
    this.totalHarvested = 0;
  }

  get season() {
    return SEASONS[this.seasonIndex];
  }

  plot(bed, col, row) {
    return this.plots[bed][row][col];
  }

  /** Plant `cropId` on an empty plot. Returns true when the seed went in. */
  plant(bed, col, row, cropId) {
    const plot = this.plot(bed, col, row);
    if (plot.cropId !== null) return false;
    plot.cropId = cropId;
    plot.growth = 0;
    return true;
  }

  /** Water one plot back to soaked. Returns true when it was not already soaked. */
  water(bed, col, row) {
    const plot = this.plot(bed, col, row);
    if (plot.moisture >= 100) return false;
    plot.moisture = 100;
    return true;
  }

  /**
   * Harvest a mature plot: clears it and returns {cropId, count}, the count boosted
   * by one piece when the crop is in its favourite season. Null when not ready.
   */
  harvest(bed, col, row) {
    const plot = this.plot(bed, col, row);
    if (plot.cropId === null) return null;
    const crop = cropById(plot.cropId);
    if (stageFor(crop, plot.growth) !== STAGE_MATURE) return null;
    const count = inSeason(crop, this.season) ? 2 : 1;
    const result = { cropId: plot.cropId, count };
    plot.cropId = null;
    plot.growth = 0;
    this.totalHarvested += count;
    return result;
  }

  /**
   * Let a night pass: watered crops grow (faster in their favourite season), every
   * plot dries, rain soaks the whole garden, and the calendar moves one day on.
   * Returns a small report {grew, ripened, rained, newSeason} for the day-end toast.
   */
  advanceDay() {
    let grew = 0;
    let ripened = 0;
    for (const bed of this.plots) {
      for (const row of bed) {
        for (const plot of row) {
          if (plot.cropId !== null) {
            const crop = cropById(plot.cropId);
            const wasMature = stageFor(crop, plot.growth) === STAGE_MATURE;
            if (plot.moisture >= MOISTURE_TO_GROW && !wasMature) {
              plot.growth += inSeason(crop, this.season) ? 1.5 : 1;
              grew += 1;
              if (stageFor(crop, plot.growth) === STAGE_MATURE) ripened += 1;
            }
          }
          plot.moisture = Math.max(0, plot.moisture - DRY_PER_DAY);
        }
      }
    }
    this.raining = this.random() < RAIN_CHANCE;
    if (this.raining) {
      for (const bed of this.plots) {
        for (const row of bed) {
          for (const plot of row) plot.moisture = 100;
        }
      }
    }
    this.day += 1;
    let newSeason = false;
    if (this.day > DAYS_PER_SEASON) {
      this.day = 1;
      this.seasonIndex += 1;
      newSeason = true;
      if (this.seasonIndex >= SEASONS.length) {
        this.seasonIndex = 0;
        this.year += 1;
      }
    }
    return { grew, ripened, rained: this.raining, newSeason };
  }

  /** How many plots currently hold a harvest-ready crop. */
  ripeCount() {
    let count = 0;
    for (const bed of this.plots) {
      for (const row of bed) {
        for (const plot of row) {
          if (plot.cropId !== null && stageFor(cropById(plot.cropId), plot.growth) === STAGE_MATURE) count += 1;
        }
      }
    }
    return count;
  }
}
