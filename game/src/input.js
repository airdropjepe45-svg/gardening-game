// Keyboard and mouse: walking keys held down, tool and seed shortcuts, and clicks
// on plots and panel buttons. Input only records what the player asked for; the
// main loop turns those requests into garden actions so the rules live in one place.

import { CROPS } from './crops.js';
import { TOOLS } from './config.js';
import { plotAt } from './garden.js';
import { buyButtonRect, endDayRect, seedRowRect, sellButtonRect, toolButtonRect } from './render.js';

function inside(x, y, rect) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

export class Input {
  constructor(canvas, view) {
    this.keys = new Set();
    this.clicks = [];
    this.hover = null;
    this.view = view;
    window.addEventListener('keydown', (event) => {
      this.keys.add(event.key.toLowerCase());
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(event.key.toLowerCase())) {
        event.preventDefault();
      }
    });
    window.addEventListener('keyup', (event) => this.keys.delete(event.key.toLowerCase()));
    canvas.addEventListener('mousemove', (event) => {
      const point = this.toView(event);
      this.hover = plotAt(point.x, point.y);
    });
    canvas.addEventListener('click', (event) => {
      const point = this.toView(event);
      this.clicks.push(this.classify(point.x, point.y));
    });
  }

  /** Convert a mouse event into logical canvas coordinates. */
  toView(event) {
    const rect = event.target.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.view.width,
      y: ((event.clientY - rect.top) / rect.height) * this.view.height,
    };
  }

  /** What a click at (x, y) means: a plot, a button, or nothing. */
  classify(x, y) {
    if (inside(x, y, endDayRect())) return { kind: 'end-day' };
    for (let i = 0; i < TOOLS.length; i += 1) {
      if (inside(x, y, toolButtonRect(i))) return { kind: 'tool', tool: TOOLS[i] };
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(x, y, buyButtonRect(i))) return { kind: 'buy', cropId: CROPS[i].id };
      if (inside(x, y, seedRowRect(i))) return { kind: 'seed', cropId: CROPS[i].id };
    }
    if (inside(x, y, sellButtonRect())) return { kind: 'sell' };
    const plot = plotAt(x, y);
    if (plot) return { kind: 'plot', ...plot };
    return { kind: 'none' };
  }

  /** The walking direction from the keys currently held: {dx, dy} in -1..1. */
  walkDirection() {
    const k = this.keys;
    return {
      dx: (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0),
      dy: (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0),
    };
  }

  /** A tool picked by number key this frame, or null. Consumes the key press. */
  toolKey() {
    for (let i = 0; i < TOOLS.length; i += 1) {
      if (this.keys.has(String(i + 1))) {
        this.keys.delete(String(i + 1));
        return TOOLS[i];
      }
    }
    return null;
  }

  /** Whether the refill key (E) is down this frame. Consumes the key press. */
  refillKey() {
    if (!this.keys.has('e')) return false;
    this.keys.delete('e');
    return true;
  }

  /** Whether the end-day key (Enter) is down this frame. Consumes the key press. */
  endDayKey() {
    if (!this.keys.has('enter')) return false;
    this.keys.delete('enter');
    return true;
  }

  /** Take the queued clicks, oldest first, and clear the queue. */
  takeClicks() {
    const taken = this.clicks;
    this.clicks = [];
    return taken;
  }
}
