// One worker for every Earth view role: the low-memory profile's alternative to a worker per role.
// `sharedEarthWorkers(create)` returns role factories (`EarthViewWorkers`) whose "workers" are
// message ports into a single worker running `@bendyline/molen-earth/workers/shared`, so the
// pools and bridges that expect a `Worker` per role work unchanged.
//
// Why: see workers/shared.ts. In WebKit each worker is its own heap, compiled code and garbage;
// one shared worker keeps the work off the page's thread at a fraction of the memory. It trades
// throughput for it (the roles take turns on one thread), which the low-memory profile's bounded
// loads in flight already assume.
//
// The one worker may be a `Worker` or a `SharedWorker`. A `Worker` lives in the page's process and
// its heap counts against the page's memory limit. An iOS web view on a custom-scheme origin (a
// Capacitor app) runs a `SharedWorker` in a process of its own, with its own limit, which is the
// reason to pass one there: on an iPhone 14 Pro Max a `SharedWorker` held 1,184 MB beside a page
// holding 1,088 MB, where one process is ended at about 1.5 GB. It costs a copy for every array
// that crosses (a transfer between processes is not free), a worker that can reach nothing but
// its ports, and one the page cannot terminate and is not told about when the system ends it: so
// this module asks it to close, and checks that it still answers. See
// docs-src/guide/webkit-memory.md, "The worker in a process of its own".
//
// An answer alone is not enough. WebKit can start a `SharedWorker` again after its process ends
// and connect the page's port to the new one, which answers every check while the roles' ports
// went with the old process: on an iPhone and an iPad (2026-12-16) loads then waited for minutes
// and nothing failed. So each answer says which start of the worker gave it (`instance`) and how
// many roles that start has been given on this port (`roles`), and the link counts the worker
// lost when the instance changes or it serves fewer roles than were asked for before the check.

import type { EarthViewWorkers } from './worldgen';

/** The roles a shared worker serves. */
export type EarthWorkerRole =
  | 'elevation'
  | 'landcover'
  | 'surface'
  | 'worldgen'
  | 'material'
  | 'semantic';

/**
 * Starts the one worker: a module `Worker`, or a module `SharedWorker` to keep its memory out of
 * the page's process. `name` is unique to each start and is meant for the `SharedWorker`
 * constructor: a `SharedWorker` is found by its address and name, and a new view must not be
 * handed the worker a disposed one has just asked to close.
 */
export type CreateSharedEarthWorker = (name: string) => Worker | SharedWorker;

/** Options of `sharedEarthWorkers`. */
export interface SharedEarthWorkersOptions {
  /**
   * A `SharedWorker` is of no more use: it stopped answering (its process was ended), its script
   * failed to start, or it raised an error nothing in it caught. Every role's "worker" has had an
   * `error` event by now, so work in flight has failed rather than hung, and the next role asked
   * for starts a new worker. A `Worker` never reports this.
   */
  onLost?: (error: Error) => void;
  /** How often a `SharedWorker` is asked whether it is there, in ms (default 2,000). */
  heartbeatMs?: number;
  /**
   * Checks in a row with no answer before a `SharedWorker` counts as lost (default 15, half a
   * minute). Its one thread answers between builds, and a build can take seconds; checks are
   * only made while the page itself is running, so a suspended app does not count against it.
   */
  missedHeartbeats?: number;
}

type Listener = EventListenerOrEventListenerObject;

/** What a `SharedWorker` posts back on its own port: an answered check, or a fault of its own. */
type SemanticCacheStats = ReturnType<
  ReturnType<typeof import('@bendyline/molen-terrain/client').createTerrainSemanticReader>['stats']
>;
interface SharedWorkerNote {
  semanticCache?: SemanticCacheStats;
  pong?: number;
  /** Which start of the worker answered (a random id it made when it started). */
  instance?: string;
  /** Role requests that start has had on this page's port. */
  roles?: number;
  fault?: 'error' | 'rejection';
  message?: string;
}

/** The one worker as its roles use it, whichever kind it is. */
interface SharedLink {
  readonly semanticCache?: SemanticCacheStats | undefined;
  /** Ask for a role, over the worker itself or a `SharedWorker`'s port. */
  post(message: unknown, transfer: Transferable[]): void;
  /** Where `error` is heard: a failed script, an uncaught error, or the worker lost. */
  readonly errors: EventTarget;
  /** End the worker: terminate it, or ask a `SharedWorker` to close itself. */
  end(): void;
}

const isSharedWorker = (worker: Worker | SharedWorker): worker is SharedWorker => 'port' in worker;

function workerLink(worker: Worker): SharedLink {
  return {
    post: (message, transfer) => worker.postMessage(message, transfer),
    errors: worker,
    end: () => worker.terminate(),
  };
}

function sharedWorkerLink(
  worker: SharedWorker,
  options: SharedEarthWorkersOptions,
  lost: (error: Error) => void,
): SharedLink {
  const every = options.heartbeatMs ?? 2000;
  const allowed = options.missedHeartbeats ?? 15;
  const port = worker.port;
  let sent = 0;
  let answered = 0;
  let ended = false;
  /** Roles asked for over this port so far, and at the time each unanswered check was sent. */
  let rolesPosted = 0;
  const rolesAtCheck = new Map<number, number>();
  /** The start of the worker that first answered. */
  let instance: string | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  const stop = (): void => {
    ended = true;
    if (timer !== undefined) clearInterval(timer);
    port.removeEventListener('message', heard);
    worker.removeEventListener('error', failed);
  };
  const lose = (message: string): void => {
    if (ended) return;
    stop();
    port.close();
    // The pools listen for `error` on their worker and fail what they have in flight. `lost`: its
    // port is closed, so unlike after an exception in a `Worker`, nothing more will be answered.
    worker.dispatchEvent(Object.assign(new Event('error'), { message, lost: true }));
    lost(new Error(message));
  };
  let semanticCache: SemanticCacheStats | undefined;
  function heard(event: MessageEvent<{ molenShared?: SharedWorkerNote }>): void {
    const note = event.data?.molenShared;
    if (note === undefined) return;
    if (note.semanticCache) semanticCache = note.semanticCache;
    if (note.pong !== undefined && note.pong > answered) answered = note.pong;
    // A worker started again by the system, answering on the page's port without the roles.
    if (note.instance !== undefined) {
      instance ??= note.instance;
      if (note.instance !== instance) {
        lose('The shared Earth worker was started again (its process was ended)');
        return;
      }
    }
    if (note.pong !== undefined) {
      const asked = rolesAtCheck.get(note.pong);
      for (const check of rolesAtCheck.keys()) if (check <= note.pong) rolesAtCheck.delete(check);
      // Messages on a port arrive in order: every role asked for before this check had reached
      // the worker that answered it.
      if (note.roles !== undefined && asked !== undefined && note.roles < asked) {
        lose(`The shared Earth worker lost its roles (serves ${note.roles} of ${asked})`);
        return;
      }
    }
    // The worker's own uncaught error, which a `Worker` would have raised here as an `error`
    // event; and a rejection nothing in it handled, which would otherwise be seen by nobody.
    if (note.fault === 'error') lose(note.message ?? 'Uncaught error in the shared Earth worker');
    else if (note.fault === 'rejection')
      console.warn(`[molen-earth] shared worker: unhandled rejection: ${note.message}`);
  }
  // A script that fails to load or throws while starting never serves its ports. The pools hear
  // this `error` themselves; the host hears it here.
  function failed(event: Event): void {
    if (ended) return;
    stop();
    port.close();
    lost(new Error((event as ErrorEvent).message || 'The shared Earth worker failed to start'));
  }
  port.addEventListener('message', heard);
  worker.addEventListener('error', failed);
  port.start();
  timer = setInterval(() => {
    if (sent - answered >= allowed)
      lose(`The shared Earth worker stopped answering (${allowed} checks, ${every} ms apart)`);
    else {
      rolesAtCheck.set(++sent, rolesPosted);
      port.postMessage({ molenShared: { ping: sent } });
    }
  }, every);
  return {
    get semanticCache() {
      return semanticCache;
    },
    post: (message, transfer) => {
      if ((message as { molenShared?: { role?: string } } | null)?.molenShared?.role !== undefined)
        rolesPosted++;
      port.postMessage(message, transfer);
    },
    errors: worker,
    end: () => {
      if (ended) return;
      stop();
      port.postMessage({ molenShared: { close: true } });
      port.close();
    },
  };
}

/**
 * A `Worker` facade over one role's port. `postMessage` and `message` events go through the port
 * (started when the first listener is added, so no reply is missed); `error` events are the
 * shared worker's; `terminate` closes the port and releases the shared worker.
 */
function portWorker(port: MessagePort, errors: EventTarget, release: () => void): Worker {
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
      if (type === 'error') errors.addEventListener(type, listener, options);
      else port.addEventListener(type, listener, options);
      if (type === 'message') start();
    },
    removeEventListener(
      type: string,
      listener: Listener,
      options?: boolean | EventListenerOptions,
    ): void {
      if (type === 'error') errors.removeEventListener(type, listener, options);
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
  /** Latest SharedWorker heartbeat. Absent with no sample or a regular Worker. */
  readonly semanticCache?: SemanticCacheStats | undefined;
};

let starts = 0;

/** A name no other start of a shared worker has, on this page or another of the same site. */
function uniqueName(): string {
  const random = Math.floor(Math.random() * 0xffffffff).toString(36);
  return `molen-earth-${++starts}-${Date.now().toString(36)}-${random}`;
}

/**
 * Role factories that all run in one worker. `create` starts the shared worker (a module worker
 * importing `@bendyline/molen-earth/workers/shared`, as a `Worker` or a `SharedWorker`) when the
 * first role is asked for; it is ended when the last role's "worker" is terminated, and started
 * again if a role is asked for later.
 */
export function sharedEarthWorkers(
  create: CreateSharedEarthWorker,
  options: SharedEarthWorkersOptions = {},
): SharedEarthWorkers {
  let shared: SharedLink | undefined;
  let open = 0;
  const begin = (): SharedLink => {
    const worker = create(uniqueName());
    if (!isSharedWorker(worker)) return workerLink(worker);
    const link: SharedLink = sharedWorkerLink(worker, options, (error) => {
      // Roles still open belong to the lost worker; the next one asked for starts another.
      if (shared === link) {
        shared = undefined;
        open = 0;
      }
      options.onLost?.(error);
    });
    return link;
  };
  const role = (name: EarthWorkerRole) => (): Worker => {
    shared ??= begin();
    const link = shared;
    const channel = new MessageChannel();
    link.post({ molenShared: { role: name, port: channel.port2 } }, [channel.port2]);
    open++;
    return portWorker(channel.port1, link.errors, () => {
      // A role of a worker already lost has nothing left to release.
      if (shared !== link) return;
      open--;
      if (open === 0) {
        link.end();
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
    get semanticCache() {
      return shared?.semanticCache;
    },
    get open() {
      return open;
    },
  };
}
