import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFloorState,
  reduce,
  objective,
  moneyRate,
  allTasksDone,
  START_MONEY,
  BASE_RATE,
} from '../src/game/quests.js';
import { FLOORS } from '../src/content/floors.js';

const FLOOR = {
  startObjective: 'Say hi.',
  exitObjective: 'Take the elevator.',
  doneObjective: 'Done.',
  tasks: [
    {
      id: 'orders', npc: 'duke', kind: 'fetch', rate: 35, item: 'Order', reward: 'Wand',
      objectives: { idle: 'Talk to Duke.', fetch: 'Grab it.', carry: 'Drop it.', return: 'Tell Duke.' },
    },
    {
      id: 'ideas', npc: 'mona', kind: 'collect', rate: 50, reward: 'Cauldron',
      points: [{}, {}, {}],
      objectives: { idle: 'Talk to Mona.', collect: (found, total) => `Ideas ${found}/${total}`, return: 'Back to Mona.' },
    },
    {
      id: 'approvals', npc: 'otis', kind: 'decide', rate: 120,
      cases: [{ answer: 'approve' }, { answer: 'reject' }],
      objectives: { idle: 'Talk to Otis.', decide: (found, total) => `Requests ${found}/${total}`, return: 'Back to Otis.' },
    },
  ],
};

function run(events, floor = FLOOR, state = createFloorState(floor)) {
  return events.reduce((current, event) => reduce(floor, current, event), state);
}

const ORDERS = [
  { type: 'TALK', npc: 'duke' },
  { type: 'PICK', task: 'orders' },
  { type: 'DROP', task: 'orders' },
  { type: 'TALK', npc: 'duke' },
];
const IDEAS = [
  { type: 'TALK', npc: 'mona' },
  { type: 'COLLECT', task: 'ideas', index: 0 },
  { type: 'COLLECT', task: 'ideas', index: 1 },
  { type: 'COLLECT', task: 'ideas', index: 2 },
  { type: 'TALK', npc: 'mona' },
];
const APPROVALS = [
  { type: 'TALK', npc: 'otis' },
  { type: 'ANSWER', task: 'approvals', index: 0, choice: 'approve' },
  { type: 'ANSWER', task: 'approvals', index: 1, choice: 'reject' },
  { type: 'TALK', npc: 'otis' },
];

test('a new floor starts with base income and the start objective', () => {
  const state = createFloorState(FLOOR);
  assert.equal(state.money, START_MONEY);
  assert.equal(moneyRate(FLOOR, state), BASE_RATE);
  assert.equal(objective(FLOOR, state), 'Say hi.');
});

test('reduce returns a new state and leaves the old one alone', () => {
  const before = createFloorState(FLOOR);
  const after = reduce(FLOOR, before, { type: 'TALK', npc: 'duke' });
  assert.equal(before.tasks.orders.stage, 'idle');
  assert.equal(after.tasks.orders.stage, 'fetch');
});

test('fetch tasks cannot be picked up or dropped out of order', () => {
  assert.equal(run([{ type: 'PICK', task: 'orders' }]).tasks.orders.stage, 'idle');
  const early = run([{ type: 'TALK', npc: 'duke' }, { type: 'DROP', task: 'orders' }]);
  assert.equal(early.tasks.orders.stage, 'fetch');
});

test('fetch tasks carry the item, then swap it for the reward', () => {
  assert.deepEqual(run(ORDERS.slice(0, 2)).inventory, ['Order']);
  const done = run(ORDERS);
  assert.deepEqual(done.inventory, ['Wand']);
  assert.equal(moneyRate(FLOOR, done), BASE_RATE + 35);
});

test('collect tasks count each point once and only after being asked', () => {
  assert.deepEqual(run([{ type: 'COLLECT', task: 'ideas', index: 0 }]).tasks.ideas.items, []);
  const state = run([
    { type: 'TALK', npc: 'mona' },
    { type: 'COLLECT', task: 'ideas', index: 1 },
    { type: 'COLLECT', task: 'ideas', index: 1 },
  ]);
  assert.deepEqual(state.tasks.ideas.items, [1]);
  assert.match(objective(FLOOR, state), /Ideas 1\/3/);
  assert.equal(run(IDEAS).tasks.ideas.stage, 'done');
});

test('decide tasks only accept the right call', () => {
  const wrong = run([
    { type: 'TALK', npc: 'otis' },
    { type: 'ANSWER', task: 'approvals', index: 1, choice: 'approve' },
  ]);
  assert.deepEqual(wrong.tasks.approvals.items, []);
  const done = run(APPROVALS);
  assert.equal(done.tasks.approvals.stage, 'done');
  assert.equal(moneyRate(FLOOR, done), BASE_RATE + 120);
});

test('the elevator needs every task finished', () => {
  const partial = run([...ORDERS, { type: 'ENTER_ELEVATOR' }]);
  assert.equal(partial.floorDone, false);
  const all = run([...ORDERS, ...IDEAS, ...APPROVALS]);
  assert.equal(allTasksDone(FLOOR, all), true);
  assert.equal(objective(FLOOR, all), 'Take the elevator.');
  assert.equal(reduce(FLOOR, all, { type: 'ENTER_ELEVATOR' }).floorDone, true);
});

test('a floor marked endOnComplete finishes on the last talk', () => {
  const floor = { ...FLOOR, endOnComplete: true, tasks: [FLOOR.tasks[0]] };
  assert.equal(run(ORDERS, floor).floorDone, true);
});

test('money and income carry over from the floor below', () => {
  const state = createFloorState(FLOOR, { money: 900, rate: 86 });
  const later = reduce(FLOOR, state, { type: 'TICK', dt: 2 });
  assert.equal(later.money, 900 + 2 * 86);
});

test('unknown events and tasks fail loudly', () => {
  assert.throws(() => reduce(FLOOR, createFloorState(FLOOR), { type: 'NOPE' }), /Unknown quest event/);
  assert.throws(() => reduce(FLOOR, createFloorState(FLOOR), { type: 'PICK', task: 'nope' }), /Unknown task/);
});

test('every real floor can be completed and has text for each stage', () => {
  for (const floor of FLOORS) {
    let state = createFloorState(floor);
    assert.ok(objective(floor, state), `floor ${floor.id} start objective`);
    for (const task of floor.tasks) {
      state = reduce(floor, state, { type: 'TALK', npc: task.npc });
      assert.ok(objective(floor, state), `floor ${floor.id} ${task.id} active objective`);
      if (task.kind === 'fetch') {
        state = reduce(floor, state, { type: 'PICK', task: task.id });
        state = reduce(floor, state, { type: 'DROP', task: task.id });
      }
      if (task.kind === 'collect') {
        task.points.forEach((point, index) => {
          state = reduce(floor, state, { type: 'COLLECT', task: task.id, index });
        });
      }
      if (task.kind === 'decide') {
        task.cases.forEach((entry, index) => {
          state = reduce(floor, state, { type: 'ANSWER', task: task.id, index, choice: entry.answer });
        });
      }
      assert.equal(state.tasks[task.id].stage, 'return', `floor ${floor.id} ${task.id} ready to hand in`);
      state = reduce(floor, state, { type: 'TALK', npc: task.npc });
      const npc = floor.npcs.find((entry) => entry.id === task.npc);
      for (const stage of Object.keys(task.objectives).concat('done')) {
        const entry = npc.lines[stage];
        const lines = typeof entry === 'function' ? entry(1, 3) : entry;
        assert.ok(lines?.length, `floor ${floor.id} ${task.npc} lines for ${stage}`);
      }
    }
    state = reduce(floor, state, { type: 'ENTER_ELEVATOR' });
    assert.equal(state.floorDone, true, `floor ${floor.id} completes`);
  }
});
