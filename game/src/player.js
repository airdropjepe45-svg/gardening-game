// The gardener: where she stands in the scene, which way she faces, the tool in
// her hand and how much water the can still holds. Movement is plain walking with
// the scene's edges as walls; the render file draws her from this state.

import { CAN_CAPACITY, SCENE, TOOL_WATER, WALK_SPEED, WELL } from './config.js';

export class Gardener {
  constructor() {
    this.x = SCENE.x + 430;
    this.y = SCENE.y + 430;
    this.facing = 'down'; // 'up' | 'down' | 'left' | 'right'
    this.tool = TOOL_WATER;
    this.canWater = CAN_CAPACITY;
    this.walkPhase = 0;   // advances while walking, drives the bob and leg swing
    this.moving = false;
    this.pourUntil = 0;   // scene time until which the watering droplets show
  }

  /** Walk by a direction vector for `dt` seconds, staying inside the scene. */
  walk(dx, dy, dt) {
    this.moving = dx !== 0 || dy !== 0;
    if (!this.moving) return;
    const length = Math.hypot(dx, dy);
    this.x += (dx / length) * WALK_SPEED * dt;
    this.y += (dy / length) * WALK_SPEED * dt;
    this.x = Math.min(SCENE.x + SCENE.width - 30, Math.max(SCENE.x + 30, this.x));
    this.y = Math.min(SCENE.y + SCENE.height - 24, Math.max(SCENE.y + 40, this.y));
    this.walkPhase += dt * 9;
    if (Math.abs(dx) > Math.abs(dy)) this.facing = dx > 0 ? 'right' : 'left';
    else this.facing = dy > 0 ? 'down' : 'up';
  }

  /** Stand at a point and face another, used when a click sends her to a plot. */
  standAt(x, y, faceX, faceY) {
    this.x = x;
    this.y = y;
    const dx = faceX - x;
    const dy = faceY - y;
    if (Math.abs(dx) > Math.abs(dy)) this.facing = dx > 0 ? 'right' : 'left';
    else this.facing = dy > 0 ? 'down' : 'up';
  }

  /** Whether she is close enough to the well to refill the can. */
  nearWell() {
    return Math.hypot(this.x - WELL.x, this.y - WELL.y) < WELL.radius + 46;
  }

  /** Refill the watering can at the well; returns true when it gained water. */
  refillCan() {
    if (this.canWater >= CAN_CAPACITY) return false;
    this.canWater = CAN_CAPACITY;
    return true;
  }

  /** Spend one watering from the can; returns false when it is empty. */
  spendWater(now) {
    if (this.canWater <= 0) return false;
    this.canWater -= 1;
    this.pourUntil = now + 0.9;
    return true;
  }
}
