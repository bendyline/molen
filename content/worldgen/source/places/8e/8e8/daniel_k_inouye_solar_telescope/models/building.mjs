/**
 * The Daniel K. Inouye Solar Telescope on Haleakala, Hawaii (2019): a white enclosure 26.6 m across and 22 m high that
 * turns on a twelve-sided building, with the support building and its lift tower against the west side.
 *
 * The enclosure is one solid cut from a vertical cylinder by a horizontal drum (the round shutter with the opening,
 * louvres and rows of slats run over it) and on each side by a leaning face that carries the ventilation gates. That face is folded
 * down its middle into two planes that turn a little away from each other. `skin()` samples
 * the edges where these meet once, so that all faces share their corners.
 *
 * Frame (footprint.json): origin on the axis of the mapped building, +X east and +Z south; Y = 0 is the level site.
 * The enclosure is drawn as photographed from the summit of Haleakala, its opening toward the east, in a frame of its
 * own turned by TURN. Its published diameter gives the scale for the heights read from that photograph.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { RAD, bar, ladder, line, pane, pick, placed, polar, rail, range, revolve, wall } from './dome.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.7 },
  shell: { slot: 'roof', graph: 'metal_painted', roughness: 0.55 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const WALL = rgb('e6e1d5'),
  BASE = rgb('d2cfc8'),
  SUPPORT = rgb('dcdcd8'),
  SHELL = rgb('e3e1da'),
  SHELL2 = rgb('dad8d1'),
  FACET = rgb('e6e1d2'),
  TAN = rgb('d9c6a0'),
  LOUVRE = rgb('b39a7b'),
  CREAM = rgb('e6dfcb'),
  SLAT = rgb('d3d4d0'),
  JOINT = rgb('b3b0a7'),
  GATE = rgb('a9afab'),
  STEEL = rgb('c3c6c5'),
  SHADE = rgb('6c7072'),
  DOOR = rgb('a4a49d'),
  ROOF = rgb('c6c7c4'),
  CONCRETE = rgb('b0aba1');

const EAVE = 18, // the gallery under the turning enclosure
  BODY = 12.95, // corners of the twelve-sided building
  R = 13.3,
  MID = 27.7, // axis of the horizontal drum
  D = 12.7, // its radius
  LOW = 25, // the drum starts this many degrees below its axis
  SILL = MID - D * Math.sin(LOW * RAD),
  LEAN = 0.31, // the side planes come in by this much for every metre up
  TIP = 24.83, // where they start
  FOLD = 7.5 * RAD, // each half of a side face turns this far from the other
  C = 2.9, // half the width of the shutter's strip
  TURN = 83.5 * RAD; // the opening, from south toward east
/** Azimuth of a point seen `deg` to the right in the photograph, taken from bearing 43 degrees. */
const seen = (deg) => (180 - 43 + deg) * RAD;
/** The leaning face at a height and a distance along it from its fold: how far out it stands. */
const planeX = (y, z = 0) => (R - (y - TIP) * LEAN - Math.abs(z) * Math.sin(FOLD)) / Math.cos(FOLD);
/** The height where the leaning face meets the cylinder at an azimuth. */
const faceFoot = (a) => TIP + (R * (1 - Math.sin(Math.min(a, Math.PI - a) + FOLD))) / LEAN;

const at = (i) => polar((133.7 + 30 * i) * RAD, 0, BODY);
/** The wall of the twelve-sided building at a place seen in the photograph: its frame, u = 0 there, w to fit in. */
function spot(deg, w) {
  const turn = 3.3 + deg,
    i = Math.floor(turn / 30),
    [a, b] = [at(i), at(i + 1)],
    L = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const u = L / 2 + BODY * Math.cos(15 * RAD) * Math.tan((turn - 30 * i - 15) * RAD),
    k = Math.min(L - w / 2 - 0.15, Math.max(w / 2 + 0.15, u)) / L;
  return facade([a[0] + (b[0] - a[0]) * k, a[2] + (b[2] - a[2]) * k], [b[0] - a[0], b[2] - a[2]]);
}

function building(out, detail) {
  for (const i of range(12)) {
    const [a, b] = [at(i), at(i + 1)],
      F = facade([a[0], a[2]], [b[0] - a[0], b[2] - a[2]]),
      L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    pane(out, 'concrete', F, 0, L, -3.5, 0.3, 0, CONCRETE);
    pane(out, 'wall', F, 0, L, 0.3, 2.9, 0, BASE);
    pane(out, 'wall', F, 0, L, 2.9, EAVE - 0.35, 0, WALL);
    if (detail < 2) continue;
    const w = detail > 2 ? 0.035 : 0.05;
    for (const y of [2.9, 5.55, 8.2, 10.85, 13.5]) pane(out, 'wall', F, 0.05, L - 0.05, y - w, y + w, 0.015, JOINT);
    if (detail > 2) for (const [k, y] of [2.9, 5.55, 8.2, 10.85, 13.5].entries()) {
      const u = L * (k % 2 ? 0.5 : i % 2 ? 0.34 : 0.66);
      pane(out, 'wall', F, u - 0.025, u + 0.025, y + 0.06, Math.min(EAVE - 0.4, y + 2.6), 0.012, JOINT);
    }
    bar(out, 'wall', [a[0], 0.2, a[2]], [a[0], EAVE - 0.4, a[2]], 0.07, BASE, 4);
  }
  // The gallery and its rail.
  const n = pick(detail, 16, 24, 48, 72);
  revolve(out, 'trim', [[EAVE - 0.4, 12.4], [EAVE - 0.4, 14.5], [EAVE, 14.5], [EAVE, 13.1]], n, SHELL2);
  if (detail === 1) revolve(out, 'trim', [[EAVE, 14.44], [EAVE + 1.1, 14.44]], n, SLAT);
  if (detail > 1) {
    const m = pick(detail, 0, 0, 36, 60);
    rail(out, 'trim', range(m + 1).map((i) => polar((i / m) * 2 * Math.PI, EAVE, 14.42)), SLAT, { height: 1.15, r: detail > 2 ? 0.035 : 0.055, rails: detail > 2 ? [1, 0.66, 0.33] : [1, 0.5], sides: 3 });
    for (const i of range(24)) {
      const F = wall(i * 15 * RAD, 12.7);
      fbox(out, 'trim', F, -0.08, 0.08, EAVE - 0.75, EAVE - 0.4, 0, 1.7, JOINT, { bottom: true });
    }
  }
  if (detail < 1) return;
  // Doors on two hanging platforms, ladders, louvres and doors at the foot, all on the side toward the summit.
  const P = [[-30, 14.6, 3.5], [-17, 8.5, 2.8]];
  for (const [deg, y, w] of P) {
    const F = spot(deg, w);
    fbox(out, 'trim', F, -w / 2, w / 2, y - 0.18, y, -0.2, 1.5, SLAT, { bottom: true });
    pane(out, 'dark', F, -0.5, 0.5, y, y + 2.2, 0.06, DOOR);
    if (detail < 2) continue;
    const r = detail > 2 ? 0.035 : 0.05;
    rail(out, 'trim', [F.P(-w / 2 + 0.05, y, 0.1), F.P(-w / 2 + 0.05, y, 1.45), F.P(0, y, 1.45), F.P(w / 2 - 0.05, y, 1.45), F.P(w / 2 - 0.05, y, 0.1)], STEEL, { r, rails: [1, 0.5], sides: 3 });
    for (const s of [-1, 1]) bar(out, 'trim', F.P(s * (w / 2 - 0.15), y - 0.15, 1.4), F.P(s * (w / 2 - 0.15), y - 2.3, 0), 0.07, STEEL, 4);
  }
  for (const [deg, w, y0, y1] of [[-9.5, 1.25, 3.4, 4.3], [-8.5, 1.1, 0.3, 2.3], [2.5, 1.2, 0.8, 2.1], [23, 1.1, 0.8, 2], [30, 0.9, 0.3, 2.2], [-62, 1.1, 0.3, 2.4]]) pane(out, 'dark', spot(deg, w), -w / 2, w / 2, y0, y1, 0.06, DOOR);
  if (detail < 2) return;
  // An outside stair on the north side.
  const G = spot(72, 2.6),
    thin = detail > 2 ? 0.035 : 0.05;
  for (const y of [4.6, 7.4, 10.2]) {
    fbox(out, 'trim', G, -1.3, 1.3, y - 0.12, y, 0, 1.3, SLAT, { bottom: true });
    rail(out, 'trim', [G.P(-1.25, y, 0.1), G.P(-1.25, y, 1.25), G.P(1.25, y, 1.25), G.P(1.25, y, 0.1)], STEEL, { r: thin, rails: [1, 0.5], sides: 3 });
  }
  for (const [k, y] of [0.1, 4.6, 7.4].entries()) {
    const u = k % 2 ? -1 : 1,
      top = [4.6, 7.4, 10.2][k];
    for (const d of [0.5, 1.2]) bar(out, 'trim', G.P(u * 1.1, y, d), G.P(-u * 1.1, top, d), 0.07, STEEL, 4);
  }
  for (const u of [-1.25, 1.25]) bar(out, 'trim', G.P(u, 0, 1.25), G.P(u, 10.2, 1.25), 0.06, STEEL, 4);
  pane(out, 'dark', G, -0.45, 0.45, 10.2, 12.3, 0.06, DOOR);
  const up = (deg, y0, y1) => {
    const a = seen(deg),
      side = [Math.cos(a), 0, -Math.sin(a)];
    ladder(out, 'trim', [polar(a, y0, 13.05), polar(a, (y0 + y1) / 2, 13.05), polar(a, y1, 13.05)], STEEL, { width: 0.5, r: 0.04, step: detail > 2 ? 0.35 : 0.8, side, sides: 3 });
  };
  up(-25.5, 14.6, EAVE - 0.4);
  up(-14, 1.6, 6.6);
}

/** The support building with its lift tower: plain white boxes on the mapped outline. */
function support(out, detail) {
  const box = (x0, x1, z0, z1, y1) => {
    abox(out, 'wall', [x0, 0.2, z0], [x1, y1, z1], SUPPORT, { bottom: false });
    quad4(out, 'trim', [x0 + 0.3, y1 + 0.02, z1 - 0.3], [x1 - 0.3, y1 + 0.02, z1 - 0.3], [x1 - 0.3, y1 + 0.02, z0 + 0.3], [x0 + 0.3, y1 + 0.02, z0 + 0.3], ROOF);
    if (detail > 0) {
      // A raised edge round the roof.
      for (const [a, b] of [[[x0, z0], [x1, z0 + 0.3]], [[x0, z1 - 0.3], [x1, z1]], [[x0, z0 + 0.3], [x0 + 0.3, z1 - 0.3]], [[x1 - 0.3, z0 + 0.3], [x1, z1 - 0.3]]]) abox(out, 'wall', [a[0], y1 - 0.05, a[1]], [b[0], y1 + 0.4, b[1]], SUPPORT, { bottom: false });
    }
  };
  abox(out, 'concrete', [-32.25, -3.5, -12.75], [-9, 0.25, 13.65], CONCRETE, { bottom: false });
  box(-32.2, -9, -12.7, 13.6, 9.8);
  box(-28, -10, -10.3, 2.6, 13.4);
  box(-32.2, -19.8, 2.6, 13.6, 23.1);
  if (detail < 1) return;
  const [W, S, N] = [facade([-32.2, 0], [0, 1]), facade([0, 13.6], [1, 0]), facade([0, -12.7], [-1, 0])];
  pane(out, 'dark', W, 5, 10.6, 0.25, 5.2, 0.06, DOOR);
  pane(out, 'dark', W, -8.6, -7.5, 0.25, 2.4, 0.06, DOOR);
  pane(out, 'dark', S, -17, -15.8, 0.25, 2.4, 0.06, DOOR);
  pane(out, 'dark', N, 21, 24.4, 0.25, 3.6, 0.06, DOOR);
  if (detail < 2) return;
  const w = detail > 2 ? 0.03 : 0.045;
  for (const y of [3.4, 6.6]) {
    pane(out, 'wall', W, -12.6, 2.6, y - w, y + w, 0.015, JOINT);
    pane(out, 'wall', N, 10, 32.1, y - w, y + w, 0.015, JOINT);
    pane(out, 'wall', S, -19.8, -10, y - w, y + w, 0.015, JOINT);
  }
  for (const y of [6.6, 10, 13.4, 16.8, 20.2]) {
    pane(out, 'wall', W, 2.7, 13.5, y - w, y + w, 0.015, JOINT);
    pane(out, 'wall', S, -32.1, -19.9, y - w, y + w, 0.015, JOINT);
  }
  for (const u of [-10, -6, -2]) pane(out, 'dark', W, u, u + 1.6, 6.9, 8.1, 0.04, SHADE);
  if (detail > 2) {
    for (const i of range(5)) pane(out, 'wall', W, 5, 10.6, 1.1 + i * 0.85, 1.14 + i * 0.85, 0.075, SHADE);
    abox(out, 'trim', [-18, 13.4, -7], [-15.4, 14.9, -4.6], SLAT);
    abox(out, 'trim', [-25.4, 13.4, -7.4], [-22.2, 14.6, -4.4], SLAT);
  }
}

/** Points of the enclosure's edges: elevations on the drum and the azimuths where drum and cylinder meet. */
function skin(detail) {
  const step = pick(detail, 12.5, LOW / 3, 6.25, 5),
    x = (e) => Math.sqrt(R * R - Math.pow(D * Math.cos(e), 2)),
    y = (e) => MID + D * Math.sin(e);
  // The corner where drum, cylinder and leaning plane meet.
  let [lo, hi] = [10 * RAD, 80 * RAD];
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (x(m) < planeX(y(m), D * Math.cos(m))) lo = m;
    else hi = m;
  }
  const corner = lo;
  const up = range(Math.round(LOW / step) + 1).map((i) => i * step * RAD);
  const over = [...up];
  for (let e = LOW + step; e * RAD < corner - 1.2 * RAD; e += step) over.push(e * RAD);
  over.push(corner);
  const crown = pick(detail, 3, 5, 8, 10),
    top = range(crown).map((i) => corner + ((Math.PI / 2 - corner) * (i + 1)) / crown);
  const half = [...up.slice(1).reverse().map((e) => -e), ...over, ...top];
  const all = [...half, ...half.slice(0, -1).reverse().map((e) => Math.PI - e)];
  const width = (e) => {
    const h = y(e),
      f = Math.PI - e < e ? Math.PI - e : e;
    return f <= corner + 1e-9 ? x(e) : planeX(h, D * Math.cos(e));
  };
  return { all, over, up, corner, width, x, y, step };
}

function enclosure(out, detail) {
  const S = skin(detail),
    P = (x, e, d = 0) => [x, MID + (D + d) * Math.sin(e), (D + d) * Math.cos(e)];
  // The cylinder below the drum: a plain ring with its floor behind the drum.
  const azimuth = (e) => Math.asin(S.x(e) / R),
    first = azimuth(0),
    nf = pick(detail, 2, 4, 6, 10);
  const sides = S.over.map(azimuth),
    last = sides.at(-1),
    ns = pick(detail, 4, 8, 14, 22);
  const ring = [];
  for (const i of range(nf)) ring.push(-first + (2 * first * i) / nf);
  ring.push(...sides);
  const flank = range(ns - 1).map((i) => last + ((Math.PI - 2 * last) * (i + 1)) / ns);
  const full = [...ring, ...flank, ...sides.slice().reverse().map((a) => Math.PI - a)];
  // Front half circle first (from -first to PI - first), then the same turned by PI.
  const circle = [...full.slice(0, -1), ...full.slice(0, -1).map((a) => a + Math.PI)];
  circle.forEach((a, i) => {
    const b = circle[(i + 1) % circle.length] + (i + 1 === circle.length ? 2 * Math.PI : 0);
    quad4(out, 'shell', polar(a, EAVE, R), polar(b, EAVE, R), polar(b, SILL, R), polar(a, SILL, R), SHELL);
  });
  const mirror = (f) => {
    for (const s of [1, -1]) for (const t of [1, -1]) f(s, t);
  };
  // Cylinder above the sill, in four like quarters: from the drum's edge to the leaning plane.
  mirror((s, t) => {
    const Q = (a, y) => [s * R * Math.sin(a), y, t * R * Math.cos(a)],
      put = (p) => fan(out, 'shell', s * t > 0 ? p : p.reverse(), SHELL2);
    const high = (i) => S.y(S.over[i]),
      low = (i) => Math.max(SILL, 2 * MID - high(i));
    // The first step is a triangle: at the level of the axis both edges meet.
    put([Q(sides[0], MID), Q(sides[1], low(1)), Q(sides[1], high(1))]);
    for (const i of range(S.over.length - 1).slice(1)) put([Q(sides[i], low(i)), Q(sides[i + 1], low(i + 1)), Q(sides[i + 1], high(i + 1)), Q(sides[i], high(i))]);
    const rest = [last, ...flank.filter((a) => a <= Math.PI / 2 + 1e-9)];
    for (const i of range(rest.length - 1)) put([Q(rest[i], SILL), Q(rest[i + 1], SILL), Q(rest[i + 1], faceFoot(rest[i + 1])), Q(rest[i], faceFoot(rest[i]))]);
    // The ledge in front of the drum.
    const z = D * Math.cos(LOW * RAD),
      m = [...ring.slice(0, nf).filter((v) => v > -1e-9).map((v) => R * Math.sin(v)), ...S.up.map(S.x)];
    const f = (x) => [s * x, SILL, t * Math.sqrt(R * R - x * x)],
      g = (x) => [s * x, SILL, t * z];
    for (const i of range(m.length - 1)) {
      const q = i < m.length - 2 ? [g(m[i]), f(m[i]), f(m[i + 1]), g(m[i + 1])] : [g(m[i]), f(m[i]), f(m[i + 1])];
      fan(out, 'shell', s * t > 0 ? q : q.reverse(), BASE);
    }
  });
  // The drum: the shutter's strip in the middle, the bands of slats beside it.
  for (const i of range(S.all.length - 1)) {
    const [e, f] = [S.all[i], S.all[i + 1]],
      m = (e + f) / 2 / RAD,
      [w, v] = [S.width(e), S.width(f)];
    const middle = m < 10 ? LOUVRE : m < 41 ? CREAM : m < 86 ? TAN : SHELL;
    quad4(out, 'shell', P(-C, e), P(C, e), P(C, f), P(-C, f), middle);
    for (const s of [-1, 1]) {
      const q = [P(s * C, e), P(s * w, e), P(s * v, f), P(s * C, f)];
      quad4(out, 'shell', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), SHELL2);
    }
  }
  // The leaning faces, each in two halves that meet in a fold.
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const foot = [last, ...flank.filter((a) => a < Math.PI / 2 - 1e-9), Math.PI / 2].map((a) => [s * R * Math.sin(a), faceFoot(a), t * R * Math.cos(a)]),
      top = S.all.filter((e) => e > S.corner + 1e-9 && e < Math.PI / 2 + 1e-9).map((e) => P(s * S.width(e), t > 0 ? e : Math.PI - e));
    const loop = [...foot, ...top.reverse()];
    fan(out, 'shell', s * t > 0 ? loop : loop.reverse(), t > 0 ? FACET : SHELL);
  }
  fittings(out, detail, S, P);
}

function fittings(out, detail, S, P) {
  // Slats over the side bands, louvres under the opening.
  const n = pick(detail, 0, 11, 22, 40);
  const slat = (x0, x1, e, h, d, color) => {
    const [a, b] = [e - h / D / 2, e + h / D / 2],
      [u, v] = [Math.min(x0, x1), Math.max(x0, x1)];
    quad4(out, 'trim', P(u, a, d), P(v, a, d), P(v, b, d), P(u, b, d), color);
    quad4(out, 'trim', P(u, b, d), P(v, b, d), P(v, b, 0), P(u, b, 0), color);
    quad4(out, 'trim', P(u, a, 0), P(v, a, 0), P(v, a, d), P(u, a, d), GATE);
    quad4(out, 'trim', P(u, a, 0), P(u, a, d), P(u, b, d), P(u, b, 0), color);
    quad4(out, 'trim', P(v, a, d), P(v, a, 0), P(v, b, 0), P(v, b, d), color);
  };
  for (const i of range(n)) {
    const e = (-23 + (110 * (i + 0.5)) / n) * RAD,
      w = S.width(e) - 0.15;
    for (const s of [-1, 1]) slat(s * (C + 0.12), s * w, e, (D * 110 * RAD * 0.42) / n, 0.32, SLAT);
  }
  const m = pick(detail, 0, 5, 12, 20);
  for (const i of range(m)) slat(-C + 0.3, C - 0.3, (-21.3 + (31 * (i + 0.5)) / m) * RAD, (D * 31 * RAD * 0.5) / m, 0.12, LOUVRE);
  if (detail > 0) {
    const e = -23.4 * RAD;
    quad4(out, 'dark', P(-C + 0.2, e - 0.018, 0.04), P(C - 0.2, e - 0.018, 0.04), P(C - 0.2, e + 0.03, 0.04), P(-C + 0.2, e + 0.03, 0.04), SHADE);
  }
  // The round cover of the opening, in the plane that touches the drum there.
  const E = 23.5 * RAD,
    k = pick(detail, 10, 18, 32, 48),
    T = (u, v, d) => [u, MID + (D + d) * Math.sin(E) + v * Math.cos(E), (D + d) * Math.cos(E) - v * Math.sin(E)],
    circle = (r, d) => range(k).map((i) => T(r * Math.cos((i / k) * 2 * Math.PI), r * Math.sin((i / k) * 2 * Math.PI), d));
  const band = (a, b, color) => range(k).forEach((i) => quad4(out, 'trim', a[i], a[(i + 1) % k], b[(i + 1) % k], b[i], color));
  if (detail > 0) {
    band(circle(2.5, -0.5), circle(2.5, 0.3), SLAT);
    band(circle(2.5, 0.3), circle(2.2, 0.3), SLAT);
    band(circle(2.2, 0.3), circle(2.2, 0.12), JOINT);
    fan(out, 'trim', circle(2.2, 0.12), CREAM);
  } else fan(out, 'trim', circle(2.45, 0.12), CREAM);
  // The edges of the shutter's strip.
  if (detail > 0) for (const s of [-1, 1]) line(out, 'trim', S.all.filter((e) => e < 100 * RAD).map((e) => P(s * C, e, 0.04)), 0.1, STEEL, 4);
  gates(out, detail);
  if (detail < 2) return;
  // Seams of the sheets on the cylinder.
  const seams = detail > 2 ? 48 : 24;
  for (const i of range(seams)) {
    const a = ((i + 0.5) / seams) * 2 * Math.PI,
      x = Math.abs(R * Math.sin(a)),
      z = Math.abs(R * Math.cos(a));
    const c = Math.cos(Math.PI / 48);
    bar(out, 'shell', polar(a, EAVE + 0.1, R * c + 0.02), polar(a, SILL - 0.05, R * c + 0.02), 0.03, JOINT, 3);
    if (z > D - 1.2) continue;
    const h = Math.min(MID + Math.sqrt(D * D - z * z), TIP + (R - x * Math.cos(FOLD) - z * Math.sin(FOLD)) / LEAN);
    bar(out, 'shell', polar(a, SILL + 0.05, R * c + 0.02), polar(a, h - 0.25, R * c + 0.02), 0.03, JOINT, 3);
  }
  // Rails and lightning rods along the edges of the crown.
  const r = detail > 2 ? 0.035 : 0.05;
  for (const s of [-1, 1]) {
    for (const deg of [62, 90, 118]) {
      const e = deg * RAD,
        p = P(s * (S.width(e) - 0.3), e);
      bar(out, 'trim', p, [p[0] + s * 0.35, p[1] + 1.7, p[2]], 0.05, STEEL, 4);
      bar(out, 'trim', [p[0] - 0.35 + s * 0.28, p[1] + 1.05, p[2]], [p[0] + 0.35 + s * 0.28, p[1] + 1.35, p[2]], 0.035, STEEL, 3);
    }
    const F = wall(s * 78 * RAD, R);
    rail(out, 'trim', [F.P(-2.2, 22.6, 0.12), F.P(-2.2, 22.6, 0.9), F.P(0, 22.6, 0.85), F.P(1.9, 22.6, 0.9), F.P(1.9, 22.6, 0.12)], STEEL, { height: 1.3, r, rails: [1, 0.66, 0.33], sides: 3 });
    fbox(out, 'trim', F, -2.3, 2, 22.48, 22.6, -0.3, 0.95, SLAT, { bottom: true });
  }
}

/** Four rows of ventilation gates on each leaning face: three on either side of the fold, two more at the ends above. */
function gates(out, detail) {
  const len = Math.hypot(1, LEAN),
    rows = [[27, 28.6], [29.3, 31], [31.6, 33.4], [34, 35.9]];
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    // u along the half face from its fold (t gives the side), y the height, d out of the plane.
    const G = (u, y, d) => [s * (planeX(y, u) + (d * Math.cos(FOLD)) / len), y + (d * LEAN) / len, t * (u + (d * Math.sin(FOLD)) / len)];
    const quad = (slot, a, b, c, e, color) => quad4(out, slot, ...(s * t > 0 ? [b, a, e, c] : [a, b, c, e]), color);
    // Seams of the sheets above the gates.
    if (detail > 1) for (const u of [0.1, 1.45, 2.75, 4.05, 5.45, 6.9]) {
      const e = Math.acos(u / D),
        y1 = MID + D * Math.sin(e) - 0.15;
      if (y1 > 36.4) bar(out, 'shell', G(u, 36.05, 0.01), G(u, y1, 0.01), 0.03, JOINT, 3);
    }
    for (const [k, [y0, y1]] of rows.entries()) {
      for (const [from, w, n] of k > 1 ? [[0.35, 1.25, 3], [5.6, 1.4, 2]] : [[0.35, 1.25, 3]]) {
        const end = from + w * n;
        if (detail < 2) {
          if (detail > 0 || from < 1) quad('dark', G(from, y0, 0.12), G(end, y0, 0.12), G(end, y1, 0.12), G(from, y1, 0.12), GATE);
          continue;
        }
        quad('dark', G(from, y0, 0.03), G(end, y0, 0.03), G(end, y1, 0.03), G(from, y1, 0.03), GATE);
        const r = detail > 2 ? 0.05 : 0.065;
        for (const i of range(n + 1)) bar(out, 'trim', G(from + i * w, y0, 0.14), G(from + i * w, y1, 0.14), r, STEEL, detail > 2 ? 4 : 3);
        for (const y of [y0, y1]) bar(out, 'trim', G(from, y, 0.14), G(end, y, 0.14), r, STEEL, detail > 2 ? 4 : 3);
        // A leaf standing a little open in every frame.
        for (const i of range(n)) {
          const [u0, u1] = [from + i * w + 0.17, from + (i + 1) * w - 0.17];
          quad('trim', G(u0, y0 + 0.2, 0.3), G(u1, y0 + 0.2, 0.3), G(u1, y1 - 0.35, 0.08), G(u0, y1 - 0.35, 0.08), SLAT);
        }
        // A narrow walk under every row.
        const q = [G(from - 0.2, y0 - 0.16, 0), G(end + 0.2, y0 - 0.16, 0), G(end + 0.2, y0 - 0.16, 0.55), G(from - 0.2, y0 - 0.16, 0.55)];
        quad('trim', q[3], q[2], q[1], q[0], SLAT);
        quad('trim', q[0], q[1], q[2], q[3], STEEL);
        if (detail > 2) bar(out, 'trim', G(from - 0.2, y0 + 0.85, 0.72), G(end + 0.2, y0 + 0.85, 0.72), 0.03, STEEL, 3);
      }
    }
  }
}

function build(out, detail) {
  building(out, detail);
  support(out, detail);
  enclosure(placed(out, { turn: TURN }), detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'wall', 'shell', 'trim', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
