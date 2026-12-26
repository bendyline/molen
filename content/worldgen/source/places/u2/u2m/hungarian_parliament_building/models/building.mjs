/**
 * The Hungarian Parliament on the Danube in Budapest (Imre Steindl, 1885-1904): the 268 m river front with
 * its open arcades, central loggia and two white openwork towers, the sixteen-sided drum with flying
 * buttresses under the dark red dome, the two chamber blocks with four spirelets each, the end pavilions
 * under mansard roofs, the entrance block on Kossuth square with its three portals, and the terrace, wall
 * and two stairs down to the quay.
 *
 * Frame (footprint.json): origin under the dome, +X runs north along the river, +Z is Kossuth square and -Z the
 * Danube. The plan is mirrored about x = 0.6 (`both`): recipes below draw the +X half in centred
 * coordinates. Plan and part heights are the mapped ones; storeys are read from the photographs in
 * reference-observations.json. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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

/** A hipped or mansard roof: [x0, z0, x1, z1] at y drawn in to another rectangle at Y. */
function mansard(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = 'copper', topColor = color, dark = color } = {}) {
  quad4(out, slot, [x0, y, z1], [x1, y, z1], [a1, Y, b1], [a0, Y, b1], color);
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [a0, Y, b0], [a1, Y, b0], color);
  quad4(out, slot, [x1, y, z1], [x1, y, z0], [a1, Y, b0], [a1, Y, b1], dark);
  quad4(out, slot, [x0, y, z0], [x0, y, z1], [a0, Y, b1], [a0, Y, b0], dark);
  if (a1 - a0 > 0.01 && b1 - b0 > 0.01) quad4(out, top, [a0, Y, b1], [a1, Y, b1], [a1, Y, b0], [a0, Y, b0], topColor);
}

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.86 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const STONE = rgb('ddd4c3'),
  PALE = rgb('e8e1d3'),
  SHADE = rgb('b3a893'),
  DEEP = rgb('5c5448'),
  BUFF = rgb('c3ab7d'),
  PAVE = rgb('bdb4a4'),
  WALL = rgb('c9bfac');
const SLATE = rgb('77423b'),
  SLATE_DARK = rgb('653a35'),
  GREEN = rgb('7d9a86'),
  RIB = rgb('4b5850'),
  IRON = rgb('38413d'),
  LEAD = rgb('66625d');
const GLASS = rgb('39393a'),
  SHUTTER = rgb('8a5a33'),
  BRONZE = rgb('34332c');

const CX = 0.6;
/** Draws one half in centred coordinates (x from the axis) and its mirror image. */
function both(out, draw) {
  const rev = (a) => [a[0], ...a.slice(1).reverse()];
  const wrap = (s) => {
    const m = (p) => [CX + s * p[0], p[1], p[2]],
      n = (v) => [s * v[0], v[1], v[2]],
      q = (a) => (s > 0 ? a.map(m) : rev(a.map(m)));
    return {
      addQuad: (slot, ref, p, v, uv, c) => out.addQuad(slot, ref, q(p), n(v), uv, c),
      addTriangle: (slot, ref, p, v, uv, c) => out.addTriangle(slot, ref, q(p), n(v), uv, c),
      addConvexPolygon: (slot, ref, p, v, uv, c) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, c),
    };
  };
  draw(wrap(1), 1);
  draw(wrap(-1), -1);
}
/** Centred coordinates for what stands on the axis. */
const axial = (out) => {
  const m = (p) => [CX + p[0], p[1], p[2]];
  return {
    addQuad: (slot, ref, p, ...r) => out.addQuad(slot, ref, p.map(m), ...r),
    addTriangle: (slot, ref, p, ...r) => out.addTriangle(slot, ref, p.map(m), ...r),
    addConvexPolygon: (slot, ref, p, ...r) => out.addConvexPolygon(slot, ref, p.map(m), ...r),
  };
};

// Half the plan, from the middle of the square front round the north end to the middle of the river front.
const HALF = [
  [0, 80.8],
  [14.3, 80.8],
  [14.3, 75.4],
  [38.7, 75.4],
  [38.7, 60.1],
  [32.2, 60.1],
  [32.2, 26.8],
  [35.9, 26.8],
  [35.9, 22.4],
  [102.9, 22.4],
  [102.9, 32.1],
  [126.6, 32.1],
  [126.6, 7.3],
  [132.7, 7.3],
  [132.7, -7.4],
  [126.6, -7.4],
  [126.6, -32.6],
  [102.9, -32.6],
  [102.9, -23],
  [26, -23],
  [26, -37.4],
  [0, -37.4],
];
/** Courts: x0, z0, x1, z1 of the half plan. */
const COURTS = [
  [81.1, -9.3, 114, 9.2],
  [15, -14.6, 41.6, -5.8],
  [15, 6.2, 41.6, 15],
  [8.5, 27.4, 20, 60.4],
];
const EAVE = 21.5;
const DECK = 21.3;
const side = (i) => wallFace(HALF[i], HALF[i + 1]);

// ------------------------------------------------------------------------------------ one bay of wall

/** A round-headed or pointed light with its frame, sill and half-open shutters; `deep` frames stand well out. */
function light(out, F, u, y, w, h, detail, { rise = w / 2, frame = 0.2, shut = 0, sill = false, d = 0.05, deep = false } = {}) {
  const half = w / 2,
    spring = y + h - rise;
  const n = deep && detail === 3 ? 3 : pick(detail, 1, 1, 1, 2);
  const o = arch(u, half, y, spring, rise, n);
  if (detail < 3 && !deep) return pane(out, 'glass', F, o, d + 0.07, shut > 0.5 ? SHUTTER : GLASS);
  const O = arch(u, half + frame, y - (deep ? 0 : 0.1), spring, rise + frame, n);
  if (deep) {
    const e = d + 0.22;
    pane(out, 'glass', F, o, d, GLASS);
    reveal(out, 'trim', F, O, o, e, e, PALE);
    if (detail === 3) {
      reveal(out, 'trim', F, O, O, e, 0, PALE);
      reveal(out, 'trim', F, o, o, d - 0.02, e, SHADE);
    }
  } else {
    pane(out, 'trim', F, O, d, PALE);
    pane(out, 'glass', F, o, d + 0.06, GLASS);
  }
  if (shut) flat(out, 'glass', F, u - half + 0.02, u + half - 0.02, y + 0.02, y + (spring - y) * shut, d + 0.12, SHUTTER);
  if (sill) stud(out, 'trim', F, u - half - frame - 0.08, u + half + frame + 0.08, y - 0.28, y, 0, d + 0.34, PALE, { bottom: detail === 3 });
}
/** A round opening's outline, clockwise from its left. */
const disc = (u, y, r, n) => Array.from({ length: n }, (_, i, a = Math.PI - (i / n) * 2 * Math.PI) => [u + r * Math.cos(a), y + r * Math.sin(a)]);
/** A square-headed window with a flat frame. */
function square(out, F, u, y, w, h, detail, { shut = false } = {}) {
  const [a, b, k] = [u - w / 2, u + w / 2, 0.2];
  if (detail === 3) flat(out, 'trim', F, a - k, b + k, y - k, y + h + k, 0.06, PALE);
  flat(out, 'glass', F, a, b, y, y + h, 0.12, shut ? SHUTTER : GLASS);
}

/** The four storeys of one bay between u0 and u1. */
function bay(out, F, u0, u1, detail, kind = 'twin') {
  const u = (u0 + u1) / 2,
    w = u1 - u0;
  const s = Math.min(0.62, w * 0.13), // half the light's distance
    g = Math.min(1.15, w * 0.23);
  if (detail === 0) return;
  if (detail === 1) {
    if (kind !== 'arch') flat(out, 'glass', F, u - w * 0.26, u + w * 0.26, 4.4, 8, 0.12, SHUTTER);
    else pane(out, 'glass', F, arch(u, w * 0.3, 0.3, 5.6, 2.6, 1), 0.14, DEEP);
    flat(out, 'glass', F, u - w * 0.27, u + w * 0.27, 13.7, kind === 'rose' ? 18.8 : 18, 0.12, SHUTTER);
    return;
  }
  // Ground floor: a passage's arch, or twin lights over the basement windows.
  if (kind === 'arch') {
    const n = detail === 3 ? 5 : 2;
    const o = arch(u, w * 0.29, 0.4, 5.4, w * 0.33, n),
      O = arch(u, w * 0.29 + 0.6, 0.4, 5.4, w * 0.33 + 0.6, n);
    pane(out, 'glass', F, o, 0.06, DEEP);
    reveal(out, 'trim', F, O, o, 0.3, 0.3, PALE);
    if (detail === 3) {
      reveal(out, 'trim', F, O, O, 0.3, 0, PALE);
      reveal(out, 'trim', F, o, o, 0.04, 0.3, SHADE);
    }
    square(out, F, u, 10, g, 2, detail, { shut: true });
  } else {
    if (detail === 3) for (const k of [-1, 1]) flat(out, 'glass', F, u + k * 0.8 - 0.35, u + k * 0.8 + 0.35, 1.1, 1.8, 0.32, GLASS);
    for (const k of [-1, 1]) light(out, F, u + k * s, 4.3, g * 0.82, 3.7, detail, { shut: k > 0 ? 0.9 : 0.45, frame: 0.18 });
    if (detail === 3) stud(out, 'trim', F, u - s - g * 0.7, u + s + g * 0.7, 4, 4.3, 0, 0.36, PALE);
    if (detail === 3) {
      const o = arch(u, s + g * 0.62, 7, 7.2, s + g * 0.62, 3),
        O = arch(u, s + g * 0.62 + 0.24, 7, 7.2, s + g * 0.62 + 0.24, 3);
      reveal(out, 'trim', F, O, o, 0.17, 0.17, PALE);
    }
    if (kind === 'single' || kind === 'gable') square(out, F, u, 10, g, 2, detail, { shut: true });
    else for (const k of [-1, 1]) square(out, F, u + k * (g * 0.5 + 0.36), 10, g * 0.86, 2, detail, { shut: k > 0 });
  }
  // The main floor.
  if (kind === 'rose') {
    // Two lights and an oculus under one pointed arch.
    const half = Math.min(1.75, w * 0.36),
      n = detail === 3 ? 4 : 1;
    const o = arch(u, half, 13.4, 17.4, half * 1.15, n),
      O = arch(u, half + 0.3, 13.4, 17.4, half * 1.15 + 0.32, n);
    if (detail === 3) reveal(out, 'trim', F, O, o, 0.15, 0.15, PALE);
    else pane(out, 'trim', F, O, 0.05, PALE);
    for (const k of [-1, 1]) light(out, F, u + k * half * 0.5, 13.5, half * 0.74, 3.9, detail, { shut: 0.75, frame: 0.12 });
    const r = half * 0.34;
    if (detail === 3) pane(out, 'glass', F, disc(u, 18.15, r, detail === 3 ? 8 : 5), 0.1, GLASS);
    if (detail === 3) stud(out, 'trim', F, u - half - 0.4, u + half + 0.4, 12.9, 13.4, 0, 0.5, PALE);
  } else if (kind === 'triple') {
    for (const k of [-1, 0, 1]) light(out, F, u + k * w * 0.255, 13.1, w * 0.17, 4, detail, { shut: k ? 0 : 0.7, frame: 0.14 });
    stud(out, 'trim', F, u - w * 0.4, u + w * 0.4, 12.8, 13.1, 0, 0.42, PALE);
  } else if (kind === 'gable' || kind === 'arch') {
    // One light behind a balcony, under its own little gable.
    light(out, F, u, 13.7, 1.7, 4.7, detail, { rise: 1.1, shut: 0.7, frame: 0.34, deep: true });
    stud(out, 'trim', F, u - 1.7, u + 1.7, 12.9, 13.9, 0, 1.15, PALE, { bottom: detail === 3 });
    if (detail === 3) {
      flat(out, 'trim', F, u - 1.5, u + 1.5, 13.05, 13.65, 1.2, SHADE);
      for (const k of [-1, 1]) stud(out, 'trim', F, u + k * 1.3 - 0.13, u + k * 1.3 + 0.13, 13.9, 17.2, 0, 0.5, PALE);
    }
    face(out, 'trim', [F.P(u - 1.6, 17.6, 0.55), F.P(u + 1.6, 17.6, 0.55), F.P(u, 20.4, 0.55)], out3(F), PALE);
    if (detail < 3) return;
    face(out, 'trim', [F.P(u - 1.6, 17.6, 0.55), F.P(u - 1.6, 17.6, 0), F.P(u, 20.4, 0), F.P(u, 20.4, 0.55)], [-F.along[0], 1, -F.along[1]], PALE);
    face(out, 'trim', [F.P(u + 1.6, 17.6, 0.55), F.P(u + 1.6, 17.6, 0), F.P(u, 20.4, 0), F.P(u, 20.4, 0.55)], [F.along[0], 1, F.along[1]], PALE);
    pane(out, 'glass', F, arch(u, 0.5, 17.7, 18.3, 0.6, 1), 0.6, SHADE);
  } else {
    for (const k of kind === 'single' ? [0] : [-1, 1]) light(out, F, u + k * (g * 0.5 + 0.3), 13.8, g, 4.7, detail, { shut: k > 0 ? 0.62 : 0.3, frame: 0.24 });
    if (detail === 3) stud(out, 'trim', F, u - g - 0.7, u + g + 0.7, 13, 13.8, 0, 0.4, PALE);
    if (detail === 3) flat(out, 'trim', F, u - g - 0.5, u + g + 0.5, 13.12, 13.62, 0.45, SHADE);
  }
  // The frieze of shields.
  if (detail === 3 && kind !== 'gable' && kind !== 'arch')
    for (const k of w > 4 ? [-1, 0, 1] : [-0.5, 0.5])
      pane(out, 'trim', F, [[u + k * 1.25 - 0.36, 19.75], [u + k * 1.25 - 0.36, 20.3], [u + k * 1.25 + 0.36, 20.3], [u + k * 1.25 + 0.36, 19.75], [u + k * 1.25, 19.35]], 0.07, SHADE);
}

/** The stepped buttress between two bays, with its pinnacle over the eaves. */
function buttress(out, F, u, detail, { top = 25.4, base = 0.75, foot = 1.1, wide = 1 } = {}) {
  if (detail < 2) return;
  const c = F.P(u, 0, 0.05),
    at = [c[0], c[2]];
  if (detail === 2) {
    if (foot > 3) stud(out, 'trim', F, u - 0.55 * wide, u + 0.55 * wide, 0, 8, 0, base + 0.35 * foot, PALE);
    stud(out, 'trim', F, u - 0.5 * wide, u + 0.5 * wide, 0, EAVE + 1, 0, base, PALE, { top: false });
    return pinnacle(out, 'trim', at, 0.6, EAVE + 0.6, EAVE + 0.6, top, PALE);
  }
  stud(out, 'trim', F, u - 0.62 * wide, u + 0.62 * wide, -3.2, 9.4, 0, base + 0.35 * foot, PALE);
  stud(out, 'trim', F, u - 0.48 * wide, u + 0.48 * wide, 9.4, EAVE + 1, 0, base, PALE);
  pinnacle(out, 'trim', at, 0.42, EAVE + 1, EAVE + 1.9, top, PALE, { wide: 1 });
}

const even = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
/** A run of bays given by their edges. */
function range(out, F, edges, kinds, detail, opts = {}) {
  edges.slice(1).forEach((b, i) => bay(out, F, edges[i], b, detail, typeof kinds === 'string' ? kinds : kinds[i]));
  edges.forEach((u, i) => {
    if (opts.skip?.includes(i)) return;
    buttress(out, F, u, detail, opts);
  });
}

// ------------------------------------------------------------------------------------ parapets, cornice

/** Everything that runs along the walls: plinth, string courses, cornice. */
function courses(out, detail) {
  const p = [
    [[0.35, -3.2], [0.35, 2.3], [0, 2.6]],
    [[0.15, 9.1], [0.15, 9.4]],
    [[0.15, 12.45], [0.15, 12.8]],
    [[0, 20.5], [0.45, 21.1], [0.5, EAVE], [-0.6, EAVE + 0.02]],
  ];
  if (detail === 1) return sweep(out, 'trim', HALF, [[0.3, 20.7], [0, EAVE]], PALE, { closed: false });
  if (detail < 1) return;
  sweep(out, 'trim', HALF, p[0], WALL, { closed: false });
  const upper = detail === 3 ? p.slice(1) : [p[3]];
  for (const q of upper) sweep(out, 'trim', HALF, q, PALE, { closed: false });
  if (detail === 2) sweep(out, 'trim', HALF, [[0.12, 12.4], [0.12, 12.8]], PALE, { closed: false });
  // The corbel table's shadow.
  if (detail === 3) sweep(out, 'trim', HALF, [[0.06, 20.3], [0.06, 20.5]], SHADE, { closed: false });
}

/** The open gallery over the cornice of pavilions and the entrance block. */
function gallery(out, points, y, Y, detail) {
  const tall = Y - y > 2;
  for (let i = 0; i + 1 < points.length; i++) {
    const F = wallFace(points[i], points[i + 1]),
      L = F.length;
    if (detail < 3) {
      stud(out, 'trim', F, 0, L, y, Y, -0.35, 0.1, PALE);
      quad4(out, 'trim', F.P(L, y, -0.35), F.P(0, y, -0.35), F.P(0, Y, -0.35), F.P(L, Y, -0.35), SHADE);
      flat(out, 'glass', F, 0.5, L - 0.5, y + (tall ? 0.7 : 0.3), Y - (tall ? 0.6 : 0.35), 0.2, tall ? DEEP : SHADE);
      continue;
    }
    stud(out, 'trim', F, 0, L, y, y + 0.5, -0.3, 0.12, PALE);
    stud(out, 'trim', F, -0.1, L + 0.1, Y - 0.6, Y, -0.32, 0.14, PALE, { bottom: true });
    quad4(out, 'trim', F.P(L, Y - 0.6, -0.32), F.P(0, Y - 0.6, -0.32), F.P(0, Y, -0.32), F.P(L, Y, -0.32), PALE);
    flat(out, 'glass', F, 0, L, y + 0.5, Y - 0.6, -0.12, DEEP);
    quad4(out, 'trim', F.P(L, y, -0.3), F.P(0, y, -0.3), F.P(0, Y - 0.6, -0.3), F.P(L, Y - 0.6, -0.3), SHADE);
    const n = Math.max(2, Math.round(L / 1.45));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * L) / n;
      stud(out, 'trim', F, u - 0.13, u + 0.13, y + 0.5, Y - 0.6, -0.12, 0.1, PALE, { top: false });
      if (k % 2 === 0) face(out, 'trim', [F.P(u - 0.35, Y, 0.05), F.P(u + 0.35, Y, 0.05), F.P(u, Y + 0.6, 0.05)], out3(F), PALE);
    }
  }
}

/** A stone gable standing over the eaves, with its lancets, and the slate ridge running back from it. */
function dormer(out, F, u, half, y, Y, back, detail, { inset = 0.05, rose = false, plain = false } = {}) {
  const f = [F.P(u - half, y, inset), F.P(u + half, y, inset), F.P(u, Y, inset)];
  tri(out, 'trim', ...f, PALE);
  const b = [F.P(u - half, y, -0.5), F.P(u + half, y, -0.5), F.P(u, Y, -0.5)];
  if (detail === 3) {
    tri(out, 'trim', b[1], b[0], b[2], SHADE);
    quad4(out, 'trim', f[1], b[1], b[2], f[2], PALE);
    quad4(out, 'trim', b[0], f[0], f[2], b[2], PALE);
  }
  const r = [F.P(u - half * 0.92, y, -0.45), F.P(u + half * 0.92, y, -0.45), F.P(u, Y - 0.5, -0.45)],
    e = [F.P(u - half * 0.92, y, -back), F.P(u + half * 0.92, y, -back), F.P(u, Y - 0.5, -back)];
  quad4(out, 'slate', r[1], e[1], e[2], r[2], SLATE);
  quad4(out, 'slate', e[0], r[0], r[2], e[2], SLATE);
  tri(out, 'slate', e[1], e[0], e[2], SLATE_DARK);
  if (detail < 2) return;
  const h = Y - y;
  if (rose) {
    const n = detail === 3 ? 8 : 5;
    pane(out, 'glass', F, disc(u, y + h * 0.4, half * 0.28, n), inset + 0.06, GLASS);
  } else
    for (const k of detail === 3 ? [-1, 0, 1] : [0])
      pane(out, 'glass', F, arch(u + k * half * 0.3, half * (detail === 3 ? 0.1 : 0.3), y + 0.3, y + h * (k ? 0.36 : 0.52), half * 0.16, 1), inset + 0.06, DEEP);
  if (!plain) for (const k of [-1, 1]) {
    const c = F.P(u + k * half, 0, -0.1);
    pinnacle(out, 'trim', [c[0], c[2]], 0.42, y - 0.4, detail === 3 ? y + 1.4 : y - 0.4, y + h * 0.72, PALE, { wide: 1 });
  }
  if (detail === 3 && !plain) {
    const c = F.P(u, 0, -0.2);
    pinnacle(out, 'trim', [c[0], c[2]], 0.16, Y - 0.4, Y + 0.6, Y + 1.5, PALE, { wide: 1.8 });
  }
}

// --------------------------------------------------------------------------------------- long wings

const WING = even(0, 76.9, 15);
const GABLES = [5, 9];
/** The row of little slate roofs, one to a bay, over a wing. */
function tents(out, F, edges, gables, detail) {
  edges.slice(1).forEach((b, i) => {
    const a = edges[i],
      u = (a + b) / 2;
    if (gables.includes(i)) return dormer(out, F, u, (b - a) / 2 - 0.1, EAVE, 29, 10, detail);
    const y = EAVE + 0.05,
      Y = 26.8;
    const p = [F.P(a, y, -0.7), F.P(b, y, -0.7), F.P(b, y, -10), F.P(a, y, -10)],
      r = [F.P(u, Y, -3), F.P(u, Y, -8.6)];
    tri(out, 'slate', p[0], p[1], r[0], SLATE);
    quad4(out, 'slate', p[1], p[2], r[1], r[0], SLATE);
    quad4(out, 'slate', p[3], p[0], r[0], r[1], SLATE);
    if (detail > 1) tri(out, 'slate', p[2], p[3], r[1], SLATE_DARK);
  });
}

/** The river wing: an open vaulted walk below, triple lights above. */
function riverWing(out, detail) {
  const F = side(18),
    floor = 1.4,
    head = 10.9,
    back = -4.2;
  const L = WING.at(-1);
  flat(out, 'stone', F, 0, L, detail < 2 ? -3.2 : head, EAVE, 0, STONE);
  if (detail === 1) {
    for (let i = 0; i < 15; i++) {
      const u = (WING[i] + WING[i + 1]) / 2;
      pane(out, 'glass', F, arch(u, 1.95, floor, 7, 2.9, 1), 0.12, DEEP);
      flat(out, 'glass', F, u - 1.7, u + 1.7, 13, 17, 0.12, SHUTTER);
    }
    tents(out, F, WING, GABLES, 1);
    return;
  }
  flat(out, 'stone', F, 0, L, -3.2, floor, 0, STONE);
  face(out, 'stone', [F.P(0, floor, 0), F.P(L, floor, 0), F.P(L, floor, back), F.P(0, floor, back)], UP, PAVE);
  face(out, 'stone', [F.P(0, head, 0), F.P(L, head, 0), F.P(L, head, back), F.P(0, head, back)], DOWN, BUFF);
  flat(out, 'stone', F, 0, L, floor, head, back, BUFF);
  face(out, 'stone', [F.P(0, floor, 0), F.P(0, floor, back), F.P(0, head, back), F.P(0, head, 0)], F.along.toSpliced(1, 0, 0), BUFF);
  face(out, 'stone', [F.P(L, floor, 0), F.P(L, floor, back), F.P(L, head, back), F.P(L, head, 0)], F.along.toSpliced(1, 0, 0).map((v) => -v), BUFF);
  for (let i = 0; i < 15; i++) {
    const [a, b] = [WING[i], WING[i + 1]],
      u = (a + b) / 2,
      gable = GABLES.includes(i);
    const o = arch(u, 2.05, floor, 6.9, 2.75, detail === 3 ? 4 : 1);
    pierced(out, 'stone', F, a, b, floor, head, o, 0, STONE);
    if (detail === 3) pierced(out, 'stone', F, a, b, floor, head, o, -0.9, WALL, true);
    reveal(out, 'trim', F, o, o, -0.9, 0, PALE);
    const O = arch(u, 2.33, floor, 6.9, 3.05, detail === 3 ? 4 : 2);
    if (detail === 3) {
      reveal(out, 'trim', F, O.slice(1, -1), o.slice(1, -1), 0.1, 0.1, PALE);
    }
    // Windows and doors at the back of the walk.
    const G = facade(F.P(0, 0, back).toSpliced(1, 1), F.along);
    if (detail === 3)
      if (i === 7) pane(out, 'door', G, arch(u, 0.9, floor, 4.6, 0.9, 2), 0.1, SHUTTER);
      else for (const k of [-1, 1]) light(out, G, u + k * 0.62, 3, 0.8, 3.6, 2, { shut: 0.5 });
    bay3(out, F, a, b, detail, gable);
    buttress(out, F, a, detail, { base: 0.5, foot: 0.6, wide: i && !gable && !GABLES.includes(i - 1) ? 0.75 : 1.1, top: gable || GABLES.includes(i - 1) ? 28 : 24.8 });
  }
  tents(out, F, WING, GABLES, detail);
}
/** The upper floor of a river bay. */
function bay3(out, F, a, b, detail, gable) {
  const u = (a + b) / 2;
  if (gable) {
    light(out, F, u, 12.9, 1.7, 5, detail, { rise: 1.1, shut: 0.6, frame: 0.34, deep: true });
    stud(out, 'trim', F, u - 1.7, u + 1.7, 12, 13, 0, 1, PALE, { bottom: true });
    if (detail === 3) face(out, 'trim', [F.P(u - 1.5, 17.6, 0.3), F.P(u + 1.5, 17.6, 0.3), F.P(u, 20.2, 0.3)], out3(F), PALE);
  } else {
    for (const k of [-1, 0, 1]) light(out, F, u + k * 1.35, 12.9, 0.85, 4.1, detail, { shut: k ? 0.3 : 0.65, frame: 0.16 });
    if (detail === 3) stud(out, 'trim', F, u - 2.05, u + 2.05, 11.9, 12.9, 0, 0.42, PALE);
    if (detail === 3) flat(out, 'trim', F, u - 1.9, u + 1.9, 12.05, 12.6, 0.47, SHADE);
  }
  if (detail === 3 && !gable)
    for (const k of [-1, 0, 1])
      pane(out, 'trim', F, [[u + k * 1.3 - 0.36, 19.4], [u + k * 1.3 - 0.36, 20], [u + k * 1.3 + 0.36, 20], [u + k * 1.3 + 0.36, 19.4], [u + k * 1.3, 18.95]], 0.07, SHADE);
}

// ------------------------------------------------------------------------------------------ pavilions

function spirelet(out, [x, z], y, r, detail, { green = RIB, h = 17 } = {}) {
  const n = detail === 3 ? 8 : 4,
    k = h / 17,
    turn = Math.PI / n;
  if (detail === 0) return lathe(out, 'slate', [x, z], [[y - 1, r, r], [y + 16.6 * k, 0, 0]], 4, SLATE_DARK, { rotation: turn, capTop: false });
  lathe(out, 'slate', [x, z], [[y - 1.5, r, r], [y + 8 * k, r * 0.42, r * 0.42]], n, SLATE_DARK, { rotation: turn, capTop: false });
  if (detail === 1) return lathe(out, 'copper', [x, z], [[y + 8 * k, r * 0.42, r * 0.42], [y + 16.6 * k, 0, 0]], 4, green, { rotation: turn });
  if (detail === 2) return lathe(out, 'copper', [x, z], [[y + 7.9 * k, r * 0.62, r * 0.62], [y + 10.4 * k, r * 0.42, r * 0.42], [y + 16.8 * k, 0, 0]], 4, green, { rotation: turn });
  lathe(out, 'copper', [x, z], [[y + 7.9 * k, r * 0.62, r * 0.62], [y + 8.4 * k, r * 0.66, r * 0.66], [y + 8.5 * k, r * 0.4, r * 0.4], [y + 10.4 * k, r * 0.38, r * 0.38], [y + 10.5 * k, r * 0.5, r * 0.5], [y + 16.8 * k, 0.03, 0.03]], n, green, { rotation: turn, capTop: false });
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    pinnacle(out, 'copper', [x + r * 0.6 * Math.cos(a), z + r * 0.6 * Math.sin(a)], 0.14, y + 8.3 * k, y + 9.6 * k, y + 11 * k, green, { wide: 1 });
  }
}

function cresting(out, points, y, detail) {
  if (detail < 3) return;
  for (let i = 0; i + 1 < points.length; i++) {
    const F = wallFace(points[i], points[i + 1]);
    for (const [a, b] of [[0.06, 0.2], [0.85, 0.97]]) stud(out, 'copper', F, 0, F.length, y + a, y + b, -0.08, 0.08, IRON, { bottom: true });
    quad4(out, 'copper', F.P(F.length, y + 0.06, -0.08), F.P(0, y + 0.06, -0.08), F.P(0, y + 0.97, -0.08), F.P(F.length, y + 0.97, -0.08), IRON);
    const n = Math.round(F.length / 2.6);
    for (let k = 0; k <= n; k++) stud(out, 'copper', F, (F.length * k) / n - 0.06, (F.length * k) / n + 0.06, y, y + 1.35, -0.1, 0.1, IRON, { top: false });
  }
}

function pavilion(out, detail) {
  const z1 = 32.1,
    z0 = -32.6;
  if (detail) {
    for (const i of [9, 17]) {
      const F = side(i);
      range(out, F, even(i === 9 ? 0.6 : 0.2, i === 9 ? 9.5 : 9, 2), 'rose', detail, { skip: [0, 2] });
    }
    const front = side(10),
      river = side(16);
    range(out, front, even(0.6, 23.1, 5), 'rose', detail, { top: 27, skip: [] });
    range(out, river, even(0.6, 23.1, 5), 'rose', detail, { top: 27, foot: 5 });
    range(out, side(11), even(0.6, 24.6, 5), 'rose', detail, { top: 27, skip: [0] });
    range(out, side(15), even(0.2, 24.6, 5), 'rose', detail, { top: 27, foot: 2.4, skip: [5] });
    endGable(out, detail);
    const path = [HALF[9], HALF[10], HALF[11], HALF[12]],
      other = [HALF[15], HALF[16], HALF[17], HALF[18]];
    for (const q of [path, other]) gallery(out, q, EAVE, 24.2, detail);
    if (detail > 1)
      for (const [F, u] of [[front, 2.8], [front, 20.9], [river, 2.8], [river, 20.9], [side(11), 3], [side(15), 22.2]]) dormer(out, F, u, 1.9, 24, 29.6, 5, detail, { inset: 0.12 });
  }
  // The long mansard, its copper deck, and the cross roof behind the end gable.
  const r = [103.7, z0 + 0.9, 125.8, z1 - 0.9],
    t = [107, z0 + 4.4, 122.5, z1 - 4.4];
  mansard(out, 'slate', r, DECK, t, 31, SLATE, { topColor: GREEN, dark: SLATE_DARK });
  const peak = 36.6;
  quad4(out, 'slate', [109, 31, 7.4], [132.3, EAVE + 1, 7.2], [132.3, peak, 0], [112, peak, 0], SLATE);
  quad4(out, 'slate', [132.3, EAVE + 1, -7.3], [109, 31, -7.4], [112, peak, 0], [132.3, peak, 0], SLATE);
  tri(out, 'slate', [109, 31, -7.4], [109, 31, 7.4], [112, peak, 0], SLATE_DARK);
  for (const [x, z] of [[106.3, z0 + 3.2], [123.2, z0 + 3.2], [106.3, z1 - 3.2], [123.2, z1 - 3.2]]) spirelet(out, [x, z], 26.5, 1.9, detail, { h: 16.4 });
  if (detail === 3)
    for (const [a, b] of [[z0 + 4.4, -8.6], [8.6, z1 - 4.4]]) cresting(out, [[107, b], [122.5, b], [122.5, a], [107, a], [107, b]], 31, 3);
}

/** The gabled front on the end of the building, over two arches. */
function endGable(out, detail) {
  const F = side(13); // u from 0 at z = 7.3 to 14.7
  const mid = 7.35;
  for (const i of [12, 14]) {
    const G = side(i);
    bay(out, G, 0.7, 5.5, detail, 'arch');
  }
  for (const k of [-1, 1]) {
    if (detail === 1) {
      pane(out, 'glass', F, arch(mid + k * 2.7, 1.9, 0.3, 5.6, 2.2, 1), 0.14, DEEP);
      flat(out, 'glass', F, mid + k * 2.7 - 1.8, mid + k * 2.7 + 1.8, 13.6, 18.4, 0.14, SHUTTER);
    } else {
      const n = detail === 3 ? 5 : 2;
      const o = arch(mid + k * 2.7, 1.9, 0.4, 5.6, 2.2, n),
        O = arch(mid + k * 2.7, 2.5, 0.4, 5.6, 2.8, n);
      pane(out, 'glass', F, o, 0.06, DEEP);
      reveal(out, 'trim', F, O, o, 0.35, 0.35, PALE);
      reveal(out, 'trim', F, O, O, 0.35, 0, PALE);
      for (const q of [-1, 1]) {
        square(out, F, mid + k * 2.7 + q * 1.6, 10.2, 1.1, 2, detail, { shut: true });
        const u = mid + k * 2.7 + q * 1.35;
        for (const j of [-1, 1]) light(out, F, u + j * 0.52, 14, 0.76, 3.6, detail, { shut: 0.6, frame: 0.12 });
      }
    }
  }
  if (detail > 1) {
    stud(out, 'trim', F, 0.9, 13.8, 12.9, 14, 0, 1.3, PALE, { bottom: true });
    if (detail === 3) flat(out, 'trim', F, 1.2, 13.5, 13.1, 13.75, 1.35, SHADE);
  }
  for (const u of [0.3, 14.4]) {
    buttress(out, F, u, detail, { base: 1.6, wide: 1.6, top: 32 });
    if (detail > 1) {
      const c = F.P(u, 0, 0.5);
      pinnacle(out, 'trim', [c[0], c[2]], 0.95, EAVE + 0.5, 27, 33.5, PALE);
    }
  }
  gallery(out, [HALF[12], HALF[13], HALF[14], HALF[15]], EAVE, 24, detail);
  // The gable's face stands behind the gallery, with a rose over two windows.
  const [a, b, y, Y] = [0.4, 14.3, EAVE - 0.4, 37.6];
  const g = (d) => [F.P(a, y, d), F.P(b, y, d), F.P(mid, Y, d)];
  tri(out, 'stone', ...g(-0.7), STONE);
  const w = g(-1.5);
  tri(out, 'stone', w[1], w[0], w[2], WALL);
  const f = g(-0.7);
  quad4(out, 'trim', f[1], w[1], w[2], f[2], PALE);
  quad4(out, 'trim', w[0], f[0], f[2], w[2], PALE);
  if (detail > 1) {
    const n = detail === 3 ? 12 : 8;
    const ring = (r) => Array.from({ length: n + 1 }, (_, i, t = Math.PI - (i / n) * 2 * Math.PI) => [mid + r * Math.cos(t), 31.3 + r * Math.sin(t)]);
    pane(out, 'glass', F, ring(1.15).slice(0, -1), -0.6, DEEP);
    reveal(out, 'trim', F, ring(1.5), ring(1.15), -0.45, -0.45, PALE);
    if (detail === 3) reveal(out, 'trim', F, ring(1.5), ring(1.5), -0.45, -0.7, PALE);
    for (const k of [-1, 1]) for (const j of [-1, 1]) light(out, F, mid + k * 1.9 + j * 0.45, 24.8, 0.66, 3.4, detail, { d: -0.6, frame: 0.14 });
    const c = F.P(mid, 0, -1.1);
    pinnacle(out, 'copper', [c[0], c[2]], 0.4, Y - 0.3, Y + 2.2, Y + 3.4, GREEN, { wide: 1 });
  } else pane(out, 'glass', F, arch(mid, 1.6, 25, 30, 2.6, 1), -0.55, DEEP);
}

// ---------------------------------------------------------------------------------------- the chambers

const CH = [45.7, -14.6, 75.4, 15]; // the block over a debating chamber
function chamber(out, detail) {
  const [x0, z0, x1, z1] = CH,
    ring = [[x0, z1], [x1, z1], [x1, z0], [x0, z0], [x0, z1]];
  wallRun(out, 'stone', ring, DECK - 0.5, 35.4, STONE);
  if (detail) sweep(out, 'trim', ring.slice(0, -1), detail > 1 ? [[0, 34.4], [0.4, 34.9], [0.4, 35.4], [-1.6, 35.45]] : [[0.3, 34.6], [0.3, 35.4], [-1.6, 35.45]], PALE);
  mansard(out, 'slate', [x0 + 1.5, z0 + 1.5, x1 - 1.5, z1 - 1.5], 35.3, [x0 + 6.4, z0 + 6.4, x1 - 6.4, z1 - 6.4], 47.4, SLATE, { topColor: GREEN, dark: SLATE_DARK });
  if (detail > 1) {
    const [a, b, c, d] = [x0 + 6.4, z0 + 6.4, x1 - 6.4, z1 - 6.4];
    sweep(out, 'copper', [[a, d], [c, d], [c, b], [a, b]], [[0.9, 45.8], [0.3, 47.6], [-0.3, 47.6], [-0.3, 47.4]], RIB);
    cresting(out, [[a, d], [c, d], [c, b], [a, b], [a, d]], 47.5, detail);
  }
  for (let i = 0; i < 4; i++) {
    const F = wallFace(ring[i], ring[i + 1]),
      m = F.length / 2;
    if (detail === 0) continue;
    for (const k of [-1, 0, 1]) {
      const u = m + k * 4.75;
      if (detail === 1) {
        pane(out, 'glass', F, arch(u, 1.6, 23, 26, 2.2, 1), 0.12, GLASS);
        tri(out, 'trim', F.P(u - 1.9, 35.3, 0.15), F.P(u + 1.9, 35.3, 0.15), F.P(u, 38.9, 0.15), PALE);
        continue;
      }
      const n = detail === 3 ? 4 : 2;
      const o = arch(u, 1.7, 22.6, 26, 2.3, n),
        O = arch(u, 2.05, 22.6, 26, 2.65, n);
      pane(out, 'glass', F, o, 0.06, GLASS);
      reveal(out, 'trim', F, O, o, 0.28, 0.28, PALE);
      if (detail === 3) {
        reveal(out, 'trim', F, O, O, 0.28, 0, PALE);
        stud(out, 'trim', F, u - 0.12, u + 0.12, 22.6, 27.6, 0.06, 0.24, PALE);
        for (const j of [-1, 1]) flat(out, 'trim', F, u + j * 0.85 - 0.07, u + j * 0.85 + 0.07, 22.6, 26.2, 0.16, PALE);
        flat(out, 'trim', F, u - 1.7, u + 1.7, 25.9, 26.2, 0.18, PALE);
      }
      // An arcaded frieze, then the crocketed gablets.
      flat(out, 'glass', F, u - 1.8, u + 1.8, 31.6, 33.6, 0.08, DEEP);
      if (detail === 3) for (let j = -2; j <= 2; j++) stud(out, 'trim', F, u + j * 0.9 - 0.16, u + j * 0.9 + 0.16, 31.6, 33.6, 0, 0.24, PALE, { top: false });
      dormer(out, F, u, 1.9, 35.4, 39.4, 4.4, detail, { inset: 0.3, rose: true });
      if (detail === 3) stud(out, 'trim', F, u - 2.1, u + 2.1, 30.4, 30.8, 0, 0.3, PALE, { bottom: true });
    }
  }
  // Four corner towers with their spirelets.
  for (const sx of [0, 1])
    for (const sz of [0, 1]) {
      const cx = sx ? x1 - 3.6 : x0 + 3.6,
        cz = sz ? z1 - 3.6 : z0 + 3.6,
        h = 3.7;
      block(out, 'stone', cx - h, cz - h, cx + h, cz + h, DECK - 0.4, 40.6, STONE);
      if (detail > 1) {
        const ring = [[cx - h, cz + h], [cx + h, cz + h], [cx + h, cz - h], [cx - h, cz - h]];
        if (detail === 3) sweep(out, 'trim', ring, [[0, 34.4], [0.35, 34.9], [0.35, 35.4], [0, 35.6]], PALE);
        sweep(out, 'trim', ring, [[0, 39.9], [0.4, 40.3], [0.4, 40.8], [-0.4, 40.85]], PALE);
        if (detail === 3) sweep(out, 'trim', ring, [[0, 29.2], [0.2, 29.3], [0.2, 29.6], [0, 29.7]], PALE);
        for (let i = 0; i < 4; i++) {
          const F = wallFace(ring[i], ring[(i + 1) % 4]);
          for (const k of [-1, 0, 1]) {
            if (detail === 3) light(out, F, h + k * 1.15, 36, 0.6, 3, 1);
            else flat(out, 'glass', F, h + k * 1.15 - 0.3, h + k * 1.15 + 0.3, 36, 39, 0.12, DEEP);
            if (detail === 3) light(out, F, h + k * 1.15, 30.3, 0.6, 2.9, 1);
          }
          if (detail === 3) dormer(out, F, h, 1.5, 40.8, 44, 2.6, detail, { inset: 0.1, plain: true });
        }
      }
      if (detail)
        for (const a of [-1, 1])
          for (const b of [-1, 1]) if (detail > 1 || a * b > 0) pinnacle(out, 'trim', [cx + a * (h - 0.4), cz + b * (h - 0.4)], 0.6, 40.5, detail > 2 ? 42.6 : 40.5, 45, PALE, { wide: 1, sides: detail === 1 ? 3 : 4 });
      spirelet(out, [cx, cz], 42, 2.6, detail, { h: 21, green: sx ? RIB : GREEN });
    }
}

// --------------------------------------------------------------------------------------- the river front

function riverTower(out, detail) {
  const cx = 21.7,
    cz = -33,
    h = 4.3;
  const oct = (r, n = 8) => ({ sides: n, r });
  if (detail === 0) {
    lathe(out, 'trim', [cx, cz], [[DECK, 6, 6], [27, 6, 6], [27.5, 5, 5], [38, 4.4, 4.4], [44.5, 3.3, 3.3], [66, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
    return;
  }
  const ring = [[cx - h, cz + h], [cx + h, cz + h], [cx + h, cz - h], [cx - h, cz - h]];
  wallRun(out, 'stone', [...ring, ring[0]], DECK - 0.4, 26, STONE);
  sweep(out, 'trim', ring, detail > 1 ? [[0, 25], [0.5, 25.6], [0.5, 27.2], [0.1, 27.2], [0.1, 26], [-1, 26]] : [[0, 25], [0.5, 27], [-1, 27]], PALE);
  // The river face of the tower's foot.
  const F = side(20);
  if (detail === 1) {
    pane(out, 'glass', F, arch(4.3, 1.3, 13.5, 18, 2, 1), 0.12, DEEP);
    flat(out, 'glass', F, 3.2, 5.4, 4.5, 11.5, 0.12, SHUTTER);
  } else {
    light(out, F, 4.3, 13.4, 1.9, 6, detail, { rise: 1.3, shut: 0.6, frame: 0.4, deep: true, sill: true });
    for (const k of [-1, 1]) {
      light(out, F, 4.3 + k * 0.7, 4.3, 0.95, 3.8, detail, { shut: 0.6 });
      square(out, F, 4.3 + k * 0.7, 10, 0.95, 2, detail, { shut: true });
    }
    face(out, 'trim', [F.P(2.5, 19.4, 0.5), F.P(6.1, 19.4, 0.5), F.P(4.3, 23.4, 0.5)], out3(F), PALE);
    face(out, 'trim', [F.P(2.5, 19.4, 0.5), F.P(2.5, 19.4, 0), F.P(4.3, 23.4, 0), F.P(4.3, 23.4, 0.5)], [-F.along[0], 1, 0], PALE);
    face(out, 'trim', [F.P(6.1, 19.4, 0.5), F.P(6.1, 19.4, 0), F.P(4.3, 23.4, 0), F.P(4.3, 23.4, 0.5)], [F.along[0], 1, 0], PALE);
  }
  for (const [G, u] of [[F, 0.7], [F, 8], [side(19), 13.7], [side(19), 6.4]]) {
    if (detail === 1) stud(out, 'trim', G, u - 0.9, u + 0.9, -3.2, 25, 0, 1.5, PALE);
    else {
      stud(out, 'trim', G, u - 0.95, u + 0.95, -3.2, 7, 0, 2.6, PALE);
      stud(out, 'trim', G, u - 0.85, u + 0.85, 7, 16, 0, 1.7, PALE);
      stud(out, 'trim', G, u - 0.7, u + 0.7, 16, 24.6, 0, 1, PALE);
      const c = G.P(u, 0, 1.3);
      pinnacle(out, 'trim', [c[0], c[2]], 0.5, 15.9, 17.4, 20.6, PALE, { wide: 1 });
      const e = G.P(u, 0, 2.1);
      pinnacle(out, 'trim', [e[0], e[2]], 0.5, 6.9, 8, 10.6, PALE, { wide: 1 });
    }
  }
  if (detail > 1) {
    const G = side(19);
    light(out, G, 10, 13.4, 1.7, 5.6, detail, { rise: 1.2, shut: 0.6, frame: 0.36, deep: true, sill: true });
    for (const k of [-1, 1]) light(out, G, 10 + k * 0.7, 4.3, 0.95, 3.8, detail, { shut: 0.6 });
    bay(out, G, 0.4, 5.4, detail, 'twin');
  }
  // Two open octagons and the crocketed needle.
  const n = 8,
    turn = Math.PI / 8;
  const stage = (r, y, Y, top) => {
    lathe(out, 'trim', [cx, cz], [[y, r, r], [Y, r * 0.96, r * 0.96]], n, PALE, { rotation: turn, capTop: false });
    lathe(out, 'trim', [cx, cz], [[Y - 0.3, r * 0.96, r * 0.96], [Y, r * 1.08, r * 1.08], [Y + 0.5, r * 1.08, r * 1.08], [Y + 0.6, r * 0.6, r * 0.6]], n, PALE, { rotation: turn, capTop: false });
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI) / 4,
        q = r * Math.cos(Math.PI / 8) * 0.985;
      const R = facade([cx + q * Math.cos(a), cz + q * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      const w = r * 0.4;
      pane(out, 'glass', R, arch(0, w * 0.62, y + 1.2, Y - 3.2, w, detail === 3 ? 2 : 1), 0.12, DEEP);
      if (detail === 3) {
        const o = arch(0, w * 0.62, y + 1.2, Y - 3.2, w, 2),
          O = arch(0, w * 0.62 + 0.22, y + 1.2, Y - 3.2, w + 0.3, 2);
        reveal(out, 'trim', R, O, o, 0.28, 0.28, PALE);
        flat(out, 'trim', R, -0.09, 0.09, y + 1.2, Y - 3, 0.2, PALE);
        tri(out, 'trim', R.P(-w, Y - 2.4, 0.3), R.P(w, Y - 2.4, 0.3), R.P(0, Y + 1.4, 0.3), PALE);
      }
      const b = a + turn;
      if (detail === 3) pinnacle(out, 'trim', [cx + r * 1.06 * Math.cos(b), cz + r * 1.06 * Math.sin(b)], r * 0.12, y, Y - 0.6, top, PALE, { wide: 1 });
    }
  };
  if (detail === 1) {
    lathe(out, 'trim', [cx, cz], [[26.5, 4.2, 4.2], [37.5, 3.9, 3.9], [38, 3.3, 3.3], [45.5, 2.7, 2.7], [65, 0.2, 0.2]], 8, PALE, { rotation: turn });
    for (let i = 0; i < 4; i++) flat(out, 'glass', facade([cx + 3.95 * Math.cos((i * Math.PI) / 2), cz + 3.95 * Math.sin((i * Math.PI) / 2)], [Math.sin((i * Math.PI) / 2), -Math.cos((i * Math.PI) / 2)]), -0.7, 0.7, 28, 35, 0.15, DEEP);
  } else {
    stage(4.15, 26, 37, 41);
    stage(3.25, 37, 44.6, 48);
    const s = [[44.8, 2.5, 2.5], [50, 1.95, 1.95], [50.2, 2.15, 2.15], [50.5, 1.85, 1.85], [56, 1.2, 1.2], [56.2, 1.4, 1.4], [56.5, 1.15, 1.15], [63.2, 0.3, 0.3], [63.4, 0.55, 0.55], [63.7, 0.2, 0.2]];
    lathe(out, 'trim', [cx, cz], s, n, PALE, { rotation: turn });
    if (detail === 3)
      for (let i = 0; i < n; i++)
        for (let y = 46; y < 63; y += 1.7) {
          const r = 2.5 - ((y - 44.8) / 18.4) * 2.2 + 0.12,
            a = turn + (i * Math.PI) / 4;
          lathe(out, 'trim', [cx + r * Math.cos(a), cz + r * Math.sin(a)], [[y, 0.2, 0.2], [y + 0.45, 0, 0]], 3, PALE);
        }
    lathe(out, 'copper', [cx, cz], [[63.6, 0.22, 0.22], [64.8, 0.34, 0.34], [66.2, 0.1, 0.1]], 5, BRONZE);
  }
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const p = [cx + a * (h - 0.6), cz + b * (h - 0.6)];
      if (detail === 1) pinnacle(out, 'trim', p, 0.8, 26.5, 26.5, 38, PALE);
      else {
        pinnacle(out, 'trim', p, 0.75, 26, 32.6, 39, PALE, { wide: detail === 3 ? 1.25 : 1 });
        const F = facade(p, [cx - p[0], cz - p[1]]);
        const L = 2;
        quad4(out, 'trim', F.P(0, 31, 0.18), F.P(L, 33.4, 0.18), F.P(L, 34.6, 0.18), F.P(0, 32, 0.18), PALE);
        quad4(out, 'trim', F.P(L, 33.4, -0.18), F.P(0, 31, -0.18), F.P(0, 32, -0.18), F.P(L, 34.6, -0.18), PALE);
        quad4(out, 'trim', F.P(0, 32, 0.18), F.P(L, 34.6, 0.18), F.P(L, 34.6, -0.18), F.P(0, 32, -0.18), PALE);
        quad4(out, 'trim', F.P(0, 31, -0.18), F.P(L, 33.4, -0.18), F.P(L, 33.4, 0.18), F.P(0, 31, 0.18), PALE);
      }
    }
}

/** Between the towers: two storeys, the loggia of seven arches, and seven gablets. */
function loggia(out, detail) {
  const F = facade([17.4, -37.4], [-1, 0]),
    L = 34.8,
    w = L / 7;
  const [lo, hi, TOP] = [13.6, 23.6, 25.4];
  if (detail === 0) {
    flat(out, 'stone', F, 0, L, DECK, TOP, 0, STONE);
    flat(out, 'glass', F, 1.5, L - 1.5, 14.5, 22, 0.15, DEEP);
  } else if (detail === 1) flat(out, 'stone', F, 0, L, DECK - 0.2, TOP, 0, STONE);
  else {
    flat(out, 'stone', F, 0, L, hi, TOP, 0, STONE);
    const back = -3.6;
    face(out, 'stone', [F.P(0, lo, 0), F.P(L, lo, 0), F.P(L, lo, back), F.P(0, lo, back)], UP, PAVE);
    face(out, 'stone', [F.P(0, hi, 0), F.P(L, hi, 0), F.P(L, hi, back), F.P(0, hi, back)], DOWN, BUFF);
    flat(out, 'stone', F, 0, L, lo, hi, back, BUFF);
    for (const [u, k] of [[0, 1], [L, -1]]) face(out, 'stone', [F.P(u, lo, 0), F.P(u, lo, back), F.P(u, hi, back), F.P(u, hi, 0)], [-k, 0, 0], BUFF);
  }
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) * w,
      [a, b] = [i * w, (i + 1) * w];
    if (detail === 1) {
      pane(out, 'glass', F, arch(u, 1.8, 14.2, 19.4, 2.5, 1), 0.14, DEEP);
      flat(out, 'glass', F, u - 1.2, u + 1.2, 4.4, 8, 0.12, SHUTTER);
      flat(out, 'glass', F, u - 1.2, u + 1.2, 10, 12, 0.12, GLASS);
    }
    if (detail > 1) {
      const o = arch(u, 1.95, lo, 19.6, 2.5, detail === 3 ? 5 : 2);
      pierced(out, 'stone', F, a, b, lo, hi, o, 0, STONE);
      if (detail === 3) pierced(out, 'stone', F, a, b, lo, hi, o, -0.8, WALL, true);
      reveal(out, 'trim', F, o, o, -0.8, 0, PALE);
      if (detail === 3) {
        const O = arch(u, 2.2, lo, 19.6, 2.8, 5);
        reveal(out, 'trim', F, O.slice(1, -1), o.slice(1, -1), 0.16, 0.16, PALE);
        reveal(out, 'trim', F, O.slice(1, -1), O.slice(1, -1), 0.16, 0, PALE);
      }
      stud(out, 'trim', F, u - 1.95, u + 1.95, lo, lo + 1.05, -0.45, -0.1, PALE);
      quad4(out, 'trim', F.P(u + 1.95, lo, -0.45), F.P(u - 1.95, lo, -0.45), F.P(u - 1.95, lo + 1.05, -0.45), F.P(u + 1.95, lo + 1.05, -0.45), PALE);
      const G = facade([17.4, -33.8], [-1, 0]);
      if (detail === 3) for (const k of [-1, 1]) light(out, G, u + k * 0.6, lo + 0.2, 0.85, 5, 2, { shut: 0.7 });
      for (const k of [-1, 1]) {
        light(out, F, u + k * 0.62, 4.3, 0.9, 3.7, detail, { shut: k > 0 ? 0.8 : 0.4 });
        square(out, F, u + k * 0.95, 10, 0.75, 2, detail, { shut: k > 0 });
      }
      if (detail === 3) square(out, F, u, 10, 0.75, 2, 2);
      if (i) stud(out, 'trim', F, a - 0.4, a + 0.4, -3.2, 13, 0, 0.5, PALE);
      if (i) stud(out, 'trim', F, a - 0.3, a + 0.3, 21.5, TOP, 0, 0.4, PALE);
    }
    if (detail) dormer(out, F, u, w / 2 - 0.12, TOP, 30.6, 9.5, detail, { rose: true });
  }
  if (detail) sweep(out, 'trim', [[17.4, -37.4], [-17.4, -37.4]], [[0, 24.4], [0.5, 25], [0.5, TOP], [-0.5, TOP + 0.02]], PALE, { closed: false });
  if (detail > 1) stud(out, 'trim', F, 0, L, 12.9, 13.6, 0, 0.5, PALE, { bottom: true });
  // The roof behind the gablets and the block's walls over the side roofs.
  const [x, z0, z1] = [17.4, -37.4, -23.4];
  if (detail) for (const s of [-1, 1]) face(out, 'stone', [[s * x, DECK - 0.2, z0], [s * x, DECK - 0.2, z1], [s * x, TOP, z1], [s * x, TOP, z0]], [s, 0, 0], STONE);
  face(out, 'stone', [[-x, DECK - 0.2, z1], [x, DECK - 0.2, z1], [x, TOP, z1], [-x, TOP, z1]], [0, 0, 1], STONE);
  face(out, 'copper', [[-x, TOP - 0.03, z0], [x, TOP - 0.03, z0], [x, TOP - 0.03, z1], [-x, TOP - 0.03, z1]], UP, LEAD);
  mansard(out, 'slate', [-16.6, -30, 16.6, z1 - 0.1], TOP, [-14, -27, 14, -26.4], 29.4, SLATE, { dark: SLATE_DARK });
}

// ------------------------------------------------------------------------------------------ the dome

const DOME = [[52, 11.1], [54.5, 11.45], [57, 11.3], [59.5, 10.75], [62, 9.75], [64.5, 8.3], [66.8, 6.55], [68.8, 4.65], [70.4, 2.9], [71.4, 2.2]];
function dome(out, detail) {
  const n = 16,
    turn = Math.PI / 16;
  const polar = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];
  if (detail === 0) {
    lathe(out, 'stone', [0, 0], [[DECK, 13.4, 13.4], [52, 12.6, 12.6]], 10, PALE);
    lathe(out, 'slate', [0, 0], [[52, 11.2, 11.2], [58, 11.3, 11.3], [65, 8, 8], [71.4, 2.2, 2.2]], 10, SLATE, { capTop: false });
    lathe(out, 'copper', [0, 0], [[71.2, 2.2, 2.2], [80, 1.7, 1.7], [96, 0, 0]], 5, RIB);
    lathe(out, 'trim', [0, 0], [[DECK, 20, 20], [30, 19.4, 19.4], [45, 13, 13]], 8, SHADE, { capTop: false });
    return;
  }
  lathe(out, 'stone', [0, 0], [[DECK - 0.4, 12.9, 12.9], [47.8, 12.6, 12.6]], n, PALE, { rotation: turn, capTop: false });
  // Gallery of little arches under the shell.
  if (detail === 1) lathe(out, 'trim', [0, 0], [[47.8, 12.6, 12.6], [52.6, 13, 13], [52, 11, 11]], n, PALE, { rotation: turn, capTop: false });
  else lathe(out, 'trim', [0, 0], [[47.6, 12.6, 12.6], [48.1, 13.2, 13.2], [48.6, 13.2, 13.2], [48.7, 12.9, 12.9], [52, 12.9, 12.9], [52.3, 13.2, 13.2], [52.8, 13.1, 13.1], [52.8, 12.3, 12.3], [52, 11, 11]], n, PALE, { rotation: turn, capTop: false });
  const shell = DOME.filter((_, i) => detail === 3 || (detail === 2 ? i % 2 === 0 || i === 9 : [0, 2, 5, 7, 9].includes(i)));
  for (let k = 0; k < n; k++) {
    // Each bay of the shell swells a little between its ribs.
    const a = turn + (k * 2 * Math.PI) / n,
      b = a + (2 * Math.PI) / n,
      m = (a + b) / 2;
    const cuts = detail === 3 ? [a, m, b] : [a, b];
    for (let i = 0; i + 1 < shell.length; i++)
      for (let j = 0; j + 1 < cuts.length; j++) {
        const [y, r] = shell[i],
          [Y, R] = shell[i + 1];
        quad4(out, 'slate', polar(r, cuts[j + 1], y), polar(r, cuts[j], y), polar(R, cuts[j], Y), polar(R, cuts[j + 1], Y), SLATE);
      }
    // The rib.
    const w = detail === 1 ? 0.045 : 0.03;
    for (let i = 0; i + 1 < shell.length; i++) {
      const [y, r] = shell[i],
        [Y, R] = shell[i + 1],
        e = 0.3,
        q = w * Math.min(1, 1.9 * (r / 11.4)) * (11.4 / r) * 0.8,
        Q = w * Math.min(1, 1.9 * (R / 11.4)) * (11.4 / R) * 0.8;
      quad4(out, 'copper', polar(r + e, a + q, y + 0.05), polar(r + e, a - q, y + 0.05), polar(R + e, a - Q, Y + 0.12), polar(R + e, a + Q, Y + 0.12), RIB);
      if (detail === 3) {
        quad4(out, 'copper', polar(r - 0.1, a + q, y), polar(r + e, a + q, y + 0.05), polar(R + e, a + Q, Y + 0.12), polar(R - 0.1, a + Q, Y), RIB);
        quad4(out, 'copper', polar(r + e, a - q, y + 0.05), polar(r - 0.1, a - q, y), polar(R - 0.1, a - Q, Y), polar(R + e, a - Q, Y + 0.12), RIB);
      }
    }
    if (detail > 1) pinnacle(out, 'copper', [6.6 * Math.cos(a), 6.6 * Math.sin(a)], 0.26, 66.4, detail === 3 ? 68.2 : 66.4, 70, RIB, { wide: 1.6 });
    // Corner pier of the drum with its pinnacle.
    const c = polar(13.1, a, 0);
    if (detail === 1) pinnacle(out, 'trim', [c[0], c[2]], 0.9, 42, 42, 57.4, PALE, { sides: 3 });
    else pinnacle(out, 'trim', [c[0], c[2]], 0.72, DECK, 53.6, 57.6, PALE, { turn: a + Math.PI / 4, wide: detail === 3 ? 1.25 : 1 });
    // Window, rose and gallery of the bay.
    const F = facade([12.62 * Math.cos(Math.PI / n) * Math.cos(m), 12.62 * Math.cos(Math.PI / n) * Math.sin(m)], [Math.sin(m), -Math.cos(m)]);
    if (detail === 1) {
      pane(out, 'glass', F, arch(0, 1.25, 28, 38.6, 1.8, 1), 0.3, GLASS);
      flat(out, 'glass', F, -0.7, 0.7, 43.4, 45, 0.3, GLASS);
      flat(out, 'glass', F, -1.8, 1.8, 49.4, 51.4, 0.45, DEEP);
      continue;
    }
    const s = detail === 3 ? 4 : 2;
    const o = arch(0, 1.35, 27, 38.4, 1.9, s),
      O = arch(0, 1.72, 27, 38.4, 2.35, s);
    pane(out, 'glass', F, o, 0.28, GLASS);
    reveal(out, 'trim', F, O, o, 0.52, 0.52, PALE);
    if (detail === 3) {
      reveal(out, 'trim', F, O, O, 0.52, 0.1, PALE);
      reveal(out, 'trim', F, o, o, 0.26, 0.52, SHADE);
      for (const u of [-0.45, 0.45]) stud(out, 'trim', F, u - 0.08, u + 0.08, 27, 37, 0.28, 0.44, PALE);
      flat(out, 'trim', F, -1.35, 1.35, 36.7, 36.95, 0.42, PALE);
      flat(out, 'trim', F, -1.35, 1.35, 31.5, 31.75, 0.42, PALE);
    }
    const q = detail === 3 ? 10 : 6,
      circle = (r) => Array.from({ length: q + 1 }, (_, i) => [r * Math.cos(Math.PI - (i / q) * 2 * Math.PI), 44.2 + r * Math.sin(Math.PI - (i / q) * 2 * Math.PI)]);
    pane(out, 'glass', F, circle(0.95).slice(0, -1), 0.28, DEEP);
    if (detail === 3) reveal(out, 'trim', F, circle(1.25), circle(0.95), 0.44, 0.44, PALE);
    flat(out, 'glass', F, -2.1, 2.1, 49.2, 51.5, 0.42, DEEP);
    const p = detail === 3 ? 5 : -1;
    for (let i = 0; i <= p; i++) stud(out, 'trim', F, -2.1 + (4.2 * i) / p - 0.13, -2.1 + (4.2 * i) / p + 0.13, 49.1, 51.6, 0.3, 0.62, PALE, { top: false });
  }
  // Flying buttresses, sixteen of them.
  for (let k = 0; k < n; k++) {
    const a = turn + (k * 2 * Math.PI) / n,
      F = facade([0, 0], [Math.cos(a), Math.sin(a)]);
    if (detail === 1) {
      const p = polar(19.6, a, 0);
      pinnacle(out, 'trim', [p[0], p[2]], 1.3, DECK, DECK, 41, PALE, { sides: 3 });
      const q = [F.P(13, 38.6), F.P(19.6, 32), F.P(19.6, 34.4), F.P(13, 42.6)];
      quad4(out, 'trim', ...q, PALE);
      quad4(out, 'trim', ...q.slice().reverse(), PALE);
      continue;
    }
    const t = 0.45;
    stud(out, 'trim', F, 18.6, 20.4, DECK - 0.3, 34.6, -t * 1.3, t * 1.3, PALE);
    quad4(out, 'trim', F.P(20.4, DECK - 0.3, -t * 1.3), F.P(18.6, DECK - 0.3, -t * 1.3), F.P(18.6, 34.6, -t * 1.3), F.P(20.4, 34.6, -t * 1.3), PALE);
    const p = polar(19.5, a, 0);
    pinnacle(out, 'trim', [p[0], p[2]], 0.62, 34.4, 37.2, 42, PALE, { turn: a + Math.PI / 4, wide: detail === 3 ? 1.25 : 1 });
    for (const [y, Y, h] of detail === 3 ? [[33.2, 40.8, 1.5], [27.4, 32.6, 1.3]] : [[33.2, 40.8, 1.6]]) {
      const [A, B, C, D] = [[12.6, Y - h], [18.7, y - h * 0.8], [18.7, y], [12.6, Y]];
      const at = (d) => [A, B, C, D].map(([u, v]) => F.P(u, v, d));
      quad4(out, 'trim', ...at(t * 0.8), PALE);
      quad4(out, 'trim', ...at(-t * 0.8).reverse(), PALE);
      quad4(out, 'trim', F.P(...D, t * 0.8), F.P(...C, t * 0.8), F.P(...C, -t * 0.8), F.P(...D, -t * 0.8), PALE);
      quad4(out, 'trim', F.P(...A, -t * 0.8), F.P(...B, -t * 0.8), F.P(...B, t * 0.8), F.P(...A, t * 0.8), SHADE);
    }
  }
  // Lantern and needle.
  const L = detail === 1 ? [[71.2, 2.4, 2.4], [73, 1.7, 1.7], [79.5, 1.6, 1.6], [80, 1.9, 1.9], [82, 1, 1], [96, 0.05, 0.05]] : [[71, 2.7, 2.7], [71.6, 2.9, 2.9], [72, 2.3, 2.3], [73.4, 1.9, 1.9], [73.6, 2.5, 2.5], [74.3, 2.5, 2.5], [74.4, 1.35, 1.35], [78.6, 1.3, 1.3], [78.8, 1.75, 1.75], [79.4, 1.7, 1.7], [82.5, 0.95, 0.95], [82.7, 1.15, 1.15], [83, 0.85, 0.85], [92, 0.22, 0.22], [92.2, 0.4, 0.4], [92.5, 0.12, 0.12], [96.2, 0.05, 0.05]];
  lathe(out, 'copper', [0, 0], L, 8, RIB, { rotation: Math.PI / 8 });
  if (detail > 1)
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k * Math.PI) / 4;
      pinnacle(out, 'copper', [2.3 * Math.cos(a), 2.3 * Math.sin(a)], 0.2, 74.2, 78.4, 81, IRON, { wide: 1.4 });
      if (detail === 3) beam(out, 'copper', [2.3 * Math.cos(a), 78, 2.3 * Math.sin(a)], [1.2 * Math.cos(a), 79.2, 1.2 * Math.sin(a)], 0.16, 0.22, IRON);
      if (detail === 3) pane(out, 'glass', facade([1.3 * Math.cos(k * (Math.PI / 4)) * 0.95, 1.3 * Math.sin(k * (Math.PI / 4)) * 0.95], [Math.sin(k * (Math.PI / 4)), -Math.cos(k * (Math.PI / 4))]), arch(0, 0.28, 74.8, 77.4, 0.4, 1), 0.08, GLASS);
    }
}

// ------------------------------------------------------------------------------- halls between the masses

/** A gabled hall [x0..x1] × [z0..z1] whose ridge runs along x or z. */
function hall(out, [x0, z0, x1, z1], eave, ridge, along, detail, { hip = 0, wall = BUFF } = {}) {
  const c = [[x0, z1], [x1, z1], [x1, z0], [x0, z0], [x0, z1]];
  wallRun(out, 'stone', c, DECK - 0.5, eave, wall);
  const X = along === 'x';
  const m = X ? (z0 + z1) / 2 : (x0 + x1) / 2;
  const r = X ? [[x0 + hip, ridge, m], [x1 - hip, ridge, m]] : [[m, ridge, z0 + hip], [m, ridge, z1 - hip]];
  const p = (x, z) => [x, eave, z];
  if (X) {
    face(out, 'slate', [p(x0, z1), p(x1, z1), r[1], r[0]], [0, 1, 1], SLATE);
    face(out, 'slate', [p(x0, z0), p(x1, z0), r[1], r[0]], [0, 1, -1], SLATE);
    face(out, 'slate', [p(x0, z0), p(x0, z1), r[0]], [-1, 0.1, 0], SLATE_DARK);
    face(out, 'slate', [p(x1, z0), p(x1, z1), r[1]], [1, 0.1, 0], SLATE_DARK);
  } else {
    face(out, 'slate', [p(x0, z0), p(x0, z1), r[1], r[0]], [-1, 1, 0], SLATE);
    face(out, 'slate', [p(x1, z0), p(x1, z1), r[1], r[0]], [1, 1, 0], SLATE);
    face(out, 'slate', [p(x0, z0), p(x1, z0), r[0]], [0, 0.1, -1], SLATE_DARK);
    face(out, 'slate', [p(x0, z1), p(x1, z1), r[1]], [0, 0.1, 1], SLATE_DARK);
  }
  if (detail === 3)
    for (const i of X ? [0, 2] : [1, 3]) {
      const F = wallFace(c[i], c[i + 1]),
        n = Math.max(2, Math.round(F.length / 4.6));
      stud(out, 'trim', F, 0, F.length, eave - 0.4, eave + 0.35, -0.3, 0.3, BUFF, { bottom: true });
      quad4(out, 'trim', F.P(F.length, eave - 0.4, -0.3), F.P(0, eave - 0.4, -0.3), F.P(0, eave + 0.35, -0.3), F.P(F.length, eave + 0.35, -0.3), BUFF);
      for (let k = 0; k < n; k++) light(out, F, ((k + 0.5) * F.length) / n, DECK + 0.3, 1.4, eave - DECK - 1.2, 2, { rise: 0.7 });
    }
}

// --------------------------------------------------------------------------------------- square front

/** The entrance block: three portals, six great windows and five gables between two mansards. */
function entrance(out, detail) {
  const F = facade([-14.3, 80.8], [1, 0]),
    m = 14.3,
    TOP = 26.6;
  // Raised above the side parts.
  const c = [[-14.3, 80.8], [14.3, 80.8], [14.3, 63], [-14.3, 63], [-14.3, 80.8]];
  wallRun(out, 'stone', c, EAVE - 0.6, TOP, STONE);
  const portal = (k) => m + k * 4.85;
  if (detail === 1) {
    for (const k of [-1, 0, 1]) {
      pane(out, 'glass', F, arch(portal(k), 1.75, 3.2, 8.4, 2.6, 1), 0.14, DEEP);
      flat(out, 'glass', F, portal(k) - 1.5, portal(k) + 1.5, 15.6, 21.4, 0.12, SHUTTER);
    }
    for (const k of [-1, 1]) {
      flat(out, 'glass', F, m + k * 10.8 - 1, m + k * 10.8 + 1, 4.4, 8, 0.12, SHUTTER);
      flat(out, 'glass', F, m + k * 10.8 - 1, m + k * 10.8 + 1, 13.7, 18.4, 0.12, SHUTTER);
    }
    for (const u of [0.7, 7.2, 21.4, 27.9]) stud(out, 'trim', F, u - 0.6, u + 0.6, 0, TOP, 0, 0.8, PALE, { top: false });
  } else if (detail > 1) {
    const n = detail === 3 ? 6 : 2;
    for (const k of [-1, 0, 1]) {
      const u = portal(k);
      const o = arch(u, 1.75, 3.2, 8.2, 2.5, n),
        O = arch(u, 2.3, 3.2, 8.2, 3.15, n);
      pane(out, 'glass', F, o, 0.06, DEEP);
      reveal(out, 'trim', F, O, o, 0.6, 0.6, PALE);
      reveal(out, 'trim', F, O, O, 0.6, 0, PALE);
      reveal(out, 'trim', F, o, o, 0.04, 0.6, SHADE);
      // Iron gates and a gable over the arch.
      if (detail === 3) for (let i = -4; i <= 4; i++) flat(out, 'glass', F, u + i * 0.4 - 0.04, u + i * 0.4 + 0.04, 3.2, 6.2, 0.2, BRONZE);
      if (detail === 3) flat(out, 'glass', F, u - 1.75, u + 1.75, 6.1, 6.3, 0.22, BRONZE);
      tri(out, 'trim', F.P(u - 1.7, 11.1, 0.32), F.P(u + 1.7, 11.1, 0.32), F.P(u, 14.3, 0.32), PALE);
      for (const j of [-1, 1]) light(out, F, u + j * 1.02, 15.5, 1.3, 6.3, detail, { rise: 0.8, shut: 0.25, frame: 0.26 });
      stud(out, 'trim', F, u - 2.1, u + 2.1, 14.6, 15.5, 0, 0.5, PALE, { bottom: detail === 3 });
      if (detail === 3) for (let i = -2; i <= 1; i++) flat(out, 'trim', F, u + i * 1 + 0.2, u + i * 1 + 0.8, 23.2, 24.1, 0.08, SHADE);
    }
    for (const k of [-1, 1]) {
      bay(out, F, m + k * 10.8 - 3.2, m + k * 10.8 + 3.2, detail, 'gable');
      for (const j of [-1, 1]) for (const i of [-1, 1]) light(out, F, m + k * 10.8 + j * 1.05 + i * 0.36, 21.9, 0.52, 2.6, 2, { frame: 0.12 });
    }
    for (const u of [0.7, 7.2, 21.4, 27.9]) {
      stud(out, 'trim', F, u - 0.85, u + 0.85, -3.2, 11, 0, 1.4, PALE);
      stud(out, 'trim', F, u - 0.7, u + 0.7, 11, 19, 0, 1, PALE);
      stud(out, 'trim', F, u - 0.55, u + 0.55, 19, TOP, 0, 0.7, PALE);
    }
    for (const k of [-0.5, 0.5]) {
      stud(out, 'trim', F, m + k * 4.85 - 0.3, m + k * 4.85 + 0.3, 11, TOP, 0, 0.5, PALE);
      stud(out, 'trim', F, m + k * 4.85 - 0.45, m + k * 4.85 + 0.45, 3.2, 8.4, 0.3, 0.9, PALE, { bottom: true });
    }
  }
  if (detail) sweep(out, 'trim', c.slice(0, -1), detail > 1 ? [[0, 25.4], [0.5, 26], [0.5, TOP], [-0.6, TOP + 0.03]] : [[0.3, 25.6], [0.4, TOP], [-0.6, TOP + 0.03]], PALE);
  if (detail > 1) gallery(out, [[-14.3, 80.8], [14.3, 80.8]], TOP, 27.9, 2);
  if (detail) for (const k of [-2, -1, 0, 1, 2]) dormer(out, F, m + k * 5.45, 2.35, detail > 1 ? 27.6 : TOP, 34.6, 5.4, detail, { inset: 0.14, rose: Math.abs(k) < 2 });
  if (detail > 1) for (const k of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]) pinnacle(out, 'trim', [k * 5.45, 80.6], 0.5, TOP, 30.4, 34, PALE);
  // Three roofs: a low one between two tall truncated ones.
  mansard(out, 'slate', [-13.6, 64, 13.6, 80], TOP, [-11, 67.4, 11, 76.8], 34.2, SLATE, { topColor: LEAD, dark: SLATE_DARK });
  for (const s of [-1, 1]) {
    const q = s > 0 ? [5.8, 64.2, 13.9, 80.1] : [-13.9, 64.2, -5.8, 80.1],
      t = s > 0 ? [8, 66.4, 11.7, 77.6] : [-11.7, 66.4, -8, 77.6];
    mansard(out, 'slate', q, TOP, t, 39.6, SLATE, { topColor: LEAD, dark: SLATE_DARK });
    if (detail > 1) {
      sweep(out, 'copper', [[t[0], t[3]], [t[2], t[3]], [t[2], t[1]], [t[0], t[1]]], [[0.45, 38], [0.15, 39.8], [-0.2, 39.8], [-0.2, 39.6]], RIB);
      cresting(out, [[t[0], t[3]], [t[2], t[3]], [t[2], t[1]], [t[0], t[1]], [t[0], t[3]]], 39.7, detail);
    }
  }
  if (detail === 3) cresting(out, [[-8, 76.8], [8, 76.8]], 34.2, 3);
  // The stair between its two lions.
  const steps = pick(detail, 1, 2, 5, 14),
    rise = 3.2 / steps,
    run = 7.4 / steps;
  for (let i = 0; i < steps; i++) {
    const z = 88.8 - i * run,
      y = (i + 1) * rise;
    quad4(out, 'stone', [-7.4, y - rise - (i ? 0 : 1.2), z], [7.4, y - rise - (i ? 0 : 1.2), z], [7.4, y, z], [-7.4, y, z], WALL);
    quad4(out, 'stone', [-7.4, y, z], [7.4, y, z], [7.4, y, i === steps - 1 ? 80.8 : z - run], [-7.4, y, i === steps - 1 ? 80.8 : z - run], PAVE);
  }
  if (detail) for (const s of [-1, 1]) {
    block(out, 'trim', s > 0 ? 7.4 : -9.6, 80.8, s > 0 ? 9.6 : -7.4, 89.6, -3.2, 3.25, PALE);
    if (detail < 2) continue;
    // A seated lion: haunches, chest, mane and head.
    const x = s * 8.5;
    block(out, 'door', x - 0.55, 86, x + 0.55, 88.4, 3.2, 4.5, BRONZE);
    if (detail === 3) {
      lathe(out, 'door', [x, 87.7], [[4, 0.6, 0.75], [5.2, 0.62, 0.6], [5.7, 0.5, 0.55], [6.1, 0.1, 0.1]], 7, BRONZE);
      lathe(out, 'door', [s * 8.5, 83], [[3.2, 0.7, 0.7], [3.8, 0.35, 0.35], [7, 0.14, 0.14], [7.3, 0.5, 0.5], [8.6, 0.42, 0.42], [9.4, 0.05, 0.05]], 6, BRONZE);
    } else block(out, 'door', x - 0.5, 87.2, x + 0.5, 88.3, 4.4, 5.9, BRONZE);
  }
}

/** The entrance block's flanks and the ranges behind them. */
function flank(out, detail) {
  if (detail) {
    const C = side(2),
      D = side(3);
    range(out, C, [0.4, 4.2, 9, 13.8, 17.6, 23.8], ['single', 'twin', 'twin', 'single', 'arch'], detail, { top: 27, skip: [0] });
    range(out, D, [0.6, 7.6, 14.7], 'arch', detail, { top: 27, skip: [0] });
    range(out, side(5), even(0.4, 32.9, 6), 'twin', detail, { skip: [0, 6] });
    bay(out, side(4), 0.8, 5.8, detail, 'single');
    gallery(out, HALF.slice(2, 6), EAVE, 24.2, detail);
    if (detail > 1) for (const [F, u] of [[C, 20.7], [D, 4.1], [D, 11.2]]) dormer(out, F, u, 1.9, 24, 29.6, 5, detail, { inset: 0.12 });
  }
  const t = { topColor: LEAD, dark: SLATE_DARK };
  if (detail) mansard(out, 'slate', [14.2, 61.5, 38, 74.6], DECK, [14.2, 64.8, 35, 71.4], 29.4, SLATE, t);
  mansard(out, 'slate', [27.2, 61, 38, 74.6], DECK + 0.1, [30.2, 63.8, 35, 71.8], 35.4, SLATE, t);
  if (detail > 1) sweep(out, 'copper', [[30.2, 71.8], [35, 71.8], [35, 63.8], [30.2, 63.8]], [[0.5, 34], [0.15, 35.6], [-0.2, 35.6], [-0.2, 35.4]], RIB);
  if (detail === 3) cresting(out, [[30.2, 71.8], [35, 71.8], [35, 63.8], [30.2, 63.8], [30.2, 71.8]], 35.5, 3);
  if (detail === 3) cresting(out, [[14.4, 71.4], [30.2, 71.4]], 29.4, 3);
  if (detail) mansard(out, 'slate', [20.6, 27.6, 31.6, 61.5], DECK, [23.4, 29, 28.8, 61.5], 27.6, SLATE, t);
  // Stair turret in the inner corner.
  const c = [34.4, 24.2];
  if (detail) {
    lathe(out, 'stone', c, [[-3.2, 2.7, 2.7], [25.6, 2.6, 2.6]], 8, STONE, { rotation: Math.PI / 8 });
    if (detail > 1) {
      lathe(out, 'trim', c, [[24.6, 2.6, 2.6], [25.2, 3, 3], [25.8, 3, 3], [25.9, 2.2, 2.2]], 8, PALE, { rotation: Math.PI / 8, capTop: false });
      for (let i = 0; i < 8; i++) {
        const a = Math.PI / 8 + (i * Math.PI) / 4;
        pinnacle(out, 'trim', [c[0] + 2.7 * Math.cos(a), c[1] + 2.7 * Math.sin(a)], 0.34, 25.2, detail === 3 ? 27 : 25.2, 29.2, PALE, { wide: 1 });
      }
      for (const [y, h] of [[4.3, 3.6], [13.8, 4.6]]) light(out, facade([c[0] + 2.47 * Math.SQRT1_2, c[1] + 2.47 * Math.SQRT1_2], [1, -1]), 0, y, 1, h, 2, { shut: 0.5 });
    }
  }
  spirelet(out, c, 27, 2.1, detail, { h: 16 });
}

/** The long wall on Kossuth square. */
function squareWing(out, detail) {
  const F = side(8),
    edges = [4.4, ...even(5.2, 67, 12).slice(1)];
  const kinds = edges.slice(1).map((_, i) => ([2, 6].includes(i) ? 'gable' : 'twin'));
  if (detail) range(out, F, edges, kinds, detail, { skip: [0, 12] });
  if (detail) tents(out, F, edges, [2, 6], detail);
}

// ----------------------------------------------------------------------------------------- the terrace

/** The river terrace over the quay road, its wall, balustrade and the two stairs. */
function terrace(out, detail) {
  const Y = 0.35,
    low = -9.5,
    z = -39.8,
    zc = -42;
  // Plan of half the terrace, with the stair's slot at x = 55.6 to 66.6.
  const [a, b, foot] = [56, 66.4, -48.4];
  const edge = [[148, -33.4], [148, -35.6], [131, z], [b, z], [a, z], [29, z], [27.4, zc], [0, zc]];
  const top = (...p) => face(out, 'stone', p.map(([x, q]) => [x, Y, q]), UP, PAVE);
  top([127, -33.4], [148, -33.4], [148, -35.6], [131, z], [127, z]);
  top([126, -22], [127, -22], [127, z], [126, z]);
  top([b, -22.5], [126, -22.5], [126, z], [b, z]);
  top([a, -22.5], [b, -22.5], [b, -36], [a, -36]);
  top([26, -22.5], [a, -22.5], [a, z], [29, z], [27.4, zc], [26, zc]);
  top([0, -36.5], [26, -36.5], [26, zc], [0, zc]);
  if (detail === 0) {
    wallRun(out, 'stone', edge, low, Y, WALL);
    face(out, 'stone', [[a, Y, -36], [b, Y, -36], [b, -6.2, foot], [a, -6.2, foot]], [0, 1, -1], PAVE);
    for (const x of [a, b]) face(out, 'stone', [[x, Y, -36], [x, low, -36], [x, low, foot], [x, -6.2, foot]], [x === a ? -1 : 1, 0, 0], WALL);
    return;
  }
  wallRun(out, 'stone', edge.slice(0, 4), low, Y, WALL);
  wallRun(out, 'stone', edge.slice(4), low, Y, WALL);
  face(out, 'stone', [[148, low, -33.4], [148, low, -35.6], [148, Y, -35.6], [148, Y, -33.4]], [1, 0, 0], WALL);
  face(out, 'stone', [[127, low, -33.4], [148, low, -33.4], [148, Y, -33.4], [127, Y, -33.4]], [0, 0, 1], WALL);
  // The stair goes down 6.4 m between two sloping walls.
  const n = pick(detail, 1, 2, 12, 39),
    dz = (foot + 36) / n,
    dy = 6.5 / n;
  for (let i = 0; i < n; i++) {
    const y = Y - i * dy,
      q = -36 + i * dz;
    face(out, 'stone', [[a, y, q], [b, y, q], [b, y - dy, q], [a, y - dy, q]], [0, 0, -1], WALL);
    face(out, 'stone', [[a, y - dy, q], [b, y - dy, q], [b, y - dy, q + dz], [a, y - dy, q + dz]], UP, PAVE);
  }
  face(out, 'stone', [[a, low, foot], [b, low, foot], [b, Y - 6.5, foot], [a, Y - 6.5, foot]], [0, 0, -1], WALL);
  for (const s of [a, b]) {
    const [x0, x1] = s === a ? [a - 0.7, a] : [b, b + 0.7];
    const p = [[-36, Y + 0.9], [-37, Y + 0.9], [foot, -5.3], [foot, low], [-36, low]];
    face(out, 'trim', p.map(([q, y]) => [x0, y, q]), [-1, 0, 0], WALL);
    face(out, 'trim', p.map(([q, y]) => [x1, y, q]), [1, 0, 0], WALL);
    for (let i = 0; i < 3; i++) face(out, 'trim', [[x0, p[i][1], p[i][0]], [x1, p[i][1], p[i][0]], [x1, p[i + 1][1], p[i + 1][0]], [x0, p[i + 1][1], p[i + 1][0]]], i === 2 ? [0, 0, -1] : [0, 1, -0.1], PALE);
    face(out, 'trim', [[x0, low, -36], [x1, low, -36], [x1, Y + 0.9, -36], [x0, Y + 0.9, -36]], [0, 0, 1], PALE);
  }
  // Balustrade.
  const runs = detail > 1 ? [edge.slice(1, 4), edge.slice(4)] : [];
  for (const r of runs)
    for (let i = 0; i + 1 < r.length; i++) {
      const F = wallFace(r[i], r[i + 1]),
        L = F.length;
      stud(out, 'trim', F, 0, L, Y - 0.5, Y + (detail > 2 ? 0.25 : 1.1), -0.4, 0.15, PALE);
      quad4(out, 'trim', F.P(0, Y - 0.5, -0.02), F.P(L, Y - 0.5, -0.02), F.P(L, Y - 0.5, 0.15), F.P(0, Y - 0.5, 0.15), PALE);
      const back = (y0, y1) => quad4(out, 'trim', F.P(L, y0, -0.4), F.P(0, y0, -0.4), F.P(0, y1, -0.4), F.P(L, y1, -0.4), PALE);
      back(Y - 0.02, Y + (detail > 2 ? 0.25 : 1.1));
      if (detail < 3) {
        if (detail === 2) flat(out, 'trim', F, 0.2, L - 0.2, Y + 0.3, Y + 0.85, 0.2, SHADE);
        continue;
      }
      stud(out, 'trim', F, 0, L, Y + 0.85, Y + 1.1, -0.4, 0.15, PALE, { bottom: true });
      back(Y + 0.85, Y + 1.1);
      flat(out, 'trim', F, 0, L, Y + 0.25, Y + 0.85, -0.2, SHADE);
      quad4(out, 'trim', F.P(L, Y + 0.25, -0.25), F.P(0, Y + 0.25, -0.25), F.P(0, Y + 0.85, -0.25), F.P(L, Y + 0.85, -0.25), SHADE);
      for (let k = 0; k <= Math.round(L / 3.4); k++) {
        const u = Math.min(L - 0.2, Math.max(0.2, (k * L) / Math.round(L / 3.4)));
        stud(out, 'trim', F, u - 0.18, u + 0.18, Y + 0.25, Y + 0.85, -0.2, 0.1, PALE, { top: false });
      }
    }
}

// --------------------------------------------------------------------------------------------- whole

const REF = 'palette:#ffffff';
function shell(out, detail) {
  const right = HALF.map(([x, z]) => [CX + x, z]),
    left = HALF.slice(1, -1).map(([x, z]) => [CX - x, z]).reverse();
  const ring = [...right, ...left];
  const holes = COURTS.flatMap(([a, b, c, d]) => [
    [[CX + a, d], [CX + a, b], [CX + c, b], [CX + c, d]],
    [[CX - c, d], [CX - c, b], [CX - a, b], [CX - a, d]],
  ]);
  if (!out.addCap('copper', REF, ring, holes, () => DECK, [0, 1, 0], (p) => p, LEAD)) throw new Error('deck');
  if (detail > 1) out.addCap('stone', REF, ring, holes, () => -3.2, [0, -1, 0], (p) => p, SHADE);
  for (const h of holes) {
    const r = h.slice().reverse();
    for (let i = 0; i < 4; i++) {
      const [a, b] = [r[(i + 1) % 4], r[i]];
      const F = wallFace(a, b);
      const n = [-(b[1] - a[1]), b[0] - a[0]];
      const c = [(h[0][0] + h[2][0]) / 2 - a[0], (h[0][1] + h[2][1]) / 2 - a[1]];
      const inward = [Math.sign(n[0] * c[0]) * n[0], 0, Math.sign(n[1] * c[1]) * n[1]];
      face(out, 'stone', [F.P(0, 0.3), F.P(F.length, 0.3), F.P(F.length, DECK), F.P(0, DECK)], inward, BUFF);
      if (detail < 3) continue;
      // Two rows of plain court windows.
      const G = inward[0] * F.normal[0] + inward[2] * F.normal[1] > 0 ? F : wallFace(b, a);
      const m = Math.round(F.length / 5);
      for (let k = 0; k < m; k++) for (const [y, H] of [[4.3, 3.6], [13.6, 4.4]]) flat(out, 'glass', G, ((k + 0.5) * F.length) / m - 0.9, ((k + 0.5) * F.length) / m + 0.9, y, y + H, 0.12, GLASS);
    }
    face(out, 'stone', h.map(([x, z]) => [x, 0.3, z]), UP, PAVE);
  }
}

function build(out, detail) {
  shell(out, detail);
  const mid = axial(out);
  both(out, (half) => {
    // Plain walls, except where a walk or a loggia opens them.
    HALF.slice(0, -1).forEach((a, i) => {
      if (i === 18 || (i === 20 && detail > 1)) return;
      wallRun(half, 'stone', [a, HALF[i + 1]], -3.2, EAVE, STONE);
    });
    if (detail > 1) {
      const F = side(20);
      flat(half, 'stone', F, 0, 8.6, -3.2, EAVE, 0, STONE);
      flat(half, 'stone', F, 8.6, 26, -3.2, 13.6, 0, STONE);
    }
    courses(half, detail);
    if (detail) riverWing(half, detail);
    squareWing(half, detail);
    flank(half, detail);
    pavilion(half, detail);
    chamber(half, detail);
    riverTower(half, detail);
    hall(half, [13.5, -5.8, 45.8, 6.2], 24.6, 29.6, 'x', detail);
    terrace(half, detail);
  });
  loggia(mid, detail);
  hall(mid, [-6.5, -23.5, 6.5, -12], 24.4, 29, 'z', detail);
  hall(mid, [-7.6, 13, 8, 62.6], 24.6, 31, 'z', detail, { hip: 3 });
  entrance(mid, detail);
  dome(axial(out), detail);
}

function skyline(out) {
  const right = HALF.map(([x, z]) => [CX + x, z]),
    left = HALF.slice(1, -1).map(([x, z]) => [CX - x, z]).reverse();
  if (!out.addCap('copper', REF, [...right, ...left], [], () => DECK, [0, 1, 0], (p) => p, LEAD)) throw new Error('deck');
  const mid = axial(out);
  both(out, (half) => {
    wallRun(half, 'stone', HALF, -3.2, DECK, STONE);
    // Ribbons of window along the long fronts, and a saw-tooth of slate over them.
    for (const [i, a, b] of [[2, 1, 23.4], [5, 1, 32], [8, 5, 66], [10, 1, 22.7], [11, 1, 23.8], [15, 1, 24], [16, 1, 22.7], [18, 1, 76]]) {
      const F = side(i);
      flat(half, 'glass', F, a, b, 13.6, 18.4, 0.2, rgb('8d7257'));
      if (i === 18) flat(half, 'glass', F, a, b, 1.8, 9.4, 0.2, rgb('7d7059'));
      else if (i !== 5) flat(half, 'glass', F, a, b, 4.4, 8, 0.2, rgb('94806a'));
      if (i !== 8 && i !== 18) continue;
      const n = 4,
        w = (b - a) / n;
      for (let k = 0; k < n; k++) {
        const p = [F.P(a + k * w, DECK, -0.5), F.P(a + (k + 1) * w, DECK, -0.5), F.P(a + (k + 1) * w, DECK, -10), F.P(a + k * w, DECK, -10)],
          r = F.P(a + (k + 0.5) * w, 27, -4.5);
        tri(half, 'slate', p[0], p[1], r, SLATE);
        tri(half, 'slate', p[1], p[2], r, SLATE);
        tri(half, 'slate', p[3], p[0], r, SLATE);
      }
    }
    pavilion(half, 0);
    const F = side(13);
    face(half, 'stone', [F.P(0.4, DECK, -0.3), F.P(14.3, DECK, -0.3), F.P(7.35, 37.6, -0.3)], out3(F), STONE);
    chamber(half, 0);
    flank(half, 0);
    riverTower(half, 0);
    hall(half, [13.5, -5.8, 45.8, 6.2], 24.6, 29.6, 'x', 0);
    terrace(half, 0);
  });
  loggia(mid, 0);
  hall(mid, [-7.6, 13, 8, 62.6], 24.6, 31, 'z', 0, { hip: 3 });
  entrance(mid, 0);
  dome(axial(out), 0);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'copper', 'slate', 'trim', 'door', 'glass'] });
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
