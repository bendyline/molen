import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  granite: surface('wall', 'stone_granite', 0.95),
  bedding: surface('foundation', 'stone_granite', 0.985),
  floor: surface('foundation', 'gravel', 0.97),
};

const {
  axis: [U, V],
  xLimits,
  wallFront,
  wallBack,
  visibleHeight,
  windowDesign,
  footing,
  wings,
  floor,
  floorY,
} = JSON.parse(readFileSync(new URL('../windows-plan.json', import.meta.url), 'utf8'));
const C = palette({
  clean: 'b7b0a2',
  dark: '7f7b70',
  silver: 'a7a498',
  fine: '979183',
  warm: 'ab9f8e',
  edge: '9f9c8e',
  pale: 'c2bbae',
  lime: '9c9f83',
  clay: '918363',
  olive: '898864',
  fieldstone: '8b8779',
});
const UP = [0, 1, 0],
  NORTH = [0, 0, -1],
  SOUTH = [0, 0, 1];
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const draw = (out, method) => (slot, ref, p, n, uv, c) =>
  out[method](slot, ref, p.map(world), world(n), uv, c);
const rotated = (out) => ({
  addTriangle: draw(out, 'addTriangle'),
  addQuad: draw(out, 'addQuad'),
  addConvexPolygon: draw(out, 'addConvexPolygon'),
});
const seed = (row, col, variant = 0) =>
  (((Math.imul(row + 111, 612071) ^
    Math.imul(col + 243, 947039) ^
    Math.imul(variant + 701, 1151753)) >>>
    0) %
    10429) /
  10429;
const color = (a, b, t) => lerp(a, b, t);
const xz = ([x, z], h) => [x, h, z];
const width = windowDesign.widthAtBase;
const head = windowDesign.widthAtHead;
const aperture = (x, y) => {
  const r =
    mix(
      width,
      head,
      Math.max(
        0,
        Math.min(1, (y - windowDesign.bottomY) / (windowDesign.topY - windowDesign.bottomY)),
      ),
    ) / 2;
  return [x - r, x + r];
};

function convexFace(out, slot, polygon, coords, normal, tone) {
  const triangles = earcut(polygon.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((i) => coords[i]),
      normal,
      tone,
    );
  }
}

function trimStone(out, coords, outer, inner, key, tone, lod) {
  const { front, back, side } = key;
  const frontShape = coords.map(([x, h]) => outer(x, h));
  const bore = coords.map(([x, h]) => inner(x, h));
  const shade = color(tone, C.dark, 0.26);
  if (lod > 1) {
    const mid = coords.reduce(
      ([u, v], [x, y]) => [u + x / coords.length, v + y / coords.length],
      [0, 0],
    );
    const bevel = coords.map((p) => lerp(p, mid, 0.031));
    const raised = bevel.map(([u, h]) => outer(u, h, 0.016));
    convexFace(out, 'granite', bevel, raised, front, color(tone, C.silver, 0.2));
    for (let i = 0; i < coords.length; i++) {
      const j = (i + 1) % coords.length;
      face(
        out,
        'granite',
        [frontShape[i], frontShape[j], raised[j], raised[i]],
        front,
        color(tone, C.pale, seed(i, coords.length, 2) * 0.21),
      );
    }
  } else convexFace(out, 'granite', coords, frontShape, front, tone);
  convexFace(out, 'granite', coords, bore, back, shade);
  for (let i = 0; i < coords.length; i++) {
    const j = (i + 1) % coords.length;
    const toward = i < 2 ? UP : side;
    face(
      out,
      'granite',
      [frontShape[i], frontShape[j], bore[j], bore[i]],
      toward,
      color(tone, C.clean, seed(i, 18) * 0.28),
    );
  }
}

function frontage(out, lod) {
  const [left, right] = xLimits;
  const tip = visibleHeight;
  const front = (x, h, d = 0) => [x, h, wallFront + Math.max(0, h) * 0.037 - d];
  const back = (x, h) => [x, h, wallBack + Math.max(0, h) * 0.019];
  const normal = { front: NORTH, back: SOUTH, side: [1, 0, 0] };
  const rows =
    lod < 1
      ? [0.075, windowDesign.bottomY, windowDesign.topY, tip]
      : [0.075, 0.86, 1.46, windowDesign.bottomY, windowDesign.topY, 3.29, tip];
  for (let i = 0; i < rows.length - 1; i++) {
    const down = rows[i],
      up = rows[i + 1],
      intervals = [];
    const windows = down >= windowDesign.bottomY && up <= windowDesign.topY;
    let u = left,
      v = left;
    for (const x of windows ? windowDesign.centers : []) {
      const [a, b] = aperture(x, down),
        [c, d] = aperture(x, up);
      intervals.push([u, a, v, c]);
      u = b;
      v = d;
    }
    intervals.push([u, right, v, right]);
    for (const [j, seg] of intervals.entries()) {
      const [a, b, c, d] = seg;
      const nominal = lod === 0 ? 2.3 : lod === 1 ? 1.58 : lod === 2 ? 1.26 : 1.1;
      const blocks = Math.max(1, Math.ceil((b - a) / nominal));
      let prefix = 0;
      for (let k = 0; k < blocks; k++) {
        const end = k === blocks - 1 ? 1 : (k + 1 + (seed(i, k, j) - 0.5) * 0.83) / blocks;
        const low = lerp([a, c], [b, d], prefix),
          high = lerp([a, c], [b, d], end);
        const edgeGap = 0.0025;
        const clipHeight = up === tip ? seed(i, k, 3) * 0.052 + 0.018 : 0;
        const xu = low[0] + edgeGap,
          xc = low[1] + edgeGap;
        const yu = high[0] - edgeGap,
          yc = high[1] - edgeGap;
        const pane = [
          [xu, down],
          [yu, down],
          [yc, up - clipHeight],
          [xc, up - clipHeight],
        ];
        if (lod > 0 && !windows && yu - xu > 0.28) {
          const bend = ([a, b], gap) => {
            const mark = Math.round((a + b) * 40);
            const u = 0.4 + 0.23 * seed(i, mark, 6);
            return [mix(a, b, u) + (seed(i, mark, 14) - 0.5) * 0.089 + gap, mix(down, up, u)];
          };
          pane.splice(2, 0, bend(high, -edgeGap));
          pane.push(bend(low, edgeGap));
        }
        const base = color(C.fine, C.warm, seed(i, k, j) * 0.47);
        const pale = color(base, C.clean, seed(i, k, 23) * 0.53 + 0.14);
        trimStone(out, pane, front, back, normal, pale, lod);
        prefix = end;
      }
    }
  }
  for (let i = 0; i < footing.length - 1; i++) {
    const [a, m] = footing[i],
      [b, n] = footing[i + 1];
    face(
      out,
      'bedding',
      [front(a, Math.min(m, 0.04)), front(b, Math.min(n, 0.04)), front(b, 0.09), front(a, 0.09)],
      NORTH,
      color(C.fieldstone, C.lime, seed(i, 3) * 0.3),
    );
    face(
      out,
      'bedding',
      [back(a, Math.min(m, 0.04)), back(b, Math.min(n, 0.04)), back(b, 0.09), back(a, 0.09)],
      SOUTH,
      C.fieldstone,
    );
  }
}

function wingWall(out, wing, index, lod) {
  const { start, end, steep, base } = wing;
  const dx = end[0] - start[0],
    dz = end[1] - start[1],
    length = Math.hypot(dx, dz);
  const outward = index === 0 ? [-dz / length, 0, dx / length] : [dz / length, 0, -dx / length];
  const inward = outward.map((n) => -n);
  const rows = lod === 0 ? 3 : lod === 1 ? 5 : lod === 2 ? 7 : 9;
  const col = lod === 0 ? 4 : lod === 1 ? 5 : lod === 2 ? 8 : 10;
  const steps = steep
    ? [3.78, 3.49, 2.92, 2.47, 1.87, 1.31, 1.1]
    : [3.65, 3.38, 3.08, 2.51, 2.11, 1.72, 1.33];
  const ridge = (u) => steps[Math.floor(Math.min(0.999, u) * steps.length)];
  const from = (u, h, d) => {
    const [x, z] = lerp(start, end, u);
    return [x + outward[0] * d, h, z + outward[2] * d];
  };
  const normals = { front: outward, back: inward, side: [dx, 0, dz] };
  for (let i = 0; i < col; i++) {
    const lo = i / col,
      high = (i + 1) / col;
    const height = ridge((lo + high) / 2);
    for (let j = 0; j < rows; j++) {
      const a = j / rows,
        b = (j + 1) / rows;
      const y0 = mix(...base, lo),
        y1 = mix(...base, high);
      const lo0 = mix(y0, height, a),
        hi0 = mix(y0, height, b),
        lo1 = mix(y1, height, a),
        hi1 = mix(y1, height, b);
      const offset = 0.0005;
      const corners = [
        [lo + offset, lo0],
        [high - offset, lo1],
        [high - offset, hi1],
        [lo + offset, hi0],
      ];
      const outer = (t, h, d = 0) => from(t, h, d - Math.max(0, h) * 0.027);
      const inner = (t, h) => from(t, h, -0.63 + Math.max(0, h) * 0.013);
      const tone = color(C.fine, C.clean, 0.25 + 0.46 * seed(i, j, index));
      trimStone(out, corners, outer, inner, normals, tone, lod);
    }
  }
}

function ground(out) {
  const tri = earcut(floor.flat());
  const points = floor.map(([x, z], i) => [x, floorY[i], z]);
  for (let i = 0; i < tri.length; i += 3) {
    face(
      out,
      'floor',
      tri.slice(i, i + 3).map((j) => points[j]),
      UP,
      color(C.olive, C.clay, seed(i, 14) * 0.29),
    );
  }
}

function build(out, lod) {
  const local = rotated(out);
  ground(local);
  frontage(local, lod);
  for (const [index, wing] of wings.entries()) wingWall(local, wing, index, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['floor'], grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['floor'], grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['floor'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['floor'], grade: -2 });
export const buildMaster = buildCloseup;
