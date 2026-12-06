// Worker entry: every Earth view role in one worker. A module worker that is just
// `import '@bendyline/molen-earth/workers/shared';`, created with
// `new Worker(new URL('./shared.worker.ts', import.meta.url), { type: 'module' })` and passed to
// mountEarthView as `workers.shared`. The view uses it in its low-memory profile (`lowMemory`).
//
// Each role is served over its own message port (`sharedEarthWorkers` in the client hands them
// out): the page posts `{ molenShared: { role, port } }` and the role's handler is installed on
// that port, exactly as it would be on a worker of its own.
//
// Why: in WebKit every worker is a separate JavaScript heap with its own compiled copy of the
// code and its own garbage, collected on its own schedule. Six roles in eight workers took a
// flight over Sedona to 2.4 GB while it loaded and 1.5 GB settled (iOS ends a page at about
// 1.5 GB); with no workers at all the same flight peaked at 1.2 GB and settled at 0.7 GB.
//
// The same file also runs as a `SharedWorker` (`new SharedWorker(url, { type: 'module', name })`),
// which is how a host moves the worker's memory out of the page's process: an iOS web view on a
// custom-scheme origin runs a `SharedWorker` in a process of its own, and iOS counts each process
// against its own limit. The page then posts its role requests over the worker's port, and
// because a page cannot terminate a `SharedWorker`, it posts `{ molenShared: { close: true } }`
// when its last role is done and the worker closes itself once no page is left.
//
// There the worker can reach nothing but its ports: `fetch`, `import` and IndexedDB all fail. So
// nothing a role does may need them (every byte comes from the page, as it does today), and a
// bundler must emit this entry as one file.
import { installMaterialBakeWorker } from '@bendyline/molen-materials';
import {
  installTerrainElevationWorker,
  installTerrainLandcoverWorker,
  installTerrainSemanticDecoderWorker,
  installTerrainSurfaceWorker,
  setScratchPoolBytes,
} from '@bendyline/molen-terrain/client';
import { installWorldgenWorker } from '@bendyline/molen-worldgen-earth/worker';

/** What the page posts: one role to serve over a port, a liveness check, or its goodbye. */
interface SharedRequest {
  molenShared?: { role?: string; port?: MessagePort; ping?: number; close?: boolean };
}

/** Where a page's requests arrive: the worker itself, or a `SharedWorker`'s port to that page. */
interface PageLink {
  postMessage(message: unknown): void;
  addEventListener(type: 'message', listener: (event: MessageEvent<SharedRequest>) => void): void;
}

const INSTALL: Record<string, (port: never) => unknown> = {
  elevation: installTerrainElevationWorker,
  landcover: installTerrainLandcoverWorker,
  surface: installTerrainSurfaceWorker,
  worldgen: installWorldgenWorker,
  material: installMaterialBakeWorker,
  semantic: installTerrainSemanticDecoderWorker,
};

/** Serve one page's requests; `left` is called when it says it is done. */
function serve(page: PageLink, left?: () => void): void {
  page.addEventListener('message', (event) => {
    const request = event.data?.molenShared;
    if (request === undefined) return;
    // The page asks whether this worker is still there: one in a process of its own can be
    // ended by the system, and nothing tells the page.
    if (request.ping !== undefined) page.postMessage({ molenShared: { pong: request.ping } });
    if (request.close === true) left?.();
    if (request.role === undefined || request.port === undefined) return;
    const install = INSTALL[request.role];
    if (install === undefined) {
      request.port.close();
      return;
    }
    install(request.port as never);
    // A port delivers nothing until it is started; the handler is listening by now.
    request.port.start();
  });
}

// Install only inside a worker; importing the entry anywhere else (a bundler scan, Node) is a no-op.
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  // This worker serves a page short of memory. What its scratch pool keeps is live data, and
  // WebKit sizes the worker's heap at about twice that: 8 MiB here, where a worker of its own
  // keeps 32. Larger working arrays are freed as each build gives them back.
  setScratchPoolBytes(8 * 1024 * 1024);
  if (typeof SharedWorkerGlobalScope !== 'undefined' && self instanceof SharedWorkerGlobalScope) {
    const scope = self;
    const pages = new Set<MessagePort>();
    // A page hears a `Worker`'s uncaught errors as `error` events; a `SharedWorker`'s go nowhere,
    // and on a phone no inspector shows them. Tell the pages: an error fails the roles as it
    // would on a `Worker`, and a rejection nobody handled is at least written down there.
    const tell = (fault: 'error' | 'rejection', message: string): void => {
      for (const page of pages) page.postMessage({ molenShared: { fault, message } });
    };
    scope.addEventListener('error', (event) => {
      const at = event.filename ? ` (${event.filename.split('/').pop()}:${event.lineno})` : '';
      tell('error', `${event.message || 'Uncaught error in the shared Earth worker'}${at}`);
    });
    scope.addEventListener('unhandledrejection', (event) => {
      const reason: unknown = event.reason;
      tell(
        'rejection',
        reason instanceof Error ? `${reason.name}: ${reason.message}` : String(reason),
      );
    });
    scope.addEventListener('connect', (event) => {
      const port = (event as MessageEvent).ports[0];
      if (port === undefined) return;
      pages.add(port);
      serve(port, () => {
        pages.delete(port);
        port.close();
        // Closing is the only way this worker's memory is given back while its page lives on.
        if (pages.size === 0) scope.close();
      });
      port.start();
    });
  } else serve(self as unknown as PageLink);
}
