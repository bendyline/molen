import { readFile } from 'node:fs/promises';
import {
  createEmptyTerrainSemanticTile,
  type TerrainLandcoverFeature,
} from '@bendyline/molen-terrain/kernel';
import { FLAT_GROUND, samplePlacements } from '@bendyline/molen-worldgen/kernel';
import polygonClipping from 'polygon-clipping';
import { describe, expect, it } from 'vitest';
import {
  agricultureStage,
  continuousStage,
  fieldOrientation,
  prepareAgricultureTile,
  withAgricultureRules,
} from '../src/kernel/agriculture';
import { projectWgs84 } from '../src/kernel/projection';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';
import { createRegionalEnvironment } from '../src/kernel/regional-environment';
import { scatterRequestFromTile } from '../src/kernel/semantic-adapter';
import { worldgenTileBudgetForQuality } from '../src/kernel/tile-budgets';

const json = async (file: string) =>
  JSON.parse(await readFile(new URL(`../../../content/ecology/${file}`, import.meta.url), 'utf8'));
const catalog = regionalCatalogSchema.parse(await json('regional.catalog.json'));
const environment = createRegionalEnvironment(
  { atlas: await json('ecoregions.json'), catalogs: [catalog] },
  1,
);
const [x, z] = projectWgs84(-93.9, 42.02);
const geom = {
  level: 15,
  x: 0,
  z: 0,
  originX: x,
  originZ: z,
  size: 100,
  metersPerUnit: 1,
  levelBelowMax: 0,
};
const polygon: TerrainLandcoverFeature['polygons'][number] = {
  outer: [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ],
};
const tileWith = (feature: Partial<TerrainLandcoverFeature> = {}) => ({
  ...createEmptyTerrainSemanticTile(),
  landcover: [{ id: 'field-17', class: 'farmland', polygons: [polygon], ...feature }],
});

describe('agricultural regions', () => {
  it('uses observed crops before geographic defaults and keeps source provenance', () => {
    const selected = prepareAgricultureTile(tileWith({ crop: 'rice' }), geom, environment);
    expect(selected.tile.landcover[0]?.cultivation).toMatchObject({
      crop: 'molen.ecology.crop.rice',
      evidence: 'mapped',
    });
    const classified = prepareAgricultureTile(
      tileWith({
        crop: 'maize',
        agriculture: {
          fieldId: 'source:17',
          source: 'WorldCereal-v100',
          year: 2021,
          confidence: 0.9,
        },
      }),
      geom,
      environment,
    );
    expect(classified.tile.landcover[0]?.cultivation).toMatchObject({
      evidence: 'classified',
      source: 'WorldCereal-v100',
      year: 2021,
    });
    const low = prepareAgricultureTile(
      tileWith({
        crop: 'rice',
        agriculture: { fieldId: 'source:17', source: 'classification', confidence: 0.3 },
      }),
      geom,
      environment,
    );
    expect(low.tile.landcover[0]?.cultivation?.evidence).toBe('inferred');
  });
  it('retains mapped field identity, rows and crop through adjacent clipping', () => {
    const tile = tileWith({
      agriculture: {
        fieldId: 'same-field',
        source: 'survey',
        anchor: [-93.9, 42.02],
        rowAngle: 27,
      },
    });
    const left = prepareAgricultureTile(tile, geom, environment);
    const right = prepareAgricultureTile(tile, { ...geom, originX: x + 100 }, environment);
    expect(left.tile.landcover[0]?.cultivation).toEqual(right.tile.landcover[0]?.cultivation);
    expect(left.rules).toEqual(right.rules);
    expect(prepareAgricultureTile(left.tile, geom, environment)).toEqual(left);
  });
  it('never converts natural habitat or a farmyard into crops', () => {
    for (const kind of ['forest', 'scrub', 'residential', 'farmyard', 'park']) {
      const tile = tileWith({ class: kind });
      const result = prepareAgricultureTile(tile, geom, environment);
      expect(result.rules).toHaveLength(0);
      expect(result.tile).toEqual(tile);
    }
  });
  it('reads which fields are grass and which are crops from classified cover', () => {
    const [wx, wz] = projectWgs84(-4.2, 53.1);
    const wales = { ...geom, originX: wx, originZ: wz };
    const profile = environment.agricultureAt(wx, wz).agriculture;
    // The land under each field, laid beneath it as a package's cover evidence is.
    const on = (cover: string | undefined, id: string, polygons = [polygon]) => {
      const tile = tileWith({ id });
      const classified = { id: `cover:${cover}`, class: cover ?? '', evidence: 'classified' };
      return prepareAgricultureTile(
        cover === undefined
          ? tile
          : {
              ...tile,
              landcover: [
                { ...classified, polygons } as TerrainLandcoverFeature,
                ...tile.landcover,
              ],
            },
        wales,
        environment,
      );
    };
    const cropOf = (prepared: ReturnType<typeof on>) =>
      prepared.tile.landcover.find(({ evidence }) => evidence !== 'classified')?.cultivation;
    const ids = Array.from({ length: 24 }, (_, i) => `${i}-field-${i * 7919}`);
    const crops = (cover?: string, polygons?: (typeof polygon)[]) =>
      new Set(ids.map((id) => cropOf(on(cover, id, polygons))?.crop));
    const pasture = 'molen.ecology.crop.pasture';
    expect(crops().size).toBeGreaterThan(1);
    expect([...crops('grassland')]).toEqual([pasture]);
    expect(crops('farmland').has(pasture)).toBe(false);
    // Woods beside the field say nothing of it, nor does grass over a corner.
    expect(crops('forest')).toEqual(crops());
    const corner = {
      outer: [
        [0, 0],
        [0.4, 0],
        [0.4, 0.4],
        [0, 0.4],
      ] as [number, number][],
    };
    expect(crops('grassland', [corner])).toEqual(crops());
    // Grass takes the region's own color, not one green for the world.
    expect(profile?.pasture).toMatch(/^#/);
    expect(cropOf(on('grassland', 'field-3'))?.color).toBe(profile?.pasture);
    const once = on('grassland', 'field-3');
    expect(prepareAgricultureTile(once.tile, wales, environment)).toEqual(once);
  });
  it('selects agricultural regional overrides independently of natural vegetation', () => {
    const selection = environment.agricultureAt(...projectWgs84(-93.99, 42.03));
    expect(selection.agricultureProfile).toBe('molen.ecology.agriculture.corn_belt');
    expect(selection.agriculture?.crops.slice(0, 2).map((entry) => entry.crop)).toEqual([
      'molen.ecology.crop.maize',
      'molen.ecology.crop.soybean',
    ]);
    for (const name of [
      'cerrado_pampas',
      'indus_gangetic',
      'east_african_highland',
      'australian_wheatbelt',
    ])
      expect(
        catalog.profiles.some((profile) => profile.id === `molen.ecology.agriculture.${name}`),
      ).toBe(true);
  });
  it('keeps surface-only pasture from reviving legacy farmland scatter', () => {
    const prepared = prepareAgricultureTile(tileWith({ crop: 'pasture' }), geom, environment);
    expect(prepared.rules).toHaveLength(0);
    const base = environment.scatter([x, z, x + 100, z + 100]);
    if (!base) throw new Error('Missing regional scatter');
    const rule = base.doc.rules[0];
    if (!rule) throw new Error('Missing regional scatter rule');
    const legacy = {
      ...base,
      acceptsRule: () => true,
      doc: {
        ...base.doc,
        rules: [
          {
            ...rule,
            id: 'legacy.farmland',
            classes: ['farmland'],
            densityPerHectare: 1000,
          },
        ],
      },
    };
    const scatter = withAgricultureRules(legacy, prepared.rules);
    if (!scatter) throw new Error('Missing agriculture scatter');
    expect(
      samplePlacements({
        ...legacy,
        request: scatterRequestFromTile(prepared.tile, geom, base.doc.defaults.avoid, 1),
        ground: FLAT_GROUND,
        tier: 0,
        budget: worldgenTileBudgetForQuality('high', 0),
      }).length,
    ).toBeGreaterThan(0);
    expect(
      samplePlacements({
        ...scatter,
        request: scatterRequestFromTile(prepared.tile, geom, base.doc.defaults.avoid, 1),
        ground: FLAT_GROUND,
        tier: 0,
        budget: worldgenTileBudgetForQuality('high', 0),
      }),
    ).toHaveLength(0);
  });
  it('fills ordinary farmland with coherent crop rows while respecting holes and budgets', () => {
    const hole: typeof polygon.outer = [
      [0.4, 0.4],
      [0.6, 0.4],
      [0.6, 0.6],
      [0.4, 0.6],
    ];
    const prepared = prepareAgricultureTile(
      tileWith({ crop: 'maize', polygons: [{ ...polygon, holes: [hole] }] }),
      geom,
      environment,
    );
    const scatter = withAgricultureRules(
      environment.scatter([x, z, x + 100, z + 100]),
      prepared.rules,
    );
    if (!scatter) throw new Error('Missing agriculture scatter');
    const budget = worldgenTileBudgetForQuality('high', 0);
    if (budget.maxAgricultureInstances === undefined)
      throw new Error('Missing agriculture instance budget');
    const result = samplePlacements({
      ...scatter,
      request: scatterRequestFromTile(prepared.tile, geom, scatter.doc.defaults.avoid, 1),
      ground: FLAT_GROUND,
      tier: 0,
      budget,
    });
    const placements = result.filter((entry) => entry.modelRef.includes('maize'));
    expect(placements.length).toBeGreaterThan(0);
    let count = 0;
    for (const entry of placements)
      for (let i = 0; i < entry.data.length; i += 10) {
        count++;
        const px = entry.data[i],
          pz = entry.data[i + 2];
        if (px === undefined || pz === undefined) throw new Error('Missing placement coordinates');
        expect(px > 40 && px < 60 && pz > 40 && pz < 60).toBe(false);
      }
    expect(count).toBeLessThanOrEqual(budget.maxAgricultureInstances);
  });
  it('covers every habitat, supplies three annual forms, and shifts coarse seasons by hemisphere', () => {
    // Shore profiles (debris on beaches) are not habitats.
    expect(
      catalog.profiles
        .filter((profile) => profile.shore === undefined)
        .every((profile) => profile.agriculture),
    ).toBe(true);
    const corn = environment.library.crops.get('molen.ecology.crop.maize');
    if (!corn?.variants) throw new Error('Missing maize variants');
    expect(corn.variants).toHaveLength(3);
    expect(agricultureStage(corn, 4, -100)).toBe('sown');
    expect(agricultureStage(corn, 10, 100)).toBe('sown');
    expect(agricultureStage(corn, 1, -100)).toBe('stubble');
    expect(agricultureStage(corn, 1, -100, true)).toBe('mature');
    expect(agricultureStage(corn, 2, 100, true, { sowingMonth: 2, harvestMonth: 8 })).toBe('sown');
    for (const model of corn.variants)
      for (const stage of ['sown', 'growing', 'ripe', 'stubble'])
        expect(environment.library.plants[`${model}.${stage}`]).toBeDefined();
  });
});

describe('smallholdings', () => {
  // Tokyo's western fringe, where GSI's photographs show plots of a few hundred square meters.
  const [tx, tz] = projectWgs84(139.47, 35.53);
  const tokyo = { ...geom, originX: tx, originZ: tz, size: 800 };
  type Point = [number, number];
  /** Meters about the tile's middle, turned `degrees` from east towards south, as tile [0, 1]. */
  const turned = (points: Point[], degrees = 30, size = 800): Point[] => {
    const r = (degrees * Math.PI) / 180;
    return points.map(([u, v]) => [
      0.5 + (u * Math.cos(r) - v * Math.sin(r)) / size,
      0.5 + (u * Math.sin(r) + v * Math.cos(r)) / size,
    ]);
  };
  // A 200 × 120 m field with a notch out of one corner.
  const notched: Point[] = [
    [-100, -60],
    [100, -60],
    [100, 60],
    [0, 60],
    [0, 0],
    [-100, 0],
  ];
  const area = (ring: readonly Point[]) =>
    Math.abs(
      ring.reduce((sum, a, i) => {
        const b = ring[(i + 1) % ring.length] as Point;
        return sum + a[0] * b[1] - b[0] * a[1];
      }, 0),
    ) / 2;
  const landArea = (features: readonly TerrainLandcoverFeature[]) =>
    features.reduce(
      (sum, feature) =>
        sum +
        feature.polygons.reduce(
          (inner, p) =>
            inner +
            area(p.outer as Point[]) -
            (p.holes ?? []).reduce((h, hole) => h + area(hole as Point[]), 0),
          0,
        ),
      0,
    );

  it("finds a field's main direction from its own edges, not the tile's", () => {
    expect(fieldOrientation([{ outer: turned(notched) }])).toBe(30);
    expect(fieldOrientation([{ outer: turned(notched, 117) }])).toBe(27);
    // A strip at 20 degrees clipped by the tile's left edge: that edge says nothing of the field.
    const [cos, sin, tan] = [Math.cos(Math.PI / 9), Math.sin(Math.PI / 9), Math.tan(Math.PI / 9)];
    const corner: Point = [0.3 - 0.1 * sin, 0.2 + 0.3 * tan + 0.1 * cos];
    expect(
      fieldOrientation([
        { outer: [[0, 0.2], [0.3, 0.2 + 0.3 * tan], corner, [0, corner[1] - corner[0] * tan]] },
      ]),
    ).toBe(20);
    expect(fieldOrientation([])).toBeUndefined();
  });

  it('divides a Japanese field into plots along its edges, each with its own crop', () => {
    const outer = turned(notched);
    const prepared = prepareAgricultureTile(
      tileWith({ polygons: [{ outer }] }),
      tokyo,
      environment,
    );
    const plots = prepared.tile.landcover;
    expect(plots.length).toBeGreaterThan(10);
    // The plots cover the field exactly, no more and no less.
    expect(landArea(plots)).toBeCloseTo(area(outer), 9);
    for (const plot of plots) {
      const cultivation = plot.cultivation;
      if (!cultivation) throw new Error('A plot without cultivation');
      expect(cultivation.source).toBe('molen.ecology.agriculture.japanese_smallholding');
      expect(cultivation.fieldId.startsWith('map:field-17/plot:')).toBe(true);
      expect(cultivation.planting).toBeDefined();
      // The region's dark andosol, not the crops' generic loam.
      expect(cultivation.soil).toBe('#565350');
      expect(cultivation.rowAngle % 90).toBe(30);
    }
    expect(new Set(plots.map((plot) => plot.cultivation?.crop)).size).toBeGreaterThan(1);
    expect(new Set(plots.map((plot) => plot.cultivation?.stage)).size).toBeGreaterThan(1);
    // Plots sown alike share one scatter rule.
    expect(prepared.rules.length).toBeLessThan(plots.length);
    // Prepared again, the plots come back as they are.
    expect(prepareAgricultureTile(prepared.tile, tokyo, environment)).toEqual(prepared);
  });

  it('divides a field crossing a tile edge the same way on both sides', () => {
    // A 300 × 140 m field turned 30 degrees, centered on the edge between two tiles.
    const field = turned(
      [
        [-150, -70],
        [150, -70],
        [150, 70],
        [-150, 70],
      ],
      30,
    ).map(([u, v]): Point => [tx + 400 + (u - 0.5) * 800, tz + 400 + (v - 0.5) * 800]);
    const pieces = [0, 800].map((dx) => {
      const left = tx + 400 + dx - 800;
      const box: Point[] = [
        [left, tz],
        [left + 800, tz],
        [left + 800, tz + 800],
        [left, tz + 800],
      ];
      const [outer] = polygonClipping.intersection([field], [box])[0] ?? [];
      if (!outer) throw new Error('The field misses a tile');
      const tileGeom = { ...tokyo, originX: left };
      const local = outer.slice(0, -1).map(([x, z]): Point => [(x - left) / 800, (z - tz) / 800]);
      return prepareAgricultureTile(
        tileWith({ polygons: [{ outer: local }] }),
        tileGeom,
        environment,
      ).tile.landcover;
    });
    const [west = [], east = []] = pieces;
    const eastById = new Map(east.map((plot) => [plot.cultivation?.fieldId, plot.cultivation]));
    const shared = west.filter((plot) => eastById.has(plot.cultivation?.fieldId));
    expect(shared.length).toBeGreaterThan(2);
    for (const plot of shared) {
      const other = eastById.get(plot.cultivation?.fieldId);
      expect({ ...other, fieldId: '' }).toEqual({ ...plot.cultivation, fieldId: '' });
    }
    expect(landArea(west) + landArea(east)).toBeCloseTo((300 * 140) / (800 * 800), 9);
  });

  it('keeps coarser tiles and other regions whole', () => {
    const outer = turned(notched);
    const coarse = prepareAgricultureTile(
      tileWith({ polygons: [{ outer }] }),
      { ...tokyo, level: 13 },
      environment,
    );
    expect(coarse.tile.landcover).toHaveLength(1);
    expect(coarse.tile.landcover[0]?.cultivation?.planting).toBeUndefined();
    // Iowa farms whole fields.
    const iowa = prepareAgricultureTile(tileWith({ polygons: [{ outer }] }), geom, environment);
    expect(iowa.tile.landcover).toHaveLength(1);
    expect(iowa.tile.landcover[0]?.cultivation?.soil).toBe('#685b50');
  });

  it("keeps a continuous crop's plots at their own stages whatever the month", async () => {
    const vegetables = environment.library.crops.get('molen.ecology.crop.vegetables');
    expect(vegetables?.continuous).toBe(true);
    const stages = new Set(
      Array.from({ length: 40 }, (_, index) => continuousStage(`map:1/plot:${index}`)),
    );
    expect([...stages].sort()).toEqual(['growing', 'mature', 'sown', 'stubble']);
    const inMonth = async (vegetationMonth: number) => {
      const seasonal = createRegionalEnvironment(
        {
          atlas: await json('ecoregions.json'),
          catalogs: [catalog],
          vegetationMonth,
        },
        1,
      );
      return prepareAgricultureTile(
        tileWith({ polygons: [{ outer: turned(notched) }] }),
        tokyo,
        seasonal,
      ).tile.landcover.map((plot) => plot.cultivation);
    };
    const [january, july] = [await inMonth(1), await inMonth(7)];
    january.forEach((winter, index) => {
      const summer = july[index];
      if (winter?.crop === 'molen.ecology.crop.vegetables')
        expect(summer?.stage).toBe(winter.stage);
      // Paddy follows its calendar: cleared in January, growing in July.
      if (winter?.crop === 'molen.ecology.crop.rice') {
        expect(winter.stage).toBe('stubble');
        expect(summer?.stage).toBe('growing');
      }
    });
  });
});
