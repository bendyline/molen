import {
  createEmptyTerrainSemanticTile,
  type TerrainBuildingFeature,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import type { BuildingRequest, ResolvedStylePack, Vec2 } from '@bendyline/molen-worldgen/kernel';
import { FLAT_GROUND, generateWorldgenBatch, ringArea } from '@bendyline/molen-worldgen/kernel';
import { beforeAll, describe, expect, it } from 'vitest';
import { joinBuildingStacks, type StackCandidate } from '../src/kernel/building-stacks';
import { semanticTileToBatch, type TileGeometry } from '../src/kernel/semantic-adapter';
import { loadDefaultPack } from './helpers/pack';

const square = (x: number, z: number, side: number): Vec2[] => [
  [x, z],
  [x + side, z],
  [x + side, z + side],
  [x, z + side],
];
const octagon = (x: number, z: number, radius: number): Vec2[] =>
  Array.from({ length: 8 }, (_, index): Vec2 => {
    const angle = ((index + 0.5) * Math.PI) / 4;
    return [x + radius * Math.cos(angle), z + radius * Math.sin(angle)];
  });
const building = (
  identity: string,
  outline: Vec2[],
  extra: Partial<BuildingRequest> = {},
): BuildingRequest => ({ identity, labels: ['building'], outline, ...extra });
const candidates = (
  ...requests: (BuildingRequest | [BuildingRequest, string])[]
): StackCandidate[] =>
  requests.map((entry) => {
    const [request, religion] = Array.isArray(entry) ? entry : [entry, undefined];
    return {
      request,
      area: ringArea(request.outline),
      ...(religion !== undefined ? { religion } : {}),
    };
  });

describe('a tower mapped as stages', () => {
  it('is one tower: its stages capped, one material and street, a spire on the top one', () => {
    // The Oude Kerk's: a square base to 30 m, octagons to 40 m and to 58 m.
    const base = building('base', square(0, 0, 10), {
      labels: ['church'],
      height: 30,
      streetIdentity: 'street:a',
    });
    const middle = building('middle', octagon(5, 5, 4.2), {
      labels: ['church'],
      minHeight: 30,
      height: 40,
      streetIdentity: 'street:b',
    });
    const top = building('top', octagon(5, 5, 2.8), {
      labels: ['church'],
      minHeight: 40,
      height: 58,
    });
    joinBuildingStacks(candidates(base, middle, top), { regionOf: () => 'library.lowlands' });
    expect(base.stack).toEqual({ capped: true, tower: true });
    expect(middle.stack).toEqual({ capped: true, tower: true });
    expect(top.stack).toEqual({ tower: true, spire: 0.6 });
    for (const stage of [base, middle, top]) {
      expect(stage.materialIdentity).toBe('base');
      expect(stage.streetIdentity).toBe('street:a');
    }
    // Tiers of openings, about one to 11 m of each stage.
    expect([base.levels, middle.levels, top.levels]).toEqual([3, 1, 2]);
  });

  it("joins an untyped tower against a church to it, in the church's labels and style", () => {
    // The Westertoren: five `building:part=yes` stages against the Westerkerk's hall.
    const hall = building('hall', square(10, 0, 30), {
      labels: ['church'],
      height: 15,
      style: 'regional.lowland.worship',
      night: { row: 'work' },
    });
    const base = building('tower', square(0, 10, 10), {
      labels: ['building', 'attached'],
      height: 40,
      style: 'regional.lowland.apartments',
    });
    const stages = [
      building('stage:1', square(1, 11, 8), { minHeight: 40, height: 52 }),
      building('stage:2', octagon(5, 15, 3.6), { minHeight: 52, height: 64 }),
      building('stage:3', octagon(5, 15, 2.2), { minHeight: 64, height: 82 }),
    ];
    joinBuildingStacks(candidates(hall, base, ...stages));
    expect(base.labels).toEqual(['church', 'attached']);
    for (const piece of [base, ...stages]) {
      expect(piece.labels[0]).toBe('church');
      expect(piece.style).toBe('regional.lowland.worship');
      expect(piece.night).toEqual({ row: 'work' });
      expect(piece.stack?.tower).toBe(true);
      // One building with the hall, the largest piece.
      expect(piece.materialIdentity).toBe('hall');
    }
    expect(hall.materialIdentity).toBe('hall');
    expect(stages.map((stage) => stage.stack?.capped)).toEqual([true, true, undefined]);
    expect(stages[2]?.stack?.spire).toBeGreaterThan(0);
    expect(hall.stack).toBeUndefined();
  });

  it('caps and joins the stages of any building, a tower only when slender, never a spire', () => {
    const podium = building('podium', square(0, 0, 20), { height: 20 });
    const upper = building('upper', square(3, 3, 14), { minHeight: 20, height: 30 });
    // A canopy over open ground stands on nothing.
    const canopy = building('canopy', square(40, 0, 10), { minHeight: 5, height: 8 });
    joinBuildingStacks(candidates(podium, upper, canopy));
    expect(podium.stack).toEqual({ capped: true });
    expect(upper.stack).toBeUndefined();
    expect(upper.materialIdentity).toBe('podium');
    expect(canopy.stack).toBeUndefined();
    expect(canopy.materialIdentity).toBeUndefined();
    // A clock tower in two stages and no place of worship near it.
    const shaft = building('shaft', square(0, 0, 5), { height: 25 });
    const belfry = building('belfry', square(0.5, 0.5, 4), { minHeight: 25, height: 35 });
    joinBuildingStacks(candidates(shaft, belfry));
    expect(shaft.stack).toEqual({ capped: true, tower: true });
    expect(belfry.stack).toEqual({ tower: true });
    expect(belfry.levels).toBe(1);
    // Storeys a basemap's height was written from are tiered as if unknown; a mapped count stays.
    const written = building('written', square(0, 0, 5), { height: 26, levels: 8 });
    const counted = building('counted', square(20, 0, 5), { height: 26, levels: 8 });
    const top = (x: number) =>
      building(`top:${x}`, square(x + 0.5, 0.5, 4), { minHeight: 26, height: 35 });
    joinBuildingStacks([
      { request: written, area: 25, levelsFromHeight: true },
      ...candidates(counted, top(0), top(20)),
    ]);
    expect(written.stack?.tower).toBe(true);
    expect(written.levels).toBe(2);
    expect(counted.stack?.tower).toBe(true);
    expect(counted.levels).toBe(8);
  });

  it('joins a stage reaching past the one under it, and what stands under it, as one building', () => {
    // The Hawaii State Capitol: two chambers to 10 m and columns to 20 m under an office block
    // (10-20 m), a slab over the whole footprint reaching past the block (20-25 m), a smaller
    // storey (25-30 m) and a `roof` part (30-31 m). The style rules gave its stages three styles.
    const chamber = building('chamber', square(10, 10, 20), {
      height: 10,
      style: 'hawaiian.commercial',
    });
    const column = building('column', square(-8, 30, 1.2), {
      height: 20,
      style: 'hawaiian.commercial.compact',
    });
    const block = building('block', square(0, 0, 70), {
      minHeight: 10,
      height: 20,
      style: 'hawaiian.commercial.open',
    });
    const slab = building('slab', square(-10, -10, 90), {
      minHeight: 20,
      height: 25,
      style: 'hawaiian.commercial.open',
    });
    const storey = building('storey', square(2, 2, 66), {
      minHeight: 25,
      height: 30,
      style: 'hawaiian.commercial.compact',
    });
    const roof = building('roof', square(20, 20, 29), {
      labels: ['roof'],
      minHeight: 30,
      height: 31,
      style: 'generic.commercial',
    });
    joinBuildingStacks(candidates(chamber, column, block, slab, storey, roof));
    expect([chamber, column, block, slab].map((piece) => piece.stack)).toEqual([
      { capped: true },
      { capped: true },
      { capped: true },
      { capped: true },
    ]);
    // Under a fifth of it covered, the top storey keeps its roof.
    expect(storey.stack).toBeUndefined();
    for (const piece of [chamber, column, block, slab, storey, roof]) {
      // The largest chamber on the ground is the building's own; the block is its largest stage.
      expect(piece.materialIdentity).toBe('chamber');
      expect(piece.style).toBe('hawaiian.commercial.open');
    }
    // A `roof` part says what it is, not what the building is.
    expect(storey.labels).toEqual(['building']);
    expect(roof.labels).toEqual(['roof']);
  });

  it('leaves a stage that a smaller one only sits on with its roof', () => {
    const nave = building('nave', square(0, 0, 30), { labels: ['church'], height: 20 });
    // A lantern on the ridge: a twentieth of the roof.
    const lantern = building('lantern', square(14, 14, 3), {
      labels: ['church'],
      minHeight: 20,
      height: 24,
    });
    joinBuildingStacks(candidates(nave, lantern));
    expect(nave.stack).toBeUndefined();
    expect(lantern.materialIdentity).toBe('nave');
  });
});

describe('a place of worship', () => {
  it('builds its touching pieces of one material and style, the largest one’s', () => {
    const nave = building('nave', square(0, 0, 30), {
      labels: ['church'],
      height: 20,
      style: 'a.worship',
      streetIdentity: 'street:nave',
    });
    const chapel = building('chapel', square(30.5, 5, 8), {
      labels: ['church'],
      height: 9,
      style: 'b.worship',
    });
    const across = building('across', square(80, 0, 20), {
      labels: ['church'],
      height: 15,
      style: 'b.worship',
    });
    joinBuildingStacks(candidates(nave, chapel, across));
    expect(chapel.materialIdentity).toBe('nave');
    expect(chapel.style).toBe('a.worship');
    expect(chapel.streetIdentity).toBe('street:nave');
    expect(across.materialIdentity).toBeUndefined();
    expect(across.style).toBe('b.worship');
  });

  it('puts the crown its use would generate on its mapped tower instead', () => {
    const hall = () =>
      building('hall', square(8, 0, 30), { labels: ['church'], height: 18, crown: ['spire'] });
    const alone = hall();
    joinBuildingStacks(candidates(alone));
    expect(alone.crown).toEqual(['spire']);
    const nave = hall();
    const tower = building('tower', square(0, 8, 8), { labels: ['church'], height: 45 });
    joinBuildingStacks(candidates(nave, tower));
    expect(nave.crown).toBeUndefined();
    // A tower of one piece: the spire takes no more than its top two fifths.
    expect(tower.stack).toEqual({ tower: true, spire: 0.4 });
    expect(tower.levels).toBe(4);
  });

  it("caps a mosque's untyped minaret with a cone and keeps the hall's dome", () => {
    const hall = building('hall', square(4, 0, 24), {
      labels: ['place_of_worship', 'building'],
      height: 12,
      crown: ['dome', 'minaret'],
    });
    const minaret = building('minaret', square(0, 0, 3), { height: 30 });
    joinBuildingStacks(candidates([hall, 'muslim'], minaret));
    expect(hall.crown).toEqual(['dome']);
    expect(minaret.labels).toEqual(['place_of_worship']);
    // 1.6 times its width over its height.
    expect(minaret.stack?.spire).toBeCloseTo((1.6 * 3) / 30, 9);
  });

  it("keeps a domed tradition's tower roof, and a squat tower's with the hall's crown", () => {
    const nave = building('nave', square(8, 0, 30), { labels: ['church'], height: 18 });
    const tower = building('tower', square(0, 8, 8), { labels: ['church'], height: 45 });
    joinBuildingStacks(candidates(nave, tower), { regionOf: () => 'library.greece' });
    expect(tower.stack).toEqual({ tower: true });
    // Beside a campanile's church, a belfry's low pyramid: 0.6 times the width.
    const campanile = building('campanile', square(0, 8, 8), { labels: ['church'], height: 45 });
    joinBuildingStacks(candidates({ ...nave }, campanile), { regionOf: () => 'library.italy' });
    expect(campanile.stack?.spire).toBeCloseTo((0.6 * 8) / 45, 9);
    // A square tower a little over the nave is a tower too: tiers of openings and a spire.
    const hall = building('hall', square(12, 0, 30), {
      labels: ['church'],
      height: 16,
      crown: ['spire'],
    });
    const squat = building('squat', square(0, 10, 12), { labels: ['church'], height: 32 });
    // A transept as tall is a wing, not a tower.
    const transept = building('transept', [
      [12, 30],
      [24, 30],
      [24, 34],
      [12, 34],
    ]);
    transept.labels = ['church'];
    transept.height = 20;
    joinBuildingStacks(candidates(hall, squat, transept));
    expect(squat.stack?.tower).toBe(true);
    expect(squat.stack?.spire).toBeGreaterThan(0);
    expect(transept.stack).toBeUndefined();
    expect(hall.crown).toBeUndefined();
  });
});

describe('stacks through the adapter', () => {
  let pack: ResolvedStylePack;
  beforeAll(async () => {
    pack = await loadDefaultPack();
  }, 60_000);
  const SIZE = 800;
  const box = (cx: number, cz: number, half: number) => ({
    outer: [
      [(cx - half) / SIZE, (cz - half) / SIZE],
      [(cx + half) / SIZE, (cz - half) / SIZE],
      [(cx + half) / SIZE, (cz + half) / SIZE],
      [(cx - half) / SIZE, (cz + half) / SIZE],
    ] as [number, number][],
  });
  const feature = (
    id: string,
    half: number,
    extra: Partial<TerrainBuildingFeature>,
    cx = 400,
  ): TerrainBuildingFeature => ({
    id,
    class: 'building_part',
    polygons: [box(cx, 400, half)],
    ...extra,
  });

  it("builds an untyped tower's stages against a church as its tower, ending in a spire", () => {
    const tile: TerrainSemanticTile = {
      ...createEmptyTerrainSemanticTile(),
      buildings: [
        feature('hall', 15, { class: 'building', subclass: 'church', height: 18 }, 420),
        feature('base', 5, { height: 40 }),
        feature('belfry', 4, { minHeight: 40, height: 52 }),
        feature('spire', 2.5, { minHeight: 52, height: 70 }),
      ],
    };
    const geom: TileGeometry = {
      level: 15,
      x: 0,
      z: 0,
      originX: 0,
      originZ: 0,
      size: SIZE,
      metersPerUnit: 1,
      levelBelowMax: 0,
    };
    const batch = semanticTileToBatch(tile, geom, { pack }, FLAT_GROUND);
    const byHeight = (height: number) =>
      batch.buildings.find((request) => request.height === height) as BuildingRequest;
    const [hall, base, belfry, spire] = [18, 40, 52, 70].map(byHeight);
    expect(base?.stack).toEqual({ capped: true, tower: true });
    expect(belfry?.stack).toEqual({ capped: true, tower: true });
    expect(spire?.stack?.spire).toBeGreaterThan(0);
    for (const stage of [base, belfry, spire]) {
      expect(stage?.labels).toEqual(expect.arrayContaining(['place_of_worship', 'church']));
      expect(stage?.style).toBe(hall?.style);
      expect(stage?.materialIdentity).toBe(hall?.identity);
    }
    const records = generateWorldgenBatch({ ...batch, ground: FLAT_GROUND }).records;
    const roofOf = (request: BuildingRequest | undefined) =>
      records.find((record) => record.identity === request?.identity)?.roof;
    expect(roofOf(spire)).toBe('spire');
    expect(roofOf(base)).toBe('flat');
  });
});
