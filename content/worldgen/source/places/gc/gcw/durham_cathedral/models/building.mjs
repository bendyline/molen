/**
 * Durham Cathedral: the great Norman church on the cliff over the Wear. A nave of seven bays with
 * round-headed windows and blind arches, two west towers in tiers of arcades, the tall Perpendicular
 * crossing tower, transepts with a polygonal stair turret on their west corners, the choir, and the
 * Chapel of the Nine Altars across the east end with its rose and the two big spires on its north
 * front. The Galilee chapel hangs over the river bank below the west front. On the south lie the
 * cloister with its four walks, the chapter house, the dormitory, the refectory library, the octagonal
 * kitchen and the deanery.
 *
 * Frame (footprint.json): the crossing tower stands at the origin, +X runs east along the nave and +Z
 * south. The plan is the mapped one, with the inner sides of the west towers moved out to what
 * photographs show; heights are read from photographs between the published 66 m and 44 m of the towers.
 * The west end stands over a steep bank: its walls go 15 m down.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, gableRoof, lathe, pointedArch, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.08 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const STONE = rgb('ae9b7c'),
  TRIM = rgb('b9a88b'),
  WARM = rgb('8b7a60'),
  SOOT = rgb('7c6e58'),
  DARK = rgb('3a342d'),
  LEAD = rgb('9d9aa0'),
  SLATE = rgb('87857d'),
  TOWER = rgb('9f8e72'),
  GLASS = rgb('363c44'),
  LAWN = rgb('66803f'),
  SASH = rgb('4c535a');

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

/** Four facades of an upright box, u = 0 at each middle: -x, +x, +z, -z. */
const sides4 = (x0, x1, z0, z1) => [
  { ...facade([x0, (z0 + z1) / 2], [0, 1]), half: (z1 - z0) / 2 },
  { ...facade([x1, (z0 + z1) / 2], [0, -1]), half: (z1 - z0) / 2 },
  { ...facade([(x0 + x1) / 2, z1], [1, 0]), half: (x1 - x0) / 2 },
  { ...facade([(x0 + x1) / 2, z0], [-1, 0]), half: (x1 - x0) / 2 },
];

const block = (out, x0, z0, x1, z1, y, Y, color = STONE, slot = 'stone') =>
  abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });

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

const BASE = -3,
  DEEP = -15; // the west end and the dormitory stand over the river bank
const H = 7.05, // half the high vessel
  A = 14.1, // half the width over the aisles
  EAVE = 24.2,
  RIDGE = 29.6,
  AISLE = 16.2,
  LEAN = 19.2;
const NAVE_WEST = -57.4,
  TRANSEPT = [-7.6, 7.4],
  ALTARS = [45, 60.3];

/** A string course: a moulding close up, a strip from farther off. */
const course = (out, F, a, b, y, detail, { h = 0.36, d = 0.32, color = TRIM } = {}) =>
  detail < 3 ? flat(out, 'trim', F, a, b, y - h / 2, y + h / 2, 0.14, color) : fbox(out, 'trim', F, a, b, y - h / 2, y + h / 2, 0, d, color, { bottom: true });

const span = (s, a, b) => (s < 0 ? [-b, -a] : [a, b]);
const slab = (out, slot, x0, z0, x1, z1, y, Y, color) => abox(out, slot, [Math.min(x0, x1), y, Math.min(z0, z1)], [Math.max(x0, x1), Y, Math.max(z0, z1)], color, { bottom: false });

/** A roof on a ridge along x or z without its gable triangles. */
const pitched = (out, a, b, width, eave, ridge, color = LEAD, ends = [false, false]) =>
  gableRoof(out, 'lead', a, b, width, eave, ridge, color, { overhang: 0, ends, endSlot: 'stone', endColor: STONE });

/** A gable wall: front, back and copings. */
function gable(out, F, u0, u1, y, top, detail, { thick = 0.9, color = STONE } = {}) {
  const m = (u0 + u1) / 2;
  tri(out, 'stone', F.P(u0, y, 0), F.P(u1, y, 0), F.P(m, top, 0), color);
  tri(out, 'stone', F.P(u1, y, -thick), F.P(u0, y, -thick), F.P(m, top, -thick), color);
  for (const [e, s] of [
    [u0, -1],
    [u1, 1],
  ]) {
    const p = [F.P(e, y, 0.14), F.P(m, top + 0.25, 0.14), F.P(m, top + 0.25, -thick - 0.1), F.P(e, y, -thick - 0.1)];
    quad4(out, 'trim', ...(s < 0 ? p.reverse() : p), TRIM);
    if (detail > 1) bar(out, F, [e, y + 0.05], [m, top], 0.1, 0.36, detail);
  }
}

/** A round-headed Norman window between nook shafts. */
const norman = (out, F, u, low, half, spring, detail, options) => light(out, F, u, low, half, spring, detail, { round: true, frame: half * 0.55, ...options });

/** Eaves on a row of corbels. */
function corbels(out, F, a, b, y, detail) {
  if (detail === 0) return;
  course(out, F, a, b, y, detail, { h: 0.45, d: 0.4 });
  if (detail < 3) return;
  const n = Math.round((b - a) / 1.15);
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    fbox(out, 'trim', F, u - 0.2, u + 0.2, y - 0.62, y - 0.2, 0, 0.32, TRIM, { bottom: true });
  }
}

// ---------------------------------------------------------------------------------- west towers and front

const TW = { x0: -69.6, x1: -56.8, z0: 5.5, z1: 17 };

function westTower(out, s, detail) {
  const z0 = Math.min(s * TW.z0, s * TW.z1),
    z1 = Math.max(s * TW.z0, s * TW.z1);
  const top = 44.2;
  block(out, TW.x0, z0, TW.x1, z1, DEEP, 42.6);
  for (const [f, F] of sides4(TW.x0, TW.x1, z0, z1).entries()) {
    const h = F.half,
      inner = f === (s > 0 ? 3 : 2), // over the nave
      east = f === 1;
    // The black open arcade under the cornice, and the tiers below it.
    const k = h - 2.9;
    if (detail < 2) {
      flat(out, 'glass', F, -k, k, 34.9, 38.4, 0.15, DARK);
      if (detail > 0) {
        for (const e of [-1, 1]) flat(out, 'stone', F, e * (h - 1.35) - 1, e * (h - 1.35) + 1, 34.9, 38.4, 0.12, SOOT);
        arcade(out, F, [-h + 0.4, h - 0.4], [30.6, 33.8], 6, 1, { round: true });
        arcade(out, F, [-k, k], [25.4, 29.6], east ? 3 : 2, 1, { round: true, glass: [0, 1, 2] });
      } else flat(out, 'glass', F, -1.8, 1.8, 25.6, 29, 0.15, DARK);
    } else {
      const tier = (y, Y, mid, options) => {
        arcade(out, F, [-h + 0.35, -k - 0.25], [y, Y], 2, detail, { round: true, ...options });
        arcade(out, F, [k + 0.25, h - 0.35], [y, Y], 2, detail, { round: true, ...options });
        arcade(out, F, [-k + 0.25, k - 0.25], [y, Y], mid, detail, { round: true, ...options, glass: options?.open ?? [] });
      };
      tier(25.4, 29.7, east ? 5 : 4, { open: east ? [0, 2, 4] : [1, 2] });
      tier(30.7, 33.9, 6, {});
      tier(34.8, 38.6, 6, { color: SOOT, back: DARK, open: [0, 1, 2, 3, 4, 5] });
      arcade(out, F, [-h + 0.4, h - 0.4], [39.5, 41], detail === 3 ? 16 : 10, 2, { round: true, fill: 0.62 });
      for (const y of [30.2, 34.35, 39.05, 41.6]) course(out, F, -h, h, y, detail, { h: 0.36, d: 0.42 });
      // The clasping strips at the corners.
      for (const e of [-1, 1]) flat(out, 'trim', F, e * k - 0.22, e * k + 0.22, 25.2, 41.4, 0.26, TRIM);
    }
    if (detail > 0) course(out, F, -h, h, 24.8, detail, { h: 0.5, d: 0.45 });
    // Parapet with its pierced battlements, then the corner and middle pinnacles.
    parapet(out, F, -h - 0.3, h + 0.3, 42.3, top, 0.3, detail, { teeth: 1.5 });
    if (detail > 1) {
      arcade(out, facade([F.P(0, 0, 0.3)[0], F.P(0, 0, 0.3)[2]], F.P(1, 0, 0).map((v, i) => v - F.P(0, 0, 0)[i]).filter((_, i) => i !== 1)), [-h + 1, h - 1], [42.5, 43.3], 14, 2, { fill: 0.55 });
      cone(out, [F.P(0, 0, 0)[0], F.P(0, 0, 0)[2]], 0.4, 43.4, 46.6, detail, 4);
    }
    if (inner || east) continue;
    for (const e of [-1, 1]) fbox(out, 'stone', F, e * (h - 1.35) - 1.35, e * (h - 1.35) + 1.35, DEEP, 24.6, -0.1, 0.35, STONE, { bottom: true });
    if (detail === 0) continue;
    norman(out, F, 0, 8, 0.85, 11.4, detail);
    if (detail > 1) {
      norman(out, F, 0, 13.7, 1, 17.4, detail, { glass: WARM });
      flat(out, 'glass', F, -0.22, 0.22, 14.6, 16.4, 0.14, DARK);
      norman(out, F, 0, 20.6, 0.62, 22.8, detail);
      course(out, F, -h, h, 12.9, detail, { h: 0.3, d: 0.4 });
      course(out, F, -h, h, 19.4, detail, { h: 0.3, d: 0.4 });
      course(out, F, -h, h, 6.6, detail, { h: 0.34, d: 0.42 });
      if (f !== 0) arcade(out, F, [-h + 2.9, h - 2.9], [0.9, 4.8], 2, detail, { round: true });
    }
  }
  for (const x of [TW.x0 + 0.5, TW.x1 - 0.5])
    for (const z of [z0 + 0.5, z1 - 0.5]) {
      if (detail > 1) {
        abox(out, 'trim', [x - 0.95, 42.3, z - 0.95], [x + 0.95, 45.6, z + 0.95], TRIM, { bottom: true });
        pinnacle(out, [x, z], 0.68, 45.6, 46.4, 49, detail === 3 ? 8 : 4);
        if (detail === 3) for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) lathe(out, 'trim', [x + a * 0.75, z + c * 0.75], [[45.6, 0.26, 0.26], [47.2, 0.03, 0.03]], 4, TRIM, { rotation: Math.PI / 4 });
      } else lathe(out, 'trim', [x, z], [[42.3, 1.3, 1.3], [45.6, 1.2, 1.2], [49, 0, 0]], 4, TRIM, { rotation: Math.PI / 4 });
    }
  // The lead roof behind the parapet.
  quad4(out, 'lead', [TW.x0, 42.75, z1], [TW.x1, 42.75, z1], [TW.x1, 42.75, z0], [TW.x0, 42.75, z0], LEAD);
}

function westFront(out, detail) {
  const x = -68.2;
  const F = facade([x, 0], [0, 1]);
  slab(out, 'stone', x, -5.5, NAVE_WEST, 5.5, DEEP, 27.4, STONE);
  light(out, F, 0, 12.6, 3.4, 17.6, detail, { rise: 4.9, lights: 7, transom: 15.4, frame: 0.5, circles: detail === 3 ? [[0, 2.7, 1.1], [-1.6, 0.9, 0.8], [1.6, 0.9, 0.8]] : [] });
  if (detail > 1) {
    const steps = detail === 3 ? 6 : 3;
    const o = arch({ u: 0, half: 5.2, low: 12, spring: 18.2, round: true }, steps),
      i = arch({ u: 0, half: 4.5, low: 12, spring: 18.2, round: true }, steps);
    band(out, 'trim', F, o, i, 0.55, TRIM, true);
    reveal(out, 'trim', F, i, i, 0.55, 0, WARM);
    arcade(out, F, [-5.4, 5.4], [24.6, 27], 11, detail, { deep: 0.3 });
    course(out, F, -5.5, 5.5, 24.2, detail);
    parapet(out, F, -5.5, 5.5, 27.1, 28.3, 0.3, detail, { teeth: 1.6 });
  }
  const G = facade([x + 3, 0], [0, 1]);
  gable(out, G, -5.5, 5.5, 27.3, 34, detail);
  if (detail > 0) for (const [u, Y] of detail > 1 ? [[-1.5, 30.4], [0, 31.8], [1.5, 30.4]] : [[0, 31.4]]) light(out, G, u, 28.3, detail > 1 ? 0.45 : 1.5, Y - 0.8, detail, { rise: 0.8, glass: DARK });
}

function galilee(out, detail) {
  const [x0, x1, z0, z1] = [-84.9, -68.6, -12.6, 11.8];
  slab(out, 'stone', x0, z0, x1, z1, DEEP, 9.6, STONE);
  const mid = [-6.4, 7.5];
  slab(out, 'stone', x0 + 1.2, mid[0], x1, mid[1], 9, 11.7, STONE);
  pitched(out, [x0 + 1.2, 0.55], [x1, 0.55], 13.9, 11.7, 13, LEAD, [true, false]);
  for (const [a, b] of [
    [z0 + 0.4, mid[0]],
    [mid[1], z1 - 0.4],
  ])
    quad4(out, 'lead', [x0 + 0.4, 9.75, b], [x1, 9.75, b], [x1, 9.75, a], [x0 + 0.4, 9.75, a], LEAD);
  const W = facade([x0, 0], [0, 1]);
  parapet(out, W, z0 - 0.3, z1 + 0.3, 9.3, 10.9, 0.3, detail, { teeth: 1.5 });
  for (const u of [-9.6, -4.6, 0.3, 5.2, 9.7]) if (detail > 0) light(out, W, u, 3.4, 1.35, 5.8, detail, { rise: 1.4, lights: 3 });
  // Buttresses down the bank.
  for (const u of [-11.9, -7.1, -2.2, 2.8, 7.5, 11.1]) buttress(out, W, u, 1.6, [[-7, 3], [2.4, 1.9], [7.4, 1]], DEEP, detail);
  for (const s of [-1, 1]) {
    const F = facade([0, s < 0 ? z0 : z1], [s, 0]);
    parapet(out, F, ...span(s, x0 - 0.3, x1), 9.3, 10.9, 0.3, detail, { teeth: 1.5 });
    for (const x of [-81.2, -76.4, -72.2]) {
      if (detail > 0) light(out, F, s * x, 4, 1.1, 6.2, detail, { rise: 1.2, lights: 3 });
      if (detail > 1) buttress(out, F, s * (x + 2.2), 0.9, [[3, 1.1], [7.4, 0.7]], DEEP, detail);
    }
    if (detail > 1) for (const x of [-79, -74]) light(out, facade([0, s < 0 ? mid[0] : mid[1]], [s, 0]), s * x, 10, 0.8, 10.7, detail, { rise: 0.6, lights: 3 });
    if (detail > 1) course(out, F, ...span(s, x0, x1), 2.6, detail, { h: 0.4, d: 0.36 });
  }
  if (detail > 1) {
    course(out, W, z0, z1, 2.6, detail, { h: 0.4, d: 0.36 });
    light(out, facade([0, z0], [-1, 0]), 73.9, 0.3, 0.9, 2, detail, { rise: 1.2, glass: DARK });
  }
}

// ---------------------------------------------------------------------------------- nave and choir

/** One side of an arm between x0 and x1, in n bays: aisle, lean-to roof, clerestory. */
function arm(out, s, x0, x1, n, detail, { choir = false } = {}) {
  const wall = s * A;
  slab(out, 'stone', x0, s * H, x1, wall, BASE, AISLE, STONE);
  lean(out, x0, x1, wall + s * 0.35, AISLE + 0.05, s * H, LEAN);
  const F = facade([0, wall], [s, 0]),
    C = facade([0, s * H], [s, 0]);
  corbels(out, F, ...span(s, x0, x1), AISLE - 0.15, detail);
  corbels(out, C, ...span(s, x0, x1), EAVE - 0.2, detail);
  const step = (x1 - x0) / n,
    sheltered = s > 0 && !choir; // the cloister stands against it
  if (detail > 1) {
    course(out, F, ...span(s, x0, x1), 12.3, detail, { h: 0.3, d: 0.3 });
    if (!sheltered) course(out, F, ...span(s, x0, x1), 5.4, detail, { h: 0.34, d: 0.32 });
    course(out, C, ...span(s, x0, x1), 20, detail, { h: 0.26, d: 0.26 });
  }
  for (let i = 0; i < n; i++) {
    const c = s * (x0 + step * (i + 0.5));
    if (choir) {
      if (detail > 0) light(out, F, c, 6.2, 1.45, 9.6, detail, { rise: 2.2, lights: 4, frame: 0.34, circles: detail === 3 ? [[0, 0.8, 0.5]] : [] });
      norman(out, C, c, 20.4, 0.7, 22.4, detail);
    } else {
      if (detail > 0) norman(out, F, c, sheltered ? 7.6 : 6.4, 0.86, 9.9, detail, { frame: 0.62 });
      norman(out, C, c, 20.3, 0.82, 22.3, detail, { frame: 0.5 });
    }
    if (detail > 1) {
      for (const e of choir ? [-0.5, 0.5] : [0]) norman(out, F, c + e, 13.2, choir ? 0.34 : 0.5, 14.5, detail);
      if (!sheltered) arcade(out, F, [c - 2.5, c + 2.5], [0.9, 4.9], 2, detail, { round: true, deep: 0.3 });
    }
    if (i && detail === 1) flat(out, 'trim', F, s * (x0 + step * i) - 0.6, s * (x0 + step * i) + 0.6, BASE, AISLE - 0.4, 0.14, TRIM);
    if (i && detail > 1) {
      const u = s * (x0 + step * i);
      fbox(out, 'stone', F, u - 0.75, u + 0.75, BASE, AISLE - 0.4, -0.1, 0.42, STONE, { bottom: true });
      fbox(out, 'stone', C, u - 0.55, u + 0.55, LEAN - 0.6, EAVE - 0.4, -0.1, 0.36, STONE, { bottom: true });
    }
  }
}

function northPorch(out, detail) {
  const F = facade([-45.6, -17.6], [-1, 0]);
  slab(out, 'stone', -49.6, -17.6, -41.6, -A + 0.1, BASE, 7, STONE);
  pitched(out, [-45.6, -17], [-45.6, -A + 0.1], 8, 7, 10.6, LEAD);
  gable(out, F, -4, 4, 7, 11.2, detail);
  if (detail === 0) return;
  for (const [k, half] of detail > 1 ? [[0, 2.5], [1, 2], [2, 1.5]] : [[0, 2.1]]) {
    const o = arch({ u: 0, half: half + 0.5, low: 0, spring: 3.6, round: true }, pick(detail, 1, 2, 3, 5)),
      i = arch({ u: 0, half, low: 0, spring: 3.6, round: true }, pick(detail, 1, 2, 3, 5));
    band(out, 'trim', F, o, i, 0.55 - k * 0.15, k % 2 ? STONE : TRIM, detail === 3);
    if (k === 2 || detail === 1) pane(out, 'glass', F, i, 0.1, DARK);
  }
  for (const u of [-3.6, 3.6]) buttress(out, F, u, 0.9, [[5.8, 0.6]], BASE, detail);
}

function northAndSouthSides(out, detail) {
  // The high vessel from the west front to the east wall.
  block(out, NAVE_WEST - 0.4, -H, ALTARS[0] + 1, H, BASE, EAVE);
  pitched(out, [NAVE_WEST - 8, 0], [-5, 0], 2 * H + 0.6, EAVE, RIDGE, SLATE);
  pitched(out, [5, 0], [ALTARS[1] - 0.8, 0], 2 * H + 0.6, EAVE, RIDGE, SLATE);
  for (const s of [-1, 1]) {
    arm(out, s, NAVE_WEST - 0.4, TRANSEPT[0], 7, detail);
    arm(out, s, 14.9, ALTARS[0], 4, detail, { choir: true });
    if (detail > 0) {
      const C = facade([0, s * H], [s, 0]);
      norman(out, C, s * 11.2, 20.4, 0.7, 22.4, detail);
    }
  }
  northPorch(out, detail);
}

// ---------------------------------------------------------------------------------- crossing tower

function tower(out, detail) {
  const [low, high] = [8, 6.7];
  block(out, -low, -low, low, low, 20, 32.6);
  block(out, -low + 0.35, -low + 0.35, low - 0.35, low - 0.35, 32, 53.2, TOWER);
  block(out, -high, -high, high, high, 53, 64.2, TOWER);
  quad4(out, 'trim', [-low, 32.6, low], [low, 32.6, low], [low, 32.6, -low], [-low, 32.6, -low], TRIM);
  quad4(out, 'trim', [-low + 0.35, 53.2, low - 0.35], [low - 0.35, 53.2, low - 0.35], [low - 0.35, 53.2, -low + 0.35], [-low + 0.35, 53.2, -low + 0.35], TRIM);
  quad4(out, 'lead', [-high, 64.2, high], [high, 64.2, high], [high, 64.2, -high], [-high, 64.2, -high], LEAD);
  const d1 = low - 0.35;
  for (const [f, F] of sides4(-d1, d1, -d1, d1).entries()) {
    const U = sides4(-high, high, -high, high)[f];
    for (const u of [-1.75, 1.75]) {
      light(out, F, u, 33.8, detail ? 1 : 1.2, 44.6, detail, { rise: 1.9, lights: 2, glass: DARK, frame: 0.32, transom: 39 });
      if (detail > 1) {
        bar(out, F, [u - 1, 40.2], [u + 1, 40.2], 0.14, 0.24, detail);
        flat(out, 'trim', F, u - 0.95, u + 0.95, 39, 40.2, 0.1, WARM);
        // Ogee hood and its finial.
        bar(out, F, [u - 1.3, 45.6], [u, 48.2], 0.2, 0.26, 2);
        bar(out, F, [u, 48.2], [u + 1.3, 45.6], 0.2, 0.26, 2);
        flat(out, 'trim', F, u - 0.12, u + 0.12, 48, 50.4, 0.22, TRIM);
      }
      light(out, U, u * 1.12, 54.6, 1.1, 58.2, detail, { rise: 1.7, lights: 2, glass: DARK, frame: 0.3, transom: detail === 3 ? 56.4 : undefined });
      if (detail > 1) {
        bar(out, U, [u * 1.12 - 1.4, 59.2], [u * 1.12, 61.6], 0.2, 0.24, 2);
        bar(out, U, [u * 1.12, 61.6], [u * 1.12 + 1.4, 59.2], 0.2, 0.24, 2);
      }
    }
    // Corner buttresses, stepping in with the stages, and the shaft in the middle.
    for (const s of [-1, 1]) {
      if (detail === 0) continue;
      buttress(out, F, s * (d1 - 1.15), 1.7, detail > 1 ? [[33.5, 1.15], [41, 1.05], [48.6, 0.85], [51.6, 0.6]] : [[50.6, 1]], 24, detail, TOWER);
      buttress(out, U, s * (high - 0.9), 1.4, [[62.6, 0.6]], 53, detail, TOWER);
      if (detail > 1) {
        cone(out, [F.P(s * (d1 - 1.15), 0, 0.5)[0], F.P(s * (d1 - 1.15), 0, 0.5)[2]], 0.34, 51.8, 56.6, detail, 4);
        for (const e of [3.7, 4.7]) {
          flat(out, 'trim', F, s * e - 0.32, s * e + 0.32, 35, 49.8, 0.12, WARM);
          if (detail === 3) for (const y of [38.6, 43.4, 48.4]) fbox(out, 'trim', F, s * e - 0.34, s * e + 0.34, y, y + 0.35, 0, 0.3, TRIM, { bottom: true });
        }
      }
    }
    if (detail > 1) {
      buttress(out, F, 0, 0.6, [[50.8, 0.5]], 33, detail, TOWER);
      buttress(out, U, 0, 0.5, [[63.4, 0.36]], 53.2, detail, TOWER);
      course(out, F, -d1, d1, 33.2, detail, { h: 0.45, d: 0.4 });
      course(out, F, -d1, d1, 50.9, detail, { h: 0.45, d: 0.6 });
      arcade(out, F, [-d1 + 0.6, d1 - 0.6], [51.3, 52.7], detail === 3 ? 22 : 12, 2, { fill: 0.6 });
      course(out, F, -d1, d1, 53, detail, { h: 0.4, d: 0.6 });
    } else if (detail === 1) course(out, F, -d1, d1, 52, detail, { h: 1.2 });
    // The pierced battlements.
    if (detail === 2) {
      parapet(out, U, -high - 0.35, high + 0.35, 63.6, 65.4, 0.35, 2);
      for (const u of [-5.7, -2.85, 0, 2.85, 5.7]) fbox(out, 'trim', U, u - (Math.abs(u) > 5 ? 1.3 : 0.75), u + (Math.abs(u) > 5 ? 1.3 : 0.75), 65.3, 66.4, -0.05, 0.35, TRIM);
    } else if (detail === 3) {
      const P = sides4(-high - 0.35, high + 0.35, -high - 0.35, high + 0.35)[f];
      course(out, U, -high, high, 63.7, detail, { h: 0.5, d: 0.5 });
      for (const s of [-1, 1]) fbox(out, 'trim', P, s * (high - 0.7) - 0.9, s * (high - 0.7) + 0.9, 63.8, 66.4, -0.6, 0, TRIM, { bottom: true });
      const n = 7,
        w = (2 * (high - 1.6)) / n;
      for (let i = 0; i < n; i++) {
        const u = -high + 1.6 + w * (i + 0.5);
        fbox(out, 'trim', P, u - w * 0.5, u + w * 0.5, 63.8, 64.5, -0.45, -0.05, TRIM, { bottom: true });
        for (const e of [-0.42, 0, 0.42]) fbox(out, 'trim', P, u + e * w - 0.11, u + e * w + 0.11, 64.5, i % 2 ? 65.2 : 65.8, -0.38, -0.1, TRIM);
        fbox(out, 'trim', P, u - w * 0.5, u + w * 0.5, i % 2 ? 65.2 : 65.8, i % 2 ? 65.6 : 66.4, -0.45, -0.05, TRIM, { bottom: true });
      }
    } else fbox(out, 'trim', U, -high - 0.35, high + 0.35, 63.6, 66.2, -0.4, 0.35, TRIM, { bottom: true });
  }
}

// ---------------------------------------------------------------------------------- transepts

function transepts(out, detail) {
  const [x0, x1] = TRANSEPT,
    cx = (x0 + x1) / 2,
    ends = [-27.6, 27.2];
  block(out, x0, ends[0], x1, ends[1], BASE, EAVE);
  pitched(out, [cx, ends[0] + 0.6], [cx, -5], x1 - x0 + 0.6, EAVE, RIDGE, SLATE);
  pitched(out, [cx, 5], [cx, ends[1] - 0.6], x1 - x0 + 0.6, EAVE, RIDGE, SLATE);
  for (const s of [-1, 1]) {
    const end = s < 0 ? ends[0] : ends[1];
    const F = facade([cx, end], [s, 0]);
    const [a, b] = s < 0 ? [end, -A] : [A, end];
    // The aisle on the east side.
    slab(out, 'stone', x1, a, 14.9, b, BASE, 15.4, STONE);
    leanZ(out, a, b, 15.1, 15.4, x1, LEAN);
    const p = [
      [14.9, 15.4, end],
      [x1, 15.4, end],
      [x1, LEAN, end],
    ];
    tri(out, 'stone', ...(s > 0 ? p : p.reverse()), STONE);
    const E = facade([14.9, 0], [0, -1]),
      CE = facade([x1, 0], [0, -1]),
      CW = facade([x0, 0], [0, 1]);
    const w = (b - a) / 2;
    if (detail > 0) {
      corbels(out, E, -b, -a, 15.2, detail);
      corbels(out, CE, -b, -a, EAVE - 0.2, detail);
      corbels(out, CW, a + (s < 0 ? 5 : 0), b - (s > 0 ? 5 : 0), EAVE - 0.2, detail);
      for (let i = 0; i < 2; i++) {
        const z = a + w * (i + 0.5);
        if (s < 0) light(out, E, -z, 5.6, 1.2, 9, detail, { rise: 1.8, lights: 3 });
        else norman(out, E, -z, 5.8, 0.9, 9.4, detail);
        norman(out, CE, -z, 20.4, 0.7, 22.4, detail);
        if (i !== (s < 0 ? 0 : 1)) norman(out, CW, z, 6.4, 0.95, 9.8, detail);
        norman(out, CW, z + (s < 0 ? 2.2 : -2.2), 20.3, 0.7, 22.4, detail);
      }
      if (detail > 1) {
        for (const z of [a + w * (s < 0 ? 0.9 : 0.3), a + w * (s < 0 ? 1.7 : 1.1)]) norman(out, CW, z, 12.6, 0.62, 15, detail);
        for (const y of [11.6, 18.4]) course(out, CW, a, b, y, detail, { h: 0.3, d: 0.3 });
        buttress(out, E, -(a + w), 1.3, [[14, 0.6]], BASE, detail);
        course(out, E, -b, -a, 5, detail, { h: 0.3, d: 0.3 });
      }
    }
    // The front: a tall traceried window under a row of blind arches and a low gable.
    const flip = (u) => s * u; // u of a point at frame x = cx + u
    const m = 1.05;
    light(out, F, flip(m), 5, 2.75, 14, detail, { rise: 5, lights: 6, transom: 9.6, frame: 0.6, circles: detail === 3 ? [[0, 2.7, 1.1], [-1.3, 0.8, 0.8], [1.3, 0.8, 0.8]] : [] });
    if (detail > 1) {
      arcade(out, F, ...[[Math.min(flip(m - 3.4), flip(m + 3.4)), Math.max(flip(m - 3.4), flip(m + 3.4))]], [22.7, 25.8], 6, detail, { round: true, deep: 0.32 });
      course(out, F, -7.5, 7.5, 22.2, detail, { h: 0.34, d: 0.36 });
      course(out, F, -7.5, 7.5, 4.6, detail, { h: 0.34, d: 0.36 });
      for (const e of [-2.8, 2.8]) ringOf(out, F, flip(m + e), 20.6, 1, 0.2, detail === 3 ? 12 : 6, 0.3);
      if (s < 0) arcade(out, F, [Math.min(flip(m - 2.4), flip(m + 2.4)), Math.max(flip(m - 2.4), flip(m + 2.4))], [0.8, 4.2], 4, detail, { round: true });
    }
    slab(out, 'stone', cx + m - 3.6, end - s * 0.9, cx + m + 3.6, end, EAVE - 0.1, 26.3, STONE);
    gable(out, F, Math.min(flip(m - 3.6), flip(m + 3.6)), Math.max(flip(m - 3.6), flip(m + 3.6)), 26.2, 29.6, detail);
    // The aisle's end: a raking head, a small pair of windows over a Gothic one.
    const v = flip(11.15 - cx);
    if (detail > 0 && s < 0) {
      light(out, F, v, 5, 1.3, 8.6, detail, { rise: 1.9, lights: 3, frame: 0.4 });
      if (detail > 1) {
        for (const e of [-0.6, 0.6]) norman(out, F, v + e, 12.2, 0.4, 13.2, detail);
        course(out, F, v - 3.7, v + 3.7, 11.2, detail, { h: 0.3, d: 0.3 });
        course(out, F, v - 3.7, v + 3.7, 4.6, detail, { h: 0.3, d: 0.3 });
        arcade(out, F, [v - 2.6, v + 2.6], [0.8, 4.2], 3, detail, { round: true });
        arcade(out, F, [v - 3.2, v + 3.2], [14, 15.3], 7, 2, { round: true });
      }
    }
    if (detail > 0) {
      buttress(out, F, flip(14.1 - cx), 1.5, [[14.4, 0.7]], BASE, detail);
      buttress(out, F, flip(x1 - 0.4 - cx), 1.6, [[21.8, 0.7]], BASE, detail);
    }
    // The square turret at the east corner and the polygonal one at the west.
    slab(out, 'stone', x1 - 2.6, end - s * 2.4, x1 + 0.15, end + s * 0.35, EAVE - 0.5, 32, STONE);
    const at = [x0 + 2.35, end - s * 2.4],
      n = pick(detail, 4, 6, 8, 8),
      turn = Math.PI / n;
    lathe(out, 'stone', at, [[22, 3.05, 3.05], [32, 2.95, 2.95]], n, STONE, { rotation: turn, capTop: true, capBottom: true });
    if (detail > 0) {
      // The corner below it.
      buttress(out, F, flip(x0 + 1.2 - cx), 2.6, [[21, 0.5]], BASE, detail);
      buttress(out, CW, end - s * 1.6, 2.6, [[21, 0.45]], BASE, detail);
    }
    if (detail < 2) {
      lathe(out, 'trim', at, [[31.6, 3.2, 3.2], [33.4, 3.2, 3.2]], n, TRIM, { rotation: turn, capTop: true, capBottom: true });
      slab(out, 'trim', x1 - 2.8, end - s * 2.6, x1 + 0.35, end + s * 0.55, 31.6, 33.4, TRIM);
      continue;
    }
    for (const y of [26, 28.9, 32]) lathe(out, 'trim', at, [[y - 0.2, 3, 3], [y, 3.25, 3.25], [y + 0.2, 3, 3]], n, TRIM, { rotation: turn });
    lathe(out, 'trim', at, [[32.1, 3.1, 3.1], [33.4, 3.1, 3.1], [33.4, 2.75, 2.75], [32.3, 2.75, 2.75]], n, TRIM, { rotation: turn });
    quad4(out, 'lead', [at[0] - 2.2, 32.4, at[1] + 2.2], [at[0] + 2.2, 32.4, at[1] + 2.2], [at[0] + 2.2, 32.4, at[1] - 2.2], [at[0] - 2.2, 32.4, at[1] - 2.2], LEAD);
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * 2 * Math.PI,
        r = 3 * Math.cos(Math.PI / 8);
      const T = facade([at[0] + r * Math.cos(t), at[1] + r * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);
      norman(out, T, 0, 29.3, 0.45, 30.7, detail, { glass: DARK });
      if (detail === 3) for (const [y, Y] of [[23.2, 25], [26.4, 28]]) norman(out, T, 0, y, 0.6, Y - 0.1, 2, { glass: WARM });
      if (detail === 3) lathe(out, 'trim', [at[0] + 3.05 * Math.cos(t + Math.PI / 8), at[1] + 3.05 * Math.sin(t + Math.PI / 8)], [[33.2, 0.22, 0.22], [34.7, 0.03, 0.03]], 4, TRIM);
    }
    const q = [x1 - 1.22, end - s * 1.02];
    abox(out, 'trim', [q[0] - 1.55, 31.8, q[1] - 1.55], [q[0] + 1.55, 33.3, q[1] + 1.55], TRIM, { bottom: true });
    for (const T of sides4(q[0] - 1.38, q[0] + 1.38, q[1] - 1.38, q[1] + 1.38)) {
      norman(out, T, 0, 29.2, 0.42, 30.6, detail, { glass: DARK });
      course(out, T, -1.4, 1.4, 28.4, detail, { h: 0.28, d: 0.2 });
    }
    if (detail === 3) for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) lathe(out, 'trim', [q[0] + i * 1.35, q[1] + j * 1.35], [[33.2, 0.24, 0.24], [34.7, 0.03, 0.03]], 4, TRIM, { rotation: Math.PI / 4 });
  }
}

// ---------------------------------------------------------------------------------- Nine Altars

function nineAltars(out, detail) {
  const [x0, x1] = ALTARS,
    cx = (x0 + x1) / 2,
    Z = 21.8,
    top = 24.4;
  block(out, x0, -Z, x1, Z, BASE, top);
  pitched(out, [cx, -Z + 0.7], [cx, Z - 0.7], x1 - x0 + 0.5, top, 29.9, SLATE);
  // North and south fronts between their turrets.
  for (const s of [-1, 1]) {
    const F = facade([cx, s * Z], [s, 0]);
    if (s < 0) light(out, F, 0, 4.2, 4.3, 12.4, detail, { rise: 8, lights: 6, frame: 0.7, transom: 8.4, circles: detail === 3 ? [[0, 4.3, 2], [-2.1, 1.4, 1.3], [2.1, 1.4, 1.3], [0, 7, 0.6]] : detail === 2 ? [[0, 4.3, 2]] : [] });
    else for (const u of [-2.3, 2.3]) light(out, F, u, 5, 1.7, 14, detail, { rise: 3.6, lights: 2, frame: 0.6, transom: 9.6 });
    slab(out, 'stone', x0 + 1, s * (Z - 1), x1 - 1, s * Z, top - 0.1, 27.2, STONE);
    gable(out, F, -5.6, 5.6, 27.1, 31.6, detail);
    if (detail > 1) {
      arcade(out, F, [-5, 5], [24.2, 26.9], 5, detail, { deep: 0.45, glass: detail === 3 ? [0, 1, 2, 3, 4] : [] });
      arcade(out, F, [-2, 2], [27.6, 29.5], 3, 2, { fill: 0.7 });
      course(out, F, -5.6, 5.6, 23.8, detail);
      course(out, F, -5.6, 5.6, 3.6, detail);
    }
    // Big spires on the north, slim ones on the south.
    for (const x of [44.8, 61]) {
      const n = pick(detail, 4, 6, 8, 8),
        turn = Math.PI / n,
        at = [x, s * 20.7],
        west = x < cx;
      const r = s < 0 ? 2.75 : 2.3;
      lathe(out, 'stone', at, [[BASE, r + 0.55, r + 0.55], [19.6, r + 0.45, r + 0.45], [20.4, r, r], [27.6, r, r]], n, STONE, { rotation: turn });
      if (s < 0) lathe(out, 'trim', at, [[27.5, r + 0.3, r + 0.3], [28.1, r + 0.3, r + 0.3], [28.3, r - 0.1, r - 0.1], [41.4, 0.3, 0.3], ...(detail > 1 ? [[41.5, 0.55, 0.55], [42, 0.55, 0.55], [42.3, 0.2, 0.2], [42.8, 0.2, 0.2], [43.1, 0.04, 0.04]] : [[42.8, 0, 0]])], n, SOOT, { rotation: turn, capBottom: true });
      else {
        lathe(out, 'trim', at, [[27.5, r + 0.25, r + 0.25], [28.2, r + 0.25, r + 0.25], [28.5, 1.7, 1.7], [30.6, 1.6, 1.6], [30.8, 1.75, 1.75], [40.6, 0, 0]], n, TRIM, { rotation: turn, capBottom: true });
      }
      if (detail > 1) {
        for (const y of [3.6, 12.2]) lathe(out, 'trim', at, [[y - 0.2, r + 0.5, r + 0.5], [y, r + 0.75, r + 0.75], [y + 0.2, r + 0.5, r + 0.5]], n, TRIM, { rotation: turn });
        for (let i = 0; i < 8; i++) {
          const t = (i / 8) * 2 * Math.PI;
          if ((west ? Math.cos(t) : -Math.cos(t)) > 0.5 || s * Math.sin(t) < -0.5) continue;
          const T = (R) => facade([at[0] + R * Math.cos(Math.PI / 8) * Math.cos(t), at[1] + R * Math.cos(Math.PI / 8) * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);
          light(out, T(r), 0, 21.4, 0.55, 25.2, detail === 3 ? 2 : 1, { rise: 1, glass: WARM });
          if (detail === 3) light(out, T(r + 0.45), 0, 13.4, 0.75, 16.6, 2, { rise: 1.2, glass: WARM });
        }
      }
    }
  }
  // The east front: the rose over three lancets between two pinnacled buttresses, and three bays each side.
  const E = facade([x1, 0], [0, -1]);
  const W = facade([x0, 0], [0, 1]);
  corbels(out, E, -Z + 2, -5.6, top - 0.2, detail);
  corbels(out, E, 5.6, Z - 2, top - 0.2, detail);
  corbels(out, W, -Z + 2, -H, top - 0.2, detail);
  corbels(out, W, H, Z - 2, top - 0.2, detail);
  slab(out, 'stone', x1 - 1.2, -5.4, x1 + 0.5, 5.4, BASE, 26.2, STONE);
  const M = facade([x1 + 0.5, 0], [0, -1]);
  gable(out, M, -5.4, 5.4, 26.1, 31.8, detail, { thick: 1.7 });
  const n = pick(detail, 6, 10, 14, 24);
  disc(out, 'glass', M, 0, 18.4, 4.1, detail > 1 ? 0.05 : 0.12, n, GLASS);
  if (detail > 1) {
    ringOf(out, M, 0, 18.4, 4.35, 0.24, n, 0.6);
    ringOf(out, M, 0, 18.4, 1.3, 0.2, detail === 3 ? 12 : 8, 0.22);
    const k = detail === 3 ? 24 : 12;
    for (let i = 0; i < k; i++) {
      const t = (i / k) * 2 * Math.PI,
        inner = i % 2 ? 2.7 : 1.3;
      bar(out, M, [inner * Math.cos(t), 18.4 + inner * Math.sin(t)], [4.2 * Math.cos(t), 18.4 + 4.2 * Math.sin(t)], 0.15, 0.17, 2);
    }
    if (detail === 3) ringOf(out, M, 0, 18.4, 2.7, 0.16, 24, 0.16);
    for (const y of [4.6, 13.7]) course(out, M, -4.6, 4.6, y, detail);
    for (const u of [-0.8, 0.8]) norman(out, M, u, 27.2, 0.5, 28.6, detail);
  }
  if (detail > 0) for (const u of [-2.75, 0, 2.75]) light(out, M, u, 5.2, 0.95, 11.2, detail, { rise: 1.9, frame: 0.36 });
  for (const s of [-1, 1]) {
    buttress(out, M, s * 5.1, 1.7, detail ? [[9, 2.2], [15, 1.7], [22.6, 1.2]] : [[22.6, 1.6]], BASE, detail);
    if (detail > 1) {
      block(out, x1 - 1, s * 5.1 - 0.95, x1 + 0.9, s * 5.1 + 0.95, 22, 27.6);
      lathe(out, 'trim', [x1 + 0.1, s * 5.1], [[27.5, 0.95, 0.95], [29.8, 0.85, 0.85], [30, 1.05, 1.05], [33.6, 0.06, 0.06]], detail === 3 ? 8 : 4, TRIM, { rotation: Math.PI / 8, capBottom: true });
    } else lathe(out, 'trim', [x1 + 0.1, s * 5.1], [[22.6, 1.2, 1.2], [29.6, 1, 1], [33.6, 0, 0]], 4, TRIM, { rotation: Math.PI / 4, capBottom: true });
    for (const [i, u] of [7.9, 12, 16.1].entries()) {
      light(out, E, s * u, 6, 1.05, 12.6, detail, { rise: 2, frame: 0.4 });
      if (detail > 0) light(out, E, s * u, 16.4, 0.95, 19.4, detail, { rise: 1.7, frame: 0.4 });
      if (i) buttress(out, E, s * (u - 2.05), 1.1, [[5, 1.9], [13.6, 1.5], [22.4, 0.8]], BASE, detail);
    }
    if (detail > 1) {
      buttress(out, E, s * 18.2, 1.1, [[5, 1.9], [13.6, 1.5], [22.4, 0.8]], BASE, detail);
      for (const y of [4.8, 15.3]) course(out, E, ...span(s, 6, 18.6), y, detail);
      for (const u of [9.95, 14.05]) lathe(out, 'trim', [x1 + 0.1, -s * u], [[24, 0.42, 0.42], [26.6, 0.04, 0.04]], 4, TRIM, { rotation: Math.PI / 4, capBottom: true });
    }
    // The west side beyond the choir aisle.
    if (detail > 0) light(out, W, s * 16.1, 17.6, 1, 20.6, detail, { rise: 1.6, lights: 2 });
  }
}

// ---------------------------------------------------------------------------------- cloister and ranges

function cloister(out, detail) {
  const [x0, x1, z0, z1] = [-50.6, -6.9, A, 58];
  const g = { x0: -45.4, x1: -11.9, z0: 18.9, z1: 52.9 };
  const eave = 4.6,
    high = 6.4;
  if (detail === 0) {
    // One roof slab on each side of the garth.
    for (const [a, b, c, d] of [[x0, z0, x1, g.z0], [x0, g.z1, x1, z1], [x0, g.z0, g.x0, g.z1], [g.x1, g.z0, x1, g.z1]]) abox(out, 'lead', [a, BASE, b], [c, 5.6, d], LEAD, { bottom: false });
    return;
  }
  abox(out, 'glass', [g.x0 - 0.2, BASE, g.z0 - 0.2], [g.x1 + 0.2, 0.55, g.z1 + 0.2], LAWN, { bottom: false });
  const walks = [
    { F: facade([0, g.z0], [1, 0]), a: g.x0, b: g.x1, back: 4.8 }, // north walk
    { F: facade([0, g.z1], [-1, 0]), a: -g.x1, b: -g.x0, back: 5.1 },
    { F: facade([g.x0, 0], [0, -1]), a: -g.z1, b: -g.z0, back: 5.2 },
    { F: facade([g.x1, 0], [0, 1]), a: g.z0, b: g.z1, back: 5 },
  ];
  for (const { F, a, b, back } of walks) {
    // The arched wall, its parapet and the lead lean-to behind, mitred at the corners.
    fbox(out, 'stone', F, a - 0.7, b + 0.7, BASE, eave + 0.2, -0.7, 0, STONE, { bottom: false });
    quad4(out, 'lead', F.P(a - 0.1, eave, -0.4), F.P(b + 0.1, eave, -0.4), F.P(b + back, high, -back), F.P(a - back, high, -back), LEAD);
    const n = pick(detail, 1, 6, 11, 11),
      step = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const u = a + step * (i + 0.5);
      light(out, F, u, 1.1, step * 0.36, 2.7, detail, { rise: step * 0.36, lights: detail === 3 ? 4 : 2, glass: DARK, frame: 0.16 });
      if (detail > 1 && i) buttress(out, F, a + step * i, 0.5, detail === 3 ? [[2.2, 0.75], [3.9, 0.5]] : [[3.7, 0.6]], 0.4, detail);
    }
    if (detail > 1) course(out, F, a, b, eave - 0.3, detail, { h: 0.3, d: 0.3 });
    parapet(out, F, a, b, eave - 0.1, eave + 0.55, 0.12, detail);
  }
}

/** Rows of windows along a facade: small panes from afar, mullioned or sash windows close up. */
function rows(out, F, list, detail, options) {
  for (const [u, low, half, height] of list) {
    if (options?.sash) {
      flat(out, 'trim', F, u - half - 0.14, u + half + 0.14, low - 0.14, low + height + 0.14, 0.1, rgb('ddd8cc'));
      flat(out, 'glass', F, u - half, u + half, low, low + height, 0.18, SASH);
    } else light(out, F, u, low, half, low + height * 0.62, detail, { rise: height * 0.38, ...options });
  }
}

function dormitory(out, detail) {
  const [x0, x1, z0, z1] = [-65.9, -50.6, 17, 75.6],
    cx = (x0 + x1) / 2;
  slab(out, 'stone', x0, z0 - 0.8, x1, z1, DEEP, 12.6, STONE);
  pitched(out, [cx, z0 - 0.8], [cx, z1 + 0.1], x1 - x0 - 0.1, 12.6, 14.9, LEAD, [true, true]);
  const S = facade([cx, z1], [1, 0]),
    E = facade([x1, 0], [0, -1]),
    W = facade([x0, 0], [0, 1]);
  parapet(out, E, -z1, -z0 + 0.8, 12.3, 13.4, 0.2, detail, { teeth: 0 });
  parapet(out, W, z0 - 0.8, z1, 12.3, 13.9, 0.2, detail, { teeth: 2 });
  if (detail === 0) return;
  const n = detail === 1 ? 6 : 11,
    step = (z1 - z0) / n;
  for (let i = 0; i < n; i++) {
    const z = z0 + step * (i + 0.5);
    if (z < 57) light(out, E, -z, 8.4, detail === 1 ? 1 : 0.75, 10.2, detail, { rise: 0.9, lights: detail - 1 });
    light(out, W, z, 7.6, detail === 1 ? 1.2 : 0.95, 9.8, detail, { rise: 1.1, lights: detail - 1 });
    if (detail > 1) {
      light(out, W, z, -2.6, 0.69, -0.6, detail, { rise: 0.8, lights: detail - 1 });
      buttress(out, W, z - step / 2, 1.2, [[-3, 1.8], [6, 1.1]], DEEP, detail);
      if (detail === 3 && z < 57) for (const e of [-1.4, 1.2]) flat(out, 'glass', E, -z + e - 0.24, -z + e + 0.24, 7, 7.9, 0.12, DARK);
    }
  }
  light(out, S, 0, 5.4, 2.4, 8.8, detail, { rise: 2.4, lights: 5, transom: 7.6 });
  if (detail > 1) for (const u of [-6.9, 6.9]) buttress(out, S, u, 1.3, [[2, 1.4], [10, 0.8]], DEEP, detail);
}

function library(out, detail) {
  const [x0, x1, z0, z1] = [-50.8, -6.9, 57.8, 69.5],
    cz = (z0 + z1) / 2;
  slab(out, 'stone', x0, z0, x1, z1, BASE, 11.4, STONE);
  pitched(out, [x0, cz], [x1, cz], z1 - z0 - 0.8, 11.5, 13.2, LEAD);
  const N = facade([0, z0], [-1, 0]),
    S = facade([0, z1], [1, 0]);
  parapet(out, N, -x1, -x0, 11.1, 12.7, 0.2, detail, { teeth: 1.7 });
  parapet(out, S, x0, x1, 11.1, 12.7, 0.2, detail, { teeth: 1.7 });
  // The low passage to the kitchen.
  slab(out, 'stone', x0 + 0.1, z1 - 0.1, -39.6, 75.8, BASE, 5, STONE);
  abox(out, 'lead', [x0 + 0.3, 5, z1], [-39.8, 5.3, 75.6], LEAD);
  if (detail === 0) return;
  const n = detail === 1 ? 6 : 9;
  for (let i = 0; i < n; i++) {
    const x = -46.5 + (37.6 * (i + 0.5)) / n;
    light(out, N, -x, 7.3, detail === 1 ? 1.5 : 1.2, 9, detail, { rise: 1, lights: detail === 3 ? 3 : 2, frame: 0.2 });
    light(out, S, x, 5.4, detail === 1 ? 1.5 : 1.2, 8.4, detail, { rise: 1.1, lights: detail === 3 ? 3 : 2, frame: 0.2 });
    if (detail > 1) buttress(out, S, x - 2.1, 0.9, [[5, 0.9], [10, 0.5]], BASE, detail);
  }
}

function chapterHouse(out, detail) {
  const ring = [[19.4, 42.3], [19.4, 38.2], [17.1, 34.8], [12.4, 33.5], [-7.1, 33.5], [-7.1, 47.6], [12.4, 47.6], [17.2, 46.4]];
  extrude(out, 'stone', ring, BASE, 12.4, STONE, { top: false, bottom: false });
  // A hipped lead roof that fans out over the apse.
  const cz = 40.5,
    up = 14.6;
  const r = ring.map(([x, z]) => [x, 12.6, z]);
  const a = [-7.1, up, cz],
    c = [11.6, up, cz];
  quad4(out, 'lead', r[5], r[6], c, a, LEAD);
  quad4(out, 'lead', r[3], r[4], a, c, LEAD);
  for (const [i, j] of [[6, 7], [7, 0], [0, 1], [1, 2], [2, 3]]) tri(out, 'lead', r[i], r[j], c, LEAD);
  tri(out, 'stone', [-7.1, 12.4, 33.5], [-7.1, 12.4, 47.6], [-7.1, up + 0.3, cz], STONE);
  tri(out, 'stone', [-7, 12.4, 47.6], [-7, 12.4, 33.5], [-7, up + 0.3, cz], STONE);
  const walls = [[5, 6], [6, 7], [7, 0], [0, 1], [1, 2], [2, 3], [3, 4]];
  for (const [i, j] of walls) {
    const [p, q] = [ring[i], ring[j]],
      len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const F = facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / len, (q[1] - p[1]) / len]);
    parapet(out, F, -len / 2, len / 2, 12.1, 13.4, 0.15, detail);
    if (detail === 0) continue;
    if (len < 8) norman(out, F, 0, 6.4, 0.75, 9.4, detail);
    else for (const u of [-5, 0, 5]) if (i === 5 ? u > 0 : u > -9) norman(out, F, u, 6.4, 0.75, 9.4, detail);
    if (detail > 1) {
      course(out, F, -len / 2, len / 2, 5.6, detail, { h: 0.3, d: 0.3 });
      if (len < 8) for (const u of [-len / 2 + 0.35, len / 2 - 0.35]) buttress(out, F, u, 0.7, [[11, 0.4]], BASE, detail);
    }
  }
  // The big window of the west front over the cloister roof.
  if (detail > 0) light(out, facade([-7.1, 40.5], [0, 1]), 0, 7, 1.8, 9.6, detail, { rise: 2.4, lights: 4 });
  // The parlour between the transept and the chapter house.
  slab(out, 'stone', -7.2, 27.1, 8.3, 33.6, BASE, 8.6, STONE);
  quad4(out, 'lead', [-7.2, 8.7, 33.6], [8.3, 8.7, 33.6], [8.3, 9.2, 27.1], [-7.2, 9.2, 27.1], LEAD);
  if (detail > 1) rows(out, facade([8.3, 30.4], [0, -1]), [[0, 5, 0.7, 2]], detail, { lights: 2 });
}

/** A plain wing with a pitched roof, its gables in stone. */
function wing(out, [x0, z0, x1, z1], eave, ridge, along, detail, { color = SLATE, base = BASE, ends = [true, true] } = {}) {
  slab(out, 'stone', x0, z0, x1, z1, base, eave, STONE);
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  if (along === 'x') pitched(out, [x0, cz], [x1, cz], z1 - z0 + 0.5, eave, ridge, color, ends);
  else pitched(out, [cx, z0], [cx, z1], x1 - x0 + 0.5, eave, ridge, color, ends);
}

function chimney(out, x, z, y, Y, detail, w = 0.8) {
  if (detail < 2) return;
  abox(out, 'trim', [x - w, y, z - 0.5], [x + w, Y, z + 0.5], TRIM, { bottom: true });
  if (detail === 3) for (const e of [-0.45, 0.45]) lathe(out, 'trim', [x + e * w, z], [[Y, 0.22, 0.22], [Y + 0.7, 0.17, 0.17]], 6, WARM, { capTop: true });
}

function deanery(out, detail) {
  wing(out, [-7, 47.5, 2, 75.7], 9.2, 12.6, 'z', detail);
  wing(out, [1.9, 57.9, 18.7, 66.1], 9.4, 11.2, 'x', detail, { color: LEAD, ends: [false, false] });
  wing(out, [1.9, 66, 18.7, 74.2], 9.4, 11.2, 'x', detail, { color: LEAD, ends: [false, false] });
  wing(out, [18.6, 58, 27.4, 72.3], 10.8, 12.4, 'z', detail, { color: LEAD });
  wing(out, [15.5, 72.1, 33.2, 79.8], 9, 10.4, 'x', detail, { color: LEAD });
  if (detail === 0) return;
  const N = facade([0, 57.9], [-1, 0]),
    S = facade([0, 74.2], [1, 0]),
    E = facade([27.4, 0], [0, -1]),
    N2 = facade([0, 58], [-1, 0]),
    W = facade([-7, 0], [0, 1]),
    SW = facade([0, 75.7], [1, 0]),
    C = facade([0, 79.8], [1, 0]),
    Q = facade([2, 0], [0, -1]);
  if (detail === 1) {
    for (const u of [-5, -10, -15]) flat(out, 'glass', N, u - 0.9, u + 0.9, 3, 7.6, 0.12, SASH);
    for (const z of [61, 69]) flat(out, 'glass', E, -z - 1, -z + 1, 3, 9, 0.12, SASH);
    for (const x of [6, 12]) flat(out, 'glass', S, x - 0.9, x + 0.9, 3, 7.6, 0.12, SASH);
    return;
  }
  const sash = { sash: true };
  for (const x of [4.6, 7.8, 11, 14.2, 17]) {
    rows(out, N, [[-x, 5.8, 0.5, 1.7], [-x, 2, 0.5, 1.7]], detail, sash);
    if (x < 15) rows(out, S, [[x, 5.8, 0.5, 1.7], [x, 2, 0.5, 1.7]], detail, sash);
  }
  for (const z of [60.4, 63.8, 67.2, 70.4]) rows(out, E, [[-z, 7.4, 0.55, 1.7], [-z, 4, 0.55, 1.7], [-z, 1, 0.55, 1.6]], detail, sash);
  for (const x of [20.6, 23, 25.4]) rows(out, N2, [[-x, 7.4, 0.5, 1.7], [-x, 4, 0.5, 1.7]], detail, sash);
  for (const x of [17.6, 21.2, 24.8, 28.4, 31.6]) light(out, C, x, 3.4, 0.8, 5.4, detail, { rise: 1, lights: 2 });
  light(out, facade([33.2, 76], [0, -1]), 0, 3.4, 1.8, 5.8, detail, { rise: 2, lights: 5 });
  rows(out, SW, [[-4.6, 5.4, 0.5, 1.7], [-0.4, 5.4, 0.5, 1.7], [-2.5, 2, 0.5, 1.7]], detail, sash);
  rows(out, W, [[72, 5.4, 0.5, 1.7], [72, 2, 0.5, 1.7]], detail, sash);
  rows(out, Q, [[-50.6, 5.6, 0.5, 1.6], [-54, 5.6, 0.5, 1.6]], detail, sash);
  chimney(out, 8, 66, 9.6, 14.2, detail, 1.6);
  chimney(out, 14.6, 66, 9.6, 13.2, detail);
  chimney(out, 23, 64.8, 11.6, 14.4, detail);
  chimney(out, -2.5, 50.2, 11.6, 14.8, detail);
}

function kitchen(out, detail) {
  const at = [-45.4, 82.4],
    n = pick(detail, 4, 8, 8, 8),
    turn = Math.PI / n;
  const o = { rotation: turn };
  lathe(out, 'stone', at, [[BASE, 7.3, 7.3], [9.3, 7.3, 7.3]], n, STONE, o);
  if (detail > 1) lathe(out, 'trim', at, [[9.1, 7.5, 7.5], [10.4, 7.5, 7.5], [10.4, 7, 7], [9.4, 7, 7]], n, TRIM, { ...o, capBottom: false });
  else lathe(out, 'trim', at, [[9.1, 7.5, 7.5], [10.2, 7.5, 7.5]], n, TRIM, { ...o, capBottom: true, capTop: true });
  lathe(out, 'lead', at, [[9.6, 7.1, 7.1], [11.4, 1.5, 1.5]], n, LEAD, o);
  lathe(out, 'trim', at, [[11, 1.6, 1.6], [13, 1.5, 1.5], [13.2, 1.75, 1.75], [15, 0.1, 0.1]], n, TRIM, o);
  if (detail < 2) return;
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * 2 * Math.PI,
      r = 7.3 * Math.cos(Math.PI / 8);
    const F = facade([at[0] + r * Math.cos(t), at[1] + r * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);
    const north = Math.sin(t) < -0.5;
    if (!north) light(out, F, 0, 4.6, 0.8, 6.4, detail, { rise: 1, lights: 2 });
    if (!north) light(out, F, 0, 0.6, 0.6, 2, detail, { rise: 0.7, glass: DARK });
    buttress(out, F, 2.55, 0.6, [[4, 0.7], [8, 0.4]], BASE, detail);
    // The little half arches that carry the smoke to the lantern.
    const R = facade([at[0] + 1.4 * Math.cos(t), at[1] + 1.4 * Math.sin(t)], [Math.cos(t), Math.sin(t)]);
    beam(out, 'trim', R.P(0, 12.4, 0), R.P(3.4, 10.7, 0), 0.3, 0.4, TRIM);
  }
}

// ---------------------------------------------------------------------------------- levels

/** The whole from afar: masses, roofs, the dark belfries and the largest windows. */
function skyline(out) {
  const win = (F, u, half, low, spring, rise, color = GLASS) => pane(out, 'glass', F, arch({ u, half, low, spring, rise }, 1), 0.15, color);
  for (const s of [-1, 1]) {
    const [z0, z1] = s < 0 ? [-TW.z1, -TW.z0] : [TW.z0, TW.z1];
    block(out, TW.x0, z0, TW.x1, z1, DEEP, 44.2);
    for (const F of sides4(TW.x0, TW.x1, z0, z1)) {
      flat(out, 'glass', F, -3.6, 3.6, 34.8, 38.5, 0.15, DARK);
      flat(out, 'glass', F, -1.7, 1.7, 25.6, 29.4, 0.15, DARK);
      flat(out, 'trim', F, -F.half, F.half, 42.2, 44.2, 0.15, TRIM);
    }
    for (const x of [TW.x0 + 0.9, TW.x1 - 0.9]) for (const z of [z0 + 0.9, z1 - 0.9]) lathe(out, 'trim', [x, z], [[44.1, 1.25, 1.25], [49.2, 0, 0]], 4, TRIM, { rotation: Math.PI / 4 });
  }
  slab(out, 'stone', -68.2, -5.5, NAVE_WEST, 5.5, DEEP, 27.8, STONE);
  win(facade([-68.2, 0], [0, 1]), 0, 3.6, 12.6, 18, 4.8);
  slab(out, 'stone', -84.9, -12.6, -68.6, 11.8, DEEP, 10.8, STONE);
  pitched(out, [-83.7, 0.55], [-68.6, 0.55], 14, 10.8, 13, LEAD, [true, false]);
  const G = facade([-84.9, 0], [0, 1]);
  for (const u of [-9, -3, 3, 9]) win(G, u, 1.5, 3.4, 6, 1.4);
  // Nave and choir.
  block(out, -66, -H, ALTARS[0] + 1, H, BASE, EAVE);
  pitched(out, [-66, 0], [ALTARS[1] - 0.8, 0], 2 * H + 0.6, EAVE, RIDGE, SLATE, [true, false]);
  const [t0, t1] = TRANSEPT;
  for (const s of [-1, 1]) {
    slab(out, 'stone', NAVE_WEST, s * H, ALTARS[0], s * A, BASE, AISLE, STONE);
    lean(out, NAVE_WEST, ALTARS[0], s * (A + 0.35), AISLE + 0.05, s * H, LEAN);
    const F = facade([0, s * A], [s, 0]),
      C = facade([0, s * H], [s, 0]);
    for (const x of [-52, -42.5, -33, -23.5, -14, 20, 30, 40]) {
      win(C, s * x, 1, 20.2, 22.2, 1.1);
      win(F, s * x, x > 0 ? 1.5 : 1.1, 6.4, 10, 1.6);
    }
  }
  // Crossing tower.
  block(out, -8.3, -8.3, 8.3, 8.3, 20, 53);
  quad4(out, 'trim', [-8.3, 53, 8.3], [8.3, 53, 8.3], [8.3, 53, -8.3], [-8.3, 53, -8.3], TRIM);
  block(out, -7.1, -7.1, 7.1, 7.1, 52.8, 66.2, TOWER);
  for (const F of sides4(-8.3, 8.3, -8.3, 8.3)) for (const u of [-1.9, 1.9]) win(F, u, 1.15, 33.8, 44.6, 2, DARK);
  for (const F of sides4(-7.1, 7.1, -7.1, 7.1)) {
    for (const u of [-1.9, 1.9]) win(F, u, 1.1, 54.8, 58.4, 1.6, DARK);
    flat(out, 'trim', F, -7.1, 7.1, 63.8, 66.2, 0.15, TRIM);
  }
  // Transepts.
  const cx = (t0 + t1) / 2;
  slab(out, 'stone', t0, -27.6, t1, 27.2, BASE, EAVE, STONE);
  pitched(out, [cx, -27.6], [cx, 27.2], t1 - t0, EAVE, RIDGE, SLATE, [true, true]);
  for (const s of [-1, 1]) {
    const end = s < 0 ? -27.6 : 27.2;
    slab(out, 'stone', t1, s * A, 14.9, end, BASE, 17, STONE);
    slab(out, 'lead', t1, s * (A - 0.4), 14.7, end - s * 0.3, 16.9, 17.3, LEAD);
    win(facade([cx, end], [s, 0]), s, 3.1, 5, 14, 5.2);
    lathe(out, 'stone', [t0 + 2.35, end - s * 2.4], [[22, 3.1, 3.1], [33.6, 3.1, 3.1]], 6, STONE, { capTop: true, capBottom: true });
    abox(out, 'stone', [t1 - 2.7, 23, Math.min(end - s * 2.6, end + s * 0.35)], [t1 + 0.2, 33.6, Math.max(end - s * 2.6, end + s * 0.35)], STONE, { bottom: true });
  }
  // Nine Altars.
  const [x0, x1] = ALTARS,
    ax = (x0 + x1) / 2,
    E = facade([x1, 0], [0, -1]);
  slab(out, 'stone', x0, -21.8, x1, 21.8, BASE, 24.4, STONE);
  pitched(out, [ax, -21.8], [ax, 21.8], x1 - x0, 24.4, 30.6, SLATE, [true, true]);
  gable(out, facade([x1 + 0.3, 0], [0, -1]), -5.6, 5.6, 24.3, 31.8, 0, { thick: 1.5 });
  disc(out, 'glass', E, 0, 18.4, 4.2, 0.18, 8, GLASS);
  for (const u of [-16, -12, -8, -2.7, 0, 2.7, 8, 12, 16]) {
    win(E, u, 1.1, 6, 12.4, 1.8);
    if (Math.abs(u) > 5) win(E, u, 1, 16.4, 19.4, 1.7);
  }
  win(facade([ax, -21.8], [-1, 0]), 0, 4.6, 4.2, 12.4, 8);
  win(facade([ax, 21.8], [1, 0]), 0, 3.8, 5, 13, 5);
  for (const s of [-1, 1])
    for (const x of [44.8, 61]) {
      const r = s < 0 ? 3.1 : 2.7;
      lathe(out, 'stone', [x, s * 20.7], [[BASE, r, r], [28, r, r], ...(s < 0 ? [] : [[28.1, 1.7, 1.7], [30.8, 1.7, 1.7]]), [s < 0 ? 42.8 : 40.6, 0, 0]], 5, s < 0 ? SOOT : STONE);
    }
  // Cloister, ranges, kitchen.
  cloister(out, 0);
  abox(out, 'glass', [-45.6, BASE, 18.7], [-11.7, 0.55, 53.1], LAWN, { bottom: false });
  wing(out, [-65.9, 16.2, -50.6, 75.6], 12.9, 15, 'z', 0, { color: LEAD, base: DEEP });
  wing(out, [-50.8, 57.8, -6.9, 69.5], 12.2, 13.6, 'x', 0, { color: LEAD, ends: [false, false] });
  wing(out, [-7.1, 33.5, 18, 47.6], 12.8, 14.6, 'x', 0, { color: LEAD });
  slab(out, 'stone', -7.2, 27.1, 8.3, 33.6, BASE, 8.8, STONE);
  slab(out, 'stone', -50.7, 69.4, -39.6, 75.8, BASE, 5, STONE);
  for (const [x, z] of [[-65.9, 1], [-50.6, -1]]) for (let i = 0; i < 6; i++) flat(out, 'glass', facade([x, 0], [0, z]), z * (22 + i * 9.4) - 1, z * (22 + i * 9.4) + 1, 7.8, 11, 0.15, GLASS);
  for (let i = 0; i < 6; i++) flat(out, 'glass', facade([0, 69.5], [1, 0]), -46 + i * 7 - 1.4, -46 + i * 7 + 1.4, 5.4, 9.4, 0.15, GLASS);
  wing(out, [-7, 47.5, 2, 75.7], 9.2, 12.6, 'z', 0);
  wing(out, [1.9, 57.9, 18.7, 74.2], 9.4, 11.4, 'x', 0, { color: LEAD, ends: [false, false] });
  wing(out, [18.6, 58, 27.4, 72.3], 10.8, 12.4, 'z', 0, { color: LEAD });
  wing(out, [15.5, 72.1, 33.2, 79.8], 9, 10.4, 'x', 0, { color: LEAD });
  lathe(out, 'stone', [-45.4, 82.4], [[BASE, 7.3, 7.3], [10.3, 7.3, 7.3]], 8, STONE, { rotation: Math.PI / 8 });
  lathe(out, 'lead', [-45.4, 82.4], [[10.3, 7.3, 7.3], [11.6, 1.7, 1.7], [14.8, 0, 0]], 8, LEAD, { rotation: Math.PI / 8 });
}

function build(out, detail) {
  for (const s of [-1, 1]) westTower(out, s, detail);
  westFront(out, detail);
  galilee(out, detail);
  northAndSouthSides(out, detail);
  tower(out, detail);
  transepts(out, detail);
  nineAltars(out, detail);
  cloister(out, detail);
  dormitory(out, detail);
  library(out, detail);
  chapterHouse(out, detail);
  deanery(out, detail);
  kitchen(out, detail);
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
