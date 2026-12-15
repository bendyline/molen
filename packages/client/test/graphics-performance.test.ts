import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { AssetCache } from '../src/assets';
import { type AdmissionSample, FrameAdmissionQueue } from '../src/frame-admission';
import { InterpolationBuffer, type InterpTransform } from '../src/interpolation';
import { ThreeSceneBackend } from '../src/three/backend';
import type { Renderer } from '../src/three/renderer';
import { StaticMeshBatches } from '../src/three/static-batches';

const transform = (x: number): InterpTransform => ({ pos: [x, 0, 0], rot: [0, 0, 0, 1] });
/**
 * A clock that never moves, for admission tests about order rather than time. On the real one a
 * job the OS preempts past the 2 ms default budget makes the next flush repay the overrun instead
 * of running a job, and a busy machine failed the exact orders these tests expect.
 */
const frozen = () => 0;

describe('sparse graphics work', () => {
  it('a 99%-static scene samples only the moving 1%, including its final pose', () => {
    const buffer = new InterpolationBuffer(10, { delayTicks: 0.5 });
    buffer.push(0, new Map(Array.from({ length: 10_000 }, (_, i) => [`e${i}`, transform(i)])), 0);
    buffer.sampleActive(100, () => {});
    expect(buffer.lastSampleVisited).toBe(10_000);
    buffer.pushDelta(
      1,
      new Map(Array.from({ length: 100 }, (_, i) => [`e${i}`, transform(i + 10)])),
      100,
    );
    const poses = new Map<string, InterpTransform>();
    buffer.sampleActive(100, (id, t) => poses.set(id, t));
    expect(buffer.lastSampleVisited).toBe(100);
    expect(poses.get('e0')?.pos[0]).toBe(5);
    buffer.sampleActive(150, (id, t) => poses.set(id, t));
    expect(poses.get('e0')?.pos[0]).toBe(10);
    buffer.sampleActive(200, () => {});
    expect(buffer.lastSampleVisited).toBe(0);
    for (let tick = 2; tick < 10; tick++) buffer.pushDelta(tick, new Map(), tick * 100);
    expect(buffer.sampleAt(8.5, 'e500')?.pos[0]).toBe(500);
    expect(buffer.sampleAt(8.5, 'e0')?.pos[0]).toBe(10);
    buffer.activate('e500');
    buffer.sampleActive(1000, () => {});
    expect(buffer.lastSampleVisited).toBe(1);
  });

  it('accounts for promised bytes once through promotion, abort, completion and disposal', async () => {
    const queue = new FrameAdmissionQueue({ schedule: () => {} });
    const hold = queue.reserve(50);
    const hold2 = queue.reserve(20);
    const ctrl = new AbortController();
    const a = queue.run(() => 1, { bytes: 3, priority: 'background' });
    const b = queue.run(() => 2, { bytes: 6, signal: ctrl.signal });
    queue.promote(a);
    expect(queue.pendingBytes).toBe(9);
    ctrl.abort();
    await expect(b).rejects.toThrow('cancelled');
    expect(queue.pendingBytes).toBe(3);
    queue.flush();
    expect(await a).toBe(1);
    expect(queue.pendingBytes).toBe(0);
    expect(queue.peakPendingBytes).toBe(9);
    expect(queue.peakInFlightBytes).toBe(79);
    expect(queue.peakInFlightByLabel).toEqual({ admission: 9, 'host:reserved': 70 });
    const next = queue.run(() => 3, { bytes: 12, label: 'mesh' });
    expect(queue.peakInFlightByLabel).toEqual({ mesh: 12, 'host:reserved': 70 });
    queue.flush();
    await next;
    hold();
    hold();
    expect(queue.reservedBytes).toBe(20);
    expect(() => queue.reserve(-1)).toThrow();
    queue.dispose();
    hold2();
    expect(queue.reservedBytes).toBe(0);
  });

  it('bounds admission by jobs, bytes and elapsed work; cancellation never publishes', async () => {
    let time = 0;
    const queue = new FrameAdmissionQueue({
      maxMilliseconds: 2,
      maxJobs: 3,
      maxBytes: 100,
      now: () => time,
      schedule: () => {},
    });
    const published: number[] = [];
    const first = queue.run(
      () => {
        time += 3;
        published.push(1);
      },
      { bytes: 20 },
    );
    const second = queue.run(() => published.push(2), { bytes: 80 });
    const third = queue.run(() => published.push(3), { bytes: 80 });
    queue.flush();
    expect(published).toEqual([1]);
    // The first job ran a millisecond over its budget, repaid from this frame.
    queue.flush();
    expect(published).toEqual([1]);
    queue.flush();
    expect(published).toEqual([1, 2]);
    const abort = new AbortController();
    const cancelled = queue
      .run(() => published.push(99), { signal: abort.signal })
      .catch((e) => e.name);
    abort.abort();
    expect(await cancelled).toBe('AbortError');
    queue.flush();
    await Promise.all([first, second, third]);
    expect(published).toEqual([1, 2, 3]);
    queue.dispose();
  });

  it('gives work that has waited too long more of each frame, and takes it back once it keeps up', () => {
    let time = 0;
    const queue = new FrameAdmissionQueue({
      maxMilliseconds: 2,
      maxBytes: 100,
      backlog: { afterMs: 400, maxMilliseconds: 8, maxBytes: 400 },
      now: () => time,
      schedule: () => {},
    });
    // Each job takes a millisecond and uploads 50 bytes; a frame comes every 16 ms.
    let done = 0;
    // Jobs still queued at the end are rejected by `dispose`.
    const add = (count: number): void => {
      for (let i = 0; i < count; i++)
        queue
          .run(
            () => {
              time += 1;
              done++;
            },
            { bytes: 50 },
          )
          .catch(() => {});
    };
    const frame = (): number => {
      const before = done;
      queue.flush();
      time += 16;
      return done - before;
    };
    add(200);
    // A fresh queue keeps its ordinary budget: two jobs fill the frame's bytes (and its time).
    expect(frame()).toBe(2);
    // Half a second on, the oldest job has waited past the limit and the budget is growing.
    while (time < 600) frame();
    const growing = frame();
    expect(growing).toBeGreaterThan(2);
    expect(growing).toBeLessThan(8);
    // From twice the limit the frame takes the whole backlog budget: eight 1 ms jobs, 400 bytes.
    while (time < 900) frame();
    expect(frame()).toBe(8);
    // Caught up: new work is a frame old, and gets the ordinary budget again.
    while (queue.pending > 0) frame();
    add(20);
    expect(frame()).toBe(2);
    // Background work waiting its turn is not a backlog.
    while (queue.pending > 0) frame();
    queue.run(() => done++, { priority: 'background', bytes: 50 }).catch(() => {});
    time += 5_000;
    add(20);
    expect(frame()).toBeLessThanOrEqual(3);
    // Without the option, and with it taken away, the budget never grows.
    queue.setLimits({ backlog: undefined });
    add(200);
    time += 5_000;
    expect(frame()).toBe(2);
    expect(() => queue.setLimits({ backlog: { afterMs: 0 } })).toThrow(RangeError);
    queue.dispose();
  });

  it('admits urgent work ahead of normal work, in its own order, within limits set later', () => {
    const queue = new FrameAdmissionQueue({ maxJobs: 1, now: frozen, schedule: () => {} });
    const order: string[] = [];
    for (const name of ['n1', 'n2']) void queue.run(() => order.push(name));
    for (const name of ['u1', 'u2']) void queue.run(() => order.push(name), { priority: 'urgent' });
    void queue.run(() => order.push('b'), { priority: 'background' });
    queue.flush();
    expect(order).toEqual(['u1']);
    queue.setLimits({ maxJobs: 8 });
    queue.flush();
    expect(order).toEqual(['u1', 'u2', 'n1', 'n2', 'b']);
    expect(() => queue.setLimits({ maxBytes: 0 })).toThrow(RangeError);
    queue.dispose();
  });

  it('serves waiting detail during continuous urgent terrain without exceeding frame limits', async () => {
    let time = 0;
    const samples: AdmissionSample[] = [];
    const queue = new FrameAdmissionQueue({
      maxJobs: 1,
      maxBytes: 1,
      now: () => time,
      schedule: () => {},
      onSample: (sample) => samples.push(sample),
    });
    const order: string[] = [];
    const jobs = ['decode', 'build', 'publish'].map((label) =>
      queue.run(() => order.push(label), { label, bytes: 1 }),
    );
    jobs.push(queue.run(() => order.push('background'), { priority: 'background' }));
    for (let frame = 0; frame < 20; frame++) {
      time = frame * 16;
      jobs.push(queue.run(() => order.push('terrain'), { priority: 'urgent', bytes: 1 }));
      queue.flush();
      expect(order).toHaveLength(frame + 1);
    }
    expect(order.slice(0, 2)).toEqual(['terrain', 'terrain']);
    expect(order.indexOf('publish')).toBeLessThan(12);
    expect(order).not.toContain('background');
    expect(samples.every((sample) => !sample.overBudget)).toBe(true);
    while (queue.pending) queue.flush();
    await Promise.all(jobs);
    expect(order.at(-1)).toBe('background');
    queue.dispose();
  });

  it('reorders queued tile work with the camera while shared work keeps a FIFO turn', async () => {
    const queue = new FrameAdmissionQueue({ maxJobs: 1, now: frozen, schedule: () => {} });
    let near = 'east';
    const order: string[] = [];
    const jobs = [queue.run(() => order.push('shared-decode'))];
    for (const name of ['east1', 'east2', 'west1', 'west2'])
      jobs.push(
        queue.run(() => order.push(name), {
          order: () => (name.startsWith(near) ? 0 : 1000),
        }),
      );
    queue.flush();
    expect(order).toEqual(['east1']);
    near = 'west';
    queue.flush();
    queue.flush();
    queue.flush();
    expect(order).toEqual(['east1', 'west1', 'west2', 'shared-decode']);
    queue.flush();
    await Promise.all(jobs);
    expect(order.at(-1)).toBe('east2');
    queue.dispose();
  });

  it('opens a frame with a kind of job that has run past the budget left', () => {
    let clock = 0;
    const queue = new FrameAdmissionQueue({
      maxMilliseconds: 4,
      schedule: () => {},
      now: () => clock,
    });
    const order: string[] = [];
    const job = (name: string, ms: number, label: string) =>
      void queue.run(
        () => {
          order.push(name);
          clock += ms;
        },
        { label },
      );
    job('big1', 12, 'assembly');
    queue.flush();
    // Small work first; the next assembly is expected to take 12 ms, more than the 3 ms left.
    job('small', 1, 'upload');
    job('big2', 12, 'assembly');
    job('after', 1, 'upload');
    queue.flush();
    expect(order).toEqual(['big1', 'small']);
    queue.flush();
    expect(order).toEqual(['big1', 'small', 'big2']);
    // big2 ran 8 ms past the budget with work still waiting: two frames repay it.
    queue.flush();
    queue.flush();
    expect(order).toEqual(['big1', 'small', 'big2']);
    queue.flush();
    expect(order).toEqual(['big1', 'small', 'big2', 'after']);
    queue.dispose();
  });

  it('repays a job past its budget from later frames, so the budget holds on average', () => {
    let time = 0;
    const queue = new FrameAdmissionQueue({
      maxMilliseconds: 8,
      now: () => time,
      schedule: () => {},
    });
    const ran: number[] = [];
    let frames = 0;
    for (let job = 0; job < 4; job++) {
      void queue.run(() => {
        time += 22;
        ran.push(frames);
      });
    }
    while (queue.pending > 0 && frames < 64) {
      queue.flush();
      frames++;
    }
    // 22 ms is 14 past the 8 ms budget: a build, then two frames repaying it, then the next.
    expect(ran).toEqual([0, 3, 6, 9]);
    queue.dispose();
  });

  it('repays the same share of a frame that comes slower than 60 a second', () => {
    let time = 0;
    const queue = new FrameAdmissionQueue({
      maxMilliseconds: 4,
      now: () => time,
      schedule: () => {},
    });
    const ran: number[] = [];
    let frames = 0;
    for (let job = 0; job < 2; job++) {
      void queue.run(() => {
        time += 110;
        ran.push(frames);
      });
    }
    while (queue.pending > 0 && frames < 64) {
      queue.flush();
      // Software rendering: 250 ms a frame outside the queue.
      time += 250;
      frames++;
    }
    // 106 ms past a 4 ms budget, repaid 60 ms a frame (4 ms of every 16.7), not 4: two frames,
    // where the old rule idled for 27.
    expect(ran).toEqual([0, 3]);
    queue.dispose();
  });

  it('runs the same share of sustained software-rendering frames, but not of one hitch or idle time', () => {
    let time = 0;
    const queue = new FrameAdmissionQueue({
      maxMilliseconds: 2,
      now: () => time,
      schedule: () => {},
    });
    let ran = 0;
    const counts: number[] = [];
    // A 2 ms slice of a layer build per job, plenty always waiting (and cancelled at the end).
    const frame = (outsideMs: number): void => {
      while (queue.pending < 40)
        queue
          .run(
            () => {
              time += 2;
              ran++;
            },
            { label: 'slice' },
          )
          .catch(() => {});
      ran = 0;
      queue.flush();
      counts.push(ran);
      time += outsideMs;
    };
    // 60 frames a second, one 500 ms hitch among them: one 2 ms slice a frame throughout.
    for (const outside of [14, 14, 500, 14, 14]) frame(outside);
    expect(counts).toEqual([1, 1, 1, 1, 1]);
    // 440 ms frames: from the third in a row, 2 ms of every 16.7 is 52.8 ms, 26 slices.
    counts.length = 0;
    for (let i = 0; i < 5; i++) frame(440);
    expect(counts).toEqual([1, 1, 1, 26, 26]);
    // Back at an interactive rate, the fixed budget at once.
    counts.length = 0;
    frame(14);
    frame(14);
    expect(counts).toEqual([26, 1]);
    queue.dispose();

    // Idle time is not a frame: work arriving after ten quiet seconds gets the fixed budget.
    const idle = new FrameAdmissionQueue({
      maxMilliseconds: 2,
      now: () => time,
      schedule: () => {},
    });
    for (let i = 0; i < 3; i++) {
      void idle.run(() => {
        time += 2;
      });
      idle.flush();
      time += 10_000;
    }
    let afterIdle = 0;
    for (let job = 0; job < 10; job++)
      idle
        .run(() => {
          time += 2;
          afterIdle++;
        })
        .catch(() => {});
    idle.flush();
    expect(afterIdle).toBe(1);
    idle.dispose();
  });

  it('forgets an overrun once nothing is waiting', () => {
    let time = 0;
    const queue = new FrameAdmissionQueue({
      maxMilliseconds: 8,
      now: () => time,
      schedule: () => {},
    });
    const ran: string[] = [];
    void queue.run(() => {
      time += 40;
      ran.push('long');
    });
    queue.flush();
    void queue.run(() => ran.push('next'));
    queue.flush();
    expect(ran).toEqual(['long', 'next']);
    queue.dispose();
  });

  it('gives background work a turn among the rest once it has waited', () => {
    let time = 0;
    const queue = new FrameAdmissionQueue({
      maxJobs: 1,
      backgroundWaitMs: 100,
      backgroundShare: 3,
      now: () => time,
      schedule: () => {},
    });
    const order: string[] = [];
    void queue.run(() => order.push('b1'), { priority: 'background' });
    void queue.run(() => order.push('b2'), { priority: 'background' });
    for (let frame = 0; frame < 12; frame++) {
      time = frame * 20;
      void queue.run(() => order.push('n'));
      queue.flush();
    }
    // Nothing until 100 ms have passed, then one turn after every three other jobs.
    expect(order).toEqual(['n', 'n', 'n', 'n', 'n', 'b1', 'n', 'n', 'n', 'b2', 'n', 'n']);
    expect(() => new FrameAdmissionQueue({ backgroundShare: 0 })).toThrow(RangeError);
    while (queue.pending) queue.flush();
    queue.dispose();
  });

  it('promotes a background job ahead of queued normal work on request', async () => {
    const queue = new FrameAdmissionQueue({ maxJobs: 1, now: frozen, schedule: () => {} });
    const order: string[] = [];
    const urgent = queue.run(() => order.push('b'), { priority: 'background' });
    for (const name of ['n1', 'n2']) void queue.run(() => order.push(name));
    queue.promote(urgent, { front: true });
    queue.flush();
    await urgent;
    expect(order).toEqual(['b']);
    queue.flush();
    queue.flush();
    expect(order).toEqual(['b', 'n1', 'n2']);
    queue.dispose();
  });

  it('runs background admission only in budget normal work leaves, and promotes on demand', async () => {
    const samples: AdmissionSample[] = [];
    const queue = new FrameAdmissionQueue({
      maxJobs: 2,
      now: frozen,
      schedule: () => {},
      onSample: (sample) => samples.push(sample),
    });
    const order: string[] = [];
    const late = queue.run(() => order.push('b1'), { priority: 'background' });
    const promoted = queue.run(() => order.push('b2'), { priority: 'background' });
    const abort = new AbortController();
    const cancelled = queue
      .run(() => order.push('b3'), { priority: 'background', signal: abort.signal })
      .catch((error) => error.name);
    for (const name of ['n1', 'n2', 'n3']) void queue.run(() => order.push(name));
    queue.promote(promoted);
    queue.promote(promoted);
    abort.abort();
    expect(await cancelled).toBe('AbortError');
    expect(queue.pending).toBe(5);
    queue.flush();
    expect(order).toEqual(['n1', 'n2']);
    queue.flush();
    expect(order).toEqual(['n1', 'n2', 'n3', 'b2']);
    queue.flush();
    await Promise.all([late, promoted]);
    expect(order).toEqual(['n1', 'n2', 'n3', 'b2', 'b1']);
    expect(samples.map((sample) => sample.background)).toEqual([false, false, false, false, true]);
    expect(queue.pending).toBe(0);
    queue.dispose();
  });

  it('batches shared geometry by spatial cell while preserving picking, movement and escape hatch', () => {
    const scene = new THREE.Scene();
    const backend = new ThreeSceneBackend(scene);
    for (let i = 0; i < 20; i++) {
      backend.create(`e${i}`, { kind: 'primitive', ref: 'box', materialRef: 'palette:#ffffff' });
      backend.setTransform(`e${i}`, transform(i));
    }
    backend.prepareFrame();
    scene.updateMatrixWorld(true);
    const batches = scene.children.filter(
      (o) => (o as THREE.InstancedMesh).isInstancedMesh,
    ) as THREE.InstancedMesh[];
    expect(batches).toHaveLength(1);
    expect(batches[0]?.count).toBe(20);
    const ray = new THREE.Raycaster(new THREE.Vector3(7, 0, 5), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(batches[0] as THREE.InstancedMesh)[0] as THREE.Intersection;
    expect(backend.entityForIntersection(hit)).toBe('e7');
    backend.setTransform('e7', transform(70));
    backend.prepareFrame();
    expect(
      scene.children
        .filter((o) => (o as THREE.InstancedMesh).isInstancedMesh)
        .map((o) => (o as THREE.InstancedMesh).count),
    ).toEqual([19]);
    expect(backend.getObject('e7')?.position.x).toBe(70);
    expect(backend.getObject('e8')?.visible).toBe(true);
    backend.destroy('e9');
    backend.prepareFrame();
    expect(backend.count()).toBe(19);
    backend.dispose();
    expect(scene.children).toHaveLength(0);
  });
});

describe('staged graphics lifecycle', () => {
  it('keeps WebGPU point-light shader identities stable while selecting, culling and deleting lights', () => {
    const scene = new THREE.Scene();
    scene.position.x = -100;
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    const renderer = {
      backend: 'webgpu',
      camera,
      setEnvironmentTime: () => {},
    } as unknown as Renderer;
    const backend = new ThreeSceneBackend(scene, undefined, renderer, undefined, {
      maxLocalLights: 1,
    });
    backend.createLight('front', { type: 'point', color: '#ff0000', intensity: 2, range: 3 });
    backend.setTransform('front', { pos: [100, 0, -5], rot: [0, 0, 0, 1] });
    backend.createLight('back', { type: 'point', color: '#00ff00', intensity: 4, range: 2 });
    backend.setTransform('back', { pos: [100, 0, 5], rot: [0, 0, 0, 1] });
    const visibleLights = (): THREE.PointLight[] =>
      scene.children.filter(
        (object): object is THREE.PointLight =>
          object instanceof THREE.PointLight && object.visible,
      );
    // Snapshot viewers use exact animation ticks, and must populate the same slots.
    backend.setAnimationTick(1, 30);
    const slot = visibleLights()[0] as THREE.PointLight;
    expect(visibleLights()).toHaveLength(1);
    expect(slot.intensity).toBe(2);
    expect(slot.color.getHex()).toBe(0xff0000);
    expect(slot.getWorldPosition(new THREE.Vector3()).toArray()).toEqual([0, 0, -5]);
    camera.lookAt(0, 0, 5);
    backend.updateLiveAnimations(2, 30, camera);
    expect(visibleLights()).toEqual([slot]);
    expect(slot.intensity).toBe(4);
    expect(slot.distance).toBe(2);
    expect(slot.color.getHex()).toBe(0x00ff00);
    expect(slot.getWorldPosition(new THREE.Vector3()).toArray()).toEqual([0, 0, 5]);
    backend.destroyLight('back');
    backend.updateLiveAnimations(3, 30, camera);
    expect(visibleLights()).toEqual([slot]);
    expect(slot.intensity).toBe(0);
    camera.lookAt(0, 0, -5);
    backend.updateLiveAnimations(4, 30, camera);
    expect(slot.intensity).toBe(2);
    backend.dispose();
    expect(scene.children).toHaveLength(0);
  });

  it('keeps shadow-casting lights on their own objects and shares the cap with point slots', () => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    const renderer = {
      backend: 'webgpu',
      camera,
      setEnvironmentTime: () => {},
    } as unknown as Renderer;
    const backend = new ThreeSceneBackend(scene, undefined, renderer, undefined, {
      maxLocalLights: 1,
    });
    backend.createLight('fill', { type: 'point', intensity: 2, range: 10 });
    backend.setTransform('fill', { pos: [0, 0, -5], rot: [0, 0, 0, 1] });
    backend.createLight('shadow', { type: 'point', intensity: 10, range: 10, castShadow: true });
    backend.setTransform('shadow', { pos: [0, 0, -5], rot: [0, 0, 0, 1] });
    backend.updateLiveAnimations(1, 30, camera);
    const shadow = scene.getObjectByName('shadow$light') as THREE.PointLight;
    const slot = scene.getObjectByName('molen-point-slot-0') as THREE.PointLight;
    expect(shadow.visible && shadow.castShadow).toBe(true);
    expect(slot.intensity).toBe(0);
    backend.destroyLight('shadow');
    backend.updateLiveAnimations(2, 30, camera);
    expect(slot.intensity).toBe(2);
    backend.dispose();
  });

  it('keeps originals visible until preparation and discards stale prepared batches', async () => {
    const root = new THREE.Group();
    const geometry = new THREE.BoxGeometry(),
      material = new THREE.MeshStandardMaterial();
    const a = new THREE.Mesh(geometry, material),
      b = new THREE.Mesh(geometry, material);
    root.add(a, b);
    const releases: Array<() => void> = [];
    const batches = new StaticMeshBatches(
      root,
      {},
      () => new Promise<void>((resolve) => releases.push(resolve)),
    );
    batches.add('a', a);
    batches.add('b', b);
    batches.flush();
    expect(a.visible && b.visible).toBe(true);
    batches.remove('a');
    batches.flush();
    releases.shift()?.();
    await batches.whenIdle();
    expect(root.children).toHaveLength(2);
    expect(a.visible && b.visible).toBe(true);
    batches.add('a', a);
    batches.flush();
    releases.shift()?.();
    await batches.whenIdle();
    expect(a.visible || b.visible).toBe(false);
    expect(root.children).toHaveLength(3);
    batches.dispose();
    expect(a.visible && b.visible).toBe(true);
    geometry.dispose();
    material.dispose();
  });

  it('throttles hidden animation but immediately restores the exact visible pose, including shadow casters', async () => {
    const base = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
    mesh.name = 'moving';
    base.add(mesh);
    const clip = new THREE.AnimationClip('move', 10, [
      new THREE.NumberKeyframeTrack('moving.position[x]', [0, 10], [0, 10]),
    ]);
    const cache = new AssetCache(
      { load: async () => new ArrayBuffer(1), loadText: async () => '' },
      {
        parse: (_bytes: ArrayBuffer, _path: string, done: (value: unknown) => void) =>
          done({ scene: base, animations: [clip] }),
      } as never,
    );
    const scene = new THREE.Scene();
    const backend = new ThreeSceneBackend(scene, cache);
    const renderable = { kind: 'gltf' as const, ref: 'model', animation: { clip: 'move' } };
    backend.create('actor', renderable);
    await cache.whenIdle();
    backend.setTransform('actor', { pos: [0, 0, 10], rot: [0, 0, 0, 1] });
    const instance = scene.getObjectByName('moving') as THREE.Mesh;
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
    backend.updateLiveAnimations(30, 30, camera);
    expect(instance.position.x).toBeCloseTo(1);
    backend.updateLiveAnimations(31, 30, camera);
    expect(instance.position.x).toBeCloseTo(1);
    camera.lookAt(0, 0, 10);
    backend.updateLiveAnimations(32, 30, camera);
    expect(instance.position.x).toBeCloseTo(32 / 30);
    camera.lookAt(0, 0, -10);
    instance.castShadow = true;
    backend.updateLiveAnimations(33, 30, camera);
    expect(instance.position.x).toBeCloseTo(33 / 30);
    backend.setAnimationTick(15, 30);
    expect(instance.position.x).toBeCloseTo(0.5);
    backend.dispose();
    cache.dispose();
  });

  it('culls only finite lights outside the view and applies the optional cap in world coordinates', () => {
    const scene = new THREE.Scene();
    const backend = new ThreeSceneBackend(scene, undefined, undefined, undefined, {
      maxLocalLights: 1,
    });
    for (const [id, x, z] of [
      ['near', 100, -5],
      ['far', 100, -20],
      ['behind', 100, 50],
    ] as const) {
      backend.createLight(id, { type: 'point', color: '#ffffff', intensity: 2, range: 3 });
      backend.setTransform(id, { pos: [x, 0, z], rot: [0, 0, 0, 1] });
    }
    const parent = new THREE.Group();
    parent.position.x = 100;
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
    parent.add(camera);
    parent.updateMatrixWorld(true);
    backend.updateLiveAnimations(1, 30, camera);
    expect(scene.getObjectByName('near$light')?.visible).toBe(true);
    expect(scene.getObjectByName('far$light')?.visible).toBe(false);
    expect(scene.getObjectByName('behind$light')?.visible).toBe(false);
    camera.lookAt(100, 0, 50);
    backend.updateLiveAnimations(2, 30, camera);
    expect(scene.getObjectByName('behind$light')?.visible).toBe(true);
    backend.dispose();
  });
});
