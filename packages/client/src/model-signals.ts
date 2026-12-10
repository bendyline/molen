import type {
  ModelSignalBinding,
  ModelSignalSource,
  ModelSignalSpec,
} from '@bendyline/molen-schema';
import type { Object3D } from 'three';
import { compileModelSignalReader } from './model-signal-expressions';

export type ModelSignals = Readonly<Record<string, number | undefined>>;
export interface ModelSignalVisual {
  readonly missingNodes: readonly string[];
  /** Unavailable binding sources on the most recent update (including invalid formulas). */
  readonly missingSignals: readonly string[];
  /** Absolute simulation time enables responseSeconds; omission applies readings immediately. */
  update(signals: ModelSignals, timeSeconds?: number): void;
  /** Restore authored transforms before removing or replacing bindings. */
  reset(): void;
}

/** Read data only: no expressions, evaluation, prototype traversal, or simulation writes. */
export function readModelSignals(
  sources: Readonly<Record<string, ModelSignalSource>> | undefined,
  readComponent: (name: string) => unknown,
): ModelSignals {
  const signals: Record<string, number | undefined> = Object.create(null);
  if (sources === undefined) return signals;
  // Own keys in the order Object.entries gives them, without its array of pairs (hosts read
  // these for every aircraft every frame).
  for (const name in sources) {
    if (!Object.hasOwn(sources, name)) continue;
    const source = sources[name] as ModelSignalSource;
    // An explicitly bound but unavailable sensor must override a host convenience reading.
    signals[name] = undefined;
    let value = readComponent(source.component);
    for (const part of source.path) {
      if (value === null || typeof value !== 'object' || !Object.hasOwn(value, part)) {
        value = undefined;
        break;
      }
      value = (value as Record<string | number, unknown>)[part];
    }
    if (typeof value === 'boolean') signals[name] = Number(value);
    else if (typeof value === 'number' && Number.isFinite(value)) signals[name] = value;
  }
  return signals;
}

/**
 * A binding's displacement for a signal, before its limits: linear in the signal, or along its
 * keyframed curve, which holds its end values outside the keys. Exported for tests.
 */
export function modelSignalDisplacement(binding: ModelSignalBinding, signal: number): number {
  const keys = binding.keys;
  if (keys === undefined) return signal * (binding.scale ?? 1) + (binding.offset ?? 0);
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (first === undefined || last === undefined) return 0;
  if (signal <= first[0]) return first[1];
  if (signal >= last[0]) return last[1];
  let index = 1;
  while (index < keys.length - 1 && signal > (keys[index]?.[0] ?? Infinity)) index++;
  // Read by index: destructuring runs the iterator protocol, an object a key a frame.
  const before = keys[index - 1] ?? first;
  const after = keys[index] ?? last;
  const x0 = before[0],
    y0 = before[1],
    x1 = after[0],
    y1 = after[1];
  let f = (signal - x0) / (x1 - x0);
  if (binding.ease === 'smooth') f = f * f * (3 - 2 * f);
  return y0 + (y1 - y0) * f;
}

/** A bound node's authored pose: what its bindings move it from. */
export interface ModelSignalRestPose {
  position: Object3D['position'];
  rotation: Object3D['rotation'];
  visible: boolean;
}
/** Authored poses of every node a model-signal visual binds, as found when it was created. */
const restPoses = new WeakMap<Object3D, ModelSignalRestPose>();
/**
 * The authored pose of a node some `createModelSignalVisual` binds, recorded before any reading
 * moved it; undefined for a node no visual binds. A copy of a moving part (the vehicle console's
 * controls) starts from it rather than from wherever the live part stands.
 * @internal
 */
export function modelSignalRestPose(node: Object3D): ModelSignalRestPose | undefined {
  return restPoses.get(node);
}

/** A bound node's state across updates. */
interface BoundNode {
  binding: ModelSignalBinding;
  node: Object3D;
  rest: number;
  current: number | undefined;
  time: number | undefined;
}

/** Pose a bound node: shown or hidden, or its property's axis set to `value`. */
function writeBinding(state: BoundNode, value: number): void {
  const { binding, node } = state;
  if (binding.property === 'visible') node.visible = value > 0;
  else node[binding.property][binding.axis ?? 'z'] = value;
}

/** `value` brought into 0..period; unchanged without a period. */
function wrapPeriod(value: number, period: number | undefined): number {
  return period === undefined ? value : ((value % period) + period) % period;
}

/** Model-agnostic; moves existing geometry without creating a cockpit or changing physics. */
export function createModelSignalVisual(model: Object3D, spec: ModelSignalSpec): ModelSignalVisual {
  const signals = compileModelSignalReader(spec.derived);
  let missingSignals: string[] = [];
  // This update's missing sources, in the order first met; reused, as update runs every frame.
  const missing = new Set<string>();
  const missingOrder: string[] = [];
  const nodes = new Map<string, Object3D[]>();
  model.traverse((node) => {
    const matches = nodes.get(node.name) ?? [];
    matches.push(node);
    nodes.set(node.name, matches);
  });
  const missingNodes = [...new Set(spec.bindings.map((b) => b.node))].filter(
    (name) => !nodes.has(name),
  );
  const bindings: BoundNode[] = spec.bindings.flatMap((binding) =>
    (nodes.get(binding.node) ?? []).map((node) => {
      node.matrixAutoUpdate = true;
      if (!restPoses.has(node))
        restPoses.set(node, {
          position: node.position.clone(),
          rotation: node.rotation.clone(),
          visible: node.visible,
        });
      const rest =
        binding.property === 'visible'
          ? Number(node.visible)
          : node[binding.property][binding.axis ?? 'z'];
      return {
        binding,
        node,
        rest,
        current: undefined as number | undefined,
        time: undefined as number | undefined,
      };
    }),
  );
  return {
    missingNodes,
    get missingSignals() {
      return missingSignals;
    },
    update(sources, timeSeconds) {
      signals.update(sources);
      missing.clear();
      missingOrder.length = 0;
      const time =
        timeSeconds !== undefined && Number.isFinite(timeSeconds) ? timeSeconds : undefined;
      for (let i = 0; i < bindings.length; i++) {
        const state = bindings[i] as BoundNode;
        const { binding, rest } = state;
        const signal = signals.get(binding.source);
        const raw = signal === undefined ? NaN : modelSignalDisplacement(binding, signal);
        if (!Number.isFinite(raw)) {
          if (!missing.has(binding.source)) {
            missing.add(binding.source);
            missingOrder.push(binding.source);
          }
          state.time = undefined;
          if (binding.missing === 'rest' || binding.missing === 'hide') {
            writeBinding(state, binding.missing === 'hide' ? 0 : rest);
            state.current = undefined;
          } else {
            writeBinding(
              state,
              state.current === undefined
                ? rest
                : binding.property === 'visible'
                  ? state.current
                  : rest + state.current,
            );
          }
          continue;
        }
        const period = binding.period;
        let value = wrapPeriod(
          Math.max(binding.min ?? -Infinity, Math.min(binding.max ?? Infinity, raw)),
          period,
        );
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
          value = wrapPeriod(
            state.current + delta * -Math.expm1(-(time - state.time) / binding.responseSeconds),
            period,
          );
        }
        state.current = value;
        state.time = time;
        writeBinding(state, binding.property === 'visible' ? value : rest + value);
      }
      // A new list only when it changed: the same sources are missing frame after frame.
      let changed = missingOrder.length !== missingSignals.length;
      for (let i = 0; !changed && i < missingOrder.length; i++)
        changed = missingOrder[i] !== missingSignals[i];
      if (changed) missingSignals = [...missingOrder];
    },
    reset() {
      for (const state of bindings) {
        const { binding, node, rest } = state;
        if (binding.property === 'visible') node.visible = rest > 0;
        else node[binding.property][binding.axis ?? 'z'] = rest;
        state.current = state.time = undefined;
      }
      missingSignals = [];
    },
  };
}
