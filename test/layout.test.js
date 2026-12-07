import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOORS, GADGET_LINES } from '../src/content/floors.js';
import { wallSpot, elevatorTrigger, seededRandom } from '../src/game/geometry.js';

const ROOM = { halfWidth: 8, halfDepth: 13, wallHeight: 4.5 };

function inside(room, point, margin = 0.4) {
  return Math.abs(point.x) <= room.halfWidth - margin && Math.abs(point.z) <= room.halfDepth - margin;
}

test('a wall spot sits on its wall and faces the room', () => {
  assert.deepEqual(wallSpot(ROOM, 'north', 2), { x: 2, z: -13, turn: 0 });
  assert.deepEqual(wallSpot(ROOM, 'east', -9, 1), { x: 7, z: -9, turn: -Math.PI / 2 });
  assert.deepEqual(wallSpot(ROOM, 'west', 3, 1), { x: -7, z: 3, turn: Math.PI / 2 });
  assert.throws(() => wallSpot(ROOM, 'ceiling', 0), /Unknown wall/);
});

test('the same seed scatters the same mess', () => {
  const first = seededRandom(42);
  const second = seededRandom(42);
  const values = [first(), first(), first()];
  assert.deepEqual(values, [second(), second(), second()]);
  assert.ok(values.every((value) => value >= 0 && value < 1));
});

test('every floor has a different room and elevator wall', () => {
  const shapes = FLOORS.map((floor) => `${floor.room.halfWidth}x${floor.room.halfDepth}`);
  assert.equal(new Set(shapes).size, FLOORS.length);
  const walls = FLOORS.map((floor) => floor.layout.elevator?.wall ?? 'none');
  assert.equal(new Set(walls).size, FLOORS.length);
});

test('everything the player must reach is inside its room', () => {
  for (const floor of FLOORS) {
    const spots = [floor.spawn, ...floor.npcs];
    for (const task of floor.tasks) {
      if (task.kind === 'fetch') spots.push(task.pick, task.drop);
      spots.push(...(task.points ?? []), ...(task.cases ?? []));
    }
    if (floor.layout.elevator) spots.push(elevatorTrigger(floor.room, floor.layout.elevator));
    for (const wanderer of floor.wanderers) spots.push(...wanderer.path.map(([x, z]) => ({ x, z })));
    for (const spot of spots) {
      assert.ok(inside(floor.room, spot), `floor ${floor.id}: (${spot.x}, ${spot.z}) is outside the room`);
    }
  }
});

test('no two cats in the building wear the same model and outfit', () => {
  const seen = new Map();
  for (const floor of FLOORS) {
    const cast = [...floor.npcs, ...floor.wanderers, ...(floor.layout.gags ?? []).filter((gag) => gag.model)];
    for (const cat of cast) {
      const look = `${cat.model.replace(/_(anim|web)\.glb$/, '')}|${cat.outfit?.id ?? 'original'}`;
      const where = `floor ${floor.id} ${cat.id ?? cat.kind}`;
      assert.ok(!seen.has(look), `${where} looks the same as ${seen.get(look)} (${look})`);
      seen.set(look, where);
    }
  }
});

test('every desk, clutter pile and typing gag belongs to a real task', () => {
  for (const floor of FLOORS) {
    const tasks = new Set(floor.tasks.map((task) => task.id));
    const owners = [
      ...floor.layout.desks.map((desk) => desk[3]),
      ...(floor.layout.clutter ?? []).map((clutter) => clutter.task),
      ...(floor.layout.gags ?? []).map((gag) => gag.task).filter(Boolean),
    ];
    for (const owner of owners) assert.ok(tasks.has(owner), `floor ${floor.id}: unknown task ${owner}`);
  }
});

test('every reward is a gadget the player can use with Q', () => {
  for (const floor of FLOORS) {
    for (const task of floor.tasks) {
      if (!task.reward) continue;
      assert.ok(GADGET_LINES[task.reward], `floor ${floor.id}: ${task.reward} does nothing when used`);
    }
  }
});
