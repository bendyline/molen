/**
 * St. Stephen's Basilica in Budapest (József Hild and Miklós Ybl, 1851-1905): a Greek cross of gabled arms under a
 * drum with four niched piers and a 96 m dome, two bell towers on the square, and at the back a colonnaded apse
 * round a smaller half drum with two little domed turrets.
 *
 * Frame (footprint.json): origin under the dome, +X is the entrance front on Szent István tér, -X the apse on
 * Bajcsy-Zsilinszky út. The plan is symmetrical about z = 0 (`both`). The street behind lies 3.4 m below the square, so
 * Y = 0 is the ground at the apse and the square meets the front at `SQUARE`. Plan: current OpenStreetMap parts;
 * storeys: long-lens photographs (Castle Hill and Zrínyi utca) scaled to the 96 m cross. Levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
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
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.4, metallic: 0.6 },
};

const STONE = rgb('d6c9ac'),
  PALE = rgb('e3d9c2'),
  WHITE = rgb('e9e5da'),
  SHADE = rgb('a99c82'),
  DEEP = rgb('5b5140'),
  PINK = rgb('c9ad9f'),
  PAVE = rgb('bfb7a8');
const DOME = rgb('6b736d'),
  RIB = rgb('565f59'),
  LEAD = rgb('5c6662'),
  IRON = rgb('3b403d');
const GLASS = rgb('343b41'),
  DARK = rgb('2b2925'),
  BRONZE = rgb('4a3527'),
  RED = rgb('a86d5c'),
  GOLD = rgb('d2a640');

const SQUARE = 3.4,
  LOW = 23.6,
  EAVE = 30.5,
  RIDGE = 36.3;
const APSE = -26.84;
const rad = Math.PI / 180;
/** A point on the apse: t degrees from the rear axis, positive toward +Z. */
const round = (t, r) => [APSE - r * Math.cos(t * rad), r * Math.sin(t * rad)];

/** Draws the +Z half and its mirror image. */
function both(out, draw) {
  const rev = (a) => [a[0], ...a.slice(1).reverse()];
  const wrap = (s) => {
    const m = (p) => [p[0], p[1], s * p[2]],
      n = (v) => [v[0], v[1], s * v[2]],
      q = (a) => (s > 0 ? a.map(m) : rev(a.map(m)));
    return {
      addQuad: (slot, ref, p, v, uv, c) => out.addQuad(slot, ref, q(p), n(v), uv, c),
      addTriangle: (slot, ref, p, v, uv, c) => out.addTriangle(slot, ref, q(p), n(v), uv, c),
      addConvexPolygon: (slot, ref, p, v, uv, c) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, c),
    };
  };
  draw(wrap(1));
  draw(wrap(-1));
}
const range = (n) => Array.from({ length: n }, (_, i) => i);

// ------------------------------------------------------------------------------------------- small parts

/** Window glass on a wall with a frame standing proud of it. */
function window(out, F, u, half, low, spring, detail, { d = 0.07, hood = false, color = GLASS, frame = 0.28, sill = true } = {}) {
  const n = pick(detail, 1, 1, 2, 4);
  const inner = arch(u, half, low, spring, half, n);
  pane(out, 'glass', F, inner, detail < 2 ? 0.12 : d, color);
  if (detail < 2) return;
  const outer = arch(u, half + frame, low, spring, half + frame, n);
  if (detail === 3) {
    reveal(out, 'trim', F, outer, inner, 0.2, 0.2, PALE);
    reveal(out, 'trim', F, outer.map(([a, y]) => [a, y]), outer, 0, 0.2, PALE);
    reveal(out, 'trim', F, inner, inner, 0.2, d - 0.02, SHADE);
    if (sill) stud(out, 'trim', F, u - half - 0.45, u + half + 0.45, low - 0.3, low, 0, 0.32, PALE, { bottom: true });
  }
  if (hood) pediment(out, F, u, half + 0.75, spring + half + 0.75, 0.95, detail);
}
/** Two arched lights side by side under a small hood. */
function twin(out, F, u, low, spring, detail) {
  if (detail < 2) return flat(out, 'glass', F, u - 1.1, u + 1.1, low, spring + 0.4, 0.12, GLASS);
  for (const s of [-1, 1]) window(out, F, u + s * 0.72, 0.5, low, spring, detail, { frame: 0.16, sill: false });
  stud(out, 'trim', F, u - 1.7, u + 1.7, low - 0.4, low, 0, 0.35, PALE, { bottom: detail === 3 });
  stud(out, 'trim', F, u - 1.75, u + 1.75, spring + 1.05, spring + 1.4, 0, 0.45, PALE, { bottom: detail === 3 });
}
/** A little pediment with its underside, standing d proud of the wall. */
function pediment(out, F, u, half, y, rise, detail, d = 0.55, slot = 'trim', color = PALE) {
  if (detail < 2) return tri(out, slot, F.P(u - half, y, d), F.P(u + half, y, d), F.P(u, y + rise, d), color);
  const t = 0.3;
  tri(out, slot, F.P(u - half, y + t, d), F.P(u + half, y + t, d), F.P(u, y + rise + t, d), color);
  stud(out, slot, F, u - half, u + half, y, y + t, 0, d, color, { bottom: true, top: false });
  for (const s of [-1, 1]) face(out, slot, [F.P(u + s * half, y + t, 0), F.P(u + s * half, y + t, d), F.P(u, y + rise + t, d), F.P(u, y + rise + t, 0)], UP, LEAD);
  if (detail === 3) tri(out, slot, F.P(u - half * 0.7, y + t + 0.12, d + 0.05), F.P(u + half * 0.7, y + t + 0.12, d + 0.05), F.P(u, y + rise * 0.78 + t, d + 0.05), SHADE);
}
/** An aedicule: window or niche between small columns under a pediment. */
function aedicule(out, F, u, half, low, spring, detail, { niche = false, color = GLASS } = {}) {
  window(out, F, u, half, low, spring, detail, { color: niche ? DEEP : color, frame: 0.22 });
  if (detail < 2) return;
  const top = spring + half + 0.5;
  for (const s of [-1, 1]) stud(out, 'trim', F, u + s * (half + 0.55) - 0.22, u + s * (half + 0.55) + 0.22, low, top, 0, 0.36, PALE, { top: false });
  stud(out, 'trim', F, u - half - 0.95, u + half + 0.95, low - 0.55, low, 0, 0.45, PALE, { bottom: true });
  pediment(out, F, u, half + 1.05, top, 0.95, detail);
  if (niche && detail === 3) figure(out, F.P(u, low, 0.32), 3.4);
}
/** A standing figure, h metres tall. */
function figure(out, [x, y, z], h, { sides = 6, color = WHITE } = {}) {
  const r = h * 0.15;
  lathe(out, 'trim', [x, z], [[y, r * 1.05, r * 1.05], [y + h * 0.5, r * 0.85, r * 0.85], [y + h * 0.76, r * 1.1, r * 1.1], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.9, r * 0.55, r * 0.55], [y + h, r * 0.2, r * 0.2]], sides, color);
}
/** A stone vase or a pinecone finial. */
function vase(out, [x, z], y, h, color = WHITE, slot = 'trim') {
  lathe(out, slot, [x, z], [[y, h * 0.16, h * 0.16], [y + h * 0.3, h * 0.1, h * 0.1], [y + h * 0.6, h * 0.19, h * 0.19], [y + h * 0.75, h * 0.08, h * 0.08], [y + h, 0, 0]], 6, color);
}
/** A balustrade along a path: rails, posts and flat balusters. */
function balustrade(out, path, y, h, detail, { closed = false, posts = 3.4, color = PALE, slot = 'trim', fill = SHADE } = {}) {
  if (detail < 3) return sweep(out, slot, path, [[0, y], [0, y + h], [-0.35, y + h], [-0.35, y]], color, { closed });
  sweep(out, slot, path, [[0, y], [0, y + h * 0.2], [-0.35, y + h * 0.2], [-0.35, y]], color, { closed });
  sweep(out, slot, path, [[-0.3, y + h * 0.8], [0.05, y + h * 0.8], [0.05, y + h], [-0.35, y + h], [-0.35, y + h * 0.8]], color, { closed });
  sweep(out, slot, path, [[-0.17, y + h * 0.2], [-0.17, y + h * 0.8]], fill, { closed });
  sweep(out, slot, path.slice().reverse(), [[0.19, y + h * 0.2], [0.19, y + h * 0.8]], fill, { closed });
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]),
      m = Math.max(1, Math.round(F.length / posts)),
      w = F.length / m;
    for (const k of range(m)) {
      stud(out, slot, F, k * w, k * w + 0.5, y + h * 0.2, y + h * 0.8, -0.17, 0.06, color, { top: false });
      const q = Math.floor((w - 0.5) / 0.55);
      for (const j of range(q)) {
        const u = k * w + 0.5 + ((j + 0.5) * (w - 0.5)) / q;
        flat(out, slot, F, u - 0.13, u + 0.13, y + h * 0.2, y + h * 0.8, -0.07, color);
      }
    }
  }
}
/** Brackets under a cornice. */
function modillions(out, F, a, b, y, d0, d1, step = 1.1) {
  const n = Math.max(1, Math.round((b - a) / step));
  for (const k of range(n)) {
    const u = a + ((k + 0.5) * (b - a)) / n;
    stud(out, 'trim', F, u - 0.2, u + 0.2, y - 0.38, y, d0, d1, PALE, { bottom: true, top: false });
  }
}
/** A round column standing free or half in the wall. */
function column(out, [x, z], r, y, Y, detail, { sides = 8, cap = 1, base = 0.9, color = PALE } = {}) {
  if (detail < 3) return lathe(out, 'trim', [x, z], [[y, r, r], [Y, r, r]], detail === 2 ? 6 : 4, color, { capTop: false });
  lathe(out, 'trim', [x, z], [[y, r * 1.35, r * 1.35], [y + base * 0.55, r * 1.35, r * 1.35], [y + base, r, r], [Y - cap, r * 0.88, r * 0.88], [Y - cap * 0.9, r * 1.0, r * 1.0], [Y, r * 1.45, r * 1.45]], sides, color, { capTop: false });
}
/** A giant fluted pilaster with its base and capital. */
function pilaster(out, F, u, half, y, Y, detail, d = 0.42) {
  if (detail === 1) return stud(out, 'trim', F, u - half, u + half, y, Y, 0, d, PALE, { top: false });
  const cap = 2.2;
  stud(out, 'trim', F, u - half, u + half, y + 1, Y - cap, 0, d, PALE, { top: false });
  stud(out, 'trim', F, u - half - 0.22, u + half + 0.22, y, y + 1, 0, d + 0.2, PALE);
  const P = F.P,
    [a, b, e] = [u - half, u + half, 0.3];
  quad4(out, 'trim', P(a, Y - cap, d), P(b, Y - cap, d), P(b + e, Y, d + e), P(a - e, Y, d + e), WHITE);
  quad4(out, 'trim', P(a, Y - cap, 0), P(a, Y - cap, d), P(a - e, Y, d + e), P(a - e, Y, 0), WHITE);
  quad4(out, 'trim', P(b, Y - cap, d), P(b, Y - cap, 0), P(b + e, Y, 0), P(b + e, Y, d + e), WHITE);
  if (detail < 3) return;
  for (const k of range(5)) {
    const v = u + (k - 2) * half * 0.38;
    flat(out, 'trim', F, v - 0.09, v + 0.09, y + 1.3, Y - cap - 0.3, d + 0.05, SHADE);
  }
  // Two rows of leaves and the volutes.
  for (const [q, n, h] of [[0.15, 4, 0.75], [0.8, 3, 0.75], [1.5, 2, 0.6]])
    for (const k of range(n)) {
      const v = u + ((k + 0.5) / n - 0.5) * 2 * (half + 0.05);
      const s = (Y - cap + q - (Y - cap)) / cap;
      pane(out, 'trim', F, [[v - half * 0.24, Y - cap + q], [v - half * 0.17, Y - cap + q + h], [v + half * 0.17, Y - cap + q + h], [v + half * 0.24, Y - cap + q]], d + 0.12 + s * e, SHADE);
    }
}

// --------------------------------------------------------------------------------------- temple fronts

/** The gabled front shared by the three arms: four giant pilasters, entablature and pediment. */
function front(out, F, half, detail, main) {
  const base = main ? 4.9 : 3.6;
  if (detail === 0) return;
  for (const s of [-1, 1]) for (const u of [half - 1.15, 8.75]) pilaster(out, F, s * u, 1.05, base, 26.3, detail);
  // Entablature. Its cornice returns along the arm's sides.
  if (detail === 1) {
    stud(out, 'trim', F, -half - 0.6, half + 0.6, 29.4, EAVE, 0, 0.9, PALE, { bottom: true, top: false });
    stud(out, 'trim', F, -half, half, 26.3, 27.5, 0, 0.5, PALE, { bottom: true });
  } else {
    stud(out, 'trim', F, -half - 0.05, half + 0.05, 26.3, 27.2, 0, 0.55, PALE, { bottom: true, top: false });
    stud(out, 'trim', F, -half - 0.2, half + 0.2, 27.2, 27.8, 0, 0.72, PALE, { bottom: true });
    stud(out, 'trim', F, -half - 0.6, half + 0.6, 29.75, EAVE, 0, 1.15, PALE, { bottom: true, top: false });
    if (main) flat(out, 'trim', F, -9.4, 9.4, 28, 29.3, 0.1, rgb('b98f7e'));
    if (detail === 3) {
      modillions(out, F, -half - 0.4, half + 0.4, 29.75, 0, 0.9);
      if (main) for (const k of range(17)) if (![3, 7, 11, 14].includes(k)) flat(out, 'gold', F, -8 + k, -7.45 + k, 28.35, 28.95, 0.16, GOLD);
    }
  }
  // Pediment: a recessed field under raking cornices.
  const w = half + 0.6,
    d = detail === 1 ? 0.9 : 1.15,
    t = 0.95;
  const slope = (RIDGE - EAVE) / w;
  if (detail === 1) {
    tri(out, 'stone', F.P(-w, EAVE, d), F.P(w, EAVE, d), F.P(0, RIDGE, d), PALE);
    tri(out, 'trim', F.P(-w * 0.72, EAVE + 0.3, d + 0.12), F.P(w * 0.72, EAVE + 0.3, d + 0.12), F.P(0, RIDGE - 1.3, d + 0.12), SHADE);
  } else {
    tri(out, 'stone', F.P(-w + t / slope, EAVE, 0.12), F.P(w - t / slope, EAVE, 0.12), F.P(0, RIDGE - t, 0.12), STONE);
    face(out, 'trim', [F.P(-w, EAVE, 0), F.P(w, EAVE, 0), F.P(w, EAVE, d), F.P(-w, EAVE, d)], UP, LEAD);
    for (const s of [-1, 1]) {
      const q = [[s * w, EAVE], [0, RIDGE], [0, RIDGE - t], [s * (w - t / slope), EAVE]];
      face(out, 'trim', q.map(([u, y]) => F.P(u, y, d)), out3(F), PALE);
      face(out, 'trim', [F.P(...q[2], 0.1), F.P(...q[2], d), F.P(...q[3], d), F.P(...q[3], 0.1)], DOWN, SHADE);
    }
    if (detail === 3) {
      const n = main ? 13 : 0;
      for (const k of range(n)) {
        const u = ((k - 6) / 6) * 10.4,
          h = Math.min(4.1, (RIDGE - t - EAVE - Math.abs(u) * slope) * 0.93);
        if (h > 0.6) figure(out, F.P(u, EAVE + 0.05, 0.62), h, { sides: 5 });
      }
      if (main) figure(out, F.P(0.9, EAVE + 0.05, 0.62), 2.8, { sides: 5 });
    } else if (main) for (const k of range(7)) {
      const u = (k - 3) * 3,
        h = (RIDGE - t - EAVE - Math.abs(u) * slope) * 0.9;
      pane(out, 'trim', F, [[u - 1, EAVE], [u - 0.6, EAVE + h], [u + 0.6, EAVE + h], [u + 1, EAVE]], 0.3, WHITE);
    }
  }
}

/** The entrance: a triumphal arch opening into a deep vaulted porch. */
function entrance(out, detail) {
  const F = facade([40.15, 0], [0, -1]);
  const half = 14.2,
    floor = 5.6,
    beamY = 17.3,
    spring = 19.8,
    r = 4.5,
    back = -7.4;
  front(out, F, half, detail, true);
  if (detail < 2) {
    flat(out, 'stone', F, -half, half, -1.2, EAVE, 0, STONE);
    pane(out, 'glass', F, arch(0, r + 0.6, floor, spring, r + 0.6, detail + 2), 0.14, DEEP);
    if (detail) flat(out, 'glass', F, -1.7, 1.7, floor, 12, 0.3, BRONZE);
    return steps(out, detail);
  }
  for (const s of [-1, 1]) flat(out, 'stone', F, s > 0 ? 7 : -half, s > 0 ? half : -7, -1.2, beamY, 0, STONE);
  for (const s of [-1, 1]) flat(out, 'stone', F, s > 0 ? 7.7 : -half, s > 0 ? half : -7.7, beamY, EAVE, 0, STONE);
  flat(out, 'stone', F, -7, 7, -1.2, floor, 0, STONE);
  flat(out, 'stone', F, -7.7, 7.7, 26.3, EAVE, 0, STONE);
  const n = detail === 3 ? 8 : 4;
  const hole = arch(0, r, beamY, spring, r, n);
  pierced(out, 'stone', F, -7.7, 7.7, beamY, 26.3, hole, 0, PALE);
  const outer = arch(0, r + 1.35, spring, spring, r + 1.35, n),
    inner = arch(0, r, spring, spring, r, n);
  reveal(out, 'trim', F, outer, inner, 0.3, 0.3, WHITE);
  reveal(out, 'trim', F, outer, outer, 0, 0.3, PALE);
  // The porch: floor, back, sides, ceilings and barrel vault.
  const P = F.P;
  face(out, 'stone', [P(-7, floor, 0), P(7, floor, 0), P(7, floor, back), P(-7, floor, back)], UP, PAVE);
  flat(out, 'stone', F, -7, 7, floor, beamY, back, STONE);
  pane(out, 'stone', F, hole, back, DEEP);
  for (const s of [-1, 1]) {
    face(out, 'stone', [P(s * 7, floor, 0), P(s * 7, floor, back), P(s * 7, beamY, back), P(s * 7, beamY, 0)], [0, 0, s * 1], STONE);
    face(out, 'stone', [P(s * 7, beamY, 0), P(s * 7, beamY, back), P(s * r, beamY, back), P(s * r, beamY, 0)], DOWN, SHADE);
    column(out, [P(s * 5.35, 0, -0.95)[0], P(s * 5.35, 0, -0.95)[2]], 0.72, floor, beamY, detail, { sides: 10, cap: 1.3, base: 1.1 });
    column(out, [P(s * 5.35, 0, back + 1)[0], P(s * 5.35, 0, back + 1)[2]], 0.72, floor, beamY, detail, { cap: 1.3 });
    // The entablature block the arch springs from, breaking forward.
    stud(out, 'trim', F, s > 0 ? r - 0.25 : -7.7, s > 0 ? 7.7 : -r + 0.25, 19, spring, 0, 0.45, PALE, { bottom: true });
  }
  for (let i = 0; i + 1 < hole.length; i++) {
    const [a, b] = [hole[i], hole[i + 1]];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - spring];
    face(out, 'stone', [P(...a, 0), P(...b, 0), P(...b, back), P(...a, back)], [0, i === 0 || i === hole.length - 2 ? 0 : -m[1], m[0]], i % 2 || detail < 3 ? PALE : STONE);
  }
  // Mosaic in the lunette, and the bronze door in its stone frame.
  pane(out, 'gold', F, arch(0, r - 0.5, spring, spring, r - 0.5, n).slice(1, -1), back + 0.08, rgb('5a4322'));
  if (detail === 3) {
    pane(out, 'gold', F, arch(0, 2.9, spring + 0.5, spring + 0.6, 2.9, 4), back + 0.14, rgb('b98d3c'));
    pane(out, 'gold', F, arch(0, 1.2, spring + 0.6, spring + 1.4, 1.2, 3), back + 0.2, DARK);
  }
  stud(out, 'trim', F, -2.6, 2.6, floor, 12.6, back, back + 0.5, PINK);
  stud(out, 'trim', F, -3.2, 3.2, 12.6, 13.4, back, back + 0.8, PALE, { bottom: true });
  stud(out, 'trim', F, -1.6, 1.6, 13.4, 16.4, back, back + 0.4, PINK);
  flat(out, 'glass', F, -1.5, 1.5, floor, 11.4, back + 0.58, BRONZE);
  if (detail === 3) {
    pediment(out, F, 0, 1.9, 16.4, 0.6, 2, 0.6);
    for (const [y, h] of [[6, 1.4], [7.8, 1.4], [9.6, 1.4]]) for (const s of [-1, 1]) flat(out, 'glass', F, s * 0.75 - 0.5, s * 0.75 + 0.5, y, y + h, back + 0.64, rgb('6b4e38'));
    lathe(out, 'trim', [P(0, 0, back + 0.45)[0], 0], [[14.2, 0.05, 0.9], [15, 0.05, 1.1], [15.8, 0.05, 0.9]], 8, WHITE);
    // Roundels in the spandrels, the keystone figure, panels between the pilasters.
    for (const s of [-1, 1]) {
      pane(out, 'trim', F, range(8).map((i) => [s * 6.1 + 0.95 * Math.cos(Math.PI - i * 0.7854), 24.6 + 0.95 * Math.sin(Math.PI - i * 0.7854)]), 0.12, SHADE);
      for (const [y, h] of [[7.2, 8.2], [16.4, 0.5], [18.4, 4.6]]) flat(out, 'trim', F, s * 10.9 - 0.75, s * 10.9 + 0.75, y, y + h, 0.1, WHITE);
    }
    figure(out, P(0, 23.9, 0.45), 2.2);
  }
  steps(out, detail);
}
/** The flight up from the square between two low walls. */
function steps(out, detail) {
  const [x0, x1, w] = [40.15, 45.6, 9.4],
    rise = 5.6 - SQUARE;
  const n = pick(detail, 1, 3, 6, 13);
  const F = facade([x1, 0], [0, -1]);
  for (const i of range(n)) {
    const y = SQUARE + (rise * (i + 1)) / n,
      d = (-(x1 - x0) * i) / n,
      D = (-(x1 - x0) * (i + 1)) / n;
    flat(out, 'trim', F, -w, w, i ? y - rise / n : -1.2, y, d, PALE);
    face(out, 'trim', [F.P(-w, y, d), F.P(w, y, d), F.P(w, y, D), F.P(-w, y, D)], UP, PAVE);
  }
  for (const s of [-1, 1]) block(out, 'trim', x0 - 0.2, s > 0 ? w : -w - 1.1, x1 + 0.4, s > 0 ? w + 1.1 : -w, -1.2, 5.5, PINK);
}

/** A transept end: lunette over a hooded window over a pedimented door. */
function transept(out, detail) {
  const F = facade([0.35, 28.1], [1, 0]),
    half = 13.98;
  flat(out, 'stone', F, -half, half, -1.2, EAVE, 0, STONE);
  front(out, F, half, detail, false);
  const n = pick(detail, 1, 2, 4, 6);
  const lunette = arch(0, 3.7, 19.9, 19.9, 3.7, n);
  pane(out, 'glass', F, lunette.slice(1, -1), 0.12, GLASS);
  if (detail < 2) {
    flat(out, 'glass', F, -1.4, 1.4, 11.8, 15.2, 0.12, GLASS);
    return flat(out, 'glass', F, -1.3, 1.3, 1.6, 7, 0.12, BRONZE);
  }
  const outer = arch(0, 5.4, 19.9, 19.9, 5.4, n);
  reveal(out, 'trim', F, outer, arch(0, 3.7, 19.9, 19.9, 3.7, n), 0.35, 0.12, PALE);
  reveal(out, 'trim', F, outer, outer, 0, 0.35, PALE);
  stud(out, 'trim', F, -7.5, 7.5, 19.2, 19.9, 0, 0.4, PALE, { bottom: true });
  flat(out, 'glass', F, -1.3, 1.3, 12, 15.4, 0.12, GLASS);
  stud(out, 'trim', F, -2.2, 2.2, 15.7, 16.4, 0, 0.7, PALE, { bottom: true });
  stud(out, 'trim', F, -1.9, 1.9, 11.3, 12, 0, 0.45, PALE, { bottom: true });
  for (const s of [-1, 1]) {
    stud(out, 'trim', F, s * 1.6 - 0.25, s * 1.6 + 0.25, 12, 15.7, 0, 0.3, PALE, { top: false });
    stud(out, 'trim', F, s * 2.2 - 0.35, s * 2.2 + 0.35, 1.2, 8.2, 0, 0.7, PALE, { top: false });
    if (detail === 3) {
      flat(out, 'trim', F, s * 10.9 - 0.95, s * 10.9 + 0.95, 5.2, 18.6, 0.1, WHITE);
      flat(out, 'trim', F, s * 10.9 - 0.95, s * 10.9 + 0.95, 20.2, 25.4, 0.1, WHITE);
      // Flying figures over the arch.
      pane(out, 'trim', F, [[s * 4.6 - 0.5, 23.9], [s * 4.6 - 0.2, 25.4], [s * 4.6 + 0.9, 25.7], [s * 4.6 + 1.2, 23.4]], 0.3, WHITE);
    }
  }
  flat(out, 'glass', F, -1.4, 1.4, 1.9, 7.2, 0.12, BRONZE);
  stud(out, 'trim', F, -2.7, 2.7, 7.9, 8.6, 0, 0.9, PALE, { bottom: true });
  pediment(out, F, 0, 2.9, 8.6, 1.3, detail, 1);
  stud(out, 'trim', F, -3.4, 3.4, -1.2, 1.9, 0, 1.6, PINK);
  if (detail === 3) {
    stud(out, 'trim', F, -3.4, 3.4, -1.2, 1.5, 1.6, 2.1, PINK);
    for (let u = -3; u <= 3; u++) stud(out, 'glass', F, u * 1.2 - 0.06, u * 1.2 + 0.06, 20.05, 19.9 + Math.sqrt(3.6 ** 2 - (u * 1.2) ** 2 + 0.01), 0.12, 0.2, SHADE, { top: false });
  }
}

// ------------------------------------------------------------------------------------------- the body

/** The +Z walls of the low ring between the arms, from the apse to the tower. */
const LOWER = [
  [round(86.2, 20.75), [-28.45, 21.9], [-28.45, 23.9], [-22.05, 23.9], [-22.05, 26.85], [-13.63, 26.85]],
  [[14.33, 26.9], [23.45, 26.9], [23.45, 24], [27.35, 24]],
];
const TOWER = [27.3, 18.7, 38.15, 29.35];
const SHAFT = [32.75, 24.35];

function body(out, detail) {
  for (const run of LOWER) {
    wallRun(out, 'stone', run, -1.2, LOW - 0.4, STONE);
    if (detail === 1) sweep(out, 'trim', run, [[0.4, 22.3], [0.4, LOW], [0, LOW]], PALE, { closed: false });
    else {
      sweep(out, 'trim', run, [[0.35, -1.2], [0.35, 4.6], [0, 5]], PINK, { closed: false });
      sweep(out, 'trim', run, [[0, 20], [0.2, 20.2], [0.2, 20.7], [0, 20.8]], PALE, { closed: false });
      sweep(out, 'trim', run, [[0, 22.1], [0.3, 22.4], [0.7, 23], [0.75, LOW], [-0.1, LOW]], PALE, { closed: false });
    }
    balustrade(out, run.map(([x, z]) => [x, z]), LOW, 1.4, detail);
  }
  // Bays of the low walls: a twin light over an arched window.
  for (const [a, b, us] of [
    [LOWER[0][4], LOWER[0][5], [4.3]],
    [LOWER[1][0], LOWER[1][1], [4.6]],
  ]) {
    const F = wallFace(a, b);
    for (const u of us) {
      twin(out, F, u, 16.4, 18.4, detail);
      aedicule(out, F, u, 0.95, 8.2, 11.2, detail);
      if (detail === 3) flat(out, 'glass', F, u - 0.7, u + 0.7, 2.2, 3.3, 0.42, DARK);
    }
  }
  // The arms above the low ring.
  wallRun(out, 'stone', [[-13.63, 26.8], [-13.63, 28.1]], -1.2, EAVE, STONE);
  wallRun(out, 'stone', [[14.33, 28.1], [14.33, 26.85]], -1.2, EAVE, STONE);
  const arms = [[[APSE, 14.3], [-13.63, 14.3], [-13.63, 26.9]], [[14.33, 26.9], [14.33, 14.3], [28, 14.3]]];
  for (const run of arms) wallRun(out, 'stone', run, LOW - 0.5, EAVE, STONE);
  const eaves = [[[APSE - 0.2, 14.3], [-13.63, 14.3], [-13.63, 28.1]], [[14.33, 28.1], [14.33, 14.3], [28, 14.3]]];
  for (const run of eaves)
    if (detail === 1) sweep(out, 'trim', run, [[0, 29.5], [0.6, EAVE], [-0.2, EAVE + 0.02]], PALE, { closed: false });
    else sweep(out, 'trim', run, [[0.05, 26.3], [0.3, 27.8], [0.05, 27.9], [0.05, 29.4], [0.6, 29.75], [0.65, EAVE], [-0.2, EAVE + 0.05]], PALE, { closed: false });
  if (detail === 3)
    for (const [a, b] of [[[-25, 14.3], [-14.6, 14.3]], [[15.4, 14.3], [27, 14.3]]]) {
      const F = wallFace(a, b);
      for (const s of [0.28, 0.72]) window(out, F, F.length * s, 0.8, 25.3, 27.3, 2);
    }
  // Roofs: two gables crossing under the drum.
  const e = EAVE,
    w = 14.8,
    [a, b, c] = [0.35 + 14.58, 0.35 - 14.58, 0.35],
    q = (slot, p, dir, tint = LEAD) => face(out, slot, p, dir, tint);
  const S = detail === 1 ? 0.9 : 1.15;
  q('copper', [[a, e, w], [40.15 + S, e, w], [40.15 + S, RIDGE, 0], [c, RIDGE, 0]], [0, 1, 1]);
  q('copper', [[b, e, w], [c, RIDGE, 0], [APSE - 0.35, RIDGE, 0], [APSE - 0.35, e, w]], [0, 1, 1]);
  q('copper', [[a, e, w], [c, RIDGE, 0], [c, RIDGE, 28.1 + S], [a, e, 28.1 + S]], [1, 1, 0]);
  q('copper', [[b, e, w], [c, RIDGE, 0], [c, RIDGE, 28.1 + S], [b, e, 28.1 + S]], [-1, 1, 0]);
  if (detail === 3) {
    // Skylights and the ridge caps.
    for (const [x, y, z, n] of [[24, 0, 7.4, 0], [33.5, 0, 7.4, 0]]) {
      const Y = RIDGE - ((RIDGE - e) * z) / w + 0.12;
      q('copper', [[x - 1, Y + 0.35, z - 0.9 - n], [x + 1, Y + 0.35, z - 0.9], [x + 1, Y - 0.35 + y, z + 0.9], [x - 1, Y - 0.35, z + 0.9]], UP, IRON);
    }
  }
  // Low roofs.
  q('copper', [[-28.45, LOW, 14.3], [-13.63, LOW, 14.3], [-13.63, LOW, 26.85], [-28.45, LOW, 26.85].map((v, i) => (i === 2 ? 23.9 : v)), ], UP, LEAD);
  q('copper', [[-22.05, LOW + 0.01, 23.8], [-13.63, LOW + 0.01, 23.8], [-13.63, LOW + 0.01, 26.85], [-22.05, LOW + 0.01, 26.85]], UP, LEAD);
  q('copper', [[14.33, LOW, 14.3], [27.35, LOW, 14.3], [27.35, LOW, 24], [14.33, LOW, 24]], UP, LEAD);
  q('copper', [[14.33, LOW, 24], [23.45, LOW, 24], [23.45, LOW, 26.9], [14.33, LOW, 26.9]], UP, LEAD);
}

/** The block a tower stands on, and the recessed bay between it and the entrance. */
function towerBase(out, detail) {
  const [x0, z0, x1, z1] = TOWER;
  const ring = [[x0, 14.2], [x0, z1], [x1, z1], [x1, z0], [37.5, z0], [37.5, 14.2]];
  wallRun(out, 'stone', ring, -1.2, EAVE, STONE);
  wallRun(out, 'stone', [[37.5, 14.2], [40.15, 14.2]], -1.2, EAVE, STONE);
  face(out, 'copper', ring.map(([x, z]) => [x, EAVE, z]).filter((_, i) => i !== 4 && i !== 3 && i !== 5).concat([[x1, EAVE, 14.2]]), UP, LEAD);
  const street = [[x0, 24], ...ring.slice(1), [40.15 - 0.6, 14.2]];
  if (detail === 1) {
    sweep(out, 'trim', street, [[0.6, 29.3], [0.6, EAVE], [-0.1, EAVE]], PALE, { closed: false });
  } else {
    sweep(out, 'trim', street, [[0.4, -1.2], [0.4, 4.5], [0, 4.9]], PINK, { closed: false });
    sweep(out, 'trim', [[x0, z0], ...ring.slice(1), [40.1, 14.2]], [[0, 26.2], [0.25, 26.4], [0.25, 27], [0.05, 27.2]], PALE, { closed: false });
    sweep(out, 'trim', [[x0, z0], ...ring.slice(1), [40.1, 14.2]], [[0.05, 29.1], [0.4, 29.5], [0.85, 29.8], [0.9, EAVE], [-0.1, EAVE + 0.03]], PALE, { closed: false });
  }
  const faces = [
    [wallFace([x1, z1], [x1, z0]), 5.33, true],
    [wallFace([x0, z1], [x1, z1]), 5.4, false],
    [wallFace([37.5, z0], [37.5, 14.2]), 2.25, false],
  ];
  for (const [F, u, niche] of faces) {
    twin(out, F, u, 20, 22, detail);
    aedicule(out, F, u, 0.95, 9.2, 12.7, detail, { niche });
    if (detail === 3) {
      flat(out, 'trim', F, u - 1.3, u + 1.3, 5.7, 7.4, 0.1, WHITE);
      for (const k of [-0.7, 0.7]) flat(out, 'glass', F, u + k - 0.45, u + k + 0.45, 27.7, 28.5, 0.12, DARK);
      modillions(out, F, 0.3, F.length - 0.3, 29.5, 0, 0.7);
    }
  }
}

/** A bell tower above the cornice. */
function tower(out, detail) {
  const [cx, cz] = SHAFT;
  const square = (h) => [[cx - h, cz + h], [cx + h, cz + h], [cx + h, cz - h], [cx - h, cz - h]];
  const sides = (h) => range(4).map((i) => { const p = square(h); return wallFace(p[i], p[(i + 1) % 4]); });
  const corner = (d) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [cx + a * d, cz + b * d]);
  const run = (slot, h, y, Y, c) => wallRun(out, slot, [...square(h), square(h)[0]], y, Y, c);
  // First stage: louvred arches between columns under pediments, obelisks at the corners.
  run('stone', 4.15, EAVE, 45.4, STONE);
  for (const F of sides(4.15)) {
    const u = 4.15;
    window(out, F, u, 1.15, 32.4, 36.3, detail, { color: DARK });
    if (detail > 1) {
      for (const s of [-1, 1]) {
        const p = F.P(u + s * 1.95, 0, 0.42);
        stud(out, 'trim', F, u + s * 1.95 - 0.5, u + s * 1.95 + 0.5, EAVE, 32.2, 0, 0.95, PALE);
        column(out, [p[0], p[2]], 0.36, 32.2, 37.9, detail, { cap: 0.6, base: 0.5, sides: 6 });
      }
      stud(out, 'trim', F, u - 2.7, u + 2.7, 37.9, 38.7, 0, 1, PALE, { bottom: true, top: false });
      pediment(out, F, u, 2.95, 38.7, 1.2, detail, 1.15);
      if (detail === 3) for (const k of range(5)) flat(out, 'glass', F, u - 1.1, u + 1.1, 33 + k * 0.85, 33.35 + k * 0.85, 0.14, DEEP);
    } else pediment(out, F, u, 2.9, 38.4, 1.4, 1, 0.5);
    // The clock.
    const c = 42.7;
    const disc = (r, m) => range(m).map((i) => [u + r * Math.cos(Math.PI - (i * 2 * Math.PI) / m), c + r * Math.sin(Math.PI - (i * 2 * Math.PI) / m)]);
    if (detail > 1) flat(out, 'trim', F, u - 1.6, u + 1.6, c - 1.6, c + 1.6, 0.1, WHITE);
    pane(out, 'glass', F, disc(detail === 1 ? 1.5 : 1.25, detail === 3 ? 16 : 8), 0.18, DARK);
    if (detail === 3) {
      for (const i of range(12)) {
        const a = (i * Math.PI) / 6,
          [s, k] = [Math.sin(a), Math.cos(a)];
        const p = (r, w) => [u + r * s + w * k, c + r * k - w * s];
        pane(out, 'gold', F, [p(0.82, -0.08), p(1.15, -0.08), p(1.15, 0.08), p(0.82, 0.08)], 0.24, GOLD);
      }
      for (const [a, r, w] of [[1.9, 1, 0.07], [0.7, 0.7, 0.1]]) {
        const [s, k] = [Math.sin(a), Math.cos(a)];
        const p = (q, v) => [u + q * s + v * k, c + q * k - v * s];
        pane(out, 'gold', F, [p(-0.2, -w), p(r, -w), p(r, w), p(-0.2, w)], 0.27, GOLD);
      }
    }
  }
  if (detail > 1) {
    sweep(out, 'trim', square(4.15), [[0, 38.7], [0.35, 38.9], [0.4, 39.4], [0, 39.6]], PALE);
    for (const p of corner(5)) {
      block(out, 'trim', p[0] - 0.65, p[1] - 0.65, p[0] + 0.65, p[1] + 0.65, EAVE, 32, PALE);
      pinnacle(out, 'trim', p, 0.62, 32, 32.8, 37.2, WHITE, { wide: 1 });
    }
  }
  sweep(out, 'trim', square(4.15), detail === 1 ? [[0, 45.3], [0.8, 46.6], [-0.3, 46.8]] : [[0, 45.3], [0.35, 45.7], [0.8, 46.2], [0.85, 46.8], [-0.4, 46.8]], PALE);
  if (detail === 3) for (const F of sides(4.15)) modillions(out, F, 0, 8.3, 46.15, 0.05, 0.75, 0.9);
  // The belfry, open on all sides.
  const h = 3.4,
    top = 55.8;
  run('stone', 3.75, 46.75, 48.7, PALE);
  face(out, 'stone', square(3.75).map(([x, z]) => [x, 48.7, z]), UP, PALE);
  const hole = arch(h, 1.2, 48.7, 53.6, 1.2, detail === 3 ? 4 : 2);
  if (detail < 3) run('stone', h, 48.7, top, STONE);
  for (const F of sides(h)) {
    if (detail === 3) {
      pierced(out, 'stone', F, 0, 2 * h, 48.7, top, hole, 0, STONE);
      pierced(out, 'stone', F, 0.9, 2 * h - 0.9, 48.7, 55.4, hole, -0.9, SHADE, true);
      reveal(out, 'stone', F, hole, hole, 0, -0.9, SHADE);
      stud(out, 'trim', F, h - 1.2, h + 1.2, 48.7, 49.9, -0.5, -0.2, RED);
      quad4(out, 'trim', F.P(h + 1.2, 48.7, -0.5), F.P(h - 1.2, 48.7, -0.5), F.P(h - 1.2, 49.9, -0.5), F.P(h + 1.2, 49.9, -0.5), RED);
      for (const k of [-1, 1]) flat(out, 'trim', F, h + k * 2.6 - 0.6, h + k * 2.6 + 0.6, 47.2, 48.3, 0.4, RED);
      flat(out, 'trim', F, h - 1.2, h + 1.2, 47.2, 48.3, 0.4, RED);
    } else pane(out, 'glass', F, hole, 0.12, DARK);
    if (detail > 1) for (const s of [-1, 1]) {
      const p = F.P(h + s * 1.85, 0, 0.36);
      column(out, [p[0], p[2]], 0.36, 48.7, 55.8, detail, { cap: 0.7, base: 0.5, sides: 6 });
    }
    pediment(out, F, h, 2.7, 57, 1.2, detail, 0.75);
  }
  if (detail === 3) face(out, 'stone', square(h - 0.9).map(([x, z]) => [x, 55.4, z]), DOWN, SHADE);
  sweep(out, 'trim', square(h), detail === 1 ? [[0.1, 55.6], [0.75, 57.1], [-0.6, 57.2]] : [[0, top - 0.1], [0.45, top], [0.45, 56.5], [0.8, 56.7], [0.8, 57.1], [-0.9, 57.2]], PALE);
  if (detail > 1) for (const p of corner(4.05)) vase(out, p, 46.8, 4.6);
  if (detail > 1) for (const p of corner(3.45)) vase(out, p, 57.1, 3.7);
  // Drum, dark dome, gilded lantern and spike.
  const n = pick(detail, 6, 8, 10, 16);
  lathe(out, 'stone', SHAFT, [[57, 3.05, 3.05], [61.2, 3.05, 3.05]], n, STONE, { capTop: false });
  lathe(out, 'trim', SHAFT, [[61.1, 3.05, 3.05], [61.7, 3.65, 3.65], [62, 3.65, 3.65], [62.5, 3.3, 3.3]], n, WHITE);
  if (detail === 3) for (const i of range(8)) {
    const a = (i + 0.5) * 45 * rad,
      F = facade([cx + 2.95 * Math.cos(a), cz + 2.95 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    pane(out, 'glass', F, range(6).map((k) => [0.34 * Math.cos(Math.PI - k * 1.0472), 59.6 + 0.34 * Math.sin(Math.PI - k * 1.0472)]), 0.2, DARK);
  }
  lathe(out, 'copper', SHAFT, [[62.45, 3.25, 3.25], [64, 3.1, 3.1], [65.4, 2.55, 2.55], [66.4, 1.75, 1.75], [66.9, 1.2, 1.2]].filter((_, i) => detail > 1 || i % 2 === 0), n, IRON, { capTop: false });
  if (detail === 1) {
    lathe(out, 'copper', SHAFT, [[66.6, 1.25, 1.25], [70.6, 1.1, 1.1], [73, 0.3, 0.3]], 6, IRON, { capTop: false });
    return lathe(out, 'gold', SHAFT, [[72.8, 0.35, 0.35], [77.8, 0, 0]], 3, GOLD);
  }
  const m = detail === 3 ? 8 : 6;
  lathe(out, 'gold', SHAFT, [[66.7, 1.2, 1.2], [67.3, 1.5, 1.5], [67.8, 1.5, 1.5], [68, 1.05, 1.05]], m, GOLD, { capTop: false });
  lathe(out, 'copper', SHAFT, [[67.9, 1.05, 1.05], [70.5, 1, 1], [70.7, 1.5, 1.5], [71, 1.5, 1.5], [72.3, 1, 1], [73.2, 0.35, 0.35]], m, IRON, { capTop: false });
  if (detail === 3) for (const i of range(8)) {
    const a = (i + 0.5) * 45 * rad,
      F = facade([cx + 0.96 * Math.cos(a), cz + 0.96 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    flat(out, 'glass', F, -0.2, 0.2, 68.4, 70, 0.08, rgb('9fb0bd'));
  }
  spike(out, SHAFT, 73.1, 77.8, 0.42, m);
}
/** Gilded ball, stem and cross. */
function spike(out, [x, z], y, Y, r, n) {
  const h = Y - y;
  lathe(out, 'gold', [x, z], [[y, r * 0.8, r * 0.8], [y + h * 0.12, r, r], [y + h * 0.25, r * 0.45, r * 0.45], [y + h * 0.4, r * 0.65, r * 0.65], [y + h * 0.5, r * 0.28, r * 0.28], [y + h * 0.7, r * 0.25, r * 0.25]], n, GOLD);
  beam(out, 'gold', [x, y + h * 0.7, z], [x, Y, z], 0.2, 0.2, GOLD);
  beam(out, 'gold', [x, y + h * 0.88, z - h * 0.1], [x, y + h * 0.88, z + h * 0.1], 0.2, 0.2, GOLD);
}

// ------------------------------------------------------------------------------------------- the apse

function apse(out, detail) {
  const R = 20.75,
    axes = range(12).map((k) => -82.5 + 15 * k);
  const facets = detail === 1 ? [-86, -67.5, -45, -22.5, 0, 22.5, 45, 67.5, 86] : [-86.2, ...axes, 86.2];
  const fine = detail === 3 ? [-86.2, ...range(23).map((k) => -82.5 + 7.5 * k), 86.2] : facets;
  const wall = facets.map((t) => round(t, R)),
    path = fine.map((t) => round(t, R));
  wallRun(out, 'stone', wall, detail === 1 ? -1.2 : 6, LOW - 0.4, STONE);
  if (detail === 1) {
    sweep(out, 'trim', wall, [[1.2, -1.2], [1.2, 6.9], [0, 7]], PINK, { closed: false });
    sweep(out, 'trim', wall, [[0, 20.3], [1.1, 20.5], [1.1, LOW], [-0.2, LOW]], PALE, { closed: false });
  } else {
    sweep(out, 'trim', path, [[1.25, -1.2], [1.25, 3.4, PINK], [0.95, 3.6, PINK], [0.95, 6.3], [1.15, 6.5], [1.15, 6.9], [0, 7]], PALE, { closed: false });
    sweep(out, 'trim', path, [[0, 20.2], [1.05, 20.3], [1.05, 21.3], [0.9, 21.4], [0.9, 22.5], [1.4, 22.9], [1.55, LOW], [-0.3, LOW]], PALE, { closed: false });
    sweep(out, 'trim', wall, [[0, 14.9], [0.2, 15], [0.2, 15.5], [0, 15.6]], PALE, { closed: false });
  }
  balustrade(out, detail === 1 ? wall : path.map(([x, z]) => [x, z]), LOW, 1.5, detail, { posts: 3 });
  for (const t of axes) {
    if (detail === 1) {
      const F = facade(round(t, R), [Math.sin(t * rad), Math.cos(t * rad)]);
      stud(out, 'trim', F, -0.75, 0.75, 6.9, 20.4, 0, 0.7, PALE, { top: false });
      continue;
    }
    column(out, round(t, R + 0.35), 0.7, 6.9, 20.3, detail, { sides: 8, cap: 0.9, base: 1 });
    const F = facade(round(t, R), [Math.sin(t * rad), Math.cos(t * rad)]);
    stud(out, 'trim', F, -1.1, 1.1, -1.2, 6.95, 0.5, 1.45, PALE);
    stud(out, 'trim', F, -0.5, 0.5, LOW, 25.3, -0.45, 0.2, PALE);
    quad4(out, 'trim', F.P(0.5, LOW, -0.45), F.P(-0.5, LOW, -0.45), F.P(-0.5, 25.3, -0.45), F.P(0.5, 25.3, -0.45), PALE);
    if (detail === 3) {
      figure(out, F.P(0, 25.3, -0.12), 3, { sides: 6 });
      stud(out, 'trim', F, -1.05, 1.05, 19.55, 20, 0.2, 1.1, WHITE, { bottom: true });
    } else pinnacle(out, 'trim', [F.P(0, 0, -0.1)[0], F.P(0, 0, -0.1)[2]], 0.42, 25.3, 27.4, 28.4, WHITE, { wide: 1 });
  }
  // Bays: arched window below, twin light above, cellar windows in the plinth.
  for (const k of range(11)) {
    const F = wallFace(round(axes[k], R), round(axes[k + 1], R)),
      u = F.length / 2;
    if (detail === 1) {
      const G = facade(round(axes[k] + 7.5, R), [Math.sin((axes[k] + 7.5) * rad), Math.cos((axes[k] + 7.5) * rad)]);
      flat(out, 'glass', G, -0.9, 0.9, 9.4, 14, 0.2, GLASS);
      flat(out, 'glass', G, -0.9, 0.9, 16.8, 19.2, 0.2, GLASS);
      continue;
    }
    window(out, F, u, 0.9, 9.6, 13.2, detail, { frame: 0.4 });
    twin(out, F, u, 16.7, 18.2, detail);
    if (detail === 3) for (const s of [-1, 1]) flat(out, 'glass', F, u + s * 0.8 - 0.5, u + s * 0.8 + 0.5, 1.9, 2.9, 1.6, DARK);
  }
  // The ring's roof and the half drum of the sanctuary inside it.
  const r = 10.8,
    n = pick(detail, 5, 6, 9, 9),
    ts = range(n + 1).map((k) => -90 + (180 * k) / n);
  for (let i = 0; i + 1 < facets.length; i++) {
    const [a, b] = [round(facets[i], R + 0.1), round(facets[i + 1], R + 0.1)];
    const [c, e] = [round(facets[i + 1], r - 0.6), round(facets[i], r - 0.6)];
    face(out, 'copper', [[a[0], LOW, a[1]], [b[0], LOW, b[1]], [c[0], 24.6, c[1]], [e[0], 24.6, e[1]]], UP, LEAD);
  }
  for (const s of [-1, 1]) {
    const a = round(s * 86.2, R + 0.1),
      b = round(s * 86.2, r - 0.6);
    face(out, 'copper', [[a[0], LOW, a[1]], [APSE, LOW, a[1]], [APSE, 24.6, b[1]], [b[0], 24.6, b[1]]], UP, LEAD);
  }
  const inner = ts.map((t) => round(t, r));
  wallRun(out, 'stone', inner, LOW, 31.4, STONE);
  sweep(out, 'trim', inner, detail === 1 ? [[0, 30.8], [0.8, 32.2], [0, 32.4]] : [[0, 30.4], [0.3, 30.6], [0.3, 31.2], [0.8, 31.6], [0.85, 32.2], [0, 32.4]], PALE, { closed: false });
  for (let i = 0; i < n; i++) {
    const [a, b] = [inner[i], inner[i + 1]];
    const o = 0.6;
    const [A, B] = [round(ts[i], r + o), round(ts[i + 1], r + o)];
    face(out, 'copper', [[A[0], 32.3, A[1]], [B[0], 32.3, B[1]], [APSE - 0.05, 35, 0]], UP, LEAD);
    if (detail < 2) continue;
    const F = wallFace(a, b),
      u = F.length / 2;
    window(out, F, u, 1, 26, 28.6, detail, { frame: 0.3, color: DARK });
    const p = round(ts[i], r + 0.2);
    column(out, p, 0.36, 25.4, 30.5, detail, { sides: 6, cap: 0.7, base: 0.5 });
  }
  // The gable the half drum leans on, with its figure.
  const F = facade([APSE, 0], [0, 1]);
  fan(out, 'stone', [[-14.3, LOW - 0.5], [14.3, LOW - 0.5], [14.3, EAVE], [0, RIDGE - 0.1], [-14.3, EAVE]].map(([u, y]) => F.P(u, y, 0)), STONE);
  if (detail > 1) {
    for (const s of [-1, 1]) {
      const q = [[s * 14.8, EAVE], [0, RIDGE], [0, RIDGE - 0.8], [s * 12.8, EAVE]];
      face(out, 'trim', q.map(([u, y]) => F.P(u, y, 0.35)), out3(F), PALE);
      face(out, 'trim', [F.P(...q[2], 0), F.P(...q[2], 0.35), F.P(...q[3], 0.35), F.P(...q[3], 0)], DOWN, SHADE);
    }
    figure(out, F.P(0, RIDGE - 0.1, -0.3), 3.4, { sides: detail === 3 ? 6 : 4 });
  }
}

/** The little domed turrets beside the apse. */
function turret(out, detail) {
  const [cx, cz, h] = [-25.25, 20.55, 3.2];
  const sq = (r) => [[cx - r, cz + r], [cx + r, cz + r], [cx + r, cz - r], [cx - r, cz - r]];
  const p = sq(h);
  wallRun(out, 'stone', [...p, p[0]], LOW - 0.2, detail === 3 ? 25.2 : 30.3, STONE);
  for (const i of range(4)) {
    const F = wallFace(p[i], p[(i + 1) % 4]);
    if (detail === 3) {
      face(out, 'stone', sq(h).map(([x, z]) => [x, 25.2, z]), UP, PAVE);
      const holes = [arch(h - 1.05, 0.8, 25.2, 28, 0.8, 3), arch(h + 1.05, 0.8, 25.2, 28, 0.8, 3)];
      pierced(out, 'stone', F, 0, h, 25.2, 30.3, holes[0], 0, STONE);
      pierced(out, 'stone', F, h, 2 * h, 25.2, 30.3, holes[1], 0, STONE);
      pierced(out, 'stone', F, 0.6, h, 25.2, 30, holes[0], -0.6, SHADE, true);
      pierced(out, 'stone', F, h, 2 * h - 0.6, 25.2, 30, holes[1], -0.6, SHADE, true);
      for (const q of holes) reveal(out, 'stone', F, q, q, 0, -0.6, SHADE);
      stud(out, 'trim', F, 0.2, 2 * h - 0.2, 27.7, 28, 0, 0.12, PALE, { bottom: true });
    } else for (const s of [-1, 1]) pane(out, 'glass', F, arch(h + s * 1.05, 0.75, 25.4, 28, 0.75, detail), 0.12, DARK);
    pediment(out, F, h, h + 0.45, 30.6, 1.5, detail, 0.45);
  }
  if (detail === 3) face(out, 'stone', sq(h - 0.6).map(([x, z]) => [x, 30, z]), DOWN, SHADE);
  sweep(out, 'trim', sq(h), [[0, 30], [0.4, 30.3], [0.45, 30.7], [-0.8, 30.8]], PALE);
  // Roof of the cross gables, then the round drum and striped dome.
  for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const e = h + 0.45;
    face(out, 'copper', [[cx + a * e, 30.85, cz + b * e], [cx + a * e, 32.3, cz], [cx, 32.3, cz]], [0, 1, 0], LEAD);
    face(out, 'copper', [[cx + a * e, 30.85, cz + b * e], [cx, 32.3, cz], [cx, 32.3, cz + b * e]], [0, 1, 0], LEAD);
  }
  const n = pick(detail, 6, 8, 10, 16);
  lathe(out, 'stone', [cx, cz], [[31, 2.45, 2.45], [33.8, 2.45, 2.45]], n, STONE, { capTop: false });
  lathe(out, 'trim', [cx, cz], [[33.6, 2.45, 2.45], [34.1, 2.95, 2.95], [34.4, 2.95, 2.95], [34.5, 2.7, 2.7]], n, PALE, { capTop: false });
  const dome = [[34.45, 2.7], [35.2, 2.6], [35.9, 2.3], [36.6, 1.8], [37.2, 1.1], [37.7, 0.65]];
  for (let i = 0; i + 1 < dome.length; i++) {
    if (detail < 2 && i % 2) continue;
    const e = detail < 2 ? Math.min(i + 2, dome.length - 1) : i + 1;
    lathe(out, 'trim', [cx, cz], [dome[i], dome[e]].map(([y, r]) => [y, r, r]), n, i % 2 ? SHADE : WHITE, { capTop: false });
  }
  if (detail === 1) return pinnacle(out, 'trim', [cx, cz], 0.6, 37.3, 37.3, 43, WHITE, { wide: 1 });
  lathe(out, 'trim', [cx, cz], [[37.6, 0.8, 0.8], [38.3, 0.5, 0.5], [39.6, 0.62, 0.62], [40.3, 0.3, 0.3], [42, 0.15, 0.15]], 6, WHITE);
  lathe(out, 'gold', [cx, cz], [[41.9, 0.2, 0.2], [42.3, 0.32, 0.32], [42.7, 0.1, 0.1], [44, 0.04, 0.04]], 6, GOLD);
}

// -------------------------------------------------------------------------------------------- the dome

/** The drum's plan: arcs of three facets on the axes, flat piers on the diagonals; `g` moves it out. */
function drumPlan() {
  const ring = [];
  for (const q of [0, 1, 2, 3]) {
    // Counterclockwise from above in the sense `offset` wants: angles run down.
    const at = (deg, r) => [r * Math.cos((deg - 90 * q) * rad), r * Math.sin((deg - 90 * q) * rad)];
    for (const t of [30.4, 11.6, -11.6, -30.4]) ring.push(at(t, 12.35));
    const [d, w] = [14.9, 3.1];
    for (const s of [1, -1]) {
      const a = (-45 - 90 * q) * rad;
      ring.push([d * Math.cos(a) - s * w * Math.sin(a), d * Math.sin(a) + s * w * Math.cos(a)]);
    }
  }
  return ring;
}

function drum(out, detail) {
  const ring = drumPlan();
  const wall = (y, Y, c) => wallRun(out, 'stone', [...ring, ring[0]], y, Y, c);
  if (detail === 1) {
    wall(29, 53, STONE);
    sweep(out, 'trim', ring, [[0.9, 29], [0.9, 38], [0, 38.5]], STONE);
    sweep(out, 'trim', ring, [[0, 51.5], [1.1, 53.5], [-0.5, 53.5]], PALE);
  } else {
    wall(38, 53.4, STONE);
    sweep(out, 'trim', ring, [[1.1, 29], [1.1, 36.6], [1.3, 36.8], [1.3, 37.5], [0.7, 38.1], [0.35, 38.4], [0.35, 41.2], [0.5, 41.4], [0.5, 42], [0, 42.1]], PALE);
    sweep(out, 'trim', ring, [[0, 50.6], [0.35, 50.8], [0.35, 51.9], [0.7, 52.4], [1.15, 52.8], [1.25, 53.5], [-0.6, 53.5]], PALE);
  }
  if (!out.addCap('copper', 'palette:#ffffff', ring, [], () => 53.45, [0, 1, 0], (p) => p, PAVE)) throw new Error('drum deck');
  balustrade(out, offset(ring, 0.75), 53.5, detail === 1 ? 2.2 : 2.3, detail, { closed: true, posts: 4 });
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b),
      u = F.length / 2,
      k = i % 6;
    if (k < 3) {
      window(out, F, u, 1.2, 42.7, 47.6, detail, { frame: 0.35 });
      if (detail === 3) {
        // Glazing bars and the garland over the window.
        for (const y of [44, 45.3, 46.6]) stud(out, 'glass', F, u - 1.2, u + 1.2, y, y + 0.1, 0.05, 0.14, SHADE, { bottom: true });
        for (const s of [-0.4, 0.4]) stud(out, 'glass', F, u + s - 0.05, u + s + 0.05, 42.7, 48.4, 0.05, 0.14, SHADE, { top: false });
        flat(out, 'trim', F, u - 1.4, u + 1.4, 49.5, 50.3, 0.1, WHITE);
      }
      // Pilasters between the windows.
      if (detail > 1 && k < 2) {
        const G = facade(b, [F.along[0] + wallFace(b, ring[i + 2]).along[0], F.along[1] + wallFace(b, ring[i + 2]).along[1]]);
        stud(out, 'trim', G, -0.55, 0.55, 42, 49.6, -0.1, 0.35, PALE, { top: false });
        stud(out, 'trim', G, -0.7, 0.7, 49.6, 50.7, -0.1, 0.55, WHITE, { bottom: true, top: false });
      }
    }
    if (k === 4) {
      // A diagonal pier: seated evangelist in a niche between two columns.
      const niche = arch(u, 1.25, 42.6, 47.6, 1.25, detail === 3 ? 4 : 2);
      pane(out, 'glass', F, niche, detail === 1 ? 0.14 : 0.08, detail === 1 ? DEEP : SHADE);
      if (detail === 1) return;
      if (detail === 3) {
        reveal(out, 'trim', F, arch(u, 1.55, 42.6, 47.6, 1.55, 4), niche, 0.22, 0.22, PALE);
        reveal(out, 'trim', F, arch(u, 1.55, 42.6, 47.6, 1.55, 4), arch(u, 1.55, 42.6, 47.6, 1.55, 4), 0, 0.22, PALE);
      }
      stud(out, 'trim', F, u - 0.9, u + 0.9, 42.4, 43.8, 0, 0.95, PALE);
      figure(out, F.P(u, 43.4, 0.55), 3.9, { sides: detail === 3 ? 7 : 5 });
      for (const s of [-1, 1]) {
        const p = F.P(u + s * 2.45, 0, 0.3);
        column(out, [p[0], p[2]], 0.5, 42, 50.7, detail, { cap: 1.2, base: 0.7, sides: 8 });
      }
      for (const s of [-1, 1]) {
        const p = F.P(u + s * 2.9, 0, 0.55);
        vase(out, [p[0], p[2]], 55.7, 2.1, IRON, 'copper');
      }
    }
  });
}

function cupola(out, detail) {
  const n = pick(detail, 8, 16, 24, 32),
    turn = Math.PI / n;
  const turnTo = { rotation: turn, capTop: false };
  const L = (slot, layers, color, m = n) => lathe(out, slot, [0, 0], layers.map(([y, r]) => [y, r, r]), m, color, m === n ? turnTo : { rotation: Math.PI / m, capTop: false });
  L('stone', [[53.3, 12.1], [59.2, 12.1]], STONE);
  L('trim', detail === 1 ? [[58.8, 12.1], [60, 12.8]] : [[58.7, 12.1], [59, 12.4], [59.5, 12.7], [60, 12.8]], PALE);
  const shell = [[60, 12.8], [60.9, 11.75], [61.8, 11.35], [63.4, 11], [65.4, 10.3], [67.3, 9.4], [69, 8.4], [70.7, 7.1], [72.2, 5.75], [73.4, 4.85]];
  L('copper', detail === 1 ? shell.filter((_, i) => [0, 1, 3, 5, 7, 9].includes(i)) : shell, DOME);
  // Attic windows on eight sides; dormers on four.
  for (const i of range(8)) {
    const a = i * 45 * rad,
      F = facade([12.05 * Math.cos(a), 12.05 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    flat(out, 'glass', F, -0.85, 0.85, 56.5, 58.3, detail === 1 ? 0.2 : 0.16, GLASS);
    if (detail > 1) {
      for (const s of [-1, 1]) stud(out, 'trim', F, s * 1.15 - 0.25, s * 1.15 + 0.25, 56.1, 58.7, -0.1, 0.4, PALE, { top: false });
      stud(out, 'trim', F, -1.5, 1.5, 55.8, 56.3, -0.2, 0.45, PALE, { bottom: true });
      const G = facade(F.P(0, 0, 0).filter((_, k) => k !== 1), F.along);
      pediment(out, G, 0, 1.9, 58.7, 0.95, detail, 1.05);
    }
    // Paired ribs.
    if (detail > 1) for (const g of detail === 3 ? [-1.5, 1.5] : [0]) {
      const b = (i * 45 + 22.5 + g) * rad;
      for (let k = 1; k + 1 < shell.length; k++) {
        const [[y, r], [Y, R]] = [shell[k], shell[k + 1]];
        const w = detail === 3 ? 0.14 : 0.35,
          q = 0.14;
        const T = [Math.sin(b), -Math.cos(b)];
        const v = (rr, s, yy) => [rr * Math.cos(b) + T[0] * s, yy, rr * Math.sin(b) + T[1] * s];
        quad4(out, 'copper', v(r + q, -w, y), v(r + q, w, y), v(R + q, w, Y), v(R + q, -w, Y), RIB);
        if (detail < 3) continue;
        quad4(out, 'copper', v(r - 0.1, -w, y), v(r + q, -w, y), v(R + q, -w, Y), v(R - 0.1, -w, Y), RIB);
        quad4(out, 'copper', v(r + q, w, y), v(r - 0.1, w, y), v(R - 0.1, w, Y), v(R + q, w, Y), RIB);
      }
    }
    if (i % 2) continue;
    // A dormer on the axis.
    const D = facade([9.2 * Math.cos(a), 9.2 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    if (detail === 1) {
      stud(out, 'copper', D, -0.9, 0.9, 64, 67.4, 0, 2, RIB);
      continue;
    }
    stud(out, 'copper', D, -0.85, 0.85, 63.8, 66.6, -0.5, 1.7, RIB, { bottom: true });
    flat(out, 'glass', D, -0.5, 0.5, 64.3, 66.2, 1.76, DARK);
    pediment(out, facade(D.P(0, 0, -0.6).filter((_, k) => k !== 1), D.along), 0, 1.15, 66.6, 0.65, 2, 2.45, 'copper', RIB);
  }
  // Gallery and lantern, almost black.
  const m = pick(detail, 6, 8, 12, 16);
  if (detail === 1) {
    L('copper', [[73.2, 4.95], [75.2, 4.4], [76.4, 5], [78.3, 4.8], [78.3, 3.1]], IRON, m);
    L('copper', [[78.2, 3], [85, 2.9], [85.2, 3.5], [87, 2.3], [90.6, 0.4]], IRON, m);
    for (const i of range(4)) {
      const a = i * 90 * rad;
      const F = facade([2.75 * Math.cos(a), 2.75 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      flat(out, 'glass', F, -0.7, 0.7, 79.9, 83, 0.35, rgb('93a5b2'));
    }
    return lathe(out, 'gold', [0, 0], [[90.5, 0.5, 0.5], [91.4, 0.5, 0.5], [96, 0, 0]], 4, GOLD);
  }
  L('copper', [[73.3, 4.9], [73.7, 5], [73.9, 4.55], [75.1, 4.4], [75.6, 4.95], [76.4, 5.1], [76.4, 4.2]], IRON, m);
  const rail = range(m).map((i) => {
    const a = (-(i + 0.5) / m) * Math.PI * 2;
    return [4.95 * Math.cos(a), 4.95 * Math.sin(a)];
  });
  balustrade(out, rail, 76.35, 1.75, detail, { closed: true, posts: 9, color: IRON, slot: 'copper', fill: rgb('23272a') });
  face(out, 'copper', rail.map(([x, z]) => [x * 0.99, 76.42, z * 0.99]), UP, IRON);
  L('copper', [[76.4, 3.15], [79.5, 3], [79.7, 3.25], [79.9, 3.25]], IRON, 8);
  face(out, 'copper', range(8).map((i) => { const a = (i + 0.5) * 45 * rad; return [3.25 * Math.cos(a), 79.9, 3.25 * Math.sin(a)]; }), UP, IRON);
  // Eight posts carry arches; the light shows through.
  for (const i of range(8)) {
    const a = (i + 0.5) * 45 * rad,
      b = i * 45 * rad;
    lathe(out, 'copper', [2.75 * Math.cos(a), 2.75 * Math.sin(a)], [[79.8, 0.48, 0.48], [83.5, 0.42, 0.42]], detail === 3 ? 6 : 4, IRON, { capTop: false });
    if (detail < 3) continue;
    const F = facade([2.62 * Math.cos(b), 2.62 * Math.sin(b)], [Math.sin(b), -Math.cos(b)]);
    const hole = arch(0, 0.68, 82.2, 82.5, 0.68, 3);
    pierced(out, 'copper', F, -1.08, 1.08, 82.2, 83.5, hole, 0.05, IRON);
    pierced(out, 'copper', F, -1.08, 1.08, 82.2, 83.5, hole, -0.2, IRON, true);
    flat(out, 'gold', F, -0.7, 0.7, 83.7, 84, 0.62, GOLD);
    vase(out, [3.3 * Math.cos(a), 3.3 * Math.sin(a)], 85.2, 1.9, IRON, 'copper');
  }
  lathe(out, 'copper', [0, 0], [[83.4, 3.05, 3.05], [84.4, 3.05, 3.05], [84.7, 3.55, 3.55], [85.2, 3.6, 3.6], [85.3, 2.75, 2.75], [86.6, 2.5, 2.5], [87.8, 1.8, 1.8], [88.5, 1.05, 1.05], [89.6, 0.7, 0.7], [90.6, 0.35, 0.35]], 8, IRON, { capTop: false, capBottom: true, rotation: Math.PI / 8 });
  spike(out, [0, 0], 90.5, 96, 0.62, detail === 3 ? 8 : 6);
}

// --------------------------------------------------------------------------------------------- whole

/** The underside, so that nothing looks up into the hollow walls. */
function sole(out) {
  const half = [0, 7.5, 22.5, 37.5, 52.5, 67.5, 82.5].map((t) => round(t, 20.75)).concat(
    LOWER[0], [[-13.63, 28.1], [14.33, 28.1]], LOWER[1],
    [[27.3, 29.35], [38.15, 29.35], [38.15, 18.7], [37.5, 18.7], [37.5, 14.2], [40.15, 14.2]],
  );
  const ring = [...half, ...half.slice(1).reverse().map(([x, z]) => [x, -z])];
  if (!out.addCap('stone', 'palette:#ffffff', ring, [], () => -1.2, [0, -1, 0], (p) => p, SHADE)) throw new Error('sole');
}

function build(out, detail) {
  if (detail > 1) sole(out);
  entrance(out, detail);
  both(out, (half) => {
    transept(half, detail);
    body(half, detail);
    towerBase(half, detail);
    tower(half, detail);
    turret(half, detail);
  });
  apse(out, detail);
  drum(out, detail);
  cupola(out, detail);
}

function skyline(out) {
  const q = (slot, p, dir, c) => face(out, slot, p, dir, c);
  // Entrance block and steps.
  const F = facade([40.15, 0], [0, -1]);
  fan(out, 'stone', [[-14.2, -1.2], [14.2, -1.2], [14.2, EAVE], [0, RIDGE], [-14.2, EAVE]].map(([u, y]) => F.P(u, y)), PALE);
  pane(out, 'glass', F, arch(0, 5, 5.6, 19.8, 5, 2), 0.2, DEEP);
  steps(out, 0);
  both(out, (half) => {
    const [w, a, b] = [14.3, 14.33, -13.63];
    const Q = (slot, p, dir, c) => face(half, slot, p, dir, c);
    const G = facade([0.35, 28.1], [1, 0]);
    fan(half, 'stone', [[-13.98, -1.2], [13.98, -1.2], [13.98, EAVE], [0, RIDGE], [-13.98, EAVE]].map(([u, y]) => G.P(u, y)), PALE);
    pane(half, 'glass', G, arch(0, 4, 19.9, 19.9, 4, 2).slice(1, -1), 0.2, GLASS);
    wallRun(half, 'stone', [[-13.63, 14.3], [-13.63, 28.1]], LOW - 1, EAVE, STONE);
    wallRun(half, 'stone', [[14.33, 28.1], [14.33, 14.3]], LOW - 1, EAVE, STONE);
    wallRun(half, 'stone', [[APSE, 14.3], [-13.6, 14.3]], LOW - 1, EAVE, STONE);
    wallRun(half, 'stone', [[14.33, 14.3], [28, 14.3]], LOW - 1, EAVE, STONE);
    Q('copper', [[a, EAVE, w], [40.15, EAVE, w], [40.15, RIDGE, 0], [0.35, RIDGE, 0]], [0, 1, 1], LEAD);
    Q('copper', [[b, EAVE, w], [0.35, RIDGE, 0], [APSE, RIDGE, 0], [APSE, EAVE, w]], [0, 1, 1], LEAD);
    Q('copper', [[a, EAVE, w], [0.35, RIDGE, 0], [0.35, RIDGE, 28.1], [a, EAVE, 28.1]], [1, 1, 0], LEAD);
    Q('copper', [[b, EAVE, w], [0.35, RIDGE, 0], [0.35, RIDGE, 28.1], [b, EAVE, 28.1]], [-1, 1, 0], LEAD);
    for (const run of [[round(86, 21.6), [-28.4, 26.8], [-13.63, 26.8], [-13.63, 28.1]], [[14.33, 28.1], [14.33, 26], [27.3, 26]]]) wallRun(half, 'stone', run, -1.2, LOW + 1.2, STONE);
    Q('copper', [[-28.4, LOW + 1.2, 14], [-13.6, LOW + 1.2, 14], [-13.6, LOW + 1.2, 26.8], [-28.4, LOW + 1.2, 26.8]], UP, LEAD);
    Q('copper', [[14.3, LOW + 1.2, 14], [27.3, LOW + 1.2, 14], [27.3, LOW + 1.2, 26], [14.3, LOW + 1.2, 26]], UP, LEAD);
    // Tower.
    const [x0, , x1, z1] = TOWER;
    wallRun(half, 'stone', [[x0, 14.2], [x0, z1], [x1, z1], [x1, 14.2], [40.15, 14.2]], -1.2, EAVE, STONE);
    Q('copper', [[x0, EAVE, 14.2], [x1, EAVE, 14.2], [x1, EAVE, z1], [x0, EAVE, z1]], UP, LEAD);
    lathe(half, 'stone', SHAFT, [[EAVE - 0.2, 5.9, 5.9], [46.2, 5.9, 5.9]], 4, STONE, { rotation: Math.PI / 4, capTop: false });
    lathe(half, 'trim', SHAFT, [[46.2, 6.8, 6.8], [47, 6.8, 6.8], [47.2, 5, 5], [57, 5, 5], [57.4, 3.8, 3.8]], 4, PALE, { rotation: Math.PI / 4 });
    const cx = SHAFT[0],
      cz = SHAFT[1];
    for (const A of [facade([cx + 3.54, cz], [0, -1]), facade([cx - 3.54, cz], [0, 1]), facade([cx, cz + 3.54], [1, 0]), facade([cx, cz - 3.54], [-1, 0])]) {
      flat(half, 'glass', A, -1.3, 1.3, 48.7, 54.6, 0.2, DARK);
      flat(half, 'glass', A, -1.3, 1.3, 41.4, 44, 0.9, DARK);
    }
    lathe(half, 'stone', SHAFT, [[57.2, 3.2, 3.2], [62.4, 3.4, 3.4]], 6, STONE, { capTop: false });
    lathe(half, 'copper', SHAFT, [[62.4, 3.5, 3.5], [65.2, 2.7, 2.7], [67, 1.2, 1.2], [72, 1.1, 1.1], [77.8, 0, 0]], 6, IRON);
    // Turret.
    const T = [-25.25, 20.55];
    lathe(half, 'stone', T, [[LOW, 4.6, 4.6], [31.6, 4.6, 4.6]], 4, STONE, { rotation: Math.PI / 4 });
    lathe(half, 'trim', T, [[31.5, 2.7, 2.7], [35, 2.7, 2.7], [37.4, 1, 1], [43, 0, 0]], 6, WHITE);
  });
  // Apse.
  const ts = [-86, -60, -36, -12, 12, 36, 60, 86];
  const wall = ts.map((t) => round(t, 21.6));
  wallRun(out, 'stone', wall, -1.2, 7, PINK);
  wallRun(out, 'stone', wall, 7, 20.4, STONE);
  wallRun(out, 'trim', wall, 20.4, LOW + 1.4, PALE);
  for (let i = 0; i + 1 < ts.length; i++) {
    const A = wallFace(wall[i], wall[i + 1]);
    for (const k of [0.25, 0.75]) flat(out, 'glass', A, A.length * k - 1.1, A.length * k + 1.1, 9.4, 18.8, 0.25, rgb('7d7564'));
  }
  q('copper', [...wall.map(([x, z]) => [x, LOW + 1.2, z])], UP, LEAD);
  const inner = [-90, -54, -18, 18, 54, 90].map((t) => round(t, 11));
  wallRun(out, 'stone', inner, LOW, 32.2, STONE);
  for (let i = 0; i + 1 < inner.length; i++) q('copper', [[inner[i][0], 32.2, inner[i][1]], [inner[i + 1][0], 32.2, inner[i + 1][1]], [APSE, 35, 0]], UP, LEAD);
  const B = facade([APSE, 0], [0, 1]);
  fan(out, 'stone', [[-14.3, LOW], [14.3, LOW], [14.3, EAVE], [0, RIDGE], [-14.3, EAVE]].map(([u, y]) => B.P(u, y)), STONE);
  // Drum: a sixteen-sided ring that keeps the four piers, then dome and lantern.
  const ring = [0, 1, 2, 3].flatMap((k) => [[13.1, 6.8], [13.1, -6.8], [12.7, -8.6], [8.6, -12.7]].map(([x, z]) => {
    const a = -k * 90 * rad;
    return [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
  }));
  wallRun(out, 'stone', [...ring, ring[0]], 29, 52, STONE);
  sweep(out, 'trim', ring, [[0, 52], [1, 53.4], [0.8, 55.6]], PALE);
  q('copper', offset(ring, 0.8).map(([x, z]) => [x, 55.6, z]), UP, PAVE);
  ring.forEach((a, i) => {
    if (i % 4 === 0) {
      const A = wallFace(a, ring[(i + 1) % 16]);
      for (const k of [-4.4, 0, 4.4]) flat(out, 'glass', A, A.length / 2 + k - 1.2, A.length / 2 + k + 1.2, 42.7, 48.6, 0.25, GLASS);
    }
  });
  const o = { rotation: Math.PI / 12, capTop: false };
  lathe(out, 'stone', [0, 0], [[55.4, 12.2, 12.2], [59.6, 12.4, 12.4]], 12, STONE, o);
  lathe(out, 'copper', [0, 0], [[59.6, 12.9, 12.9], [61.8, 11.5, 11.5], [66.4, 9.4, 9.4], [70.7, 6.6, 6.6], [73.4, 4.8, 4.8]], 12, DOME, o);
  lathe(out, 'copper', [0, 0], [[73.4, 4.8, 4.8], [76.4, 4.9, 4.9], [78.2, 4.8, 4.8], [78.4, 3, 3], [84.6, 3, 3], [85.2, 3.5, 3.5], [88.4, 1.2, 1.2], [90.8, 0.5, 0.5], [96, 0, 0]], 6, IRON, { rotation: 0 });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'copper', 'trim', 'gold', 'glass'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
