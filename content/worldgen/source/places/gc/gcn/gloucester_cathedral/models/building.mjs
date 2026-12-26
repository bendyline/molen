/**
 * Gloucester Cathedral: the panelled fifteenth-century tower with its pierced parapet and four open,
 * lantern-like corner turrets; the Norman nave behind Perpendicular battlements, with the great west
 * window and the two-storeyed south porch with its row of saints; the transepts with their spired
 * Norman stair turrets; the tall glazed choir and its bowed east window, wrapped by a two-storeyed
 * ambulatory with polygonal chapels; the Lady Chapel, almost all glass; and on the north the great
 * cloister with its garth, the chapter house and the library range.
 *
 * Frame (footprint.json): the tower stands at the origin, +X runs to the Lady Chapel and +Z to the
 * south, so the west front faces -X at x = -63.6. Plan follows the mapped parts. One recipe draws
 * four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  spire,
  tower,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.88 },
};

const STONE = rgb('cdbf9f'),
  PALE = rgb('ddd1b4'),
  SHADE = rgb('928668');
const ROOF = rgb('9a9fa3'),
  ROOF_DARK = rgb('7c8186'),
  TILE = rgb('847a69'),
  SLATE = rgb('70757b');
const GLASS = rgb('3a424a'),
  LOUVRE = rgb('4a463d'),
  DOOR = rgb('55402e');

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

/** How high an arch of this span and rise stands over its springing at du from the middle. */
function headAt(du, half, rise, round) {
  const x = Math.min(Math.abs(du), half);
  if (round) return Math.sqrt(Math.max(0, half * half - x * x)) * (rise / half);
  const R = (rise * rise + half * half) / (2 * half);
  return Math.sqrt(Math.max(0, R * R - Math.pow(x + R - half, 2)));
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

/**
 * A window: a pane, nearer by its moulded frame, mullions for `lights` lights and, in wide ones, bar
 * tracery that springs from every mullion with the curve of the head.
 */
function win(out, F, u, low, half, spring, detail, options = {}) {
  const { round = false, rise = round ? half : half * 1.3, lights = 1, frame = 0.28, tracery = lights > 2, transoms = 0, glass = GLASS, fine = true, color = PALE, base = 0, slot = 'trim' } = options;
  const steps = pick(detail, 1, round ? 2 : 1, fine || round ? 2 : 1, fine ? 5 : 2);
  const o = arch({ u, half, low, spring, rise, round }, steps);
  pane(out, 'glass', F, o, base + 0.06, glass);
  if (detail === 0 || (detail === 1 && half < 2.2)) return;
  const wide = arch({ u, half: half + frame, low: low - 0.1, spring, rise: rise + frame * 1.25, round }, steps);
  band(out, slot, F, wide, o, base + 0.24, base + (detail === 3 ? 0.12 : 0.2), color);
  if (detail === 3) {
    band(out, slot, F, arch({ u, half: half + frame + 0.02, low: low - 0.1, spring, rise: rise + frame * 1.25 + 0.02, round }, steps), wide, base, base + 0.24, color);
    if (fine) fbox(out, slot, F, u - half - frame, u + half + frame, low - 0.35, low - 0.05, base, base + 0.34, color, { bottom: true });
  }
  if (lights < 2 || detail === 1 || (detail === 2 && !fine)) return;
  const step = (2 * half) / lights,
    t = Math.min(0.24, step * 0.2),
    d = base + 0.16;
  const inside = (p) => Math.abs(p[0]) < half - 0.02 && p[1] < headAt(p[0], half, rise, round) - 0.02;
  for (let i = 1; i < lights; i++) {
    const m = -half + step * i;
    const top = tracery ? 0 : headAt(m, half, rise, round);
    flat(out, slot, F, u + m - t / 2, u + m + t / 2, low, spring + top, d, color);
  }
  for (let i = 1; i <= transoms; i++) {
    const y = low + ((spring - low) * i) / (transoms + 1);
    flat(out, slot, F, u - half, u + half, y - t * 0.6, y + t * 0.6, d + 0.01, color);
  }
  if (detail < 3) {
    if (tracery) ringOf(out, F, u, spring + rise * 0.42, Math.min(half * 0.42, rise * 0.34), d + 0.02, 6, t, color, slot);
    return;
  }
  // Heads of the lights.
  if (fine)
    for (let i = 0; i < lights; i++) {
      const c = -half + step * (i + 0.5);
      const y = tracery ? 0 : headAt(Math.abs(c) + step / 2, half, rise, round) - step * 0.5;
      const pts = pointedArch(step / 2, step * 0.7, 2).map(([a, b]) => [c + a, b + y]);
      for (let k = 0; k + 1 < pts.length; k++) if (inside(pts[k]) || inside(pts[k + 1])) strip(out, F, [u + pts[k][0], spring + pts[k][1]], [u + pts[k + 1][0], spring + pts[k + 1][1]], d + 0.02, t * 0.8, color, slot);
    }
  if (!tracery) return;
  const R = (rise * rise + half * half) / (2 * half);
  for (let i = 1; i < lights; i++)
    for (const s of [-1, 1]) {
      // The head's own curve, moved to start at this mullion.
      const foot = -half + step * i;
      let last = [foot, 0];
      for (let k = 1; k <= 7; k++) {
        const y = (rise * k) / 7;
        const run = R - Math.sqrt(Math.max(0, R * R - y * y));
        const p = [foot + s * run, y];
        if (!inside(p)) break;
        strip(out, F, [u + last[0], spring + last[1]], [u + p[0], spring + p[1]], d + 0.02, t * 0.8, color, slot);
        last = p;
      }
    }
}

/** A tapered finial on a square or octagonal shaft; with `crockets`, stubs up its edges. */
function pinnacle(out, [x, z], r, y0, y1, top, sides, { color = PALE, slot = 'trim', crockets = 0, turn = Math.PI / sides } = {}) {
  lathe(out, slot, [x, z], [[y0, r, r], [y1, r, r], [y1 + 0.02, r * 1.18, r * 1.18], [top, 0.07, 0.07]], sides, color, { rotation: turn });
  for (let i = 1; i <= crockets; i++) {
    const k = i / (crockets + 1),
      q = r * 1.18 * (1 - k) + 0.07,
      y = y1 + (top - y1) * k,
      s = Math.min(0.16, r * 0.2);
    for (let j = 0; j < 4; j++) {
      const a = turn + (j * Math.PI) / 2;
      lathe(out, slot, [x + Math.cos(a) * (q + s * 0.3), z + Math.sin(a) * (q + s * 0.3)], [[y - s, 0, 0], [y, s, s], [y + s * 1.2, 0, 0]], 4, color);
    }
  }
}

/** A plain pyramid from afar, a pinnacle from nearby. */
function cone(out, at, r, y, top, detail, options = {}) {
  if (detail === 3) pinnacle(out, at, r, y, y + (top - y) * 0.3, top, options.sides ?? 8, options);
  else if (detail === 2) lathe(out, options.slot ?? 'trim', at, [[y, r, r], [y + (top - y) * 0.3, r * 1.1, r * 1.1], [top, 0, 0]], 4, options.color ?? PALE, { rotation: Math.PI / 4 });
  else lathe(out, 'trim', at, [[y, r * 1.1, r * 1.1], [top, 0, 0]], 4, options.color ?? PALE, { rotation: Math.PI / 4 });
}

/** Battlements along a facade: a solid band from afar, merlons from nearby. */
function battlement(out, F, a, b, y, h, detail, { d = 0.3, thick = 0.5, step = 1.7, color = PALE, slot = 'trim' } = {}) {
  if (detail < 2) {
    if (detail === 1) fbox(out, slot, F, a, b, y, y + h * 0.8, d - thick, d, color);
    return;
  }
  const low = y + h * 0.5;
  fbox(out, slot, F, a, b, y, low, d - thick, d, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / step)),
    w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const u = a + w * (i + 0.2);
    if (detail === 3) fbox(out, slot, F, u, u + w * 0.6, low, y + h, d - thick, d, color);
    else {
      flat(out, slot, F, u, u + w * 0.6, low, y + h, d, color);
      quad4(out, slot, F.P(u + w * 0.6, low, d - thick), F.P(u, low, d - thick), F.P(u, y + h, d - thick), F.P(u + w * 0.6, y + h, d - thick), color);
    }
  }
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

/** A row of blind arches between two string courses, the wall between them in shade. */
function arcade(out, F, a, b, y, Y, n, detail, { round = false, shade = SHADE, color = PALE, base = 0, glass = 0, courses = true } = {}) {
  if (detail === 0) return;
  const w = (b - a) / n;
  if (detail === 1) {
    flat(out, 'trim', F, a, b, y + (Y - y) * 0.12, Y - (Y - y) * 0.16, base + 0.12, shade);
    return;
  }
  flat(out, 'trim', F, a, b, y, Y, base + 0.05, shade);
  const t = Math.min(0.26, w * 0.17),
    half = w / 2 - t / 2,
    rise = round ? half : half * 1.35,
    spring = Y - 0.25 - rise - t * 0.4;
  for (let i = 0; i <= n; i++) {
    const u = a + w * i;
    if (detail === 3 && w > 1.25) fbox(out, 'trim', F, Math.max(a, u - t / 2), Math.min(b, u + t / 2), y, spring, base + 0.05, base + 0.24, color);
    else flat(out, 'trim', F, Math.max(a, u - t / 2), Math.min(b, u + t / 2), y, spring, base + 0.18, color);
  }
  const steps = detail === 3 ? (w > 1.25 ? 3 : 2) : 1;
  for (let i = 0; i < n; i++) {
    const u = a + w * (i + 0.5);
    const inner = arch({ u, half, low: spring, spring, rise, round }, steps).slice(1, -1);
    for (let k = 0; k + 1 < inner.length; k++)
      quad4(out, 'trim', F.P(...inner[k], base + 0.2), F.P(...inner[k + 1], base + 0.2), F.P(inner[k + 1][0] === u + half ? u + w / 2 : inner[k + 1][0], Y - 0.2, base + 0.2), F.P(inner[k][0] === u - half ? u - w / 2 : inner[k][0], Y - 0.2, base + 0.2), color);
    if (glass && detail > 1 && (glass === 1 || i % glass === (glass >> 1))) pane(out, 'glass', F, arch({ u, half: half * 0.8, low: y + 0.3, spring: spring - 0.1, rise: rise * 0.8, round }, steps), base + 0.1, GLASS);
  }
  if (courses && detail === 2) {
    flat(out, 'trim', F, a, b, Y - 0.22, Y, base + 0.26, color);
    flat(out, 'trim', F, a, b, y - 0.12, y + 0.08, base + 0.24, color);
  } else if (courses) {
    fbox(out, 'trim', F, a, b, Y - 0.22, Y, base, base + 0.32, color, { bottom: true });
    fbox(out, 'trim', F, a, b, y - 0.12, y + 0.08, base, base + 0.3, color, { bottom: true });
  }
}

/** A stepped buttress against a wall: [[depth, top], ...] from the foot up, each stage with a sloped shoulder. */
function buttress(out, F, u, w, stages, y0, detail, { color = STONE, cap = PALE, slope = 1.1 } = {}) {
  const a = u - w / 2,
    b = u + w / 2;
  let y = y0;
  const S = detail < 2 ? [[stages[0][0], stages.at(-1)[1]]] : stages;
  const back = S.at(-1)[1] + S.at(-1)[0] * slope;
  quad4(out, 'stone', F.P(b, y0, 0), F.P(a, y0, 0), F.P(a, back, 0), F.P(b, back, 0), color);
  S.forEach(([d, top], i) => {
    const next = i + 1 < S.length ? S[i + 1][0] : 0,
      Y = top + (d - next) * slope;
    flat(out, 'stone', F, a, b, y, top, d, color);
    quad4(out, 'trim', F.P(a, top, d + (detail > 1 ? 0.08 : 0)), F.P(b, top, d + (detail > 1 ? 0.08 : 0)), F.P(b, Y, next), F.P(a, Y, next), cap);
    // Sides, down to the wall.
    quad4(out, 'stone', F.P(b, y, d), F.P(b, y, 0), F.P(b, top, 0), F.P(b, top, d), color);
    quad4(out, 'stone', F.P(a, y, 0), F.P(a, y, d), F.P(a, top, d), F.P(a, top, 0), color);
    if (next > 0.01) {
      quad4(out, 'stone', F.P(b, top, d), F.P(b, top, 0), F.P(b, Y, 0), F.P(b, Y, next), color);
      quad4(out, 'stone', F.P(a, top, 0), F.P(a, top, d), F.P(a, Y, next), F.P(a, Y, 0), color);
    } else {
      tri(out, 'stone', F.P(b, top, d), F.P(b, top, 0), F.P(b, Y, 0), color);
      tri(out, 'stone', F.P(a, top, 0), F.P(a, top, d), F.P(a, Y, 0), color);
    }
    y = next > 0.01 ? Y : top;
  });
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

/** Seams on a roof slope between eave and ridge, seen only up close. */
function seams(out, A, u0, u1, low, high, detail, step = 1.4, color = ROOF_DARK) {
  if (detail < 3) return;
  const n = Math.round((u1 - u0) / step);
  for (let i = 1; i < n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    const s = Math.sign(low[0]);
    const q = [A.p(u - 0.07, low[1] + 0.06, low[0]), A.p(u + 0.07, low[1] + 0.06, low[0]), A.p(u + 0.07, high[1] + 0.06, high[0]), A.p(u - 0.07, high[1] + 0.06, high[0])];
    quad4(out, 'lead', ...(s > 0 ? q : q.reverse()), color);
  }
}

/** A standing figure, a few facets: robe, shoulders, head. */
function figure(out, slot, [x, y, z], h, sides, color, width = 0.17) {
  const r = h * width;
  lathe(out, slot, [x, z], sides < 5 ? [[y, r, r], [y + h * 0.8, r * 0.95, r * 0.95], [y + h, r * 0.35, r * 0.35]] : [[y, r * 1.05, r * 1.05], [y + h * 0.45, r * 0.85, r * 0.85], [y + h * 0.78, r, r], [y + h * 0.84, r * 0.38, r * 0.38], [y + h * 0.92, r * 0.48, r * 0.48], [y + h, r * 0.2, r * 0.2]], sides, color);
}

/** A niche on a wall: shaded back, a figure and a gabled canopy. */
function niche(out, F, u, y, Y, half, d, detail, { statue = true, gablet = true } = {}) {
  const h = Y - y;
  if (detail < 2) return;
  flat(out, 'trim', F, u - half, u + half, y, Y - half * 0.6, d + 0.06, SHADE);
  if (statue) {
    const p = F.P(u, y + h * 0.04, d + half * 0.45);
    figure(out, 'trim', p, h * 0.7, detail === 3 ? 6 : 3, PALE, Math.min(0.2, (half * 0.72) / (h * 0.7)));
  }
  if (gablet) {
    const g = half * 1.25;
    tri(out, 'trim', F.P(u - g, Y - g * 1.1, d + 0.3), F.P(u + g, Y - g * 1.1, d + 0.3), F.P(u, Y + g * 0.5, d + 0.3), PALE);
    if (detail === 3) {
      quad4(out, 'trim', F.P(u + g, Y - g * 1.1, d + 0.3), F.P(u + g, Y - g * 1.1, d), F.P(u, Y + g * 0.5, d), F.P(u, Y + g * 0.5, d + 0.3), PALE);
      quad4(out, 'trim', F.P(u - g, Y - g * 1.1, d), F.P(u - g, Y - g * 1.1, d + 0.3), F.P(u, Y + g * 0.5, d + 0.3), F.P(u, Y + g * 0.5, d), PALE);
      quad4(out, 'trim', F.P(u - g, Y - g * 1.1, d), F.P(u + g, Y - g * 1.1, d), F.P(u + g, Y - g * 1.1, d + 0.3), F.P(u - g, Y - g * 1.1, d + 0.3), SHADE);
    }
  }
  if (detail === 3) for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * half - 0.09, u + s * half + 0.09, y, Y - half * 0.7, d, d + 0.28, PALE);
}

const NAVE = axis([0, 0], [1, 0]);
const CROSS = axis([0, 0], [0, 1]);
const BASE = -3.2;

/** A battlemented parapet pierced with upright slots: rails and bars nearby, a solid band from afar. */
function openwork(out, F, a, b, y, Y, detail, { d = 0.3, step = 2.6, bars = 0.62 } = {}) {
  const mid = y + (Y - y) * 0.62;
  if (detail < 2) return battlement(out, F, a, b, y, Y - y, detail, { d, step });
  const n = Math.max(1, Math.round((b - a) / step)),
    w = (b - a) / n;
  if (detail === 2) {
    fbox(out, 'trim', F, a, b, y, mid, d - 0.35, d, PALE, { bottom: true });
    for (let i = 0; i < n; i++) {
      const u = a + w * (i + 0.22);
      flat(out, 'trim', F, u, u + w * 0.56, mid, Y, d, PALE);
      quad4(out, 'trim', F.P(u + w * 0.56, mid, d - 0.3), F.P(u, mid, d - 0.3), F.P(u, Y, d - 0.3), F.P(u + w * 0.56, Y, d - 0.3), PALE);
      flat(out, 'trim', F, u + 0.15, u + w * 0.56 - 0.15, y + 0.3, Y - 0.25, d + 0.06, SHADE);
    }
    return undefined;
  }
  fbox(out, 'trim', F, a, b, y, y + 0.24, d - 0.38, d + 0.05, PALE, { bottom: true });
  for (let i = 0; i < n; i++) {
    const u0 = a + w * i,
      u1 = u0 + w * 0.22,
      u2 = u0 + w * 0.78;
    fbox(out, 'trim', F, u1, u2, Y - 0.2, Y, d - 0.35, d, PALE, { bottom: true });
    fbox(out, 'trim', F, u0, u1, mid - 0.18, mid, d - 0.35, d, PALE, { bottom: true });
    fbox(out, 'trim', F, u2, u0 + w, mid - 0.18, mid, d - 0.35, d, PALE, { bottom: true });
    for (const u of [u1, u2]) fbox(out, 'trim', F, u - 0.1, u + 0.1, y + 0.2, Y, d - 0.3, d, PALE);
    const m = Math.max(1, Math.round((u2 - u1) / bars));
    for (let k = 1; k < m; k++) flat(out, 'trim', F, u1 + ((u2 - u1) * k) / m - 0.06, u1 + ((u2 - u1) * k) / m + 0.06, y + 0.2, Y - 0.15, d - 0.12, PALE);
    flat(out, 'trim', F, u0 - 0.06, u0 + 0.06, y + 0.2, mid - 0.1, d - 0.12, PALE);
  }
  return undefined;
}

/** Upright panelling: thin ribs over a shaded field. */
function panels(out, F, a, b, y, Y, n, detail, base = 0) {
  if (detail < 2) return;
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n;
    if (detail === 3) fbox(out, 'trim', F, u - 0.09, u + 0.09, y, Y, base, base + 0.2, PALE);
    else flat(out, 'trim', F, u - 0.12, u + 0.12, y, Y, base + 0.14, PALE);
  }
}

// ---------------------------------------------------------------------------------- tower

/** A window of the tower: louvres, an ogee gable over it and a finial. */
function belfryLight(out, F, u, low, spring, detail) {
  win(out, F, u, low, 0.98, spring, detail, { rise: 1.5, lights: 3, frame: 0.3, glass: LOUVRE, base: 0.03 });
  if (detail === 3) for (let y = low + 0.35; y < spring; y += 0.62) flat(out, 'trim', F, u - 0.9, u + 0.9, y, y + 0.2, 0.13, SHADE);
  if (detail < 2) return;
  const top = spring + 4.4;
  strip(out, F, [u - 1.35, spring + 0.7], [u - 0.35, spring + 2.6], 0.34, 0.24, PALE, 'trim');
  strip(out, F, [u + 1.35, spring + 0.7], [u + 0.35, spring + 2.6], 0.34, 0.24, PALE, 'trim');
  strip(out, F, [u - 0.35, spring + 2.5], [u, top - 0.8], 0.34, 0.24, PALE, 'trim');
  strip(out, F, [u + 0.35, spring + 2.5], [u, top - 0.8], 0.34, 0.24, PALE, 'trim');
  flat(out, 'trim', F, u - 0.12, u + 0.12, top - 1, top + 0.6, 0.36, PALE);
}

function greatTower(out, detail) {
  const r = 6.6,
    low = 27.4,
    mid = 40.2,
    top = 52;
  abox(out, 'stone', [-r, 16, -r], [r, top, r], STONE, { bottom: false });
  const faces = [[r, 0, 0, -1], [-r, 0, 0, 1], [0, r, 1, 0], [0, -r, -1, 0]];
  for (const [ox, oz, ax, az] of faces) {
    const F = facade([ox, oz], [ax, az]);
    for (const [y, Y] of [[low, mid], [mid, top]]) {
      if (detail === 0) {
        flat(out, 'trim', F, -3.4, 3.4, y + 2.4, y + 8, 0.12, SHADE);
        continue;
      }
      for (const u of [-2.25, 2.25]) belfryLight(out, F, u, y + 2.7, y + 6.3, detail);
      // Slim gabled panels between and beside the windows.
      if (detail > 1) {
        for (const u of [-4.55, -3.75, -0.42, 0.42, 3.75, 4.55]) fbox(out, 'trim', F, u - 0.13, u + 0.13, y + 0.5, Y - 0.6, 0, 0.36, PALE);
        for (const u of [-4.15, 0, 4.15]) {
          flat(out, 'trim', F, u - 0.3, u + 0.3, y + 2.6, y + 7, 0.04, SHADE);
          tri(out, 'trim', F.P(u - 0.36, y + 7, 0.3), F.P(u + 0.36, y + 7, 0.3), F.P(u, y + 8.6, 0.3), PALE);
          flat(out, 'trim', F, u - 0.09, u + 0.09, y + 8.4, Y - 0.6, 0.3, PALE);
        }
        for (const u of [-3, -1.5, 1.5, 3]) pane(out, 'trim', F, arch({ u, half: 0.36, low: y + 8.6, spring: Y - 1.7, rise: 0.6 }, 2), 0.05, SHADE);
        // The band of quatrefoils under each pair of windows.
        for (let i = 0; i < 7; i++) flat(out, 'trim', F, -4.35 + i * 1.32, -3.6 + i * 1.32, y + 0.9, y + 1.8, 0.06, SHADE);
        fbox(out, 'trim', F, -5.2, 5.2, y + 2.05, y + 2.4, 0, 0.3, PALE, { bottom: true });
      }
      fbox(out, 'trim', F, -r - 0.3, r + 0.3, Y - 0.5, Y, -0.2, 0.55, PALE, { bottom: true });
    }
    openwork(out, F, -r + 2.6, r - 2.6, top, top + 3.4, detail, { d: 0.35, step: 2.9, bars: 0.5 });
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      // The angle buttresses step back at each stage; over them rises an open square turret.
      const c = [sx * (r - 0.9), sz * (r - 0.9)];
      const q = (h, y, Y, color = STONE) => abox(out, 'stone', [c[0] - h, y, c[1] - h], [c[0] + h, Y, c[1] + h], color, { bottom: detail > 1 });
      if (detail === 0) {
        abox(out, 'trim', [c[0] - 1.35, 26, c[1] - 1.35], [c[0] + 1.35, 61, c[1] + 1.35], PALE, { bottom: false });
      } else {
        q(1.95, 18, low + 1.6);
        q(1.7, low + 1.2, mid + 0.6);
        q(1.5, mid, top + 0.4);
        if (detail > 1)
          for (const [ax, az, nx, nz] of [[0, 1, -1, 0], [0, -1, 1, 0], [1, 0, 0, 1], [-1, 0, 0, -1]]) {
            if ((nx && nx !== sx) || (nz && nz !== sz)) continue;
            for (const [h, y, Y] of [[1.7, low + 2, mid - 0.6], [1.5, mid + 1, top - 0.8]]) {
              const G = facade([c[0] + nx * h, c[1] + nz * h], [ax, az]);
              for (const u of [-0.62, 0.62]) {
                flat(out, 'trim', G, u - 0.36, u + 0.36, y, y + 5.2, 0.05, SHADE);
                tri(out, 'trim', G.P(u - 0.45, y + 5.2, 0.12), G.P(u + 0.45, y + 5.2, 0.12), G.P(u, y + 7.4, 0.12), PALE);
                flat(out, 'trim', G, u - 0.13, u + 0.13, y + 7, Y, 0.1, PALE);
              }
            }
          }
        turret(out, c, 1.32, top + 0.2, 61.2, detail);
      }
      // Spirelet with its ring of small pinnacles.
      if (detail > 1) abox(out, 'trim', [c[0] - 1.6, 60.9, c[1] - 1.6], [c[0] + 1.6, 61.5, c[1] + 1.6], PALE);
      if (detail === 3) for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) cone(out, [c[0] + a * 1.38, c[1] + b * 1.38], 0.17, 61.4, 63.8, 2);
      cone(out, c, 0.95, detail ? 61.4 : 60.8, 68.4, detail, { sides: 4, crockets: 3 });
    }
  if (detail > 0) abox(out, 'lead', [-r + 0.4, top - 0.1, -r + 0.4], [r - 0.4, top + 0.25, r - 0.4], ROOF);
}

/** An open square turret: corner posts tied by tracery bands, the sky seen through it. */
function turret(out, [x, z], h, y, Y, detail) {
  if (detail < 3) {
    abox(out, 'trim', [x - h, y, z - h], [x + h, Y, z + h], PALE, { bottom: false });
    if (detail === 1) return;
    for (const [ox, oz, ax, az] of [[h, 0, 0, -1], [-h, 0, 0, 1], [0, h, 1, 0], [0, -h, -1, 0]]) {
      const F = facade([x + ox, z + oz], [ax, az]);
      for (const [a, b] of [[0.6, 2.8], [3.4, 5.4], [6, 8.4]]) flat(out, 'glass', F, -h * 0.62, h * 0.62, y + a, y + b, 0.05, rgb('5f6468'));
    }
    return;
  }
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) abox(out, 'trim', [x + a * h - (a > 0 ? 0.52 : 0), y, z + b * h - (b > 0 ? 0.52 : 0)], [x + a * h + (a > 0 ? 0 : 0.52), Y, z + b * h + (b > 0 ? 0 : 0.52)], PALE, { bottom: false });
  for (const [ox, oz, ax, az] of [[h, 0, 0, -1], [-h, 0, 0, 1], [0, h, 1, 0], [0, -h, -1, 0]]) {
    const F = facade([x + ox, z + oz], [ax, az]);
    for (const [a, b] of [[0, 0.7], [2.9, 3.5], [5.5, 6.1], [8.4, Y - y]]) fbox(out, 'trim', F, -h + 0.5, h - 0.5, y + a, y + b, -0.4, -0.08, PALE, { bottom: true });
    for (const u of [-0.27, 0.27]) fbox(out, 'trim', F, u - 0.07, u + 0.07, y + 0.6, Y - 0.6, -0.32, -0.16, PALE);
  }
}

// ---------------------------------------------------------------------------------- nave and west front

const N = { a: 14.4, half: 6.8, aisle: 10.6, lean: 16.4, clere: 23 };

function nave(out, detail) {
  const u0 = -62.6,
    u1 = -6.2,
    { a, half, aisle, lean, clere } = N;
  prism(out, NAVE, u0, u1, [[-half, BASE], [half, BASE], [half, clere], [0, clere + 1.7], [-half, clere]], STONE, { roofs: [2, 3] });
  for (const s of [-1, 1])
    prism(out, NAVE, u0, u1, [[s * (half - 0.4), BASE], [s * a, BASE], [s * a, aisle], [s * (half - 0.4), lean]], STONE, { roofs: [2], roof: TILE, roofSlot: 'slate' });
  if (detail === 0) return;
  const from = -53.4,
    n = 8,
    w = (u1 - 0.4 - from) / n;
  for (const s of [-1, 1]) {
    const A = NAVE.side(s, a),
      C = NAVE.side(s, half);
    const run = (p, q) => (s > 0 ? [p, q] : [-q, -p]);
    battlement(out, A, ...run(u0, u1), aisle - 0.4, 1.5, detail, { d: 0.35, step: 1.7 });
    battlement(out, C, ...run(u0, u1), clere - 0.4, 2.3, detail, { d: 0.35, step: 2 });
    course(out, A, ...run(u0, u1), 2.2, detail);
    for (let i = -1; i < n; i++) {
      const c = i < 0 ? s * -57.8 : s * (from + w * (i + 0.5));
      if (s > 0 || i < 0) {
        if (!(s > 0 && i === 0)) win(out, A, c, i < 0 ? 3 : 3.3, i < 0 ? 1.95 : 1.4, 6.3, detail, { rise: 2.2, lights: i < 0 ? 5 : 3, frame: 0.5, fine: i % 2 !== 0 });
      } else win(out, A, c, 6.9, 1.3, 7.9, detail, { rise: 1.5, lights: 3, frame: 0.36, fine: false });
      // Clerestory, under a hood of its own.
      win(out, C, c, 17.4, 0.85, 19.5, detail, { round: false, rise: 1, lights: 2, frame: 0.36, fine: false });
      if (detail === 3 && s > 0) {
        const o = arch({ u: c, half: 1.75, low: 18.7, spring: 19.3, rise: 2.4 }, 4),
          k = arch({ u: c, half: 1.55, low: 18.7, spring: 19.3, rise: 2.15 }, 4);
        band(out, 'trim', C, o, k, 0.3, 0.2, PALE);
      }
      const u = s * (i < 0 ? -54.2 : from + w * (i + 1));
      if (i === n - 1) continue;
      if (s > 0 && i >= 0) {
        buttress(out, A, u, 1.3, [[2, 3.2], [1.5, 7.6]], BASE, detail);
        if (detail > 1) {
          fbox(out, 'stone', A, u - 0.42, u + 0.42, 7.6, 13.4, -0.5, 0.75, STONE);
          tri(out, 'trim', A.P(u - 0.5, 13.4, 0.8), A.P(u + 0.5, 13.4, 0.8), A.P(u, 14.6, 0.8), PALE);
        }
      }
      if (s > 0 && detail > 0 && i >= 0) cone(out, NAVE.pt(s * u, s * (a - 0.2)), 0.5, 13.2, 17, detail, { sides: 4, crockets: 2 });
      // A pinnacle over every clerestory pier.
      if (detail > 1) fbox(out, 'stone', C, u - 0.35, u + 0.35, lean - 0.8, clere + 1.6, 0, 0.6, STONE);
      cone(out, NAVE.pt(s * u, s * (half + 0.2)), 0.36, clere + 1.5, 28.6, detail, { sides: 4, crockets: 2 });
    }
  }
}

const W = facade([-63.6, 0], [0, 1]);

function westFront(out, detail) {
  // The front of the nave stands between two deep buttresses; the aisle ends lie either side.
  const top = 25.2,
    // Extend the leaf and jambs just below the lower of the two review terrain grids.
    ground = -1.8;
  abox(out, 'stone', [-63.6, BASE, -6.9], [-61, top, 7.1], STONE, { bottom: false });
  for (const s of [-1, 1]) {
    abox(out, 'stone', [-63.5, BASE, s < 0 ? -14.5 : 7], [-61, 12.6, s < 0 ? -6.8 : 14.6], STONE, { bottom: false });
    win(out, W, s * 10.9, 3.2, 1.55, 8, detail, { rise: 2, lights: 4, frame: 0.5, base: detail ? 0.12 : 0 });
    if (detail > 0) {
      openwork(out, W, s < 0 ? -14.5 : 8.6, s < 0 ? -8.4 : 14.6, 12.4, 14, detail, { d: 0.35, step: 6.2 });
      buttress(out, W, s * 14, 1.5, [[2, 3.6], [1.5, 9.4]], BASE, detail);
      const [x, , z] = W.P(s * 14, 0, 0.2);
      cone(out, [x, z], 0.75, 12.4, 18, detail, { sides: 4, crockets: 2 });
    }
    // The great buttress, its pinnacle cluster and the small flying strut beside it.
    fbox(out, 'stone', W, s * 7.5 - 0.95, s * 7.5 + 0.95, BASE, 27, -2, 1.5, STONE);
    if (detail > 0) {
      buttress(out, facade([-65.1, 0], [0, 1]), s * 7.5, 1.7, [[1.3, 6], [0.8, 17]], BASE, detail);
      if (detail > 1) {
        const G = facade([-65.1, 0], [0, 1]);
        for (const k of [-0.45, 0.45]) flat(out, 'trim', G, s * 7.5 + k - 0.28, s * 7.5 + k + 0.28, 19.4, 26, 0.05, SHADE);
        fbox(out, 'trim', W, s * 7.5 - 1.1, s * 7.5 + 1.1, 26.8, 27.3, -2.1, 1.65, PALE, { bottom: true });
        for (const [k, d] of [[-0.75, 1.2], [0.75, 1.2], [-0.75, -1.4], [0.75, -1.4]]) {
          const [x, , z] = W.P(s * 7.5 + k, 0, d);
          cone(out, [x, z], 0.26, 27, 30.6, detail, { sides: 4, crockets: 1 });
        }
      }
      const [x, , z] = W.P(s * 7.5, 0, -0.2);
      abox(out, 'stone', [x - 0.62, 27, z - 0.62], [x + 0.62, 30.4, z + 0.62], STONE);
      cone(out, [x, z], 0.62, 30.2, 37.4, detail, { sides: detail === 3 ? 8 : 4, crockets: 3 });
    } else cone(out, [-63.6, s * 7.5], 0.9, 27, 36.6, 0);
  }
  // The great window of nine lights with its two master mullions.
  win(out, W, 0.1, 8.9, 4.75, 17.4, detail, { rise: 4.7, lights: 9, transoms: 1, frame: 0.7, base: 0.03 });
  if (detail > 1) {
    for (const s of [-1, 1]) {
      fbox(out, 'trim', W, 0.1 + s * 1.6 - 0.18, 0.1 + s * 1.6 + 0.18, 8.9, 20.4, 0.1, 0.6, PALE);
      const o = [[0.1 + s * 1.6, 17.6], [0.1 + s * 2.4, 19.2], [0.1 + s * 3.4, 20.2]];
      strip(out, W, o[0], o[1], 0.5, 0.3, PALE, 'trim');
      strip(out, W, o[1], o[2], 0.5, 0.3, PALE, 'trim');
    }
    panels(out, W, -6.3, 6.5, 22.6, 25, 12, detail);
  }
  if (detail > 0) {
    openwork(out, W, -6.4, 6.6, top, top + 2.2, detail, { d: 0.4, step: 13 });
    // The ogee gable in the middle and its cross.
    for (const s of [-1, 1]) {
      strip(out, W, [0.1 + s * 3, 22.6], [0.1 + s * 1, 24.8], 0.75, 0.4, PALE, 'trim');
      strip(out, W, [0.1 + s * 1, 24.7], [0.1, 28.2], 0.75, 0.4, PALE, 'trim');
    }
    fbox(out, 'trim', W, -0.06, 0.26, 27.6, 31, 0.2, 0.5, PALE);
    fbox(out, 'trim', W, -0.7, 0.9, 29.5, 29.9, 0.2, 0.5, PALE, { bottom: true });
  }
  // The low porch wall with its balustrade and the small west door.
  fbox(out, 'stone', W, -6.6, 6.7, BASE, 7.4, 0, 1.5, STONE);
  if (detail > 0) {
    const G = facade([-65.1, 0], [0, 1]);
    openwork(out, G, -6.6, 6.7, 7.2, 8.9, detail, { d: 0.2, step: 2.6 });
    course(out, G, -6.6, -1.7, 1, detail);
    course(out, G, 2.5, 6.7, 1, detail);
    door(out, G, 0.4, 1.35, ground, 2.3, 1.9, detail);
  }
}

/** A deep moulded doorway: bands of shaft and shadow round a dark leaf. */
function door(out, F, u, half, low, spring, rise, detail) {
  const steps = pick(detail, 1, 2, 3, 5);
  const o = (k) => arch({ u, half: half + k, low, spring, rise: rise + k * 1.1 }, steps);
  if (detail > 1) {
    band(out, 'trim', F, o(0.75), o(0.5), 0.3, 0.2, PALE);
    band(out, 'trim', F, o(0.5), o(0.25), 0.2, 0.12, SHADE);
    band(out, 'trim', F, o(0.25), o(0), 0.14, 0.08, PALE);
  } else band(out, 'trim', F, o(0.6), o(0), 0.2, 0.12, PALE);
  pane(out, 'door', F, o(0), 0.06, DOOR);
}

function southPorch(out, detail) {
  const x0 = -54.4,
    x1 = -47.2,
    z = 21.1,
    top = 11.4;
  abox(out, 'stone', [x0, BASE, 14], [x1, top, z], STONE, { bottom: false });
  if (detail === 0) return;
  const F = facade([(x0 + x1) / 2, z], [1, 0]);
  const E = facade([x1, 17.8], [0, -1]),
    V = facade([x0, 17.8], [0, 1]);
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s * 3.35 - 0.6, s * 3.35 + 0.6, BASE, top + 0.2, -0.8, 0.8, STONE);
    const [x, , zz] = F.P(s * 3.35, 0, 0);
    if (detail > 1) for (const y of [3.4, 7.2]) niche(out, F, s * 3.35, y, y + 3, 0.42, 0.8, detail);
    abox(out, 'trim', [x - 0.55, top, zz - 0.55], [x + 0.55, top + 2.6, zz + 0.55], PALE);
    cone(out, [x, zz], 0.55, top + 2.5, 17.2, detail, { sides: 4, crockets: 2 });
  }
  door(out, F, 0, 1.4, 0, 2.9, 2, detail);
  course(out, F, -2.75, 2.75, 6.2, detail, 0.3, 0.3);
  course(out, F, -2.75, 2.75, 10.6, detail, 0.4, 0.35);
  if (detail > 1) for (let i = 0; i < 6; i++) niche(out, F, -2.15 + i * 0.86, 6.7, 10.2, 0.36, 0.05, detail);
  else flat(out, 'trim', F, -2.6, 2.6, 6.7, 10.2, 0.1, SHADE);
  for (const G of [E, V]) {
    win(out, G, 0, 2.6, 0.8, 5, detail, { rise: 1.4, lights: 2, frame: 0.4, fine: false });
    openwork(out, G, -3.4, 3.2, top - 0.1, top + 2, detail, { step: 2.2 });
  }
  openwork(out, F, -2.8, 2.8, top - 0.1, top + 2, detail, { step: 5.6 });
  for (const s of [-1, 1]) if (detail > 1) strip(out, F, [s * 1.5, top + 0.2], [0, top + 3.4], 0.5, 0.28, PALE, 'trim');
  if (detail > 1) fbox(out, 'trim', F, -0.12, 0.12, top + 3, top + 4.6, 0.3, 0.5, PALE);
}

// ---------------------------------------------------------------------------------- transepts

function transepts(out, detail) {
  for (const s of [-1, 1]) {
    const end = s < 0 ? -22.1 : 23.1,
      u0 = Math.min(end, s * 6),
      u1 = Math.max(end, s * 6);
    const eave = 20.6,
      ridge = 28.2;
    prism(out, CROSS, u0, u1, [[-6.6, BASE], [6.6, BASE], [6.6, eave], [0, s < 0 ? ridge : 26.6], [-6.6, eave]], STONE, { roofs: [2, 3] });
    for (const e of [-1, 1]) seams(out, CROSS, u0, u1, [e * 6.6, eave], [0, s < 0 ? ridge : 26.6], detail, 1.5);
    const F = CROSS.end(s, end);
    if (detail > 0) {
      if (s < 0) {
        gable(out, F, 5.6, eave, ridge + 0.6, 0.25, detail, { cross: 0.9 });
        parapet(out, F, -5.4, 5.4, eave - 1, eave + 0.8, detail, { d: 0.7, step: 0.8 });
        if (detail > 1) {
          for (const [u, y] of [[-3.1, 22.9], [-1.6, 24], [0, 25], [1.6, 24], [3.1, 22.9]]) pane(out, 'trim', F, arch({ u, half: 0.5, low: 21.8, spring: y - 0.3, round: true }, 3), 0.33, SHADE);
          flat(out, 'glass', F, -0.3, 0.3, 25.6, 26.8, 0.33, GLASS);
        }
      } else openwork(out, F, -5.4, 5.4, eave - 0.2, eave + 2, detail, { d: 0.4, step: 2.7 });
      course(out, F, -5.6, 5.6, 8.6, detail);
    }
    win(out, F, 0, 9.4, 3.7, 14, detail, { rise: 4.6, lights: 6, frame: 0.6, base: 0.03 });
    if (detail > 0) win(out, F, 0, 2, 1.6, 5.4, detail, { rise: 1.6, lights: 3, frame: 0.4, fine: false });
    for (const e of [-1, 1]) {
      // The square Norman stair turrets, arcaded, each under a tall spire.
      const [x, z] = CROSS.pt(end - s * 0.9, e * 6.3);
      abox(out, 'stone', [x - 1.5, BASE, z - 1.5], [x + 1.5, 25.4, z + 1.5], STONE, { bottom: false });
      if (detail > 1) {
        for (const [ox, oz, ax, az] of [[1.5, 0, 0, -1], [-1.5, 0, 0, 1], [0, 1.5, 1, 0], [0, -1.5, -1, 0]]) {
          const G = facade([x + ox, z + oz], [ax, az]);
          for (const [y, Y, round] of [[17.6, 20.8, false], [21.6, 24.8, true]]) arcade(out, G, -1.2, 1.2, y, Y, 3, detail === 3 ? 3 : 2, { round, courses: false });
          for (const y of [16.8, 21.1]) course(out, G, -1.5, 1.5, y, detail);
        }
      }
      if (detail === 1) for (const [ox, oz, ax, az] of [[0, s * 1.5, s, 0]]) flat(out, 'trim', facade([x + ox, z + oz], [ax, az]), -1, 1, 18, 24.6, 0.12, SHADE);
      const R = 1.75 * Math.SQRT2;
      lathe(out, 'trim', [x, z], detail > 1 ? [[25.3, R, R], [27.4, R * 0.56, R * 0.56], [34, 0.1, 0.1], [34.9, 0.02, 0.02]] : [[25.3, R, R], [34, 0, 0]], detail === 3 ? 8 : 4, rgb('a69c84'), { rotation: Math.PI / 4 });
    }
    // Side walls: pierced parapet and tall windows; flying struts against the tower on the south.
    for (const e of [-1, 1]) {
      const G = CROSS.side(e, 6.6);
      const m = s * (s < 0 ? 15.6 : 16.2);
      if (e > 0 || s > 0) {
        if (detail > 0) parapet(out, G, ...(e > 0 ? [Math.min(m - 4.6, m + 4.6), Math.max(m - 4.6, m + 4.6)] : [-m - 4.6, -m + 4.6]), eave - 0.5, eave + 1, detail, { d: 0.35, step: 0.8 });
        win(out, G, e * m, e > 0 ? 16 : 11, e > 0 ? 1.7 : 1.5, e > 0 ? 17.2 : 15.6, detail, { rise: 2.2, lights: 4, frame: 0.4 });
        if (e < 0 && detail > 0) win(out, G, -m, 3, 1.3, 6.4, detail, { rise: 1.6, lights: 3, frame: 0.4, fine: false });
      } else if (detail > 0) {
        parapet(out, G, -m - 4.6, -m + 4.6, eave - 0.5, eave + 1, detail, { d: 0.35, step: 0.8 });
        win(out, G, -m, 13.4, 1.5, 16.4, detail, { rise: 2, lights: 3, frame: 0.4, fine: false });
      }
    }
  }
}

// ---------------------------------------------------------------------------------- choir

const APSE = [
  [[26.7, -13.4], [29.2, -16.2], [32.7, -16.3], [35.4, -13.5], [35.4, -10.5], [33.9, -8.5]],
  [[33.9, 8.3], [35.9, 10.1], [35.8, 13.3], [33.5, 15.8], [29.8, 15.8], [27.1, 13.4]],
];
const CHAPEL = [
  [[6.4, -22], [9.5, -22.1], [12.2, -21.1], [13.3, -18.5], [13.4, -12]],
  [[14, 13], [14, 18.8], [13, 21.4], [10.6, 22.8], [6.4, 23]],
];

function choir(out, detail) {
  const half = 5.75,
    u0 = 6.2,
    u1 = 34,
    eave = 27.4;
  prism(out, NAVE, u0, u1, [[-half, BASE], [half, BASE], [half, eave], [0, eave + 1.6], [-half, eave]], STONE, { roofs: [2, 3] });
  // The two-storeyed ambulatory, with its polygonal chapels.
  const low = 13.2;
  abox(out, 'stone', [6.4, BASE, -13.4], [34, low, 14], STONE, { bottom: false });
  if (detail > 0) for (const s of [-1, 1]) abox(out, 'lead', [6.5, low - 0.1, s < 0 ? -13.2 : half - 0.2], [33.9, low + 0.3, s < 0 ? -half + 0.2 : 13.8], ROOF);
  for (const [k, list] of [[0, APSE], [1, CHAPEL]])
    list.forEach((line, i) => {
      const s = i ? 1 : -1;
      const inner = k ? [[6.4, s * 12]] : [[27, s * 6], [33.9, s * 6]];
      const ring = outwardRing([...line, ...(k ? inner : i ? [inner[0], inner[1]] : [inner[1], inner[0]])]);
      extrude(out, 'stone', ring, BASE, low, STONE, { topSlot: 'lead', topColor: ROOF });
      if (detail === 0) return;
      for (let j = 0; j + 1 < line.length; j++) {
        const [a, b] = [line[j], line[j + 1]];
        const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const ax = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        let F = facade(c, ax);
        if (F.normal[0] * (c[0] - (k ? 6 : 31)) + F.normal[1] * (c[1] - s * (k ? 16 : 10)) < 0) F = facade(c, [-ax[0], -ax[1]]);
        openwork(out, F, -L / 2, L / 2, low - 0.3, low + 1.7, detail, { step: 1.9 });
        course(out, F, -L / 2, L / 2, 1.9, detail);
        course(out, F, -L / 2, L / 2, 7.9, detail);
        if (L > 2.2) {
          win(out, F, 0, 2.6, Math.min(1.1, L * 0.3), 5.2, detail, { rise: 1, lights: 3, frame: 0.36, fine: false });
          win(out, F, 0, 8.8, Math.min(0.85, L * 0.25), 11, detail, { rise: 1, lights: 2, frame: 0.36, fine: false });
        }
        if (detail > 1) cone(out, [line[j][0], line[j][1]], 0.3, low + 1.4, 16.8, detail, { sides: 4, crockets: 1 });
      }
    });
  for (const s of [-1, 1]) {
    const A = NAVE.side(s, s < 0 ? 13.4 : 14),
      C = NAVE.side(s, half);
    const run = (p, q) => (s > 0 ? [p, q] : [-q, -p]);
    if (detail > 0) {
      openwork(out, A, ...run(13.6, 27.4), low - 0.3, low + 1.7, detail, { step: 2.3 });
      course(out, A, ...run(13.6, 27.4), 1.9, detail);
      course(out, A, ...run(13.6, 27.4), 7.9, detail);
      for (const u of [16, 20.4, 24.8]) {
        win(out, A, s * u, 2.6, 0.95, 5.2, detail, { round: true, lights: 2, frame: 0.36, fine: false });
        win(out, A, s * u, 9, 0.75, 10.8, detail, { round: true, frame: 0.3, fine: false });
        if (detail > 1) buttress(out, A, s * (u + 2.2), 0.8, [[0.9, 7.6], [0.5, 12]], BASE, detail);
      }
      openwork(out, C, ...run(6.8, u1), eave - 0.4, eave + 2, detail, { step: 2.5 });
    }
    const n = 5,
      w = (u1 - 7) / n;
    for (let i = 0; i < n; i++) {
      const u = 7 + w * (i + 0.5);
      win(out, C, s * u, 15.2, detail ? 1.95 : 2.1, 19.8, detail, { rise: 3.4, lights: 4, frame: 0.45, fine: false });
      if (detail > 1) flat(out, 'glass', C, s * (u + w / 2) - 0.3, s * (u + w / 2) + 0.3, 21.6, 24.2, 0.06, GLASS);
      if (detail > 1 && i > 0) buttress(out, C, s * (7 + w * i), 0.7, [[0.8, 19.4]], low, detail);
    }
  }
  // The bowed east window between its buttresses, the pierced parapet and the open corner turrets.
  const E = NAVE.end(1, u1);
  const planes = detail > 1 ? [[facade([34.55, 0], [0, -1]), 0, 2.1, 3], [facade([34.28, -3.25], [0.24, -0.971]), 0, 1.15, 3], [facade([34.28, 3.25], [-0.24, -0.971]), 0, 1.15, 3]] : [];
  if (detail < 2) win(out, E, 0, 10.6, 4.4, 20.4, detail, { rise: 4.2, lights: 9, base: 0.03, frame: 0.5 });
  if (planes.length) {
    // Three planes of glass, the middle one forward.
    abox(out, 'stone', [33.8, BASE, -2.1], [34.55, 26, 2.1], STONE, { bottom: false });
    win(out, planes[0][0], 0, 9.4, 1.85, 21.8, detail, { rise: 2.6, lights: 4, transoms: 2, frame: 0.26, base: 0.02 });
    for (const s of [-1, 1]) win(out, E, s * 3.35, 9.4, 1.05, 20, detail, { rise: 2, lights: 2, transoms: 2, frame: 0.24, base: 0.02, fine: false });
    band(out, 'trim', E, arch({ half: 5.1, low: 9, spring: 20.4, rise: 5 }, pick(detail, 1, 2, 3, 6)), arch({ half: 4.7, low: 9, spring: 20.4, rise: 4.6 }, pick(detail, 1, 2, 3, 6)), 0.75, 0.5, PALE);
    for (const u of [-4, -3, 3, 4]) flat(out, 'glass', E, u - 0.32, u + 0.32, 24.9, 26.9, 0.08, GLASS);
    for (const s of [-1, 1]) {
      strip(out, E, [s * 2.4, 24.6], [s * 0.7, 27.6], 0.8, 0.36, PALE, 'trim');
      strip(out, E, [s * 0.7, 27.4], [0, 30.6], 0.8, 0.3, PALE, 'trim');
    }
  }
  if (detail > 0) {
    openwork(out, E, -5, 5, eave, eave + 2.6, detail, { d: 0.4, step: 10, bars: 0.55 });
    fbox(out, 'trim', E, -0.14, 0.14, 30, 33.2, 0.4, 0.7, PALE);
    fbox(out, 'trim', E, -0.6, 0.6, 32, 32.35, 0.4, 0.7, PALE, { bottom: true });
  }
  for (const s of [-1, 1]) {
    const c = [u1 - 0.5, s * (half + 0.15)];
    abox(out, 'stone', [c[0] - 0.95, BASE, c[1] - 0.95], [c[0] + 0.95, 29.8, c[1] + 0.95], STONE, { bottom: false });
    if (detail === 0) continue;
    if (detail === 3) {
      for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) abox(out, 'trim', [c[0] + a * 0.62 - 0.2, 29.7, c[1] + b * 0.62 - 0.2], [c[0] + a * 0.62 + 0.2, 32.6, c[1] + b * 0.62 + 0.2], PALE, { bottom: false });
      abox(out, 'trim', [c[0] - 0.2, 29.7, c[1] - 0.2], [c[0] + 0.2, 32.6, c[1] + 0.2], SHADE, { bottom: false });
    } else abox(out, 'trim', [c[0] - 0.8, 29.7, c[1] - 0.8], [c[0] + 0.8, 32.6, c[1] + 0.8], PALE);
    abox(out, 'trim', [c[0] - 1.15, 32.5, c[1] - 1.15], [c[0] + 1.15, 33.5, c[1] + 1.15], PALE);
    cone(out, c, 0.55, 33.4, 38, detail, { sides: 4, crockets: 1 });
  }
}

function ladyChapel(out, detail) {
  const x0 = 36.5,
    x1 = 62.3,
    half = 5.3,
    eave = 15.4;
  prism(out, NAVE, 40.4, x1, [[-half, BASE], [half, BASE], [half, eave], [0, eave + 1.4], [-half, eave]], STONE, { roofs: [2, 3] });
  abox(out, 'stone', [x0 - 0.4, BASE, -4.4], [40.6, eave, 4.2], STONE, { bottom: false });
  // The bridge back to the choir.
  abox(out, 'stone', [33.6, BASE, -5], [36.6, 8.4, 4.8], STONE, { bottom: false });
  if (detail > 0) abox(out, 'lead', [40.5, eave - 0.2, -4.4], [x0, eave + 0.2, 4.2].map((v, i) => (i ? v : x0)), ROOF);
  const w = 4.72;
  for (const s of [-1, 1]) {
    const F = NAVE.side(s, half);
    const run = (p, q) => (s > 0 ? [p, q] : [-q, -p]);
    if (detail > 0) {
      openwork(out, F, ...run(40.4, x1), eave - 0.1, eave + 1.9, detail, { d: 0.3, step: 2.36, bars: 0.5 });
      course(out, F, ...run(40.4, x1), 3.9, detail);
    }
    for (let i = 0; i < 4; i++) {
      const u = x1 - 1.9 - w * (i + 0.5);
      win(out, F, s * u, 4.5, 1.72, 11.4, detail, { rise: 2.6, lights: 5, transoms: 2, frame: 0.4, fine: i !== 1 });
      const b = s * (x1 - 1.9 - w * (i + 1));
      if (detail > 0 && !(i === 0)) buttress(out, F, b, 0.95, [[1.2, 5], [0.7, 12]], BASE, detail);
      if (detail > 1) fbox(out, 'stone', F, b - 0.3, b + 0.3, 12, 17.6, -0.2, 0.5, STONE);
      if (detail > 0) cone(out, NAVE.pt(s * b, s * (half + 0.15)), 0.3, 17.4, 20, detail, { sides: 4, crockets: 1 });
    }
    // Side chantry chapels.
    const z = s < 0 ? 7.95 : 7.95;
    abox(out, 'stone', [50.9, BASE, s < 0 ? -z : half - 0.2], [56.9, 10.6, s < 0 ? -half + 0.2 : z], STONE, { bottom: false });
    if (detail > 0) {
      const G = NAVE.side(s, z);
      openwork(out, G, ...run(50.9, 56.9), 10.4, 12, detail, { step: 3 });
      for (const u of [52.5, 55.3]) {
        win(out, G, s * u, 3.4, 0.62, 5.8, detail, { rise: 0.7, lights: 3, frame: 0.3, fine: false });
        win(out, G, s * u, 8, 0.62, 9.3, detail, { rise: 0.7, lights: 2, frame: 0.3, fine: false });
      }
      course(out, G, ...run(50.9, 56.9), 7.2, detail);
      course(out, G, ...run(50.9, 56.9), 2.8, detail);
      if (detail > 1) for (const u of [51, 53.9, 56.8]) cone(out, NAVE.pt(u, s * (z + 0.05)), 0.22, 11.8, 13.6, 2);
    }
    const c = NAVE.pt(x1 - 0.8, s * (half - 0.1));
    abox(out, 'stone', [c[0] - 1.1, BASE, c[1] - 1.1], [c[0] + 1.1, 18, c[1] + 1.1], STONE, { bottom: false });
    cone(out, c, 0.6, 17.9, 22.2, detail, { sides: 4, crockets: 2 });
    if (detail > 0) buttress(out, NAVE.end(1, x1 + 0.3), -s * (half - 0.1), 1.5, [[1.5, 4.4], [1, 11.5]], BASE, detail);
  }
  const E = NAVE.end(1, x1);
  win(out, E, 0, 4.4, 3.5, 11, detail, { rise: 3.2, lights: 9, transoms: 2, frame: 0.5, base: 0.02 });
  if (detail > 0) openwork(out, E, -4.2, 4.2, eave - 0.1, eave + 1.9, detail, { step: 2.8 });
}

// ---------------------------------------------------------------------------------- cloister and north ranges

function cloister(out, detail) {
  const x0 = -52.9,
    x1 = -6.8,
    z0 = -59.6,
    z1 = -14.3,
    w = 4.7,
    top = 6.4;
  const boxes = [
    [[x0, z0], [x1, z0 + w]],
    [[x0, z1 - w], [x1, z1]],
    [[x0, z0 + w - 0.01], [x0 + w, z1 - w + 0.01]],
    [[x1 - w, z0 + w - 0.01], [x1, z1 - w + 0.01]],
  ];
  for (const [a, b] of boxes) abox(out, 'stone', [a[0], BASE + 0.4, a[1]], [b[0], top, b[1]], STONE, { bottom: false, ...(detail ? {} : {}) });
  for (const [a, b] of boxes) abox(out, 'lead', [a[0] + 0.3, top - 0.05, a[1] + 0.3], [b[0] - 0.3, top + 0.35, b[1] - 0.3], ROOF);
  if (detail === 0) return;
  const inner = [
    [facade([0, z0 + w], [1, 0]), x0 + w, x1 - w],
    [facade([0, z1 - w], [-1, 0]), -(x1 - w), -(x0 + w)],
    [facade([x0 + w, 0], [0, -1]), -(z1 - w), -(z0 + w)],
    [facade([x1 - w, 0], [0, 1]), z0 + w, z1 - w],
  ];
  inner.forEach(([F, a, b], k) => {
    const n = 9,
      s = (b - a) / n;
    if (detail > 1) fbox(out, 'trim', F, a, b, top - 0.1, top + 0.75, -0.2, 0.25, PALE, { bottom: true });
    for (let i = 0; i < n; i++) {
      const c = a + s * (i + 0.5);
      if (k === 0 && i > 0 && i < 4) {
        if (detail > 1) win(out, F, c, 4.2, 1.5, 4.7, 1, { rise: 0.9, lights: 1 });
        continue;
      }
      win(out, F, c, 1.7, 1.5, 3.6, detail === 2 ? 1 : detail, { rise: 1.8, lights: 4, frame: 0.3, fine: false });
      if (i > 0 && detail > 1) buttress(out, F, a + s * i, 0.6, [[1.1, 4.4]], -1.6, detail);
      if (i > 0 && detail === 3) cone(out, F.P(a + s * i, 0, 0.15).filter((_, q) => q !== 1), 0.22, 7, 9.2, 2);
    }
  });
  // The lavatorium, where the monks washed, stands out into the garth from the north walk.
  const lx = x0 + w + 4.2,
    lz = z0 + w;
  abox(out, 'stone', [lx, BASE + 0.4, lz - 0.2], [lx + 12, 4, lz + 2.6], STONE, { bottom: false });
  if (detail > 1) {
    const F = facade([lx + 6, lz + 2.6], [1, 0]);
    fbox(out, 'trim', F, -6.1, 6.1, 3.8, 4.5, -0.3, 0.15, PALE, { bottom: true });
    for (let i = 0; i < 8; i++) win(out, F, -5.2 + i * 1.49, 1.4, 0.4, 2.6, detail, { rise: 0.5, lights: 2, frame: 0.14, fine: false });
    for (const u of [-6, -2.98, 0, 2.98, 6]) {
      buttress(out, F, u, 0.5, [[0.8, 3]], -1.6, detail);
      cone(out, F.P(u, 0, 0.1).filter((_, q) => q !== 1), 0.2, 4.4, 6.6, 2);
    }
  }
  // Outer wall of the north walk.
  const O = facade([0, z0], [-1, 0]);
  if (detail > 1) for (let i = 0; i < 9; i++) win(out, O, -(x0 + 3 + i * 5), 3.4, 0.7, 4.3, 1, { rise: 0.6 });
}

function northRanges(out, detail) {
  // Library and vestry against the transept, the chapter house beyond, and the slated range north of it.
  const lib = outwardRing([[-6.8, -22.3], [-6.7, -31.4], [14, -31], [17.5, -29], [19.3, -27.9], [16.6, -20.6], [13.6, -21.7], [10.2, -22.4]]);
  extrude(out, 'stone', lib, BASE, 11.6, STONE, { topSlot: 'lead', topColor: ROOF });
  prism(out, axis([0, -26.7], [1, 0]), -6.7, 13, [[-4.4, 11.5], [4.3, 11.5], [0, 14.6]], STONE, { slot: 'stone', roofs: [1, 2] });
  const ranges = [
    { z: -36.7, half: 5.4, x0: -6.7, x1: 16, eave: 9.6, ridge: 15.4, roof: TILE },
    { z: -48.6, half: 4.5, x0: -5.7, x1: 15.3, eave: 6.4, ridge: 12.4, roof: SLATE },
  ];
  abox(out, 'stone', [-5.4, BASE, -44.4], [15.3, 3.4, -42], STONE, { bottom: false });
  for (const r of ranges) {
    const A = axis([0, r.z], [1, 0]);
    prism(out, A, r.x0, r.x1, [[-r.half, BASE], [r.half, BASE], [r.half, r.eave], [0, r.ridge], [-r.half, r.eave]], STONE, { roofs: [2, 3], roof: r.roof, roofSlot: 'slate' });
    if (detail === 0) continue;
    for (const e of [-1, 1]) {
      const F = A.end(e, e < 0 ? r.x0 : r.x1);
      gable(out, F, r.half, r.eave, r.ridge + 0.5, 0.15, detail);
      win(out, F, 0, 2.8, r === ranges[0] ? 2.6 : 1.2, 6.4, detail, { rise: 2.8, lights: r === ranges[0] ? 7 : 3, frame: 0.4, base: 0.2 });
    }
    const S = A.side(-1, r.half);
    const n = 5,
      w = (r.x1 - r.x0) / n;
    for (let i = 0; i < n; i++) {
      const u = -(r.x0 + w * (i + 0.5));
      win(out, S, u, 1.6, 0.75, 4.1, detail, { rise: 0.6, lights: 2, frame: 0.24, fine: false });
      if (i && detail > 1) buttress(out, S, -(r.x0 + w * i), 0.8, [[1, 4]], BASE, detail);
    }
    if (detail > 1)
      for (const k of [0.2, 0.5, 0.8]) {
        // Louvred dormers in the slates.
        const u = -(r.x0 + (r.x1 - r.x0) * k);
        const y = r.eave + (r.ridge - r.eave) * 0.42,
          v = r.half * 0.58;
        const D = A.side(-1, v + 0.4);
        const q = r === ranges[1];
        if (!q) continue;
        fbox(out, 'trim', D, u - 0.45, u + 0.45, y - 0.4, y + 0.6, -1.2, 0, SHADE);
        tri(out, 'trim', D.P(u - 0.6, y + 0.6, 0.02), D.P(u + 0.6, y + 0.6, 0.02), D.P(u, y + 1.4, 0.02), PALE);
        quad4(out, 'slate', D.P(u + 0.6, y + 0.6, 0.1), D.P(u + 0.6, y + 0.6, -1.4), D.P(u, y + 1.4, -1.4), D.P(u, y + 1.4, 0.1), SLATE);
        quad4(out, 'slate', D.P(u - 0.6, y + 0.6, -1.4), D.P(u - 0.6, y + 0.6, 0.1), D.P(u, y + 1.4, 0.1), D.P(u, y + 1.4, -1.4), SLATE);
      }
  }
  if (detail > 0) {
    const E = facade([17.95, -24.4], [Math.sin(-0.35) * -1 * -1, -Math.cos(0.35)]);
    win(out, E, 0, 3, 1, 6, detail, { rise: 1.2, lights: 3, fine: false });
  }
}

function build(out, detail) {
  greatTower(out, detail);
  nave(out, detail);
  westFront(out, detail);
  southPorch(out, detail);
  transepts(out, detail);
  choir(out, detail);
  ladyChapel(out, detail);
  cloister(out, detail);
  northRanges(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['stone', 'lead', 'slate', 'trim', 'glass', 'door'];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
