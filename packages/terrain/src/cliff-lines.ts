/**
 * Mapped cliffs as evidence of rock. A map draws a cliff as a line (`TerrainSemanticTile.cliffs`)
 * and gives its face to the meadow, the wood or the beach on either side; elevation data, with a
 * post every 13 to 25 m, rounds the drop off into a bank of 20 or 30 degrees. Neither says rock on
 * its own: Edinburgh's Castle Rock, a crag of 80 m, was a grass slope under its castle. Read
 * together they do: ground that slopes within reach of a mapped cliff is that cliff, and turns to
 * rock at a far gentler angle than ground nobody has called one (`TerrainSteepGround`).
 *
 * `terrainCliffField` answers how near the nearest cliff is, 1 at the line and 0 out of reach. The
 * painter (semantic-client.ts, `steepened`) moves its slope thresholds by it. Both sides of the
 * line count alike: rounding spreads the drop both ways, and level ground above or below never
 * passes the slope test, so which side is the low one need not be known.
 *
 * Segments are filed in square cells the size of the reach, so a query reads the few near it: the
 * painter asks once for every steep vertex of a tile.
 */
import type { TerrainSemanticLine, TerrainSemanticPoint } from './semantic-types';

/** Meters from a mapped cliff within which sloping ground is its face, and where that ends. */
export const TERRAIN_CLIFF_REACH: Readonly<{ full: number; none: number }> = { full: 25, none: 60 };

/**
 * Slopes, in degrees, between which ground beside a mapped cliff turns to rock: what a sheer face
 * reads once posts have rounded it. `TERRAIN_STEEP_GROUND` is the rule everywhere else.
 */
export const TERRAIN_CLIFF_GROUND: Readonly<{ from: number; full: number }> = {
  from: 13,
  full: 26,
};

export interface TerrainCliffField {
  /** 1 within `TERRAIN_CLIFF_REACH.full` of a cliff, 0 beyond its `none`; tile meters. */
  nearness(x: number, z: number): number;
}

/** Mapped cliff lines (tile units) as a field over a tile `tileSize` meters across. */
export function terrainCliffField(
  cliffs: readonly TerrainSemanticLine[] | undefined,
  tileSize: number,
): TerrainCliffField | undefined {
  if (cliffs === undefined || cliffs.length === 0) return undefined;
  const reach = TERRAIN_CLIFF_REACH.none;
  const segments: number[] = [];
  const cells = new Map<string, number[]>();
  const cell = (v: number): number => Math.floor(v / reach);
  for (const line of cliffs)
    for (let i = 1; i < line.length; i++) {
      const [au, av] = line[i - 1] as TerrainSemanticPoint;
      const [bu, bv] = line[i] as TerrainSemanticPoint;
      const [ax, az, bx, bz] = [au * tileSize, av * tileSize, bu * tileSize, bv * tileSize];
      const at = segments.length;
      segments.push(ax, az, bx, bz);
      for (let x = cell(Math.min(ax, bx) - reach); x <= cell(Math.max(ax, bx) + reach); x++)
        for (let z = cell(Math.min(az, bz) - reach); z <= cell(Math.max(az, bz) + reach); z++) {
          const key = `${x},${z}`;
          const filed = cells.get(key);
          if (filed === undefined) cells.set(key, [at]);
          else filed.push(at);
        }
    }
  if (segments.length === 0) return undefined;
  return {
    nearness(x, z) {
      const filed = cells.get(`${cell(x)},${cell(z)}`);
      if (filed === undefined) return 0;
      let nearest = reach * reach;
      for (const at of filed) {
        const ax = segments[at] as number;
        const az = segments[at + 1] as number;
        const dx = (segments[at + 2] as number) - ax;
        const dz = (segments[at + 3] as number) - az;
        const length = dx * dx + dz * dz;
        const t =
          length > 0 ? Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / length)) : 0;
        const ox = x - ax - dx * t;
        const oz = z - az - dz * t;
        nearest = Math.min(nearest, ox * ox + oz * oz);
      }
      const away =
        (Math.sqrt(nearest) - TERRAIN_CLIFF_REACH.full) / (reach - TERRAIN_CLIFF_REACH.full);
      const t = Math.min(1, Math.max(0, away));
      return 1 - t * t * (3 - 2 * t);
    },
  };
}
