// mountEarthView against a stand-in viewer: real three.js scene objects and the real terrain
// pyramid, navigation, markers and quality code, with only WebGL replaced. A procedural archive
// supplies flat PNG16 elevation so streaming, placement and re-anchoring run end to end.

import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { createBlockCache, createMemoryByteStore } from '@bendyline/molen-pack/cache';
import {
  encodePng16,
  type TerrainPackageDescriptor,
  writePmtilesArchive,
} from '@bendyline/molen-terrain/kernel';
import { mapOverridePoint } from '@bendyline/molen-worldgen-earth/kernel';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EarthContent } from '../src/client/content';
import type { EarthFrame, EarthViewOptions } from '../src/client/earth-view';
import {
  EARTH_OVERRIDE_FEATURES,
  type EarthOverride,
  validateEarthOverride,
} from '../src/client/overrides';
import { ENTITY_TYPES } from './entity-types';
import { nextTimerTurn } from './view-harness';

const viewerState = vi.hoisted(() => ({
  disposed: 0,
  frames: 0,
  shadowQuality: undefined as string | undefined,
  cloudQuality: undefined as string | undefined,
  shadowRadius: undefined as number | undefined,
  /** The latest viewer's scene, held weakly so tests can look at it without keeping it alive. */
  scene: undefined as WeakRef<{ traverse(visit: (object: object) => void): void }> | undefined,
  /** The latest camera orientation the view set, as a quaternion. */
  cameraRotation: undefined as [number, number, number, number] | undefined,
  /** The latest camera position the view set. */
  cameraPosition: undefined as [number, number, number] | undefined,
  /** The latest viewer's vertical field of view, degrees. */
  fov: 60,
  /** The latest lens shift the view set, CSS pixels right and down. */
  lensShift: [0, 0] as [number, number],
  /** Every reflection subject the view handed the renderer, frame by frame. */
  reflectionSubjects: [] as unknown[],
  /** What the GPU timer measures each frame, ms; undefined: no GPU timing, as in WebKit. */
  gpuMs: undefined as number | undefined,
}));

vi.mock('@bendyline/molen-client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@bendyline/molen-client')>();
  const THREE = await import('three');
  return {
    ...actual,
    applyEnvironment: () => {},
    createViewer: async (options: { width: number; height: number }) => {
      let size: [number, number] = [options.width, options.height];
      const origin: [number, number, number] = [0, 0, 0];
      const camera = new THREE.PerspectiveCamera(60, size[0] / size[1], 1, 500_000);
      viewerState.fov = 60;
      const renderer = {
        backend: 'webgl' as const,
        uploadRelease: { active: false, bytes: 0 },
        scene: new THREE.Scene(),
        worldRoot: new THREE.Group(),
        camera,
        admission: new actual.FrameAdmissionQueue(),
        prepareObject: async () => {},
        createRenderGroup: () => new THREE.Group(),
        setCameraClip: (near: number, far: number) => {
          camera.near = near;
          camera.far = far;
        },
        setFov: (fov: number) => {
          camera.fov = fov;
          viewerState.fov = fov;
        },
        setPixelRatio: () => {},
        createGpuTimer: () =>
          viewerState.gpuMs === undefined
            ? undefined
            : {
                begin: () => true,
                end: () => {},
                poll: () => viewerState.gpuMs,
                dispose: () => {},
              },
        setLensShift: (x: number, y: number) => {
          viewerState.lensShift = [x, y];
        },
        setHaze: () => {},
        setLens: () => {},
        setLensFocus: () => {},
        setAmbientOcclusion: () => {},
        setBloom: () => {},
        setColorGrade: () => {},
        setContactShadows: () => {},
        setScreenReflections: () => {},
        setShadowSoftness: () => {},
        // As before a first frame: nothing is drawn, so there is no sky to mirror.
        mirroredSky: () => false,
        setWeatherTimeOverride: () => {},
        drawAfterLens: () => () => {},
        setSize: (width: number, height: number) => {
          size = [width, height];
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        },
        getWorldOrigin: () => [...origin],
        getViewportSize: () => size,
        stats: () => ({ drawCalls: 0, triangles: 0 }),
        setStarCatalog: () => {},
        // The renderer's night uniforms (Renderer.night, setNight), as night-lit materials read them.
        night: actual.createNightUniforms(),
        setNight: () => {},
        setShadowQuality: (quality: string) => {
          viewerState.shadowQuality = quality;
        },
        lampField: new actual.LampField(),
        setCloudQuality: (quality: string) => {
          viewerState.cloudQuality = quality;
        },
        setFarShadowCasters: () => {},
        setShadowFocus: (focus: { radius: number } | undefined) => {
          viewerState.shadowRadius = focus?.radius;
        },
        setShadowSubject: () => false,
        setReflectionSubject: (subject: unknown) => {
          viewerState.reflectionSubjects.push(subject);
          return false;
        },
      };
      renderer.scene.add(renderer.worldRoot);
      viewerState.scene = new WeakRef(renderer.scene);
      return {
        renderer,
        // Like Renderer.setCamera: a look-at target aims with world up and wins over a rotation.
        setCamera: (pose: { position: number[]; lookAt?: number[]; rotation?: number[] }) => {
          camera.position.fromArray(pose.position);
          if (pose.lookAt !== undefined) camera.lookAt(new THREE.Vector3().fromArray(pose.lookAt));
          else if (pose.rotation !== undefined) camera.quaternion.fromArray(pose.rotation);
          camera.updateMatrixWorld();
          viewerState.cameraPosition = camera.position.toArray() as [number, number, number];
          viewerState.cameraRotation = camera.quaternion.toArray() as [
            number,
            number,
            number,
            number,
          ];
        },
        renderFrame: () => {
          viewerState.frames++;
        },
        dispose: () => {
          // Like Renderer.dispose: the admission queue stops scheduling its own frames.
          renderer.admission.dispose();
          viewerState.disposed++;
        },
      };
    },
  };
});

const { earthOrbitMaxRange, mountEarthView } = await import('../src/client/earth-view');
const { earthPerformanceTier, earthQualityLevel } = await import('../src/client/performance');

// A real collection, to show what a handle still reaches: --expose-gc set at run time.
setFlagsFromString('--expose-gc');
const gc = runInNewContext('gc') as () => void;
async function collectGarbage(): Promise<void> {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    gc();
  }
}

// A frame queue standing in for requestAnimationFrame.
let callbacks = new Map<number, (time: number) => void>();
let nextHandle = 1;
let clock = 0;

beforeEach(() => {
  callbacks = new Map();
  nextHandle = 1;
  clock = 0;
  viewerState.disposed = 0;
  viewerState.frames = 0;
  viewerState.reflectionSubjects = [];
  viewerState.gpuMs = undefined;
  vi.stubGlobal('window', Object.assign(new EventTarget(), { devicePixelRatio: 1 }));
  vi.stubGlobal(
    'document',
    Object.assign(new EventTarget(), {
      hidden: false,
    }),
  );
  vi.stubGlobal('requestAnimationFrame', (callback: (time: number) => void) => {
    const handle = nextHandle++;
    callbacks.set(handle, callback);
    return handle;
  });
  vi.stubGlobal('cancelAnimationFrame', (handle: number) => callbacks.delete(handle));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
});

afterEach(() => vi.unstubAllGlobals());

async function pump(frames: number): Promise<void> {
  for (let i = 0; i < frames; i++) {
    clock += 16;
    const due = [...callbacks.values()];
    callbacks.clear();
    for (const callback of due) callback(clock);
    await nextTimerTurn();
  }
}

/** Frames `frameMs` apart, for as long as `ms`: a device (or a busy machine) drawing that slowly. */
async function pumpFor(ms: number, frameMs: number): Promise<void> {
  for (let elapsed = 0; elapsed < ms; elapsed += frameMs) {
    clock += frameMs;
    const due = [...callbacks.values()];
    callbacks.clear();
    for (const callback of due) callback(clock);
    await nextTimerTurn();
  }
}

// Tiles are admitted to the scene only on animation frames, a few milliseconds' worth per frame,
// so a slow machine needs more frames. Keep pumping until the view is idle, as a browser would.
async function settle(view: { whenIdle(): Promise<void> }): Promise<void> {
  const idle = view.whenIdle();
  let settled = false;
  idle.then(
    () => {
      settled = true;
    },
    () => {
      settled = true;
    },
  );
  while (!settled) await pump(1);
  return idle;
}

function fakeCanvas() {
  const listeners = new Map<string, Set<(event: unknown) => void>>();
  return {
    clientWidth: 800,
    clientHeight: 600,
    width: 800,
    height: 600,
    ownerDocument: {},
    addEventListener(type: string, listener: (event: unknown) => void) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)?.add(listener);
    },
    removeEventListener(type: string, listener: (event: unknown) => void) {
      listeners.get(type)?.delete(listener);
    },
    focus() {},
    tabIndex: -1,
    style: { touchAction: '' },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
    emit(type: string, event: unknown) {
      for (const listener of listeners.get(type) ?? []) listener(event);
    },
    listenerCount: () => [...listeners.values()].reduce((sum, set) => sum + set.size, 0),
  };
}

const HEIGHT = { min: -100, max: 900 };
const flat = encodePng16({ width: 3, height: 3, data: new Float32Array(9).fill(0.2) }); // 100 m

const earth: TerrainPackageDescriptor = {
  format: 'molen/terrain-package@1',
  name: 'unit-earth',
  version: '1',
  coordinateSpace: {
    kind: 'geospatial',
    crs: 'EPSG:3857',
    ellipsoid: 'WGS84',
    bounds: [-180, -85.0511287798066, 180, 85.0511287798066],
  },
  tileMatrix: { scheme: 'xyz', minLevel: 0, maxLevel: 10, rootTiles: [1, 1], tileResolution: 3 },
  elevation: {
    source: { kind: 'pmtiles', path: 'elevation.pmtiles' },
    encoding: 'png16',
    height: HEIGHT,
  },
  attribution: [{ text: '© OpenStreetMap contributors; Test', license: 'ODbL-1.0' }],
  provenance: { compiler: 'test', compilerVersion: '1', sources: [{ id: 't', release: '1' }] },
  files: [],
};

const archive = {
  getHeader: async () => ({ minZoom: 0, maxZoom: 10, tileType: 2 }),
  getZxy: async () => ({ data: flat.slice().buffer }),
};

async function mount() {
  const canvas = fakeCanvas();
  const errors: unknown[] = [];
  const view = await mountEarthView({
    canvas: canvas as unknown as HTMLCanvasElement,
    terrain: earth,
    archives: { elevation: archive },
    camera: { latitude: 47.6, longitude: -122.33, range: 2_000, pitch: 0.6 },
    style: { sky: false },
    onError: (error) => errors.push(error),
  });
  return { view, canvas, errors };
}

describe('mountEarthView', () => {
  it('exposes a persistent boost mode and applies it to the walker through the T action', async () => {
    const { view } = await mount();
    const changes: boolean[] = [];
    view.on('boostchange', ({ enabled }) => changes.push(enabled));
    await pump(10);
    expect(view.boostMode).toBe(false);
    view.setBoostMode(true);
    view.setBoostMode(true);
    expect(view.setMode('walk')).toBe(true);
    await pump(30);
    view.input.map.setVirtual('test', 'nav-forward', 1);
    await pump(10);
    expect(view.walker.pose()?.speed).toBeCloseTo(6, 3);
    view.input.map.setVirtual('test', 'nav-boost', 1);
    await pump(2);
    expect(view.boostMode).toBe(false);
    expect(view.walker.pose()?.speed).toBeCloseTo(1.5, 3);
    expect(changes).toEqual([true, false]);
    view.dispose();
  });
  it('streams terrain around the requested place and reports it in geographic terms', async () => {
    const { view, canvas, errors } = await mount();
    await pump(20);
    await settle(view);
    await pump(5);
    const stats = view.stats();
    expect(stats.displayedTiles).toBeGreaterThan(0);
    expect(stats.failedTiles).toBe(0);
    expect(stats.frameLatitude).toBe(47.6);
    // Without content packs there are no styled buildings to count.
    expect(stats.worldgen).toBeUndefined();
    const camera = view.getCamera();
    expect(camera.mode).toBe('orbit');
    expect(camera.latitude).toBeCloseTo(47.6, 6);
    expect(camera.longitude).toBeCloseTo(-122.33, 6);
    expect(camera.range).toBeCloseTo(2_000, -1);
    // The target settled onto the 100 m plateau, so the camera sits above it.
    expect(camera.altitude).toBeGreaterThan(100 + 2_000 * Math.sin(0.6) * 0.9);
    expect(view.credits[0]?.label).toBe('© OpenStreetMap contributors');
    // Sun shadows cover the orbit target, sized to the 2 km view.
    expect(viewerState.shadowQuality).toBe('high');
    expect(viewerState.shadowRadius).toBeCloseTo(2_400, -1);
    // Cloud quality follows the same tier (Balanced: ray-marched, no cloud shadows).
    expect(viewerState.cloudQuality).toBe('medium');
    expect(canvas.tabIndex).toBe(0);
    expect(canvas.style.touchAction).toBe('none');
    // A long press steering the scene must not select the canvas (iOS's "Copy | Look Up").
    expect(canvas.style).toMatchObject({
      webkitUserSelect: 'none',
      userSelect: 'none',
      webkitTouchCallout: 'none',
    });
    expect(errors).toEqual([]);
    view.dispose();
  });

  it('says when the picture around the viewer is finished', async () => {
    const { view } = await mount();
    // Mounted, nothing drawn yet.
    expect(view.readiness()).toMatchObject({ ready: false, complete: 0 });
    await pump(20);
    await settle(view);
    await pump(5);
    const settled = view.readiness({ radius: 5_000 });
    expect(settled.viewer).toBe(true);
    expect(settled.tiles).toBeGreaterThan(0);
    expect(settled.complete).toBe(settled.tiles);
    expect(settled).toMatchObject({ ready: true, structures: 0, models: 0 });
    // A walk asked for waits for its ground: the viewer is not in place until the walker stands.
    expect(view.setMode('walk')).toBe(true);
    expect(view.readiness().viewer).toBe(view.walker.ready);
    await pump(30);
    expect(view.walker.ready).toBe(true);
    expect(view.readiness().viewer).toBe(true);
    view.dispose();
    expect(view.readiness()).toMatchObject({ ready: false, viewer: false });
  });

  it('draws only now and then while its host covers it, and finishes the ground all the same', async () => {
    const canvas = fakeCanvas();
    const view = await mountEarthView({
      canvas: canvas as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000, pitch: 0.6 },
      style: { sky: false },
      covered: { radius: 5_000 },
    });
    await pump(20);
    await settle(view);
    const before = viewerState.frames;
    // 800 ms of 16 ms frames, at four drawn a second.
    await pump(50);
    expect(viewerState.frames - before).toBeGreaterThanOrEqual(3);
    expect(viewerState.frames - before).toBeLessThanOrEqual(4);
    expect(view.readiness({ radius: 5_000 }).ready).toBe(true);
    view.setCovered(undefined);
    const uncovered = viewerState.frames;
    await pump(10);
    expect(viewerState.frames - uncovered).toBe(10);
    // Covered again, for a place it is sent to.
    view.setCovered({});
    await pump(5);
    expect(viewerState.frames - uncovered).toBeLessThanOrEqual(11);
    expect(() => view.setCovered({ radius: -1 })).toThrow(/covered radius/);
    view.dispose();
    expect(() => view.setCovered(undefined)).not.toThrow();
  });

  it('gives an orbiting view at rest more tiles where memory is short, while it has room', async () => {
    // Deep enough that the lowest level's 16 tiles, not the world's finest level, bound the view.
    const terrain = { ...earth, tileMatrix: { ...earth.tileMatrix, maxLevel: 15 } };
    const shown = async (options: Partial<EarthViewOptions>) => {
      const view = await mountEarthView({
        canvas: fakeCanvas() as unknown as HTMLCanvasElement,
        terrain,
        archives: { elevation: archive },
        camera: { latitude: 47.6, longitude: -122.33, range: 2_000, pitch: 0.6 },
        style: { sky: false },
        lowMemory: true,
        maxQualityLevel: 0,
        ...options,
      });
      for (let i = 0; i < 6; i++) {
        await pumpFor(1_000, 50);
        await settle(view);
      }
      const tiles = view.stats().displayedTiles;
      expect(view.stats().qualityLevel).toBe(0);
      return { view, tiles };
    };
    const { view, tiles } = await shown({});
    expect(tiles).toBeGreaterThan(16);
    expect(tiles).toBeLessThanOrEqual(24);
    // On foot the lowest level's own count holds again.
    expect(view.setMode('walk')).toBe(true);
    await pumpFor(2_000, 50);
    await settle(view);
    expect(view.walker.ready).toBe(true);
    expect(view.stats().displayedTiles).toBeLessThanOrEqual(16);
    view.dispose();
    // As it does with nobody looking yet, and with no memory to spare.
    for (const options of [{ covered: {} }, { memoryBudget: 4_096 }]) {
      const held = await shown(options);
      expect(held.tiles).toBeLessThanOrEqual(16);
      held.view.dispose();
    }
  }, 60_000);

  it('lets go of its streamed terrain on dispose, even while the host keeps the handle', async () => {
    // A host often keeps a disposed handle (a stale closure, a dev tool): its tiles must not stay.
    const { view } = await mount();
    await pump(20);
    await settle(view);
    const meshes: WeakRef<object>[] = [];
    viewerState.scene?.deref()?.traverse((object) => {
      if ((object as { isMesh?: boolean }).isMesh) meshes.push(new WeakRef(object));
    });
    expect(meshes.length).toBeGreaterThan(0);
    view.dispose();
    await collectGarbage();
    expect(meshes.filter((mesh) => mesh.deref() !== undefined)).toHaveLength(0);
    // The handle still answers, with nothing streamed.
    expect(view.stats().displayedTiles).toBe(0);
    await expect(view.whenIdle()).resolves.toBeUndefined();
  });

  it('leaves a disposed handle an empty shell that still answers', async () => {
    // Every method of the handle is a function made in the view's scope, and one such function
    // keeps all of it. A host that goes on holding the handle must not hold the view.
    const { view } = await mount();
    await pump(20);
    await settle(view);
    const parts = [new WeakRef(view.input), new WeakRef(view.controls), new WeakRef(view.walker)];
    const camera = view.getCamera();
    const members = Object.keys(view);
    view.dispose();
    await collectGarbage();
    expect(parts.filter((part) => part.deref() !== undefined)).toHaveLength(0);
    // The same object with the same members. It answers what a host asks of a view that is gone.
    expect(Object.keys(view)).toEqual(members);
    expect(view.getCamera()).toEqual(camera);
    expect(view.stats().displayedTiles).toBe(0);
    expect(view.readiness()).toMatchObject({ ready: false, viewer: false });
    expect(view.mode).toBe('orbit');
    await expect(view.prefetch([])).resolves.toEqual({ requested: 0, warmed: 0, failed: 0 });
    // The view's own objects are stand-ins that do nothing, and so is every other method.
    expect(parts.some((part) => part.deref() === view.walker)).toBe(false);
    expect(view.walker.place({ latitude: 47.6, longitude: -122.33 })).toBeUndefined();
    expect(view.vehicles.list()).toEqual([]);
    expect(view.actors.list()).toEqual([]);
    expect(view.cacheStats()).toBeDefined();
    expect(view.setMode('walk')).toBeUndefined();
    expect(view.mode).toBe('orbit');
    view.dispose();
  });

  it('lets go of its terrain when disposed partway through a level change', async () => {
    // A level change is applied a step per frame, each step holding the stack it changes.
    const view = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000, pitch: 0.6 },
      style: { sky: false },
      // Any streamed ground is over this budget, so the view steps down as soon as it has some.
      memoryBudget: 1,
    });
    const start = view.stats().qualityLevel;
    for (let frame = 0; frame < 600 && view.stats().qualityLevel === start; frame++) await pump(1);
    expect(view.stats().qualityLevel).toBeLessThan(start);
    const meshes: WeakRef<object>[] = [];
    viewerState.scene?.deref()?.traverse((object) => {
      if ((object as { isMesh?: boolean }).isMesh) meshes.push(new WeakRef(object));
    });
    expect(meshes.length).toBeGreaterThan(0);
    view.dispose();
    await collectGarbage();
    expect(meshes.filter((mesh) => mesh.deref() !== undefined)).toHaveLength(0);
  });

  // The view times its levels by the browser's clock; these start the frame clock there, so
  // seconds of frames are seconds to it.
  it('chooses its automatic level at the beginning and keeps it, however frames run afterwards', {
    timeout: 120_000,
  }, async () => {
    clock = performance.now();
    const { view, errors } = await mount();
    await pump(20);
    await settle(view);
    const start = view.stats().qualityLevel;
    expect(view.stats()).toMatchObject({ worldQualityLevel: start, qualityCalibrating: true });
    // A level that has held for twelve seconds after the view settled is the level.
    await pumpFor(14_000, 16);
    expect(view.stats()).toMatchObject({
      qualityLevel: start,
      worldQualityLevel: start,
      qualityCalibrating: false,
    });
    // Twenty frames a second (a city, a piloted aircraft, other work on the machine): left
    // adapting, the view lost a level every few seconds of this and rebuilt it when frames
    // recovered, the ground under an aircraft going to box shells and back each time.
    await pumpFor(30_000, 50);
    expect(view.stats()).toMatchObject({ qualityLevel: start, worldQualityLevel: start });
    // Nor do fast frames raise anything.
    await pumpFor(25_000, 16);
    expect(view.stats()).toMatchObject({ qualityLevel: start, worldQualityLevel: start });
    expect(view.stats().qualityReason).toBeUndefined();
    expect(errors).toEqual([]);
    view.dispose();
  });

  it.each([
    // A graphics card with room for High's pixels and ground, one that only keeps up at Balanced,
    // and a browser that cannot say.
    ['a fast graphics card', 4, 4],
    ['one that just keeps up', 12, 3],
    ['no GPU timing', undefined, 3],
  ] as const)(
    'lets %s decide between Balanced and High',
    { timeout: 120_000 },
    async (_name, gpuMs, level) => {
      viewerState.gpuMs = gpuMs;
      clock = performance.now();
      const { view, errors } = await mount();
      await pump(20);
      await settle(view);
      expect(view.stats().qualityLevel).toBe(3);
      await pumpFor(30_000, 16);
      expect(view.stats()).toMatchObject({
        qualityLevel: level,
        worldQualityLevel: level,
        qualityCalibrating: false,
      });
      // Steady frames from here raise it no further: Ultra is only ever chosen by hand.
      await pumpFor(25_000, 16);
      expect(view.stats().qualityLevel).toBe(level);
      expect(errors).toEqual([]);
      view.dispose();
    },
  );

  it('does not take the rebuild a step up starts for what the level costs', {
    timeout: 120_000,
  }, async () => {
    viewerState.gpuMs = 4;
    clock = performance.now();
    const { view, errors } = await mount();
    await pump(20);
    await settle(view);
    for (let i = 0; i < 30 && view.stats().qualityLevel === 3; i++) await pumpFor(500, 16);
    expect(view.stats().qualityLevel).toBe(4);
    // Seconds of slow frames while its tiles are built, then the level's own.
    await pumpFor(2_800, 50);
    expect(view.stats().qualityLevel).toBe(4);
    await pumpFor(16_000, 16);
    expect(view.stats()).toMatchObject({
      qualityLevel: 4,
      worldQualityLevel: 4,
      qualityCalibrating: false,
    });
    expect(errors).toEqual([]);
    view.dispose();

    // Slow frames that go on once it is built are the level's: back down, and kept there.
    clock = performance.now();
    const slow = await mount();
    await pump(20);
    await settle(slow.view);
    for (let i = 0; i < 30 && slow.view.stats().qualityLevel === 3; i++) await pumpFor(500, 16);
    expect(slow.view.stats().qualityLevel).toBe(4);
    for (let i = 0; i < 30 && slow.view.stats().qualityLevel === 4; i++) await pumpFor(500, 50);
    expect(slow.view.stats()).toMatchObject({ qualityLevel: 3, worldQualityLevel: 3 });
    slow.view.dispose();
  });

  it('lowers what the view is drawn at for slow frames at the beginning, never the world', {
    timeout: 120_000,
  }, async () => {
    clock = performance.now();
    const { view, errors } = await mount();
    await pump(20);
    await settle(view);
    const start = view.stats().qualityLevel;
    // Slow from the first settled frame: a weak graphics chip, or a busy first minute.
    for (let i = 0; i < 30 && view.stats().qualityLevel === start; i++) await pumpFor(1000, 50);
    expect(view.stats().qualityLevel).toBeLessThan(start);
    expect(view.stats().worldQualityLevel).toBe(start);
    // Drawn with less: the level's shadows and clouds. Built the same: the device's first level.
    const drawn = view.stats().qualityLevel;
    await pump(10);
    expect(viewerState.shadowQuality).toBe(earthPerformanceTier(drawn).shadows);
    expect(viewerState.cloudQuality).toBe(earthPerformanceTier(drawn).clouds);
    // Still slow: the drawing may go lower while the beginning lasts, the world does not.
    await pumpFor(25_000, 50);
    expect(view.stats().worldQualityLevel).toBe(start);
    // Then the beginning is over, and what was chosen stays through fast frames too.
    await pumpFor(14_000, 16);
    expect(view.stats().qualityCalibrating).toBe(false);
    const kept = view.stats().qualityLevel;
    await pumpFor(25_000, 16);
    expect(view.stats()).toMatchObject({ qualityLevel: kept, worldQualityLevel: start });
    // Asking for Auto again starts over: the device's first level, and a new beginning.
    view.setQuality('balanced');
    view.setQuality('auto');
    expect(view.stats()).toMatchObject({
      qualityLevel: start,
      worldQualityLevel: start,
      qualityCalibrating: true,
    });
    expect(errors).toEqual([]);
    view.dispose();
  });

  it('gives a world level up for good when what is on show stays over the memory budget', {
    timeout: 120_000,
  }, async () => {
    clock = performance.now();
    const view = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000, pitch: 0.6 },
      style: { sky: false },
      // Any streamed ground is over this budget.
      memoryBudget: 1,
    });
    const start = view.stats().worldQualityLevel;
    for (let frame = 0; frame < 600 && view.stats().worldQualityLevel === start; frame++)
      await pump(1);
    expect(view.stats()).toMatchObject({
      worldQualityLevel: start - 1,
      qualityLevel: start - 1,
      qualityReason: 'memory-pressure',
    });
    // One level at a time, with half a minute for its tiles to take over.
    await pumpFor(20_000, 16);
    expect(view.stats().worldQualityLevel).toBe(start - 1);
    await pumpFor(20_000, 16);
    expect(view.stats().worldQualityLevel).toBe(start - 2);
    view.dispose();
  });

  it('changes quality on the live view, keeping the viewer and what has streamed', async () => {
    const { view, errors } = await mount();
    await pump(20);
    await settle(view);
    expect(view.quality).toBe('auto');
    const autoLevel = view.stats().qualityLevel;
    expect(view.setMode('walk')).toBe(true);
    await pump(30);
    const before = view.getCamera();
    const displayed = view.stats().displayedTiles;
    expect(displayed).toBeGreaterThan(0);

    view.setQuality('economy');
    expect(view.quality).toBe('economy');
    // The level is the preset's at once; its pieces swap a step a frame.
    expect(view.stats().qualityLevel).toBe(earthQualityLevel('economy'));
    await pump(10);
    expect(viewerState.shadowQuality).toBe(
      earthPerformanceTier(earthQualityLevel('economy')).shadows,
    );
    expect(viewerState.cloudQuality).toBe(
      earthPerformanceTier(earthQualityLevel('economy')).clouds,
    );

    view.setQuality('high');
    await pump(10);
    expect(view.stats().qualityLevel).toBe(earthQualityLevel('high'));
    expect(viewerState.cloudQuality).toBe(earthPerformanceTier(earthQualityLevel('high')).clouds);
    // Still walking where the walker was, over ground that never went away.
    expect(view.mode).toBe('walk');
    const after = view.getCamera();
    expect(after.latitude).toBeCloseTo(before.latitude, 7);
    expect(after.longitude).toBeCloseTo(before.longitude, 7);
    expect(view.stats().displayedTiles).toBeGreaterThan(0);

    // Back to adaptive: the level a mount starts at, and the controller runs again.
    view.setQuality('auto');
    expect(view.quality).toBe('auto');
    expect(view.stats().qualityLevel).toBe(autoLevel);
    await pump(10);
    expect(view.stats().qualityLevel).toBe(autoLevel);
    expect(errors).toEqual([]);
    view.dispose();
    // A disposed view ignores it.
    view.setQuality('high');
    expect(view.quality).toBe('auto');
  });

  it('changes how busy the streets are while running', async () => {
    const { view } = await mount();
    expect(view.ambientDensity).toBeCloseTo(0.6, 6);
    view.setAmbientDensity(1);
    expect(view.ambientDensity).toBe(1);
    view.setAmbientDensity(4);
    expect(view.ambientDensity).toBe(1);
    view.setAmbientDensity(Number.NaN);
    expect(view.ambientDensity).toBe(1);
    // Streets may be closed and opened at any time, on a view without traffic too.
    const street = { line: [[-122.33, 47.6] as const, [-122.329, 47.6] as const], width: 14 };
    view.setTrafficClosures([street]);
    view.setTrafficClosures([]);
    view.dispose();
    view.setTrafficClosures([street]);
    const quiet = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000, pitch: 0.6 },
      style: { sky: false },
      ambient: false,
    });
    quiet.setAmbientDensity(1);
    quiet.setTrafficClosures([street]);
    expect(quiet.ambientDensity).toBe(0);
    quiet.dispose();
  });

  it('keeps the orbit camera within the distance the terrain draws', async () => {
    expect(earthOrbitMaxRange(60_000)).toBe(27_000);
    expect(earthOrbitMaxRange(1_000)).toBe(2_000);
    const { view } = await mount();
    view.jumpTo({ latitude: 47.6, longitude: -122.33, range: 1_900_000 });
    await pump(10);
    // The widest performance tier draws 110 km of terrain.
    expect(view.getCamera().range).toBeLessThanOrEqual(earthOrbitMaxRange(110_000));
    expect(view.getCamera().range).toBeGreaterThan(2_000);
    view.dispose();
  });

  it('centres the view on what the host leaves uncovered with a lens shift', async () => {
    const { view } = await mount();
    await pump(2);
    expect(viewerState.lensShift).toEqual([0, 0]);
    // An 800 × 600 canvas with a 200 px sheet along the bottom and a 40 px bar along the top:
    // the centre of the rest is 80 px above the canvas's.
    view.setViewInsets({ top: 40, bottom: 200 });
    expect(view.viewInsets).toEqual({ top: 40, right: 0, bottom: 200, left: 0 });
    await pump(4);
    // Easing in (250 ms by default), not there yet.
    expect(viewerState.lensShift[1]).toBeLessThan(0);
    expect(viewerState.lensShift[1]).toBeGreaterThan(-80);
    await pump(20);
    expect(viewerState.lensShift).toEqual([0, -80]);
    // A panel along the left, at once.
    view.setViewInsets({ left: 300 }, { transitionMs: 0 });
    await pump(1);
    expect(viewerState.lensShift).toEqual([150, 0]);
    view.setViewInsets(undefined, { transitionMs: 0 });
    await pump(1);
    expect(viewerState.lensShift).toEqual([0, 0]);
    view.dispose();
  });

  it('places markers by latitude/longitude and emits camera changes while flying', async () => {
    const { view } = await mount();
    const changes: number[] = [];
    view.on('camerachange', (state) => changes.push(state.longitude));
    view.setMarkers([
      {
        id: 'needle',
        latitude: 47.6205,
        longitude: -122.3493,
        image: { width: 64, height: 64 } as unknown as TexImageSource,
      },
    ]);
    view.flyTo({ latitude: 47.62, longitude: -122.35, range: 800 }, { durationMs: 200 });
    await pump(40);
    expect(view.stats().markers).toBe(1);
    expect(changes.length).toBeGreaterThan(1);
    expect(view.getCamera().longitude).toBeCloseTo(-122.35, 6);
    const pin = view.markerScreenPosition('needle');
    expect(pin?.visible).toBe(true);
    view.dispose();
  });

  it('switches to walking at the view center and explains why driving is unavailable', async () => {
    const { view } = await mount();
    await pump(10);
    const modes: string[] = [];
    const messages: string[] = [];
    view.on('modechange', ({ mode }) => modes.push(mode));
    view.on('message', ({ text }) => messages.push(text));
    expect(view.setMode('walk')).toBe(true);
    expect(view.input.map.activeProfile).toBe('walk');
    await pump(30);
    const walking = view.getCamera();
    expect(walking.mode).toBe('walk');
    expect(walking.latitude).toBeCloseTo(47.6, 4);
    expect(walking.altitude).toBeCloseTo(100 + 1.7, 0);
    expect(view.setMode('drive')).toBe(false);
    expect(messages.length).toBe(1);
    expect(view.setMode('orbit')).toBe(true);
    expect(modes).toEqual(['walk', 'orbit']);
    view.dispose();
  });

  it('swims in supplied water without vehicle content and returns to walking on dry ground', async () => {
    let wet = true;
    const view = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000, pitch: 0.6 },
      style: { sky: false },
      waterAt: () => (wet ? { height: 104 } : null),
    });
    try {
      await pump(10);
      // The host can ask where the water is before anyone walks into it.
      expect(view.waterAt(47.6, -122.33)).toBe(104);
      wet = false;
      expect(view.waterAt(47.6, -122.33)).toBeNull();
      wet = true;
      expect(view.setMode('walk')).toBe(true);
      await pump(60);
      expect(view.walker.ready).toBe(true);
      expect(view.walker.pose()?.swimming).toBe(true);
      expect(view.walker.pose()?.water).toBe('swimming');
      // The host's water gives no depth and nothing is under it: afloat, the feet 1.25 m down.
      expect(view.walker.pose()?.immersion).toBeCloseTo(1.25, 2);
      expect(view.walker.pose()?.grounded).toBe(false);
      // Treading water for a few seconds, among the rings it spreads: they are not a floor.
      for (let second = 0; second < 4; second++) {
        await pump(60);
        expect(view.walker.pose()?.water).toBe('swimming');
        expect(view.walker.pose()?.immersion).toBeCloseTo(1.25, 2);
      }
      // In first person a swimmer's eye rides low over the water, on its swell (±8 cm).
      expect(view.getCamera().altitude).toBeGreaterThan(104.28 - 0.09);
      expect(view.getCamera().altitude).toBeLessThan(104.28 + 0.09);
      expect(view.input.map.activeProfile).toBe('walk');
      view.input.map.setVirtual('test', 'nav-forward', 1);
      // Gliding up to swimming speed.
      await pump(70);
      expect(view.walker.pose()?.speed).toBeCloseTo(1.2, 1);
      wet = false;
      await pump(90);
      expect(view.walker.pose()?.swimming).toBe(false);
      expect(view.walker.pose()?.water).toBe('dry');
      expect(view.walker.pose()?.grounded).toBe(true);
      expect(view.getCamera().altitude).toBeCloseTo(101.7, 0);
    } finally {
      view.dispose();
    }
  });

  it('flies an aircraft out of the view, and adds a car on request', async () => {
    const canvas = fakeCanvas();
    const failedModels: unknown[] = [];
    const content = {
      packs: {
        readBytes: async () => {
          throw new Error('no models in unit tests');
        },
      },
      types: ENTITY_TYPES,
      parkedVehicles: [],
      assets: { load: async () => new Uint8Array(), loadText: async () => '' },
      stars: async () => [],
    } as unknown as EarthContent;
    const view = await mountEarthView({
      canvas: canvas as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      content,
      audio: false,
      ambient: false,
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000, heading: Math.PI / 2 },
      style: { sky: false },
      onError: (error) => failedModels.push(error),
    });
    await pump(10);
    const messages: string[] = [];
    view.on('message', ({ text }) => messages.push(text));
    expect(view.vehicleStatus()).toBeUndefined();
    expect(view.setMode('fly')).toBe(true);
    expect(view.input.map.activeProfile).toBe('pilot');
    await pump(60);
    const flight = view.vehicleStatus();
    expect(flight?.kind).toBe('aircraft');
    if (flight?.kind !== 'aircraft') throw new Error('not flying');
    expect(flight.grounded).toBe(false);
    expect(flight.altitudeAGL).toBeGreaterThan(100);
    expect(flight.heading).toBeCloseTo(Math.PI / 2, 1);
    expect(view.getCamera().mode).toBe('fly');
    // The throttle lever is settable from host controls.
    view.setThrottle(1);
    expect((view.vehicleStatus() as { power: number }).power).toBe(1);
    // Leaving in the air follows the aircraft's rules unless the host forces it.
    expect(view.setMode('orbit')).toBe(false);
    expect(messages.at(-1)).toMatch(/Land/);
    expect(view.setMode('orbit', { force: true })).toBe(true);
    expect(view.vehicleStatus()).toBeUndefined();
    // Drive with no road network around: the car starts at the view center once its ground has
    // streamed in; until then the mode is set but nobody is aboard.
    expect(view.setMode('drive', { vehicle: true, force: true })).toBe(true);
    expect(view.mode).toBe('drive');
    await pump(60);
    const car = view.vehicleStatus();
    expect(car?.kind).toBe('car');
    expect(view.getCamera().mode).toBe('drive');
    expect(view.getCamera().latitude).toBeCloseTo(47.6, 2);
    expect(view.setMode('walk', { force: true })).toBe(true);
    view.dispose();
  });

  it('switches how the car handles on its key, and keeps it so across a re-anchor', async () => {
    const content = {
      packs: {
        readBytes: async () => {
          throw new Error('no models in unit tests');
        },
      },
      types: ENTITY_TYPES,
      parkedVehicles: [],
      assets: { load: async () => new Uint8Array(), loadText: async () => '' },
      stars: async () => [],
    } as unknown as EarthContent;
    const view = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      content,
      audio: false,
      ambient: false,
      camera: { latitude: 47.6, longitude: -122.33, range: 500 },
      style: { sky: false },
      onError: () => {},
    });
    try {
      await pump(10);
      const messages: string[] = [];
      view.on('message', ({ text }) => messages.push(text));
      const press = async () => {
        view.input.map.setVirtual('test', 'nav-handling', 1);
        await pump(2);
        view.input.map.setVirtual('test', 'nav-handling', 0);
        await pump(2);
      };
      // In the free camera there is no car, and nothing to say.
      await press();
      expect(messages).toEqual([]);
      expect(view.setMode('drive', { vehicle: true, force: true })).toBe(true);
      await pump(60);
      expect(view.vehicleStatus()?.kind).toBe('car');
      await press();
      expect(messages.at(-1)).toMatch(/^Assisted handling/);
      // Far away the view builds its vehicles anew: the next press goes on from the same place.
      expect(view.setMode('orbit', { force: true })).toBe(true);
      view.flyTo({ latitude: 40.7, longitude: -74, range: 500 }, { durationMs: 300 });
      await pump(40);
      await settle(view);
      expect(view.stats().frameLatitude).toBeCloseTo(40.7, 6);
      expect(view.setMode('drive', { vehicle: true, force: true })).toBe(true);
      await pump(60);
      expect(view.vehicleStatus()?.kind).toBe('car');
      await press();
      expect(messages.at(-1)).toMatch(/^Direct handling/);
    } finally {
      view.dispose();
    }
  });

  it('dresses what setMode adds in the livery asked for, and repaints the vehicle aboard', async () => {
    const content = {
      packs: {
        readBytes: async () => {
          throw new Error('no models in unit tests');
        },
      },
      types: ENTITY_TYPES,
      parkedVehicles: [],
      assets: { load: async () => new Uint8Array(), loadText: async () => '' },
      stars: async () => [],
    } as unknown as EarthContent;
    const view = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      content,
      audio: false,
      ambient: false,
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000, heading: Math.PI / 2 },
      style: { sky: false },
      onError: () => {},
    });
    try {
      await pump(10);
      // Nothing aboard: nothing to repaint.
      expect(view.setVehicleLivery('white')).toBe(false);
      expect(
        view.setMode('fly', {
          aircraft: 'molen.entities.aircraft.p51d',
          livery: 'raaf-77-squadron-a68-809',
        }),
      ).toBe(true);
      await pump(60);
      expect(view.vehicleStatus()?.livery).toBe('raaf-77-squadron-a68-809');
      expect(view.setVehicleLivery('swedish-air-force-j26')).toBe(true);
      expect(view.vehicleStatus()?.livery).toBe('swedish-air-force-j26');
      expect(view.setVehicleLivery('missing')).toBe(false);
      expect(view.vehicleStatus()?.livery).toBe('swedish-air-force-j26');

      expect(view.setMode('drive', { vehicle: true, livery: 'white', force: true })).toBe(true);
      await pump(60);
      expect(view.vehicleStatus()?.kind).toBe('car');
      expect(view.vehicleStatus()?.livery).toBe('white');
      expect(view.setVehicleLivery('black')).toBe(true);
      expect(view.vehicleStatus()?.livery).toBe('black');

      // A variant the type does not carry is ignored: the aircraft wears its type's own.
      expect(
        view.setMode('fly', {
          aircraft: 'molen.entities.aircraft.p51d',
          livery: 'no-such-paint',
          force: true,
        }),
      ).toBe(true);
      await pump(60);
      expect(view.vehicleStatus()?.livery).toBe('332nd-fg-bunnie');
    } finally {
      view.dispose();
    }
  });

  it('banks the cockpit view with the aircraft while the chase view keeps the horizon level', async () => {
    const canvas = fakeCanvas();
    const content = {
      packs: {
        readBytes: async () => {
          throw new Error('no models in unit tests');
        },
      },
      types: ENTITY_TYPES,
      parkedVehicles: [],
      assets: { load: async () => new Uint8Array(), loadText: async () => '' },
      stars: async () => [],
    } as unknown as EarthContent;
    const view = await mountEarthView({
      canvas: canvas as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      content,
      audio: false,
      ambient: false,
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000, heading: Math.PI / 2 },
      style: { sky: false },
      onError: () => {},
    });
    // The camera's bank from the orientation the view set: positive with its right side down.
    const cameraBank = (): number => {
      const [x, y, z, w] = viewerState.cameraRotation ?? [0, 0, 0, 1];
      const rightY = 2 * (x * y + w * z);
      const upY = 1 - 2 * (x * x + z * z);
      return Math.atan2(-rightY, upY);
    };
    const flight = () => {
      const status = view.vehicleStatus();
      if (status?.kind !== 'aircraft') throw new Error('not flying');
      return status;
    };
    try {
      await pump(10);
      expect(view.setMode('fly')).toBe(true);
      await pump(60);
      expect(flight().view).toBe('chase');
      view.input.map.setVirtual('test', 'nav-right', 1);
      for (let i = 0; i < 300 && Math.abs(flight().roll) < 0.5; i++) await pump(1);
      view.input.map.setVirtual('test', 'nav-right', 0);
      expect(Math.abs(flight().roll)).toBeGreaterThan(0.5);
      // Behind the aircraft the horizon stays level in an ordinary bank.
      expect(Math.abs(cameraBank())).toBeLessThan(0.02);
      // V twice: past the flyby to the seat.
      for (let press = 0; press < 2; press++) {
        view.input.map.setVirtual('test', 'nav-view', 1);
        await pump(1);
        view.input.map.setVirtual('test', 'nav-view', 0);
        await pump(1);
      }
      expect(flight().view).toBe('cockpit');
      // In the seat the head goes with the airframe: rolling right puts the view's right side
      // down by the bank, less a little for the head leaning toward the horizon.
      const bank = cameraBank();
      expect(bank).toBeGreaterThan(0.35);
      expect(Math.abs(bank - Math.abs(flight().roll))).toBeLessThan(0.15);
    } finally {
      view.dispose();
    }
  });

  it('steps the view key through cockpit, chase and the flyby beside the path', async () => {
    const mountFlying = async (flyby?: boolean) => {
      const content = {
        packs: {
          readBytes: async () => {
            throw new Error('no models in unit tests');
          },
        },
        types: ENTITY_TYPES,
        parkedVehicles: [],
        assets: { load: async () => new Uint8Array(), loadText: async () => '' },
        stars: async () => [],
      } as unknown as EarthContent;
      const view = await mountEarthView({
        canvas: fakeCanvas() as unknown as HTMLCanvasElement,
        terrain: earth,
        archives: { elevation: archive },
        content,
        audio: false,
        ambient: false,
        camera: { latitude: 47.6, longitude: -122.33, range: 2_000, heading: Math.PI / 2 },
        style: { sky: false },
        ...(flyby !== undefined ? { flyby } : {}),
        onError: () => {},
      });
      await pump(10);
      expect(view.setMode('fly')).toBe(true);
      await pump(60);
      return view;
    };
    const flight = (view: Awaited<ReturnType<typeof mountFlying>>) => {
      const status = view.vehicleStatus();
      if (status?.kind !== 'aircraft') throw new Error('not flying');
      return status;
    };
    const pressView = async (view: Awaited<ReturnType<typeof mountFlying>>) => {
      view.input.map.setVirtual('test', 'nav-view', 1);
      await pump(1);
      view.input.map.setVirtual('test', 'nav-view', 0);
      await pump(1);
    };
    const camera = () => viewerState.cameraPosition as [number, number, number];
    const apart = (a: readonly number[], b: readonly number[]) =>
      Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

    const view = await mountFlying();
    try {
      expect(flight(view).view).toBe('chase');
      const chase = [...camera()];
      await pump(10);
      // Behind the aircraft, the chase camera travels with it.
      expect(apart(camera(), chase)).toBeGreaterThan(5);
      // The chase view draws at the plain lens.
      expect(viewerState.fov).toBe(60);
      await pressView(view);
      expect(flight(view).view).toBe('flyby');
      // The flyby looks through a 2x lens: half the tangent of the half-angle.
      const halfTan = () => Math.tan((viewerState.fov * Math.PI) / 360);
      expect(halfTan()).toBeCloseTo(Math.tan(Math.PI / 6) / 2, 6);
      // The flyby camera stands still beside the path ahead while the aircraft flies toward it.
      const standing = [...camera()];
      const before = view.getCamera();
      await pump(10);
      expect(apart(camera(), standing)).toBeLessThan(1e-6);
      expect(view.getCamera()).not.toEqual(before);
      // = (zoom in) held narrows it further.
      view.input.map.setVirtual('test', 'nav-zoom-in', 1);
      await pump(10);
      view.input.map.setVirtual('test', 'nav-zoom-in', 0);
      await pump(1);
      const zoomed = viewerState.fov;
      expect(halfTan()).toBeLessThan(Math.tan(Math.PI / 6) / 2.1);
      await pressView(view);
      expect(flight(view).view).toBe('cockpit');
      // Each view keeps a zoom of its own: the cockpit starts wide at 0.85x, and − widens it.
      expect(halfTan()).toBeCloseTo(Math.tan(Math.PI / 6) / 0.85, 6);
      const cockpit = viewerState.fov;
      view.input.map.setVirtual('test', 'nav-zoom-out', 1);
      await pump(10);
      view.input.map.setVirtual('test', 'nav-zoom-out', 0);
      await pump(1);
      expect(viewerState.fov).toBeGreaterThan(cockpit);
      await pressView(view);
      expect(flight(view).view).toBe('chase');
      expect(viewerState.fov).toBe(60);
      // Leaving the aircraft ends the flyby: the next flight starts in its own view.
      await pressView(view);
      expect(flight(view).view).toBe('flyby');
      expect(viewerState.fov).toBe(zoomed);
      expect(view.setMode('orbit', { force: true })).toBe(true);
      await pump(1);
      expect(viewerState.fov).toBe(60);
      expect(view.setMode('fly')).toBe(true);
      await pump(60);
      expect(flight(view).view).not.toBe('flyby');
      // A new flight starts every view at its default again.
      for (let press = 0; press < 3 && flight(view).view !== 'flyby'; press++)
        await pressView(view);
      expect(flight(view).view).toBe('flyby');
      expect(halfTan()).toBeCloseTo(Math.tan(Math.PI / 6) / 2, 6);
    } finally {
      view.dispose();
    }

    // Without the flyby, V keeps to the cockpit and chase views.
    const plain = await mountFlying(false);
    try {
      expect(flight(plain).view).toBe('chase');
      await pressView(plain);
      expect(flight(plain).view).toBe('cockpit');
      await pressView(plain);
      expect(flight(plain).view).toBe('chase');
    } finally {
      plain.dispose();
    }
  });

  it('re-anchors the metric frame after a long hop', async () => {
    const { view } = await mount();
    await pump(5);
    view.flyTo({ latitude: 40.7, longitude: -74.0, range: 3_000 }, { durationMs: 300 });
    await pump(40);
    await settle(view);
    await pump(5);
    const stats = view.stats();
    expect(stats.frameLatitude).toBeCloseTo(40.7, 6);
    expect(stats.displayedTiles).toBeGreaterThan(0);
    const camera = view.getCamera();
    expect(camera.latitude).toBeCloseTo(40.7, 5);
    expect(camera.longitude).toBeCloseTo(-74.0, 5);
    view.dispose();
  });

  it('asks the host for terrain after a longitude-only hop and replaces the old stream', async () => {
    const requests: number[] = [];
    const other: TerrainPackageDescriptor = {
      ...earth,
      name: 'other-region',
      attribution: [{ text: 'Other terrain provider', license: 'CC0-1.0' }],
    };
    const view = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000 },
      style: { sky: false },
      terrainSource: async (target) => {
        requests.push(target.longitude);
        return target.longitude < -100
          ? { key: 'seattle', terrain: earth, archives: { elevation: archive } }
          : { key: 'faraway', terrain: other, archives: { elevation: archive } };
      },
    });
    await pump(5);
    const initialChildren = [...view.viewer.renderer.worldRoot.children];
    const regions: string[] = [];
    view.on('terrainchange', ({ key }) => regions.push(key ?? 'unknown'));
    expect(view.credits[0]?.label).toBe('© OpenStreetMap contributors');
    view.jumpTo({ latitude: 47.6, longitude: -87.6, range: 2_000 });
    await pump(40);
    await settle(view);
    await pump(5);
    expect(requests).toEqual([-122.33, -87.6]);
    expect(regions).toEqual(['faraway']);
    expect(view.credits[0]?.label).toBe('Other terrain provider');
    expect(view.getCamera().longitude).toBeCloseTo(-87.6, 5);
    expect(view.stats().displayedTiles).toBeGreaterThan(0);
    expect(view.viewer.renderer.worldRoot.children).toHaveLength(initialChildren.length);
    expect(
      initialChildren.some((child) => !view.viewer.renderer.worldRoot.children.includes(child)),
    ).toBe(true);
    view.dispose();
  });

  it('uses the latest destination when another jump arrives during terrain resolution', async () => {
    const requests: number[] = [];
    const selected = (key: string) => ({ key, terrain: earth, archives: { elevation: archive } });
    let resolveMiddle!: (source: ReturnType<typeof selected>) => void;
    const middle = new Promise<ReturnType<typeof selected>>((resolve) => {
      resolveMiddle = resolve;
    });
    const view = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000 },
      style: { sky: false },
      terrainSource: async (target) => {
        requests.push(target.longitude);
        return target.longitude < -120
          ? selected('home')
          : target.longitude < -95
            ? middle
            : selected('destination');
      },
    });
    view.jumpTo({ latitude: 47.6, longitude: -100, range: 2_000 });
    view.jumpTo({ latitude: 47.6, longitude: -87.6, range: 2_000 });
    resolveMiddle(selected('middle'));
    await pump(40);
    await settle(view);
    expect(requests).toEqual([-122.33, -100, -87.6]);
    expect(view.getCamera().longitude).toBeCloseTo(-87.6, 5);
    expect(view.stats().displayedTiles).toBeGreaterThan(0);
    view.dispose();
  });

  it('streams elevation it opens itself through a byte cache, from disk on the next visit', async () => {
    // A real PNG16 elevation archive at levels 0-6, served over HTTP ranges.
    const tiles = [];
    for (let z = 0; z <= 6; z++) {
      for (let y = 0; y < 2 ** z; y++) {
        for (let x = 0; x < 2 ** z; x++) tiles.push({ z, x, y, data: flat });
      }
    }
    const bytes = writePmtilesArchive(tiles, { tileType: 'png', bounds: [-180, -85, 180, 85] });
    const url = 'https://terrain.example/v1/elevation.pmtiles';
    let requests = 0;
    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe(url);
      requests++;
      const match = /^bytes=(\d+)-(\d+)$/.exec(new Headers(init?.headers).get('range') ?? '');
      if (match === null) throw new Error('expected a range request');
      const start = Number(match[1]);
      const end = Math.min(Number(match[2]), bytes.length - 1);
      return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers: {
          'content-range': `bytes ${start}-${end}/${bytes.length}`,
          'content-length': String(end - start + 1),
          etag: '"t1"',
        },
      });
    });
    const pkg: TerrainPackageDescriptor = {
      ...earth,
      tileMatrix: { ...earth.tileMatrix, maxLevel: 6 },
      files: [{ path: 'elevation.pmtiles', sha256: 'ab12', bytes: bytes.length }],
    };
    const store = createMemoryByteStore();
    const visit = async () => {
      const cache = createBlockCache(store);
      const view = await mountEarthView({
        canvas: fakeCanvas() as unknown as HTMLCanvasElement,
        terrain: pkg,
        baseUrl: 'https://terrain.example/v1/terrain-package.json',
        byteCache: cache,
        camera: { latitude: 47.6, longitude: -122.33, range: 2_000, pitch: 0.6 },
        style: { sky: false },
      });
      await pump(20);
      await settle(view);
      await cache.flush();
      const stats = { view: view.stats(), cache: view.cacheStats().cache };
      view.dispose();
      return stats;
    };
    const first = await visit();
    expect(first.view.displayedTiles).toBeGreaterThan(0);
    expect(first.view.failedTiles).toBe(0);
    expect(first.cache?.storeArchives).toBe(1);
    const firstRequests = requests;
    expect(firstRequests).toBeGreaterThan(0);

    const second = await visit();
    expect(second.view.displayedTiles).toBe(first.view.displayedTiles);
    expect(requests).toBe(firstRequests);
    expect(second.cache?.storeHits).toBeGreaterThan(0);
  });

  it('reads places a host queues into the byte cache before the camera gets there', async () => {
    const tiles = [];
    for (let z = 0; z <= 8; z++) {
      for (let y = 0; y < 2 ** z; y++) {
        for (let x = 0; x < 2 ** z; x++) tiles.push({ z, x, y, data: flat });
      }
    }
    const bytes = writePmtilesArchive(tiles, { tileType: 'png', bounds: [-180, -85, 180, 85] });
    let requests = 0;
    vi.stubGlobal('fetch', async (_input: RequestInfo | URL, init?: RequestInit) => {
      requests++;
      const match = /^bytes=(\d+)-(\d+)$/.exec(new Headers(init?.headers).get('range') ?? '');
      if (match === null) throw new Error('expected a range request');
      const start = Number(match[1]);
      const end = Math.min(Number(match[2]), bytes.length - 1);
      return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers: {
          'content-range': `bytes ${start}-${end}/${bytes.length}`,
          'content-length': String(end - start + 1),
        },
      });
    });
    const pkg: TerrainPackageDescriptor = {
      ...earth,
      tileMatrix: { ...earth.tileMatrix, maxLevel: 8 },
      files: [{ path: 'elevation.pmtiles', sha256: 'cd34', bytes: bytes.length }],
    };
    const mountWith = (prefetch: false | undefined) =>
      mountEarthView({
        canvas: fakeCanvas() as unknown as HTMLCanvasElement,
        terrain: pkg,
        baseUrl: 'https://terrain.example/v1/terrain-package.json',
        byteCache: createBlockCache(createMemoryByteStore(), { blockBytes: 4096 }),
        ...(prefetch === false ? { prefetch } : {}),
        camera: { latitude: 47.6, longitude: -122.33, range: 2_000, pitch: 0.6 },
        style: { sky: false },
      });
    const view = await mountWith(undefined);
    await pump(20);
    await settle(view);
    const before = requests;
    // About 250 km east (this archive's finest tiles are ~100 km wide): nothing there is resident.
    const result = await view.prefetch([{ latitude: 47.6, longitude: -119, altitude: 800 }]);
    expect(result.requested).toBeGreaterThan(0);
    expect(result.warmed).toBe(result.requested);
    // Every tile here is the same image, which the archive stores once, so the reads may all be
    // served from bytes the view already fetched; prefetch.test.ts counts archive reads.
    expect(requests).toBeGreaterThanOrEqual(before);
    expect(view.cacheStats().prefetch?.warmed).toBe(result.warmed);
    view.dispose();

    const off = await mountWith(false);
    expect(await off.prefetch([{ latitude: 47.6, longitude: -121.8 }])).toEqual({
      requested: 0,
      warmed: 0,
      failed: 0,
    });
    expect(off.cacheStats().prefetch).toBeUndefined();
    off.dispose();
  });

  it('pauses rendering and releases everything on dispose', async () => {
    const { view, canvas } = await mount();
    await pump(3);
    view.setPaused(true);
    const frames = viewerState.frames;
    await pump(5);
    expect(viewerState.frames).toBe(frames);
    view.setPaused(false);
    await pump(2);
    expect(viewerState.frames).toBeGreaterThan(frames);
    view.dispose();
    expect(viewerState.disposed).toBe(1);
    const afterDispose = viewerState.frames;
    await pump(3);
    expect(viewerState.frames).toBe(afterDispose);
    expect(canvas.listenerCount()).toBe(0);
  });

  it('pauses simulation and rendering on blur/hidden, preserving a manual pause', async () => {
    const { view } = await mount();
    const onFrame = vi.fn();
    view.on('frame', onFrame);
    await pump(3);
    window.dispatchEvent(new Event('blur'));
    const frames = viewerState.frames;
    const simFrames = onFrame.mock.calls.length;
    expect(simFrames).toBeGreaterThan(0);
    await pump(10);
    expect(viewerState.frames).toBe(frames);
    expect(onFrame).toHaveBeenCalledTimes(simFrames);
    Object.assign(document, { hidden: true });
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('focus'));
    await pump(2);
    expect(viewerState.frames).toBe(frames);
    view.setPaused(true);
    Object.assign(document, { hidden: false });
    document.dispatchEvent(new Event('visibilitychange'));
    await pump(2);
    expect(viewerState.frames).toBe(frames);
    view.setPaused(false);
    await pump(2);
    expect(viewerState.frames).toBe(frames + 2);
    view.dispose();
    window.dispatchEvent(new Event('blur'));
    window.dispatchEvent(new Event('focus'));
    await pump(2);
    expect(viewerState.frames).toBe(frames + 2);
  });

  it('does not count time spent paused against a flight waiting for its ground', async () => {
    // Nothing streams: no tile ever answers.
    const never = { getHeader: archive.getHeader, getZxy: () => new Promise<never>(() => {}) };
    const view = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: never },
      content: {
        packs: {
          readBytes: async () => {
            throw new Error('no models in unit tests');
          },
        },
        types: ENTITY_TYPES,
        parkedVehicles: [],
        assets: { load: async () => new Uint8Array(), loadText: async () => '' },
        stars: async () => [],
      } as unknown as EarthContent,
      audio: false,
      ambient: false,
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000, heading: 0 },
      style: { sky: false },
      onError: () => {},
    });
    const messages: string[] = [];
    view.on('message', ({ text }) => messages.push(text));
    // The page's clock stands still but for the time away, which the frames' (16 ms a pump) counts too.
    const start = performance.now();
    let away = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => start + away);
    const PATIENCE_FRAMES = Math.ceil(20_000 / 16) + 60;
    try {
      await pump(3);
      expect(view.setMode('fly')).toBe(true);
      await pump(3);
      window.dispatchEvent(new Event('blur'));
      await pump(PATIENCE_FRAMES);
      away += PATIENCE_FRAMES * 16;
      window.dispatchEvent(new Event('focus'));
      await pump(5);
      expect(view.mode).toBe('fly');
      expect(messages).toEqual([]);
      // Looked at for as long, it gives up as ever.
      await pump(PATIENCE_FRAMES);
      expect(view.mode).toBe('orbit');
      expect(messages).toEqual(['The ground here has not loaded yet']);
    } finally {
      clock.mockRestore();
      view.dispose();
    }
  }, 30_000);
});

// The hooks a game host builds on: the frame event, geographic helpers, walker placement, owned
// vehicles and the interact key.
describe('mountEarthView game hooks', () => {
  const SEDAN = 'molen.entities.vehicle.sedan';
  const MUSTANG = 'molen.entities.aircraft.p51d';

  async function mountWithContent() {
    const canvas = fakeCanvas();
    const errors: unknown[] = [];
    const content = {
      packs: {
        readBytes: async () => {
          throw new Error('no models in unit tests');
        },
      },
      types: ENTITY_TYPES,
      parkedVehicles: [],
      assets: { load: async () => new Uint8Array(), loadText: async () => '' },
      stars: async () => [],
    } as unknown as EarthContent;
    const view = await mountEarthView({
      canvas: canvas as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      content,
      audio: false,
      ambient: false,
      camera: { latitude: 47.6, longitude: -122.33, range: 2_000, heading: 0 },
      style: { sky: false },
      onError: (error) => errors.push(error),
    });
    return { view, canvas, errors };
  }

  it('reports every frame to the host and converts between places and world meters', async () => {
    const { view } = await mount();
    await pump(2);
    const frames: EarthFrame[] = [];
    const off = view.on('frame', (frame) => frames.push(frame));
    await pump(5);
    expect(frames.length).toBe(5);
    const latest = frames.at(-1) as EarthFrame;
    expect(latest.dt).toBeCloseTo(0.016, 2);
    expect(latest.mode).toBe('orbit');
    expect(latest.viewer.latitude).toBeCloseTo(47.6, 4);
    expect(latest.viewer.longitude).toBeCloseTo(-122.33, 4);
    expect(latest.viewer.speed).toBe(0);
    off();
    await pump(2);
    expect(frames.length).toBe(5);
    const [x, z] = view.toWorld(47.61, -122.34);
    const back = view.toGeo(x, z);
    expect(back.latitude).toBeCloseTo(47.61, 9);
    expect(back.longitude).toBeCloseTo(-122.34, 9);
    await settle(view);
    expect(view.groundHeight(47.6, -122.33)).toBeCloseTo(100, 0);
    view.dispose();
  });

  it('starts walking at a given place, reports the walker, and teleports it', async () => {
    const { view } = await mount();
    await pump(10);
    expect(view.walker.pose()).toBeUndefined();
    expect(
      view.setMode('walk', {
        at: { latitude: 47.605, longitude: -122.335, heading: Math.PI / 2 },
      }),
    ).toBe(true);
    await pump(30);
    const pose = view.walker.pose();
    expect(pose?.latitude).toBeCloseTo(47.605, 5);
    expect(pose?.longitude).toBeCloseTo(-122.335, 5);
    expect(pose?.heading).toBeCloseTo(Math.PI / 2, 3);
    expect(pose?.altitude).toBeCloseTo(100, 0);
    expect(pose?.speed).toBe(0);
    expect(view.walker.ready).toBe(true);
    // Nearby: an instant move. The camera follows the feet.
    view.walker.place({ latitude: 47.61, longitude: -122.33 });
    await pump(30);
    expect(view.walker.pose()?.latitude).toBeCloseTo(47.61, 5);
    expect(view.getCamera().latitude).toBeCloseTo(47.61, 4);
    expect(view.mode).toBe('walk');
    // Far away: the frame re-anchors first, then the walker lands there.
    view.walker.place({ latitude: 40.7, longitude: -74, heading: Math.PI });
    expect(view.mode).toBe('walk');
    await pump(20);
    await settle(view);
    await pump(40);
    expect(view.stats().frameLatitude).toBeCloseTo(40.7, 6);
    const far = view.walker.pose();
    expect(far?.latitude).toBeCloseTo(40.7, 5);
    expect(far?.longitude).toBeCloseTo(-74, 5);
    expect(far?.heading).toBeCloseTo(Math.PI, 3);
    expect(view.walker.ready).toBe(true);
    view.dispose();
  });

  it('waits for the walker to stand, across a re-anchor, and settles every wait', async () => {
    const { view } = await mount();
    await pump(10);
    // An event a view lacks is a no-op to subscribe to, so a host can feature-detect events.
    const off = view.on('no-such-event' as never, () => {});
    expect(typeof off).toBe('function');
    off();
    // No walker yet: an abort and a deadline settle the wait without a frame.
    const abort = new AbortController();
    const aborted = view.walker.whenPlaced({ signal: abort.signal });
    abort.abort();
    await expect(aborted).rejects.toMatchObject({ name: 'AbortError' });
    await expect(view.walker.whenPlaced({ timeoutMs: 5 })).rejects.toMatchObject({
      name: 'TimeoutError',
    });
    // A far start re-anchors the frame first, then lands: the wait resolves with the pose there.
    const placed = view.walker.whenPlaced();
    let pose: Awaited<typeof placed> | undefined;
    void placed.then((value) => {
      pose = value;
    });
    view.walker.place({ latitude: 40.7, longitude: -74, heading: Math.PI });
    for (let i = 0; i < 400 && pose === undefined; i++) await pump(1);
    expect(pose?.latitude).toBeCloseTo(40.7, 5);
    expect(pose?.longitude).toBeCloseTo(-74, 5);
    expect(view.walker.ready).toBe(true);
    // Standing already: at once.
    expect((await view.walker.whenPlaced()).longitude).toBeCloseTo(-74, 5);
    // Without content packs there are no buildings to stand in.
    const changes: unknown[] = [];
    view.on('buildingchange', (change) => changes.push(change));
    await pump(30);
    expect(changes).toEqual([]);
    expect(view.walker.building()).toBeUndefined();
    expect(view.buildings({ latitude: 40.7, longitude: -74, radius: 500 })).toEqual([]);
    // Waiting in another mode, the wait goes on until the view goes.
    view.setMode('orbit');
    const pending = view.walker.whenPlaced({ timeoutMs: Number.POSITIVE_INFINITY });
    view.dispose();
    await expect(pending).rejects.toThrow(/disposed/);
  });

  it('plays a staged sequence over the map, holding the walker, and gives the camera back', async () => {
    const { view } = await mount();
    await pump(10);
    view.setMode('walk', { at: { latitude: 47.6, longitude: -122.33, heading: 0 } });
    for (let i = 0; i < 200 && !view.walker.ready; i++) await pump(1);
    expect(view.walker.ready).toBe(true);
    const feet = view.walker.pose();
    const events: string[] = [];
    view.on('stage', (event) => events.push(event.marker ?? event.state));
    const messages: string[] = [];
    view.on('message', ({ text }) => messages.push(text));
    expect(typeof view.stage.runwayDeparture).toBe('function');
    const playback = view.stage.play({
      format: 'molen/earth-sequence@1',
      name: 'Overhead',
      length: 1,
      cast: [
        {
          id: 'jet',
          type: 'molen.entities.aircraft.airbus_a320neo',
          path: [
            { t: 0, latitude: 47.6, longitude: -122.335, altitude: 80 },
            { t: 1, latitude: 47.6, longitude: -122.325, altitude: 80 },
          ],
        },
      ],
      shots: [
        {
          at: 0,
          kind: 'spectator',
          on: 'jet',
          from: { latitude: 47.598, longitude: -122.33, altitude: 30 },
        },
      ],
      markers: [{ at: 0.5, name: 'overhead' }],
    });
    let altitude: number | undefined;
    for (let i = 0; i < 200 && playback.state !== 'completed'; i++) {
      await pump(1);
      if (playback.state === 'playing') altitude ??= view.getCamera().altitude;
    }
    expect(await playback.finished).toBe('completed');
    // The shot's camera stood 30 m over the 100 m ground.
    expect(altitude).toBeCloseTo(130, 0);
    expect(events).toEqual(['preparing', 'playing', 'overhead', 'completed']);
    // Without content packs there is no model to draw: it says so and plays on.
    expect(messages.some((text) => text.includes('airbus_a320neo'))).toBe(true);
    await pump(3);
    expect(view.getCamera().altitude).toBeLessThan(105);
    expect(view.walker.pose()?.latitude).toBeCloseTo(feet?.latitude as number, 7);
    expect(view.stage.playback).toBeUndefined();
    expect(() => view.stage.play({ format: 'molen/earth-sequence@1' } as never)).toThrow(
      /earth sequence|failed validation/,
    );
    view.dispose();
  });

  it('offers no portal and refuses a trip where no landmark declares one', async () => {
    const { view } = await mount();
    await pump(10);
    const trips: unknown[] = [];
    view.on('transit', (event) => trips.push(event));
    // Not walking: no trip.
    expect(view.portals.travel('seattle.space-needle/elevator', 'observation')).toBe(false);
    view.setMode('walk', { at: { latitude: 47.605, longitude: -122.335 } });
    await pump(30);
    expect(view.walker.ready).toBe(true);
    // This view has no landmark models: nothing to list, nothing in reach, no trip started.
    expect(view.portals.list()).toEqual([]);
    expect(view.interactable().kind).not.toBe('portal');
    expect(view.portals.travel('seattle.space-needle/elevator', 'observation')).toBe(false);
    expect(view.portals.transit).toBeUndefined();
    // The interact key still does what it did on foot (nothing to board here).
    const messages: string[] = [];
    view.on('message', ({ text }) => messages.push(text));
    view.input.map.press('KeyR');
    await pump(2);
    expect(view.walker.ready).toBe(true);
    expect(trips).toEqual([]);
    view.dispose();
  });

  it('places an owned vehicle as damaged as a host saved it, and reports its parts', async () => {
    const { view } = await mountWithContent();
    await pump(10);
    const car = view.vehicles.spawn({
      id: 'car-1',
      type: SEDAN,
      latitude: 47.601,
      longitude: -122.33,
      heading: 0,
      damage: { parts: { 'wheel-front-right': { integrity: 0, detached: true } } },
    });
    const plane = view.vehicles.spawn({
      id: 'plane-1',
      type: MUSTANG,
      latitude: 47.602,
      longitude: -122.33,
      heading: 0,
      damage: { parts: { 'left-wing': { integrity: 0, detached: true } }, crashed: true },
    });
    const placed = Promise.all([view.vehicles.whenPlaced(car), view.vehicles.whenPlaced(plane)]);
    await pump(60);
    await placed;
    expect(view.vehicles.pose(car)?.damage).toEqual({
      broken: 1,
      crashed: false,
      overturned: false,
      parts: { 'wheel-front-right': { integrity: 0, detached: true } },
    });
    expect(view.vehicles.pose(plane)?.damage).toEqual({
      broken: 1,
      crashed: true,
      overturned: false,
      parts: { 'left-wing': { integrity: 0, detached: true } },
    });
    // What pose() reports is what spawn() takes: a host keeps it and hands it back.
    view.vehicles.remove(plane);
    view.vehicles.spawn({
      id: 'plane-1',
      type: MUSTANG,
      latitude: 47.602,
      longitude: -122.33,
      heading: 0,
      damage: { parts: { 'left-wing': { integrity: 0, detached: true } }, crashed: true },
    });
    const again = view.vehicles.whenPlaced(plane);
    await pump(60);
    await again;
    expect(view.vehicles.pose(plane)?.damage?.crashed).toBe(true);
    // Repaired, it reports nothing wrong.
    await pump(30);
    expect(view.vehicles.repair(car)).toBe(true);
    expect(view.vehicles.pose(car)?.damage).toBeUndefined();
    view.dispose();
  });

  it('keeps owned vehicles where the host parks them, through drives and a long hop', async () => {
    const { view } = await mountWithContent();
    await pump(10);
    const changes: string[] = [];
    view.on('vehiclechange', ({ id, change }) => changes.push(`${id}:${change}`));
    expect(() =>
      view.vehicles.spawn({
        type: 'molen.entities.tree.conifer.pine',
        latitude: 0,
        longitude: 0,
        heading: 0,
      }),
    ).toThrow(/is not a .*type in the content packs/);
    const car = view.vehicles.spawn({
      id: 'car-1',
      type: SEDAN,
      latitude: 47.601,
      longitude: -122.33,
      heading: Math.PI,
      color: '#b8362d',
    });
    const plane = view.vehicles.spawn({
      id: 'plane-1',
      type: MUSTANG,
      latitude: 47.602,
      longitude: -122.33,
      heading: 0,
    });
    expect([car, plane]).toEqual(['car-1', 'plane-1']);
    expect(view.vehicles.list()).toEqual(['car-1', 'plane-1']);
    const placed = Promise.all([view.vehicles.whenPlaced(car), view.vehicles.whenPlaced(plane)]);
    await pump(60);
    await placed;
    expect(changes).toContain('car-1:placed');
    expect(changes).toContain('plane-1:placed');
    const parked = view.vehicles.pose('car-1');
    expect(parked?.placed).toBe(true);
    expect(parked?.kind).toBe('car');
    expect(parked?.latitude).toBeCloseTo(47.601, 4);
    expect(parked?.longitude).toBeCloseTo(-122.33, 4);
    expect(parked?.heading).toBeCloseTo(Math.PI, 2);
    expect(parked?.altitude).toBeCloseTo(100, 0);
    expect(parked?.occupied).toBe(false);
    expect(view.vehicles.pose('plane-1')?.kind).toBe('aircraft');
    // Whole: no damage to report and nothing to repair (aircraft.test.ts and vehicles.test.ts
    // break them).
    expect(parked?.damage).toBeUndefined();
    expect(view.vehicles.pose('plane-1')?.damage).toBeUndefined();
    expect(view.vehicles.repair('car-1')).toBe(false);
    expect(view.vehicles.repair('plane-1')).toBe(false);
    expect(view.vehicles.repair('no-such-car')).toBe(false);
    expect(changes.some((change) => change.endsWith(':repaired'))).toBe(false);
    // From the orbit camera the car is out of reach; force boards it anyway.
    const messages: string[] = [];
    view.on('message', ({ text }) => messages.push(text));
    expect(view.vehicles.board('car-1')).toBe(false);
    expect(messages.at(-1)).toMatch(/closer/);
    expect(view.vehicles.board('car-1', { force: true })).toBe(true);
    expect(view.mode).toBe('drive');
    expect(view.vehicleStatus()?.kind).toBe('car');
    expect(view.vehicles.pose('car-1')?.occupied).toBe(true);
    await pump(5);
    // Stepping out leaves an owned car where it is (a car setMode added would go).
    view.vehicles.release();
    expect(view.mode).toBe('walk');
    expect(changes).toContain('car-1:boarded');
    expect(changes).toContain('car-1:left');
    expect(view.vehicles.pose('car-1')?.placed).toBe(true);
    expect(view.vehicles.pose('car-1')?.occupied).toBe(false);
    // The aircraft boards the same way.
    expect(view.vehicles.board('plane-1', { force: true })).toBe(true);
    expect(view.mode).toBe('fly');
    expect(view.vehicleStatus()?.kind).toBe('aircraft');
    view.vehicles.release();
    expect(view.mode).toBe('walk');
    expect(view.vehicles.list()).toEqual(['car-1', 'plane-1']);
    // Paint and removal.
    view.vehicles.setColor('car-1', '#123456');
    expect(changes).toContain('car-1:painted');
    view.vehicles.remove('plane-1');
    expect(changes).toContain('plane-1:removed');
    expect(view.vehicles.list()).toEqual(['car-1']);
    // A long hop rebuilds the metric frame; the car keeps its place and comes back on return.
    view.flyTo({ latitude: 40.7, longitude: -74.0, range: 3_000 }, { durationMs: 300 });
    await pump(40);
    await settle(view);
    await pump(5);
    expect(view.stats().frameLatitude).toBeCloseTo(40.7, 6);
    expect(view.vehicles.pose('car-1')?.latitude).toBeCloseTo(47.601, 4);
    view.flyTo({ latitude: 47.6, longitude: -122.33, range: 2_000 }, { durationMs: 300 });
    await pump(40);
    await settle(view);
    await pump(30);
    const returned = view.vehicles.pose('car-1');
    expect(returned?.placed).toBe(true);
    expect(returned?.latitude).toBeCloseTo(47.601, 4);
    expect(returned?.heading).toBeCloseTo(Math.PI, 2);
    view.dispose();
  });

  it('applies a mode switch that arrives while a long jump rebuilds the frame', async () => {
    const { view } = await mount();
    await pump(10);
    // A host jumps across the world and asks to walk there at once, the way a map that opens in
    // walk mode does. The frame is being rebuilt, so the switch waits instead of being dropped.
    view.jumpTo({ latitude: 40.7, longitude: -74.0, range: 2_000 });
    expect(view.setMode('walk')).toBe(true);
    await pump(20);
    await settle(view);
    await pump(40);
    expect(view.stats().frameLatitude).toBeCloseTo(40.7, 6);
    expect(view.mode).toBe('walk');
    expect(view.walker.pose()?.latitude).toBeCloseTo(40.7, 4);
    // The newest request wins: a walk start somewhere else, asked for during the next rebuild.
    view.jumpTo({ latitude: 47.6, longitude: -122.33, range: 2_000 });
    expect(view.setMode('walk', { at: { latitude: 51.5, longitude: -0.12, heading: 0 } })).toBe(
      true,
    );
    // Until the walker lands, the view reports the destination, never feet from the old frame.
    const seen: number[] = [];
    const off = view.on('frame', ({ viewer }) => seen.push(viewer.latitude));
    for (let i = 0; i < 6; i++) {
      await pump(20);
      await settle(view);
    }
    await pump(40);
    off();
    expect(view.stats().frameLatitude).toBeCloseTo(51.5, 6);
    expect(view.walker.pose()?.latitude).toBeCloseTo(51.5, 4);
    expect(view.walker.pose()?.longitude).toBeCloseTo(-0.12, 4);
    for (const latitude of seen) expect(Math.abs(latitude)).toBeLessThan(90);
    expect(
      seen.every((latitude) => Math.abs(latitude - 47.6) < 0.5 || Math.abs(latitude - 51.5) < 0.5),
    ).toBe(true);
    // A jump cancels a switch that is still waiting.
    view.jumpTo({ latitude: 40.7, longitude: -74.0, range: 2_000 });
    view.setMode('orbit', { force: true });
    expect(view.setMode('walk')).toBe(true);
    view.jumpTo({ latitude: 40.71, longitude: -74.0, range: 2_000 });
    await pump(20);
    await settle(view);
    await pump(20);
    expect(view.mode).toBe('orbit');
    view.dispose();
  });

  it('tells the host what the interact key would do and lets it claim the press', async () => {
    const { view } = await mountWithContent();
    await pump(10);
    view.setMode('walk', { at: { latitude: 47.6, longitude: -122.33, heading: 0 } });
    await pump(30);
    expect(view.interactable()).toEqual({ kind: 'none' });
    const here = view.walker.pose();
    if (here === undefined) throw new Error('not walking');
    // A car 1.8 m ahead (north), nose north: within reach of its door.
    view.vehicles.spawn({
      id: 'car-2',
      type: SEDAN,
      latitude: here.latitude + 1.8 / 111_320,
      longitude: here.longitude,
      heading: 0,
    });
    await pump(5);
    const found = view.interactable();
    expect(found.kind).toBe('vehicle');
    expect(found.id).toBe('car-2');
    expect(found.distance ?? Infinity).toBeLessThan(3);
    // A claimed press is the host's: the view does not board.
    const seen: string[] = [];
    const off = view.on('interact', (interaction) => {
      seen.push(`${interaction.kind}:${interaction.id ?? ''}`);
      interaction.claim();
    });
    view.input.map.press('KeyR');
    view.input.map.release('KeyR');
    await pump(1);
    expect(seen).toEqual(['vehicle:car-2']);
    expect(view.mode).toBe('walk');
    off();
    // Unclaimed, the view boards the car; aboard, the key refers to the car and leaves it.
    view.input.map.press('KeyR');
    view.input.map.release('KeyR');
    await pump(1);
    expect(view.mode).toBe('drive');
    expect(view.vehicleStatus()?.kind).toBe('car');
    expect(view.interactable()).toEqual({ kind: 'vehicle', id: 'car-2', distance: 0 });
    await pump(5);
    view.input.map.press('KeyR');
    view.input.map.release('KeyR');
    await pump(1);
    expect(view.mode).toBe('walk');
    view.dispose();
  });

  it("boards a scene's ride with the interact key, rides it, and gets off", async () => {
    const { view, errors } = await mountWithContent();
    await pump(10);
    view.setMode('walk', { at: { latitude: 47.6, longitude: -122.33, heading: 0 } });
    await pump(30);
    const here = view.walker.pose();
    if (here === undefined) throw new Error('not walking');
    // A lift-like ride 2 m north of the walker, going 10 m up and back down every 4 s. Its entry
    // and exit are 1.5 m south of it (scene +Z is south), half a meter from the walker.
    view.dioramas.add({
      id: 'lift',
      latitude: here.latitude + 2 / 111_320,
      longitude: here.longitude,
      load: async () => ({
        scene: {
          format: 'molen/scene@3',
          name: 'lift',
          tickRate: 30,
          entities: [
            {
              id: 'car',
              components: {
                transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
                renderable: { kind: 'primitive', ref: 'box' },
                path: { points: [[0, 10, 0]], ticks: 60, loop: 'pingpong' },
                mountable: {
                  title: 'Test lift',
                  seats: [{ id: 'seat', role: 'passenger', position: [0, 0.5, 0] }],
                  entries: [[0, 0, 1.5]],
                  exits: [[0, 0, 1.5]],
                  reach: 3,
                },
              },
            },
          ],
        },
        bounds: { min: [-5, -5, -5], max: [5, 15, 5] },
      }),
    });
    for (let i = 0; i < 200 && view.dioramas.status('lift') !== 'playing'; i++) await pump(1);
    expect(view.dioramas.status('lift')).toBe('playing');
    // Wait for the car to come by its entry.
    for (let i = 0; i < 300 && view.interactable().kind !== 'ride'; i++) await pump(1);
    expect(view.interactable()).toMatchObject({ kind: 'ride', title: 'Test lift', riding: false });
    expect(view.rides.list().map((seat) => seat.id)).toEqual(['lift#car#seat']);
    const changes: string[] = [];
    view.on('ridechange', ({ change, reason }) =>
      changes.push(`${change}${reason ? `:${reason}` : ''}`),
    );
    view.input.map.press('KeyR');
    view.input.map.release('KeyR');
    await pump(1);
    expect(changes).toEqual(['boarded']);
    expect(view.riding()?.seat).toMatchObject({ id: 'lift#car#seat', title: 'Test lift' });
    expect(view.interactable()).toMatchObject({ kind: 'ride', riding: true });
    // Carried up: the walker's pose is the seat's.
    let top = 0;
    for (let i = 0; i < 120; i++) {
      await pump(1);
      top = Math.max(top, view.walker.pose()?.altitude ?? 0);
    }
    expect(top).toBeGreaterThan(here.altitude + 5);
    // Asked twice, it gets off at once, where it boarded.
    view.rides.leave();
    view.rides.leave();
    for (let i = 0; i < 40 && view.riding() !== undefined; i++) await pump(1);
    expect(view.riding()).toBeUndefined();
    expect(changes).toEqual(['boarded', 'leaving', 'left:forced']);
    const after = view.walker.pose();
    expect(after?.altitude).toBeCloseTo(here.altitude, 0);
    expect(Math.abs((after?.latitude ?? 0) - here.latitude) * 111_320).toBeLessThan(1);
    expect(errors).toEqual([]);
    view.dispose();
  });

  it('seats an actor beside the viewer on a ride, carries it, and lets it off', async () => {
    const { view, errors } = await mountWithContent();
    await pump(10);
    view.setMode('walk', { at: { latitude: 47.6, longitude: -122.33, heading: 0 } });
    await pump(30);
    const here = view.walker.pose();
    if (here === undefined) throw new Error('not walking');
    view.dioramas.add({
      id: 'lift',
      latitude: here.latitude + 2 / 111_320,
      longitude: here.longitude,
      load: async () => ({
        scene: {
          format: 'molen/scene@3',
          name: 'lift',
          tickRate: 30,
          entities: [
            {
              id: 'car',
              components: {
                transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
                renderable: { kind: 'primitive', ref: 'box' },
                path: { points: [[0, 10, 0]], ticks: 60, loop: 'pingpong' },
                mountable: {
                  title: 'Test lift',
                  seats: [
                    { id: 'a', role: 'passenger', position: [-0.4, 0.5, 0] },
                    { id: 'b', role: 'passenger', position: [0.4, 0.5, 0] },
                  ],
                  exits: [[0, 0, 1.5]],
                  reach: 3,
                },
              },
            },
          ],
        },
        bounds: { min: [-5, -5, -5], max: [5, 15, 5] },
      }),
    });
    for (let i = 0; i < 200 && view.dioramas.status('lift') !== 'playing'; i++) await pump(1);
    expect(view.rides.board('lift#car#a')).toBe(true);
    const changes: string[] = [];
    view.on('actorchange', ({ id, change, reason }) => {
      if (id === 'friend') changes.push(`${change}${reason ? `:${reason}` : ''}`);
    });
    view.actors.add({
      id: 'friend',
      figure: { preset: 'human.adult', height: 1.7 },
      latitude: here.latitude,
      longitude: here.longitude + 1 / 75_000,
    });
    await pump(20);
    // Following the viewer onto a ride: it stands and says the target is mounted.
    view.actors.setBehaviour('friend', { kind: 'follow', target: 'viewer' });
    await pump(5);
    expect(changes).toContain('stuck:target-mounted');
    // On the viewer's own mount, beside them.
    view.actors.setBehaviour('friend', { kind: 'ride' });
    expect(view.actors.pose('friend')).toMatchObject({ ride: 'lift#car#b', mode: 'sit' });
    expect(view.rides.list().find((seat) => seat.seat === 'b')?.free).toBe(false);
    let top = 0;
    for (let i = 0; i < 90; i++) {
      await pump(1);
      top = Math.max(top, view.actors.pose('friend')?.altitude ?? 0);
    }
    expect(top).toBeGreaterThan(here.altitude + 5);
    view.actors.setBehaviour('friend', { kind: 'alight' });
    await pump(2);
    const off = view.actors.pose('friend');
    expect(off?.ride).toBeUndefined();
    expect(off?.altitude).toBeCloseTo(here.altitude, 0);
    expect(changes.filter((change) => change !== 'added')).toEqual([
      'stuck:target-mounted',
      'boarded',
      'alighted',
    ]);
    expect(view.rides.list().find((seat) => seat.seat === 'b')?.free).toBe(true);
    // A ride that ends takes its riders off: the viewer's ends where it began.
    view.actors.setBehaviour('friend', { kind: 'ride', seat: 'lift#car#b' });
    view.dioramas.remove('lift');
    await pump(3);
    expect(view.riding()).toBeUndefined();
    expect(view.actors.pose('friend')?.ride).toBeUndefined();
    expect(changes.at(-1)).toBe('alighted:ride-ended');
    expect(errors).toEqual([]);
    view.dispose();
  });

  it('offers the host’s own action on the interact key when nothing else is in reach', async () => {
    const { view } = await mountWithContent();
    await pump(10);
    view.setMode('walk', { at: { latitude: 47.6, longitude: -122.33, heading: 0 } });
    await pump(30);
    const changes: string[] = [];
    view.on('interactablechange', (found) => changes.push(`${found.kind}:${found.title ?? ''}`));
    view.setInteraction({ offer: { id: 'departures', title: 'Departures' } });
    expect(view.interactable()).toEqual({ kind: 'host', id: 'departures', title: 'Departures' });
    await pump(10);
    expect(changes).toEqual(['host:Departures']);
    // Unclaimed, a press does nothing: no car is boarded and nothing is explained.
    const messages: string[] = [];
    view.on('message', ({ text }) => messages.push(text));
    const presses: string[] = [];
    const off = view.on('interact', (interaction) => presses.push(interaction.kind));
    view.input.map.press('KeyR');
    view.input.map.release('KeyR');
    await pump(2);
    expect(presses).toEqual(['host']);
    expect(messages).toEqual([]);
    expect(view.mode).toBe('walk');
    off();
    // Lowest priority: a car within reach of its door wins.
    const here = view.walker.pose();
    if (here === undefined) throw new Error('not walking');
    view.vehicles.spawn({
      id: 'car-3',
      type: SEDAN,
      latitude: here.latitude + 1.8 / 111_320,
      longitude: here.longitude,
      heading: 0,
    });
    await pump(10);
    expect(view.interactable().kind).toBe('vehicle');
    view.vehicles.remove('car-3');
    await pump(10);
    expect(view.interactable().kind).toBe('host');
    // Withdrawn: none again, announced once each way.
    view.setInteraction({ offer: null });
    await pump(10);
    expect(view.interactable()).toEqual({ kind: 'none' });
    expect(changes).toEqual(['host:Departures', 'vehicle:', 'host:Departures', 'none:']);
    // Without building-detail tiles (and content's buildings), a search finds what is drawn.
    await expect(view.findBuildings({ ...here, radius: 500 })).resolves.toEqual([]);
    view.dispose();
  });
});

// Map overrides through the facade: the mount option, the `view.overrides` handle and its
// events, the entities an override brings, and what happens to them across a re-anchor. The flat
// package has no map layers, so there is no tile to build again here (overrides-stream.test.ts
// covers that against a real stream); what is under test is the view's own wiring.
describe('mountEarthView overrides', () => {
  const HOME = { latitude: 47.6, longitude: -122.33 };
  const SEDAN = 'molen.entities.vehicle.sedan';
  const PERSON = { preset: 'human.adult' as const, height: 1.72 };
  const lot = (extra: Partial<EarthOverride> = {}): EarthOverride => ({
    id: 'lot',
    area: { center: [HOME.longitude, HOME.latitude], size: [80, 60] },
    buildings: [{ id: 'shed', rect: { size: [48, 30] }, height: 9 }],
    ...extra,
  });
  /** A point of `lot`'s frame as a place. */
  const inLot = (x: number, z: number): { latitude: number; longitude: number } => {
    const [longitude, latitude] = mapOverridePoint(
      { center: [HOME.longitude, HOME.latitude], heading: 0 },
      [x, z],
    );
    return { latitude, longitude };
  };

  async function mountOverrides(
    options: { overrides?: readonly EarthOverride[]; types?: boolean } = {},
  ) {
    const canvas = fakeCanvas();
    const errors: Array<{ error: unknown; context: string }> = [];
    const content = {
      packs: {
        readBytes: async () => {
          throw new Error('no models in unit tests');
        },
      },
      types: ENTITY_TYPES,
      parkedVehicles: [],
      assets: { load: async () => new Uint8Array(), loadText: async () => '' },
      stars: async () => [],
    } as unknown as EarthContent;
    const view = await mountEarthView({
      canvas: canvas as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      ...(options.types ? { content, audio: false as const, ambient: false as const } : {}),
      ...(options.overrides !== undefined ? { overrides: options.overrides } : {}),
      camera: { ...HOME, range: 2_000, heading: 0 },
      style: { sky: false },
      onError: (error, context) => errors.push({ error, context }),
    });
    const events: string[] = [];
    view.on('overridechange', ({ revision, state, ids }) =>
      events.push(`${revision}:${state}:${ids.join(',')}`),
    );
    return { view, canvas, errors, events };
  }

  /** Pump frames until `promise` settles, as a browser keeps drawing while a host awaits. */
  async function drawn<T>(promise: Promise<T>, limit = 2_000): Promise<T> {
    let settled = false;
    promise.then(
      () => {
        settled = true;
      },
      () => {
        settled = true;
      },
    );
    for (let i = 0; i < limit && !settled; i++) await pump(1);
    if (!settled) throw new Error('still waiting after pumping frames');
    return promise;
  }

  it('takes overrides at mount, and refuses to mount with one it cannot place', async () => {
    const first = lot();
    const { view, errors, events } = await mountOverrides({ overrides: [first] });
    // Kept as given, not copied: a host's own fields on an override stay on it.
    expect(view.overrides.list()).toEqual([first]);
    expect(view.overrides.get('lot')).toBe(first);
    expect(view.overrides.get('other')).toBeUndefined();
    expect(view.overrides.revision).toBe(0);
    expect(view.stats().overrides).toEqual({ count: 1, refreshing: 0 });
    // The first tiles are built from them: nothing to apply, nothing announced.
    await view.overrides.whenApplied();
    await pump(10);
    expect(events).toEqual([]);
    expect(errors).toEqual([]);
    view.dispose();

    viewerState.disposed = 0;
    const canvas = fakeCanvas();
    await expect(
      mountEarthView({
        canvas: canvas as unknown as HTMLCanvasElement,
        terrain: earth,
        archives: { elevation: archive },
        overrides: [first, lot({ id: 'bad', minLevel: 99 })],
        camera: { ...HOME, range: 2_000 },
        style: { sky: false },
      }),
    ).rejects.toThrow(/map override "bad".*minLevel/);
    // Nothing is left running behind the failed mount.
    expect(viewerState.disposed).toBe(1);
    expect(canvas.listenerCount()).toBe(0);
    const frames = viewerState.frames;
    await pump(3);
    expect(viewerState.frames).toBe(frames);
  });

  it('skips overrides it cannot place when asked to, reporting each, and checks one on request', async () => {
    const first = lot();
    const bad = lot({ id: 'bad', minLevel: 99 });
    const again = lot({ surface: 'paved' });
    expect(validateEarthOverride(first)).toEqual({ ok: true });
    const refused = validateEarthOverride(bad);
    expect(refused.ok).toBe(false);
    expect(refused.ok === false ? refused.error : '').toMatch(/map override "bad".*minLevel/);
    expect(validateEarthOverride({ ...first, id: 'Not An Id' }).ok).toBe(false);
    const errors: Array<{ error: unknown; context: string }> = [];
    const view = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      overrides: [first, bad, again],
      onInvalidOverride: 'skip',
      camera: { ...HOME, range: 2_000 },
      style: { sky: false },
      onError: (error, context) => errors.push({ error, context }),
    });
    // The first of an id is kept; the invalid one and the second 'lot' are left out.
    expect(view.overrides.list()).toEqual([first]);
    expect(errors.map((entry) => entry.context)).toEqual(['map override bad', 'map override lot']);
    expect(String(errors[0]?.error)).toMatch(/minLevel/);
    expect(String(errors[1]?.error)).toMatch(/duplicate/);
    view.dispose();
    // 'throw', the default, still refuses the mount.
    await expect(
      mountEarthView({
        canvas: fakeCanvas() as unknown as HTMLCanvasElement,
        terrain: earth,
        archives: { elevation: archive },
        overrides: [first, bad],
        onInvalidOverride: 'throw',
        camera: { ...HOME, range: 2_000 },
        style: { sky: false },
      }),
    ).rejects.toThrow(/map override "bad"/);
  });

  it('surveys and fits sites from what it streams, and draws ghosts of overrides', async () => {
    const { view, errors } = await mountOverrides({ overrides: [lot()] });
    await pump(10);
    // This package has no map features: nothing found, and the survey says it is not complete.
    const survey = view.survey({ ...HOME, radius: 9_999 });
    expect(survey.radius).toBe(500);
    expect(survey.complete).toBe(false);
    expect(survey.ways).toEqual([]);
    expect(survey.overrides.map((override) => override.id)).toEqual(['lot']);
    // Beside the lot: a fit, refused for want of a complete map, its rectangle still given.
    const seed = inLot(0, 200);
    const fit = view.fitSite({
      seed: { center: [seed.longitude, seed.latitude], heading: 0 },
      size: { min: [10, 10], preferred: [30, 20], max: [40, 30] },
      maxRelief: 5,
    });
    expect(fit.ok).toBe(false);
    expect(fit.blockers).toEqual([{ kind: 'incomplete' }]);
    expect(fit.area?.size).toEqual([30, 20]);
    // The flat package's ground, sampled through the view: 100 m everywhere.
    expect(fit.relief?.mean).toBeCloseTo(100, 6);
    expect(fit.relief?.range).toBeCloseTo(0, 6);
    // Against the lot it stops 2 m short.
    const near = inLot(0, 40);
    const against = view.fitSite({
      seed: { center: [near.longitude, near.latitude], heading: 0 },
      size: { min: [10, 10], preferred: [30, 30], max: [40, 40] },
    });
    expect(against.area?.size[1]).toBeCloseTo(30, 1);
    expect(against.blockers.map((blocker) => blocker.kind)).toEqual(['incomplete']);

    // A ghost: under the stream root, never solid, gone when disposed.
    const ghost = view.overrides.preview(lot({ id: 'ghost' }), { state: 'ok' });
    await drawn(ghost.ready);
    interface Node {
      name: string;
      visible: boolean;
      parent: unknown;
      userData: Record<string, unknown>;
      traverse(visit: (object: Node) => void): void;
    }
    const found: Node[] = [];
    (viewerState.scene?.deref() as Node | undefined)?.traverse((object) => {
      if (object.name === 'override-preview:ghost') found.push(object);
    });
    expect(found).toHaveLength(1);
    const group = found[0] as Node;
    expect(group.visible).toBe(true);
    group.traverse((object) => expect(object.userData.walkIgnore).toBe(true));
    // Previewing sets nothing.
    expect(view.overrides.list().map((override) => override.id)).toEqual(['lot']);
    expect(() => view.overrides.preview(lot({ minLevel: 99 }))).toThrow(/minLevel/);
    ghost.dispose();
    await pump(2);
    expect(group.parent).toBeNull();
    expect(errors).toEqual([]);
    view.dispose();
  });

  it('reports its override features, and plays scenes by ref from its content', async () => {
    const dioramaScene = vi.fn(async () => {
      throw new Error('not near yet');
    });
    const content = {
      packs: {
        readBytes: async () => {
          throw new Error('no models in unit tests');
        },
      },
      types: ENTITY_TYPES,
      parkedVehicles: [],
      assets: { load: async () => new Uint8Array(), loadText: async () => '' },
      stars: async () => [],
      dioramaScenes: ['ride', 'show'],
      dataDioramaScenes: ['ride'],
      dioramaScene,
    } as unknown as EarthContent;
    const errors: Array<{ error: unknown; context: string }> = [];
    const view = await mountEarthView({
      canvas: fakeCanvas() as unknown as HTMLCanvasElement,
      terrain: earth,
      archives: { elevation: archive },
      content,
      audio: false,
      ambient: false,
      dioramas: { allowScripts: false, maxActive: 4 },
      camera: { ...HOME, range: 2_000, heading: 0 },
      style: { sky: false },
      onError: (error, context) => errors.push({ error, context }),
    });
    expect(view.overrides.features).toBe(EARTH_OVERRIDE_FEATURES);
    expect(view.overrides.features.maxProps).toBe(1024);
    // No scripts here: only the data-only scenes, and none of the packs' demo placements.
    expect(view.dioramas.scenes()).toEqual(['ride']);
    expect(view.dioramas.list()).toEqual([]);
    const placed = lot({
      ground: [{ id: 'sand', surface: 'sand', rect: { size: [10, 8] } }],
      paths: [
        {
          id: 'walk',
          kind: 'footway',
          points: [
            [-40, 20],
            [40, 20],
          ],
        },
      ],
      models: [
        {
          id: 'wheel',
          asset: 'host.wheel',
          position: [20, 0],
          ground: { footprint: [24, 12], fit: 'max' },
        },
      ],
      scene: { ref: 'ride', config: { speed: 2 }, position: [20, 0], groundFootprint: [12, 6] },
    });
    view.overrides.set(placed);
    expect(view.dioramas.list()).toEqual(['lot/scene']);
    // A scene that is neither a ref nor a loader is refused, and nothing changes.
    expect(() =>
      view.overrides.set(lot({ scene: { ref: 'ride', load: async () => ({}) as never } })),
    ).toThrow(/map override "lot": scene needs a ref or a load/);
    expect(view.overrides.get('lot')).toBe(placed);
    await drawn(view.overrides.whenApplied());
    view.overrides.remove('lot');
    expect(view.dioramas.list()).toEqual([]);
    expect(errors.filter((entry) => !/diorama/.test(entry.context))).toEqual([]);
    view.dispose();
  });

  it('adds, replaces and removes overrides while running, announcing each change', async () => {
    const { view, events, errors } = await mountOverrides();
    await pump(10);
    expect(view.overrides.list()).toEqual([]);
    expect(view.stats().overrides).toBeUndefined();
    // Nothing to wait for: at once, with or without a signal.
    await view.overrides.whenApplied();
    await view.overrides.whenApplied({ signal: new AbortController().signal });

    const first = lot();
    view.overrides.set(first);
    expect(view.overrides.revision).toBe(1);
    expect(view.overrides.get('lot')).toBe(first);
    // Announced once the task that made the change is over, then again when it is on screen.
    expect(events).toEqual([]);
    await view.overrides.whenApplied();
    expect(events).toEqual(['1:pending:lot', '1:applied:lot']);
    expect(view.stats().overrides).toEqual({ count: 1, refreshing: 0 });

    // One it cannot place throws and changes nothing.
    expect(() => view.overrides.set(lot({ minLevel: 99 }))).toThrow(/map override "lot"/);
    expect(() => view.overrides.set({ ...lot(), id: 'Not An Id' })).toThrow(/id must be/);
    expect(view.overrides.revision).toBe(1);
    expect(view.overrides.get('lot')).toBe(first);
    await view.overrides.whenApplied();
    expect(events).toHaveLength(2);

    // The changes of one task are announced together.
    const other = lot({
      id: 'other',
      area: { center: [HOME.longitude + 0.01, HOME.latitude], size: [40, 40] },
    });
    view.overrides.set(other);
    view.overrides.set(lot({ surface: 'paved' }));
    expect(view.overrides.revision).toBe(3);
    await view.overrides.whenApplied();
    expect(events.slice(2)).toEqual(['3:pending:other,lot', '3:applied:other,lot']);
    expect(view.overrides.list().map((override) => override.id)).toEqual(['lot', 'other']);
    expect(view.stats().overrides?.count).toBe(2);

    expect(view.overrides.remove('other')).toBe(true);
    expect(view.overrides.remove('other')).toBe(false);
    expect(view.overrides.revision).toBe(4);
    await view.overrides.whenApplied();
    expect(events.slice(4)).toEqual(['4:pending:other', '4:applied:other']);

    view.overrides.clear();
    await view.overrides.whenApplied();
    expect(events.slice(6)).toEqual(['5:pending:lot', '5:applied:lot']);
    expect(view.overrides.list()).toEqual([]);
    expect(view.stats().overrides).toBeUndefined();
    // Clearing nothing is no change.
    view.overrides.clear();
    expect(view.overrides.revision).toBe(5);
    await view.overrides.whenApplied();
    expect(events).toHaveLength(8);
    expect(errors).toEqual([]);
    // Without content packs there is no map of buildings to ask.
    expect(view.buildingAt(HOME)).toBeUndefined();
    expect(view.buildingAt({ ...HOME, radius: 500 })).toBeUndefined();
    view.dispose();
  });

  it('lets a host abandon its wait for a change to reach the screen', async () => {
    const { view } = await mountOverrides();
    await pump(10);
    const gone = new AbortController();
    gone.abort();
    await expect(view.overrides.whenApplied({ signal: gone.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
    // A far jump rebuilds the frame: until it is up, changes are not on screen.
    view.jumpTo({ latitude: 40.7, longitude: -74.0, range: 2_000 });
    view.overrides.set(lot());
    const controller = new AbortController();
    let outcome = 'waiting';
    view.overrides.whenApplied({ signal: controller.signal }).then(
      () => {
        outcome = 'applied';
      },
      (error: Error) => {
        outcome = error.name;
      },
    );
    const order: string[] = [];
    view.on('terrainchange', () => order.push('frame'));
    const patient = view.overrides.whenApplied().then(() => {
      order.push('applied');
    });
    const microtasks = async (count: number): Promise<void> => {
      for (let i = 0; i < count; i++) await Promise.resolve();
    };
    await microtasks(2);
    expect(outcome).toBe('waiting');
    controller.abort();
    await microtasks(5);
    expect(outcome).toBe('AbortError');
    // The other wait goes on, and ends once the new frame stands.
    await drawn(patient);
    expect(order).toEqual(['frame', 'applied']);
    expect(view.stats().frameLatitude).toBeCloseTo(40.7, 6);
    expect(view.overrides.get('lot')).toBeDefined();
    view.dispose();
  });

  it('brings the people, vehicles and scene an override declares, and takes them away with it', async () => {
    const { view, errors } = await mountOverrides({ types: true });
    await pump(10);
    const load = vi.fn(async () => {
      throw new Error('never near enough to load in this test');
    });
    view.overrides.set(
      lot({
        actors: [
          { id: 'guard', figure: PERSON, position: [0, 20], heading: Math.PI / 2 },
          { id: 'dog', figure: { preset: 'dog' }, position: [2, 20] },
        ],
        vehicles: [
          // A type the mounted packs do not have: reported, and the rest still applies.
          { id: 'ghost', type: 'no.such.vehicle', position: [10, 0] },
          { id: 'car', type: SEDAN, position: [-30, 22], heading: Math.PI },
        ],
      }),
    );
    // People at once; vehicles once the ground they stand on has been rebuilt.
    expect(view.actors.list()).toEqual(['lot/guard', 'lot/dog']);
    expect(view.vehicles.list()).toEqual([]);
    await view.overrides.whenApplied();
    await nextTimerTurn();
    expect(view.vehicles.list()).toEqual(['lot/car']);
    expect(errors.map(({ context }) => context)).toEqual(['override vehicle lot/ghost']);
    expect(String(errors[0]?.error)).toMatch(/no\.such\.vehicle/);
    // Laid out in the override's frame: +z is south, headings are compass headings.
    await drawn(view.vehicles.whenPlaced('lot/car'));
    const car = view.vehicles.pose('lot/car');
    expect(car?.latitude).toBeCloseTo(inLot(-30, 22).latitude, 5);
    expect(car?.longitude).toBeCloseTo(inLot(-30, 22).longitude, 5);
    expect(car?.heading).toBeCloseTo(Math.PI, 2);
    for (let i = 0; i < 120 && view.actors.pose('lot/guard')?.placed !== true; i++) await pump(1);
    const guard = view.actors.pose('lot/guard');
    expect(guard?.placed).toBe(true);
    expect(guard?.latitude).toBeCloseTo(inLot(0, 20).latitude, 5);
    expect(guard?.longitude).toBeCloseTo(inLot(0, 20).longitude, 5);
    expect(guard?.heading).toBeCloseTo(Math.PI / 2, 2);
    expect(guard?.latitude).toBeLessThan(HOME.latitude);

    // A scene is a diorama on the override's rectangle; this one is 5 km off and stays unloaded.
    view.overrides.set(
      lot({
        id: 'plaza',
        area: { center: [HOME.longitude + 0.07, HOME.latitude], size: [70, 50] },
        buildings: [],
        scene: { load },
      }),
    );
    expect(view.dioramas.list()).toEqual(['plaza/scene']);
    expect(view.dioramas.status('plaza/scene')).toBe('idle');
    await view.overrides.whenApplied();
    await pump(5);
    expect(load).not.toHaveBeenCalled();

    // Set again with one actor fewer: the others stay as they are, the car where it stands.
    const before = view.actors.pose('lot/guard');
    view.overrides.set(
      lot({
        actors: [{ id: 'guard', figure: PERSON, position: [0, 20], heading: Math.PI / 2 }],
        vehicles: [{ id: 'car', type: SEDAN, position: [-30, 22], heading: Math.PI }],
      }),
    );
    await view.overrides.whenApplied();
    await nextTimerTurn();
    expect(view.actors.list()).toEqual(['lot/guard']);
    expect(view.actors.pose('lot/guard')?.placed).toBe(before?.placed);
    expect(view.vehicles.list()).toEqual(['lot/car']);
    expect(view.vehicles.pose('lot/car')?.placed).toBe(true);

    // Gone with their overrides.
    expect(view.overrides.remove('lot')).toBe(true);
    expect(view.actors.list()).toEqual([]);
    expect(view.vehicles.list()).toEqual([]);
    expect(view.dioramas.list()).toEqual(['plaza/scene']);
    view.overrides.clear();
    expect(view.dioramas.list()).toEqual([]);
    await view.overrides.whenApplied();
    expect(errors).toHaveLength(1);
    view.dispose();
  });

  it('brings the vehicles of an override passed at mount, and takes them away when it changes', async () => {
    // A host that saves its places passes them at mount (a game's construction site with its
    // truck). Its vehicles are added before the frame loop starts: they must not throw there.
    const { view, errors } = await mountOverrides({
      types: true,
      overrides: [
        lot({
          actors: [{ id: 'worker', figure: PERSON, position: [0, 20] }],
          vehicles: [{ id: 'truck', type: SEDAN, position: [-30, 22], heading: Math.PI }],
        }),
      ],
    });
    expect(errors).toEqual([]);
    expect(view.actors.list()).toEqual(['lot/worker']);
    expect(view.vehicles.list()).toEqual(['lot/truck']);
    await pump(10);
    await drawn(view.vehicles.whenPlaced('lot/truck'));
    // The place opens: the same override without its crew or truck.
    view.overrides.set(lot({ actors: [{ id: 'visitor', figure: PERSON, position: [4, 20] }] }));
    await view.overrides.whenApplied();
    await nextTimerTurn();
    expect(view.actors.list()).toEqual(['lot/visitor']);
    expect(view.vehicles.list()).toEqual([]);
    expect(errors).toEqual([]);
    view.dispose();
  });

  it('keeps overrides and what they brought through a re-anchor of the view', async () => {
    const { view, errors } = await mountOverrides({ types: true });
    await pump(10);
    view.overrides.set(lot({ actors: [{ id: 'guard', figure: PERSON, position: [0, 20] }] }));
    await view.overrides.whenApplied();
    for (let i = 0; i < 120 && view.actors.pose('lot/guard')?.placed !== true; i++) await pump(1);
    expect(view.actors.pose('lot/guard')?.placed).toBe(true);

    // A far jump rebuilds the metric frame; a change made meanwhile lands in the new one.
    view.jumpTo({ latitude: 40.7, longitude: -74.0, range: 2_000 });
    const away = lot({
      id: 'away',
      area: { center: [-74.0, 40.7], size: [50, 50] },
      actors: [{ id: 'host', figure: PERSON, position: [0, 0] }],
    });
    view.overrides.set(away);
    await drawn(view.overrides.whenApplied());
    await settle(view);
    await pump(5);
    expect(view.stats().frameLatitude).toBeCloseTo(40.7, 6);
    expect(view.overrides.list().map((override) => override.id)).toEqual(['lot', 'away']);
    expect(view.overrides.get('away')).toBe(away);
    expect(view.stats().overrides).toEqual({ count: 2, refreshing: 0 });
    expect([...view.actors.list()].sort()).toEqual(['away/host', 'lot/guard']);
    // The one left behind keeps its place; the one here stands on the new frame's ground.
    const guard = view.actors.pose('lot/guard');
    expect(guard?.placed).toBe(false);
    expect(guard?.latitude).toBeCloseTo(inLot(0, 20).latitude, 5);
    for (let i = 0; i < 240 && view.actors.pose('away/host')?.placed !== true; i++) await pump(1);
    const host = view.actors.pose('away/host');
    expect(host?.placed).toBe(true);
    expect(host?.latitude).toBeCloseTo(40.7, 5);
    expect(host?.longitude).toBeCloseTo(-74.0, 5);

    // And back: the first override's guard is placed again where it was declared.
    view.jumpTo({ ...HOME, range: 2_000 });
    await drawn(view.overrides.whenApplied());
    await settle(view);
    for (let i = 0; i < 240 && view.actors.pose('lot/guard')?.placed !== true; i++) await pump(1);
    expect(view.actors.pose('lot/guard')?.placed).toBe(true);
    expect(view.actors.pose('lot/guard')?.latitude).toBeCloseTo(inLot(0, 20).latitude, 5);
    expect(view.overrides.list()).toHaveLength(2);
    // Removed in this frame, it takes its actor with it as before.
    view.overrides.remove('away');
    expect(view.actors.list()).toEqual(['lot/guard']);
    expect(errors).toEqual([]);
    view.dispose();
  });

  it('announces a change made while the view re-anchors, once the new frame shows it', async () => {
    const { view, events, errors } = await mountOverrides();
    // No terrain stack is bound between a far jump and the new frame standing: the view itself
    // tells of the change, and of its being applied when that frame is up.
    view.jumpTo({ latitude: 40.7, longitude: -74.0, range: 2_000 });
    view.overrides.set(lot({ id: 'away', area: { center: [-74.0, 40.7], size: [50, 50] } }));
    await Promise.resolve();
    expect(events).toEqual(['1:pending:away']);
    await drawn(view.overrides.whenApplied());
    await settle(view);
    expect(view.stats().frameLatitude).toBeCloseTo(40.7, 6);
    expect(events).toEqual(['1:pending:away', '1:applied:away']);
    // A change left pending when its frame goes is applied in the next one, and said so once.
    view.overrides.set(lot());
    view.jumpTo({ ...HOME, range: 2_000 });
    await drawn(view.overrides.whenApplied());
    await settle(view);
    expect(events).toEqual(['1:pending:away', '1:applied:away', '2:pending:lot', '2:applied:lot']);
    expect(errors).toEqual([]);
    view.dispose();
  });

  it('stands a walker outside a building that an override puts around them', async () => {
    const { view } = await mountOverrides();
    await pump(10);
    expect(view.setMode('walk', { at: { ...HOME, heading: Math.PI / 2 } })).toBe(true);
    await pump(30);
    expect(view.walker.ready).toBe(true);
    const [x0, z0] = view.toWorld(HOME.latitude, HOME.longitude);
    const feet = (): [number, number] => {
      const pose = view.walker.pose();
      if (pose === undefined) throw new Error('not walking');
      return view.toWorld(pose.latitude, pose.longitude);
    };
    // An override elsewhere leaves the walker alone.
    view.overrides.set(
      lot({ id: 'far', area: { center: [HOME.longitude + 0.01, HOME.latitude], size: [40, 40] } }),
    );
    await view.overrides.whenApplied();
    await pump(10);
    expect(view.walker.ready).toBe(true);
    expect(feet()[0]).toBeCloseTo(x0, 3);
    expect(feet()[1]).toBeCloseTo(z0, 3);
    // A hall 20 m by 12 m around the walker, whose north wall is the nearest: 4 m away.
    view.overrides.set(
      lot({ buildings: [{ id: 'hall', rect: { center: [0, 2], size: [20, 12] }, levels: 2 }] }),
    );
    await view.overrides.whenApplied();
    for (let i = 0; i < 120 && !view.walker.ready; i++) await pump(1);
    await pump(10);
    expect(view.walker.ready).toBe(true);
    const [x, z] = feet();
    // A meter and a half outside that wall, still facing the way they were.
    expect(x).toBeCloseTo(x0, 1);
    expect(z0 - z).toBeCloseTo(5.5, 1);
    expect(view.walker.pose()?.heading).toBeCloseTo(Math.PI / 2, 3);
    expect(view.walker.pose()?.altitude).toBeCloseTo(100, 0);
    expect(view.mode).toBe('walk');
    // Outside the footprint, a later change of the same override does not move them again.
    view.overrides.set(
      lot({ buildings: [{ id: 'hall', rect: { center: [0, 2], size: [20, 12] }, levels: 3 }] }),
    );
    await view.overrides.whenApplied();
    await pump(10);
    expect(feet()[1]).toBeCloseTo(z, 3);
    view.dispose();
  });

  it('stands a walker asked for in the middle of a wide building outside it, facing it', async () => {
    const { BoxGeometry, Mesh } = await import('three');
    const { view, errors } = await mountOverrides();
    await pump(10);
    const [x0, z0] = view.toWorld(HOME.latitude, HOME.longitude);
    // A station hall, 160 m by 60 and 20 high, on the test world's ground at 100 m: the open ground
    // nearest its middle is farther off than the search around the spot reaches.
    const hall = new Mesh(new BoxGeometry(160, 20, 60));
    hall.position.set(x0, 110, z0);
    type Node = { name: string; add(child: unknown): void; traverse(f: (o: Node) => void): void };
    const world: Node[] = [];
    (viewerState.scene?.deref() as unknown as Node).traverse((object) => {
      if (object.name.startsWith('terrain-pyramid:')) world.push(object);
    });
    expect(world).toHaveLength(1);
    world[0]?.add(hall);
    // Facing north, so the first place to look is south of it.
    expect(view.setMode('walk', { at: { ...HOME, heading: 0 } })).toBe(true);
    await pump(10);
    expect(view.walker.ready).toBe(false);
    for (let i = 0; i < 200 && !view.walker.ready; i++) await pump(1);
    expect(view.walker.ready).toBe(true);
    const pose = view.walker.pose();
    if (pose === undefined) throw new Error('not walking');
    const [x, z] = view.toWorld(pose.latitude, pose.longitude);
    // South is +Z: past the long wall, 30 m off, and no farther than it has to be.
    expect(z - z0).toBeGreaterThan(30);
    expect(z - z0).toBeLessThan(50);
    expect(Math.abs(x - x0)).toBeLessThan(12);
    // On the ground, not the roof, with the hall ahead.
    expect(pose.altitude).toBeCloseTo(100, 0);
    expect(Math.cos(pose.heading)).toBeGreaterThan(0.9);
    expect(errors).toEqual([]);
    view.dispose();
  });
});
