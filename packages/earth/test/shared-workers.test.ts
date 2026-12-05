import { describe, expect, it } from 'vitest';
import { sharedEarthWorkers } from '../src/client/shared-workers';

/** A stand-in for the shared worker: serves each role's port by echoing with the role's name. */
function fakeShared() {
  const state = { created: 0, terminated: 0, roles: [] as string[] };
  const create = (): Worker => {
    state.created++;
    const worker = {
      postMessage(message: { molenShared?: { role: string; port: MessagePort } }) {
        const request = message.molenShared;
        if (request === undefined) return;
        state.roles.push(request.role);
        request.port.addEventListener('message', (event) =>
          request.port.postMessage({ role: request.role, echo: (event as MessageEvent).data }),
        );
        request.port.start();
      },
      addEventListener() {},
      removeEventListener() {},
      terminate() {
        state.terminated++;
      },
    };
    return worker as unknown as Worker;
  };
  return { state, create };
}

const reply = (worker: Worker): Promise<unknown> =>
  new Promise((resolve) => {
    worker.addEventListener('message', (event) => resolve((event as MessageEvent).data), {
      once: true,
    });
  });

describe('shared Earth workers', () => {
  it('serves every role from one worker, each over its own port', async () => {
    const { state, create } = fakeShared();
    const workers = sharedEarthWorkers(create);
    expect(state.created).toBe(0);
    const surface = workers.surface();
    const worldgen = workers.worldgen();
    const second = workers.surface();
    expect(state.created).toBe(1);
    expect(state.roles).toEqual(['surface', 'worldgen', 'surface']);
    expect(workers.open).toBe(3);

    const answers = Promise.all([reply(surface), reply(worldgen), reply(second)]);
    surface.postMessage({ id: 1 });
    worldgen.postMessage({ id: 2 }, []);
    second.postMessage({ id: 3 });
    expect(await answers).toEqual([
      { role: 'surface', echo: { id: 1 } },
      { role: 'worldgen', echo: { id: 2 } },
      { role: 'surface', echo: { id: 3 } },
    ]);

    surface.terminate();
    surface.terminate();
    worldgen.terminate();
    expect(state.terminated).toBe(0);
    second.terminate();
    expect(state.terminated).toBe(1);
    expect(workers.open).toBe(0);
  });

  it('starts the shared worker again when a role is asked for after it ended', () => {
    const { state, create } = fakeShared();
    const workers = sharedEarthWorkers(create);
    workers.elevation().terminate();
    expect([state.created, state.terminated]).toEqual([1, 1]);
    const again = workers.material();
    expect(state.created).toBe(2);
    again.terminate();
    expect(state.terminated).toBe(2);
  });

  it('delivers through onmessage too', async () => {
    const { create } = fakeShared();
    const semantic = sharedEarthWorkers(create).semantic();
    const got = new Promise((resolve) => {
      semantic.onmessage = (event) => resolve(event.data);
    });
    semantic.postMessage('tile');
    expect(await got).toEqual({ role: 'semantic', echo: 'tile' });
    semantic.terminate();
  });
});
