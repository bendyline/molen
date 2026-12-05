// One worker for every Earth view role: the low-memory profile's alternative to a worker per role.
// `sharedEarthWorkers(create)` returns role factories (`EarthViewWorkers`) whose "workers" are
// message ports into a single worker running `@bendyline/molen-earth/workers/shared`, so the
// pools and bridges that expect a `Worker` per role work unchanged.
//
// Why: see workers/shared.ts. In WebKit each worker is its own heap, compiled code and garbage;
// one shared worker keeps the work off the page's thread at a fraction of the memory. It trades
// throughput for it (the roles take turns on one thread), which the low-memory profile's bounded
// loads in flight already assume.

import type { EarthViewWorkers } from './worldgen';

/** The roles a shared worker serves. */
export type EarthWorkerRole =
  | 'elevation'
  | 'landcover'
  | 'surface'
  | 'worldgen'
  | 'material'
  | 'semantic';

type Listener = EventListenerOrEventListenerObject;

/**
 * A `Worker` facade over one role's port. `postMessage` and `message` events go through the port
 * (started when the first listener is added, so no reply is missed); `error` events are the
 * shared worker's; `terminate` closes the port and releases the shared worker.
 */
function portWorker(port: MessagePort, shared: Worker, release: () => void): Worker {
  let started = false;
  let closed = false;
  const start = (): void => {
    if (started) return;
    started = true;
    port.start();
  };
  const facade = {
    postMessage(message: unknown, transfer?: Transferable[] | StructuredSerializeOptions): void {
      if (closed) return;
      if (Array.isArray(transfer)) port.postMessage(message, transfer);
      else port.postMessage(message, transfer ?? {});
    },
    addEventListener(
      type: string,
      listener: Listener,
      options?: boolean | AddEventListenerOptions,
    ): void {
      if (type === 'error') shared.addEventListener(type, listener, options);
      else port.addEventListener(type, listener, options);
      if (type === 'message') start();
    },
    removeEventListener(
      type: string,
      listener: Listener,
      options?: boolean | EventListenerOptions,
    ): void {
      if (type === 'error') shared.removeEventListener(type, listener, options);
      else port.removeEventListener(type, listener, options);
    },
    dispatchEvent: (event: Event): boolean => port.dispatchEvent(event),
    terminate(): void {
      if (closed) return;
      closed = true;
      port.close();
      release();
    },
    get onmessage() {
      return port.onmessage;
    },
    // Assigning `onmessage` starts a port by itself.
    set onmessage(handler: MessagePort['onmessage']) {
      port.onmessage = handler;
      started = true;
    },
    get onmessageerror() {
      return port.onmessageerror;
    },
    set onmessageerror(handler: MessagePort['onmessageerror']) {
      port.onmessageerror = handler;
    },
    onerror: null as Worker['onerror'],
  };
  return facade as unknown as Worker;
}

/** The role factories of `sharedEarthWorkers`, and how many of its ports are open. */
export type SharedEarthWorkers = Required<Omit<EarthViewWorkers, 'shared'>> & {
  /** Ports open into the shared worker (0 when it is not running). */
  readonly open: number;
};

/**
 * Role factories that all run in one worker. `create` starts the shared worker (a module worker
 * importing `@bendyline/molen-earth/workers/shared`) when the first role is asked for; it is
 * terminated when the last role's "worker" is, and started again if a role is asked for later.
 */
export function sharedEarthWorkers(create: () => Worker): SharedEarthWorkers {
  let shared: Worker | undefined;
  let open = 0;
  const role = (name: EarthWorkerRole) => (): Worker => {
    shared ??= create();
    const worker = shared;
    const channel = new MessageChannel();
    worker.postMessage({ molenShared: { role: name, port: channel.port2 } }, [channel.port2]);
    open++;
    return portWorker(channel.port1, worker, () => {
      open--;
      if (open === 0 && shared === worker) {
        worker.terminate();
        shared = undefined;
      }
    });
  };
  return {
    elevation: role('elevation'),
    landcover: role('landcover'),
    surface: role('surface'),
    worldgen: role('worldgen'),
    material: role('material'),
    semantic: role('semantic'),
    get open() {
      return open;
    },
  };
}
