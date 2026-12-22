// Stickers fall, bounce once, and rest. The shelf is where the finger let go,
// so a sticker lands on the picture instead of sliding to the bottom of the page.

import Matter from 'matter-js';
import { createWorld } from '../../kit/physics.js';

const { Body } = Matter;

function now() {
  return globalThis.performance?.now?.() ?? Date.now();
}

/**
 * A short-lived world. It exists only while at least one sticker is in the air,
 * then it is thrown away so an idle coloring page does no physics work.
 */
export function createTable() {
  let world = null;
  const drops = [];

  function ensure() {
    if (world) return;
    world = createWorld({ width: 1000, height: 750, gravity: 1.05, floor: false });
  }

  return {
    get busy() {
      return drops.length > 0;
    },
    /**
     * `x`, `y` are the picture point the sticker should rest on.
     * `vx` / `vy` are pixels per second from the drag, clamped so it cannot
     * fly off the little shelf.
     */
    drop({ x, y, angle = 0, vx = 0, vy = 0 } = {}) {
      ensure();
      const half = 32;
      const shelf = world.addWall(x, y + half + 10, 280, 20);
      const left = world.addWall(x - 130, y - 20, 24, 160);
      const right = world.addWall(x + 130, y - 20, 24, 160);
      const body = world.addBlock(x, y - 72, 64, 64, {
        restitution: 0.42,
        friction: 0.72,
        frictionAir: 0.025,
        density: 0.004,
        angle,
        chamfer: { radius: 6 },
      });
      // Matter's velocity is pixels per step, not per second.
      const sx = Math.max(-6, Math.min(6, vx / 60));
      const sy = Math.max(1.1, Math.min(7, vy / 60));
      Body.setVelocity(body, { x: sx, y: sy });
      Body.setAngularVelocity(body, Math.max(-0.02, Math.min(0.02, angle * 0.05)));
      const drop = { body, shelf, left, right, x, y, born: now() };
      drops.push(drop);
      return drop;
    },
    sample(drop) {
      if (!drop?.body) return { x: 0, y: 0, angle: 0, lift: 0, resting: true };
      const place = world.place(drop.body);
      const speed = Math.hypot(drop.body.velocity?.x || 0, drop.body.velocity?.y || 0);
      const age = now() - drop.born;
      const lift = drop.y - place.y;
      const resting = Boolean(drop.body.isSleeping)
        || (age > 280 && speed < 0.35 && Math.abs(lift) < 18)
        || age > 1600;
      return { x: place.x, y: place.y, angle: place.angle, lift, speed, resting };
    },
    step(ms) {
      if (!world || !drops.length) return 0;
      return world.step(ms);
    },
    remove(drop) {
      if (!world || !drop) return;
      world.remove(drop.body);
      world.remove(drop.shelf);
      world.remove(drop.left);
      world.remove(drop.right);
      const index = drops.indexOf(drop);
      if (index >= 0) drops.splice(index, 1);
      if (!drops.length) {
        world.destroy();
        world = null;
      }
    },
    destroy() {
      if (world) world.destroy();
      world = null;
      drops.length = 0;
    },
  };
}
