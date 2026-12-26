/**
 * Winchester Cathedral: one of the longest medieval cathedrals, lying low: a nave of eleven bays with
 * tall windows under four-centred arches, held on the south by the slim flying buttresses of 1909-12
 * and on the north by deep pinnacled buttresses; a west front without towers, one vast window between
 * two spired turrets over three porches; the squat Norman crossing tower and the Norman transepts with
 * their round-headed windows; a short high presbytery with flyers and a gable; and beyond it the low
 * Early English retrochoir and the Lady Chapel.
 *
 * Frame (footprint.json): the crossing tower stands at the origin, +X runs east along the nave and +Z
 * south, so the west front faces -X. The plan is the mapped one, bay by bay from a measured plan of
 * 1899; heights are read from photographs (reference-observations.json) and the published 46 m tower.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, gableRoof, lathe, pointedArch, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.08 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const STONE = rgb('c3b999'),
  TRIM = rgb('d3caae'),
  WARM = rgb('a59a7b'),
  FRONT = rgb('cdc4a8'),
  DARK = rgb('4a4034'),
  LEAD = rgb('a19c97'),
  GLASS = rgb('333c46'),
  LOUVRE = rgb('45423c'),
  DOOR = rgb('7c2a2c');

// Straight pieces in half an arch at the district level.
const FAR_STEPS = 2;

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
  const steps = pick(detail, 1, FAR_STEPS, half < 0.7 ? 1 : 2, half > 1.5 ? 5 : half < 0.75 ? 2 : 3);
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

const BASE = -2.2;
const H = 7.5, // half the high vessel
  A = 15, // half the width over the aisles
  EAVE = 26,
  RIDGE = 33.8,
  AISLE = 16.6,
  LEAN = 19;
const WEST = -90.2,
  EAST = 34.2;

/** A window in its splay: a broad pale order round the frame, as in Wykeham's nave. */
function splayed(out, F, u, low, half, spring, detail, options) {
  const { rise = half * 1.1, wide = 0.7 } = options;
  if (detail > 1) {
    const steps = detail === 3 ? 4 : 2;
    const o = arch({ u, half: half + wide, low: low - 0.2, spring, rise: rise + wide * 0.9 }, steps),
      i = arch({ u, half, low: low - 0.2, spring, rise }, steps);
    band(out, 'trim', F, o, i, 0.09, TRIM, false);
    if (detail === 3) {
      const hood = arch({ u, half: half + wide + 0.22, low: spring - 0.6, spring, rise: rise + wide * 0.9 + 0.25 }, steps),
        inner = arch({ u, half: half + wide, low: spring - 0.6, spring, rise: rise + wide * 0.9 }, steps);
      band(out, 'trim', F, hood, inner, 0.26, STONE, true);
    }
  }
  light(out, F, u, low, half, spring, detail, { rise, frame: 0.2, ...options });
}

// ---------------------------------------------------------------------------------- west front

function westFront(out, detail) {
  const W = facade([WEST, 0], [0, 1]);
  block(out, WEST, -H, WEST + 1.6, H, BASE, 25.4, FRONT);
  // The great window.
  light(out, W, 0, 8.6, 4.5, 16.7, detail, { rise: 6.2, lights: 9, transom: 11.6, frame: 0.75, color: TRIM });
  if (detail > 1) {
    const F = facade([WEST - 0.02, 0], [0, 1]);
    bar(out, F, [-4.5, 14.5], [4.5, 14.5], 0.15, 0.3, detail);
    bar(out, F, [-4.5, 17.4], [4.5, 17.4], 0.15, 0.3, detail);
    for (const s of [-1, 1]) {
      fbox(out, 'trim', F, s * 1.5 - 0.17, s * 1.5 + 0.17, 8.6, 22, 0.05, 0.34, TRIM);
      // The arches of the two outer groups of lights.
      bar(out, F, [s * 1.5, 19.5], [s * 2.6, 21.5], 0.18, 0.24, detail);
      bar(out, F, [s * 2.4, 20.8], [s * 4.3, 17.6], 0.18, 0.24, detail);
      // Panelled wall either side of the arch.
      for (let i = 0; i < 4; i++) flat(out, 'trim', F, s * (5.45 + i * 0.22) - 0.05, s * (5.45 + i * 0.22) + 0.05, 8.6, 24, 0.1, WARM);
    }
    for (let i = 0; i < 5; i++) {
      const u = -3.6 + i * 1.8;
      if (Math.abs(u) < 2) flat(out, 'trim', F, u - 0.08, u + 0.08, 17.4, 21.6 - Math.abs(u) * 0.5, 0.2, TRIM);
    }
  }
  // Gable: a panelled triangle behind a balustrade, with a statue under its canopy on top.
  const G = facade([WEST + 0.7, 0], [0, 1]);
  tri(out, 'stone', G.P(-6.75, 25.3, 0), G.P(6.75, 25.3, 0), G.P(0, 34.2, 0), FRONT);
  tri(out, 'stone', G.P(6.75, 25.3, -0.8), G.P(-6.75, 25.3, -0.8), G.P(0, 34.2, -0.8), FRONT);
  for (const s of [-1, 1]) {
    const p = [G.P(s * 6.7, 25.3, 0.25), G.P(0, 34.2, 0.25), G.P(0, 34.2, -0.9), G.P(s * 6.7, 25.3, -0.9)];
    quad4(out, 'trim', ...(s < 0 ? p.reverse() : p), TRIM);
    if (detail > 1) bar(out, G, [s * 6.5, 25.5], [0, 34.1], 0.06, 0.34, detail);
  }
  if (detail > 0) {
    flat(out, 'glass', G, -1.7, 1.7, 26.4, 28.6, 0.12, LOUVRE);
    parapet(out, W, -5.8, 5.8, 24.2, 25.6, 0.35, detail);
  }
  if (detail > 1) {
    for (const u of [-1.05, -0.35, 0.35, 1.05]) flat(out, 'trim', G, u - 0.09, u + 0.09, 26.4, 28.6, 0.2, TRIM);
    for (const [u, y, Y] of [
      [0, 28.9, 32.6],
      [-1.2, 28.9, 31],
      [1.2, 28.9, 31],
      [-2.6, 26, 29.2],
      [2.6, 26, 29.2],
      [-3.8, 26, 27.7],
      [3.8, 26, 27.7],
    ])
      light(out, G, u, y, 0.42, Y - 0.7, 2, { rise: 0.7, glass: WARM });
    arcade(out, facade([WEST - 0.35, 0], [0, 1]), [-5.7, 5.7], [24.4, 25.5], detail === 3 ? 18 : 10, 2, { fill: 0.6 });
    lathe(out, 'trim', [WEST + 0.6, 0], [[33.4, 0.7, 0.7], [36.2, 0.7, 0.7], [36.3, 0.9, 0.9], [39, 0.06, 0.06]], detail === 3 ? 8 : 4, TRIM, { rotation: Math.PI / 4, capBottom: true });
  }
  // Spired turrets.
  for (const s of [-1, 1]) {
    const at = [WEST + 0.4, s * 7.1],
      n = pick(detail, 4, 6, 8, 8),
      turn = Math.PI / n;
    lathe(out, 'stone', at, [[BASE, 1.75, 1.75], [24.6, 1.6, 1.6], [30.4, 1.5, 1.5]], n, FRONT, { rotation: turn, capTop: false });
    if (detail > 1) {
      for (const y of [16.8, 24.8, 30.2]) lathe(out, 'trim', at, [[y - 0.25, 1.62, 1.62], [y, 1.86, 1.86], [y + 0.25, 1.62, 1.62]], n, TRIM, { rotation: turn, capTop: false });
      lathe(out, 'trim', at, [[30.3, 1.5, 1.5], [30.9, 1.2, 1.2], [33, 1.1, 1.1], [39.4, 0.22, 0.22], [39.6, 0.36, 0.36], [39.9, 0.05, 0.05]], n, FRONT, { rotation: turn });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        pinnacle(out, [at[0] + 1.25 * Math.cos(a), at[1] + 1.25 * Math.sin(a)], 0.24, 30.4, 32.6, 34.8, 4);
      }
      if (detail === 3)
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * 2 * Math.PI;
          if (Math.cos(a) > 0.5) continue;
          const F = facade([at[0] + 1.52 * Math.cos(a), at[1] + 1.52 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
          for (const [y, Y] of [
            [25.6, 27.6],
            [27.9, 29.8],
            [17.6, 20.8],
            [21.1, 24.2],
          ])
            flat(out, 'trim', F, -0.36, 0.36, y, Y, 0.1, WARM);
        }
    } else lathe(out, 'trim', at, [[30.4, 1.5, 1.5], [39.6, 0, 0]], n, FRONT, { rotation: turn });
    // A stepped buttress stands before each turret.
    buttress(out, facade([WEST - 0.4, 0], [0, 1]), s * 6.55, 1.5, [[9, 2.2], [15.6, 1.7], [22, 1.2]], BASE, detail, FRONT);
  }
  // The ends of the aisles: raking parapets, four-light windows, battered outer buttresses.
  for (const s of [-1, 1]) {
    const F = W;
    block(out, WEST, Math.min(s * H, s * A), WEST + 1.4, Math.max(s * H, s * A), BASE, 15.6, FRONT);
    const top = [F.P(s * 8, 15.6, 0), F.P(s * A, 15.6, 0), F.P(s * A, 16.3, 0), F.P(s * 8, 18.2, 0)];
    quad4(out, 'stone', ...(s < 0 ? top.reverse() : top), FRONT);
    const back = [F.P(s * 8, 15.6, -1), F.P(s * A, 15.6, -1), F.P(s * A, 16.3, -1), F.P(s * 8, 18.2, -1)];
    quad4(out, 'stone', ...(s < 0 ? back : back.reverse()), FRONT);
    const cap = [F.P(s * 8, 18.2, 0.2), F.P(s * A, 16.3, 0.2), F.P(s * A, 16.3, -1.1), F.P(s * 8, 18.2, -1.1)];
    quad4(out, 'trim', ...(s < 0 ? cap.reverse() : cap), TRIM);
    light(out, F, s * 10.6, 7.6, 1.75, 9.6, detail, { rise: 2.5, lights: 4, transom: 8.9, frame: 0.45 });
    if (detail > 1) {
      bar(out, F, [s * 8.6, 16.2], [s * 14.6, 14.6], 0.1, 0.3, detail);
      arcade(out, F, s < 0 ? [-14, -8.9] : [8.9, 14], [12.9, 13.9], 9, 2, { fill: 0.6 });
    }
    buttress(out, F, s * 14, 1.7, [[7, 2.6], [11, 1.9], [14, 1.2]], BASE, detail, FRONT);
    buttress(out, facade([WEST + 0.8, s * A], [s, 0]), 0, 1.6, [[7.4, 2.1], [12, 1.4], [14.4, 0.7]], BASE, detail, FRONT);
    cone(out, [WEST + 0.4, s * 14], 0.75, 15.8, 23.4, detail);
    if (detail > 1) cone(out, [WEST + 1.2, s * 15], 0.42, 15.6, 18.6, detail, 6);
  }
  porches(out, detail);
}

/** The three vaulted porches under one long balustrade. */
function porches(out, detail) {
  const x = -93.1;
  const F = facade([x, 0], [0, 1]);
  const steps = pick(detail, 1, 1, 3, 6);
  const doors = [
    { u: 0, half: 3.45, spring: 2.7, rise: 3, span: [-6.4, 6.4] },
    { u: -10.3, half: 1.65, spring: 2.5, rise: 2.1, span: [-13.4, -6.4] },
    { u: 10.3, half: 1.65, spring: 2.5, rise: 2.1, span: [6.4, 13.4] },
  ];
  const top = 6.4;
  for (const { u, half, spring, rise, span } of doors) {
    if (detail === 0) {
      flat(out, 'trim', F, ...span, BASE, top, 0, FRONT);
      pane(out, 'glass', F, arch({ u, half, low: 0, spring, rise }, 1), 0.15, DARK);
      continue;
    }
    const o = arch({ u, half, low: 0, spring, rise }, steps),
      i = arch({ u, half: half - 0.45, low: 0, spring, rise: rise - 0.5 }, steps);
    pierced(out, 'trim', F, span, [BASE, top], o, 0, FRONT);
    reveal(out, 'trim', F, o, i, 0, -0.7, TRIM);
    reveal(out, 'trim', F, i, i, -0.7, -2.7, WARM);
    pane(out, 'glass', F, i, -2.68, u ? DARK : WARM);
    if (!u && detail > 0)
      for (const s of [-1, 1]) {
        const door = arch({ u: s * 0.95, half: 0.72, low: 0, spring: 2.6, rise: 0.9 }, pick(detail, 1, 1, 2, 3));
        pane(out, 'glass', F, door, -2.5, DOOR);
      }
    if (detail > 1) {
      const hood = arch({ u, half: half + 0.28, low: spring - 0.5, spring, rise: rise + 0.3 }, steps),
        inner = arch({ u, half, low: spring - 0.5, spring, rise }, steps);
      band(out, 'trim', F, hood, inner, 0.16, TRIM, detail === 3);
    }
  }
  quad4(out, 'trim', F.P(-13.4, top, 0), F.P(13.4, top, 0), F.P(13.4, top, -2.9), F.P(-13.4, top, -2.9), TRIM);
  for (const s of [-1, 1]) {
    const E = facade([x + 1.45, s * 13.4], [s, 0]);
    flat(out, 'stone', E, -1.45, 1.45, BASE, top, 0, FRONT);
  }
  if (detail === 0) return;
  parapet(out, F, -13.6, 13.6, 6.3, 7.5, 0.16, detail);
  if (detail > 1) {
    arcade(out, facade([x - 0.16, 0], [0, 1]), [-13.3, 13.3], [6.45, 7.4], detail === 3 ? 44 : 22, 2, { fill: 0.6 });
    for (const u of [-6.6, -4.1, 4.1, 6.6]) buttress(out, F, u, 0.7, [[5.6, 0.5]], BASE, detail, FRONT);
    if (detail === 3)
      for (const s of [-1, 1]) {
        fbox(out, 'trim', F, s * 5.3 - 0.35, s * 5.3 + 0.35, 3.8, 6, 0, 0.45, TRIM, { bottom: true });
        lathe(out, 'trim', [x - 0.25, s * 5.3], [[6, 0.42, 0.42], [7.9, 0.04, 0.04]], 4, TRIM, { rotation: Math.PI / 4 });
      }
  }
}

// ---------------------------------------------------------------------------------- nave

const NAVE = [WEST, -82, -75.2, -68.1, -61.3, -54.6, -47.6, -40.6, -33.8, -27, -20.2, -14];

function nave(out, detail) {
  block(out, WEST + 0.8, -H, -7, H, BASE, EAVE);
  roof(out, [WEST + 1.4, 0], [-7, 0], 2 * H, EAVE, RIDGE, [false, false], 0);
  for (const s of [-1, 1]) {
    const wall = s * A;
    block(out, WEST + 1, Math.min(s * H, wall), -13.9, Math.max(s * H, wall), BASE, AISLE);
    lean(out, WEST + 1, -13.9, wall, AISLE, s * H, LEAN);
    const F = facade([0, wall], [s, 0]),
      C = facade([0, s * H], [s, 0]);
    const U = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    if (detail > 0) {
      parapet(out, F, ...U(WEST + 1, -14), 15.8, 17.4, 0.25, detail);
      parapet(out, C, ...U(WEST + 1, -7.6), EAVE - 0.6, EAVE + 1.1, 0.35, detail);
    }
    if (detail > 1) {
      course(out, F, ...U(WEST + 1, -14), 5.6, detail, { h: 0.4, d: 0.35 });
      course(out, F, ...U(WEST + 1, -14), 1, detail, { h: 0.5, d: 0.3 });
    }
    for (let i = 0; i + 1 < NAVE.length; i++) {
      const [a, b] = [NAVE[i], NAVE[i + 1]],
        c = ((a + b) / 2) * s,
        w = Math.min(1, (b - a) / 6.8);
      if (detail > 0) splayed(out, F, c, 6.3, 1.45 * w, 11.2, detail, { rise: 2.25, lights: 3, transom: 9, wide: 0.65 });
      splayed(out, C, c, 20, 1.45 * w, 22.4, detail, { rise: 2.1, lights: 3, wide: 0.7 });
      if (detail > 1 && s > 0 && i !== 1) light(out, F, c, 0.2, 0.8, 2.6, detail, { rise: 0.9, glass: i === 9 ? DARK : WARM, frame: 0.24 });
    }
    for (const [i, x] of NAVE.entries()) {
      if (i === 0 || i === NAVE.length - 1) continue;
      if (detail > 1) buttress(out, C, x * s, 1.1, [[24.6, 0.6]], 18.6, detail);
      if (s < 0) {
        // North: deep old buttresses that end in pinnacles above the parapet.
        buttress(out, F, x * s, 1.7, [[5.6, 2.8], [10.4, 2.3], [14.4, 1.6]], BASE, detail);
        cone(out, [x, wall - 0.35], 0.72, detail > 1 ? 17.2 : 15, 24.2, detail, 8);
        if (detail > 1) block(out, x - 0.6, wall - 0.9, x + 0.6, wall + 0.4, 14.4, 17.3);
      } else {
        // South: Jackson's detached piers of 1909-12 with a long and a short raking strut.
        buttress(out, F, x * s, 1.5, [[14.6, 0.75]], BASE, detail);
        const z = wall + 4.4;
        block(out, x - 0.62, z, x + 0.62, z + 1.75, BASE, 8.6);
        if (detail > 1) {
          block(out, x - 0.8, z - 0.15, x + 0.8, z + 2.05, BASE, 2.2);
          const P = facade([x, z + 1.75], [1, 0]);
          tri(out, 'trim', P.P(-0.62, 8.6, 0), P.P(0.62, 8.6, 0), P.P(0, 9.9, 0), TRIM);
          tri(out, 'trim', P.P(0.62, 8.6, -1.75), P.P(-0.62, 8.6, -1.75), P.P(0, 9.9, -1.75), TRIM);
          quad4(out, 'trim', P.P(-0.62, 8.6, 0), P.P(0, 9.9, 0), P.P(0, 9.9, -1.75), P.P(-0.62, 8.6, -1.75), TRIM);
          quad4(out, 'trim', P.P(0, 9.9, 0), P.P(0.62, 8.6, 0), P.P(0.62, 8.6, -1.75), P.P(0, 9.9, -1.75), TRIM);
          pinnacle(out, [x, z + 1.2], 0.3, 9, 10.4, 12.9, 4);
          if (detail === 3) {
            flat(out, 'trim', P, -0.3, 0.3, 4.6, 7.6, 0.08, WARM);
            fbox(out, 'trim', P, -0.72, 0.72, 4, 4.3, 0, 0.18, TRIM, { bottom: true });
          }
        }
        const R = facade([x, wall + 0.6], [0, s]);
        flyer(out, R, 3.9, 8.7, 12.6, 0.36, detail, { drop: 0.9, sag: 0.5 });
        if (detail > 1) flyer(out, R, 3.9, 3.6, 7, 0.3, detail, { drop: 0.7, sag: 0.4 });
      }
    }
  }
}

// ---------------------------------------------------------------------------------- tower and transepts

function tower(out, detail) {
  const T = 46;
  block(out, -H, -H, H, H, 20, T);
  for (const F of sides4(-H, H, -H, H)) {
    course(out, F, -H, H, 35.6, detail, { h: 0.5, d: 0.35 });
    fbox(out, 'trim', F, -H - 0.25, H + 0.25, T - 0.6, T + 0.35, -0.4, 0.25, TRIM, { bottom: true });
    for (const s of [-1, 1]) if (detail > 0) fbox(out, 'stone', F, s * 6.6 - 0.95, s * 6.6 + 0.95, 26, T - 0.6, -0.1, 0.4, STONE, { bottom: true });
    for (const u of [-3.9, 0, 3.9]) {
      const [half, low, spring] = u ? [0.72, 36.6, 41.2] : [0.85, 36, 42.2];
      if (detail === 3) {
        // Two round orders round each louvred opening.
        const o = arch({ u, half: half + 0.75, low: low - 0.3, spring, round: true }, 4),
          m = arch({ u, half: half + 0.4, low: low - 0.3, spring, round: true }, 4),
          i = arch({ u, half, low: low - 0.3, spring, round: true }, 4);
        band(out, 'trim', F, o, m, 0.3, TRIM, true);
        band(out, 'trim', F, m, i, 0.16, STONE, false);
        pane(out, 'glass', F, i, 0.06, LOUVRE);
        for (let y = low + 0.4; y < spring; y += 0.8) flat(out, 'trim', F, u - half, u + half, y, y + 0.14, 0.12, WARM);
      } else light(out, F, u, low, half, spring, detail, { round: true, glass: LOUVRE, frame: 0.55 });
      if (detail > 1 && u) flat(out, 'glass', F, u * 0.75 - 0.2, u * 0.75 + 0.2, 30.4, 32.4, 0.12, LOUVRE);
    }
  }
  // Stair turret at the south-east corner.
  if (detail > 0) lathe(out, 'stone', [H - 0.9, H - 0.9], [[45.8, 1.4, 1.4], [47.8, 1.4, 1.4]], pick(detail, 4, 6, 8, 8), STONE, { rotation: Math.PI / 8, capTop: true });
}

function transepts(out, detail) {
  const ends = [-34, 34.7];
  block(out, -H, ends[0], H, ends[1], BASE, EAVE);
  roof(out, [0, ends[0] + 0.5], [0, ends[1] - 0.5], 2 * H, EAVE, RIDGE, [false, false], 0.15);
  for (const side of [-1, 1]) {
    // Aisles east and west of both arms.
    const wall = side * 13.95,
      high = side * H;
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [ends[0], -A] : [A, ends[1]];
      block(out, Math.min(wall, high), a, Math.max(wall, high), b, BASE, AISLE - 0.6);
      leanZ(out, a, b, wall, AISLE - 0.6, high, LEAN);
      const F = facade([wall, 0], [0, -side]),
        C = facade([high, 0], [0, -side]);
      const U = (z) => -side * z;
      const R = (p, q) => (U(p) < U(q) ? [U(p), U(q)] : [U(q), U(p)]);
      if (detail > 0) {
        parapet(out, F, ...R(a, b), AISLE - 1.2, AISLE + 0.3, 0.2, detail);
        parapet(out, C, ...R(a, b), EAVE - 0.6, EAVE + 0.7, 0.3, detail);
      }
      if (detail > 1) course(out, F, ...R(a, b), 10.6, detail, { h: 0.3, d: 0.3 });
      const w = (b - a - 2.2) / 3;
      for (let i = 0; i < 3; i++) {
        const z = s < 0 ? b - w * (i + 0.5) - 0.3 : a + w * (i + 0.5) + 0.3;
        light(out, C, U(z), 19.9, 0.95, 22.6, detail, { round: true, frame: 0.4, lights: detail === 3 && i === 0 ? 2 : 1 });
        const wide = side > 0 && s > 0;
        if (detail > 0) light(out, F, U(z), 5, wide ? 1.7 : 1.05, 8, detail, { round: true, frame: 0.42, lights: wide && detail === 3 ? 4 : 1 });
        if (detail > 1) light(out, F, U(z), 11.8, 0.4, 13.2, detail, { round: true, frame: 0.2 });
        if (detail > 1 && i < 2) {
          const q = s < 0 ? b - w * (i + 1) - 0.3 : a + w * (i + 1) + 0.3;
          buttress(out, F, U(q), 1.3, [[14.6, 0.6]], BASE, detail);
          buttress(out, C, U(q), 1, [[24.8, 0.4]], 18.4, detail);
        }
      }
      // The aisle's end wall under the sloping roof, and the square turret of the corner.
      const end = s < 0 ? ends[0] : ends[1];
      const p = [
        [wall, AISLE - 0.6, end],
        [high, AISLE - 0.6, end],
        [high, LEAN, end],
      ];
      tri(out, 'stone', ...(side * s > 0 ? p : p.reverse()), STONE);
      block(out, Math.min(high - side * 1.6, high + side * 0.9), Math.min(end - s * 2.4, end + s * 0.7), Math.max(high - side * 1.6, high + side * 0.9), Math.max(end - s * 2.4, end + s * 0.7), BASE, 30);
      block(out, Math.min(wall - side * 1.6, wall + side * 0.7), Math.min(end - s * 2.2, end + s * 0.6), Math.max(wall - side * 1.6, wall + side * 0.7), Math.max(end - s * 2.2, end + s * 0.6), BASE, side < 0 && s > 0 ? 19.4 : 17.4);
      if (detail > 1) {
        const [x0, x1] = [high - side * 1.6, high + side * 0.9];
        abox(out, 'trim', [Math.min(x0, x1) - 0.15, 29.8, Math.min(end - s * 2.4, end + s * 0.7) - 0.15], [Math.max(x0, x1) + 0.15, 30.3, Math.max(end - s * 2.4, end + s * 0.7) + 0.15], TRIM, { bottom: true });
      }
    }
  }
  for (const s of [-1, 1]) {
    const end = s < 0 ? ends[0] : ends[1];
    const F = facade([0, end], [s, 0]);
    tri(out, 'stone', F.P(-H, EAVE, 0), F.P(H, EAVE, 0), F.P(0, RIDGE + 0.8, 0), STONE);
    tri(out, 'stone', F.P(H, EAVE, -1), F.P(-H, EAVE, -1), F.P(0, RIDGE + 0.8, -1), STONE);
    for (const e of [-1, 1]) {
      const p = [F.P(e * H, EAVE + 0.2, 0.15), F.P(0, RIDGE + 1, 0.15), F.P(0, RIDGE + 1, -1.1), F.P(e * H, EAVE + 0.2, -1.1)];
      quad4(out, 'trim', ...(e < 0 ? p.reverse() : p), TRIM);
    }
    if (s < 0 && detail > 0) {
      disc(out, 'glass', F, 0, 28.4, 1.9, detail > 1 ? 0.05 : 0.12, pick(detail, 6, 8, 10, 20), GLASS);
      if (detail > 1) {
        ringOf(out, F, 0, 28.4, 2.1, 0.24, detail === 3 ? 20 : 10, 0.4);
        for (let i = 0; i < 6; i++) ringOf(out, F, 1.2 * Math.cos((i * Math.PI) / 3), 28.4 + 1.2 * Math.sin((i * Math.PI) / 3), 0.5, 0.15, detail === 3 ? 8 : 4, 0.14);
      }
    } else if (detail > 0) for (const u of [-1.6, 0, 1.6]) light(out, F, u, 26.8, 0.5, u ? 28.6 : 29.8, detail, { round: true, frame: 0.24 });
    for (const u of [-3, 3]) {
      light(out, F, u, 19.6, 1.1, 22.8, detail, { round: true, frame: 0.4, lights: 3 });
      if (detail > 0) light(out, F, u, 12.4, 1, 15.6, detail, { round: true, frame: 0.36, lights: detail === 3 ? 2 : 1 });
      if (detail > 0 && s < 0) light(out, F, u, 5, 1, 8, detail, { round: true, frame: 0.4, lights: detail === 3 ? 2 : 1 });
    }
    if (detail > 1) {
      buttress(out, F, 0, 1.6, [[17, 1.1], [24.6, 0.6]], BASE, detail);
      for (const y of [11.2, 18.3, 25.6]) course(out, F, -H + 1.6, H - 1.6, y, detail, { h: 0.3, d: 0.28 });
      if (s < 0) for (const u of [-11, 11]) light(out, F, u, 5, 0.9, 8, detail, { round: true, frame: 0.36 });
    }
  }
  // The slype against the south front, and the library over it.
  block(out, -14.2, 34.6, 13.5, 40.2, BASE, 9.2);
  lean(out, -14.4, 13.7, 40.5, 9.1, 34.7, 12.6);
  for (const s of [-1, 1]) {
    const x = s < 0 ? -14.2 : 13.5;
    const p = [
      [x, 9.2, 34.7],
      [x, 9.2, 40.2],
      [x, 12.5, 34.7],
    ];
    tri(out, 'stone', ...(s < 0 ? p : p.reverse()), STONE);
    if (detail > 0) light(out, facade([x, 37.4], [0, -s]), 0, 0.2, 1.4, 2.2, detail, { round: true, glass: DARK, frame: 0.4 });
  }
  if (detail > 1) {
    const S = facade([0, 40.2], [1, 0]);
    for (const u of [-11, -7, -3, 1, 5, 9]) light(out, S, u, 5.4, 0.6, 7, detail, { rise: 0.7, lights: detail === 3 ? 2 : 1 });
  }
}

/** The four corners beside the tower: over them the aisle roofs of two arms run together in a valley. */
function corners(out) {
  const foot = AISLE - 1;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [x, xi, z, zi] = [sx * 13.9, sx * H, sz * A, sz * H];
      block(out, Math.min(x, xi), Math.min(z, zi), Math.max(x, xi), Math.max(z, zi), BASE, foot);
      const low = [x, sx < 0 ? AISLE : AISLE - 0.6, z],
        inner = [xi, LEAN, zi],
        along = [x, LEAN, zi],
        across = [xi, LEAN, z];
      const turn = (points) => (sx * sz > 0 ? points : points.toReversed());
      tri(out, 'lead', ...turn([low, along, inner]), LEAD);
      tri(out, 'lead', ...turn([low, inner, across]), LEAD);
      quad4(out, 'stone', ...turn([[x, foot, z], [x, foot, zi], along, low]), STONE);
      quad4(out, 'stone', ...turn([[xi, foot, z], [x, foot, z], low, across]), STONE);
    }
}

// ---------------------------------------------------------------------------------- the east arm

const PRESBYTERY = [7.5, 15.7, 22.4, 29.2, EAST];
const RETRO = [35.4, 42.8, 49.9, 57];

function presbytery(out, detail) {
  block(out, 7, -H, EAST, H, BASE, EAVE);
  roof(out, [7, 0], [EAST - 0.4, 0], 2 * H, EAVE, RIDGE, [false, false], 0);
  for (const s of [-1, 1]) {
    const F = facade([0, s * A], [s, 0]),
      C = facade([0, s * H], [s, 0]);
    const U = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    block(out, 13.9, Math.min(s * H, s * A), 36, Math.max(s * H, s * A), BASE, 14.4);
    lean(out, 13.9, 36, s * A, 14.4, s * H, 17);
    if (detail > 0) {
      parapet(out, F, ...U(14, 36), 14, 15.7, 0.25, detail);
      parapet(out, C, ...U(7.6, EAST), EAVE - 0.6, EAVE + 1.1, 0.35, detail);
    }
    for (let i = 0; i + 1 < PRESBYTERY.length; i++) {
      const c = ((PRESBYTERY[i] + PRESBYTERY[i + 1]) / 2) * s;
      const w = Math.min(1.9, (PRESBYTERY[i + 1] - PRESBYTERY[i]) * 0.29);
      light(out, C, c, 18.6, w, 22, detail, { rise: 2.7, lights: 4, transom: 20.4, frame: 0.3 });
      if (i && detail > 0) light(out, F, c, 5, w, 9.8, detail, { rise: 2.7, lights: 4, transom: 7.8, frame: 0.3 });
    }
    for (const x of [15.7, 22.4, 29.2, EAST - 0.3]) {
      buttress(out, F, x * s, 1.4, [[7, 2.6], [14, 2]], BASE, detail);
      if (detail > 1) block(out, x - 0.65, Math.min(s * (A - 0.9), s * (A + 1)), x + 0.65, Math.max(s * (A - 0.9), s * (A + 1)), 13.6, 18.4);
      cone(out, [x, s * (A + 0.1)], 0.9, detail > 1 ? 18.4 : 14, 26.4, detail);
      if (detail > 1) {
        flyer(out, facade([x, s * H], [0, s]), 6.7, 17.2, 23.6, 0.34, detail, { drop: 1.1, sag: 1.4 });
        cone(out, [x, s * (H + 0.1)], 0.45, 26.8, 30.4, detail, 6);
      }
    }
  }
  // East gable over the retrochoir, with its great window and pinnacled turrets.
  const E = facade([EAST, 0], [0, -1]);
  tri(out, 'stone', E.P(-H, EAVE, 0), E.P(H, EAVE, 0), E.P(0, RIDGE + 1, 0), STONE);
  tri(out, 'stone', E.P(H, EAVE, -1), E.P(-H, EAVE, -1), E.P(0, RIDGE + 1, -1), STONE);
  for (const s of [-1, 1]) {
    const p = [E.P(s * H, EAVE + 0.2, 0.2), E.P(0, RIDGE + 1.3, 0.2), E.P(0, RIDGE + 1.3, -1.1), E.P(s * H, EAVE + 0.2, -1.1)];
    quad4(out, 'trim', ...(s < 0 ? p.reverse() : p), TRIM);
    const at = [EAST - 0.4, s * 7.2];
    lathe(out, 'stone', at, [[14, 1.35, 1.35], [28.6, 1.3, 1.3]], pick(detail, 4, 6, 8, 8), STONE, { rotation: Math.PI / 8, capTop: false });
    lathe(out, 'trim', at, detail > 1 ? [[28.6, 1.5, 1.5], [29.2, 1.5, 1.5], [30, 1, 1], [34.6, 0.08, 0.08]] : [[28.6, 1.4, 1.4], [34.6, 0, 0]], pick(detail, 4, 6, 8, 8), TRIM, { rotation: Math.PI / 8, capBottom: true });
  }
  light(out, E, 0, 17.8, 4, 21.4, detail, { rise: 4.9, lights: 7, transom: 20.4, frame: 0.4 });
  if (detail > 1) {
    light(out, E, 0, 28, 0.8, 30.4, detail, { rise: 1.2, glass: WARM });
    for (const s of [-1, 1]) light(out, E, s * 2.4, 27.6, 0.6, 28.8, detail, { rise: 1, glass: WARM });
    pinnacle(out, [EAST - 0.4, 0], 0.45, 34.4, 36.4, 38.8, 4);
  }
}

function retrochoir(out, detail) {
  const y = 12.6,
    x1 = 59.4;
  block(out, 35, -A, x1, A, BASE, y);
  // Three low roofs side by side behind the parapet.
  for (const [z, w, top] of [
    [0, 11, 17],
    [-10.2, 8.8, 15.4],
    [10.2, 8.8, 15.4],
  ])
    roof(out, [EAST, z], [x1 - 0.4, z], w, y, top, [false, true], 0);
  const E = facade([x1, 0], [0, -1]);
  for (const s of [-1, 1]) {
    const F = facade([0, s * A], [s, 0]);
    const U = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    parapet(out, F, ...U(35.4, x1), y - 0.3, 14.6, 0.25, detail);
    for (let i = 0; i < 3; i++) {
      const c = ((RETRO[i] + RETRO[i + 1]) / 2) * s;
      for (const e of detail === 1 ? [0] : detail ? [-1, 1] : []) light(out, F, c + e * 1.15, 4.6, detail === 1 ? 1.5 : 0.72, 8.8, detail, { rise: 1.6 });
      if (detail > 1) arcade(out, F, [c - 2.7, c + 2.7], [11, 12.8], 6, detail, { deep: 0.2 });
    }
    for (const x of RETRO) buttress(out, F, x * s, 1.4, [[6.4, 2.4], [12, 1.7]], BASE, detail);
    if (detail > 1) for (const x of RETRO) cone(out, [x, s * (A + 0.2)], 0.5, 13, 18.4, detail, 6);
    // Stair turret, and the square chapel beside the Lady Chapel.
    const at = [58.6, s * 14.2],
      n = pick(detail, 4, 6, 8, 8);
    lathe(out, 'stone', at, [[BASE, 2, 2], [18.4, 1.9, 1.9]], n, STONE, { rotation: Math.PI / 8, capTop: false });
    lathe(out, 'trim', at, detail > 1 ? [[18.4, 2.05, 2.05], [18.9, 2.05, 2.05], [19.1, 1.3, 1.3], [20.8, 1.25, 1.25]] : [[18.4, 1.9, 1.9], [20.6, 1, 1]], n, TRIM, { rotation: Math.PI / 8, capBottom: true, capTop: true });
    const [z0, z1] = s < 0 ? [-12.4, -5.6] : [5.4, 12.4];
    block(out, x1 - 0.2, z0, 63.7, z1, BASE, 14.8);
    abox(out, 'lead', [x1 - 1, 14.8, z0 + 0.3], [63.4, 15.2, z1 - 0.3], LEAD);
    for (const [G, a, b] of [
      [facade([63.7, 0], [0, -1]), s < 0 ? 5.9 : -12.1, s < 0 ? 12.1 : -5.7],
      [facade([0, s * 12.4], [s, 0]), Math.min(s * x1, s * 63.5), Math.max(s * x1, s * 63.5)],
    ]) {
      parapet(out, G, a - 0.2, b + 0.2, 14.6, 16.2, 0.2, detail);
      if (detail === 0) continue;
      const m = (a + b) / 2;
      if (detail === 1) {
        light(out, G, m, 5.4, 1.4, 8.4, detail, { rise: 1.6 });
        continue;
      }
      const n = b - a > 5 ? 6 : 4;
      light(out, G, m, 5.4, b - a > 5 ? 1.5 : 1, 8, detail, { rise: 1.7, lights: 3 });
      arcade(out, G, [a + 0.2, b - 0.2], [10.6, 13.3], n, detail, { deep: 0.3 });
      arcade(out, G, [a + 0.2, b - 0.2], [13.5, 14.6], n, detail, { deep: 0.2 });
      course(out, G, a, b, 4.9, detail);
      course(out, G, a, b, 10.4, detail);
    }
  }
  if (detail > 1) course(out, E, -5.4, 5.6, 14.7, detail);
}

function ladyChapel(out, detail) {
  const [x0, x1, z0, z1] = [59, 72.7, -5.6, 5.2];
  const c = (z0 + z1) / 2;
  block(out, x0, z0, x1, z1, BASE, 14);
  roof(out, [x0, c], [x1 - 0.5, c], 9.8, 14.2, 18.6, [false, true], 0);
  const E = facade([x1, c], [0, -1]);
  light(out, E, 0, 4.6, 3.1, 8.8, detail, { rise: 3.9, lights: 7, transom: 7, frame: 0.4 });
  parapet(out, E, -5.4, 5.4, 13.6, 15.4, 0.2, detail);
  for (const s of [-1, 1]) {
    const F = facade([0, s < 0 ? z0 : z1], [s, 0]);
    parapet(out, F, Math.min(s * 63.7, s * x1), Math.max(s * 63.7, s * x1), 13.6, 15.4, 0.2, detail);
    if (detail > 0) light(out, F, s * 68.1, 4.6, 2.5, 8.8, detail, { rise: 3.4, lights: 7, transom: 7, frame: 0.35 });
    buttress(out, F, s * 71.2, 1.3, [[7, 1.5], [12.4, 1.1]], BASE, detail);
    buttress(out, E, s * 4.7, 1.3, [[7, 1.6], [12.4, 1.1]], BASE, detail);
    cone(out, [x1 - 0.4, c + s * 5], 0.75, 14, 20.6, detail);
    if (detail > 1) {
      course(out, F, Math.min(s * 63.7, s * x1), Math.max(s * 63.7, s * x1), 4.1, detail);
      buttress(out, F, s * 64.6, 1.1, [[12.4, 1]], BASE, detail);
    }
  }
}

// ---------------------------------------------------------------------------------- levels

function skyline(out) {
  westFront(out, 0);
  block(out, WEST + 0.8, -H, EAST, H, BASE, EAVE);
  roof(out, [WEST + 1.4, 0], [EAST, 0], 2 * H, EAVE, RIDGE, [false, true], 0);
  block(out, WEST + 1, -A, 36, A, BASE, AISLE);
  for (const s of [-1, 1]) {
    lean(out, WEST + 1, 36, s * A, AISLE, s * H, LEAN);
    const F = facade([0, s * A], [s, 0]),
      C = facade([0, s * H], [s, 0]);
    for (const x of [-84, -74, -64, -54, -44, -34, -24]) pane(out, 'glass', C, arch({ u: x * s, half: 1.5, low: 19.8, spring: 22.4, rise: 1.7 }, 1), 0.15, GLASS);
    for (const x of [-82, -68, -54.6, -40.6, -27, 22]) {
      pane(out, 'glass', F, arch({ u: (x + 3.5) * s, half: 1.7, low: 6, spring: 11.4, rise: 1.9 }, 1), 0.15, GLASS);
      if (s < 0) lathe(out, 'trim', [x, s * (A + 0.6)], [[BASE, 1.3, 1.3], [16, 1.2, 1.2], [24, 0, 0]], 4, STONE, { rotation: Math.PI / 4 });
      else if (x < 0) lathe(out, 'trim', [x, s * (A + 5.2)], [[BASE, 1.1, 1.1], [9, 1, 1], [12.6, 0, 0]], 4, STONE, { rotation: Math.PI / 4 });
    }
    for (const x of [17, 34]) lathe(out, 'trim', [x, s * A], [[14, 1.2, 1.2], [26.4, 0, 0]], 4, TRIM, { rotation: Math.PI / 4 });
  }
  tower(out, 0);
  block(out, -H, -34, H, 34.7, BASE, EAVE);
  roof(out, [0, -34], [0, 34.7], 2 * H, EAVE, RIDGE, [true, true], 0);
  block(out, -13.95, -34, 13.95, 34.7, BASE, AISLE + 0.4);
  for (const s of [-1, 1]) {
    const end = s < 0 ? -34 : 34.7,
      F = facade([0, end], [s, 0]);
    for (const u of [-3, 3]) for (const [y, Y] of [[19.6, 23.6], [11, 16]]) flat(out, 'glass', F, u - 1.1, u + 1.1, y, Y, 0.15, GLASS);
    for (const x of [-H, H]) block(out, x - 1.3, Math.min(end - s * 2, end + s * 0.6), x + 1.3, Math.max(end - s * 2, end + s * 0.6), EAVE - 6, 30);
    for (const side of [-1, 1]) {
      const C = facade([side * H, 0], [0, -side]);
      for (const z of [18.5, 23.7, 29]) flat(out, 'glass', C, -side * s * z - 0.9, -side * s * z + 0.9, 19.9, 23.4, 0.15, GLASS);
    }
  }
  block(out, -14.2, 34.6, 13.5, 40.2, BASE, 10.5);
  block(out, 35, -A, 59.4, A, BASE, 14);
  roof(out, [EAST, 0], [59, 0], 11, 14, 17, [false, true], 0);
  block(out, 59, -12.4, 63.7, 12.4, BASE, 15.6);
  for (const s of [-1, 1]) {
    roof(out, [EAST, s * 10.2], [59, s * 10.2], 8.8, 14, 15.6, [false, true], 0);
    lathe(out, 'stone', [58.6, s * 14.2], [[BASE, 2, 2], [18.6, 2, 2], [20.8, 1, 1]], 6, STONE, { capTop: true });
    for (const x of [39, 46.3, 53.5]) pane(out, 'glass', facade([0, s * A], [s, 0]), arch({ u: x * s, half: 1.6, low: 4.6, spring: 8.6, rise: 1.8 }, 1), 0.15, GLASS);
    const at = [EAST - 0.4, s * 7.2];
    lathe(out, 'trim', at, [[14, 1.4, 1.4], [28.6, 1.4, 1.4], [34.6, 0, 0]], 4, STONE, { rotation: Math.PI / 4 });
  }
  pane(out, 'glass', facade([EAST, 0], [0, -1]), arch({ half: 4, low: 17.8, spring: 21.4, rise: 4.9 }, 2), 0.15, GLASS);
  ladyChapel(out, 0);
}

function build(out, detail) {
  westFront(out, detail);
  nave(out, detail);
  tower(out, detail);
  transepts(out, detail);
  corners(out);
  presbytery(out, detail);
  retrochoir(out, detail);
  ladyChapel(out, detail);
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
