/**
 * The buildings below the tower of Smoky Cape: the head keeper's cottage, the assistant keepers' double cottage and the
 * former stables, with the walls, sashes and hipped roofs they share with the tower's annexe. Each is drawn in a frame
 * of its own: x to the right and +z towards the viewer of its north-western side, y = 0 the ground of its terrace.
 * Sizes follow the architect's plan of the keepers' quarters of 1888 (8 feet to the inch); the stables were measured in
 * photographs.
 */
import { facade, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, UP, arch, block, face, flat, frame, mix, mould, outOf, pick, range, rect, rod, shift, strip, stud, stud2, wall } from './parts.mjs';

export const FOOT = -2.6;
export const WHITE = rgb('f1f0ec'),
  SHADE = rgb('dcdcd8'),
  ROOF = rgb('e9ebea'),
  NAVY = rgb('2d3850'),
  BLUE = rgb('2f4684'),
  GLASS = rgb('2a3136');
const CAP = rgb('2b4182'),
  DOOR = rgb('b9bfc0'),
  FLOOR = rgb('a9a79f'),
  STONE = rgb('b5afa3'),
  DARK = rgb('2b2c2c');

/** The facade that looks the way `t` points: 0 the front (+z), a quarter turn the right (+x). */
export const facing = (t, at = [0, 0]) => facade(at, [Math.cos(t), -Math.sin(t)]);
const RIGHT = Math.PI / 2,
  BACK = Math.PI,
  LEFT = -Math.PI / 2;

/**
 * A wall with upright openings { u, half, low, top }: sashes with `bars` [uprights, cross bars], or doors with a light
 * over them (kind 'door'), or plain dark openings (kind 'open'). `deep` is the reveal, `sill` the slope of its foot.
 */
export function walled(out, d, F, u0, u1, y0, y1, holes, color, { slot = 'wall' } = {}) {
  if (d < 2) {
    flat(out, slot, F, u0, u1, y0, y1, 0, color);
    for (const h of holes) {
      if (d === 0 && h.near) continue;
      const door = h.kind === 'door';
      flat(out, door || h.kind === 'open' ? 'dark' : 'glass', F, h.u - h.half, h.u + h.half, h.low, h.top, 0.03, door ? DOOR : h.kind === 'open' ? DARK : GLASS);
    }
    return;
  }
  const cut = holes.map((h) => ({ u: h.u, half: h.half, low: h.low, spring: h.top, kind: 'flat' }));
  wall(out, slot, F, u0, u1, y0, y1, cut, color);
  holes.forEach((h, i) => {
    const { u, half, low, top, deep = 0.14, sill = 0.05, kind = 'sash' } = h,
      line = arch(cut[i], 1),
      [a, b] = [u - half, u + half],
      T = shift(F, -deep);
    strip(out, slot, F, line, line, 0, -deep, color);
    quad4(out, slot, F.P(a, low, 0), F.P(b, low, 0), F.P(b, low + sill, -deep), F.P(a, low + sill, -deep), color);
    if (kind === 'open') return flat(out, 'dark', T, a, b, low, top, 0, DARK);
    if (kind === 'door') {
      const light = top - 0.48;
      flat(out, 'dark', T, a, b, low, light, 0, h.color ?? DOOR);
      flat(out, 'glass', T, a, b, light, top, 0, GLASS);
      stud(out, 'trim', T, a, b, light - 0.05, light + 0.05, 0, 0.05, WHITE, { bottom: true });
      if (d > 2) {
        frame(out, 'trim', T, a, b, low, top, 0.06, 0.06, WHITE, { foot: false });
        for (const [p, q] of [[a + 0.12, u - 0.05], [u + 0.05, b - 0.12]]) for (const [r, s] of [[low + 0.2, low + 0.85], [low + 1.0, light - 0.16]]) frame(out, 'dark', T, p, q, r, s, 0.03, 0.02, SHADE);
      }
      return;
    }
    const foot = low + sill,
      [cols, rows] = h.bars ?? [1, 3];
    flat(out, 'glass', T, a, b, foot, top, 0, GLASS);
    if (d > 2) frame(out, 'trim', T, a, b, foot, top, 0.05, 0.05, WHITE);
    for (const k of range(cols)) {
      const p = mix(a, b, (k + 1) / (cols + 1));
      if (d > 2) stud(out, 'trim', T, p - 0.014, p + 0.014, foot, top, 0, 0.035, WHITE);
      else flat(out, 'trim', T, p - 0.018, p + 0.018, foot, top, 0.03, WHITE);
    }
    for (const k of range(rows)) {
      const q = mix(foot, top, (k + 1) / (rows + 1)),
        w = rows % 2 && k === (rows - 1) / 2 ? 0.03 : 0.014;
      if (d > 2) stud(out, 'trim', T, a, b, q - w, q + w, 0, w > 0.02 ? 0.05 : 0.032, WHITE, { bottom: true });
      else flat(out, 'trim', T, a, b, q - w, q + w, 0.034, WHITE);
    }
  });
}

/** A hipped roof of corrugated iron over the walls [x0, z0, x1, z1], with white eaves and a gutter. */
export function hip(out, d, [x0, z0, x1, z1], { over = 0.55, eave = 3.87, ridge, gutter = NAVY, thick = 0.2 } = {}) {
  const [a, b, c, e] = [x0 - over, z0 - over, x1 + over, z1 + over],
    [w, l] = [c - a, e - b],
    r = Math.min(w, l) / 2,
    m = [(a + c) / 2, ridge, (b + e) / 2],
    square = Math.abs(w - l) < 0.2,
    wide = w > l,
    p = square ? m : wide ? [a + r, ridge, m[2]] : [m[0], ridge, b + r],
    q = square ? m : wide ? [c - r, ridge, m[2]] : [m[0], ridge, e - r],
    y = d ? eave : eave - thick / 2,
    [A, B, C, D] = [[a, y, b], [c, y, b], [c, y, e], [a, y, e]];
  const sides = wide ? [[D, C, q, p], [B, A, p, q], [A, D, p], [C, B, q]] : [[A, D, q, p], [C, B, p, q], [B, A, p], [D, C, q]];
  for (const s of sides) {
    const ring = square ? [s[0], s[1], m] : s;
    face(out, 'roof', ring, UP, ROOF);
  }
  if (d > 0) mould(out, 'trim', rect(a, b, c, e), [[0, eave - thick], [0, eave]], WHITE);
  face(out, 'trim', [A, B, C, D].map(([x, , z]) => [x, d ? eave - thick : y - 0.01, z]), DOWN, SHADE);
  if (d === 1) mould(out, 'trim', rect(a, b, c, e), [[0.03, eave - 0.1], [0.03, eave + 0.01]], gutter);
  if (d > 1) mould(out, 'trim', rect(a, b, c, e), [[0, eave - 0.1], [0.08, eave - 0.1], [0.1, eave + 0.01], [0.02, eave + 0.02]], gutter);
  if (d > 2) for (const [s, t] of [[A, p], [B, wide ? q : p], [C, q], [D, wide ? p : q], ...(square ? [] : [[p, q]])]) rod(out, 'roof', s, t, 0.045, 0.045, ROOF);
}

/** A lean-to roof: `high` is its upper edge [p, q], `low` the lower one [r, s] below q and p, points as [x, y, z]. */
function lean(out, d, high, low, { thick = 0.14, ends = [] } = {}) {
  const ring = [...high, ...low],
    under = ring.map(([x, y, z]) => [x, y - thick, z]),
    mid = [0, 2].map((k) => (high[0][k] + high[1][k]) / 2),
    lower = [0, 2].map((k) => (low[0][k] + low.at(-1)[k]) / 2),
    way = [lower[0] - mid[0], 0, lower[1] - mid[1]];
  face(out, 'roof', ring, UP, ROOF);
  if (d > 0) face(out, 'trim', under, DOWN, SHADE);
  if (low.length > 1) face(out, 'trim', [under[2], under[3], ring[3], ring[2]], way, WHITE);
  for (const e of ends) {
    const [i, j] = e ? [1, 2] : [0, 3];
    face(out, 'trim', [under[i], under[j], ring[j], ring[i]], e ? [ring[1][0] - ring[0][0], 0, ring[1][2] - ring[0][2]] : [ring[0][0] - ring[1][0], 0, ring[0][2] - ring[1][2]], WHITE);
  }
}

/** Posts along a verandah's edge with their curved brackets under a beam. */
function posts(out, d, F, us, { y = 0.25, Y = 2.48, ends = [] } = {}) {
  const w = 0.075;
  for (const u of us) {
    if (d < 1) continue;
    stud2(out, 'trim', F, u - w, u + w, y, Y, w * 2, WHITE);
    if (d < 2) continue;
    if (d > 2) stud2(out, 'trim', F, u - w * 1.35, u + w * 1.35, Y - 0.62, Y - 0.54, w * 2.7, WHITE, true);
    for (const s of SIDES) {
      if (ends.includes(u) && s === Math.sign(u)) continue;
      const n = pick(d, 0, 0, 1, 4),
        curve = range(n + 1).map((i) => { const a = (i / n) * (Math.PI / 2); return [u + s * (w + 0.5 * (1 - Math.cos(a))), Y - 0.5 + 0.5 * Math.sin(a)]; });
      for (let i = 0; i < n; i++)
        for (const k of SIDES) tri2(out, F, [u + s * w, Y], curve[i], curve[i + 1], k * 0.02, k);
    }
  }
}
function tri2(out, F, a, b, c, d, k) {
  face(out, 'trim', [F.P(...a, d), F.P(...b, d), F.P(...c, d)], outOf(F, k), WHITE);
}

/** A white chimney with its stepped blue cap. */
function chimney(out, d, x, z, low, top, { w = 0.36, l = 0.36 } = {}) {
  const box = (k, y, Y, color, more) => block(out, 'trim', x - w * k, z - l * k, x + w * k, z + l * k, y, Y, color, more);
  if (d < 2) {
    box(1, low, top - 0.48, WHITE, { top: false });
    return box(d ? 1.12 : 1.04, top - 0.48, top, CAP, { bottom: d > 0 });
  }
  const knee = low + (top - low) * 0.52;
  box(1.1, low, knee, WHITE);
  box(0.96, knee, top - 0.5, WHITE, { top: false });
  box(1.08, top - 0.5, top - 0.3, CAP, { bottom: true });
  box(1.3, top - 0.3, top - 0.16, CAP, { bottom: true });
  box(1.12, top - 0.16, top, CAP);
}

const slit = (u) => ({ u, half: 0.11, low: 0.98, top: 2.1, bars: [0, 1], near: true });
const sash = (u, half = 0.46) => ({ u, half, low: 1.3, top: 3.05, bars: [1, 3], near: true });
const door = (u, half = 0.48) => ({ u, half, low: 0.27, top: 3.0, kind: 'door', near: true });

/** The head keeper's cottage: a pyramid-roofed house with a room in front, a kitchen wing and verandahs all round. */
export function headKeeper(out, d) {
  const top = 3.68,
    [hi, lo] = [3.48, 2.64];
  // Floors.
  for (const [a, b, c, e] of [[-7.4, -8, 4.97, 8], [-1.8, 8, 4.97, 11.95], [4.97, -0.6, 7.4, 11.95], [4.97, -8, 8.3, -5.6]]) block(out, 'base', a, b, c, e, FOOT, 0.25, FLOOR, { top: d > 0 });
  // Walls of the house, the south-western room and the kitchen wing.
  walled(out, d, facing(LEFT, [-4.97, 0]), -5.6, 5.53, 0.25, top, [sash(-3.75), sash(-2.1), door(0.03), sash(2.23), sash(3.86)], WHITE);
  walled(out, d, facing(BACK, [0, -5.6]), -8.82, 4.97, 0.25, top, [-6.64, -3.25, -1.89, 1.17, 3].map((u) => sash(u)), WHITE);
  walled(out, d, facing(0, [0, 5.53]), -4.97, 0.6, 0.25, top, [door(0.05, 0.42)], WHITE);
  walled(out, d, facing(RIGHT, [4.97, 0]), -12.2, 0.6, 0.25, top, [sash(-9.13), sash(-6.64, 0.4), sash(-3.7, 0.4), sash(-2.12, 0.4), door(-0.02, 0.42)], WHITE);
  walled(out, d, facing(RIGHT, [8.82, 0]), 0.6, 5.7, FOOT, top, [{ ...sash(3.15), low: 1.5, top: 3.3, near: false }], WHITE);
  walled(out, d, facing(0, [0, -0.6]), 4.97, 8.82, FOOT, top, [door(6, 0.45)], WHITE);
  walled(out, d, facing(BACK, [0, -5.61]), -8.82, -8.3, FOOT, 0.25, [], WHITE);
  walled(out, d, facing(LEFT, [0.6, 0]), 5.53, 12.2, 0.25, top, [{ u: 6.8, half: 0.85, low: 0.27, top: 2.7, kind: 'open', near: true }, sash(10)], WHITE);
  walled(out, d, facing(0, [0, 12.2]), 0.6, 4.97, FOOT, top, [], WHITE);
  // Roofs.
  hip(out, d, [-4.97, -5.5, 4.97, 5.53], { ridge: 7.45, gutter: SHADE });
  hip(out, d, [2, -5.7, 8.82, -0.6], { ridge: 5.75, gutter: SHADE });
  hip(out, d, [0.6, 2.6, 4.97, 12.2], { ridge: 5.66, gutter: SHADE });
  lean(out, d, [[-4.97, hi, -5.6], [-4.97, hi, 5.53]], [[-7.5, lo, 8.05], [-7.5, lo, -8.05]]);
  lean(out, d, [[8.36, hi, -5.6], [-4.97, hi, -5.6]], [[-7.5, lo, -8.05], [8.36, lo, -8.05]], { ends: [0] });
  lean(out, d, [[-4.97, hi, 5.53], [0.6, hi, 5.53]], [[-1.9, lo, 8.05], [-7.5, lo, 8.05]]);
  lean(out, d, [[0.6, hi, 5.53], [0.6, hi, 9.7]], [[-1.9, lo, 12.1], [-1.9, lo, 8.05]]);
  lean(out, d, [[4.97, hi, 9.7], [4.97, hi, -0.6]], [[7.5, lo, -0.6], [7.5, lo, 12.1]]);
  for (const [x, X] of [[0.6, -1.9], [4.97, 7.5]]) {
    face(out, 'roof', [[x, hi, 9.7], [x, lo, 12.1], [X, lo, 12.1]], UP, ROOF);
    face(out, 'trim', [[x, lo - 0.14, 12.1], [X, lo - 0.14, 12.1], [X, lo, 12.1], [x, lo, 12.1]], [0, 0, 1], WHITE);
    if (d > 0) face(out, 'trim', [[x, hi - 0.14, 9.7], [x, lo - 0.14, 12.1], [X, lo - 0.14, 12.1]], DOWN, SHADE);
  }
  // Windbreaks at the corners, each with a slit.
  walled(out, d, facing(LEFT, [-7.4, 0]), -7.95, -5.45, 0.25, 2.6, [slit(-6.7)], WHITE);
  walled(out, d, facing(BACK, [0, -7.95]), 4.95, 7.4, 0.25, 2.6, [slit(6.2)], WHITE);
  walled(out, d, facing(LEFT, [-7.4, 0]), 5.55, 7.95, 0.25, 2.6, [slit(6.75)], WHITE);
  walled(out, d, facing(0, [0, 7.95]), -7.4, -4.95, 0.25, 2.6, [slit(-6.2)], WHITE);
  walled(out, d, facing(RIGHT, [8.3, 0]), 5.6, 7.95, FOOT, 2.6, [slit(6.8)], WHITE);
  walled(out, d, facing(BACK, [0, -7.95]), -8.3, -5.1, 0.25, 2.6, [slit(-6.7)], WHITE);
  posts(out, d, facing(LEFT, [-7.35, 0]), [-4.63, -1.48, 1.6, 4.74]);
  posts(out, d, facing(BACK, [0, -7.9]), [-4.4, -1.96, 1.17, 4.2]);
  posts(out, d, facing(0, [0, 7.9]), [-1.85]);
  posts(out, d, facing(LEFT, [-1.8, 0]), [11.85]);
  posts(out, d, facing(RIGHT, [7.35, 0]), [-11.8, -8.55, -5.42, -2.36]);
  // Fuel shed at the end of the kitchen wing.
  const shed = (z) => mix(3.4, 2.56, (z - 12.2) / 2.8);
  for (const [x, k] of [[0.62, -1], [4.8, 1]]) face(out, 'wall', [[x, FOOT, 12.2], [x, FOOT, 15], [x, shed(15), 15], [x, shed(12.2), 12.2]], [k, 0, 0], WHITE);
  flat(out, 'wall', facing(0, [0, 15]), 0.62, 4.8, FOOT, shed(15), 0, WHITE);
  if (d > 0) flat(out, 'dark', facing(LEFT, [0.62, 0]), 12.6, 14.1, 0.05, 2.2, 0.03, DARK);
  lean(out, d, [[0.5, 3.52, 12.2], [4.92, 3.52, 12.2]], [[4.92, 2.64, 15.12], [0.5, 2.64, 15.12]], { ends: [0, 1] });
  // Screen wall of the yard.
  for (const [a, b] of d ? [[8, 9.1], [10.2, 15]] : [[10.2, 15]]) stud2(out, 'wall', facing(LEFT, [-7.25, 0]), a, b, FOOT, 1.83, 0.3, WHITE);
  for (const [x, z, y, Y] of [[0, 3.04, 5.2, 7.96], [0.4, -3.07, 5.2, 7.96], [4.6, -3.07, 5.2, 7.96], [2.7, 11.8, 4, 7.05]]) chimney(out, d, x, z, y, Y);
}

/** The assistant keepers' double cottage, the same on both sides of its party wall. */
export function assistants(out, d) {
  const top = 3.68,
    [hi, lo] = [3.48, 2.64],
    [X, Z] = [10.67, 5.6];
  block(out, 'base', -13.1, -8.1, 13.1, 7.95, FOOT, 0.25, FLOOR);
  walled(out, d, facing(0, [0, Z]), -X, X, 0.25, top, [sash(-7.95), sash(-3.47), door(-0.76), door(0.76), sash(3.35), sash(7.86)], WHITE);
  walled(out, d, facing(BACK, [0, -Z]), -X, X, 0.25, top, [sash(-7.85), sash(-4.2), sash(-2.45, 0.36), sash(2.45, 0.36), sash(4.2), sash(7.85)], WHITE);
  for (const s of SIDES) walled(out, d, facing(s * RIGHT, [s * X, 0]), -Z, Z, 0.25, top, [sash(-s * 2.9), door(0.1 * s), sash(s * 3.15)], WHITE);
  hip(out, d, [-X, -Z, X, Z], { over: 0.55, ridge: 7.75, gutter: SHADE });
  // Verandah roofs on all four sides.
  const [ox, oz, bz] = [13.2, 8.05, -8.2];
  lean(out, d, [[X, hi, Z], [-X, hi, Z]], [[-ox, lo, oz], [ox, lo, oz]]);
  lean(out, d, [[-X, hi, -Z], [X, hi, -Z]], [[ox, lo, bz], [-ox, lo, bz]]);
  for (const s of SIDES) lean(out, d, [[s * X, hi, -Z], [s * X, hi, Z]], [[s * ox, lo, oz], [s * ox, lo, bz]]);
  // Windbreaks, back stores and the pier before the party wall.
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [-13.1, -10.6] : [10.6, 13.1];
    walled(out, d, facing(0, [0, 7.95]), a, b, 0.25, 2.6, [slit(s * 11.95)], WHITE);
    walled(out, d, facing(BACK, [0, -8.1]), a, b, 0.25, 2.6, [slit(s * 11.95)], WHITE);
    const F = facing(s * RIGHT, [s * 13.1, 0]);
    walled(out, d, F, ...(s > 0 ? [-7.95, -5.4] : [5.4, 7.95]), 0.25, 2.6, [slit(-s * 6.7)], WHITE);
    walled(out, d, F, ...(s > 0 ? [5.6, 8.1] : [-8.1, -5.6]), 0.25, 2.6, [slit(s * 6.85)], WHITE);
    face(out, 'wall', [[a, 0.25, -5.62], [b, 0.25, -5.62], [b, 2.6, -5.62], [a, 2.6, -5.62]], [0, 0, 1], WHITE);
    posts(out, d, shift(F, -0.06), [-4.3, -0.95, 2.45, 5.1].map((u) => u * s));
  }
  block(out, 'wall', -0.15, Z, 0.15, 7.9, 0.25, 2.62, WHITE);
  posts(out, d, facing(0, [0, 7.88]), [-10.5, -7, -3.62, 3.62, 7, 10.5], { ends: [-10.5, 10.5] });
  // Kitchens, the lobbies that join them to the house, the closets behind.
  for (const t of [0, BACK]) {
    const s = t ? -1 : 1;
    if (t) walled(out, d, facing(t, [0, -12.2]), -3.62, 3.62, FOOT, top, [], WHITE);
    else flat(out, 'wall', facing(0, [0, -7.8]), -3.62, 3.62, 2.4, top, 0, WHITE);
    const F = facing(s * RIGHT, [s * 3.62, 0]);
    walled(out, d, F, ...(s > 0 ? [7.8, 12.2] : [-12.2, -7.8]), FOOT, top, [sash(s * 9.95, 0.48)], WHITE);
    walled(out, d, F, ...(s > 0 ? [5.6, 7.8] : [-7.8, -5.6]), 0.25, 2.66, [{ ...door(s * 6.7, 0.42), top: 2.4 }], WHITE);
  }
  hip(out, d, [-3.62, -12.2, 3.62, -7.8], { ridge: 5.66, over: 0.5, gutter: SHADE });
  chimney(out, d, 0, -10, 4.6, 7.5, { w: 0.36, l: 0.55 });
  block(out, 'wall', -1.65, -13.7, 1.65, -12.2, FOOT, 2.45, WHITE, { top: false });
  lean(out, d, [[-1.75, 3.35, -12.2], [1.75, 3.35, -12.2]], [[1.75, 2.45, -13.8], [-1.75, 2.45, -13.8]], { ends: [0, 1] });
  for (const s of SIDES) {
    face(out, 'wall', [[s * 1.65, 2.4, -13.7], [s * 1.65, 2.4, -12.2], [s * 1.65, 3.3, -12.2]], [s, 0, 0], WHITE);
    // Fuel sheds in the corners of the yard and its walls.
    const [a, b] = s < 0 ? [-13.05, -9.5] : [9.5, 13.05],
      h = (z) => mix(3.3, 2.5, (z + 13.7) / 2.8);
    for (const [x, k] of [[a, -1], [b, 1]]) face(out, 'wall', [[x, FOOT, -13.7], [x, FOOT, -10.9], [x, h(-10.9), -10.9], [x, h(-13.7), -13.7]], [k, 0, 0], WHITE);
    flat(out, 'wall', facing(0, [0, -10.9]), a, b, FOOT, h(-10.9), 0, WHITE);
    flat(out, 'wall', facing(BACK, [0, -13.7]), -b, -a, FOOT, h(-13.7), 0, WHITE);
    lean(out, d, [[b + 0.1, 3.42, -13.8], [a - 0.1, 3.42, -13.8]], [[a - 0.1, 2.56, -10.75], [b + 0.1, 2.56, -10.75]], { ends: [0, 1] });
    if (d > 0) flat(out, 'dark', facing(-s * RIGHT, [s * 9.5, 0]), ...(s > 0 ? [-13, -11.9] : [11.9, 13]), 0.05, 2.1, 0.03, DOOR);
    const G = facing(s * RIGHT, [s * 12.95, 0]),
      m = (p, q) => (s > 0 ? [-q, -p] : [p, q]);
    stud2(out, 'wall', G, ...m(-10.9, -9.5), FOOT, 1.83, 0.28, WHITE);
    if (d > 0) for (const q of [[-8.6, -8.1], [-15, -13.7]]) stud2(out, 'wall', G, ...m(...q), FOOT, 1.83, 0.28, WHITE);
    if (d > 0) stud2(out, 'dark', G, ...m(-9.5, -8.6), 0.08, 1.7, 0.06, DOOR);
    for (const z of SIDES) chimney(out, d, s * 5.54, z * 3.04, 5.1, 8.08);
  }
  // The wall that holds the head keeper's terrace, and the picket fence before the front.
  block(out, 'base', -14, -15.7, 14, -15.2, FOOT, 3.25, STONE);
  pickets(out, d, facing(0, [0, 11.2]), -13.8, 13.8);
  pickets(out, d, facing(LEFT, [-13.8, 0]), 8.2, 11.2);
}
function pickets(out, d, F, a, b) {
  if (d === 0) return;
  if (d === 1) return stud2(out, 'trim', F, a, b, -0.6, 1.1, 0.05, SHADE);
  for (const y of [0.25, 0.85]) stud2(out, 'trim', shift(F, -0.05), a, b, y, y + 0.09, 0.05, SHADE, true);
  const n = Math.round((b - a) / pick(d, 0, 0, 0.3, 0.17)),
    w = (b - a) / n;
  for (const i of range(n)) {
    const u = a + (i + 0.5) * w,
      h = w * 0.31;
    for (const k of SIDES) flat2(out, F, u - h, u + h, -0.25, 1.1, k * 0.012, k);
    if (d > 2) face(out, 'trim', [F.P(u - h, 1.1, 0), F.P(u + h, 1.1, 0), F.P(u, 1.18, 0)], outOf(F), WHITE);
  }
  for (const i of range(Math.max(2, Math.round((b - a) / 3) + 1))) {
    const u = mix(a, b, i / Math.max(1, Math.round((b - a) / 3)));
    stud2(out, 'trim', shift(F, -0.13), u - 0.06, u + 0.06, FOOT, 1.05, 0.12, WHITE);
  }
}
function flat2(out, F, a, b, y, Y, d, k) {
  face(out, 'trim', [F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d)], outOf(F, k), WHITE);
}

/** The former stables: a long low house under a hipped roof, its doors on the left side seen from its blank end. */
export function stables(out, d) {
  const [L, W, top] = [6.38, 2.82, 3.5],
    white = (u, half, h) => ({ u, half, low: 0.05, top: h, kind: 'open' });
  walled(out, d, facing(0, [0, L]), -W, W, FOOT, top, [], WHITE);
  walled(out, d, facing(BACK, [0, -L]), -W, W, FOOT, top, [], WHITE);
  walled(out, d, facing(RIGHT, [W, 0]), -L, L, FOOT, top, [], WHITE);
  const F = facing(LEFT, [-W, 0]);
  walled(out, d, F, -L, L, FOOT, top, [white(-4.4, 0.45, 2.15), { u: -0.9, half: 0.42, low: 0.95, top: 2.9, bars: [1, 3], deep: 0.2, sill: 0.14 }, white(1.2, 0.48, 2.05), white(4.6, 1.15, 2.6)], WHITE);
  hip(out, d, [-W, -L, W, L], { over: 0.42, eave: 3.68, ridge: 5.8 });
  if (d === 0) return;
  // Shut doors, the footing and the pipe.
  for (const [u, half, h] of [[-4.4, 0.45, 2.15], [4.6, 1.15, 2.6]]) {
    const T = shift(F, d > 1 ? -0.1 : 0.05);
    flat(out, 'dark', T, u - half, u + half, 0.05, h, 0, SHADE);
    if (d > 1 && half > 1) for (const v of [u - 0.02, u + 0.02]) flat(out, 'dark', T, v - 0.012, v + 0.012, 0.05, h, 0.012, DARK);
  }
  for (const [G, a, b] of [[facing(0, [0, L]), -W, W], [facing(BACK, [0, -L]), -W, W], [facing(RIGHT, [W, 0]), -L, L], [F, -L, L]]) stud(out, 'base', G, a - 0.04, b + 0.04, FOOT, 0.05, 0, 0.05, BLUE);
  if (d > 1) {
    stud(out, 'trim', F, -0.12, -0.01, 0.1, 3.4, 0.02, 0.13, WHITE);
    stud(out, 'trim', F, -0.18, 0.05, 2.85, 3.15, 0.02, 0.22, WHITE, { bottom: true });
    frame(out, 'wall', F, 3.35, 5.85, 0, 2.72, 0.1, 0.03, WHITE, { foot: false });
  }
}
