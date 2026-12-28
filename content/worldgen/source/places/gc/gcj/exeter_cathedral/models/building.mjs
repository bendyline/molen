/**
 * Exeter Cathedral: two square Norman towers standing over the transepts, arcaded in tiers and capped
 * with corner turrets; between them one long lead roof over nave and choir, with a battlemented
 * clerestory of traceried windows and flying buttresses to pinnacled piers in every bay; the west front
 * with its image screen of two rows of statues, the great rose-traceried window and the gable set back
 * above it; the north porch, the northwest chapel, the small two-storeyed eastern transepts, the
 * retrochoir with its stair turrets, the Lady Chapel, and the chapter house south of the south tower.
 *
 * Frame (footprint.json): the origin lies midway between the towers, +X runs to the Lady Chapel and +Z
 * to the south, so the image screen faces -X at x = -50.1. Plan follows the mapped parts. One recipe
 * draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.88 },
};

const STONE = rgb('c3b698'),
  PALE = rgb('d3c8ac'),
  SHADE = rgb('8b8068'),
  WARM = rgb('cdb88f');
const ROOF = rgb('8f999f'),
  ROOF_DARK = rgb('727d84');
const GLASS = rgb('353e46'),
  LOUVRE = rgb('403d36'),
  DOOR = rgb('4b3a2b');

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

/** A flying arch on a facade's place u: from the pier at d1 (outer) up to the wall at d0. */
function flyer(out, F, u, d0, d1, high, foot, t, detail, { arch: bow = 1.6, color = STONE } = {}) {
  const n = pick(detail, 1, 1, 2, 7);
  const top = (k) => high + (foot - high) * k,
    under = (k) => top(k) - 0.7 - bow * k * k * k - bow * 0.5 * Math.pow(1 - k, 3),
    at = (k) => d0 + (d1 - d0) * k;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    quad4(out, 'trim', F.P(u + t, under(b), at(b)), F.P(u + t, under(a), at(a)), F.P(u + t, top(a), at(a)), F.P(u + t, top(b), at(b)), color);
    quad4(out, 'trim', F.P(u - t, under(a), at(a)), F.P(u - t, under(b), at(b)), F.P(u - t, top(b), at(b)), F.P(u - t, top(a), at(a)), color);
    if (detail > 1) quad4(out, 'trim', F.P(u - t, under(b), at(b)), F.P(u - t, under(a), at(a)), F.P(u + t, under(a), at(a)), F.P(u + t, under(b), at(b)), SHADE);
  }
  const e = t + (detail > 1 ? 0.1 : 0);
  quad4(out, 'trim', F.P(u - e, top(1) + 0.04, d1), F.P(u + e, top(1) + 0.04, d1), F.P(u + e, top(0) + 0.04, d0), F.P(u - e, top(0) + 0.04, d0), PALE);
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

/** A moulded band round a turret. */
function collar(out, slot, c, r, y, h, sides, detail, color = PALE, turn = Math.PI / sides) {
  const o = r + 0.2;
  if (detail === 3) lathe(out, slot, c, [[y, r, r], [y + 0.1, o, o], [y + h, o, o], [y + h + 0.04, r, r]], sides, color, { rotation: turn, capTop: false });
  else if (detail === 2) lathe(out, slot, c, [[y, o, o], [y + h, o, o]], sides, color, { rotation: turn, capTop: true, capBottom: true });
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
const BASE = -4;
const HALF = 6.4,
  AISLE = 11.2;
const H = { aisle: 11, lean: 13, clere: 21.2, ridge: 27.6 };
const run = (s, p, q) => (s > 0 ? [p, q] : [-q, -p]);

// ---------------------------------------------------------------------------------- the long body

const WEST_PIERS = [-41.5, -35.5, -29.3, -23.2, -17.1, -11];
const EAST_PIERS = [12.6, 18.3, 23.6, 29.2, 34.3, 39.8, 45];

/** One traceried window: lights below, and in the head a wheel between two small ones. */
function traceried(out, F, u, low, half, spring, rise, lights, detail, k, options = {}) {
  const fine = detail === 3;
  win(out, F, u, low, half, spring, detail, { rise, lights, tracery: false, frame: 0.42, fine: false, ...options });
  if (detail < 2) return;
  const d = (options.base ?? 0) + 0.19,
    n = fine ? 8 : 6;
  const r = half * 0.42;
  ringOf(out, F, u, spring + rise * 0.42, r, d, n, 0.16);
  if (!fine) return;
  for (const s of [-1, 1]) ringOf(out, F, u + s * half * 0.52, spring + rise * 0.02, half * 0.3, d, 6, 0.13);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + (k % 2 ? Math.PI / 4 : 0);
    strip(out, F, [u, spring + rise * 0.42], [u + r * Math.cos(a), spring + rise * 0.42 + r * Math.sin(a)], d + 0.01, 0.12, PALE, 'trim');
  }
}

function body2(out, detail) {
  // One roof from the west gable to the east; the same section runs through the crossing.
  prism(out, NAVE, -46.6, 45.6, [[-HALF, BASE], [HALF, BASE], [HALF, H.clere], [0, H.ridge], [-HALF, H.clere]], STONE, { roofs: [2, 3] });
  for (const s of [-1, 1]) seams(out, NAVE, -46.4, 45.4, [s * HALF, H.clere], [0, H.ridge], detail, 1.7);
  if (detail === 3) for (let i = 0; i < 46; i++) fbox(out, 'lead', facade([0, 0], [1, 0]), -45.6 + i * 2, -45 + i * 2, H.ridge - 0.1, H.ridge + 0.4, -0.06, 0.06, ROOF_DARK);
  for (const [u0, u1] of [[-47.8, -6], [6, 58.4]])
    for (const s of [-1, 1]) {
      const inner = u1 > 46 ? 0 : HALF - 0.4;
      if (u1 > 46) {
        prism(out, NAVE, u0, 45.8, [[s * (HALF - 0.4), BASE], [s * AISLE, BASE], [s * AISLE, H.aisle], [s * (HALF - 0.4), H.lean]], STONE, { roofs: [2] });
      } else prism(out, NAVE, u0, u1, [[s * inner, BASE], [s * AISLE, BASE], [s * AISLE, H.aisle], [s * inner, H.lean]], STONE, { roofs: [2] });
    }
  // The crossing roof between the towers.
  prism(out, CROSS, -11.4, 11.4, [[-5.6, 12], [5.6, 12], [5.6, H.clere], [0, H.ridge - 0.1], [-5.6, H.clere]], STONE, { roofs: [2, 3] });
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    const A = NAVE.side(s, AISLE),
      C = NAVE.side(s, HALF);
    for (const [u0, u1, piers] of [[-47.4, -6.2, WEST_PIERS], [6.2, 45.8, EAST_PIERS]]) {
      battlement(out, A, ...run(s, u0, u1), H.aisle - 0.5, 1.6, detail, { d: 0.35, step: 1.7 });
      battlement(out, C, ...run(s, u0, u1), H.clere - 0.4, 1.7, detail, { d: 0.35, step: 1.7 });
      course(out, A, ...run(s, u0, u1), 1.4, detail);
      const edges = [u0, ...piers, u1].sort((a, b) => a - b);
      for (let i = 0; i + 1 < edges.length; i++) {
        const w = edges[i + 1] - edges[i];
        if (w < 3.4) continue;
        const u = s * ((edges[i] + edges[i + 1]) / 2),
          half = Math.min(1.95, w * 0.34),
          x = s * u;
        const porch = s < 0 && x < -16 && x > -24;
        if (!(x > 22 && x < 30) && !porch && !(s < 0 && x < -41)) traceried(out, A, u, 2.4, half, 5.6, 2.6, 5, detail, i);
        if (!porch) traceried(out, C, u, 14.2, half, 16.6, 2.7, 4, detail, i + 1);
      }
      for (const x of piers) {
        const deep = s < 0 ? 2.1 : u0 < 0 ? 3.1 : 2;
        const u = s * x;
        if (x > 22 && x < 30) {
          if (detail > 1) cone(out, NAVE.pt(x, s * (HALF + 0.2)), 0.35, H.clere, 26.4, detail, { sides: 4, crockets: 2 });
          continue;
        }
        if (s < 0 && x < -41) continue;
        buttress(out, A, u, 1, [[deep, 5], [deep * 0.8, 10]], BASE, detail);
        // The pier stands clear above the aisle and takes the flying buttress.
        const [px, pz] = NAVE.pt(x, s * (AISLE + deep * 0.3));
        abox(out, 'stone', [px - 0.5, 8, pz - 0.7], [px + 0.5, 15.2, pz + 0.7], STONE);
        if (detail > 1) tri(out, 'trim', A.P(u - 0.55, 14.2, deep * 0.3 + 0.76), A.P(u + 0.55, 14.2, deep * 0.3 + 0.76), A.P(u, 15.9, deep * 0.3 + 0.76), PALE);
        cone(out, [px, pz], 0.42, 15.1, 19.8, detail, { sides: 4, crockets: 3 });
        flyer(out, C, u, 0.2, AISLE - HALF + 0.2, 19, 14.6, 0.32, detail, { arch: 1.2 });
        if (detail > 1) fbox(out, 'stone', C, u - 0.4, u + 0.4, 12.4, 22.6, 0, 0.55, STONE);
        cone(out, NAVE.pt(x, s * (HALF + 0.25)), 0.38, 22.5, 27, detail, { sides: 4, crockets: 3 });
      }
    }
  }
}

// ---------------------------------------------------------------------------------- towers

const TOP = 38.4;

function normanTower(out, cx, cz, side, detail) {
  const r = 6.45,
    rot = Math.PI / 8;
  abox(out, 'stone', [cx - r, BASE, cz - r], [cx + r, TOP - 1, cz + r], STONE, { bottom: false });
  const faces = [[r, 0, 0, -1], [-r, 0, 0, 1], [0, r, 1, 0], [0, -r, -1, 0]];
  for (const [ox, oz, ax, az] of faces) {
    const F = facade([cx + ox, cz + oz], [ax, az]);
    const outer = oz * side > 0;
    if (detail === 0) {
      flat(out, 'trim', F, -4.6, 4.6, 18, 22.4, 0.12, SHADE);
      flat(out, 'trim', F, -4.6, 4.6, 26, 31, 0.12, SHADE);
      continue;
    }
    // Clasping buttresses at the corners.
    for (const s of [-1, 1]) fbox(out, 'stone', F, s * 5.55 - 1.05, s * 5.55 + 1.05, BASE, 33.6, -0.2, 0.38, STONE);
    for (const y of [6.4, 16.4, 23.8, 32.2, 34]) course(out, F, -6.7, 6.7, y, detail, 0.35, 0.5);
    // Tall blind arcade, a band of interlace, a second arcade with two lights, a row of small arches.
    arcade(out, F, -4.5, 4.5, 16.8, 22.2, 7, detail, { round: true, courses: false });
    if (detail > 1) for (let i = 0; i < 12; i++) flat(out, 'trim', F, -4.45 + i * 0.76, -3.98 + i * 0.76, 22.6, 23.6, 0.06, SHADE);
    arcade(out, F, -4.5, 4.5, 24.4, 31.8, 7, detail, { round: true, courses: false, shade: detail === 3 ? rgb('a89b7f') : SHADE });
    if (detail > 1) for (const u of [-0.75, 0.75]) win(out, F, u, 26.4, 0.28, 29.2, detail, { round: true, frame: 0.12, base: 0.04, fine: false });
    arcade(out, F, -5.4, 5.4, 32.5, 34, 14, Math.min(detail, 2), { round: true, courses: false });
    // The belfry: three louvred round-headed lights between blind ones.
    for (const u of [-3, 0, 3]) win(out, F, u, 34.6, 0.66, 36, detail === 1 ? 1 : detail, { round: true, frame: 0.3, glass: LOUVRE, base: 0.03, fine: false });
    if (detail > 1) for (const u of [-5.3, -1.5, 1.5, 5.3]) pane(out, 'trim', F, arch({ u, half: 0.5, low: 34.5, spring: 36, round: true }, 3), Math.abs(u) > 5 ? 0.05 : 0.05, SHADE);
    fbox(out, 'stone', F, -6.45, 6.45, 34.3, TOP - 1, -0.1, 0.02, WARM);
    course(out, F, -6.6, 6.6, 37, detail, 0.35, 0.35);
    battlement(out, F, -5.2, 5.2, TOP - 1.1, 2, detail, { d: 0.3, step: 1.75 });
    // The later great windows of the outer fronts.
    if (outer) win(out, F, 0, 11.6, 2.5, 16.4, detail, { rise: 3.4, lights: 6, frame: 0.6, base: detail > 1 ? 0.3 : 0.1 });
    else if (Math.abs(ox) > 0 && detail > 1) win(out, F, 0, 5.4, 0.5, 7.6, detail, { round: true, frame: 0.24, fine: false });
    if (outer && detail > 1) battlement(out, F, -2.6, 2.6, 10.4, 1, detail, { d: 0.5, step: 1.3 });
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const c = [cx + sx * (r - 1), cz + sz * (r - 1)];
      const near = sz === side && sx === -1 ? 1.2 : 0;
      const y = 42.4 + near;
      if (detail < 2) lathe(out, 'stone', c, [[TOP - 2, 1.6, 1.6], [y, 1.6, 1.6]], 4, STONE, { rotation: Math.PI / 4 });
      else {
        lathe(out, 'stone', c, [[TOP - 2, 1.28, 1.28], [y - 0.8, 1.24, 1.24]], 8, STONE, { rotation: rot });
        collar(out, 'trim', c, 1.24, y - 1.9, 0.25, 8, detail);
        lathe(out, 'trim', c, [[y - 0.8, 1.24, 1.24], [y - 0.6, 1.5, 1.5], [y + 0.2, 1.5, 1.5]], 8, PALE, { rotation: rot, capTop: true });
        if (detail === 3) for (let i = 0; i < 8; i += 1) {
          const a = (i * Math.PI) / 4;
          const m = [c[0] + 1.24 * Math.cos(a), c[1] + 1.24 * Math.sin(a)];
          fbox(out, 'trim', facade(m, [Math.sin(a), -Math.cos(a)]), -0.3, 0.3, y + 0.15, y + 0.6, -0.12, 0.14, PALE);
        }
      }
      // Hollow-curved lead caps with their vanes.
      const p = detail > 1 ? [[y + 0.15, 1.2, 1.2], [y + 1, 0.72, 0.72], [y + 2.2, 0.3, 0.3], [y + 3.8, 0.1, 0.1]] : [[y, 1.5, 1.5], [y + 1.4, 0.5, 0.5], [y + 3.8, 0, 0]];
      lathe(out, 'lead', c, detail === 0 ? [p[0], p[2]] : p, detail === 3 ? 8 : 4, ROOF, { rotation: detail === 3 ? rot : Math.PI / 4 });
      if (detail === 3) {
        abox(out, 'lead', [c[0] - 0.05, y + 3.6, c[1] - 0.05], [c[0] + 0.05, y + 5, c[1] + 0.05], ROOF_DARK);
        abox(out, 'door', [c[0] - 0.45, y + 4.5, c[1] - 0.04], [c[0] + 0.3, y + 4.8, c[1] + 0.04], rgb('b9963f'));
      }
    }
  if (detail > 0) abox(out, 'lead', [cx - r + 0.5, TOP - 1.2, cz - r + 0.5], [cx + r - 0.5, TOP - 0.7, cz + r - 0.5], ROOF);
}

// ---------------------------------------------------------------------------------- west front

function westFront(out, detail) {
  // The wall that rises behind the screen, with raking shoulders over the aisles.
  prism(out, NAVE, -47.9, -46, [[-11.9, BASE], [11.9, BASE], [11.9, 14.6], [6.9, 19.8], [6.9, 20.6], [-6.9, 20.6], [-6.9, 19.8], [-11.9, 14.6]], STONE);
  const F = facade([-47.9, 0], [0, 1]);
  rose(out, F, detail);
  // The gable stands a little back from the parapet.
  const G = facade([-46.7, 0], [0, 1]);
  prism(out, NAVE, -46.9, -45.9, [[-5.6, 20], [5.6, 20], [0, 28.2]], STONE);
  if (detail > 0) {
    battlement(out, F, -6.8, 6.8, 20.4, 1.5, detail, { d: 0.12, step: 1.9 });
    for (const s of [-1, 1]) beam(out, 'trim', G.P(s * 5.8, 20, 0.1), G.P(0, 28.5, 0.1), 0.9, 0.45, PALE);
    const T = facade([-46.9, 0], [0, 1]);
    win(out, T, 0, 21.4, 2, 22, detail, { rise: 3.6, lights: 4, frame: 0.4, base: 0.03 });
    if (detail > 1) ringOf(out, T, 0, 23.6, 0.7, 0.24, 6, 0.16);
    cone(out, [-46.6, 0], 0.42, 28, 31.6, detail, { sides: 4, crockets: 3 });
    for (const y of [19, 12.4]) course(out, F, y > 15 ? -6.9 : -11.9, y > 15 ? 6.9 : 11.9, y, detail);
  }
  for (const s of [-1, 1]) {
    abox(out, 'stone', [-47.8, 18.6, s * 7.4 - 1.35], [-45.2, 23.4, s * 7.4 + 1.35], STONE);
    if (detail > 1) for (const k of [-0.95, 0.95]) fbox(out, 'trim', F, s * 7.4 + k - 0.42, s * 7.4 + k + 0.42, 23.3, 24.1, -0.5, 0.05, PALE);
    cone(out, [-46.8, s * 6.9], 0.5, 23.3, 28.6, detail, { sides: 4, crockets: 3 });
    // Octagonal turret at the foot of each raking parapet.
    const c = [-46.9, s * 11.7];
    if (detail > 0) {
      lathe(out, 'stone', c, [[8, 1.15, 1.15], [15.6, 1.15, 1.15], [15.7, 1.35, 1.35], [16.6, 1.35, 1.35]], detail > 1 ? 8 : 4, STONE, { rotation: Math.PI / 8 });
      cone(out, [-46.2, s * 10.7], 0.5, 16, 21.4, detail, { sides: 4, crockets: 3 });
      beam(out, 'trim', F.P(s * 11.7, 15, -0.5), F.P(s * 6.9, 20.2, -0.5), 1.1, 0.7, PALE);
    }
    // Blind panels, stepping up under the rake.
    if (detail > 1) for (let i = 0; i < 5; i++) {
      const u = s * (6.4 + i * 0.95);
      const top = 17.6 - i * 0.95;
      pane(out, 'trim', F, arch({ u, half: 0.3, low: 12.9, spring: top - 0.7, rise: 0.6 }, 2), 0.05, SHADE);
      tri(out, 'trim', F.P(u - 0.42, top - 0.3, 0.14), F.P(u + 0.42, top - 0.3, 0.14), F.P(u, top + 0.7, 0.14), PALE);
    }
  }
  screen(out, detail);
  // The northwest chapel, flush with the front.
  abox(out, 'stone', [-48.1, BASE, -17], [-41, 12, -10.8], STONE, { bottom: false });
  if (detail > 0) {
    const V = facade([-48.1, -14.6], [0, 1]),
      O = facade([-44.55, -17], [-1, 0]);
    win(out, V, 0, 2.4, 0.95, 6, detail, { rise: 2, lights: 2, frame: 0.42 });
    traceried(out, O, 0, 2, 2, 5.4, 2.6, 5, detail, 1);
    battlement(out, V, -2.4, 3.6, 11.7, 1.4, detail, { d: 0.3 });
    battlement(out, O, -3.5, 3.5, 11.7, 1.4, detail, { d: 0.3 });
    course(out, V, -2.4, 3.6, 1.2, detail);
    course(out, O, -3.5, 3.5, 1.2, detail);
    abox(out, 'lead', [-47.8, 11.9, -16.7], [-41.3, 12.2, -11], ROOF);
  }
}

/** The great west window: nine lights and a wheel of tracery in its head. */
function rose(out, F, detail) {
  const half = 4,
    low = 9,
    spring = 11.6,
    rise = 6.4;
  win(out, F, 0, low, half, spring, detail, { rise, lights: 9, tracery: false, frame: 0.75, base: 0.04 });
  if (detail < 2) return;
  const d = 0.28,
    y = 13.7;
  const n = detail === 3 ? 20 : 10;
  ringOf(out, F, 0, y, 2.55, d, n, 0.24);
  ringOf(out, F, 0, y, 0.75, d, detail === 3 ? 10 : 6, 0.16);
  const petals = detail === 3 ? 8 : 6;
  for (let i = 0; i < petals; i++) {
    const a = ((i + 0.5) / petals) * 2 * Math.PI;
    ringOf(out, F, 1.65 * Math.cos(a), y + 1.65 * Math.sin(a), 0.58, d + 0.01, detail === 3 ? 8 : 5, 0.13);
  }
  for (const s of [-1, 1]) {
    ringOf(out, F, s * 3, 12.3, 0.85, d, detail === 3 ? 10 : 6, 0.18);
    if (detail === 3) for (const k of [0, 1, 2]) ringOf(out, F, s * 3 + 0.42 * Math.cos(k * 2.1 + 0.5), 12.3 + 0.42 * Math.sin(k * 2.1 + 0.5), 0.36, d + 0.01, 6, 0.1);
  }
}

/** The image screen: three doors, two rows of figures in niches, a pierced battlement. */
function screen(out, detail) {
  const S = facade([-50.1, 0], [0, 1]),
    top = 8.2;
  abox(out, 'stone', [-50.1, BASE, -13], [-47.7, top, 12.9], WARM, { bottom: false });
  if (detail === 0) return;
  for (const u of [-6.1, 6.3]) fbox(out, 'stone', S, u - 1.05, u + 1.05, BASE, top + 0.4, -0.2, 0.7, WARM);
  battlement(out, S, -13, 12.9, top - 0.1, 1.15, detail, { d: 0.3, step: 1.1 });
  const doors = [[0, 1.12, 2.6, 1.5], [-8.6, 0.62, 2.2, 0.9], [8.9, 0.62, 2.2, 0.9]];
  for (const [u, half, spring, rise] of doors) {
    const o = arch({ u, half, low: 0, spring, rise }, pick(detail, 1, 1, 2, 4)),
      q = arch({ u, half: half + 0.4, low: 0, spring, rise: rise + 0.5 }, pick(detail, 1, 1, 2, 4));
    band(out, 'trim', S, q, o, 0.3, 0.1, PALE);
    pane(out, 'door', S, o, 0.06, u ? rgb('2b2723') : DOOR);
  }
  if (detail === 1) {
    flat(out, 'trim', S, -13, 12.9, 4.8, 7.4, 0.08, SHADE);
    return;
  }
  // Stop the string courses at the jambs and over the crown of the central doorway.
  for (const y of [0.7, 4.35, 7.55]) {
    let start = -13.1;
    for (const [u, half, spring, rise] of [...doors].sort(([a], [b]) => a - b)) {
      if (y >= spring + rise + 0.5) continue;
      fbox(out, 'trim', S, start, u - half - 0.4, y, y + 0.28, -0.1, 0.3, PALE, { bottom: true });
      start = u + half + 0.4;
    }
    fbox(out, 'trim', S, start, 13, y, y + 0.28, -0.1, 0.3, PALE, { bottom: true });
  }
  const n = 29;
  for (let i = 0; i < n; i++) {
    const u = -12.5 + (i * 24.9) / (n - 1);
    const out2 = Math.abs(Math.abs(u) - 6.2) < 1.1;
    const G = out2 ? facade([-50.8, 0], [0, 1]) : S;
    niche(out, G, u, 4.8, 7.3, 0.34, 0.02, detail, { gablet: detail === 3 });
    if (doors.some(([v, half]) => Math.abs(u - v) < half + 0.75)) continue;
    niche(out, G, u, 1.2, 4.1, 0.34, 0.02, detail, { gablet: detail === 3 });
  }
  // The two buttresses that stand on the screen before the great window, each with a saint.
  for (const u of [-6.1, 6.3]) {
    fbox(out, 'stone', S, u - 0.62, u + 0.62, 8.4, 12.6, -1.6, 0.1, STONE);
    niche(out, S, u, 9, 12.4, 0.42, 0.1, detail);
    cone(out, S.P(u, 0, -0.6).filter((_, i) => i !== 1), 0.62, 12.5, 17, detail, { sides: 4, crockets: 3 });
  }
  for (const u of [-11.6, 11.7]) {
    fbox(out, 'stone', S, u - 0.8, u + 0.8, 8.3, 9.6, -1.6, -0.2, STONE);
    tri(out, 'trim', S.P(u - 1, 9.6, -0.15), S.P(u + 1, 9.6, -0.15), S.P(u, 11.8, -0.15), PALE);
    tri(out, 'trim', S.P(u + 1, 9.6, -1.5), S.P(u - 1, 9.6, -1.5), S.P(u, 11.8, -1.5), PALE);
    beam(out, 'trim', S.P(u - 0.95, 9.6, -0.85), S.P(u, 11.7, -0.85), 1.4, 0.2, PALE);
    beam(out, 'trim', S.P(u + 0.95, 9.6, -0.85), S.P(u, 11.7, -0.85), 1.4, 0.2, PALE);
  }
}

// ---------------------------------------------------------------------------------- north porch

function northPorch(out, detail) {
  const x0 = -23.6,
    x1 = -16.7,
    m = (x0 + x1) / 2;
  // The upper chamber fills a bay of the clerestory.
  abox(out, 'stone', [x0, 10, -12.1], [x1, 22, -6], WARM, { bottom: false });
  abox(out, 'stone', [x0, BASE, -17.4], [x1, 10.2, -11], STONE, { bottom: false });
  if (detail === 0) return;
  const U = facade([m, -12.1], [-1, 0]),
    F = facade([m, -17.4], [-1, 0]);
  battlement(out, U, -3.45, 3.45, 21.7, 1.5, detail, { d: 0.25, step: 1.5 });
  for (const s of [-1, 1]) battlement(out, facade([m + s * 3.45, -9.3], [0, -s]), -2.9, 2.9, 21.7, 1.5, detail, { d: 0.25, step: 1.5 });
  abox(out, 'lead', [x0 + 0.3, 21.9, -11.9], [x1 - 0.3, 22.2, -6], ROOF);
  win(out, U, 0, 14.4, 1, 17, detail, { rise: 1.9, lights: 3, frame: 0.36 });
  battlement(out, F, -3.45, 3.45, 9.9, 1.3, detail, { d: 0.35, step: 1.5 });
  for (const s of [-1, 1]) buttress(out, F, s * 3.2, 1, [[1.3, 3], [0.8, 7.4]], BASE, detail);
  const steps = pick(detail, 1, 2, 3, 4);
  const o = arch({ half: 1.05, low: 0.6, spring: 3, rise: 1.5 }, steps);
  band(out, 'trim', F, arch({ half: 1.6, low: 0.6, spring: 3, rise: 2.2 }, steps), o, 0.36, 0.1, PALE);
  pane(out, 'door', F, o, 0.06, DOOR);
  if (detail < 2) return;
  // Three steep gables over the door, statues either side, small windows above.
  strip(out, F, [-1.7, 3], [0, 7.2], 0.42, 0.22, PALE, 'trim');
  strip(out, F, [1.7, 3], [0, 7.2], 0.42, 0.22, PALE, 'trim');
  for (const u of [-2.15, 2.15]) {
    niche(out, F, u, 1.6, 4.6, 0.42, 0.04, detail);
    strip(out, F, [u - 0.6, 4.4], [u, 7.6], 0.36, 0.16, PALE, 'trim');
    strip(out, F, [u + 0.6, 4.4], [u, 7.6], 0.36, 0.16, PALE, 'trim');
  }
  for (const u of [-1, 1]) win(out, F, u, 6.4, 0.42, 7.6, detail, { rise: 0.5, lights: 2, frame: 0.16, fine: false });
  course(out, F, -2.7, 2.7, 8.6, detail);
}

// ---------------------------------------------------------------------------------- the east end

function eastEnd(out, detail) {
  const x = 45.6;
  // Gable of the choir over the retrochoir, between octagonal turrets.
  const E = NAVE.end(1, x);
  gable(out, E, HALF, H.clere, H.ridge + 0.5, 0.35, detail, { cross: 1.8 });
  traceried(out, E, 0, 14.2, 3.3, 16.4, 3.9, 9, detail, 0, { base: 0.03 });
  if (detail > 0) {
    battlement(out, E, -5.6, 5.6, 20.9, 1.2, detail, { d: 0.7, step: 1.8 });
    const ring = arch({ half: 1.5, low: 22, spring: 23.6, round: true }, pick(detail, 1, 2, 3, 6));
    pane(out, 'glass', E, ring, 0.42, GLASS);
    band(out, 'trim', E, arch({ half: 1.9, low: 21.8, spring: 23.6, round: true }, pick(detail, 1, 2, 3, 6)), ring, 0.55, 0.44, PALE);
    if (detail === 3) for (let i = 0; i < 4; i++) ringOf(out, E, 0.72 * Math.cos((i * Math.PI) / 2 + 0.8), 23.4 + 0.72 * Math.sin((i * Math.PI) / 2 + 0.8), 0.62, 0.5, 8, 0.13);
  }
  for (const s of [-1, 1]) {
    const c = [x - 0.2, s * (HALF + 0.5)];
    lathe(out, 'stone', c, [[12, 1.3, 1.3], [22.6, 1.25, 1.25]], detail > 1 ? 8 : 4, STONE, { rotation: Math.PI / 8 });
    if (detail > 1) lathe(out, 'trim', c, [[22.5, 1.25, 1.25], [22.7, 1.45, 1.45], [23.6, 1.45, 1.45]], 8, PALE, { rotation: Math.PI / 8 });
    cone(out, c, 0.62, 23, 28.4, detail, { sides: 4, crockets: 4 });
  }
  // Retrochoir and its side chapels, full width and flat-roofed behind battlements.
  abox(out, 'stone', [45.4, BASE, -AISLE], [58.4, 11.2, AISLE + 0.2], STONE, { bottom: false });
  prism(out, NAVE, 45.4, 58.4, [[-5.9, 11], [5.9, 11], [5.9, 12.6], [0, 13.9], [-5.9, 12.6]], STONE, { roofs: [2, 3] });
  if (detail > 0) abox(out, 'lead', [45.8, 11.1, -AISLE + 0.3], [58.1, 11.6, AISLE - 0.1], ROOF);
  for (const s of [-1, 1]) {
    const a = AISLE + (s > 0 ? 0.2 : 0),
      A = NAVE.side(s, a),
      V = NAVE.end(1, 58.4);
    traceried(out, A, s * 54.2, 3, 2.2, 6.2, 3, 6, detail, 1);
    traceried(out, A, s * 48.4, 6, 1.6, 7, 2, 4, detail, 0);
    traceried(out, V, -s * 8.5, 2.8, 1.75, 6.2, 2.8, 4, detail, 1);
    if (detail === 0) continue;
    if (detail > 1) win(out, A, s * 48.4, 2.2, 1.5, 3.8, detail, { rise: 0.6, lights: 4, frame: 0.3, fine: false });
    battlement(out, A, ...run(s, 45.8, 58.4), 10.9, 1.6, detail, { d: 0.35, step: 1.7 });
    battlement(out, V, ...(s > 0 ? [-AISLE, -5.6] : [5.6, AISLE]), 10.9, 1.6, detail, { d: 0.35, step: 1.7 });
    course(out, A, ...run(s, 45.8, 58.4), 1.6, detail);
    buttress(out, A, s * 51.2, 1, [[1.6, 4.4], [1.1, 9.6]], BASE, detail);
    cone(out, NAVE.pt(51.2, s * (a + 0.1)), 0.42, 12, 17.4, detail, { sides: 4, crockets: 3 });
    // Stair turret on the corner.
    const c = [58.6, s * (a + 0.35)];
    lathe(out, 'stone', c, [[BASE, 1.5, 1.5], [15, 1.42, 1.42]], detail > 1 ? 8 : 4, STONE, { rotation: Math.PI / 8 });
    if (detail > 1) lathe(out, 'trim', c, [[14.9, 1.42, 1.42], [15.1, 1.62, 1.62], [16, 1.62, 1.62]], 8, PALE, { rotation: Math.PI / 8 });
    cone(out, c, 0.6, 15.6, 19.6, detail, { sides: 4, crockets: 3 });
  }
  if (detail === 0) for (const s of [-1, 1]) cone(out, [58.6, s * (AISLE + 0.4)], 1.4, 11, 19, 0);
  ladyChapel(out, detail);
}

function ladyChapel(out, detail) {
  const x1 = 70.3,
    half = 5.75,
    eave = 13;
  prism(out, NAVE, 58, x1, [[-half, BASE], [half, BASE], [half, eave], [0, eave + 1.6], [-half, eave]], STONE, { roofs: [2, 3] });
  for (const s of [-1, 1]) {
    const F = NAVE.side(s, half);
    for (const u of [61.2, 67]) traceried(out, F, s * u, 3.2, 1.55, 7.4, 2.6, 4, detail, u > 64 ? 1 : 0);
    if (detail === 0) continue;
    battlement(out, F, ...run(s, 59.5, x1), eave - 0.3, 1.7, detail, { d: 0.35, step: 1.7 });
    course(out, F, ...run(s, 59.5, x1), 2.4, detail);
    for (const u of [63.9, 69.4]) {
      buttress(out, F, s * u, 1.1, [[1.4, 5], [0.9, 10.6]], BASE, detail);
      cone(out, NAVE.pt(u, s * half), 0.4, 14, 19, detail, { sides: 4, crockets: 3 });
    }
    buttress(out, NAVE.end(1, x1), -s * 5, 1.1, [[1.4, 5], [0.9, 10.6]], BASE, detail);
  }
  const E = NAVE.end(1, x1);
  traceried(out, E, 0, 3.2, 2.9, 7.6, 4, 7, detail, 1, { base: 0.02 });
  if (detail > 0) battlement(out, E, -5.6, 5.6, eave - 0.3, 1.9, detail, { d: 0.35, step: 1.7 });
}

/** The small two-storeyed transepts beside the choir. */
function chapels(out, detail) {
  for (const s of [-1, 1]) {
    const z = s < 0 ? 19.6 : 20.1,
      top = 11;
    abox(out, 'stone', [22.9, BASE, s < 0 ? -z : AISLE - 0.3], [29.8, top, s < 0 ? -AISLE + 0.3 : z], STONE, { bottom: false });
    if (detail === 0) continue;
    abox(out, 'lead', [23.2, top - 0.1, s < 0 ? -z + 0.3 : AISLE - 0.2], [29.5, top + 0.4, s < 0 ? -AISLE + 0.2 : z - 0.3], ROOF);
    const F = facade([26.35, s * z], [s, 0]);
    traceried(out, F, 0, 1.4, 1.5, 3, 1.8, 4, detail, 0);
    win(out, F, 0, 7, 1, 8, detail, { rise: 1.2, lights: 3, frame: 0.3, fine: false });
    battlement(out, F, -3.4, 3.4, top - 0.3, 1.5, detail, { d: 0.3, step: 1.5 });
    for (const e of [-1, 1]) {
      buttress(out, F, e * 3, 0.9, [[1.1, 4], [0.7, 8.6]], BASE, detail);
      cone(out, [26.35 + e * 3, s * (z - 0.1)], 0.38, top + 0.9, 15.8, detail, { sides: 4, crockets: 2 });
      const G = facade([26.35 + e * 3.45, (s * (z + AISLE)) / 2], [0, -e]);
      battlement(out, G, -4, 4, top - 0.3, 1.5, detail, { d: 0.3, step: 1.5 });
      if (detail > 1) win(out, G, 0, 6.6, 0.8, 8, detail, { rise: 1.1, lights: 2, frame: 0.3, fine: false });
      if (detail > 1) win(out, G, 0, 1.6, 0.8, 3.4, detail, { rise: 1.1, lights: 2, frame: 0.3, fine: false });
    }
  }
}

/** The chapter house, on the lower ground south of the south tower. */
function chapterHouse(out, detail) {
  const A = axis([0, 33.6], [1, 0]),
    half = 5.6,
    eave = 11.2,
    top = 14;
  prism(out, A, -7.2, 12.2, [[-half, BASE - 0.4], [half, BASE - 0.4], [half, eave], [0, top], [-half, eave]], STONE, { roofs: [2, 3] });
  abox(out, 'stone', [-6.7, BASE - 0.4, 23.6], [6.2, 5.2, 28.2], STONE, { bottom: false });
  if (detail === 0) return;
  abox(out, 'lead', [-6.4, 5.1, 23.8], [5.9, 5.6, 28], ROOF);
  for (const s of [-1, 1]) seams(out, A, -7, 12, [s * half, eave], [0, top], detail, 1.6);
  for (const e of [-1, 1]) {
    const F = A.end(e, e < 0 ? -7.2 : 12.2);
    gable(out, F, half, eave, top + 0.4, 0.2, detail, { cross: 0.8 });
    traceried(out, F, 0, 1.6, 2.5, 7.4, 3.2, 7, detail, 1, { base: 0.24 });
  }
  for (const s of [-1, 1]) {
    const F = A.side(s, half);
    battlement(out, F, ...run(s, -7.2, 12.2), eave - 0.4, 1.3, detail, { d: 0.3, step: 1.6 });
    for (let i = 0; i < 4; i++) {
      const u = -7.2 + 4.85 * (i + 0.5);
      if (s > 0 || i === 3) win(out, F, s * u, 3.4, 1.3, 7.2, detail, { rise: 1.8, lights: 4, frame: 0.36, fine: false });
    }
    for (let i = 0; i <= 4; i++) {
      const u = Math.max(-6.8, Math.min(11.8, -7.2 + 4.85 * i));
      if (s > 0) buttress(out, F, u, 0.8, [[1.2, 2.6], [0.8, 8.4]], BASE - 0.4, detail);
      cone(out, A.pt(u, s * (half + 0.1)), 0.32, 11.8, 14.8, detail, { sides: 4, crockets: 1 });
    }
  }
}

function build(out, detail) {
  body2(out, detail);
  normanTower(out, 0.1, -17.55, -1, detail);
  normanTower(out, -0.2, 17.7, 1, detail);
  westFront(out, detail);
  northPorch(out, detail);
  eastEnd(out, detail);
  chapels(out, detail);
  chapterHouse(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['stone', 'lead', 'trim', 'glass', 'door'];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
