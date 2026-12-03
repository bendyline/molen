import { readFileSync } from 'node:fs';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { EarthContent } from '../src/client/content';
import { FLAT_ARCHIVE, FLAT_EARTH, fakeCanvas, pump, stubFrameGlobals } from './view-harness';

/** Where the view last put the camera, in world meters. */
const viewer = vi.hoisted(() => ({ camera: [0, 0, 0] as number[] }));
vi.mock('@bendyline/molen-client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@bendyline/molen-client')>();
  const { stubCreateViewer } = await import('./view-harness');
  const create = stubCreateViewer(actual);
  return {
    ...actual,
    applyEnvironment: () => {},
    createViewer: async (options: Parameters<typeof create>[0]) => {
      const stub = await create(options);
      return {
        ...stub,
        setCamera: (pose: Parameters<typeof stub.setCamera>[0]) => {
          viewer.camera = [...pose.position];
          stub.setCamera(pose);
        },
      };
    },
  };
});
const { mountEarthView } = await import('../src/client/earth-view');
beforeEach(stubFrameGlobals);
afterEach(() => vi.unstubAllGlobals());

/** The view over flat ground at 100 m, under water whose surface is at `water` meters. */
const mountOnWater = (water: number) => {
  const types = createTypeLibrary([
    JSON.parse(
      readFileSync(
        new URL('../../../content/entities/types/watercraft.types.json', import.meta.url),
        'utf8',
      ),
    ),
  ]);
  const content = {
    types,
    parkedVehicles: [],
    assets: { load: async () => new Uint8Array(), loadText: async () => '' },
    stars: async () => [],
    packs: {
      readBytes: async () => {
        throw new Error('No models in this headless view');
      },
    },
  } as unknown as EarthContent;
  return mountEarthView({
    canvas: fakeCanvas() as unknown as HTMLCanvasElement,
    terrain: FLAT_EARTH,
    archives: { elevation: FLAT_ARCHIVE },
    content,
    ambient: false,
    audio: false,
    style: { sky: false },
    camera: { latitude: 47.6, longitude: -122.33, range: 500 },
    waterAt: () => ({ height: water, depth: 10 }),
    water: { waves: [] },
  });
};

it('offers boats through the geographic owned-vehicle API and seats actor passengers', async () => {
  const view = await mountOnWater(100);
  try {
    const id = view.vehicles.spawn({
      type: 'molen.entities.watercraft.speedboat',
      latitude: 47.6,
      longitude: -122.33,
      heading: 0,
    });
    await pump(20);
    await view.vehicles.whenPlaced(id);
    expect(view.vehicles.pose(id)?.kind).toBe('boat');
    expect(view.vehicles.board(id, { force: true })).toBe(true);
    await pump(3);
    expect(view.vehicleStatus()?.kind).toBe('boat');
    expect(view.mode).toBe('drive');
    const actor = view.actors.add({
      figure: { preset: 'human.adult' },
      latitude: 47.6,
      longitude: -122.33,
    });
    view.actors.setBehaviour(actor, { kind: 'board', vehicle: id, force: true });
    await pump(10);
    expect(view.actors.pose(actor)?.mounted?.vehicle).toBe(id);
    view.vehicles.release();
    expect(view.vehicles.pose(id)?.placed).toBe(true);
    expect(view.actors.pose(actor)?.mounted?.vehicle).toBe(id);
  } finally {
    view.dispose();
  }
});

it('stands the flyby camera above the water in the shallows, not above the bed', async () => {
  // A sea 2 m deep: its bed lies within the reach the vehicle flyby takes as the ground the
  // subject travels on, and the camera once waited at eye height above it, under the waves.
  const view = await mountOnWater(102);
  try {
    const id = view.vehicles.spawn({
      type: 'molen.entities.watercraft.speedboat',
      latitude: 47.6,
      longitude: -122.33,
      heading: 0,
    });
    await pump(20);
    await view.vehicles.whenPlaced(id);
    expect(view.vehicles.board(id, { force: true })).toBe(true);
    await pump(3);
    const status = () => view.vehicleStatus() as { kind: string; view?: string } | undefined;
    for (let press = 0; press < 3 && status()?.view !== 'flyby'; press++) {
      view.input.map.setVirtual('test', 'nav-view', 1);
      await pump(1);
      view.input.map.setVirtual('test', 'nav-view', 0);
      await pump(1);
    }
    expect(status()?.view).toBe('flyby');
    await pump(2);
    // At a bystander's eye height (1.7 m) over the water, give or take the hull's bob.
    expect(viewer.camera[1]).toBeGreaterThan(103.2);
    expect(viewer.camera[1]).toBeLessThan(104.5);
  } finally {
    view.dispose();
  }
});
