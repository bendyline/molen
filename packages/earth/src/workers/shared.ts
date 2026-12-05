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
import { installMaterialBakeWorker } from '@bendyline/molen-materials';
import {
  installTerrainElevationWorker,
  installTerrainLandcoverWorker,
  installTerrainSemanticDecoderWorker,
  installTerrainSurfaceWorker,
  setScratchPoolBytes,
} from '@bendyline/molen-terrain/client';
import { installWorldgenWorker } from '@bendyline/molen-worldgen-earth/worker';

/** The page's request to serve one role over a port. */
interface SharedRoleRequest {
  molenShared?: { role: string; port: MessagePort };
}

const INSTALL: Record<string, (port: never) => unknown> = {
  elevation: installTerrainElevationWorker,
  landcover: installTerrainLandcoverWorker,
  surface: installTerrainSurfaceWorker,
  worldgen: installWorldgenWorker,
  material: installMaterialBakeWorker,
  semantic: installTerrainSemanticDecoderWorker,
};

// Install only inside a worker; importing the entry anywhere else (a bundler scan, Node) is a no-op.
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  // This worker serves a page short of memory. What its scratch pool keeps is live data, and
  // WebKit sizes the worker's heap at about twice that: 8 MiB here, where a worker of its own
  // keeps 32. Larger working arrays are freed as each build gives them back.
  setScratchPoolBytes(8 * 1024 * 1024);
  self.addEventListener('message', (event: MessageEvent<SharedRoleRequest>) => {
    const request = event.data?.molenShared;
    if (request === undefined) return;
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
