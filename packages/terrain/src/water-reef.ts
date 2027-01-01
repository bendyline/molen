/**
 * Reefs under the sea. The map gives a reef as water of its own, over the sea's; it has no surface,
 * so staging (water-stages.ts, `terrainReefInSea`) leaves it to the sea, and the water mesh takes
 * no body from it. What it leaves is this: how much of a reef lies under each vertex of the sea, 0
 * to 1 across a soft edge, from which the water shaders draw paler water, coral heads and a ragged
 * rim, all below the waves and all of it color, so nothing stands in the water.
 *
 * It is read on the lattice the sea's surface is laid on (water-shore.ts): the sea is drawn a cell
 * at a time where the four corners differ, and points between corners take what the lattice says,
 * so two pieces that share an edge agree along it. In a distant tile the lattice is coarse and the
 * edge softens with it: a reef narrower than a cell is a faint streak, never a sawtooth.
 *
 * Gotchas:
 * - An edge along the tile's side is where the tile cut the reef, not its rim, and is left out.
 * - The attribute is written only for tiles with a reef. Without it GLSL reads 0, and the TSL
 *   asks the geometry first (`waterReefNode` in water-surf.ts).
 *
 * Related files: water-stages.ts, water-shore.ts (the surface), water-surf.ts (the look).
 */
import type { TerrainSemanticPoint, TerrainSemanticPolygon } from './semantic-types';

/** How much of a reef lies under the water, one float a vertex: 0 open sea, 1 well inside one. */
export const WATER_REEF_ATTRIBUTE = 'waterReef';
/** Metres from a reef's mapped rim, either way, over which it comes up from the open sea. */
const RIM = 14;
/** And at least this many lattice cells. */
const RIM_CELLS = 0.75;

/** The reefs of one tile over the lattice its sea is laid on: `cells` cells of `size` metres. */
export class WaterReefs {
  /** At the lattice's corners, one cell past the tile all round. */
  private readonly nodes: Float32Array;
  private readonly across: number;
  private readonly cell: number;
  /** Where along the tile each line of corners is read: those on its side or past it, just within. */
  private readonly lines: Float64Array;

  constructor(polygons: readonly TerrainSemanticPolygon[], size: number, cells: number) {
    this.cell = size / cells;
    this.across = cells + 3;
    this.nodes = new Float32Array(this.across * this.across);
    const within = this.cell * 1e-3;
    this.lines = Float64Array.from({ length: this.across }, (_, line) =>
      Math.max(within, Math.min(size - within, (line - 1) * this.cell)),
    );
    const rim = Math.max(RIM, RIM_CELLS * this.cell);
    for (const polygon of polygons) this.add(polygon, size, rim);
  }

  private add(polygon: TerrainSemanticPolygon, size: number, rim: number): void {
    const { across, cell } = this;
    const lines = this.lines;
    const nodes = this.nodes;
    const node = (value: number): number => Math.max(0, Math.min(across - 1, value + 1));
    const rings = [polygon.outer, ...(polygon.holes ?? [])];
    let minX = Infinity,
      minZ = Infinity,
      maxX = -Infinity,
      maxZ = -Infinity;
    for (const [u, v] of polygon.outer) {
      minX = Math.min(minX, u * size);
      maxX = Math.max(maxX, u * size);
      minZ = Math.min(minZ, v * size);
      maxZ = Math.max(maxZ, v * size);
    }
    const c0 = node(Math.floor((minX - rim) / cell)),
      c1 = node(Math.ceil((maxX + rim) / cell)),
      r0 = node(Math.floor((minZ - rim) / cell)),
      r1 = node(Math.ceil((maxZ + rim) / cell));
    const cols = c1 - c0 + 1,
      rows = r1 - r0 + 1;
    // The square of each corner's distance to the rim, and whether it is inside.
    const near = new Float32Array(cols * rows).fill(rim * rim);
    const inside = new Uint8Array(cols * rows);
    for (const ring of rings)
      for (let i = 0; i < ring.length; i++) {
        const [au, av] = ring[i] as TerrainSemanticPoint,
          [bu, bv] = ring[(i + 1) % ring.length] as TerrainSemanticPoint;
        const ax = au * size,
          az = av * size,
          bx = bu * size,
          bz = bv * size;
        // Even-odd along each row of corners the edge crosses: all to the right of it change.
        const low = Math.min(az, bz),
          high = Math.max(az, bz);
        for (
          let r = Math.max(r0, Math.floor(low / cell));
          r <= Math.min(r1, Math.floor(high / cell) + 2);
          r++
        ) {
          const z = lines[r] as number;
          if (az > z === bz > z) continue;
          const x = ax + ((z - az) * (bx - ax)) / (bz - az);
          for (let c = Math.max(c0, Math.floor(x / cell)); c <= c1; c++) {
            if ((lines[c] as number) <= x) continue;
            const i = (r - r0) * cols + c - c0;
            inside[i] = 1 - (inside[i] as number);
          }
        }
        if ((au === bu && cut(au)) || (av === bv && cut(av))) continue;
        const dx = bx - ax,
          dz = bz - az;
        const length2 = dx * dx + dz * dz || 1;
        const from = Math.max(c0, node(Math.floor((Math.min(ax, bx) - rim) / cell))),
          to = Math.min(c1, node(Math.ceil((Math.max(ax, bx) + rim) / cell)));
        for (
          let r = Math.max(r0, node(Math.floor((low - rim) / cell)));
          r <= Math.min(r1, node(Math.ceil((high + rim) / cell)));
          r++
        )
          for (let c = from; c <= to; c++) {
            const x = (lines[c] as number) - ax,
              z = (lines[r] as number) - az;
            const t = Math.max(0, Math.min(1, (x * dx + z * dz) / length2));
            const d2 = (x - t * dx) ** 2 + (z - t * dz) ** 2;
            const i = (r - r0) * cols + c - c0;
            if (d2 < (near[i] as number)) near[i] = d2;
          }
      }
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const share = Math.sqrt(near[i] as number) / (2 * rim);
        const strength = inside[i] === 1 ? 0.5 + share : 0.5 - share;
        const k = (r + r0) * across + c + c0;
        if (strength > (nodes[k] as number)) nodes[k] = strength;
      }
  }

  /** Whether a cell of the lattice holds part of a reef's rim: its corners differ. */
  isNear(ix: number, iz: number): boolean {
    const { across } = this;
    const nodes = this.nodes;
    if (ix < -1 || iz < -1 || ix > across - 3 || iz > across - 3) return false;
    const i = (iz + 1) * across + ix + 1;
    const first = nodes[i] as number;
    return nodes[i + 1] !== first || nodes[i + across] !== first || nodes[i + across + 1] !== first;
  }

  /** How much of a reef lies at a point of the tile, in metres from its corner. */
  at(x: number, z: number): number {
    const { across, cell } = this;
    const nodes = this.nodes;
    const u = Math.max(0, Math.min(across - 1.000001, x / cell + 1)),
      v = Math.max(0, Math.min(across - 1.000001, z / cell + 1));
    const c = Math.floor(u),
      r = Math.floor(v);
    const fu = u - c,
      fv = v - r;
    const i = r * across + c;
    const top = (nodes[i] as number) * (1 - fu) + (nodes[i + 1] as number) * fu;
    const bottom =
      (nodes[i + across] as number) * (1 - fu) + (nodes[i + across + 1] as number) * fu;
    return top * (1 - fv) + bottom * fv;
  }
}

/** A tile's own side (or its buffer's), in tile units. */
const cut = (value: number): boolean => value <= 1e-7 || value >= 1 - 1e-7;
