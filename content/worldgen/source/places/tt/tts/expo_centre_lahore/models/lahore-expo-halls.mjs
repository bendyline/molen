/**
 * Halls 1 and 2 of the Lahore Expo Centre.
 *
 * Each hall is one steep tent: the roof falls from a ridge at 19.9 m to an eave at 4.2 m, and white
 * braces on dark fin walls carry the same slope on down to the ground, twelve on a side. Glazed boxes
 * break through the slope and a white zigzag truss rides the middle of the ridge. The proportions were
 * read from an open photograph of the garden side (Lahore Expo Centre.jpg) with a camera solved from the
 * mapped halls; the brace feet stand on the mapped outline, and the 23 m are the published height.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { hallFrames } from './hall-controls.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  facade: { graph: 'metal_painted', slot: 'trim', roughness: 0.72, metallic: 0.1 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.89, metallic: 0.05 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.38, metallic: 0.15 },
  silhouette: { localRef: 'palette:#ffffff', slot: 'wall', roughness: 0.89, metallic: 0 },
};

const WHITE = rgb('e9e7e0'),
  ROOF = ['b2aaa0', 'aea69c', 'b6aea4', 'aaa298'].map((c) => rgb(c)),
  EAVE = rgb('8d877f'),
  SOFFIT = rgb('6a6763'),
  FIN = rgb('565860'),
  METAL = rgb('9ba3a4'),
  GLASS = rgb('7fa3a6'),
  WINDOW = rgb('4f6a70'),
  DARK = rgb('33434a'),
  SLAB = rgb('b3b0a6'),
  STEP = rgb('a5a196');

const RIDGE = 19.9,
  EAVE_Y = 4.2,
  TRUSS = 23,
  BRACES = 12,
  DEEP = -2.4;

/** Hall frames turn and move with the hall; the skyline draws everything in one plain material. */
function placed(out, { rotation, center, baseY }, single) {
  const C = Math.cos(rotation),
    S = Math.sin(rotation);
  const turn = ([x, y, z]) => [C * x + S * z, y, -S * x + C * z];
  const point = (p) => {
    const [x, y, z] = turn(p);
    return [x + center[0], y + baseY, z + center[1]];
  };
  const write = (method, slot, ref, points, normal, uv, color) =>
    out[method](single ? 'silhouette' : slot, ref, points.map(point), turn(normal), uv, color);
  return {
    addTriangle: (...a) => write('addTriangle', ...a),
    addQuad: (...a) => write('addQuad', ...a),
    addConvexPolygon: (...a) => write('addConvexPolygon', ...a),
  };
}
const box = (out, slot, a, b, color, bottom = false) =>
  abox(out, slot, a.map((v, i) => Math.min(v, b[i])), a.map((v, i) => Math.max(v, b[i])), color, { bottom });

/** A bar of width w along x from a to b ([x, y, z]), t thick across its slope in the y-z plane. */
function bar(out, a, b, w, t, color, slot = 'facade') {
  const dy = b[1] - a[1],
    dz = b[2] - a[2],
    l = Math.hypot(dy, dz) || 1;
  const n = [0, dz / l, -dy / l].map((v) => v * (t / 2));
  const up = n[1] >= 0 ? 1 : -1;
  const at = (p, u, v) => [p[0] + u * (w / 2), p[1] + n[1] * v * up, p[2] + n[2] * v * up];
  const ring = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const turned = dz * up > 0;
  for (let i = 0; i < 4; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % 4]];
    const f = [at(a, ...p), at(a, ...q), at(b, ...q), at(b, ...p)];
    quad4(out, slot, ...(turned ? f.reverse() : f), color);
  }
  const ends = [ring.map((r) => at(a, ...r)), ring.map((r) => at(b, ...r)).reverse()];
  for (const e of ends) quad4(out, slot, ...(turned ? e.reverse() : e), color);
}

function hall(out, index, detail) {
  const second = index === 1;
  const [x0, x1, mid, half] = second ? [-53.42, 51.69, -18.48, 28.19] : [-52.24, 52.19, 0, 27.37];
  const down = (dz) => RIDGE * (1 - dz / half); // the one slope, roof and braces alike
  const out0 = (y) => half * (1 - y / RIDGE);
  const eave = out0(EAVE_Y),
    wall = eave - 1.1;
  const step = (x1 - x0 - 0.5) / (BRACES - 1);
  const brace = (k) => x0 + 0.25 + k * step;
  const bay = (k) => (brace(k) + brace(k + 1)) / 2;
  const lobby = second ? [-15.49, 16.42] : null;
  const seen = (x, side) => !(side === 1 && lobby && x > lobby[0] - 0.5 && x < lobby[1] + 0.5);

  box(out, 'concrete', [x0 - 0.3, -1.62, mid - half], [x1 + 0.3, 0.06, mid + half], SLAB);

  for (const side of [-1, 1]) {
    const Z = (dz) => mid + side * dz;
    const face = (slot, a, b, c, d, color) => quad4(out, slot, ...(side === 1 ? [a, b, c, d] : [b, a, d, c]), color);
    // Roof plane in sheets of slightly different age, its edge and its underside.
    const sheets = detail === 0 ? 4 : detail === 1 ? 8 : 12;
    for (let i = 0; i < sheets; i++) {
      const a = x0 + ((x1 - x0) * i) / sheets,
        b = x0 + ((x1 - x0) * (i + 1)) / sheets;
      face('roof', [a, EAVE_Y, Z(eave)], [b, EAVE_Y, Z(eave)], [b, RIDGE, mid], [a, RIDGE, mid], ROOF[(i * 3 + index) % 4]);
    }
    face('facade', [x0, EAVE_Y - 0.45, Z(eave - 0.1)], [x1, EAVE_Y - 0.45, Z(eave - 0.1)], [x1, EAVE_Y, Z(eave)], [x0, EAVE_Y, Z(eave)], EAVE);
    const soffit = down(wall) - 0.45;
    face('facade', [x0, soffit, Z(wall)], [x1, soffit, Z(wall)], [x1, EAVE_Y - 0.45, Z(eave - 0.1)], [x0, EAVE_Y - 0.45, Z(eave - 0.1)], SOFFIT);
    // The recessed glass wall under the eave.
    const panes = detail === 0 ? 1 : detail === 1 ? BRACES - 1 : (BRACES - 1) * 3;
    for (let i = 0; i < panes; i++) {
      const a = x0 + 1.2 + ((x1 - x0 - 2.4) * i) / panes,
        b = x0 + 1.2 + ((x1 - x0 - 2.4) * (i + 1)) / panes;
      face('glass', [a, 0.06, Z(wall)], [b, 0.06, Z(wall)], [b, soffit, Z(wall)], [a, soffit, Z(wall)], i % 3 === 1 ? WINDOW : DARK);
      if (detail > 1 && i > 0) box(out, 'facade', [a - 0.07, 0.06, Z(wall)], [a + 0.07, soffit, Z(wall + 0.12)], METAL);
    }
    // Fin walls with their white braces.
    for (let k = 0; k < BRACES; k++) {
      const x = brace(k);
      if (!seen(x, side)) continue;
      const w = 0.2;
      const low = [x, 0.06, Z(wall)],
        toe = [x, 0.06, Z(half - 0.3)],
        top = [x, down(wall) - 0.5, Z(wall)];
      for (const s of [-1, 1]) {
        const f = [low, toe, top].map(([a, y, z]) => [a + s * w, y, z]);
        tri(out, 'facade', ...(s * side === 1 ? [f[1], f[0], f[2]] : f), FIN);
      }
      const rake = k === 0 || k === BRACES - 1;
      if (detail === 0) {
        const [a, b] = [Z(half), Z(rake ? 0 : eave)],
          y = rake ? RIDGE : EAVE_Y;
        face('facade', [x - 0.35, 0.18, a], [x + 0.35, 0.18, a], [x + 0.35, y + 0.12, b], [x - 0.35, y + 0.12, b], WHITE);
      } else bar(out, [x, down(rake ? 0.12 : eave) - 0.02, Z(rake ? 0.12 : eave)], [x, 0.12, Z(half - 0.15)], 0.55, 0.42, WHITE);
    }
    // Glazed boxes: one above the slope, a lower and narrower one standing out in front over the doors.
    for (const k of side === 1 ? [2, 8] : [5]) glassBay(out, bay(k), Z, side, { eave, wall, half, out0 }, detail);
  }
  gables(out, { x0, x1, mid, half, wall, down }, detail);
  truss(out, (x0 + x1) / 2, mid, detail);
  if (lobby) entranceHall(out, lobby, detail);
}

function glassBay(out, x, Z, side, { eave, wall, half, out0 }, detail) {
  const [w, high] = [4.3, 12];
  const front = eave + 0.35;
  const panel = (slot, a, b, y, Y, dz, color) => {
    const p = [
      [x + a, y, Z(dz)],
      [x + b, y, Z(dz)],
      [x + b, Y, Z(dz)],
      [x + a, Y, Z(dz)],
    ];
    quad4(out, slot, ...(side === 1 ? p : [p[1], p[0], p[3], p[2]]), color);
  };
  const boxes = [
    [w, 4.35, high, out0(high) - 1, front, GLASS],
    [3, 2.4, 5.6, wall, eave + 4.2, WINDOW],
  ];
  for (const [n, [hw, y, Y, back, dz, color]] of boxes.entries()) {
    box(out, 'glass', [x - hw, y, Z(back)], [x + hw, Y - 0.25, Z(dz)], color, true);
    box(out, 'facade', [x - hw - 0.12, Y - 0.25, Z(back)], [x + hw + 0.12, Y, Z(dz + 0.12)], METAL, true);
    if (detail === 0) continue;
    box(out, 'facade', [x - hw - 0.1, y - 0.12, Z(dz - 0.3)], [x + hw + 0.1, y + 0.12, Z(dz + 0.1)], METAL, true);
    const posts = detail === 1 ? 2 : n ? 3 : 5;
    for (let i = 0; i <= posts; i++) {
      const u = -hw + (2 * hw * i) / posts;
      box(out, 'facade', [x + u - 0.08, y, Z(dz - 0.1)], [x + u + 0.08, Y - 0.2, Z(dz + 0.1)], METAL);
    }
    if (detail > 1) panel('facade', -hw, hw, (y + Y) / 2 - 0.07, (y + Y) / 2 + 0.07, dz + 0.06, METAL);
  }
  // Doors under the lower box, its two posts and a paved way that runs out past the braces.
  panel('glass', -2.7, 2.7, 0.12, 2.35, wall + 0.05, DARK);
  if (detail > 0)
    for (const u of [-2.85, 2.85]) box(out, 'facade', [x + u - 0.14, 0.06, Z(eave + 3.9)], [x + u + 0.14, 2.4, Z(eave + 4.15)], METAL);
  box(out, 'concrete', [x - 4, DEEP, Z(half - 0.4)], [x + 4, 0.05, Z(half + 3.2)], STEP);
}

function gables(out, { x0, x1, mid, half, wall, down }, detail) {
  for (const s of [-1, 1]) {
    const x = s === 1 ? x1 - 1.2 : x0 + 1.2;
    const at = (dz, y) => [x, y, mid + dz];
    const put = (slot, pts, color) => (pts.length === 3 ? tri : quad4)(out, slot, ...(s === 1 ? pts.reverse() : pts), color);
    const shoulder = down(wall) - 0.45;
    put('glass', [at(-wall, 0.06), at(wall, 0.06), at(wall, shoulder), at(-wall, shoulder)], DARK);
    put('glass', [at(-wall, shoulder), at(wall, shoulder), at(0, RIDGE - 0.45)], WINDOW);
    // Underside of the roof where it stands out past the glass.
    for (const side of [-1, 1]) {
      const [e, f] = s === 1 ? [x, x1] : [x0, x];
      const q = [
        [e, shoulder, mid + side * wall],
        [f, shoulder, mid + side * wall],
        [f, RIDGE - 0.45, mid],
        [e, RIDGE - 0.45, mid],
      ];
      quad4(out, 'facade', ...(side === 1 ? q.reverse() : q), SOFFIT);
    }
    if (detail === 0) continue;
    const lines = detail === 1 ? 4 : 8;
    for (let i = 1; i < lines; i++) {
      const dz = -wall + (2 * wall * i) / lines;
      const y = shoulder + (RIDGE - 0.45 - shoulder) * (1 - Math.abs(dz) / wall);
      box(out, 'facade', [x, 0.06, mid + dz - 0.1], [x + s * 0.14, y - 0.05, mid + dz + 0.1], METAL);
    }
    for (const y of detail === 1 ? [shoulder] : [shoulder, 9.4, 13.9]) {
      const w = y <= shoulder ? wall : wall * (1 - (y - shoulder) / (RIDGE - 0.45 - shoulder)) - 0.2;
      box(out, 'facade', [x, y - 0.12, mid - w], [x + s * 0.18, y + 0.12, mid + w], METAL);
    }
    box(out, 'facade', [x, 0.06, mid - 2.6], [x + s * 0.1, 3.4, mid + 2.6], FIN);
  }
}

/** Four white peaks over the middle of the ridge, one zigzag on either side of it. */
function truss(out, x, mid, detail) {
  const wide = 11,
    pitch = (2 * wide) / 8;
  for (const side of [-1, 1]) {
    const lo = (i) => [x - wide + pitch * i, RIDGE - 0.35, mid + side * 1.1];
    const hi = (i) => [x - wide + pitch * i, TRUSS - 0.19, mid + side * 0.5];
    for (let i = 0; i < 8; i++) slant(out, i % 2 ? hi(i) : lo(i), i % 2 ? lo(i + 1) : hi(i + 1), detail ? 0.34 : 0.42);
    box(out, 'facade', [hi(1)[0] - 0.2, TRUSS - 0.38, hi(1)[2] - 0.17], [hi(7)[0] + 0.2, TRUSS, hi(1)[2] + 0.17], WHITE, true);
  }
}
/** A square bar that leans along the ridge. */
function slant(out, a, b, w) {
  const h = w / 2;
  const foot = (p) => [
    [p[0] - h, p[1], p[2] + h],
    [p[0] + h, p[1], p[2] + h],
    [p[0] + h, p[1], p[2] - h],
    [p[0] - h, p[1], p[2] - h],
  ];
  const [A, B] = a[1] < b[1] ? [foot(a), foot(b)] : [foot(b), foot(a)];
  for (let i = 0; i < 4; i++) quad4(out, 'facade', A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], WHITE);
}

/** Hall 2's wide glass entrance hall toward the outer drive. */
function entranceHall(out, [x0, x1], detail) {
  const [back, front, top] = [-6, 27.99, 10.2];
  box(out, 'concrete', [x0 - 0.3, DEEP, 9], [x1 + 0.3, 0.27, front + 0.25], SLAB);
  box(out, 'glass', [x0, 0.27, back], [x1, top, front], GLASS);
  box(out, 'facade', [x0 - 0.35, top, back], [x1 + 0.35, top + 0.45, front + 0.4], METAL, true);
  const steps = detail === 0 ? 2 : 5;
  for (let i = 0; i < steps; i++) {
    const z = front + 0.25 + (i * 2.8) / steps;
    box(out, 'concrete', [x0 + 3, DEEP, z], [x1 - 1, 0.2 - (0.9 * i) / steps, z + 2.8 / steps], STEP);
  }
  if (detail === 0) return;
  const post = detail === 1 ? 6 : 13;
  for (let i = 0; i <= post; i++) {
    const x = x0 + ((x1 - x0) * i) / post;
    box(out, 'facade', [x - 0.09, 0.27, front], [x + 0.09, top, front + 0.16], METAL);
  }
  for (const y of detail === 1 ? [4] : [3.6, 5.8, 8]) {
    box(out, 'facade', [x0 - 0.1, y - 0.08, front], [x1 + 0.1, y + 0.08, front + 0.2], METAL, true);
    for (const s of [-1, 1]) {
      const x = s < 0 ? x0 : x1;
      box(out, 'facade', [x, y - 0.08, 9.8], [x + s * 0.12, y + 0.08, front], METAL, true);
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / 3;
    box(out, 'facade', [x - 3.1, 0.27, front], [x + 3.1, 3.3, front + 0.7], FIN);
    quad4(out, 'glass', [x - 2.7, 0.3, front + 0.75], [x + 2.7, 0.3, front + 0.75], [x + 2.7, 2.8, front + 0.75], [x - 2.7, 2.8, front + 0.75], DARK);
  }
}

function build(out, detail) {
  for (const [i, frame] of hallFrames.entries()) hall(placed(out, frame, detail === 0), i, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildMaster = outward((out) => build(out, 3));
