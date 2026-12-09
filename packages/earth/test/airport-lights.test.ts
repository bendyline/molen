import * as THREE from 'three';
import { expect, it, vi } from 'vitest';
import { EarthAirportLights, runwayLights } from '../src/client/airport-lights';
import type { EarthAirport } from '../src/client/airports';

const STRIDE = 8;
const at = (out: number[], i: number) => out.slice(i * STRIDE, i * STRIDE + STRIDE);

it('lays a runway’s edge, centreline, threshold, end and approach lights', () => {
  const out: number[] = [];
  // 3 km east-west, 45 m wide, on flat ground 100 m up, measured from its west end.
  runwayLights(
    [
      [0, 0],
      [3000, 0],
    ],
    45,
    () => 100,
    [0, 100, 0],
    out,
  );
  const lights = out.length / STRIDE;
  const colors = new Map<string, number>();
  for (let i = 0; i < lights; i++) {
    const [, y, , radius, r, g, , pixels] = at(out, i) as number[];
    expect(y).toBeCloseTo(0.4, 6);
    expect(radius).toBeGreaterThan(0);
    expect(pixels).toBeGreaterThanOrEqual(1);
    const kind = r > 2 && g > 2 ? 'white' : g > 2 ? 'green' : r > 2 && g < 0.5 ? 'red' : 'amber';
    colors.set(kind, (colors.get(kind) ?? 0) + 1);
  }
  // Edge lights every 60 m both sides (51 a side), amber within 600 m of either end.
  expect((colors.get('amber') ?? 0) + (colors.get('white') ?? 0)).toBeGreaterThan(2 * 51);
  expect(colors.get('amber')).toBeGreaterThan(0);
  // A green threshold and a red end bar at each end, the same number of lights.
  expect(colors.get('green')).toBe(colors.get('red'));
  // An approach line 900 m out from each end, past both thresholds.
  const xs = Array.from({ length: lights }, (_, i) => at(out, i)[0] as number);
  expect(Math.min(...xs)).toBeCloseTo(-900, 6);
  expect(Math.max(...xs)).toBeCloseTo(3900, 6);
  // A runway too short to be one has none.
  const none: number[] = [];
  runwayLights(
    [
      [0, 0],
      [50, 0],
    ],
    20,
    () => 0,
    [0, 0, 0],
    none,
  );
  expect(none).toEqual([]);
});

it('builds an airport’s lit runways once its ground has loaded, and shows them at night', async () => {
  const airport: EarthAirport = {
    id: 'KTEST',
    name: 'Test Field',
    runways: [
      {
        id: '09/27',
        ends: [
          [0, 0],
          [0.03, 0],
        ],
        width: 45,
        surface: 'ASP',
        lighted: true,
      },
      {
        id: '18/36',
        ends: [
          [0, 0],
          [0, 0.02],
        ],
        width: 30,
        surface: 'GRS',
        lighted: false,
      },
    ],
  };
  let loaded = false;
  const now = vi.spyOn(performance, 'now');
  const material = new THREE.MeshBasicMaterial();
  const lights = new EarthAirportLights({
    airports: { inBounds: async () => [airport] },
    material,
    project: (longitude, latitude) => [longitude * 100_000, -latitude * 100_000],
    unproject: (x, z) => [x / 100_000, -z / 100_000],
    sampleHeight: () => (loaded ? 20 : undefined),
  });
  now.mockReturnValue(0);
  lights.update([0, 500, 0], 1);
  await new Promise((resolve) => setTimeout(resolve, 0));
  // Ground not loaded yet: nothing built, looked for again later.
  expect(lights.stats().airports).toBe(0);
  loaded = true;
  now.mockReturnValue(10_000);
  lights.update([0, 500, 0], 1);
  await new Promise((resolve) => setTimeout(resolve, 0));
  // Only the lit runway: one batch.
  expect(lights.stats().airports).toBe(1);
  expect(lights.stats().lights).toBeGreaterThan(100);
  expect(material.opacity).toBe(1);
  expect(lights.object.visible).toBe(true);
  lights.update([0, 500, 0], 0);
  expect(lights.object.visible).toBe(false);
  expect(material.visible).toBe(false);
  lights.dispose();
  now.mockRestore();
});
