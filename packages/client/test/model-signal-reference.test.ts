import type {
  ModelSignalBinding,
  ModelSignalExpression,
  ModelSignalSpec,
} from '@bendyline/molen-schema';
import { modelSignalDerivedSchema } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { expect, it } from 'vitest';
import { compileModelSignalExpressions } from '../src/model-signal-expressions';
import {
  createModelSignalVisual,
  type ModelSignals,
  modelSignalDisplacement,
} from '../src/model-signals';

// The model-signal evaluator and visual as they were before they stopped allocating per frame
// (3db8fff304), kept as the statement of what the engine's versions must still produce.

function referenceEvaluate(
  expression: ModelSignalExpression,
  values: ModelSignals,
): number | undefined {
  const args = expression.args.map((arg) =>
    typeof arg === 'number' ? arg : Object.hasOwn(values, arg) ? values[arg] : undefined,
  );
  const [a, b, c] = args;
  if (expression.op === 'if') return a === undefined ? undefined : a !== 0 ? b : c;
  if (expression.op === 'coalesce') return args.find((value) => value !== undefined);
  if (args.some((value) => value === undefined)) return undefined;
  const numbers = args as number[];
  const x = a as number,
    y = b as number,
    z = c as number;
  switch (expression.op) {
    case 'add':
      return numbers.reduce((sum, value) => sum + value, 0);
    case 'subtract':
      return x - y;
    case 'multiply':
      return numbers.reduce((product, value) => product * value, 1);
    case 'divide':
      return y === 0 ? undefined : x / y;
    case 'min':
      return Math.min(...numbers);
    case 'max':
      return Math.max(...numbers);
    case 'clamp':
      return y > z ? undefined : Math.max(y, Math.min(z, x));
    case 'abs':
      return Math.abs(x);
    case 'sqrt':
      return x < 0 ? undefined : Math.sqrt(x);
    case 'floor':
      return Math.floor(x);
    case 'modulo':
      return y <= 0 ? undefined : ((x % y) + y) % y;
    case 'sin':
      return Math.sin(x);
    case 'cos':
      return Math.cos(x);
    case 'atan2':
      return Math.atan2(x, y);
    case 'less':
      return Number(x < y);
    case 'greater':
      return Number(x > y);
    case 'equal':
      return Number(x === y);
    case 'and':
      return Number(numbers.every((value) => value !== 0));
    case 'or':
      return Number(numbers.some((value) => value !== 0));
    case 'not':
      return Number(x === 0);
  }
}

function referenceCompile(
  definitions: Record<string, ModelSignalExpression> | undefined,
): (sources: ModelSignals) => ModelSignals {
  const derived = modelSignalDerivedSchema.parse(definitions ?? {});
  const order: [string, ModelSignalExpression][] = [],
    visited = new Set<string>();
  const visit = (name: string): void => {
    if (visited.has(name)) return;
    visited.add(name);
    const expression = derived[name];
    if (!expression) return;
    for (const arg of expression.args)
      if (typeof arg === 'string' && Object.hasOwn(derived, arg)) visit(arg);
    order.push([name, expression]);
  };
  for (const name of Object.keys(derived)) visit(name);
  return (sources) => {
    const values: Record<string, number | undefined> = Object.create(null);
    for (const [name, value] of Object.entries(sources))
      if (typeof value === 'number' && Number.isFinite(value)) values[name] = value;
    for (const [name, expression] of order) {
      const value = referenceEvaluate(expression, values);
      values[name] = value !== undefined && Number.isFinite(value) ? value : undefined;
    }
    return values;
  };
}

function referenceVisual(model: THREE.Object3D, spec: ModelSignalSpec) {
  const derive = referenceCompile(spec.derived);
  let missingSignals: string[] = [];
  const nodes = new Map<string, THREE.Object3D[]>();
  model.traverse((node) => {
    const matches = nodes.get(node.name) ?? [];
    matches.push(node);
    nodes.set(node.name, matches);
  });
  const bindings = spec.bindings.flatMap((binding) =>
    (nodes.get(binding.node) ?? []).map((node) => ({
      binding,
      node,
      rest:
        binding.property === 'visible'
          ? Number(node.visible)
          : node[binding.property][binding.axis ?? 'z'],
      current: undefined as number | undefined,
      time: undefined as number | undefined,
    })),
  );
  return {
    get missingSignals() {
      return missingSignals;
    },
    update(sources: ModelSignals, timeSeconds?: number) {
      const signals = derive(sources);
      const missing = new Set<string>();
      const time =
        timeSeconds !== undefined && Number.isFinite(timeSeconds) ? timeSeconds : undefined;
      for (const state of bindings) {
        const { binding, node, rest } = state;
        const write = (value: number): void => {
          if (binding.property === 'visible') node.visible = value > 0;
          else node[binding.property][binding.axis ?? 'z'] = value;
        };
        const signal = signals[binding.source];
        const raw = signal === undefined ? NaN : modelSignalDisplacement(binding, signal);
        if (!Number.isFinite(raw)) {
          missing.add(binding.source);
          state.time = undefined;
          if (binding.missing === 'rest' || binding.missing === 'hide') {
            write(binding.missing === 'hide' ? 0 : rest);
            state.current = undefined;
          } else {
            write(
              state.current === undefined
                ? rest
                : binding.property === 'visible'
                  ? state.current
                  : rest + state.current,
            );
          }
          continue;
        }
        let value = Math.max(binding.min ?? -Infinity, Math.min(binding.max ?? Infinity, raw));
        const period = binding.period;
        const wrap = (v: number): number =>
          period === undefined ? v : ((v % period) + period) % period;
        value = wrap(value);
        if (
          binding.responseSeconds &&
          time !== undefined &&
          state.time !== undefined &&
          time >= state.time &&
          state.current !== undefined
        ) {
          let delta = value - state.current;
          if (period !== undefined)
            delta = ((((delta + period / 2) % period) + period) % period) - period / 2;
          value = wrap(
            state.current + delta * -Math.expm1(-(time - state.time) / binding.responseSeconds),
          );
        }
        state.current = value;
        state.time = time;
        write(binding.property === 'visible' ? value : rest + value);
      }
      missingSignals = [...missing];
    },
  };
}

const OPS: readonly [ModelSignalExpression['op'], number, number][] = [
  ['add', 2, 5],
  ['subtract', 2, 2],
  ['multiply', 2, 4],
  ['divide', 2, 2],
  ['min', 2, 5],
  ['max', 2, 5],
  ['clamp', 3, 3],
  ['abs', 1, 1],
  ['sqrt', 1, 1],
  ['floor', 1, 1],
  ['modulo', 2, 2],
  ['sin', 1, 1],
  ['cos', 1, 1],
  ['atan2', 2, 2],
  ['less', 2, 2],
  ['greater', 2, 2],
  ['equal', 2, 2],
  ['and', 2, 4],
  ['or', 2, 4],
  ['not', 1, 1],
  ['if', 3, 3],
  ['coalesce', 2, 4],
];

function generator(seed: number) {
  let state = seed;
  const random = (): number => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)] as T;
  const SOURCES = ['s0', 's1', 's2', 's3', 's4', 's5', 'gear', 'airspeed'];
  /** Formulas in a shuffled order, each reading sources, literals and earlier formulas; two
   * are named like sources, so they stand in for them once evaluated. */
  const derived = (): Record<string, ModelSignalExpression> => {
    const names = Array.from({ length: 14 }, (_, i) => `d${i}`);
    names[5] = 's2';
    names[9] = 'airspeed';
    const formulas: [string, ModelSignalExpression][] = names.map((name, i) => {
      const [op, least, most] = pick(OPS);
      const count = least + Math.floor(random() * (most - least + 1));
      const args = Array.from({ length: count }, () => {
        const roll = random();
        if (roll < 0.25) return pick([0, 1, -1, 0.5, 2, -3.25, 7]);
        if (roll < 0.6 || i === 0) {
          // A source named like this or a later formula would close a cycle.
          const source = pick([...SOURCES, 'absent']);
          return names.indexOf(source) >= i ? 'absent' : source;
        }
        return names[Math.floor(random() * i)] as string;
      });
      return [name, { op, args }];
    });
    for (let i = formulas.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [formulas[i], formulas[j]] = [formulas[j] as never, formulas[i] as never];
    }
    return Object.fromEntries(formulas);
  };
  const sources = (): ModelSignals => {
    const out: Record<string, number | undefined> = {};
    for (const name of SOURCES) {
      const roll = random();
      out[name] =
        roll < 0.08
          ? undefined
          : roll < 0.12
            ? Number.NaN
            : roll < 0.15
              ? Infinity
              : roll < 0.25
                ? pick([0, -0, 1, -1])
                : (random() - 0.5) * 20;
    }
    if (random() < 0.3) delete out.s4;
    return out;
  };
  const binding = (names: readonly string[], signals: readonly string[]): ModelSignalBinding => {
    const property = pick(['rotation', 'position', 'visible'] as const);
    const keyed = random() < 0.4;
    return {
      node: pick(names),
      source: pick(signals),
      property,
      ...(property !== 'visible' ? { axis: pick(['x', 'y', 'z'] as const) } : {}),
      ...(keyed
        ? {
            keys: [
              [-2, -1],
              [0, 0.25],
              [1.5, 2],
              [4, 1],
            ] as [number, number][],
            ...(random() < 0.5 ? { ease: 'smooth' as const } : {}),
          }
        : { scale: (random() - 0.5) * 3, offset: random() - 0.5 }),
      ...(random() < 0.3 ? { min: -1.2 } : {}),
      ...(random() < 0.3 ? { max: 1.7 } : {}),
      ...(property === 'rotation' && random() < 0.3 ? { period: Math.PI * 2 } : {}),
      ...(random() < 0.4 ? { responseSeconds: 0.05 + random() * 0.5 } : {}),
      ...(random() < 0.5 ? { missing: pick(['hold', 'rest', 'hide'] as const) } : {}),
    };
  };
  return { random, derived, sources, binding };
}

it('derives the same signals as the reference evaluator, value for value and key for key', () => {
  let defined = 0,
    total = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const g = generator(seed);
    const definitions = g.derived();
    const engine = compileModelSignalExpressions(definitions);
    const reference = referenceCompile(definitions);
    for (let round = 0; round < 25; round++) {
      const sources = g.sources();
      const got = engine(sources);
      const want = reference(sources);
      expect(Object.keys(got), `seed ${seed}`).toEqual(Object.keys(want));
      for (const name of Object.keys(want))
        expect(Object.is(got[name], want[name]), `seed ${seed} ${name}`).toBe(true);
      for (const name of Object.keys(definitions)) {
        total++;
        if (want[name] !== undefined) defined++;
      }
    }
  }
  // Most formulas had a value to compare, not only the unavailable branch.
  expect(defined / total).toBeGreaterThan(0.3);
});

it('poses bound nodes as the reference visual does, update after update', () => {
  const names = ['a', 'b', 'c', 'd', 'e'];
  for (let seed = 1; seed <= 40; seed++) {
    const g = generator(seed * 7919);
    const definitions = g.derived();
    const signalNames = [...Object.keys(definitions), 's0', 's1', 's3', 'gear', 'absent'];
    const spec: ModelSignalSpec = {
      derived: definitions,
      bindings: Array.from({ length: 12 }, () => g.binding(names, signalNames)),
    };
    const build = (): THREE.Group => {
      const root = new THREE.Group();
      for (const name of names) {
        const node = new THREE.Object3D();
        node.name = name;
        node.position.set(0.5, -1, 2);
        node.rotation.set(0.1, 0.2, -0.3);
        root.add(node);
      }
      return root;
    };
    const engineModel = build(),
      referenceModel = build();
    const engine = createModelSignalVisual(engineModel, spec);
    const reference = referenceVisual(referenceModel, spec);
    let time = 0;
    for (let round = 0; round < 30; round++) {
      const sources = g.sources();
      time += g.random() < 0.1 ? -0.2 : g.random() * 0.1;
      const at = g.random() < 0.15 ? undefined : time;
      engine.update(sources, at);
      reference.update(sources, at);
      expect(engine.missingSignals).toEqual(reference.missingSignals);
      for (const name of names) {
        const got = engineModel.getObjectByName(name) as THREE.Object3D;
        const want = referenceModel.getObjectByName(name) as THREE.Object3D;
        expect(got.visible).toBe(want.visible);
        for (const axis of ['x', 'y', 'z'] as const) {
          expect(Object.is(got.position[axis], want.position[axis]), `${seed}/${round}`).toBe(true);
          expect(Object.is(got.rotation[axis], want.rotation[axis]), `${seed}/${round}`).toBe(true);
        }
      }
    }
  }
});
