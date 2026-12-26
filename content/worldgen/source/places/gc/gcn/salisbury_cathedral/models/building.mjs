/**
 * Salisbury Cathedral (1220-58; tower and spire to about 1330): the long lead-roofed church with two pairs of transepts,
 * a screen front wider than its nave with small spired turrets, the two rich storeys of the crossing tower and England's
 * tallest spire over them (123 m), and on the south side the cloister and the eight-sided chapter house.
 *
 * Frame (footprint.json): the tower stands at the origin, +X runs to the Trinity Chapel in the east and +Z to the
 * cloister in the south. Plan: OpenStreetMap parts, refined with a published plan. Heights: rectified photographs of the
 * west and north fronts scaled to the plan and to the 123 m of the spire. North and south sides, and both arms of a
 * transept, are drawn by one function with a sign `s`. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// -------------------------------------------------------------------------------------- vocabulary
const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];

/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
  quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
}

/** Walls along an open run of plan points (outside on the side wallFace looks). */
function wallRun(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}

/** Moves a path outward by `d` metres, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}

/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A wall panel u0..u1, y0..y1 with one arched hole in it, seen from the front or from behind. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color, back = false) {
  const dir = out3(F, back ? -1 : 1);
  const put = (...q) => face(out, slot, q.map(([u, y]) => F.P(u, y, d)), dir, color);
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) put([u0, y0], [left, y0], [left, y1], [u0, y1]);
  if (right < u1 - 0.01) put([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) put([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-4) put([a, y], [b, Y], [b, y1], [a, y1]);
  }
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A square or octagonal pyramid on a shaft: pinnacle, spirelet, obelisk. */
function pinnacle(out, slot, [x, z], r, y, shaft, top, color, { sides = 4, turn = Math.PI / 4, wide = 1.25 } = {}) {
  const layers = shaft > y ? [[y, r, r], [shaft, r, r]] : [[y, r, r]];
  if (wide !== 1 && shaft > y) layers.push([shaft + r * 0.25, r * wide, r * wide]);
  lathe(out, slot, [x, z], [...layers, [top, 0, 0]], sides, color, { capTop: false, rotation: turn });
}

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const STONE = rgb('cbbf9f'),
  WARM = rgb('bfb08a'),
  PALE = rgb('d9ceb1'),
  SHADE = rgb('a0947a'),
  DEEP = rgb('665d4c'),
  SPIRE = rgb('b5a98d'),
  MARBLE = rgb('77746c');
const LEAD = rgb('858f96'),
  LEAD_DARK = rgb('69717b'),
  COPPER = rgb('7a9a8c');
const GLASS = [rgb('39434c'), rgb('444e56'), rgb('323b45')],
  VOID = rgb('37332b'),
  DOOR = rgb('54402e');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a + (b - a) * t;
const SIDES = [-1, 1];
/** The frame of a wall that looks north or south (u = s x), and of one that looks east or west (u = -t z). */
const across = (z, s) => facade([0, z], [s, 0]);
const along = (x, t) => facade([x, 0], [0, -t]);
const span = (a, b) => (a < b ? [a, b] : [b, a]);

// Heights shared by the whole church.
const AISLE = 13.1, // cornice of the aisles
  AISLE_TOP = 14.1,
  LEAN = 19.2, // head of the aisle roofs
  HIGH = 25.9, // cornice of the high walls
  HIGH_TOP = 27.2,
  RIDGE = 36;
const NAVE = 7.05,
  OUTER = 13.4;

// ------------------------------------------------------------------------------------- windows and arches

/** One lancet: moulded frame standing out of the wall, splayed in to dark glass. `apex` is the glass head. */
function lancet(out, F, u, half, low, apex, detail, { color = GLASS[Math.abs(Math.round(u * 3 + low)) % 3], frame = PALE, slot = 'glass', wide = 0.26, d = 0 } = {}) {
  if (!detail) return;
  const rise = Math.min(half * 1.75, (apex - low) * 0.5),
    spring = apex - rise;
  if (detail === 1) return pane(out, slot, F, arch(u, half + 0.08, low, spring, rise, 1), d + 0.14, color);
  const n = detail === 3 && half > 0.9 ? 3 : 2;
  const outer = arch(u, half + wide, low, spring, rise + wide * 1.2, n);
  if (detail === 2) {
    if (wide > 0.22) pane(out, 'trim', F, outer, d + 0.1, frame);
    return pane(out, slot, F, arch(u, half, low, spring, rise, 2), d + 0.2, color);
  }
  const inner = arch(u, half + 0.06, low, spring, rise + 0.06, n),
    glass = arch(u, half - 0.06, low, spring, rise - 0.08, n);
  reveal(out, 'trim', F, outer, outer, d - 0.05, d + 0.24, frame);
  if (wide < 0.22) {
    // The upper windows are small: one splay from the edge to the glass.
    reveal(out, 'trim', F, outer, glass, d + 0.24, d + 0.05, frame);
    return pane(out, slot, F, glass, d + 0.05, color);
  }
  reveal(out, 'trim', F, outer, inner, d + 0.24, d + 0.24, frame);
  reveal(out, 'trim', F, inner, glass, d + 0.24, d + 0.05, SHADE);
  pane(out, slot, F, glass, d + 0.05, color);
}
/** Slender marble shafts between the lancets of a group. */
function shafts(out, F, us, y, Y, detail, d = 0.24) {
  if (detail < 3) return;
  for (const u of us) stud(out, 'trim', F, u - 0.09, u + 0.09, y, Y, d - 0.05, d + 0.14, MARBLE, { bottom: true });
}
const pairOf = (out, F, u, detail, low = 3.7, apex = 10.8, half = 0.74, gap = 1.1) => {
  for (const k of [-gap, gap]) lancet(out, F, u + k, half, low, apex, detail);
  if (!detail) flat(out, 'glass', F, u - gap - half, u + gap + half, low, apex - 0.9, 0.15, GLASS[1]);
};
function triple(out, F, u, detail, low = 19.9, apex = 25, gap = 1.42) {
  if (detail === 1) return pane(out, 'glass', F, arch(u, gap + 0.5, low, apex - 1.6, 1.6, 1), 0.14, GLASS[1]);
  for (const k of [-1, 0, 1]) lancet(out, F, u + k * gap, k ? 0.5 : 0.6, low, k ? apex - 1.15 : apex, detail, { wide: 0.2 });
  shafts(out, F, [-gap * 0.5, gap * 0.5].map((k) => u + k), low, apex - 2.1, detail);
  if (!detail) flat(out, 'glass', F, u - gap - 0.5, u + gap + 0.5, low, apex - 0.8, 0.15, GLASS[1]);
}
/** Two small lights under one arch with a foiled circle: the middle storey. */
function twin(out, F, u, detail, low = 14.1, apex = 17.6, half = 1) {
  if (!detail) return;
  if (detail === 1) return pane(out, 'glass', F, arch(u, half * 0.8, low, apex - 1.4, 1.2, 1), 0.14, GLASS[2]);
  if (detail === 3) {
    const rise = half * 1.3;
    const [a, b] = [half + 0.2, half].map((h) => arch(u, h, low, apex - rise, rise + (h - half) * 1.2, 2));
    reveal(out, 'trim', F, a, a, -0.05, 0.26, PALE);
    reveal(out, 'trim', F, a, b, 0.26, 0.26, PALE);
    reveal(out, 'trim', F, b, b, 0.26, 0.04, SHADE);
    pane(out, 'trim', F, b, 0.04, STONE);
    foil(out, F, u, apex - half * 0.72, half * 0.3, 0.09, GLASS[0]);
  } else pane(out, 'trim', F, arch(u, half + 0.15, low, apex - half * 1.3, half * 1.4, 2), 0.09, PALE);
  for (const k of [-0.48, 0.48]) pane(out, 'glass', F, arch(u + k * half, half * 0.34, low, apex - half * 1.75, half * 0.6, detail === 3 ? 2 : 1), detail === 3 ? 0.1 : 0.18, GLASS[2]);
}
/** A round light, drawn as a disc of six or eight sides. */
function foil(out, F, u, y, r, d, color, slot = 'glass', sides = 8) {
  fan(out, slot, range(sides).map((i) => F.P(u + r * Math.cos((i * 2 * Math.PI) / sides), y + r * Math.sin((i * 2 * Math.PI) / sides), d)), color);
}
/** A ring of stone round such a light. */
function ring(out, F, u, y, r, R, d, color, sides = 8) {
  const at = (i, q) => F.P(u + q * Math.cos((i * 2 * Math.PI) / sides), y + q * Math.sin((i * 2 * Math.PI) / sides), d);
  for (const i of range(sides)) quad4(out, 'trim', at(i, r), at(i, R), at(i + 1, R), at(i + 1, r), color);
}

/** A blind arch with a figure on a bracket: the niches of the west front. */
function niche(out, F, u, half, low, apex, detail, { statue = true, d = 0, gable = false } = {}) {
  if (detail < 2) return;
  const rise = half * 1.6;
  if (detail === 3) {
    const [a, b] = [half + 0.12, half - 0.05].map((h) => arch(u, h, low, apex - rise, rise + (h - half) * 1.3, 2));
    reveal(out, 'trim', F, a, b, d + 0.24, d + 0.05, PALE);
    reveal(out, 'trim', F, a, a, d - 0.02, d + 0.24, STONE);
    pane(out, 'stone', F, b, d + 0.05, SHADE);
    if (gable) {
      const top = apex + half * 1.5;
      for (const k of [-1, 1]) {
        const q = [[u + k * (half + 0.2), apex - rise * 0.5], [u + k * (half + 0.2), apex - rise * 0.1], [u, top + 0.2], [u, top - 0.25]];
        face(out, 'trim', q.map(([x, y]) => F.P(x, y, d + 0.36)), out3(F), PALE);
        face(out, 'trim', [q[1], q[2]].flatMap(([x, y], i) => (i ? [F.P(x, y, d + 0.36), F.P(x, y, d)] : [F.P(x, y, d), F.P(x, y, d + 0.36)])), UP, STONE);
      }
    }
  } else pane(out, 'trim', F, arch(u, half * 0.9, low, apex - rise, rise, 1), d + 0.09, SHADE);
  if (!statue) return;
  const [x, , z] = F.P(u, 0, d + 0.34),
    h = Math.min(2.3, (apex - low) * 0.66),
    y = low + 0.35;
  if (detail === 3) lathe(out, 'trim', [x, z], [[y - 0.3, 0, 0], [y, 0.32, 0.32], [y + h * 0.78, 0.27, 0.27], [y + h, 0.09, 0.09]], 4, PALE, { rotation: Math.PI / 4 });
  else flat(out, 'trim', F, u - 0.24, u + 0.24, y, y + h, d + 0.18, PALE);
}

/** Lozenge band: crossed strips over dark foils. */
function lattice(out, F, a, b, y, Y, n, detail, d = 0, back = SHADE) {
  if (detail < 2) return;
  flat(out, 'trim', F, a, b, y, Y, d + 0.05, back);
  const w = (b - a) / n,
    t = 0.11;
  if (detail === 2) return;
  for (const i of range(n)) {
    const [p, q] = [a + i * w, a + (i + 1) * w];
    for (const [l, r] of [[y, Y], [Y, y]]) face(out, 'trim', [[p, l - t], [p, l + t], [q, r + t], [q, r - t]].map(([u, v]) => F.P(u, Math.min(Y, Math.max(y, v)), d + (l < r ? 0.13 : 0.17))), out3(F), PALE);
  }
}

// ----------------------------------------------------------------------------------- buttresses and parapets

/** A buttress in two set-backs under a steep gabled cap. `top` is where the cap begins. */
function buttress(out, F, u, w, deep, top, detail, { mid = 8.9, cap = 2, low = -1.2, plinth = true, high = deep * 0.62 } = {}) {
  if (!detail) return;
  const [a, b] = [u - w / 2, u + w / 2];
  if (detail === 1) {
    stud(out, 'stone', F, a, b, low, top, 0, deep * 0.85, STONE, { top: false });
    return quad4(out, 'trim', F.P(a, top, deep * 0.85), F.P(b, top, deep * 0.85), F.P(b, top + cap, 0), F.P(a, top + cap, 0), WARM);
  }
  const slope = (y, d, Y, D, x = 0) => {
    quad4(out, 'trim', F.P(a - x, y, d), F.P(b + x, y, d), F.P(b, Y, D), F.P(a, Y, D), WARM);
    if (detail === 3) for (const [e, k] of [[a, -1], [b, 1]]) face(out, 'stone', [F.P(e + k * x, y, d), F.P(e, Y, D), F.P(e, y, D)], [F.along[0] * k, 0, F.along[1] * k], STONE);
  };
  stud(out, 'stone', F, a, b, low, mid, 0, deep, STONE, { top: false });
  slope(mid, deep, mid + 0.8, high);
  stud(out, 'stone', F, a, b, mid, top, 0, high, STONE, { top: false });
  if (plinth) {
    stud(out, 'stone', F, a - 0.18, b + 0.18, low, 3.2, 0, deep + 0.22, WARM);
    if (detail === 3) stud(out, 'stone', F, a - 0.36, b + 0.36, low, 1, 0, deep + 0.45, WARM);
  }
  if (detail === 3) stud(out, 'trim', F, a - 0.12, b + 0.12, mid - 0.5, mid - 0.15, 0, deep + 0.14, PALE, { bottom: true });
  // The cap: a little roof along the buttress with a gable to the front.
  const [e, r] = [top, top + cap],
    x = detail === 3 ? 0.12 : 0;
  face(out, 'trim', [F.P(a - x, e, high + x), F.P(b + x, e, high + x), F.P(u, r, high + x)], out3(F), PALE);
  for (const [k, p] of [[-1, a - x], [1, b + x]]) face(out, 'trim', [F.P(p, e, 0), F.P(p, e, high + x), F.P(u, r, high + x), F.P(u, r, 0)], [F.along[0] * k, 0.6, F.along[1] * k], WARM);
  if (detail === 3) {
    face(out, 'trim', [F.P(a - x, e, 0), F.P(b + x, e, 0), F.P(b + x, e, high + x), F.P(a - x, e, high + x)], DOWN, SHADE);
    const [px, , pz] = F.P(u, 0, high);
    lathe(out, 'trim', [px, pz], [[r - 0.3, 0.1, 0.1], [r + 0.4, 0.22, 0.22], [r + 0.8, 0, 0]], 4, PALE);
  }
}

/** A parapet with a blind arcade over a corbelled cornice; its back closes the gutter behind it. */
function parapet(out, F, a, b, y, Y, detail, { back = 0.5, foot = y - 0.4, step = 1.2 } = {}) {
  if (!detail) return;
  flat(out, 'stone', F, a, b, y, Y, 0, STONE);
  quad4(out, 'trim', F.P(a, Y, 0), F.P(b, Y, 0), F.P(b, Y, -back), F.P(a, Y, -back), WARM);
  if (detail > 1) {
    quad4(out, 'stone', F.P(b, foot, -back), F.P(a, foot, -back), F.P(a, Y, -back), F.P(b, Y, -back), SHADE);
    for (const [u, k] of [[a, -1], [b, 1]]) face(out, 'stone', [F.P(u, y - 0.4, -back), F.P(u, y - 0.4, 0), F.P(u, Y, 0), F.P(u, Y, -back)], [F.along[0] * k, 0, F.along[1] * k], STONE);
  }
  if (detail === 1) return flat(out, 'trim', F, a, b, y - 0.35, y, 0.14, PALE);
  stud(out, 'trim', F, a, b, y - 0.3, y, 0, 0.38, PALE, { bottom: true });
  if (detail < 3) return;
  stud(out, 'trim', F, a, b, Y - 0.2, Y + 0.05, 0, 0.16, PALE, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / step)),
    w = (b - a) / n;
  for (const i of range(n)) {
    const u = a + (i + 0.5) * w;
    fan(out, 'trim', [[u - w * 0.32, y], [u + w * 0.32, y], [u + w * 0.32, Y - 0.55], [u, Y - 0.24], [u - w * 0.32, Y - 0.55]].map(([p, q]) => F.P(p, q, 0.05)), SHADE);
    flat(out, 'trim', F, u - w * 0.28, u + w * 0.28, y - 0.75, y - 0.3, 0.06, SHADE);
  }
}

/** A tall pinnacle: shaft with a gablet collar under an octagonal spirelet and a finial. */
function spirelet(out, [x, z], r, y, shaft, top, detail, { sides = 8, color = PALE } = {}) {
  if (!detail) return lathe(out, 'trim', [x, z], [[shaft, r, r], [top, 0, 0]], 4, color, { capTop: false, rotation: Math.PI / 4 });
  if (detail === 1) return lathe(out, 'trim', [x, z], [[y, r * 1.15, r * 1.15], [shaft, r * 1.15, r * 1.15], [top, 0, 0]], 4, color, { rotation: Math.PI / 4 });
  const n = pick(detail, 4, 4, sides === 8 ? 6 : 4, sides),
    k = n === 4 ? 1.15 : 1;
  const rings = [[y, r * k, r * k], [shaft, r * k, r * k]];
  if (detail === 3) rings.push([shaft + 0.12, r * 1.22 * k, r * 1.22 * k], [shaft + 0.4, r * 1.05 * k, r * 1.05 * k]);
  lathe(out, 'trim', [x, z], [...rings, [top - 0.4, 0.07, 0.07]], n, color, { capTop: detail < 3, rotation: Math.PI / n });
  if (detail === 3) lathe(out, 'trim', [x, z], [[top - 0.7, 0.07, 0.07], [top - 0.45, 0.28, 0.28], [top - 0.1, 0.24, 0.24], [top + 0.25, 0.03, 0.03]], 5, WARM);
}

/** An arched prop from a pier across the aisle roof to the wall above: from [x, z] to [X, Z]. */
function flyer(out, [x, z], [X, Z], y, Y, w, detail) {
  if (!detail) return;
  const n = pick(detail, 1, 1, 2, 4);
  const len = Math.hypot(X - x, Z - z),
    F = facade([x, z], [X - x, Z - z]);
  const high = (t) => mix(y, Y, t),
    low = (t) => high(t) - 0.75 - 2.4 * Math.pow(1 - t, 3);
  for (const i of range(n)) {
    const [a, b] = [i / n, (i + 1) / n],
      [p, q] = [a * len, b * len];
    for (const s of SIDES) face(out, 'stone', [F.P(p, low(a), (s * w) / 2), F.P(q, low(b), (s * w) / 2), F.P(q, high(b), (s * w) / 2), F.P(p, high(a), (s * w) / 2)], out3(F, s), STONE);
    face(out, 'trim', [F.P(p, high(a), w / 2), F.P(q, high(b), w / 2), F.P(q, high(b), -w / 2), F.P(p, high(a), -w / 2)], UP, WARM);
    face(out, 'trim', [F.P(p, low(a), w / 2), F.P(q, low(b), w / 2), F.P(q, low(b), -w / 2), F.P(p, low(a), -w / 2)], DOWN, SHADE);
  }
}

// ---------------------------------------------------------------------------------------- the long church

const slab = (out, color, ...points) => face(out, 'lead', points, UP, color);
const NAVE_BAYS = range(10).map((i) => -62.3 + i * 5.88);
const NAVE_PIERS = range(9).map((i) => -59.35 + i * 5.88);
const CHOIR_BAYS = [11.3, 17.4, 22.5, 38.4, 44.4, 50.2];

/** An aisle: outer wall, pairs of lancets, buttresses, parapet and lean-to roof, from x0 to x1. */
function aisle(out, s, x0, x1, bays, piers, detail, { roof = [x0, x1] } = {}) {
  const F = across(s * OUTER, s);
  const [a, b] = span(s * x0, s * x1);
  flat(out, 'stone', F, a, b, -1.2, detail ? AISLE : AISLE_TOP, 0, STONE);
  if (detail > 1) stud(out, 'stone', F, a, b, -1.2, 3.1, 0, 0.3, WARM);
  if (detail === 3) {
    stud(out, 'stone', F, a, b, -1.2, 0.9, 0, 0.55, WARM);
    stud(out, 'trim', F, a, b, 3.1, 3.35, 0, 0.42, PALE, { bottom: true });
  }
  parapet(out, F, a, b, AISLE, AISLE_TOP, detail);
  for (const x of bays) pairOf(out, F, s * x, detail);
  for (const x of piers) buttress(out, F, s * x, 1.9, 2.1, AISLE - 0.2, detail);
  const e = s * (OUTER - (detail ? 0.5 : 0)),
    y = detail ? AISLE - 0.4 : AISLE_TOP;
  slab(out, LEAD, [roof[0], y, e], [roof[1], y, e], [roof[1], LEAN, s * NAVE], [roof[0], LEAN, s * NAVE]);
}

/** The high walls and roof of nave and choir. */
function vessel(out, detail) {
  for (const s of SIDES) {
    const F = across(s * NAVE, s);
    const run = (x0, x1, bays) => {
      const [a, b] = span(s * x0, s * x1);
      flat(out, 'stone', F, a, b, 13, detail ? HIGH : HIGH_TOP, 0, STONE);
      parapet(out, F, a, b, HIGH, HIGH_TOP, detail);
      if (detail === 3) stud(out, 'trim', F, a, b, 19.45, 19.75, 0, 0.22, PALE, { bottom: true });
      for (const x of bays) triple(out, F, s * x, detail);
      if (detail > 1) for (const i of range(bays.length - 1)) {
        const u = (s * (bays[i] + bays[i + 1])) / 2;
        if (Math.abs(bays[i] - bays[i + 1]) < 8) stud(out, 'stone', F, u - 0.45, u + 0.45, LEAN - 0.5, HIGH, 0, 0.35, STONE, { top: false });
      }
    };
    // Each run ends behind the parapet of the transept it meets.
    run(-66, -5.58, NAVE_BAYS);
    run(7.18, 25.42, CHOIR_BAYS.slice(0, 3));
    run(34.81, 53.6, CHOIR_BAYS.slice(3));
    const e = s * (NAVE - (detail ? 0.5 : 0)),
      y = detail ? HIGH - 0.4 : HIGH_TOP;
    for (const [p, q] of [[-66, -5], [6.5, 53.2]]) slab(out, s < 0 ? LEAD : LEAD_DARK, [p, y, e], [q, y, e], [q, RIDGE, 0], [p, RIDGE, 0]);
  }
  if (detail === 3) for (const [p, q] of [[-66, -5], [6.5, 53.2]]) beam(out, 'lead', [p, RIDGE + 0.02, 0], [q, RIDGE + 0.02, 0], 0.24, 0.3, LEAD);
  // East gable over the low chapels.
  const E = along(53.6, 1);
  gable(out, E, 0, NAVE + 0.1, 13, 26.4, 36.9, detail);
  if (detail) {
    for (const [k, h, top] of [[-2.9, 0.55, 22.4], [-1.45, 0.6, 23.6], [0, 0.62, 24.4], [1.45, 0.6, 23.6], [2.9, 0.55, 22.4]]) lancet(out, E, k, h, 19, top, detail);
    for (const [k, h, top] of [[-3, 0.42, 29], [-1.5, 0.5, 31], [0, 0.55, 32.6], [1.5, 0.5, 31], [3, 0.42, 29]]) lancet(out, E, k, h, 26.9, top, detail);
  }
  for (const s of SIDES) {
    if (detail) buttress(out, across(s * NAVE, s), s * 52.7, 1.8, 1.9, 24.2, detail, { mid: 21, low: 14, plinth: false });
    spirelet(out, [52.6, s * 6.4], 1.15, 25.5, 30.4, 38.6, detail);
  }
}

/** A gabled end wall with its coping: walls y0..eave, gable to `apex`, centred on u. */
function gable(out, F, u, half, y0, eave, apex, detail, { cross = true, color = STONE } = {}) {
  if (eave > y0) flat(out, 'stone', F, u - half, u + half, y0, eave, 0, color);
  face(out, 'stone', [F.P(u - half, eave, 0), F.P(u + half, eave, 0), F.P(u, apex, 0)], out3(F), color);
  if (!detail) return;
  const w = 0.42;
  for (const k of [-1, 1]) {
    const q = [[half + 0.15, eave - 0.1], [half + 0.15, eave + w], [0, apex + w], [0, apex - 0.12]];
    face(out, 'trim', q.map(([p, y]) => F.P(u + k * p, y, 0.28)), out3(F), PALE);
    face(out, 'trim', [F.P(u + k * q[1][0], q[1][1], 0.28), F.P(u, q[2][1], 0.28), F.P(u, q[2][1], -0.5), F.P(u + k * q[1][0], q[1][1], -0.5)], [F.along[0] * k, 0.7, F.along[1] * k], WARM);
    if (detail > 1) {
      face(out, 'trim', [F.P(u + k * q[0][0], q[0][1], 0.28), F.P(u, q[3][1], 0.28), F.P(u, q[3][1], 0), F.P(u + k * q[0][0], q[0][1], 0)], DOWN, SHADE);
      face(out, 'trim', [F.P(u + k * half, eave - 1.9, -0.5), F.P(u + k * q[1][0], q[1][1], -0.5), F.P(u, q[2][1], -0.5), F.P(u, apex - 2.8, -0.5)], out3(F, -1), SHADE);
    }
  }
  if (cross && detail === 3) {
    const [x, , z] = F.P(u, 0, -0.1);
    lathe(out, 'trim', [x, z], [[apex + 0.2, 0.2, 0.2], [apex + 1, 0.13, 0.13], [apex + 1.2, 0.3, 0.3], [apex + 1.5, 0.3, 0.3], [apex + 1.8, 0.05, 0.05]], 5, WARM);
  }
}

/** One arm of a transept: P holds its west wall, the wall over its eastern aisle, that aisle's wall and its end. */
const GREAT = { west: -6.1, inner: 7.7, east: 14.8, end: 32.93, bays: [-29.3, -22.8, -16.6], piers: [-25.8, -19.7], turret: 2.5, tip: 38.8 };
const LESSER = { west: 24.9, inner: 35.3, east: 42.33, end: 23.44, bays: [-20.6, -15.8], piers: [-18.2], turret: 0, tip: 36.6 };
function arm(out, s, P, detail) {
  const { west, inner, east, end } = P;
  const great = P === GREAT,
    mid = (west + inner) / 2,
    half = (inner - west) / 2,
    z = s * end;
  const W = along(west, -1),
    E = along(east, 1),
    I = along(inner, 1),
    N = across(z, s);
  // u of a point z on a wall that looks east (t = 1) or west (t = -1).
  const uw = (v) => v * -s,
    ue = (v) => v * s;
  const put = (F, u, from, to, y, Y, color = STONE) => {
    const [a, b] = span(u(from), u(to));
    flat(out, 'stone', F, a, b, y, Y, 0, color);
    return [a, b];
  };
  const TOP = detail ? HIGH : HIGH_TOP;
  // West wall: three storeys.
  const [wa, wb] = put(W, uw, -end, -NAVE, -1.2, TOP);
  parapet(out, W, wa, wb, HIGH, HIGH_TOP, detail);
  if (detail) {
    const [p, q] = span(uw(-end), uw(-OUTER));
    if (detail > 1) stud(out, 'stone', W, p, q, -1.2, 3.1, 0, 0.3, WARM);
    if (detail === 3) for (const y of [12.9, 18.3]) stud(out, 'trim', W, p, q, y, y + 0.26, 0, 0.2, PALE, { bottom: true });
  }
  for (const v of P.bays) {
    const u = uw(v + (great && v < -28 ? 1.2 : 0)),
      narrow = great && v < -28 ? 0.86 : 1;
    pairOf(out, W, u, detail, 3.7, 11.7, 0.7 * narrow, 1.1 * narrow);
    if (detail > 1) for (const k of [-1.15, 1.15]) twin(out, W, u + k * narrow, detail, 14, 17.6, 0.8 * narrow);
    if (detail === 1) twin(out, W, u, detail, 14, 17.6, 1.9);
    triple(out, W, u, detail, 18.8, 24.8, 1.42 * narrow);
  }
  for (const v of P.piers) buttress(out, W, uw(v), 2, 2.1, 26, detail, { mid: 13, high: 1.35, cap: 2.4 });
  // East aisle with its lean-to, and the high wall over it.
  const [ea, eb] = put(E, ue, -end, -OUTER, -1.2, detail ? AISLE : AISLE_TOP);
  parapet(out, E, ea, eb, AISLE, AISLE_TOP, detail);
  if (detail > 1) stud(out, 'stone', E, ea, eb, -1.2, 3.1, 0, 0.3, WARM);
  for (const v of P.bays) pairOf(out, E, ue(v + (great && v < -28 ? 0.6 : 0)), detail);
  for (const v of P.piers) buttress(out, E, ue(v), 1.9, 2.1, AISLE - 0.2, detail);
  const [ia, ib] = put(I, ue, -end, -NAVE, 13, TOP);
  parapet(out, I, ia, ib, HIGH, HIGH_TOP, detail);
  for (const v of P.bays) triple(out, I, ue(v), detail, 19.9, 24.9);
  {
    const o = detail ? 0.5 : 0,
      y = detail ? AISLE - 0.4 : AISLE_TOP,
      zi = s * (end - (detail > 1 ? 0.3 : 0)),
      zo = s * NAVE;
    slab(out, LEAD, [east - o, y, zi], [east - o, y, zo], [inner, LEAN, zo], [inner, LEAN, zi]);
    const Y = detail ? HIGH - 0.4 : HIGH_TOP;
    for (const [x, c] of [[west + o, LEAD], [inner - o, LEAD_DARK]]) slab(out, c, [x, Y, zi], [x, Y, 0], [mid, RIDGE - 0.02, 0], [mid, RIDGE - 0.02, zi]);
    if (detail === 3) beam(out, 'lead', [mid, RIDGE, zi], [mid, RIDGE, s * 5], 0.24, 0.3, LEAD);
  }
  // The end wall: tall lancets, a storey of twins, a wide group, and lights in the gable.
  const u = (x) => s * x;
  gable(out, N, u(mid), half + 0.1, -1.2, HIGH - 0.6, RIDGE + 0.7, detail);
  {
    // Half gable of the aisle.
    const pts = [[inner, -1.2], [east, -1.2], [east, AISLE_TOP], [inner, LEAN + 0.6]];
    face(out, 'stone', pts.map(([x, y]) => N.P(u(x), y, 0)), out3(N), STONE);
    if (detail) {
      const q = [[east + 0.1, AISLE_TOP], [east + 0.1, AISLE_TOP + 0.45], [inner, LEAN + 1.05], [inner, LEAN + 0.6]];
      face(out, 'trim', q.map(([x, y]) => N.P(u(x), y, 0.24)), out3(N), PALE);
      face(out, 'trim', [q[1], q[2]].flatMap(([x, y], i) => (i ? [N.P(u(x), y, 0.24), N.P(u(x), y, -0.5)] : [N.P(u(x), y, -0.5), N.P(u(x), y, 0.24)])), UP, WARM);
      if (detail > 1) face(out, 'trim', q.slice(1, 3).flatMap(([x, y], i) => (i ? [N.P(u(x), y, -0.5), N.P(u(x), y - 2.2, -0.5)] : [N.P(u(x), y - 2.2, -0.5), N.P(u(x), y, -0.5)])), out3(N, -1), SHADE);
      face(out, 'trim', [[0.24, -0.4], [0.24, 0.45], [-0.5, 0.45], [-0.5, -0.4]].map(([d, y]) => N.P(u(east + 0.1), AISLE_TOP + y, d)), [1, 0, 0], PALE);
      const a = (inner + east) / 2 + 0.3;
      if (great) lancet(out, N, u(a), 0.75, 3.7, 10.8, detail);
      else pairOf(out, N, u(a), detail, 3.7, 10.8, 0.6, 0.85);
      lancet(out, N, u(inner + 2.4), 0.4, 14.6, 16.9, detail, { wide: 0.2 });
    }
  }
  if (detail) {
    const [a, b] = span(u(west), u(east));
    if (detail > 1) stud(out, 'stone', N, a, b, -1.2, 3.1, 0, 0.3, WARM);
    const [p, q] = span(u(west), u(inner));
    if (detail > 1) for (const y of [12.9, 17.9, HIGH - 0.75]) stud(out, 'trim', N, p, q, y, y + 0.28, 0, 0.24, PALE, { bottom: true });
    const c = great ? mid + 1.35 : mid;
    const g = great ? 3 : 2.6;
    for (const k of [-1, 0, 1]) {
      lancet(out, N, u(c + k * g), great ? 0.95 : 0.8, 3.7, k || !great ? 11.6 : 12, detail);
      twin(out, N, u(c + k * g), detail, 14, 17.4, great ? 1.05 : 0.9);
      if (k && detail > 1) buttress(out, N, u(c + (k * g) / 2), 0.75, 0.85, 12.6, detail, { mid: 8.9, plinth: false, cap: 1.2 });
    }
    for (const [k, h, top] of great ? [[-0.95, 0.75, 22.6], [0.95, 0.75, 22.6], [-2.75, 0.62, 22], [2.75, 0.62, 22]] : [[-0.65, 0.5, 22.4], [0.65, 0.5, 22.4], [-1.95, 0.45, 21.6], [1.95, 0.45, 21.6]]) lancet(out, N, u(c + k), h, 18.4, top, detail, { wide: 0.2 });
    shafts(out, N, (great ? [-3.6, -1.85, 0, 1.85, 3.6] : [-2.55, -1.3, 0, 1.3, 2.55]).map((k) => u(c + k)), 18.4, 21, detail);
    if (detail > 1) {
      foil(out, N, u(c), 23.6, 0.6, 0.2, GLASS[0]);
      ring(out, N, u(c), 23.6, 0.6, 0.86, 0.24, PALE);
    }
    if (great) {
      for (const k of [-2.35, -0.85, 0.85, 2.35]) lancet(out, N, u(mid + k), 0.52, HIGH, 29.3, detail, { wide: 0.2 });
      foil(out, N, u(mid), 32, 0.95, 0.2, GLASS[0]);
      if (detail > 1) ring(out, N, u(mid), 32, 0.95, 1.35, 0.24, PALE);
    } else for (const [k, top] of [[-1.6, 30.3], [0, 32], [1.6, 30.3]]) lancet(out, N, u(mid + k), 0.55, HIGH, top, detail, { wide: 0.2 });
  }
  // Corners.
  if (great) {
    const [cx, cz] = [west + 1.5, s * (end - 1.4)];
    const n = pick(detail, 6, 8, 8, 8),
      t = Math.PI / 8;
    lathe(out, 'stone', [cx, cz], [[-1.2, 2.75, 2.75], [26.4, 2.65, 2.65]], n, STONE, { rotation: t });
    if (detail > 1) for (const y of [3.1, 12.9, 18.3, 26.2]) lathe(out, 'trim', [cx, cz], [[y, 2.6, 2.6], [y, 2.9, 2.9], [y + 0.3, 2.85, 2.85], [y + 0.3, 2.6, 2.6]], n, PALE, { rotation: t, capTop: false });
    lathe(out, 'trim', [cx, cz], [[26.4, 1.85, 1.85], [P.tip - 0.6, 0.12, 0.12]], n, SPIRE, { rotation: t });
    if (detail > 1) for (const k of range(4)) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      pinnacle(out, 'trim', [cx + 2 * Math.cos(a), cz + 2 * Math.sin(a)], 0.6, 26.4, 27.2, 29.4, WARM, { wide: 1 });
    }
    if (detail === 3) lathe(out, 'trim', [cx, cz], [[P.tip - 0.8, 0.1, 0.1], [P.tip - 0.45, 0.34, 0.34], [P.tip, 0.28, 0.28], [P.tip + 0.4, 0.04, 0.04]], 5, WARM);
  } else {
    buttress(out, N, u(west + 1.1), 2.2, 1.7, 23.4, detail, { mid: 13, high: 1.2 });
    buttress(out, W, uw(-end + 1.1), 2.2, 1.7, 23.4, detail, { mid: 13, high: 1.2 });
    spirelet(out, [west + 1.1, s * (end - 1.1)], 1.1, 25.5, 29.6, P.tip, detail);
  }
  buttress(out, N, u(inner), 2.2, 1.8, great ? 23 : 22.6, detail, { mid: 13, high: 1.25 });
  spirelet(out, [inner - 0.6, s * (end - 1)], 0.95, 25.5, 30.3, P.tip - 1, detail);
  buttress(out, N, u(east - 1), 1.9, 1.9, AISLE - 0.2, detail);
  buttress(out, E, ue(-end + 1), 1.9, 1.9, AISLE - 0.2, detail);
  if (detail) spirelet(out, [east - 1.2, s * (end - 1.2)], 0.8, 13.4, 17.6, 23.6, detail);
}

/** The low chapels east of the choir. */
function east(out, detail) {
  const X = 65.1,
    END = 75.2,
    Z = 7;
  for (const s of SIDES) {
    // Gabled chapels that end the aisles.
    const E = along(X, 1),
      m = (Z + OUTER) / 2,
      h = (OUTER - Z) / 2;
    const u = -s * m;
    gable(out, E, u, h, -1.2, AISLE_TOP - 0.3, 19.6, detail);
    const e = OUTER - (detail ? 0.5 : 0),
      y = detail ? AISLE - 0.4 : AISLE_TOP;
    slab(out, LEAD, [53.6, y, s * e], [X - 0.02, y, s * e], [X - 0.02, 19, s * m], [53.6, 19, s * m]);
    slab(out, LEAD_DARK, [53.6, y, s * Z], [X - 0.02, y, s * Z], [X - 0.02, 19, s * m], [53.6, 19, s * m]);
    face(out, 'stone', [[53.6, y, s * Z], [53.6, y, s * e], [53.6, 19, s * m]], [-1, 0, 0], STONE);
    face(out, 'stone', [[53.65, y, s * NAVE], [53.65, y, s * e], [53.65, LEAN, s * NAVE]], [1, 0, 0], STONE);
    if (detail) {
      if (detail > 1) stud(out, 'stone', E, u - h, u + h, -1.2, 3.1, 0, 0.3, WARM);
      for (const [k, top] of [[-1.5, 10.6], [0, 11.6], [1.5, 10.6]]) lancet(out, E, u + k, 0.55, 3.7, top, detail);
      buttress(out, E, -s * (OUTER - 0.9), 1.8, 1.9, AISLE - 0.2, detail);
      lancet(out, E, u, 0.45, 14.4, 17.2, detail, { wide: 0.2 });
    }
    if (detail) spirelet(out, [X - 0.9, s * (OUTER - 0.9)], 0.62, 13.4, 16.6, 20.6, detail);
    // Trinity Chapel, sides.
    const F = across(s * Z, s);
    const [a, b] = span(s * X, s * END);
    flat(out, 'stone', F, a, b, -1.2, detail ? AISLE : AISLE_TOP, 0, STONE);
    parapet(out, F, a, b, AISLE, AISLE_TOP, detail);
    if (detail > 1) stud(out, 'stone', F, a, b, -1.2, 3.1, 0, 0.3, WARM);
    for (const x of [67.7, 72.1]) pairOf(out, F, s * x, detail);
    for (const x of [69.9, 74.4]) buttress(out, F, s * x, 1.6, 1.6, AISLE - 0.2, detail);
    const o = detail ? 0.5 : 0;
    // Valley between this roof and the chapel beside it.
    if (detail) slab(out, LEAD_DARK, [53.6, y, s * 6.45], [X + 0.02, y, s * 6.45], [X + 0.02, y, s * 7.05], [53.6, y, s * 7.05]);
    slab(out, s < 0 ? LEAD : LEAD_DARK, [55.5, y, s * (Z - o)], [END - 0.02, y, s * (Z - o)], [END - 0.02, 19.8, 0], [58.4, 19.8, 0]);
  }
  const E = along(END, 1),
    y = detail ? AISLE - 0.4 : AISLE_TOP;
  face(out, 'lead', [[55.5, y, -Z], [55.5, y, Z], [58.4, 19.8, 0]], [-1, 1, 0], LEAD);
  slab(out, LEAD_DARK, [53.6, y, -Z], [53.6, y, Z], [55.5, y, Z], [55.5, y, -Z]);
  flat(out, 'stone', E, -Z, Z, -1.2, AISLE_TOP - 0.3, 0, STONE);
  gable(out, E, 0, 4.2, AISLE_TOP - 0.3, AISLE_TOP - 0.3, 21, detail);
  for (const s of SIDES) {
    gable(out, E, s * 5.6, 1.4, AISLE_TOP - 0.3, AISLE_TOP - 0.3, 17.2, detail, { cross: false });
    buttress(out, E, s * 6.2, 1.6, 1.7, AISLE - 0.2, detail);
    buttress(out, E, s * 3, 1.3, 1.6, AISLE - 0.2, detail);
    if (detail) spirelet(out, [END - 0.6, s * 3.9], 0.5, 13.6, 17, 20.8, detail);
    if (detail) lancet(out, E, s * 4.6, 0.55, 3.7, 10.3, detail);
  }
  if (detail) {
    if (detail > 1) stud(out, 'stone', E, -Z, Z, -1.2, 3.1, 0, 0.3, WARM);
    for (const [k, top] of [[-1.4, 10.6], [0, 11.4], [1.4, 10.6]]) lancet(out, E, k, 0.52, 3.7, top, detail);
    for (const [k, top] of [[-1.25, 16.7], [0, 17.8], [1.25, 16.7]]) lancet(out, E, k, 0.42, 14.2, top, detail, { wide: 0.2 });
  }
}

/** North porch: a two-storey gabled box with a deep doorway. */
function porch(out, detail) {
  const [x0, x1, z] = [-42.4, -34.7, -25.7],
    m = (x0 + x1) / 2;
  const N = across(z, -1);
  for (const [x, t] of [[x0, -1], [x1, 1]]) {
    const F = along(x, t),
      [a, b] = span(-t * z, t * OUTER);
    flat(out, 'stone', F, a, b, -1.2, detail ? AISLE : AISLE_TOP, 0, STONE);
    parapet(out, F, a, b, AISLE, AISLE_TOP, detail);
    if (detail > 1) stud(out, 'stone', F, a, b, -1.2, 3.1, 0, 0.3, WARM);
    buttress(out, F, t * 24.6, 1.8, 1.7, AISLE - 0.4, detail);
    buttress(out, F, t * 19.2, 1.6, 1.7, AISLE - 0.4, detail);
    buttress(out, N, -(x - t * 0.9), 1.8, 1.7, AISLE - 0.4, detail);
    if (detail) spirelet(out, [x - t * 0.6, z + 0.7], 0.62, 13.4, 17.8, 21.6, detail);
    const o = detail ? 0.5 : 0;
    slab(out, t < 0 ? LEAD : LEAD_DARK, [x - t * o, detail ? AISLE - 0.4 : AISLE_TOP, z + 0.2], [x - t * o, detail ? AISLE - 0.4 : AISLE_TOP, -9], [m, 19.6, -7.2], [m, 19.6, z + 0.2]);
  }
  gable(out, N, -m, (x1 - x0) / 2, -1.2, AISLE_TOP, 20.4, detail);
  const steps = pick(detail, 1, 1, 2, 4);
  pane(out, 'glass', N, arch(-m, 1.95, -0.05, 4.6, 3.5, steps), 0.13, VOID);
  if (detail < 2) return;
  const [a, b] = [2.7, 2].map((h) => arch(-m, h, -1.2, 4.6, h * 1.75, steps));
  reveal(out, 'trim', N, a, b, 0.42, 0.42, PALE);
  reveal(out, 'trim', N, b, b, 0.42, 0.1, SHADE);
  reveal(out, 'trim', N, a, a, 0, 0.42, STONE);
  for (const k of [-1.35, 1.35]) twin(out, N, -m + k, detail, 10, 13.2, 1.15);
  stud(out, 'trim', N, -x1 + 0.9, -x0 - 0.9, 9.4, 9.7, 0, 0.3, PALE, { bottom: true });
  for (const k of [-1, 0, 1]) niche(out, N, -m + k * 0.9, 0.36, 15, 16.8, detail, { statue: false });
}

// ------------------------------------------------------------------------------------------ the west front

const FX = -68.8;
function westFront(out, detail) {
  const W = along(FX, -1);
  const back = -65.7;
  const [H, C] = [30.3, 4.9];
  // The screen: a wall three metres thick with a flat top; the nave gable stands in its middle.
  flat(out, 'stone', W, -12.3, 12.3, -1.2, H, 0, STONE);
  const B = along(back, 1);
  flat(out, 'stone', B, -17.1, 17.1, 13, H, 0, WARM);
  face(out, 'trim', [[FX, H, -12.3], [FX, H, 12.3], [back, H, 12.3], [back, H, -12.3]], UP, WARM);
  // Gable and its return to the roof.
  face(out, 'stone', [W.P(-C, H - 1.2, 0.18), W.P(C, H - 1.2, 0.18), W.P(C, H, 0.18), W.P(0, 38.8, 0.18), W.P(-C, H, 0.18)], out3(W), STONE);
  face(out, 'stone', [B.P(-C, H, -0.9), B.P(C, H, -0.9), B.P(0, 38.8, -0.9)], out3(B), WARM);
  for (const k of SIDES) {
    const p = [W.P(k * C, H, 0.18), W.P(0, 38.8, 0.18), [back - 0.9, 38.8, 0], [back - 0.9, H, k * C]];
    face(out, 'trim', p, [0, 0.6, k], WARM);
    if (detail > 1) {
      face(out, 'trim', [[k * C, H - 0.4], [k * (C + 0.1), H + 0.35], [0, 39.3], [0, 38.3]].map(([u, y]) => W.P(u, y, 0.42)), out3(W), PALE);
      face(out, 'trim', [W.P(k * (C + 0.1), H + 0.35, 0.42), W.P(0, 39.3, 0.42), W.P(0, 39.3, -0.2), W.P(k * (C + 0.1), H + 0.35, -0.2)], [0, 0.6, k], WARM);
    }
  }
  // Corner turrets.
  for (const s of SIDES) {
    const z = s * 14.65,
      [x0, x1] = [-70.4, back],
      [z0, z1] = [z - 2.45, z + 2.45];
    block(out, 'stone', x0, z0, x1, z1, -1.2, 33, STONE);
    if (detail) block(out, 'trim', x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3, 32.3, 33.2, PALE, { bottom: true });
    const c = [(x0 + x1) / 2, z];
    lathe(out, 'trim', c, [[33.1, 2.05, 2.05], [42.2, 0.14, 0.14]], pick(detail, 5, 6, 8, 8), SPIRE, { rotation: Math.PI / 8 });
    if (detail > 1) for (const a of SIDES) for (const b of SIDES) spirelet(out, [c[0] + a * 1.85, z + b * 1.95], 0.4, 33.1, 33.8, 36.7, detail === 3 ? 2 : 1, { sides: 4 });
    if (detail === 3) lathe(out, 'trim', c, [[41.9, 0.12, 0.12], [42.3, 0.36, 0.36], [42.8, 0.3, 0.3], [43.2, 0.04, 0.04]], 5, WARM);
    if (!detail) continue;
    if (detail > 1) for (const [o, y] of [[0.35, 3.5], [0.7, 1]].slice(0, detail - 1)) block(out, 'stone', x0 - o, z0 - o, x1 + o, z1 + o, -1.2, y, WARM);
    const walls = [[facade([x0, 0], [0, 1]), z, 2.45], [across(s * 17.1, s), s * c[0], (x1 - x0) / 2]];
    for (const [F, u, h] of walls) {
      if (detail === 1) {
        for (const [y, Y] of [[4.2, 8.2], [9.6, 13.2], [14.6, 19], [22.8, 27.6], [29, 32]]) flat(out, 'trim', F, u - h * 0.8, u + h * 0.8, y, Y, 0.12, SHADE);
        continue;
      }
      for (const y of [9.1, 13.9, 19.7, 22.2, 28.3]) stud(out, 'trim', F, u - h - 0.14, u + h + 0.14, y - 0.15, y + 0.15, 0, 0.26, PALE, { bottom: true });
      const q = h / 4;
      for (const k of [-3, -1, 1, 3]) {
        niche(out, F, u + k * q, q * 0.78, 4.1, 7.3, detail, { gable: true });
        niche(out, F, u + k * q, q * 0.78, 9.7, 13, detail);
        niche(out, F, u + k * q, q * 0.78, 14.5, 17.9, detail);
        if (detail === 3 && k % 4 === 1) for (const m of [0]) foil(out, F, u + (k - 1 + (k > 0 ? 1 : 1)) * q + m, 18.5, 0.34, 0.09, SHADE, 'trim', 6);
      }
      lattice(out, F, u - h, u + h, 19.9, 22, 4, detail);
      for (const k of [-1, 1]) niche(out, F, u + k * h * 0.42, h * 0.3, 22.7, 25.8, detail);
      if (detail === 3) {
        const [a, b] = [h * 0.86, h * 0.76].map((v) => arch(u, v, 22.6, 24.4, v * 1.55, 3));
        reveal(out, 'trim', F, a, b, 0.3, 0.3, PALE);
        reveal(out, 'trim', F, a, a, 0, 0.3, STONE);
        foil(out, F, u, 26.5, 0.5, 0.09, SHADE, 'trim');
        ring(out, F, u, 26.5, 0.5, 0.68, 0.16, PALE);
      }
      for (const k of [-1, 0, 1]) niche(out, F, u + k * h * 0.6, h * 0.24, 29, 31.8, detail, { statue: !k });
    }
  }
  if (!detail) {
    for (const [u, h, y, Y] of [[0, 3.6, 14.2, 23.6], [-8.8, 1.8, 14.3, 18], [8.8, 1.8, 14.3, 18], [-8.8, 1.4, 6.8, 11], [8.8, 1.4, 6.8, 11]]) flat(out, 'glass', W, u - h, u + h, y, Y, 0.2, GLASS[1]);
    return flat(out, 'glass', W, -1.9, 1.9, 0, 5.6, 0.2, VOID);
  }
  // Buttresses between nave and aisles.
  for (const s of SIDES) {
    const u = s * 5.75;
    const stages = detail === 1 ? [[-1.2, 9.1, 0.9, 2.7], [9.1, 28.4, 0.72, 1.3]] : [[-1.2, 3.6, 0.98, 3], [3.6, 9.1, 0.86, 2.6], [9.1, 14.4, 0.8, 1.9], [14.4, 21.4, 0.72, 1.3], [21.4, 28.4, 0.66, 0.95]];
    for (const [i, [y, Y, w, d]] of stages.entries()) {
      const next = stages[i + 1];
      stud(out, 'stone', W, u - w, u + w, y, Y, 0, d, i ? STONE : WARM, { top: !next || detail === 1 });
      if (next && detail > 1) {
        quad4(out, 'trim', W.P(u - w, Y, d), W.P(u + w, Y, d), W.P(u + next[2], Y + 0.6, next[3]), W.P(u - next[2], Y + 0.6, next[3]), WARM);
        for (const k of SIDES) face(out, 'trim', [W.P(u + k * w, Y, d), W.P(u + k * w, Y, 0), W.P(u + k * next[2], Y + 0.6, 0), W.P(u + k * next[2], Y + 0.6, next[3])], [0, 0.5, k], WARM);
      }
    }
    const [x, , z] = W.P(u, 0, 0.5);
    pinnacle(out, 'trim', [x, z], 0.8, 28.4, 29.6, 31.3, PALE, { wide: 1 });
    if (detail > 1) for (const [y, Y, d] of [[4.4, 7.6, 2.6], [10, 13.4, 1.9], [15.4, 18.8, 1.3], [22.3, 25.6, 0.95]]) niche(out, W, u, 0.46, y, Y, detail, { d });
  }
  // Great west window.
  for (const [k, h, top] of [[0, 1.12, 25], [-2.72, 0.8, 23], [2.72, 0.8, 23]]) lancet(out, W, k, h, 14.3, top, detail, { wide: 0.42 });
  shafts(out, W, [-3.9, -1.55, 1.55, 3.9], 14.3, 21.6, detail, 0.3);
  const courses = [13.8, 27.4];
  if (detail > 1) for (const y of courses) stud(out, 'trim', W, -12.2, 12.2, y - 0.15, y + 0.15, 0, 0.36, PALE, { bottom: true });
  // Gable lights and the figure in the mandorla.
  for (const k of [-2.35, -0.9, 0.9, 2.35]) lancet(out, W, k, 0.42, 27.8, 31.7, detail, { wide: 0.2, d: 0.18 });
  if (detail > 1) {
    for (const k of [-1.65, 1.65]) {
      foil(out, W, k, 32.7, 0.45, 0.4, GLASS[0]);
      ring(out, W, k, 32.7, 0.45, 0.8, 0.44, PALE);
    }
    foil(out, W, 0, 34.7, 0.75, 0.3, SHADE, 'trim');
    ring(out, W, 0, 34.7, 0.75, 1.1, 0.36, PALE);
    if (detail === 3) flat(out, 'trim', W, -0.3, 0.3, 34.1, 35.3, 0.4, PALE);
    // Row of figures over the door.
    for (const i of range(11)) if (Math.abs(i - 5) > -1) niche(out, W, -4.2 + i * 0.84, 0.34, 9.6, 12.7, detail);
    lattice(out, W, -4.9, -1.7, 25.3, 27.2, 3, detail);
    lattice(out, W, 1.7, 4.9, 25.3, 27.2, 3, detail);
  }
  // The aisle ends.
  for (const s of SIDES) {
    const u = s * 9.4;
    for (const k of [-1.1, 1.1]) twin(out, W, u + k, detail, 14.3, 18.8, 1.05);
    for (const k of [-0.82, 0.82]) lancet(out, W, u + k, 0.62, 6.2, 11.2, detail, { wide: 0.18 });
    pane(out, 'door', W, arch(u, 0.62, -0.05, 1.9, 1.1, detail === 1 ? 1 : 2), 0.4, DOOR);
    if (detail < 2) continue;
    foil(out, W, u, 11.7, 0.45, 0.2, GLASS[0]);
    lattice(out, W, u - 2.7, u + 2.7, 19.5, 21.4, 5, detail);
    for (const y of [19.35, 21.55]) stud(out, 'trim', W, u - 2.8, u + 2.8, y - 0.12, y + 0.12, 0, 0.26, PALE, { bottom: true });
    for (const k of [-1.4, 1.4]) {
      for (const m of [-0.62, 0.62]) niche(out, W, u + k + m, 0.48, 21.9, 24.8, detail, { statue: k * s < 0 });
      if (detail === 3) {
        const [a, b] = [1.33, 1.2].map((v) => arch(u + k, v, 21.8, 24, v * 1.75, 3));
        reveal(out, 'trim', W, a, b, 0.3, 0.3, PALE);
        reveal(out, 'trim', W, a, a, 0, 0.3, STONE);
        foil(out, W, u + k, 25.4, 0.4, 0.09, SHADE, 'trim', 6);
      }
    }
    for (const i of range(6)) niche(out, W, u - 2.4 + i * 0.96, 0.38, 27.9, 29.5, detail, { statue: false });
    gablet(out, W, u, 1.35, 0.7, 3.1, 5.4, detail);
    for (const k of SIDES) gablet(out, W, u + k * 2.1, 0.75, 0.5, 2.7, 4.4, detail, true);
  }
  // The three porches of the main door.
  pane(out, 'door', W, arch(0, 1.5, -0.05, 3.4, 2.2, detail === 1 ? 1 : 3), 0.35, detail === 1 ? VOID : DOOR);
  if (detail < 2) return;
  if (detail === 3) {
    stud(out, 'trim', W, -0.14, 0.14, -0.1, 3.6, 0.3, 0.55, PALE);
    pane(out, 'trim', W, arch(0, 1.5, 3.4, 3.42, 2.15, 3), 0.42, SHADE);
  }
  gablet(out, W, 0, 2.3, 1.7, 6.6, 10.2, detail);
  for (const s of SIDES) gablet(out, W, s * 3.55, 1.2, 1.6, 5.2, 8.2, detail, true);
}
/** A gabled porch bay: arch of half width `h`, standing `d` out of the wall, its apex at `top`. */
function gablet(out, F, u, h, d, spring, top, detail, blind = false) {
  const n = detail === 3 ? 3 : 2,
    base = spring - h * 0.35;
  const hole = arch(u, h * 0.8, -1.2, base, h * 1.15, n);
  const dir = out3(F);
  // Front with the arch cut out: a strip on each side of the opening, then the spandrels up to the gable.
  const roofAt = (v) => mix(spring, top, 1 - Math.abs(v - u) / h);
  const curve = hole.slice(1, -1);
  for (const k of [-1, 1]) {
    const [a, b] = span(u + k * h, u + k * h * 0.8);
    face(out, 'stone', [[a, -1.2], [b, -1.2], [b, roofAt(b)], [a, roofAt(a)]].map(([p, y]) => F.P(p, y, d)), dir, STONE);
  }
  for (let i = 0; i + 1 < curve.length; i++) {
    const [a, y] = curve[i],
      [b, Y] = curve[i + 1];
    if (b - a > 1e-4) face(out, 'stone', [[a, y], [b, Y], [b, roofAt(b)], [a, roofAt(a)]].map(([p, q]) => F.P(p, q, d)), dir, STONE);
  }
  reveal(out, 'trim', F, hole, hole, d, 0, SHADE);
  if (blind) pane(out, 'stone', F, hole, 0.06, WARM);
  for (const k of [-1, 1]) {
    quad4(out, 'stone', ...(k < 0 ? [F.P(u - h, -1.2, 0), F.P(u - h, -1.2, d), F.P(u - h, spring, d), F.P(u - h, spring, 0)] : [F.P(u + h, -1.2, d), F.P(u + h, -1.2, 0), F.P(u + h, spring, 0), F.P(u + h, spring, d)]), STONE);
    face(out, 'trim', [F.P(u + k * h, spring, d), F.P(u, top, d), F.P(u, top, 0), F.P(u + k * h, spring, 0)], [F.along[0] * k, 0.6, F.along[1] * k], WARM);
    if (detail === 3) {
      face(out, 'trim', [[u + k * h, spring - 0.1], [u + k * (h + 0.06), spring + 0.28], [u, top + 0.3], [u, top - 0.15]].map(([p, y]) => F.P(p, y, d + 0.14)), dir, PALE);
      face(out, 'trim', [F.P(u + k * (h + 0.06), spring + 0.28, d + 0.14), F.P(u, top + 0.3, d + 0.14), F.P(u, top + 0.3, d - 0.2), F.P(u + k * (h + 0.06), spring + 0.28, d - 0.2)], [F.along[0] * k, 0.6, F.along[1] * k], PALE);
    }
  }
}

// ------------------------------------------------------------------------------------------ tower and spire

const TX = 0.7;
const faces4 = (r) => [facade([TX - r, r], [1, 0]), facade([TX + r, r], [0, -1]), facade([TX + r, -r], [-1, 0]), facade([TX - r, -r], [0, 1])];
function tower(out, detail) {
  const square = (r) => [[TX - r, r], [TX + r, r], [TX + r, -r], [TX - r, -r]];
  const stages = [[24, 38.9, 6.55], [38.9, 54.4, 6.6], [54.4, 66.2, 6.45]];
  for (const [y, Y, r] of stages) sweep(out, 'stone', square(r), [[0, y], [0, Y]], STONE);
  slab(out, LEAD_DARK, [TX - 6.9, 65.7, -6.9], [TX + 6.9, 65.7, -6.9], [TX + 6.9, 65.7, 6.9], [TX - 6.9, 65.7, 6.9]);
  // Clasping corner turrets.
  for (const a of SIDES) for (const b of SIDES) for (const [y, Y, r] of detail > 1 ? stages : [[24, 66.2, 6.5]]) {
    const w = 1.2,
      o = r + 0.45;
    const [x0, x1] = span(TX + a * o, TX + a * (o - 2 * w)),
      [z0, z1] = span(b * o, b * (o - 2 * w));
    block(out, 'stone', x0, z0, x1, z1, y, Y, STONE);
  }
  // Crested bands.
  const band = (y, Y, r) => {
    if (!detail) return;
    sweep(out, 'trim', square(r), detail === 1 ? [[0, y], [0.35, y], [0.35, Y], [-0.7, Y]] : [[-0.1, y - 0.5], [0.35, y - 0.1], [0.35, y + 0.25], [0.14, y + 0.35], [0.14, Y], [-0.62, Y], [-0.62, y + 0.2]], detail === 1 ? WARM : PALE);
    if (detail < 2) return;
    for (const F of faces4(r)) {
      lattice(out, F, 0.1, 2 * r - 0.1, y + 0.4, Y - 0.1, 14, detail, 0.14, SHADE);
      if (detail === 3) for (const i of range(13)) {
        const [x, , z] = F.P(((i + 0.5) * 2 * r) / 13, 0, 0);
        lathe(out, 'trim', [x, z], [[Y - 0.05, 0.34, 0.34], [Y + 0.95, 0, 0]], 4, WARM);
      }
    }
  };
  band(38.6, 40.2, 7);
  band(52.1, 54.6, 7.08);
  band(64.3, 66.7, 6.95);
  // Two storeys of tall gabled bays; the outer ones are blind.
  for (const [low, spring, r, top] of [[40.9, 47.4, 6.6, 51.6], [55.2, 59.8, 6.45, 63.8]])
    for (const F of faces4(r)) {
      for (const k of [-1.3, 1.3, -3.65, 3.65]) {
        const u = r + k,
          glazed = Math.abs(k) < 2,
          half = glazed ? 0.95 : 0.85;
        if (!detail) {
          if (glazed) flat(out, 'glass', F, u - 0.6, u + 0.6, low, spring + 1, 0.12, GLASS[1]);
          continue;
        }
        if (detail === 1) {
          pane(out, glazed ? 'glass' : 'trim', F, arch(u, glazed ? 0.62 : 0.7, low, spring, 1.5, 1), 0.14, glazed ? GLASS[1] : SHADE);
          continue;
        }
        const n = detail === 3 ? 3 : 1,
          rise = half * 1.8;
        const [a, b] = [half + 0.14, half].map((h) => arch(u, h, low, spring, h * 1.8, n));
        if (detail === 3) {
          reveal(out, 'trim', F, a, a, 0, 0.3, STONE);
          reveal(out, 'trim', F, a, b, 0.3, 0.3, PALE);
          reveal(out, 'trim', F, b, b, 0.3, 0.05, SHADE);
          foil(out, F, u, spring + rise * 0.42, half * 0.42, 0.12, glazed ? GLASS[0] : DEEP, glazed ? 'glass' : 'trim', 6);
        }
        pane(out, 'trim', F, b, detail === 3 ? 0.05 : 0.1, glazed ? STONE : SHADE);
        for (const m of [-0.45, 0.45]) pane(out, glazed ? 'glass' : 'trim', F, arch(u + m * half, half * 0.31, low, spring - 0.3, half * 0.7, detail === 3 ? 2 : 1), detail === 3 ? 0.11 : 0.18, glazed ? GLASS[2] : WARM);
        // Crocketed gable.
        const [y, p] = [spring + rise * 0.55, half + 0.12];
        for (const s of SIDES) face(out, 'trim', [[u + s * p, y - 0.25], [u + s * p, y + 0.25], [u, top], [u, top - 0.7]].map(([q, v]) => F.P(q, v, 0.4)), out3(F), PALE);
        if (detail === 3) {
          const [x, , z] = F.P(u, 0, 0.3);
          lathe(out, 'trim', [x, z], [[top - 0.3, 0.1, 0.1], [top + 0.1, 0.24, 0.24], [top + 0.5, 0.04, 0.04]], 4, WARM);
        }
      }
      if (detail > 1) for (const k of [-2.5, 0, 2.5]) {
        stud(out, 'stone', F, r + k - 0.2, r + k + 0.2, low - 0.6, spring + 1.4, 0, 0.5, STONE);
        const [x, , z] = F.P(r + k, 0, 0.26);
        if (detail === 3) pinnacle(out, 'trim', [x, z], 0.27, spring + 1.4, spring + 2.4, top - 0.1, PALE, { wide: 1.2 });
      }
      // Panels on the corner turrets.
      if (detail === 3) for (const k of [-1, 1]) for (const [y, Y] of [[low, (low + spring) / 2 + 0.4], [(low + spring) / 2 + 1, spring + 1.6]]) {
        const u = r + k * (r - 0.75);
        for (const m of [-0.55, 0.55]) pane(out, 'trim', F, arch(u + m, 0.32, y, Y - 0.55, 0.5, 1), 0.52, SHADE);
      }
    }
  if (detail > 1) for (const F of faces4(6.55)) for (const i of range(8)) niche(out, F, 2 + i * 1.3, 0.48, 34.5, 38, detail, { statue: false });

  // The spire: eight sides, three carved bands, rolls on the edges.
  const R = (a) => a / Math.cos(Math.PI / 8);
  const line = [[65.6, 6.15], [73.5, 5.32], [86, 3.98], [97, 2.8], [109.4, 1.42], [119.6, 0.36]];
  const at = (y) => {
    let i = 0;
    while (i + 2 < line.length && y > line[i + 1][0]) i++;
    return mix(line[i][1], line[i + 1][1], (y - line[i][0]) / (line[i + 1][0] - line[i][0]));
  };
  const rings = (pick(detail, [0, 3, 5], [0, 2, 3, 5], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5])).map((i) => [line[i][0], R(line[i][1]), R(line[i][1])]);
  lathe(out, 'trim', [TX, 0], rings, 8, SPIRE, { rotation: Math.PI / 8 });
  const corner = (k, y, d = 0) => {
    const t = Math.PI / 8 + (k * Math.PI) / 4,
      r = R(at(y)) + d;
    return [TX + r * Math.cos(t), y, r * Math.sin(t)];
  };
  if (detail)
    for (const [y, Y] of [[83.8, 88], [95.2, 99.4], [108, 110.8]])
      for (const k of range(8)) {
        const p = (t, v, d) => corner(k, v, d).map((c, i) => mix(c, corner(k + 1, v, d)[i], t));
        const t = (k + 1) * (Math.PI / 4),
          dir = [Math.cos(t), 0.1, Math.sin(t)];
        face(out, 'trim', [p(0, y, 0.1), p(1, y, 0.1), p(1, Y, 0.1), p(0, Y, 0.1)], dir, WARM);
        if (detail < 3) continue;
        const n = Y > 105 ? 2 : 3;
        for (const j of range(2)) for (const i of range(n)) {
          const [a, b, v, V] = [i / n, (i + 1) / n, mix(y, Y, j / 2), mix(y, Y, (j + 1) / 2)];
          for (const [l, m] of [[v, V], [V, v]]) face(out, 'trim', [p(a, Math.max(y, l - 0.1), l < m ? 0.17 : 0.21), p(a, l + 0.1, l < m ? 0.17 : 0.21), p(b, m + 0.1, l < m ? 0.17 : 0.21), p(b, Math.max(y, m - 0.1), l < m ? 0.17 : 0.21)], dir, PALE);
        }
        for (const v of [y, Y]) beam(out, 'trim', corner(k, v, 0.12), corner(k + 1, v, 0.12), 0.24, 0.3, PALE);
      }
  if (detail === 3) for (const k of range(8)) for (const [y, Y] of [[66, 73.5], [73.5, 86], [86, 97], [97, 109.4], [109.4, 119.4]]) beam(out, 'trim', corner(k, y), corner(k, Y), y > 100 ? 0.16 : 0.26, y > 100 ? 0.16 : 0.26, STONE);
  if (detail) {
    lathe(out, 'trim', [TX, 0], [[118.6, 0.45, 0.45], [119.3, 0.8, 0.8], [120.2, 0.62, 0.62], [121, 0.15, 0.15]], detail === 3 ? 8 : 5, WARM);
    beam(out, 'lead', [TX, 120.8, 0], [TX, 123.2, 0], 0.16, 0.16, LEAD_DARK);
    beam(out, 'lead', [TX, 122.4, -0.65], [TX, 122.4, 0.65], 0.16, 0.16, LEAD_DARK);
  }
  // Pinnacles: a tall one before each slanting side, a small one on each corner, a gabled canopy before each flat side.
  for (const a of SIDES) for (const b of SIDES) {
    const [x, z] = [TX + a * 4.75, b * 4.75];
    spirelet(out, [x, z], detail ? 0.85 : 1.2, 65.8, 72.4, 78.6, detail, { sides: 4 });
    spirelet(out, [TX + a * 6.35, b * 6.35], 1, 66, 67.6, 72.4, detail);
    if (detail > 1) for (const [p, q] of [[a * 5.7, b * 3.9], [a * 3.9, b * 5.7]]) spirelet(out, [TX + p, q], 0.32, 65.8, 71.2, 74, detail === 3 ? 2 : 1, { sides: 4 });
  }
  if (detail)
    for (const F of faces4(6.5)) {
      const u = 6.5,
        h = 1;
      stud(out, 'trim', F, u - h, u + h, 65.8, 70.2, -2.2, 0, PALE, { top: false });
      face(out, 'trim', [F.P(u - h, 70.2, 0), F.P(u + h, 70.2, 0), F.P(u, 73, 0)], out3(F), PALE);
      for (const k of SIDES) face(out, 'trim', [F.P(u + k * h, 70.2, 0), F.P(u, 73, 0), F.P(u, 73, -2.2), F.P(u + k * h, 70.2, -2.2)], [F.along[0] * k, 0.5, F.along[1] * k], WARM);
      pane(out, 'trim', F, arch(u, 0.55, 67, 69.2, 0.95, detail === 3 ? 2 : 1), 0.1, DEEP);
      if (detail > 1) for (const k of SIDES) {
        const [x, , z] = F.P(u + k * 1.15, 0, -0.1);
        spirelet(out, [x, z], 0.26, 65.8, 70.6, 73.2, detail === 3 ? 2 : 1, { sides: 4 });
      }
    }
}

// ------------------------------------------------------------------------------- cloister and chapter house

const C = { x0: -64.5, x1: -8.6, z0: 24.6, z1: 81.5, gx0: -58.4, gx1: -15.4, gz0: 32.2, gz1: 75.3 };
/** A bay of the arcade: four lights and foiled circles under a wide arch. */
function arcade(out, F, u, w, detail) {
  const half = 1.72,
    [low, spring, rise] = [0.45, 2.7, 2.3];
  if (detail < 3) return pane(out, 'glass', F, arch(u, half, low, spring, rise, detail === 2 ? 2 : 1), 0.12, VOID);
  const n = 3,
    hole = arch(u, half, low, spring, rise, n);
  pierced(out, 'stone', F, u - w / 2, u + w / 2, -1, 6, hole, 0, STONE);
  const wide = arch(u, half + 0.3, low, spring, rise + 0.36, n);
  reveal(out, 'trim', F, wide, hole, 0.12, 0.12, PALE);
  reveal(out, 'trim', F, wide, wide, -0.02, 0.12, PALE);
  reveal(out, 'trim', F, hole, hole, 0.12, -0.7, SHADE);
  for (const k of [-0.86, 0, 0.86]) stud(out, 'trim', F, u + k - 0.08, u + k + 0.08, low, k ? 2.55 : 3, -0.5, -0.3, PALE, { top: false });
  for (const [k, y, r, R] of [[0, 3.95, 0.56, 0.76], [-0.86, 2.95, 0.26, 0.42], [0.86, 2.95, 0.26, 0.42]]) ring(out, F, u + k, y, r, R, -0.32, PALE);
  for (const k of [-1.29, -0.43, 0.43, 1.29]) for (const s of SIDES) face(out, 'trim', [[k, 2.72], [k + s * 0.43, 2.72], [k + s * 0.43, 2.1]].map(([p, y]) => F.P(u + p, y, -0.34)), out3(F), PALE);
}
function cloister(out, detail) {
  const { x0, x1, z0, z1, gx0, gx1, gz0, gz1 } = C;
  const H = 7.3;
  // Outer walls. The north one is hidden behind the workshops, the northwest corner joins the west front.
  const outer = [[x0, z0 - 11.2], [x0, z1], [x1, z1], [x1, 58.4]];
  wallRun(out, 'stone', outer, -1.2, H + 0.6, STONE);
  wallRun(out, 'stone', [[-6.2, z0], [x0, z0]], 6, H + 0.6, STONE);
  // Lead roofs fall from the outer parapet to the garth.
  const roofs = [
    [[x0 + 0.4, z0 - 11], [x0 + 0.4, z1 - 0.4], [gx0, gz1], [gx0, z0 - 11]],
    [[x0 + 0.4, z1 - 0.4], [x1 - 0.4, z1 - 0.4], [gx1, gz1], [gx0, gz1]],
    [[x1 - 0.4, z1 - 0.4], [x1 - 0.4, 52.5], [gx1, 52.5], [gx1, gz1]],
    [[gx0, z0 + 0.4], [-6.2, z0 + 0.4], [-6.2, gz0], [gx0, gz0]],
  ];
  for (const q of roofs) slab(out, LEAD_DARK, ...q.map(([x, z], i) => [x, i < 2 ? H - 0.1 : H - 0.7, z]));
  if (detail > 1) face(out, 'lead', [[gx0, H - 0.7, z0 + 0.4], [gx0, H - 0.1, z0 + 0.4], [gx0, H - 0.7, gz0]], [-1, 0, 0], LEAD_DARK);
  // Garth walls, facing in.
  const inner = [[[gx0, gz0], [gx1, gz0]], [[gx1, gz0], [gx1, gz1]], [[gx1, gz1], [gx0, gz1]], [[gx0, gz1], [gx0, gz0]]];
  for (const [i, [a, b]] of inner.entries()) {
    const F = wallFace(a, b),
      n = 10,
      w = F.length / n;
    if (detail < 3) flat(out, 'stone', F, 0, F.length, -1, H, 0, STONE);
    else flat(out, 'stone', F, 0, F.length, 6, H, 0, STONE);
    quad4(out, 'trim', F.P(0, H, 0), F.P(F.length, H, 0), F.P(F.length, H, -0.5), F.P(0, H, -0.5), WARM);
    if (detail > 1) quad4(out, 'stone', F.P(F.length, H - 1, -0.5), F.P(0, H - 1, -0.5), F.P(0, H, -0.5), F.P(F.length, H, -0.5), SHADE);
    if (!detail) continue;
    for (const k of range(n)) arcade(out, F, (k + 0.5) * w, w, detail);
    if (detail > 1) stud(out, 'trim', F, 0, F.length, H - 0.25, H + 0.08, 0, 0.16, PALE, { bottom: true });
    if (detail === 3) for (const k of range(2 * n)) {
      foil(out, F, ((k + 0.5) * w) / 2, 6.55, 0.3, 0.06, DEEP, 'trim', 6);
      ring(out, F, ((k + 0.5) * w) / 2, 6.55, 0.3, 0.46, 0.1, PALE, 6);
    }
    if (detail > 1) for (const k of range(n - 1)) {
      const u = (k + 1) * w;
      stud(out, 'stone', F, u - 0.35, u + 0.35, -1, 2.6, 0, 1.15, STONE, { top: false });
      quad4(out, 'trim', F.P(u - 0.35, 2.6, 1.15), F.P(u + 0.35, 2.6, 1.15), F.P(u + 0.35, 3.8, detail === 2 ? 0 : 0.5), F.P(u - 0.35, 3.8, detail === 2 ? 0 : 0.5), WARM);
      const cheeks = (y, d, Y, D) => {
        for (const k of SIDES) face(out, 'stone', [F.P(u + k * 0.35, y, d), F.P(u + k * 0.35, y, D), F.P(u + k * 0.35, Y, D)], [F.along[0] * k, 0, F.along[1] * k], STONE);
      };
      cheeks(2.6, 1.15, 3.8, detail === 2 ? 0 : 0.5);
      if (detail === 2) continue;
      cheeks(5, 0.5, 5.9, 0);
      stud(out, 'stone', F, u - 0.35, u + 0.35, 2.6, 5, 0, 0.5, STONE, { top: false });
      quad4(out, 'trim', F.P(u - 0.35, 5, 0.5), F.P(u + 0.35, 5, 0.5), F.P(u + 0.35, 5.9, 0), F.P(u - 0.35, 5.9, 0), WARM);
    }
    if (detail === 3) {
      // The walk behind the arcade: floor, vault and back wall.
      const back = -5.6;
      const e = i === 0 || i === 2 ? 5.6 : 0;
      face(out, 'trim', [F.P(-e, 0.35, 0), F.P(F.length + e, 0.35, 0), F.P(F.length + e, 0.35, back), F.P(-e, 0.35, back)], UP, SHADE);
      face(out, 'stone', [F.P(-e, 5.5, 0), F.P(F.length + e, 5.5, 0), F.P(F.length + e, 5.5, back), F.P(-e, 5.5, back)], DOWN, SHADE);
      flat(out, 'stone', F, -5.6, F.length + 5.6, 0.3, 5.6, back, WARM);
    }
  }
  // Garden side and coping of the north and east walls, which rise above the lead.
  if (detail > 1) {
    const [low, top, t] = [H - 0.4, H + 0.6, 0.4];
    face(out, 'stone', [[x0, low, z0 + t], [x1, low, z0 + t], [x1, top, z0 + t], [x0, top, z0 + t]], [0, 0, 1], WARM);
    face(out, 'trim', [[x0, top, z0], [x1, top, z0], [x1, top, z0 + t], [x0, top, z0 + t]], UP, PALE);
    face(out, 'stone', [[x1 - t, low, 58.3], [x1 - t, low, z1], [x1 - t, top, z1], [x1 - t, top, 58.3]], [-1, 0, 0], WARM);
    face(out, 'trim', [[x1 - t, top, 58.3], [x1, top, 58.3], [x1, top, z1], [x1 - t, top, z1]], UP, PALE);
  }
  // Outer buttresses and parapet.
  if (detail) {
    const S = across(z1, 1),
      W = along(x0, -1);
    parapet(out, S, x0, x1, H - 0.4, H + 0.6, detail, { back: 0.4, foot: H - 0.3 });
    parapet(out, W, 13.4, z1, H - 0.4, H + 0.6, detail, { back: 0.4, foot: H - 0.3 });
    if (detail > 1) for (const i of range(9)) buttress(out, S, x0 + 5.5 + i * 5.6, 1.2, 1.2, 5.2, detail, { mid: 2.9, plinth: false, cap: 1.1 });
    if (detail > 1) for (const i of range(9)) buttress(out, W, 28.5 + i * 5.6, 1.2, 1.2, 5.2, detail, { mid: 2.9, plinth: false, cap: 1.1 });
    pane(out, 'glass', W, arch(20.6, 1.1, -0.05, 2.1, 1.7, detail === 1 ? 1 : 2), 0.15, VOID);
  }
  // Library over the east walk, the workshops in the north court, the passage to the chapter house.
  const roofed = (a, b, c, d, y, color = LEAD_DARK, low = -1.2) => {
    block(out, 'stone', a, b, c, d, low, y, STONE, { top: false });
    slab(out, color, [a, y - 0.35, b], [c, y - 0.35, b], [c, y - 0.35, d], [a, y - 0.35, d]);
    if (detail < 2) return;
    // Coping and inner side of the low parapet.
    const [t, base] = [0.3, y - 0.4];
    for (const [z, s] of [[b, 1], [d, -1]]) {
      face(out, 'stone', [[a, base, z + s * t], [c, base, z + s * t], [c, y, z + s * t], [a, y, z + s * t]], [0, 0, s], WARM);
      face(out, 'trim', [[a, y, z], [c, y, z], [c, y, z + s * t], [a, y, z + s * t]], UP, PALE);
    }
    for (const [x, s] of [[a, 1], [c, -1]]) {
      face(out, 'stone', [[x + s * t, base, b + t], [x + s * t, base, d - t], [x + s * t, y, d - t], [x + s * t, y, b + t]], [s, 0, 0], WARM);
      face(out, 'trim', [[x, y, b + t], [x, y, d - t], [x + s * t, y, d - t], [x + s * t, y, b + t]], UP, PALE);
    }
  };
  roofed(gx1 - 0.02, 32, x1, 52.5, 11, LEAD_DARK, detail === 3 ? 6 : 5.8);
  wallRun(out, 'stone', [[x1, 52.5], [x1, 32]], -1.2, 6.5, STONE);
  if (detail > 1) {
    const L = along(gx1 - 0.02, -1);
    for (const i of range(5)) for (const k of [-0.42, 0.42]) lancet(out, L, 34.2 + i * 4.1 + k, 0.24, 8, 9.7, detail === 3 ? 2 : 1);
    stud(out, 'trim', L, 32, 52.5, 10.3, 11, 0, 0.18, PALE, { bottom: true });
  }
  roofed(x1, 48.4, -0.6, 58.3, 10.6);
  roofed(x1 + 0.1, 35.8, -1, 48.4, 3.6);
  roofed(-57.8, 13.5, -6.2, 24.6, 6.4, LEAD);
  if (detail > 1) face(out, 'lead', [[gx0, H - 0.72, 13.4], [-57.4, H - 0.72, 13.4], [-57.4, H - 0.72, z0 + 0.4], [gx0, H - 0.72, z0 + 0.4]], UP, LEAD_DARK);
  {
    // Glazed lantern along the refectory roof.
    const [a, b, c, d] = [-54, 16.8, -17, 20.4];
    for (const [z, s] of [[b, -1], [d, 1]]) face(out, 'glass', [[a, 6, z], [c, 6, z], [c, 8.2, (b + d) / 2], [a, 8.2, (b + d) / 2]], [0, 1, s], rgb('a9bcc4'));
    for (const [x, s] of [[a, -1], [c, 1]]) face(out, 'trim', [[x, 6, b], [x, 6, d], [x, 8.2, (b + d) / 2]], [s, 0, 0], PALE);
  }
}

function chapterHouse(out, detail) {
  const [cx, cz, r] = [9, 55.2, 9.9],
    H = 17.4;
  const corner = (k, d = 0) => {
    const t = Math.PI / 8 - (k * Math.PI) / 4,
      q = (r + d) / Math.cos(Math.PI / 8);
    return [cx + q * Math.cos(t), cz + q * Math.sin(t)];
  };
  const path = range(8).map((k) => corner(k));
  sweep(out, 'stone', path, [[0, -1.2], [0, H]], STONE);
  fan(out, 'lead', path.map((_, k) => corner(k, -0.5)).map(([x, z]) => [x, H - 0.9, z]), LEAD);
  if (detail) sweep(out, 'trim', path, detail === 1 ? [[0.3, 15.7], [0.3, H], [-0.5, H]] : [[0, 15.5], [0.4, 15.7], [0.4, 16], [0.08, 16.1], [0.08, H - 0.2], [0.2, H - 0.15], [0.2, H + 0.05], [-0.5, H + 0.05], [-0.5, H - 0.95]], PALE);
  if (detail === 3) sweep(out, 'stone', path, [[0.35, -1.2], [0.35, 3.4], [0, 3.8]], WARM);
  for (const k of range(8)) {
    const F = wallFace(path[k], path[(k + 1) % 8]),
      u = F.length / 2;
    // The side towards the cloister is built against.
    if (F.normal[0] < -0.9) continue;
    if (!detail) {
      flat(out, 'glass', F, u - 2.4, u + 2.4, 5.4, 12.6, 0.15, GLASS[1]);
      continue;
    }
    const half = 2.55,
      [low, spring, rise] = [5.2, 10.4, 4.3];
    const n = pick(detail, 1, 1, 2, 4);
    if (detail === 1) {
      pane(out, 'glass', F, arch(u, half, low, spring, rise, 2), 0.14, GLASS[1]);
      continue;
    }
    const [a, b] = [half + 0.35, half].map((h) => arch(u, h, low, spring, rise + (h - half) * 1.25, n));
    if (detail === 3) {
      reveal(out, 'trim', F, a, a, -0.05, 0.3, PALE);
      reveal(out, 'trim', F, a, b, 0.3, 0.3, PALE);
      reveal(out, 'trim', F, b, b, 0.3, 0.05, SHADE);
    } else pane(out, 'trim', F, a, 0.08, PALE);
    pane(out, 'glass', F, b, detail === 3 ? 0.05 : 0.16, GLASS[1]);
    const d = detail === 3 ? 0.18 : 0.24;
    for (const m of [-1.28, 0, 1.28]) flat(out, 'trim', F, u + m - 0.1, u + m + 0.1, low, m ? spring + 0.4 : spring + 1.3, d, PALE);
    ring(out, F, u, 12.7, 0.75, 1.05, d + 0.03, PALE);
    for (const m of SIDES) ring(out, F, u + m * 1.28, 10.9, 0.38, 0.62, d + 0.03, PALE, detail === 3 ? 8 : 6);
    if (detail === 3) for (const m of [-1.92, -0.64, 0.64, 1.92]) for (const s of SIDES) face(out, 'trim', [[m, 10.35], [m + s * 0.6, 10.35], [m + s * 0.6, 9.4]].map(([p, y]) => F.P(u + p, y, d)), out3(F), PALE);
  }
  // Corner buttresses and the stair turret beside the passage.
  if (detail) for (const k of range(8)) {
    const [x, z] = corner(k),
      t = Math.PI / 8 - (k * Math.PI) / 4;
    if (Math.cos(t) < -0.9) continue;
    const F = facade([x, z], [Math.sin(t), -Math.cos(t)]);
    buttress(out, F, 0, 1.3, 1.5, 13.6, detail, { mid: 7.5, plinth: detail === 3, high: 0.95, cap: 1.5 });
  }
  lathe(out, 'stone', [-1.5, 50.6], [[-1.2, 1.75, 1.75], [18.7, 1.75, 1.75]], pick(detail, 4, 6, 8, 8), STONE, { rotation: Math.PI / 8 });
  if (detail > 1) for (const y of [8, 13.4, 18.4]) lathe(out, 'trim', [-1.5, 50.6], [[y, 1.7, 1.7], [y, 1.95, 1.95], [y + 0.32, 1.95, 1.95], [y + 0.32, 1.7, 1.7]], 8, PALE, { rotation: Math.PI / 8, capTop: false });
}
/** The eight-sided vestry at the end of the south-eastern transept. */
function vestry(out, detail) {
  const ringV = [[30.7, 32.8], [32, 35.6], [35, 38.8], [39.5, 38.8], [42.7, 35.8], [42.7, 31.3], [39.7, 28.2], [33.2, 27.5]];
  sweep(out, 'stone', ringV, [[0, -1.2], [0, 9.2]], STONE);
  fan(out, 'lead', offset(ringV, -0.4).map(([x, z]) => [x, 8.6, z]), COPPER);
  if (detail > 1) sweep(out, 'trim', ringV, [[0, 7.9], [0.25, 8], [0.25, 8.3], [0.08, 8.4], [0.08, 9.3], [-0.4, 9.3], [-0.4, 8.5]], PALE);
  block(out, 'stone', 33.4, 23.4, 41, 29, -1.2, 8.8, STONE, { top: false });
  slab(out, LEAD_DARK, [33.4, 8.5, 23.4], [41, 8.5, 23.4], [41, 8.5, 29], [33.4, 8.5, 29]);
  if (detail > 1) for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]) {
    const F = wallFace(ringV[i], ringV[j]);
    for (const y of [1.4, 5]) twin(out, F, F.length / 2, detail, y, y + 2.3, 0.7);
  }
  lathe(out, 'stone', [33.5, 28.6], [[-1.2, 1.35, 1.35], [11, 1.35, 1.35]], pick(detail, 4, 5, 6, 8), STONE);
}

// ------------------------------------------------------------------------------------------------- levels

function build(out, detail) {
  for (const s of SIDES) {
    const piers = s < 0 ? NAVE_PIERS.filter((x) => x < -43.5 || x > -33.5) : NAVE_PIERS;
    const bays = s < 0 ? NAVE_BAYS.filter((x) => Math.abs(x + 38.6) > 3.4) : NAVE_BAYS;
    aisle(out, s, -66, -5.58, bays, piers, detail, { roof: [-66, -6.1] });
    aisle(out, s, 14.28, 25.42, [17.4, 22.3], [19.9], detail, { roof: [7.7, 24.9] });
    aisle(out, s, 41.81, 65.1, [44.4, 49.6, 55.6, 61.4], [47, 52.6, 58.5], detail, { roof: [35.3, 53.6] });
    arm(out, s, GREAT, detail);
    arm(out, s, LESSER, detail);
    // Props across the aisle roofs, each from a pinnacled pier.
    for (const x of s < 0 ? [-12.35, -18.2, 19.9] : [-12.35, -24.1, -35.8, 19.9]) {
      const z = s * (OUTER + 0.6);
      if (detail > 1) block(out, 'stone', x - 0.75, z - 0.85, x + 0.75, z + 0.85, 12.6, 18.4, STONE);
      flyer(out, [x, s * OUTER], [x, s * NAVE], 18, 23.6, 0.8, detail);
      if (detail) spirelet(out, [x, z], 0.62, detail === 1 ? 12.6 : 18.2, 20, 24.4, detail);
    }
    flyer(out, [-12, s * (OUTER + 0.5)], [-6.2, s * (OUTER + 0.5)], 18, 23, 0.8, detail);
  }
  vessel(out, detail);
  east(out, detail);
  porch(out, detail);
  westFront(out, detail);
  tower(out, detail);
  cloister(out, detail);
  chapterHouse(out, detail);
  vestry(out, detail);
}
/** The floor under the whole plan, so nothing looks up into it. */
const sole = (draw) => (out) => {
  draw(out);
  const q = (a, b, c, d) => face(out, 'stone', [[a, -1.2, b], [c, -1.2, b], [c, -1.2, d], [a, -1.2, d]], DOWN, SHADE);
  q(-66, -OUTER, 65.1, OUTER);
  q(-70.4, -17.1, -65.7, 17.1);
  q(65.1, -7, 75.2, 7);
  q(-42.4, -25.7, -34.7, -OUTER);
  for (const s of SIDES) {
    for (const P of [GREAT, LESSER]) q(P.west - 0.1, s * (OUTER - 0.2), P.east + 0.1, s * (P.end + 0.1));
  }
  q(-64.5, OUTER, -6.2, 32.2);
  q(-64.5, 32.2, -58.4, 81.5);
  q(-58.4, 75.3, -8.6, 81.5);
  q(-15.4, 32.2, -0.6, 75.3);
  q(33.4, 23.4, 41, 29);
  face(out, 'stone', range(8).map((k) => [9 + 10.7 * Math.cos(Math.PI / 8 + (k * Math.PI) / 4), -1.2, 55.2 + 10.7 * Math.sin(Math.PI / 8 + (k * Math.PI) / 4)]), DOWN, SHADE);
  face(out, 'stone', [[30.7, 32.8], [32, 35.6], [35, 38.8], [39.5, 38.8], [42.7, 35.8], [42.7, 31.3], [39.7, 28.2], [33.2, 27.5]].map(([x, z]) => [x, -1.2, z]), DOWN, SHADE);
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'lead', 'trim', 'glass', 'door'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: sole((out) => build(out, 2)),
  closeup: sole((out) => build(out, 3)),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
