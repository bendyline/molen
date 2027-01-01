/**
 * The Great Mosque of Kairouan (Mosque of Uqba) as it stands: a long, slightly crooked quadrangle of tawny
 * brick stiffened by sloping buttresses, no two alike; the square, battered minaret of three stages on the
 * north side; the great court paved in white marble between arcades of horseshoe arches on paired antique
 * columns; and the prayer hall, a field of white terraces crossed by the raised central nave, with one ribbed
 * dome over its entrance and one over the mihrab.
 *
 * Frame (footprint.json): +X runs along the mosque toward the qibla wall (south-south-east), +Z to the west,
 * so the minaret stands at -X and the east side, with Bab Lalla Rihana, faces -Z. Y = 0 is the ground outside.
 * The plan (walls, buttresses, piers, porches) is read off the measured plan on Wikimedia Commons, fitted to the
 * mapped outline; heights are scaled from photographs. The prayer hall is turned 3.2 degrees against the
 * court, as built: H() is its own frame, s toward the qibla and t to the west, from the entrance dome's centre.
 * The mapped houses of the lanes on both long sides belong to the model, low and white as they are; molen would guess
 * them at three and four storeys.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.88 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.85 },
};

/** A tint that shows as `hex` once the surface's texture, `mean` on average, has multiplied it. */
const shows = (hex, mean) => rgb(hex).map((v, i) => Math.min(1, v / mean[i]));
const inBrick = (hex) => shows(hex, [0.72, 0.65, 0.56]);
const inStone = (hex) => shows(hex, [0.89, 0.89, 0.89]);
const inLime = (hex) => shows(hex, [0.86, 0.83, 0.73]);
const inSlab = (hex) => shows(hex, [0.75, 0.71, 0.62]);
const inWood = (hex) => shows(hex, [0.82, 0.82, 0.82]);

const BRICK = inBrick('c9a88a'),
  WARM = inBrick('c09c7c'),
  PALE = inBrick('d1b496'),
  DEEP = inBrick('9a7f65'),
  SHADE = inBrick('af9072'),
  SLOPE = inBrick('9a8269');
const TRIM = inStone('d0b496'),
  BAND = inStone('c0a284'),
  FOOT = inStone('c3a78b'),
  DOME = inStone('cdb595'),
  RUDDY = inStone('b99274');
const WHITE = inLime('e3dcd0'),
  CHALK = inLime('d8cfc1'),
  WORN = inLime('cabfac');
const MARBLE = inSlab('dfdacf'),
  FLAG = inSlab('c7b294'),
  EDGE = inSlab('b8ab98');
const COLUMNS = ['ded8cc', 'c4beb4', 'd8c4b0', 'b3aea6', 'e6dfd2'].map(inStone);
const WOOD = inWood('4a3527'),
  SHUTTER = inWood('8a4632'),
  DARK = inWood('2b231c'),
  IRON = inWood('2f2a25'),
  GREEN = inWood('24483a'),
  GILT = inWood('8c6f34'),
  BLUE = inWood('4c7f9e');

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The prayer hall's frame: s metres toward the qibla, t metres to the west, from the entrance dome. */
const COS = 0.99843,
  SIN = 0.05594;
const H = (s, t) => [22.3 + s * COS + t * SIN, 0.2 - s * SIN + t * COS];
/** Facade frames on the hall: looking out over the court (u = t), or the other three ways. */
const hallNorth = (s) => facade(H(s, 0), [SIN, COS]);
const hallSouth = (s) => facade(H(s, 0), [-SIN, -COS]);
const hallWest = (t) => facade(H(0, t), [COS, -SIN]);
const hallEast = (t) => facade(H(0, t), [-COS, SIN]);

// The four outer faces. u: west and north count along +x and +z, east and south along -x and -z.
const WEST = facade([0, 35.6], [1, 0]);
const EAST = facade([0, -35.2], [-1, 0]);
const EAST_HALL = wallFace([62, -38.4], [15.4, -36.3]);
const NORTH = facade([-61.23, 0], [0.0453, 1]);
const SOUTH = facade([64.05, 0], [-0.0605, -1]);
/** Ground point [x, z] of a facade frame. */
const at2 = (F, u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};

// ------------------------------------------------------------------------------------- vocabulary

/** A horseshoe arch from its left impost to its right one: the circle's centre lies above the imposts. */
function horseshoe(u, half, spring, steps, lift = 0.3) {
  const r = half / Math.cos(lift),
    y = spring + half * Math.tan(lift);
  const points = [[u - half, spring]];
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI * (1 - i / steps);
    points.push([u + r * Math.cos(a), y + r * Math.sin(a)]);
  }
  points.push([u + half, spring]);
  return points;
}

/** Wall over one arch, from the imposts up to `top`, between uA and uB. */
function overArch(out, slot, F, arch, uA, uB, top, d, color, back) {
  const q = (...p) => {
    const points = p.map(([u, y]) => F.P(u, y, d));
    quad4(out, slot, ...(back ? points.reverse() : points), color);
  };
  const n = arch.length;
  const [l0, y0] = arch[0],
    [l1, y1] = arch[1],
    [r1] = arch[n - 2],
    [r0] = arch[n - 1];
  if (l1 - uA > 0.01) {
    q([uA, y0], [l0, y0], [l1, y1], [uA, y1]);
    q([uA, y1], [l1, y1], [l1, top], [uA, top]);
  }
  if (uB - r1 > 0.01) {
    q([r0, y0], [uB, y0], [uB, y1], [r1, y1]);
    q([r1, y1], [uB, y1], [uB, top], [r1, top]);
  }
  for (let i = 1; i + 2 < n; i++) {
    const [a, y] = arch[i],
      [b, Y] = arch[i + 1];
    q([a, y], [b, Y], [b, top], [a, top]);
  }
}

function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** The ring of wedge stones round an arch, a hand's breadth proud of the wall. */
function voussoirs(out, F, arch, u, width, d, color = TRIM) {
  const [, y] = arch[1];
  const grow = ([a, b]) => {
    const du = a - u,
      dy = b - y,
      r = Math.hypot(du, dy);
    return [u + (du * (r + width)) / r, y + (dy * (r + width)) / r];
  };
  const outer = arch.map(grow);
  for (let i = 0; i + 1 < arch.length; i++)
    quad4(out, 'stone', F.P(...outer[i], d), F.P(...arch[i], d), F.P(...arch[i + 1], d), F.P(...outer[i + 1], d), color);
}

/**
 * A wall y0..y1 with arched recesses centred at `us`, standing on `sill`. Nearby they are cut in to
 * `depth`; from farther off (shallow ones at street range already) they are shaded panes on the wall.
 */
function niches(out, F, u0, u1, y0, y1, us, half, sill, spring, detail, options = {}) {
  const {
    depth = 0.35,
    color = BRICK,
    slot = 'brick',
    inner = color,
    innerSlot = slot,
    d = 0,
    steps = pick(detail, 3, 3, 4, 6),
    lift = 0.3,
    halves,
    springs,
  } = options;
  if (detail < 2 || (detail === 2 && depth < 0.4)) {
    flat(out, slot, F, u0, u1, y0, y1, d, color);
    us.forEach((u, i) => {
      const o = horseshoe(u, halves?.[i] ?? half, springs?.[i] ?? spring, detail === 2 ? 4 : 3, lift);
      const tone = innerSlot !== slot ? inner : detail === 2 ? SHADE : DEEP;
      pane(out, innerSlot, F, [[o[0][0], sill], ...o.slice(1, -1), [o.at(-1)[0], sill]], d + (detail === 2 ? 0.06 : 0.12), tone);
    });
    return;
  }
  const cuts = [u0, ...us.slice(1).map((u, i) => (u + us[i]) / 2), u1];
  us.forEach((u, i) => {
    const h = halves?.[i] ?? half,
      s = springs?.[i] ?? spring,
      a = cuts[i],
      b = cuts[i + 1];
    const arch = horseshoe(u, h, s, steps, lift);
    overArch(out, slot, F, arch, a, b, y1, d, color);
    flat(out, slot, F, a, u - h, sill, s, d, color);
    flat(out, slot, F, u + h, b, sill, s, d, color);
    if (sill > y0 + 0.01) flat(out, slot, F, a, b, y0, sill, d, color);
    const whole = [[u - h, sill], ...arch, [u + h, sill]];
    reveal(out, slot, F, whole, whole, d, d - depth, color);
    quad4(out, slot, F.P(u - h, sill, d), F.P(u + h, sill, d), F.P(u + h, sill, d - depth), F.P(u - h, sill, d - depth), color);
    flat(out, innerSlot, F, u - h, u + h, sill, s, d - depth, inner);
    pane(out, innerSlot, F, arch, d - depth, inner);
  });
}

let turn = 0;
/** An antique column: base, shaft, capital. */
function column(out, [x, , z], y0, y1, r, detail, color) {
  turn = (turn * 7 + 3) % 31;
  const tone = color ?? COLUMNS[turn % COLUMNS.length];
  if (detail < 3) {
    lathe(out, 'stone', [x, z], [[y0, r, r], [y1 - 0.45, r * 0.9, r * 0.9], [y1, r * 1.7, r * 1.7]], 4, tone, {
      rotation: Math.PI / 4,
      capTop: false,
    });
    return;
  }
  lathe(
    out,
    'stone',
    [x, z],
    [
      [y0, r * 1.5, r * 1.5],
      [y0 + 0.2, r * 1.4, r * 1.4],
      [y0 + 0.26, r, r],
      [y1 - 0.52, r * 0.88, r * 0.88],
      [y1 - 0.46, r * 1.12, r * 1.12],
      [y1 - 0.08, r * 1.55, r * 1.55],
      [y1, r * 1.65, r * 1.65],
    ],
    8,
    tone,
    { capTop: false },
  );
}

/**
 * An open arcade: horseshoe arches between piers at `us`, twin columns before a masonry pier. The wall
 * runs from the imposts to `top`; what lies behind is drawn by the caller.
 */
function arcade(out, F, us, { floor, spring, top, foot = 1.15, thick = 1.1, order = 0.5 }, detail) {
  const u0 = us[0],
    u1 = us.at(-1);
  if (detail < 2) {
    flat(out, 'brick', F, u0, u1, 0, top, 0, BRICK);
    for (let i = 0; i + 1 < us.length; i++) {
      const u = (us[i] + us[i + 1]) / 2,
        half = (us[i + 1] - us[i] - foot) / 2;
      const o = horseshoe(u, half, spring, 3);
      pane(out, 'door', F, [[u - half, floor + 0.1], ...o.slice(1, -1), [u + half, floor + 0.1]], 0.12, DARK);
    }
    return;
  }
  const steps = pick(detail, 0, 0, 4, 9);
  for (let i = 0; i + 1 < us.length; i++) {
    const u = (us[i] + us[i + 1]) / 2,
      half = (us[i + 1] - us[i] - foot) / 2;
    const arch = horseshoe(u, half, spring, steps);
    overArch(out, 'brick', F, arch, us[i], us[i + 1], top, 0, BRICK);
    reveal(out, 'brick', F, arch, arch, 0, -thick, WARM);
    if (detail < 3) continue;
    overArch(out, 'brick', F, arch, us[i], us[i + 1], top, -thick, WARM, true);
    voussoirs(out, F, arch, u, 0.34, 0.06);
  }
  for (const u of us) {
    const w = foot / 2;
    fbox(out, 'stone', F, u - w - 0.05, u + w + 0.05, spring - 0.34, spring, -thick - 0.04, 0.09, TRIM, { bottom: true });
    fbox(out, 'brick', F, u - w + 0.06, u + w - 0.06, floor, spring - 0.34, -thick, -order, PALE);
    for (const s of [-1, 1]) column(out, F.P(u + s * 0.29, 0, -0.22), floor, spring - 0.34, 0.19, detail);
  }
}

/** A buttress with a long weathered slope running from the wall down to its front. */
function buttress(out, F, u0, u1, D, low, high, detail, { color = BRICK, slope = SLOPE, base = -1.2 } = {}) {
  const d0 = -0.25,
    top = high + ((high - low) / D) * 0.25,
    p = F.P;
  quad4(out, 'brick', p(u0, base, D), p(u1, base, D), p(u1, low, D), p(u0, low, D), color);
  quad4(out, 'brick', p(u0, low, D), p(u1, low, D), p(u1, top, d0), p(u0, top, d0), slope);
  quad4(out, 'brick', p(u0, base, d0), p(u0, base, D), p(u0, low, D), p(u0, top, d0), color);
  quad4(out, 'brick', p(u1, base, D), p(u1, base, d0), p(u1, top, d0), p(u1, low, D), color);
  if (detail < 3) return;
  // The drip course under the slope, and the big old blocks at the foot.
  fbox(out, 'stone', F, u0 - 0.07, u1 + 0.07, low - 0.2, low + 0.02, D - 0.4, D + 0.08, BAND, { bottom: true });
  fbox(out, 'stone', F, u0 - 0.06, u1 + 0.06, -1.2, 1.15, 0, D + 0.06, FOOT);
}

/** A plain pier, leaning in slightly, its top cut off at a slope under the wall's edge. */
function pier(out, F, u0, u1, D, h, detail, { color = BRICK } = {}) {
  const T = D * 0.8,
    d0 = -0.25,
    p = F.P;
  quad4(out, 'brick', p(u0, -1.2, D), p(u1, -1.2, D), p(u1, h - 0.45, T), p(u0, h - 0.45, T), color);
  quad4(out, 'brick', p(u0, h - 0.45, T), p(u1, h - 0.45, T), p(u1, h, d0), p(u0, h, d0), PALE);
  quad4(out, 'brick', p(u0, -1.2, d0), p(u0, -1.2, D), p(u0, h - 0.45, T), p(u0, h, d0), color);
  quad4(out, 'brick', p(u1, -1.2, D), p(u1, -1.2, d0), p(u1, h, d0), p(u1, h - 0.45, T), color);
  if (detail === 3) fbox(out, 'stone', F, u0 - 0.08, u1 + 0.08, -1.2, 1.3, 0, D + 0.1, FOOT);
}

/** Merlons along a wall's edge: round-headed on the minaret, pointed elsewhere. */
function merlons(out, F, u0, u1, y, height, count, d, detail, { slot = 'stone', color = TRIM, round = false, thick = 0.3 } = {}) {
  if (detail < 2) {
    fbox(out, slot, F, u0, u1, y, y + height * 0.7, d - thick, d, color);
    return;
  }
  const n = detail === 2 && !round ? Math.ceil(count * 0.6) : count,
    rail = height * 0.28,
    pitch = (u1 - u0) / n,
    w = pitch * (round ? 0.41 : 0.34);
  fbox(out, slot, F, u0, u1, y, y + rail, d - thick, d, color);
  for (let i = 0; i < n; i++) {
    const u = u0 + pitch * (i + 0.5),
      Y = y + height;
    if (detail === 2) {
      fbox(out, slot, F, u - w, u + w, y + rail, Y, d - thick, d, color);
      continue;
    }
    const top = round
      ? [[w, Y - w], [w * 0.7, Y - w * 0.3], [0, Y], [-w * 0.7, Y - w * 0.3], [-w, Y - w]]
      : [[w, Y - height * 0.32], [0, Y], [-w, Y - height * 0.32]];
    const ring = [[-w, y + rail], [w, y + rail], ...top].map(([a, b]) => [u + a, b]);
    fan(out, slot, ring.map(([a, b]) => F.P(a, b, d)), color);
    fan(out, slot, ring.map(([a, b]) => F.P(a, b, d - thick)).reverse(), color);
    for (let k = 1; k < ring.length; k++) {
      const a = ring[k],
        b = ring[(k + 1) % ring.length];
      quad4(out, slot, F.P(...a, d), F.P(...a, d - thick), F.P(...b, d - thick), F.P(...b, d), color);
    }
    if (round) flat(out, 'door', F, u - w * 0.3, u + w * 0.3, y + rail + 0.12, Y - w * 0.95, d + 0.04, inWood('6d543b'));
  }
}

/** A melon dome: round ribs parted by grooves that die out at the crown. */
function melon(out, [x, z], y, r, h, count, detail, { slot = 'stone', color = DOME, amp = 0.1 } = {}) {
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y, r, r], [y + h * 0.5, r * 0.87, r * 0.87], [y + h * 0.85, r * 0.52, r * 0.52], [y + h, 0, 0]], pick(detail, 8, 14), color);
    return;
  }
  const ribs = detail === 2 && r < 2.6 ? Math.round(count / 2) : count,
    per = pick(detail, 0, 0, 2, 4),
    rows = pick(detail, 0, 0, 4, 10),
    n = ribs * per;
  const at = (i, j) => {
    const f = ((j / rows) * Math.PI) / 2,
      a = (i / n) * 2 * Math.PI,
      lobe = Math.sin(((i % per) / per) * Math.PI);
    const R = r * Math.cos(f) * (1 - amp + amp * lobe);
    return [x + R * Math.cos(a), y + h * Math.pow(Math.sin(f), 0.94), z + R * Math.sin(a)];
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      if (j === rows - 1) tri(out, slot, at(i, j), [x, y + h, z], at(i + 1, j), color);
      else quad4(out, slot, at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), color);
    }
}

/** Balls on a staff over a dome. */
function finial(out, at, y, h, detail, color = GREEN) {
  if (detail < 2) return;
  const b = h * 0.17;
  lathe(
    out,
    'door',
    at,
    [
      [y - 0.2, 0.12, 0.12],
      [y + h * 0.12, 0.11, 0.11],
      [y + h * 0.24, b, b],
      [y + h * 0.38, 0.1, 0.1],
      [y + h * 0.5, b * 0.8, b * 0.8],
      [y + h * 0.62, 0.09, 0.09],
      [y + h * 0.72, b * 0.55, b * 0.55],
      [y + h * 0.82, 0.08, 0.08],
      [y + h, 0, 0],
    ],
    detail === 3 ? 8 : 4,
    color,
  );
}

const shell = (out, ring, y0, y1, color = BRICK, options = {}) =>
  extrude(out, 'brick', ring, y0, y1, color, { topSlot: 'roof', topColor: WHITE, ...options });

/** A roof panel or slab in a facade frame. */
const slab = (out, F, u0, u1, d0, d1, y0, y1, color = WHITE, options) =>
  fbox(out, 'roof', F, u0, u1, y0, y1, d0, d1, color, options);

// ------------------------------------------------------------------------------------ the minaret

const MINARET = [-56.2, -2.66];
/** The minaret's faces at a distance `half` from its axis: 0 looks on the court, 1 east, 2 north, 3 west. */
function side(k, half) {
  const [c, s] = [0.99898, 0.0452];
  const [nx, nz] = [
    [c, -s],
    [-s, -c],
    [-c, s],
    [s, c],
  ][k];
  return facade([MINARET[0] + nx * half, MINARET[1] + nz * half], [nz, -nx]);
}

function minaret(out, detail) {
  const [b0, b1, y1] = [5.45, 4.85, 18.4];
  const half = (y) => (b0 * (y1 - y) + b1 * (y + 1.2)) / (y1 + 1.2);
  for (let k = 0; k < 4; k++) {
    // The battered shaft, its lowest courses in big reused blocks.
    const A = side(k, b0),
      T = side(k, b1),
      f = 4.2,
      m = half(f),
      M = side(k, m);
    quad4(out, 'stone', A.P(-b0, -1.2), A.P(b0, -1.2), M.P(m, f), M.P(-m, f), TRIM);
    quad4(out, 'brick', M.P(-m, f), M.P(m, f), T.P(b1, y1), T.P(-b1, y1), BRICK);
    // On the court three barred windows over the door; slits on the other sides.
    const holes = [
      [[0.62, 6.3, 8.1], [0.55, 10.4, 12.1], [0.5, 14.1, 15.8]],
      [[0.2, 7.4, 8.6], [0.2, 10.8, 12.2], [0.2, 14.6, 16]],
      [[0.2, 1.6, 2.6], [0.2, 8.4, 9.9], [0.2, 13.4, 14.8]],
      [[0.5, 6.9, 8.4], [0.2, 10.8, 12.2], [0.2, 14.6, 16]],
    ][k];
    if (detail >= 1)
      for (const [w, y, Y] of holes) {
        const a = side(k, half(y)),
          b = side(k, half(Y)),
          u = k === 0 ? 0.1 : 0.4;
        quad4(out, 'door', a.P(u - w, y, 0.08), a.P(u + w, y, 0.08), b.P(u + w, Y, 0.08), b.P(u - w, Y, 0.08), IRON);
        if (detail < 3 || w < 0.4) continue;
        const o = horseshoe(u, w * 0.95, Y + 0.28, 6, 0.05);
        pane(out, 'stone', b, o, 0.08, PALE);
        voussoirs(out, b, o, u, 0.42, 0.1, BAND);
        fbox(out, 'stone', b, u - w - 0.3, u + w + 0.3, Y, Y + 0.27, -0.1, 0.13, BAND, { bottom: true });
      }
    if (k === 0 && detail >= 1) {
      const F = side(0, half(1.2));
      flat(out, 'door', F, -0.62, 0.82, 0.4, 2.7, 0.12, WOOD);
      if (detail === 3) {
        fbox(out, 'stone', F, -1.05, -0.62, 0.3, 3.05, -0.3, 0.2, PALE);
        fbox(out, 'stone', F, 0.82, 1.25, 0.3, 3.05, -0.3, 0.2, PALE);
        fbox(out, 'stone', F, -1.05, 1.25, 2.7, 3.15, -0.3, 0.24, PALE, { bottom: true });
        voussoirs(out, F, horseshoe(0.1, 0.72, 3.4, 6, 0.05), 0.1, 0.45, 0.1, BAND);
      }
    }
    // Two parapets of round-headed merlons and the stages behind them.
    const corbel = (h, y) =>
      fbox(out, 'stone', side(k, h), -h - 0.14, h + 0.14, y, y + 0.3, -0.4, 0.14, TRIM, { bottom: true });
    corbel(b1, 18.4);
    merlons(out, side(k, b1 + 0.1), -b1 - 0.1, b1 + 0.1, 18.7, 1.15, 13, 0, detail, { round: true });
    const s2 = 3.75,
      F2 = side(k, s2);
    niches(out, F2, -s2, s2, 18.3, 23.2, [-2.35, 0, 2.35], 0.72, 19.2, 20.9, detail, {
      halves: [0.72, 0.86, 0.72],
      springs: [20.7, 21, 20.7],
      depth: 0.3,
      inner: WARM,
      steps: pick(detail, 3, 3, 4, 8),
    });
    corbel(s2, 23.2);
    merlons(out, side(k, s2 + 0.1), -s2 - 0.1, s2 + 0.1, 23.5, 1.05, 10, 0, detail, { round: true });
    // The lantern: one open arch between two blind ones, a row of little niches above.
    const s3 = 2.75,
      F3 = side(k, s3);
    niches(out, F3, -s3, s3, 23.1, 26.55, [-1.85, 0, 1.85], 0.42, 24.2, 25.3, detail, {
      halves: [0.42, 0.74, 0.42],
      springs: [25.55, 24.75, 25.55],
      depth: 0.32,
      inner: WARM,
      steps: pick(detail, 3, 3, 4, 8),
    });
    flat(out, 'brick', F3, -s3, s3, 26.55, 27.7, 0, BRICK);
    if (detail >= 1) {
      const o = horseshoe(0, 0.68, 24.75, pick(detail, 3, 3, 4, 8));
      pane(out, 'door', F3, [[-0.68, 24.22], ...o, [0.68, 24.22]], detail < 2 ? 0.18 : -0.24, DARK);
    }
    if (detail === 3) {
      for (const u of [-0.98, 0.98]) column(out, F3.P(u, 0, 0.12), 23.6, 24.75, 0.13, 3, inStone('d8c6a8'));
      for (const u of [-2.05, -1.03, 0, 1.03, 2.05]) {
        const o = horseshoe(u, 0.24, 27.05, 4, 0.1);
        pane(out, u === 0 ? 'door' : 'brick', F3, [[u - 0.24, 26.75], ...o, [u + 0.24, 26.75]], 0.05, u === 0 ? DARK : DEEP);
      }
    }
    fbox(out, 'stone', F3, -s3 - 0.16, s3 + 0.16, 27.7, 28.05, -0.5, 0.16, TRIM, { bottom: true });
  }
  const cap = (h, y) => quad4(out, 'roof', ...[0, 1, 2, 3].map((k) => side(k, h).P(-h, y)), CHALK);
  cap(b1 - 0.02, 18.62);
  cap(3.73, 23.42);
  cap(2.9, 28.02);
  melon(out, MINARET, 28, 2.5, 2.95, 24, detail, { color: inStone('cfb08a') });
  finial(out, MINARET, 30.9, 1.6, detail, IRON);
}

// -------------------------------------------------------------------------------- walls and gates

/**
 * A gate porch: a tall horseshoe arch on two marble columns with the door behind, a band over it, and what
 * crowns it. `F` is the wall it stands on, u0..u1 its width, D how far it comes forward.
 */
function porch(out, F, u0, u1, D, top, detail, options = {}) {
  const {
    half = 1.45,
    spring = 4.1,
    crown = 'flat',
    band = 0,
    dome,
    back = -1.6,
    sides = false,
    color = BRICK,
    deep = 2.4,
    behind = 6.8,
  } = options;
  const u = (u0 + u1) / 2,
    Y = top - band;
  const front = facade(at2(F, 0, D), F.along);
  const deepest = Math.min(deep, D - back - 0.3);
  niches(out, front, u0, u1, -1.2, Y, [u], half, 0.12, spring, detail, {
    depth: deepest,
    color,
    inner: detail < 2 ? DARK : WARM,
    innerSlot: detail < 2 ? 'door' : 'brick',
    steps: pick(detail, 3, 3, 6, 12),
    lift: 0.34,
  });
  // A frieze of little blind arches.
  const frieze = (G, a, b) => {
    if (!band) return;
    const m = Math.max(3, Math.round((b - a) / 0.95)),
      pitch = (b - a) / m;
    if (detail < 3) flat(out, 'brick', G, a, b, Y, top, 0, color);
    else
      niches(out, G, a, b, Y, top, Array.from({ length: m }, (_, i) => a + pitch * (i + 0.5)), pitch * 0.3, Y + 0.15, Y + band * 0.52, 3, {
        depth: 0.16,
        color,
        inner: WARM,
        steps: 5,
        lift: 0.1,
      });
  };
  frieze(front, u0, u1);
  // The flanks and the back, which stands over the wall's roof.
  const right = wallFace(at2(F, u1, D), at2(F, u1, back));
  const left = wallFace(at2(F, u0, back), at2(F, u0, D));
  for (const [G, mid] of [
    [right, D / 2 - 0.1],
    [left, left.length - D / 2 + 0.1],
  ]) {
    const L = G.length;
    if (sides)
      niches(out, G, 0, L, -1.2, Y, [mid], 0.95, 0.12, 2.9, detail, {
        depth: 1,
        color,
        inner: detail < 2 ? DARK : DEEP,
        innerSlot: detail < 2 ? 'door' : 'brick',
        steps: pick(detail, 3, 3, 5, 8),
      });
    else flat(out, 'brick', G, 0, L, -1.2, Y, 0, color);
    frieze(G, 0, L);
  }
  const rear = facade(
    at2(F, 0, back),
    F.along.map((v) => -v),
  );
  flat(out, 'brick', rear, -u1, -u0, behind - 1, top, 0, color);
  quad4(out, 'roof', F.P(u0, top, D), F.P(u1, top, D), F.P(u1, top, back), F.P(u0, top, back), CHALK);
  if (detail >= 2) {
    // Door, lintel and jambs at the back of the arch; the two columns under its imposts.
    const E = facade(at2(F, 0, D - deepest), F.along),
      w = half * 0.62;
    flat(out, 'door', E, u - w, u + w, 0.14, 3.1, 0.1, WOOD);
    if (detail === 3) {
      const pale = inStone('ddd5c6');
      fbox(out, 'stone', E, u - w - 0.36, u - w, 0.1, 3.1, -0.2, 0.18, pale);
      fbox(out, 'stone', E, u + w, u + w + 0.36, 0.1, 3.1, -0.2, 0.18, pale);
      fbox(out, 'stone', E, u - w - 0.36, u + w + 0.36, 3.1, 3.5, -0.2, 0.2, pale, { bottom: true });
      voussoirs(out, front, horseshoe(u, half, spring, 12, 0.34), u, 0.42, 0.06);
      for (const s of [-1, 1])
        fbox(out, 'stone', front, u + s * (half + 0.12) - 0.42, u + s * (half + 0.12) + 0.42, spring - 0.75, spring, -0.7, 0.34, TRIM, { bottom: true });
      if (band) fbox(out, 'stone', front, u0 - 0.06, u1 + 0.06, Y - 0.16, Y, -0.3, 0.08, BAND, { bottom: true });
    }
    for (const s of [-1, 1]) column(out, front.P(u + s * (half + 0.12), 0, 0.06), -0.5, spring - 0.7, 0.26, detail, COLUMNS[0]);
  }
  if (crown !== 'flat') {
    const broken = crown === 'broken';
    const run = (G, a, b) => {
      if (detail === 3) fbox(out, 'stone', G, a - 0.08, b + 0.08, top - 0.12, top + 0.1, -0.4, 0.1, TRIM, { bottom: true });
      merlons(out, G, a, b, top, 0.72, Math.max(3, Math.round((b - a) / 0.62)), 0, detail, { color: broken ? BAND : TRIM });
    };
    run(front, u0, u1);
    if (!broken) {
      run(right, 0, right.length);
      run(left, 0, left.length);
    }
  } else if (detail >= 2) fbox(out, 'stone', front, u0 - 0.06, u1 + 0.06, top - 0.16, top + 0.12, -0.45, 0.08, BAND, { bottom: true });
  if (dome) {
    const c = at2(F, u, dome.d);
    lathe(out, dome.slot ?? 'stone', c, [[top - 0.05, dome.r * 1.06, dome.r * 1.06], [top + 0.4, dome.r * 1.04, dome.r * 1.04]], pick(detail, 8, 10, 16, 32), dome.color);
    melon(out, c, top + 0.38, dome.r, dome.h, dome.ribs, detail, { slot: dome.slot, color: dome.color, amp: 0.08 });
    finial(out, c, top + 0.35 + dome.h, 0.95, detail);
  }
}

function walls(out, detail) {
  // Long side ranges: solid outer walls a little higher than the terraces behind them.
  const wallTop = 7.05;
  shell(out, [[-62.8, -35.2], [16, -35.2], [16, -33.4], [-62.6, -33.4]], -1.2, wallTop);
  shell(out, [[-59.6, 35.6], [18.6, 35.6], [18.6, 33.6], [-59.8, 33.6]], -1.2, wallTop);
  shell(out, [[-62.8, -35.2], [-61.2, -35.2], [-58, 35.6], [-59.6, 35.6]], -1.2, wallTop);
  // The hall's walls stand higher, the qibla wall highest.
  shell(out, [[15.4, -36.3], [62, -38.4], [62, -37.2], [15.4, -35.1]], -1.2, 8.95);
  shell(out, [[18.4, 35.6], [66.2, 35.6], [66.2, 34.5], [18.4, 34.5]], -1.2, 8.95);
  shell(out, [[61.75, -38.4], [66.22, 35.6], [65.1, 35.6], [60.6, -38.4]], -1.2, 9.95, PALE);

  const B = (F, u0, u1, D, low, high, options) => buttress(out, F, u0, u1, D, low, high, detail, options);
  const V = (F, u0, u1, D, h, options) => pier(out, F, u0, u1, D, h, detail, options);
  const pale = { color: PALE };

  // West side, from the minaret's corner to the qibla.
  B(WEST, -59.7, -57.3, 2, 4.3, 6.6);
  B(WEST, -52.7, -49.2, 2, 4.6, 6.8, pale);
  V(WEST, -44.1, -43.2, 1.3, 6.2);
  B(WEST, -39.8, -36.2, 2.6, 5, 7);
  B(WEST, -32.9, -29.4, 2.7, 5, 7, pale);
  V(WEST, -24.4, -23.4, 0.7, 5.6);
  B(WEST, -22.7, -15.7, 2.7, 4.2, 6.8);
  B(WEST, -11.2, -8.4, 2.9, 4.8, 7);
  B(WEST, -5.3, -2.7, 3, 4.8, 7);
  B(WEST, 1, 5.3, 3, 4.4, 6.8, pale);
  V(WEST, 6.2, 9.2, 2.9, 6.9);
  B(WEST, 12.7, 15.9, 2.9, 5.2, 8);
  B(WEST, 18.8, 21.7, 2.9, 5.6, 8.3, pale);
  V(WEST, 21.8, 23, 0.8, 8.3);
  V(WEST, 26.3, 29.2, 3.1, 8.4);
  V(WEST, 30.6, 31.6, 0.9, 8.2);
  V(WEST, 34.8, 35.9, 1.1, 8.3, pale);
  V(WEST, 37.1, 40.2, 3.2, 8.5);
  B(WEST, 44, 48.2, 3.2, 5.4, 8.6);
  B(WEST, 55.2, 59.5, 3.2, 5.4, 8.6, pale);
  V(WEST, 61.9, 63, 1.4, 8.7);

  // East side; u runs toward the minaret, so a buttress at x lies at -x.
  const east = (x0, x1, D, low, high, options) => B(EAST, -x1, -x0, D, low, high, options);
  east(-57, -54.6, 1.9, 4.6, 6.7);
  east(-51.6, -48.3, 2.2, 4.4, 6.8, pale);
  east(-46.8, -45.3, 1.9, 4, 6.4);
  east(-42.6, -39, 2.2, 4.6, 6.8);
  east(-37.6, -36.2, 1.6, 3.6, 6);
  east(-22.2, -19.7, 1.9, 4.2, 6.7);
  east(-17.6, -16.4, 1.4, 4.6, 6.4, pale);
  east(-3.5, -1, 2, 4.2, 6.7);
  east(3.6, 6.8, 2.6, 4.4, 6.9);
  // Low aprons of rubble between some of them.
  if (detail === 3)
    for (const [a, b] of [[-54.6, -51.6], [-45.3, -42.6], [-19.7, -17.6]]) east(a, b, 1.7, 1, 3, { slope: DEEP, color: WARM });
  const hallSide = (x0, x1, D, h, options) => V(EAST_HALL, (62 - x1) / 0.999, (62 - x0) / 0.999, D, h, options);
  hallSide(17.8, 18.7, 0.8, 8);
  hallSide(22.2, 23.5, 2.2, 8.4);
  hallSide(26, 27.4, 2.4, 8.4, pale);
  hallSide(30.2, 31.4, 1.4, 8.2);
  hallSide(45.6, 46.8, 1.4, 8.3);
  hallSide(50.7, 51.8, 1.5, 8.3, pale);
  hallSide(53, 54.6, 2.9, 8.6);
  hallSide(55.9, 56.9, 1.4, 8.3);

  // North side, either side of the minaret; u is z.
  for (const [z, w, low] of [[-12.3, 1.5, 4.5], [-9.4, 1.35, 4.4], [4.4, 1.25, 4.4], [7.4, 1.3, 4.5], [13.2, 1.4, 4.5], [18.2, 1.5, 4.6]])
    B(NORTH, z - w / 2, z + w / 2, 1.45, low, 6.3, z > 0 ? pale : {});
  B(NORTH, -32.6, -29.6, 1.9, 4.6, 6.7);
  B(NORTH, 33.3, 35.5, 2.2, 4.4, 6.7, pale);
  for (const [a, b] of [[-29.2, -21.6], [26.6, 32.2]]) {
    // Paired blind arches under a common slope.
    B(NORTH, a, b, 1.7, 4.2, 6.2, pale);
    const G = facade(at2(NORTH, 0, 1.7), NORTH.along);
    for (const u of [a + (b - a) * 0.28, a + (b - a) * 0.72])
      pane(out, 'brick', G, [[u - 0.85, 1.2], ...horseshoe(u, 0.85, 2.4, pick(detail, 3, 3, 4, 7), 0.15), [u + 0.85, 1.2]], 0.13, DEEP);
  }

  // Qibla side; u is -z.
  for (const [z0, z1, D, tone] of [
    [-32.1, -30.8, 1.3, BRICK],
    [-27.6, -25.9, 1.2, PALE],
    [-22.6, -20.4, 2.7, BRICK],
    [-18.1, -16.6, 1.2, PALE],
    [-13.5, -12.1, 1.2, BRICK],
    [-8.9, -7.4, 1.2, PALE],
    [11.8, 12.8, 0.8, BRICK],
    [16.1, 17.4, 1.2, PALE],
    [19.8, 22.6, 2.8, BRICK],
    [25.2, 26.6, 1.3, PALE],
    [29.8, 31.2, 1.3, BRICK],
  ])
    V(SOUTH, -z1, -z0, D, 9.5, { color: tone });
  V(SOUTH, 0.3, 6.8, 3, 9.7);

  corners(out, detail);
  gates(out, detail);
}

function corners(out, detail) {
  // Two tall towers close the qibla wall; the north-eastern corner is a plain block.
  const block = (ring, h) => {
    shell(out, ring, -1.2, h, BRICK, { topColor: CHALK });
    if (detail < 3) return;
    const mid = [0, 1].map((k) => ring.reduce((a, p) => a + p[k], 0) / ring.length);
    extrude(out, 'stone', ring.map((p) => p.map((v, k) => v + Math.sign(v - mid[k]) * 0.12)), -1.2, 2.1, FOOT);
  };
  block([[58.9, -41.6], [63.4, -41.9], [63.8, -37], [59.2, -36.7]], 11.1);
  block([[60.6, 31.6], [68.4, 32], [68.7, 37.6], [60.9, 37.4]], 11.3);
  block([[-63.1, -37.2], [-57.8, -37.2], [-57.8, -34], [-62.9, -34]], 7.12);
  if (detail === 3) column(out, [68.75, 0, 37.65], 0.2, 5.6, 0.34, 3, COLUMNS[0]);
  // The imam's door and the maqsura's lean-to behind the mihrab.
  shell(out, [[66, 0.2], [73, 0.2], [72.6, 6.2], [66, 6.2]], -1.2, 5.6, PALE);
  shell(out, [[66, 6.2], [68.3, 6.2], [68.6, 11.5], [66, 11.5]], -1.2, 4.6);
  const F = facade([72.8, 3.2], [0.0665, -1]);
  const o = horseshoe(0, 1.05, 3, pick(detail, 3, 3, 5, 10));
  pane(out, 'brick', F, [[-1.05, 0.1], ...o.slice(1, -1), [1.05, 0.1]], 0.14, DEEP);
  flat(out, 'door', F, -0.6, 0.6, 0.1, 2.5, 0.2, WOOD);
  if (detail < 2) return;
  for (const s of [-1, 1]) column(out, F.P(s * 1.15, 0, 0.3), -0.5, 2.9, 0.2, detail, COLUMNS[0]);
  if (detail === 3) voussoirs(out, F, o, 0, 0.36, 0.2);
}

function gates(out, detail) {
  // West: the domed gate by the galleries, the crenellated one, the plain one and Bab al-Gharbi with its white dome.
  porch(out, WEST, -36.3, -32.8, 2.6, 8.9, detail, {
    half: 1.15,
    spring: 4,
    crown: 'merlon',
    band: 1.5,
    dome: { r: 1.75, h: 2.1, ribs: 22, color: RUDDY, d: 0.6 },
  });
  porch(out, WEST, -8.6, -5.1, 2.7, 8.1, detail, { half: 1.1, spring: 3.7, crown: 'broken' });
  porch(out, WEST, 15.7, 18.9, 2.5, 8.9, detail, { half: 1.05, spring: 4, behind: 8.6 });
  porch(out, WEST, 48, 55.4, 2.6, 9.9, detail, {
    half: 1.75,
    spring: 4.3,
    crown: 'merlon',
    band: 1.6,
    behind: 8.9,
    dome: { r: 2.3, h: 2.6, ribs: 32, slot: 'roof', color: WHITE, d: 0.1 },
  });
  // East: two gates to the galleries, one at the hall's corner, and Bab Lalla Rihana.
  porch(out, EAST, 28.4, 34, 1.9, 7.9, detail, { half: 1.35, spring: 3.7 });
  porch(out, EAST, 7.2, 12.4, 1.9, 7.9, detail, { half: 1.35, spring: 3.7 });
  porch(out, EAST_HALL, 46.4, 52, 1.9, 9, detail, { half: 1.4, spring: 4, behind: 8.6 });
  porch(out, EAST_HALL, 21.2, 28.6, 5.6, 9.3, detail, {
    half: 1.55,
    spring: 4.4,
    crown: 'merlon',
    band: 1.75,
    sides: true,
    deep: 4.4,
    behind: 8.6,
    dome: { r: 2.45, h: 2.55, ribs: 28, slot: 'roof', color: WHITE, d: 2.2 },
  });
  if (detail < 2) return;
  // Benches and terraces along the foot of the walls, as in the streets today.
  const bench = (F, a, b, D, y = 0.55) => fbox(out, 'stone', F, a, b, -1, y, -0.1, D, FOOT);
  bench(WEST, -57.3, -52.7, 2.2, 0.4);
  bench(WEST, -49.2, -39.8, 2.9);
  bench(WEST, -29.4, -22.7, 2.9);
  bench(WEST, 23, 26.3, 3.3);
  bench(WEST, 29.2, 37.1, 3.4);
  bench(WEST, 40.2, 44, 3.4);
  bench(EAST_HALL, 30.6, 45.4, 4.2, 0.75);
  bench(EAST, -3.6, 7.2, 1.9, 0.5);
  bench(SOUTH, 7.4, 36.6, 3.2, 0.6);
  bench(SOUTH, -30, -11.6, 3.4, 0.5);
}

// ------------------------------------------------------------------------- court, galleries, roofs

const EAST_PIERS = [-52.3, -48.6, -45, -41.4, -37.4, -33.4, -29.7, -25.8, -22.4, -18.7, -15.1, -11.5, -7.7, -3.9, 0.2, 4, 7.6, 11, 15.6];
const WEST_PIERS = [-39.8, -36.4, -32.6, -28.8, -24.8, -20.9, -17, -13.3, -9.3, -5.3, -1.2, 2.9, 6.6, 10.3, 14.2, 18.3];
const HALL_PIERS = [
  [-26.4, -23.3, -19.4, -15.5, -11.7, -7.8, -4.1],
  [4.1, 7.6, 11.3, 15, 18.7, 22.3, 26.2],
];

function court(out, detail) {
  extrude(out, 'paving', [[-52.6, -26.3], [15.6, -26.4], [18.4, 27], [-51.4, 27]], -0.8, 0.36, FLAG);
  // White marble from the hall to two thirds of the way north, tan flags beyond.
  extrude(out, 'paving', [[-30.9, -25.2], [16, -25.4], [18.6, 25.8], [-29.6, 25.8]], 0.1, 0.45, MARBLE);
  if (detail < 2) return;
  const box = (x0, z0, x1, z1, y0, y1, color, slot = 'paving') =>
    fbox(out, slot, facade([x0, z1], [1, 0]), 0, x1 - x0, y0, y1, -(z1 - z0), 0, color);
  // A row of darker slabs edges the marble.
  fbox(out, 'paving', wallFace([-29.6, 25.8], [-30.9, -25.2]), 0, 51, 0.2, 0.5, -0.5, 0, EDGE);
  // The rain collector at the middle, framed in black and white marble.
  const [cx, cz] = [-7.4, 1.7];
  box(cx - 1.9, cz - 1.9, cx + 1.9, cz + 1.9, 0.2, 0.51, EDGE);
  box(cx - 1.55, cz - 1.55, cx + 1.55, cz + 1.55, 0.2, 0.57, MARBLE);
  box(cx - 0.8, cz - 0.8, cx + 0.8, cz + 0.8, 0.2, 0.63, inSlab('6f6a60'));
  if (detail === 3) box(cx - 0.45, cz - 0.45, cx + 0.45, cz + 0.45, 0.2, 0.69, DARK, 'door');
  // Low platforms with the cistern heads, cut from antique column bases.
  for (const [x, z, w, l, heads] of [
    [-27, 1.6, 3.1, 6.6, [[0, -1.7], [0, 1.7]]],
    [-5.4, -13.8, 2.9, 8, [[0, 0.3], [0, -3]]],
    [1.9, 11.6, 3.2, 3.4, [[0, 0]]],
  ]) {
    box(x - w / 2, z - l / 2, x + w / 2, z + l / 2, 0.2, 0.62, inSlab('cfc4ae'));
    for (const [dx, dz] of heads)
      lathe(out, 'stone', [x + dx, z + dz], [[0.5, 0.62, 0.62], [0.95, 0.55, 0.55], [1.25, 0.62, 0.62]], detail === 3 ? 12 : 6, COLUMNS[4]);
  }
  // The stepped sundial, white, on the eastern half.
  const [sx, sz] = [-14.6, -8.6];
  box(sx - 0.9, sz - 0.9, sx + 0.9, sz + 0.9, 0.2, 1.7, WHITE, 'roof');
  for (let i = 0; i < 5; i++) box(sx + 0.85 + i * 0.36, sz - 0.6, sx + 1.26 + i * 0.36, sz + 0.6, 0.2, 1.7 - 0.24 * (i + 1), WHITE, 'roof');
  if (detail === 3) {
    box(sx - 0.55, sz - 0.55, sx + 0.55, sz + 0.55, 1.6, 2.1, MARBLE);
    box(sx - 0.8, sz - 0.12, sx + 0.8, sz + 0.12, 2, 2.6, WHITE, 'roof');
  }
}

/** Gallery roof: white slab with a kerb on the court and joints dividing it into fields. */
function terrace(out, F, u0, u1, d0, d1, y, joints, detail) {
  slab(out, F, u0, u1, d0, d1, y - 0.75, y, WHITE, { bottom: detail >= 2 });
  if (detail < 2) return;
  // The timber ceiling's shade under it.
  quad4(out, 'door', F.P(u0, y - 0.8, d0), F.P(u1, y - 0.8, d0), F.P(u1, y - 0.8, d1 - 0.4), F.P(u0, y - 0.8, d1 - 0.4), inWood('5d4734'));
  const tones = [WHITE, CHALK, WORN, CHALK];
  const cuts = [u0 + 0.6, ...joints, u1 - 0.3];
  for (let i = 0; i + 1 < cuts.length; i++)
    slab(out, F, cuts[i] + 0.16, cuts[i + 1] - 0.16, d0 + 1.3, d1 - 0.95, y - 0.1, y + 0.07 + 0.05 * (i % 3), tones[i % 4]);
  slab(out, F, u0, u1, d1 - 0.5, d1 + 0.02, y - 0.1, y + 0.3, WHITE);
}

function galleries(out, detail) {
  const heights = { floor: 0.55, spring: 3.75, top: 6.3, foot: 1.08 };
  const E = facade([0, -25.9], [1, 0]),
    W = facade([0, 26.5], [-1, 0]),
    N = facade([-51.3, 0], [0, -1]),
    NE = facade([-52.3, 0], [0, -1]);
  // The court's arcades; u runs along +x on the east side, -x on the west, -z on the north.
  arcade(out, E, EAST_PIERS, heights, detail);
  arcade(out, W, WEST_PIERS.map((x) => -x).reverse(), { ...heights, foot: 1.12 }, detail);
  arcade(out, NE, [8, 12.5, 17], heights, detail);
  arcade(out, N, [-26.1, -21.6, -17.2, -12.7, -8.2, -3.4], { ...heights, spring: 3.6, foot: 1.2 }, detail);
  const spans = [
    [E, -52.3, 15.6],
    [W, -18.3, 40.2],
    [NE, 8, 17],
    [N, -26.1, -2.6],
  ];
  for (const [F, u0, u1] of spans) {
    flat(out, 'brick', F, u0, u1, 6.28, 6.7, 0, BRICK);
    if (detail >= 2) fbox(out, 'stone', F, u0, u1, 5.86, 6.02, -0.2, 0.1, TRIM, { bottom: true });
  }
  terrace(out, E, -53, 16.6, -8, 0.12, 6.62, [-44, -36, -27, -18.5, -9, 0, 8], detail);
  terrace(out, W, -18.6, 40.5, -7.6, 0.12, 6.62, [-9, 0, 8, 17, 26, 33], detail);

  // North range: rooms either side of the minaret, behind their own short arcades.
  const near = detail >= 2;
  shell(out, [[-62.4, -34.6], [-52.3, -34.6], [-52.3, -17], [-61.8, -17]], -1.2, 6.62);
  shell(out, [[-62, -17.4], [near ? -55.4 : -52.4, -17.4], [near ? -55.4 : -52.4, -6], [-61.6, -6]], -1.2, 6.62);
  shell(out, [[-61.6, 1], [near ? -54.8 : -51.4, 1], [near ? -54.8 : -51.4, 26.6], [-60.2, 26.6]], -1.2, 6.62);
  shell(out, [[-60.4, 26.4], [-40.2, 26.4], [-40.2, 34.6], [-59.8, 34.6]], -1.2, 6.62);
  if (!near) return;
  fbox(out, 'paving', E, -52, 16.4, -0.6, 0.55, -7.8, 0.35, EDGE);
  fbox(out, 'paving', W, -18.6, 40, -0.6, 0.55, -7.4, 0.35, EDGE);
  fbox(out, 'paving', NE, 7.6, 17.4, -0.6, 0.55, -3.4, 0.3, EDGE);
  fbox(out, 'paving', N, -26.4, -2.6, -0.6, 0.55, -3.8, 0.3, EDGE);
  terrace(out, NE, 7.4, 17.4, -4, 0.12, 6.62, [12], detail);
  terrace(out, N, -26.8, -2.4, -4.2, 0.12, 6.62, [-19, -11], detail);
  if (detail === 3) {
    // The inner row of columns under its beam.
    for (const x of EAST_PIERS.slice(1, -1)) column(out, [x, 0, -29.9], 0.55, 4.3, 0.2, 2);
    for (const x of WEST_PIERS.slice(1, -1)) column(out, [x, 0, 30.2], 0.55, 4.3, 0.24, 2);
    fbox(out, 'brick', E, -52, 16, 4.3, 5.86, -4.4, -3.6, WARM, { bottom: true });
    fbox(out, 'brick', W, -18.4, 40, 4.3, 5.86, -4.1, -3.3, WARM, { bottom: true });
  }
  // Terrace fields and low walls on the northern roofs.
  const roof = facade([0, 0], [0, 1]);
  for (const [z0, z1, x0, x1, tone] of [
    [-33.2, -26.5, -60.8, -53.2, CHALK],
    [-25.9, -18, -60.6, -53.2, WORN],
    [3.6, 12.4, -60, -55.8, WORN],
    [12.9, 25.8, -59.6, -55.8, CHALK],
    [27.2, 33.4, -58.4, -50.4, CHALK],
    [27.2, 33.4, -49.9, -41.4, WORN],
  ])
    slab(out, roof, z0, z1, -x1, -x0, 6.5, 6.74, tone);
  for (const [z0, z1] of [[-34, -26], [2.9, 26.4]]) slab(out, roof, z0, z1, 54.9, 55.3, 6.5, 7, WHITE);
  // A door and a window in the plain stretch by the north-east corner.
  const o = horseshoe(21.6, 0.75, 2.6, 6);
  pane(out, 'door', NE, [[20.85, 0.4], ...o.slice(1, -1), [22.35, 0.4]], 0.08, WOOD);
  flat(out, 'door', NE, 18.3, 19.3, 1.9, 3.1, 0.08, IRON);
}

function hall(out, detail) {
  const near = detail >= 2,
    BACK = near ? 2.9 : -4.5,
    TOP = 8.4;
  const F = hallNorth(-4.6);
  // The hall itself, roofed white; its corners follow the outer walls.
  const cut = (s, z) => H(s, (z - 0.2 + s * SIN) / COS);
  shell(out, [cut(BACK, -35.8), [61.4, -37.9], [65.8, 35.2], cut(BACK, 35.2)], -1.2, TOP);
  const heights = { floor: 0.6, spring: 4.45, top: 7.7, foot: 1.12 };
  for (const piers of HALL_PIERS) {
    arcade(out, F, piers, heights, detail);
    const [a, b] = [piers[0], piers.at(-1)];
    flat(out, 'brick', F, a, b, 7.68, TOP + 0.05, 0, BRICK);
    if (!near) continue;
    fbox(out, 'stone', F, a, b, 7.1, 7.28, -0.2, 0.12, TRIM, { bottom: true });
    fbox(out, 'roof', F, a, b, TOP + 0.05, TOP + 0.36, -0.55, 0.06, WHITE, { bottom: true });
  }
  if (near) {
    // The narthex: floor, ceiling, end walls, and the seventeen doors of the hall behind it.
    fbox(out, 'paving', F, -35.5, 34.6, -0.6, 0.6, -7.6, 0.3, EDGE);
    slab(out, F, -36, 35.2, -7.7, -0.45, 7.65, TOP, WHITE, { bottom: true });
    quad4(out, 'door', F.P(-36, 7.6, -7.7), F.P(35.2, 7.6, -7.7), F.P(35.2, 7.6, -0.9), F.P(-36, 7.6, -0.9), inWood('4f3c2c'));
    for (const [a, b] of [[-35.9, -26.4], [26.2, 35.1]]) flat(out, 'brick', F, a, b, 6.4, TOP + 0.05, 0, BRICK);
    for (const [a, b] of [[-35.9, -34.9], [34.3, 35.3]]) fbox(out, 'brick', F, a, b, -1, 7.7, -7.6, 0, BRICK);
    const G = hallNorth(BACK);
    for (let i = -8; i <= 8; i++) {
      const u = i * 3.85,
        w = i === 0 ? 1.5 : 0.95,
        o = horseshoe(u, w, i === 0 ? 4.4 : 3, 6, 0.05).slice(1, -1);
      if (detail === 3) pane(out, 'door', G, [[u - w, 0.6], ...o, [u + w, 0.6]], 0.08, WOOD);
      else flat(out, 'door', G, u - w, u + w, 0.6, i === 0 ? 5.6 : 3.8, 0.1, WOOD);
    }
    if (detail === 3) {
      for (const list of HALL_PIERS)
        for (const t of list.slice(1, -1)) {
          const [x, z] = H(-0.9, t);
          column(out, [x, 0, z], 0.6, 5, 0.22, 2);
        }
      fbox(out, 'brick', hallNorth(-0.5), -34, 34, 5, 7.65, -0.8, 0, WARM, { bottom: true });
    }
  }

  // The terraces: fields of whitewash along the naves, with raised joints between them.
  const roof = hallWest(0);
  if (near) {
    const naves = [3.4, 7.4, 11.3, 15.2, 19.1, 23, 27, 30.8, 34.4];
    const tones = [WHITE, CHALK, WORN, WHITE, CHALK];
    const rows = detail === 3 ? [[-3.4, 9.6], [10, 21.2], [21.6, 33]] : [[-3.4, 33]];
    for (const sign of [-1, 1]) {
      for (let i = 0; i + 1 < naves.length; i++)
        rows.forEach(([s0, s1], j) => {
          const k = (i * 2 + j * 3 + (sign > 0 ? 1 : 0)) % 5;
          const [a, b] = sign > 0 ? [naves[i], naves[i + 1]] : [-naves[i + 1], -naves[i]];
          slab(out, roof, s0 + (j === 0 && i < 1 ? 7.8 : 0), s1, a + 0.2, b - 0.2, TOP - 0.1, TOP + 0.1 + 0.055 * k, tones[k]);
        });
      if (detail === 3)
        for (const t of [11.3, 19.1, 27]) slab(out, roof, -3.4, 33, sign * t - 0.15, sign * t + 0.15, TOP - 0.1, TOP + 0.42, WHITE);
    }
  }
  // The raised central nave, pierced by a row of vents, and the transept along the qibla wall.
  slab(out, roof, 3.4, 34, -3.35, 3.25, TOP - 0.1, 9.75, WHITE);
  extrude(out, 'roof', [H(33.6, -37), [60.9, -38], [65.3, 35.2], H(33.6, 36.4)], TOP - 0.1, 9.4, WHITE);
  if (!near) return;
  slab(out, roof, 4.4, 33.2, -2.75, 2.65, 9.7, 9.87, CHALK);
  for (const s of [-1, 1]) {
    const G = s > 0 ? hallWest(3.25) : hallEast(-3.35),
      n = detail === 3 ? 13 : 7;
    for (let i = 0; i < n; i++) {
      const u = s * (6 + (26.4 * i) / (n - 1));
      flat(out, 'door', G, u - 0.22, u + 0.22, 9.05, 9.4, 0.05, inWood('5b4a38'));
    }
  }
  const G = hallNorth(33.6);
  for (const t of [-31, -24, -17, -10, 10, 17, 24, 31]) {
    // Little props of masonry against the transept.
    const [a, b] = [t - 0.35, t + 0.35];
    quad4(out, 'roof', G.P(a, TOP, 1.5), G.P(b, TOP, 1.5), G.P(b, 9.38, 0), G.P(a, 9.38, 0), WHITE);
    tri(out, 'roof', G.P(a, TOP, 0), G.P(a, TOP, 1.5), G.P(a, 9.38, 0), CHALK);
    tri(out, 'roof', G.P(b, TOP, 1.5), G.P(b, TOP, 0), G.P(b, 9.38, 0), CHALK);
  }
  for (const [t0, t1, tone] of [[-36, -20.4, WORN], [-20, -5, CHALK], [5, 20, WORN], [20.4, 35.4, CHALK]])
    slab(out, roof, 34.6, 40.6, t0, t1, 9.3, 9.53, tone);
}

function portal(out, detail) {
  // The hall's porch: a tall arch between buttress piers, a crenellated wall over it wider than itself.
  const F = hallNorth(-5.5),
    W = hallNorth(-5);
  const half = 1.95,
    spring = 5;
  if (detail < 2) {
    fbox(out, 'brick', F, -4.15, 4.15, -0.6, 8.4, -1.4, 0, PALE);
    pane(out, 'door', F, [[-half, 0.5], ...horseshoe(0, half, spring, 4).slice(1, -1), [half, 0.5]], 0.14, DARK);
  } else {
    const arch = horseshoe(0, half, spring, pick(detail, 3, 3, 7, 14), 0.34);
    overArch(out, 'brick', F, arch, -4.15, 4.15, 8.45, 0, PALE);
    overArch(out, 'brick', F, arch, -4.15, 4.15, 8.45, -2.2, WARM, true);
    reveal(out, 'brick', F, arch, arch, 0, -2.2, WARM);
    flat(out, 'brick', hallWest(4.15), -5.5, -3.3, spring, 8.45, 0, PALE);
    flat(out, 'brick', hallEast(-4.15), 3.3, 5.5, spring, 8.45, 0, PALE);
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [half, 4.15] : [-4.15, -half];
      fbox(out, 'brick', F, a, b, -0.6, spring, -2.2, 0, PALE);
      // Two coloured columns and a deep impost on each jamb, a pilaster strip outside.
      const u = s * (half + 0.2);
      for (const d of [0.28, -0.6]) column(out, F.P(u - s * (d < 0 ? 0.35 : 0), 0, d), 0.45, spring - 0.75, 0.28, detail, d > 0 ? inStone('cbb6a2') : COLUMNS[1]);
      fbox(out, 'stone', F, u - 0.45 - (s > 0 ? 0.25 : 0), u + 0.45 + (s < 0 ? 0.25 : 0), spring - 0.75, spring, -1.1, 0.62, TRIM, { bottom: true });
      fbox(out, 'brick', F, s * 3.55 - 0.6, s * 3.55 + 0.6, -0.6, 8.45, -0.3, 0.32, BRICK);
    }
    if (detail === 3) voussoirs(out, F, arch, 0, 0.55, 0.08, BAND);
  }
  // Behind it the wide block that carries the dome, and its square base with three windows a side.
  fbox(out, 'brick', W, -7.3, 7.3, 7.6, 9.7, -8.6, 0, BRICK, { bottom: detail >= 2 });
  quad4(out, 'roof', W.P(-7.28, 9.74, -0.4), W.P(7.28, 9.74, -0.4), W.P(7.28, 9.74, -8.58), W.P(-7.28, 9.74, -8.58), CHALK);
  merlons(out, W, -7.3, 7.3, 9.7, 0.95, detail === 3 ? 21 : 15, 0, detail, { color: BAND, thick: 0.4 });
  const B = 4.15;
  const faces = [hallNorth(-B), hallWest(B), hallSouth(B), hallEast(-B)];
  for (const [k, G] of faces.entries()) {
    // Every face's frame counts from the dome's axis.
    const us = [-2.6, 0, 2.6];
    niches(out, G, -B, B, 9.4, 12.6, us, 0.82, 10.15, 11.2, detail, {
      depth: 0.25,
      inner: WARM,
      steps: pick(detail, 3, 3, 4, 8),
      lift: 0.08,
      halves: [0.8, 0.86, 0.8],
    });
    if (detail >= 2) for (const u of us) flat(out, 'door', G, u - 0.36, u + 0.36, 10.3, 11.15, detail === 3 ? -0.19 : 0.13, k === 0 && u === 0 ? IRON : SHUTTER);
    if (detail === 3) fbox(out, 'stone', G, -B - 0.12, B + 0.12, 12.5, 12.78, -0.4, 0.12, TRIM, { bottom: true });
  }
  const c = H(0, 0);
  quad4(out, 'roof', ...faces.map((G) => G.P(-B, 12.62)), CHALK);
  // A sixteen-sided drum, an arched window with red shutters on every side.
  drum(out, c, 3.95, 12.6, 14.5, 16, detail);
  lathe(out, 'stone', c, [[14.45, 4.12, 4.12], [14.72, 4.12, 4.12], [14.8, 3.75, 3.75]], pick(detail, 8, 12, 16, 32), TRIM, { capBottom: detail >= 2 });
  melon(out, c, 14.72, 3.65, 3.55, 36, detail, { amp: 0.055, color: inStone('c0a580') });
  finial(out, c, 18.2, 1.5, detail, GILT);
}

function drum(out, c, r, y0, y1, n, detail) {
  if (detail < 2) {
    lathe(out, 'brick', c, [[y0, r, r], [y1, r, r]], 12, BRICK);
    return;
  }
  const at = (i) => {
    const a = (-(i + 0.5) / n) * 2 * Math.PI;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) {
    const G = wallFace(at(i), at(i + 1)),
      L = G.length;
    if (detail === 2) {
      flat(out, 'brick', G, 0, L, y0, y1, 0, BRICK);
      flat(out, 'door', G, L / 2 - 0.34, L / 2 + 0.34, y0 + 0.35, y0 + 1.3, 0.08, SHUTTER);
      continue;
    }
    niches(out, G, 0, L, y0, y1, [L / 2], 0.5, y0 + 0.25, y0 + 1.05, 3, { depth: 0.18, inner: WARM, steps: 5, lift: 0.06 });
    flat(out, 'door', G, L / 2 - 0.36, L / 2 + 0.36, y0 + 0.3, y0 + 1.15, -0.13, SHUTTER);
  }
}

function mihrab(out, detail) {
  // Over the mihrab: a square base with blind arches, an eight-sided drum, the broad-ribbed dome.
  const S = 37.4,
    B = 4.05,
    c = H(S, 0);
  const faces = [
    facade(H(S - B, 0), [SIN, COS]),
    facade(H(S, B), [COS, -SIN]),
    facade(H(S + B, 0), [-SIN, -COS]),
    facade(H(S, -B), [-COS, SIN]),
  ];
  for (const [k, G] of faces.entries()) {
    niches(out, G, -B, B, 9.1, 12.1, k === 2 ? [-3.1, -1.75, 1.75, 3.1] : [-2.9, -1.45, 0, 1.45, 2.9], 0.5, 9.9, 11, detail, {
      depth: 0.24,
      inner: WARM,
      steps: pick(detail, 3, 3, 3, 6),
      lift: 0.08,
      color: PALE,
    });
    if (detail < 3) continue;
    fbox(out, 'stone', G, -B - 0.14, B + 0.14, 11.95, 12.25, -0.5, 0.14, DOME, { bottom: true });
    // The lobed oculus in the middle of the qibla side.
    if (k !== 2) continue;
    const p = (a, r) => G.P(r * Math.cos(a), 10.9 + r * Math.sin(a), 0.06);
    for (let i = 0; i < 8; i++) {
      const [a, b] = [i / 8, (i + 1) / 8].map((v) => v * 2 * Math.PI),
        m = (a + b) / 2;
      fan(out, 'door', [G.P(0, 10.9, 0.06), p(a, 0.42), p(m - 0.18, 0.62), p(m + 0.18, 0.62), p(b, 0.42)], DARK);
    }
  }
  quad4(out, 'roof', ...faces.map((G) => G.P(-B, 12.12)), WORN);
  const n = 8,
    r = 4.05;
  const ring = Array.from({ length: n }, (_, i) => {
    const a = (-(i + 0.5) / n) * 2 * Math.PI - 0.056;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });
  for (let i = 0; i < n; i++) {
    const G = wallFace(ring[i], ring[(i + 1) % n]),
      L = G.length;
    flat(out, 'brick', G, 0, L, 12.1, 13.55, 0, PALE);
    flat(out, 'door', G, L / 2 - 0.3, L / 2 + 0.3, 12.35, 13.2, 0.1, SHUTTER);
    if (detail >= 2) fbox(out, 'stone', G, -0.06, L + 0.06, 13.42, 13.68, -0.6, 0.14, DOME, { bottom: true });
  }
  fan(out, 'roof', ring.map(([x, z]) => [x, 13.6, z]), WORN);
  melon(out, c, 13.6, 3.6, 3.35, 24, detail, { amp: 0.11, color: inStone('d5c2a2') });
  finial(out, c, 16.9, 1.7, detail);
}

// ------------------------------------------------------------------------- the old town's nearest houses

/** Outlines of the mapped houses in the lanes either side (footprint.json), all drawn low, white and flat-roofed. */
const HOUSES = [
  [[72.6, 48.1], [66, 48.4], [66.1, 56.1], [72.8, 55.9]],
  [[41.5, 58.7], [34, 58.4], [33.2, 69], [40.8, 69.7]],
  [[28.5, 71.3], [33.7, 71], [32.3, 46.3], [25.3, 46.6], [26.3, 63.7], [21.6, 64], [22.2, 78.8], [29, 78.4]],
  [[18.8, 56.3], [19.1, 44.3], [5.1, 44], [4.7, 52], [12.3, 52.1], [12.4, 56.1]],
  [[4.6, 42.9], [-6.2, 42.5], [-6.5, 53.1], [4.4, 53.5]],
  [[15.5, 67.9], [14.5, 68.2], [13.1, 61.1], [10.9, 61.4], [9.5, 54], [2.4, 55.4], [5.3, 71.6], [15.8, 69.8]],
  [[17.7, 57.3], [12.4, 57.5], [12.6, 61], [17.8, 60.8]],
  [[-46.5, 54.1], [-45.7, 75.3], [-36.7, 74.8], [-37.2, 63.1], [-26.5, 62.8], [-26.8, 52.1], [-30.9, 52.2], [-31, 46.8], [-40.2, 47.1], [-40.2, 54]],
  [[-47.7, 50], [-42.3, 47.2], [-44.4, 43.2], [-49.5, 46]],
  [[0.1, 80.7], [-0.1, 75.4], [-4.8, 75.7], [-5.3, 67.5], [-7.3, 67.7], [-6.7, 81.1]],
  [[-8.1, 66.1], [-12.9, 66], [-13, 76.1], [-8.1, 76.3]],
  [[-12.9, 66], [-20.7, 65.8], [-21, 76.1], [-13.5, 76.4]],
  [[-7.8, 75.9], [-20.5, 77.2], [-21.6, 65.5], [-25.1, 66], [-23.4, 81.5], [-17.9, 80.8], [-16.8, 92.6], [-6.1, 91.4]],
  [[89.3, 60], [92.7, 60], [92.3, 50.7], [72.3, 51], [72.6, 63.1], [81.9, 62.8], [81.8, 67.1], [89.2, 67]],
  [[81.8, 65.7], [81.9, 62.8], [72.6, 63.1], [72.7, 67.2], [75.5, 67.2], [75.5, 70], [79.9, 69.8], [79.8, 65.8]],
  [[-34.2, -62.4], [-49.5, -61.9], [-48.8, -45.8], [-33.4, -46.4]],
  [[-49.1, -58.4], [-53.1, -58.3], [-53.2, -61.8], [-57.4, -61.5], [-56.7, -45.5], [-48.6, -45.7]],
  [[-13.6, -65.8], [-17.1, -65.7], [-17.3, -72], [-31.5, -71.9], [-31.1, -50.6], [-13.3, -50.9]],
  [[-4.4, -56.3], [-8.2, -56], [-8.3, -60.1], [-3.2, -60.1], [-3.5, -68.5], [-13.5, -68.3], [-13.3, -50.9], [-4.4, -51.2]],
  [[1.6, -74.5], [-3.6, -74.5], [-3.1, -50.9], [2, -51]],
  [[18.2, -74.9], [9.3, -74.6], [9.4, -72.5], [3.8, -72.6], [4.1, -51.1], [18.7, -51.3]],
  [[19.4, -60.5], [19.6, -51.4], [35.4, -51.7], [35.1, -60.6]],
  [[39.6, -51.7], [87.1, -49.5], [88, -68.2], [85, -68.4], [85.5, -84.2], [83.5, -84.3], [84.3, -101.4], [66.8, -102.1], [66.5, -94.1], [62.4, -94.3], [62.6, -99.8], [38.4, -100.6], [37.4, -79.4], [40.8, -79.3]],
  [[-58.3, -60.9], [-54.9, -61.4], [-55.6, -65.5], [-63.7, -64.2], [-65, -71.5], [-68.7, -70.9], [-64.5, -43.7], [-55.8, -45]],
  [[-70.3, -56.3], [-82.8, -54.2], [-80.9, -42], [-68, -44.1]],
  [[34.9, -77.5], [26.6, -77.4], [26.6, -86.3], [19, -86.3], [19.4, -68.8], [32, -69], [31.9, -66.6], [35.1, -66.6]],
  [[-13.9, -82.7], [-13.8, -76.8], [-3.5, -77], [-3.6, -74.5], [1.6, -74.5], [1.4, -83.1]],
  [[19, 67.2], [15.5, 67.9], [16.9, 75], [20.2, 74.2]],
  [[-41.7, -71.5], [-49.2, -71.3], [-49.6, -78.1], [-53.1, -77.9], [-52.7, -66.9], [-41.4, -67.4]],
  [[-41.8, -76.5], [-49.4, -76.2], [-49.2, -71.3], [-41.7, -71.5]],
  [[-35.3, -83], [-49.6, -82.3], [-49.6, -78.1], [-42, -78.5], [-41.1, -62.1], [-34.2, -62.4]],
];
/** The large compound east of the prayer hall, built round several small courts. */
const COMPOUND = [
  [[45, -71], [53, -71], [53, -61.5], [45, -61.5]],
  [[62, -70], [74, -70], [74, -60], [62, -60]],
  [[47, -94], [56, -94], [56, -85], [47, -85]],
  [[70, -94], [79, -94], [79, -84], [70, -84]],
];
const LIMES = ['e6dfd1', 'ddd3c1', 'e2d9c8', 'd6cab5', 'e8e3d9'].map(inLime);
const chance = (n) => {
  const v = Math.sin(n * 91.7 + 4.1) * 43758.5453;
  return v - Math.floor(v);
};
const within = ([x, z], ring) => {
  let inside = false;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az)) inside = !inside;
  });
  return inside;
};

function houses(out, detail) {
  HOUSES.forEach((ring, k) => {
    const n = ring.length;
    let size = 0;
    const mid = [0, 0];
    ring.forEach(([ax, az], i) => {
      const [bx, bz] = ring[(i + 1) % n],
        c = ax * bz - bx * az;
      size += c / 2;
      mid[0] += (ax + bx) * c;
      mid[1] += (az + bz) * c;
    });
    size = Math.abs(size);
    mid.forEach((v, i) => (mid[i] = v / (6 * size)));
    if (detail === 0 && size < 100) return;
    const wall = LIMES[k % LIMES.length],
      two = size > 60 && size < 1000 && chance(k) > 0.55;
    const h = (two ? 6.7 : 3.9) + 0.7 * chance(k + 30);
    // A court in the middle of every house large enough.
    let holes = [];
    if (detail >= 1 && size > 1000) holes = COMPOUND;
    else if (detail >= 1 && size > 115) {
      const court = ring.map(([x, z]) => [mid[0] + (x - mid[0]) * 0.36, mid[1] + (z - mid[1]) * 0.36]);
      if (court.every(([x, z]) => within([x, z], ring) && within([mid[0] + (x - mid[0]) * 2, mid[1] + (z - mid[1]) * 2], ring))) holes = [court];
    }
    const top = [CHALK, WORN, WHITE][k % 3];
    extrude(out, 'roof', ring, -1.2, h, wall, { holes, topColor: top });
    if (detail < 2) return;
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % n],
        F = wallFace(a, b),
        L = F.length;
      // The parapet, then a door and small windows, blue as often as brown.
      if (detail === 3) fbox(out, 'roof', F, 0, L, h - 0.1, h + 0.45, -0.28, 0.02, wall);
      if (L < 4.5) return;
      const paint = chance(k * 5 + i) > 0.45 ? BLUE : WOOD;
      if (chance(k + i * 3) > 0.35) flat(out, 'door', F, L * 0.3 - 0.55, L * 0.3 + 0.55, 0, 2.2, 0.06, paint);
      if (detail < 3) return;
      const m = Math.min(5, Math.floor(L / 3.4));
      for (let j = 0; j < m; j++) {
        const u = (L * (j + 0.5)) / m;
        if (two) flat(out, 'door', F, u - 0.4, u + 0.4, 4.4, 5.5, 0.06, chance(k + j) > 0.4 ? BLUE : IRON);
        else if (chance(k * 3 + j * 7 + i) > 0.6) flat(out, 'door', F, u - 0.32, u + 0.32, 2.3, 3.1, 0.06, IRON);
      }
    });
  });
}

function skyline(out) {
  houses(out, 0);
  const box = (x0, z0, x1, z1, y0, y1, slot, color, topColor = WHITE) =>
    extrude(out, slot, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, color, { topSlot: 'roof', topColor });
  // Galleries round the court, then the hall.
  box(-62.6, -36.4, 16, -25.9, -1.2, 6.8, 'brick', BRICK);
  box(-60, 26.4, 18.6, 36.6, -1.2, 6.8, 'brick', BRICK);
  box(-61.6, -26, -51.3, 26.6, -1.2, 6.8, 'brick', BRICK);
  extrude(out, 'paving', [[-51.4, -26], [18, -26], [18.4, 26.5], [-51.4, 26.5]], -0.8, 0.36, MARBLE);
  shell(out, [[16.2, -37.2], [62, -38.6], [66.2, 36.8], [19.3, 36.6]], -1.2, 8.6);
  shell(out, [[55, -38.4], [61.8, -38.4], [66.2, 36.4], [59.6, 36.4]], 8, 9.7);
  for (const [F, us, w, y0, y1] of [
    [hallNorth(-4.8), [-21, -13.6, 13, 20.4], 5.4, 0.5, 5.4],
    [facade([0, -25.8], [1, 0]), [-46, -35, -24, -13, -2, 9], 8, 0.5, 4.6],
    [facade([0, 26.3], [-1, 0]), [-12, -1, 10, 21, 32], 8, 0.5, 4.6],
  ])
    for (const u of us) flat(out, 'door', F, u - w / 2, u + w / 2, y0, y1, 0.15, inWood('5a4431'));
  slab(out, hallWest(0), 3.4, 34, -3.35, 3.25, 8.4, 9.75, WHITE);
  box(17.4, -7, 25, 7.4, 7, 10.3, 'brick', BRICK);
  const square = (c, h, y0, y1, slot, color) => box(c[0] - h, c[1] - h, c[0] + h, c[1] + h, y0, y1, slot, color, color);
  const e = H(0, 0),
    m = H(37.4, 0);
  square(e, 4.1, 9.4, 12.7, 'brick', BRICK);
  lathe(out, 'stone', e, [[12.6, 3.95, 3.95], [14.7, 3.9, 3.9], [16.6, 3.1, 3.1], [18.3, 0, 0]], 10, DOME);
  square(m, 4, 9, 12.1, 'brick', PALE);
  lathe(out, 'stone', m, [[12, 3.9, 3.9], [13.6, 3.7, 3.7], [15.6, 2.8, 2.8], [17, 0, 0]], 10, DOME);
  // The minaret.
  const M = MINARET;
  const ring = (h, y) => [[M[0] + h, y, M[1] + h], [M[0] + h, y, M[1] - h], [M[0] - h, y, M[1] - h], [M[0] - h, y, M[1] + h]];
  const [a, b] = [ring(5.45, -1.2), ring(4.95, 19.4)];
  for (let i = 0; i < 4; i++) quad4(out, 'brick', a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], BRICK);
  quad4(out, 'roof', ...b, CHALK);
  square(M, 3.8, 19.3, 24.1, 'brick', BRICK);
  square(M, 2.8, 24, 28, 'brick', BRICK);
  lathe(out, 'stone', M, [[27.9, 2.5, 2.5], [29.8, 1.9, 1.9], [31, 0, 0]], 8, DOME);
  // Corner towers, the larger gates, a few buttresses.
  box(58.9, -41.8, 63.6, -36.8, -1.2, 11.1, 'brick', BRICK);
  box(60.8, 31.8, 68.6, 37.6, -1.2, 11.3, 'brick', BRICK);
  for (const [x0, z0, x1, z1, h, slot, tone] of [
    [33.4, -42.4, 40.8, -36, 9.8, 'roof', WHITE],
    [48, 34.5, 55.4, 38.2, 10.4, 'roof', WHITE],
    [-36.3, 34.8, -32.8, 38.2, 9.4, 'stone', RUDDY],
  ]) {
    box(x0, z0, x1, z1, -1.2, h, 'brick', BRICK);
    lathe(out, slot, [(x0 + x1) / 2, z0 < 0 ? z0 + 3.2 : z0 + 1.6], [[h, 2.2, 2.2], [h + 1.6, 1.7, 1.7], [h + 2.6, 0, 0]], 8, tone);
  }
  for (const [u0, u1] of [[-52.7, -49.2], [-39.8, -36.4], [-22.7, -15.7], [1, 5.3], [44, 48]]) buttress(out, WEST, u0, u1, 2.8, 4.6, 6.7, 0);
  for (const [u0, u1] of [[48.3, 51.6], [39, 42.6], [19.7, 22.2]]) buttress(out, EAST, u0, u1, 2, 4.6, 6.7, 0);
  box(66, 0.2, 72.8, 6.2, -1.2, 5.6, 'brick', PALE);
  box(64, -6.8, 67, -0.3, -1.2, 9.7, 'brick', BRICK);
}

function build(out, detail) {
  turn = 5;
  walls(out, detail);
  court(out, detail);
  galleries(out, detail);
  hall(out, detail);
  portal(out, detail);
  mihrab(out, detail);
  minaret(out, detail);
  houses(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['brick', 'paving', 'roof', 'stone', 'door'] });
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
