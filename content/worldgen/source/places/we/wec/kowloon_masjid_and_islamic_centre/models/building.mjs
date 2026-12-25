/**
 * Kowloon Masjid and Islamic Centre, Nathan Road, Hong Kong (1984): a square white marble box whose prayer floor, lit by
 * rows of fifteen pointed windows with stone lattices, stands out over a dark ground floor; on its terrace a smaller upper
 * hall with a pointed dome, and a minaret on each corner. Steps rise from the street to the doors round a boat-shaped bed.
 *
 * Frame (footprint.json): origin under the middle of the front, +Z towards Nathan Road (east), Y = 0 the pavement at the
 * gate, the ground floor 2.35 m above it. Widths and heights come from two aerial and two street photographs fitted
 * together and scaled to the mapped outline.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { around, box, flat, frame, lathe, patch, quad, rgb, side, slab, tri } from './wa.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.6 },
  white: { slot: 'trim', graph: 'plaster_lime', roughness: 0.85 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  ground: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  lattice: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
  paint: { slot: 'door', graph: 'metal_painted', roughness: 0.55 },
};

const MARBLE = rgb('dbd9d5'),
  MARBLE2 = rgb('cfccc7'),
  SOFFIT = rgb('b9b3ab'),
  JOINT = rgb('b3afa9'),
  WHITE = rgb('e9e8e6'),
  SHADE = rgb('d3d2cf'),
  CREAM = rgb('d8ccb6'),
  HOLE = rgb('5a5246'),
  BLUR = rgb('8b806d'),
  GLOW = rgb('d6cb9d'),
  RED = rgb('5f342c'),
  WOOD = rgb('54271f'),
  WOOD2 = rgb('5f2f24'),
  INSIDE = rgb('1d1a19'),
  TERRACE = rgb('a0604f'),
  ROOF = rgb('7f8078'),
  STEP = rgb('8a7f76'),
  STEP2 = rgb('6f655e'),
  PAVING = rgb('7a5f55'),
  GRASS = rgb('5f7148'),
  BUSH = rgb('455a37'),
  STEEL = rgb('a9a59c'),
  GOLD = rgb('a8823f');

const O = frame(0, 0, 0),
  MID = -16.21;
/** The building's own frame, its middle under the dome. */
const F = frame(0, MID, 0);
/** Half widths across the front (x) and in depth (z). */
const BOX = [16.1, 16.21],
  LINE = [15.13, 15.24],
  UPPER = [9.44, 9.56],
  UPLINE = [9.32, 9.44];
const Y = { foot: -2.6, floor: 2.35, soffit: 7.7, band: 6.8, sill: 8.36, frame: 12.55, cove: 12.98, lip: 13.46, top: 13.7, deck: 13.95, rail: 15.03, merlon: 15.55 },
  U = { sill: 14.1, frame: 17.42, cove: 17.68, lip: 18.24, top: 18.46, deck: 18.77, rail: 19.56, merlon: 20.12 };
/** Windows of the prayer floor and of the upper hall: spacing, half width, springing and arch height. */
const BIG = { pitch: 1.85, w: 0.82, spring: 10.87, rise: 1.17 },
  SMALL = { pitch: 1.65, w: 0.7, spring: 16.1, rise: 1.02 };
const range = (n) => Array.from({ length: n }, (_, i) => i);

// --------------------------------------------------------------------------- parts

/** Right half of a horseshoe opening from the foot to the point, as [distance from the middle, height]. */
function arch({ w, spring, rise }, y0, detail) {
  const k = detail > 2 ? [[0.865, 0.08], [0.92, 0.32], [0.87, 0.52], [0.66, 0.75], [0.33, 0.92], [0, 1]] : [[0.88, 0.1], [0.88, 0.5], [0.45, 0.86], [0, 1]];
  return [[w, y0], [w, spring], ...k.map(([a, b]) => [a * w, spring + b * rise])];
}
/** An opening filled at depth d. */
function fill(out, slot, S, u, pts, d, color) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[a, y], [b, z]] = [pts[i], pts[i + 1]];
    patch(out, slot, S.f, S.q(u - a, y, d), S.q(u + a, y, d), S.q(u + b, z, d), S.q(u - b, z, d), color);
  }
}
/** The wall round an opening, from u − l to u + r and up to y1, with its jambs r0 deep. */
function pierce(out, slot, S, u, l, r, pts, y1, d, depth, color, jamb = color) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[a, y], [b, z]] = [pts[i], pts[i + 1]];
    quad(out, slot, S.f, S.q(u - l, y, d), S.q(u - a, y, d), S.q(u - b, z, d), S.q(u - l, z, d), color);
    quad(out, slot, S.f, S.q(u + a, y, d), S.q(u + r, y, d), S.q(u + r, z, d), S.q(u + b, z, d), color);
    quad(out, slot, S.f, S.q(u - a, y, d), S.q(u - a, y, d - depth), S.q(u - b, z, d - depth), S.q(u - b, z, d), jamb);
    quad(out, slot, S.f, S.q(u + a, y, d - depth), S.q(u + a, y, d), S.q(u + b, z, d), S.q(u + b, z, d - depth), jamb);
  }
  flat(out, slot, S, u - l, u + r, pts.at(-1)[1], y1, d, color);
}
/** A flat stroke from p to q on a wall. */
function stroke(out, slot, S, p, q, t, d, color) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
    [x, y] = [((q[0] - p[0]) / l) * (t / 2), ((q[1] - p[1]) / l) * (t / 2)],
    P = (v, a, b) => S.q(v[0] + a * x - b * y, v[1] + a * y + b * x, d);
  quad(out, slot, S.f, P(p, -1, -1), P(q, 1, -1), P(q, 1, 1), P(p, -1, 1), color);
}
/** Mouldings round a rectangle: a profile of [distance out, height] from below to above. */
function sweep(out, slot, f, [hx, hz], profile, colors) {
  for (let i = 0; i + 1 < profile.length; i++) {
    const [[a, y], [b, z]] = [profile[i], profile[i + 1]],
      c = Array.isArray(colors[0]) ? colors[i % colors.length] : colors,
      P = (k, d, h) => [[-1, 1], [1, 1], [1, -1], [-1, -1]][k].map((s, j) => s * ([hx, hz][j] + d)).reduce((v, e, j) => (j ? [v[0], h, e] : [e]), []);
    for (const k of range(4)) quad(out, slot, f, P(k, a, y), P((k + 1) % 4, a, y), P((k + 1) % 4, b, z), P(k, b, z), c);
  }
}
/** Half the outline of a battlement: a bulb on a neck with a point. */
const BULB = [[0.2, 0], [0.13, 0.08], [0.26, 0.26], [0.19, 0.42], [0, 0.54]],
  BUD = [[0.17, 0], [0.25, 0.26], [0, 0.54]];
/** A parapet along S from u0 to u1 with battlements; with `sweepUp` it climbs to the minarets at its ends. */
function parapet(out, S, y0, y1, [m0, m1], detail, color, sweepUp = 0) {
  const t = 0.12,
    L = S.length;
  if (sweepUp && detail > 0) {
    const n = [0, 2, 4, 9][detail],
      reach = 1.55,
      h = (k) => y1 + 1.35 * Math.pow(1 - k / n, 2.3);
    for (const s of [0, 1])
      for (const k of range(n)) {
        const [a, b] = [m0 - sweepUp + (reach * k) / n, m0 - sweepUp + (reach * (k + 1)) / n],
          [p, q, g, e] = s ? [L - b, L - a, h(k + 1), h(k)] : [a, b, h(k), h(k + 1)];
        for (const d of [t, -t]) quad(out, 'white', S.f, S.q(p, y0, d), S.q(q, y0, d), S.q(q, e, d), S.q(p, g, d), color);
        quad(out, 'white', S.f, S.q(p, g, t), S.q(q, e, t), S.q(q, e, -t), S.q(p, g, -t), color);
      }
    slab(out, 'white', S, m0 - sweepUp + reach, L - m0 + sweepUp - reach, y0, y1, -t, t, color, { bottom: false, ends: false });
    flat(out, 'white', side(S.f, [S.q(L, 0, 0)[0], S.q(L, 0, 0)[2]], [S.q(0, 0, 0)[0], S.q(0, 0, 0)[2]]), m0 - sweepUp + reach, L - m0 + sweepUp - reach, y0, y1, t, color);
  } else {
    slab(out, 'white', S, 0, L, y0, y1 + (detail ? 0 : 0.3), -t, t, color, { bottom: false, ends: false });
    flat(out, 'white', side(S.f, [S.q(L, 0, 0)[0], S.q(L, 0, 0)[2]], [S.q(0, 0, 0)[0], S.q(0, 0, 0)[2]]), 0, L, y0, y1 + (detail ? 0 : 0.3), t, color);
  }
  if (detail < 1) return;
  const n = Math.round((m1 - m0) / 0.59),
    p = (m1 - m0) / n,
    b = detail > 2 ? BULB : BUD;
  if (detail < 2) {
    // From afar the battlements are a row of teeth on two faces.
    const k = Math.round(n / 3),
      w = (m1 - m0) / k;
    for (const i of range(k)) patch(out, 'white', S.f, S.q(m0 + w * (i + 0.12), y1, 0), S.q(m0 + w * (i + 0.88), y1, 0), S.q(m0 + w * (i + 0.5), y1 + 0.5, 0), S.q(m0 + w * (i + 0.5), y1 + 0.5, 0), color);
    return;
  }
  for (const i of range(n)) {
    const u = m0 + p * (i + 0.5),
      e = detail > 2 ? t * 0.8 : 0.01;
    for (let j = 0; j + 1 < b.length; j++) {
      const [[a, y], [c, z]] = [b[j], b[j + 1]];
      for (const d of [e, -e]) patch(out, 'white', S.f, S.q(u - a, y1 + y, d), S.q(u + a, y1 + y, d), S.q(u + c, y1 + z, d), S.q(u - c, y1 + z, d), color);
      if (detail > 2) for (const s of [-1, 1]) quad(out, 'white', S.f, S.q(u + s * a, y1 + y, t * 0.8), S.q(u + s * a, y1 + y, -t * 0.8), S.q(u + s * c, y1 + z, -t * 0.8), S.q(u + s * c, y1 + z, t * 0.8), SHADE);
    }
  }
}
/** The stone lattice of a window: three columns of pierced tiles in a pale grid. */
function grille(out, S, u, pts, d, detail) {
  fill(out, 'lattice', S, u, pts, d, detail < 2 ? BLUR : HOLE);
  if (detail < 2) return;
  const w = pts[0][0],
    [y0, y1] = [pts[0][1], pts.at(-1)[1]],
    cell = (2 * w) / 3,
    step = cell * 1.03,
    g = cell * 0.09,
    e = d + 0.015;
  /** Half width of the opening at a height, and its height at a distance from the middle. */
  const W = (y) => { for (let i = 0; i + 1 < pts.length; i++) if (y <= pts[i + 1][1]) return pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * (y - pts[i][1])) / (pts[i + 1][1] - pts[i][1] || 1); return 0; };
  let H = y1;
  while (W(H) < cell / 2 + g) H -= 0.02;
  for (const s of [-1, 1]) {
    flat(out, 'lattice', S, u + (s * cell) / 2 - g, u + (s * cell) / 2 + g, y0, H, e, CREAM);
    flat(out, 'lattice', S, u + s * (w - g / 2) - g / 2, u + s * (w - g / 2) + g / 2, y0, pts[1][1], e, CREAM);
  }
  for (let y = y0; y < y1 - 0.2; y += step) {
    const [a, b] = [W(y + 0.001), W(y + 2 * g)];
    quad(out, 'lattice', S.f, S.q(u - a, y, e), S.q(u + a, y, e), S.q(u + b, y + 2 * g, e), S.q(u - b, y + 2 * g, e), CREAM);
    if (detail < 3) continue;
    const m = y + g + step / 2;
    for (const s of [-1, 0, 1]) if (W(m + step * 0.4) > Math.abs(s) * cell + cell * 0.42) flower(out, S, u + s * cell, m, cell / 2 - g, e);
  }
}
/** The pattern in one tile: two diagonals and a ring. */
function flower(out, S, u, y, r, d) {
  for (const s of [-1, 1]) stroke(out, 'lattice', S, [u - r, y - s * r], [u + r, y + s * r], 0.035, d, CREAM);
  for (const [k, e, c] of [[0.66, 0.004, CREAM], [0.4, 0.01, HOLE]]) patch(out, 'lattice', S.f, S.q(u - r * k, y, d + e), S.q(u, y - r * k, d + e), S.q(u + r * k, y, d + e), S.q(u, y + r * k, d + e), c);
}

// --------------------------------------------------------------------------- the prayer floor

/** One side of the marble box: apron, corner fields and fifteen windows. */
function flank(out, S, detail) {
  const m = S.length / 2,
    n = 15,
    half = (n * BIG.pitch) / 2,
    e = half + 0.14,
    back = -0.28;
  // The apron, a beam in front of the floor behind.
  flat(out, 'marble', S, 0, S.length, Y.band, Y.sill, 0, MARBLE);
  if (detail > 0) quad(out, 'marble', S.f, S.q(0, Y.sill, 0), S.q(S.length, Y.sill, 0), S.q(S.length, Y.sill, back - 0.2), S.q(0, Y.sill, back - 0.2), MARBLE2);
  if (detail > 2)
    for (const i of range(Math.floor(S.length / 0.8))) {
      const u = 0.4 + i * 0.8;
      if (u < S.length - 0.2) flat(out, 'marble', S, u - 0.012, u + 0.012, Y.band, Y.sill, 0.006, JOINT);
    }
  if (detail < 1) {
    flat(out, 'marble', S, 0, S.length, Y.sill, Y.cove, 0, MARBLE);
    for (const i of range(n)) patch(out, 'lattice', S.f, S.q(m - half + BIG.pitch * i + 0.2, Y.sill + 0.1, 0.04), S.q(m - half + BIG.pitch * (i + 1) - 0.2, Y.sill + 0.1, 0.04), S.q(m - half + BIG.pitch * (i + 0.72), 11.9, 0.04), S.q(m - half + BIG.pitch * (i + 0.28), 11.9, 0.04), HOLE);
    return;
  }
  // Corner fields of marble, a little proud of the windows.
  const f = -0.1;
  for (const [a, b, s] of [[0.1, m - e, 1], [m + e, S.length - 0.1, -1]]) {
    flat(out, 'marble', S, a, b, Y.sill, Y.frame + 0.3, f, MARBLE);
    const c = s > 0 ? b : a;
    quad(out, 'marble', S.f, S.q(c, Y.sill, s > 0 ? f : back), S.q(c, Y.sill, s > 0 ? back : f), S.q(c, Y.frame, s > 0 ? back : f), S.q(c, Y.frame, s > 0 ? f : back), MARBLE2);
    if (detail > 2) for (const y of [9.45, 10.55, 11.65]) flat(out, 'marble', S, a, b, y - 0.012, y + 0.012, f + 0.006, JOINT);
  }
  flat(out, 'marble', S, m - e, m + e, Y.frame, Y.frame + 0.3, f, MARBLE);
  quad(out, 'marble', S.f, S.q(m - e, Y.frame, back), S.q(m + e, Y.frame, back), S.q(m + e, Y.frame, f), S.q(m - e, Y.frame, f), MARBLE2);
  for (const s of [-1, 1]) flat(out, 'white', S, m + (s < 0 ? -e : half), m + (s < 0 ? -half : e), Y.sill, Y.frame, back, WHITE);
  for (const i of range(n)) {
    const u = m - half + BIG.pitch * (i + 0.5),
      pts = arch(BIG, Y.sill, detail),
      p = BIG.pitch / 2;
    if (detail < 2) {
      flat(out, 'white', S, u - p, u + p, Y.sill, Y.frame, back, WHITE);
      fill(out, 'lattice', S, u, pts, back + 0.03, BLUR);
      continue;
    }
    pierce(out, 'white', S, u, p, p, pts, Y.frame, back, 0.2, WHITE, SHADE);
    grille(out, S, u, pts, back - 0.2, detail);
    if (detail < 3) continue;
    // The sunk line round each arch.
    for (const s of [-1, 1]) flat(out, 'white', S, u + s * 0.84 - 0.015, u + s * 0.84 + 0.015, BIG.spring + 0.02, Y.frame - 0.17, back + 0.006, JOINT);
    flat(out, 'white', S, u - 0.84, u + 0.84, Y.frame - 0.2, Y.frame - 0.17, back + 0.006, JOINT);
  }
}
/** The marble box, its cornice, the terrace with the parapet. */
function prayerFloor(out, detail) {
  for (const S of around(F, ...BOX)) flank(out, S, detail);
  const lip = [[0.62, Y.lip], [0.8, Y.lip], [0.8, Y.top]];
  if (detail < 2) sweep(out, 'marble', F, BOX, [[-0.1, Y.cove - (detail ? 0.13 : 0)], [0.8, Y.lip], [0.8, Y.top], [-1.2, Y.top]], [SOFFIT, MARBLE, MARBLE2]);
  else {
    const cove = detail > 2 ? [[0.1, 13], [0.2, 13.12], [0.38, 13.26], [0.62, 13.36]] : [[0.1, 13], [0.3, 13.24]];
    sweep(out, 'marble', F, BOX, [[-0.1, 12.72], [-0.02, 12.72], [-0.02, 12.84], [0.06, 12.9], [0.06, 13], ...cove, ...lip, [-1.2, Y.top]], [MARBLE2, MARBLE, MARBLE2, MARBLE, MARBLE2, ...cove.map(() => SOFFIT), SOFFIT, MARBLE, MARBLE2]);
  }
  const s = [LINE[0] - 0.05, LINE[1] - 0.05];
  quad(out, 'deck', F, [-s[0], Y.deck, s[1]], [s[0], Y.deck, s[1]], [s[0], Y.deck, -s[1]], [-s[0], Y.deck, -s[1]], TERRACE);
  for (const S of around(F, ...LINE)) parapet(out, S, Y.top - 0.05, Y.rail, [2.32, S.length - 2.32], detail, WHITE, 1.6);
}

// --------------------------------------------------------------------------- the upper hall and the dome

function upperHall(out, detail) {
  const sides = around(F, ...UPPER);
  sides.forEach((S, k) => {
    const m = S.length / 2;
    if (detail < 1) return flat(out, 'white', S, 0, S.length, Y.deck, U.cove, 0, WHITE);
    const p = SMALL.pitch / 2,
      groups = [-5.8, 0, 5.8],
      back = -0.16;
    // Piers between the groups of three.
    const edges = [0, ...groups.flatMap((g) => [m + g - 3 * p, m + g + 3 * p]), S.length];
    for (const i of range(4)) flat(out, 'white', S, edges[2 * i], edges[2 * i + 1], Y.deck, U.cove, 0, WHITE);
    groups.forEach((g, j) => {
      const [a, b] = [m + g - 3 * p, m + g + 3 * p];
      flat(out, 'white', S, a, b, U.frame, U.cove, 0, WHITE);
      flat(out, 'white', S, a, b, Y.deck, U.sill, back, WHITE);
      if (detail > 1) {
        quad(out, 'white', S.f, S.q(a, U.frame, back), S.q(b, U.frame, back), S.q(b, U.frame, 0), S.q(a, U.frame, 0), SHADE);
        for (const [c, d0, d1] of [[a, 0, back], [b, back, 0]]) quad(out, 'white', S.f, S.q(c, Y.deck, d0), S.q(c, Y.deck, d1), S.q(c, U.frame, d1), S.q(c, U.frame, d0), SHADE);
      }
      for (const i of range(3)) {
        const u = m + g + SMALL.pitch * (i - 1),
          door = k === 1 && j === 1 && i === 1,
          pts = arch(SMALL, U.sill, detail);
        if (detail < 2) {
          flat(out, 'white', S, u - p, u + p, U.sill, U.frame, back, WHITE);
          fill(out, 'lattice', S, u, pts, back + 0.03, BLUR);
          continue;
        }
        pierce(out, 'white', S, u, p, p, pts, U.frame, back, 0.16, WHITE, SHADE);
        if (door) fill(out, 'paint', S, u, pts, back - 0.16, INSIDE);
        else grille(out, S, u, pts, back - 0.16, detail);
      }
    });
  });
  const lip = [[0.78, U.lip], [0.78, U.top], [-0.4, U.top]];
  if (detail < 2) sweep(out, 'white', F, UPPER, [[0, U.cove], ...lip], [SOFFIT, WHITE, WHITE]);
  else sweep(out, 'white', F, UPPER, [[0, U.cove], [0.07, U.cove], [0.07, U.cove + 0.12], [0.24, U.cove + 0.3], [0.6, U.lip - 0.03], ...lip], [WHITE, WHITE, SOFFIT, SOFFIT, SOFFIT, WHITE, WHITE]);
  quad(out, 'deck', F, [-UPLINE[0], U.deck, UPLINE[1]], [UPLINE[0], U.deck, UPLINE[1]], [UPLINE[0], U.deck, -UPLINE[1]], [-UPLINE[0], U.deck, -UPLINE[1]], ROOF);
  for (const S of around(F, ...UPLINE)) parapet(out, S, U.top - 0.05, U.rail, [0.1, S.length - 0.1], detail, WHITE);
}
/** The pointed dome over its short drum, with four seams. */
const DOME = [[18.7, 4.7], [21.3, 4.72], [21.75, 4.92], [22.6, 5.02], [23.4, 4.93], [24.2, 4.67], [25, 4.3], [25.8, 3.86], [26.6, 3.28], [27.36, 2.5], [27.9, 1.6], [28.25, 0.78], [28.42, 0]];
function dome(out, detail) {
  const rows = detail > 1 ? DOME : detail ? DOME.filter((_, i) => i % 2 === 0) : [0, 1, 3, 6, 9, 12].map((i) => DOME[i]),
    c = [0, MID + 0.11];
  lathe(out, 'white', c, rows.map(([y, r]) => [y, r, r]), [12, 20, 36, 56][detail], WHITE);
  if (detail < 3) return;
  for (const k of range(4)) {
    const a = (Math.PI / 4) * (2 * k + 1);
    for (let i = 0; i + 2 < DOME.length; i++) {
      const [[y, r], [z, s]] = [DOME[i], DOME[i + 1]],
        P = (h, e, w) => [c[0] + Math.cos(a) * (e + 0.015) - Math.sin(a) * w, h, c[1] + Math.sin(a) * (e + 0.015) + Math.cos(a) * w];
      quad(out, 'white', O, P(y, r, 0.02), P(y, r, -0.02), P(z, s, -0.02), P(z, s, 0.02), JOINT);
    }
  }
}
/** A corner minaret: round shaft, gallery ring, open lantern with a small dome. */
function minaret(out, sx, sz, detail) {
  const [x, z] = [sx * LINE[0], sz * LINE[1]],
    c = F.xz(x, z),
    n = [6, 10, 16, 28][detail],
    L = (slot, rows, color, m = n) => lathe(out, slot, c, rows.map(([y, r]) => [y, r, r]), m, color);
  if (detail < 1) {
    L('white', [[Y.top, 0.76], [21.3, 0.76], [22, 1.31], [22.1, 1.31], [22.1, 0.8], [23.6, 0.8], [24.8, 0]], WHITE);
    return;
  }
  L('white', [[Y.top - 0.02, 0.76], [21, 0.76], [21.3, 0.86], [21.68, 1.26], [21.72, 1.31], [22.1, 1.31], [22.1, 0]], WHITE);
  const f = frame(c[0], c[1], 0),
    h = 0.74;
  if (detail < 2) box(out, 'white', f, [-h, 22.1, -h], [h, 23.6, h], SHADE, { top: false });
  else if (detail < 3) {
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(out, 'white', f, [Math.min(a * h, a * 0.42), 22.1, Math.min(b * h, b * 0.42)], [Math.max(a * h, a * 0.42), 23, Math.max(b * h, b * 0.42)], WHITE, { top: false });
    box(out, 'white', f, [-h, 23, -h], [h, 23.6, h], WHITE, { top: false, bottom: true });
  }
  else {
    const inner = around(f, h - 0.16, h - 0.16);
    around(f, h, h).forEach((S, i) => {
      const pts = arch({ w: 0.42, spring: 22.92, rise: 0.42 }, 22.3, detail);
      pierce(out, 'white', S, h, h, h, pts, 23.6, 0, 0.16, WHITE, SHADE);
      flat(out, 'white', S, 0, 2 * h, 22.1, 22.3, 0, WHITE);
      quad(out, 'white', f, S.q(h - 0.42, 22.3, 0), S.q(h + 0.42, 22.3, 0), S.q(h + 0.42, 22.3, -0.16), S.q(h - 0.42, 22.3, -0.16), SHADE);
      // The inner faces of the piers, seen through the arches.
      const T = inner[i],
        w = h - 0.16,
        R = side(f, [T.q(2 * w, 0, 0)[0], T.q(2 * w, 0, 0)[2]], [T.q(0, 0, 0)[0], T.q(0, 0, 0)[2]]);
      for (let k = 0; k + 1 < pts.length; k++) for (const s of [-1, 1]) {
        const [[a, y], [b, e]] = [pts[k], pts[k + 1]];
        if (s < 0) quad(out, 'white', f, R.q(0, y, 0), R.q(w - a, y, 0), R.q(w - b, e, 0), R.q(0, e, 0), SHADE);
        else quad(out, 'white', f, R.q(w + a, y, 0), R.q(2 * w, y, 0), R.q(2 * w, e, 0), R.q(w + b, e, 0), SHADE);
      }
      flat(out, 'white', R, 0, 2 * w, pts.at(-1)[1], 23.6, 0, SHADE);
      flat(out, 'white', R, 0, 2 * w, 22.1, 22.3, 0, SHADE);
    });
  }
  box(out, 'white', f, [-0.97, 23.6, -0.97], [0.97, 23.8, 0.97], WHITE, { bottom: true });
  L('white', [[23.78, 0.5], [23.95, 0.56], [24.15, 0.58], [24.42, 0.5], [24.64, 0.33], [24.81, 0]], WHITE, detail > 1 ? n : 8);
  if (detail < 3) return;
  // The low door to its stair, towards the terrace.
  const r = 0.765,
    a = Math.atan2(-sz, -sx),
    q = (u, y) => [c[0] + Math.cos(a + u) * (r + 0.01), y, c[1] + Math.sin(a + u) * (r + 0.01)],
    D = [[0.34, Y.deck], [0.34, 15.2], [0.24, 15.5], [0, 15.72]];
  for (let i = 0; i + 1 < D.length; i++) patch(out, 'lattice', O, q(D[i][0], D[i][1]), q(-D[i][0], D[i][1]), q(-D[i + 1][0], D[i + 1][1]), q(D[i + 1][0], D[i + 1][1]), HOLE);
}

// --------------------------------------------------------------------------- the ground floor

/** Letters of straight strokes, 4 wide and 6 high, small ones 4 high. */
const FONT = {
  K: [[0, 0, 0, 6], [0, 2.6, 3.6, 6], [1, 3.4, 3.8, 0]],
  M: [[0, 0, 0.5, 6], [0.5, 6, 2, 1], [2, 1, 3.5, 6], [3.5, 6, 4, 0]],
  I: [[1, 0, 1, 6]],
  C: [[4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 4.6], [0, 4.6, 0, 1.4], [0, 1.4, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1]],
  o: [[0.8, 0, 2.2, 0], [2.2, 0, 3, 1], [3, 1, 3, 3], [3, 3, 2.2, 4], [2.2, 4, 0.8, 4], [0.8, 4, 0, 3], [0, 3, 0, 1], [0, 1, 0.8, 0]],
  w: [[0, 4, 0.9, 0], [0.9, 0, 1.8, 3.6], [1.8, 3.6, 2.7, 0], [2.7, 0, 3.6, 4]],
  l: [[0.6, 0, 0.6, 6]],
  n: [[0, 0, 0, 4], [0, 3, 1, 4], [1, 4, 2.2, 4], [2.2, 4, 2.8, 3.2], [2.8, 3.2, 2.8, 0]],
  s: [[2.8, 3.6, 0.8, 4], [0.8, 4, 0, 3], [0, 3, 2.8, 1.2], [2.8, 1.2, 2, 0], [2, 0, 0, 0.4]],
  q: [[2.9, -2, 2.9, 4], [2.9, 4, 0.8, 4], [0.8, 4, 0, 3], [0, 3, 0, 1], [0, 1, 0.8, 0], [0.8, 0, 2.9, 0.6]],
  u: [[0, 4, 0, 1], [0, 1, 0.8, 0], [0.8, 0, 2.8, 0.6], [2.8, 0, 2.8, 4]],
  e: [[0, 2, 3, 2], [3, 2, 3, 3.2], [3, 3.2, 2, 4], [2, 4, 0.8, 4], [0.8, 4, 0, 3], [0, 3, 0, 1], [0, 1, 0.8, 0], [0.8, 0, 2.8, 0.2]],
  a: [[0.2, 3.7, 2, 4], [2, 4, 2.8, 3], [2.8, 3, 2.8, 0], [2.8, 2.3, 0.8, 2.2], [0.8, 2.2, 0, 1.1], [0, 1.1, 0.7, 0], [0.7, 0, 2.8, 0.6]],
  d: [[2.9, 0, 2.9, 6], [2.9, 4, 0.8, 4], [0.8, 4, 0, 3], [0, 3, 0, 1], [0, 1, 0.8, 0], [0.8, 0, 2.9, 0.6]],
  i: [[0.6, 0, 0.6, 4], [0.6, 5.2, 0.6, 5.8]],
  m: [[0, 0, 0, 4], [0, 3.4, 1.6, 4], [1.6, 4, 2, 3], [2, 3, 2, 0], [2, 3.2, 3.6, 4], [3.6, 4, 4, 3], [4, 3, 4, 0]],
  c: [[2.8, 3.7, 0.8, 4], [0.8, 4, 0, 3], [0, 3, 0, 1], [0, 1, 0.8, 0], [0.8, 0, 2.8, 0.3]],
  t: [[0.9, 5.4, 0.9, 0.6], [0.9, 0.6, 2, 0], [0, 4, 2, 4]],
  r: [[0, 0, 0, 4], [0, 2.8, 0.8, 4], [0.8, 4, 2, 4]],
};
const WIDTH = { I: 2, l: 1.4, i: 1.4, t: 2.4, r: 2.4, K: 4.6, M: 5, C: 4.8, w: 4.4, m: 4.8 };
function words(out, S, text, u, y, h, d, color) {
  const w = [...text].map((c) => (c === ' ' ? 2.2 : (WIDTH[c] ?? 3.8))),
    k = h / 6;
  let x = u - (w.reduce((a, b) => a + b, 0) * k) / 2;
  [...text].forEach((c, i) => {
    for (const [a, b, e, g] of FONT[c] ?? []) stroke(out, 'lattice', S, [x + a * k, y + b * k], [x + e * k, y + g * k], h * 0.1, d, color);
    x += w[i] * k;
  });
}
/** The name in Arabic on the apron, traced from a photograph: polylines in its pixels, middle and foot at [653, 460]. */
const SCRIPT = [
  [1272, 75, 1275, 230], [1235, 62, 1240, 160, 1215, 185, 1190, 150, 1180, 180, 1160, 150, 1150, 180, 1110, 150, 1195, 205, 1120, 208, 1080, 190], [1130, 105, 1225, 62], [1095, 70, 1092, 120, 1112, 130],
  [1060, 100, 1070, 185, 1035, 218, 1012, 198, 1020, 150], [1035, 55, 1038, 185], [978, 48, 980, 180, 960, 185], [905, 150, 1000, 190, 900, 192], [955, 205, 950, 222], [870, 42, 872, 175, 900, 190],
  [775, 108, 730, 90, 760, 80, 790, 108, 745, 150, 745, 190, 790, 215, 870, 200], [800, 110, 850, 95, 850, 110, 810, 180], [800, 165, 850, 135], [880, 115, 955, 60], [905, 90, 920, 130],
  [700, 110, 680, 120, 700, 140, 715, 110, 700, 170, 650, 200, 620, 175], [655, 35, 655, 180], [615, 25, 620, 120, 590, 185], [590, 165, 640, 110], [665, 85, 730, 48],
  [560, 40, 510, 45, 505, 80, 590, 100, 545, 150, 500, 180, 430, 185, 410, 150], [430, 80, 490, 42], [450, 112, 455, 126], [388, 35, 395, 190, 325, 225], [350, 30, 345, 170, 310, 190], [260, 35, 330, 120, 390, 185], [325, 35, 330, 75], [245, 90, 250, 120],
  [210, 30, 200, 170, 150, 190, 110, 185], [200, 170, 230, 140, 260, 165, 300, 150, 310, 170], [120, 30, 160, 80, 150, 150, 110, 190], [120, 60, 90, 70, 110, 100, 60, 180, 28, 150, 40, 90], [60, 35, 65, 80],
  [460, 335, 450, 400, 490, 430, 550, 400, 555, 315], [505, 278, 500, 325], [505, 354, 512, 368], [650, 285, 660, 390, 620, 380, 600, 400, 630, 410, 600, 440, 565, 430, 565, 380], [590, 350, 630, 300], [690, 290, 690, 350],
  [850, 370, 880, 330, 860, 300, 800, 310, 780, 330, 830, 385, 815, 410, 740, 405, 710, 395, 740, 380, 755, 420, 710, 455, 675, 430, 680, 385], [720, 330, 790, 292],
];
/** A pierced square of the ground floor, lit from inside. */
function square(out, S, u, y, r, d, detail, n = 5) {
  flat(out, 'lattice', S, u - r, u + r, y - r, y + r, d + 0.012, GLOW);
  if (detail < 3) return;
  for (const i of range(n)) for (const j of range(n)) {
    const [a, b] = [u - r + ((i + 0.5) * 2 * r) / n, y - r + ((j + 0.5) * 2 * r) / n],
      k = (r / n) * 0.62,
      t = (i + j) % 2 ? 0.75 : 1;
    patch(out, 'lattice', S.f, S.q(a - k * t, b, d + 0.02), S.q(a, b - k, d + 0.02), S.q(a + k * t, b, d + 0.02), S.q(a, b + k, d + 0.02), HOLE);
  }
}
/** The dark ground floor under the box: a long bay with lattices and doors, deeper ends, marble piers on the corners. */
function groundFloor(out, detail) {
  // The floor behind the apron.
  if (detail < 1) {
    box(out, 'ground', F, [-14.4, Y.floor, -14.5], [14.4, Y.band + 0.5, 14.5], RED, { top: false });
    quad(out, 'ground', F, [-BOX[0], Y.band, -BOX[1]], [BOX[0], Y.band, -BOX[1]], [BOX[0], Y.band, BOX[1]], [-BOX[0], Y.band, BOX[1]], INSIDE);
  } else {
    sweep(out, 'marble', F, [BOX[0] - 0.3, BOX[1] - 0.3], [[0.3, Y.band], [0, Y.band], [0, Y.soffit]], [SOFFIT, SOFFIT]);
    quad(out, 'white', F, [-BOX[0], Y.soffit, -BOX[1]], [BOX[0], Y.soffit, -BOX[1]], [BOX[0], Y.soffit, BOX[1]], [-BOX[0], Y.soffit, BOX[1]], SOFFIT);
    const pitch = 0.795,
      half = 13 * pitch;
    around(F, BOX[0] - 1.6, BOX[1] - 1.6).forEach((S, k) => {
      const m = S.length / 2,
        [a, b] = [m - half - 0.35, m + half + 0.35],
        front = k === 0,
        rear = k === 2,
        cut = front && detail > 1,
        doors = [-8, 0, 8].map((i) => m + i * pitch),
        head = 5.03;
      const wall = (u0, u1, y0, y1) => flat(out, 'ground', S, u0, u1, y0, y1, 0, RED);
      if (cut) {
        wall(a, b, head, Y.soffit);
        const e = [a, ...doors.flatMap((c) => [c - 1.5 * pitch, c + 1.5 * pitch]), b];
        for (const i of range(4)) wall(e[2 * i], e[2 * i + 1], Y.floor, head);
        for (const c of doors) {
          const w = 1.5 * pitch;
          for (const s of [-1, 1]) quad(out, 'ground', S.f, S.q(c + s * w, Y.floor, s < 0 ? 0 : -0.5), S.q(c + s * w, Y.floor, s < 0 ? -0.5 : 0), S.q(c + s * w, head, s < 0 ? -0.5 : 0), S.q(c + s * w, head, s < 0 ? 0 : -0.5), RED);
          quad(out, 'ground', S.f, S.q(c - w, head, -0.5), S.q(c + w, head, -0.5), S.q(c + w, head, 0), S.q(c - w, head, 0), RED);
          flat(out, 'paint', S, c - w, c + w, Y.floor, head, -0.5, INSIDE);
          // The leaves, folded back against the wall.
          for (const s of [-1, 1]) {
            const [p, q] = s < 0 ? [c - 3 * pitch + 0.06, c - w - 0.02] : [c + w + 0.02, c + 3 * pitch - 0.06];
            slab(out, 'paint', S, p, q, Y.floor + 0.03, head - 0.03, 0, 0.09, WOOD, { bottom: false });
            if (detail > 2) for (const i of range(2)) for (const [y, z] of [[2.55, 3.35], [3.5, 4.3], [4.43, 4.85]]) flat(out, 'paint', S, p + ((q - p) * i) / 2 + 0.07, p + ((q - p) * (i + 1)) / 2 - 0.07, y, z, 0.1, WOOD2);
          }
        }
        // The board over the middle door.
        flat(out, 'paint', S, m - 2 * pitch, m + 2 * pitch, 5.2, 6.1, 0.06, INSIDE);
      } else wall(a, b, Y.floor, Y.soffit);
      // The deep ends.
      const deep = -1.4;
      for (const [c, e, s] of [[1.4, a, 1], [b, S.length - 1.4, -1]]) {
        flat(out, 'ground', S, c, e, Y.floor, Y.soffit, deep, WOOD);
        const g = s > 0 ? e : c;
        quad(out, 'ground', S.f, S.q(g, Y.floor, s > 0 ? deep : 0), S.q(g, Y.floor, s > 0 ? 0 : deep), S.q(g, Y.soffit, s > 0 ? 0 : deep), S.q(g, Y.soffit, s > 0 ? deep : 0), RED);
      }
      if (rear) return;
      if (detail < 2) {
        flat(out, 'lattice', S, m - half + 0.1, m + half - 0.1, 5.4, 6.76, 0.03, rgb('9c8a66'));
        if (front) for (const c of doors) flat(out, 'paint', S, c - 1.2, c + 1.2, Y.floor, head, 0.03, INSIDE);
        return;
      }
      for (const i of range(26)) for (const j of range(6)) {
        const u = m - half + pitch * (i + 0.5),
          y = 7.27 - 0.8 * j,
          strip = [0, 1, 8, 9, 16, 17, 24, 25].includes(i);
        if (front && ((j > 2 && !strip) || (j === 2 && i > 10 && i < 15))) continue;
        if (detail < 3 && j === 0) continue;
        square(out, S, u, y, 0.3, 0, detail, front ? 5 : 3);
      }
      if (front && detail > 2) {
        const T = { ...S, q: (u, y, d) => S.q(u, y, d + deep) };
        ['Kowloon Mosque', 'and', 'Islamic Centre'].forEach((t, i) => words(out, T, t, 2.62, 5.95 - i * 0.52, 0.29, 0.03, GOLD));
      }
    });
  }
  // Marble piers round each corner, with a pointed opening in both faces.
  const w = 2.35,
    pts = arch({ w: 0.6, spring: 4.45, rise: 1.05 }, Y.floor, detail);
  for (const S of around(F, ...BOX))
    for (const s of [0, 1]) {
      const u = s ? S.length - 1.24 : 1.24,
        [l, r] = s ? [w - 1.24, 1.24] : [1.24, w - 1.24];
      if (detail < 2) {
        flat(out, 'marble', S, u - l, u + r, Y.floor, Y.band, 0, MARBLE);
        if (detail) fill(out, 'paint', S, u, pts, 0.03, INSIDE);
        continue;
      }
      pierce(out, 'marble', S, u, l, r, pts, Y.band, 0, 0.3, MARBLE, MARBLE2);
      // The inner face and the end of the pier.
      const c = s ? S.length - w : w;
      quad(out, 'marble', S.f, S.q(c, Y.floor, s ? -0.3 : 0), S.q(c, Y.floor, s ? 0 : -0.3), S.q(c, Y.band, s ? 0 : -0.3), S.q(c, Y.band, s ? -0.3 : 0), MARBLE2);
      const R = side(S.f, [S.q(S.length, 0, -0.3)[0], S.q(S.length, 0, -0.3)[2]], [S.q(0, 0, -0.3)[0], S.q(0, 0, -0.3)[2]]),
        v = S.length - u,
        [a, b] = s ? [v - r + 0.3, v + l] : [v - r, v + l - 0.3];
      for (let i = 0; i + 1 < pts.length; i++) {
        const [[p, y], [q, z]] = [pts[i], pts[i + 1]];
        quad(out, 'marble', S.f, R.q(a, y, 0), R.q(v - p, y, 0), R.q(v - q, z, 0), R.q(a, z, 0), MARBLE2);
        quad(out, 'marble', S.f, R.q(v + p, y, 0), R.q(b, y, 0), R.q(b, z, 0), R.q(v + q, z, 0), MARBLE2);
      }
      flat(out, 'marble', R, a, b, pts.at(-1)[1], Y.band, 0, MARBLE2);
    }
  if (detail < 2) return;
  const k = 0.002454,
    P = around(F, ...BOX)[0];
  for (const l of SCRIPT) for (let i = 0; i + 3 < l.length; i += 2) stroke(out, 'lattice', P, [BOX[0] + (l[i] - 653) * k, 6.9 + (460 - l[i + 1]) * k], [BOX[0] + (l[i + 2] - 653) * k, 6.9 + (460 - l[i + 3]) * k], 0.06, 0.05, GOLD);
}

// --------------------------------------------------------------------------- terrace, steps and garden

const EDGE = 0.45,
  EAST = 17.2,
  WEST = -17.2,
  REAR = -33.6,
  FENCE = 6.3;
/** Half width of the steps at a distance before the front. */
const STAIR = [[EDGE, 7.6], [1.25, 7.5], [2.64, 6.9], [3.4, 6], [4.1, 5.15], [4.75, 5.2]];
const at = (table, z) => { for (let i = 0; i + 1 < table.length; i++) if (z <= table[i + 1][0]) return table[i][1] + ((table[i + 1][1] - table[i][1]) * (z - table[i][0])) / (table[i + 1][0] - table[i][0]); return table.at(-1)[1]; };
/** Half width of the bed in the middle of the steps. */
const BED = [[0.6, 1.25], [1.4, 1.7], [2.3, 1.78], [3.3, 1.4], [4.65, 0.72]];
const drop = (z) => Y.floor * (1 - Math.min(1, Math.max(0, (z - 1.25) / 3.45)));

/** A face drawn for the +X half, turned over where s is negative. */
const turn = (out, slot, s, a, b, c, d, color) => (s > 0 ? quad(out, slot, O, a, b, c, d, color) : quad(out, slot, O, d, c, b, a, color));

function forecourt(out, detail) {
  // The plinth the building stands on, paved round the walls.
  box(out, 'ground', O, [WEST, Y.foot, REAR], [EAST, Y.floor, EDGE], PAVING);
  if (detail < 1) {
    quad(out, 'ground', O, [-7, 0, 4.75], [7, 0, 4.75], [7, Y.floor, EDGE], [-7, Y.floor, EDGE], STEP);
    return;
  }
  // Steps: a level first, then fourteen risers.
  quad(out, 'ground', O, [-7.5, Y.floor, 1.25], [7.5, Y.floor, 1.25], [7.6, Y.floor, EDGE], [-7.6, Y.floor, EDGE], PAVING);
  const n = [0, 1, 7, 14][detail],
    run = 3.45;
  if (n === 1) quad(out, 'ground', O, [-5.2, 0, 4.7], [5.2, 0, 4.7], [7.5, Y.floor, 1.25], [-7.5, Y.floor, 1.25], STEP);
  else
    for (const i of range(n)) {
      const [z, e] = [1.25 + (run * i) / (n - 1), 1.25 + (run * (i + 1)) / (n - 1)],
        [y, h] = [Y.floor - (Y.floor * i) / n, Y.floor - (Y.floor * (i + 1)) / n],
        [a, b] = [at(STAIR, z), at(STAIR, e)];
      quad(out, 'ground', O, [-a, h, z], [a, h, z], [a, y, z], [-a, y, z], STEP2);
      if (i < n - 1) quad(out, 'ground', O, [-b, h, e], [b, h, e], [a, h, z], [-a, h, z], STEP);
    }
  // Paving down to the gate, and the lawns falling to the fence.
  quad(out, 'ground', O, [-5.4, 0.02, FENCE], [5.4, 0.02, FENCE], [5.4, 0.02, 4.4], [-5.4, 0.02, 4.4], PAVING);
  const lawn = (z) => 2.05 - (1.75 * (z - EDGE)) / (FENCE - EDGE);
  for (const s of [-1, 1]) {
    const t = [...STAIR, [FENCE, 5.4]];
    for (let i = 0; i + 1 < t.length; i++) {
      const [[z, a], [e, b]] = [t[i], t[i + 1]],
        X = s * (EAST - 0.1);
      turn(out, 'lattice', s, [s * a, lawn(z), z], [s * b, lawn(e), e], [X, lawn(e), e], [X, lawn(z), z], GRASS);
      // The cheek beside the steps, with a pale rail over it.
      const [y, h] = [Math.max(drop(z), lawn(z)) + 0.28, Math.max(drop(e), lawn(e)) + 0.28],
        [p, q] = [a + 0.22, b + 0.22];
      turn(out, 'white', s, [s * a, -0.4, z], [s * b, -0.4, e], [s * b, h, e], [s * a, y, z], WHITE);
      turn(out, 'white', -s, [s * p, -0.4, z], [s * q, -0.4, e], [s * q, h, e], [s * p, y, z], WHITE);
      turn(out, 'white', s, [s * a, y, z], [s * b, h, e], [s * q, h, e], [s * p, y, z], WHITE);
      if (detail > 1 && i < t.length - 2) rail(out, [s * (a + 0.11), y, z], [s * (b + 0.11), h, e], [0.4, 0.75], detail);
    }
    // The low wall on the edge of the terrace.
    const [a, b] = s > 0 ? [7.6, EAST] : [WEST, -7.6];
    box(out, 'ground', O, [a, 1.6, EDGE - 0.3], [b, Y.floor + 0.45, EDGE], SHADE);
  }
  // The bed: a green slope between white curbs, narrowing to its foot.
  const y = (z) => drop(z) + 0.32;
  for (let i = 0; i + 1 < BED.length; i++) {
    const [[z, a], [e, b]] = [BED[i], BED[i + 1]],
      t = 0.16;
    quad(out, 'lattice', O, [-b, y(e), e], [b, y(e), e], [a, y(z), z], [-a, y(z), z], GRASS);
    for (const s of [-1, 1]) {
      turn(out, 'white', -s, [s * (a + t), drop(z) - 0.5, z], [s * (b + t), drop(e) - 0.5, e], [s * (b + t), y(e) + 0.1, e], [s * (a + t), y(z) + 0.1, z], WHITE);
      turn(out, 'white', s, [s * a, y(z), z], [s * b, y(e), e], [s * b, y(e) + 0.1, e], [s * a, y(z) + 0.1, z], WHITE);
      turn(out, 'white', s, [s * a, y(z) + 0.1, z], [s * b, y(e) + 0.1, e], [s * (b + t), y(e) + 0.1, e], [s * (a + t), y(z) + 0.1, z], WHITE);
      if (detail > 1) rail(out, [s * (a + t / 2), y(z) + 0.1, z], [s * (b + t / 2), y(e) + 0.1, e], [0.4, 0.75], detail);
    }
  }
  box(out, 'white', O, [-1.41, Y.floor - 0.2, 0.44], [1.41, y(0.6) + 0.1, 0.6], WHITE);
  box(out, 'white', O, [-0.88, -0.4, 4.65], [0.88, y(4.65) + 0.1, 4.83], WHITE);
  if (detail > 1) for (const [x, z, r] of [[0, 1.5, 0.75], [0.6, 2.4, 0.6], [-0.7, 2.3, 0.55], [0, 3.2, 0.5]]) lathe(out, 'lattice', [x, z], [[y(z) - 0.2, r * 0.7, r * 0.7], [y(z) + r * 0.5, r, r], [y(z) + r * 1.1, r * 0.6, r * 0.6], [y(z) + r * 1.35, 0, 0]], detail > 2 ? 9 : 6, BUSH);
  // Walls of the compound: along the public steps to the north, and low to the south.
  const top = [[REAR, 3.3], [EDGE, 3.2], [3.4, 1.9], [FENCE, 1.1]];
  for (let i = 0; i + 1 < top.length; i++) {
    const [[z, a], [e, b]] = [top[i], top[i + 1]];
    for (const [s, k] of [[1, 1], [-1, 0.86]]) {
      const [p, q] = [s * EAST, s * (EAST + 0.3)];
      for (const [x, d] of [[p, s], [q, -s]]) turn(out, 'white', d, [x, Y.foot, z], [x, Y.foot, e], [x, b * k, e], [x, a * k, z], SHADE);
      turn(out, 'white', s, [p, a * k, z], [p, b * k, e], [q, b * k, e], [q, a * k, z], WHITE);
    }
  }
  for (const s of [-1, 1]) for (const [z, a] of [[FENCE, 1.1], [REAR, 3.3]]) flat(out, 'white', side(O, [s * EAST + (s < 0 ? -0.3 : 0), z], [s * EAST + (s < 0 ? 0 : 0.3), z]), 0, 0.3, Y.foot, a * (s > 0 ? 1 : 0.86), 0, SHADE);
  fence(out, detail);
}
/** Pale pipe rails with a post at the start of each piece. */
function rail(out, a, b, heights, detail) {
  const d = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1,
    n = [(-(b[2] - a[2]) / d) * 0.025, ((b[0] - a[0]) / d) * 0.025],
    q = (p, s, h) => [p[0] + s * n[0], p[1] + h, p[2] + s * n[1]];
  for (const h of heights) {
    quad(out, 'white', O, q(a, 1, h), q(b, 1, h), q(b, 1, h + 0.06), q(a, 1, h + 0.06), WHITE);
    quad(out, 'white', O, q(b, -1, h), q(a, -1, h), q(a, -1, h + 0.06), q(b, -1, h + 0.06), WHITE);
    if (detail > 2) quad(out, 'white', O, q(a, 1, h + 0.06), q(b, 1, h + 0.06), q(b, -1, h + 0.06), q(a, -1, h + 0.06), WHITE);
  }
  box(out, 'white', O, [a[0] - 0.03, a[1] - 0.05, a[2] - 0.03], [a[0] + 0.03, a[1] + heights.at(-1) + 0.06, a[2] + 0.03], WHITE);
}
/** Steel panels with crossing pointed arches between posts with ball lamps, on a low wall. */
function fence(out, detail) {
  const S = side(O, [WEST, FENCE], [EAST, FENCE]),
    L = S.length,
    gate = [L / 2 - 5.3, L / 2 + 5.3];
  for (const [a, b] of [[0, gate[0]], [gate[1], L]]) slab(out, 'white', S, a, b, -0.6, 0.5, -0.12, 0.12, WHITE, { ends: false });
  if (detail < 2) return;
  const posts = [0.2, 2.95, 5.7, 8.5, gate[0], gate[0] + 2.65, L / 2, gate[1] - 2.65, gate[1], L - 8.5, L - 5.7, L - 2.95, L - 0.2];
  posts.forEach((u, i) => {
    const main = u === gate[0] || u === gate[1],
      r = main ? 0.26 : 0.07,
      h = main ? 2.1 : 2.15,
      c = S.q(u, 0, 0);
    box(out, main ? 'white' : 'paint', O, [c[0] - r, -0.3, FENCE - r], [c[0] + r, h, FENCE + r], main ? WHITE : STEEL);
    if (main || (i % 2 === 0 && Math.abs(u - L / 2) > 6)) lathe(out, 'lattice', [c[0], FENCE], [[h, 0.08, 0.08], [h + 0.08, 0.2, 0.2], [h + 0.25, 0.26, 0.26], [h + 0.42, 0.19, 0.19], [h + 0.5, 0, 0]], detail > 2 ? 12 : 6, WHITE);
    if (i === posts.length - 1) return;
    const [a, b] = [u + r, posts[i + 1] - (posts[i + 1] === gate[0] || posts[i + 1] === gate[1] ? 0.26 : 0.07)],
      foot = u >= gate[0] && u < gate[1] ? 0.1 : 0.5,
      n = Math.round((b - a) / (detail > 2 ? 0.19 : 0.55));
    for (const y of [foot + 0.08, 1.15, 1.95]) slab(out, 'paint', S, a, b, y, y + 0.05, -0.02, 0.02, STEEL, { ends: false, bottom: false });
    for (let k = 1; k < n; k++) {
      const v = a + ((b - a) * k) / n;
      flat(out, 'paint', S, v - 0.012, v + 0.012, foot + 0.08, k % 2 ? 1.15 : 1.4, 0.012, STEEL);
      flat(out, 'paint', side(O, [EAST, FENCE], [WEST, FENCE]), L - v - 0.012, L - v + 0.012, foot + 0.08, k % 2 ? 1.15 : 1.4, 0.012, STEEL);
      if (detail > 2) patch(out, 'paint', O, S.q(v - 0.03, 2, 0), S.q(v + 0.03, 2, 0), S.q(v, 2.2, 0), S.q(v, 2.2, 0), STEEL);
    }
    if (detail < 3) return;
    // Two arcs from each side crossing under the top rail.
    for (const [p, q] of [[a, b], [a, a + (b - a) * 0.66], [a + (b - a) * 0.34, b]]) {
      const m = (p + q) / 2,
        w = (q - p) / 2,
        rise = 0.42 + 0.14 * w;
      for (const s of [-1, 1]) for (const k of range(4)) {
        const P = (t) => [m + s * w * (1 - t), 1.17 + rise * Math.pow(t, 0.62)];
        stroke(out, 'paint', S, P(k / 4), P((k + 1) / 4), 0.03, 0.015, STEEL);
      }
    }
  });
}

export function build(out, detail) {
  prayerFloor(out, detail);
  upperHall(out, detail);
  dome(out, detail);
  for (const x of [-1, 1]) for (const z of [-1, 1]) minaret(out, x, z, detail);
  groundFloor(out, detail);
  forecourt(out, detail);
}
const draw = (detail) => (out) => build(out, detail);
const over = { over: ['white', 'ground', 'deck', 'marble', 'lattice', 'paint'] };
export const buildSkyline = layered(outward(draw(0), { maxTriangles: 1000 }), over);
export const buildDistrict = layered(outward(draw(1), { maxTriangles: 4000 }), over);
export const buildStreet = layered(outward(draw(2), { maxTriangles: 16000 }), over);
export const buildCloseup = layered(outward(draw(3), { maxTriangles: 64000 }), over);
