/**
 * Wells Cathedral: the west front, a screen of six deep buttresses set with tiers of statues between
 * two square towers; the nave and transepts of about 1200 under lead roofs; the central tower with
 * its three tall louvred bays a side and clustered pinnacles; the choir with flying buttresses and
 * its traceried east gable; the low retrochoir and the eight-sided Lady Chapel; the octagonal chapter
 * house on the north; the north porch; and the three walks of the cloister on the south.
 *
 * Frame (footprint.json): the central tower stands at the origin, +X runs to the Lady Chapel and +Z
 * to the cloister, so the west front faces -X at x = -57.4. Plan follows the mapped parts. One recipe
 * draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.88 },
};

const STONE = rgb('cfb98f'),
  PALE = rgb('dccaa4'),
  SHADE = rgb('93815f');
const ROOF = rgb('a5a6a4'),
  WARM_ROOF = rgb('9b8d85'),
  ROOF_DARK = rgb('85827f');
const GLASS = rgb('3d454a'),
  LOUVRE = rgb('3f3d38'),
  DOOR = rgb('5b4a38');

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
const BASE = -2.6;
const H = { aisle: 11.2, lean: 14.2, clere: 20.8, ridge: 28.2 };

function vessel(out, A, u0, u1, half, aisles, detail, { eave = H.clere, ridge = H.ridge, roof = [WARM_ROOF, ROOF] } = {}) {
  prism(out, A, u0, u1, [[-half, BASE], [half, BASE], [half, eave], [0, ridge], [-half, eave]], STONE, { roofs: [2, 3], roof });
  for (const s of [-1, 1]) seams(out, A, u0, u1, [s * half, eave], [0, ridge], detail, 1.6);
  aisles.forEach((a, i) => {
    if (!a) return;
    const s = i ? 1 : -1;
    prism(out, A, u0, u1, [[s * (half - 0.4), BASE], [s * a, BASE], [s * a, H.aisle], [s * (half - 0.4), H.lean]], STONE, { roofs: [2], roof: i ? roof[0] : roof[1] });
  });
}

/** Aisle and clerestory of `n` bays between u0 and u1 on side s: lancets with tracery and shallow buttresses. */
function bays(out, A, s, a, half, u0, u1, n, detail, { wall = true, high = true, deep = 1.3 } = {}) {
  if (detail === 0) return;
  const W = A.side(s, a),
    C = A.side(s, half),
    w = (u1 - u0) / n;
  const [p, q] = s > 0 ? [u0, u1] : [-u1, -u0];
  if (wall) {
    parapet(out, W, p, q, H.aisle - 0.4, H.aisle + 0.75, detail, { d: 0.3, step: 0.7, zigzag: true });
    course(out, W, p, q, 1.1, detail);
    course(out, W, p, q, 3.2, detail);
  }
  if (high) {
    parapet(out, C, p, q, H.clere - 0.5, H.clere + 0.6, detail, { d: 0.35, step: 0.7, zigzag: true });
    if (detail === 3) for (let i = 0; i < n * 5; i++) fbox(out, 'trim', C, p + ((q - p) * (i + 0.35)) / (n * 5), p + ((q - p) * (i + 0.65)) / (n * 5), H.clere - 0.85, H.clere - 0.5, 0, 0.26, PALE, { bottom: true });
  }
  for (let i = 0; i < n; i++) {
    const c = s * (u0 + w * (i + 0.5));
    if (wall) win(out, W, c, 3.6, 0.95, 7.2, detail, { rise: 1.5, lights: 2, fine: false });
    if (high) win(out, C, c, 14.6, 1, 17.6, detail, { rise: 1.6, lights: 2, fine: false });
    if (i === 0 || (detail === 1 && i % 2 === 0)) continue;
    const u = s * (u0 + w * i);
    if (wall) buttress(out, W, u, 0.95, detail === 1 ? [[deep * 0.8, 8]] : [[deep, 3.6], [deep * 0.65, 8.4]], BASE, detail);
    if (high && detail > 1) fbox(out, 'stone', C, u - 0.35, u + 0.35, H.lean - 1.2, H.clere - 0.8, 0, 0.32, STONE);
  }
}

// ---------------------------------------------------------------------------------- west front

const X0 = -57.4;
const W = facade([X0, 0], [0, 1]);
/** The six buttresses of the front, their middles, half widths. */
const PIERS = [[-18.9, 1.35], [-12.2, 1.2], [-6, 1.15], [6, 1.15], [12.2, 1.2], [18.2, 1.35]];

function tiers(out, F, u, half, d, detail) {
  // Two niches wide: small gabled arcades below, statues in the two upper storeys.
  for (const k of [-0.5, 0.5]) {
    const c = u + k * half;
    niche(out, F, c, 4, 7.6, half * 0.36, d, detail);
    niche(out, F, c, 9.4, 13.2, half * 0.36, d, detail);
    niche(out, F, c, 14.6, 18.4, half * 0.36, d, detail);
  }
}

function westFront(out, detail) {
  const top = 20.2;
  abox(out, 'stone', [X0, BASE, -20.1], [-48.4, top, 19.4], STONE, { bottom: false });
  if (detail === 0) {
    for (const [u, half] of PIERS) fbox(out, 'stone', W, u - half, u + half, BASE, top, -0.4, 2.3, STONE);
    win(out, W, 0, 9.4, 3, 16.6, 0, { rise: 2 });
    return;
  }
  for (const y of [3.3, 8.6, 19.6]) course(out, W, -20.1, 19.4, y, detail, 0.45, 0.4);
  for (const [u, half] of PIERS) {
    fbox(out, 'stone', W, u - half - 0.2, u + half + 0.2, BASE, 3.3, -0.4, 2.55, STONE);
    fbox(out, 'stone', W, u - half, u + half, 3.3, top, -0.4, 2.2, STONE);
    if (detail > 1) for (const y of [3.3, 8.6, 13.7, 19.6]) fbox(out, 'trim', W, u - half - 0.18, u + half + 0.18, y, y + 0.35, -0.1, 2.4, PALE, { bottom: true });
    tiers(out, W, u, half, 2.2, detail);
    if (detail > 1)
      for (const s of [-1, 1]) {
        // The returns of the buttress carry statues as well.
        const G = facade(W.P(u + s * half, 0, 1).filter((_, i) => i !== 1), [s * 1, 0]);
        for (const [y, Y] of [[4, 7.6], [9.4, 13.2], [14.6, 18.4]]) niche(out, G, 0, y, Y, 0.42, 0, detail, { statue: detail === 3 });
      }
  }
  // Bays between the buttresses: gabled arcade below, long shafted panels above.
  const fields = [[-17.3, -13.6], [-10.8, -7.35], [7.35, 10.8], [13.6, 16.6]];
  for (const [a, b] of fields) {
    const m = (a + b) / 2,
      w = b - a;
    for (const k of [-0.25, 0.25]) {
      win(out, W, m + k * w, 4.4, w * 0.16, 5.9, detail, { rise: 0.8, frame: 0.2, fine: false });
      if (detail > 1) {
        pane(out, 'trim', W, arch({ u: m + k * w, half: w * 0.2, low: 9.8, spring: 17, rise: 1.4 }, 3), 0.05, detail === 3 ? PALE : PALE);
        band(out, 'trim', W, arch({ u: m + k * w, half: w * 0.235, low: 9.4, spring: 17, rise: 1.7 }, 3), arch({ u: m + k * w, half: w * 0.17, low: 9.4, spring: 17, rise: 1.2 }, 3), 0.32, 0.2, STONE);
        flat(out, 'glass', W, m + k * w - 0.14, m + k * w + 0.14, 11, 12.6, 0.1, GLASS);
        flat(out, 'glass', W, m + k * w - 0.14, m + k * w + 0.14, 15.6, 17, 0.1, GLASS);
      }
    }
    if (detail > 1) for (const k of [-0.25, 0.25]) niche(out, W, m + k * w, 6.6, 8.5, w * 0.16, 0.05, detail, { statue: false });
  }
  // The three lancets, the statues between them, and the great door.
  for (const [u, h, y] of [[-2.75, 0.62, 16.6], [0.1, 0.8, 17.2], [2.9, 0.62, 16.6]]) win(out, W, u, 9.6, h, y, detail, { rise: 1.3, frame: 0.3, transoms: 0, base: 0.02 });
  if (detail > 1) for (const u of [-1.4, 1.6, -4.2, 4.4]) for (const y of [9.6, 13]) niche(out, W, u, y, y + 3, 0.36, 0.05, detail);
  portal(out, 0.05, 1.9, 5.7, detail);
  for (const u of [-9.1, 9.1]) {
    pane(out, 'trim', W, arch({ u, half: 1.05, low: 0, spring: 1.7, rise: 1.2 }, 3), 0.1, PALE);
    pane(out, 'door', W, arch({ u, half: 0.75, low: 0, spring: 1.6, rise: 0.9 }, 3), 0.16, DOOR);
  }
  // Gabled arcade right across, over the plinth storey.
  if (detail > 1) for (let i = 0; i < 10; i++) if (Math.abs(i - 4.5) > 1) niche(out, W, -4.4 + (i * 8.9) / 9, 6.7, 8.5, 0.36, 0.05, detail, { statue: false });
  // The two ends of the front.
  for (const s of [-1, 1]) {
    const F = NAVE.side(s, s < 0 ? 20.1 : 19.4);
    for (const x of [-55.4, -49.4]) {
      fbox(out, 'stone', F, s * x - 1.05, s * x + 1.05, BASE, top, -0.4, 2.1, STONE);
      tiers(out, F, s * x, 1.05, 2.1, detail);
      if (detail > 1) for (const y of [3.3, 8.6, 13.7, 19.6]) fbox(out, 'trim', F, s * x - 1.2, s * x + 1.2, y, y + 0.35, -0.1, 2.3, PALE, { bottom: true });
    }
    for (const k of [-0.9, 0.9]) win(out, F, s * -52.4 + k, 10, 0.55, 16.6, detail, { rise: 1.1, frame: 0.25, fine: false, glass: SHADE });
    course(out, F, s < 0 ? 48.4 : -57.4, s < 0 ? 57.4 : -48.4, 3.3, detail, 0.45, 0.4);
  }
  centreGable(out, detail);
}

function portal(out, u, half, apex, detail) {
  const steps = pick(detail, 1, 2, 4, 5),
    d = 0.5;
  const P = facade([X0 - d, 0], [0, 1]);
  const outer = arch({ u, half, low: 0, spring: 2.9, rise: apex - 2.9 }, steps);
  pierced(out, 'stone', P, [u - 2.7, u + 2.7], [BASE + 2.6, 6.6], outer, 0, STONE);
  for (const s of [-1, 1]) fbox(out, 'stone', W, Math.min(u + s * 2.7, u + s * 2.55), Math.max(u + s * 2.7, u + s * 2.55), 0, 6.6, 0, d, STONE);
  fbox(out, 'trim', W, u - 2.75, u + 2.75, 6.55, 6.8, 0, d + 0.1, PALE, { bottom: true });
  const orders = pick(detail, 1, 1, 2, 4);
  let last = outer;
  for (let i = 1; i <= orders; i++) {
    const k = i / orders,
      next = arch({ u, half: half - 0.6 * k, low: 0, spring: 2.9, rise: apex - 2.9 - 0.5 * k }, steps);
    band(out, 'trim', P, last, next, -0.42 * (k - 1 / orders), -0.42 * k, i % 2 ? PALE : SHADE);
    last = next;
  }
  pane(out, 'trim', P, last, -0.42, PALE);
  for (const s of [-1, 1]) pane(out, 'door', P, arch({ u: u + s * 0.66, half: 0.58, low: 0, spring: 2.4, rise: 0.8 }, 3), -0.34, DOOR);
}

/** The stepped gable: angels, the twelve apostles, Christ in the middle, and its pinnacles. */
function centreGable(out, detail) {
  const x = X0 - 0.2;
  abox(out, 'stone', [x, 20.2, -4.6], [x + 1.6, 25.2, 4.8], STONE);
  abox(out, 'stone', [x, 25.2, -2.6], [x + 1.4, 29, 2.8], STONE);
  const F = facade([x, 0], [0, 1]);
  if (detail > 1) {
    for (let i = 0; i < 9; i++) niche(out, F, -4 + i * 1.02, 20.6, 22, 0.36, 0, detail, { gablet: false });
    for (let i = 0; i < 12; i++) niche(out, F, -4.1 + i * 0.765, 22.5, 24.8, 0.3, 0, detail, { gablet: false });
    for (const y of [20.2, 22.05, 24.9]) course(out, F, -4.6, 4.8, y, detail, 0.3, 0.3);
    niche(out, F, 0.1, 25.7, 28.6, 0.7, 0, detail);
    for (const u of [-1.6, 1.8]) niche(out, F, u, 25.7, 27.8, 0.5, 0, detail);
    course(out, F, -2.6, 2.8, 28.8, detail, 0.3, 0.3);
  } else flat(out, 'trim', F, -4, 4.2, 22.4, 24.6, 0.1, SHADE);
  cone(out, [x + 0.7, 0.1], 0.75, 29, 33.4, detail, { crockets: 3 });
  for (const u of [-2.3, 2.5]) cone(out, [x + 0.7, u], 0.4, 28.9, 31.6, detail, { sides: 4 });
  for (const u of [-3.6, 3.8]) cone(out, [x + 0.7, u], 0.35, 25.1, 27, detail, { sides: 4 });
  for (const u of [-6, 6]) {
    const c = [X0 - 0.9, u];
    abox(out, 'stone', [X0 - 2.2, 20.2, u - 1.1], [X0 + 0.6, 22.6, u + 1.1], STONE);
    if (detail > 0) lathe(out, 'trim', c, [[22.6, 1.4, 1.1], [24.4, 0.5, 0.5]], 4, PALE, { rotation: Math.PI / 4 });
    cone(out, c, 0.62, 24, 31.4, detail);
  }
}

function towers(out, detail) {
  const top = 35.4;
  for (const [t, c] of [[-1, -15.3], [1, 14.5]]) {
    const x0 = -57,
      x1 = -48.6,
      r = 4.2,
      cx = (x0 + x1) / 2;
    abox(out, 'stone', [x0, 19.8, c - r], [x1, top, c + r], STONE, { bottom: false });
    const faces = [facade([x0, c], [0, 1]), facade([x1, c], [0, -1]), facade([cx, c + r], [1, 0]), facade([cx, c - r], [-1, 0])];
    faces.forEach((F, i) => {
      // Two broad buttresses on every face, shedding their outer half in a slope a storey below the top.
      for (const s of [-1, 1]) {
        const u = s * (r - 1.05);
        const reach = i === 1 ? 0.7 : 1.9;
        if (detail > 0 || i === 0) fbox(out, 'stone', F, u - 1.05, u + 1.05, 19.8, top + 0.9, -0.3, 0.75, STONE);
        if (detail > (t * (i === 2 ? 1 : i === 3 ? -1 : 1) < 0 && i > 1 ? 1 : 0) && reach > 1) {
          fbox(out, 'stone', F, u - 0.95, u + 0.95, 19.8, 28.2, 0.7, reach, STONE);
          quad4(out, 'trim', F.P(u - 0.95, 28.2, reach), F.P(u + 0.95, 28.2, reach), F.P(u + 0.95, 31.4, 0.75), F.P(u - 0.95, 31.4, 0.75), PALE);
          tri(out, 'stone', F.P(u + 0.95, 28.2, reach), F.P(u + 0.95, 28.2, 0.75), F.P(u + 0.95, 31.4, 0.75), STONE);
          tri(out, 'stone', F.P(u - 0.95, 28.2, 0.75), F.P(u - 0.95, 28.2, reach), F.P(u - 0.95, 31.4, 0.75), STONE);
          if (detail > 1) {
            const [px, , pz] = F.P(u, 0, reach - 0.3);
            cone(out, [px, pz], 0.4, 27.8, 31.2, detail, { sides: 4 });
            for (const k of [-0.45, 0.45]) flat(out, 'trim', F, u + k - 0.26, u + k + 0.26, 21.4, 27, reach + 0.06, SHADE);
          }
        }
        if (detail > 1) flat(out, 'trim', F, u - 0.55, u + 0.55, 32, 34.8, 0.81, SHADE);
      }
      for (const k of detail ? [-0.95, 0.95] : [0]) {
        win(out, F, k, 28.4, detail ? 0.62 : 1.5, 32, detail, { rise: 1.1, frame: 0.24, glass: LOUVRE, lights: 2, tracery: false, base: 0.02 });
        if (detail > 1) flat(out, 'trim', F, k - 0.5, k + 0.5, 21, 27, 0.05, SHADE);
      }
      course(out, F, -r, r, 27.8, detail);
      parapet(out, F, -2.2, 2.2, top - 0.7, top + 0.4, detail, { d: 0.35, step: 0.55 });
    });
    if (detail > 0) abox(out, 'lead', [x0 + 0.4, top - 0.1, c - r + 0.4], [x1 - 0.4, top + 0.15, c + r - 0.4], ROOF);
  }
}

// ---------------------------------------------------------------------------------- nave, transepts, choir

function nave(out, detail) {
  vessel(out, NAVE, -48.8, -5.5, 6, [12, 11.6], detail);
  bays(out, NAVE, -1, 12, 6, -48.4, -12.2, 9, detail);
  bays(out, NAVE, 1, 11.6, 6, -48.4, -12.2, 9, detail);
}

function transepts(out, detail) {
  for (const s of [-1, 1]) {
    const end = s < 0 ? -21.3 : 21.1,
      u0 = Math.min(end, s * 5.5),
      u1 = Math.max(end, s * 5.5);
    vessel(out, CROSS, u0, u1, 6, [12.2, 12.2], detail, { roof: [ROOF, WARM_ROOF] });
    for (const e of [-1, 1]) bays(out, CROSS, e, 12.2, 6, s < 0 ? end : 11.8, s < 0 ? -11.8 : end, 2, detail, { deep: 1 });
    const F = CROSS.end(s, end);
    gable(out, F, 6, H.clere, H.ridge + 0.4, 0.3, detail, { cross: 1.4 });
    if (detail > 0) {
      for (const y of [3.2, 11, 13.9, 20.4]) course(out, F, -6, 6, y, detail);
      for (const u of [-3.4, 0, 3.4]) {
        win(out, F, u, 4, 1.05, 7.4, detail, { rise: 1.5, lights: 2, fine: false });
        win(out, F, u, 14.8, 1.05, 17.6, detail, { rise: 1.5, lights: 2, fine: false });
      }
      if (detail > 1) {
        arcade(out, F, -5, 5, 11.4, 13.6, 7, detail);
        for (const [u, y] of [[-2.2, 23], [-0.75, 24.6], [0.75, 24.6], [2.2, 23]]) pane(out, 'trim', F, arch({ u, half: 0.42, low: 21.4, spring: y, rise: 0.7 }, 2), 0.38, SHADE);
      }
    }
    // Octagonal pinnacled turrets at the corners of the gable and of the aisles.
    for (const e of [-1, 1]) {
      const [x, z] = CROSS.pt(end - s * 0.4, e * 6.4);
      if (detail > 0) {
        fbox(out, 'stone', F, F.normal[1] * e * 6.4 - 1.2, F.normal[1] * e * 6.4 + 1.2, BASE, 21, -1.6, 0.9, STONE);
        lathe(out, 'stone', [x, z], [[20.8, 1.05, 1.05], [26.6, 0.95, 0.95]], detail === 1 ? 4 : 8, STONE, { rotation: Math.PI / 8 });
      }
      cone(out, [x, z], 0.95, 25, 32, detail);
      if (detail === 3) for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const G = facade([x + 0.93 * Math.cos(a), z + 0.93 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
        flat(out, 'trim', G, -0.14, 0.14, 21.6, 25.4, 0, SHADE);
      }
      if (detail > 0) {
        const o = CROSS.pt(end - s * 0.4, e * 11.8);
        fbox(out, 'stone', F, F.normal[1] * e * 11.6 - 0.9, F.normal[1] * e * 11.6 + 0.9, BASE, 11.6, -1.4, 0.8, STONE);
        cone(out, o, 0.7, 11.4, 15.6, detail);
      }
    }
    if (detail > 0) gableHalf(out, F, detail);
  }
}

/** The sloped shoulders of the aisles beside a transept front. */
function gableHalf(out, F, detail) {
  if (detail < 2) return;
  for (const s of [-1, 1]) beam(out, 'trim', F.P(s * 6.2, H.lean + 0.2, -0.2), F.P(s * 12, H.aisle + 0.3, -0.2), 0.7, 0.4, PALE);
}

function choir(out, detail) {
  const u1 = 38;
  vessel(out, NAVE, 5.5, u1, 6, [11.8, 11.7], detail, { ridge: 27.6 });
  for (const s of [-1, 1]) {
    const a = s < 0 ? 11.8 : 11.7;
    bays(out, NAVE, s, a, 6, 12.2, u1, 6, detail, { deep: 1.5 });
    if (detail === 0) continue;
    const F = NAVE.side(s, 6),
      w = (u1 - 12.2) / 6;
    for (let i = 1; i < 6; i++) flyer(out, F, s * (12.2 + w * i), 0.2, 5.9, 18.8, 12, 0.35, detail);
    for (let i = 1; i < 6; i++) {
      const [x, z] = NAVE.pt(12.2 + w * i, s * (a + 0.2));
      cone(out, [x, z], 0.45, 11.6, 14.6, detail, { sides: 4 });
    }
  }
  const E = NAVE.end(1, u1);
  win(out, E, 0, 13.4, 3.9, 16, detail, { rise: 4.6, lights: 7, base: 0.02, frame: 0.4 });
  gable(out, E, 6, H.clere, 28.8, 0.35, detail, { cross: 1.8 });
  if (detail > 0) {
    parapet(out, E, -6, 6, 21.2, 22.2, detail, { d: 0.45, step: 0.7, zigzag: true });
    for (const u of [-1.6, 1.6]) win(out, E, u, 23, 0.75, 24.2, detail, { rise: 1.2, base: 0.32, fine: false });
    win(out, E, 0, 25.4, 0.55, 26, detail, { rise: 0.9, base: 0.32, fine: false });
  }
  for (const s of [-1, 1]) {
    const c = [u1 - 0.3, s * 6.5];
    if (detail > 0) lathe(out, 'stone', c, [[BASE, 1.2, 1.2], [23.4, 1.1, 1.1]], detail === 1 ? 4 : 8, STONE, { rotation: Math.PI / 8 });
    cone(out, c, 0.9, 23, 29.4, detail);
  }
}

function centralTower(out, detail) {
  const r = 6.1,
    top = 45.6;
  abox(out, 'stone', [-r, 18, -r], [r, top, r], STONE, { bottom: false });
  for (const [ox, oz, ax, az] of [[r, 0, 0, -1], [-r, 0, 0, 1], [0, r, 1, 0], [0, -r, -1, 0]]) {
    const F = facade([ox, oz], [ax, az]);
    if (detail === 0) {
      for (const u of [-3.3, 0, 3.3]) flat(out, 'trim', F, u - 0.9, u + 0.9, 32, 43, 0.12, SHADE);
      continue;
    }
    // Lower stage: a tall blind arcade over the roofs. Upper stage: three double bays of long lights.
    arcade(out, F, -r + 0.7, r - 0.7, 22, 29.4, 9, detail, { courses: false });
    course(out, F, -r, r, 29.6, detail, 0.35, 0.35);
    for (const u of [-3.35, 0, 3.35]) {
      for (const k of [-0.62, 0.62]) {
        flat(out, 'trim', F, u + k - 0.36, u + k + 0.36, 32.2, 43, 0.05, SHADE);
        if (detail === 1) continue;
        for (const [y, Y] of [[36.4, 39], [39.8, 42]]) win(out, F, u + k, y, 0.33, Y, detail, { rise: 0.5, frame: 0.12, glass: LOUVRE, base: 0.05, fine: false });
        flat(out, 'trim', F, u + k - 0.36, u + k + 0.36, 39.2, 39.6, 0.14, PALE);
      }
      if (detail > 1) fbox(out, 'trim', F, u - 0.13, u + 0.13, 31.6, 43.6, 0, 0.32, PALE);
    }
    for (const u of [-1.67, 1.67]) {
      fbox(out, 'stone', F, u - 0.35, u + 0.35, 30.2, top, -0.2, 0.55, STONE);
      const [x, , z] = F.P(u, 0, 0.1);
      cone(out, [x, z], 0.34, top + 1.2, 51, detail, { sides: 4, crockets: 1 });
    }
    parapet(out, F, -r + 0.4, r - 0.4, top - 0.4, top + 1.2, detail, { d: 0.45, step: 0.75, zigzag: true });
    if (detail === 3) for (const u of [-5, -0.8, 0.8, 5]) cone(out, F.P(u, 0, 0.2).filter((_, i) => i !== 1), 0.2, top + 1.2, top + 2.8, 2);
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const c = [sx * (r - 0.25), sz * (r - 0.25)];
      if (detail > 0) {
        abox(out, 'stone', [c[0] - 1.05, 20, c[1] - 1.05], [c[0] + 1.05, top + 0.6, c[1] + 1.05], STONE, { bottom: detail > 1 });
        // A cluster: one tall pinnacle ringed by four small ones.
        for (const a of detail > 1 ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : []) cone(out, [c[0] + a[0] * 0.8, c[1] + a[1] * 0.8], 0.26, top + 0.4, 51.6, detail, { sides: 4, crockets: 1 });
      }
      cone(out, c, 0.62, top, 55.4, detail, { sides: 4, crockets: 4 });
    }
  if (detail > 0) lathe(out, 'lead', [0, 0], [[top - 0.1, 7.4, 7.4], [top + 1.4, 0, 0]], 4, ROOF, { rotation: Math.PI / 4 });
}

// ---------------------------------------------------------------------------------- the east end

function retrochoir(out, detail) {
  const eave = 8.6;
  abox(out, 'stone', [37.6, BASE, -11.7], [51, eave, 11.5], STONE, { bottom: false });
  prism(out, NAVE, 37.8, 50.8, [[-11.4, eave - 0.1], [11.2, eave - 0.1], [5.6, 11], [-5.6, 11]], ROOF, { slot: 'lead', roofs: [0, 1, 2, 3] });
  for (const s of [-1, 1]) {
    const z = s < 0 ? -16.8 : 17.1,
      wide = s < 0 ? 11.7 : 11.5;
    // The small eastern transepts.
    prism(out, axis([40.6, 0], [0, s]), wide - 0.5, Math.abs(z), [[-4, BASE], [4, BASE], [4, eave], [0, 11.6], [-4, eave]], STONE, { roofs: [2, 3] });
    if (detail === 0) continue;
    const F = facade([40.6, z], [s, 0]);
    win(out, F, 0, 2.8, 2, 5, detail, { rise: 2.6, lights: 4, base: 0.02 });
    if (detail > 1) for (const e of [-1, 1]) buttress(out, F, e * 3.6, 1, [[1.5, 3.6], [1, 7]], BASE, detail);
    for (const e of [-1, 1]) {
      const G = facade([40.6 + e * 4, (z + s * wide) / 2], [0, -e]);
      win(out, G, 0, 2.8, 1.2, 5.4, detail, { rise: 1.8, lights: 3, fine: false });
    }
    const S = NAVE.side(s, wide);
    const u = 47.6;
    win(out, S, s * u, 2.8, 1.7, 5, detail, { rise: 2.3, lights: 4, fine: false });
    parapet(out, S, s > 0 ? 44.7 : -51, s > 0 ? 51 : -44.7, eave - 0.3, eave + 0.7, detail, { step: 0.7 });
    parapet(out, F, -4, 4, eave - 0.3, eave + 0.5, detail, { step: 0.7 });
    if (detail > 1) buttress(out, NAVE.end(1, 51), -s * (wide - 0.6), 1, [[1.4, 3.6], [0.9, 7]], BASE, detail);
    win(out, NAVE.end(1, 51), -s * 9, 2.8, 1.4, 5.4, detail, { rise: 2, lights: 3, fine: false });
  }
}

const LADY = [[46.1, -2.6], [50.3, -6.3], [56.6, -6.3], [63, -3.5], [63, 3.7], [56.6, 6.5], [50.2, 6.5], [46.1, 2.6]];

function ladyChapel(out, detail) {
  const eave = 13.4;
  const ring = outwardRing(LADY);
  extrude(out, 'stone', ring, BASE, eave, STONE, { topSlot: 'lead', topColor: ROOF });
  const top = [54.8, 17.6, 0.05];
  const roof = LADY.map(([x, z]) => [54.8 + (x - 54.8) * 0.97, z * 0.97]);
  outwardRing(roof).forEach((a, i, all) => {
    const b = all[(i + 1) % all.length];
    tri(out, 'lead', [a[0], eave + 0.15, a[1]], [b[0], eave + 0.15, b[1]], top, i % 2 ? WARM_ROOF : ROOF);
  });
  if (detail > 1) cone(out, [54.8, 0.05], 0.25, 17.4, 19.4, 2);
  ring.forEach((a, i) => {
    const F = wallFace(a, ring[(i + 1) % 8]),
      m = F.P(F.length / 2, 0, 0);
    if (detail > 0) parapet(out, F, 0, F.length, eave - 0.3, eave + 0.8, detail, { d: 0.3, step: 0.65 });
    if (m[0] < 49) return;
    win(out, F, F.length / 2, 3, detail ? Math.min(2.4, F.length * 0.36) : 2, 7.4, detail, { rise: 3.2, lights: 5, base: 0.02, frame: 0.34 });
    if (detail > 1) course(out, F, 0, F.length, 2.5, detail);
  });
  if (detail > 0)
    for (const [x, z] of [[56.7, -6.3], [63, -3.6], [63, 3.8], [56.7, 6.5]]) {
      const l = Math.hypot(x - 54.8, z);
      const F = facade([x, z], [-z / l, (x - 54.8) / l]);
      const G = F.normal[0] * (x - 54.8) + F.normal[1] * z > 0 ? F : facade([x, z], [z / l, -(x - 54.8) / l]);
      buttress(out, G, 0, 1.1, [[1.6, 4], [1.1, 10.6]], BASE, detail);
    }
}

const HOUSE = [23.3, -29.65];

/** The octagonal chapter house raised over its undercroft. */
function chapterHouse(out, detail) {
  const R = 9.75 / Math.cos(Math.PI / 8),
    eave = 19.4;
  const at = (i, r) => [HOUSE[0] + r * Math.cos(Math.PI / 8 + (i * Math.PI) / 4), HOUSE[1] + r * Math.sin(Math.PI / 8 + (i * Math.PI) / 4)];
  const ring = outwardRing(Array.from({ length: 8 }, (_, i) => at(i, R)));
  extrude(out, 'stone', ring, BASE, eave, STONE, { topSlot: 'lead', topColor: ROOF });
  lathe(out, 'lead', HOUSE, [[eave, R * 0.97, R * 0.97], [22.6, 0, 0]], 8, ROOF, { rotation: Math.PI / 8 });
  ring.forEach((a, i) => {
    const F = wallFace(a, ring[(i + 1) % 8]),
      L = F.length;
    win(out, F, L / 2, 8.4, 2.35, 11.4, detail, { rise: 3.4, lights: 4, base: 0.02, frame: 0.42 });
    if (detail === 0) return;
    if (detail > 1) for (const k of [0.32, 0.68]) win(out, F, L * k, 2.2, 0.35, 3.8, detail, { rise: 0.5, frame: 0.16, fine: false });
    course(out, F, 0, L, 6.6, detail, 0.4, 0.35);
    arcade(out, F, 0.8, L - 0.8, 16.2, 18.8, 8, detail, { courses: detail === 3 });
    parapet(out, F, 0, L, eave - 0.2, eave + 1.1, detail, { d: 0.35, step: 0.6, zigzag: true });
  });
  for (let i = 0; i < 8; i++) {
    if (detail === 0 && i % 2) continue;
    const [x, z] = at(i, R),
      a = Math.PI / 8 + (i * Math.PI) / 4;
    const F = facade([x, z], [Math.sin(a), -Math.cos(a)]);
    if (detail > 0) buttress(out, F, 0, 1.5, detail === 1 ? [[2, 15]] : [[2.3, 6.4], [1.9, 14.6]], BASE, detail);
    if (detail > 1) fbox(out, 'stone', F, -0.55, 0.55, 14, 20.6, -0.6, 0.85, STONE);
    cone(out, at(i, R + 0.15), 0.62, 20.4, 26.2, detail, { sides: 4, crockets: 3 });
  }
  if (detail === 0) return;
  // The stair to the chapter house and the low passage behind it.
  prism(out, axis([9.1, 0], [0, 1]), -33.6, -21, [[-3, BASE], [3, BASE], [3, 11], [0, 14], [-3, 11]], STONE, { roofs: [2, 3] });
  abox(out, 'stone', [11.8, BASE, -26.6], [19.6, 6.8, -11.4], STONE, { bottom: false });
  abox(out, 'lead', [11.8, 6.7, -26.4], [19.8, 7.1, -11.4], ROOF);
  const S = facade([6.1, 0], [0, 1]);
  for (const z of [-30.8, -26.6]) win(out, S, z, 4.8, 1.5, 7.2, detail, { rise: 2, lights: 4, fine: false });
  for (const z of [-33.2, -28.7, -24]) buttress(out, S, z, 1, [[1.2, 4], [0.8, 8]], BASE, detail);
}

function northPorch(out, detail) {
  const A = axis([-27.95, 0], [0, -1]),
    end = 20.8;
  prism(out, A, 11.4, end, [[-3.75, BASE], [3.75, BASE], [3.75, 8.8], [0, 13], [-3.75, 8.8]], STONE, { roofs: [2, 3] });
  if (detail === 0) return;
  const F = facade([-27.95, -end], [-1, 0]);
  gable(out, F, 3.7, 8.8, 13.6, 0.25, detail);
  const steps = pick(detail, 1, 2, 4, 5);
  const o = arch({ half: 2.05, low: 0, spring: 3.6, rise: 2.9 }, steps),
    m = arch({ half: 1.55, low: 0, spring: 3.6, rise: 2.3 }, steps),
    n = arch({ half: 1.15, low: 0, spring: 3.6, rise: 1.8 }, steps);
  band(out, 'trim', F, arch({ half: 2.35, low: 0, spring: 3.6, rise: 3.25 }, steps), o, 0.4, 0.4, PALE);
  band(out, 'trim', F, o, m, 0.4, 0.22, SHADE);
  band(out, 'trim', F, m, n, 0.22, 0.1, PALE);
  pane(out, 'door', F, n, 0.06, rgb('2f2a24'));
  if (detail > 1) {
    for (const [u, y] of [[-1.5, 9], [-0.5, 10.2], [0.5, 10.2], [1.5, 9]]) pane(out, 'trim', F, arch({ u, half: 0.34, low: 7.8, spring: y, rise: 0.6 }, 2), 0.32, SHADE);
    course(out, F, -3.7, 3.7, 7.2, detail);
  }
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s * 3.6 - 0.6, s * 3.6 + 0.6, BASE, 9.4, -0.8, 0.6, STONE);
    const [x, , z] = F.P(s * 3.6, 0, -0.1);
    cone(out, [x, z], 0.5, 9.3, 13.4, detail);
    const S = facade([-27.95 + s * 3.75, -16.6], [0, -s]);
    parapet(out, S, -4.2, 4.2, 8.5, 9.4, detail, { d: 0.25, step: 0.7 });
  }
}

/** The west, south and east walks of the cloister, round their green. */
function cloister(out, detail) {
  const ranges = [
    { A: axis([-53.8, 0], [0, 1]), u0: 19.5, u1: 71.2, half: 2.95, eave: 9.4, ridge: 11.8, side: -1, low: 21.5, high: 65.8 },
    { A: axis([-9.5, 0], [0, 1]), u0: 20.6, u1: 71, half: 2.65, eave: 9.4, ridge: 11.6, side: 1, low: 21.2, high: 65.8 },
    { A: axis([0, 68.5], [1, 0]), u0: -56.4, u1: -7, half: 2.75, eave: 5.6, ridge: 8, side: -1, low: -50.8, high: -12.2 },
  ];
  for (const r of ranges) {
    prism(out, r.A, r.u0, r.u1, [[-r.half, BASE], [r.half, BASE], [r.half, r.eave], [0, r.ridge], [-r.half, r.eave]], STONE, { roofs: [2, 3] });
    if (detail === 0) continue;
    for (const s of [-1, 1]) {
      const F = r.A.side(s, r.half);
      const [p, q] = s > 0 ? [r.u0, r.u1] : [-r.u1, -r.u0];
      const inner = s === r.side,
        n = Math.round((r.high - r.low) / 3.7),
        w = (r.high - r.low) / n;
      if (r.eave > 8) battlement(out, F, p, q, r.eave - 0.2, 0.9, detail, { d: 0.25, step: 2 });
      for (let i = 0; i < n; i++) {
        const u = s * (r.low + w * (i + 0.5));
        if (inner) {
          win(out, F, u, 0.9, 1.35, 2.6, Math.min(detail, detail === 2 ? 1 : 3), { rise: 1.5, lights: 6, fine: false });
          if (i > 0 && detail > 1) buttress(out, F, u - w / 2, 0.55, detail === 3 ? [[0.9, 3], [0.5, 4.6]] : [[0.8, 4]], detail === 3 ? BASE : -0.6, detail);
        }
        if (r.eave > 8) win(out, F, u, 6.1, 0.55, 7.4, detail === 2 ? 1 : detail, { rise: 0.6, lights: 2, frame: 0.16, fine: false });
      }
    }
  }
}

function build(out, detail) {
  westFront(out, detail);
  towers(out, detail);
  nave(out, detail);
  transepts(out, detail);
  choir(out, detail);
  centralTower(out, detail);
  retrochoir(out, detail);
  ladyChapel(out, detail);
  chapterHouse(out, detail);
  northPorch(out, detail);
  cloister(out, detail);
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
