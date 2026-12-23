import { existsSync, readdirSync, readFileSync } from 'node:fs';
import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { bodyLines, carModule, fromBumper } from '../scripts/road/coachwork.mjs';
import { roadVehicleModel } from '../scripts/road-vehicle-geometry.mjs';
import { detailKit, rigidRuns } from '../scripts/vehicle-detail.mjs';

const vehicles = new URL('../../../content/entities/source/vehicles/', import.meta.url);
const cars = new URL('../scripts/road/cars/', import.meta.url);
const recipeOf = (slug) =>
  JSON.parse(readFileSync(new URL(`${slug}/models/recipe.json`, vehicles), 'utf8'));
// Built by their own generators, not on the road-vehicle body.
const OTHER = ['auto-rickshaw', 'snowmobile'];
const slugs = readdirSync(vehicles).filter(
  (slug) => !OTHER.includes(slug) && existsSync(new URL(`${slug}/models/recipe.json`, vehicles)),
);

describe('car modules', () => {
  it('gives every road vehicle a module, and every module a vehicle', () => {
    const modules = readdirSync(cars).map((file) => file.replace(/\.mjs$/, ''));
    expect(modules.filter((slug) => !slugs.includes(slug))).toEqual([]);
    expect(slugs.filter((slug) => !modules.includes(slug))).toEqual([]);
    for (const slug of modules) expect(carModule(recipeOf(slug).id), slug).toBeDefined();
  });

  it('gives no two vehicles the same body lines', () => {
    const seen = new Map();
    for (const slug of slugs) {
      const { lines } = carModule(recipeOf(slug).id);
      if (!lines) continue;
      const key = JSON.stringify([lines.hood, lines.belt, lines.roof, lines.nose]);
      expect(seen.get(key), `${slug} repeats ${seen.get(key)}`).toBeUndefined();
      seen.set(key, slug);
    }
  });

  it('spreads the cabin families over the fleet', () => {
    const count = new Map();
    for (const slug of slugs) {
      const { dashForm, clusterForm, seats, doorCard, consoleForm } =
        carModule(recipeOf(slug).id).interior ?? {};
      const key = [dashForm, clusterForm, seats, doorCard, consoleForm].join(' ');
      count.set(key, [...(count.get(key) ?? []), slug]);
    }
    // A handful of cars may share one arrangement; a whole class may not.
    for (const [key, shared] of count) expect(shared.length, `${key}: ${shared}`).toBeLessThan(6);
  });
});

describe('body lines', () => {
  it('reads tables in metres from the bumper as fractions of the vehicle', () => {
    const out = fromBumper(
      {
        belt: [[1, 1.2, 1]],
        nose: [[0.5, 0.1, 1]],
        sections: [{ at: 2, knots: [[0, 1]] }],
        windows: { outline: [[1, 1.2, 0.05]], posts: [[2, 2.4, 0.05]], frame: 0.02 },
      },
      8,
      2,
    );
    expect(out.belt).toEqual([[0.375, 0.6, 1]]);
    expect(out.nose).toEqual([[0.25, 0.1, 1]]);
    expect(out.sections[0].at).toBe(0.25);
    expect(out.windows.outline).toEqual([[0.375, 0.6, 0.05]]);
    expect(out.windows.posts).toEqual([[0.25, 0.2, 0.05]]);
    expect(out.windows.frame).toBe(0.02);
  });

  it('refuses a line it does not know', () => {
    expect(() => bodyLines({ belly: [] }, { ...recipeOf('taxi'), id: 'x' })).toThrow(/belly/);
  });
});

describe('parts that keep their shape when the ends lean', () => {
  it('records the vertices of a marked part through the merge', () => {
    const kit = detailKit(new T.Group(), 'test'),
      black = new T.MeshStandardMaterial({ name: 'black' });
    kit.box([1, 1, 1], [0, 0, 0], black);
    kit.box([1, 1, 1], [0, 2, 0], black).userData.leanAt = [0, 2];
    const [mesh] = kit.finish().children;
    expect(rigidRuns.get(mesh)).toEqual([{ start: 36, count: 36, at: [0, 2] }]);
  });

  it('hangs the spare wheel upright on a stepped tailgate', () => {
    const recipe = recipeOf('suzuki-jimny-sierra-2024'),
      root = roadVehicleModel(recipe),
      box = new T.Box3();
    root.getObjectByName('rear-spare').traverse((mesh) => {
      if (mesh.isMesh && mesh.material.name === 'tire-rubber') box.expandByObject(mesh);
    });
    // Leaning with the panel would spread it over the bumper shelf's step.
    expect(box.max.z - box.min.z).toBeLessThan(recipe.wheelRadius * 0.47);
  });
});
