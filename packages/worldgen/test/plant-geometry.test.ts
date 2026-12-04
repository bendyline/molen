import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ModelLibrary } from '../src/client/instanced-models';
import { createPlantGeometry, createPlantModel } from '../src/client/plant-geometry';
import {
  SCATTER_BLOSSOM_UVS,
  SCATTER_MASS_UV,
  SCATTER_SOLID_UV,
  SCATTER_SPRAY_UVS,
} from '../src/client/scatter-material';
import { seasonalPlantPresets } from '../src/kernel/plant-seasons';
import { type PlantPreset, plantPresetSchema } from '../src/kernel/plant-types';

const catalog = JSON.parse(
  await readFile(
    new URL('../../../content/ecology/regional.catalog.json', import.meta.url),
    'utf8',
  ),
) as { plants: PlantPreset[] };
const plants = Object.values(
  seasonalPlantPresets(
    Object.fromEntries(catalog.plants.map((p) => [p.id, plantPresetSchema.parse(p)])),
  ),
);

describe('regional procedural plants', () => {
  it('covers every catalog preset and its declared seasonal variants', () => {
    expect(new Set(catalog.plants.map((p) => p.id)).size).toBe(catalog.plants.length);
    const expectedIds = catalog.plants.flatMap((p) =>
      p.phenology === undefined
        ? [p.id]
        : [p.id, `${p.id}.spring`, `${p.id}.autumn`, `${p.id}.winter`],
    );
    expect(plants.map((p) => p.id).sort()).toEqual(expectedIds.sort());
  });
  it('varies branching and fronds in every family without changing bounds, density or topology', () => {
    const families = new Map(catalog.plants.map((p) => [p.family, p]));
    expect(families.size).toBe(21);
    for (const p of families.values()) {
      const base = createPlantGeometry({ ...p, shapeSeed: 0 });
      const a = createPlantGeometry({ ...p, shapeSeed: 137 });
      const b = createPlantGeometry({ ...p, shapeSeed: 911 });
      expect(a.getAttribute('position').array, p.family).not.toEqual(
        base.getAttribute('position').array,
      );
      expect(a.getAttribute('position').array, p.family).not.toEqual(
        b.getAttribute('position').array,
      );
      expect(a.getAttribute('position').count).toBe(base.getAttribute('position').count);
      // Leaf cards' clear corners may reach a little past the visible top.
      expect(Math.abs((a.boundingBox?.max.y ?? 0) - (base.boundingBox?.max.y ?? 0))).toBeLessThan(
        p.height * 0.03,
      );
      base.dispose();
      a.dispose();
      b.dispose();
    }
  });
  it('keeps every preset finite, ground aligned, outward wound, and bounded at all detail levels', () => {
    expect(plants.length).toBeGreaterThanOrEqual(40);
    for (const p of plants) {
      const counts: number[] = [];
      for (const detail of [false, true, 'distant'] as const) {
        const g = createPlantGeometry(p, detail);
        const positions = g.getAttribute('position'),
          normals = g.getAttribute('normal');
        const ground = ['grass', 'fern', 'reed', 'forb', 'vine', 'mat', 'crop'].includes(p.family);
        counts.push(positions.count / 3);
        expect(positions.count / 3, `${p.id}/${detail}`).toBeLessThanOrEqual(
          detail === 'distant' ? 64 : detail ? 140 : 640,
        );
        expect([...positions.array].every(Number.isFinite), p.id).toBe(true);
        expect([...normals.array].every(Number.isFinite), p.id).toBe(true);
        for (let i = 0; i < normals.count; i++)
          expect(
            Math.hypot(normals.getX(i), normals.getY(i), normals.getZ(i)),
            `${p.id}: degenerate face`,
          ).toBeGreaterThan(0.99);
        // Ground cover draws near only; understory shrubs have no distant level.
        if ((ground && detail !== false) || (detail === 'distant' && p.height < 2.5)) {
          expect(positions.count).toBe(0);
          g.dispose();
          continue;
        }
        // Sized by what can be seen: a leaf card's clear corners may overshoot a little.
        const bottom = ground ? 0.15 : 0;
        expect(g.boundingBox?.min.y, p.id).toBeLessThan(bottom + 1e-4);
        expect(g.boundingBox?.min.y, p.id).toBeGreaterThan(bottom - p.height * 0.03);
        const top = p.height + bottom;
        expect(g.boundingBox?.max.y, p.id).toBeGreaterThan(top - 1e-4);
        expect(g.boundingBox?.max.y, p.id).toBeLessThan(top * 1.03);
        let volume = 0;
        for (let i = 0; i < positions.count; i += 3) {
          const ax = positions.getX(i),
            ay = positions.getY(i),
            az = positions.getZ(i);
          const bx = positions.getX(i + 1),
            by = positions.getY(i + 1),
            bz = positions.getZ(i + 1);
          const cx = positions.getX(i + 2),
            cy = positions.getY(i + 2),
            cz = positions.getZ(i + 2);
          volume +=
            (ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)) / 6;
        }
        expect(volume, `${p.id}/${detail}: inverted or zero-volume mesh`).toBeGreaterThan(0);
        g.dispose();
      }
      expect(counts[0]).toBeGreaterThan(counts[1] as number);
      if ((counts[1] as number) > 0) expect(counts[1]).toBeGreaterThan(counts[2] as number);
    }
  }, 30_000); // Checks every preset's vertices at three detail levels; exceeds 5 s on CI.

  it('gives every tree a trunk for vehicles to strike, from the ground into its crown', () => {
    const stemmed = ['broadleaf', 'conifer', 'palm', 'banana', 'bamboo', 'mangrove', 'deadwood'];
    const ray = new THREE.Raycaster();
    let trees = 0;
    for (const p of plants)
      for (const detail of [false, true] as const) {
        const label = `${p.id}/${detail}`;
        const { geometry, trunk } = createPlantModel(p, detail);
        // The drawn plant is the one createPlantGeometry draws.
        const drawn = createPlantGeometry(p, detail);
        expect(geometry.getAttribute('position').array, label).toEqual(
          drawn.getAttribute('position').array,
        );
        drawn.dispose();
        geometry.dispose();
        if (!stemmed.includes(p.family)) {
          // Cacti, rocks, logs, shrubs and ground plants collide as drawn.
          expect(trunk, label).toBeUndefined();
          continue;
        }
        if (trunk === undefined) throw new Error(`${label}: no trunk`);
        trees++;
        const box = trunk.boundingBox as THREE.Box3;
        // Where the stem stands: the ground, or as little above it as leaves drawn lower than its
        // foot lift it, like the drawn plant's own margin (at most 3.2% of the height, 2.8 cm on
        // a 0.9 m tea bush; 10.8 cm on any plant).
        expect(box.min.y, label).toBeGreaterThan(-1e-4);
        expect(box.min.y, label).toBeLessThan(0.04 * p.height);
        // Up past a car's roof however low the tree forks, and no higher than the tree.
        expect(box.max.y, label).toBeGreaterThan(Math.min(2.5, p.height) - 1e-4);
        expect(box.max.y, label).toBeLessThan(p.height + 1e-4);
        // A stem or a clump of them, nothing like a crown's spread: at most 1.22 times a stem's
        // lean and girth together (normalizing to the crown's width widens it), and a bamboo
        // clump at most 0.48 of the plant's width.
        const size = box.getSize(new THREE.Vector3());
        expect(Math.max(size.x, size.z), label).toBeLessThan(
          p.family === 'bamboo' ? p.width * 0.6 : (p.lean * p.height + p.stemRadius * 2) * 1.35,
        );
        if (p.family === 'bamboo') continue;
        // Wound to face outward: a ray from any side meets the near face of the stem, not the
        // inside of the far one.
        const mesh = new THREE.Mesh(trunk, new THREE.MeshBasicMaterial());
        // Just above the middle of the stem's foot, where a lean has yet to carry it aside: a
        // sprawling vine maple's stem leaves its foot 12 cm behind by 10 cm up.
        const center = new THREE.Vector3();
        const positions = trunk.getAttribute('position');
        let feet = 0;
        for (let i = 0; i < positions.count; i++)
          if (positions.getY(i) < box.min.y + 1e-4) {
            center.x += positions.getX(i);
            center.z += positions.getZ(i);
            feet++;
          }
        center.divideScalar(feet).setY(box.min.y + 0.02);
        for (const angle of [0, 1.3, 2.6, 3.9, 5.2]) {
          const from = new THREE.Vector3(Math.cos(angle) * 50, 0, Math.sin(angle) * 50);
          ray.set(from.clone().add(center), from.clone().negate().normalize());
          const [hit] = ray.intersectObject(mesh);
          expect(hit?.distance ?? Number.POSITIVE_INFINITY, `${label} from ${angle}`).toBeLessThan(
            50,
          );
        }
        trunk.dispose();
      }
    // 360 tree presets and seasonal variants, at two levels each.
    expect(trees).toBeGreaterThan(600);
  }, 30_000);

  it('swells bottle trunks, holds candelabra candles over a trunk and clumps columns', () => {
    const preset = (name: string) => {
      const found = plants.find((p) => p.id === `molen.ecology.plant.${name}`);
      if (found === undefined) throw new Error(`no ${name}`);
      return found;
    };
    // Widest horizontal reach of the vertices between two heights, as fractions of the height.
    const reach = (g: THREE.BufferGeometry, h: number, from: number, to: number): number => {
      const positions = g.getAttribute('position');
      let widest = 0;
      for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i) / h;
        if (y >= from && y <= to)
          widest = Math.max(widest, Math.hypot(positions.getX(i), positions.getZ(i)));
      }
      return widest;
    };
    // Half the band's width, wherever a lean has carried it.
    const girth = (g: THREE.BufferGeometry, h: number, from: number, to: number): number => {
      const positions = g.getAttribute('position');
      const box = new THREE.Box3();
      for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i) / h;
        if (y >= from && y <= to)
          box.expandByPoint(new THREE.Vector3().fromBufferAttribute(positions, i));
      }
      return box.isEmpty() ? 0 : Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2;
    };
    // A baobab's trunk is widest a third of the way up and still stout under the crown; a plain
    // broadleaf's narrows all the way.
    for (const [name, swollen] of [
      ['baobab', true],
      ['bottle_baobab', true],
      ['acacia', false],
    ] as const) {
      const p = preset(name);
      const trunk = createPlantModel(p, false).trunk;
      if (trunk === undefined) throw new Error(`${name}: no trunk`);
      // The trunk's rings: at its foot, in its lower half and toward the crown.
      const top = p.crownBase;
      const low = girth(trunk, p.height, 0, 0.02);
      const belly = girth(trunk, p.height, top * 0.05, top * 0.6);
      const neck = girth(trunk, p.height, top * 0.62, top * 1.2);
      expect(belly > low, name).toBe(swollen);
      if (swollen) expect(neck / belly, name).toBeGreaterThan(0.5);
      trunk.dispose();
    }
    // A candelabra euphorbia: below its candles, only the trunk; above, candles across the crown.
    const euphorbia = preset('tree_euphorbia');
    for (const detail of [false, true, 'distant'] as const) {
      const g = createPlantGeometry(euphorbia, detail);
      const half = euphorbia.width / 2;
      expect(reach(g, euphorbia.height, 0.02, 0.25), `${detail}`).toBeLessThan(half * 0.3);
      expect(reach(g, euphorbia.height, 0.5, 1), `${detail}`).toBeGreaterThan(half * 0.7);
      g.dispose();
    }
    // An octopus tree: columns leave the ground close together and stand apart above.
    const octopus = preset('octopus_tree');
    for (const detail of [false, true, 'distant'] as const) {
      const g = createPlantGeometry(octopus, detail);
      const half = octopus.width / 2;
      expect(reach(g, octopus.height, 0, 0.03), `${detail}`).toBeLessThan(half * 0.45);
      expect(reach(g, octopus.height, 0.25, 1), `${detail}`).toBeGreaterThan(half * 0.6);
      g.dispose();
    }
  });

  it('draws a far broadleaf crown round the near crown, on its trunk', () => {
    const tree = catalog.plants.find(
      (plant) => plant.id === 'molen.ecology.plant.maple' && plant.family === 'broadleaf',
    );
    if (!tree) throw new Error('Missing maple fixture');
    const p = { ...tree, shapeSeed: 0 };
    // Per level: how wide the tree is at each tenth of its height, and where its foliage is.
    const profile = (detail: boolean | 'distant' | 'horizon') => {
      const geometry = createPlantGeometry(p, detail);
      const position = geometry.getAttribute('position');
      const uv = geometry.getAttribute('uv');
      const widths = new Array<number>(10).fill(0);
      let lowestFoliage = Number.POSITIVE_INFINITY;
      let mass = 0;
      for (let i = 0; i < position.count; i++) {
        const band = Math.min(9, Math.floor((position.getY(i) / p.height) * 10));
        widths[band] = Math.max(
          widths[band] as number,
          Math.hypot(position.getX(i) - p.lean * p.height, position.getZ(i)),
        );
        const isMass =
          uv.getX(i) === Math.fround(SCATTER_MASS_UV[0]) &&
          uv.getY(i) === Math.fround(SCATTER_MASS_UV[1]);
        const isCard = uv.getX(i) < 0.9;
        if (isMass) mass++;
        if (isMass || isCard) lowestFoliage = Math.min(lowestFoliage, position.getY(i));
      }
      const triangles = position.count / 3;
      geometry.dispose();
      return { widths, lowestFoliage, mass, triangles };
    };
    const near = profile(false);
    const far = profile('distant');
    const horizon = profile('horizon');
    // The near tree is a trunk under a crown: nothing but stem in its lowest fifth.
    expect(Math.max(near.widths[0] as number, near.widths[1] as number)).toBeLessThan(
      p.width * 0.1,
    );
    // So is the far one. As one ellipsoid over the tree's whole height it was half the tree's
    // width at a tenth of its height, and its widest at the middle.
    expect(Math.max(far.widths[0] as number, far.widths[1] as number)).toBeLessThan(p.width * 0.1);
    expect(far.lowestFoliage).toBeGreaterThan(p.height * p.crownBase * 0.6);
    expect(far.lowestFoliage).toBeLessThan(near.lowestFoliage + p.height * 0.08);
    // Both are widest in the same part of the crown, and to nearly the same width.
    const widest = (widths: number[]): number => widths.indexOf(Math.max(...widths));
    expect(Math.abs(widest(far.widths) - widest(near.widths))).toBeLessThanOrEqual(1);
    expect(Math.max(...far.widths)).toBeGreaterThan(Math.max(...near.widths) * 0.8);
    expect(Math.max(...far.widths)).toBeLessThanOrEqual(Math.max(...near.widths) * 1.001);
    // Its crown is a foliage mass, and all of its crown: the trunk is eight triangles of bark.
    expect(far.mass).toBe((far.triangles - 8) * 3);
    expect(far.triangles).toBeLessThanOrEqual(56);
    // Past it the horizon level has no trunk and fewer faces, and stands at the same height.
    expect(horizon.triangles).toBeLessThanOrEqual(30);
    expect(horizon.mass).toBe(horizon.triangles * 3);
    expect(horizon.lowestFoliage).toBeGreaterThan(p.height * p.crownBase * 0.6);
    // Its corners reach a little past the far crown's: with fewer sides its outline cuts
    // inside theirs, and at the same reach a wood thinned where the two levels met.
    expect(Math.max(...horizon.widths)).toBeGreaterThan(Math.max(...far.widths));
    expect(Math.max(...horizon.widths)).toBeLessThan(Math.max(...far.widths) * 1.25);
  });

  it('gives conifers a horizon cone past a far level that keeps their skirts', async () => {
    const fir = plants.find((entry) => entry.family === 'conifer' && !entry.leafless);
    const palm = plants.find((entry) => entry.family === 'palm');
    if (fir === undefined || palm === undefined) throw new Error('Missing fixtures');
    const triangles = (geometry: { getAttribute(name: string): { count: number } }): number =>
      geometry.getAttribute('position').count / 3;
    const far = createPlantGeometry(fir, 'distant');
    const horizon = createPlantGeometry(fir, 'horizon');
    expect(triangles(horizon)).toBeLessThanOrEqual(16);
    expect(triangles(far)).toBeGreaterThan(triangles(horizon) * 3);
    // The far outline steps in and out up the tree; the horizon one only narrows.
    const widths = (geometry: typeof far): number[] => {
      const position = geometry.getAttribute('position');
      const byHeight = new Map<number, number>();
      for (let i = 0; i < position.count; i++) {
        const y = Math.round(position.getY(i) * 20) / 20;
        byHeight.set(
          y,
          Math.max(byHeight.get(y) ?? 0, Math.hypot(position.getX(i), position.getZ(i))),
        );
      }
      return [...byHeight.entries()].sort((a, b) => a[0] - b[0]).map(([, width]) => width);
    };
    const widens = (values: number[]): number =>
      values.filter((value, i) => i > 0 && value > (values[i - 1] as number) * 1.1).length;
    expect(widens(widths(far))).toBe(2);
    expect(widens(widths(horizon))).toBe(0);
    far.dispose();
    horizon.dispose();
    const library = new ModelLibrary(undefined, {}, false, { [fir.id]: fir, [palm.id]: palm });
    expect(await library.prepare(fir.id, 'horizon')).not.toBe(
      await library.prepare(fir.id, 'distant'),
    );
    // A palm's horizon level is its far model, cached once.
    expect(await library.prepare(palm.id, 'horizon')).toBe(
      await library.prepare(palm.id, 'distant'),
    );
    library.dispose();
    // A broadleaf tree in leaf has one of its own; a bare one and a shrub do not.
    const maple = plants.find((entry) => entry.id === 'molen.ecology.plant.maple');
    const bare = plants.find((entry) => entry.id === 'molen.ecology.plant.maple.winter');
    if (maple === undefined || bare === undefined) throw new Error('Missing maple fixtures');
    const broadleaf = new ModelLibrary(undefined, {}, false, {
      [maple.id]: maple,
      [bare.id]: bare,
    });
    expect(await broadleaf.prepare(maple.id, 'horizon')).not.toBe(
      await broadleaf.prepare(maple.id, 'distant'),
    );
    expect(await broadleaf.prepare(bare.id, 'horizon')).toBe(
      await broadleaf.prepare(bare.id, 'distant'),
    );
    expect(await broadleaf.prepare('builtin:shrub', 'horizon')).toBe(
      await broadleaf.prepare('builtin:shrub', 'distant'),
    );
    broadleaf.dispose();
  });

  it('caches and releases distinct procedural LODs without requesting a GLB', async () => {
    const p = plants.find((entry) => entry.family === 'palm');
    if (p === undefined) throw new Error('Missing palm fixture');
    const library = new ModelLibrary(
      async () => {
        throw new Error('Procedural plants must not fetch GLBs');
      },
      {},
      false,
      { [p.id]: p },
    );
    const near = await library.acquire(p.id);
    const far = await library.acquire(p.id, 'distant');
    expect(near.geometry).not.toBe(far.geometry);
    expect(far.geometry.getAttribute('position').count).toBeLessThan(
      near.geometry.getAttribute('position').count,
    );
    expect(await library.prepare(p.id)).toBe(near);
    library.release(p.id, 'distant');
    expect(library.get(p.id, 'distant')).toBeUndefined();
    expect(library.get(p.id)).toBe(near);
    library.release(p.id);
    expect(library.get(p.id)).toBeUndefined();
    library.dispose();
  });
  it('shades crowns as rounded masses: facets meeting at a vertex nearly agree', () => {
    // Every vertex shared by two or more foliage facets: the spread of their normals there.
    const agreement = (family: string): number => {
      const p = catalog.plants.find((plant) => plant.family === family && !plant.leafless);
      if (!p) throw new Error(`no ${family} plant`);
      const geometry = createPlantGeometry({ ...p, shapeSeed: 0 }, 'distant');
      const position = geometry.getAttribute('position');
      const normal = geometry.getAttribute('normal');
      const byPoint = new Map<string, number[]>();
      for (let i = 0; i < position.count; i++) {
        const key = [position.getX(i), position.getY(i), position.getZ(i)]
          .map((v) => v.toFixed(4))
          .join();
        byPoint.set(key, [...(byPoint.get(key) ?? []), i]);
      }
      let worst = 1;
      for (const indices of byPoint.values())
        for (const a of indices)
          for (const b of indices)
            worst = Math.min(
              worst,
              normal.getX(a) * normal.getX(b) +
                normal.getY(a) * normal.getY(b) +
                normal.getZ(a) * normal.getZ(b),
            );
      geometry.dispose();
      return worst;
    };
    // A five-sided crown's flat facets meet at 72 degrees; bent toward the volume they stay
    // within about 40.
    expect(agreement('broadleaf')).toBeGreaterThan(0.75);
    expect(agreement('conifer')).toBeGreaterThan(0.75);
  });
  it('shades leaf clusters smoothly: every facet meeting at a crown vertex gives it one color', () => {
    const p = catalog.plants.find((plant) => plant.family === 'broadleaf' && !plant.leafless);
    if (!p) throw new Error('no broadleaf plant');
    const geometry = createPlantGeometry({ ...p, shapeSeed: 0 });
    const position = geometry.getAttribute('position');
    const color = geometry.getAttribute('color');
    // Foliage vertices are the foliage color scaled by their shade; bark tubes are left out.
    const leaf = new THREE.Color(p.foliage);
    const foliage = (i: number): boolean => {
      const k = color.getX(i) / leaf.r;
      return (
        Math.abs(color.getY(i) - k * leaf.g) < 1e-4 && Math.abs(color.getZ(i) - k * leaf.b) < 1e-4
      );
    };
    const byPoint = new Map<string, number[]>();
    for (let i = 0; i < position.count; i++) {
      if (!foliage(i)) continue;
      const key = [position.getX(i), position.getY(i), position.getZ(i)]
        .map((v) => v.toFixed(5))
        .join();
      byPoint.set(key, [...(byPoint.get(key) ?? []), i]);
    }
    let shared = 0,
      spread = 0;
    for (const indices of byPoint.values()) {
      if (indices.length < 2) continue;
      shared++;
      const values = indices.map((i) => color.getX(i) + color.getY(i) + color.getZ(i));
      spread = Math.max(spread, Math.max(...values) - Math.min(...values));
    }
    geometry.dispose();
    expect(shared).toBeGreaterThan(50);
    // Flat bands put two shades on every ring vertex; a gradient gives each vertex one.
    expect(spread).toBeLessThan(1e-6);
  });
  it('crowns trees with double-sided leaf and bough cards near and at medium range only', () => {
    // Card vertices per detail level, by atlas region: the leaf sprig left of u = 0.5, the fir
    // spray right of it; everything else samples the solid block.
    const cards = (family: string): [number, number][] => {
      const p = catalog.plants.find(
        (plant) => plant.family === family && !plant.leafless && !plant.climber,
      );
      if (!p) throw new Error(`no ${family} plant`);
      return [false, true, 'distant'].map((detail) => {
        const geometry = createPlantGeometry({ ...p, shapeSeed: 0 }, detail as boolean | 'distant');
        const uv = geometry.getAttribute('uv');
        const counts: [number, number] = [0, 0];
        for (let i = 0; i < uv.count; i++) {
          if (uv.getX(i) === Math.fround(SCATTER_SOLID_UV[0])) {
            // Bark and cores are plain solids; a far crown is a foliage mass.
            expect([SCATTER_SOLID_UV[1], SCATTER_MASS_UV[1]].map(Math.fround)).toContain(
              uv.getY(i),
            );
            continue;
          }
          expect(uv.getX(i)).toBeLessThan(0.9);
          counts[uv.getX(i) <= 0.5 ? 0 : 1]++;
        }
        geometry.dispose();
        return counts;
      });
    };
    // Twelve vertices a card: two triangles a face, a face either way. A broadleaf crown has
    // four cards a cluster near (twenty clusters) and three at medium (six); a conifer has
    // thirty-seven boughs over five skirts near and ten over four at medium.
    expect(cards('broadleaf')).toEqual([
      [20 * 4 * 12, 0],
      [6 * 3 * 12, 0],
      [0, 0],
    ]);
    expect(cards('conifer')).toEqual([
      [0, 37 * 12],
      [0, 10 * 12],
      [0, 0],
    ]);
  });
  it('dresses shrubs, thickets and hedges in leaf cards up close only, with blossoms where they flower', () => {
    const [left, right] = [
      Math.min(...SCATTER_BLOSSOM_UVS.flat().map(([u]) => u)),
      Math.max(...SCATTER_BLOSSOM_UVS.flat().map(([u]) => u)),
    ];
    // Leaf-card and blossom vertices of one level: atlas coordinates left of the solid block,
    // blossoms in their own column.
    const parts = (p: PlantPreset, detail: boolean | 'distant') => {
      const geometry = createPlantGeometry(p, detail);
      const uv = geometry.getAttribute('uv');
      let leaves = 0,
        blossoms = 0,
        mass = 0;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i);
        if (u === Math.fround(SCATTER_SOLID_UV[0])) {
          if (uv.getY(i) === Math.fround(SCATTER_MASS_UV[1])) mass++;
        } else if (u >= Math.fround(left) && u <= Math.fround(right)) blossoms++;
        else leaves++;
      }
      geometry.dispose();
      return { leaves, blossoms, mass };
    };
    const preset = (family: string, form: string, flowering: boolean): PlantPreset => {
      const p = plants.find(
        (plant) =>
          plant.family === family &&
          plant.form === form &&
          (plant.bloom !== undefined) === flowering &&
          !plant.leafless,
      );
      if (!p) throw new Error(`no ${flowering ? 'flowering ' : ''}${form} ${family}`);
      return p;
    };
    for (const [family, form, flowering] of [
      ['shrub', 'round', false],
      ['shrub', 'round', true],
      ['thicket', 'branching', true],
      ['thicket', 'round', false],
      ['hedge', 'columnar', false],
      ['hedge', 'round', true],
      ['hedge', 'umbrella', false],
    ] as const) {
      const p = preset(family, form, flowering);
      const near = parts(p, false);
      // Up close: leaves on cards (twelve vertices each), and blossoms only where it flowers.
      expect(near.leaves, p.id).toBeGreaterThanOrEqual(8 * 12);
      expect(near.leaves % 12, p.id).toBe(0);
      expect(near.blossoms > 0, p.id).toBe(flowering);
      // Beyond, closed solids only, so a small shrub's empty far level takes over no sooner.
      for (const detail of [true, 'distant'] as const)
        expect(parts(p, detail), `${p.id}/${detail}`).toMatchObject({ leaves: 0, blossoms: 0 });
    }
    // A loose shrub's medium lobes are foliage masses, shaded as clumps of leaves.
    expect(parts(preset('shrub', 'round', false), true).mass).toBeGreaterThan(0);
    // Blossoms sit between the fir spray and the solid block, each kind in a cell of its own.
    expect(left).toBeGreaterThan(SCATTER_SPRAY_UVS[1]?.[0] as number);
    expect(right).toBeLessThan(0.94);
    const rows = SCATTER_BLOSSOM_UVS.map((corners) => [corners[0]?.[1], corners[2]?.[1]]);
    for (let i = 1; i < rows.length; i++)
      expect(rows[i]?.[0]).toBeGreaterThan(rows[i - 1]?.[1] as number);
  });
});
