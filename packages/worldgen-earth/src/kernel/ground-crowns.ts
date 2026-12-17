/**
 * Paved ground and the plants on it. The terrain's land cover paves urban ground over as its
 * buildings cover it (`urbanGround`, from `terrainUrbanGroundCoverage`: the footprints, raised to
 * the tile's built-up evidence), and the scatter must agree with the paint:
 *
 * - `batchGroundCrowns`: the shrub crowns the ground material paints over one batch, for
 *   scatter's `crowns` rules. The pattern lies in world meters and repeats with the ground's
 *   lattice, the batch in local meters from its corner, so a plant lands on the crown seen from
 *   the air. Paved ground keeps none of its brush.
 * - `pavedOpenGroundGate`: the wild plants of ground no map polygon covers (rules naming only
 *   `open_ground`: the habitat's trees, brush and rough grass) thin by the share the ground paves
 *   over. Without it, a container terminal or a freight yard mapped with no land use, painted
 *   paving by its built-up evidence, still stood a wild tree every 700 m².
 * - `urbanGroundPaved`: the paved share itself, which residential-trees.ts reads to thin the
 *   yard it guesses round a small building on unmapped ground. Each class paves on its own ramp
 *   (`terrainUrbanGroundRamp`: residential land later than the rest), as the paint does.
 *
 * Related: molen-terrain building-coverage.ts (the coverage and the paving ramp),
 * semantic-client.ts (the paint), semantic-adapter.ts (where both join the scatter input).
 */
import {
  sampleTerrainBuildingCoverage,
  TERRAIN_GROUND_CROWNS,
  TERRAIN_URBAN_GROUND_CLASSES,
  type TerrainBuildingCoverage,
  type TerrainSemanticTile,
  terrainGroundCrown,
  terrainUrbanGroundCoverage,
  terrainUrbanGroundPaved,
  terrainUrbanGroundRamp,
} from '@bendyline/molen-terrain/kernel';
import type { ScatterGroundCrowns, ScatterRule } from '@bendyline/molen-worldgen/kernel';

const URBAN = new Set(TERRAIN_URBAN_GROUND_CLASSES);
/** semantic-adapter.ts's `OPEN_GROUND_LABEL` (not imported: that module imports this one). */
const OPEN_GROUND = 'open_ground';

/** Where the batch lies: its corner in world meters and its edge in local meters. */
interface BatchPlace {
  originX: number;
  originZ: number;
  size: number;
}

/**
 * The paved share (0..1) of urban ground at a batch-local point, as the land cover paints it
 * (the terrain's default `urbanGround`), on the ramp of land-cover appearance `appearance`
 * (`terrainUrbanGroundRamp`; omitted, unmapped ground's); the coverage is made on first use.
 */
export function urbanGroundPaved(
  tile: TerrainSemanticTile,
  geom: BatchPlace,
): (x: number, z: number, appearance?: string) => number {
  let coverage: TerrainBuildingCoverage | undefined;
  return (x, z, appearance) => {
    coverage ??= terrainUrbanGroundCoverage(tile);
    const { from, full } = terrainUrbanGroundRamp(appearance);
    return terrainUrbanGroundPaved(
      sampleTerrainBuildingCoverage(coverage, x / geom.size, z / geom.size),
      from,
      full,
    );
  };
}

/**
 * `geom` places the batch: its corner in world meters and its edge. Built-up ground paves over
 * its brush as the land cover does (the terrain's default `urbanGround`), from the batch's own
 * coverage.
 */
export function batchGroundCrowns(
  tile: TerrainSemanticTile,
  geom: BatchPlace,
): ScatterGroundCrowns {
  const { cell } = TERRAIN_GROUND_CROWNS;
  const paved = urbanGroundPaved(tile, geom);
  return {
    cells: ([minX, minZ, maxX, maxZ]) => [
      Math.floor((geom.originX + minX) / cell),
      Math.floor((geom.originZ + minZ) / cell),
      Math.floor((geom.originX + maxX) / cell),
      Math.floor((geom.originZ + maxZ) / cell),
    ],
    crown(i, j) {
      const crown = terrainGroundCrown(i, j);
      return { ...crown, x: crown.x - geom.originX, z: crown.z - geom.originZ };
    },
    open(x, z, appearance) {
      if (!URBAN.has(appearance)) return 1;
      return 1 - paved(x, z, appearance);
    },
  };
}

/** A stable draw in [0, 1) for a world position and a rule, independent of scatter's own. */
function positionDraw(x: number, z: number, salt: number): number {
  let h = Math.imul(Math.round(x * 8), 73856093) ^ Math.imul(Math.round(z * 8), 19349663) ^ salt;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  return ((h ^ (h >>> 16)) >>> 0) / 4_294_967_296;
}

function ruleSalt(id: string): number {
  let salt = 0x2f6b1d;
  for (let i = 0; i < id.length; i++) salt = Math.imul(salt ^ id.charCodeAt(i), 16_777_619);
  return salt;
}

/**
 * A scatter rule gate (`ScatterSampleInput.acceptsRule`) keeping a rule that names only
 * `open_ground` to the share of the ground left unpaved: each candidate stands with probability
 * 1 - paved, drawn from its world position and the rule, so the choice is the same whichever
 * batch or detail tier asks, and a tier's plants stay a subset of a finer one's. Rules with
 * `crowns` are left to the crowns' own `open`, and rules naming any mapped class are left alone:
 * a residential yard's or a park's planting is laid out for that ground.
 */
export function pavedOpenGroundGate(
  tile: TerrainSemanticTile,
  geom: BatchPlace,
): (rule: ScatterRule, x: number, z: number) => boolean {
  const paved = urbanGroundPaved(tile, geom);
  const salts = new Map<string, number | undefined>();
  return (rule, x, z) => {
    let salt = salts.get(rule.id);
    if (!salts.has(rule.id)) {
      salt =
        rule.crowns === undefined &&
        rule.classes.length > 0 &&
        rule.classes.every((label) => label === OPEN_GROUND)
          ? ruleSalt(rule.id)
          : undefined;
      salts.set(rule.id, salt);
    }
    if (salt === undefined) return true;
    const share = paved(x, z);
    return share <= 0 || positionDraw(geom.originX + x, geom.originZ + z, salt) >= share;
  };
}
