import { type ModelSignalExpression, modelSignalDerivedSchema } from '@bendyline/molen-schema';
import type { ModelSignals } from './model-signals';

/** A signal by name, as an expression reads it: a number, or undefined while unavailable. */
type Read = (name: string) => number | undefined;

/** An expression's `index`th argument: a literal, or the named signal (undefined past the end). */
function argument(
  expression: ModelSignalExpression,
  index: number,
  read: Read,
): number | undefined {
  const arg = expression.args[index];
  return arg === undefined ? undefined : typeof arg === 'number' ? arg : read(arg);
}

/**
 * One expression over the signals `read` gives. Every frame of every aircraft and vehicle in view
 * evaluates its derived signals, so this builds nothing: arguments are read where they are used.
 */
function evaluate(expression: ModelSignalExpression, read: Read): number | undefined {
  const count = expression.args.length;
  const a = argument(expression, 0, read);
  // Branches may reference unavailable systems. Only the selected branch must have a value.
  if (expression.op === 'if') {
    const b = argument(expression, 1, read);
    const c = argument(expression, 2, read);
    return a === undefined ? undefined : a !== 0 ? b : c;
  }
  if (expression.op === 'coalesce') {
    for (let i = 0; i < count; i++) {
      const value = argument(expression, i, read);
      if (value !== undefined) return value;
    }
    return undefined;
  }
  for (let i = 0; i < count; i++) if (argument(expression, i, read) === undefined) return undefined;
  const x = a as number,
    y = argument(expression, 1, read) as number,
    z = argument(expression, 2, read) as number;
  switch (expression.op) {
    case 'add': {
      let sum = 0;
      for (let i = 0; i < count; i++) sum += argument(expression, i, read) as number;
      return sum;
    }
    case 'subtract':
      return x - y;
    case 'multiply': {
      let product = 1;
      for (let i = 0; i < count; i++) product *= argument(expression, i, read) as number;
      return product;
    }
    case 'divide':
      return y === 0 ? undefined : x / y;
    case 'min': {
      let least = Infinity;
      for (let i = 0; i < count; i++)
        least = Math.min(least, argument(expression, i, read) as number);
      return least;
    }
    case 'max': {
      let most = -Infinity;
      for (let i = 0; i < count; i++)
        most = Math.max(most, argument(expression, i, read) as number);
      return most;
    }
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
    case 'and': {
      for (let i = 0; i < count; i++) if (argument(expression, i, read) === 0) return 0;
      return 1;
    }
    case 'or': {
      for (let i = 0; i < count; i++) if (argument(expression, i, read) !== 0) return 1;
      return 0;
    }
    case 'not':
      return Number(x === 0);
  }
}

/**
 * Derived signals compiled for repeated evaluation without building an object each time: what
 * `createModelSignalVisual` updates every frame with.
 * @internal
 */
export interface ModelSignalReader {
  /** The derived signals, in dependency order. */
  readonly names: readonly string[];
  /** Evaluate the derived signals over `sources`, which are read until the next call. */
  update(sources: ModelSignals): void;
  /**
   * A signal after the last update: a derived one's value, else a source reading that is a
   * finite number; undefined otherwise.
   */
  get(name: string): number | undefined;
}

/**
 * Compile a bounded dependency graph once. Evaluation is read-only and never executes code.
 * @internal
 */
export function compileModelSignalReader(
  definitions: Record<string, ModelSignalExpression> | undefined,
): ModelSignalReader {
  const derived = modelSignalDerivedSchema.parse(definitions ?? {});
  const names: string[] = [],
    expressions: ModelSignalExpression[] = [],
    visited = new Set<string>();
  const visit = (name: string): void => {
    if (visited.has(name)) return;
    visited.add(name);
    const expression = derived[name];
    if (!expression) return;
    for (const arg of expression.args)
      if (typeof arg === 'string' && Object.hasOwn(derived, arg)) visit(arg);
    names.push(name);
    expressions.push(expression);
  };
  for (const name of Object.keys(derived)) visit(name);
  const position = new Map(names.map((name, i) => [name, i]));
  const values: (number | undefined)[] = names.map(() => undefined);
  // Which derived signals this update has reached: until then a name reads as its source does.
  const reached = new Uint8Array(names.length);
  let sources: ModelSignals = {};
  const get = (name: string): number | undefined => {
    const at = position.get(name);
    if (at !== undefined && reached[at] === 1) return values[at];
    if (!Object.hasOwn(sources, name)) return undefined;
    const value = sources[name];
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
  };
  return {
    names,
    update(next) {
      sources = next;
      reached.fill(0);
      for (let i = 0; i < expressions.length; i++) {
        const value = evaluate(expressions[i] as ModelSignalExpression, get);
        values[i] = value !== undefined && Number.isFinite(value) ? value : undefined;
        reached[i] = 1;
      }
    },
    get,
  };
}

/** Compile a bounded dependency graph once. Evaluation is read-only and never executes code. */
export function compileModelSignalExpressions(
  definitions: Record<string, ModelSignalExpression> | undefined,
): (sources: ModelSignals) => ModelSignals {
  const reader = compileModelSignalReader(definitions);
  return (sources) => {
    reader.update(sources);
    const values: Record<string, number | undefined> = Object.create(null);
    for (const [name, value] of Object.entries(sources))
      if (typeof value === 'number' && Number.isFinite(value)) values[name] = value;
    for (const name of reader.names) values[name] = reader.get(name);
    return values;
  };
}
