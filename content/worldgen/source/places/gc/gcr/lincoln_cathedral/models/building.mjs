/**
 * Lincoln Cathedral: the broad Norman and Gothic screen of the west front with its three deep
 * recesses and rows of blind arches between two spired stair turrets; two west towers and the great
 * crossing tower, each with lead needles on its corners and no spires since 1549 and 1807; the long
 * nave, two pairs of transepts with the Dean's Eye and the Bishop's Eye; St Hugh's choir and the Angel
 * Choir with its eight-light east window; the ten-sided chapter house under its lead cone, held by
 * detached flying buttresses; and the cloister under the Wren Library.
 *
 * Frame (footprint.json): the crossing tower stands at the origin, +X runs east along the nave and +Z
 * south, so the west front faces -X at x = -75.4. Plan and main heights are the mapped ones; storey
 * heights are read from the photographs in reference-observations.json, scaled between them.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, gableRoof, lathe, pointedArch, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const STONE = rgb('d0be98'),
  TRIM = rgb('dccdaa'),
  WARM = rgb('a8977a'),
  TOWER = rgb('c4b594'),
  DARK = rgb('5a4c36'),
  LEAD = rgb('9ba5ad'),
  NEEDLE = rgb('a7b0b6'),
  GLASS = rgb('343d48'),
  LOUVRE = rgb('3f3d3a');

const pick = (detail, ...values) => values[detail];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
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

/** The reveal between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** The outline filled in: glass, a door's darkness, a recess. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A flat band between two outlines, standing on a wall, with its outer edge up close. */
function band(out, slot, F, wide, o, d, color, edge) {
  for (let i = 0; i + 1 < o.length; i++) {
    quad4(out, slot, F.P(...wide[i], d), F.P(...o[i], d), F.P(...o[i + 1], d), F.P(...wide[i + 1], d), color);
    if (edge)
      quad4(out, slot, F.P(...wide[i], 0), F.P(...wide[i], d), F.P(...wide[i + 1], d), F.P(...wide[i + 1], 0), color);
  }
}

/** A bar lying on a wall, drawn as a moulding up close and as a strip from farther off. */
function bar(out, F, a, b, d, width, detail, color = TRIM) {
  if (detail === 3) {
    beam(out, 'trim', F.P(...a, d), F.P(...b, d), width, width, color);
    return;
  }
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, 'trim', F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** A flat ring on a wall. */
function ringOf(out, F, u, y, r, d, n, width, color = TRIM) {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, 'trim', at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A disc on a wall. */
const disc = (out, slot, F, u, y, r, d, n, color) =>
  fan(out, slot, Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d)), color);

/**
 * A window on a wall: a pane, and nearer by its frame, the mullions of `lights` lights with their
 * little arches, and `circles` of tracery [du, dy, r] over them (dy from the springing line).
 */
function light(out, F, u, low, half, spring, detail, { rise = half * 1.5, lights = 1, circles = [], round = false, glass = GLASS, frame = 0.26, transom, color = TRIM } = {}) {
  const steps = pick(detail, 1, 1, half < 0.7 ? 1 : 2, half > 1.5 ? 5 : half < 0.75 ? 2 : 3);
  const o = arch({ u, half, low, spring, rise, round }, steps);
  pane(out, 'glass', F, o, detail < 2 ? 0.12 : 0.05, glass);
  if (detail < 2) return;
  const plain = detail === 2 && half < 0.7;
  const wide = plain ? o : arch({ u, half: half + frame, low, spring, rise: rise + frame * 1.3, round }, steps);
  if (!plain) band(out, 'trim', F, wide, o, 0.22, color, detail === 3);
  if (detail === 3) fbox(out, 'trim', F, u - half - frame - 0.1, u + half + frame + 0.1, low - 0.3, low, 0, 0.32, color, { bottom: true });
  const w = Math.max(0.13, Math.min(0.22, half * 0.1));
  const step = (2 * half) / lights;
  const small = step * 0.62;
  for (let i = 1; i < lights; i++) {
    const x = u - half + step * i;
    const top = circles.length ? spring - small * 0.2 : spring + rise * (1 - Math.abs(x - u) / half) * 0.75;
    if (detail === 3) fbox(out, 'trim', F, x - w / 2, x + w / 2, low, top, 0.05, 0.18, color);
    else flat(out, 'trim', F, x - w / 2, x + w / 2, low, top, 0.14, color);
  }
  if (transom !== undefined) bar(out, F, [u - half, transom], [u + half, transom], 0.13, w * 1.2, detail, color);
  if (circles.length || (lights > 1 && detail === 3))
    for (let i = 0; i < lights; i++) {
      const x = u - half + step * (i + 0.5);
      const y = spring - small;
      bar(out, F, [x - step / 2, y], [x, y + small], 0.17, w, 2, color);
      bar(out, F, [x, y + small], [x + step / 2, y], 0.17, w, 2, color);
    }
  for (const [du, dy, r] of circles) ringOf(out, F, u + du, spring + dy, r, 0.17, detail === 3 ? 12 : 6, w * 1.2, color);
}

/**
 * A blind arcade of n arches between u0 and u1: carved into a panel standing on the wall up close,
 * darker recesses from farther off.
 */
function arcade(out, F, [u0, u1], [y0, y1], n, detail, { deep = 0.24, round = false, color = STONE, back = WARM, head = 0.36, glass = [], fill = 0.78 } = {}) {
  const step = (u1 - u0) / n,
    half = (step * fill) / 2;
  const rise = round ? half : half * 1.7;
  const spring = y1 - head * step * 0.3 - rise - 0.12;
  const steps = detail === 3 ? 2 : 1;
  if (detail === 3) {
    for (let i = 0; i < n; i++) {
      const u = u0 + step * (i + 0.5);
      const o = arch({ u, half, low: y0, spring, rise, round }, steps);
      pierced(out, 'trim', F, [u - step / 2, u + step / 2], [y0, y1], o, deep, color);
      reveal(out, 'trim', F, o, o, deep, 0.05, back);
      pane(out, glass.includes(i) ? 'glass' : 'stone', F, o, 0.06, glass.includes(i) ? GLASS : back);
    }
    const [p, q] = [
      [u0, y0, y1],
      [u1, y0, y1],
    ];
    quad4(out, 'trim', F.P(p[0], y0, 0), F.P(p[0], y0, deep), F.P(p[0], y1, deep), F.P(p[0], y1, 0), color);
    quad4(out, 'trim', F.P(q[0], y0, deep), F.P(q[0], y0, 0), F.P(q[0], y1, 0), F.P(q[0], y1, deep), color);
    quad4(out, 'trim', F.P(u0, y1, deep), F.P(u1, y1, deep), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
    quad4(out, 'trim', F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, deep), F.P(u0, y0, deep), color);
    return;
  }
  for (let i = 0; i < n; i++)
    pane(out, glass.includes(i) ? 'glass' : 'stone', F, arch({ u: u0 + step * (i + 0.5), half, low: y0, spring, rise, round }, 1), 0.12, glass.includes(i) ? GLASS : back);
}

/** A string course along a facade. */
const course = (out, F, a, b, y, detail, { h = 0.36, d = 0.32, color = TRIM } = {}) =>
  detail < 2 ? flat(out, 'trim', F, a, b, y - h / 2, y + h / 2, 0.14, color) : fbox(out, 'trim', F, a, b, y - h / 2, y + h / 2, 0, d, color, { bottom: true });

/** A buttress in stages [top height, depth], each set back with a sloping head, from `base` up. */
function buttress(out, F, u, width, stages, base, detail, color = STONE) {
  if (detail < 2) stages = [[stages.at(-1)[0], stages[0][1]]];
  const w = width / 2;
  let y = base;
  for (const [i, [Y, d]] of stages.entries()) {
    const next = stages[i + 1]?.[1] ?? 0;
    const slope = Math.min(1.5, Math.max(0.4, (d - next) * 1.4));
    const P = (s, h, e) => F.P(u + s * w, h, e);
    quad4(out, 'stone', P(-1, y, d), P(1, y, d), P(1, Y, d), P(-1, Y, d), color);
    quad4(out, 'stone', P(-1, y, 0), P(-1, y, d), P(-1, Y, d), P(-1, Y, 0), color);
    quad4(out, 'stone', P(1, y, d), P(1, y, 0), P(1, Y, 0), P(1, Y, d), color);
    quad4(out, 'trim', P(-1, Y, d), P(1, Y, d), P(1, Y + slope, next), P(-1, Y + slope, next), TRIM);
    tri(out, 'stone', P(-1, Y, next), P(-1, Y, d), P(-1, Y + slope, next), color);
    tri(out, 'stone', P(1, Y, d), P(1, Y, next), P(1, Y + slope, next), color);
    y = Y;
  }
}

/** A tapered finial on a square or octagonal shaft. */
function pinnacle(out, [x, z], r, y0, y1, top, sides, { slot = 'trim', color = TRIM, cap = color, tip = 0.08 } = {}) {
  const turn = Math.PI / sides;
  lathe(out, slot, [x, z], [[y0, r, r], [y1, r, r]], sides, color, { rotation: turn, capTop: false });
  lathe(out, slot, [x, z], [[y1, r, r], [y1 + 0.1, r * 1.22, r * 1.22], [top, tip, tip]], sides, cap, { rotation: turn });
}

/** A pinnacle that shrinks to a bare pyramid from afar. */
function cone(out, at, r, y, top, detail, sides = 8, options) {
  if (detail === 3) pinnacle(out, at, r * 0.82, y, y + (top - y) * 0.3, top, sides, options);
  else if (detail === 2) lathe(out, 'trim', at, [[y, r, r], [y + (top - y) * 0.32, r, r], [top, 0, 0]], 4, TRIM, { rotation: Math.PI / 4 });
  else lathe(out, 'trim', at, [[y, r, r], [top, 0, 0]], 4, TRIM, { rotation: Math.PI / 4 });
}

/** A parapet along a facade: a wall from afar, with merlons when `teeth` is given nearby. */
function parapet(out, F, a, b, y, Y, d, detail, { teeth = 0, color = TRIM, thick = 0.4 } = {}) {
  const top = teeth && detail === 3 ? Y - (Y - y) * 0.42 : Y;
  fbox(out, 'trim', F, a, b, y, top, d - thick, d, color, { bottom: true });
  if (!teeth || detail < 3) return;
  const n = Math.max(1, Math.round((b - a) / teeth));
  const step = (b - a) / n;
  for (let i = 0; i < n; i++) fbox(out, 'trim', F, a + step * (i + 0.2), a + step * (i + 0.8), top, Y, d - thick, d, color);
}

/** One flying buttress from a pier's head at u = pier, y = foot up to the wall at u = 0, y = high. */
function flyer(out, F, pier, foot, high, t, detail, { drop = 1.4, sag = 1.8 } = {}) {
  const n = pick(detail, 1, 1, 2, 5);
  const top = (k) => high + (foot - high) * k;
  const under = (k) => top(k) - drop - sag * k * k * k;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const p = [pier * a, pier * b];
    quad4(out, 'trim', F.P(p[0], under(a), t), F.P(p[1], under(b), t), F.P(p[1], top(b), t), F.P(p[0], top(a), t), STONE);
    quad4(out, 'trim', F.P(p[1], under(b), -t), F.P(p[0], under(a), -t), F.P(p[0], top(a), -t), F.P(p[1], top(b), -t), STONE);
    quad4(out, 'trim', F.P(p[0], under(a), -t), F.P(p[1], under(b), -t), F.P(p[1], under(b), t), F.P(p[0], under(a), t), WARM);
  }
  quad4(out, 'trim', F.P(0, top(0), t), F.P(pier, top(1), t), F.P(pier, top(1), -t), F.P(0, top(0), -t), TRIM);
}

/** Four facades of an upright box, u = 0 at each middle: -x, +x, +z, -z. */
const sides4 = (x0, x1, z0, z1) => [
  { ...facade([x0, (z0 + z1) / 2], [0, 1]), half: (z1 - z0) / 2 },
  { ...facade([x1, (z0 + z1) / 2], [0, -1]), half: (z1 - z0) / 2 },
  { ...facade([(x0 + x1) / 2, z1], [1, 0]), half: (x1 - x0) / 2 },
  { ...facade([(x0 + x1) / 2, z0], [-1, 0]), half: (x1 - x0) / 2 },
];

const block = (out, x0, z0, x1, z1, y, Y, color = STONE, slot = 'stone') =>
  abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });

/** A lead roof on a ridge from a to b with its gable ends in stone where asked. */
const roof = (out, a, b, width, eave, ridge, ends, over = 0.3) =>
  gableRoof(out, 'lead', a, b, width, eave, ridge, LEAD, { overhang: over, ends, endSlot: 'stone', endColor: STONE });

/** One slope: a lean-to roof between a low outer edge and a high inner one along x. */
function lean(out, x0, x1, zLow, yLow, zHigh, yHigh) {
  const p = [
    [x0, yLow, zLow],
    [x1, yLow, zLow],
    [x1, yHigh, zHigh],
    [x0, yHigh, zHigh],
  ];
  quad4(out, 'lead', ...(zLow > zHigh ? p : p.reverse()), LEAD);
}

/** The same along z. */
function leanZ(out, z0, z1, xLow, yLow, xHigh, yHigh) {
  const p = [
    [xLow, yLow, z0],
    [xLow, yLow, z1],
    [xHigh, yHigh, z1],
    [xHigh, yHigh, z0],
  ];
  quad4(out, 'lead', ...(xLow < xHigh ? p : p.reverse()), LEAD);
}

const BASE = -3.2;
const EAVE = 24,
  RIDGE = 37,
  AISLE = 13,
  LEAN = 17.2;
const WEST = -75.4;
const W = facade([WEST, 0], [0, 1]); // u is z, d runs out to the west
const MID = -0.4; // the middle of the west front

// ---------------------------------------------------------------------------------- west front

function recess(out, detail, { u, half, low, spring, rise, round, orders, depth, shrink, span, top }) {
  const steps = pick(detail, 1, 2, 3, 6);
  const at = (k) => arch({ u, half: half - shrink * k, low, spring, rise: rise && rise - shrink * k * 1.2, round }, steps);
  pierced(out, 'stone', W, span, [BASE, top], at(0), 0, STONE);
  const n = pick(detail, 1, 1, 2, orders);
  for (let i = 0; i < n; i++) {
    const [a, m, b] = [i / n, (i + 0.55) / n, (i + 1) / n].map(at);
    const [dA, dB] = [(-depth * i) / n, (-depth * (i + 1)) / n];
    if (detail < 2) reveal(out, 'trim', W, a, b, dA, dB, WARM);
    else {
      reveal(out, 'trim', W, a, m, dA, dA - 0.14, i % 2 ? STONE : TRIM);
      reveal(out, 'trim', W, m, b, dA - 0.14, dB, WARM);
    }
  }
}

function screen(out, detail) {
  const z0 = -22.6,
    z1 = 21.9;
  const back = facade([WEST + 3.1, 0], [0, 1]);
  // The wall behind the recesses, which is also the front of the body.
  block(out, WEST + 3.1, z0, -63.9, z1, BASE, 14.8);
  for (const s of [-1, 1]) {
    const range = (a, b) => (s < 0 ? [MID - b, MID - a] : [MID + a, MID + b]);
    const [a, b] = range(4.6, s < 0 ? 22.2 : 22.3);
    fbox(out, 'stone', W, a, b, 14.8, 26, -3.3, 0, STONE);
    const [g0, g1] = range(15.4, s < 0 ? 22.2 : 22.3);
    fbox(out, 'stone', W, g0, g1, BASE, 14.8, -3.2, 0, STONE);
    const [n0, n1] = range(11.6, 15.4);
    recess(out, detail, { u: MID + s * 8.7, half: 2.8, low: 0.2, spring: 10.9, round: true, orders: 4, depth: 3.12, shrink: 0.7, span: range(4.6, 11.6), top: 14.8 });
    recess(out, detail, { u: MID + s * 13.1, half: 1.25, low: 0.2, spring: 4.1, round: true, orders: 2, depth: 1.7, shrink: 0.25, span: [n0, n1], top: 14.8 });
    flat(out, 'stone', W, MID + s * 13.1 - 1.1, MID + s * 13.1 + 1.1, 0.2, 5.4, -1.68, WARM);
    // Window over door at the back of the side recess.
    light(out, back, MID + s * 8.7, 6.4, 1.6, 9, detail, { rise: 2.3, lights: 4 });
    light(out, back, MID + s * 8.7, 0.2, 1.15, 3, detail, { round: true, glass: DARK, frame: 0.5 });
    if (detail === 0) continue;
    // Rows of blind arches; the statues' brackets stand in the tall one.
    const [t0, t1] = range(4.9, 22);
    arcade(out, W, [t0, t1], [18.3, 24.4], detail === 1 ? 9 : 17, detail, { head: 0.2 });
    if (detail === 3)
      for (let i = 0; i < 17; i++) {
        const u = t0 + ((t1 - t0) * (i + 0.5)) / 17;
        fbox(out, 'trim', W, u - 0.2, u + 0.2, 20.7, 21.5, 0.06, 0.34, TRIM, { bottom: true });
      }
    const [i0, i1] = range(5, 15.2);
    if (detail > 1) {
      arcade(out, W, [i0, i1], [15.1, 17.4], detail === 2 ? 12 : 18, detail, { head: 0.2, deep: 0.2, glass: detail === 3 ? [3, 7, 11, 15] : [] });
      arcade(out, W, [g0 + 0.1, g1 - 0.1], [15, 17.5], 6, detail);
      arcade(out, W, [g0 + 0.1, g1 - 0.1], [11.8, 14.4], 6, detail);
      arcade(out, W, [g0 + 0.2, g1 - 0.2], [6, 7.6], 8, detail, { deep: 0.16 });
      arcade(out, W, [g0 + 0.2, g1 - 0.2], [0.4, 5], 3, detail, { deep: 0.3 });
    }
    course(out, W, a, b, 24.62, detail);
    course(out, W, a, b, 18, detail);
    course(out, W, range(4.6, 15.6)[0], range(4.6, 15.6)[1], 14.75, detail, { d: 0.55 });
    if (detail > 1) course(out, W, g0, g1, 11.5, detail);
    disc(out, 'glass', W, MID + s * 18.85, 9.5, 1.25, detail < 2 ? 0.12 : 0.05, pick(detail, 6, 8, 10, 20), GLASS);
    if (detail > 1) {
      ringOf(out, W, MID + s * 18.85, 9.5, 1.45, 0.24, detail === 3 ? 20 : 10, 0.42);
      course(out, W, a, b, 26, detail, { h: 0.3, d: 0.2 });
    }
    if (detail === 3)
      for (let i = 0; i < 24; i++) {
        const u = a + 0.3 + ((b - a - 0.6) * (i + 0.5)) / 24;
        tri(out, 'trim', W.P(u - 0.3, 24.95, 0.07), W.P(u + 0.3, 24.95, 0.07), W.P(u, 25.65, 0.07), WARM);
      }
  }
  // The great middle recess: portal, gallery of kings, west window and the round light over it.
  recess(out, detail, { u: MID, half: 4.05, low: 0.2, spring: 17.9, rise: 6.2, orders: 3, depth: 3.12, shrink: 0.75, span: [MID - 4.6, MID + 4.6], top: 24.75 });
  light(out, back, MID, 9, 2.6, 14.3, detail, { rise: 3.1, lights: 5, transom: 11.6 });
  disc(out, 'glass', back, MID, 20.5, 1.75, detail < 2 ? 0.12 : 0.05, pick(detail, 6, 8, 12, 20), GLASS);
  if (detail > 1) {
    ringOf(out, back, MID, 20.5, 1.95, 0.24, detail === 3 ? 20 : 12, 0.45);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      ringOf(out, back, MID + 0.86 * Math.cos(a), 20.5 + 0.86 * Math.sin(a), 0.72, 0.16, detail === 3 ? 10 : 6, 0.16);
    }
    fbox(out, 'trim', back, MID - 3.2, MID + 3.2, 6.7, 7.1, 0, 0.75, TRIM, { bottom: true });
    arcade(out, facade([WEST + 2.7, 0], [0, 1]), [MID - 3.2, MID + 3.2], [7.1, 8.9], 11, 3, { deep: 0.3, color: TRIM });
    fbox(out, 'trim', back, MID - 3.2, MID + 3.2, 7.1, 8.92, 0, 0.4, WARM);
  }
  light(out, back, MID, 0.2, 1.75, 3.4, detail, { round: true, glass: DARK, frame: detail === 3 ? 1.1 : 0.8, lights: detail === 3 ? 2 : 1 });
  // Gable over the middle, its lead roof running back between the towers.
  const G = facade([WEST + 0.05, MID], [0, 1]);
  const rake = [
    [-4.95, 24.75],
    [4.95, 24.75],
    [4.95, 27.2],
    [0, 36.3],
    [-4.95, 27.2],
  ];
  fan(out, 'stone', rake.map(([u, y]) => G.P(u, y, 0)), STONE);
  fan(out, 'stone', rake.slice().reverse().map(([u, y]) => G.P(u, y, -1.1)), STONE);
  for (let i = 1; i < 5; i++) {
    const [p, q] = [rake[i], rake[(i + 1) % 5]];
    quad4(out, 'trim', G.P(...p, 0), G.P(...p, -1.1), G.P(...q, -1.1), G.P(...q, 0), TRIM);
  }
  roof(out, [WEST + 1.1, MID], [-63.9, MID], 9.6, 26.4, 35.6, [false, false], 0);
  block(out, WEST + 3.1, MID - 4.8, -63.9, MID + 4.8, 14.8, 26.4);
  abox(out, 'stone', [WEST + 0.9, 24.72, MID - 4.8], [WEST + 3.2, 26.4, MID + 4.8], STONE, { bottom: true });
  if (detail > 0)
    for (const s of [-1, 1]) light(out, G, s * 1.75, 25.1, 0.48, 28.6, detail, { rise: 0.9 });
  if (detail > 1) {
    light(out, G, 0, 27.4, 0.95, 29.6, detail, { rise: 1.3, glass: WARM });
    light(out, G, 0, 32, 0.6, 32.8, detail, { rise: 0.9, glass: WARM });
    for (const s of [-1, 1]) {
      light(out, G, s * 3.05, 25.1, 0.42, 27.2, detail, { rise: 0.75, glass: WARM });
      light(out, G, s * 4.2, 25.1, 0.42, 26.2, detail, { rise: 0.7, glass: WARM });
      ringOf(out, G, s * 2, 31, 0.5, 0.12, 8, 0.22);
      bar(out, G, [s * 5, 27.1], [0, 36.4], 0.02, 0.36, detail);
    }
    course(out, G, -4.95, 4.95, 24.75, detail);
    course(out, G, -2.7, 2.7, 31.7, detail, { h: 0.22, d: 0.2 });
    beam(out, 'trim', G.P(0, 36, -0.5), G.P(0, 38, -0.5), 0.26, 0.26, TRIM);
    beam(out, 'trim', G.P(-0.6, 37.3, -0.5), G.P(0.6, 37.3, -0.5), 0.26, 0.26, TRIM);
  }
}

/** The spired stair turrets that end the screen. */
function screenTurret(out, x, z, detail) {
  const r = 2.35;
  const n = detail < 2 ? 6 : 8,
    turn = Math.PI / n;
  lathe(out, 'stone', [x, z], [[BASE, r, r], [24.7, r, r]], n, STONE, { rotation: turn, capTop: false });
  lathe(out, 'trim', [x, z], detail < 2 ? [[24.7, r, r], [29, r - 0.1, r - 0.1], [38.2, 0, 0]] : [[24.7, r + 0.18, r + 0.18], [25.1, r + 0.18, r + 0.18], [25.1, r - 0.25, r - 0.25], [28.6, r - 0.25, r - 0.25], [28.7, r + 0.05, r + 0.05], [29.2, r - 0.15, r - 0.15], [38.2, 0.2, 0.2]], n, STONE, { rotation: turn, capBottom: true });
  if (detail > 1) pinnacle(out, [x, z], 0.18, 38, 38.4, 39.3, 4);
  if (detail === 0) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    if (Math.cos(a) > 0.5) continue; // against the body
    const near = r * Math.cos(turn);
    const F = facade([x + near * Math.cos(a), z + near * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    const w = r * Math.sin(turn);
    if (detail === 1) {
      flat(out, 'stone', F, -w * 0.7, w * 0.7, 18.6, 24, 0.12, WARM);
      continue;
    }
    for (const [y, Y, k] of [
      [18.3, 24.4, 2],
      [15, 17.5, 2],
      [11.8, 14.4, 2],
      [0.6, 6.4, 1],
    ])
      arcade(out, F, [-w, w], [y, Y], detail === 3 ? k : 1, detail, { deep: 0.18 });
    for (const y of [11.5, 14.7, 18]) flat(out, 'trim', F, -w, w, y - 0.16, y + 0.16, 0.24, TRIM);
    if (detail === 3) {
      const C = facade([x + (near + 0.1) * Math.cos(a), z + (near + 0.1) * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      tri(out, 'trim', C.P(-w, 28.6, 0.1), C.P(w, 28.6, 0.1), C.P(0, 30.9, 0), TRIM);
      tri(out, 'trim', C.P(w, 28.6, -0.6), C.P(-w, 28.6, -0.6), C.P(0, 30.9, -0.05), TRIM);
      flat(out, 'glass', F, -0.12, 0.12, 26, 27, -0.17, GLASS);
    }
  }
}

/** The chapels that lengthen the screen north and south. */
function westChapel(out, s, detail) {
  const [z0, z1] = s < 0 ? [-22.6, -13.3] : [12.9, 22];
  const wall = s < 0 ? z0 : z1;
  block(out, -72.6, z0, -48, z1, BASE, 12.4);
  roof(out, [-72.6, (z0 + z1) / 2], [-48, (z0 + z1) / 2], z1 - z0, 12.4, 20, [false, true]);
  const F = facade([0, wall], [s, 0]);
  for (const x of detail < 2 ? [-60.7, -48.7] : [-66.6, -60.7, -54.6, -48.7]) buttress(out, F, x * s, 1.6, [[6.5, 1.7], [11.6, 1.2]], BASE, detail);
  if (detail === 0) return;
  for (const x of [-69.6, -63.6, -57.7, -51.7])
    for (const e of detail === 1 ? [0] : [-1, 1]) light(out, F, (x + e * 1.05) * s, 4, 0.62, 8.8, detail, { rise: 1.2 });
  parapet(out, F, Math.min(-72.6 * s, -48 * s), Math.max(-72.6 * s, -48 * s), 12.3, 13.2, 0.3, detail);
  const E = facade([-48, (z0 + z1) / 2], [0, -1]);
  buttress(out, E, s * 3.7, 1.5, [[6.5, 1.5], [11.6, 1]], BASE, detail);
}

// ---------------------------------------------------------------------------------- the towers

/** An octagonal corner shaft with rings, ending in a lead needle. */
function shaft(out, [x, z], r, y, Y, tip, rings, detail) {
  const n = pick(detail, 4, 4, 6, 8);
  const turn = Math.PI / n;
  lathe(out, 'stone', [x, z], [[y, r, r], [Y, r, r]], n, TOWER, { rotation: turn, capTop: false });
  const lead = detail < 2 ? [[Y, r * 1.2, r * 1.2], [tip, 0, 0]] : detail === 2 ? [[Y, r * 1.22, r * 1.22], [Y + 1.9, r * 0.86, r * 0.86], [tip, 0, 0]] : [[Y, r * 1.22, r * 1.22], [Y + 0.4, r * 1.22, r * 1.22], [Y + 1.9, r * 0.86, r * 0.86], [tip - 0.5, 0.12, 0.12], [tip - 0.4, 0.28, 0.28], [tip, 0.05, 0.05]];
  lathe(out, 'lead', [x, z], lead, n, NEEDLE, { rotation: turn, capBottom: true });
  if (detail === 3)
    for (let i = 0; i < 8; i++) {
      // The little lead gables round the foot of the needle.
      const a = (i / 8) * 2 * Math.PI,
        q = r * 1.16;
      const C = facade([x + q * Math.cos(a), z + q * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      tri(out, 'lead', C.P(-r * 0.4, Y + 0.35, 0.06), C.P(r * 0.4, Y + 0.35, 0.06), C.P(0, Y + 2.1, -0.1), NEEDLE);
    }
  if (detail > 1)
    for (const h of detail === 3 ? rings : rings.slice(0, 3)) lathe(out, 'trim', [x, z], detail === 3 ? [[h - 0.18, r, r], [h - 0.1, r * 1.12, r * 1.12], [h + 0.1, r * 1.12, r * 1.12], [h + 0.3, r, r]] : [[h - 0.25, r, r], [h, r * 1.14, r * 1.14], [h + 0.3, r, r]], n, TRIM, { rotation: turn, capTop: false });
}

function westTower(out, cz, detail) {
  const x0 = -72.5,
    x1 = -64,
    z0 = cz - 4.15,
    z1 = cz + 4.15;
  block(out, x0, z0, x1, z1, 14, 54.2, TOWER);
  block(out, x0 - 0.55, z0 - 0.55, x1 + 0.55, z1 + 0.55, 14, 36.4, TOWER);
  for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of [z0 + 0.2, z1 - 0.2]) shaft(out, [x, z], 1.42, 14, 55.4, 63.8, [36.4, 41.6, 45.9, 49.6, 53.4], detail);
  for (const F of sides4(x0, x1, z0, z1)) {
    const w = F.half - 1.2;
    for (const s of [-1, 1]) {
      const u = s * 1.4;
      light(out, F, u, 41.4, 0.98, 49.6, detail, { rise: 2, lights: 2, glass: LOUVRE, transom: 44.8, color: TOWER });
      if (detail > 1) {
        bar(out, F, [u - 1.35, 50.2], [u, 53.1], 0.2, 0.24, detail);
        bar(out, F, [u, 53.1], [u + 1.35, 50.2], 0.2, 0.24, detail);
      }
    }
    if (detail > 0) {
      parapet(out, F, -w, w, 54, 55.5, 0.3, detail, { teeth: 0.75 });
      quad4(out, 'trim', F.P(-w, 36.4, 0.6), F.P(w, 36.4, 0.6), F.P(w, 37.5, 0), F.P(-w, 37.5, 0), TOWER);
    }
    const L = facade([F.origin[0] + F.normal[0] * 0.55, F.origin[1] + F.normal[1] * 0.55], F.along);
    if (detail > 1) {
      arcade(out, F, [-w, w], [37.7, 41.1], 4, detail, { color: TOWER });
      course(out, F, -w, w, 53.5, detail);
      arcade(out, L, [-w, w], [34.5, 36.1], 7, detail, { round: true, color: TOWER });
      course(out, L, -w, w, 34.2, detail, { h: 0.26 });
      arcade(out, L, [-w, w], [31, 33.9], 5, detail, { round: true, color: TOWER, glass: [1, 3] });
      course(out, L, -w, w, 30.7, detail, { h: 0.26 });
    }
    if (detail > 0) arcade(out, L, [-w, w], [26.8, 30.4], 3, detail, { round: true, color: TOWER, glass: [0, 1, 2], deep: 0.34 });
  }
}

function crossingTower(out, detail) {
  const h = 7.45;
  block(out, -h, -h, h, h, 20, 71.4, TOWER);
  block(out, -h - 0.5, -h - 0.5, h + 0.5, h + 0.5, 20, 46.6, TOWER);
  for (const x of [-h + 0.15, h - 0.15]) for (const z of [-h + 0.15, h - 0.15]) shaft(out, [x, z], 1.3, 20, 71.8, 82.7, [36.8, 46.6, 58], detail);
  for (const F of sides4(-h, h, -h, h)) {
    const w = h - 1.15;
    for (const s of [-1, 1]) {
      const u = s * 3;
      // Each belfry window is a pair of tall louvred lights under one arch and a crocketed gable.
      if (detail < 2) light(out, F, u, 51.6, 1.6, 62.5, detail, { rise: 3, glass: LOUVRE });
      else {
        const steps = detail === 3 ? 5 : 3;
        const o = arch({ u, half: 1.85, low: 51.4, spring: 62.6, rise: 4 }, steps),
          i = arch({ u, half: 1.6, low: 51.4, spring: 62.6, rise: 3.5 }, steps);
        band(out, 'trim', F, o, i, 0.42, TRIM, true);
        for (const e of [-1, 1]) light(out, F, u + e * 0.8, 51.5, 0.62, 61.8, detail, { rise: 1.5, glass: LOUVRE, frame: 0.14, color: TOWER });
        ringOf(out, F, u, 64.2, 0.62, 0.2, detail === 3 ? 10 : 6, 0.2);
        bar(out, F, [u - 2.35, 63.6], [u, 70.4], 0.3, 0.34, detail);
        bar(out, F, [u, 70.4], [u + 2.35, 63.6], 0.3, 0.34, detail);
      }
    }
    if (detail > 1)
      for (const u of [-5.6, -0.22, 0.22, 5.6]) flat(out, 'trim', F, u - 0.14, u + 0.14, 51, 63.4, 0.18, TRIM);
    if (detail > 0) {
      parapet(out, F, -w, w, 71.2, 73, 0.3, detail, { teeth: 1.05 });
      quad4(out, 'trim', F.P(-w, 46.6, 0.55), F.P(w, 46.6, 0.55), F.P(w, 50.6, 0), F.P(-w, 50.6, 0), rgb('b39d62'));
    }
    const L = facade([F.origin[0] + F.normal[0] * 0.5, F.origin[1] + F.normal[1] * 0.5], F.along);
    if (detail > 0) arcade(out, L, [-w, w], [38, 45.6], detail === 1 ? 3 : 5, detail, { color: TOWER, deep: 0.34, head: 0.3 });
    if (detail > 1) {
      course(out, L, -w, w, 46.4, detail);
      course(out, L, -w, w, 37.4, detail);
      // A slit of light stands in the foot of each recess, 4 cm in front of the recess's own back.
      const slit = facade([L.origin[0] + L.normal[0] * 0.05, L.origin[1] + L.normal[1] * 0.05], L.along);
      for (const u of [-5.04, -2.52, 0, 2.52, 5.04]) if (detail === 3) light(out, slit, u, 38.6, 0.32, 41, 2, { rise: 0.6, frame: 0.14 });
      for (const s of [-1, 1]) arcade(out, L, s < 0 ? [-w, -2.6] : [2.6, w], [30.5, 36.9], 2, detail, { color: TOWER });
    }
  }
}

// ---------------------------------------------------------------------------------- the long vessels

/** Nave or choir between x0 and x1: aisles, lean-to roofs, clerestory, bay by bay on both sides. */
function vessel(out, edges, detail, { angel = false, from = edges[0], open = [], high = [edges[0], edges.at(-1)] } = {}) {
  const x0 = edges[0],
    x1 = edges.at(-1);
  for (const s of [-1, 1]) {
    const wall = s * 13.4,
      inner = s * 7.45;
    block(out, from, Math.min(wall, inner), x1, Math.max(wall, inner), BASE, AISLE);
    lean(out, from, x1, wall, AISLE, inner, LEAN);
    const F = facade([0, wall], [s, 0]),
      H = facade([0, inner], [s, 0]);
    const U = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    if (detail > 0) {
      parapet(out, F, ...U(from, x1), AISLE - 0.2, AISLE + 0.9, 0.3, detail);
      parapet(out, H, ...U(x0, x1), EAVE - 0.3, EAVE + 0.8, 0.35, detail);
      if (detail > 1) course(out, F, ...U(from, x1), 3.2, detail, { h: 0.3, d: 0.4 });
    }
    for (let i = 0; i + 1 < edges.length; i++) {
      const [a, b] = [edges[i], edges[i + 1]],
        c = ((a + b) / 2) * s,
        w = b - a;
      const aisle = a >= from - 0.1 && !open.includes(`${s}:${i}`);
      if (angel) {
        light(out, H, c, 18, Math.min(2.2, w * 0.31), 20.2, detail, { rise: 2.9, lights: 4, circles: [[0, 0.95, 0.85]] });
        if (aisle && detail > 0) light(out, F, c, 5, Math.min(1.9, w * 0.27), 8.8, detail, { rise: 3, lights: 3, circles: [[0, 1.35, 0.62], [-0.72, 0.2, 0.55], [0.72, 0.2, 0.55]] });
      } else {
        if (detail < 2) light(out, H, c, 18.2, w * 0.3, 20.8, detail, { rise: 1.6 });
        else {
          const n = 3;
          for (let k = 0; k < n; k++) light(out, H, c + (k - 1) * w * 0.235, 18.2, 0.62, 21 + (k === 1 ? 0.5 : 0), detail, { rise: 1.3, frame: 0.2 });
        }
        if (aisle && detail > 0)
          for (const e of detail === 1 ? [0] : [-1, 1]) light(out, F, c + e * w * 0.24, 4.4, detail === 1 ? 1 : 0.72, 9, detail, { rise: 1.4 });
      }
      if (aisle && !angel && detail === 3) buttress(out, F, c, 0.85, [[7, 1], [11.2, 0.6]], BASE, detail);
    }
    // The main buttresses rise over the aisle and send a flyer to the clerestory.
    for (const [i, x] of edges.entries()) {
      if (x < from - 0.1 || i === 0 || i === edges.length - 1) continue;
      const tall = angel ? 17.2 : 15.6;
      buttress(out, F, x * s, 1.5, [[6.4, 2.5], [AISLE, 2]], BASE, detail);
      if (detail > 1) block(out, x - 0.75, Math.min(wall - s * 0.9, wall + s * 1.2), x + 0.75, Math.max(wall - s * 0.9, wall + s * 1.2), AISLE - 0.4, tall);
      cone(out, [x, wall + s * 0.15], 1.05, detail > 1 ? tall : AISLE - 0.2, angel ? 23.5 : 18.6, detail);
      if (detail > 1) {
        const R = facade([x, inner], [0, s]);
        flyer(out, R, Math.abs(wall - inner) - 0.8, tall - 0.4, 22.4, 0.35, detail);
      }
      if (detail > 1) flat(out, 'trim', H, x * s - 0.3, x * s + 0.3, LEAN - 0.4, EAVE - 0.3, 0.16, TRIM);
    }
  }
  block(out, high[0], -7.45, high[1], 7.45, 0, EAVE);
  roof(out, [high[0], 0], [high[1], 0], 14.9, EAVE, RIDGE, [false, false], 0.25);
}

/** The Angel Choir's end wall: the eight-light window, a five-light one in the gable, four great pinnacles. */
function eastFront(out, detail) {
  const x = 77.7;
  const E = facade([x, 0], [0, -1]);
  block(out, 76.2, -7.45, x, 7.45, BASE, EAVE);
  block(out, 76.2, -13.4, x, 13.4, BASE, AISLE + 0.6);
  tri(out, 'stone', E.P(-7.45, EAVE, 0), E.P(7.45, EAVE, 0), E.P(0, RIDGE + 1, 0), STONE);
  tri(out, 'stone', E.P(7.45, EAVE, -1.2), E.P(-7.45, EAVE, -1.2), E.P(0, RIDGE + 1, -1.2), STONE);
  for (const s of [-1, 1]) {
    const p = [E.P(s * 7.6, EAVE, 0.15), E.P(0, RIDGE + 1.2, 0.15), E.P(0, RIDGE + 1.2, -1.3), E.P(s * 7.6, EAVE, -1.3)];
    quad4(out, 'trim', ...(s < 0 ? p.reverse() : p), TRIM);
  }
  light(out, E, 0, 5.4, 4.5, 13.6, detail, { rise: 7.4, lights: 8, frame: 0.5, circles: [[0, 3.5, 1.9], [-2.3, 0.7, 1.15], [2.3, 0.7, 1.15], [-2.3, 0.7, 0.5], [2.3, 0.7, 0.5], [0, 3.5, 0.8]] });
  if (detail > 0) light(out, E, 0, 25.2, 2.7, 28.8, detail, { rise: 4.6, lights: 5, circles: [[0, 1.9, 1.15], [-1.35, 0.2, 0.5], [1.35, 0.2, 0.5]] });
  course(out, E, -7, 7, 24.4, detail);
  for (const s of [-1, 1]) {
    const u = s * 10.45;
    if (detail > 0) light(out, E, u, 5.4, 1.6, 9.4, detail, { rise: 3, lights: 3, circles: [[0, 1.5, 0.6], [-0.65, 0.2, 0.5], [0.65, 0.2, 0.5]] });
    // The aisle's own gable over a little arcade.
    fan(out, 'stone', [[-3, AISLE - 0.2], [3, AISLE - 0.2], [3, 17.4], [0, 22.4], [-3, 17.4]].map(([a, y]) => E.P(u + a, y, 0.05)), STONE);
    fan(out, 'stone', [[-3, 17.4], [0, 22.4], [3, 17.4], [3, AISLE - 0.2], [-3, AISLE - 0.2]].map(([a, y]) => E.P(u + a, y, -0.9)), STONE);
    for (const e of [-1, 1]) {
      const p = [E.P(u + e * 3.1, 17.3, 0.15), E.P(u, 22.6, 0.15), E.P(u, 22.6, -1), E.P(u + e * 3.1, 17.3, -1)];
      quad4(out, 'trim', ...(e < 0 ? p.reverse() : p), TRIM);
      quad4(out, 'stone', ...(e < 0 ? [E.P(u - 3, AISLE - 0.2, -0.9), E.P(u - 3, AISLE - 0.2, 0.05), E.P(u - 3, 17.4, 0.05), E.P(u - 3, 17.4, -0.9)] : [E.P(u + 3, AISLE - 0.2, 0.05), E.P(u + 3, AISLE - 0.2, -0.9), E.P(u + 3, 17.4, -0.9), E.P(u + 3, 17.4, 0.05)]), STONE);
    }
    if (detail > 1) {
      arcade(out, facade([x + 0.05, 0], [0, -1]), [u - 2.4, u + 2.4], [14.2, 16.8], 5, detail);
      light(out, facade([x + 0.05, 0], [0, -1]), u, 17.4, 0.8, 19, detail, { rise: 1.3, lights: 2, glass: WARM });
    }
    for (const [v, tall, top, r] of [
      [7.35, 26, 38, 1.35],
      [13.5, 17.6, 30.5, 1.25],
    ]) {
      buttress(out, E, s * v, 2.3, [[6, 2.6], [15, 2.1], [tall - 2, 1.7]], BASE, detail);
      const [px, , pz] = E.P(s * v, 0, 0.35);
      block(out, px - 1.1, pz - 1.1, px + 1.1, pz + 1.1, AISLE, tall);
      cone(out, [px, pz], r, tall, top, detail);
      if (detail === 3) for (const e of [-1, 1]) pinnacle(out, [px + 1.05, pz + e * 0.8], 0.4, tall - 3, tall - 1.4, tall + 3.4, 4);
    }
  }
  if (detail > 1) {
    course(out, E, -14, 14, 4.7, detail);
    arcade(out, E, [-6, 6], [2.4, 4.4], 12, detail, { deep: 0.2 });
  }
}

/** Chantries either side of the Judgement Porch, between the buttresses of the Angel Choir. */
function southPorch(out, detail) {
  const S = facade([0, 18], [1, 0]);
  for (const [a, b] of [
    [47.6, 54.4],
    [61.2, 68.6],
  ]) {
    block(out, a, 13, b, 18, BASE, 5.6);
    parapet(out, S, a, b, 5.5, 6.7, 0.1, detail);
    if (detail > 0) for (const k of [0.2, 0.5, 0.8]) light(out, S, a + (b - a) * k, 2, 0.75, 3.7, detail, { rise: 1, lights: 2 });
    if (detail > 1) for (const k of [0, 0.35, 0.65, 1]) cone(out, [a + (b - a) * k, 18], 0.36, 6.4, 8.6, detail, 4);
  }
  const P = facade([57.8, 16.6], [1, 0]);
  const steps = pick(detail, 1, 1, 3, 6);
  const o = (h) => arch({ half: h, low: 0.2, spring: 4, rise: h * 1.35 }, steps);
  pierced(out, 'stone', P, [-3.4, 3.4], [BASE, 8.2], o(2.8), 0, STONE);
  reveal(out, 'trim', P, o(2.8), o(1.7), 0, -2.6, WARM);
  pane(out, 'glass', P, o(1.7), -2.6, DARK);
  flat(out, 'stone', P, -3.4, 3.4, 8.2, 8.4, 0, STONE);
  tri(out, 'trim', P.P(-3.4, 7.4, 0.15), P.P(3.4, 7.4, 0.15), P.P(0, 12.2, 0.15), TRIM);
  tri(out, 'trim', P.P(3.4, 7.4, -0.3), P.P(-3.4, 7.4, -0.3), P.P(0, 12.2, -0.3), TRIM);
  for (const s of [-1, 1]) block(out, 57.8 + s * 3.1 - 0.35, 13, 57.8 + s * 3.1 + 0.35, 16.55, BASE, 8.4);
  block(out, 54.4, 13, 61.2, 14, 6, 8.4);
  quad4(out, 'lead', P.P(-3.4, 8.4, 0), P.P(3.4, 8.4, 0), P.P(3.4, 8.8, -3), P.P(-3.4, 8.8, -3), LEAD);
  if (detail > 1) for (const s of [-1, 1]) cone(out, [57.8 + s * 3.4, 16.7], 0.7, 8.4, 14.5, detail);
}

// ---------------------------------------------------------------------------------- transepts

function rose(out, F, y, r, detail, petals) {
  disc(out, 'glass', F, 0, y, r, detail < 2 ? 0.12 : 0.05, pick(detail, 8, 10, 16, 32), GLASS);
  if (detail < 2) return;
  ringOf(out, F, 0, y, r * 1.08, 0.25, detail === 3 ? 32 : 12, r * 0.17);
  if (petals) {
    ringOf(out, F, 0, y, r * 0.36, 0.16, detail === 3 ? 12 : 6, 0.24);
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * 2 * Math.PI;
      ringOf(out, F, r * 0.68 * Math.cos(a), y + r * 0.68 * Math.sin(a), r * (detail === 3 ? 0.2 : 0.2), 0.16, detail === 3 ? 8 : 4, 0.16);
    }
    return;
  }
  // The Bishop's Eye: two leaves of flowing tracery.
  for (const s of [-1, 1]) {
    bar(out, F, [0, y - r], [s * r * 0.5, y], 0.15, 0.22, detail);
    bar(out, F, [s * r * 0.5, y], [0, y + r], 0.15, 0.22, detail);
    for (const k of [-0.62, -0.2, 0.22, 0.62]) {
      bar(out, F, [s * r * 0.5 * (1 - Math.abs(k)), y + r * k], [s * r * Math.sqrt(1 - k * k) * 0.97, y + r * (k + 0.18)], 0.15, 0.16, detail);
      if (detail === 3) bar(out, F, [0, y + r * k], [s * r * 0.5 * (1 - Math.abs(k)), y + r * (k + 0.12)], 0.15, 0.14, detail);
    }
  }
  bar(out, F, [0, y - r], [0, y + r], 0.15, 0.18, detail);
}

/** A cross arm from z0 to z1 (north or south of the vessel), its gable front and corner pinnacles. */
function transept(out, detail) {
  const x0 = -7.95,
    x1 = 7.9;
  block(out, x0, -36.3, x1, 36, BASE, EAVE);
  roof(out, [-0.02, -35.6], [-0.02, 35.3], 15.85, EAVE, RIDGE, [false, false], 0.2);
  const Q = facade([x0, 0], [0, 1]);
  for (const s of [-1, 1]) {
    const end = s < 0 ? -36.3 : 36;
    const cuts = [13.6, 20.6, 27.8, 35.4];
    // Eastern aisle.
    const [a, b] = [Math.min(s * 13, end), Math.max(s * 13, end)];
    block(out, 7.9, a, 14, b, BASE, AISLE);
    leanEast(out, a, b, 14, AISLE, 7.9, LEAN);
    const E = facade([14, 0], [0, -1]),
      H = facade([7.9, 0], [0, -1]);
    for (let i = 0; i < 3; i++) {
      const c = (s * (cuts[i] + cuts[i + 1])) / 2,
        w = cuts[i + 1] - cuts[i];
      const porch = s > 0 && i === 2;
      for (const e of detail < 2 ? [0] : [-1, 1]) {
        light(out, Q, c + e * w * 0.24, 16, detail < 2 ? 1.1 : 0.72, 21, detail, { rise: 1.5 });
        if (detail > 0 && !porch) {
          light(out, Q, c + e * w * 0.24, 3.6, 0.72, 7.8, detail, { rise: 1.4 });
          if (detail === 3) for (const g of [-0.62, 0.62]) light(out, Q, c + e * w * 0.24 + g, 11, 0.36, 12.9, detail, { rise: 0.8, frame: 0.16 });
          light(out, E, -(c + e * w * 0.24), 4, 0.72, 8.6, detail, { rise: 1.4 });
        }
        if (detail > 1) light(out, H, -(c + e * w * 0.24), 18.2, 0.62, 21.2, detail, { rise: 1.3 });
      }
      if (detail === 3 && !porch) buttress(out, Q, c, 0.8, [[9, 0.9], [15, 0.6], [21.6, 0.45]], BASE, detail);
      if (detail === 3) cone(out, [x0 - 0.2, c], 0.42, 24.4, 28.4, detail, 6);
    }
    for (const z of cuts.slice(0, 3)) {
      if (z !== 27.8 || s < 0) buttress(out, Q, s * z, 1.5, [[9, 1.9], [15.4, 1.5], [22, 1.1]], BASE, detail);
      if (detail > 1) block(out, x0 - 1, s * z - 0.6, x0 + 0.4, s * z + 0.6, 21, 25);
      cone(out, [x0 - 0.3, s * z], 0.72, detail > 1 ? 25 : 22, 32.6, detail);
      buttress(out, E, -s * z, 1.4, [[6.4, 2.2], [AISLE, 1.6]], BASE, detail);
      if (detail > 0) {
        cone(out, [14.4, s * z], 0.8, 14.2, 18.5, detail);
        parapetPair(out, Q, H, E, s, z, cuts, detail);
      }
    }
    // The end wall.
    const F = facade([-0.02, end], [s, 0]);
    tri(out, 'stone', F.P(-7.93, EAVE, 0), F.P(7.93, EAVE, 0), F.P(0, RIDGE + 1, 0), STONE);
    tri(out, 'stone', F.P(7.93, EAVE, -1), F.P(-7.93, EAVE, -1), F.P(0, RIDGE + 1, -1), STONE);
    for (const e of [-1, 1]) {
      const p = [F.P(e * 8, EAVE - 0.1, 0.15), F.P(0, RIDGE + 1.2, 0.15), F.P(0, RIDGE + 1.2, -1.1), F.P(e * 8, EAVE - 0.1, -1.1)];
      quad4(out, 'trim', ...(e < 0 ? p.reverse() : p), TRIM);
      const [bx, , bz] = F.P(e * 7.5, 0, -0.1);
      block(out, bx - 1.15, bz - 1.15, bx + 1.15, bz + 1.15, BASE, 26.6);
      cone(out, [bx, bz], 1.35, 26.6, 37.5, detail);
      buttress(out, F, e * 7.4, 1.9, [[8, 2.2], [17, 1.7], [23, 1.3]], BASE, detail);
      if (detail > 1) buttress(out, F, e * 2.9, 0.8, [[10.5, 0.8]], BASE, detail);
    }
    if (detail > 1) {
      course(out, F, -6.4, 6.4, 12, detail);
      course(out, F, -6.4, 6.4, 24, detail);
    }
    if (s > 0) {
      rose(out, F, 17.4, 3.9, detail, 0);
      light(out, F, 0, 25.6, 2.3, 29, detail, { rise: 3.6, lights: 5, circles: detail === 3 ? [[0, 1.4, 0.85]] : [] });
      if (detail > 0) for (const u of [-4.9, -2, 2, 4.9]) light(out, F, u, 4.2, 0.85, 8.8, detail, { rise: 1.7 });
    } else {
      rose(out, F, 16.4, 3.9, detail, 12);
      if (detail > 0) {
        for (const u of [-1.7, 0, 1.7]) light(out, F, u, 25.8, 0.55, 29.4 + (u ? 0 : 1.3), detail, { rise: 1.2 });
        for (const u of [-4.9, 4.9]) light(out, F, u, 4.2, 0.85, 8.8, detail, { rise: 1.7 });
        light(out, F, 0, 0.2, 1.6, 3.6, detail, { rise: 2.4, glass: DARK, frame: 0.6 });
      }
      if (detail > 1) arcade(out, F, [-5.4, 5.4], [21, 23.7], 7, detail, { glass: [0, 1, 2, 3, 4, 5, 6] });
    }
  }
}

function leanEast(out, z0, z1, xLow, yLow, xHigh, yHigh) {
  leanZ(out, z0, z1, xLow, yLow, xHigh, yHigh);
  // Ends of the lean-to.
  tri(out, 'stone', [xLow, yLow, z1], [xHigh, yHigh, z1], [xHigh, yLow, z1], STONE);
  tri(out, 'stone', [xHigh, yLow, z0], [xHigh, yHigh, z0], [xLow, yLow, z0], STONE);
}

function parapetPair(out, Q, H, E, s, z, cuts, detail) {
  if (z !== cuts[0]) return;
  const range = (a, b, turn) => (s * turn > 0 ? [a, b] : [-b, -a]);
  parapet(out, Q, ...range(8, cuts[3], 1), EAVE - 0.3, EAVE + 0.8, 0.35, detail);
  parapet(out, H, ...range(8, cuts[3], -1), EAVE - 0.3, EAVE + 0.8, 0.35, detail);
  parapet(out, E, ...range(13, cuts[3], -1), AISLE - 0.2, AISLE + 0.9, 0.3, detail);
}

/** The two-storeyed Galilee porch against the south transept. */
function galilee(out, detail) {
  const x0 = -20.1,
    x1 = -7.9,
    z0 = 27.5,
    z1 = 36;
  block(out, x0, z0, x1, z1, BASE, 13.4);
  lathe(out, 'lead', [(x0 + x1) / 2, (z0 + z1) / 2], [[13.6, 8.2, 5.7], [15.4, 0.2, 0.2]], 4, LEAD, { rotation: Math.PI / 4 });
  for (const F of sides4(x0, x1, z0, z1)) {
    if (F.normal[0] > 0.5) continue;
    parapet(out, F, -F.half, F.half, 13.3, 14.7, 0.25, detail, { teeth: 1.2 });
    if (detail === 0) continue;
    const front = F.normal[0] < -0.5;
    light(out, F, 0, 0.2, 1.8, 3.6, detail, { rise: 2.6, glass: DARK, frame: 0.7 });
    for (const u of front ? [-1.4, 0, 1.4] : [-4, -2.4, -0.8, 0.8, 2.4, 4]) light(out, F, u, 8, 0.45, 11, detail, { rise: 0.9 });
    if (detail > 1) {
      course(out, F, -F.half, F.half, 7.2, detail);
      for (const s of [-1, 1]) {
        arcade(out, F, s < 0 ? [-F.half + 0.5, -2.7] : [2.7, F.half - 0.5], [0.6, 6.2], front ? 1 : 2, detail);
        buttress(out, F, s * (F.half - 0.4), 1, [[7, 1], [12.4, 0.7]], BASE, detail);
      }
    }
  }
}

/** The eastern pair of transepts with their low apsidal chapels. */
function smallTransept(out, detail) {
  const x0 = 31.5,
    x1 = 41.3,
    mid = 36.4;
  block(out, x0, -28.5, x1, 27.6, BASE, EAVE);
  roof(out, [mid, -27.9], [mid, 27], 9.8, EAVE, RIDGE - 0.6, [false, false], 0.2);
  block(out, 25.8, -25, x0, 27.7, BASE, AISLE);
  leanEast2(out, -25, -13, 25.8, x0);
  leanEast2(out, 13, 27.7, 25.8, x0);
  block(out, x1, -22.3, 45, 18.5, BASE, AISLE);
  leanEast(out, -22.3, 18.5, 45, AISLE, x1, LEAN);
  for (const [x, z] of [
    [43.2, -25.1],
    [43.1, 22.1],
  ]) {
    lathe(out, 'stone', [x, z], [[BASE, 3.7, 3.7], [12.6, 3.7, 3.7]], pick(detail, 6, 6, 8, 8), STONE, { rotation: Math.PI / 8, capTop: false });
    lathe(out, 'lead', [x, z], [[12.6, 3.85, 3.85], [14.8, 0.15, 0.15]], pick(detail, 6, 6, 8, 8), LEAD, { rotation: Math.PI / 8, capBottom: true });
    if (detail > 1)
      for (const a of [-Math.PI / 4, 0, Math.PI / 4]) {
        const r = 3.7 * Math.cos(Math.PI / 8);
        light(out, facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), 0, 4.4, 0.6, 8.6, detail, { rise: 1.2 });
      }
  }
  const [Q, H] = [facade([x0, 0], [0, 1]), facade([x1, 0], [0, -1])];
  for (const s of [-1, 1]) {
    const end = s < 0 ? -28.5 : 27.6;
    const F = facade([mid, end], [s, 0]);
    tri(out, 'stone', F.P(-4.9, EAVE, 0), F.P(4.9, EAVE, 0), F.P(0, RIDGE + 0.2, 0), STONE);
    tri(out, 'stone', F.P(4.9, EAVE, -1), F.P(-4.9, EAVE, -1), F.P(0, RIDGE + 0.2, -1), STONE);
    for (const e of [-1, 1]) {
      const p = [F.P(e * 5, EAVE - 0.1, 0.15), F.P(0, RIDGE + 0.4, 0.15), F.P(0, RIDGE + 0.4, -1.1), F.P(e * 5, EAVE - 0.1, -1.1)];
      quad4(out, 'trim', ...(e < 0 ? p.reverse() : p), TRIM);
      const [bx, , bz] = F.P(e * 4.7, 0, -0.1);
      block(out, bx - 1, bz - 1, bx + 1, bz + 1, BASE, 26);
      cone(out, [bx, bz], 1.2, 26, 36, detail);
      buttress(out, F, e * 4.6, 1.6, [[8, 1.8], [17, 1.4], [23, 1]], BASE, detail);
    }
    if (detail > 0) {
      for (const u of [-1.5, 1.5]) {
        light(out, F, u, 12.6, 0.8, 21, detail, { rise: 1.7 });
        if (s > 0) light(out, F, u, 4, 0.8, 9.4, detail, { rise: 1.6 });
      }
      light(out, F, 0, 25.6, 0.6, 30.4, detail, { rise: 1.2 });
      if (detail > 1) for (const u of [-1.55, 1.55]) light(out, F, u, 25.6, 0.5, 28.4, detail, { rise: 1.1 });
      for (const z of detail === 1 ? [12, 20] : [11, 16.6, 22]) {
        light(out, Q, s * z, 18.2, 0.7, 21, detail, { rise: 1.4 });
        light(out, H, -s * z, 18.2, 0.7, 21, detail, { rise: 1.4 });
        if (detail > 1 && z > 14) light(out, facade([25.8, 0], [0, 1]), s * z, 4.4, 0.72, 9, detail, { rise: 1.4 });
      }
      for (const [G, t] of [
        [Q, 1],
        [H, -1],
      ])
        parapet(out, G, ...(s * t > 0 ? [8, 25.8] : [-25.8, -8]), EAVE - 0.3, EAVE + 0.8, 0.35, detail);
    }
  }
  // Vestry south of the south arm.
  block(out, 25.8, 27.6, 34.3, 35.3, BASE, 9.4);
  const V = facade([30, 35.3], [1, 0]);
  parapet(out, V, -4.2, 4.3, 9.2, 10.3, 0.15, detail);
  abox(out, 'lead', [26, 9.4, 27.6], [34.1, 9.7, 35], LEAD);
  if (detail > 0) for (const u of [-2.4, 0, 2.4]) light(out, V, u, 3, 0.6, 6.4, detail, { rise: 1.2 });
  if (detail > 1) for (const u of [-3.9, 3.9]) buttress(out, V, u, 1, [[8, 1.1]], BASE, detail);
}

function leanEast2(out, z0, z1, xLow, xHigh) {
  leanZ(out, z0, z1, xLow, AISLE, xHigh, LEAN);
  tri(out, 'stone', [xLow, AISLE, z1], [xHigh, AISLE, z1], [xHigh, LEAN, z1], STONE);
  tri(out, 'stone', [xHigh, AISLE, z0], [xLow, AISLE, z0], [xHigh, LEAN, z0], STONE);
}

// ---------------------------------------------------------------------------------- chapter house and cloister

function chapterHouse(out, detail) {
  const c = [59.6, -50],
    R = 10.55,
    n = 10,
    turn = -Math.PI / 2;
  const near = R * Math.cos(Math.PI / n),
    half = R * Math.sin(Math.PI / n);
  lathe(out, 'stone', c, [[BASE, R, R], [13.6, R, R]], n, STONE, { rotation: turn, capTop: false });
  lathe(out, 'trim', c, [[13.4, R + 0.25, R + 0.25], [14.6, R + 0.25, R + 0.25], [14.6, R - 0.75, R - 0.75]], n, TRIM, { rotation: turn, capTop: false, capBottom: true });
  lathe(out, 'lead', c, [[14.2, R - 0.2, R - 0.2], [31, 0.18, 0.18]], n, LEAD, { rotation: turn, capBottom: true });
  if (detail > 1) {
    beam(out, 'trim', [c[0], 30.8, c[1]], [c[0], 33, c[1]], 0.2, 0.2, LOUVRE);
    beam(out, 'trim', [c[0], 32.3, c[1] - 0.6], [c[0], 32.3, c[1] + 0.6], 0.2, 0.2, LOUVRE);
  }
  for (let i = 0; i < n; i++) {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI;
    if (Math.cos(a) > -0.9 && detail > 0) {
      const F = facade([c[0] + near * Math.cos(a), c[1] + near * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      for (const s of detail === 1 ? [0] : [-1, 1]) light(out, F, s * half * 0.45, 4.6, detail === 1 ? 1.4 : 0.85, 9.6, detail, { rise: 1.8 });
      if (detail > 1) course(out, F, -half, half, 4.1, detail);
    }
    const b = turn + (i / n) * 2 * Math.PI;
    const V = facade([c[0] + (R - 0.3) * Math.cos(b), c[1] + (R - 0.3) * Math.sin(b)], [Math.cos(b), Math.sin(b)]);
    if (Math.cos(b) < -0.75) continue; // the two against the vestibule
    const [px, , pz] = V.P(0.9, 0, 0);
    if (detail > 1) fbox(out, 'stone', V, 0, 1.7, BASE, 12.8, -0.65, 0.65, STONE);
    cone(out, [px, pz], 0.85, detail > 1 ? 12.8 : BASE, 19, detail);
    // Detached piers and their half arches; the pair next to the transept stand close in.
    const reach = Math.sin(b) > 0.7 ? 6 : 8.4;
    fbox(out, 'stone', V, reach - 1.6, reach + 0.6, BASE, 7.4, -0.75, 0.75, STONE);
    if (detail > 0) {
      quad4(out, 'trim', V.P(reach - 1.6, 7.4, 0.75), V.P(reach + 0.6, 7.4, 0.75), V.P(reach + 0.6, 7.4, -0.75), V.P(reach - 1.6, 7.4, -0.75), TRIM);
      flyer(out, facade([V.P(1.4, 0, 0)[0], V.P(1.4, 0, 0)[2]], [Math.cos(b), Math.sin(b)]), reach - 2.7, 7.6, 11.6, 0.42, detail, { drop: 1.3, sag: 1.6 });
    }
  }
}

function vestibule(out, detail) {
  block(out, 38, -54.3, 52, -45.7, BASE, 10);
  roof(out, [38, -50], [54, -50], 8.6, 10, 16.4, [true, false], 0.2);
  const Q = facade([38, -50], [0, 1]);
  if (detail > 0) {
    disc(out, 'glass', Q, 0, 10.4, 1.5, 0.12, pick(detail, 6, 8, 12, 20), GLASS);
    if (detail > 1) ringOf(out, Q, 0, 10.4, 1.7, 0.24, detail === 3 ? 20 : 12, 0.36);
    for (const s of [-1, 1]) {
      const F = facade([44.5, -50 + s * 4.3], [s, 0]);
      for (const u of [-3, 0.4]) light(out, F, u * s, 4.6, 0.8, 7.4, detail, { rise: 1.4 });
    }
  }
  for (const z of [-55.1, -44.8]) {
    block(out, 38, z - 1.9, 41.2, z + 1.9, BASE, 13.4);
    lathe(out, 'lead', [39.6, z], [[13.4, 2.6, 2.6], [17.6, 0.1, 0.1]], 4, LEAD, { rotation: Math.PI / 4, capBottom: true });
  }
}

function cloister(out, detail) {
  const y = 4.3,
    Y = 5.7;
  // Three walks: outer wall, lead roof, and the open arches to the garth.
  block(out, 2.1, -44, 38.6, -38.9, BASE, y);
  lean(out, 2.1, 38.6, -44, y, -38.9, Y);
  quad4(out, 'stone', [2.1, y, -38.9], [38.6, y, -38.9], [38.6, Y, -38.9], [2.1, Y, -38.9], STONE);
  block(out, 2.1, -61.4, 6.6, -44, BASE, y);
  block(out, 33.9, -61.4, 38.6, -44, BASE, y);
  leanZ(out, -61.4, -42, 6.6, y, 2.1, Y);
  leanZ(out, -61.4, -42, 33.9, y, 38.6, Y);
  quad4(out, 'stone', [2.1, y, -61.4], [2.1, y, -38.9], [2.1, Y, -38.9], [2.1, Y, -61.4], STONE);
  quad4(out, 'stone', [38.6, y, -38.9], [38.6, y, -61.4], [38.6, Y, -61.4], [38.6, Y, -38.9], STONE);
  // Wren's library over his arcade.
  block(out, 2, -68.2, 44.2, -61.4, BASE, 9.4);
  roof(out, [2, -64.8], [44.2, -64.8], 6.8, 9.4, 11.4, [true, true], 0.06);
  const G = [facade([20.3, -44], [-1, 0]), facade([6.6, -52.7], [0, -1]), facade([33.9, -52.7], [0, 1])];
  const N = facade([20.3, -61.4], [1, 0]);
  if (detail > 0) {
    const n = detail === 1 ? 5 : 9;
    arcade(out, N, [-13.4, 13.4], [0.2, 4.6], n, detail, { round: true, deep: 0.4, glass: Array.from({ length: n }, (_, i) => i), fill: 0.82 });
    for (let i = 0; i < n; i++) {
      const u = -13.4 + (26.8 * (i + 0.5)) / n;
      flat(out, 'glass', N, u - 0.55, u + 0.55, 6, 8.2, 0.12, GLASS);
      if (detail === 3) {
        flat(out, 'trim', N, u - 0.05, u + 0.05, 6, 8.2, 0.2, TRIM);
        fbox(out, 'trim', N, u - 0.8, u + 0.8, 8.2, 8.45, 0, 0.25, TRIM, { bottom: true });
      }
    }
    for (const [k, F] of G.entries()) {
      const [half, m] = k ? [7.8, 5] : [12.6, 8];
      for (let i = 0; i < m; i++) light(out, F, -half + (2 * half * (i + 0.5)) / m, 1, half / m - 0.35, 2.4, detail, { rise: 1.2, lights: 3, glass: DARK, frame: 0.16 });
    }
  }
  if (detail > 1) {
    course(out, N, -13.4, 13.4, 5.1, detail);
    course(out, N, -13.4, 13.4, 9.3, detail);
    const B = facade([20.3, -68.2], [-1, 0]);
    for (let i = 0; i < 9; i++) flat(out, 'glass', B, -17 + i * 4 - 0.55, -17 + i * 4 + 0.55, 5.6, 7.8, 0.12, GLASS);
  }
  // Song school, treasury and the passage to the choir.
  block(out, 17, -39, 29.8, -30, BASE, 6);
  roof(out, [23.4, -38.9], [23.4, -30], 12.8, 6, 8.6, [false, true], 0.2);
  block(out, 34.4, -42.7, 44, -28.4, BASE, 5.4);
  abox(out, 'lead', [34.2, 5.4, -42.6], [44.2, 5.8, -28.4], LEAD);
  // The library's stair and the low range behind it.
  block(out, 33, -76.6, 45.3, -68.2, BASE, 7.4);
  abox(out, 'lead', [32.8, 7.4, -76.8], [45.5, 7.8, -68.2], LEAD);

}

// ---------------------------------------------------------------------------------- levels

const NAVE = [-64, -56, -48, -40, -32, -23.6, -15.4, -7.9];
const CHOIR = [14, 20.1, 25.8];
const ANGEL = [45, 47.5, 54.6, 61.2, 69, 76.3];

/** What reads from kilometres away: three towers with their needles, the long roofs, the chapter house cone. */
function skyline(out) {
  block(out, WEST, -22.6, -72.4, 21.9, BASE, 26);
  block(out, -72.4, -22.6, -48, 22, BASE, 13);
  for (const z of [-18, 17.5]) roof(out, [-72.4, z], [-48, z], 9, 13, 20, [false, true], 0);
  for (const s of [-1, 1]) {
    pane(out, 'stone', W, arch({ u: MID + s * 8.7, half: 2.8, low: 0, spring: 10.4, rise: 3 }, 1), 0.15, WARM);
    flat(out, 'stone', W, MID + s * 5, MID + s * 22, 15.2, 17.3, 0.15, WARM);
    flat(out, 'stone', W, MID + s * 5, MID + s * 22, 19, 23.6, 0.15, WARM);
  }
  pane(out, 'glass', W, arch({ u: MID, half: 3.4, low: 0, spring: 17.6, rise: 5.6 }, 1), 0.15, DARK);
  tri(out, 'stone', W.P(MID - 5, 26, 0), W.P(MID + 5, 26, 0), W.P(MID, 36.3, 0), STONE);
  roof(out, [WEST + 0.02, MID], [-63.9, MID], 10, 26, 35.8, [false, false], 0);
  for (const z of [-24, 23.3]) lathe(out, 'stone', [-74.1, z], [[BASE, 2.3, 2.3], [28.8, 2.2, 2.2], [38.8, 0, 0]], 6, STONE);
  const needles = (x0, x1, z0, z1, y, tip, r) => {
    for (const x of [x0, x1])
      for (const z of [z0, z1]) lathe(out, 'lead', [x, z], [[y, r, r], [tip, 0, 0]], 4, NEEDLE, { rotation: Math.PI / 4 });
  };
  for (const c of [MID - 9.4, MID + 10]) {
    block(out, -73.4, c - 5.2, -63.3, c + 5.2, 13, 54.8, TOWER);
    needles(-72.2, -64.5, c - 4, c + 4, 54.8, 63.8, 1.7);
    for (const F of sides4(-73.4, -63.3, c - 5.2, c + 5.2)) {
      for (const s of [-1, 1]) pane(out, 'glass', F, arch({ u: s * 1.5, half: 0.95, low: 41.4, spring: 49.4, rise: 2.4 }, 1), 0.15, LOUVRE);
      flat(out, 'glass', F, -2.6, 2.6, 27, 33.6, 0.15, WARM);
    }
  }
  block(out, -8.4, -8.4, 8.4, 8.4, 20, 72, TOWER);
  needles(-7.4, 7.4, -7.4, 7.4, 72, 82.8, 1.6);
  for (const F of sides4(-8.4, 8.4, -8.4, 8.4)) {
    for (const s of [-1, 1]) pane(out, 'glass', F, arch({ u: s * 3, half: 1.6, low: 51.5, spring: 62.4, rise: 3.6 }, 1), 0.15, LOUVRE);
    for (const u of [-4.4, 0, 4.4]) pane(out, 'stone', F, arch({ u, half: 1.4, low: 38.4, spring: 42, rise: 2.8 }, 1), 0.15, WARM);
  }
  const body = (x0, x1, z0, z1) => block(out, x0, z0, x1, z1, BASE, EAVE);
  body(-64, 77.6, -7.45, 7.45);
  roof(out, [-64, 0], [77.6, 0], 14.9, EAVE, RIDGE, [false, true], 0);
  block(out, -48, -13.4, 77.6, 13.4, BASE, AISLE);
  for (const s of [-1, 1]) lean(out, -48, 77.6, s * 13.4, AISLE, s * 7.45, LEAN);
  body(-7.95, 7.9, -36.3, 36);
  roof(out, [0, -36.3], [0, 36], 15.8, EAVE, RIDGE, [true, true], 0);
  block(out, 7.9, -36.3, 14, 36, BASE, 15);
  body(31.5, 41.3, -28.5, 27.6);
  roof(out, [36.4, -28.5], [36.4, 27.6], 9.8, EAVE, RIDGE - 0.6, [true, true], 0);
  block(out, 25.8, -25, 45, 27.7, BASE, 15);
  block(out, -20.1, 27.5, -7.9, 36, BASE, 14.4);
  const dark = (F, u, half, low, spring, rise) => pane(out, 'glass', F, arch({ u, half, low, spring, rise }, 1), 0.15, GLASS);
  dark(facade([77.6, 0], [0, -1]), 0, 4.4, 5.4, 14, 7);
  for (const s of [-1, 1]) {
    const F = facade([0, s < 0 ? -36.3 : 36], [s, 0]);
    disc(out, 'glass', F, 0, 17, 3.8, 0.15, 8, GLASS);
    for (const e of [-7.4, 7.4]) lathe(out, 'trim', [e, s * 35.6], [[EAVE, 1.6, 1.6], [37.4, 0, 0]], 4, TRIM, { rotation: Math.PI / 4 });
    for (const e of [32, 40.9]) lathe(out, 'trim', [e, s * 27.4], [[EAVE, 1.4, 1.4], [36, 0, 0]], 4, TRIM, { rotation: Math.PI / 4 });
    for (const [z, y, top] of [
      [7.4, EAVE, 38],
      [13.3, AISLE, 30],
    ])
      lathe(out, 'trim', [77.4, s * z], [[y, 1.6, 1.6], [top, 0, 0]], 4, TRIM, { rotation: Math.PI / 4 });
    const H = facade([0, s * 7.45], [s, 0]),
      A = facade([0, s * 13.4], [s, 0]);
    flat(out, 'glass', H, Math.min(-46 * s, -10 * s), Math.max(-46 * s, -10 * s), 18.4, 22, 0.15, rgb('6d675a'));
    for (const x of [51, 58, 65, 72.6]) {
      dark(H, x * s, 2, 18, 20.4, 2.6);
      dark(A, x * s, 1.8, 5, 9, 2.8);
    }
  }
  lathe(out, 'stone', [59.6, -50], [[BASE, 11, 11], [14, 11, 11]], 10, STONE, { rotation: -Math.PI / 2, capTop: false });
  lathe(out, 'lead', [59.6, -50], [[14, 11, 11], [31, 0, 0]], 10, LEAD, { rotation: -Math.PI / 2 });
  block(out, 38, -54.3, 51, -45.7, BASE, 12.5);
  block(out, 2, -68.2, 44.2, -61.4, BASE, 9.4);
  roof(out, [2, -64.8], [44.2, -64.8], 6.8, 9.4, 11.4, [true, true], 0);
  roof(out, [38, -50], [52, -50], 8.6, 12.5, 16.4, [true, true], 0);
  for (const [x0, z0, x1, z1] of [
    [2.1, -61.4, 6.6, -38.9],
    [33.9, -61.4, 38.6, -38.9],
    [2.1, -44, 44, -30],
  ]) {
    block(out, x0, z0, x1, z1, BASE, 5);
    quad4(out, 'lead', [x0, 5.2, z1], [x1, 5.2, z1], [x1, 5.2, z0], [x0, 5.2, z0], LEAD);
  }
}

function build(out, detail) {
  screen(out, detail);
  screenTurret(out, -74.1, -24.05, detail);
  screenTurret(out, -74.1, 23.25, detail);
  for (const s of [-1, 1]) westChapel(out, s, detail);
  westTower(out, -10.1, detail);
  westTower(out, 9.5, detail);
  crossingTower(out, detail);
  vessel(out, NAVE, detail, { from: -48, high: [-64, -7] });
  vessel(out, CHOIR, detail, { high: [7, 36.4] });
  vessel(out, ANGEL, detail, { angel: true, high: [36.4, 76.3], open: ['1:0', '-1:0', '1:1', '1:2', '1:3'] });
  eastFront(out, detail);
  southPorch(out, detail);
  transept(out, detail);
  galilee(out, detail);
  smallTransept(out, detail);
  chapterHouse(out, detail);
  vestibule(out, detail);
  cloister(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'lead', 'trim', 'glass'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
