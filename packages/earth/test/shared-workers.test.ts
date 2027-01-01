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

/**
 * A stand-in for a `SharedWorker` and the script behind it: the page's end of a channel is its
 * `port`, and the other end answers as `workers/shared.ts` does (roles, checks with the start's
 * `instance` and its count of `roles`, the goodbye) until `silent` is set, which is what a worker
 * whose process has been ended looks like. `restart()` is WebKit starting it again on the same
 * port: a new instance that has had none of the roles. `dropRoles` loses role requests on the
 * way; `legacy` answers as an older worker did, with no instance or count.
 */
function fakeSharedWorker() {
  const state = {
    names: [] as string[],
    roles: [] as string[],
    closed: 0,
    silent: false,
    dropRoles: false,
    legacy: false,
    instance: 'first',
    served: 0,
    workers: [] as EventTarget[],
    restart() {
      state.instance = `start-${Math.random()}`;
      state.served = 0;
    },
  };
  const create = (name: string): SharedWorker => {
    state.names.push(name);
    const channel = new MessageChannel();
    const inside = channel.port2;
    inside.addEventListener('message', (event) => {
      const request = (event as MessageEvent).data?.molenShared;
      if (request === undefined || state.silent) return;
      if (request.ping !== undefined)
        inside.postMessage({
          molenShared: {
            pong: request.ping,
            ...(state.legacy ? {} : { instance: state.instance, roles: state.served }),
            semanticCache: { hits: 3, misses: 1, entries: 1, bytes: 30, peakBytes: 90 },
          },
        });
      if (request.close === true) state.closed++;
      if (request.role === undefined || state.dropRoles) return;
      state.served++;
      state.roles.push(request.role);
      const port: MessagePort = request.port;
      port.addEventListener('message', (message) =>
        port.postMessage({ role: request.role, echo: (message as MessageEvent).data }),
      );
      port.start();
    });
    inside.start();
    const worker = Object.assign(new EventTarget(), { port: channel.port1 });
    state.workers.push(worker);
    return worker as unknown as SharedWorker;
  };
  return { state, create };
}

const until = async (condition: () => boolean): Promise<void> => {
  for (let i = 0; i < 400 && !condition(); i++) await new Promise((r) => setTimeout(r, 5));
  expect(condition()).toBe(true);
};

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

  it('gives each start a name of its own', () => {
    const { state, create } = fakeSharedWorker();
    const workers = sharedEarthWorkers(create);
    workers.elevation().terminate();
    workers.elevation().terminate();
    expect(state.names).toHaveLength(2);
    expect(state.names[0]).not.toBe(state.names[1]);
  });

  it('serves the roles of a SharedWorker through its port and asks it to close', async () => {
    const { state, create } = fakeSharedWorker();
    const workers = sharedEarthWorkers(create);
    const surface = workers.surface();
    const worldgen = workers.worldgen();
    expect(state.names).toHaveLength(1);

    const answers = Promise.all([reply(surface), reply(worldgen)]);
    surface.postMessage({ id: 1 });
    worldgen.postMessage({ id: 2 });
    expect(await answers).toEqual([
      { role: 'surface', echo: { id: 1 } },
      { role: 'worldgen', echo: { id: 2 } },
    ]);
    expect(state.roles).toEqual(['surface', 'worldgen']);

    surface.terminate();
    expect(state.closed).toBe(0);
    worldgen.terminate();
    await until(() => state.closed === 1);
    expect(workers.open).toBe(0);
  });

  it('keeps a SharedWorker that answers its checks', async () => {
    const { create } = fakeSharedWorker();
    const lost: Error[] = [];
    const workers = sharedEarthWorkers(create, {
      heartbeatMs: 10,
      missedHeartbeats: 10,
      onLost: (error) => lost.push(error),
    });
    const semantic = workers.semantic();
    await until(() => workers.semanticCache?.hits === 3);
    expect(workers.semanticCache?.peakBytes).toBe(90);
    const answer = reply(semantic);
    semantic.postMessage('tile');
    expect(await answer).toEqual({ role: 'semantic', echo: 'tile' });
    expect(lost).toEqual([]);
    semantic.terminate();
    expect(workers.semanticCache).toBeUndefined();
  });

  it('fails the roles of a SharedWorker that stops answering, and starts another', async () => {
    const { state, create } = fakeSharedWorker();
    const lost: Error[] = [];
    const workers = sharedEarthWorkers(create, {
      heartbeatMs: 5,
      missedHeartbeats: 3,
      onLost: (error) => lost.push(error),
    });
    const surface = workers.surface();
    const failures: string[] = [];
    let gone: unknown;
    surface.addEventListener('error', (event) => {
      failures.push((event as unknown as { message: string }).message);
      gone = (event as unknown as { lost?: boolean }).lost;
    });
    state.silent = true;
    await until(() => lost.length === 1);
    expect(failures).toHaveLength(1);
    // Its clients are told it will answer nothing more, though it has answered before.
    expect(gone).toBe(true);
    expect(failures[0]).toMatch(/stopped answering/);
    expect(workers.open).toBe(0);
    // The lost worker's role has nothing left to release.
    surface.terminate();
    expect(workers.open).toBe(0);

    state.silent = false;
    const again = workers.surface();
    expect(state.names).toHaveLength(2);
    const answer = reply(again);
    again.postMessage({ id: 9 });
    expect(await answer).toEqual({ role: 'surface', echo: { id: 9 } });
    again.terminate();
    await until(() => state.closed === 1);
  });

  it('fails the roles of a SharedWorker started again on the same port, which still answers', async () => {
    const { state, create } = fakeSharedWorker();
    const lost: Error[] = [];
    const workers = sharedEarthWorkers(create, {
      heartbeatMs: 5,
      missedHeartbeats: 50,
      onLost: (error) => lost.push(error),
    });
    const surface = workers.surface();
    const failures: string[] = [];
    surface.addEventListener('error', (event) =>
      failures.push((event as unknown as { message: string }).message),
    );
    await until(() => workers.semanticCache !== undefined);
    expect(lost).toEqual([]);
    // The system ends its process and WebKit starts it again: it answers every check.
    state.restart();
    await until(() => lost.length === 1);
    expect(lost[0]?.message).toMatch(/started again/);
    expect(failures).toHaveLength(1);
    expect(workers.open).toBe(0);
    surface.terminate();
  });

  it('fails the roles of a SharedWorker that answers but never had them', async () => {
    const { state, create } = fakeSharedWorker();
    const lost: Error[] = [];
    const workers = sharedEarthWorkers(create, {
      heartbeatMs: 5,
      missedHeartbeats: 50,
      onLost: (error) => lost.push(error),
    });
    const first = workers.elevation();
    await until(() => workers.semanticCache !== undefined);
    // A role asked for now never reaches the worker that answers the checks after it.
    state.dropRoles = true;
    const second = workers.landcover();
    await until(() => lost.length === 1);
    expect(lost[0]?.message).toMatch(/lost its roles \(serves 1 of 2\)/);
    first.terminate();
    second.terminate();
  });

  it('keeps a SharedWorker that answers as an older worker did, without its instance or roles', async () => {
    const { state, create } = fakeSharedWorker();
    state.legacy = true;
    state.dropRoles = true;
    const lost: Error[] = [];
    const workers = sharedEarthWorkers(create, {
      heartbeatMs: 5,
      missedHeartbeats: 50,
      onLost: (error) => lost.push(error),
    });
    const surface = workers.surface();
    for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 5));
    expect(workers.semanticCache?.hits).toBe(3);
    expect(lost).toEqual([]);
    surface.terminate();
  });

  it('reports a SharedWorker whose script fails to start', () => {
    const { state, create } = fakeSharedWorker();
    const lost: Error[] = [];
    const workers = sharedEarthWorkers(create, { onLost: (error) => lost.push(error) });
    const material = workers.material();
    const failures: Event[] = [];
    material.addEventListener('error', (event) => failures.push(event));
    state.workers[0]?.dispatchEvent(new Event('error'));
    expect(failures).toHaveLength(1);
    expect(lost).toHaveLength(1);
    expect(workers.open).toBe(0);
    material.terminate();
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
