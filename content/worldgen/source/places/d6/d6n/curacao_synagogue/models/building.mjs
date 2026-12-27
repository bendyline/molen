/**
 * Mikvé Israel-Emanuel Synagogue, Punda, Willemstad, Curaçao (1730-1732): the "Snoa", the oldest synagogue in continuous use
 * in the Americas. A tall block of yellow plaster with white pilasters under three parallel tiled roofs; both ends close in
 * one wall with three curling gables. It stands in a walled court: a low yellow wall with arched gates along the two streets,
 * a passage behind it, a stair to the gallery door, and at the back the court with the main portal.
 *
 * Frame (footprint.json, heading 46.1 degrees): +Z faces Columbusstraat (the street gable), -X Hanchi di Snoa, Y = 0 the
 * street. Outline from OpenStreetMap; the sizes inside it are solved from two photographs. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  paint: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const YELLOW = rgb('e2c878'),
  PALE = rgb('ece7da'),
  TILE = rgb('a9583f'),
  PAVE = rgb('c6bda9'),
  SHUTTER = rgb('4a2b27'),
  LOUVRE = rgb('5f3a34'),
  SKYLIGHT = rgb('6f8296'),
  GREEN = rgb('2f5f66'),
  WOOD = rgb('3b2c24'),
  SHADE = rgb('26211d');

const X0 = -6.05; // the wall over the passage along Hanchi di Snoa
const X1 = 8.95;
const Z1 = 11; // the street gable
const Z0 = -9.8; // the gable with the portal
const W = X1 - X0;
const EAVE = 10.2;
const SHOULDER = 11.15;

// ------------------------------------------------------------------------------------ vocabulary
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

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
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

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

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

/** The gables' outline from the left shoulder to the middle, as [across, height]; the other half mirrors it. */
const HALF = [[0, SHOULDER], [0.95, SHOULDER], [1.35, 11.5], [1.65, 12.05], [1.75, 12.55], [1.95, 12.6], [2.15, 13.05], [2.5, 13.32], [2.8, 13.38], [3.15, 13.3], [3.5, 13], [3.68, 12.6], [3.9, 12.55], [4.35, 12.35], [5, 12.3], [5.6, 12.45], [6.05, 12.8], [6.2, 13.2], [6.42, 13.25], [6.7, 13.7], [7.1, 13.95], [W / 2, 14.02]];
const outline = (detail) => {
  const half = HALF.filter((_, i) => detail > 1 || [0, 2, 4, 8, 11, 14, 17, 21].includes(i));
  return [...half, ...half.slice(0, -1).reverse().map(([u, y]) => [W - u, y])];
};

/** An arched window with white surround, hood and sill and a pair of louvred shutters under a fanlight. */
function window(out, F, u, low, top, half, detail) {
  const o = arch({ u, half, low, spring: top - half, round: true }, [1, 2, 3, 6][detail]);
  pane(out, 'glass', F, o, 0.04, SHUTTER);
  if (detail < 2) return;
  const w = arch({ u, half: half + 0.16, low, spring: top - half, round: true }, [1, 2, 3, 6][detail]);
  band(out, 'trim', F, o, w, 0.1, PALE);
  course(out, F, u - half - 0.3, u + half + 0.3, low - 0.2, low, 0.24, PALE);
  // The hood: a half ring standing out over the head on two little blocks.
  const n = detail === 3 ? 8 : 4;
  const ringAt = (r) => roundArch(r, n).map(([a, y]) => [u + a, top - half + y]);
  const a = ringAt(half + 0.2),
    b = ringAt(half + 0.42);
  band(out, 'trim', F, a, b, 0.26, PALE);
  reveal(out, 'trim', F, b, b, 0, 0.26, PALE);
  if (detail < 3) return;
  reveal(out, 'trim', F, a, a, 0.26, 0, PALE);
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (half + 0.31) - 0.16, u + s * (half + 0.31) + 0.16, top - half - 0.22, top - half, 0, 0.32, PALE, { bottom: true });
  const fanlight = arch({ u, half: half - 0.05, low: top - half + 0.05, spring: top - half + 0.05, round: true }, 6);
  pane(out, 'glass', F, fanlight, 0.06, SKYLIGHT);
  for (const q of [0.55, 1.05, 1.57, 2.09, 2.59]) strip(out, 'trim', F, [u, top - half + 0.05], [u + (half - 0.03) * Math.cos(q), top - half + 0.05 + (half - 0.1) * Math.sin(q)], 0.08, 0.04, PALE);
  flat(out, 'trim', F, u - half, u + half, top - half - 0.02, top - half + 0.06, 0.09, PALE);
  for (const s of [-1, 1]) flat(out, 'glass', F, u + s * half * 0.5 - half * 0.4, u + s * half * 0.5 + half * 0.4, low + 0.1, top - half - 0.1, 0.07, LOUVRE);
}

/** A pilaster with its widening cap and two bands. */
function pilaster(out, F, u0, u1, d, y, detail) {
  fbox(out, 'trim', F, u0, u1, -0.4, y - 0.85, -0.05, d, PALE);
  fbox(out, 'trim', F, u0 - 0.08, u1 + 0.08, y - 0.85, y, -0.05, d + 0.12, PALE, { bottom: true });
  if (detail < 2) return;
  fbox(out, 'trim', F, u0 - 0.2, u1 + 0.2, y - 0.32, y + 0.02, -0.05, d + 0.26, PALE, { bottom: true });
  for (const b of [4.75, 7.7]) fbox(out, 'trim', F, u0 - 0.05, u1 + 0.05, b, b + 0.16, -0.05, d + 0.07, PALE, { bottom: true });
}

/** One end wall: the three curling gables, pilasters, and the rows of windows. */
function gables(out, F, portal, detail) {
  const p = outline(detail);
  const T = 0.7;
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, y] = p[i],
      [b, Y] = p[i + 1];
    quad4(out, 'paint', F.P(a, -0.4, 0), F.P(b, -0.4, 0), F.P(b, Y, 0), F.P(a, y, 0), YELLOW);
    quad4(out, 'paint', F.P(b, 9.6, -T), F.P(a, 9.6, -T), F.P(a, y, -T), F.P(b, Y, -T), YELLOW);
    // The white coping over the curves.
    quad4(out, 'trim', F.P(a, y, 0.16), F.P(b, Y, 0.16), F.P(b, Y, -T - 0.05), F.P(a, y, -T - 0.05), PALE);
    if (detail < 1) continue;
    quad4(out, 'trim', F.P(a, y - 0.32, 0.16), F.P(b, Y - 0.32, 0.16), F.P(b, Y, 0.16), F.P(a, y, 0.16), PALE);
    if (detail > 1) quad4(out, 'trim', F.P(a, y - 0.32, 0), F.P(b, Y - 0.32, 0), F.P(b, Y - 0.32, 0.16), F.P(a, y - 0.32, 0.16), PALE);
  }
  for (const u of [0, W]) quad4(out, 'paint', ...(u ? [F.P(u, 9.6, 0), F.P(u, 9.6, -T), F.P(u, SHOULDER, -T), F.P(u, SHOULDER, 0)] : [F.P(u, 9.6, -T), F.P(u, 9.6, 0), F.P(u, SHOULDER, 0), F.P(u, SHOULDER, -T)]), YELLOW);
  const step = (W - 0.7) / 3;
  if (detail > 0) for (let i = 0; i < 4; i++) pilaster(out, F, step * i, step * i + 0.7, 0.3, i % 3 ? 10.9 : SHOULDER + 0.03, detail);
  if (detail < 1) {
    for (const [u, w] of [[2.75, 2.2], [7.5, 3.4], [12.25, 2.2]]) for (const [y, Y] of [[5.1, 6.3]]) flat(out, 'glass', F, u - w / 2, u + w / 2, y, Y, 0.04, SHUTTER);
    return;
  }
  const row = portal ? [1.9, 3.75, 6.35, 8.65, 11.25, 13.1] : [1.9, 3.75, 5.95, 7.5, 9.05, 11.25, 13.1];
  for (const u of row) window(out, F, u, 4.9, 6.75, 0.43, detail);
  for (const u of [2.8, 7.5, 12.2]) {
    window(out, F, u, 7.75, 9.45, 0.43, detail);
    window(out, F, u, 10.45, 11.45, 0.36, detail);
  }
  if (detail < 2) return;
  for (const u of portal ? [1.9, 3.75, 11.25, 13.1] : row) window(out, F, u, 1.1, 2.95, 0.43, detail);
  if (!portal) return;
  // The portal: a round arch between half columns under a straight cornice, with green marble plates in the corners.
  const door = arch({ u: 7.5, half: 0.95, low: 0, spring: 2.05, round: true }, detail === 3 ? 8 : 4),
    rim = arch({ u: 7.5, half: 1.25, low: 0, spring: 2.05, round: true }, detail === 3 ? 8 : 4);
  fbox(out, 'trim', F, 5.6, 9.4, 3.45, 4.1, 0, 0.35, PALE, { bottom: true });
  fbox(out, 'trim', F, 5.4, 9.6, 4.1, 4.4, 0, 0.6, PALE, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'trim', F, 7.5 + s * 1.62 - 0.28, 7.5 + s * 1.62 + 0.28, 0, 3.45, 0, 0.42, PALE);
  flat(out, 'trim', F, 6.2, 8.8, 0, 3.45, 0.07, PALE);
  pane(out, 'glass', F, door, 0.1, SHADE);
  band(out, 'trim', F, door, rim, 0.22, PALE);
  reveal(out, 'trim', F, rim, rim, 0.07, 0.22, PALE);
  flat(out, 'glass', F, 6.45, 8.55, 3.55, 3.8, 0.38, GREEN);
  for (const s of [-1, 1]) {
    const q = [F.P(7.5 + s * 1.25, 3.38, 0.12), F.P(7.5 + s * 0.6, 3.38, 0.12), F.P(7.5 + s * 1.25, 2.6, 0.12)];
    tri(out, 'glass', ...(s > 0 ? [q[1], q[2], q[0]] : [q[0], q[2], q[1]]), GREEN);
  }
}

/** One long side: deep piers carrying a heavy cornice, two rows of windows between them. */
function side(out, F, L, passage, detail) {
  const deep = 0.7;
  const wall = { ...F, P: (u, y, d) => F.P(u, y, d - deep) };
  flat(out, 'paint', wall, 0, L, -0.4, EAVE - 1.2, 0, YELLOW);
  const bay = (L - 0.85) / 3;
  for (let i = 0; i < 4; i++) {
    fbox(out, 'trim', F, bay * i, bay * i + 0.85, -0.4, EAVE - 0.95, -deep, 0, PALE);
    if (detail > 1) fbox(out, 'trim', F, bay * i - 0.12, bay * i + 0.97, EAVE - 0.95, EAVE + 0.02, -deep, 0.42, PALE, { bottom: true });
  }
  if (detail < 2) fbox(out, 'trim', F, 0, L, EAVE - 1.25, EAVE, -deep, 0.2, PALE, { bottom: true });
  else {
    fbox(out, 'trim', F, 0, L, EAVE - 1.25, EAVE - 0.75, -deep, 0.02, PALE, { bottom: true });
    fbox(out, 'trim', F, 0, L, EAVE - 0.75, EAVE - 0.35, -deep, 0.14, PALE, { bottom: true });
    fbox(out, 'trim', F, 0, L, EAVE - 0.35, EAVE, -deep, 0.3, PALE, { bottom: true });
  }
  if (detail < 1) return flat(out, 'glass', wall, 1.4, L - 1.4, 5.2, 6.3, 0.04, SHUTTER);
  for (let i = 0; i < 3; i++) {
    const mid = bay * i + (bay + 0.85) / 2;
    for (const s of [-1.95, 0, 1.95]) {
      const door = passage && i === 0 && s === 0,
        none = passage && i === 0 && s < 0;
      if (door) {
        const o = arch({ u: mid, half: 0.5, low: 4.75, spring: 6.4, round: true }, [1, 2, 3, 6][detail]);
        pane(out, 'glass', wall, o, 0.05, WOOD);
        if (detail > 1) band(out, 'trim', wall, o, arch({ u: mid, half: 0.72, low: 4.75, spring: 6.4, round: true }, [1, 2, 3, 6][detail]), 0.12, PALE);
      } else if (!none) window(out, wall, mid + s, 4.9, 6.75, 0.43, detail);
      if (detail > 1) window(out, wall, mid + s, 1.1, 2.95, 0.43, detail);
    }
    if (detail > 2) for (const s of [-1.6, 0, 1.6]) fbox(out, 'trim', F, mid + s - 0.13, mid + s + 0.13, EAVE - 1.6, EAVE - 1.25, -deep, -0.15, PALE, { bottom: true });
  }
}

/** Three parallel tiled roofs, their valleys behind the dips of the gables. */
function roofs(out) {
  const lines = [[X0 - 0.1, EAVE - 0.02], [X0 + 2.8, 12.35], [X0 + 5, 11], [X0 + 7.5, 13], [X0 + 10, 11], [X0 + 12.2, 12.35], [X1 + 0.1, EAVE - 0.02]];
  for (let i = 0; i + 1 < lines.length; i++) {
    const [a, y] = lines[i],
      [b, Y] = lines[i + 1];
    quad4(out, 'tile', [a, y, Z1 - 0.65], [b, Y, Z1 - 0.65], [b, Y, Z0 + 0.65], [a, y, Z0 + 0.65], TILE);
  }
}

/** A stretch of the court's wall with its moulded white coping: outer face from a to b, seen from the street. */
function wallRun(out, a, b, Y, detail, { gates = [], strips = [], t = 0.5, slot = 'paint' } = {}) {
  const F = wallFace(a, b),
    L = F.length;
  fbox(out, slot, F, 0, L, -0.4, Y - 0.35, -t, 0, YELLOW);
  if (detail > 1) fbox(out, 'trim', F, -0.06, L + 0.06, Y - 0.62, Y - 0.3, -t - 0.06, 0.08, PALE, { bottom: true });
  fbox(out, 'trim', F, -0.14, L + 0.14, Y - 0.34, Y, -t - 0.14, 0.18, PALE, { bottom: true });
  if (detail < 1) return;
  for (const [u, half, top] of gates) {
    const o = arch({ u, half, low: 0, spring: top - half, round: true }, [1, 2, 4, 8][detail]);
    pane(out, 'glass', F, o, 0.05, WOOD);
    if (detail < 2) continue;
    band(out, 'trim', F, o, arch({ u, half: half + 0.24, low: 0, spring: top - half, round: true }, [1, 2, 4, 8][detail]), 0.1, PALE);
    if (detail > 2) for (const s of [-1, 1]) flat(out, 'glass', F, u + s * half * 0.48 - half * 0.36, u + s * half * 0.48 + half * 0.36, 0.2, top - half, 0.09, SHUTTER);
  }
  if (detail > 1) for (const u of strips) fbox(out, 'trim', F, u - 0.2, u + 0.2, 0, Y - 0.6, 0, 0.1, PALE);
}

/** The walls round the court, the passage's stair and gallery landing, the paving. */
function court(out, detail) {
  const O = 14.2,
    H = -9.15,
    E = 9.15,
    LOW = 3.2;
  if (detail > 0) abox(out, 'trim', [H + 0.3, -0.3, -O + 0.1], [E - 0.1, 0.05, O - 0.3], PAVE, { bottom: false });
  // Along Columbusstraat: three gates, the first at the end of the passage.
  wallRun(out, [H, O], [E, O], LOW, detail, { gates: [[1.55, 0.72, 2.45], [7.9, 0.72, 2.45], [13.6, 0.72, 2.45]], strips: [0.25, 2.8, 6.6, 9.2, 12.3, 14.9, 18] });
  // Along Hanchi di Snoa: low beside the synagogue, climbing with the stair, then lower again up to the street door.
  wallRun(out, [H, -3.7], [H, O - 0.02], LOW, detail);
  const S = wallFace([H, -6.4], [H, -3.7]),
    y = 5.35;
  for (const [d, flip] of [[0, false], [-0.5, true]]) {
    const q = [S.P(0, -0.4, d), S.P(S.length, -0.4, d), S.P(S.length, LOW - 0.1, d), S.P(0, y, d)];
    quad4(out, 'paint', ...(flip ? [q[1], q[0], q[3], q[2]] : q), YELLOW);
  }
  rake(out, 'trim', S, [0, y - 0.34], [S.length, LOW - 0.34], 0.36, -0.64, 0.18, PALE);
  wallRun(out, [H, -8.9], [H, -6.4], y, detail);
  wallRun(out, [H, -O], [H, -8.9], 4.2, detail, { gates: [[1.7, 0.62, 2.3]], strips: detail > 1 ? [0.8, 2.6] : [] });
  // The stair up to the women's gallery and its landing at the door.
  if (detail > 0) {
    const n = [0, 1, 5, 14][detail],
      z0 = 0.4,
      z1 = -5.2;
    for (let i = 0; i < n; i++) {
      const a = z0 + ((z1 - z0) * i) / n,
        b = z0 + ((z1 - z0) * (i + 1)) / n;
      abox(out, 'trim', [H + 0.55, 0, b], [H + 1.75, (4.75 * (i + 1)) / (n + (n > 1 ? 1 : 0.5)), a], PAVE, { bottom: false });
    }
    abox(out, 'paint', [H + 0.55, 0, -8.4], [X0 + 0.68, 4.75, z1], YELLOW, { bottom: false });
    if (detail > 1) for (const [lo, hi] of [[[H + 0.55, 4.75, -8.4], [X0 + 0.65, 5.7, -8.2]], [[H + 1.8, 4.75, z1 - 0.2], [X0 + 0.65, 5.7, z1]]]) abox(out, 'paint', lo, hi, YELLOW, { bottom: false });
  }
  // The arched wall that closes the back court towards the neighbour's passage.
  wallRun(out, [E, Z0 + 0.6], [E, -O], 4.4, detail, { gates: [[2.6, 1.25, 3.1]] });
}

const OVER = ['glass'],
  GROUND = [];
function build(out, detail) {
  gables(out, wallFace([X0, Z1], [X1, Z1]), false, detail);
  gables(out, wallFace([X1, Z0], [X0, Z0]), true, detail);
  side(out, wallFace([X0, Z0 + 0.02], [X0, Z1 - 0.02]), Z1 - Z0 - 0.04, true, detail);
  side(out, wallFace([X1, Z1 - 0.02], [X1, Z0 + 0.02]), Z1 - Z0 - 0.04, false, detail);
  roofs(out);
  court(out, detail);
}
const skyline = (out) => build(out, 0);

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: GROUND }), { over: OVER });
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

