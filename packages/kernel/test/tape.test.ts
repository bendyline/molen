import type { ComponentMap, EntityId, JsonObject } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { defineComponent } from '../src/component';
import { captureEntities, stateHash, takeDelta } from '../src/snapshot';
import { createWorldTape, estimateJsonBytes } from '../src/tape';
import { type System, World } from '../src/world';

const Pos = defineComponent<{ x: number }>('pos');
const Temp = defineComponent<{ n: number }>('temp');
const Tag = defineComponent<{ name: string }>('tag');

/**
 * A small world whose population changes: `a` moves every tick, `s` never changes, `b` comes and
 * goes and comes back as a different thing, `a` gains and loses a component, and an event fires.
 */
function script(devFreeze = true): World {
  const world = new World({ tickRate: 60, seed: 'tape', devFreeze });
  world.spawnRaw({ pos: { x: 0 }, tag: { name: 'mover' } }, 'a');
  world.spawnRaw({ pos: { x: 100 }, tag: { name: 'still' } }, 's');
  const system: System = (w, ctx) => {
    const a = w.get('a', Pos);
    if (a) w.set('a', Pos, { x: a.x + 1 });
    if (ctx.tick === 5) w.spawnRaw({ pos: { x: 50 } }, 'b');
    if (ctx.tick > 5 && ctx.tick < 20 && w.exists('b')) {
      const b = w.get('b', Pos);
      if (b) w.patch('b', Pos, { x: b.x - 1 });
    }
    if (ctx.tick === 7) w.emit('beep', { at: ctx.tick });
    if (ctx.tick === 10) w.set('a', Temp, { n: 1 });
    if (ctx.tick === 15) w.remove('a', Temp);
    if (ctx.tick === 20) w.destroy('b');
    if (ctx.tick === 25) w.spawnRaw({ tag: { name: 'reborn' } }, 'b');
  };
  world.addSystem(system, { name: 'script' });
  return world;
}

/** Run `ticks` steps, capturing after each, and keep the live state and references per tick. */
function record(world: World, ticks: number) {
  const tape = createWorldTape(world);
  const states = new Map<number, Record<EntityId, ComponentMap>>();
  const refs = new Map<number, Map<string, JsonObject>>();
  const keep = (): void => {
    states.set(world.tick, captureEntities(world));
    const at = new Map<string, JsonObject>();
    for (const [name, store] of world._internal().stores) {
      for (const [id, data] of store) at.set(`${id}/${name}`, data);
    }
    refs.set(world.tick, at);
  };
  tape.capture();
  keep();
  for (let i = 0; i < ticks; i++) {
    world.step();
    tape.capture();
    keep();
  }
  return { tape, states, refs };
}

describe('world tape', () => {
  it('reproduces the live state at every captured tick', () => {
    const { tape, states } = record(script(), 40);
    const slice = tape.slice();
    expect(slice.first).toBe(0);
    expect(slice.last).toBe(40);
    const passive = new World({ tickRate: 60 });
    for (let tick = 0; tick <= 40; tick++) {
      slice.applyTo(passive, tick);
      expect(passive.tick).toBe(tick);
      expect(captureEntities(passive)).toEqual(states.get(tick));
    }
  });

  it('adopts the recorded objects by reference, not copies', () => {
    const { tape, refs } = record(script(), 30);
    const slice = tape.slice();
    const passive = new World({ tickRate: 60 });
    for (const tick of [0, 6, 12, 22, 30]) {
      slice.applyTo(passive, tick);
      for (const [key, data] of refs.get(tick) ?? []) {
        const [id, name] = key.split('/') as [string, string];
        expect(passive.get(id, defineComponent(name))).toBe(data);
        expect(slice.get(id, name, tick)).toBe(data);
      }
    }
  });

  it('seeks in any order to the same state', () => {
    const { tape, states } = record(script(), 40);
    const slice = tape.slice();
    const passive = new World({ tickRate: 60 });
    for (const tick of [33, 3, 21, 8, 40, 0, 26, 12, 26]) {
      slice.applyTo(passive, tick);
      expect(captureEntities(passive)).toEqual(states.get(tick));
    }
  });

  it('reads ticks between captures as the capture before them', () => {
    const world = script();
    const tape = createWorldTape(world);
    const states = new Map<number, Record<EntityId, ComponentMap>>();
    tape.capture();
    states.set(0, captureEntities(world));
    for (let i = 0; i < 30; i++) {
      world.step();
      if (world.tick % 2 === 0) {
        tape.capture();
        states.set(world.tick, captureEntities(world));
      }
    }
    const slice = tape.slice();
    expect(slice.captures).toEqual(Array.from({ length: 16 }, (_, i) => i * 2));
    const passive = new World({ tickRate: 60 });
    slice.applyTo(passive, 13);
    expect(captureEntities(passive)).toEqual(states.get(12));
  });

  it('records from inside a late system the state the step leaves', () => {
    const inside = script();
    const outside = script();
    const tapeIn = createWorldTape(inside);
    inside.addSystem((_, ctx) => tapeIn.capture(ctx.tick + 1), {
      phase: 'late',
      name: 'tape',
      priority: Number.MAX_SAFE_INTEGER,
    });
    const tapeOut = createWorldTape(outside);
    for (let i = 0; i < 30; i++) {
      inside.step();
      outside.step();
      tapeOut.capture();
    }
    const a = new World({ tickRate: 60 });
    const b = new World({ tickRate: 60 });
    for (let tick = 1; tick <= 30; tick++) {
      tapeIn.slice().applyTo(a, tick);
      tapeOut.slice().applyTo(b, tick);
      expect(captureEntities(a)).toEqual(captureEntities(b));
    }
  });

  it('does not change the world it records', () => {
    const taped = script();
    const plain = script();
    const tape = createWorldTape(taped);
    for (let i = 0; i < 30; i++) {
      taped.step();
      plain.step();
      tape.capture();
      expect(stateHash(taped)).toBe(stateHash(plain));
      expect(takeDelta(taped, taped.tick - 1)).toEqual(takeDelta(plain, plain.tick - 1));
    }
  });

  it('works on worlds that do not freeze their data', () => {
    const { tape, states } = record(script(false), 30);
    const slice = tape.slice();
    const passive = new World({ tickRate: 60, devFreeze: false });
    for (let tick = 0; tick <= 30; tick++) {
      slice.applyTo(passive, tick);
      expect(captureEntities(passive)).toEqual(states.get(tick));
    }
  });

  it('keeps one entry for a component that never changes', () => {
    const world = new World({ tickRate: 60 });
    world.spawnRaw({ pos: { x: 1 }, tag: { name: 'still' } }, 'still');
    const tape = createWorldTape(world);
    const before = tape.entries;
    for (let i = 0; i < 100; i++) {
      world.step();
      tape.capture();
    }
    // One life and two tracks of one entry each, whatever the number of captures.
    expect(tape.entries - before).toBe(3);
  });

  it('drops an id’s old components when it is spawned again as something else', () => {
    const { tape } = record(script(), 30);
    const slice = tape.slice();
    const passive = new World({ tickRate: 60 });
    slice.applyTo(passive, 19);
    expect(passive.get('b', Pos)).toBeDefined();
    slice.applyTo(passive, 22);
    expect(passive.exists('b')).toBe(false);
    slice.applyTo(passive, 27);
    expect(passive.get('b', Pos)).toBeUndefined();
    expect(passive.get('b', Tag)).toEqual({ name: 'reborn' });
    // Straight from the first life to the second, with no tick in between applied.
    const jump = new World({ tickRate: 60 });
    slice.applyTo(jump, 10);
    slice.applyTo(jump, 30);
    expect(jump.get('b', Pos)).toBeUndefined();
    expect(jump.get('b', Tag)).toEqual({ name: 'reborn' });
  });

  it('applies component removal and keeps query caches honest', () => {
    const { tape } = record(script(), 20);
    const slice = tape.slice();
    const passive = new World({ tickRate: 60 });
    slice.applyTo(passive, 12);
    expect(passive.query(Temp).ids()).toEqual(['a']);
    slice.applyTo(passive, 17);
    expect(passive.query(Temp).ids()).toEqual([]);
    slice.applyTo(passive, 12);
    expect(passive.query(Temp).ids()).toEqual(['a']);
  });

  it('sizes each entity by its own values, not by the first of the same name', () => {
    // A train: a lead that keeps a long trail, and cars whose states of the same name are small.
    const Rail = defineComponent<{ v: number; trail?: number[] }>('rail');
    const world = new World({ tickRate: 60 });
    world.spawnRaw({ rail: { v: 0, trail: Array.from({ length: 3000 }, (_, i) => i) } }, 'lead');
    for (let i = 0; i < 40; i++) world.spawnRaw({ rail: { v: 0 } }, `car-${i}`);
    world.addSystem(
      (w) => {
        const lead = w.get('lead', Rail);
        if (lead) w.set('lead', Rail, { ...lead, v: lead.v + 1 });
        for (let i = 0; i < 40; i++) w.set(`car-${i}`, Rail, { v: w.tick });
      },
      { name: 'run' },
    );
    const tape = createWorldTape(world);
    tape.capture();
    const before = tape.bytes;
    for (let i = 0; i < 60; i++) {
      world.step();
      tape.capture();
    }
    const perTick = (tape.bytes - before) / 60;
    const lead = estimateJsonBytes({ v: 1, trail: Array.from({ length: 3000 }, (_, i) => i) }, 6);
    const car = estimateJsonBytes({ v: 1 }, 6);
    // The lead's size once and the cars' own, plus each entry's bookkeeping: not 41 leads.
    expect(perTick).toBeLessThan(lead + 40 * (car + 200));
    expect(perTick).toBeGreaterThan(lead);
  });

  it('trims what only earlier ticks need and keeps later ones exact', () => {
    const { tape, states } = record(script(), 40);
    const entries = tape.entries;
    const bytes = tape.bytes;
    tape.trim(24);
    expect(tape.first).toBe(24);
    expect(tape.entries).toBeLessThan(entries);
    expect(tape.bytes).toBeLessThan(bytes);
    expect(tape.captures()[0]).toBe(24);
    const slice = tape.slice();
    expect(slice.first).toBe(24);
    // b's first life ended at tick 21: gone from the trimmed tape.
    expect(slice.entitiesAt(24)).toEqual(['a', 's']);
    const passive = new World({ tickRate: 60 });
    for (let tick = 24; tick <= 40; tick++) {
      slice.applyTo(passive, tick);
      expect(captureEntities(passive)).toEqual(states.get(tick));
    }
  });

  it('freezes a slice against later captures and trims', () => {
    const world = script();
    const tape = createWorldTape(world);
    tape.capture();
    for (let i = 0; i < 20; i++) {
      world.step();
      tape.capture();
    }
    const slice = tape.slice();
    const passive = new World({ tickRate: 60 });
    slice.applyTo(passive, 20);
    const at20 = captureEntities(passive);
    for (let i = 0; i < 20; i++) {
      world.step();
      tape.capture();
    }
    tape.trim(35);
    slice.applyTo(passive, 4);
    slice.applyTo(passive, 20);
    expect(captureEntities(passive)).toEqual(at20);
    expect(slice.last).toBe(20);
  });

  it('slices a span and reads entities and events inside it', () => {
    const { tape } = record(script(), 40);
    const slice = tape.slice(6, 18);
    expect(slice.first).toBe(6);
    expect(slice.last).toBe(18);
    expect(slice.captures[0]).toBe(6);
    expect(slice.entitiesAt(10)).toEqual(['a', 's', 'b']);
    // The event fired during step 7, so it belongs to the state of tick 8.
    expect(slice.events(6, 18)).toEqual([{ tick: 8, event: { type: 'beep', payload: { at: 7 } } }]);
    expect(slice.events(8, 18)).toEqual([]);
    expect(slice.componentsAt('a', 12)).toEqual({
      pos: { x: 12 },
      tag: { name: 'mover' },
      temp: { n: 1 },
    });
    expect(slice.componentsAt('b', 3)).toBeUndefined();
  });

  it('leaves entities it skips, and the target world’s own, alone', () => {
    const world = script();
    const tape = createWorldTape(world, { skipEntity: (id) => id === 's' });
    tape.capture();
    for (let i = 0; i < 10; i++) {
      world.step();
      tape.capture();
    }
    const slice = tape.slice();
    expect(slice.entitiesAt(10)).toEqual(['a', 'b']);
    const passive = new World({ tickRate: 60 });
    passive.spawnRaw({ tag: { name: 'host' } }, 'mine');
    slice.applyTo(passive, 10);
    expect(passive.get('mine', Tag)).toEqual({ name: 'host' });
    expect(passive.exists('s')).toBe(false);
    expect(passive.get('a', Pos)).toEqual({ x: 10 });
  });

  it('survives a skip predicate that throws', () => {
    const world = script();
    const tape = createWorldTape(world, {
      skipEntity: () => {
        throw new Error('host bug');
      },
    });
    expect(() => tape.capture()).not.toThrow();
    expect(tape.slice().entitiesAt(0)).toEqual(['a', 's']);
  });

  it('refuses captures that do not move forward', () => {
    const world = script();
    const tape = createWorldTape(world);
    tape.capture();
    expect(() => tape.capture()).toThrow(/must increase/);
  });

  it('forgets everything on clear and stops listening on dispose', () => {
    const { tape } = record(script(), 10);
    tape.clear();
    expect(tape.first).toBeUndefined();
    expect(tape.entries).toBe(0);
    expect(() => tape.slice()).toThrow(/no captures/);
    tape.dispose();
  });

  it('estimates JSON heap sizes', () => {
    expect(estimateJsonBytes(1)).toBe(8);
    expect(estimateJsonBytes('ab')).toBe(20);
    expect(estimateJsonBytes({ pos: [1, 2, 3] })).toBeGreaterThan(estimateJsonBytes({ x: 1 }));
  });
});
