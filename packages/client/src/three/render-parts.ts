// Which triangles of a large mesh stand where, so a renderer can draw the ones in sight alone.
//
// A tile's streets are one mesh: one draw, and all of its triangles whenever any of them is in
// view. Kept in the order of the ground they stand on, a part of the tile is a run of indices, and
// a frame draws the runs it can see as so many ranges of the same buffers (hidden-culling.ts).
//
// A part may also come in coarser versions, made of the same vertices: further runs of the index,
// past the geometry's draw range, so that everything else that reads the mesh (collision, a cut
// for an opening, a renderer that knows nothing of parts) sees the mesh as built and no more.
//
// `partitionIndex` puts an index in that order, off the main thread where the mesh is built. It
// keeps the order triangles have within a part, and no more: a mesh whose faces lie exactly in one
// plane and count on being drawn in turn must not be partitioned.
//
// Related: hidden-culling.ts (reads the parts), terrain's surface meshes (which have them).

import type * as THREE from 'three';

/** `userData` key, on a geometry, of its {@link RenderParts}. */
export const RENDER_PARTS: 'renderParts' = 'renderParts';

export interface RenderParts {
  /** Each part's bounds in the geometry's own coordinates: min x, y, z, then max x, y, z. */
  boxes: Float32Array;
  /**
   * Where each part begins in the index, and where the last one ends: from 0 to the end of the
   * geometry's draw range, which `levels` need stated (`setDrawRange`).
   */
  starts: Uint32Array;
  /** The same parts with fewer triangles, finest first. */
  levels?: readonly RenderLevel[];
}

/** Every part of a mesh again, for a view from farther off. */
export interface RenderLevel {
  /** How far its surface may lie from the mesh as built, meters. */
  error: number;
  /** Where each part's version begins in the index, and where the last one ends. */
  starts: Uint32Array;
}

export interface PartitionOptions {
  /** Triangles a part holds, about (default 1,500). */
  triangles?: number;
  /** Parts at most (default 64). */
  maxParts?: number;
}

/** A geometry's parts, if it states any. */
export function partsOf(geometry: THREE.BufferGeometry): RenderParts | undefined {
  return geometry.userData[RENDER_PARTS] as RenderParts | undefined;
}

/** The two halves of a cell's column and row, bit by bit: cells near each other come near in it. */
function interleave(x: number, z: number): number {
  let code = 0;
  for (let bit = 0; bit < 4; bit++)
    code |= (((x >> bit) & 1) << (bit * 2)) | (((z >> bit) & 1) << (bit * 2 + 1));
  return code;
}

/**
 * Put the triangles of `index` in the order of the ground (x, z) they stand on, in place, and
 * return the parts that makes. `positions` holds `stride` numbers a vertex, x, y and z first.
 * Undefined, with the index as it was, for a mesh too small to be worth parting.
 */
export function partitionIndex(
  index: Uint16Array | Uint32Array,
  positions: ArrayLike<number>,
  stride: number,
  options: PartitionOptions = {},
): RenderParts | undefined {
  const target = options.triangles ?? 1500;
  const triangles = Math.floor(index.length / 3);
  const wanted = Math.min(options.maxParts ?? 64, Math.ceil(triangles / target));
  if (wanted < 2) return undefined;
  let minX = Number.POSITIVE_INFINITY,
    minZ = Number.POSITIVE_INFINITY,
    maxX = Number.NEGATIVE_INFINITY,
    maxZ = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < triangles * 3; i++) {
    const at = (index[i] as number) * stride;
    const x = positions[at] as number,
      z = positions[at + 2] as number;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  // Cells about square, twice as many as the parts wanted: neighbors with little in them join.
  const width = Math.max(1e-6, maxX - minX),
    depth = Math.max(1e-6, maxZ - minZ);
  const edge = Math.sqrt((width * depth) / (wanted * 2));
  const columns = Math.min(16, Math.max(1, Math.round(width / Math.max(edge, width / 16)))),
    rows = Math.min(16, Math.max(1, Math.round(depth / Math.max(edge, depth / 16))));
  const counts = new Uint32Array(257);
  const cellOf = new Uint8Array(triangles);
  for (let t = 0; t < triangles; t++) {
    let x = 0,
      z = 0;
    for (let k = 0; k < 3; k++) {
      const at = (index[t * 3 + k] as number) * stride;
      x += positions[at] as number;
      z += positions[at + 2] as number;
    }
    const cell = interleave(
      Math.min(columns - 1, Math.max(0, Math.floor(((x / 3 - minX) / width) * columns))),
      Math.min(rows - 1, Math.max(0, Math.floor(((z / 3 - minZ) / depth) * rows))),
    );
    cellOf[t] = cell;
    counts[cell + 1] = (counts[cell + 1] as number) + 1;
  }
  for (let cell = 0; cell < 256; cell++)
    counts[cell + 1] = (counts[cell + 1] as number) + (counts[cell] as number);
  const next = counts.slice(0, 256);
  const source = index.slice(0, triangles * 3);
  for (let t = 0; t < triangles; t++) {
    const cell = cellOf[t] as number;
    const to = next[cell] as number;
    next[cell] = to + 1;
    index[to * 3] = source[t * 3] as number;
    index[to * 3 + 1] = source[t * 3 + 1] as number;
    index[to * 3 + 2] = source[t * 3 + 2] as number;
  }
  const starts = [0];
  for (let cell = 0; cell < 256; cell++) {
    const end = counts[cell + 1] as number;
    const begun = starts[starts.length - 1] as number;
    if (end - begun >= target * 0.75 && triangles - end >= target * 0.4) starts.push(end);
  }
  starts.push(triangles);
  const parts = starts.length - 1;
  if (parts < 2) return undefined;
  const boxes = new Float32Array(parts * 6);
  for (let part = 0; part < parts; part++) {
    let x0 = Number.POSITIVE_INFINITY,
      y0 = Number.POSITIVE_INFINITY,
      z0 = Number.POSITIVE_INFINITY,
      x1 = Number.NEGATIVE_INFINITY,
      y1 = Number.NEGATIVE_INFINITY,
      z1 = Number.NEGATIVE_INFINITY;
    const end = (starts[part + 1] as number) * 3;
    for (let i = (starts[part] as number) * 3; i < end; i++) {
      const at = (index[i] as number) * stride;
      const x = positions[at] as number,
        y = positions[at + 1] as number,
        z = positions[at + 2] as number;
      if (x < x0) x0 = x;
      if (y < y0) y0 = y;
      if (z < z0) z0 = z;
      if (x > x1) x1 = x;
      if (y > y1) y1 = y;
      if (z > z1) z1 = z;
    }
    boxes.set([x0, y0, z0, x1, y1, z1], part * 6);
  }
  return { boxes, starts: Uint32Array.from(starts, (t) => t * 3) };
}

/** The box round every part. */
export function partsBounds(parts: RenderParts, target: THREE.Box3): THREE.Box3 {
  target.makeEmpty();
  const { boxes } = parts;
  for (let b = 0; b < boxes.length; b += 6) {
    target.min.x = Math.min(target.min.x, boxes[b] as number);
    target.min.y = Math.min(target.min.y, boxes[b + 1] as number);
    target.min.z = Math.min(target.min.z, boxes[b + 2] as number);
    target.max.x = Math.max(target.max.x, boxes[b + 3] as number);
    target.max.y = Math.max(target.max.y, boxes[b + 4] as number);
    target.max.z = Math.max(target.max.z, boxes[b + 5] as number);
  }
  return target;
}
