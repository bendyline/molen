/**
 * Tower setbacks, finished tops, glass tints and facade rhythms: what keeps a generated skyline
 * from reading as straight extrusions with bare lids, in one glass and one rhythm.
 */

import { validateByKind } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import type { ArchStyleDoc } from '../../src/kernel/archstyle-types';
import { coveredParts } from '../../src/kernel/batch';
import { generateBuilding } from '../../src/kernel/building';
import { glazingFraction } from '../../src/kernel/distant-look';
import { buildFacade } from '../../src/kernel/facade';
import { analyzeFootprint, toLocal } from '../../src/kernel/footprint';
import { distancePointToRing, pointInRing } from '../../src/kernel/geometry2d';
import { GLASS_TINTS, glassLuminance, glassTone } from '../../src/kernel/glass-tint';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import { placeProps } from '../../src/kernel/props';
import { resolveBuildingRecipe, WINDOW_GLASS } from '../../src/kernel/recipe';
import { aspectSeed } from '../../src/kernel/seed';
import {
  planSetbacks,
  planTowerTop,
  setbackHeights,
  TOWER_TOP_MIN_HEIGHT,
} from '../../src/kernel/tower-tops';
import {
  type BuildingRequest,
  FLAT_GROUND,
  type MaterialSlot,
  type MeshBuffers,
  type Vec2,
} from '../../src/kernel/types';
import '../../src/kernel';
import { testStyle } from '../helpers/pack';

const PACK = { name: 'test', version: '1' };
const OUTLINE: Vec2[] = [
  [0, 0],
  [36, 0],
  [36, 28],
  [0, 28],
];
const FRAME = analyzeFootprint(OUTLINE).frame;

function towerStyle(
  setbacks: Array<{ aboveHeight: number; inset: number }> = [
    { aboveHeight: 40, inset: 3 },
    { aboveHeight: 70, inset: 3 },
  ],
  windows: 'grid' | 'punched' = 'grid',
): ArchStyleDoc {
  const raw = testStyle('test.pack.tower') as Record<string, Record<string, unknown>>;
  const parsed = validateByKind('archstyle' as never, {
    ...raw,
    massing: {
      ...raw.massing,
      floorHeight: { min: 3.6, max: 3.6 },
      heightFallback: [{ levels: { min: 30, max: 30 } }],
      wings: {
        split: 'none',
        maxWingSpan: 300,
        minWingArea: 1,
        secondaryHeightScale: { min: 1, max: 1 },
      },
      setbacks,
    },
    roof: {
      ...raw.roof,
      perWing: false,
      complexFootprint: 'flat',
      choices: [
        { type: 'flat', weight: 1, parapet: { height: { min: 0.8, max: 0.8 }, thickness: 0.4 } },
      ],
    },
    facade: {
      ...raw.facade,
      windows: { ...(raw.facade?.windows as object), style: windows },
    },
  });
  if (!parsed.ok) throw new Error(parsed.formatted);
  return parsed.value as ArchStyleDoc;
}

function build(doc: ArchStyleDoc, request: Partial<BuildingRequest>, tier = 0) {
  const builder = new MeshBufferBuilder();
  const result = generateBuilding(
    {
      request: { identity: 't:1', labels: ['building'], outline: OUTLINE, ...request },
      style: doc,
      pack: PACK,
      ground: FLAT_GROUND,
      tier,
    },
    builder,
  );
  return { result, mesh: builder.finalize() };
}

function vertices(mesh: MeshBuffers, slots: readonly MaterialSlot[]): number[][] {
  const seen = new Set<number>();
  for (const group of mesh.groups) {
    if (!slots.includes(group.slot)) continue;
    for (let i = group.start; i < group.start + group.count; i++)
      seen.add(mesh.indices[i] as number);
  }
  return [...seen].map((i) => Array.from(mesh.positions.subarray(i * 3, i * 3 + 3)));
}

const near = (a: number, b: number): boolean => Math.abs(a - b) < 0.02;

describe('tower setbacks', () => {
  it('steps a tall tower in at floor lines, each stage inside the last, keeping its height', () => {
    const { result, mesh } = build(towerStyle(), { height: 110 });
    expect(result.record?.roof).toBe('flat');
    const recipe = result.recipe;
    if (recipe === undefined) throw new Error('no recipe');
    const walls = vertices(mesh, ['wall']);
    // The outer faces stop at the first step, the first stage's at the second.
    const topAt = (x: number): number =>
      Math.max(...walls.filter((p) => near(p[0] as number, x)).map((p) => p[1] as number));
    const podium = topAt(0);
    const second = topAt(3);
    expect(podium).toBeGreaterThan(36);
    expect(podium).toBeLessThan(44);
    expect(second).toBeGreaterThan(66);
    expect(second).toBeLessThan(74);
    expect(topAt(36)).toBeCloseTo(podium, 5);
    // Each step is a floor line of the final storey grid.
    for (const step of [podium, second]) {
      const floors = (step - recipe.groundFloorHeight) / recipe.floorHeight;
      expect(Math.abs(floors - Math.round(floors))).toBeLessThan(1e-6);
    }
    // The top stage rises to the eave, inside both insets; nothing solid stands past the mapped
    // height (only a spire's trim may).
    expect(topAt(6)).toBeGreaterThan(90);
    const solid = vertices(mesh, ['wall', 'roof']).map((p) => p[1] as number);
    expect(Math.max(...solid)).toBeLessThanOrEqual(110 + 1e-6);
    for (const p of walls) {
      if ((p[1] as number) <= second + 0.01) continue;
      // Above the second step: the top stage (6 m in) or its finished top, never the outline.
      expect(p[0] as number).toBeGreaterThan(5.9);
      expect(p[0] as number).toBeLessThan(30.1);
    }
  });

  it('plans the same stages and top at every tier, only the detail changes', () => {
    const doc = towerStyle();
    const roofs = [0, 1, 2].map((tier) =>
      vertices(build(doc, { identity: 't:7', height: 120 }, tier).mesh, ['roof', 'wall'])
        .map((p) => p.map((v) => Math.round(v * 100)).join(','))
        .filter((key, index, all) => all.indexOf(key) === index)
        .sort(),
    );
    const heights = roofs.map((keys) => Math.max(...keys.map((k) => Number(k.split(',')[1]))));
    expect(heights[1]).toBe(heights[0]);
    expect(heights[2]).toBe(heights[0]);
    const top = (keys: string[]): string[] => keys.filter((k) => Number(k.split(',')[1]) > 6000);
    expect(top(roofs[2] as string[])).toEqual(top(roofs[0] as string[]));
  });

  it('skips a step that would leave a sliver, a courtyard, a cut piece or a short building', () => {
    const thin: Vec2[] = [
      [0, 0],
      [60, 0],
      [60, 13],
      [0, 13],
    ];
    const frame = analyzeFootprint(thin).frame;
    expect(
      planSetbacks(thin, [], [{ aboveHeight: 40, inset: 4 }], frame, 120, 3.6),
    ).toBeUndefined();
    const court: Vec2[] = [
      [10, 10],
      [10, 18],
      [26, 18],
      [26, 10],
    ];
    expect(
      planSetbacks(OUTLINE, [court], [{ aboveHeight: 40, inset: 3 }], FRAME, 120, 3.6),
    ).toBeUndefined();
    expect(
      planSetbacks(OUTLINE, [], [{ aboveHeight: 40, inset: 3 }], FRAME, 44, 3.6),
    ).toBeUndefined();
    const plan = planSetbacks(OUTLINE, [], [{ aboveHeight: 40, inset: 3 }], FRAME, 120, 3.6);
    expect(plan?.rings).toHaveLength(2);
    for (const point of plan?.rings[1] ?? []) {
      expect(pointInRing(point, OUTLINE)).toBe(true);
      expect(distancePointToRing(point, OUTLINE)).toBeGreaterThan(2.9);
    }
    // A cut piece of a larger shape keeps its plain walls: every wall vertex on the outline.
    const { mesh } = build(towerStyle(), { height: 110, clipped: true, seamEdges: [0] });
    for (const p of vertices(mesh, ['wall'])) {
      const onOutline = near(p[0] as number, 0) || near(p[0] as number, 36);
      expect(onOutline || near(p[2] as number, 0) || near(p[2] as number, 28)).toBe(true);
    }
  });

  it('snaps steps upward and below the eave even on a squeezed storey grid', () => {
    const plan = planSetbacks(
      OUTLINE,
      [],
      [
        { aboveHeight: 40, inset: 3 },
        { aboveHeight: 47, inset: 2 },
      ],
      FRAME,
      120,
      3.6,
    );
    // The second step is under two floors above the first: it is skipped.
    expect(plan?.rings).toHaveLength(2);
    const both = planSetbacks(
      OUTLINE,
      [],
      [
        { aboveHeight: 40, inset: 3 },
        { aboveHeight: 70, inset: 2 },
      ],
      FRAME,
      120,
      3.6,
    );
    if (both === undefined) throw new Error('no plan');
    const heights = setbackHeights(both, 0, 52, 4.5, 3.6);
    expect(heights[0]).toBeLessThan(heights[1] as number);
    expect(heights[1]).toBeLessThanOrEqual(52 - 3.6 + 1e-9);
  });
});

describe('tower tops', () => {
  it('finishes every tall flat roof inside its parapet, never a low one', () => {
    expect(
      planTowerTop({
        roof: OUTLINE,
        frame: FRAME,
        height: 20,
        floorHeight: 3.6,
        parapet: 0.4,
        salt: 1,
      }),
    ).toBeUndefined();
    for (let salt = 0; salt < 60; salt++) {
      const height = TOWER_TOP_MIN_HEIGHT + (salt % 6) * 25;
      const plan = planTowerTop({
        roof: OUTLINE,
        frame: FRAME,
        height,
        floorHeight: 3.6,
        parapet: 0.4,
        salt,
      });
      if (plan === undefined) throw new Error(`no top for ${salt}`);
      expect(plan.body).toBeGreaterThan(2);
      expect(plan.body).toBeLessThanOrEqual(height * 0.22 + 1e-9);
      // Box corners are in the footprint frame, clear of the parapet by the margin (1.5 m here).
      const local = OUTLINE.map((p) => toLocal(FRAME, p));
      for (const box of plan.boxes) {
        for (const [du, dv] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ] as const) {
          const corner: Vec2 = [box.at[0] + du * box.hu, box.at[1] + dv * box.hv];
          expect(pointInRing(corner, local)).toBe(true);
          expect(distancePointToRing(corner, local)).toBeGreaterThan(1.4);
        }
      }
      for (const tier of plan.tiers)
        for (const point of tier.ring)
          expect(distancePointToRing(point, OUTLINE)).toBeGreaterThan(1.3);
      expect(plan.keepOut.length).toBeGreaterThan(0);
    }
  });

  it('draws more than one form across a skyline, the same one every time for a building', () => {
    const forms = new Set<string>();
    for (let salt = 0; salt < 80; salt++) {
      const request = {
        roof: OUTLINE,
        frame: FRAME,
        height: 130,
        floorHeight: 3.6,
        parapet: 0.4,
        salt,
      };
      const plan = planTowerTop(request);
      forms.add(plan?.form ?? 'none');
      expect(planTowerTop(request)).toEqual(plan);
    }
    expect([...forms].sort()).toEqual(['penthouse', 'plant', 'spire', 'stepped']);
  });

  it("keeps a mapped tower's plant room within its height; only a spire rises past it", () => {
    const doc = towerStyle([]);
    let spires = 0;
    for (let index = 0; index < 24; index++) {
      const { result, mesh } = build(doc, { identity: `t:top-${index}`, height: 130 });
      const solid = vertices(mesh, ['wall', 'roof']).map((p) => p[1] as number);
      expect(Math.max(...solid)).toBeLessThanOrEqual(130 + 1e-6);
      // Something stands on the main roof: the top's body reaches the mapped height.
      expect(Math.max(...solid)).toBeGreaterThan(129.9);
      const trim = Math.max(...vertices(mesh, ['trim']).map((p) => p[1] as number));
      if (trim > 130.01) spires++;
      expect(result.record?.height).toBe(130);
    }
    expect(spires).toBeGreaterThan(0);
  });

  it('finds room for a top on an L-shaped roof, clear of its inner corner', () => {
    // An L whose bounds' middle and centroid both sit by the inner corner.
    const ell: Vec2[] = [
      [0, 0],
      [34, 0],
      [34, 9],
      [12, 9],
      [12, 22],
      [0, 22],
    ];
    const frame = analyzeFootprint(ell).frame;
    const local = ell.map((p) => toLocal(frame, p));
    let topped = 0;
    for (let salt = 0; salt < 30; salt++) {
      const plan = planTowerTop({
        roof: ell,
        frame,
        height: 120,
        floorHeight: 3.6,
        parapet: 0.4,
        salt,
      });
      if (plan === undefined) continue;
      topped++;
      for (const box of plan.boxes)
        for (const [du, dv] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ] as const) {
          const corner: Vec2 = [box.at[0] + du * box.hu, box.at[1] + dv * box.hv];
          expect(pointInRing(corner, local)).toBe(true);
          expect(distancePointToRing(corner, local)).toBeGreaterThan(1.4);
        }
    }
    expect(topped).toBe(30);
  });

  it('keeps roof props off the plant room', () => {
    const plan = planTowerTop({
      roof: OUTLINE,
      frame: FRAME,
      height: 40,
      floorHeight: 3.6,
      parapet: 0.4,
      salt: 3,
    });
    const keepOut = plan?.keepOut ?? [];
    expect(keepOut.length).toBe(1);
    const placed: Array<{ x: number; z: number }> = [];
    placeProps(
      [
        {
          id: 'hvac',
          model: 'builtin:box',
          anchor: 'roof-flat',
          count: 40,
          scale: 1,
          spacing: 2,
          margin: 1,
          yaw: 'fixed',
          lodTier: 1,
          color: [1, 1, 1],
        },
      ],
      {
        outline: OUTLINE,
        holes: [],
        keepOut,
        eave: 40,
        parapetHeight: 0.8,
        ridges: [],
        frameYaw: 0,
        salt: 1,
      },
      placed as never[],
    );
    expect(placed.length).toBeGreaterThan(5);
    for (const prop of placed) {
      expect(pointInRing([prop.x, prop.z], keepOut[0] as Vec2[])).toBe(false);
      expect(distancePointToRing([prop.x, prop.z], keepOut[0] as Vec2[])).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('glass tints and facade rhythms', () => {
  it('keeps every tint at the untinted glass value, changing hue only', () => {
    const glass = glassLuminance(WINDOW_GLASS);
    for (const tone of Object.values(GLASS_TINTS))
      expect(Math.abs(glassLuminance(tone) / glass - 1)).toBeLessThan(0.06);
    for (let seed = 0; seed < 50; seed++) {
      const tone = glassTone('grid', [0.7, 0.7, 0.7], seed);
      expect(Math.abs(glassLuminance(tone) / glass - 1)).toBeLessThan(0.01);
      expect(glassTone('grid', [0.7, 0.7, 0.7], seed)).toEqual(tone);
    }
  });

  it('shows curtain walls in four glasses, punched windows only in the cool ones', () => {
    const warm = (seeds: number, style: string, wall: [number, number, number]): number => {
      let count = 0;
      for (let seed = 0; seed < seeds; seed++) {
        const tone = glassTone(style, wall, seed);
        if (tone[0] > tone[2]) count++;
      }
      return count;
    };
    expect(warm(200, 'punched', [0.8, 0.6, 0.5])).toBe(0);
    const onWarmWalls = warm(200, 'grid', [0.8, 0.6, 0.5]);
    const onCoolWalls = warm(200, 'grid', [0.5, 0.6, 0.8]);
    expect(onCoolWalls).toBeGreaterThan(0);
    // Bronze glass goes with warm walls more often.
    expect(onWarmWalls).toBeGreaterThan(onCoolWalls);
  });

  it('keeps to the tints a style lists, whatever its walls', () => {
    for (let seed = 0; seed < 200; seed++) {
      const tone = glassTone('grid', [0.8, 0.6, 0.5], seed, ['blue-grey', 'green-grey']);
      expect(tone[0]).toBeLessThan(tone[2]);
    }
    expect(glassTone('grid', [0.8, 0.6, 0.5], 7, [])).toEqual(
      glassTone('grid', [0.8, 0.6, 0.5], 7),
    );
  });

  it('gives grid facades more than one rhythm, each close to a curtain wall of glass', () => {
    const doc = towerStyle([]);
    const piers = new Set<number>();
    const tints = new Set<string>();
    for (let index = 0; index < 40; index++) {
      const request: BuildingRequest = {
        identity: `t:rhythm-${index}`,
        labels: ['building'],
        outline: OUTLINE,
        levels: 12,
      };
      const recipe = resolveBuildingRecipe(doc, PACK, request, analyzeFootprint(OUTLINE), 0);
      piers.add(Math.round((recipe.facade.windows?.pier ?? 0.3) * 100));
      tints.add(recipe.parts.window.color.map((c) => c.toFixed(2)).join(','));
      // Piers and spandrels take a little glass from the plain curtain wall's grid, never much.
      const glazing = glazingFraction(recipe);
      const windows = recipe.facade.windows as NonNullable<typeof recipe.facade.windows>;
      const curtain = glazingFraction({
        ...recipe,
        facade: { ...recipe.facade, windows: { ...windows, pier: undefined, spandrel: undefined } },
      });
      expect(glazing / curtain).toBeGreaterThan(0.8);
      expect(glazing / curtain).toBeLessThan(1.02);
    }
    expect(piers.size).toBeGreaterThan(3);
    expect(tints.size).toBeGreaterThan(10);
    // The rhythm and tint have their own seed streams: the glass draw is the building's `glass`.
    expect(aspectSeed('x', 'glass')).not.toBe(aspectSeed('x', 'facade'));
  });

  it('dresses only the floors of an upper stage, on the grid counted from the wall base', () => {
    const out = new MeshBufferBuilder();
    const stats = buildFacade(
      {
        rings: [OUTLINE],
        base: 0,
        from: 40.5,
        topAt: () => 70.5,
        floorHeight: 3.6,
        groundFloorHeight: 4.5,
        bayWidth: 3,
        cornerMargin: 0.5,
        salt: 1,
        windows: {
          style: 'grid',
          width: 2,
          height: 2,
          sill: 0.5,
          probabilityPerBay: 1,
          groundFloor: 'storefront',
        },
        bands: { baseHeight: 0.5, floorLines: true, corniceHeight: 0 },
        window: { slot: 'window', ref: 'palette:#ffffff', color: [0.5, 0.6, 0.71] },
        trim: { slot: 'trim', ref: 'palette:#ffffff', color: [0.8, 0.8, 0.8] },
      },
      out,
    );
    const mesh = out.finalize();
    expect(stats.storefronts).toBe(0);
    const glass = vertices(mesh, ['window']).map((p) => p[1] as number);
    expect(Math.min(...glass)).toBeGreaterThan(40.5);
    expect(Math.max(...glass)).toBeLessThan(70.5);
    // Rows start on the stage's lowest floor line: 4.5 + 10 floors of 3.6 m.
    expect(Math.min(...glass)).toBeCloseTo(40.5 + 0.3, 5);
    // No base band at the ledge, and no floor line on it.
    const trim = vertices(mesh, ['trim']).map((p) => p[1] as number);
    expect(Math.min(...trim)).toBeGreaterThan(40.5 + 0.5);
  });
});

describe('tops on building parts and terrace rows', () => {
  const square = (x0: number, z0: number, size: number): Vec2[] => [
    [x0, z0],
    [x0 + size, z0],
    [x0 + size, z0 + size],
    [x0, z0 + size],
  ];
  const part = (outline: Vec2[], height: number, minHeight?: number): BuildingRequest => ({
    identity: `p:${outline[0]?.join(',')}:${height}`,
    labels: ['building'],
    outline,
    groundOutline: outline,
    height,
    ...(minHeight !== undefined ? { minHeight } : {}),
  });

  it('marks a part covered when another stands on it or rises through it, never a neighbour', () => {
    const podium = part(square(0, 0, 40), 30);
    const tower = part(square(10, 10, 20), 120);
    const stacked = part(square(50, 0, 30), 60, 30);
    const base = part(square(50, 0, 30), 30);
    const neighbour = part(square(80, 0, 20), 90);
    const floating = part(square(0, 60, 20), 120, 80);
    const under = part(square(0, 60, 20), 40);
    const covered = coveredParts([podium, tower, stacked, base, neighbour, floating, under]);
    // The tower rises through the podium; the stacked part stands on the base.
    expect([...covered].sort()).toEqual([0, 3]);
  });

  it('finishes a terrace row and a raised part, keeping a raised part most of its wall', () => {
    const doc = towerStyle([]);
    const row = build(doc, { identity: 't:row', height: 80, partyEdges: [1] });
    const rowTop = Math.max(...vertices(row.mesh, ['wall', 'roof']).map((p) => p[1] as number));
    // The plant room stands on the row building's roof and its top is the mapped top.
    expect(rowTop).toBeGreaterThan(79.9);
    expect(rowTop).toBeLessThanOrEqual(80 + 1e-6);
    const roofs = (mesh: MeshBuffers): number =>
      new Set(vertices(mesh, ['roof']).map((p) => Math.round((p[1] as number) * 10))).size;
    const raised = build(doc, {
      identity: 't:raised',
      groundOutline: OUTLINE,
      height: 100,
      minHeight: 70,
    });
    const recipe = raised.result.recipe;
    if (recipe === undefined) throw new Error('no recipe');
    // Its own wall is 30 m: the top takes at most 35% of it.
    expect(recipe.totalHeight).toBeGreaterThan(30 * 0.65 - 1e-6);
    expect(roofs(raised.mesh)).toBeGreaterThan(1);
    const covered = generateBuilding(
      {
        request: {
          identity: 't:raised',
          labels: ['building'],
          outline: OUTLINE,
          groundOutline: OUTLINE,
          height: 100,
          minHeight: 70,
        },
        style: doc,
        pack: PACK,
        ground: FLAT_GROUND,
        tier: 0,
        roofCovered: true,
      },
      new MeshBufferBuilder(),
    );
    // Covered, the same part keeps its whole wall and a bare roof.
    expect(covered.recipe?.totalHeight).toBeGreaterThan(recipe.totalHeight);
  });
});
