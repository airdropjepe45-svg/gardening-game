// The gardener's purse and stores: coins, the seed packets on hand, and the
// harvested produce waiting in the basket. Buying seeds and selling the harvest
// both go through here so the panel numbers can never drift from the rules.

import { CROPS, cropById } from './crops.js';

export class Economy {
  constructor() {
    this.coins = 60;
    this.earnedTotal = 0;
    this.seeds = {};
    this.harvest = {};
    for (const crop of CROPS) {
      this.seeds[crop.id] = 0;
      this.harvest[crop.id] = 0;
    }
    // A starting handful so the first day can be planted without a shop trip.
    this.seeds.radish = 6;
    this.seeds.carrot = 4;
    this.seeds.tomato = 3;
  }

  /** Buy one seed packet of `cropId`; returns true when the coins covered it. */
  buySeed(cropId) {
    const crop = cropById(cropId);
    if (!crop || this.coins < crop.seedCost) return false;
    this.coins -= crop.seedCost;
    this.seeds[cropId] += 1;
    return true;
  }

  /** Spend one seed of `cropId` to plant it; returns false when none are left. */
  takeSeed(cropId) {
    if (this.seeds[cropId] <= 0) return false;
    this.seeds[cropId] -= 1;
    return true;
  }

  /** Put `count` harvested pieces of `cropId` into the basket. */
  addHarvest(cropId, count) {
    this.harvest[cropId] += count;
  }

  /** The coin value of everything in the basket right now. */
  basketValue() {
    let total = 0;
    for (const crop of CROPS) total += this.harvest[crop.id] * crop.sellPrice;
    return total;
  }

  /** Sell the whole basket; returns the coins gained (0 when it was empty). */
  sellBasket() {
    const gained = this.basketValue();
    if (gained === 0) return 0;
    for (const crop of CROPS) this.harvest[crop.id] = 0;
    this.coins += gained;
    this.earnedTotal += gained;
    return gained;
  }

  /** How many seeds of every kind are on hand, for the panel header. */
  seedCount() {
    return CROPS.reduce((sum, crop) => sum + this.seeds[crop.id], 0);
  }

  /** How many harvested pieces are in the basket, for the panel header. */
  harvestCount() {
    return CROPS.reduce((sum, crop) => sum + this.harvest[crop.id], 0);
  }
}
