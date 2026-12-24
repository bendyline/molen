import { readdir, readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { roadVehicleModel } from '../scripts/road-vehicle-geometry.mjs';

// Number plate holders: models carry blank dark mounts, and generate-fleet.mjs records where they
// are (vehicle.visual.plates) for a host to draw its own plates on. See plate-mounts.mjs.
const source = new URL('../../../content/entities/source/', import.meta.url);
const read = async (url) =>
  readFile(url, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  });
const fleet = [];
for (const category of ['vehicles', 'cycles']) {
  for (const slug of (await readdir(new URL(`${category}/`, source))).sort()) {
    const text = await read(new URL(`${category}/${slug}/models/recipe.json`, source));
    if (!text) continue;
    const recipe = JSON.parse(text);
    const types = JSON.parse(
      await readFile(new URL(`${category}/${slug}/entity.types.json`, source), 'utf8'),
    );
    const vehicle = types.types[recipe.id]?.components.vehicle;
    if (vehicle) fleet.push({ slug, recipe, vehicle });
  }
}
const ends = (vehicle) => (vehicle.visual.plates ?? []).map((m) => m.end).sort();
const PLATED_CYCLES = [
  'cruiser-motorcycle',
  'electric-moped',
  'motor-scooter',
  'standard-motorcycle',
  'underbone-moped',
];

describe('number plate holders', () => {
  it('finds the fleet', () => {
    expect(fleet.filter((v) => v.recipe.family === 'road-vehicle').length).toBeGreaterThan(100);
  });

  it.each(fleet)('$slug records the holders its builder draws', ({ slug, recipe, vehicle }) => {
    const family = recipe.family;
    if (family === 'road-vehicle' || family === 'box-truck' || family === 'three-wheeler')
      expect(ends(vehicle)).toEqual(['front', 'rear']);
    else if (family === 'recreational-vehicle')
      expect(ends(vehicle)).toEqual(recipe.rvClass === 'A' ? ['rear'] : ['front', 'rear']);
    else if (PLATED_CYCLES.includes(slug)) expect(ends(vehicle)).toEqual(['rear']);
    else expect(vehicle.visual.plates).toBeUndefined();
    const moving = new Set((vehicle.visual.animation?.bindings ?? []).map((b) => b.node));
    for (const mount of vehicle.visual.plates ?? []) {
      // Upright to a valance tucked under or a lid leaning back, never lying flat.
      expect(Math.abs(mount.pitch)).toBeLessThan(0.7);
      expect(mount.size[0]).toBeGreaterThan(0.15);
      expect(mount.size[1]).toBeGreaterThan(0.1);
      if (mount.node !== undefined) expect(moving.has(mount.node), mount.node).toBe(true);
      else {
        // At its end of the body, within the vehicle's length.
        const half = vehicle.spec.length / 2;
        expect(Math.sign(mount.at[2])).toBe(mount.end === 'front' ? 1 : -1);
        expect(Math.abs(mount.at[2])).toBeLessThan(half + 0.12);
        expect(Math.abs(mount.at[2])).toBeGreaterThan(half - 0.6);
      }
    }
    if (family === 'road-vehicle') {
      const size = Array.isArray(recipe.form?.plateSize)
        ? recipe.form.plateSize
        : [recipe.form?.plateSize, recipe.form?.plateSize];
      for (const mount of vehicle.visual.plates)
        expect(mount.size).toEqual(
          size[mount.end === 'front' ? 0 : 1] === 'eu' ? [0.52, 0.11] : [0.31, 0.15],
        );
    }
  });

  // The recipe keys that place a holder move or resize its mount (built without articulation, so
  // every mount is in the model's frame), on the plain recipe body with no placement of its own.
  const compact = fleet.find((v) => v.slug === 'compact');
  const { frontPlateY, rearPlateY, plateSize, plateRecess, ...plainForm } = compact.recipe.form;
  const mountsOf = (form) => {
    const root = roadVehicleModel({
      ...compact.recipe,
      form: { ...plainForm, ...form },
      coachwork: false,
      articulate: false,
    });
    return Object.fromEntries(root.userData.molenPlates.map((m) => [m.end, m]));
  };
  it('moves and resizes a mount with its recipe keys', () => {
    const plain = mountsOf({});
    expect(plain.rear.material).toBe('rubber-and-trim');
    expect(mountsOf({ rearPlateY: 0.5 }).rear.at[1]).toBeGreaterThan(plain.rear.at[1] + 0.3);
    expect(mountsOf({ frontPlateY: 0.05 }).front.at[1]).toBeLessThan(plain.front.at[1] - 0.05);
    const eu = mountsOf({ plateSize: 'eu' });
    expect(eu.front.size).toEqual([0.52, 0.11]);
    expect(eu.rear.size).toEqual([0.52, 0.11]);
    // A holder on the lid leans back with it; one under the bumper looks a little down.
    expect(mountsOf({ rearPlateY: 0.5 }).rear.pitch).toBeGreaterThan(0);
    expect(plain.front.pitch).toBeLessThan(0);
  });
});
