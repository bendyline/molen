/**
 * Container terminals: stacks behind a quay and gantry cranes on it, laid out where a tile names a
 * port or where built-up evidence well above its footprints lies by deep water; nowhere else.
 */
import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import {
  FLAT_GROUND,
  generateWorldgenBatch,
  PLACEMENT_STRIDE,
} from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import {
  APRON,
  containerYards,
  containerYardsAround,
  MOST_STACKS,
  mayHoldContainerYard,
  tileQuays,
  tileYardFences,
  YARD_REACH,
} from '../src/kernel/container-yards';
import { semanticTileToBatch, type TileGeometry } from '../src/kernel/semantic-adapter';
import { loadDefaultPack } from './helpers/pack';

const pack = await loadDefaultPack();
const SIZE = 1000;
function geometry(z = 0, overrides: Partial<TileGeometry> = {}): TileGeometry {
  return {
    level: 15,
    x: 0,
    z,
    originX: 4_000_000,
    originZ: 3_000_000 + z * SIZE,
    size: SIZE,
    metersPerUnit: 1,
    levelBelowMax: 0,
    ...overrides,
  };
}
/** World units per ground meter at the fixtures' latitude (about 25°). */
const METER = Math.cosh(3_000_500 / 6_378_137);
const rectangle = (u0: number, v0: number, u1: number, v1: number): TerrainSemanticPolygon => ({
  outer: [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ],
});
/** Land west of a straight quay at `shore` (tile units), open water east of it. */
function terminal(
  options: { shore?: number; built?: number; water?: number } = {},
): TerrainSemanticTile {
  const shore = options.shore ?? 0.6;
  const tile = createEmptyTerrainSemanticTile();
  tile.water.push({
    class: 'ocean',
    polygons: [rectangle(shore, -0.02, options.water ?? 1.02, 1.02)],
  });
  // GHSL-like evidence, 8 x 8 cells: the land read 45% built (containers), the water none.
  const values: number[] = [];
  for (let row = 0; row < 8; row++)
    for (let column = 0; column < 8; column++)
      values.push((column + 0.5) / 8 < shore ? (options.built ?? 0.45) : 0);
  tile.builtUp = { source: 'test', year: 2020, columns: 8, rows: 8, box: [0, 0, 1, 1], values };
  return tile;
}
const stacksOf = (yards: ReturnType<typeof containerYards>) =>
  yards.props.filter((prop) => prop.identity.startsWith('port:box:'));
const cranePartsOf = (yards: ReturnType<typeof containerYards>) =>
  yards.props.filter((prop) => prop.identity.startsWith('port:crane:'));

describe('container yards', () => {
  it('finds the quay: a long straight shore with deep water off it', () => {
    const quays = tileQuays(terminal(), geometry());
    expect(quays).toHaveLength(1);
    const [quay] = quays;
    // Land is west of the shore.
    expect(quay?.land[0]).toBeCloseTo(-1, 6);
    // A canal 50 m across is no berth, however straight.
    expect(tileQuays(terminal({ water: 0.6 + (50 * METER) / SIZE }), geometry())).toHaveLength(0);
  });

  it('stacks containers in blocks behind the apron and stands cranes on the quay', () => {
    const tile = terminal(),
      before = structuredClone(tile);
    const yards = containerYards(tile, geometry());
    expect(tile).toEqual(before);
    const stacks = stacksOf(yards);
    // Observed: 4,000 stacks (the most a tile draws) and 7 cranes along 900 m of quay.
    expect(yards.stacks).toBeGreaterThan(800);
    expect(yards.cranes).toBeGreaterThanOrEqual(4);
    expect(new Set(yards.props.map((prop) => prop.identity)).size).toBe(yards.props.length);
    const shore = 0.6 * SIZE;
    for (const stack of stacks) {
      const [x, z] = stack.at;
      // On this tile, on land, behind the apron, never lifted.
      expect(x).toBeGreaterThanOrEqual(0);
      expect(z).toBeGreaterThanOrEqual(0);
      expect(z).toBeLessThan(SIZE);
      expect((shore - x) / METER).toBeGreaterThan(APRON - 0.1);
      expect(stack.lift).toBeUndefined();
      const [width, height, length] = (stack.scale as [number, number, number]).map(
        (value) => value / METER,
      );
      expect(width).toBeCloseTo(2.44, 2);
      expect([6.06, 12.19].some((value) => Math.abs(length - value) < 0.01)).toBe(true);
      expect(height / 2.59).toBeCloseTo(Math.round(height / 2.59), 3);
      expect(Math.round(height / 2.59)).toBeGreaterThanOrEqual(1);
      expect(Math.round(height / 2.59)).toBeLessThanOrEqual(5);
    }
    // Plants keep off the blocks.
    expect(yards.exclusions.length).toBeGreaterThan(0);
    // Crane beams: a boom reaching over the water, lifted; its middle over the quay.
    const parts = cranePartsOf(yards);
    const booms = parts.filter((part) => (part.scale?.[2] ?? 0) / METER > 100);
    expect(booms).toHaveLength(yards.cranes);
    for (const boom of booms) {
      expect((boom.lift ?? 0) / METER).toBeCloseTo(40, 3);
      expect(boom.at[0]).toBeLessThan(shore);
      // It reaches past the edge over the water by most of its outreach.
      expect(boom.at[0] + (boom.scale?.[2] ?? 0) / 2).toBeGreaterThan(shore + 40 * METER);
    }
  });

  it('is the same on every call and gives each stack to one tile', () => {
    const north = containerYards(terminal(), geometry(0));
    expect(containerYards(terminal(), geometry(0))).toEqual(north);
    const south = containerYards(terminal(), geometry(1));
    const ids = new Set(north.props.map((prop) => prop.identity));
    expect(south.props.some((prop) => ids.has(prop.identity))).toBe(false);
    // Rows run on across the edge: the stacks either side share their distances from the quay.
    const depths = (yards: ReturnType<typeof containerYards>, near: (z: number) => boolean) =>
      new Set(
        stacksOf(yards)
          .filter((stack) => near(stack.at[1]))
          .map((stack) => Math.round(stack.at[0])),
      );
    const above = depths(north, (z) => z > SIZE - 40);
    const below = depths(south, (z) => z < 40);
    const shared = [...above].filter((x) => below.has(x));
    expect(shared.length).toBeGreaterThan(above.size / 2);
    // A seed re-rolls the colors.
    const seeded = containerYards(terminal(), geometry(0), { seed: 7 });
    expect(seeded.props.map((prop) => prop.color)).not.toEqual(
      north.props.map((prop) => prop.color),
    );
  });

  it('leaves ordinary waterfronts alone', () => {
    // Little evidence over the footprints: no yard, no cranes.
    expect(containerYards(terminal({ built: 0.12 }), geometry()).props).toEqual([]);
    // No evidence at all.
    const bare = terminal();
    delete bare.builtUp;
    expect(containerYards(bare, geometry()).props).toEqual([]);
    // A park on the shore.
    const park = terminal();
    park.landcover.push({ class: 'park', polygons: [rectangle(-0.02, -0.02, 0.6, 1.02)] });
    expect(containerYards(park, geometry()).props).toEqual([]);
    // A residential street behind the quay: frontage for houses, not a yard.
    const street = terminal();
    street.transportation.push({
      class: 'minor_road',
      subclass: 'residential',
      lines: [
        [
          [0.55, -0.02],
          [0.55, 1.02],
        ],
      ],
    });
    expect(stacksOf(containerYards(street, geometry()))).toEqual([]);
    // A lot by the shore, 10 m along it, in a park: a few slots of yard are no yard.
    const lot = terminal();
    const along = (10 * METER) / SIZE,
      deep = ((APRON + 30) * METER) / SIZE;
    lot.landcover.push({
      class: 'park',
      polygons: [
        {
          ...rectangle(-0.02, -0.02, 0.6, 1.02),
          holes: [rectangle(0.6 - deep, 0.5, 0.6, 0.5 + along).outer],
        },
      ],
    });
    expect(containerYards(lot, geometry()).props).toEqual([]);
  });

  it('yards a mapped port without evidence, and ends at a public road', () => {
    const port = terminal();
    delete port.builtUp;
    port.landcover.push({
      class: 'industrial',
      subclass: 'port',
      polygons: [rectangle(-0.02, -0.02, 0.6, 1.02)],
    });
    expect(containerYards(port, geometry()).stacks).toBeGreaterThan(800);
    const fenced = terminal();
    fenced.transportation.push({
      class: 'major_road',
      subclass: 'primary',
      lines: [
        [
          [0.45, -0.02],
          [0.45, 1.02],
        ],
      ],
    });
    const yards = containerYards(fenced, geometry());
    expect(yards.stacks).toBeGreaterThan(200);
    for (const stack of stacksOf(yards)) expect(stack.at[0]).toBeGreaterThan(0.45 * SIZE);
  });

  it("lays out yard whose quay lies in the next tile, and ends it at that tile's fence", () => {
    // The quay 150 m into the east tile; the west tile all land, read 45% built, with no water
    // of its own: alone it finds no quay and stays bare.
    const east = terminal({ shore: 0.15 });
    const eastGeom = geometry(0, { x: 1, originX: 4_000_000 + SIZE });
    const west = createEmptyTerrainSemanticTile();
    west.builtUp = {
      source: 'test',
      year: 2020,
      columns: 8,
      rows: 8,
      box: [0, 0, 1, 1],
      values: new Array<number>(64).fill(0.45),
    };
    const westGeom = geometry(0);
    expect(mayHoldContainerYard(west)).toBe(true);
    expect(containerYards(west, westGeom).stacks).toBe(0);
    const facts = (tile: TerrainSemanticTile, geom: TileGeometry) => ({
      geom,
      quays: tileQuays(tile, geom),
      fences: tileYardFences(tile, geom),
    });
    const around = containerYardsAround(westGeom, [facts(east, eastGeom)]);
    expect(around?.quays).toHaveLength(1);
    // The east tile's quay in the west tile's frame: 150 m past its east edge.
    expect(around?.quays[0]?.a[0]).toBeCloseTo(SIZE + 0.15 * SIZE, 6);
    const yards = containerYards(west, westGeom, { around });
    const stacks = stacksOf(yards);
    expect(yards.stacks).toBeGreaterThan(200);
    const quayX = SIZE + 0.15 * SIZE;
    for (const stack of stacks) {
      expect(stack.at[0]).toBeGreaterThanOrEqual(0);
      expect(stack.at[0]).toBeLessThan(SIZE);
      expect((quayX - stack.at[0]) / METER).toBeLessThanOrEqual(YARD_REACH);
    }
    // No cranes: the quay is the east tile's, and so are its cranes.
    expect(yards.cranes).toBe(0);
    // The rows carry on across the edge: the stacks either side share their rows (world z).
    const eastYards = containerYards(east, eastGeom, {
      around: containerYardsAround(eastGeom, [facts(west, westGeom)]),
    });
    const rows = (
      list: ReturnType<typeof stacksOf>,
      geom: TileGeometry,
      near: (x: number) => boolean,
    ) =>
      new Set(
        list
          .filter((stack) => near(stack.at[0]))
          .map((stack) => (geom.originZ + stack.at[1]).toFixed(3)),
      );
    const eastRows = rows(stacksOf(eastYards), eastGeom, (x) => x < 30);
    const westRows = rows(stacks, westGeom, (x) => x > SIZE - 30);
    expect(eastRows.size).toBeGreaterThan(20);
    const shared = [...westRows].filter((row) => eastRows.has(row));
    expect(shared.length).toBeGreaterThan(westRows.size * 0.8);
    const ids = new Set(eastYards.props.map((prop) => prop.identity));
    expect(yards.props.some((prop) => ids.has(prop.identity))).toBe(false);
    // A public road 20 m inside the east tile, past the 15 m the west tile sees of it, is the
    // terminal's fence: the west tile's yard ends there too.
    east.transportation.push({
      class: 'major_road',
      subclass: 'primary',
      lines: [
        [
          [(20 * METER) / SIZE, -0.02],
          [(20 * METER) / SIZE, 1.02],
        ],
      ],
    });
    const fenced = containerYardsAround(westGeom, [facts(east, eastGeom)]);
    expect(fenced?.fences.length).toBeGreaterThan(0);
    expect(containerYards(west, westGeom, { around: fenced }).stacks).toBe(0);
    // A tile with no evidence of building and no port is never asked.
    expect(mayHoldContainerYard(createEmptyTerrainSemanticTile())).toBe(false);
    // Nothing reaches a tile from quays out of reach.
    expect(
      containerYardsAround(geometry(0, { x: -2, originX: 4_000_000 - 2 * SIZE }), [
        facts(east, eastGeom),
      ]),
    ).toBeUndefined();
  });

  it('keeps to its share of the instances', () => {
    expect(containerYards(terminal(), geometry(), { maxStacks: 100 }).stacks).toBe(100);
    expect(containerYards(terminal(), geometry(), { maxStacks: 1e9 }).stacks).toBeLessThanOrEqual(
      MOST_STACKS,
    );
    // Coarser tiles draw none.
    expect(containerYards(terminal(), geometry(0, { levelBelowMax: 1 })).props).toEqual([]);
  });

  it('reaches the batch with the buildings, cranes lifted, and plants kept off the blocks', () => {
    const tile = terminal();
    const built = semanticTileToBatch(tile, geometry(), {
      pack,
      budgets: { maxInstances: 2000 },
      features: { buildings: true, scatter: false },
    });
    const port = (built.props ?? []).filter((prop) => prop.identity.startsWith('port:'));
    const stacks = port.filter((prop) => prop.identity.startsWith('port:box:'));
    // Two fifths of the tile's 2,000 instances.
    expect(
      new Set(stacks.map((prop) => prop.identity.split(':').slice(0, 6).join(':'))).size,
    ).toBeLessThanOrEqual(800);
    const output = generateWorldgenBatch({ ...built, ground: FLAT_GROUND });
    // Stacks are drawn as containers (tiers, doors), crane beams as plain boxes.
    const containers = output.placements.find(
      (set) => set.setId === 'mapped:builtin:box.containers',
    );
    const boxes = output.placements.find((set) => set.setId === 'mapped:builtin:box');
    expect(containers?.count).toBe(stacks.length);
    expect(boxes?.count).toBe(port.length - stacks.length);
    let highest = 0;
    for (let i = 0; i < (boxes?.count ?? 0); i++)
      highest = Math.max(highest, boxes?.data[i * PLACEMENT_STRIDE + 1] as number);
    expect(highest / METER).toBeGreaterThan(60);
    const planted = semanticTileToBatch(tile, geometry(), {
      pack,
      features: { buildings: false, scatter: true },
    });
    expect(planted.props?.some((prop) => prop.identity.startsWith('port:'))).toBe(false);
    const ring = JSON.stringify(containerYards(tile, geometry()).exclusions[0]?.ring);
    expect(
      planted.scatter?.exclusions.some((exclusion) => JSON.stringify(exclusion.ring) === ring),
    ).toBe(true);
  });
});
