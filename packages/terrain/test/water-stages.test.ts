import { describe, expect, it } from 'vitest';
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
  createTerrainWaterStages,
  isTerrainStandingWater,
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
const BUFFER = SIZE / 64;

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

/** The lake's piece in a tile at level 4, clipped to the tile and its buffer as decoders keep. */
function piece(x: number, z: number): TerrainSemanticPolygon | undefined {
  const [ox, oz] = terrainPyramidTileOrigin(pyramid, { level: LEVEL, x, z });
  const west = Math.max(LAKE.west, ox - BUFFER);
  const east = Math.min(LAKE.east, ox + SIZE + BUFFER);
  const north = Math.max(LAKE.north, oz - BUFFER);
  const south = Math.min(LAKE.south, oz + SIZE + BUFFER);
  if (west >= east || north >= south) return undefined;
  const u = (value: number): number => (value - ox) / SIZE;
  const v = (value: number): number => (value - oz) / SIZE;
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
    tileSize: SIZE,
    signal,
  };
}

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

  it('keeps a basin below the sea whose shores lie below it too', () => {
    // The Dead Sea: its surface and its shores some 400 m below sea level.
    const stage = terrainWaterStageFromSamples(
      { interior: Array(60).fill(-412), shore: ramp(-410, -380) },
      0,
    );
    expect(stage).toEqual({ level: -412, sea: false });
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

describe('createTerrainWaterStages', () => {
  it('gives every tile of a lake the level of the whole lake', async () => {
    // Each tile's own piece would read 36 m in the west tile and 55 m in the east one.
    const west = await stagedPolygon(stagesFor(domed), 3);
    const east = await stagedPolygon(stagesFor(domed), 4);
    expect(terrainWaterStageOf(west)?.sea).toBe(false);
    expect(terrainWaterStageOf(west)?.level).toBeCloseTo(20, 3);
    expect(terrainWaterStageOf(east)).toEqual(terrainWaterStageOf(west));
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

  it('leaves rivers and water the host stages itself as their tiles have them', async () => {
    const river = await stagedPolygon(stagesFor(domed, featuresFor({ subclass: 'river' })), 3);
    expect(terrainWaterStageOf(river)).toBeUndefined();
    const authored = await stagedPolygon(
      stagesFor(domed, featuresFor(), { exclude: (feature) => feature.id === 7 }),
      3,
    );
    expect(terrainWaterStageOf(authored)).toBeUndefined();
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
});
