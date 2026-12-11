/**
 * What `dispose()` leaves of a handle a host may go on holding: an empty shell.
 *
 * A view is one function's scope, and every method and getter of its handle is a function made
 * in that scope. A function keeps the whole scope it was made in, so a handle that outlives
 * `dispose()` keeps everything the view ever held: its renderer, its markers' canvases, its
 * decoded sounds, the documents it read. Hosts do keep handles. A component that stays mounted
 * while its view is replaced holds the old one in every callback made while it was current,
 * for as long as the component lives (measured in a Preact host: a view replaced after a far
 * jump kept 155 MiB of the page's heap, and the next view loaded on top of it).
 *
 * So a disposed handle is emptied in place. It stays the same object, and it goes on answering
 * the few questions a host asks of a view that is gone; everything else on it does nothing.
 * Host code that runs late (a cleanup after the view has gone, a timer) finds every name it
 * used to find, so it does nothing instead of throwing.
 *
 * Nothing in this file may make a function while it runs. A function made here would be safe
 * as written, but a minifier folds a function that is called from one place into its caller,
 * and a function made inside the view's scope keeps that scope: the very thing this removes.
 * Every function the shell is given is a module-level declaration, passed by name or bound.
 */

/** The most values a disposed handle keeps of one property, counting every nested value. */
const PLAIN_BUDGET = 512;
const PLAIN_DEPTH = 6;

interface Budget {
  left: number;
  /** False once anything that is not plain data was met: the whole value is then dropped. */
  plain: boolean;
}

function plainCopy(value: unknown, budget: Budget, depth: number): unknown {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    budget.left--;
    return value;
  }
  if (typeof value === 'function' || depth >= PLAIN_DEPTH) {
    budget.plain = false;
    return undefined;
  }
  let out: unknown[] | Record<string, unknown>;
  if (Array.isArray(value)) {
    out = [];
    for (let i = 0; i < value.length && budget.plain && budget.left > 0; i++)
      out.push(plainCopy(value[i], budget, depth + 1));
  } else {
    const prototype: unknown = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      budget.plain = false;
      return undefined;
    }
    out = {};
    for (const key of Object.keys(value)) {
      if (!budget.plain || budget.left <= 0) break;
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      // A getter is the view's own code: it is not run here, and the object is not plain.
      if (descriptor === undefined || !('value' in descriptor)) budget.plain = false;
      else out[key] = plainCopy(descriptor.value, budget, depth + 1);
    }
  }
  if (budget.left <= 0) budget.plain = false;
  return out;
}

const NOT_PLAIN = Symbol('not plain data');

/**
 * A detached copy of plain data: primitives, and arrays and plain objects of them, all the way
 * down. A value with anything else in it (a class instance, a function, a typed array, a DOM
 * object, a getter) is `NOT_PLAIN`, whole, and so is data past the budget: a shell keeps
 * settings, never content.
 */
function plainOrNot(value: unknown): unknown {
  const budget: Budget = { left: PLAIN_BUDGET, plain: true };
  const copy = plainCopy(value, budget, 0);
  return budget.plain ? copy : NOT_PLAIN;
}

function plain(value: unknown): unknown {
  const copy = plainOrNot(value);
  return copy === NOT_PLAIN ? undefined : copy;
}

function nothing(): undefined {
  return undefined;
}

function settledNothing(): Promise<undefined> {
  return Promise.resolve(undefined);
}

function emptyList(): unknown[] {
  return [];
}

/**
 * What a method is left as: an empty list where it is named as returning one, a resolved
 * promise where it was an `async` function, and otherwise nothing.
 */
function inert(method: object, key: PropertyKey, lists: readonly string[]): () => unknown {
  if (typeof key === 'string' && lists.includes(key)) return emptyList;
  const made = (method as { constructor?: { name?: string } }).constructor?.name;
  return made === 'AsyncFunction' ? settledNothing : nothing;
}

/** The most members a stand-in takes from one object, own and inherited. */
const STAND_IN_MEMBERS = 400;

/**
 * An inert stand-in for one of the view's own objects (its walker, its vehicles, its viewer):
 * a new object with the same member names, whose methods do nothing and whose properties keep
 * their last value where that was plain data and read as `undefined` otherwise. Getters are
 * read once, on the object itself. The object is neither changed nor kept. A list of such
 * objects is left an empty list; a map, a typed array or a DOM object is left `undefined`.
 */
function standIn(value: object, lists: readonly string[]): unknown {
  if (Array.isArray(value)) return [];
  if (Object.prototype.toString.call(value) !== '[object Object]') return undefined;
  const out: Record<PropertyKey, unknown> = {};
  let members = 0;
  let source: object | null = value;
  for (let hops = 0; source !== null && source !== Object.prototype && hops < 8; hops++) {
    for (const key of Reflect.ownKeys(source)) {
      if (key === 'constructor' || Object.hasOwn(out, key)) continue;
      if (members++ >= STAND_IN_MEMBERS) return out;
      const descriptor = Object.getOwnPropertyDescriptor(source, key);
      if (descriptor === undefined) continue;
      let member: unknown;
      if ('value' in descriptor) {
        member = descriptor.value;
      } else {
        try {
          member = descriptor.get?.call(value);
        } catch {
          member = undefined;
        }
      }
      out[key] = typeof member === 'function' ? inert(member, key, lists) : plain(member);
    }
    source = Object.getPrototypeOf(source) as object | null;
  }
  return out;
}

/** Bound to the value a method goes on returning; each caller gets a copy of its own. */
function answer(value: unknown): unknown {
  return plain(value);
}

function settledAnswer(value: unknown): Promise<unknown> {
  return Promise.resolve(plain(value));
}

/** What a disposed handle goes on answering, by method name. Values are plain data. */
export interface DisposedShellAnswers {
  /** Methods that go on returning a value (a copy of it each call). */
  returns?: Readonly<Record<string, unknown>>;
  /** Methods that go on returning a promise of a value. */
  resolves?: Readonly<Record<string, unknown>>;
  /**
   * Names of methods that return a list, on the handle or on any of its objects: each goes on
   * returning an empty one. Host code reads a list without asking whether there is one
   * (`view.vehicles.list().map(…)`), so a list must stay a list.
   */
  lists?: readonly string[];
}

/**
 * Empty `handle` in place. Afterwards:
 *
 * - a method named in `answers` returns (or resolves with) a copy of the value given for it,
 *   or an empty list if it is named in `lists`;
 * - any other method does nothing and returns `undefined`, or a resolved promise if it was an
 *   `async` function;
 * - a property (a getter is read once, now) keeps plain data (a mode, a setting, a small list);
 * - a property that was one of the view's own objects is left an inert stand-in for it, with
 *   the same member names: methods that do nothing, plain values kept, anything deeper
 *   `undefined`.
 *
 * Call it after everything the handle's methods reach has been torn down: the getters are read
 * as the last thing the view does. Objects the handle gave out earlier are not touched; a host
 * that keeps one of those keeps what it holds.
 */
export function leaveDisposedShell(handle: object, answers: DisposedShellAnswers = {}): void {
  const returns = answers.returns ?? {};
  const resolves = answers.resolves ?? {};
  const lists = answers.lists ?? [];
  for (const key of Reflect.ownKeys(handle)) {
    const descriptor = Object.getOwnPropertyDescriptor(handle, key);
    if (descriptor === undefined || descriptor.configurable !== true) continue;
    let value: unknown;
    if ('value' in descriptor) {
      value = descriptor.value;
    } else {
      try {
        value = descriptor.get?.call(handle);
      } catch {
        value = undefined;
      }
    }
    let left: unknown;
    if (typeof value !== 'function') {
      left = plainOrNot(value);
      if (left === NOT_PLAIN)
        left = typeof value === 'object' && value !== null ? standIn(value, lists) : undefined;
    } else if (typeof key === 'string' && Object.hasOwn(returns, key))
      left = answer.bind(undefined, plain(returns[key]));
    else if (typeof key === 'string' && Object.hasOwn(resolves, key))
      left = settledAnswer.bind(undefined, plain(resolves[key]));
    else left = inert(value, key, lists);
    Object.defineProperty(handle, key, {
      value: left,
      writable: false,
      enumerable: descriptor.enumerable ?? true,
      configurable: true,
    });
  }
}
