import { describe, expect, it } from 'vitest';
import { type TerrainGroundCaps, terrainGroundCapsCorrection } from '../src/ground-caps';
import { groundFloorsOf } from '../src/ground-floors';
import { Heightfield } from '../src/heightfield';
import type { TerrainPackageSemanticSource } from '../src/package-client';
import type {
  TerrainPyramidHeightSource,
  TerrainPyramidTileLayerContext,
} from '../src/pyramid-stream';
import {
  type TerrainPyramidDescriptor,
  type TerrainPyramidTileAddress,
  terrainPyramidTileOrigin,
  terrainPyramidTileSize,
} from '../src/pyramid-types';
import { terrainWaterSurfaceHeight } from '../src/semantic-client';
import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticPolygon,
  type TerrainWaterFeature,
} from '../src/semantic-types';
import {
  createTerrainWaterCapBlocks,
  createTerrainWaterStages,
  isTerrainStandingWater,
  slidingMax,
  type TerrainInlandSea,
  terrainWaterBankCaps,
  terrainWaterStageFromSamples,
  terrainWaterStageOf,
} from '../src/water-stages';
import {
  type ReferenceBody,
  type ReferencePolygon,
  referenceBankCaps,
  referenceLatticeOver,
} from './water-bank-caps-reference';

const RANGE = { min: -500, max: 500 };
const LEVEL = 4;
const pyramid: TerrainPyramidDescriptor = {
  name: 'water-stages-test',
  origin: [0, 0],
  rootSize: 4096,
  minLevel: 0,
  maxLevel: 6,
  // As packages are: the finest level's fields hold 257 samples, one finest elevation cell apart.
  tileResolution: 257,
  height: RANGE,
  layers: [],
  skirts: false,
};
const SIZE = terrainPyramidTileSize(pyramid, LEVEL);
/** One lake, 250 x 150 units, across the seam between tiles 3/3 and 4/3 at level 4. */
// Its edges lie between the fields' samples (1 unit apart), as mapped shores do.
const LAKE = { west: 902.5, north: 802.5, east: 1150.5, south: 950.5 };

const inLake = (x: number, z: number): boolean =>
  x > LAKE.west && x < LAKE.east && z > LAKE.north && z < LAKE.south;

/**
 * Fields of `ground` (given in the pyramid's frame), placed `shift` away from it: an Earth view's
 * stream rebases its fields on a floating origin.
 */
function heightsFor(
  ground: (x: number, z: number) => number,
  shift: readonly [number, number] = [0, 0],
): TerrainPyramidHeightSource {
  return {
    async load(address) {
      const size = terrainPyramidTileSize(pyramid, address.level);
      const origin = terrainPyramidTileOrigin(pyramid, address);
      const placed: [number, number] = [origin[0] + shift[0], origin[1] + shift[1]];
      const side = pyramid.tileResolution;
      const grid = new Float32Array(side * side);
      for (let row = 0; row < side; row++)
        for (let column = 0; column < side; column++)
          grid[row * side + column] =
            (ground(
              origin[0] + (column / (side - 1)) * size,
              origin[1] + (row / (side - 1)) * size,
            ) -
              RANGE.min) /
            (RANGE.max - RANGE.min);
      return new Heightfield(grid, side, side, {
        origin: placed,
        worldSize: [size, size],
        height: RANGE,
      });
    },
  };
}

/** The lake's piece in a tile (at level 4), clipped to the tile and its buffer as decoders keep. */
function piece(
  x: number,
  z: number,
  level = LEVEL,
  box = LAKE,
): TerrainSemanticPolygon | undefined {
  const size = terrainPyramidTileSize(pyramid, level);
  const buffer = size / 64;
  const [ox, oz] = terrainPyramidTileOrigin(pyramid, { level, x, z });
  const west = Math.max(box.west, ox - buffer);
  const east = Math.min(box.east, ox + size + buffer);
  const north = Math.max(box.north, oz - buffer);
  const south = Math.min(box.south, oz + size + buffer);
  if (west >= east || north >= south) return undefined;
  const u = (value: number): number => (value - ox) / size;
  const v = (value: number): number => (value - oz) / size;
  return {
    outer: [
      [u(west), v(north)],
      [u(east), v(north)],
      [u(east), v(south)],
      [u(west), v(south)],
    ],
  };
}

/** Feature tiles holding the lake as feature `id`, with the given class. */
function featuresFor(extra: Partial<TerrainWaterFeature> = {}): TerrainPackageSemanticSource {
  return {
    async load(address) {
      const tile = createEmptyTerrainSemanticTile();
      if (address.level !== LEVEL) return tile;
      const polygon = piece(address.x, address.z);
      if (polygon)
        tile.water = [{ id: 7, class: 'water', subclass: 'lake', polygons: [polygon], ...extra }];
      return tile;
    },
  };
}

function stagesFor(
  ground: (x: number, z: number) => number,
  features: TerrainPackageSemanticSource = featuresFor(),
  options: {
    seaLevel?: number;
    inlandSeas?: readonly TerrainInlandSea[];
    exclude?: (feature: TerrainWaterFeature) => boolean;
    heights?: TerrainPyramidHeightSource;
  } = {},
) {
  return createTerrainWaterStages({
    native: features,
    tiles: features,
    pyramid,
    sourceMinLevel: 0,
    sourceMaxLevel: LEVEL,
    heights: heightsFor(ground),
    ...options,
  });
}

async function stagedPolygon(
  stages: ReturnType<typeof createTerrainWaterStages>,
  x: number,
): Promise<TerrainSemanticPolygon> {
  const tile = await stages.source.load({ level: LEVEL, x, z: 3 }, new AbortController().signal);
  return tile?.water[0]?.polygons?.[0] as TerrainSemanticPolygon;
}

async function contextFor(
  heights: TerrainPyramidHeightSource,
  address: TerrainPyramidTileAddress,
): Promise<TerrainPyramidTileLayerContext> {
  const signal = new AbortController().signal;
  return {
    address,
    pyramid,
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield: (await heights.load(address, signal)) as Heightfield,
    surfaceResolution: 257,
    origin: terrainPyramidTileOrigin(pyramid, address),
    tileSize: terrainPyramidTileSize(pyramid, address.level),
    signal,
  };
}

/** Feature tiles holding the lake's rectangle as mapped sea, at every level; `loads` logs asks. */
function seaFor(loads: TerrainPyramidTileAddress[] = []): TerrainPackageSemanticSource {
  return {
    async load(address) {
      loads.push(address);
      const tile = createEmptyTerrainSemanticTile();
      const polygon = piece(address.x, address.z, address.level);
      if (polygon) tile.water = [{ id: 9, class: 'ocean', polygons: [polygon] }];
      return tile;
    },
  };
}

/**
 * Land at 1 m; under the mapped sea a fill of 48 m along its west shore, and the open sea at 0 m
 * east of x 1100, as Terrarium holds the sea off Lanikai, Oʻahu.
 */
const coast = (x: number, z: number): number => (inLake(x, z) ? (x < 1100 ? 48 : 0) : 1);

/** Land at 20 m; inside the lake, data rising from 30 m in the west to 70 m in the east. */
const domed = (x: number, z: number): number =>
  inLake(x, z) ? 30 + (40 * (x - LAKE.west)) / (LAKE.east - LAKE.west) : 20;

describe('water stage rules', () => {
  const ramp = (from: number, to: number, count = 40): number[] =>
    Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1));

  it('keeps the level of an interior the data holds flat, whatever its shores', () => {
    // A reservoir behind its dam: some of the shore is the valley below.
    const stage = terrainWaterStageFromSamples({
      interior: Array(50).fill(300),
      shore: [...Array(20).fill(180), ...ramp(302, 340)],
    });
    expect(stage).toEqual({ level: 300, sea: false });
  });

  it('stands water no higher than its shores where the interior is not level', () => {
    const stage = terrainWaterStageFromSamples({
      interior: ramp(30, 70),
      shore: Array(30).fill(20),
    });
    // A fill, not a surface: it also carries the height of the dry ground around it.
    expect(stage).toEqual({ level: 20, sea: false, bank: 20 });
  });

  it('puts water at or below the sea onto the sea datum', () => {
    // Lagoa Rodrigo de Freitas: bathymetry in one half, an interpolated hill in the other.
    const stage = terrainWaterStageFromSamples(
      { interior: [...ramp(-30, -5), ...ramp(10, 96)], shore: ramp(4, 30) },
      0,
    );
    expect(stage).toMatchObject({ level: 0, sea: true });
    expect(stage?.bank).toBeCloseTo(10, 1);
  });

  it('stands water at its shores over a hole in the data', () => {
    // A pond in Cairo, some of whose samples hold no survey at all.
    const stage = terrainWaterStageFromSamples(
      { interior: [...ramp(-960, -940), ...ramp(18, 20, 10)], shore: ramp(20, 24) },
      0,
    );
    expect(stage?.sea).toBe(false);
    expect(stage?.level).toBeGreaterThanOrEqual(20);
    expect(stage?.level).toBeLessThan(21);
  });

  it('keeps a basin below the sea whose shores lie below it too', () => {
    // The Dead Sea: its surface and its shores some 400 m below sea level.
    const stage = terrainWaterStageFromSamples(
      { interior: Array(60).fill(-412), shore: ramp(-410, -380) },
      0,
    );
    expect(stage).toEqual({ level: -412, sea: false });
  });

  it('is the sea in a lagoon with an inlet, however low the land around it', () => {
    // Venice's lagoon lies among reclaimed fields: its shores read under the sea, as a polder's do.
    const low = { interior: Array(60).fill(-4), shore: ramp(-2.5, -0.6) };
    expect(terrainWaterStageFromSamples({ ...low, inlet: true }, 0)).toMatchObject({
      level: 0,
      sea: true,
    });
    const polder = terrainWaterStageFromSamples(low, 0);
    expect(polder?.sea).toBe(false);
    expect(polder?.level).toBeLessThan(-1);
    // An inlet does not fill a basin far below the sea.
    const basin = { interior: Array(60).fill(-412), shore: ramp(-410, -380), inlet: true };
    expect(terrainWaterStageFromSamples(basin, 0)).toEqual({ level: -412, sea: false });
  });

  it('reads nothing without interior heights', () => {
    expect(terrainWaterStageFromSamples({ interior: [], shore: [1, 2, 3] })).toBeUndefined();
  });

  it('stages lakes, ponds and lagoons, not the sea, rivers or pools', () => {
    expect(isTerrainStandingWater({ class: 'water', subclass: 'lake' })).toBe(true);
    expect(isTerrainStandingWater({ class: 'water' })).toBe(true);
    expect(isTerrainStandingWater({ class: 'water', subclass: 'reservoir' })).toBe(true);
    expect(isTerrainStandingWater({ class: 'ocean' })).toBe(false);
    expect(isTerrainStandingWater({ class: 'water', subclass: 'river' })).toBe(false);
    expect(isTerrainStandingWater({ class: 'water', subclass: 'canal' })).toBe(false);
    expect(isTerrainStandingWater({ class: 'swimming_pool' })).toBe(false);
  });
});

/**
 * A city's canals joined into one body too large to stage whole: a canal across the whole pyramid
 * and one down from it, as feature `id` 11 at every level, clipped to each tile and its buffer.
 */
const CANALS = [
  { west: 10.5, north: 800.5, east: 4085.5, south: 830.5 },
  { west: 2000.5, north: 830.5, east: 2030.5, south: 4085.5 },
];
const inCanals = (x: number, z: number): boolean =>
  CANALS.some((c) => x > c.west && x < c.east && z > c.north && z < c.south);
function canalsFor(): TerrainPackageSemanticSource {
  return {
    async load(address) {
      const tile = createEmptyTerrainSemanticTile();
      const size = terrainPyramidTileSize(pyramid, address.level);
      const buffer = size / 64;
      const [ox, oz] = terrainPyramidTileOrigin(pyramid, address);
      const polygons: TerrainSemanticPolygon[] = [];
      for (const canal of CANALS) {
        const west = Math.max(canal.west, ox - buffer);
        const east = Math.min(canal.east, ox + size + buffer);
        const north = Math.max(canal.north, oz - buffer);
        const south = Math.min(canal.south, oz + size + buffer);
        if (west >= east || north >= south) continue;
        const u = (value: number): number => (value - ox) / size;
        const v = (value: number): number => (value - oz) / size;
        polygons.push({
          outer: [
            [u(west), v(north)],
            [u(east), v(north)],
            [u(east), v(south)],
            [u(west), v(south)],
          ],
        });
      }
      // Where the two meet they are one outline, as a map's tiles hold one water.
      if (polygons.length === 2) {
        const [across, down] = polygons.map(({ outer }) => outer) as [
          [number, number][],
          [number, number][],
        ];
        polygons.splice(0, 2, {
          outer: [
            ...across.slice(0, 3),
            down[1] as [number, number],
            down[2] as [number, number],
            down[3] as [number, number],
            down[0] as [number, number],
            across[3] as [number, number],
          ],
        });
      }
      if (polygons.length) tile.water = [{ id: 11, class: 'water', polygons }];
      return tile;
    },
  };
}

describe('createTerrainWaterStages', () => {
  it('gives the tiles of a body too large to stage whole the level of their coarse tile', async () => {
    // The data under the canals rises eastward from 2 m to 8 m, as Terrarium holds Amsterdam's
    // anywhere from 3 to 10 m: each tile's own piece read its own level, stepping at every seam.
    const ground = (x: number, z: number): number => (inCanals(x, z) ? 2 + (6 * x) / 4096 : 12);
    const features = canalsFor();
    const stages = createTerrainWaterStages({
      native: features,
      tiles: features,
      pyramid,
      // The walk climbs from level 4 to 3; the canals span more than nine tiles at both.
      sourceMinLevel: LEVEL - 1,
      sourceMaxLevel: LEVEL,
      heights: heightsFor(ground),
    });
    // Level-4 tiles 2 and 3 lie in level-3 tile 1; tile 4 in the next one east.
    const [west, east, beyond] = await Promise.all([2, 3, 4].map((x) => stagedPolygon(stages, x)));
    const level = terrainWaterStageOf(west)?.level as number;
    expect(level).toBeGreaterThan(2.7);
    expect(level).toBeLessThan(3.6);
    expect(terrainWaterStageOf(east)?.level).toBe(level);
    // The next coarse tile reads its own pieces, the canal's rise across it included.
    expect(terrainWaterStageOf(beyond)?.level).toBeGreaterThan(level);
  });

  it('gives every tile of a lake the level of the whole lake', async () => {
    // Each tile's own piece would read 36 m in the west tile and 55 m in the east one.
    const west = await stagedPolygon(stagesFor(domed), 3);
    const east = await stagedPolygon(stagesFor(domed), 4);
    expect(terrainWaterStageOf(west)?.sea).toBe(false);
    expect(terrainWaterStageOf(west)?.level).toBeCloseTo(20, 3);
    expect(terrainWaterStageOf(east)).toEqual(terrainWaterStageOf(west));
    // And says how wide the whole lake is, which neither tile's piece can.
    expect(terrainWaterStageOf(west)?.span).toBeCloseTo(LAKE.east - LAKE.west, 0);
  });

  it('reads a lake at the level of the tile that asks, and at the finest once a nearer tile has', async () => {
    const loads: TerrainPyramidTileAddress[] = [];
    const features: TerrainPackageSemanticSource = {
      async load(address) {
        loads.push(address);
        const tile = createEmptyTerrainSemanticTile();
        const polygon = piece(address.x, address.z, address.level);
        if (polygon)
          tile.water = [{ id: 7, class: 'water', subclass: 'lake', polygons: [polygon] }];
        return tile;
      },
    };
    const stages = stagesFor(domed, features);
    const coarse = async (): Promise<TerrainWaterStage | undefined> => {
      const tile = await stages.source.load(
        { level: LEVEL - 1, x: 1, z: 1 },
        new AbortController().signal,
      );
      return terrainWaterStageOf(tile?.water[0]?.polygons?.[0] as TerrainSemanticPolygon);
    };
    // A distant tile: no finest tile is read for it, and the lake still stands at its shores.
    expect((await coarse())?.level).toBeCloseTo(20, 3);
    expect(loads.length).toBeGreaterThan(0);
    expect(loads.every(({ level }) => level === LEVEL - 1)).toBe(true);
    // Once a finest tile has staged the lake, the coarser tile beside it draws the same stage.
    const near = terrainWaterStageOf(await stagedPolygon(stages, 3));
    expect(await coarse()).toBe(near);
  });

  /** The lake as feature 7, and water of feature 8 in tile 3/3 whose west edge `shared` draws. */
  const besideLake = (strip: { west: number; north: number; south: number }) =>
    ({
      async load(address) {
        const tile = createEmptyTerrainSemanticTile();
        if (address.level !== LEVEL) return tile;
        const polygon = piece(address.x, address.z);
        if (!polygon) return tile;
        tile.water = [{ id: 7, class: 'water', subclass: 'lake', polygons: [polygon] }];
        if (address.x !== 3) return tile;
        const [ox, oz] = terrainPyramidTileOrigin(pyramid, address);
        const at = (x: number, z: number): [number, number] => [(x - ox) / SIZE, (z - oz) / SIZE];
        // The lake's west shore, drawn through the strip's corners as the map draws a shared one.
        const { west, north, south } = strip;
        const [nw, ne, se, sw] = polygon.outer as [number, number][];
        polygon.outer = [nw, ne, se, sw, at(LAKE.west, south), at(LAKE.west, north)] as never;
        tile.water.push({
          id: 8,
          class: 'water',
          polygons: [
            {
              outer: [at(west, north), at(LAKE.west, north), at(LAKE.west, south), at(west, south)],
            },
          ],
        });
        return tile;
      },
    }) satisfies TerrainPackageSemanticSource;
  /** Land at 30 m, the lake held flat at 20 m, the ground west of it at 24 m. */
  const strip24 = (x: number, z: number): number =>
    inLake(x, z) ? 20 : x < LAKE.west && x > LAKE.west - 80 ? 24 : 30;
  const levelsBeside = async (strip: { west: number; north: number; south: number }) => {
    const stages = stagesFor(strip24, besideLake(strip));
    const tile = await stages.source.load(
      { level: LEVEL, x: 3, z: 3 },
      new AbortController().signal,
    );
    return tile?.water.map(({ polygons }) => terrainWaterStageOf(polygons?.[0] as never)?.level);
  };

  it('stands a strip mostly bordering a larger lake at the level of the lake', async () => {
    // A reservoir's seasonal strip: 100 m of its 240 m shore is the lake's water.
    const levels = await levelsBeside({ west: LAKE.west - 20, north: 820.5, south: 920.5 });
    expect(levels?.[0]).toBeCloseTo(20, 1);
    expect(levels?.[1]).toBe(levels?.[0]);
  });

  it('levels two waters that each take the other for the larger, whichever is asked first', async () => {
    // Two features of two ponds each. A pond of each shares a bank; the others stand apart, and
    // count toward their feature's shore, so each of the pair finds the other's feature the longer.
    const rect = (west: number, north: number, east: number, south: number) => ({
      outer: [
        [west, north],
        [east, north],
        [east, south],
        [west, south],
      ].map(([u, v]) => [(u as number) / SIZE, (v as number) / SIZE]) as [number, number][],
    });
    const seven = {
      id: 7,
      class: 'water',
      polygons: [rect(40.5, 40.5, 80.5, 80.5), rect(20.5, 150.5, 100.5, 230.5)],
    };
    const eight = {
      id: 8,
      class: 'water',
      polygons: [rect(80.5, 40.5, 120.5, 80.5), rect(140.5, 150.5, 220.5, 230.5)],
    };
    const levels = async (water: TerrainWaterFeature[]) => {
      const stages = stagesFor((x) => (x < 80.5 ? 12 : 15), {
        async load(address) {
          const tile = createEmptyTerrainSemanticTile();
          if (address.level === LEVEL && address.x === 0 && address.z === 0) tile.water = water;
          return tile;
        },
      });
      const tile = await stages.source.load(
        { level: LEVEL, x: 0, z: 0 },
        new AbortController().signal,
      );
      return Object.fromEntries(
        (tile?.water ?? []).map(({ id, polygons }) => [
          id,
          terrainWaterStageOf(polygons?.[0] as never)?.level,
        ]),
      );
    };
    const forward = await levels([structuredClone(seven), structuredClone(eight)]);
    expect(forward[7]).toBeDefined();
    expect(forward[8]).toBe(forward[7]);
    expect(await levels([structuredClone(eight), structuredClone(seven)])).toEqual(forward);
  }, 5_000);

  it('stands a strip beside a lake the host stages at the height the host gives it', async () => {
    const features = besideLake({ west: LAKE.west - 20, north: 820.5, south: 920.5 });
    const strip = async (authored?: () => number) => {
      const stages = createTerrainWaterStages({
        native: features,
        tiles: features,
        pyramid,
        sourceMinLevel: 0,
        sourceMaxLevel: LEVEL,
        heights: heightsFor(strip24),
        exclude: (feature) => feature.id === 7,
        ...(authored ? { authored } : {}),
      });
      const address = { level: LEVEL, x: 3, z: 3 };
      const tile = await stages.source.load(address, new AbortController().signal);
      const polygon = tile?.water[1]?.polygons?.[0] as TerrainSemanticPolygon;
      const context = await contextFor(heightsFor(strip24), address);
      return terrainWaterSurfaceHeight(polygon, context, 0.65, 0, undefined, 'water');
    };
    expect(await strip(() => 18.43)).toBe(18.43);
    // A host that stages the lake without saying where leaves the strip its own level.
    expect(await strip()).toBeCloseTo(24.65, 1);
  });

  it('keeps the level of water that only meets a lake at a dam', async () => {
    // 20 m of its 180 m shore.
    const levels = await levelsBeside({ west: LAKE.west - 70, north: 820.5, south: 840.5 });
    expect(levels?.[0]).toBeCloseTo(20, 1);
    expect(levels?.[1]).toBeCloseTo(24, 1);
  });

  it('stands every canal of a named town at one level, and lowers its bed clear of the quays', async () => {
    // The lake's outline as a canal, which is flowing water and staged nowhere else.
    const canal = featuresFor({ class: 'water', subclass: 'canal' });
    const at = (x: number, z: number): [number, number] => [
      (360 * x) / pyramid.rootSize - 180,
      (Math.atan(Math.sinh(Math.PI * (1 - (2 * z) / pyramid.rootSize))) * 180) / Math.PI,
    ];
    const center = at((LAKE.west + LAKE.east) / 2, (LAKE.north + LAKE.south) / 2);
    const stagesIn = (
      levelGround?: { center: [number, number]; radius: number; ground: number }[],
    ) =>
      createTerrainWaterStages({
        native: canal,
        tiles: canal,
        pyramid,
        sourceMinLevel: 0,
        sourceMaxLevel: LEVEL,
        heights: heightsFor(() => 3.6),
        seaLevel: 0,
        ...(levelGround ? { levelGround } : {}),
      });
    // Outside a town a canal stands at its own level, the ground's.
    expect(terrainWaterStageOf(await stagedPolygon(stagesIn(), 3))?.level).toBeCloseTo(3.6, 2);
    const town = stagesIn([{ center, radius: 1_000_000, ground: 3.6 }]);
    for (const x of [3, 4])
      expect(terrainWaterStageOf(await stagedPolygon(town, x))).toEqual({ level: 0, sea: true });
    const far = stagesIn([{ center: at(3000, 3000), radius: 1_000_000, ground: 3.6 }]);
    expect(terrainWaterStageOf(await stagedPolygon(far, 3))?.level).toBeCloseTo(3.6, 2);

    const heights = heightsFor(() => 3.6);
    const ctx = await contextFor(heights, { level: LEVEL, x: 4, z: 3 });
    const leveled = await town.transformHeightfield(ctx, heights);
    // The quay, and the ground run on under the water to its edge, stand at street height.
    for (const z of [LAKE.south + 1, LAKE.south - 1, LAKE.south - 5])
      expect(leveled.sampleHeight(1100, z)).toBeCloseTo(3.6, 2);
    expect(leveled.sampleHeight(1100, 876)).toBeCloseTo(0, 2);
  });

  it('lets the outline a distant tile read give way to the finest tiles, whatever their ids', async () => {
    // A map that merges a tile's water names it anew in each: 7 far off, a canal of its own near by.
    const features: TerrainPackageSemanticSource = {
      async load(address) {
        const tile = createEmptyTerrainSemanticTile();
        const polygon = piece(address.x, address.z, address.level);
        if (polygon)
          tile.water = [
            address.level === LEVEL
              ? { id: 100 + address.x, class: 'canal', polygons: [polygon] }
              : { id: 7, class: 'water', polygons: [polygon] },
          ];
        return tile;
      },
    };
    const stages = stagesFor(domed, features);
    const box = [1140, 860, 1160, 890] as const;
    const signal = new AbortController().signal;
    await stages.source.load({ level: LEVEL - 1, x: 1, z: 1 }, signal);
    await stages.source.load({ level: LEVEL - 1, x: 2, z: 1 }, signal);
    expect(stages.correctReferenceGround(pyramid, box)).toBeDefined();
    await stages.source.load({ level: LEVEL, x: 3, z: 3 }, signal);
    await stages.source.load({ level: LEVEL, x: 4, z: 3 }, signal);
    expect(stages.correctReferenceGround(pyramid, box)).toBeUndefined();
  });

  /** A reef (feature 12) in tile 3/3 over ground reading 12 m: over the sea, cut out of it, or alone. */
  const REEF = { west: 930.5, north: 840.5, east: 980.5, south: 900.5 };
  const reefStage = async (around: 'over' | 'cut' | 'none') => {
    const features: TerrainPackageSemanticSource = {
      async load(address) {
        const tile = createEmptyTerrainSemanticTile();
        if (address.level !== LEVEL || address.x !== 3 || address.z !== 3) return tile;
        const [ox, oz] = terrainPyramidTileOrigin(pyramid, address);
        const at = (x: number, z: number): [number, number] => [(x - ox) / SIZE, (z - oz) / SIZE];
        const reef: [number, number][] = [
          at(REEF.west, REEF.north),
          at(REEF.east, REEF.north),
          at(REEF.east, REEF.south),
          at(REEF.west, REEF.south),
        ];
        const square: [number, number][] = [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ];
        if (around !== 'none')
          tile.water.push({
            id: 9,
            class: 'ocean',
            polygons: [
              around === 'over'
                ? { outer: square }
                : { outer: square, holes: [[...reef].reverse()] },
            ],
          });
        tile.water.push({ id: 12, class: 'reef', subclass: 'coral', polygons: [{ outer: reef }] });
        return tile;
      },
    };
    const ground = (x: number, z: number): number =>
      x > REEF.west && x < REEF.east && z > REEF.north && z < REEF.south ? 12 : 1;
    const stages = stagesFor(ground, features, { seaLevel: 0 });
    const tile = await stages.source.load(
      { level: LEVEL, x: 3, z: 3 },
      new AbortController().signal,
    );
    const reef = tile?.water.find((feature) => feature.id === 12)?.polygons?.[0];
    return terrainWaterStageOf(reef as TerrainSemanticPolygon);
  };

  it('puts a reef in the sea at the sea, whatever the ground under it reads', async () => {
    // Over the sea (mapped on top of it), and cut out of it (its edge the sea's).
    expect(await reefStage('over')).toEqual({ level: 0, sea: true });
    expect(await reefStage('cut')).toEqual({ level: 0, sea: true });
  });

  it('stages a reef away from the sea like standing water', async () => {
    // Rocks just under a lake's surface: their own level, not the sea's.
    const stage = await reefStage('none');
    expect(stage?.sea).toBe(false);
    expect(stage?.level).toBeCloseTo(12, 0);
  });

  it('falls a river along its course, the same in both tiles of a seam', async () => {
    // The lake's outline as a river, falling 1 in 20 eastward between banks 2 m over it.
    const falling = (x: number, z: number): number => 60 - (x - 900) / 20 + (inLake(x, z) ? 0 : 2);
    const stages = stagesFor(falling, featuresFor({ class: 'water', subclass: 'river' }), {
      seaLevel: 0,
    });
    const drawn = async (tile: number, x: number): Promise<number> => {
      const address = { level: LEVEL, x: tile, z: 3 };
      const polygon = await stagedPolygon(stages, tile);
      const context = await contextFor(heightsFor(falling), address);
      const at: [number, number] = [(x - tile * SIZE) / SIZE, (880 - 3 * SIZE) / SIZE];
      return terrainWaterSurfaceHeight(polygon, context, 0.65, 0, undefined, 'water', at);
    };
    for (const [tile, x] of [
      [3, 925],
      [3, 1000],
      [4, 1050],
      [4, 1125],
    ] as const)
      expect(Math.abs((await drawn(tile, x)) - 0.65 - (60 - (x - 900) / 20))).toBeLessThan(1);
    expect(Math.abs((await drawn(3, 1023.9)) - (await drawn(4, 1024.1)))).toBeLessThan(0.6);
    // Its ground is left as it was: a river's bed is not brought to one level.
    const heights = heightsFor(falling);
    const ctx = await contextFor(heights, { level: LEVEL, x: 3, z: 3 });
    expect(await stages.transformHeightfield(ctx, heights)).toBe(ctx.heightfield);
  });

  it('meets deep water with a shelving bed, and soundings on the land beside the sea', async () => {
    // A harbour at the sea's level sounded to 25 m, its soundings run 2 units onto the land south.
    const harbour = (x: number, z: number): number =>
      inLake(x, z) || (inLake(x, z - 2) && z > LAKE.south) ? -25 : 3;
    const heights = heightsFor(harbour);
    const stages = stagesFor(harbour, featuresFor(), { seaLevel: 0 });
    const ctx = await contextFor(heights, { level: LEVEL, x: 3, z: 3 });
    // As the data has it, the ground at the shore has fallen half the way to the bed.
    expect(ctx.heightfield.sampleHeight(960, LAKE.north)).toBeLessThan(-10);
    const shaped = await stages.transformHeightfield(ctx, heights);
    for (const z of [LAKE.north, LAKE.south, LAKE.south + 1, LAKE.south + 2])
      expect(shaped.sampleHeight(960, z)).toBeGreaterThan(-1);
    // The land is the data's, and the bed goes down from the shore.
    expect(shaped.sampleHeight(960, LAKE.north - 3.5)).toBeCloseTo(3, 2);
    expect(shaped.sampleHeight(960, 876)).toBeLessThan(shaped.sampleHeight(960, 810));
    // A road graded over the soundings may not cut the shore back down to them.
    const floors = groundFloorsOf(shaped) as Float32Array;
    const samples = shaped.copySamples();
    const { min, max } = shaped.heightRange;
    expect(floors).toHaveLength(samples.length);
    expect(floors.some((floor) => floor > -1)).toBe(true);
    floors.forEach((floor, i) => {
      expect(floor).toBeLessThanOrEqual(min + (samples[i] as number) * (max - min) + 0.06);
    });
  });

  it('leaves the valley below a dam where it is', async () => {
    // A reservoir the data holds flat at 300 m, over a valley at 180 m past its south shore.
    const dammed = (x: number, z: number): number =>
      inLake(x, z) ? 300 : z > LAKE.south ? 180 : 310;
    const heights = heightsFor(dammed);
    const stages = stagesFor(dammed, featuresFor(), { seaLevel: 0 });
    const ctx = await contextFor(heights, { level: LEVEL, x: 3, z: 3 });
    expect(await stages.transformHeightfield(ctx, heights)).toBe(ctx.heightfield);
  });

  it('closes the gap between water held up and the hillside at its height', async () => {
    // A reservoir filled to 100 m since the survey. Its mapped north shore comes down a little low
    // on the valley's side, 20 m under the water; past its south shore, the dam, is the valley.
    const valley = (x: number, z: number): number => {
      if (inLake(x, z)) return 40;
      return z < LAKE.north ? Math.min(140, 80 + (LAKE.north - z) * 33) : 45;
    };
    const features: TerrainPackageSemanticSource = {
      async load({ level, x, z }) {
        const tile = createEmptyTerrainSemanticTile();
        const polygon = piece(x, z, level);
        if (polygon)
          tile.water = [{ id: 7, class: 'water', subclass: 'reservoir', polygons: [polygon] }];
        return tile;
      },
    };
    const heights = heightsFor(valley);
    const stages = createTerrainWaterStages({
      native: features,
      tiles: features,
      pyramid,
      sourceMinLevel: 0,
      sourceMaxLevel: LEVEL,
      heights,
      seaLevel: 0,
      exclude: () => true,
      authored: () => 100,
    });
    const north = await contextFor(heights, { level: 6, x: 14, z: 12 });
    const met = await stages.transformHeightfield(north, heights);
    expect(north.heightfield.sampleHeight(930, 802.25)).toBeLessThan(90);
    expect(met.sampleHeight(930, 802.25)).toBeGreaterThan(98);
    // Its bed goes down from there; the hill above is as it was.
    expect(met.sampleHeight(930, 802.75)).toBeGreaterThan(97);
    expect(met.sampleHeight(930, 815)).toBeLessThan(95);
    expect(met.sampleHeight(930, 798)).toBeCloseTo(140, 0);
    // Below the dam there is no hill to meet, and nothing moves.
    const south = await contextFor(heights, { level: 6, x: 14, z: 14 });
    const below = await stages.transformHeightfield(south, heights);
    for (const z of [951, 952, 956]) expect(below.sampleHeight(930, z)).toBeCloseTo(45, 0);
  });

  it('leaves the ground at the foot of a dam in a gorge', async () => {
    // The reservoir is held at 100 m and the river below its dam at 50 m, which the river's own
    // course in the elevation is far over: the gorge's side is as high as the reservoir by both.
    const gorge = (x: number, z: number): number => {
      if (inLake(x, z)) return 40;
      if (z < LAKE.south) return 140;
      return x > 940 - (z - LAKE.south) ? 140 : z < LAKE.south + 3 ? 45 : 90;
    };
    const river = { west: 900, east: 939, north: LAKE.south + 3, south: 1010 };
    const features: TerrainPackageSemanticSource = {
      async load({ level, x, z }) {
        const tile = createEmptyTerrainSemanticTile();
        const lake = piece(x, z, level);
        if (lake)
          tile.water.push({ id: 7, class: 'water', subclass: 'reservoir', polygons: [lake] });
        const tail = piece(x, z, level, river);
        if (tail) tile.water.push({ id: 8, class: 'water', subclass: 'river', polygons: [tail] });
        return tile;
      },
    };
    const heights = heightsFor(gorge);
    const shaped = async (tailwater: number | undefined) => {
      const stages = createTerrainWaterStages({
        native: features,
        tiles: features,
        pyramid,
        sourceMinLevel: 0,
        sourceMaxLevel: LEVEL,
        heights,
        seaLevel: 0,
        exclude: ({ id }) => id === 7 || tailwater !== undefined,
        authored: ({ id }) => (id === 7 ? 100 : tailwater),
      });
      const south = await contextFor(heights, { level: 6, x: 14, z: 14 });
      return stages.transformHeightfield(south, heights);
    };
    const foot = [934, 935, 936, 937].map((x): [number, number] => [x, LAKE.south + 1.5]);
    const alone = await shaped(undefined);
    expect(Math.max(...foot.map(([x, z]) => alone.sampleHeight(x, z)))).toBeGreaterThan(60);
    const met = await shaped(50);
    for (const [x, z] of foot) expect(met.sampleHeight(x, z)).toBeCloseTo(gorge(x, z), 0);
  });

  it('meets a basin a host holds in a feature whose other basins are staged', async () => {
    // Koyna's reservoir and a pond under the Ghats are one map feature: only the lake is held.
    const valley = (x: number, z: number): number => {
      if (inLake(x, z)) return 40;
      return z < LAKE.north ? Math.min(140, 80 + (LAKE.north - z) * 33) : 45;
    };
    const features: TerrainPackageSemanticSource = {
      async load({ level, x, z }) {
        const tile = createEmptyTerrainSemanticTile();
        const polygon = piece(x, z, level);
        if (polygon)
          tile.water = [{ id: 7, class: 'water', subclass: 'reservoir', polygons: [polygon] }];
        return tile;
      },
    };
    const heights = heightsFor(valley);
    const address = { level: 6, x: 14, z: 12 };
    const shore = async (exclude: boolean): Promise<number> => {
      const stages = createTerrainWaterStages({
        native: features,
        tiles: features,
        pyramid,
        sourceMinLevel: 0,
        sourceMaxLevel: LEVEL,
        heights,
        seaLevel: 0,
        exclude: () => exclude,
        authored: () => 100,
      });
      const met = await stages.transformHeightfield(await contextFor(heights, address), heights);
      return met.sampleHeight(930, 802.25);
    };
    expect(await shore(false)).toBeGreaterThan(98);
    expect(await shore(false)).toBeCloseTo(await shore(true), 3);
  });

  it('shapes the ground to the height a host holds a river at, not to its own course', async () => {
    // A river dammed since the survey, held at 100 m for its northern reach only: it is staged
    // along all of its old course, at 40 m, as well.
    const valley = (x: number, z: number): number =>
      inLake(x, z) ? 40 : z < LAKE.north ? Math.min(140, 80 + (LAKE.north - z) * 33) : 45;
    const features: TerrainPackageSemanticSource = {
      async load({ level, x, z }) {
        const tile = createEmptyTerrainSemanticTile();
        const river = piece(x, z, level);
        if (river) tile.water = [{ id: 8, class: 'water', subclass: 'river', polygons: [river] }];
        return tile;
      },
    };
    const heights = heightsFor(valley);
    const stages = createTerrainWaterStages({
      native: features,
      tiles: features,
      pyramid,
      sourceMinLevel: 0,
      sourceMaxLevel: LEVEL,
      heights,
      seaLevel: 0,
      exclude: () => true,
      authored: (_feature, { outer }, { origin, tileSize }) =>
        origin[1] + (outer.reduce((sum, [, v]) => sum + v, 0) / outer.length) * tileSize < 870
          ? 100
          : undefined,
    });
    const address = { level: 6, x: 14, z: 12 };
    const river = (await stages.source.load(address, new AbortController().signal))?.water[0];
    const [polygon] = river?.polygons ?? [];
    expect(polygon && terrainWaterStageOf(polygon)?.flow).toBeDefined();
    const met = await stages.transformHeightfield(await contextFor(heights, address), heights);
    expect(met.sampleHeight(930, 802.25)).toBeGreaterThan(98);
  });

  it('brings the bed up to the shore under a sea a host holds at a height of its own', async () => {
    // The Gulf of Finland outside St Petersburg's barrier: 4 m deep at the quays, no edge to drop.
    const quays = (x: number, z: number): number => (inLake(x, z) ? -3 : 2);
    const heights = heightsFor(quays);
    const bed = async (held: boolean): Promise<number> => {
      const stages = createTerrainWaterStages({
        native: seaFor(),
        tiles: seaFor(),
        pyramid,
        sourceMinLevel: 0,
        sourceMaxLevel: LEVEL,
        heights,
        seaLevel: 0,
        ...(held ? { exclude: () => true, authored: () => 1 } : {}),
      });
      const context = await contextFor(heights, { level: 6, x: 14, z: 12 });
      const shaped = await stages.transformHeightfield(context, heights);
      return shaped.sampleHeight(930, LAKE.north + 0.25);
    };
    expect(await bed(true)).toBeGreaterThan(-1);
    expect(await bed(false)).toBeLessThan(-2);
  });

  it('stands a pond within a metre of its lowest banks', async () => {
    const pond: TerrainPackageSemanticSource = {
      async load(address) {
        const tile = createEmptyTerrainSemanticTile();
        if (address.level !== LEVEL || address.x !== 3 || address.z !== 3) return tile;
        const [u, v] = [0.5, 0.5];
        const w = 1.5 / SIZE;
        tile.water = [
          {
            id: 20,
            class: 'water',
            polygons: [
              {
                outer: [
                  [u - w, v - w],
                  [u + w, v - w],
                  [u + w, v + w],
                  [u - w, v + w],
                ],
              },
            ],
          },
        ];
        return tile;
      },
    };
    // On a slope of 1 in 2 the samples in it stand well over its lower edge.
    const slope = (x: number): number => 40 + (x - 896) / 2;
    const stages = stagesFor(slope, pond, { seaLevel: 0 });
    const level = terrainWaterStageOf(await stagedPolygon(stages, 3))?.level as number;
    expect(level).toBeLessThan(40.5);
    expect(level).toBeGreaterThan(38);
  });

  it('is the sea where nothing lies between the two', async () => {
    // A lagoon 6 m up in the data, open to the sea all along its south side.
    const open: TerrainPackageSemanticSource = {
      async load(address) {
        const tile = await featuresFor().load(address, new AbortController().signal);
        const lagoon = tile?.water[0]?.polygons?.[0]?.outer;
        if (tile === undefined || lagoon === undefined) return tile;
        const south = lagoon[2]?.[1] as number;
        tile.water.push({
          id: 9,
          class: 'ocean',
          polygons: [
            {
              outer: [
                [-0.01, south],
                [1.01, south],
                [1.01, 1.01],
                [-0.01, 1.01],
              ],
            },
          ],
        });
        return tile;
      },
    };
    const ground = (x: number, z: number): number => (inLake(x, z) ? 6 : z > LAKE.south ? 0 : 8);
    const lagoon = await stagedPolygon(stagesFor(ground, open, { seaLevel: 0 }), 3);
    expect(terrainWaterStageOf(lagoon)).toMatchObject({ level: 0, sea: true });
  });

  it('reads a ditch too thin for the points of its lattice from the ground along it', async () => {
    // 240 units long and 0.3 across, 6 m under the sea: without a level it is drawn at the sea's.
    const ditch: TerrainPackageSemanticSource = {
      async load(address) {
        const tile = createEmptyTerrainSemanticTile();
        if (address.level !== LEVEL || address.x !== 3 || address.z !== 3) return tile;
        const [ox, oz] = terrainPyramidTileOrigin(pyramid, address);
        const at = (x: number, z: number): [number, number] => [(x - ox) / SIZE, (z - oz) / SIZE];
        const outer = [at(774, 880.1), at(1014, 880.1), at(1014, 880.4), at(774, 880.4)];
        tile.water = [{ id: 21, class: 'water', polygons: [{ outer }] }];
        return tile;
      },
    };
    const polder = (_: number, z: number): number => (z > 879 && z < 881.5 ? -6.5 : -6);
    const stages = stagesFor(polder, ditch, { seaLevel: 0 });
    const stage = terrainWaterStageOf(await stagedPolygon(stages, 3));
    expect(stage?.sea).toBe(false);
    expect(stage?.level).toBeGreaterThan(-8);
    expect(stage?.level).toBeLessThan(-5);
  });

  it('reads the ground in fields the stream places in a frame of its own', async () => {
    // A lake the data holds at 12 m in land at 15 m. Read at the pyramid's positions, fields
    // placed three tiles south gave every lattice point the land along their north edge: 15 m.
    const flat = (x: number, z: number): number => (inLake(x, z) ? 12 : 15);
    const heights = heightsFor(flat, [0, 3 * SIZE]);
    const lake = await stagedPolygon(stagesFor(flat, featuresFor(), { heights }), 3);
    expect(terrainWaterStageOf(lake)?.level).toBeCloseTo(12, 3);
  });

  it('draws the staged level, and the sea datum for water at the sea', async () => {
    const heights = heightsFor(domed);
    const ctx = await contextFor(heights, { level: LEVEL, x: 3, z: 3 });
    const lake = await stagedPolygon(stagesFor(domed), 3);
    expect(terrainWaterSurfaceHeight(lake, ctx, 0.65, 0)).toBeCloseTo(20.65, 3);
    const lagoon = (x: number, z: number): number => (inLake(x, z) ? (x < 1024 ? -25 : 60) : 8);
    const coastal = await stagedPolygon(stagesFor(lagoon, featuresFor(), { seaLevel: 0 }), 4);
    expect(terrainWaterStageOf(coastal)).toMatchObject({ level: 0, sea: true });
    expect(terrainWaterSurfaceHeight(coastal, ctx, 0.65, 0)).toBeCloseTo(2.15, 6);
  });

  it('brings the ground under the lake down to its level and leaves the land', async () => {
    const heights = heightsFor(domed);
    const stages = stagesFor(domed);
    const ctx = await contextFor(heights, { level: LEVEL, x: 4, z: 3 });
    const leveled = await stages.transformHeightfield(ctx, heights);
    expect(leveled).not.toBe(ctx.heightfield);
    // Inside the lake, and on the land beside it.
    expect(leveled.sampleHeight(1100, 876)).toBeCloseTo(20, 1);
    expect(ctx.heightfield.sampleHeight(1100, 876)).toBeGreaterThan(60);
    expect(leveled.sampleHeight(1200, 876)).toBeCloseTo(20, 1);
    expect(leveled.sampleHeight(1100, 1000)).toBeCloseTo(20, 1);
  });

  it('brings a fill spilled past the mapped shore down to the bank', async () => {
    // The fill runs on 3 units past the lake's east shore, as Lagoa's spills onto its north shore.
    const spilled = (x: number, z: number): number =>
      z > LAKE.north && z < LAKE.south && x > LAKE.west && x < LAKE.east + 3
        ? 30 + (40 * (x - LAKE.west)) / (LAKE.east - LAKE.west)
        : 20;
    const heights = heightsFor(spilled);
    const ctx = await contextFor(heights, { level: LEVEL, x: 4, z: 3 });
    const leveled = await stagesFor(spilled).transformHeightfield(ctx, heights);
    // The field's sample 1.5 units past the shore, on land, held the fill at 70 m.
    expect(ctx.heightfield.sampleHeight(1152, 876)).toBeGreaterThan(69);
    expect(leveled.sampleHeight(1152, 876)).toBeCloseTo(20, 1);
    expect(leveled.sampleHeight(1100, 876)).toBeCloseTo(20, 1);
  });

  it('gives road grading the leveled ground beside a filled body, and nothing far from one', async () => {
    const spilled = (x: number, z: number): number =>
      z > LAKE.north && z < LAKE.south && x > LAKE.west && x < LAKE.east + 3
        ? 30 + (40 * (x - LAKE.west)) / (LAKE.east - LAKE.west)
        : 20;
    const stages = stagesFor(spilled);
    expect(stages.correctReferenceGround(pyramid, [1024, 768, 1280, 1024])).toBeUndefined();
    await stagedPolygon(stages, 4);
    const ground = stages.correctReferenceGround(pyramid, [1024, 768, 1280, 1024]);
    // On the spill, in the lake, and on land beyond the band.
    expect(ground?.(1152, 876, 70.2)).toBeCloseTo(20, 3);
    expect(ground?.(1100, 876, 62)).toBeCloseTo(20, 3);
    expect(ground?.(1250, 1000, 20)).toBe(20);
    // As data too, which road grading hands the elevation worker: read there, the same.
    const caps = ground?.caps;
    expect(caps).toBeDefined();
    const crossed = terrainGroundCapsCorrection(structuredClone(caps) as TerrainGroundCaps);
    // And read here alone, its blocks worked out as they are read: the same again, without data.
    const reading = stages.correctReferenceGround(pyramid, [1024, 768, 1280, 1024], {
      readOnly: true,
    });
    expect(reading).toBeDefined();
    expect(reading?.caps).toBeUndefined();
    for (let z = 760; z <= 1030; z += 3.7)
      for (let x = 1015; x <= 1290; x += 4.3)
        for (const elevation of [15, 20.5, 40, 70.2]) {
          expect(crossed(x, z, elevation)).toBe(ground?.(x, z, elevation));
          expect(reading?.(x, z, elevation)).toBe(ground?.(x, z, elevation));
        }
    expect(stages.correctReferenceGround(pyramid, [3000, 3000, 3200, 3200])).toBeUndefined();
  });

  it('meets a hill beside a filled shore in a slope, and leaves it farther out', async () => {
    // A hill rising one in one from the bank: beside the water no steeper than one in two.
    const hill = (x: number, z: number): number =>
      inLake(x, z)
        ? 30 + (40 * (x - LAKE.west)) / (LAKE.east - LAKE.west)
        : 20 + Math.max(0, x - LAKE.east);
    const heights = heightsFor(hill);
    const ctx = await contextFor(heights, { level: LEVEL, x: 4, z: 3 });
    const leveled = await stagesFor(hill).transformHeightfield(ctx, heights);
    expect(leveled.sampleHeight(1200, 876)).toBeCloseTo(ctx.heightfield.sampleHeight(1200, 876), 3);
    expect(leveled.sampleHeight(1200, 876)).toBeGreaterThan(60);
    // 7.5 units out the hill stands at 27.5 m; a unit past the spill the slope allows 20.6 m.
    expect(ctx.heightfield.sampleHeight(1158, 876)).toBeCloseTo(27.5, 1);
    expect(leveled.sampleHeight(1158, 876)).toBeCloseTo(20.6, 1);
    // Steepening, it lets the hill stand where it rises above it, with no step where it ends.
    const profile = [1158, 1159, 1160, 1161, 1162, 1163, 1164].map((x) =>
      leveled.sampleHeight(x, 876),
    );
    for (let i = 1; i < profile.length; i++) {
      expect(profile[i] as number).toBeGreaterThanOrEqual(profile[i - 1] as number);
      expect((profile[i] as number) - (profile[i - 1] as number)).toBeLessThan(6);
    }
    expect(leveled.sampleHeight(1162, 876)).toBeCloseTo(31.5, 1);
  });

  it("levels a stream's first tiles before the host's stand-in heights can load", async () => {
    // An Earth view's stand-in loads only once its stream exists, and the stream is made by
    // loading its first tiles: read through the stand-in, their ground waited forever.
    const heights = heightsFor(domed);
    let open!: () => void;
    const opened = new Promise<void>((resolve) => {
      open = resolve;
    });
    const standIn: TerrainPyramidHeightSource = {
      async load(address, signal) {
        await opened;
        return heights.load(address, signal);
      },
    };
    const stages = stagesFor(domed, featuresFor(), { heights: standIn });
    const ctx = await contextFor(heights, { level: LEVEL, x: 4, z: 3 });
    const leveled = await Promise.race([
      stages.transformHeightfield(ctx, heights),
      new Promise<'stuck'>((resolve) => setTimeout(() => resolve('stuck'), 3000)),
    ]);
    open();
    expect(leveled).not.toBe('stuck');
    expect((leveled as Heightfield).sampleHeight(1100, 876)).toBeCloseTo(20, 1);
  });

  it('leaves a field alone when no ground under its water stands above the level', async () => {
    const flat = (x: number, z: number): number => (inLake(x, z) ? 12 : 15);
    const heights = heightsFor(flat);
    const stages = stagesFor(flat);
    const ctx = await contextFor(heights, { level: LEVEL, x: 3, z: 3 });
    expect(await stages.transformHeightfield(ctx, heights)).toBe(ctx.heightfield);
    expect(terrainWaterStageOf(await stagedPolygon(stages, 3))?.level).toBeCloseTo(12, 3);
  });

  it('leaves water the host stages itself as its tiles have it', async () => {
    const authored = await stagedPolygon(
      stagesFor(domed, featuresFor(), { exclude: (feature) => feature.id === 7 }),
      3,
    );
    expect(terrainWaterStageOf(authored)).toBeUndefined();
  });

  it('brings the ground under the sea down to its level, in every tile, and leaves the land', async () => {
    const heights = heightsFor(coast);
    const stages = stagesFor(coast, seaFor(), { seaLevel: 0 });
    // A tile of the finest feature level, and one a level coarser.
    for (const address of [
      { level: LEVEL, x: 3, z: 3 },
      { level: LEVEL - 1, x: 1, z: 1 },
    ]) {
      const ctx = await contextFor(heights, address);
      const leveled = await stages.transformHeightfield(ctx, heights);
      expect(ctx.heightfield.sampleHeight(1000, 876)).toBeCloseTo(48, 1);
      expect(leveled.sampleHeight(1000, 876)).toBeCloseTo(0, 1);
      // The beach beside it, which every ground triangle across the shore climbed from.
      expect(leveled.sampleHeight(850, 876)).toBeCloseTo(1, 1);
    }
  });

  it('brings the ground under a reef in the sea down with the sea, in every tile', async () => {
    // The lake's rectangle as sea, a reef cut out of it, and a fill of 12 m over the reef.
    // Wider than the sea's spill reaches (SEA_SPILL_CELLS), so only the reef's own leveling reaches its middle.
    const reef = { west: 920.5, north: 815.5, east: 1110.5, south: 940.5 };
    const inReef = (x: number, z: number): boolean =>
      x > reef.west && x < reef.east && z > reef.north && z < reef.south;
    const ground = (x: number, z: number): number => (inReef(x, z) ? 12 : inLake(x, z) ? 0 : 1);
    const features: TerrainPackageSemanticSource = {
      async load(address) {
        const tile = createEmptyTerrainSemanticTile();
        const sea = piece(address.x, address.z, address.level);
        if (!sea) return tile;
        const size = terrainPyramidTileSize(pyramid, address.level);
        const [ox, oz] = terrainPyramidTileOrigin(pyramid, address);
        const at = (x: number, z: number): [number, number] => [(x - ox) / size, (z - oz) / size];
        const ring: [number, number][] = [
          at(reef.west, reef.north),
          at(reef.east, reef.north),
          at(reef.east, reef.south),
          at(reef.west, reef.south),
        ];
        // Cut out of the sea, so only the reef's own leveling reaches the ground under it.
        tile.water = [
          { id: 9, class: 'ocean', polygons: [{ ...sea, holes: [[...ring].reverse()] }] },
          { id: 12, class: 'reef', polygons: [{ outer: ring }] },
        ];
        return tile;
      },
    };
    const heights = heightsFor(ground);
    const stages = stagesFor(ground, features, { seaLevel: 0 });
    for (const address of [
      { level: LEVEL, x: 3, z: 3 },
      { level: LEVEL - 1, x: 1, z: 1 },
    ]) {
      const ctx = await contextFor(heights, address);
      const leveled = await stages.transformHeightfield(ctx, heights);
      expect(ctx.heightfield.sampleHeight(1080, 878)).toBeCloseTo(12, 1);
      expect(leveled.sampleHeight(1080, 878)).toBeCloseTo(0, 1);
    }
  });

  it("brings the sea's fill spilled onto the beach down to the land behind it", async () => {
    // The fill runs on 2 units past the sea's west and north shores, as Lanikai's does past the
    // mapped shore; the land is at 1 m.
    const spilled = (x: number, z: number): number =>
      x > LAKE.west - 2 && x < LAKE.east && z > LAKE.north - 2 && z < LAKE.south ? 48 : 1;
    const heights = heightsFor(spilled);
    const stages = stagesFor(spilled, seaFor(), { seaLevel: 0 });
    const ctx = await contextFor(heights, { level: LEVEL, x: 3, z: 3 });
    const leveled = await stages.transformHeightfield(ctx, heights);
    expect(ctx.heightfield.sampleHeight(LAKE.west - 1.5, 876)).toBeCloseTo(48, 1);
    expect(leveled.sampleHeight(LAKE.west - 1.5, 876)).toBeCloseTo(1, 1);
    expect(leveled.sampleHeight(LAKE.west - 0.5, 876)).toBeLessThan(1.01);
    // The sea by the shore no higher than the beach, and out of its reach at the sea's level.
    expect(leveled.sampleHeight(LAKE.west + 5, 876)).toBeCloseTo(1, 1);
    expect(leveled.sampleHeight(LAKE.west + 40, 876)).toBeCloseTo(0, 1);
    expect(leveled.sampleHeight(LAKE.west - 20, 876)).toBeCloseTo(1, 1);
  });

  it('keeps a cliff at the shore, whose ground behind stands as high', async () => {
    // A plateau at 30 m to the sea's west shore, the fill at 48 m in the sea.
    const cliff = (x: number, z: number): number => (inLake(x, z) ? 48 : x < LAKE.west ? 30 : 1);
    const heights = heightsFor(cliff);
    const stages = stagesFor(cliff, seaFor(), { seaLevel: 0 });
    const ctx = await contextFor(heights, { level: LEVEL, x: 3, z: 3 });
    const leveled = await stages.transformHeightfield(ctx, heights);
    expect(leveled.sampleHeight(LAKE.west - 1.5, 876)).toBeCloseTo(30, 1);
    expect(leveled.sampleHeight(LAKE.west + 5, 876)).toBeCloseTo(30, 1);
    expect(leveled.sampleHeight(LAKE.west + 40, 876)).toBeCloseTo(0, 1);
  });

  it('keeps the foot of a cliff the map puts in the sea, and levels the sea past it', async () => {
    // As along Ulupaʻu Head: the cliff rises 20 m a unit from 3 units inside the mapped sea, whose
    // samples further out are a low fill at 6 m.
    const face = LAKE.west + 3;
    const foot = (x: number, z: number): number =>
      inLake(x, z) && x > face ? 6 : 6 + 20 * Math.max(0, face - x);
    const heights = heightsFor(foot);
    const stages = stagesFor(foot, seaFor(), { seaLevel: 0 });
    const ctx = await contextFor(heights, { level: LEVEL, x: 3, z: 3 });
    const leveled = await stages.transformHeightfield(ctx, heights);
    for (const x of [LAKE.west + 0.5, LAKE.west + 1.5, LAKE.west + 2.5])
      expect(leveled.sampleHeight(x, 876)).toBeCloseTo(ctx.heightfield.sampleHeight(x, 876), 3);
    expect(leveled.sampleHeight(LAKE.west + 40, 876)).toBeCloseTo(0, 1);
  });

  it('keeps a dune higher than the land behind it beside a sea held at its level', async () => {
    // The survey's own shore: the sea at 0 m, a 20 m dune along it, a polder at 1 m behind.
    const dune = (x: number, z: number): number =>
      inLake(x, z) ? 0 : x > LAKE.west - 4 && x < LAKE.west ? 20 : 1;
    const heights = heightsFor(dune);
    const stages = stagesFor(dune, seaFor(), { seaLevel: 0 });
    const ctx = await contextFor(heights, { level: LEVEL, x: 3, z: 3 });
    expect(await stages.transformHeightfield(ctx, heights)).toBe(ctx.heightfield);
  });

  it('finds the greatest value within a radius along each line, as a brute force does', () => {
    // Mostly nothing, as the shore band's grids are, with a run of values and a lone one.
    const lines = 7,
      length = 61;
    const values = new Float32Array(lines * length).fill(Number.NEGATIVE_INFINITY);
    for (let i = 0; i < values.length; i++)
      if (i % length > 20 && i % length < 33) values[i] = Math.sin(i * 1.7) * 50;
    values[3 * length + 58] = 99;
    values[5 * length] = -7;
    for (const radius of [1, 4, 9, 40]) {
      const across = slidingMax(values, lines, length, length, 1, radius);
      const down = slidingMax(values, length, lines, 1, length, radius);
      for (let line = 0; line < lines; line++)
        for (let i = 0; i < length; i++) {
          let row = Number.NEGATIVE_INFINITY,
            column = Number.NEGATIVE_INFINITY;
          for (let k = Math.max(0, i - radius); k <= Math.min(length - 1, i + radius); k++)
            row = Math.max(row, values[line * length + k] as number);
          for (let k = Math.max(0, line - radius); k <= Math.min(lines - 1, line + radius); k++)
            column = Math.max(column, values[k * length + i] as number);
          expect(across[line * length + i]).toBe(row);
          expect(down[line * length + i]).toBe(column);
        }
    }
  });

  it('caps the shore band alike on both sides of a seam', async () => {
    // The north shore's spill crosses the seam between tiles 3/3 and 4/3 at x 1024, with land
    // behind it that rises toward the east.
    const spilled = (x: number, z: number): number =>
      x > LAKE.west && x < LAKE.east && z > LAKE.north - 2 && z < LAKE.south
        ? 48
        : 1 + (x - 900) / 50;
    const heights = heightsFor(spilled);
    const stages = stagesFor(spilled, seaFor(), { seaLevel: 0 });
    const west = await stages.transformHeightfield(
      await contextFor(heights, { level: LEVEL, x: 3, z: 3 }),
      heights,
    );
    const east = await stages.transformHeightfield(
      await contextFor(heights, { level: LEVEL, x: 4, z: 3 }),
      heights,
    );
    for (let z = LAKE.north - 12.5; z < LAKE.north + 3; z += 1) {
      expect(west.sampleHeight(1024, z)).toBe(east.sampleHeight(1024, z));
      expect(west.sampleHeight(1024, z)).toBeLessThan(8);
    }
  });

  it('stands a sea with no way to the ocean at a level of its own', async () => {
    // The Caspian: mapped as the ocean, 29 m below it, the land round it at -28 m.
    const caspian = (x: number, z: number): number => coast(x, z) - 28;
    const inlandSeas = [{ bounds: [700, 700, 1100, 1100], level: -29 }] as const;
    const signal = new AbortController().signal;
    const address = { level: LEVEL, x: 3, z: 3 };
    const seaOf = async (stages: ReturnType<typeof stagesFor>): Promise<TerrainSemanticPolygon> => {
      const tile = await stages.source.load(address, signal);
      return tile?.water.find((feature) => feature.class === 'ocean')
        ?.polygons?.[0] as TerrainSemanticPolygon;
    };
    // A stream places its fields in a frame of its own: the sea is told by the tile's address.
    const heights = heightsFor(caspian, [5000, 0]);
    const ctx = await contextFor(heights, address);
    const own = stagesFor(caspian, seaFor(), { seaLevel: 0, inlandSeas });
    const inland = await seaOf(own);
    expect(terrainWaterStageOf(inland)).toMatchObject({ level: -29, sea: true });
    expect(terrainWaterSurfaceHeight(inland, ctx, 0.65, 0, undefined, 'ocean')).toBeCloseTo(-26.85);
    const placed = { ...ctx, origin: [ctx.origin[0] + 5000, ctx.origin[1]] as [number, number] };
    const leveled = await own.transformHeightfield(placed, heights);
    expect(ctx.heightfield.sampleHeight(6000, 876)).toBeCloseTo(20, 1);
    expect(leveled.sampleHeight(6000, 876)).toBeCloseTo(-29, 1);
    // Elsewhere the sea is the ocean.
    const away = stagesFor(caspian, seaFor(), {
      seaLevel: 0,
      inlandSeas: [{ bounds: [2000, 700, 2400, 1100], level: -29 }],
    });
    const ocean = await seaOf(away);
    expect(terrainWaterStageOf(ocean)).toBeUndefined();
    expect(terrainWaterSurfaceHeight(ocean, ctx, 0.65, 0, undefined, 'ocean')).toBeCloseTo(2.15);
  });

  it('waits for no feature tile where a coarser tile never reaches the sea', async () => {
    const highland = (x: number, z: number): number => coast(x, z) + 100;
    const loads: TerrainPyramidTileAddress[] = [];
    const heights = heightsFor(highland);
    const stages = stagesFor(highland, seaFor(loads), { seaLevel: 0 });
    const ctx = await contextFor(heights, { level: LEVEL - 1, x: 1, z: 1 });
    expect(await stages.transformHeightfield(ctx, heights)).toBe(ctx.heightfield);
    expect(loads).toEqual([]);
  });

  it('levels the sea whatever the host stages by its id, and only given a sea level', async () => {
    const heights = heightsFor(coast);
    const ctx = await contextFor(heights, { level: LEVEL, x: 3, z: 3 });
    expect(await stagesFor(coast, seaFor()).transformHeightfield(ctx, heights)).toBe(
      ctx.heightfield,
    );
    // Protomaps' sea is one feature everywhere: a stage authored for one stretch of it (the
    // Saint Petersburg flood barrier's) matched the sea around Oʻahu.
    const authored = stagesFor(coast, seaFor(), { seaLevel: 0, exclude: (f) => f.id === 9 });
    const leveled = await authored.transformHeightfield(ctx, heights);
    expect(leveled.sampleHeight(1000, 876)).toBeCloseTo(0, 1);
  });
});

describe('road grading caps beside filled bodies', () => {
  /** A deterministic stream of numbers in [0, 1). */
  const random = (seed: number): (() => number) => {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  /** A ring of `count` points around a centre, each `radius` scaled by 0.4-1, in order of angle. */
  const ring = (
    next: () => number,
    centre: readonly [number, number],
    radius: number,
    count: number,
    snap?: number,
  ): Float64Array => {
    const flat = new Float64Array(count * 2);
    for (let i = 0; i < count; i++) {
      const angle = ((i + next() * 0.8) / count) * Math.PI * 2;
      const r = radius * (0.4 + 0.6 * next());
      let x = centre[0] + Math.cos(angle) * r;
      let z = centre[1] + Math.sin(angle) * r;
      // On lattice points: shores that cross rows and columns exactly at a point.
      if (snap !== undefined) {
        x = Math.round(x / snap) * snap;
        z = Math.round(z / snap) * snap;
      }
      flat[i * 2] = x;
      flat[i * 2 + 1] = z;
    }
    return flat;
  };
  const polygonOf = (rings: Float64Array[]): ReferencePolygon => {
    const bounds: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const flat of rings)
      for (let i = 0; i < flat.length; i += 2) {
        bounds[0] = Math.min(bounds[0], flat[i] as number);
        bounds[1] = Math.min(bounds[1], flat[i + 1] as number);
        bounds[2] = Math.max(bounds[2], flat[i] as number);
        bounds[3] = Math.max(bounds[3], flat[i + 1] as number);
      }
    return { rings, bounds };
  };

  it('reads each body in its own window and matches the whole lattice value for value', () => {
    let points = 0;
    let capped = 0;
    let windowed = 0;
    for (let seed = 1; seed <= 48; seed++) {
      const next = random(seed);
      // Amsterdam's lattice step, and others either side of it.
      const step = seed % 3 === 0 ? 1.459078568373076 : 0.75 + next() * 2.5;
      const cell = step * 2;
      const spill = 6 * cell;
      const rise = 6 * cell;
      const reach = spill + rise;
      const x = -500 + next() * 1000;
      const z = -500 + next() * 1000;
      const box: [number, number, number, number] = [
        x,
        z,
        x + 60 + next() * 340,
        z + 60 + next() * 340,
      ];
      const lattice = referenceLatticeOver(box, step, Math.ceil(reach / step) + 1);
      const bodies: ReferenceBody[] = [];
      for (let b = 0, count = 1 + Math.floor(next() * 4); b < count; b++) {
        // Small ponds to bodies wider than the box, near it or across it.
        const radius = seed % 7 === 0 && b === 0 ? 600 : 8 + next() * 160;
        const centre: [number, number] = [
          box[0] - radius - reach + next() * (box[2] - box[0] + 2 * (radius + reach)),
          box[1] - radius - reach + next() * (box[3] - box[1] + 2 * (radius + reach)),
        ];
        const snap = seed % 4 === 0 ? step : undefined;
        const polygons = [
          polygonOf(
            next() < 0.4
              ? [
                  ring(next, centre, radius, 3 + Math.floor(next() * 18), snap),
                  // A hole (crossings are counted, so its winding does not matter).
                  ring(next, centre, radius * 0.3, 3 + Math.floor(next() * 6), snap),
                ]
              : [ring(next, centre, radius, 3 + Math.floor(next() * 18), snap)],
          ),
        ];
        if (next() < 0.3) {
          const beside: [number, number] = [centre[0] + radius * 1.5, centre[1]];
          polygons.push(polygonOf([ring(next, beside, radius * 0.5, 5, snap)]));
        }
        const level = -2 + next() * 7;
        bodies.push({ stage: { level, sea: false, bank: level + next() * 3 }, polygons });
      }
      const expected = referenceBankCaps(lattice, bodies, spill, rise);
      const got = terrainWaterBankCaps(lattice, bodies, spill, rise);
      if (got && got.cols * got.rows < lattice.cols * lattice.rows) windowed++;
      for (let r = 0; r < lattice.rows; r++)
        for (let c = 0; c < lattice.cols; c++) {
          const want = expected[r * lattice.cols + c] as number;
          const wc = c - (got?.c0 ?? 0),
            wr = r - (got?.r0 ?? 0);
          const have =
            got && wc >= 0 && wr >= 0 && wc < got.cols && wr < got.rows
              ? (got.caps[wr * got.cols + wc] as number)
              : Infinity;
          if (!Object.is(have, want))
            throw new Error(`seed ${seed}: point ${c},${r} capped ${have}, whole lattice ${want}`);
          points++;
          if (want !== Infinity) capped++;
        }
    }
    // The cases exercised the caps and the windows both.
    expect(points).toBeGreaterThan(1_000_000);
    expect(capped).toBeGreaterThan(points / 20);
    expect(windowed).toBeGreaterThan(24);
  });

  it('gives every box the whole lattice caps, kept a block at a time', () => {
    let points = 0;
    let capped = 0;
    for (let seed = 1; seed <= 24; seed++) {
      const next = random(seed * 7919);
      // Steps whose lattice points stand at exact multiples, which may be read in any frame and
      // shores snapped onto them; and Amsterdam's.
      const amsterdam = seed % 3 === 0;
      const step = amsterdam
        ? 1.459078568373076
        : ([0.75, 1.5, 2][seed % 3 === 1 ? 0 : 1 + (seed % 2)] as number);
      const spill = 12 * step;
      const rise = 12 * step;
      const reach = spill + rise;
      const area: [number, number, number, number] = [-700, -600, 900, 1000];
      const bodyOf = (b: number): ReferenceBody & { bounds: number[] } => {
        const radius = seed % 5 === 0 && b === 0 ? 650 : 8 + next() * 180;
        const centre: [number, number] = [
          area[0] + next() * (area[2] - area[0]),
          area[1] + next() * (area[3] - area[1]),
        ];
        const snap = !amsterdam && seed % 2 === 0 ? step : undefined;
        const polygons = [
          polygonOf(
            next() < 0.4
              ? [
                  ring(next, centre, radius, 3 + Math.floor(next() * 18), snap),
                  ring(next, centre, radius * 0.3, 3 + Math.floor(next() * 6), snap),
                ]
              : [ring(next, centre, radius, 3 + Math.floor(next() * 18), snap)],
          ),
        ];
        const level = -2 + next() * 7;
        const bounds = [Infinity, Infinity, -Infinity, -Infinity];
        for (const polygon of polygons)
          for (let k = 0; k < 4; k++)
            bounds[k] = (k < 2 ? Math.min : Math.max)(
              bounds[k] as number,
              polygon.bounds[k] as number,
            );
        return { stage: { level, sea: false, bank: level + next() * 3 }, polygons, bounds };
      };
      const bodies = Array.from({ length: 2 + Math.floor(next() * 4) }, (_, b) => bodyOf(b));
      const late = bodyOf(9);
      // Few blocks kept, so boxes read blocks worked out again as well as kept ones.
      const blocks = createTerrainWaterCapBlocks(step, spill, rise, 6);
      const pad = Math.ceil(reach / step) + 1;
      const check = (all: readonly (ReferenceBody & { bounds: number[] })[]) => {
        for (let box = 0; box < 3; box++) {
          // Around a body, often across its shore.
          const near = all[Math.floor(next() * all.length)] as { bounds: number[] };
          const x = (near.bounds[0] as number) - 250 + next() * 300;
          const z = (near.bounds[1] as number) - 250 + next() * 300;
          const i0 = Math.floor(x / step),
            j0 = Math.floor(z / step);
          const i1 = i0 + 20 + Math.floor((next() * 300) / step),
            j1 = j0 + 20 + Math.floor((next() * 300) / step);
          const got = blocks.over(i0, j0, i1, j1, all);
          // The old computation over this box with every body: each of the box's points read
          // from all that can cap it, its true cap.
          const lattice = referenceLatticeOver(
            [i0 * step, j0 * step, i1 * step, j1 * step],
            step,
            pad,
          );
          const truth = referenceBankCaps(lattice, all, spill, rise);
          const li = Math.round(lattice.x0 / step),
            lj = Math.round(lattice.z0 / step);
          expect(li + pad).toBeLessThanOrEqual(i0 + 1);
          expect(lj + pad).toBeLessThanOrEqual(j0 + 1);
          for (let j = j0; j <= j1; j++)
            for (let i = i0; i <= i1; i++) {
              const want = truth[(j - lj) * lattice.cols + i - li] as number;
              const window = got?.find(
                (w) => i >= w.i0 && j >= w.j0 && i < w.i0 + w.cols && j < w.j0 + w.rows,
              );
              const have = window
                ? (window.caps[(j - window.j0) * window.cols + i - window.i0] as number)
                : Infinity;
              if (!Object.is(have, want))
                throw new Error(
                  `seed ${seed}: point ${i},${j} capped ${have}, whole lattice ${want}`,
                );
              points++;
              if (want !== Infinity) capped++;
            }
        }
      };
      check(bodies);
      // A body staged later: the blocks near it are worked out again with it.
      blocks.forget(late.bounds);
      check([...bodies, late]);
    }
    expect(points).toBeGreaterThan(1_000_000);
    expect(capped).toBeGreaterThan(points / 20);
  }, 60_000);
});
