// The crop catalogue: every plant Sunhaven grows, what its seed costs, what the
// harvest sells for, how many watered days it needs, and the season it loves.
// A crop planted in its favourite season grows one stage faster and yields a bonus
// piece at harvest, which is the choice the calendar asks the player to make.

export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_YOUNG = 2;
export const STAGE_MATURE = 3;
export const STAGE_NAMES = ['Seed', 'Sprout', 'Young plant', 'Ready to harvest'];

export const CROPS = [
  {
    id: 'radish', name: 'Radish', seedCost: 4, sellPrice: 9, growDays: 2,
    season: 'Spring', color: '#e2543e', leafColor: '#4da34a',
    blurb: 'Fast and forgiving. The spring opener.',
  },
  {
    id: 'carrot', name: 'Carrot', seedCost: 6, sellPrice: 15, growDays: 3,
    season: 'Spring', color: '#f08c2e', leafColor: '#57a83e',
    blurb: 'Steady spring money, three days a crop.',
  },
  {
    id: 'tomato', name: 'Tomato', seedCost: 10, sellPrice: 28, growDays: 4,
    season: 'Summer', color: '#d93a2b', leafColor: '#3f8f3a',
    blurb: 'The summer star: slow, thirsty, worth it.',
  },
  {
    id: 'strawberry', name: 'Strawberry', seedCost: 12, sellPrice: 34, growDays: 5,
    season: 'Summer', color: '#e83e6b', leafColor: '#4da34a',
    blurb: 'Five days of patience for a sweet payout.',
  },
  {
    id: 'sunflower', name: 'Sunflower', seedCost: 9, sellPrice: 24, growDays: 4,
    season: 'Summer', color: '#f5b921', leafColor: '#5da244',
    blurb: 'Tall, bright, and the bees approve.',
  },
  {
    id: 'wheat', name: 'Wheat', seedCost: 5, sellPrice: 13, growDays: 3,
    season: 'Autumn', color: '#e3b341', leafColor: '#c9a13b',
    blurb: 'Golden rows for the autumn table.',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', seedCost: 16, sellPrice: 48, growDays: 6,
    season: 'Autumn', color: '#e8741e', leafColor: '#4c8740',
    blurb: 'Six days, one enormous orange reward.',
  },
  {
    id: 'kale', name: 'Frost Kale', seedCost: 8, sellPrice: 22, growDays: 4,
    season: 'Winter', color: '#7fb069', leafColor: '#5b8e4e',
    blurb: 'The only crop that laughs at frost.',
  },
];

const BY_ID = new Map(CROPS.map((crop) => [crop.id, crop]));

/** The catalogue entry for a crop id, or undefined for an unknown id. */
export function cropById(id) {
  return BY_ID.get(id);
}

/**
 * The growth stage a crop shows after `growth` watered days of progress toward its
 * `growDays`: seed at planting, sprout a third of the way, young at two thirds,
 * and mature (harvestable) once it reaches its full grow time.
 */
export function stageFor(crop, growth) {
  if (growth >= crop.growDays) return STAGE_MATURE;
  if (growth >= crop.growDays * (2 / 3)) return STAGE_YOUNG;
  if (growth >= crop.growDays * (1 / 3)) return STAGE_SPROUT;
  return STAGE_SEED;
}

/** Whether `crop` is in its favourite season, for the growth and yield bonus. */
export function inSeason(crop, seasonName) {
  return crop.season === seasonName;
}
