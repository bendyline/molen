/**
 * Windsor Station (Gare Windsor), Montreal: the Romanesque Revival terminus and head office of the Canadian Pacific Railway, begun by Bruce
 * Price in 1887-89 on Avenue des Canadiens (then Osborne Street) and extended down Rue Peel until 1916. Gray limestone in rough courses, rows
 * of round arches, gabled dormers and copper caps; an arcade of four great arches on the north-west, a square belvedere and a tower of
 * fifteen storeys on Rue Peel, an eight-sided corner tower with the lower entrance on Rue Saint-Antoine, and the low concourse behind.
 *
 * Frame (footprint.json): the origin is the middle of the mapped station, +Z is Rue Peel (north-east), +X Avenue des Canadiens (north-west).
 * Y = 0 is the floor of the arcade, at the World's 31.0 m; heights are those of the lidar survey of 2023 over the real floor at 33.0 m. Rue
 * Peel falls 8 metres in the World (12 in fact) to Rue Saint-Antoine, so the lowest storey there is left out.
 */

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};
const STONE = rgb('aba293'),
  ROUGH = rgb('9f9688'),
  PALE = rgb('b5ad9e'),
  SHADE = rgb('8b8172'),
  BRICK = rgb('8a705d'),
  SLATE = rgb('757c86'),
  FLAT = rgb('8a8a86'),
  COPPER = rgb('7fb0a0'),
  GLASS = rgb('39424a'),
  SASH = rgb('8f8778'),
  DOOR = rgb('5b2c28'),
  STEEL = rgb('6c7073'),
  PANEL = rgb('a9b0b2');
const OVER = ['glass'];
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
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A cornice in two steps with blocks under it when seen from nearby. */
function cornice(out, F, a, b, y, Y, d, detail, { blocks = 1.1, color = PALE, slot = 'trim', ends = 0 } = {}) {
  const h = Y - y;
  if (detail < 2) return course(out, F, a - ends * d, b + ends * d, y + h * 0.3, Y, d * 0.8, color, slot);
  course(out, F, a - ends * d * 0.45, b + ends * d * 0.45, y, y + h * 0.4, d * 0.45, color, slot);
  course(out, F, a - ends * d, b + ends * d, y + h * 0.62, Y, d, color, slot);
  course(out, F, a - ends * d * 0.3, b + ends * d * 0.3, y + h * 0.38, y + h * 0.64, d * 0.3, color, slot);
  if (detail < 3 || !blocks) return;
  const n = Math.max(1, Math.round((b - a) / blocks));
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    fbox(out, slot, F, u - blocks * 0.2, u + blocks * 0.2, y + h * 0.4, y + h * 0.63, d * 0.28, d * 0.85, color, { bottom: true });
  }
}

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/** A balustrade: a solid band from afar; plinth, rail, piers and balusters from nearby. */
function balustrade(out, F, a, b, y, Y, d, detail, { pier = 5, color = PALE, slot = 'trim', step = 0.62, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, a, b, y, y + h * 0.2, d - thick, d, color);
  fbox(out, slot, F, a, b, Y - h * 0.18, Y, d - thick, d + 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pier));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 1.5));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.3);
    for (let k = 0; k < m; k++) {
      const c = u + 0.3 + (run * (k + 0.5)) / m;
      flat(out, slot, F, c - w, c + w, y + h * 0.18, Y - h * 0.16, d - thick * 0.3, color);
      quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), color);
      if (detail === 3) {
        quad4(out, slot, F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.7), color);
        quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.3), F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.3), color);
      }
    }
  }
}

/** A wall from P to Q in plan ([x, z]), seen with P on the left: its frame and its length. */
const run = (P, Q) => {
  const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  return { F: facade(P, [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l]), l };
};
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

/**
 * A wall with rows of openings from the ground up. A row is { us, half, low, top, round, mull: [upright bars, level bars], ring }: `us` are the
 * middles, a round row has a half-round head under `top`, `ring` draws the voussoirs. Close by the windows are let into the wall.
 */
function wall(out, F, u0, u1, y0, y1, rows, detail, { slot = 'stone', color = STONE, deep = 0.45, glass = GLASS } = {}) {
  const steps = [1, 1, 2, 4][detail];
  if (detail < 3) flat(out, slot, F, u0, u1, y0, y1, 0, color);
  let y = y0;
  for (const { us, half, low, top, round = false, mull = [1, 1], ring: voussoirs = false, fill = glass } of rows) {
    if (!us.length) continue;
    if (detail === 0) {
      const h = (top - low) * 0.22;
      if (us.length > 2) flat(out, 'glass', F, us[0] - half, us.at(-1) + half, low + h, top - h, 0.3, fill);
      continue;
    }
    if (detail === 1) {
      // Narrow openings close together run into one dark band.
      if (us.length > 7 && us[1] - us[0] < half * 3.4) for (let i = 0; i + 2 < us.length; i += 3) flat(out, 'glass', F, us[i] - half, us[i + 2] + half, low + 0.2, top - 0.3, 0.1, fill);
      else for (const u of us) flat(out, 'glass', F, u - half * 0.94, u + half * 0.94, low, top - (round ? half * 0.3 : 0), 0.1, fill);
      continue;
    }
    const shape = (u, k = 0) => (round ? arch({ u, half: half + k, low, spring: top - half, round }, steps) : [[u - half - k, low], [u - half - k, top + k], [u + half + k, top + k], [u + half + k, low]]);
    if (detail === 2) {
      for (const u of us) pane(out, 'glass', F, shape(u), 0.05, fill);
      continue;
    }
    flat(out, slot, F, u0, u1, y, low, 0, color);
    y = top;
    const edges = [u0, ...us.flatMap((u) => [u - half, u + half]), u1];
    for (let i = 0; i < edges.length; i += 2) if (edges[i + 1] - edges[i] > 1e-3) flat(out, slot, F, edges[i], edges[i + 1], low, top, 0, color);
    for (const u of us) {
      const s = shape(u);
      if (round) for (let i = 1; i + 2 < s.length; i++) {
        // The stone between the arch and the level of its crown; the pieces beside the crown are triangles.
        const [p, q] = [s[i], s[i + 1]];
        if (top - q[1] < 1e-3) tri(out, slot, F.P(...p, 0), F.P(...q, 0), F.P(p[0], top, 0), color);
        else if (top - p[1] < 1e-3) tri(out, slot, F.P(...p, 0), F.P(...q, 0), F.P(q[0], top, 0), color);
        else quad4(out, slot, F.P(...p, 0), F.P(...q, 0), F.P(q[0], top, 0), F.P(p[0], top, 0), color);
      }
      reveal(out, slot, F, s, s, 0, -deep, color);
      quad4(out, slot, F.P(u - half, low, 0), F.P(u + half, low, 0), F.P(u + half, low, -deep), F.P(u - half, low, -deep), color);
      pane(out, 'glass', F, s, -deep, fill);
      const t = half > 0.8 ? 0.09 : 0.05,
        d = -deep + 0.07;
      for (let i = 1; i <= mull[0]; i++) {
        const m = u - half + (2 * half * i) / (mull[0] + 1),
          rise = round ? Math.sqrt(Math.max(0, half * half - (m - u) * (m - u))) : 0;
        flat(out, 'trim', F, m - t, m + t, low, (round ? top - half : top) + rise * 0.96, d, SASH);
      }
      for (let i = 1; i <= mull[1]; i++) {
        const m = round && i === mull[1] ? top - half : low + ((round ? top - half - low : top - low) * i) / (mull[1] + (round ? 0 : 1));
        flat(out, 'trim', F, u - half, u + half, m - t, m + t, d + 0.02, SASH);
      }
      if (voussoirs) {
        const [a, b] = [shape(u).slice(1, -1), shape(u, 0.62).slice(1, -1)];
        band(out, slot, F, a, b, 0.08, ROUGH);
      }
    }
  }
  if (detail === 3) flat(out, slot, F, u0, u1, y, y1, 0, color);
}
/** Openings in groups of `k` round each middle. */
const groups = (us, k, step) => us.flatMap((u) => Array.from({ length: k }, (_, i) => u + (i - (k - 1) / 2) * step));

/** An eight-sided stone turret on a corner of a wall, with a copper cap. */
function turret(out, [x, z], r, y0, y1, Y, detail, { slits = 0 } = {}) {
  const n = detail < 2 ? 4 : 8,
    rotation = Math.PI / n;
  lathe(out, 'stone', [x, z], detail < 2 ? [[y0, r, r], [y1, r, r]] : [[y0 - r * 1.2, r * 0.25, r * 0.25], [y0, r, r], [y1, r, r]], n, STONE, { rotation, capBottom: false, capTop: false });
  if (detail > 1) lathe(out, 'trim', [x, z], [[y1 - 0.45, r * 1.12, r * 1.12], [y1, r * 1.12, r * 1.12]], n, PALE, { rotation, capBottom: true });
  lathe(out, 'copper', [x, z], [[y1, r * 1.2, r * 1.2], [Y, 0.02, 0.02]], n, COPPER, { rotation, capBottom: detail > 1 });
  if (detail === 3) {
    lathe(out, 'copper', [x, z], [[Y - 0.3, 0.14, 0.14], [Y + 0.15, 0.2, 0.2], [Y + 0.6, 0, 0]], 5, COPPER);
    if (slits) for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + rotation + Math.PI / 8,
        F = facade([x + r * 0.93 * Math.cos(a), z + r * 0.93 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      for (const y of [y1 - 2.2, y1 - 4.6].slice(0, slits)) flat(out, 'glass', F, -r * 0.16, r * 0.16, y, y + 1.5, 0.04, GLASS);
    }
  }
}
/** A stone gable over the eaves with two rows of small windows, a slate roof behind it that dies into the big one `back` metres in. */
function dormer(out, F, u, half, y0, yEave, top, back, detail, { rows = 1, slot = 'stone', color = STONE } = {}) {
  const k = [u - half, u + half];
  if (detail === 0) {
    tri(out, slot, F.P(k[0], y0, 0), F.P(k[1], y0, 0), F.P(u, top, 0), color);
    quad4(out, 'slate', F.P(k[1], y0, 0), F.P(k[1], y0, -back * 0.4), F.P(u, top, -back), F.P(u, top, 0), SLATE);
    return quad4(out, 'slate', F.P(k[0], y0, -back * 0.4), F.P(k[0], y0, 0), F.P(u, top, 0), F.P(u, top, -back), SLATE);
  }
  if (yEave > y0) {
    if (rows && detail > 1) {
      const h = (yEave - y0 - 0.5) / rows;
      wall(out, F, ...k, y0, yEave, Array.from({ length: rows }, (_, i) => ({ us: spread(k[0] + half * 0.2, k[1] - half * 0.2, 3), half: half * 0.19, low: y0 + 0.35 + h * i, top: y0 + 0.15 + h * (i + 1), mull: [0, 0] })), detail, { slot, color, deep: 0.3 });
    } else {
      flat(out, slot, F, ...k, y0, yEave, 0, color);
      flat(out, 'glass', F, k[0] + half * 0.3, k[1] - half * 0.3, y0 + 0.4, yEave - 0.2, 0.1, GLASS);
    }
    quad4(out, slot, F.P(k[1], y0, 0), F.P(k[1], y0, -back * 0.5), F.P(k[1], yEave, -back * 0.5), F.P(k[1], yEave, 0), color);
    quad4(out, slot, F.P(k[0], y0, -back * 0.5), F.P(k[0], y0, 0), F.P(k[0], yEave, 0), F.P(k[0], yEave, -back * 0.5), color);
  }
  tri(out, slot, F.P(k[0], yEave, 0), F.P(k[1], yEave, 0), F.P(u, top, 0), color);
  const s = 0.2;
  quad4(out, 'slate', F.P(k[1], yEave, -s), F.P(k[1], yEave, -back), F.P(u, top - 0.15, -back), F.P(u, top - 0.15, -s), SLATE);
  quad4(out, 'slate', F.P(k[0], yEave, -back), F.P(k[0], yEave, -s), F.P(u, top - 0.15, -s), F.P(u, top - 0.15, -back), SLATE);
  tri(out, 'slate', F.P(k[1], yEave, -back), F.P(k[0], yEave, -back), F.P(u, top - 0.15, -back), SLATE);
  if (detail < 2) return;
  // Copings of copper on the gable and stone knobs at its feet.
  for (const m of [-1, 1]) {
    rake(out, 'copper', F, [u + m * (half + 0.15), yEave - 0.12], [u, top], 0.28, -0.5, 0.14, COPPER);
    if (detail === 3) {
      const [x, , z] = F.P(u + m * (half + 0.1), 0, -0.1);
      abox(out, 'trim', [x - 0.32, yEave - 0.5, z - 0.32], [x + 0.32, yEave + 0.7, z + 0.32], PALE);
      lathe(out, 'copper', [x, z], [[yEave + 0.7, 0.36, 0.36], [yEave + 1.25, 0, 0]], 4, COPPER, { rotation: Math.PI / 4 });
    }
  }
}
/** Tall half-columns between the bays of a front, from y0 to a cap at y1. */
function shafts(out, F, us, y0, y1, detail) {
  if (detail < 3) return;
  for (const u of us) {
    rib(out, 'stone', F, u - 0.34, u + 0.34, y0, y1, 0, 0.2, PALE);
    rib(out, 'trim', F, u - 0.44, u + 0.44, y1, y1 + 0.35, 0, 0.32, PALE);
    flat(out, 'trim', F, u - 0.44, u + 0.44, y0, y0 + 0.4, 0.28, PALE);
  }
}
const eave = (out, F, a, b, y, detail, d = 0.6) => cornice(out, F, a, b, y - 0.85, y, d, detail, { blocks: detail === 3 ? 1.5 : 0, color: PALE, slot: 'trim' });
const strings = (out, F, a, b, ys, detail, d = 0.16) => { if (detail === 3) for (const y of ys) course(out, F, a, b, y, y + 0.28, d, PALE); };

// ---------------------------------------------------------------- plan
const FRONT = 48.35,
  A = [-79.35, 41.12],
  B = [-74.07, FRONT],
  SW = [-72.59, -4.9],
  SE = [-51.97, -2.44],
  FOOT = -12;
/** The rows of the two older fronts, for bays of width `w` round the middles `us`; `lift` raises them. */
const rowsOf = (us, w, { lift = 0, lower = 0 } = {}) => [
  ...(lower > 1 ? [{ us, half: w * 0.27, low: -7.6 + lift, top: -4.4 + lift, round: true, mull: [1, 1] }] : []),
  ...(lower > 0 ? [{ us, half: w * 0.25, low: -3 + lift, top: -0.6 + lift, mull: [1, 1] }] : []),
  { us, half: w * 0.27, low: 1.5 + lift, top: 4.7 + lift, mull: [1, 1] },
  { us, half: w * 0.27, low: 6.3 + lift, top: 9.2 + lift, mull: [1, 1] },
  { us, half: w * 0.31, low: 10.7 + lift, top: 14 + lift, round: true, mull: [2, 1], ring: true },
  { us: groups(us, w > 4.6 ? 3 : 2, w * (w > 4.6 ? 0.29 : 0.42)), half: w * (w > 4.6 ? 0.105 : 0.15), low: 15.6 + lift, top: 18 + lift, round: true, mull: [0, 0] },
];

/** The first building and its wing: the corner of Rue Peel, the front behind the arcade and the pavilion at its far end. */
function north(out, detail) {
  const E = 19.2;
  // Rue Peel, from the belvedere to the corner.
  const p = run([36.5, FRONT], [70.9, FRONT]);
  const bays = [spread(0, 9.8, 3), spread(12.2, 33, 3)];
  if (detail === 0) wall(out, p.F, 0, p.l, FOOT, E, rowsOf([4, 16, 30], 4), 0);
  else {
    const all = rowsOf(bays[0], 3.3, { lower: 1 }).map((r, i) => {
      const wide = rowsOf(bays[1], 6.9, { lower: 1 })[i];
      return { r, wide };
    });
    wall(out, p.F, 0, 11, FOOT, E, all.map((q) => q.r), detail);
    wall(out, p.F, 11, p.l, FOOT, E, all.map((q) => q.wide), detail);
  }
  shafts(out, p.F, [15.6 - 3.4 + 6.95, 12.2 + 13.9], 0.4, 12.2, detail);
  eave(out, p.F, 0, p.l, E, detail);
  strings(out, p.F, 0, p.l, [0, 14.9, 10], detail);
  dormer(out, p.F, 4.6, 2.5, E, E + 1.9, E + 4.1, 7, detail);
  dormer(out, p.F, 22.6, 3.9, E, E + 2, E + 4.5, 9, detail);
  // The end toward the avenue.
  const c = run([70.9, FRONT], [70.9, 26.4]);
  wall(out, c.F, 0, c.l, FOOT, E, rowsOf(spread(2.4, 20.6, 3), 6), detail);
  shafts(out, c.F, [8.5, 14.6], 0.4, 12.2, detail);
  eave(out, c.F, 0, c.l, E, detail);
  strings(out, c.F, 0, c.l, [0, 14.9, 10], detail);
  dormer(out, c.F, 11.3, 3.6, E, E + 2, E + 4.4, 9, detail);
  if (detail > 0) {
    const r = run([70.9, 26.4], [67.12, 26.4]);
    flat(out, 'stone', r.F, 0, r.l, -1.5, E, 0, STONE);
  }
  // The long front behind the arcade.
  const f = run([67.12, 26.4], [72.66, -26.66]);
  const eleven = spread(1, f.l - 1, 11);
  wall(out, f.F, 0, f.l, detail === 0 ? 4 : -1.5, E, detail === 0 ? rowsOf(eleven, 4.7).slice(2) : [{ us: eleven, half: 1.45, low: -1, top: 4.2, round: true, mull: [1, 1], fill: SHADE }, ...rowsOf(eleven, 4.7).slice(1)], detail);
  eave(out, f.F, 0, f.l, E, detail);
  strings(out, f.F, 0, f.l, [14.9, 10], detail);
  for (let i = 0; i < 5; i++) dormer(out, f.F, 7 + 9.55 * i, 2.5, E, E + 2, E + 3.9, 6, detail);
  // The pavilion at the far end: two slanting pieces to the avenue, the end wall and the brick side of the yard.
  const q = run([76.32, -26.11], [79.41, -48.42]),
    e = run([79.41, -48.42], [52.57, -51.48]),
    y = run([52.57, -51.48], [52.81, -2.6]);
  wall(out, q.F, 0, q.l, FOOT, E, detail === 0 ? rowsOf(spread(1, q.l - 1, 3), 6.6) : [{ us: [3.7, 18.8], half: 1.7, low: 1.2, top: 4.4 }, ...rowsOf(spread(1, q.l - 1, 3), 6.8).slice(1)].map((r, i) => (i ? r : { ...r, mull: [1, 1] })), detail);
  if (detail > 0) {
    // Its own round door.
    pane(out, 'glass', q.F, arch({ u: 11.25, half: 2.4, low: -1.5, spring: 1.9, round: true }, [1, 1, 3, 7][detail]), 0.12, DOOR);
    if (detail > 1) {
      const s = (k) => arch({ u: 11.25, half: 2.4 + k, low: -1.5, spring: 1.9, round: true }, detail === 3 ? 7 : 3);
      band(out, 'trim', q.F, s(0), s(1.2), 0.35, ROUGH);
      reveal(out, 'trim', q.F, s(1.2), s(1.2), 0, 0.35, ROUGH);
      reveal(out, 'trim', q.F, s(0), s(0), 0.35, 0.1, PALE);
    }
  }
  shafts(out, q.F, [7.9, 14.6], 0.4, 12.2, detail);
  // The end is of brown brick over a base of stone, as the side toward the yard.
  const ends = spread(1.5, e.l - 1.5, 5);
  wall(out, e.F, 0, e.l, FOOT, 4.6, [{ us: ends, half: 1.4, low: 0, top: 3.6, round: true, mull: [1, 1] }], detail, { color: ROUGH });
  wall(out, e.F, 0, e.l, 4.6, E, rowsOf(ends, 4.8).slice(1), detail, { slot: 'brick', color: BRICK });
  for (const w of [q, e]) {
    eave(out, w.F, 0, w.l, E, detail);
    strings(out, w.F, 0, w.l, [0, 14.9, 10], detail);
  }
  if (detail > 0) {
    // The corner between the pavilion and the front behind the arcade.
    const r = run([72.66, -26.66], [76.32, -26.11]);
    flat(out, 'stone', r.F, 0, r.l, -1.5, E, 0, STONE);
  }
  dormer(out, q.F, 11.2, 3.9, E, E + 2, E + 4.5, 10, detail);
  dormer(out, e.F, 11.4, 3.1, E, E + 2.1, E + 4.4, 8, detail, { slot: 'brick', color: BRICK });
  yard(out, y, 20.6, detail);
  tri(out, 'brick', [79.41, E, -48.42], [52.57, E, -51.48], [52.57, 20.6, -51.48], BRICK);
  const low = run([52.81, -2.6], [51.1, 25.9]);
  wall(out, low.F, 0, low.l, 4, 20.6, [{ us: spread(1, low.l - 1, 7), half: 1.2, low: 14, top: 16.8, round: true, mull: [1, 1] }, { us: spread(1, low.l - 1, 7), half: 1.3, low: 18.2, top: 20, mull: [2, 0] }], detail, { slot: 'brick', color: BRICK, deep: 0.25 });
  roofs(out, detail, E);
  for (const [x, z, s] of [[70.3, 47.8, 2], [47.6, 48.1, 0], [67.4, 26.2, 0], [76, -27.2, 0], [78.6, -47.8, 2]]) if (detail > 0 || s) turret(out, [x, z], s ? 1.7 : 1.05, s ? 12.5 : 14.5, s ? E + 2.4 : E + 0.8, s ? E + 5.2 : E + 3.4, detail, { slits: 2 });
}
/** The brick side of the wing toward the yard, on a base of stone. */
function yard(out, { F, l }, top, detail) {
  const us = spread(1, l - 1, 10);
  wall(out, F, 0, l, FOOT, 4.6, [{ us, half: 1.3, low: -0.6, top: 3.4, round: true, mull: [1, 1] }], detail, { color: ROUGH });
  wall(out, F, 0, l, 4.6, top, [
    { us, half: 1.4, low: 5.6, top: 8.2, mull: [1, 1] },
    { us, half: 1.5, low: 9.4, top: 12.6, round: true, mull: [1, 1] },
    { us: groups(us, 3, 1.35), half: 0.5, low: 14, top: 16.4, round: true, mull: [0, 0] },
    { us: us.slice(2), half: 1.7, low: 18.2, top: 20, mull: [2, 0] },
  ], detail, { slot: 'brick', color: BRICK, deep: 0.25 });
  if (detail > 1) course(out, F, 0, l, top - 0.4, top, 0.3, PALE);
}
function roofs(out, detail, E) {
  const X = 62.6,
    R = 23.2;
  const four = (...points) => fan(out, 'slate', points, SLATE);
  // The wing: a ridge along it, the outer slope to the slanting front, the inner one to the wall of the yard.
  four([X, R, -38], [X, R, 37], [67.12, E, 26.4], [72.66, E, -26.66]);
  tri(out, 'slate', [X, R, -38], [72.66, E, -26.66], [76.32, E, -26.11], SLATE);
  four([X, R, -38], [76.32, E, -26.11], [79.41, E, -48.42]);
  four([X, R, -38], [79.41, E, -48.42], [52.57, 20.6, -51.48]);
  four([X, R, 37], [X, R, -38], [52.57, 20.6, -51.48], [52.81, 20.6, -2.6]);
  four([X, R, 37], [52.81, 20.6, -2.6], [51.1, 20.6, 25.9]);
  // The corner of Rue Peel.
  four([36.5, 24.2, 37], [X, 24.2, 37], [70.9, E, FRONT], [36.5, E, FRONT]);
  tri(out, 'slate', [X, 24.2, 37], [70.9, E, 26.4], [70.9, E, FRONT], SLATE);
  four([X, 24.2, 37], [36.5, 24.2, 37], [36.5, 20.4, 25.9], [70.9, E, 26.4]);
  const w = run([51.1, 25.9], [36.5, 25.8]);
  wall(out, w.F, 0, w.l, 6, 20.5, [{ us: spread(0.6, w.l - 0.6, 3), half: 1.3, low: 14, top: 16.8, round: true }, { us: spread(0.6, w.l - 0.6, 3), half: 1.5, low: 18, top: 19.8, mull: [2, 0] }], detail, { slot: 'brick', color: BRICK, deep: 0.25 });
}

/** The arcade on the avenue: four great arches, three of them under gables, and a balustrade. */
function arcadeFront(out, detail) {
  const P = [[71.01, 26.4], [73.75, 20.12], [77.18, -19.61], [76.32, -26.11]],
    TOP = 5.4,
    steps = [2, 2, 4, 9][detail];
  const roof = [[67.12, 26.37], ...P, [72.66, -26.66]].map(([x, z]) => [x, TOP - 0.1, z]);
  fan(out, 'slate', roof, FLAT);
  if (detail > 1) fan(out, 'trim', [...roof].reverse().map(([x, , z]) => [x, TOP - 0.7, z]), PALE);
  const parts = [
    { ...run(P[0], P[1]), arches: [{ u: 3.55, half: 2.1, spring: 1.5 }], gables: [[3.55, 3.3, 2.1]] },
    { ...run(P[1], P[2]), arches: [{ u: 7.6, half: 5.2, spring: 0.7, rise: 3.5 }, { u: 20.9, half: 5.2, spring: 0.7, rise: 3.5 }, { u: 33.6, half: 4.4, spring: 0.9, rise: 3.2 }], gables: [[7.6, 6.4, 3.4], [20.9, 6.4, 3.4]] },
    { ...run(P[2], P[3]), arches: [{ u: 3.3, half: 1.9, spring: 1.6 }], gables: [] },
  ];
  for (const { F, l, arches, gables } of parts) {
    // The wall with its openings, as wide low arches where `rise` says so.
    const line = ({ u, half, spring, rise = half }, k = 0) => Array.from({ length: steps * 2 + 1 }, (_, i) => {
      const t = Math.PI * (1 - i / (steps * 2));
      return [u + (half + k) * Math.cos(t), spring + (rise + k) * Math.sin(t)];
    });
    let at = 0;
    for (const a of arches) {
      flat(out, 'stone', F, at, a.u - a.half, -2, TOP, 0, ROUGH);
      const p = line(a);
      for (let i = 0; i + 1 < p.length; i++) quad4(out, 'stone', F.P(...p[i], 0), F.P(...p[i + 1], 0), F.P(p[i + 1][0], TOP, 0), F.P(p[i][0], TOP, 0), ROUGH);
      const s = [[p[0][0], -2], ...p, [p.at(-1)[0], -2]];
      if (detail > 0) reveal(out, 'stone', F, s, s, 0, -1.5, STONE);
      if (detail > 1) band(out, 'trim', F, p, line(a, 0.75), 0.12, PALE);
      if (detail === 3) {
        reveal(out, 'trim', F, line(a, 0.75), line(a, 0.75), 0, 0.12, PALE);
        // Carved capitals where the arch springs, and buttresses at the foot.
        for (const m of [-1, 1]) {
          const c = a.u + m * (a.half + 0.45);
          fbox(out, 'trim', F, c - 0.62, c + 0.62, a.spring - 0.75, a.spring, -1.55, 0.24, PALE, { bottom: true });
        }
      }
      at = a.u + a.half;
    }
    flat(out, 'stone', F, at, l, -2, TOP, 0, ROUGH);
    if (detail > 1) flat(out, 'stone', { P: (u, y, d) => F.P(l - u, y, d) }, 0, l, TOP - 0.7, TOP + 0.05, -1.5, STONE);
    for (const [u, w, rise] of gables) {
      gable(out, F, u, w, TOP, rise, 0.1, ROUGH, 'stone', -0.9);
      if (detail > 1) for (const m of [-1, 1]) rake(out, 'trim', F, [u + m * (w + 0.1), TOP], [u, TOP + rise + 0.1], 0.36, -1, 0.34, PALE);
      if (detail === 3 && w > 5) {
        const [x, y, z] = F.P(u, TOP + rise * 0.46, 0.12);
        lathe(out, 'trim', [x, z], [[y - 0.6, 0.12, 0.12], [y - 0.1, 0.5, 0.5], [y + 0.5, 0.5, 0.5], [y + 0.8, 0, 0]], 6, SHADE);
      }
    }
    if (detail > 0 && (l > 20 || !gables.length)) {
      const from = gables.length ? 27.5 : 0;
      if (detail === 1) course(out, F, from, l, TOP, TOP + 1.1, 0.15, PALE);
      else balustrade(out, F, from, l, TOP, TOP + 1.15, 0.1, detail, { pier: 4.6, step: 0.7, thick: 0.4 });
    }
    if (detail === 3) course(out, F, 0, l, TOP - 0.3, TOP, 0.2, PALE);
  }
}

/** The long range of 1906 on Rue Peel between the two towers. */
function range(out, detail) {
  const E = 21.3,
    { F, l } = run([-33.5, FRONT], [24.8, FRONT]);
  const us = Array.from({ length: 10 }, (_, i) => 2.9 + 5.78 * i);
  wall(out, F, 0, l, FOOT, E, detail === 0 ? [{ us, half: 1.6, low: 2.4, top: 9.6 }, { us, half: 1.6, low: 10.6, top: 14 }, { us, half: 1.6, low: 15.3, top: 20.6 }] : [
    { us: us.slice(0, 4), half: 1.5, low: -6.5, top: -2.4, round: true, mull: [1, 1], fill: SHADE },
    { us: groups(us, 2, 2), half: 0.7, low: -1, top: 0.8, mull: [0, 0] },
    { us, half: 1.55, low: 2.4, top: 6, mull: [1, 2] },
    { us, half: 1.55, low: 7, top: 9.6, mull: [1, 1] },
    { us, half: 1.7, low: 10.6, top: 14, round: true, mull: [2, 1], ring: true },
    { us: groups(us, 3, 1.5), half: 0.52, low: 15.3, top: 17.7, round: true, mull: [0, 0] },
    { us: groups(us, 3, 1.5), half: 0.56, low: 18.6, top: 20.3, mull: [0, 0] },
  ], detail);
  shafts(out, F, us.map((u) => u + 2.89), 1.6, 13, detail);
  strings(out, F, 0, l, [1.4, 14.6, 18], detail);
  eave(out, F, 0, l, E, detail, 0.7);
  for (let i = 0; i < 5; i++) dormer(out, F, 5.8 + 11.5 * i, 2.7, E, E + 2.5, E + 4.9, 6, detail);
  // The plain pale side toward the yard, over the concourse: small round arches and a row of windows right under the roof.
  const y = run([36.5, 25.6], [-33.3, 25.6]);
  const uy = spread(0.8, y.l - 0.8, 14);
  wall(out, y.F, 0, y.l, 4, 24.7, [
    { us: uy, half: 1.4, low: 12.6, top: 15.4, mull: [1, 1] },
    { us: groups(uy, 3, 1.5), half: 0.55, low: 17.4, top: 19.6, round: true, mull: [0, 0] },
    { us: groups(uy, 2, 2.1), half: 0.85, low: 21.5, top: 23.5, mull: [1, 1] },
  ], detail, { slot: 'trim', color: ROUGH, deep: 0.25 });
  if (detail > 1) course(out, y.F, 0, y.l, 24.3, 24.72, 0.3, PALE);
  const P = (x) => [[x, E, FRONT], [x, 27.6, 38], [x, 24.7, 25.6]];
  const [a, b] = [P(-34), P(36.5)];
  quad4(out, 'slate', a[0], b[0], b[1], a[1], SLATE);
  quad4(out, 'slate', a[1], b[1], b[2], a[2], FLAT);
  fan(out, 'stone', [b[0], [36.5, 18, FRONT], [36.5, 18, 25.6], b[2], b[1]], STONE);
}

/** The square tower with the rounded corners between the old front and the long range. */
function belvedere(out, detail) {
  const [x0, z0, x1, z1] = [24.7, 38.2, 35.4, 48.75],
    top = 35.1;
  const C = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  C.forEach((p, i) => {
    const { F, l } = run(p, C[(i + 1) % 4]),
      m = l / 2,
      full = i === 0,
      low = full ? FOOT : 18;
    const rows = [
      ...(full ? [{ us: groups([m], 2, 3.4), half: 1.05, low: -1.2, top: 1.4 }, { us: groups([m], 2, 3.2), half: 1.1, low: 3, top: 7.4, round: true, mull: [1, 1] }, { us: [m], half: 1.5, low: 9, top: 12.6, mull: [2, 1] }, { us: [m], half: 1.45, low: 14.2, top: 18.6, round: true, mull: [2, 1], ring: true }] : []),
      ...(i % 2 ? [] : [{ us: [m], half: 0.6, low: 21, top: 22.4, mull: [0, 0] }]),
      { us: groups([m], 3, 1.7), half: 0.55, low: 24, top: 26.4, mull: [0, 0] },
      { us: groups([m], 3, 1.7), half: 0.55, low: 27.6, top: 30.4, round: true, mull: [0, 0] },
    ];
    wall(out, F, 0, l, low, detail === 0 ? top : 31.6, rows, detail);
    if (detail === 0) return;
    // The head: a band on corbels and a row of small arches under the parapet.
    flat(out, 'stone', F, 0, l, 31.6, top, 0.35, STONE);
    quad4(out, 'stone', F.P(l, 31.6, 0), F.P(0, 31.6, 0), F.P(0, 31.6, 0.35), F.P(l, 31.6, 0.35), SHADE);
    const small = spread(1.4, l - 1.4, detail === 1 ? 1 : 8);
    if (detail === 1) flat(out, 'glass', F, 1.6, l - 1.6, 32.9, 33.9, 0.42, GLASS);
    else for (const u of small) pane(out, 'glass', F, arch({ u, half: 0.32, low: 32.5, spring: 33.6, round: true }, detail === 3 ? 3 : 1), 0.4, SHADE);
    if (detail === 3) {
      for (const u of spread(0.4, l - 0.4, 14)) fbox(out, 'trim', F, u - 0.16, u + 0.16, 31, 31.6, 0, 0.3, PALE, { bottom: true });
      course(out, F, 0, l, 34.2, 34.5, 0.5, PALE);
    }
    if (detail > 1) course(out, F, 0, l, 22.9, 23.3, 0.18, PALE);
  });
  fan(out, 'slate', [...C].reverse().map(([x, z]) => [x, top - 1, z]), FLAT);
  if (detail > 1) for (let i = 0; i < 4; i++) {
    const { F, l } = run(C[(i + 1) % 4], C[i]);
    flat(out, 'stone', F, 0, l, top - 1, top, 0.1, STONE);
  }
  if (detail > 0) for (const [x, z] of C) {
    const n = detail === 1 ? 4 : 8;
    lathe(out, 'stone', [x, z], [[z > 40 ? FOOT : 18, 0.95, 0.95], [31, 0.95, 0.95], [31.6, 1.35, 1.35], [top + 0.25, 1.35, 1.35]], n, STONE, { rotation: Math.PI / n });
  }
  if (detail > 0) pole(out, [33, 46], 35, 40, detail);
}
function pole(out, [x, z], y0, y1, detail) {
  lathe(out, 'copper', [x, z], [[y0 - 1.5, 0.14, 0.14], [y1, 0.05, 0.05]], detail === 3 ? 6 : 3, STEEL);
}

/** The tower of fifteen storeys: flat stone walls, windows in pairs, two copper roofs with a dip between and eight small turrets. */
function greatTower(out, detail) {
  const [x0, z0, x1, z1] = [-56.5, 24.2, -33.4, FRONT + 0.25],
    top = 47.6;
  const C = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  C.forEach((p, i) => {
    const { F, l } = run(p, C[(i + 1) % 4]),
      side = i % 2 === 1,
      low = i === 0 ? FOOT : i === 2 ? 5 : 19;
    const six = side ? [0.115, 0.27, 0.73, 0.885].map((k) => k * l) : spread(1.4, l - 1.4, 3).flatMap((u) => [u - 1.75, u + 1.75]);
    const row = (a, b, round = false) => ({ us: six, half: round ? 0.95 : 0.9, low: a, top: b, round, mull: round ? [1, 1] : [0, 1] });
    const rows = [
      { us: spread(1.4, l - 1.4, 3), half: 1.6, low: -5.4, top: -1.4, round: true, mull: [1, 1], fill: SHADE },
      row(0.8, 3.4), row(5, 8.4, true), row(9.9, 12.3), row(13.6, 16), row(17.4, 20.4, true), row(21.8, 24), row(25.4, 27.8), row(29.2, 32, true), row(33.4, 35.2), row(36.9, 39.5), row(40.8, 43.9, true),
    ].filter((r) => r.low > low);
    if (detail === 0) wall(out, F, 0, l, low, top, [{ us: [l * 0.12, l * 0.3], half: 1.5, low: Math.max(low + 1, 2), top: 45 }, { us: [l * 0.7, l * 0.88], half: 1.5, low: Math.max(low + 1, 2), top: 45 }], 0);
    else wall(out, F, 0, l, low, top, rows, detail);
    if (side && detail > 0) {
      // The tall window of the middle bay, its panels of copper, and the balustrade in the dip of the roof.
      const k = arch({ u: l / 2, half: 1.7, low: 36.6, spring: 42.4, round: true }, [1, 1, 3, 6][detail]);
      pane(out, 'glass', F, k, 0.05, GLASS);
      if (detail > 1) {
        band(out, 'trim', F, k.slice(1, -1), arch({ u: l / 2, half: 2.3, low: 36.6, spring: 42.4, round: true }, detail === 3 ? 6 : 3).slice(1, -1), 0.12, PALE);
        flat(out, 'copper', F, l / 2 - 1.7, l / 2 + 1.7, 39.6, 41, 0.1, COPPER);
      }
      if (detail === 3) for (const m of [-1, 0, 1]) fbox(out, 'copper', F, l / 2 + m * 0.82 - 0.07, l / 2 + m * 0.82 + 0.07, 36.6, 43.2, 0, 0.16, COPPER);
      if (detail > 1) for (const y of [10, 14, 21.8, 25.8, 30, 33.4].filter((q) => q > low + 6)) flat(out, 'glass', F, l / 2 - 0.9, l / 2 + 0.9, y, y + 2.1, 0.05, GLASS);
    }
    strings(out, F, 0, l, [-0.4, 9, 20.9, 32.6, 35.9].filter((q) => q > low), detail, 0.2);
    if (detail === 3) shafts(out, F, side ? [l * 0.38, l * 0.62] : [l / 3, (2 * l) / 3], Math.max(low, 36), 44.2, detail);
    eave(out, F, 0, l, 46, detail, 0.45);
    if (detail > 1) course(out, F, 0, l, top - 0.3, top, 0.2, PALE);
  });
  // The tower stands a little before the walls beside it: the narrow returns at its corners.
  if (detail > 0) for (const F of [run([x1, z1], [x1, z1 - 0.6]).F, run([x0, z1 - 0.6], [x0, z1]).F]) flat(out, 'stone', F, 0, 0.6, FOOT, 19, 0, STONE);
  // Two hipped roofs of copper with a lower one between.
  const T = 47.5;
  for (const [a, b] of [[z0, 35], [37.4, z1]]) {
    const m = (a + b) / 2,
      [p, q] = [[-50.6, 54, m], [-39.4, 54, m]];
    quad4(out, 'copper', [x0, T, b], [x1, T, b], q, p, COPPER);
    quad4(out, 'copper', [x1, T, a], [x0, T, a], p, q, COPPER);
    tri(out, 'copper', [x1, T, b], [x1, T, a], q, COPPER);
    tri(out, 'copper', [x0, T, a], [x0, T, b], p, COPPER);
    if (detail > 0) for (const [F, u] of [[run([x1, z1], [x1, z0]).F, z1 - m], [run([x0, z0], [x0, z1]).F, m - z0]]) {
      // A low stone gable with one window at the foot of each end.
      const w = (b - a) / 2 - 0.9;
      flat(out, 'stone', F, u - w, u + w, top, top + 1.2, 0, STONE);
      tri(out, 'stone', F.P(u - w, top + 1.2, 0), F.P(u + w, top + 1.2, 0), F.P(u, top + 2.7, 0), STONE);
      if (detail > 1) for (const s of [-1, 1]) {
        quad4(out, 'copper', F.P(u + s * w, top + 1.2, 0), F.P(u, top + 2.7, 0), F.P(u, top + 2.7, -2.4), F.P(u + s * w, top + 1.2, -2.4), COPPER);
        if (detail === 3) rake(out, 'trim', F, [u + s * (w + 0.1), top + 1.1], [u, top + 2.8], 0.25, -0.3, 0.15, PALE);
      }
      if (detail > 1) flat(out, 'glass', F, u - 0.9, u + 0.9, top + 0.2, top + 1.3, 0.05, GLASS);
    }
  }
  quad4(out, 'copper', [-52.5, 50.2, 31], [-52.5, 50.2, 41], [-37.5, 50.2, 41], [-37.5, 50.2, 31], COPPER);
  for (const [x, X] of [[-52.5, x0], [-37.5, x1]]) quad4(out, 'copper', [X, T, 34.6], [X, T, 37.8], [x, 50.2, 41], [x, 50.2, 31], COPPER);
  if (detail > 1) for (const F of [run([x1, z1], [x1, z0]), run([x0, z0], [x0, z1])]) balustrade(out, F.F, F.l / 2 - 1.9, F.l / 2 + 1.9, top, top + 1.1, 0, detail, { pier: 4 });
  for (const x of [x0 + 0.25, x1 - 0.25]) for (const z of detail === 0 ? [z0, z1] : [z0 + 0.2, 34.4, 38, z1 - 0.2]) turret(out, [x, z], 1, 44.4, 48.8, 51.4, detail, { slits: 1 });
  if (detail > 0) pole(out, [-45.5, 36.2], 50, 61, detail);
}

/** The wing along Rue Saint-Antoine with its round corner over the lower entrance. */
function antoine(out, detail) {
  const E = 19.6;
  const w = run(SW, A),
    n = run([-79.35, 41.12], B),
    p = run(B, [-56.5, FRONT]),
    e = run([-52, 24.2], SE),
    s = run(SE, SW);
  const nine = spread(0.8, w.l - 3, 9);
  wall(out, w.F, 0, w.l, FOOT, E, rowsOf(nine, 4.75, { lower: 2 }), detail);
  shafts(out, w.F, nine.map((u) => u + 2.38), -3.6, 12.2, detail);
  wall(out, p.F, 0, p.l, FOOT, E, rowsOf(spread(2.6, p.l - 0.4, 3), 4.7, { lower: 2 }), detail);
  wall(out, s.F, 0, s.l, FOOT, E, rowsOf(spread(1, s.l - 1, 4), 4.7, { lower: 2 }), detail);
  wall(out, e.F, 0, e.l, FOOT, 20.8, [
    { us: spread(1, e.l - 1, 5), half: 1.4, low: 9.6, top: 12, mull: [1, 1] },
    { us: spread(1, e.l - 1, 5), half: 1.5, low: 13.4, top: 16.6, round: true, mull: [1, 1] },
    { us: spread(1, e.l - 1, 5), half: 2, low: 18.2, top: 20.2, mull: [3, 0] },
  ], detail, { slot: 'brick', color: BRICK, deep: 0.25 });
  for (const f of [w, p, s]) {
    eave(out, f.F, 0, f.l, E, detail);
    strings(out, f.F, 0, f.l, [-3.8, 0.4, 10, 14.9], detail);
  }
  for (const [z, half, rise] of [[4, 2.6, 3.6], [13.5, 2.6, 3.6], [28.5, 3.6, 4.8]]) dormer(out, w.F, (z + 4.9) * 1.0107, half, E, E + 2, E + rise, 6, detail);
  dormer(out, p.F, 11.6, 2.7, E, E + 2, E + 4.5, 6, detail);
  tri(out, 'stone', [SE[0], E, SE[1]], [SW[0], E, SW[1]], [SE[0], 20.8, SE[1]], STONE);
  // The roof: a ridge from end to end.
  const [a, b] = [[-64.6, 24.8, 1.5], [-66.2, 24.8, 38]];
  fan(out, 'slate', [[SW[0], E, SW[1]], [A[0], E, A[1]], b, a], SLATE);
  fan(out, 'slate', [[SE[0], 20.8, SE[1]], [SW[0], E, SW[1]], a], SLATE);
  fan(out, 'slate', [[-52, 20.8, 24.2], [SE[0], 20.8, SE[1]], a, b], SLATE);
  fan(out, 'slate', [[A[0], E, A[1]], [B[0], E, B[1]], b], SLATE);
  fan(out, 'slate', [[B[0], E, B[1]], [-52, E, FRONT], [-52, 20.8, 24.2], b], SLATE);
  // The corner: four storeys over the great door, then a round top under a copper cap.
  const m = n.l / 2;
  wall(out, n.F, 0, n.l, FOOT, 21.4, detail === 0 ? [{ us: [m], half: 2, low: 0, top: 18 }] : [
    { us: [m], half: 2.5, low: -9, top: -3.4, round: true, mull: [3, 1], ring: true, fill: DOOR },
    { us: [m], half: 1.8, low: 0, top: 2.5, mull: [2, 1] },
    { us: [m], half: 1.8, low: 4.2, top: 6.8, mull: [2, 1] },
    { us: [m], half: 1.8, low: 8.4, top: 11, mull: [2, 1] },
    { us: [m], half: 1.8, low: 12.6, top: 15, mull: [2, 1] },
    { us: [m], half: 1.8, low: 16.2, top: 19.4, round: true, mull: [3, 1], ring: true },
  ], detail);
  if (detail > 1) {
    fbox(out, 'stone', n.F, 1.2, n.l - 1.2, -2.6, -1.7, -0.1, 0.9, PALE, { bottom: true });
    balustrade(out, n.F, 1.2, n.l - 1.2, -1.7, -0.7, 0.9, detail, { pier: 6.6 });
    course(out, n.F, 0, n.l, 20.2, 20.6, 0.4, PALE);
    balustrade(out, n.F, 0.8, n.l - 0.8, 21.4, 22.4, 0.3, detail, { pier: 7 });
  }
  const at = [-71.2, 40.4],
    k = detail < 2 ? 6 : 12;
  lathe(out, 'stone', at, [[18, 5.7, 5.7], [24.4, 5.7, 5.7]], k, STONE);
  if (detail > 1) {
    lathe(out, 'trim', at, [[23.7, 5.9, 5.9], [24, 6.2, 6.2], [24.4, 6.2, 6.2]], k, PALE, { capBottom: true });
    for (let i = 0; i < 12; i++) {
      const t = (Math.PI * 2 * (i + 0.5)) / 12,
        r = 5.7 * Math.cos(Math.PI / 12),
        F = facade([at[0] + r * Math.cos(t), at[1] + r * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);
      flat(out, 'glass', F, -0.95, 0.95, 21.7, 23.1, 0.05, GLASS);
      if (detail === 3) flat(out, 'trim', F, -0.09, 0.09, 21.7, 23.1, 0.1, SASH);
    }
  }
  lathe(out, 'copper', at, [[24.4, 6.3, 6.3], [28.6, 0.1, 0.1]], k, COPPER, { capBottom: detail > 1 });
  if (detail > 0) pole(out, at, 28.2, 36, detail);
  for (const [q, h] of [[[-78.6, 40.9], 0], [[-74.6, 47.6], 0], [[-75.9, 37.6], 2.6], [[-68.2, 45.3], 2.6]]) if (detail > 0 || !h) turret(out, q, 1.35, h ? 21 : 15, 21.8 + h, 24.6 + h, detail, { slits: 2 });
  for (const q of [SW, [-56.9, FRONT]]) if (detail > 0) turret(out, q, 1.05, 14.6, E + 0.8, E + 3.4, detail, { slits: 2 });
}

/** The concourse of 1913: flat roofs round a long vault of glass, with a glazed wall to the yard. */
function concourse(out, detail) {
  const [x0, x1] = [-52, 52.8],
    z0 = -3,
    R = 6.6;
  const { F, l } = run([x1, z0], [x0, z0]);
  const n = 18,
    us = spread(1, l - 1, n);
  if (detail === 0) wall(out, F, 0, l, FOOT, R, [{ us, half: 2, low: 0.2, top: 5.2 }], 0);
  else if (detail < 3) wall(out, F, 0, l, FOOT, R, [{ us, half: 2.35, low: -0.6, top: 5.4 }], detail, { slot: 'trim', color: PANEL });
  else {
    wall(out, F, 0, l, FOOT, R, [{ us, half: 2.4, low: -0.6, top: 5.4, mull: [3, 2] }], 3, { slot: 'trim', color: PANEL, deep: 0.3 });
  }
  if (detail > 1) course(out, F, 0, l, R - 0.5, R + 0.25, 0.25, PALE);
  const [a, b] = [-49.5, 46];
  // Roofs before, beside and behind the vault.
  for (const [p, q, r, s] of [[x0, z0, x1, 8], [x0, 8, a, 26], [b, 8, x1, 26]]) quad4(out, 'slate', [p, R, s], [r, R, s], [r, R, q], [p, R, q], FLAT);
  quad4(out, 'slate', [a, 7.9, 26], [b, 7.9, 26], [b, 7.9, 24], [a, 7.9, 24], FLAT);
  // The vault: a low curve on short walls.
  const steps = [2, 2, 6, 8][detail],
    c = Array.from({ length: steps + 1 }, (_, i) => [8 + (16 * i) / steps, 7.9 + 3.3 * Math.sin((Math.PI * i) / steps)]);
  for (const [z, s] of [[8, -1], [24, 1]]) quad4(out, 'trim', [s < 0 ? b : a, R - 0.2, z], [s < 0 ? a : b, R - 0.2, z], [s < 0 ? a : b, 7.9, z], [s < 0 ? b : a, 7.9, z], PANEL);
  for (let i = 0; i < steps; i++) quad4(out, 'glass', [a, c[i + 1][1], c[i + 1][0]], [b, c[i + 1][1], c[i + 1][0]], [b, c[i][1], c[i][0]], [a, c[i][1], c[i][0]], PANEL);
  for (const [x, s] of [[a, -1], [b, 1]]) fan(out, 'trim', [[x, R - 0.2, 8], ...c.map(([z, y]) => [x, y, z]), [x, R - 0.2, 24]], PANEL);
  if (detail > 1) for (const x of spread(a, b, detail === 3 ? 24 : 12).concat(detail === 3 ? [a + 0.1, b - 0.1] : [])) for (let i = 0; i < steps; i++) {
    const [p, q] = [c[i], c[i + 1]];
    quad4(out, 'trim', [x - 0.12, q[1] + 0.07, q[0]], [x + 0.12, q[1] + 0.07, q[0]], [x + 0.12, p[1] + 0.07, p[0]], [x - 0.12, p[1] + 0.07, p[0]], STEEL);
  }
  if (detail === 3) for (const [x, z, w, h, t] of [[-15, 2.5, 7, 3.9, 5], [-41, 2.4, 3, 4.6, 3.4], [2, 2, 3.4, 1.7, 3], [41, 2, 3, 1.9, 5]]) abox(out, 'trim', [x - w / 2, R, z - t / 2], [x + w / 2, R + h, z + t / 2], PANEL, { bottom: false });
}

function build(out, detail) {
  north(out, detail);
  arcadeFront(out, detail);
  range(out, detail);
  belvedere(out, detail);
  greatTower(out, detail);
  antoine(out, detail);
  concourse(out, detail);
}

/** The whole station from kilometres away. */
function skyline(out) {
  build(out, 0);
}

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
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

