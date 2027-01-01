import { describe, expect, it } from 'vitest';
import { generateWorldgenBatch } from '../../src/kernel/batch';
import { dilate, RasterGrid, rasterizePolygon, rasterizePolyline } from '../../src/kernel/raster';
import {
  SCATTER_PATH_CLEARANCE,
  type ScatterSample,
  samplePlacements,
  sampleScatter,
  scatterCanopyShare,
  TREELINE_FADE,
} from '../../src/kernel/scatter';
import type { ScatterDoc } from '../../src/kernel/scatter-types';
import {
  FLAT_GROUND,
  PLACEMENT_STRIDE,
  type PlacementSet,
  type ScatterRequest,
  type Vec2,
} from '../../src/kernel/types';
import { createTestPack } from '../helpers/pack';

const pack = await createTestPack();
const doc = pack.scatters['test.pack.scatter.basic'] as ScatterDoc;
const identity = { name: pack.root.name, version: pack.root.version };
const budget = { maxInstancesPerRule: 100_000, maxInstances: 1_000_000, maxPropModels: 8 };

function rect(x0: number, z0: number, x1: number, z1: number): Vec2[] {
  return [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
}

function request(
  bounds: [number, number, number, number],
  overrides: Partial<ScatterRequest> = {},
): ScatterRequest {
  return {
    polygons: [{ label: 'forest', ring: rect(bounds[0], bounds[1], bounds[2], bounds[3]) }],
    exclusions: [],
    emitBounds: bounds,
    frame: { originX: 0, originZ: 0, unitsPerMeter: 1 },
    keep: 1,
    ...overrides,
  };
}

function positions(sets: readonly PlacementSet[]): string[] {
  const keys: string[] = [];
  for (const set of sets) {
    for (let index = 0; index < set.count; index++) {
      const offset = index * PLACEMENT_STRIDE;
      keys.push(
        `${set.modelRef}:${(set.data[offset] as number).toFixed(3)},${(set.data[offset + 2] as number).toFixed(3)}`,
      );
    }
  }
  return keys.sort();
}

function sample(req: ScatterRequest, tier = 0): PlacementSet[] {
  return samplePlacements({ request: req, doc, pack: identity, ground: FLAT_GROUND, budget, tier });
}

describe('rasters', () => {
  it('fills polygons with holes, stamps polylines, and dilates', () => {
    const raster = new RasterGrid([0, 0, 40, 40], 1);
    rasterizePolygon(raster, rect(5, 5, 25, 25), [rect(10, 10, 15, 15)], 7);
    expect(raster.get(6, 6)).toBe(7);
    expect(raster.get(12, 12)).toBe(0);
    expect(raster.get(30, 30)).toBe(0);
    const lines = new RasterGrid([0, 0, 40, 40], 1);
    rasterizePolyline(
      lines,
      [
        [0, 20],
        [40, 20],
      ],
      2,
      1,
    );
    expect(lines.get(20, 20)).toBe(1);
    expect(lines.get(20, 21.5)).toBe(1);
    expect(lines.get(20, 25)).toBe(0);
    dilate(lines, 3);
    expect(lines.get(20, 24.5)).toBe(1);
    expect(lines.get(20, 30)).toBe(0);
  });
});

describe('scatter sampling', () => {
  it('tells each widened plant its size at the finer tier, as that tier draws it', () => {
    // Kept shares of 1, 0.5 and 0.2 widen the plants a coarser tier keeps 1.41 and 2.2 (capped)
    // times; heights grow by the square root.
    const grown: ScatterDoc = {
      ...doc,
      defaults: {
        ...doc.defaults,
        lod: { ...doc.defaults.lod, keepByTier: [1, 0.5, 0.2], coverGrowth: 2.2 },
      },
    };
    const at = (tier: number): PlacementSet[] =>
      samplePlacements({
        request: request([0, 0, 400, 400]),
        doc: grown,
        pack: identity,
        ground: FLAT_GROUND,
        budget,
        tier,
      });
    const plants = (sets: PlacementSet[]) => {
      const found = new Map<string, { width: number; height: number; finer: number }>();
      for (const set of sets)
        for (let i = 0; i < set.count; i++) {
          const offset = i * PLACEMENT_STRIDE;
          found.set(
            `${set.modelRef}:${(set.data[offset] as number).toFixed(3)},${(set.data[offset + 2] as number).toFixed(3)}`,
            {
              width: set.data[offset + 4] as number,
              height: set.data[offset + 5] as number,
              finer: set.finer?.[i] ?? 1,
            },
          );
        }
      return found;
    };
    const finest = at(0);
    // Nothing is widened at the finest tier, and there is none finer.
    expect(finest.every((set) => set.finer === undefined)).toBe(true);
    const tiers = [plants(finest), plants(at(1)), plants(at(2))];
    for (const [tier, growth] of [
      [1, Math.SQRT2],
      [2, 2.2 / Math.SQRT2],
    ] as const) {
      const coarser = tiers[tier] as ReturnType<typeof plants>;
      const finer = tiers[tier - 1] as ReturnType<typeof plants>;
      expect(coarser.size).toBeGreaterThan(100);
      for (const [key, plant] of coarser) {
        // The same plant at the finer tier (a coarser tier keeps a subset of its stand).
        const there = finer.get(key);
        if (there === undefined) throw new Error(`${key} is missing at tier ${tier - 1}`);
        expect(plant.width / there.width).toBeCloseTo(growth, 4);
        // Eased by its share, it is the size the finer tier draws it.
        expect(plant.width * plant.finer).toBeCloseTo(there.width, 4);
        expect(plant.height * Math.sqrt(plant.finer)).toBeCloseTo(there.height, 4);
      }
    }
  });

  it('thins trees toward a tree line and plants none above it', () => {
    // A hillside rising 1 m for every meter north: heights 0 to 1,000 m across the request.
    const hillside = { ...FLAT_GROUND, sampleHeight: (_x: number, z: number): number => z };
    const run = (treeline?: number): number[] =>
      samplePlacements({
        request: request([0, 0, 200, 1000]),
        doc,
        pack: identity,
        ground: hillside,
        budget,
        tier: 0,
        ...(treeline === undefined ? {} : { treeline: () => treeline }),
      }).flatMap((set) =>
        Array.from({ length: set.count }, (_, i) => set.data[i * PLACEMENT_STRIDE + 2] as number),
      );
    const open = run();
    const limited = run(700);
    const count = (heights: number[], from: number, to: number): number =>
      heights.filter((z) => z >= from && z < to).length;
    expect(count(open, 700, 1000)).toBeGreaterThan(50);
    // Nothing above the line; untouched well below it; about half through the fade.
    expect(count(limited, 700, 1000)).toBe(0);
    expect(count(limited, 0, 700 - TREELINE_FADE)).toBe(count(open, 0, 700 - TREELINE_FADE));
    const faded = count(limited, 700 - TREELINE_FADE, 700) / count(open, 700 - TREELINE_FADE, 700);
    expect(faded).toBeGreaterThan(0.35);
    expect(faded).toBeLessThan(0.65);
    // Denser low in the fade than near the line.
    expect(count(limited, 350, 450)).toBeGreaterThan(count(limited, 600, 700));
    // Survivors stand exactly where they stood without a line: nothing is re-rolled.
    const before = new Set(open.map((z) => z.toFixed(4)));
    for (const z of limited) expect(before.has(z.toFixed(4))).toBe(true);
  });

  it('hands a hillside from one rule to the next through a fade of altitude', () => {
    const hillside = { ...FLAT_GROUND, sampleHeight: (_x: number, z: number): number => z };
    const run = (altitude?: { min?: number; max?: number; fade?: number }): number[] => {
      const document = structuredClone(doc);
      if (altitude !== undefined) for (const rule of document.rules) rule.altitude = altitude;
      return samplePlacements({
        request: request([0, 0, 200, 1000]),
        doc: document,
        pack: identity,
        ground: hillside,
        budget,
        tier: 0,
      }).flatMap((set) =>
        Array.from({ length: set.count }, (_, i) => set.data[i * PLACEMENT_STRIDE + 2] as number),
      );
    };
    const count = (heights: number[], from: number, to: number): number =>
      heights.filter((z) => z >= from && z < to).length;
    const open = run();
    // The fade is centred on the limit: half of it below, half above.
    const low = run({ max: 500, fade: 300 }),
      high = run({ min: 500, fade: 300 });
    expect(count(low, 0, 350)).toBe(count(open, 0, 350));
    expect(count(low, 650, 1000)).toBe(0);
    expect(count(high, 0, 350)).toBe(0);
    expect(count(high, 650, 1000)).toBe(count(open, 650, 1000));
    const share = count(low, 350, 650) / count(open, 350, 650);
    expect(share).toBeGreaterThan(0.35);
    expect(share).toBeLessThan(0.65);
    expect(count(low, 350, 450)).toBeGreaterThan(count(low, 550, 650));
    // Survivors stand where they stood without a limit.
    const before = new Set(open.map((z) => z.toFixed(4)));
    for (const z of [...low, ...high]) expect(before.has(z.toFixed(4))).toBe(true);
    // Without a fade the limit is a hard edge.
    expect(count(run({ max: 500 }), 500, 1000)).toBe(0);
  });

  it('adds independent forms without losing coverage or species under a tight model budget', () => {
    const varied = structuredClone(doc);
    for (const rule of varied.rules)
      for (const p of rule.populations)
        p.variants = ['', '.wide', '.narrow'].map((suffix) => ({
          model: `${p.model}${suffix}`,
          weight: 1,
        }));
    const run = (document: ScatterDoc, maxPropModels: number) =>
      samplePlacements({
        request: request([0, 0, 200, 200]),
        doc: document,
        pack: identity,
        ground: FLAT_GROUND,
        budget: { ...budget, maxPropModels },
        tier: 0,
      });
    const instances = (sets: PlacementSet[]) =>
      sets
        .flatMap((set) =>
          Array.from({ length: set.count }, (_, i) =>
            [...set.data.slice(i * PLACEMENT_STRIDE, (i + 1) * PLACEMENT_STRIDE)].join(','),
          ),
        )
        .sort();
    for (const cap of [1, 2, 3, 8]) {
      const baseline = run(doc, cap),
        expanded = run(varied, cap);
      expect(instances(expanded)).toEqual(instances(baseline));
      expect(expanded.length).toBeLessThanOrEqual(cap);
      expect(new Set(expanded.map((s) => s.modelRef.replace(/\.(wide|narrow)$/, '')))).toEqual(
        new Set(baseline.map((s) => s.modelRef)),
      );
      expect(expanded).toEqual(run(varied, cap));
    }
    expect(run(varied, 8).some((s) => /\.(wide|narrow)$/.test(s.modelRef))).toBe(true);
  });
  it('uses owner seeds without breaking shared cells, tile ownership, or nested thinning', () => {
    const polygon = { label: 'forest', ring: rect(0, 0, 400, 400), seed: 1234, density: 0.7 };
    const req = request([0, 0, 400, 400], { polygons: [polygon] });
    const whole = sample(req);
    expect(sample(req)).toEqual(whole);
    const halves = [
      sample({ ...req, emitBounds: [0, 0, 200, 400] }),
      sample({ ...req, emitBounds: [200, 0, 400, 400] }),
    ].flat();
    expect(positions(halves)).toEqual(positions(whole));
    const fine = new Set(positions(whole));
    for (const key of positions(sample(req, 1))) expect(fine.has(key)).toBe(true);
    expect(positions(sample({ ...req, polygons: [{ ...polygon, seed: 5678 }] }))).not.toEqual(
      positions(whole),
    );
    // Properties of surviving trees remain identical when the fill factor decreases.
    const thinner = sample({ ...req, polygons: [{ ...polygon, density: 0.2 }] });
    for (const set of thinner)
      for (let i = 0; i < set.count; i++) {
        const data = [...set.data.slice(i * 10, (i + 1) * 10)];
        const original = whole.find((entry) => entry.modelRef === set.modelRef);
        expect(
          Array.from({ length: original?.count ?? 0 }, (_, j) => [
            ...(original?.data.slice(j * 10, (j + 1) * 10) ?? []),
          ]),
        ).toContainEqual(data);
      }
  }, 30_000); // Samples a dense 400 × 400 forest seven times.

  it('is deterministic and world-anchored across neighbouring and nested batches', () => {
    const whole = positions(sample(request([0, 0, 400, 400])));
    expect(whole.length).toBeGreaterThan(1000);
    expect(positions(sample(request([0, 0, 400, 400])))).toEqual(whole);
    const quadrants = (['0,0', '200,0', '0,200', '200,200'] as const).flatMap((corner) => {
      const [x, z] = corner.split(',').map(Number) as [number, number];
      return sample(request([x, z, x + 200, z + 200]));
    });
    expect(positions(quadrants)).toEqual(whole);
    const shifted = sample(
      request([0, 0, 400, 400], {
        polygons: [{ label: 'forest', ring: rect(0, 0, 400, 400) }],
        frame: { originX: -1000, originZ: 250, unitsPerMeter: 1 },
      }),
    );
    expect(positions(shifted)).not.toEqual(whole);
  });

  it('keeps coarser tiers as nested subsets of finer ones', () => {
    const fine = new Set(positions(sample(request([0, 0, 300, 300]), 0)));
    const coarse = positions(sample(request([0, 0, 300, 300]), 1));
    expect(coarse.length).toBeGreaterThan(0);
    expect(coarse.length).toBeLessThan(fine.size * 0.6);
    for (const key of coarse) expect(fine.has(key)).toBe(true);
  });

  it('respects labels, exclusions, and slope limits', () => {
    const sets = sample(
      request([0, 0, 200, 200], {
        polygons: [
          { label: 'forest', ring: rect(0, 0, 100, 200) },
          { label: 'water', ring: rect(100, 0, 200, 200) },
        ],
        exclusions: [
          {
            polyline: [
              [50, 0],
              [50, 200],
            ],
            width: 6,
            radius: 4,
            kind: 'roads',
          },
        ],
      }),
    );
    for (const set of sets) {
      for (let index = 0; index < set.count; index++) {
        const x = set.data[index * PLACEMENT_STRIDE] as number;
        expect(x).toBeLessThan(100);
        expect(Math.abs(x - 50)).toBeGreaterThan(6);
      }
    }
    const steep = samplePlacements({
      request: request([0, 0, 200, 200]),
      doc,
      pack: identity,
      ground: { sampleHeight: () => 0, slopeAt: () => 0.9, normalAt: () => [0, 1, 0] },
      budget,
      tier: 0,
    });
    expect(steep).toHaveLength(0);
  });

  it('lets trees overhang a footpath they would keep back from as a road', () => {
    const nearest = (kind: 'roads' | 'paths'): number => {
      const line = [
        [50, 0],
        [50, 1600],
      ] as [number, number][];
      const sets = sample(
        request([0, 0, 100, 1600], {
          polygons: [{ label: 'forest', ring: rect(0, 0, 100, 1600) }],
          exclusions: [{ polyline: line, width: 2, radius: 4, kind }],
        }),
      );
      return Math.min(
        ...positions(sets).map((key) =>
          Math.abs(Number(key.slice(key.lastIndexOf(':') + 1).split(',')[0]) - 50),
        ),
      );
    };
    expect(nearest('roads')).toBeGreaterThan(1 + SCATTER_PATH_CLEARANCE + 1);
    expect(nearest('paths')).toBeLessThan(1 + SCATTER_PATH_CLEARANCE + 1);
    expect(nearest('paths')).toBeGreaterThan(1.5);
  });

  it('keeps trees farther from a landmark than from a house, and none on its ground', () => {
    const nearest = (kind: 'buildings' | 'landmarks'): number => {
      const sets = sample(
        request([0, 0, 200, 200], {
          polygons: [{ label: 'forest', ring: rect(0, 0, 200, 200) }],
          exclusions: [{ ring: rect(80, 80, 120, 120), radius: 0, kind }],
        }),
      );
      return Math.min(
        ...positions(sets).map((key) => {
          const [x, z] = key
            .slice(key.lastIndexOf(':') + 1)
            .split(',')
            .map(Number) as [number, number];
          return Math.max(Math.abs(x - 100), Math.abs(z - 100)) - 20;
        }),
      );
    };
    expect(nearest('buildings')).toBeGreaterThan(0);
    expect(nearest('landmarks')).toBeGreaterThan(nearest('buildings') * 1.5);
  });

  it('keeps a tighter rule cap a subset of a looser one, without sampling ground it drops', () => {
    let samples = 0;
    const counted = {
      ...FLAT_GROUND,
      sampleHeight: (x: number, z: number): number => {
        samples++;
        return FLAT_GROUND.sampleHeight(x, z);
      },
    };
    const run = (cap: number): { keys: string[]; samples: number } => {
      samples = 0;
      const sets = samplePlacements({
        request: request([0, 0, 400, 400]),
        doc,
        pack: identity,
        ground: counted,
        budget: { maxInstancesPerRule: cap, maxInstances: 1_000_000, maxPropModels: 8 },
        tier: 0,
      });
      return { keys: positions(sets), samples };
    };
    const tight = run(50);
    const loose = new Set(run(500).keys);
    const open = run(100_000);
    for (const key of tight.keys) expect(loose.has(key)).toBe(true);
    // Once a rule is past its cap, a candidate whose draw cannot make the cut stops early.
    expect(tight.samples).toBeLessThan(open.samples / 2);
  });

  it('stands trees as tall as they were seen to, a low stand closer together', () => {
    const trees = doc.rules.find((rule) => (rule.layer ?? 'canopy') === 'canopy');
    if (trees === undefined) throw new Error('the test pack plants no trees');
    const { clustering: _, lod: _lod, ...even } = trees;
    const stand = (standHeight?: number): ScatterDoc => ({
      ...doc,
      rules: [
        {
          ...even,
          densityPerHectare: 400,
          minSpacing: 1,
          canopy: { full: 0.9, unknown: 1 },
          ...(standHeight === undefined ? {} : { standHeight }),
        },
      ],
    });
    const measure = (standHeight: number | undefined, height: number | undefined, share = 0.3) => {
      const sets = samplePlacements({
        request: request([0, 0, 400, 400]),
        doc: stand(standHeight),
        pack: identity,
        ground: FLAT_GROUND,
        canopyAt: () => share,
        canopyHeightAt: () => height,
        budget,
        tier: 0,
      });
      let count = 0;
      let crowns = 0;
      let heights = 0;
      for (const set of sets)
        for (let i = 0; i < set.count; i++) {
          count++;
          crowns += (set.data[i * PLACEMENT_STRIDE + 4] as number) ** 2;
          heights += set.data[i * PLACEMENT_STRIDE + 5] as number;
        }
      return { count, crowns, height: heights / count };
    };
    const full = measure(20, 20);
    const low = measure(20, 8);
    expect(low.height / full.height).toBeCloseTo(0.4, 1);
    expect(low.count / full.count).toBeGreaterThan(2.2);
    expect(low.crowns / full.crowns).toBeGreaterThan(0.9);
    expect(low.crowns / full.crowns).toBeLessThan(1.1);
    // Taller trees stand wider apart, and no taller than the most the fit allows.
    const tall = measure(20, 60);
    expect(tall.height / full.height).toBeCloseTo(1.35, 1);
    expect(tall.count).toBeLessThan(full.count);
    // Brush under a tree's height still gives trees of three tenths, never seedlings.
    expect(measure(20, 1).height / full.height).toBeCloseTo(0.3, 1);
    // A stand at the rule's density has no room to close up.
    expect(measure(20, 8, 0.95).count).toBe(measure(20, 20, 0.95).count);
    // Without a height, observed or authored, nothing changes.
    expect(measure(20, undefined)).toEqual(full);
    expect(measure(undefined, 8)).toEqual(full);
  });

  it('widens a stand thinned by its cap where it was thinned, to the cover it had', () => {
    // One rule planting to observed cover: woods in the west half, scattered trees in the east.
    const trees = doc.rules.find((rule) => (rule.layer ?? 'canopy') === 'canopy');
    if (trees === undefined) throw new Error('the test pack plants no trees');
    const { clustering: _, ...even } = trees;
    const stand: ScatterDoc = {
      ...doc,
      defaults: {
        ...doc.defaults,
        lod: { ...doc.defaults.lod, keepByTier: [1, 1, 1], coverGrowth: 3 },
      },
      rules: [{ ...even, density: 300, canopy: { full: 0.9, unknown: 1 } }],
    };
    const cover = (
      bounds: [number, number, number, number],
      cap: number,
      tier = 0,
      finer = cap,
      scattered = 0.05,
    ) =>
      samplePlacements({
        request: request(bounds),
        doc: stand,
        pack: identity,
        ground: FLAT_GROUND,
        canopyAt: (x) => (x < 200 ? 0.9 : scattered),
        budget: { ...budget, maxInstancesPerRule: cap, finerInstancesPerRule: finer },
        tier,
      });
    const tally = (sets: PlacementSet[], from: number, to: number) => {
      let count = 0;
      let crowns = 0;
      for (const set of sets)
        for (let i = 0; i < set.count; i++) {
          const x = set.data[i * PLACEMENT_STRIDE] as number;
          if (x < from || x >= to) continue;
          count++;
          crowns += (set.data[i * PLACEMENT_STRIDE + 4] as number) ** 2;
        }
      return { count, crowns };
    };
    const area: [number, number, number, number] = [0, 0, 400, 400];
    const whole = cover(area, 100_000);
    const half = cover(area, Math.round(tally(whole, 0, 400).count / 2));
    const woods = [tally(whole, 0, 200), tally(half, 0, 200)] as const;
    const open = [tally(whole, 200, 400), tally(half, 200, 400)] as const;
    expect(woods[1].count).toBeLessThan(woods[0].count * 0.6);
    expect(woods[1].crowns / woods[0].crowns).toBeGreaterThan(0.9);
    expect(woods[1].crowns / woods[0].crowns).toBeLessThan(1.1);
    // The cap turned no one away among the scattered trees, and none of them grew.
    expect(open[1]).toEqual(open[0]);

    // A coarser tier knows the size the finer one's cap gives each plant of an even wood: a
    // quarter of the ground, cut half as deep.
    const quarter: [number, number, number, number] = [0, 0, 200, 200];
    const coarse = cover(area, 800, 1, 400, 0.9);
    const fine = new Map(
      cover(quarter, 400).flatMap((set) =>
        Array.from({ length: set.count }, (_unused, i) => [
          positions([{ ...set, count: 1, data: set.data.slice(i * PLACEMENT_STRIDE) }])[0],
          set.data[i * PLACEMENT_STRIDE + 4] as number,
        ]),
      ) as [string, number][],
    );
    let met = 0;
    for (const set of coarse)
      for (let i = 0; i < set.count; i++) {
        const data = set.data.slice(i * PLACEMENT_STRIDE);
        const there = fine.get(positions([{ ...set, count: 1, data }])[0] as string);
        if (there === undefined) continue;
        met++;
        const eased = (data[4] as number) * (set.finer?.[i] ?? 1);
        expect(eased / there).toBeGreaterThan(0.85);
        expect(eased / there).toBeLessThan(1.18);
      }
    expect(met).toBeGreaterThan(100);
  });

  it('caps instances uniformly and orders output by cell', () => {
    const capped = samplePlacements({
      request: request([0, 0, 400, 400]),
      doc,
      pack: identity,
      ground: FLAT_GROUND,
      budget: { maxInstancesPerRule: 100, maxInstances: 1_000_000, maxPropModels: 8 },
      tier: 0,
    });
    const total = capped.reduce((sum, set) => sum + set.count, 0);
    expect(total).toBe(100);
    const all = new Set(positions(sample(request([0, 0, 400, 400]))));
    for (const key of positions(capped)) expect(all.has(key)).toBe(true);
    const limited = samplePlacements({
      request: request([0, 0, 400, 400]),
      doc,
      pack: identity,
      ground: FLAT_GROUND,
      budget: { maxInstancesPerRule: 100_000, maxInstances: 1_000_000, maxPropModels: 1 },
      tier: 0,
    });
    expect(limited).toHaveLength(1);
    expect(limited[0]?.modelRef).toBe('builtin:tree.conifer');
  });

  it('fills an evicted species from its own rule and drops rules with nothing kept', () => {
    const mixed = request([0, 0, 300, 300], {
      polygons: [
        { label: 'forest', ring: rect(0, 0, 150, 300) },
        { label: 'grass', ring: rect(150, 0, 300, 300) },
      ],
    });
    const run = (maxPropModels: number) =>
      samplePlacements({
        request: mixed,
        doc,
        pack: identity,
        ground: FLAT_GROUND,
        budget: { ...budget, maxPropModels },
        tier: 0,
      });
    const where = (sets: PlacementSet[], forest: boolean) =>
      positions(sets)
        .map((key) => key.slice(key.lastIndexOf(':') + 1))
        .filter((key) => Number(key.split(',')[0]) < 150 === forest)
        .sort();
    const full = run(8);
    const capped = run(1);
    expect(capped.map((set) => set.modelRef)).toEqual(['builtin:tree.conifer']);
    // Every deciduous place in the forest stays planted, as the dominant conifer.
    expect(where(capped, true)).toEqual(where(full, true));
    expect(where(full, false).length).toBeGreaterThan(0);
    expect(where(capped, false)).toEqual([]);
  });

  it('caps the whole batch uniformly across rules and disables scatter at zero', () => {
    const mixed = request([0, 0, 300, 300], {
      polygons: [
        { label: 'forest', ring: rect(0, 0, 150, 300) },
        { label: 'grass', ring: rect(150, 0, 300, 300) },
      ],
    });
    const full = sample(mixed);
    const fullKeys = new Set(positions(full));
    const rules = new Set(full.map((set) => set.modelRef));
    expect(rules.size).toBeGreaterThan(1);
    const capped = samplePlacements({
      request: mixed,
      doc,
      pack: identity,
      ground: FLAT_GROUND,
      budget: { maxInstancesPerRule: 100_000, maxInstances: 300, maxPropModels: 8 },
      tier: 0,
    });
    expect(capped.reduce((sum, set) => sum + set.count, 0)).toBe(300);
    expect(new Set(capped.map((set) => set.modelRef)).size).toBeGreaterThan(1);
    for (const key of positions(capped)) expect(fullKeys.has(key)).toBe(true);
    const tighter = samplePlacements({
      request: mixed,
      doc,
      pack: identity,
      ground: FLAT_GROUND,
      budget: { maxInstancesPerRule: 100_000, maxInstances: 120, maxPropModels: 8 },
      tier: 0,
    });
    const cappedKeys = new Set(positions(capped));
    for (const key of positions(tighter)) expect(cappedKeys.has(key)).toBe(true);
    const none = samplePlacements({
      request: mixed,
      doc,
      pack: identity,
      ground: FLAT_GROUND,
      budget: { maxInstancesPerRule: 100_000, maxInstances: 0, maxPropModels: 8 },
      tier: 0,
    });
    expect(none).toHaveLength(0);
  });

  it('gives ground cover its own budget, so it never thins or displaces the canopy', () => {
    const covered: ScatterDoc = {
      ...doc,
      rules: [
        ...doc.rules,
        {
          id: 'cover',
          classes: ['forest'],
          densityPerHectare: 2000,
          minSpacing: 0.5,
          layer: 'groundcover',
          populations: [
            {
              model: 'builtin:groundcover.tuft',
              weight: 1,
              scale: { min: 1, max: 1 },
              yaw: 'random',
              align: 'normal',
            },
          ],
        },
      ],
    };
    const req = request([0, 0, 200, 200]);
    const visited = new Set<string>();
    const run = (scatter: ScatterDoc, extra: Partial<typeof budget> & Record<string, number>) =>
      samplePlacements({
        request: req,
        doc: scatter,
        pack: identity,
        ground: FLAT_GROUND,
        budget: { ...budget, maxInstances: 300, maxPropModels: 1, ...extra },
        tier: 0,
        acceptsRule: (rule) => {
          visited.add(rule.id);
          return true;
        },
      });
    const canopy = run(doc, {});
    const both = run(covered, { maxGroundCoverInstances: 500, maxGroundCoverModels: 2 });
    const tufts = both.filter((set) => set.modelRef === 'builtin:groundcover.tuft');
    // The canopy keeps exactly its own capped instances and its one model slot.
    expect(positions(both.filter((set) => set.modelRef !== 'builtin:groundcover.tuft'))).toEqual(
      positions(canopy),
    );
    expect(tufts.reduce((sum, set) => sum + set.count, 0)).toBe(500);
    // Without a ground cover budget the layer is simply absent.
    visited.clear();
    expect(positions(run(covered, {}))).toEqual(positions(canopy));
    expect(visited.has('cover')).toBe(false);
    expect(
      run(covered, { maxGroundCoverInstances: 500, maxGroundCoverModels: 0 }).some(
        (set) => set.modelRef === 'builtin:groundcover.tuft',
      ),
    ).toBe(false);
  });

  it('flows through the batch generator with stats and hashing', () => {
    const output = generateWorldgenBatch({
      buildings: [],
      scatter: request([0, 0, 200, 200], {
        polygons: [
          { label: 'forest', ring: rect(0, 0, 100, 200) },
          { label: 'grass', ring: rect(100, 0, 200, 200) },
        ],
      }),
      pack,
    });
    expect(output.placements.length).toBeGreaterThanOrEqual(2);
    expect(Object.keys(output.stats.placementsByModel)).toContain('builtin:shrub');
    expect(output.stats.instanceBytes).toBeGreaterThan(0);
    const again = generateWorldgenBatch({
      buildings: [],
      scatter: request([0, 0, 200, 200], {
        polygons: [
          { label: 'forest', ring: rect(0, 0, 100, 200) },
          { label: 'grass', ring: rect(100, 0, 200, 200) },
        ],
      }),
      pack,
    });
    expect(again.hash).toBe(output.hash);
  });

  it('draws a point placement of a model the scatter plants in the scatter set', () => {
    const scatter = request([0, 0, 200, 200]);
    const budgets = { maxInstances: 1_000_000 };
    const alone = generateWorldgenBatch({ buildings: [], scatter, pack, budgets });
    const planted = alone.placements.find((set) => set.setId.startsWith('scatter:'));
    expect(planted).toBeDefined();
    const model = planted?.modelRef as string;
    const props = [
      { identity: 'tree:a', model, at: [10, 20] as Vec2 },
      { identity: 'tree:b', model, at: [30, 40] as Vec2 },
      { identity: 'post:a', model: 'builtin:box', at: [50, 60] as Vec2 },
    ];
    const output = generateWorldgenBatch({ buildings: [], scatter, props, pack, budgets });
    const ids = output.placements.map((set) => set.setId);
    expect(ids).not.toContain(`mapped:${model}`);
    expect(ids).toContain('mapped:builtin:box');
    const merged = output.placements.find((set) => set.setId === `scatter:${model}`);
    expect(merged?.count).toBe((planted?.count ?? 0) + 2);
    expect(merged?.data.length).toBe((merged?.count ?? 0) * PLACEMENT_STRIDE);
    expect(positions(output.placements)).toEqual(
      expect.arrayContaining([`${model}:10.000,20.000`, `${model}:30.000,40.000`]),
    );
    expect(output.stats.placementsByModel[model]).toBe(merged?.count);
  });

  it('reserves brush independently and keeps multi-scale patches continuous across tile boundaries', () => {
    const brush: ScatterDoc = {
      ...doc,
      rules: [
        ...doc.rules,
        {
          id: 'brush',
          classes: ['forest'],
          layer: 'understory',
          densityPerHectare: 2200,
          minSpacing: 0.35,
          clustering: {
            scale: 48,
            threshold: 0.2,
            contrast: 2,
            seedOffset: 7,
            sharedSeed: 71,
            detailScale: 5,
          },
          populations: [
            {
              model: 'builtin:shrub',
              weight: 1,
              scale: { min: 0.7, max: 1.2 },
              yaw: 'random',
              align: 'up',
            },
          ],
        },
      ],
    };
    const run = (bounds: [number, number, number, number], enabled = true, cap = 10000) =>
      samplePlacements({
        request: request(bounds),
        doc: brush,
        pack: identity,
        ground: FLAT_GROUND,
        budget: { ...budget, maxUnderstoryInstances: enabled ? cap : 0, maxUnderstoryModels: 1 },
        tier: 0,
      });
    const full = run([0, 0, 200, 200]);
    const shrubs = (sets: PlacementSet[]) => sets.filter((s) => s.modelRef === 'builtin:shrub');
    const trees = (sets: PlacementSet[]) => sets.filter((s) => s.modelRef !== 'builtin:shrub');
    expect(positions(trees(full))).toEqual(positions(run([0, 0, 200, 200], false)));
    expect(positions(full)).toEqual(positions(run([0, 0, 200, 200])));
    expect(positions(shrubs(full))).toEqual(
      positions([...shrubs(run([0, 0, 100, 200])), ...shrubs(run([100, 0, 200, 200]))]),
    );
    expect(shrubs(full).reduce((n, s) => n + s.count, 0)).toBeGreaterThan(100);
    const capped = run([0, 0, 200, 200], true, 40);
    expect(shrubs(capped).reduce((n, s) => n + s.count, 0)).toBe(40);
    expect(positions(trees(capped))).toEqual(positions(trees(full)));
    const all = new Set(positions(shrubs(full)));
    for (const pos of positions(shrubs(capped))) expect(all.has(pos)).toBe(true);
  });

  it('plants gardens from their own pool, by role and quarter by quarter', () => {
    const population = (model: string, weight = 1) => ({
      model,
      weight,
      scale: { min: 1, max: 1 },
      yaw: 'random' as const,
      align: 'up' as const,
    });
    const planted: ScatterDoc = {
      ...doc,
      rules: [
        ...doc.rules,
        {
          id: 'beds',
          classes: ['forest'],
          layer: 'garden',
          densityPerHectare: 3000,
          minSpacing: 0.5,
          populations: [
            population('builtin:bed.a', 3),
            population('builtin:bed.b', 2),
            population('builtin:bed.c', 1),
          ],
        },
        {
          id: 'small_trees',
          classes: ['forest'],
          layer: 'garden',
          densityPerHectare: 40,
          minSpacing: 3,
          populations: [population('builtin:small.a'), population('builtin:small.b')],
        },
      ],
    };
    const req = request([0, 0, 200, 200]);
    const run = (extra: Record<string, number>) =>
      samplePlacements({
        request: req,
        doc: planted,
        pack: identity,
        ground: FLAT_GROUND,
        budget: { ...budget, ...extra },
        tier: 0,
      });
    const garden = (sets: PlacementSet[]) =>
      sets.filter((set) => /:(bed|small)\./.test(set.modelRef));
    const count = (sets: PlacementSet[]) => sets.reduce((sum, set) => sum + set.count, 0);
    // No garden budget, no garden: the layer is closed like the other optional pools.
    expect(garden(run({}))).toEqual([]);
    const tight = run({ maxGardenInstances: 100_000, maxGardenModels: 2 });
    const roomy = run({ maxGardenInstances: 100_000, maxGardenModels: 16 });
    // The canopy keeps its own instances and model slots whatever is planted beneath it.
    expect(positions(tight.filter((set) => !garden([set]).length))).toEqual(positions(sample(req)));
    // By count the beds would take both slots; by role the few small trees keep one.
    const refs = garden(tight).map((set) => set.modelRef);
    expect(refs.some((ref) => ref.includes('small'))).toBe(true);
    expect(refs.some((ref) => ref.includes('bed'))).toBe(true);
    // A species without a slot becomes its rule's kept one: nothing planted is lost.
    expect(count(garden(tight))).toBe(count(garden(roomy)));
    expect(new Set(garden(roomy).map((set) => set.modelRef)).size).toBe(5);
    // The slots are per quarter of the batch, which is what a host draws them by.
    const byQuarter = new Map<number, Set<string>>();
    for (const set of garden(tight))
      for (let index = 0; index < set.count; index++) {
        const offset = index * PLACEMENT_STRIDE;
        const quarter =
          ((set.data[offset] as number) >= 100 ? 1 : 0) +
          ((set.data[offset + 2] as number) >= 100 ? 2 : 0);
        byQuarter.set(quarter, (byQuarter.get(quarter) ?? new Set()).add(set.modelRef));
      }
    expect(byQuarter.size).toBe(4);
    for (const models of byQuarter.values()) expect(models.size).toBeLessThanOrEqual(2);
    // And the pool caps its own instances.
    expect(count(garden(run({ maxGardenInstances: 50, maxGardenModels: 16 })))).toBe(50);
    // Ground may hold its trees and few garden plants: a layer's share is that layer's alone.
    // A hectare of it, so no count reaches the document's own cap.
    const [full, sparse] = [1, 0.25].map((share) => {
      const plot = request([0, 0, 100, 100]);
      return samplePlacements({
        request: {
          ...plot,
          polygons: plot.polygons.map((polygon) => ({ ...polygon, layers: { garden: share } })),
        },
        doc: planted,
        pack: identity,
        ground: FLAT_GROUND,
        budget: { ...budget, maxGardenInstances: 100_000, maxGardenModels: 16 },
        tier: 0,
      });
    }) as [PlacementSet[], PlacementSet[]];
    const share = count(garden(sparse)) / count(garden(full));
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.3);
    const rest = (sets: PlacementSet[]) => positions(sets.filter((set) => !garden([set]).length));
    expect(rest(sparse)).toEqual(rest(full));
  });
});

it('varies crown width independently without reshuffling placements, height, or tint', () => {
  const varied = structuredClone(doc);
  for (const rule of varied.rules)
    for (const population of rule.populations) {
      population.widthScale = { min: 0.7, max: 1.4 };
    }
  const req = request([0, 0, 200, 200]);
  const full = sample(req);
  const run = (bounds = req, tier = 0): PlacementSet[] =>
    samplePlacements({
      request: bounds,
      doc: varied,
      pack: identity,
      ground: FLAT_GROUND,
      budget,
      tier,
    });
  const result = run();
  expect(result).toEqual(run());
  const byPosition = new Map<string, number[]>();
  const ratios = new Set<string>();
  result.forEach((set, setIndex) => {
    const original = full[setIndex] as PlacementSet;
    expect(set.count).toBe(original.count);
    for (let i = 0; i < set.count; i++) {
      const offset = i * PLACEMENT_STRIDE;
      const row = Array.from(set.data.slice(offset, offset + PLACEMENT_STRIDE));
      for (const field of [0, 1, 2, 3, 5, 7, 8, 9])
        expect(row[field]).toBe(original.data[offset + field]);
      const ratio = (row[4] as number) / (row[5] as number);
      expect(ratio).toBeGreaterThanOrEqual(0.7);
      expect(ratio).toBeLessThanOrEqual(1.4);
      expect(row[4]).toBe(row[6]);
      ratios.add(ratio.toFixed(2));
      byPosition.set(`${set.modelRef}:${row[0]},${row[2]}`, row);
    }
  });
  expect(ratios.size).toBeGreaterThan(20);
  for (const subset of [run(req, 1), run(request([0, 0, 100, 200]))]) {
    for (const set of subset)
      for (let i = 0; i < set.count; i++) {
        const row = Array.from(set.data.slice(i * PLACEMENT_STRIDE, (i + 1) * PLACEMENT_STRIDE));
        expect(row).toEqual(byPosition.get(`${set.modelRef}:${row[0]},${row[2]}`));
      }
  }
});

it('stands a fitted plant on each painted crown, kept whole and apart from its layer', () => {
  // A crown in the middle of every 8 m cell, 1 to 2.5 m across the row, painted from brush 0.4
  // in even columns and 0.8 in odd ones.
  const crowns = {
    cells: ([minX, minZ, maxX, maxZ]: [number, number, number, number]) =>
      [Math.floor(minX / 8), Math.floor(minZ / 8), Math.floor(maxX / 8), Math.floor(maxZ / 8)] as [
        number,
        number,
        number,
        number,
      ],
    crown: (i: number, j: number) => ({
      x: i * 8 + 4,
      z: j * 8 + 4,
      radius: 1 + ((i + j) % 4) * 0.5,
      brush: i % 2 === 0 ? 0.4 : 0.8,
      // Where its plant hands the crown back to the ground's paint: a lattice byte over 255.
      reach: ((i * 37 + j * 11) % 256) / 255,
    }),
    // Paved over north of z = 64 (built-up ground).
    open: (_x: number, z: number) => (z < 64 ? 1 : 0),
  };
  const crowned: ScatterDoc = {
    ...doc,
    defaults: { ...doc.defaults, lod: { ...doc.defaults.lod, coverGrowth: 3 } },
    rules: [
      {
        id: 'crowns',
        classes: ['forest', 'heath'],
        layer: 'understory',
        densityPerHectare: 1,
        minSpacing: 1,
        crowns: { forest: 0.6, heath: 1 },
        lod: { keepByTier: [1, 0] },
        populations: [
          {
            model: 'builtin:shrub',
            weight: 1,
            width: 2,
            scale: { min: 1, max: 1 },
            yaw: 'random',
            align: 'up',
          },
        ],
      },
      {
        id: 'brush',
        classes: ['forest'],
        layer: 'understory',
        densityPerHectare: 400,
        minSpacing: 0.5,
        populations: [
          {
            model: 'builtin:bush',
            weight: 1,
            scale: { min: 1, max: 1 },
            yaw: 'random',
            align: 'up',
          },
        ],
      },
    ],
  };
  const run = (
    overrides: Partial<ScatterRequest> = {},
    options: { tier?: number; cap?: number; withCrowns?: boolean; nearCap?: number } = {},
  ) =>
    sampleScatter({
      request: request([0, 0, 128, 128], overrides),
      doc: crowned,
      pack: identity,
      ground: FLAT_GROUND,
      budget: {
        ...budget,
        maxUnderstoryInstances: options.cap ?? 100_000,
        maxUnderstoryModels: 4,
        ...(options.nearCap !== undefined ? { maxNearInstances: options.nearCap } : {}),
      },
      tier: options.tier ?? 0,
      ...(options.withCrowns === false ? {} : { crowns }),
    });
  // The crowns' plants, from the near placements.
  const plants = (sample: ScatterSample, model = 'builtin:shrub') => {
    const rows: number[][] = [];
    const near = sample.near;
    if (near === undefined) return rows;
    const index = near.models.indexOf(model);
    for (let i = 0; i < near.count; i++)
      if (near.model[i] === index)
        rows.push(Array.from(near.data.slice(i * PLACEMENT_STRIDE, (i + 1) * PLACEMENT_STRIDE)));
    return rows;
  };
  const layered = (sample: ScatterSample, model: string) => {
    const rows: number[][] = [];
    for (const set of sample.placements.filter((entry) => entry.modelRef === model))
      for (let i = 0; i < set.count; i++)
        rows.push(Array.from(set.data.slice(i * PLACEMENT_STRIDE, (i + 1) * PLACEMENT_STRIDE)));
    return rows;
  };
  const sample = run();
  const full = plants(sample);
  // Apart from the layer: no crown's plant is among the placements.
  expect(layered(sample, 'builtin:shrub')).toEqual([]);
  // Filed by cell: each plant lies in the 32 m cell its offsets name, cells in order.
  const near = sample.near;
  if (near === undefined) throw new Error('no near placements');
  expect([near.cell, near.columns, near.rows, near.originX, near.originZ]).toEqual([
    32, 4, 4, 0, 0,
  ]);
  expect(near.start[near.columns * near.rows]).toBe(near.count);
  for (let row = 0; row < near.rows; row++)
    for (let column = 0; column < near.columns; column++) {
      const k = row * near.columns + column;
      expect(near.start[k + 1]).toBeGreaterThanOrEqual(near.start[k] as number);
      for (let i = near.start[k] as number; i < (near.start[k + 1] as number); i++) {
        expect(Math.floor((near.data[i * PLACEMENT_STRIDE] as number) / 32)).toBe(column);
        expect(Math.floor((near.data[i * PLACEMENT_STRIDE + 2] as number) / 32)).toBe(row);
        // Each plant carries its crown's reach, exactly, as a byte.
        const ci = ((near.data[i * PLACEMENT_STRIDE] as number) - 4) / 8,
          cj = ((near.data[i * PLACEMENT_STRIDE + 2] as number) - 4) / 8;
        expect(near.reach?.[i]).toBe((ci * 37 + cj * 11) % 256);
      }
    }
  // Forest (brush 0.6) shows only the even columns' crowns, and none on the paved half.
  expect(full.length).toBe(8 * 8);
  for (const [x = 0, , z = 0, , sx = 0, sy = 0, sz = 0] of full) {
    const i = (x - 4) / 8,
      j = (z - 4) / 8;
    expect(Number.isInteger(i) && Number.isInteger(j)).toBe(true);
    expect(i % 2).toBe(0);
    expect(z).toBeLessThan(64);
    // Fitted across to the crown (width 2 at scale 1), and taller by its square root even
    // though the layer is far over its cap and the doc would widen thinned crowns.
    const across = 1 + ((i + j) % 4) * 0.5;
    expect(sx).toBeCloseTo(across, 5);
    expect(sz).toBeCloseTo(across, 5);
    expect(sy).toBeCloseTo(Math.sqrt(across), 5);
  }
  // The appearance class, not the label, chooses the brush: heath paints every crown.
  const heath = plants(
    run({
      polygons: [{ label: 'forest heathland', appearance: 'heath', ring: rect(0, 0, 128, 128) }],
    }),
  );
  expect(heath.length).toBe(16 * 8);
  // A polygon only scatter sees (an inferred yard) does not hide the ground's crowns beneath it,
  // while a mapped one of the same label does.
  const yard = { label: 'yard', ring: rect(0, 0, 128, 40) };
  const base = { label: 'forest', ring: rect(0, 0, 128, 128) };
  expect(plants(run({ polygons: [base, { ...yard, ground: false }] }))).toEqual(full);
  expect(plants(run({ polygons: [base, yard] })).length).toBeLessThan(full.length);
  // Kept whole: neither the host's keep nor a tight understory cap drops one, and the cap
  // still thins the rest of the layer. A closed layer switches the rule off.
  const capped = run({ keep: 0.3 }, { cap: 10 });
  expect(plants(capped)).toEqual(full);
  expect(layered(capped, 'builtin:bush').length).toBe(10);
  expect(plants(run({ keep: 0.3 }, { cap: 0 }))).toEqual([]);
  // Only the batch's near budget bounds them: past it a subset stays, and at 0 none, while the
  // rest of the layer is untouched.
  const bounded = plants(run({}, { nearCap: 20 }));
  expect(bounded.length).toBe(20);
  const fullRows = new Set(full.map((row) => row.join(',')));
  for (const row of bounded) expect(fullRows.has(row.join(','))).toBe(true);
  const none = run({}, { nearCap: 0 });
  expect(none.near).toBeUndefined();
  expect(layered(none, 'builtin:bush')).toEqual(layered(sample, 'builtin:bush'));
  // Off at coarser tiers, and nothing without the host's crowns.
  expect(plants(run({}, { tier: 1 }))).toEqual([]);
  expect(plants(run({}, { withCrowns: false }))).toEqual([]);
  expect(layered(run({}, { withCrowns: false }), 'builtin:bush').length).toBeGreaterThan(0);
  // `samplePlacements` is the layer's placements alone.
  expect(
    samplePlacements({
      request: request([0, 0, 128, 128]),
      doc: crowned,
      pack: identity,
      ground: FLAT_GROUND,
      budget: { ...budget, maxUnderstoryInstances: 100_000, maxUnderstoryModels: 4 },
      tier: 0,
      crowns,
    }),
  ).toEqual(sample.placements);
});

describe('canopy rules', () => {
  const rule = (canopy: { full: number; unknown: number } | undefined): ScatterDoc => {
    const first = doc.rules[0];
    if (first === undefined) throw new Error('expected a rule');
    return {
      ...doc,
      rules: [
        {
          ...first,
          classes: ['forest'],
          densityPerHectare: 60,
          clustering: undefined,
          rows: undefined,
          ...(canopy ? { canopy } : {}),
        },
      ],
    };
  };
  const count = (
    canopy: { full: number; unknown: number } | undefined,
    canopyAt?: (x: number, z: number) => number | undefined,
  ): number =>
    samplePlacements({
      request: request([0, 0, 300, 300]),
      doc: rule(canopy),
      pack: identity,
      ground: FLAT_GROUND,
      budget,
      tier: 0,
      ...(canopyAt ? { canopyAt } : {}),
    }).reduce((sum, set) => sum + set.count, 0);

  it('covers the share it was told of, crowns overlapping', () => {
    const canopy = { full: 0.5, unknown: 0.4 };
    expect(scatterCanopyShare(canopy, 0)).toBe(0);
    expect(scatterCanopyShare(canopy, 0.5)).toBe(1);
    expect(scatterCanopyShare(canopy, 0.8)).toBe(1);
    // Half the crowns cover 1 - sqrt(1 - 0.5) = 29% of the ground, not 25%.
    expect(scatterCanopyShare(canopy, 0.2929)).toBeCloseTo(0.5, 3);
    expect(scatterCanopyShare(canopy, undefined)).toBe(0.4);
  });

  it('plants none where none was seen, all at full cover, and its average unseen', () => {
    const canopy = { full: 0.5, unknown: 0.4 };
    const all = count(undefined);
    expect(all).toBeGreaterThan(200);
    expect(count(canopy, () => 0)).toBe(0);
    expect(count(canopy, () => 0.5)).toBe(all);
    expect(count(canopy)).toBeGreaterThan(all * 0.3);
    expect(count(canopy)).toBeLessThan(all * 0.5);
    // A host that looked at half the area only.
    const half = count(canopy, (x) => (x < 150 ? 0 : 0.5));
    expect(half).toBeGreaterThan(all * 0.4);
    expect(half).toBeLessThan(all * 0.6);
  });

  // A block of houses 14 m across on a 30 m grid, or landmarks standing there.
  const block = (
    kind: 'buildings' | 'landmarks',
    height?: number,
    seen = 0.1,
  ): Array<{ x: number; z: number; wall: number }> => {
    const base = rule({ full: 0.6, unknown: 0.4 });
    const houses = Array.from({ length: 100 }, (_, i): [number, number] => [
      8 + (i % 10) * 30,
      8 + Math.floor(i / 10) * 30,
    ]);
    return samplePlacements({
      request: request([0, 0, 300, 300], {
        exclusions: houses.map(([x, z]) => ({
          kind,
          ring: rect(x, z, x + 14, z + 14),
          radius: 0,
        })),
      }),
      doc: {
        ...base,
        rules: base.rules.map((each) => ({
          ...each,
          standHeight: 20,
          avoid: { roads: 0, buildings: 6, water: 0 },
        })),
      },
      pack: identity,
      ground: FLAT_GROUND,
      budget,
      tier: 0,
      canopyAt: () => seen,
      ...(height === undefined ? {} : { canopyHeightAt: () => height }),
    }).flatMap((set) =>
      Array.from({ length: set.count }, (_, i) => {
        const x = set.data[i * PLACEMENT_STRIDE] ?? 0;
        const z = set.data[i * PLACEMENT_STRIDE + 2] ?? 0;
        const wall = Math.min(
          ...houses.map(([hx, hz]) =>
            Math.hypot(Math.max(hx - x, 0, x - hx - 14), Math.max(hz - z, 0, z - hz - 14)),
          ),
        );
        return { x, z, wall };
      }),
    );
  };

  it('stands the trees seen over a built block in the ground between its buildings', () => {
    // A tenth of the block was seen under trees, roofs and all; a third of it is open to them.
    const field = count({ full: 0.6, unknown: 0.4 }, () => 0.1);
    const between = block('buildings');
    expect(Math.min(...between.map((plant) => plant.wall))).toBeGreaterThan(5);
    expect(between.length).toBeGreaterThan(field * 0.75);
    expect(between.length).toBeLessThan(field * 1.3);
  });

  it('moves trees in between the houses where the open ground cannot hold those seen', () => {
    // At 6 m from every wall a quarter of the block is open: too little for a cover of a third.
    const few = block('buildings', 20, 0.1);
    const many = block('buildings', 20, 0.33);
    expect(many.length).toBeGreaterThan(few.length * 2.5);
    const nearest = Math.min(...many.map((plant) => plant.wall));
    expect(nearest).toBeLessThan(4);
    expect(nearest).toBeGreaterThan(1.7);
    // A landmark's ground is kept open whatever was seen on it.
    expect(Math.min(...block('landmarks', 20, 0.33).map((plant) => plant.wall))).toBeGreaterThan(7);
  });

  it('lets low trees nearer a house than grown ones, but not nearer a landmark', () => {
    const nearest = (plants: ReturnType<typeof block>): number =>
      Math.min(...plants.map((plant) => plant.wall));
    expect(nearest(block('buildings', 20))).toBeGreaterThan(5);
    expect(nearest(block('buildings', 9))).toBeLessThan(4);
    expect(nearest(block('buildings', 9))).toBeGreaterThan(1.7);
    expect(nearest(block('landmarks', 9))).toBeGreaterThan(7);
  });
});

it('gathers a rule along the edge of its own ground, as hedgerow trees stand round a field', () => {
  const first = doc.rules[0];
  if (first === undefined) throw new Error('expected a rule');
  const bounds: [number, number, number, number] = [0, 0, 400, 400];
  // One field wholly inside the request, and one running past its western side.
  const square = (x0: number, z0: number, x1: number, z1: number): Array<[number, number]> => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  const plants = (edges: ScatterDoc['rules'][number]['edges'], canopyAt?: () => number) =>
    samplePlacements({
      request: {
        ...request(bounds),
        polygons: [
          { label: 'field', ring: square(150, 50, 350, 350) },
          { label: 'field', ring: square(0, 50, 100, 350) },
        ],
      },
      doc: {
        ...doc,
        rules: [
          {
            ...first,
            classes: ['field'],
            densityPerHectare: 120,
            clustering: undefined,
            rows: undefined,
            ...(canopyAt ? { canopy: { full: 0.5, unknown: 0 } } : {}),
            ...(edges ? { edges } : {}),
          },
        ],
      },
      pack: identity,
      ground: FLAT_GROUND,
      budget: { ...budget, maxInstances: 100_000, maxInstancesPerRule: 100_000 },
      tier: 0,
      ...(canopyAt ? { canopyAt } : {}),
    }).flatMap((set) =>
      Array.from({ length: set.count }, (_, i): [number, number] => [
        set.data[i * PLACEMENT_STRIDE] ?? 0,
        set.data[i * PLACEMENT_STRIDE + 2] ?? 0,
      ]),
    );
  const all = plants(undefined);
  const hedged = plants({ within: 10, gain: 1, inside: 0 });
  // The clipped side at x = 0 is the request's, not the field's.
  const edge = ([x, z]: [number, number]): boolean =>
    z < 60 || z > 340 || (x < 200 ? x > 90 && x < 160 : x > 340);
  expect(hedged).toEqual(all.filter(edge));
  expect(hedged.length).toBeGreaterThan(80);
  // A tenth of the ground seen under trees: they all stand at the edge, as many as were seen.
  const seen = plants(undefined, () => 0.1);
  const gathered = plants({ within: 10, gain: 4, inside: 0 }, () => 0.1);
  expect(gathered.every(edge)).toBe(true);
  expect(gathered.length).toBeGreaterThan(seen.length * 0.5);
  expect(plants({ within: 10, gain: 4, inside: 0 }, () => 0)).toEqual([]);
  // Ground of other classes is planted evenly.
  expect(plants({ within: 10, gain: 4, inside: 0, classes: ['farmland'] })).toEqual(all);
  expect(plants({ within: 10, gain: 1, inside: 0, classes: ['field'] })).toEqual(hedged);
});
