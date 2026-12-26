/**
 * Ely Cathedral, the "Ship of the Fens": the Norman west tower with its octagonal belfry behind the
 * Galilee porch, the surviving southwest transept with its two round turrets and St Catherine's
 * Chapel, the scar of the fallen northwest arm, the long twelve-bay nave, both transepts, the stone
 * octagon of 1322 with its eight pinnacles under the lead-clad timber lantern, the choir with its
 * flying buttresses and tall gabled east front, and the Lady Chapel beside it.
 *
 * Frame (footprint.json): the lantern stands at the origin, +X runs to the east front and +Z to the
 * south, so the Galilee porch faces -X at x = -100.5. Plan follows the mapped parts. One recipe draws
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
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  timber: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.88 },
};

const STONE = rgb('cab998'),
  PALE = rgb('d8cbae'),
  SHADE = rgb('998a6d'),
  RUST = rgb('b99e7a');
const ROOF = rgb('9aa0a3'),
  ROOF_DARK = rgb('7f868a'),
  LANTERN = rgb('6c7174'),
  LANTERN_PALE = rgb('8d9294');
const GLASS = rgb('3b4349'),
  LOUVRE = rgb('35383a'),
  DOOR = rgb('4a2f20');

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
      roofs.includes(i) ? roof : color,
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

/** A moulded band round a turret. */
function collar(out, slot, c, r, y, h, sides, detail, color = PALE, turn = Math.PI / sides) {
  const o = r + 0.2;
  if (detail === 3) lathe(out, slot, c, [[y, r, r], [y + 0.1, o, o], [y + h, o, o], [y + h + 0.04, r, r]], sides, color, { rotation: turn, capTop: false });
  else if (detail === 2) lathe(out, slot, c, [[y, o, o], [y + h, o, o]], sides, color, { rotation: turn, capTop: true, capBottom: true });
}

const NAVE = axis([0, 0], [1, 0]);
const CROSS = axis([0, 0], [0, 1]);

/** Main heights, metres above the ground. */
const H = { aisle: 15.8, lean: 17.9, clere: 23.6, ridge: 31.4, octagon: 34.5, lantern: 47.6, tower: 49.2, belfry: 62.2 };
const BASE = -1.2;

// ---------------------------------------------------------------------------------- vessels

/** Two-storeyed Norman aisles, the clerestory over them and the lead roof, between u0 and u1. */
function vessel(out, A, u0, u1, half, aisles, detail, { eave = H.clere, ridge = H.ridge, open = [] } = {}) {
  prism(out, A, u0, u1, [[-half, BASE], [half, BASE], [half, eave], [0, ridge], [-half, eave]], STONE, { roofs: [2, 3], open });
  for (const s of [-1, 1]) seams(out, A, u0, u1, [s * half, eave], [0, ridge], detail);
  aisles.forEach((a, i) => {
    if (!a) return;
    const s = i ? 1 : -1;
    prism(out, A, u0, u1, [[s * (half - 0.4), BASE], [s * a, BASE], [s * a, H.aisle], [s * (half - 0.4), H.lean]], STONE, { roofs: [2], open });
  });
}

/** One bay of the Norman elevation on an aisle wall and the clerestory above it. */
function normanBay(out, wall, high, u, width, detail, { low = 'pointed', pier = true } = {}) {
  const h = Math.min(1.25, width * 0.24);
  if (wall) {
    if (low === 'pointed') win(out, wall, u, 5, h, 7.3, detail, { rise: h * 1.5, lights: 3, tracery: false, fine: false });
    else win(out, wall, u, 5, h * 0.85, 7.6, detail, { round: true, fine: false });
    win(out, wall, u, 11, h * 1.15, 14, detail, { round: true, rise: h * 0.95, lights: 3, tracery: false, fine: false });
    if (detail > 1) {
      arcade(out, wall, u - width / 2 + 0.35, u + width / 2 - 0.35, 1.5, 4, 5, detail === 2 ? 1 : 3, { round: true, courses: false, base: 0 });
      if (pier) fbox(out, 'stone', wall, u - width / 2 - 0.35, u - width / 2 + 0.35, BASE, H.aisle - 0.3, 0, 0.42, STONE);
    }
  }
  if (!high) return;
  const n = detail === 3 ? 3 : 1;
  win(out, high, u, 20.1, width * 0.13, 21.9, detail, { round: true, fine: false });
  if (n > 1)
    for (const s of [-1, 1]) {
      const c = u + s * width * 0.32;
      pane(out, 'trim', high, arch({ u: c, half: width * 0.09, low: 20.4, spring: 21.4, round: true }, 3), 0.05, SHADE);
      band(out, 'trim', high, arch({ u: c, half: width * 0.13, low: 20.4, spring: 21.4, round: true }, 3), arch({ u: c, half: width * 0.09, low: 20.4, spring: 21.4, round: true }, 3), 0.14, 0.1, PALE);
    }
}

function walls(out, A, s, a, u0, u1, detail) {
  if (detail === 0) return;
  const F = A.side(s, a),
    [p, q] = s > 0 ? [u0, u1] : [-u1, -u0];
  course(out, F, p, q, 0.9, detail);
  course(out, F, p, q, 9.6, detail);
  course(out, F, p, q, H.aisle - 0.35, detail, 0.45, 0.3);
}

function eaves(out, A, s, half, u0, u1, detail) {
  if (detail === 0) return;
  const F = A.side(s, half),
    [p, q] = s > 0 ? [u0, u1] : [-u1, -u0];
  parapet(out, F, p, q, H.clere - 0.4, H.clere + 0.5, Math.min(detail, 2) === 1 ? 1 : 1, { d: 0.35 });
  if (detail > 1) course(out, F, p, q, 19.6, detail, 0.22, 0.18);
}

function nave(out, detail) {
  const u0 = -73.5,
    u1 = -11;
  vessel(out, NAVE, u0, u1, 6.6, [12.9, 12.9], detail);
  const n = 12,
    w = (u1 - 0.8 - u0) / n;
  for (const s of [-1, 1]) {
    walls(out, NAVE, s, 12.9, u0, -11.8, detail);
    eaves(out, NAVE, s, 6.6, u0, u1, detail);
    if (detail === 0) continue;
    const wall = NAVE.side(s, 12.9),
      high = NAVE.side(s, 6.6);
    for (let i = 0; i < n; i++) normanBay(out, wall, high, s * (u0 + w * (i + 0.5)), w, detail);
  }
}

function transepts(out, detail) {
  for (const s of [-1, 1]) {
    // s = 1 is the south arm.
    const u0 = s < 0 ? -28.6 : 9,
      u1 = s < 0 ? -9 : 28.6;
    vessel(out, CROSS, u0, u1, 7, [12.6, 11.9], detail, { ridge: 28.2 });
    for (const e of [-1, 1]) {
      const wide = e < 0 ? 12.6 : 11.9;
      const wall = CROSS.side(e, wide),
        high = CROSS.side(e, 7);
      eaves(out, CROSS, e, 7, u0, u1, detail);
      walls(out, CROSS, e, wide, s < 0 ? u0 : 13, s < 0 ? -13 : u1, detail);
      if (detail === 0) continue;
      const w = 15.4 / 3;
      for (let i = 0; i < 3; i++) normanBay(out, wall, high, e * (s < 0 ? -28.4 + w * (i + 0.5) : 28.4 - w * (i + 0.5)), w, detail, { low: 'round' });
    }
    // Gable front.
    const F = CROSS.end(s, s * 28.6),
      G = CROSS.end(s, s * 28.62);
    gable(out, G, 6.9, H.clere, s > 0 ? 31.4 : 29.6, 0.3, detail, { cross: 1.6 });
    // The south front carries a wide late window in its gable, the north front two over two rows.
    if (s > 0) {
      win(out, F, 0, 21.6, 3.9, 24.4, detail, { rise: 3.6, lights: 7, transoms: 1, base: detail ? 0.35 : 0.3, fine: false });
      for (const u of detail ? [-4.4, 0, 4.4] : []) {
        win(out, F, u, 11.6, 1.05, 15, detail, { round: true, fine: false });
        win(out, F, u, 3.2, 1.05, 7.6, detail, { round: true, fine: false });
      }
      if (detail > 1) arcade(out, F, -6.4, 6.4, 17.2, 20.6, 9, detail, { round: true });
    } else {
      for (const u of detail ? [-3.4, 3.4] : [0]) {
        win(out, F, u, 20.4, 1.9, 23.6, detail, { rise: 2.4, lights: 4, base: detail ? 0.35 : 0.3, fine: false });
        win(out, F, u, 11.4, 1.5, 15.4, detail, { round: true, fine: false });
        win(out, F, u, 3.2, 1.4, 7.4, detail, { round: true, fine: false });
      }
    }
    if (detail > 0) {
      for (const e of [-1, 1]) {
        const c = e < 0 ? -9.8 : 9.4;
        win(out, F, c, 11.4, 1, 14.6, detail, { round: true, fine: false });
        win(out, F, c, 3.2, 1, 7.4, detail, { round: true, fine: false });
      }
      for (const y of [0.9, 9.6, 18]) course(out, F, -12, 12, y, detail);
    }
    // Clasping turrets of the centre, corner turrets of the aisles.
    for (const e of [-1, 1]) {
      const [x, z] = CROSS.pt(s * 28.1, e * 7.1);
      if (detail > 0) lathe(out, 'stone', [x, z], [[BASE, 1.25, 1.25], [27, 1.25, 1.25]], pick(detail, 4, 4, 8, 8), STONE, { rotation: Math.PI / 4, capTop: true });
      if (detail > 0) cone(out, [x, z], 1.05, 27, 34.5, detail, { crockets: 0 });
      const [X, Z] = CROSS.pt(s * 28, e < 0 ? -12 : 11.3);
      if (detail > 0) {
        lathe(out, 'stone', [X, Z], [[BASE, 1.2, 1.2], [19.8, 1.2, 1.2]], detail === 1 ? 4 : 8, STONE, { rotation: Math.PI / 4 });
        cone(out, [X, Z], 1.05, 19.8, 25, detail);
      }
    }
  }
}

// ---------------------------------------------------------------------------------- the west end

function porch(out, detail) {
  const x0 = -100.5,
    half = 7.2,
    top = 19.6;
  const F = facade([x0, 0], [0, 1]);
  const door = { half: 2.9, low: 0.1, spring: 4.6, rise: 4.4 };
  if (detail === 0) prism(out, NAVE, x0, -87, [[-half, BASE], [half, BASE], [half, top], [-half, top]], STONE);
  else {
    const steps = pick(detail, 1, 2, 4, 6);
    prism(out, NAVE, x0 + 4, -87, [[-half, BASE], [half, BASE], [half, top], [-half, top]], STONE);
    // Side walls, floor of the open bay behind the arch, and the pierced front.
    for (const s of [-1, 1]) {
      const W = NAVE.side(s, half);
      const [a, b] = s > 0 ? [x0, x0 + 4.1] : [-x0 - 4.1, -x0];
      flat(out, 'stone', W, a, b, BASE, top, 0, STONE);
    }
    abox(out, 'stone', [x0, top - 0.6, -half], [x0 + 4.1, top, half], STONE);
    abox(out, 'stone', [x0 - 0.2, BASE, -half], [x0 + 4.1, 0.12, half], SHADE, { bottom: false });
    const outer = arch(door, steps),
      back = arch({ half: 2.35, low: 0.1, spring: 4.6, rise: 3.8 }, steps);
    pierced(out, 'stone', F, [-half, half], [0.1, top], outer, 0, STONE);
    const orders = pick(detail, 1, 1, 3, 5);
    let last = outer;
    for (let i = 1; i <= orders; i++) {
      const k = i / orders;
      const next = arch({ half: 2.9 - 0.55 * k, low: 0.1, spring: 4.6, rise: 4.4 - 0.6 * k }, steps);
      band(out, 'trim', F, last, next, -1.6 * (k - 1 / orders), -1.6 * k, i % 2 ? PALE : SHADE);
      last = next;
    }
    // Two door arches under a pierced head: vesica and spandrels.
    const G = facade([x0 + 1.6, 0], [0, 1]);
    if (detail > 1) {
      fbox(out, 'trim', G, -0.2, 0.2, 0.1, 4.8, -0.2, 0.25, PALE);
      for (const s of [-1, 1]) {
        const o = arch({ u: s * 1.18, half: 1.1, low: 4.4, spring: 4.4, rise: 1.9 }, 4).slice(1, -1);
        for (let i = 0; i + 1 < o.length; i++) strip(out, G, o[i], o[i + 1], 0.1, 0.28);
      }
      ringOf(out, G, 0, 6.75, 0.62, 0.1, 8, 0.24);
      flat(out, 'door', facade([x0 + 3.95, 0], [0, 1]), -2.6, 2.6, 0.12, 8, 0, DOOR);
    } else pane(out, 'door', G, back, 0, DOOR);
    if (detail > 1) {
      for (const s of [-1, 1])
        for (const [y, Y, n] of [
          [0.6, 2.7, 3],
          [2.9, 6, 2],
          [6.3, 9.4, 2],
          [10.4, 13.2, 2],
          [13.6, 17, 2],
        ]) arcade(out, F, s < 0 ? -6.3 : 3.75, s < 0 ? -3.75 : 6.3, y, Y, n, detail);
      arcade(out, F, -4.8, 4.8, 17.5, top, 12, detail);
    }
  }
  // Three tall lancets to the upper room.
  for (const [u, h, y] of [[-2.2, 0.95, 15], [0, 1.1, 15.7], [2.2, 0.95, 15]])
    if (detail > 0 || u === 0) win(out, F, u, 9.9, detail ? h : 3, y, detail, { rise: detail ? 1.7 : 2.4, frame: 0.2 });
  if (detail > 0) {
    battlement(out, F, -half, half, top, 1, detail, { d: 0.2 });
    for (const s of [-1, 1]) {
      const W = NAVE.side(s, half);
      const [a, b] = s > 0 ? [x0, -87] : [87, -x0];
      battlement(out, W, a, b, top, 1, detail, { d: 0.2 });
      if (detail > 1) {
        for (let i = 0; i < 2; i++) {
          arcade(out, W, a + 1, b - 0.6, 2 + i * 4.2, 5.8 + i * 4.2, detail === 3 ? 6 : 4, detail);
          arcade(out, W, a + 1, b - 0.6, 10.8 + i * 3.6, 14 + i * 3.6, detail === 3 ? 6 : 4, detail);
        }
      }
      // Corner turrets.
      const c = [x0 + 0.5, s * (half - 0.2)];
      lathe(out, 'stone', c, [[BASE, 1.05, 1.05], [top + 0.8, 1.05, 1.05]], detail === 1 ? 4 : 8, STONE, { rotation: Math.PI / 8 });
      cone(out, c, 0.85, top + 0.8, 24.6, detail);
      const c2 = [-88.2, s * (half + 0.5)];
      cone(out, c2, 0.7, 20, 27, detail);
    }
  }
}

/** String courses of the tower's stages. */
const TIERS = [22.6, 27.8, 30.8, 36.2, 40, 45, 48.4];

function westTower(out, detail) {
  const cx = -80.3,
    r = 7.2;
  abox(out, 'stone', [cx - r, BASE, -r], [cx + r, H.tower, r], STONE, { bottom: false });
  const faces = [
    [facade([cx - r, 0], [0, 1]), 21],
    [facade([cx + r, 0], [0, -1]), 32],
    [facade([cx, r], [1, 0]), 25],
    [facade([cx, -r], [-1, 0]), 1],
  ];
  // Clasping corner turrets, octagonal, in stages.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const c = [cx + sx * (r - 0.2), sz * (r - 0.2)];
      lathe(out, 'stone', c, [[BASE, 1.45, 1.45], [H.tower + 0.7, 1.3, 1.3]], pick(detail, 4, 4, 8, 8), STONE, { rotation: Math.PI / 4 });
      if (detail > 1)
        for (const y of detail === 3 ? TIERS : [22.6, 36.2, 48.4])
          collar(out, 'trim', c, 1.42, y, 0.36, 8, detail, PALE, Math.PI / 4);
    }
  if (detail > 0)
    for (const [F, low] of faces) {
      for (const y of TIERS) if (y > low) course(out, F, -r + 1, r - 1, y, detail, 0.35, 0.3);
      if (low < 28) arcade(out, F, -5.8, 5.8, 28.2, 30.5, detail === 3 ? 12 : 6, detail, { courses: false });
      if (low < 31) for (const u of [-3.1, 0, 3.1]) win(out, F, u, 31.4, 0.8, 34.6, detail, { rise: 1, frame: 0.35, base: 0.02, fine: false });
      if (detail > 1) for (const u of [-3.6, 3.6]) ringOf(out, F, u, 38.1, 0.75, 0.2, 10, 0.3);
      if (detail > 1) {
        // The clock on the west side, quatrefoils elsewhere.
        if (low === 21) {
          fan(out, 'timber', Array.from({ length: 16 }, (_, i) => F.P(1.35 * Math.cos((i / 8) * Math.PI), 38.1 + 1.35 * Math.sin((i / 8) * Math.PI), 0.34)), rgb('5e7f96'));
          ringOf(out, F, 0, 38.1, 1.42, 0.38, 16, 0.22, rgb('c9a64a'), 'timber');
          strip(out, F, [0, 38.1], [0.1, 39.1], 0.4, 0.14, rgb('d9c27a'), 'timber');
          strip(out, F, [0, 38.1], [0.75, 37.8], 0.4, 0.16, rgb('d9c27a'), 'timber');
        } else ringOf(out, F, 0, 38.1, 0.75, 0.2, 10, 0.3);
      }
      for (const u of [-3.1, 0, 3.1]) {
        win(out, F, u, 40.6, 0.85, 42.8, detail, { rise: 1.05, frame: 0.35, glass: LOUVRE, fine: false });
        if (detail > 1) {
          fan(out, 'glass', Array.from({ length: 8 }, (_, i) => F.P(u + 0.5 * Math.cos((i / 4) * Math.PI), 46.7 + 0.5 * Math.sin((i / 4) * Math.PI), 0.06)), LOUVRE);
          ringOf(out, F, u, 46.7, 0.66, 0.16, 8, 0.3);
        }
      }
      battlement(out, F, -r, r, H.tower - 0.2, 1.3, detail, { d: 0.25, step: 1.5 });
      if (low < 10 && detail > 0) {
        // The great blocked arch of the lost northwest transept.
        const steps = pick(detail, 1, 2, 4, 6);
        const a = arch({ u: 0, half: 4.6, low: 3, spring: 13, rise: 5.6 }, steps),
          b = arch({ u: 0, half: 3.5, low: 3, spring: 13, rise: 4.4 }, steps);
        band(out, 'trim', F, a, b, 0.6, 0.1, PALE);
        band(out, 'trim', F, a, a.map(([u, y]) => [u * 1.001, y]), 0, 0.6, SHADE);
        pane(out, 'stone', F, b, 0.08, RUST);
        win(out, F, 0, 9, 1, 11.4, detail, { round: true, fine: false });
      }
    }
  // The octagonal belfry with its four turrets.
  const R = 5.9,
    ring = Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      return [cx + (R / Math.cos(Math.PI / 8)) * Math.cos(a), (R / Math.cos(Math.PI / 8)) * Math.sin(a)];
    });
  const wallsOf = outwardRing(ring);
  extrude(out, 'stone', ring, H.tower - 0.2, H.belfry - 1.3, STONE, { topSlot: 'lead', topColor: ROOF });
  wallsOf.forEach((a, i) => {
    const b = wallsOf[(i + 1) % 8];
    const F = wallFace(a, b);
    const cardinal = Math.abs(F.normal[0]) > 0.9 || Math.abs(F.normal[1]) > 0.9;
    if (cardinal) win(out, F, F.length / 2, 52.4, detail ? 1.35 : 1.6, 55.8, detail, { rise: 2.1, lights: 3, transoms: 1, frame: 0.3 });
    if (detail === 0) return;
    course(out, F, 0, F.length, H.belfry - 1.9, detail, 0.35, 0.3);
    battlement(out, F, -0.1, F.length + 0.1, H.belfry - 1.35, 1.35, detail, { d: 0.2, step: 1.3 });
  });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const c = [cx + sx * 5.55, sz * 5.55];
      lathe(out, 'stone', c, [[H.tower - 0.2, 1.4, 1.4], [65, 1.3, 1.3]], pick(detail, 4, 4, 8, 8), STONE, { rotation: detail < 2 ? Math.PI / 4 : Math.PI / 8 });
      if (detail < 2) continue;
      for (const y of detail === 3 ? [52, 56.4, 60.4, 64.2] : [56.4, 64.2])
        collar(out, 'trim', c, 1.33, y, 0.34, 8, detail);
      if (detail === 2) {
        lathe(out, 'stone', c, [[64.9, 1.45, 1.45], [65.8, 1.45, 1.45]], 8, STONE, { rotation: Math.PI / 8 });
        continue;
      }
      const top = Array.from({ length: 8 }, (_, i) => [c[0] + 1.42 * Math.cos(Math.PI / 8 + (i * Math.PI) / 4), c[1] + 1.42 * Math.sin(Math.PI / 8 + (i * Math.PI) / 4)]);
      outwardRing(top).forEach((a, i, all) => {
        const F = wallFace(a, all[(i + 1) % 8]);
        fbox(out, 'stone', F, 0.15, F.length - 0.15, 64.9, 66, -0.35, 0, STONE);
        for (const [y, Y] of [[52.8, 55.9], [57, 60], [61, 63.8]]) flat(out, 'trim', F, F.length / 2 - 0.16, F.length / 2 + 0.16, y, Y, 0, SHADE);
      });
    }
  if (detail > 1) lathe(out, 'timber', [cx, 0], [[H.belfry - 1.4, 0.1, 0.1], [70, 0.07, 0.07]], 4, rgb('e8e6de'));
}

/** Rows of round-headed arcading round a turret or an apse of `n` sides. */
function drum(out, c, r, y0, top, n, rows, detail, { cap = true, crown = 0 } = {}) {
  const sides = pick(detail, 6, 8, n, n);
  lathe(out, 'stone', c, [[y0, r, r], [top, r, r]], sides, STONE, { rotation: Math.PI / sides, capTop: cap });
  if (detail < 2) return;
  const ring = outwardRing(Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(Math.PI / n + (i * 2 * Math.PI) / n), c[1] + r * Math.sin(Math.PI / n + (i * 2 * Math.PI) / n)]));
  ring.forEach((a, i) => {
    const F = wallFace(a, ring[(i + 1) % n]);
    for (const [y, Y, k] of rows) {
      if (detail === 3) arcade(out, F, 0, F.length, y, Y, k ?? 1, detail, { round: true, courses: false });
      else flat(out, 'trim', F, F.length * 0.2, F.length * 0.8, y + 0.3, Y - 0.3, 0.05, SHADE);
    }
    if (detail === 3) for (const [y] of rows) flat(out, 'trim', F, -0.05, F.length + 0.05, y - 0.35, y, 0.12, PALE);
    if (crown) fbox(out, 'stone', F, F.length * 0.18, F.length * 0.82, top - 0.05, top + crown, -0.4, 0, STONE);
  });
}

function southwestTransept(out, detail) {
  const x0 = -87.6,
    x1 = -73.2,
    z1 = 20.6,
    top = 23.2;
  abox(out, 'stone', [x0, BASE, 6.6], [x1, top, z1], STONE, { bottom: false });
  const W = facade([x0, 0], [0, 1]),
    E = facade([x1, 0], [0, -1]),
    S = facade([0, z1], [1, 0]);
  const rows = [[1, 4.4, 5, 0], [5, 8.8, 2, 1], [9.4, 12, 6, 0], [12.6, 14.8, 7, 0], [15.4, 19.4, 2, 1]];
  if (detail > 0) {
    for (const [F, a, b] of [[W, 7.6, 19.6], [S, -84, -76.6], [E, -19.6, -7.6]]) {
      battlement(out, F, a, b, top, 1.3, detail, { d: 0.25 });
      if (detail > 1) for (const [y, Y, n, glazed] of rows) arcade(out, F, a, b, y, Y, glazed ? 6 : detail === 3 ? Math.round(n * 1.6) : 6, detail, { round: true, glass: glazed ? 3 : 0 });
      else for (const y of [6, 16]) for (const k of [0.3, 0.7]) win(out, F, a + (b - a) * k, y, 1, y + 2, detail, { round: true });
    }
    abox(out, 'lead', [x0 + 0.6, top - 0.1, 7.4], [x1 - 0.6, top + 0.35, z1 - 0.6], ROOF, { bottom: false });
  }
  const stages = [[1, 4.4], [5, 8.8], [9.4, 12], [12.6, 14.8], [15.4, 19.4], [20.2, 23.2], [24, 27.6], [28.4, 31], [31.6, 34], [34.8, 37]];
  drum(out, [-87, 22.4], 2.75, BASE, 37.4, 8, stages, detail, { crown: 1.2 });
  drum(out, [-74.4, 22.6], 2.6, BASE, 37.4, 8, stages, detail, { crown: 1.2 });
  // St Catherine's Chapel, a round apse on the east side.
  drum(out, [-69.8, 17.2], 4.7, BASE, 12.4, 12, [[1.2, 5, 2], [6.6, 11.2, 1]], detail, { cap: false });
  lathe(out, 'lead', [-69.8, 17.2], [[12.4, 4.95, 4.95], [14.8, 0, 0]], pick(detail, 6, 8, 12, 12), ROOF, { rotation: Math.PI / 12 });
}

/** The torn stub where the northwest transept stood, with its raking buttress. */
function northwestStub(out, detail) {
  prism(out, CROSS, -14.8, -6.9, [[73.4, BASE], [75.6, BASE], [75.6, 15.6], [73.4, 15.6]], RUST);
  const F = facade([-86.2, -7], [0, -1]);
  // West: the high raking buttress against the tower.
  body(out, [
    ['stone', [[-87.2, BASE, -14.8], [-84.2, BASE, -14.8], [-84.2, 6, -14.8], [-87.2, 6, -14.8]], RUST],
    ['trim', [[-87.2, 6, -14.8], [-84.2, 6, -14.8], [-84.2, 21, -7], [-87.2, 21, -7]], PALE],
    ['stone', [[-87.2, BASE, -14.8], [-87.2, 6, -14.8], [-87.2, 21, -7], [-87.2, BASE, -7]], RUST],
    ['stone', [[-84.2, BASE, -14.8], [-84.2, 6, -14.8], [-84.2, 21, -7], [-84.2, BASE, -7]], RUST],
  ]);
  if (detail > 0) abox(out, 'stone', [-84.3, BASE, -14.6], [-75.5, 3.6, -7], RUST, { bottom: false });
  if (detail > 1) flat(out, 'door', facade([-80, -14.6], [-1, 0]), -0.8, 0.8, 0, 2.5, 0.08, rgb('9a5a2c'));
  void F;
}

// ---------------------------------------------------------------------------------- octagon and lantern

const OCT = [[-11.2, -5.4], [-5.7, -11.5], [6, -11.5], [11.9, -5.5], [11.9, 5.6], [6, 11.6], [-5.7, 11.6], [-11.2, 5.9]];

function octagon(out, detail) {
  const ring = outwardRing(OCT),
    top = H.octagon;
  extrude(out, 'stone', ring, 18, top, STONE, { topSlot: 'lead', topColor: ROOF });
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 8],
      F = wallFace(a, b),
      L = F.length,
      diagonal = Math.abs(F.normal[0]) > 0.3 && Math.abs(F.normal[1]) > 0.3;
    // Great windows light the diagonals over the aisle roofs; an arcade of windows runs above them.
    if (diagonal) win(out, F, L / 2, 20.4, detail ? 2.5 : 3, 23.6, detail, { rise: 4, lights: 4, base: 0.02 });
    if (detail === 0) return;
    arcade(out, F, 0.9, L - 0.9, 29.6, top - 0.9, diagonal ? 4 : 6, detail, { glass: 1 });
    if (detail > 1) for (const k of [0.3, 0.7]) ringOf(out, F, L * k, 28.7, 0.42, 0.16, 8, 0.24);
    parapet(out, F, 0, L, top - 0.1, top + 2, detail, { d: 0.35, step: 0.95 });
    if (detail > 2) for (let k = 1; k < (diagonal ? 4 : 6); k++) cone(out, F.P((L * k) / (diagonal ? 4 : 6), 0, 0.15).filter((_, j) => j !== 1), 0.2, top + 2, top + 3.3, 2);
  });
  for (const [x, z] of OCT) {
    const k = 1.02;
    if (detail > 0) lathe(out, 'stone', [x * k, z * k], [[17, 1.25, 1.25], [top + 1.4, 1.15, 1.15]], pick(detail, 4, 4, 8, 8), STONE, { rotation: Math.PI / 8 });
    if (detail > 0) cone(out, [x * k, z * k], 0.98, top + 1.4, 45, detail, { crockets: 3 });
    else lathe(out, 'trim', [x * k, z * k], [[top - 3, 1.3, 1.3], [45, 0, 0]], 3, PALE);
  }
}

function lantern(out, detail) {
  const R = 5,
    y0 = H.octagon - 0.2,
    top = H.lantern;
  const at = (i, r) => [r * Math.cos(Math.PI / 8 + (i * Math.PI) / 4), r * Math.sin(Math.PI / 8 + (i * Math.PI) / 4)];
  const ring = outwardRing(Array.from({ length: 8 }, (_, i) => at(i, R)));
  extrude(out, 'timber', ring, y0, top, LANTERN, { topSlot: 'lead', topColor: ROOF });
  // Skirt roof from the parapet up to the lantern.
  lathe(out, 'lead', [0, 0], [[y0 + 0.1, 8.6, 8.6], [y0 + 1.9, 5.05, 5.05]], 8, ROOF, { rotation: Math.PI / 8, capTop: false });
  ring.forEach((a, i) => {
    const F = wallFace(a, ring[(i + 1) % 8]),
      L = F.length;
    win(out, F, L / 2, y0 + 2, detail ? 1.15 : 1.4, y0 + 5, detail, { rise: 1.8, lights: 3, color: LANTERN_PALE, slot: 'timber', frame: 0.18 });
    if (detail === 0) return;
    flat(out, 'glass', F, L / 2 - 1.15, L / 2 + 1.15, y0 + 8, y0 + 12, 0.08, LOUVRE);
    if (detail < 2) return;
    fbox(out, 'timber', F, 0, L, y0 + 7.3, y0 + 7.65, 0, 0.3, LANTERN_PALE, { bottom: true });
    for (let k = 0; k <= 3; k++) flat(out, 'timber', F, L / 2 - 1.2 + k * 0.8 - 0.07, L / 2 - 1.2 + k * 0.8 + 0.07, y0 + 8, y0 + 12, 0.2, LANTERN_PALE);
    const n = detail === 3 ? 9 : 4;
    for (let k = 0; k <= n; k++) {
      const y = y0 + 7.9 + (k * 4.1) / n;
      if (detail === 3) fbox(out, 'timber', F, L / 2 - 1.2, L / 2 + 1.2, y, y + 0.18, 0, 0.24, LANTERN_PALE, { bottom: true });
      else flat(out, 'timber', F, L / 2 - 1.2, L / 2 + 1.2, y, y + 0.2, 0.22, LANTERN_PALE);
    }
    fbox(out, 'timber', F, 0, L, top - 0.35, top, 0, 0.45, LANTERN_PALE, { bottom: true });
    parapet(out, F, 0, L, top, top + 1.7, detail, { d: 0.35, step: 0.7, color: LANTERN_PALE, slot: 'timber', zigzag: true });
    if (detail === 3)
      for (const k of [0.3, 0.5, 0.7]) {
        fbox(out, 'timber', F, L * k - 0.07, L * k + 0.07, top + 1.7, top + 2.5, 0.05, 0.19, LANTERN);
        fbox(out, 'timber', F, L * k - 0.25, L * k + 0.25, top + 2.05, top + 2.2, 0.05, 0.19, LANTERN);
      }
  });
  for (let i = 0; i < 8; i++) {
    const c = at(i, R + 0.25),
      hi = 51.4;
    lathe(out, 'timber', c, [[y0, 0.85, 0.85], [hi, 0.75, 0.75]], pick(detail, 3, 4, 6, 8), LANTERN_PALE, { rotation: Math.PI / 8 });
    if (detail < 2) continue;
    for (const [y, r] of detail === 3 ? [[y0 + 7.3, 1], [top - 0.4, 1], [hi - 0.1, 1.02]] : [[hi - 0.1, 1.02]])
      collar(out, 'timber', c, r - 0.2, y, 0.42, detail === 3 ? 8 : 6, detail, LANTERN_PALE, Math.PI / 8);
    if (detail < 3) continue;
    // Chevrons of the lead, and the little crown.
    for (let k = 0; k < 11; k++) {
      const y = y0 + 1 + k * 1.45;
      if (Math.abs(y - y0 - 7.4) < 0.5 || Math.abs(y - top + 0.2) < 0.6) continue;
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      const G = facade([c[0] + 0.84 * Math.cos(a), c[1] + 0.84 * Math.sin(a)], [-Math.sin(a), Math.cos(a)]);
      const T = G.normal[0] * Math.cos(a) + G.normal[1] * Math.sin(a) > 0 ? G : facade([c[0] + 0.84 * Math.cos(a), c[1] + 0.84 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      strip(out, T, [-0.42, y], [0, y + 0.55], 0.03, 0.14, LANTERN, 'timber');
      strip(out, T, [0, y + 0.55], [0.42, y], 0.03, 0.14, LANTERN, 'timber');
    }
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + Math.PI / 8 + (i * Math.PI) / 4;
      const [x, z] = [c[0] + 0.72 * Math.cos(a), c[1] + 0.72 * Math.sin(a)];
      lathe(out, 'timber', [x, z], [[hi + 0.3, 0.3, 0.3], [hi + 1.1, 0.24, 0.24]], 4, LANTERN_PALE, { rotation: a + Math.PI / 4 });
    }
  }
}

// ---------------------------------------------------------------------------------- choir

function choir(out, detail) {
  const u0 = 10.5,
    u1 = 59.4,
    n = 9,
    w = (59.4 - 12.6) / n;
  vessel(out, NAVE, u0, u1, 6.6, [13, 12.8], detail, { eave: 23.8, ridge: 31.6 });
  for (const s of [-1, 1]) {
    const a = s < 0 ? 13 : 12.8,
      wall = NAVE.side(s, a),
      high = NAVE.side(s, 6.6);
    if (detail === 0) continue;
    walls(out, NAVE, s, a, 12.6, u1, detail);
    eaves(out, NAVE, s, 6.6, u0, u1, detail);
    for (let i = 0; i <= n; i++) {
      const u = s * (12.6 + w * i);
      if (i < n) {
        const c = u + (s * w) / 2;
        win(out, wall, c, 3.6, 1.35, 6.4, detail, { rise: 1.9, lights: 3, fine: false });
        win(out, wall, c, 11, 1.5, 13.4, detail, { rise: 1.9, lights: 3, fine: false });
        if (i < 3) win(out, high, c, 19.8, 1.7, 21.6, detail, { rise: 2.2, lights: 4, fine: false });
        else for (const e of detail > 1 ? [-1.1, 0, 1.1] : [0]) win(out, high, c + e, 19.9, detail > 1 ? 0.38 : 0.9, e ? 21.4 : 22.2, detail, { rise: 0.75, frame: 0.18, fine: false });
      }
      if (i === 0 || i === n) continue;
      if (detail > 0) buttress(out, wall, u, 1.2, [[2, 9.4], [1.5, 15.4]], BASE, detail);
      fbox(out, 'stone', wall, u - 0.55, u + 0.55, 15, 18.6, -1.4, 0.9, STONE);
      flyer(out, high, u, 0, 6.4, 23.4, 18.2, 0.3, detail);
      const [x, , z] = wall.P(u, 0, -0.1);
      cone(out, [x, z], detail === 1 ? 0.8 : 0.62, 18.4, 25, detail, { sides: 4, crockets: 2 });
    }
  }
  // The east front: lancets 3, 5 and 3 between stepped turrets, under the gable.
  const E = NAVE.end(1, u1);
  if (detail === 0) {
    win(out, E, 0, 4, 3.6, 12, 0, { rise: 3 });
    win(out, E, 0, 17.6, 3.6, 20.5, 0, { rise: 3 });
  } else {
    for (const u of [-2.6, 0, 2.6]) win(out, E, u, 4.4, 0.92, u ? 13 : 14, detail, { rise: 1.6, frame: 0.34, base: 0.02 });
    for (const [u, y] of [[-3.7, 19.4], [-1.9, 20.6], [0, 21.4], [1.9, 20.6], [3.7, 19.4]]) win(out, E, u, 17.6, 0.62, y, detail, { rise: 1.1, frame: 0.3, base: 0.02 });
    for (const u of [-1.6, 0, 1.6]) win(out, E, u, 25, 0.55, u ? 26.4 : 27.6, detail, { rise: 0.9, frame: 0.26, base: 0.32 });
    for (const y of [1.6, 3.6, 16.4, 24.3]) course(out, E, -6.6, 6.6, y, detail, 0.35, 0.36);
    for (const e of [-1, 1]) {
      win(out, E, e * 9.9, 3.6, 1.35, 6.6, detail, { rise: 1.9, lights: 4, fine: false });
      for (const k of [-0.75, 0.75]) win(out, E, e * 9.9 + k, 11.6, 0.5, 13.6, detail, { rise: 0.9, frame: 0.2, fine: false });
      course(out, E, e < 0 ? -12.6 : 7, e < 0 ? -7 : 12.6, 9.6, detail);
    }
  }
  gable(out, E, 6.6, 23.8, 33, 0.32, detail, { cross: 1.6 });
  if (detail > 1) ringOf(out, E, 0, 30.6, 0.6, 0.4, 8, 0.24);
  for (const e of [-1, 1]) {
    // Inner turrets, niche upon niche, and the outer ones with their stone spires.
    for (const [d, W, y] of detail === 0 ? [[1.4, 2, 28]] : [[1.9, 2.3, 16.2], [1.5, 2.1, 24], [1.2, 1.9, 29]])
      fbox(out, 'stone', E, e * 6.3 - W / 2, e * 6.3 + W / 2, BASE, y, -1.2, d, STONE);
    const [x, , z] = E.P(e * 6.3, 0, 0);
    cone(out, [x, z], 1.05, 28.9, e < 0 ? 35.6 : 31.5, detail, { crockets: e < 0 ? 4 : 0 });
    if (detail > 1)
      for (const [y, d] of [[18.4, 1.5], [21, 1.5], [25.4, 1.2]]) {
        flat(out, 'trim', E, e * 6.3 - 0.55, e * 6.3 + 0.55, y, y + 1.6, d + 0.06, SHADE);
        fbox(out, 'trim', E, e * 6.3 - 1, e * 6.3 + 1, y + 1.9, y + 2.2, d - 0.1, d + 0.45, PALE, { bottom: true });
      }
    const o = e * 12.4;
    fbox(out, 'stone', E, o - 1.3, o + 1.3, BASE, 17.2, -1.8, 1.2, STONE);
    const [X, , Z] = E.P(o, 0, -0.3);
    lathe(out, 'stone', [X, Z], [[17, 1.4, 1.4], [18.6, 1.3, 1.3]], detail < 2 ? 4 : 8, STONE, { rotation: Math.PI / 4 });
    lathe(out, 'trim', [X, Z], [[18.5, 1.45, 1.45], [26.6, 0.08, 0.08]], detail < 2 ? 4 : 8, PALE, { rotation: Math.PI / (detail < 2 ? 4 : 8) });
  }
}

// ---------------------------------------------------------------------------------- Lady Chapel

function ladyChapel(out, detail) {
  const A = axis([0, -35.2], [1, 0]),
    u0 = 11.6,
    u1 = 44.8,
    half = 7.2,
    eave = 17.8,
    ridge = 22.4;
  prism(out, A, u0, u1, [[-half, BASE], [half, BASE], [half, eave], [0, ridge], [-half, eave]], STONE, { roofs: [2, 3] });
  for (const s of [-1, 1]) seams(out, A, u0, u1, [s * half, eave], [0, ridge], detail);
  const n = 5,
    w = (u1 - u0) / n;
  for (const s of [-1, 1]) {
    const F = A.side(s, half);
    if (detail === 0) continue;
    const [a, b] = s > 0 ? [u0, u1] : [-u1, -u0];
    parapet(out, F, a, b, eave - 0.5, eave + 1.3, detail, { d: 0.4, step: 0.9 });
    course(out, F, a, b, 3.4, detail);
    for (let i = 0; i <= n; i++) {
      const u = s * (u0 + w * i);
      if (i < n) win(out, F, u + (s * w) / 2, 4.4, 2.3, 10.6, detail, { rise: 3.2, lights: 4, base: 0.02 });
      if (i === 0 || i === n) continue;
      buttress(out, F, u, 1.3, [[2.2, 9], [1.7, 15]], BASE, detail);
      const [x, , z] = F.P(u, 0, 0.9);
      cone(out, [x, z], 0.65, 15.8, 23, detail, { sides: 4, crockets: 2 });
    }
  }
  for (const e of [-1, 1]) {
    const F = A.end(e, e < 0 ? u0 : u1);
    win(out, F, 0, 4.8, e > 0 ? 4 : 3.6, e > 0 ? 10.4 : 11, detail, { rise: e > 0 ? 5.6 : 4.6, lights: e > 0 ? 7 : 8, transoms: e > 0 ? 0 : 1, base: 0.02, frame: 0.4 });
    gable(out, F, half, eave, ridge + 1.8, 0.3, detail, { cross: 1.4 });
    if (detail > 1) arcade(out, F, -half + 1, half - 1, 1, 3.4, 12, detail);
    for (const k of [-1, 1]) {
      const [x, , z] = F.P(k * (half + 0.1), 0, -0.1);
      if (detail > 0) {
        fbox(out, 'stone', F, k * half - 1.25, k * half + 1.25, BASE, 15.6, -1.4, 1.5, STONE);
        fbox(out, 'stone', F, k * half - 1, k * half + 1, 15.6, 19, -1.2, 1, STONE);
      }
      cone(out, [x, z], 0.95, detail ? 18.9 : 15, 27, detail, { crockets: 4 });
    }
  }
  // The low passages between chapel, transept and choir.
  if (detail > 0) {
    abox(out, 'stone', [11.7, BASE, -28.4], [18, 5.2, -12.6], STONE, { bottom: false });
    abox(out, 'lead', [11.6, 5.1, -28.2], [18.3, 5.5, -12.9], ROOF);
    abox(out, 'stone', [18, BASE, -28.4], [31.8, 3.4, -24], STONE, { bottom: false });
    abox(out, 'lead', [18, 3.35, -28.2], [32, 3.7, -23.8], ROOF);
  }
}

/** The surviving north walk of the cloister against the south aisle. */
function cloister(out, detail) {
  if (detail === 0) return;
  prism(out, NAVE, -53.4, -12.2, [[12.5, BASE], [17, BASE], [17, 3.6], [12.5, 5]], STONE, { roofs: [2] });
  const F = NAVE.side(1, 17);
  if (detail > 1) for (let i = 0; i < 8; i++) win(out, F, -50.6 + i * 5.1, 1, 1.5, 2, detail, { rise: 1, lights: 4, tracery: false, fine: false });
}

function build(out, detail) {
  porch(out, detail);
  westTower(out, detail);
  southwestTransept(out, detail);
  northwestStub(out, detail);
  nave(out, detail);
  transepts(out, detail);
  octagon(out, detail);
  lantern(out, detail);
  choir(out, detail);
  ladyChapel(out, detail);
  cloister(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['stone', 'lead', 'timber', 'trim', 'glass', 'door'];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
