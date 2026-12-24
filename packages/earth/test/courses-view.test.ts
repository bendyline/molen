// Courses through the public Earth view: the gates stand in the scene, the viewer's own point is
// what is judged, and the course clock runs on simulated time.
import { readFileSync } from 'node:fs';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { EarthContent } from '../src/client/content';
import type { EarthCourseCrossing, EarthCourseGate } from '../src/client/courses';
import { FLAT_ARCHIVE, FLAT_EARTH, fakeCanvas, pump, stubFrameGlobals } from './view-harness';

vi.mock('@bendyline/molen-client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@bendyline/molen-client')>();
  const { stubCreateViewer } = await import('./view-harness');
  return { ...actual, applyEnvironment: () => {}, createViewer: stubCreateViewer(actual) };
});
const { mountEarthView } = await import('../src/client/earth-view');
beforeEach(stubFrameGlobals);
afterEach(() => vi.unstubAllGlobals());

it('reports the gates a cyclist rides through, in order and on simulated time', async () => {
  const types = createTypeLibrary([
    JSON.parse(
      readFileSync(
        new URL('../../../content/entities/types/cycle.types.json', import.meta.url),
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
        throw new Error('No GLBs needed for the headless controller test');
      },
    },
  } as unknown as EarthContent;
  const view = await mountEarthView({
    canvas: fakeCanvas() as unknown as HTMLCanvasElement,
    terrain: FLAT_EARTH,
    archives: { elevation: FLAT_ARCHIVE },
    content,
    ambient: false,
    audio: false,
    style: { sky: false },
    camera: { latitude: 47.6, longitude: -122.33, range: 500 },
  });
  try {
    await pump(10);
    const type = types.idsWith('vehicle')[0] as string;
    expect(view.setMode('drive', { vehicle: type, force: true })).toBe(true);
    await pump(60);
    const start = view.vehicleStatus();
    expect(start?.kind).toBe('car');
    // Gates 6 and 12 m ahead of the wheel, and one 12 m ahead but 20 m off to the right.
    let here = { latitude: 0, longitude: 0, heading: 0 };
    const off = view.on('frame', ({ viewer }) => {
      here = viewer;
    });
    await pump(1);
    const place = (ahead: number, right = 0): Omit<EarthCourseGate, 'id' | 'width'> => {
      const east = Math.sin(here.heading) * ahead + Math.cos(here.heading) * right;
      const north = Math.cos(here.heading) * ahead - Math.sin(here.heading) * right;
      return {
        latitude: here.latitude + north / 111_195,
        longitude: here.longitude + east / (111_195 * Math.cos((here.latitude * Math.PI) / 180)),
        heading: here.heading,
      };
    };
    view.courses.set({
      id: 'ride',
      gates: [
        { id: 'far', ...place(12), width: 6 },
        { id: 'near', ...place(6), width: 6 },
        { id: 'beside', ...place(12, 20), width: 6 },
      ],
    });
    const seen: EarthCourseCrossing[] = [];
    view.on('coursecrossing', (crossing) => seen.push(crossing));
    await pump(5);
    const from = view.courses.time;
    view.input.map.setVirtual('test', 'nav-forward', 1);
    await pump(420);
    view.input.map.clearVirtual('test');
    expect(seen.map(({ gate, inside }) => [gate, inside])).toEqual([
      ['near', true],
      ['far', true],
      ['beside', false],
    ]);
    const [near, far, beside] = seen as [
      EarthCourseCrossing,
      EarthCourseCrossing,
      EarthCourseCrossing,
    ];
    expect(near).toMatchObject({ course: 'ride', forward: true, mode: 'drive' });
    expect(near.vehicle).toBe(view.interactable().id);
    expect(near.time).toBeGreaterThan(from);
    expect(far.time).toBeGreaterThan(near.time);
    // The two in line across the way are passed at one moment, whatever frame that fell in.
    expect(beside.time).toBeCloseTo(far.time, 1);
    expect(beside.offset).toBeCloseTo(-20, 0);
    expect(Math.abs(near.offset)).toBeLessThan(1);
    // Six meters at the speed it was passing them.
    expect((far.time - near.time) * ((near.speed + far.speed) / 2)).toBeCloseTo(6, 0);
    off();
    view.courses.clear();
    expect(view.courses.list()).toEqual([]);
  } finally {
    view.dispose();
  }
});
