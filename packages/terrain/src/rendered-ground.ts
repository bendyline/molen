/**
 * Height of the rendered terrain surface (not the source heightfield) at a world X/Z. Ground
 * overlays such as roads are draped on the rendered grid (`surfaceResolution` vertices per
 * side, each cell split into two triangles like `buildChunkGeometry`, see `terrainCellSplitNwSe`);
 * objects that must sit on painted roads sample the same triangles so they neither sink nor
 * float between grid vertices.
 */

/**
 * Meters by which a cell's NE-SW diagonal must join more different heights than its NW-SE one
 * before the cell is split along NW-SE instead. Nearly level cells keep the usual split.
 */
const SPLIT_MARGIN = 0.01;

/**
 * Whether a rendered grid cell is split along its NW-SE diagonal, into (NW, SE, NE) and
 * (NW, SW, SE), rather than along NE-SW into (NW, SW, NE) and (NE, SW, SE). A cell takes the
 * diagonal joining the closer heights, so a crease crossing it (a bluff's foot, the edge of a
 * road's bench) runs along a triangle edge. With one diagonal everywhere, a crease running the
 * other way zigzagged through every cell: a rail line along the foot of Seattle's waterfront
 * bluff rode over a sawtooth of 1-3 m humps and pits.
 *
 * Every reader of the rendered grid decides with this, from the vertex heights as the mesh
 * stores them (32-bit floats), so they all agree on the triangles.
 */
export function terrainCellSplitNwSe(nw: number, ne: number, sw: number, se: number): boolean {
  return (
    Math.abs(Math.fround(nw) - Math.fround(se)) + SPLIT_MARGIN <
    Math.abs(Math.fround(ne) - Math.fround(sw))
  );
}

/**
 * Height inside a rendered grid cell from its corner heights, `u` east and `v` south across it
 * (0-1), on the triangles `terrainCellSplitNwSe` chooses. `splitNwSe` overrides the choice (a
 * reader that knows the mesh's own triangles).
 */
export function terrainCellHeight(
  nw: number,
  ne: number,
  sw: number,
  se: number,
  u: number,
  v: number,
  splitNwSe: boolean = terrainCellSplitNwSe(nw, ne, sw, se),
): number {
  if (splitNwSe)
    return u >= v ? nw * (1 - u) + ne * (u - v) + se * v : nw * (1 - v) + sw * (v - u) + se * u;
  if (u + v <= 1) return nw * (1 - u - v) + ne * u + sw * v;
  return se * (u + v - 1) + ne * (1 - v) + sw * (1 - u);
}

/** The part of a heightfield the sampler reads. */
export interface RenderedGroundSource {
  readonly cols: number;
  sampleHeight(x: number, z: number): number;
}

/**
 * Build a world-space sampler for one tile's rendered ground. Points outside the tile clamp to
 * its edge cells. Vertex heights are cached, so the sampler is cheap after the first queries.
 */
export function renderedGroundSampler(
  heightfield: RenderedGroundSource,
  origin: readonly [number, number],
  tileSize: number,
  surfaceResolution?: number,
): (x: number, z: number) => number {
  const cells = Math.max(1, (surfaceResolution ?? heightfield.cols) - 1);
  const spacing = tileSize / cells;
  const stride = cells + 1;
  const heights = new Float64Array(stride * stride).fill(Number.NaN);
  const vertex = (x: number, z: number): number => {
    const key = z * stride + x;
    let height = heights[key] as number;
    if (Number.isNaN(height)) {
      height = heightfield.sampleHeight(origin[0] + x * spacing, origin[1] + z * spacing);
      heights[key] = height;
    }
    return height;
  };
  return (wx, wz) => {
    const gx = (wx - origin[0]) / spacing;
    const gz = (wz - origin[1]) / spacing;
    const x = Math.max(0, Math.min(cells - 1, Math.floor(gx)));
    const z = Math.max(0, Math.min(cells - 1, Math.floor(gz)));
    const u = Math.max(0, Math.min(1, gx - x));
    const v = Math.max(0, Math.min(1, gz - z));
    return terrainCellHeight(
      vertex(x, z),
      vertex(x + 1, z),
      vertex(x, z + 1),
      vertex(x + 1, z + 1),
      u,
      v,
    );
  };
}
