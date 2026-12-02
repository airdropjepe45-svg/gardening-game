// Sunhaven Garden's fixed numbers: the canvas, the garden layout, the day clock and
// the four seasons. Everything tunable lives here so the other files stay about rules.

// The logical canvas the whole game is drawn on; the page scales it to the window.
export const VIEW = { width: 1280, height: 800 };

// The garden scene occupies the left of the canvas; the panel column sits on the right.
export const SCENE = { x: 0, y: 64, width: 856, height: 736 };
export const PANEL = { x: 856, y: 64, width: 424, height: 736 };

// Three raised beds, each a 4 by 3 grid of plots. Plot coordinates are in scene pixels.
export const BED_COLS = 4;
export const BED_ROWS = 3;
export const PLOT_SIZE = 78;
export const PLOT_GAP = 8;
export const BEDS = [
  { x: 40, y: 110 },
  { x: 40, y: 420 },
  { x: 456, y: 110 },
];
// The fourth corner holds the well and the scarecrow instead of a bed.
export const WELL = { x: 640, y: 556, radius: 58 };
export const SCARECROW = { x: 500, y: 540 };

// One in-game day lasts this many real seconds; the player may also end it early.
export const DAY_SECONDS = 110;
export const DAYS_PER_SEASON = 7;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

// Soil moisture runs 0 (bone dry) to 100 (soaked). A crop grows overnight only when
// its plot holds at least MOISTURE_TO_GROW, and every plot dries by DRY_PER_DAY a day.
export const MOISTURE_TO_GROW = 30;
export const DRY_PER_DAY = 38;
export const RAIN_CHANCE = 0.22;

// The watering can holds this many plot-waterings before it must be refilled at the well.
export const CAN_CAPACITY = 6;

// The gardener walks at this many scene pixels a second.
export const WALK_SPEED = 240;

// The tools on the toolbar, in order. Keys 1-3 pick them too.
export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';
export const TOOLS = [TOOL_PLANT, TOOL_WATER, TOOL_HARVEST];

// The game's own palette: warm cream panels over deep grass green and rich soil.
export const PALETTE = {
  grass: '#5d9b4a',
  grassDark: '#4c8740',
  path: '#d9c39a',
  soilDry: '#a0714f',
  soilWet: '#6e4a30',
  soilEdge: '#8a5a3b',
  wood: '#9c6b43',
  woodDark: '#7c5233',
  cream: '#fdf6e3',
  creamDark: '#f3e5c3',
  ink: '#3d2c1e',
  accent: '#e07a3f',
  leaf: '#3f8f3a',
  leafLight: '#6fbf5a',
  water: '#4aa3df',
};
