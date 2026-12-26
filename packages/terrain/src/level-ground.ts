/**
 * Low, flat towns whose elevation data measured their roofs, leveled at their streets.
 *
 * Worldwide elevation is mostly a surface model: radar or stereo pictures of whatever stood
 * highest, which in an old town is its roofs and trees. On sloping ground that is a few metres of
 * noise. In a canal town it is the whole relief: Terrarium holds the middle of Amsterdam at 7 to
 * 13 m, a hill of roofs on ground that is level to a metre or two and stands about a metre and a
 * half above its canals. Haarlem, Leiden, Alkmaar and Utrecht each stand on a hill of their own
 * the same way. Streets rolled over those hills, a car on a quay leaned like a ship, and each reach
 * of canal took its level from the roofs beside it, two metres from the next.
 *
 * Nothing in the data tells such a hill from a real one, so the host names the towns
 * (`TerrainLevelGround`): a circle, and the height of its streets. Ground in the circle stands no
 * higher than that and no more than `RELIEF` lower, and past its edge between two slopes that leave
 * it, gentle at first and steepening to the vertical over `EDGE` metres, so the town meets the
 * ground around it without a step. The lower bound is for its parks and docks: many are polder, held
 * at 0 m by data that knows nothing below the sea, and the town's water stood over their paths.
 *
 * The heights are leveled where elevation tiles are read (`createTerrainPackagePyramidHeightSource`,
 * on the page or in the elevation worker), before anything else sees them: the ground drawn at
 * every level of detail, the ground roads and tunnels are graded on, and the ground landmarks stand
 * on then agree by construction. The water of these towns is staged beside them
 * (`TerrainWaterStagesOptions.levelGround`, water-stages.ts).
 *
 * Gotchas:
 * - Places are read as fractions of the whole Web Mercator square, never in world units: a stream
 *   may be placed on a floating origin, and the worker is sent these circles as data.
 * - A height depends on its place alone, so tiles that share an edge, and a tile and its parent,
 *   level the samples they share alike.
 */
import { Heightfield } from './heightfield';
import { type TerrainPyramidTileAddress, terrainPyramidTileCount } from './pyramid-types';

/** A low, flat town (see the module comment). Plain data: it is posted to the elevation worker. */
export interface TerrainLevelGround {
  /** Longitude and latitude of its middle, degrees. */
  center: readonly [number, number];
  /** How far it reaches from there, metres. */
  radius: number;
  /** The height of its streets, metres: its ground lies at that or up to `RELIEF` under it. */
  ground: number;
  /**
   * The level its canals, ponds and rivers stand at, metres (their surface is drawn the renderer's
   * water offset above it). Omitted, they stand at the sea's.
   */
  water?: number;
}

/** How far a town's ground may lie under its streets, metres. */
const RELIEF = 1;
/** Ground past a town's edge meets its own height within this far, metres. */
const EDGE = 1000;
/** How steeply ground may leave a town's level at its edge, metres a metre. */
const EDGE_SLOPE = 0.01;
/** Half the Web Mercator square's side, metres at the equator. */
const HALF_WORLD = Math.PI * 6_378_137;

/** A town's circle as fractions of the Web Mercator square. */
export interface TerrainLevelGroundCircle {
  x: number;
  z: number;
  /** Metres on the ground across the whole square at its latitude. */
  metres: number;
  radius: number;
  ground: number;
  water?: number;
}

/** The circles of `towns`, checked. */
export function terrainLevelGroundCircles(
  towns: readonly TerrainLevelGround[],
): TerrainLevelGroundCircle[] {
  return towns.map(({ center, radius, ground, water }) => {
    const [longitude, latitude] = center;
    if (
      ![longitude, latitude, radius, ground, water ?? 0].every(Number.isFinite) ||
      Math.abs(longitude) > 180 ||
      Math.abs(latitude) > 85 ||
      radius <= 0 ||
      (water !== undefined && water >= ground)
    )
      throw new RangeError('invalid level ground: a place, a radius, and ground above its water');
    const sine = Math.sin((latitude * Math.PI) / 180);
    return {
      x: (longitude + 180) / 360,
      z: 0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI),
      metres: 2 * HALF_WORLD * Math.sqrt(1 - sine * sine),
      radius,
      ground,
      ...(water === undefined ? {} : { water }),
    };
  });
}

/** The town whose circle holds a place (fractions of the Web Mercator square), if any does. */
export function terrainLevelGroundAt(
  circles: readonly TerrainLevelGroundCircle[],
  x: number,
  z: number,
): TerrainLevelGroundCircle | undefined {
  return circles.find((circle) => distanceTo(circle, x, z) <= circle.radius);
}

/** The towns whose circles reach a tile, their edges' slopes too with `edges`. */
export function terrainLevelGroundNear(
  circles: readonly TerrainLevelGroundCircle[],
  { level, x, z }: TerrainPyramidTileAddress,
  edges = false,
): TerrainLevelGroundCircle[] {
  const count = terrainPyramidTileCount(level);
  return circles.filter((circle) => {
    // The tile's place nearest the middle.
    const nx = Math.min(Math.max(circle.x, x / count), (x + 1) / count);
    const nz = Math.min(Math.max(circle.z, z / count), (z + 1) / count);
    return distanceTo(circle, nx, nz) < circle.radius + (edges ? EDGE : 0);
  });
}

function distanceTo(circle: TerrainLevelGroundCircle, x: number, z: number): number {
  const dx = (x - circle.x) * circle.metres;
  const dz = (z - circle.z) * circle.metres;
  return Math.sqrt(dx * dx + dz * dz);
}

/** How far ground may stand from a town's level `out` metres past its edge (negative inside it). */
function leeway(out: number): number {
  if (out <= 0) return 0;
  if (out >= EDGE) return Number.POSITIVE_INFINITY;
  return (EDGE_SLOPE * out) / (1 - out / EDGE);
}

/** A tile's field with the towns it reaches leveled; the field itself where that moves nothing. */
export function withTerrainLevelGround(
  heightfield: Heightfield,
  address: TerrainPyramidTileAddress,
  circles: readonly TerrainLevelGroundCircle[],
): Heightfield {
  const near = terrainLevelGroundNear(circles, address, true);
  if (near.length === 0) return heightfield;
  const { min: lowest, max: highest } = heightfield.heightExtent();
  if (near.every(({ ground }) => highest <= ground && lowest >= ground - RELIEF))
    return heightfield;
  const { cols, rows, heightRange } = heightfield;
  const span = heightRange.max - heightRange.min;
  /** A height as the field's samples hold it. */
  const unit = (height: number): number =>
    Math.min(Math.max((height - heightRange.min) / span, 0), 1);
  const count = terrainPyramidTileCount(address.level);
  const grid = heightfield.copySamples();
  let moved = false;
  for (let row = 0; row < rows; row++) {
    const z = (address.z + row / (rows - 1)) / count;
    for (let col = 0; col < cols; col++) {
      const x = (address.x + col / (cols - 1)) / count;
      const i = row * cols + col;
      for (const circle of near) {
        const free = leeway(distanceTo(circle, x, z) - circle.radius);
        if (free === Number.POSITIVE_INFINITY) continue;
        const top = unit(circle.ground + free);
        const bottom = unit(circle.ground - RELIEF - free);
        const sample = grid[i] as number;
        const level = Math.min(Math.max(sample, bottom), top);
        if (level === sample) continue;
        grid[i] = level;
        moved = true;
      }
    }
  }
  return moved
    ? new Heightfield(grid, cols, rows, {
        origin: heightfield.origin,
        worldSize: heightfield.worldSize,
        height: heightRange,
        validated: true,
      })
    : heightfield;
}
