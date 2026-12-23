// Skyline face colors baked from the master as it is drawn up close.
import { GLASS_SHEEN, SHARED_MATERIAL_MEANS, tintHueOnce } from '../../worldgen/dist/kernel.mjs';

const SHARED_PREFIX = 'matgraph:molen.worldgen.material.';
// The slots StructureModelLibrary.bindSurfaces binds to shared textured materials.
const SHARED_SLOTS = new Set(['wall', 'roof', 'trim', 'foundation', 'window', 'door']);
const LEAF = 8;
/** Rays per skyline, spread by area, with a floor and a ceiling per face. */
const RAYS = 48000;
const MIN_SAMPLES = 8;
const MAX_SAMPLES = 512;
/** Plastic-number steps of the R2 sequence (Roberts 2018). */
const R2 = [0.7548776662466927, 0.5698402909980532];

/** Data the baked colors depend on besides this file, for the LOD recipe hash. */
export const SKYLINE_COLOR_INPUTS = JSON.stringify({ GLASS_SHEEN, SHARED_MATERIAL_MEANS });

/** The shared graph a primitive draws at runtime, or undefined when it keeps its own material. */
export function sharedSurface(primitive) {
  const surface = primitive.getMaterial()?.getExtras()?.molenSurface;
  const ref = typeof surface?.ref === 'string' ? surface.ref : '';
  const name = ref.startsWith(SHARED_PREFIX) ? ref.slice(SHARED_PREFIX.length) : '';
  // Mirrors StructureModelLibrary.bindSurfaces: a repeating shared surface on a mesh with UVs
  // is replaced by the shared textured material.
  return Object.hasOwn(SHARED_MATERIAL_MEANS, name) &&
    surface.uv === 'repeats' &&
    SHARED_SLOTS.has(surface.slot) &&
    primitive.getAttribute('TEXCOORD_0')
    ? { mean: SHARED_MATERIAL_MEANS[name], glass: surface.slot === 'window' }
    : undefined;
}

/**
 * How a primitive's material colors it at runtime: `tone` multiplies its vertex colors, or, for
 * textured glass (drawn untinted, with its sky reflection), replaces them. A shared surface's
 * tint multiplies its graph's mean, their hue counted once (`hueOnce`: StructureModelLibrary
 * settles the tint the same way); any other material draws its own base color factor.
 */
function tone(primitive) {
  const shared = sharedSurface(primitive);
  if (shared?.glass)
    return { tone: shared.mean.map((value) => value + GLASS_SHEEN), untinted: true };
  if (shared) return { tone: [...shared.mean], untinted: false, hueOnce: true };
  return {
    tone: (primitive.getMaterial()?.getBaseColorFactor() ?? [1, 1, 1, 1]).slice(0, 3),
    untinted: false,
  };
}

function transformInto(target, offset, point, m) {
  const [x, y, z] = point;
  target[offset] = m[0] * x + m[4] * y + m[8] * z + m[12];
  target[offset + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
  target[offset + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
}

/** The master's drawn triangles in model space, each with its mean color and sidedness. */
function sourceTriangles(parts) {
  let count = 0;
  for (const { primitive } of parts)
    count +=
      (primitive.getIndices()?.getCount() ?? primitive.getAttribute('POSITION').getCount()) / 3;
  const positions = new Float32Array(count * 9);
  const colors = new Float32Array(count * 3);
  const single = new Uint8Array(count);
  const point = [0, 0, 0],
    color = [0, 0, 0];
  let t = 0;
  for (const { primitive, matrix } of parts) {
    const material = primitive.getMaterial();
    // A see-through pane shows what is behind it.
    if (material?.getAlphaMode() === 'BLEND' && material.getBaseColorFactor()[3] < 0.5) continue;
    const mirrored =
      matrix[0] * (matrix[5] * matrix[10] - matrix[9] * matrix[6]) -
        matrix[4] * (matrix[1] * matrix[10] - matrix[9] * matrix[2]) +
        matrix[8] * (matrix[1] * matrix[6] - matrix[5] * matrix[2]) <
      0;
    const { tone: surfaceTone, untinted, hueOnce } = tone(primitive);
    const sided = material?.getDoubleSided() ? 0 : 1;
    const position = primitive.getAttribute('POSITION');
    const tint = untinted ? undefined : primitive.getAttribute('COLOR_0');
    const indices = primitive.getIndices();
    const corners = indices?.getCount() ?? position.getCount();
    for (let i = 0; i < corners; i += 3) {
      const sum = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        const index = indices ? indices.getScalar(i + k) : i + k;
        // Mirrored instances swap two corners so model-space winding still faces outward.
        const slot = mirrored && k ? 3 - k : k;
        transformInto(positions, t * 9 + slot * 3, position.getElement(index, point), matrix);
        if (tint) {
          tint.getElement(index, color);
          sum[0] += color[0];
          sum[1] += color[1];
          sum[2] += color[2];
        } else {
          sum[0] += 1;
          sum[1] += 1;
          sum[2] += 1;
        }
      }
      const tinted = [sum[0] / 3, sum[1] / 3, sum[2] / 3];
      const drawn = hueOnce ? tintHueOnce(tinted, surfaceTone) : tinted;
      for (let a = 0; a < 3; a++) colors[t * 3 + a] = drawn[a] * surfaceTone[a];
      single[t] = sided;
      t++;
    }
  }
  return { positions, colors, single, count: t };
}

/** Bounding volume hierarchy split at the spatial median of the longest centroid axis. */
function buildBvh({ positions, count }) {
  const order = new Uint32Array(count);
  const centroids = new Float32Array(count * 3);
  for (let t = 0; t < count; t++) {
    order[t] = t;
    for (let a = 0; a < 3; a++)
      centroids[t * 3 + a] =
        (positions[t * 9 + a] + positions[t * 9 + 3 + a] + positions[t * 9 + 6 + a]) / 3;
  }
  let capacity = Math.max(16, Math.ceil(count / 2));
  let bounds = new Float32Array(capacity * 6);
  let links = new Uint32Array(capacity * 2); // [first, size]; size 0 = inner node, children first, first + 1
  let nodes = 0;
  const grow = () => {
    capacity *= 2;
    const b = new Float32Array(capacity * 6);
    b.set(bounds);
    bounds = b;
    const l = new Uint32Array(capacity * 2);
    l.set(links);
    links = l;
  };
  const allocate = () => {
    if (nodes + 2 > capacity) grow();
    return nodes++;
  };
  const stack = [[allocate(), 0, count]];
  while (stack.length) {
    const [node, start, end] = stack.pop();
    const min = [Infinity, Infinity, Infinity],
      max = [-Infinity, -Infinity, -Infinity],
      cmin = [Infinity, Infinity, Infinity],
      cmax = [-Infinity, -Infinity, -Infinity];
    for (let i = start; i < end; i++) {
      const t = order[i];
      for (let v = 0; v < 3; v++)
        for (let a = 0; a < 3; a++) {
          const value = positions[t * 9 + v * 3 + a];
          if (value < min[a]) min[a] = value;
          if (value > max[a]) max[a] = value;
        }
      for (let a = 0; a < 3; a++) {
        const value = centroids[t * 3 + a];
        if (value < cmin[a]) cmin[a] = value;
        if (value > cmax[a]) cmax[a] = value;
      }
    }
    bounds.set([...min, ...max], node * 6);
    const spans = [0, 1, 2].map((a) => cmax[a] - cmin[a]);
    const axis = spans.indexOf(Math.max(...spans));
    if (end - start <= LEAF || spans[axis] <= 0) {
      links[node * 2] = start;
      links[node * 2 + 1] = end - start;
      continue;
    }
    const split = (cmin[axis] + cmax[axis]) / 2;
    let i = start,
      j = end - 1;
    while (i <= j) {
      if (centroids[order[i] * 3 + axis] < split) i++;
      else {
        const swap = order[i];
        order[i] = order[j];
        order[j] = swap;
        j--;
      }
    }
    let middle = i;
    if (middle === start || middle === end) middle = (start + end) >> 1;
    const left = allocate();
    allocate();
    links[node * 2] = left;
    links[node * 2 + 1] = 0;
    stack.push([left, start, middle], [left + 1, middle, end]);
  }
  return { bounds, links, order };
}

/** Index of the first triangle the ray meets within `far` (front faces of one-sided ones), or -1. */
function cast(bvh, source, origin, direction, far, stack) {
  const { bounds, links, order } = bvh;
  const { positions, single } = source;
  const inverse = direction.map((v) => (v === 0 ? Infinity : 1 / v));
  let nearest = far,
    hit = -1,
    top = 0;
  stack[top++] = 0;
  while (top) {
    const node = stack[--top];
    let t0 = 0,
      t1 = nearest;
    for (let a = 0; a < 3 && t0 <= t1; a++) {
      let near = (bounds[node * 6 + a] - origin[a]) * inverse[a];
      let farther = (bounds[node * 6 + 3 + a] - origin[a]) * inverse[a];
      if (Number.isNaN(near) || Number.isNaN(farther)) {
        // A ray parallel to a slab inside it, along its plane: keep the whole span.
        if (origin[a] < bounds[node * 6 + a] || origin[a] > bounds[node * 6 + 3 + a]) t0 = Infinity;
        continue;
      }
      if (near > farther) [near, farther] = [farther, near];
      if (near > t0) t0 = near;
      if (farther < t1) t1 = farther;
    }
    if (t0 > t1) continue;
    const size = links[node * 2 + 1];
    if (!size) {
      if (top + 2 > stack.length) throw new Error('Skyline color hierarchy is too deep');
      stack[top++] = links[node * 2];
      stack[top++] = links[node * 2] + 1;
      continue;
    }
    for (let i = links[node * 2], end = i + size; i < end; i++) {
      const t = order[i],
        o = t * 9;
      const e1 = [
        positions[o + 3] - positions[o],
        positions[o + 4] - positions[o + 1],
        positions[o + 5] - positions[o + 2],
      ];
      const e2 = [
        positions[o + 6] - positions[o],
        positions[o + 7] - positions[o + 1],
        positions[o + 8] - positions[o + 2],
      ];
      const p = [
        direction[1] * e2[2] - direction[2] * e2[1],
        direction[2] * e2[0] - direction[0] * e2[2],
        direction[0] * e2[1] - direction[1] * e2[0],
      ];
      const det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2];
      // det > 0: the face's counter-clockwise side, its front, faces the ray.
      if (single[t] ? det <= 1e-12 : Math.abs(det) <= 1e-12) continue;
      const s = [
        origin[0] - positions[o],
        origin[1] - positions[o + 1],
        origin[2] - positions[o + 2],
      ];
      const u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det;
      if (u < 0 || u > 1) continue;
      const q = [
        s[1] * e1[2] - s[2] * e1[1],
        s[2] * e1[0] - s[0] * e1[2],
        s[0] * e1[1] - s[1] * e1[0],
      ];
      const v = (direction[0] * q[0] + direction[1] * q[1] + direction[2] * q[2]) / det;
      if (v < 0 || u + v > 1) continue;
      const distance = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det;
      if (distance >= 0 && distance < nearest) {
        nearest = distance;
        hit = t;
      }
    }
  }
  return hit;
}

/**
 * Per-face colors for a flat (one-material) level, in the order `derivative` emits its faces:
 * each group's triangles, skipping degenerate ones. A simplified or convex skyline keeps a few
 * of the master's vertices, so the colors those carried were a sample of the master, not its
 * look: Smith Tower's shaft kept its window corners and drew glass-dark under a pale crown.
 * Each face instead takes the mean of what rays cast inward from just outside it meet first on
 * the master, a few meters deep (`reach`, at least twice the level's error). A face whose rays
 * meet nothing takes the model's mean.
 */
export function bakeSkylineColors(parts, groups, reach) {
  const source = sourceTriangles(parts);
  if (!source.count) return undefined;
  const bvh = buildBvh(source);
  const faces = [];
  let total = 0;
  for (const group of groups)
    for (let i = 0; i < group.indices.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => group.vertices[group.indices[i + k]].position);
      const u = b.map((value, axis) => value - a[axis]);
      const v = c.map((value, axis) => value - a[axis]);
      const normal = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      const length = Math.hypot(...normal);
      if (length < 1e-12) continue;
      faces.push({ a, b, c, normal: normal.map((value) => value / length), area: length / 2 });
      total += length / 2;
    }
  const sampleArea = total / RAYS;
  const stack = new Uint32Array(256);
  const sum = [0, 0, 0];
  let hits = 0;
  const colors = faces.map((face) => {
    const samples = Math.min(
      MAX_SAMPLES,
      Math.max(MIN_SAMPLES, Math.ceil(face.area / Math.max(sampleArea, 1e-12))),
    );
    for (const depth of [reach, reach * 4]) {
      const found = [0, 0, 0];
      let count = 0;
      // An R2 low-discrepancy sequence folded into the triangle: even cover without a lattice,
      // which aliased against window grids and gave the two halves of a wall different tones.
      for (let k = 0; k < samples; k++) {
        let s = (0.5 + R2[0] * k) % 1,
          t = (0.5 + R2[1] * k) % 1;
        if (s + t > 1) {
          s = 1 - s;
          t = 1 - t;
        }
        const origin = [0, 1, 2].map(
          (axis) =>
            face.a[axis] +
            s * (face.b[axis] - face.a[axis]) +
            t * (face.c[axis] - face.a[axis]) +
            face.normal[axis] * depth,
        );
        const hit = cast(
          bvh,
          source,
          origin,
          face.normal.map((value) => -value),
          depth * 2,
          stack,
        );
        if (hit < 0) continue;
        for (let axis = 0; axis < 3; axis++) found[axis] += source.colors[hit * 3 + axis];
        count++;
      }
      if (!count) continue;
      for (let axis = 0; axis < 3; axis++) sum[axis] += (found[axis] / count) * face.area;
      hits += face.area;
      return found.map((value) => value / count);
    }
    return undefined;
  });
  const mean = sum.map((value) => (hits ? value / hits : 1));
  return colors.map((color) => color ?? mean);
}
