// A disposed renderer lets go of the objects it drew.
//
// A three.js renderer listens for the `dispose` event of every material, geometry, texture and
// render target it draws, to free what it built for them. Its own `dispose()` frees what it built
// and leaves those listeners where they are (r184–r186, WebGL and WebGPU). Each listener is a
// function inside the renderer, so an object that outlives the renderer keeps all of it
// reachable: its graphics context, its canvas and, in a browser, the page tree the canvas was
// taken out of, with whatever that tree's handlers reference.
//
// Molen shares materials, geometries and textures between views at module level (the tunnel
// fittings, the instanced box, the default tree and building materials: about 35 of them), so a
// page kept every view it had closed. A closed Earth view left about 210 MB behind it in WebKit,
// and a page that opened and closed three had all three (2026-12-06).
//
// Here each renderer keeps a ledger of the `dispose` listeners added while it is at work, and
// when it is disposed takes those still in place off their objects. Three removes a listener
// itself when its object is disposed, which also strikes it from the ledger. The ledger holds
// its objects weakly: one nothing else holds is collected as before.
//
// The listeners are seen by wrapping `EventDispatcher.prototype.addEventListener` and
// `removeEventListener` once, when the first renderer is installed; three's own functions still
// do the work and see the same arguments. A renderer is "at work" inside the methods named in
// `WORK`. A listener added from anywhere else is not the renderer's and is left alone, as is one
// a renderer adds after an `await` inside an asynchronous method (WebGPU's `renderAsync`).
//
// Whatever subscribes to `dispose` while a renderer is at work counts as that renderer's, so a
// callback three calls during a render (`onBeforeRender`, `onBeforeCompile`) must not add a
// `dispose` listener that should outlive the renderer. Nothing in molen does.

import { EventDispatcher } from 'three';

type Listener = (event: never) => void;
type Subscribe = (this: object, type: string, listener: Listener) => void;
type Method = (this: unknown, ...args: unknown[]) => unknown;

/** One renderer's listeners: the objects that carry them, each held weakly. */
interface Ledger {
  readonly targets: Set<WeakRef<object>>;
  /** The size at which `targets` is next cleared of objects that have been collected. */
  sweepAt: number;
  released: boolean;
}

/** An object's ledgered `dispose` listeners, each with the ledger it belongs to. */
interface Entry {
  readonly ref: WeakRef<object>;
  readonly owners: Map<Listener, Ledger>;
}

/** A three.js object that announces its disposal. */
export interface DisposeTarget {
  addEventListener(type: 'dispose', listener: never): void;
}

/**
 * The renderer methods that begin work on scene objects, textures or render targets, on either
 * three renderer. Everything three subscribes to happens inside one of them. Not
 * `renderBufferDirect`: three calls it once per draw from inside `render`, which is already here.
 */
const WORK = [
  'render',
  'renderAsync',
  'compile',
  'compileAsync',
  'compute',
  'computeAsync',
  'clear',
  'clearAsync',
  'setRenderTarget',
  'initRenderTarget',
  'initTexture',
  'initTextureAsync',
  'copyFramebufferToTexture',
  'copyTextureToTexture',
  'readRenderTargetPixels',
  'readRenderTargetPixelsAsync',
] as const;

const SWEEP_FLOOR = 1024;
const ledgers = new WeakMap<object, Ledger>();
const entries = new WeakMap<object, Entry>();
/** The ledger of the renderer at work now, if one is. */
let current: Ledger | undefined;
/** Three's own `addEventListener` and `removeEventListener`, once the dispatcher is watched. */
let subscribe: Subscribe | undefined;
let unsubscribe: Subscribe | undefined;

/** Whether `object[name] = value` can succeed: not an accessor without a setter. */
function assignable(object: object, name: string): boolean {
  for (let owner: object | null = object; owner !== null; owner = Object.getPrototypeOf(owner)) {
    const descriptor = Object.getOwnPropertyDescriptor(owner, name);
    if (descriptor === undefined) continue;
    if ('value' in descriptor) return owner !== object || descriptor.writable === true;
    return descriptor.set !== undefined;
  }
  return true;
}

/**
 * Have `renderer` (a three.js `WebGLRenderer` or `WebGPURenderer`) take back, when it is
 * disposed, the `dispose` listeners it left on objects that outlive it. Call it on every three
 * renderer as soon as it is made; a second call for the same renderer does nothing.
 */
export function installRendererListenerRelease(renderer: object): void {
  if (ledgers.has(renderer)) return;
  watchEventDispatcher();
  const ledger: Ledger = { targets: new Set(), sweepAt: SWEEP_FLOOR, released: false };
  ledgers.set(renderer, ledger);
  const methods = renderer as Record<string, unknown>;
  for (const name of WORK) {
    // WebGPURenderer's `compile` is a getter for `compileAsync` (wrapped here already): assigning
    // over it threw, and WebGPU failed to start.
    if (!assignable(renderer, name)) continue;
    const method = methods[name];
    if (typeof method === 'function') methods[name] = atWork(method as Method, ledger);
  }
  const dispose = methods.dispose;
  if (typeof dispose !== 'function') return;
  methods.dispose = function (this: unknown, ...args: unknown[]): unknown {
    try {
      return (dispose as Method).apply(this, args);
    } finally {
      release(ledger);
    }
  };
}

/**
 * Subscribe `listener` to `target`'s `dispose` event as one of `renderer`'s own: it comes off
 * when the renderer is disposed, if the target has not been disposed first. For what molen keeps
 * per renderer about objects it does not own (kept draw lists). Without
 * `installRendererListenerRelease` on the renderer this is a plain `addEventListener`.
 */
export function listenForRenderer(
  renderer: object,
  target: DisposeTarget,
  listener: Listener,
): void {
  target.addEventListener('dispose', listener as never);
  const ledger = ledgers.get(renderer);
  if (ledger !== undefined && !ledger.released) record(target, listener, ledger);
}

/** `method`, with the `dispose` listeners added during a call entered in `ledger`. */
function atWork(method: Method, ledger: Ledger): Method {
  return function (this: unknown, ...args: unknown[]): unknown {
    // Already at work (a render that sets a render target), or disposed and out of use.
    if (current === ledger || ledger.released) return method.apply(this, args);
    const outer = current;
    current = ledger;
    try {
      return method.apply(this, args);
    } finally {
      current = outer;
    }
  };
}

// The two functions that stand in for three's are declared here, at module level, and only ever
// passed around by name. They live as long as the page, and a function keeps the whole scope it
// was made in: made inside a call that installs a renderer, they would keep that renderer for
// good. A helper function of its own is not enough, because a minifier folds a function that is
// called once into its caller (Terser did, 2026-12-06). A function passed by name cannot be moved.

/** In place of `EventDispatcher.prototype.addEventListener`. */
function addWatched(this: object, type: string, listener: Listener): void {
  subscribe?.call(this, type, listener);
  if (current !== undefined && type === 'dispose') record(this, listener, current);
}

/** In place of `EventDispatcher.prototype.removeEventListener`. */
function removeWatched(this: object, type: string, listener: Listener): void {
  unsubscribe?.call(this, type, listener);
  if (type === 'dispose') forget(this, listener);
}

/** Put the two above in the place of three's subscribe and unsubscribe, once. */
function watchEventDispatcher(): void {
  if (unsubscribe !== undefined) return;
  const dispatcher = EventDispatcher.prototype as unknown as {
    addEventListener: Subscribe;
    removeEventListener: Subscribe;
  };
  subscribe = dispatcher.addEventListener;
  unsubscribe = dispatcher.removeEventListener;
  dispatcher.addEventListener = addWatched;
  dispatcher.removeEventListener = removeWatched;
}

function record(target: object, listener: Listener, ledger: Ledger): void {
  let entry = entries.get(target);
  if (entry === undefined) {
    entry = { ref: new WeakRef(target), owners: new Map() };
    entries.set(target, entry);
  }
  entry.owners.set(listener, ledger);
  ledger.targets.add(entry.ref);
  if (ledger.targets.size >= ledger.sweepAt) sweep(ledger);
}

function forget(target: object, listener: Listener): void {
  const entry = entries.get(target);
  const ledger = entry?.owners.get(listener);
  if (entry === undefined || ledger === undefined) return;
  entry.owners.delete(listener);
  for (const owner of entry.owners.values()) if (owner === ledger) return;
  ledger.targets.delete(entry.ref);
  if (entry.owners.size === 0) entries.delete(target);
}

/** Drop the objects that were collected without being disposed. */
function sweep(ledger: Ledger): void {
  for (const ref of ledger.targets) if (ref.deref() === undefined) ledger.targets.delete(ref);
  ledger.sweepAt = Math.max(SWEEP_FLOOR, ledger.targets.size * 2);
}

function release(ledger: Ledger): void {
  ledger.released = true;
  for (const ref of ledger.targets) {
    const target = ref.deref();
    const entry = target === undefined ? undefined : entries.get(target);
    if (target === undefined || entry === undefined) continue;
    for (const [listener, owner] of entry.owners) {
      if (owner !== ledger) continue;
      entry.owners.delete(listener);
      unsubscribe?.call(target, 'dispose', listener);
    }
    if (entry.owners.size === 0) entries.delete(target);
  }
  ledger.targets.clear();
}
