/**
 * Sandringham House: the long red-brick Jacobean Revival house with cream stone dressings, seen from
 * every side. Two parallel ranges of three storeys under slate roofs, crowded with gables and tall
 * chimneys; on the garden front two gabled bays with stone porches and a canted bow between them; on
 * the entrance front the arched porch under its stone dormer; the lead-domed water tower and the
 * octagonal turret with a copper dome; the clock tower and the ballroom on the forecourt; and the long
 * bachelors' wing in brown carrstone with shaped gables.
 *
 * Frame (footprint.json): +X runs along the house to its north end, -Z is the garden (west) front and
 * +Z the forecourt (east). Plan follows the mapped outline; heights are read off photographs scaled to
 * it. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  carr: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.82 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const BRICK = rgb('8a4c3f'),
  TOP = rgb('9b6a51'),
  ORANGE = rgb('a86f57'),
  CARR = rgb('67493a'),
  STACK = rgb('864c40');
const STONE = rgb('dccfa9'),
  PALE = rgb('e2d8b8'),
  SHADE = rgb('8f8263');
const ROOF = rgb('5d666a'),
  ROOF_DARK = rgb('4f575b'),
  STONESLATE = rgb('625e57'),
  LEAD = rgb('a9adad'),
  DOME = rgb('b9c0c4'),
  COPPER = rgb('77bfa2');
const GLASS = rgb('33414d'),
  CURTAIN = rgb('b9bfc0'),
  DOOR = rgb('4a2f26');

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A plan axis: u runs along `dir`, v to its right seen from above. Facades of its sides and ends. */
function axis([ox, oz], [dx, dz]) {
  const pt = (u, v) => [ox + dx * u - dz * v, oz + dz * u + dx * v];
  return {
    pt,
    p: (u, y, v) => {
      const [x, z] = pt(u, v);
      return [x, y, z];
    },
    /** The wall at distance v on side s; a place u on the axis stands at s * u on it. */
    side: (s, v) => facade(pt(0, s * v), [s * dx, s * dz]),
    /** The wall across the axis at u, looking along e. */
    end: (e, u) => facade(pt(u, 0), [e * dz, -e * dx]),
  };
}

/** Faces of a convex body, each turned to look away from its middle. Faces are [slot, points, color]. */
function body(out, faces) {
  const all = faces.flatMap((f) => f[1]);
  const mid = [0, 1, 2].map((i) => all.reduce((sum, p) => sum + p[i], 0) / all.length);
  for (const [slot, points, color] of faces) {
    const [a, b, c] = points;
    const u = b.map((v, i) => v - a[i]),
      w = c.map((v, i) => v - a[i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const side = n.reduce((sum, v, i) => sum + v * (a[i] - mid[i]), 0);
    fan(out, slot, side < 0 ? points.slice().reverse() : points, color);
  }
}

/** A convex cross-section [v, y][] run along an axis from u0 to u1; `roofs` lists the edges drawn as roof. */
function prism(out, A, u0, u1, section, color, { slot = 'stone', roofs = [], roof = ROOF, roofSlot = 'lead', open = [] } = {}) {
  const faces = section.map(([v, y], i) => {
    const [w, Y] = section[(i + 1) % section.length];
    return [
      roofs.includes(i) ? roofSlot : slot,
      [A.p(u0, y, v), A.p(u1, y, v), A.p(u1, Y, w), A.p(u0, Y, w)],
      roofs.includes(i) ? (Array.isArray(roof[0]) ? roof[roofs.indexOf(i)] : roof) : color,
    ];
  });
  if (!open.includes(0)) faces.push([slot, section.map(([v, y]) => A.p(u0, y, v)), color]);
  if (!open.includes(1)) faces.push([slot, section.map(([v, y]) => A.p(u1, y, v)), color]);
  body(out, faces);
}

/** An arched outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round = false }, steps) {
  const h = rise ?? (round ? half : half * 1.3);
  const head = round
    ? roundArch(half, steps * 2).map(([a, y]) => [a, (y * h) / half])
    : pointedArch(half, h, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** The outline filled in. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** The band between two outlines of one arch, flat at dA (outer) and dB (inner). */
function band(out, slot, F, outer, inner, dA, dB, color) {
  for (let i = 0; i + 1 < outer.length; i++)
    quad4(out, slot, F.P(...outer[i], dA), F.P(...inner[i], dB), F.P(...inner[i + 1], dB), F.P(...outer[i + 1], dA), color);
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** A strip of moulding between two points of a wall. */
function strip(out, F, a, b, d, width, color = PALE, slot = 'trim') {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 1e-3) return;
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

function ringOf(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A pierced parapet: rails and posts, solid from afar. */
function parapet(out, F, a, b, y, Y, detail, { d = 0.3, step = 0.9, color = PALE, slot = 'trim', zigzag = false } = {}) {
  if (detail < 2) {
    if (detail === 1) fbox(out, slot, F, a, b, y, Y, d - 0.35, d, color);
    return;
  }
  if (detail === 2) {
    fbox(out, slot, F, a, b, y, Y, d - 0.35, d, color, { bottom: true });
    const m = Math.max(1, Math.round((b - a) / (step * 2)));
    for (let i = 0; i < m; i++) {
      const u = a + ((b - a) * (i + 0.5)) / m;
      flat(out, slot, F, u - step * 0.6, u + step * 0.6, y + 0.25, Y - 0.25, d + 0.05, SHADE);
    }
    return;
  }
  fbox(out, slot, F, a, b, y, y + 0.22, d - 0.36, d + 0.04, color, { bottom: true });
  fbox(out, slot, F, a, b, Y - 0.22, Y, d - 0.36, d + 0.04, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / step));
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * i) / n,
      w = a + ((b - a) * (i + 1)) / n;
    if (zigzag) {
      strip(out, F, [u, y + 0.2], [(u + w) / 2, Y - 0.2], d - 0.06, 0.16, color, slot);
      strip(out, F, [(u + w) / 2, Y - 0.2], [w, y + 0.2], d - 0.06, 0.16, color, slot);
    } else {
      const m = (u + w) / 2;
      flat(out, slot, F, m - 0.13, m + 0.13, y + 0.22, Y - 0.22, d - 0.05, color);
    }
  }
}

/** A coped gable standing over an end wall, with its own thickness. */
function gable(out, F, half, y, top, d, detail, { color = STONE, coping = 0.5, cross = 0 } = {}) {
  tri(out, 'stone', F.P(-half, y, d), F.P(half, y, d), F.P(0, top, d), color);
  tri(out, 'stone', F.P(half, y, d - 0.7), F.P(-half, y, d - 0.7), F.P(0, top, d - 0.7), color);
  for (const s of [-1, 1]) beam(out, 'trim', F.P(s * (half + 0.1), y - 0.1, d - 0.3), F.P(0, top + 0.1, d - 0.3), 1, coping, PALE);
  if (cross && detail > 1) {
    fbox(out, 'trim', F, -0.14, 0.14, top, top + cross, d - 0.45, d - 0.15, PALE);
    fbox(out, 'trim', F, -cross * 0.3, cross * 0.3, top + cross * 0.58, top + cross * 0.74, d - 0.45, d - 0.15, PALE, { bottom: true });
  }
}

/** A string course right round a wall run. */
const course = (out, F, a, b, y, detail, h = 0.3, d = 0.22) => {
  if (detail === 3) fbox(out, 'trim', F, a, b, y, y + h, 0, d, PALE, { bottom: true });
  else if (detail === 2) flat(out, 'trim', F, a, b, y, y + h, 0.14, PALE);
};

const BASE = -1.5;
const X = axis([0, 0], [1, 0]);
const Z = axis([0, 0], [0, 1]);
const west = (z) => facade([0, z], [-1, 0]); // u = -x
const east = (z) => facade([0, z], [1, 0]); // u = x
const north = (x) => facade([x, 0], [0, -1]); // u = -z
const south = (x) => facade([x, 0], [0, 1]); // u = z

// ---------------------------------------------------------------------------------- parts of walls

/** The lights of a mullioned window: glass only, on whatever stone stands behind. */
function lights(out, F, u, y, Y, w, cols, detail, d, color = GLASS) {
  if (detail < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, Y, d, color);
  const n = cols,
    gap = 0.13,
    rows = detail === 3 ? [[y, y + (Y - y) * 0.62], [y + (Y - y) * 0.62 + gap, Y]] : [[y, Y]];
  const step = w / n;
  for (let i = 0; i < n; i++) for (const [a, b] of rows) flat(out, 'glass', F, u - w / 2 + i * step + gap / 2, u - w / 2 + (i + 1) * step - gap / 2, a, b, d, color);
}

/** A sash window in its stone surround, with a small carved head where the real one has it. */
function sash(out, F, u, y, Y, detail, { w = 1.25, cols = 2, head = false, color = GLASS } = {}) {
  if (detail === 0) return;
  const e = 0.2;
  if (detail === 3) {
    fbox(out, 'trim', F, u - w / 2 - e, u + w / 2 + e, y - 0.2, Y + 0.2, -0.05, 0.12, PALE);
    fbox(out, 'trim', F, u - w / 2 - e - 0.12, u + w / 2 + e + 0.12, y - 0.34, y - 0.18, -0.05, 0.24, PALE, { bottom: true });
  } else flat(out, 'trim', F, u - w / 2 - e, u + w / 2 + e, y - 0.25, Y + 0.2, 0.1, PALE);
  lights(out, F, u, y, Y, w, cols, detail, detail === 3 ? 0.16 : 0.16, color);
  if (head && detail === 3) {
    fbox(out, 'trim', F, u - w / 2 - e - 0.08, u + w / 2 + e + 0.08, Y + 0.18, Y + 0.32, -0.05, 0.26, PALE, { bottom: true });
    tri(out, 'trim', F.P(u - w / 2 - e, Y + 0.32, 0.15), F.P(u + w / 2 + e, Y + 0.32, 0.15), F.P(u, Y + 0.78, 0.15), PALE);
  } else if (head && detail === 2) tri(out, 'trim', F.P(u - w / 2 - e, Y + 0.2, 0.12), F.P(u + w / 2 + e, Y + 0.2, 0.12), F.P(u, Y + 0.75, 0.12), PALE);
}

const quoin = (out, F, u, y0, y1, detail) => {
  if (detail < 2) return;
  if (detail === 2) return flat(out, 'trim', F, u - 0.3, u + 0.3, y0, y1, 0.07, STONE);
  const h = 0.75;
  for (let y = y0, i = 0; y < y1 - 0.2; y += h, i++) fbox(out, 'trim', F, u - (i % 2 ? 0.24 : 0.4), u + (i % 2 ? 0.24 : 0.4), y, Math.min(y1, y + h), -0.02, 0.08, STONE);
};

/** A band of stone; `d` how far it stands out. */
function string(out, F, u0, u1, y, detail, { h = 0.3, d = 0.18, color = STONE, slot = 'trim' } = {}) {
  if (detail === 0) return;
  if (detail === 1) return flat(out, slot, F, u0, u1, y, y + h, 0.12, color);
  fbox(out, slot, F, u0, u1, y, y + h, -0.05, d, color, { bottom: true });
}

/** A pierced balustrade, drawn as a solid parapet with dark openings. */
function balustrade(out, F, u0, u1, y, detail, { h = 0.95, d = 0.3 } = {}) {
  if (detail === 0) return;
  if (detail === 1) {
    flat(out, 'trim', F, u0, u1, y, y + h, d, STONE);
    return quad4(out, 'trim', F.P(u0, y + h, d), F.P(u1, y + h, d), F.P(u1, y + h, d - 0.4), F.P(u0, y + h, d - 0.4), STONE);
  }
  fbox(out, 'trim', F, u0, u1, y, y + h, d - 0.3, d, STONE);
  if (detail === 2) return flat(out, 'trim', F, u0 + 0.3, u1 - 0.3, y + 0.32, y + 0.66, d + 0.06, SHADE);
  const n = Math.max(2, Math.round((u1 - u0) / 0.55)),
    s = (u1 - u0) / n;
  for (let i = 0; i < n; i++) if (i % 5) flat(out, 'trim', F, u0 + i * s + 0.11, u0 + (i + 1) * s - 0.11, y + 0.3, y + 0.7, d + 0.05, SHADE);
  fbox(out, 'trim', F, u0 - 0.05, u1 + 0.05, y + h - 0.14, y + h + 0.02, d - 0.36, d + 0.07, PALE, { bottom: true });
}

const DUTCH = [[-1, 0], [-1, 0.13], [-0.8, 0.17], [-0.74, 0.36], [-0.56, 0.5], [-0.42, 0.53], [-0.42, 0.67], [-0.3, 0.72], [-0.2, 0.86], [-0.09, 0.9], [0, 1]];

/**
 * A gable standing up from the wall line, with the little roof that runs back from it. `shaped`
 * draws the curved outline of the bachelors' wing, otherwise plain raking copings.
 */
function gable3(out, F, u, half, y, apex, back, detail, { shaped = false, slot = 'brick', color = TOP, finial = true, roof = ROOF, coping = 0.3 } = {}) {
  if (detail === 0 && half < 2.3) return;
  const H = apex - y,
    r = shaped ? apex - H * 0.24 : apex - 0.12;
  const P = (a, h, d) => F.P(u + a, h, d);
  // Roof behind the gable.
  quad4(out, 'slate', P(-half, y, -0.1), P(0, r, -0.1), P(0, r, -back), P(-half, y, -back), roof);
  quad4(out, 'slate', P(0, r, -0.1), P(half, y, -0.1), P(half, y, -back), P(0, r, -back), roof);
  const left = shaped ? (detail < 2 ? [[-1, 0], [-0.42, 0.55], [0, 1]] : DUTCH) : [[-1, 0], [0, 1]];
  const line = [...left, ...left.slice(0, -1).reverse().map(([a, h]) => [-a, h])].map(([a, h]) => [a * half, y + h * H]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, h] = line[i],
      [b, k] = line[i + 1];
    if (b - a < 0.01) continue;
    const lo = y - 0.02;
    for (const [d, turn] of detail === 0 ? [[0.02, false]] : [[0.02, false], [-0.34, true]]) {
      const ring = [P(a, lo, d), P(b, lo, d), ...(k > lo + 0.05 ? [P(b, k, d)] : []), ...(h > lo + 0.05 ? [P(a, h, d)] : [])];
      if (ring.length > 2) fan(out, slot, turn ? ring.reverse() : ring, color);
    }
  }
  if (detail === 0) return;
  // Copings: one box along every edge of the outline.
  const D0 = -0.42,
    D1 = 0.16;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, h] = line[i],
      [b, k] = line[i + 1];
    const len = Math.hypot(b - a, k - h),
      nx = (-(k - h) / len) * coping,
      ny = ((b - a) / len) * coping;
    const L = [a, h],
      R = [b, k],
      Lu = [a + nx * 0.7, h + ny * 0.7],
      Ru = [b + nx * 0.7, k + ny * 0.7],
      Ld = [a - nx * 0.3, h - ny * 0.3],
      Rd = [b - nx * 0.3, k - ny * 0.3];
    quad4(out, 'trim', P(...Ld, D1), P(...Rd, D1), P(...Ru, D1), P(...Lu, D1), PALE);
    quad4(out, 'trim', P(...Lu, D1), P(...Ru, D1), P(...Ru, D0), P(...Lu, D0), PALE);
    if (detail > 1) {
      quad4(out, 'trim', P(...Rd, D0), P(...Ld, D0), P(...Lu, D0), P(...Ru, D0), PALE);
      quad4(out, 'trim', P(...Rd, D1), P(...Ld, D1), P(...Ld, D0), P(...Rd, D0), PALE);
    }
  }
  if (finial && detail > 1) {
    const [x, , z] = P(0, 0, -0.13);
    const b = apex + 0.1;
    if (detail === 3) lathe(out, 'trim', [x, z], [[b, 0.2, 0.2], [b + 0.3, 0.12, 0.12], [b + 0.55, 0.24, 0.24], [b + 0.95, 0.06, 0.06], [b + 1.15, 0, 0]], 6, PALE);
    else lathe(out, 'trim', [x, z], [[b, 0.2, 0.2], [b + 1.1, 0, 0]], 4, PALE);
  }
}

/** A stone bay that stands flat against the wall, storey over storey, under a small pediment. */
function stoneBay(out, F, u, w, y0, y1, floors, detail, { d = 0.6, cols = 4, top = 'pediment' } = {}) {
  if (detail === 0) return flat(out, 'trim', F, u - w / 2, u + w / 2, Math.max(0, y0), y1, 0.15, STONE);
  fbox(out, 'trim', F, u - w / 2, u + w / 2, y0, y1, -0.1, d, STONE);
  if (detail === 0) return;
  for (const [a, b] of floors) lights(out, F, u, a, b, w - 0.9, cols, detail, d + 0.05);
  for (const [a] of floors) if (detail > 1) fbox(out, 'trim', F, u - w / 2 - 0.08, u + w / 2 + 0.08, a - 0.34, a - 0.16, d - 0.1, d + 0.12, PALE, { bottom: true });
  if (detail > 1) fbox(out, 'trim', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y1 - 0.25, y1 + 0.05, -0.05, d + 0.25, PALE, { bottom: true });
  if (top === 'pediment' && detail > 1) {
    const n = detail === 3 ? 6 : 3;
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push([u - w / 2 + (w * i) / n, y1 + 0.05 + 0.75 * Math.sin((Math.PI * i) / n)]);
    fan(out, 'trim', pts.slice().reverse().map(([a, h]) => F.P(a, h, d + 0.12)), PALE);
    for (let i = 0; i < n; i++) quad4(out, 'trim', F.P(...pts[i], d + 0.12), F.P(...pts[i + 1], d + 0.12), F.P(...pts[i + 1], -0.05), F.P(...pts[i], -0.05), PALE);
  }
}

/** A canted projection: walls, glass on each face, flat lead top. */
function canted(out, F, u, w, depth, cut, y0, y1, floors, detail, { cols = 2, slot = 'trim', color = STONE, side = true } = {}) {
  const ring = [[u - w / 2, 0], [u - w / 2 + cut, depth], [u + w / 2 - cut, depth], [u + w / 2, 0]];
  const G = [];
  for (let i = 0; i < 3; i++) {
    const [a, d] = ring[i],
      [b, e] = ring[i + 1];
    quad4(out, slot, F.P(a, y0, d), F.P(b, y0, e), F.P(b, y1, e), F.P(a, y1, d), color);
    const p = F.P(a, 0, d),
      q = F.P(b, 0, e);
    G.push(wallFace([p[0], p[2]], [q[0], q[2]]));
  }
  fan(out, 'lead', ring.slice().reverse().map(([a, d]) => F.P(a, y1, d)).reverse(), LEAD);
  if (detail === 0) return G;
  G.forEach((g, i) => {
    if (!side && i !== 1) return;
    for (const [a, b] of floors) lights(out, g, g.length / 2, a, b, g.length - 0.6, i === 1 ? cols : Math.max(1, Math.round(cols / 2)), detail, 0.05);
    if (detail > 1) for (const [a] of floors) fbox(out, 'trim', g, -0.05, g.length + 0.05, a - 0.36, a - 0.16, -0.1, 0.12, PALE, { bottom: true });
  });
  return G;
}

/** A garden porch: rusticated stone, a wide Venetian window, a balustrade on its flat roof. */
function gardenPorch(out, u, detail) {
  const F = west(-7.3),
    y = 4.55;
  const G = canted(out, F, u, 7.3, 4.1, 1.1, BASE, y, [], detail);
  if (detail === 0) return;
  G.forEach((g, i) => {
    balustrade(out, g, 0, g.length, y, detail, { d: 0.18 });
    if (detail > 1) fbox(out, 'trim', g, -0.1, g.length + 0.1, y - 0.25, y + 0.02, -0.1, 0.3, PALE, { bottom: true });
    if (i === 1) {
      lights(out, g, g.length / 2 - 1.45, 1, 3.5, 1.1, 2, detail, 0.06);
      lights(out, g, g.length / 2 + 1.45, 1, 3.5, 1.1, 2, detail, 0.06);
      const o = arch({ u: g.length / 2, half: 0.68, low: 0.7, spring: 2.8, round: true }, pick(detail, 1, 1, 2, 4));
      pane(out, 'glass', g, o, 0.06, GLASS);
    } else lights(out, g, g.length / 2, 0.5, 3.4, g.length - 1.6, 1, detail, 0.06);
  });
}

function chimney(out, x, z, w, d, y0, top, detail) {
  if (detail < 2) return abox(out, 'brick', [x - w / 2, y0, z - d / 2], [x + w / 2, top, z + d / 2], STACK, { bottom: false });
  abox(out, 'trim', [x - w / 2 - 0.25, y0, z - d / 2 - 0.25], [x + w / 2 + 0.25, top - 3.4, z + d / 2 + 0.25], STONE, { bottom: false });
  if (detail < 3) abox(out, 'brick', [x - w / 2, top - 3.5, z - d / 2], [x + w / 2, top, z + d / 2], STACK, { bottom: false });
  else {
    // Octagonal shafts side by side, then the corbelled head that joins them.
    const long = w >= d,
      span = Math.max(w, d),
      n = Math.max(1, Math.round(span / 0.85)),
      r = span / n / 2;
    for (let i = 0; i < n; i++) {
      const t = -span / 2 + r + i * 2 * r;
      const c = long ? [x + t, z] : [x, z + t];
      lathe(out, 'brick', c, [[top - 3.45, r * 1.06, long ? d * 0.54 : w * 0.54].slice(0, 2).concat(r * 1.06), [top - 0.8, r * 1.06, r * 1.06]], 8, STACK, { rotation: Math.PI / 8 });
    }
    for (const [a, b, e] of [[0.95, 0.7, 0.1], [0.7, 0.35, 0.24], [0.35, 0, 0.1]]) abox(out, 'brick', [x - w / 2 - e, top - a, z - d / 2 - e], [x + w / 2 + e, top - b, z + d / 2 + e], STACK);
  }
}

/** One three-storey range: red brick below, browner brick above the string course, slate roof. */
function range(out, A, u0, u1, v0, v1, eave, ridge, detail, { roofs = [2, 3], split = 9.5, at = (v0 + v1) / 2, open = [], color = BRICK, top = TOP, roof = ROOF, slot = 'brick' } = {}) {
  if (detail > 0 && split) prism(out, A, u0, u1, [[v0, BASE], [v1, BASE], [v1, split], [v0, split]], color, { slot, open });
  const b = detail > 0 && split ? split : BASE;
  prism(out, A, u0, u1, [[v0, b], [v1, b], [v1, eave], [at, ridge], [v0, eave]], split && detail > 0 ? top : color, { slot, roofs, roofSlot: 'slate', roof, open });
  if (detail === 3) {
    const n = Math.round((u1 - u0) / 1.2);
    for (let i = 0; i < n; i++) flatCrest(out, A, u0 + ((i + 0.5) * (u1 - u0)) / n, at, ridge);
  }
}
const flatCrest = (out, A, u, v, y) => {
  const F = A.side(1, v);
  fbox(out, 'slate', F, u - 0.32, u + 0.32, y - 0.1, y + 0.22, -0.07, 0.07, ROOF_DARK);
};

const deck = (out, x0, x1, z0, z1, y, color = LEAD) => quad4(out, 'lead', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);

// ---------------------------------------------------------------------------------- the house

const GF = [1.2, 4.1],
  FF = [5.8, 8.3],
  SF = [9.95, 11.6],
  SC = [10.3, 12.4];

function house(out, detail) {
  // Ranges: north and south parts lower, the middle a little higher.
  range(out, X, 40.6, 54.5, -8.2, -0.8, 12, 14.8, detail);
  range(out, X, 40.6, 54.3, 5.4, 12.8, 12, 14.8, detail);
  range(out, X, 9.9, 40.6, -7.2, 1, 13.4, 16.3, detail, { at: -2.9 });
  range(out, X, 19.5, 40.6, 4.4, 12.2, 13.5, 16.2, detail, { at: 8.4 });
  range(out, X, 6.1, 19.5, 4.6, 12.1, 12, 14.8, detail);
  range(out, X, -2.6, 9.9, -9.7, -2, 12, 14.6, detail);
  // Lead flats between them.
  abox(out, 'brick', [40.4, BASE, -1], [54.2, 12.3, 5.6], TOP, { bottom: false });
  abox(out, 'brick', [19.4, 9, 0.6], [40.7, 14.6, 4.8], TOP, { bottom: false });
  abox(out, 'brick', [-2.4, BASE, -2.4], [19.6, 11.6, 5], TOP, { bottom: false });
  if (detail > 0) {
    deck(out, 40.6, 53.9, -0.9, 5.5, 12.36);
    deck(out, 19.5, 40.5, 0.4, 5.1, 14.66);
    deck(out, -2.2, 19.5, -2, 4.9, 11.66);
    for (const [x, z, y] of [[46, 2, 12.36], [43, 3.6, 12.36], [36.5, 2.4, 14.66], [31, 3.6, 14.66], [25.5, 1.8, 14.66], [12, 1.4, 11.66]])
      if (detail > 1) abox(out, 'lead', [x - 0.9, y - 0.1, z - 0.6], [x + 0.9, y + 0.5, z + 0.6], rgb('8f989c'), { bottom: false });
  }
  gardenFront(out, detail);
  entranceFront(out, detail);
  northFront(out, detail);
  const stacks = [
    [48, 0.4, 2.6, 1.2, 12, 18.2], [43.5, 0.2, 1.9, 1.2, 12, 17.6], [39.4, 1.4, 1.1, 1.6, 14, 18.8], [30.6, 1.2, 1.1, 1.8, 14, 18.9],
    [28.1, -4.6, 1.2, 1.7, 14.4, 19.8], [10.3, -4.4, 1.2, 1.9, 13.5, 18.8], [32.8, 10, 0.95, 0.95, 14, 20], [40.3, 9.4, 1.2, 1.7, 13.6, 19.1],
    [46.6, 9.6, 1.3, 2.1, 12.6, 18.7], [16.6, 6.4, 1.2, 1.4, 12, 17.7], [23.6, 4.8, 1, 1.6, 14, 18.3], [9.6, 5.4, 1, 1.4, 11, 17.4],
  ];
  for (const s of detail === 0 ? stacks.filter((_, i) => i % 3 === 0) : stacks) chimney(out, ...s, detail);
  if (detail > 1) lathe(out, 'trim', [22, 3], [[14.6, 0.1, 0.1], [25, 0.05, 0.05]], 4, rgb('eceae4'));
}

function gardenFront(out, detail) {
  const N = west(-8.2),
    C = west(-7.2),
    S = west(-9.7);
  // North part: three small gables over three windows, the middle one in a stone bay.
  for (const x of [42.9, 47.6, 52.2]) {
    gable3(out, N, -x, 1.95, 12, 14.35, 3.4, detail);
    sash(out, N, -x, ...SF, detail, { color: CURTAIN });
    if (x !== 47.6) {
      sash(out, N, -x, ...GF, detail);
      sash(out, N, -x, ...FF, detail, { head: true });
    }
  }
  stoneBay(out, N, -47.6, 3.5, BASE, 9, [[1.1, 4], [5.9, 8.3]], detail);
  // Two gabled bays with their porches.
  for (const x of [37.1, 13.4]) {
    gable3(out, C, -x, 3.5, 13.4, 17.3, 5, detail, { color: BRICK });
    stoneBay(out, C, -x, 3.7, 4.4, 13.1, [[5.7, 8.7], [10.1, 12.5]], detail, { d: 0.7 });
    sash(out, C, -x, 14.2, 15.6, detail, { w: 0.95, color: CURTAIN });
    gardenPorch(out, -x, detail);
    for (const s of [-1, 1]) quoin(out, C, -x + s * 3.5, 0.6, 13.2, detail);
  }
  // Windows of the plain wall, and the canted bow between.
  for (const x of [31.9, 29.3, 21.2, 18.5]) {
    sash(out, C, -x, 0.5, 4.1, detail);
    sash(out, C, -x, ...FF, detail, { head: true });
    sash(out, C, -x, ...SC, detail);
  }
  const G = canted(out, C, -25.2, 5.5, 2.1, 1.3, BASE, 13.3, [[0.5, 4], [5.8, 8.4], [10, 12.4]], detail, { cols: 2 });
  if (detail > 0) for (const g of G) balustrade(out, g, 0, g.length, 13.3, detail, { d: 0.12 });
  gable3(out, west(-7.05), -25.2, 2.7, 13.4, 17.4, 4.6, detail, { color: BRICK });
  sash(out, west(-7.05), -25.2, 14.5, 16, detail, { w: 1.1, color: CURTAIN });
  for (const [a, b] of [[27.9, 33.4], [17, 22.4]]) {
    balustrade(out, C, -b, -a, 13.35, detail);
    dormer(out, -(a + b) / 2, detail);
  }
  string(out, C, -40.6, -9.9, 13.05, detail, { d: 0.4 });
  string(out, C, -40.6, -9.9, 9.3, detail);
  string(out, N, -54.5, -40.6, 9.3, detail);
  string(out, S, -9.9, 2.6, 9.3, detail);
  for (const [F, a, b] of [[N, -54.5, -40.6], [C, -40.6, -9.9], [S, -9.9, 2.6]]) if (detail > 0) string(out, F, a, b, 0.1, detail, { h: 0.7, d: 0.14 });
  for (const u of [-54.1, -41]) quoin(out, N, u, 0.8, 11.9, detail);
  for (const u of [-9.5]) quoin(out, S, u, 0.8, 11.9, detail);
  // South part: three gables, oriels either side of a stone bay.
  for (const x of [7.7, 3.6, -0.5]) {
    gable3(out, S, -x, 1.95, 12, 14.7, 3.6, detail);
    sash(out, S, -x, ...SF, detail);
    if (x === 3.6) continue;
    sash(out, S, -x, 0.5, 4, detail);
    stoneBay(out, S, -x, 2.5, 5.2, 8.7, [[5.8, 8.3]], detail, { cols: 3 });
  }
  stoneBay(out, S, -3.6, 3.3, BASE, 9, [[0.5, 4], [5.8, 8.4]], detail);
  if (detail > 0) {
    // The stone terrace before the bow, with its steps.
    abox(out, 'trim', [17.2, BASE, -12.6], [33.2, 0.45, -7], rgb('b4aa92'), { bottom: false });
    abox(out, 'trim', [22.6, BASE, -13.6], [27.8, 0.24, -12.5], rgb('b4aa92'), { bottom: false });
  }
}

function dormer(out, u, detail) {
  const F = west(-6);
  fbox(out, 'trim', F, u - 0.75, u + 0.75, 13.6, 15.4, -3, 0, PALE);
  if (detail === 0) return;
  lights(out, F, u, 14.2, 15.2, 0.95, 2, Math.min(detail, 2), 0.05, CURTAIN);
  tri(out, 'trim', F.P(u - 0.95, 15.4, 0.1), F.P(u + 0.95, 15.4, 0.1), F.P(u, 16.1, 0.1), PALE);
  quad4(out, 'lead', F.P(u - 0.95, 15.4, 0.1), F.P(u, 16.1, 0.1), F.P(u, 16.1, -3), F.P(u - 0.95, 15.4, -3), LEAD);
  quad4(out, 'lead', F.P(u, 16.1, 0.1), F.P(u + 0.95, 15.4, 0.1), F.P(u + 0.95, 15.4, -3), F.P(u, 16.1, -3), LEAD);
}

function entranceFront(out, detail) {
  const N = east(12.8),
    C = east(12.2),
    S = east(12.1);
  for (const [F, x, g] of [[S, 9.6, 3.4], [N, 50.6, 3.5]]) {
    gable3(out, F, x, g, 12, 15.1, 3.6, detail);
    stoneBay(out, F, x, 4, BASE, 9, [[1.1, 4.1], [5.8, 8.4]], detail, { d: 0.9 });
    sash(out, F, x, 10.3, 11.8, detail, { w: 1.1 });
    for (const s of [-1, 1]) quoin(out, F, x + s * 3.3, 0.8, 11.9, detail);
  }
  for (const [F, x, a, b] of [[S, 16.3, 14.5, 18], [N, 43.7, 42.1, 45.3]]) {
    gable3(out, F, x, 1.9, 12, 14.4, 3.4, detail);
    sash(out, F, x, ...SF, detail);
    for (const u of [a, b]) {
      sash(out, F, u, ...GF, detail, { head: true });
      sash(out, F, u, ...FF, detail, { head: true });
    }
  }
  for (const x of [21.5, 25.2, 34.8, 38.3]) {
    sash(out, C, x, ...GF, detail, { head: true });
    sash(out, C, x, ...FF, detail, { head: true });
    sash(out, C, x, ...SC, detail);
  }
  for (const x of [23.4, 36.6]) {
    gable3(out, C, x, 3.8, 13.6, 17.4, 4, detail, { color: BRICK });
    sash(out, C, x, 14.4, 15.8, detail, { w: 1.4, color: CURTAIN });
  }
  gable3(out, C, 30, 2.5, 13.6, 17.4, 4, detail, { color: BRICK });
  string(out, C, 19.5, 40.6, 13.2, detail, { d: 0.4 });
  string(out, C, 19.5, 40.6, 9.3, detail);
  string(out, S, 6.1, 19.5, 9.3, detail);
  string(out, N, 40.6, 54.3, 9.3, detail);
  for (const [F, a, b] of [[N, 40.6, 54.3], [C, 19.5, 40.6], [S, 6.1, 19.5]]) if (detail > 0) string(out, F, a, b, 0.1, detail, { h: 0.7, d: 0.14 });
  for (const u of [19.9, 40.2]) quoin(out, C, u, 0.8, 13.1, detail);
  porteCochere(out, C, detail);
}

/** The arched carriage porch, two storeys of stone frontispiece and a dormer over it. */
function porteCochere(out, C, detail) {
  const c = 30,
    hw = 2.7,
    front = east(17.6),
    top = 5.2;
  fbox(out, 'trim', C, c - 2.7, c + 2.7, 5, 13.5, -0.1, 1, BRICK);
  if (detail === 0) return abox(out, 'trim', [c - hw, BASE, 12], [c + hw, top + 0.9, 17.6], STONE, { bottom: false });
  const steps = pick(detail, 1, 2, 3, 6);
  // Front and both flanks are open arches between piers.
  const hole = arch({ u: 0, half: 1.75, low: BASE, spring: 2.5, round: true, rise: 1.7 }, steps);
  const faces = [facade([c, 17.6], [1, 0]), facade([c + hw, 14.9], [0, -1]), facade([c - hw, 14.9], [0, 1])];
  faces.forEach((F, i) => {
    const w = i ? 2.7 : hw;
    pierced(out, 'trim', F, [-w, w], [BASE, top], hole, 0, STONE);
    const back = { ...F, P: (u, y, d) => F.P(-u, y, -d - 0.7) };
    pierced(out, 'trim', back, [-w, w], [BASE, top], hole, 0, SHADE);
    // Soffit of the arch.
    for (let k = 0; k + 1 < hole.length; k++) quad4(out, 'trim', F.P(...hole[k], -0.7), F.P(...hole[k + 1], -0.7), F.P(...hole[k + 1], 0), F.P(...hole[k], 0), STONE);
    if (detail > 1) {
      band(out, 'trim', F, arch({ u: 0, half: 2.05, low: 2.5, spring: 2.5, round: true, rise: 2 }, steps), arch({ u: 0, half: 1.75, low: 2.5, spring: 2.5, round: true, rise: 1.7 }, steps), 0.1, 0.1, PALE);
      for (const s of [-1, 1]) fbox(out, 'trim', F, s * (w - 0.4) - 0.36, s * (w - 0.4) + 0.36, BASE, top - 0.2, -0.1, 0.24, PALE);
      fbox(out, 'trim', F, -w - 0.2, w + 0.2, top - 0.3, top, -0.2, 0.34, PALE, { bottom: true });
    }
    balustrade(out, F, -w, w, top, detail, { d: 0.12, h: 1.05 });
  });
  quad4(out, 'trim', [c - hw, top - 0.4, 12], [c + hw, top - 0.4, 12], [c + hw, top - 0.4, 17.6], [c - hw, top - 0.4, 17.6], SHADE);
  deck(out, c - hw, c + hw, 12, 17.6, top + 0.02);
  const D = arch({ u: c, half: 1.5, low: 0.4, spring: 2.6, round: true }, steps);
  pane(out, 'trim', C, D, 0.12, DOOR);
  band(out, 'trim', C, arch({ u: c, half: 2, low: 0.2, spring: 2.6, round: true }, steps), D, 0.2, 0.1, PALE);
  // The first floor stands out over the carriage porch and carries a second balcony.
  const U = facade([0, 13.2], [1, 0]),
    O = facade([0, 16], [1, 0]);
  abox(out, 'trim', [c - 2.45, 5.2, 12.5], [c + 2.45, 9.3, 16], BRICK);
  const outer = [[O, c], [facade([c + 2.45, 14.5], [0, -1]), 0], [facade([c - 2.45, 14.5], [0, 1]), 0]];
  outer.forEach(([F, u], i) => {
    const w = i ? 1.5 : 2.45;
    if (detail > 1) for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (w - 0.3) - 0.3, u + s * (w - 0.3) + 0.3, 5.2, 9.2, -0.1, 0.14, STONE);
    fbox(out, 'trim', F, u - w - 0.15, u + w + 0.15, 9.15, 9.55, -0.1, 0.24, PALE, { bottom: true });
    balustrade(out, F, u - w, u + w, 9.55, detail, { d: 0.14 });
    sash(out, F, u, 5.95, 8.4, detail, { w: i ? 1.2 : 1.9 });
  });
  for (const s of [-1, 1]) fbox(out, 'trim', U, c + s * 2.4 - 0.32, c + s * 2.4 + 0.32, 9.5, 13.3, -0.1, 0.16, STONE);
  fbox(out, 'trim', U, c - 2.7, c + 2.7, 13.1, 13.6, -0.1, 0.35, PALE, { bottom: true });
  sash(out, U, c, 10.7, 12.5, detail, { w: 1.5 });
  if (detail > 1) for (const s of [-1, 1]) {
    pane(out, 'trim', U, arch({ u: c + s * 1.45, half: 0.42, low: 10.7, spring: 12, round: true }, 3), 0.06, SHADE);
  }
  sash(out, C, c, 14.3, 15.7, detail, { w: 1.4, color: CURTAIN });
  if (detail > 1) fbox(out, 'trim', C, c - 1.5, c + 1.5, 13.7, 14.05, -0.1, 0.24, PALE, { bottom: true });
}

function northFront(out, detail) {
  const F = north(54.4);
  // u = -z: the two range ends and the shaped gable between them.
  for (const [z, y] of [[-4.5, 15.1], [9.1, 15.1]]) {
    gable3(out, F, -z, 3.75, 12, y, 0.4, detail);
    if (detail > 0) {
      canted(out, F, -z, 3.9, 0.9, 0.5, BASE, 8.6, [[1.1, 4], [5.9, 8.2]], detail, { cols: 3 });
      balustrade(out, F, -z - 1.9, -z + 1.9, 8.6, detail, { d: 0.8, h: 0.8 });
      sash(out, F, -z, 10, 12, detail, { w: 1.9, cols: 3, head: true });
    }
  }
  gable3(out, F, -2.3, 2.6, 11.9, 15.2, 5, detail, { shaped: true });
  if (detail === 0) return;
  sash(out, F, -2.3, 10, 12, detail, { w: 1.9, cols: 3, head: true });
  canted(out, F, -2.3, 3.6, 0.8, 0.45, 4.6, 8.6, [[5.8, 8.1]], detail, { cols: 3 });
  balustrade(out, F, -4.1, -0.5, 8.6, detail, { d: 0.7, h: 0.8 });
  // The garden door under its own balustrade.
  fbox(out, 'trim', F, -5.3, 0.7, BASE, 4.4, -0.1, 2.6, STONE);
  balustrade(out, F, -5.3, 0.7, 4.4, detail, { d: 2.6 });
  const G = north(57);
  pane(out, 'trim', G, arch({ u: -2.3, half: 0.85, low: 0.2, spring: 2.6, round: true }, pick(detail, 1, 1, 2, 5)), 0.06, rgb('2f3f5c'));
  for (const s of [-1, 1]) lights(out, G, -2.3 + s * 1.9, 1.2, 3.4, 0.95, 1, detail, 0.06);
  if (detail > 1) for (const s of [-2.7, -1.25, 1.25, 2.7]) fbox(out, 'trim', G, -2.3 + s - 0.2, -2.3 + s + 0.2, 0, 4.1, -0.05, 0.22, PALE);
  string(out, F, -12.8, 8.2, 9.3, detail);
  for (const u of [-12.4, 7.8]) quoin(out, F, u, 0.8, 11.9, detail);
}

// ---------------------------------------------------------------------------------- towers

function towers(out, detail) {
  // The square water tower with its lead ogee dome.
  const c = [5.4, 2.6],
    r = 2.4;
  abox(out, 'brick', [c[0] - r, 10, c[1] - r], [c[0] + r, 20.6, c[1] + r], TOP, { bottom: false });
  const lead = (k, y, R, h) => [[y, R, R], [y + h * 0.08, R * 0.98, R * 0.98], [y + h * 0.3, R * 0.93, R * 0.93], [y + h * 0.5, R * 0.68, R * 0.68], [y + h * 0.66, R * 0.36, R * 0.36], [y + h * 0.84, R * 0.14, R * 0.14], [y + h, 0.06, 0.06]].filter((_, i) => k > 1 || i % 2 === 0);
  const S = Math.SQRT2;
  if (detail > 0) {
    for (const F of [facade([c[0], c[1] + r], [1, 0]), facade([c[0] + r, c[1]], [0, -1]), facade([c[0], c[1] - r], [-1, 0]), facade([c[0] - r, c[1]], [0, 1])]) {
      for (const u of [-r + 0.3, r - 0.3]) quoin(out, F, u, 11, 20.5, detail);
      if (detail > 1) for (const u of [-0.45, 0.45]) sash(out, F, u, 18.5, 19.7, 2, { w: 0.55, cols: 1 });
      string(out, F, -r, r, 17.2, detail);
      if (detail > 1) sash(out, F, 0, 14.2, 15.6, 2, { w: 0.7, cols: 1 });
    }
    abox(out, 'trim', [c[0] - r - 0.35, 20.5, c[1] - r - 0.35], [c[0] + r + 0.35, 20.95, c[1] + r + 0.35], PALE);
  }
  lathe(out, 'lead', c, lead(detail, 20.9, 2.35 * (detail > 2 ? 1.1 : S * 0.95), 4.1), detail === 3 ? 16 : detail === 2 ? 8 : 4, DOME, { rotation: Math.PI / 4 });
  vane(out, c, 25, detail);
  if (detail > 0) for (const [x, z] of [[2.2, 5.6], [8.4, 5.2]]) chimney(out, x, z, 1.3, 1.3, 11, 19, detail);

  // The octagonal turret with the copper dome.
  const g = [-4.9, -9.7],
    q = 2.75,
    n = detail === 0 ? 5 : 8,
    rot = Math.PI / 8;
  lathe(out, 'brick', g, [[BASE, q, q], [15.2, q, q]], n, BRICK, { rotation: rot });
  if (detail > 0) {
    const a = q * Math.cos(Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4;
      const F = facade([g[0] + a * Math.cos(t), g[1] + a * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);
      if (Math.sin(t) > 0.9) continue;
      flat(out, 'trim', F, -0.95, 0.95, 9.6, 12.6, 0.06, STONE);
      flat(out, 'trim', F, -0.95, 0.95, 5.4, 8.8, 0.06, STONE);
      lights(out, F, 0, 10.2, 12.2, 1.35, 2, Math.min(detail, 2), 0.12);
      lights(out, F, 0, 5.9, 8.2, 1.35, 2, Math.min(detail, 2), 0.12);
      if (detail > 1) {
        for (const [p, z] of [[-1, 1], [1, -1]]) strip(out, F, [p, 12.9], [z, 15], 0.1, 0.16, STONE, 'trim');
        ringOf(out, F, 0, 13.95, 0.5, 0.12, 6, 0.16);
        fbox(out, 'trim', F, -1.08, 1.08, 12.6, 12.85, -0.1, 0.16, PALE, { bottom: true });
        fbox(out, 'trim', F, -1.08, 1.08, 9, 9.3, -0.1, 0.16, PALE, { bottom: true });
      }
    }
    lathe(out, 'trim', g, [[15.1, q, q], [15.2, q + 0.3, q + 0.3], [15.5, q + 0.3, q + 0.3], [15.5, q - 0.1, q - 0.1]], 8, PALE, { rotation: rot });
    const D = west(-11.9);
    fbox(out, 'trim', D, 3.2, 6.6, BASE, 4.6, -2, 0.7, STONE);
    pane(out, 'trim', D, arch({ u: 4.9, half: 0.7, low: 0.2, spring: 2.4, round: true }, pick(detail, 1, 1, 2, 4)), 0.76, rgb('2f3f5c'));
    balustrade(out, D, 3.2, 6.6, 4.6, detail, { d: 0.7, h: 0.8 });
  }
  const dome = [[15.4, 2.6, 2.6], [16.3, 2.62, 2.62], [17.4, 2.35, 2.35], [18.4, 1.55, 1.55], [19.2, 0.72, 0.72], [20.1, 0.26, 0.26], [21.4, 0.1, 0.1], [21.9, 0, 0]];
  lathe(out, 'lead', g, detail < 2 ? dome.filter((_, i) => i % 2 === 0) : dome, detail === 3 ? 16 : detail === 0 ? 5 : 8, COPPER, { rotation: rot });
  if (detail === 3) lathe(out, 'trim', g, [[20.7, 0.05, 0.05], [20.95, 0.24, 0.24], [21.2, 0.05, 0.05]], 6, rgb('4d5a52'));

  // The clock tower on the forecourt.
  const k = [1.35, 19.8],
    w = 1.75;
  abox(out, 'brick', [k[0] - w, BASE, k[1] - w], [k[0] + w, 12.5, k[1] + w], BRICK, { bottom: false });
  if (detail > 0) {
    for (const F of [facade([k[0], k[1] + w], [1, 0]), facade([k[0] + w, k[1]], [0, -1]), facade([k[0], k[1] - w], [-1, 0])]) {
      fbox(out, 'trim', F, -w - 0.05, w + 0.05, 9.7, 12.5, -0.2, 0.06, STONE);
      const c0 = [];
      const m = detail === 3 ? 16 : 8;
      for (let i = 0; i < m; i++) c0.push(F.P(0.85 * Math.cos((2 * Math.PI * i) / m), 11.1 + 0.85 * Math.sin((2 * Math.PI * i) / m), 0.12));
      fan(out, 'glass', c0, rgb('20242c'));
      if (detail > 1) {
        ringOf(out, F, 0, 11.1, 0.92, 0.12, m, 0.14, rgb('c9a64a'), 'trim');
        strip(out, F, [0, 11.1], [0, 11.75], 0.16, 0.08, rgb('d8bb60'), 'trim');
        strip(out, F, [0, 11.1], [-0.42, 11.35], 0.16, 0.08, rgb('d8bb60'), 'trim');
        fbox(out, 'trim', F, -w - 0.2, w + 0.2, 9.4, 9.72, -0.2, 0.25, PALE, { bottom: true });
        fbox(out, 'trim', F, -w - 0.12, w + 0.12, 5, 5.3, -0.2, 0.16, PALE, { bottom: true });
      }
      for (const u of [-w + 0.3, w - 0.3]) quoin(out, F, u, 0.6, 9.4, detail);
      sash(out, F, 0, 6.2, 8.4, detail, { w: 1.05 });
    }
    abox(out, 'trim', [k[0] - w - 0.35, 12.4, k[1] - w - 0.35], [k[0] + w + 0.35, 12.8, k[1] + w + 0.35], PALE);
    const D = north(k[0] + w);
    fbox(out, 'trim', D, -k[1] - 1.55, -k[1] + 1.55, BASE, 4.9, -0.1, 0.16, STONE);
    pane(out, 'trim', D, arch({ u: -k[1], half: 0.8, low: 0.2, spring: 2.5, round: true }, pick(detail, 1, 1, 2, 4)), 0.22, DOOR);
  }
  lathe(out, 'lead', k, lead(detail, 12.75, 1.75 * (detail > 2 ? 1.1 : S * 0.95), 3.4), detail === 3 ? 16 : detail === 2 ? 8 : 4, DOME, { rotation: Math.PI / 4 });
  vane(out, k, 16.1, detail);
}

function vane(out, c, y, detail) {
  if (detail < 2) return;
  abox(out, 'lead', [c[0] - 0.05, y - 0.3, c[1] - 0.05], [c[0] + 0.05, y + 1.7, c[1] + 0.05], ROOF_DARK);
  lathe(out, 'lead', c, [[y - 0.1, 0.05, 0.05], [y + 0.12, 0.26, 0.26], [y + 0.36, 0.05, 0.05]], 6, rgb('b89344'));
  if (detail === 3) abox(out, 'lead', [c[0] - 0.55, y + 1.15, c[1] - 0.04], [c[0] + 0.55, y + 1.27, c[1] + 0.04], ROOF_DARK);
}

// ---------------------------------------------------------------------------------- forecourt side

function forecourt(out, detail) {
  // The recessed gable beside the entrance front.
  range(out, Z, 1, 8.7, -6.3, -0.6, 11.6, 14.1, detail, { split: 0, color: BRICK });
  const E = east(8.7);
  gable3(out, E, 3.5, 2.75, 11.6, 14.4, 0.5, detail, { color: BRICK });
  sash(out, E, 3.5, 9.2, 11, detail, { w: 1.7, cols: 3, head: true });
  for (const u of [2.2, 4.8]) {
    sash(out, E, u, 5.6, 7.3, detail);
    sash(out, E, u, 1, 3.4, detail);
  }
  string(out, E, 0.6, 6.2, 8.1, detail);
  // The low range that runs to the clock tower.
  prism(out, Z, 8.4, 22.4, [[-0.6, BASE], [7, BASE], [7, 8.2], [3.2, 11], [-0.6, 8.2]], BRICK, { slot: 'brick', roofs: [2, 3], roofSlot: 'slate' });
  const N = north(0.6);
  gable3(out, N, -13.4, 2.6, 8.2, 12.6, 4, detail, { color: BRICK });
  if (detail > 0) {
    canted(out, N, -13.4, 2.9, 1, 0.5, 4.8, 8.2, [[5.5, 7.8]], detail, { cols: 3 });
    for (const z of [10.6, 13.4, 16.3]) sash(out, N, -z, 1, 3.4, detail);
    string(out, N, -18, -8.7, 8, detail);
    chimney(out, -2.6, 16, 1.2, 1.9, 9.6, 14.6, detail);
  }
  // The brick block behind the copper turret and the flats around it.
  abox(out, 'brick', [-9, BASE, -8.6], [-2.4, 11.6, 2.6], ORANGE, { bottom: false });
  abox(out, 'brick', [-14, BASE, -7.5], [-8.8, 8.6, 2.6], ORANGE, { bottom: false });
  abox(out, 'brick', [-22.5, BASE, -6.6], [-13.8, 6.4, 5], rgb('b8ad8e'), { bottom: false });
  abox(out, 'brick', [-14, BASE, 2.4], [0.7, 8, 9], BRICK, { bottom: false });
  if (detail > 0) {
    deck(out, -8.8, -2.6, -8.4, 2.4, 11.66);
    deck(out, -13.9, -9, -7.4, 2.5, 8.66);
    deck(out, -22.4, -14, -6.5, 4.9, 6.46);
    deck(out, -13.8, 0.4, 2.6, 8.8, 8.06);
    chimney(out, -6.2, -1.6, 1.2, 1.7, 11.4, 15.4, detail);
    const W = facade([-9, 0], [0, 1]);
    for (const z of [-5, -1]) sash(out, W, z, 9.4, 10.8, Math.min(detail, 2), { w: 0.9 });
  }
  // Kitchen ranges between the wing and the ballroom.
  prism(out, X, -17.4, -5, [[11.6, BASE], [19.4, BASE], [19.4, 7.4], [15.5, 10.4], [11.6, 7.4]], CARR, { slot: 'carr', roofs: [2, 3], roofSlot: 'slate' });
  prism(out, X, -20.6, -8, [[4.6, BASE], [12, BASE], [12, 4.8], [8.3, 7.6], [4.6, 4.8]], CARR, { slot: 'carr', roofs: [2, 3], roofSlot: 'slate' });
  abox(out, 'brick', [-20, BASE, 11.8], [-13, 4.4, 22.4], ORANGE, { bottom: false });
  if (detail > 0) {
    const W = facade([-17.4, 0], [0, 1]);
    gable3(out, W, 15.5, 3.9, 7.4, 10.7, 0.4, detail, { slot: 'carr', color: CARR, finial: false });
    sash(out, W, 15.5, 5.4, 8, Math.min(detail, 2), { w: 1.8, cols: 3 });
    deck(out, -19.8, -13.2, 12, 22, 4.46);
    chimney(out, -7, 15.5, 1, 1.4, 9.6, 14, detail);
  }
  ballroom(out, detail);
}

function ballroom(out, detail) {
  const x0 = -18.9,
    x1 = 0.6,
    z0 = 22,
    z1 = 33,
    top = 8.5;
  abox(out, 'brick', [x0, BASE, z0], [x1, top, z1], BRICK, { bottom: false });
  abox(out, 'brick', [-13.4, BASE, z1 - 0.3], [-4.6, top, 34.2], BRICK, { bottom: false });
  prism(out, X, x0 + 0.1, x1 - 0.1, [[z0 + 0.4, top - 0.1], [z1 - 0.4, top - 0.1], [27.5, 12.2]], ORANGE, { slot: 'brick', roofs: [1, 2], roofSlot: 'slate', roof: STONESLATE });
  const N = north(x1),
    S = south(x0),
    E = east(z1),
    P = east(34.2);
  gable3(out, N, -27.5, 4.4, top, 12.4, 0.6, detail, { color: BRICK });
  gable3(out, S, 27.5, 4.6, top, 12.7, 0.6, detail, { color: ORANGE });
  for (const x of [-15.8, -3.2]) gable3(out, E, x, 2.9, top, 11.6, 5, detail, { color: BRICK, roof: STONESLATE });
  if (detail === 0) return;
  const coped = (F, a, b) => {
    string(out, F, a, b, 7.2, detail, { d: 0.25 });
    string(out, F, a, b, 8.4, detail, { h: 0.25 });
    string(out, F, a, b, 0.1, detail, { h: 0.8, d: 0.14 });
  };
  coped(N, -z1, -z0);
  coped(E, x0, -13.4);
  coped(E, -4.6, x1);
  coped(P, -13.4, -4.6);
  for (const [F, list] of [[E, [-16.4, -2.2]], [P, [-11.4, -6.6]]]) for (const u of list) sash(out, F, u, 1.6, 5.2, detail, { w: 1.9, cols: 2, head: true });
  if (detail > 1) for (const [F, u] of [[E, -18.6], [E, 0.3], [P, -13.1], [P, -4.9], [N, -32.7], [N, -22.3]]) fbox(out, 'trim', F, u - 0.32, u + 0.32, 0, 9.3, -0.1, 0.2, rgb('b9b09a'));
  // The tall bay window that looks on the forecourt.
  const G = canted(out, N, -27.5, 5.6, 1.4, 1.2, BASE, 7.3, [[1.2, 3.8], [4.1, 6.3]], detail, { cols: 3 });
  for (const g of G) balustrade(out, g, 0, g.length, 7.3, detail, { d: 0.1, h: 1.1 });
  if (detail > 1) ringOf(out, N, -27.5, 10.2, 0.55, 0.14, 8, 0.3);
  // Cupola on the ridge.
  const c = [-9.4, 27.5];
  abox(out, 'lead', [c[0] - 0.8, 11, c[1] - 0.8], [c[0] + 0.8, 12.9, c[1] + 0.8], ROOF_DARK, { bottom: false });
  lathe(out, 'trim', c, [[12.8, 0.75, 0.75], [14.3, 0.75, 0.75]], detail > 1 ? 8 : 4, PALE, { rotation: Math.PI / 8 });
  if (detail > 1) for (let i = 0; i < 4; i++) flat(out, 'glass', facade([c[0] + 0.7 * Math.cos((i * Math.PI) / 2), c[1] + 0.7 * Math.sin((i * Math.PI) / 2)], [Math.sin((i * Math.PI) / 2), -Math.cos((i * Math.PI) / 2)]), -0.2, 0.2, 13.1, 14, 0.06, GLASS);
  lathe(out, 'lead', c, [[14.25, 0.95, 0.95], [14.9, 0.88, 0.88], [15.4, 0.4, 0.4], [16.6, 0, 0]], detail > 1 ? 8 : 4, DOME, { rotation: Math.PI / 8 });
}

// ---------------------------------------------------------------------------------- the bachelors' wing

function carrDetail(out, F, u0, u1, detail) {
  string(out, F, u0, u1, 4.1, detail, { h: 0.34, color: STACK, slot: 'brick' });
  string(out, F, u0, u1, 7.2, detail, { h: 0.42, color: STACK, slot: 'brick', d: 0.3 });
  if (detail < 2) return;
  // Diaper bands in red brick.
  flat(out, 'brick', F, u0, u1, 4.85, 5.0, 0.05, STACK);
  if (detail < 3) return;
  const n = Math.round((u1 - u0) / 3.7),
    s = (u1 - u0) / n;
  for (let i = 1; i < n; i++) {
    const u = u0 + i * s,
      y = 5.6;
    const d = [[u - 0.55, y], [u, y + 0.55], [u + 0.55, y], [u, y - 0.55], [u - 0.55, y]];
    for (let k = 0; k < 4; k++) strip(out, F, d[k], d[k + 1], 0.07, 0.16, STACK, 'brick');
  }
}

/** A ground-floor window under a round arch of striped brick and stone. */
function archWindow(out, F, u, detail, { half = 0.62, spring = 2.3 } = {}) {
  if (detail === 0) return;
  const steps = pick(detail, 1, 1, 2, 4);
  const o = arch({ u, half, low: 0.7, spring, round: true }, steps);
  pane(out, 'glass', F, o, 0.09, GLASS);
  if (detail > 1) band(out, 'trim', F, arch({ u, half: half + 0.14, low: 0.7, spring, round: true }, steps), o, 0.12, 0.12, PALE);
  if (detail === 3) {
    band(out, 'brick', F, arch({ u, half: half + 0.5, low: spring, spring, round: true }, steps), arch({ u, half: half + 0.14, low: spring, spring, round: true }, steps), 0.1, 0.1, rgb('b86f55'));
    fbox(out, 'trim', F, u - 0.16, u + 0.16, spring + half + 0.05, spring + half + 0.62, 0, 0.2, PALE);
    flat(out, 'trim', F, u - 0.05, u + 0.05, 0.7, spring + half, 0.14, PALE);
    flat(out, 'trim', F, u - half, u + half, spring - 0.05, spring + 0.05, 0.14, PALE);
  }
}

function wing(out, detail) {
  const F = west(-14.3);
  prism(out, X, -51.2, -16.6, [[-14.3, BASE], [-7.6, BASE], [-7.6, 7.6], [-10.9, 10.2], [-14.3, 7.6]], CARR, { slot: 'carr', roofs: [2, 3], roofSlot: 'slate' });
  abox(out, 'brick', [-51.8, BASE, -10.4], [-20, 8.6, -6.4], ORANGE, { bottom: false });
  abox(out, 'brick', [-34.1, BASE, -6.6], [-29.4, 6.6, -4.3], ORANGE, { bottom: false });
  if (detail > 0) deck(out, -51.6, -20.2, -10.2, -6.6, 8.66);
  const cx = Array.from({ length: 8 }, (_, i) => -23.1 - 3.7 * i);
  cx.forEach((x, i) => {
    archWindow(out, F, -x, detail);
    sash(out, F, -x, 5.1, 6.8, detail, { w: 1.15 });
    if (i % 3 !== 1) return;
    gable3(out, F, -x, 2.1, 7.6, 11, 3.4, detail, { shaped: true, slot: 'carr', color: CARR, coping: 0.24 });
    if (detail > 1) {
      ringOf(out, F, -x, 8.7, 0.38, 0.1, 6, 0.16);
      fbox(out, 'lead', F, -x - 0.8, -x + 0.8, 4.75, 5.55, 0.1, 0.6, rgb('2f3334'), { bottom: true });
    }
  });
  carrDetail(out, F, 21.3, 51, detail);
  for (const x of [-24.9, -32.2, -39.6, -47, -53.4]) if (detail > 0 || x > -48) chimney(out, x, -10.2, 1.3, 1.9, 8.4, 13.4, detail);
  // Rear windows.
  const R = east(-6.4);
  if (detail > 1) for (let i = 0; i < 6; i++) {
    const x = -48.5 + i * 4.6;
    if (x > -35 && x < -28) continue;
    sash(out, R, x, 5.2, 6.9, detail);
    sash(out, R, x, 1.2, 3.2, detail);
  }

  // The gabled bay and the little porch next to the copper turret.
  prism(out, X, -21, -6.7, [[-18.9, BASE], [-8, BASE], [-8, 7.4], [-14, 10.4], [-18.9, 7.4]].map(([v, y]) => [v < -18 ? -16.7 : v, y]), CARR, { slot: 'carr', roofs: [2, 3], roofSlot: 'slate' });
  prism(out, Z, -19.4, -12, [[7, BASE], [16.3, BASE], [16.3, 7.4], [11.65, 9.9], [7, 7.4]], CARR, { slot: 'carr', roofs: [2, 3], roofSlot: 'slate' });
  const B = west(-19.4);
  gable3(out, B, 11.6, 3.3, 7.4, 11.4, 5, detail, { shaped: true, slot: 'carr', color: CARR });
  if (detail > 0) {
    const G = canted(out, B, 11.6, 3.2, 0.9, 0.5, 4.6, 8, [[5.2, 7.5]], detail, { cols: 3 });
    if (detail > 1) for (const g of G) fbox(out, 'trim', g, 0, g.length, 7.9, 8.15, -0.4, 0.15, PALE, { bottom: true });
    if (detail > 1) ringOf(out, B, 11.6, 9.3, 0.5, 0.1, 6, 0.24);
    for (const u of [9, 11.6, 14.2]) archWindow(out, B, u, detail);
    carrDetail(out, B, 7, 16.3, detail);
    for (const u of [7.3, 16]) quoin(out, B, u, 0.4, 7.2, detail);
  }
  prism(out, Z, -17, -14, [[16.5, BASE], [21.2, BASE], [21.2, 6.4], [18.85, 8.2], [16.5, 6.4]], CARR, { slot: 'carr', roofs: [2, 3], roofSlot: 'slate' });
  const L = west(-17);
  gable3(out, L, 18.85, 2.35, 6.4, 9.4, 0.4, detail, { shaped: true, slot: 'carr', color: CARR });
  archWindow(out, L, 18.85, detail, { half: 0.7, spring: 4.4 });
  if (detail > 0) {
    const D = facade([-21.2, -15.6], [0, 1]);
    pane(out, 'trim', D, arch({ u: 0, half: 0.6, low: 0, spring: 2.3, round: true }, pick(detail, 1, 1, 2, 4)), 0.08, PALE);
  }

  // The end pavilion.
  prism(out, Z, -18.5, -7.8, [[50.9, BASE], [58, BASE], [58, 7.6], [54.45, 10.9], [50.9, 7.6]], CARR, { slot: 'carr', roofs: [2, 3], roofSlot: 'slate' });
  const V = west(-18.5),
    W = south(-58),
    K = east(-7.8);
  gable3(out, V, 54.45, 3.5, 7.6, 11.8, 0.6, detail, { shaped: true, slot: 'carr', color: CARR });
  gable3(out, K, -54.45, 3.5, 7.6, 11.4, 0.6, detail, { shaped: true, slot: 'carr', color: CARR });
  gable3(out, W, -10.6, 2.6, 7.6, 11.2, 3.2, detail, { shaped: true, slot: 'carr', color: CARR });
  gable3(out, W, -15.4, 1.5, 7.6, 9.8, 2, detail, { shaped: true, slot: 'carr', color: CARR, finial: false });
  if (detail === 0) return;
  canted(out, V, 54.45, 2.9, 0.9, 0.5, 4.5, 7.2, [[5.1, 6.7]], detail, { cols: 3 });
  for (const u of [52.7, 56.2]) archWindow(out, V, u, detail);
  carrDetail(out, V, 50.9, 58, detail);
  carrDetail(out, W, -18.5, -7.8, detail);
  for (const u of [-16.4, -13, -9.6]) archWindow(out, W, u, detail);
  for (const u of [-16.4, -11.4, -9]) sash(out, W, u, 5.2, 6.8, detail, { w: 0.95 });
  for (const u of [-15.4, -10.6]) sash(out, W, u, 8, 9.2, detail, { w: 0.7 });
}

function build(out, detail) {
  house(out, detail);
  towers(out, detail);
  forecourt(out, detail);
  wing(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['brick', 'carr', 'slate', 'lead', 'trim', 'glass'];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
