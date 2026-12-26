/**
 * Yavuz Sultan Selim Bridge (Michel Virlogeux and Jean-Francois Klein, 2016), Istanbul: the third bridge over the
 * Bosphorus, near the Black Sea. A deck 58.5 m wide with eight lanes and a strip for two railway tracks between them
 * spans 1,408 m between two A-shaped concrete pylons. It is held in two ways at once: fans of white stays from the
 * upper pylons to both edges of the deck, 22 to a fan, and in the middle upright ropes from two main cables that
 * stand beside the railway strip. The three-sided legs lean together; a dark steel plate with a pointed opening joins
 * them near the top, and their slanted tips stand 326 m over the sea.
 *
 * Frame (footprint.json): origin at the middle between the pylons on the axis of the road, +X south-east to
 * Poyrazkoy (Asia), +Z south-west, Y above sea level. The bridge is straight; everything along the road is placed by
 * `at(x, u, dy)`: `x` is the station, `u` the offset toward +Z, `dy` the height over the road. The model's road ends
 * at S0 and S1. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const CONCRETE = rgb('c4bcad'),
  CONCRETE_LIGHT = rgb('cbc4b6'),
  CONCRETE_SHADE = rgb('aca596');
const PLATE = rgb('565b61'),
  BOX = rgb('9ea2a3'),
  EDGE = rgb('b4b8b9'),
  SOFFIT = rgb('838787'),
  STAY = rgb('e6e8e8'),
  RAIL = rgb('c5c9ca'),
  BARRIER = rgb('9a9ea0'),
  LAMP = rgb('9fa4a7');
const ROAD = rgb('68696c'),
  STRIP = rgb('a19d95'),
  PATH = rgb('8d8f8f'),
  LINE = rgb('e9e8e3');

/** Ends of the model's road, on both headlands just short of the ends of the mapped bridge. */
export const S0 = -992.5,
  S1 = 963;
const TOWER = 707,
  SADDLE = 302, // middle of the main cables in the pylons
  LOW = 75, // and at midspan
  SLACK = 0.35,
  CABLE_Z = 7,
  MEDIAN = 8.2, // half the railway strip with its barriers
  CURB = 25.9, // outer edge of the lanes
  OUTER = 29.25;
const HEIGHT = through([[S0, 74.6], [-850, 72], [-707, 70.8], [-350, 70.8], [0, 71], [350, 70.8], [707, 70.9], [850, 73.7], [S1, 78.2]]);
/** Road height at the centreline. */
export const deck = (x) => HEIGHT(x).value;
/** The point `u` toward +Z from the centreline at station x, `dy` over the road. */
export const at = (x, u, dy = 0) => [x, deck(x) + dy, u];
/** Where the main cables go into the ground behind the bridge, between the carriageways: [x, y]. */
const CABLE_END = [[-1082, 80.6], [1082, 85.6]];
const cableSide = (s) => (x) => s * (CABLE_Z - 1.9 * Math.max(0, (Math.abs(x) - TOWER) / (1082 - TOWER)));

/** Smooth curve through [x, value] knots. */
function through(knots) {
  const slope = (k) => {
    if (k === 0 || k === knots.length - 1) {
      const [a, b] = k === 0 ? [knots[0], knots[1]] : [knots.at(-2), knots.at(-1)];
      return (b[1] - a[1]) / (b[0] - a[0]);
    }
    const [a, b, c] = [knots[k - 1], knots[k], knots[k + 1]];
    const [p, q] = [(b[1] - a[1]) / (b[0] - a[0]), (c[1] - b[1]) / (c[0] - b[0])];
    return (p * (c[0] - b[0]) + q * (b[0] - a[0])) / (c[0] - a[0]);
  };
  return (x) => {
    let i = 1;
    while (i < knots.length - 1 && knots[i][0] < x) i++;
    const [a, b] = [knots[i - 1], knots[i]],
      w = b[0] - a[0],
      q = Math.min(1, Math.max(0, (x - a[0]) / w)),
      [m0, m1] = [slope(i - 1) * w, slope(i) * w];
    const c2 = 3 * (b[1] - a[1]) - 2 * m0 - m1,
      c3 = 2 * (a[1] - b[1]) + m0 + m1;
    return { value: a[1] + m0 * q + c2 * q * q + c3 * q * q * q, slope: (m0 + 2 * c2 * q + 3 * c3 * q * q) / w };
  };
}
const line = (a, b, step) => {
  const n = Math.max(1, Math.round(Math.abs(b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  fan(out, key, n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...points].reverse() : points, color);
}
const middle = (ring) => ring.reduce((m, p) => m.map((v, i) => v + p[i] / ring.length), [0, 0, 0]);
/** A convex solid through rings of equal length, each face turned away from the axis between the rings. */
function solid(out, key, rings, color, { top = true, bottom = false } = {}) {
  for (let j = 1; j < rings.length; j++) {
    const [a, b] = [rings[j - 1], rings[j]];
    const [p, q] = [middle(a), middle(b)];
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length;
      const dir = [0, 1, 2].map((m) => (a[i][m] + a[k][m]) / 2 - p[m] + (b[i][m] + b[k][m]) / 2 - q[m]);
      const quad = [a[i], a[k], b[k], b[i]].filter((v, n, all) => n === 0 || v.some((w, m) => Math.abs(w - all[n - 1][m]) > 1e-6));
      face(out, key, quad, dir, color);
    }
  }
  const [first, last] = [rings[0], rings.at(-1)];
  const axis = middle(last).map((v, i) => v - middle(first)[i]);
  if (bottom) face(out, key, first, axis.map((v) => -v), color);
  if (top) face(out, key, last, axis, color);
}
/** A thin sheet seen from both sides. */
function sheet(out, key, points, color) {
  fan(out, key, points, color);
  fan(out, key, [...points].reverse(), color);
}
/** A closed member along the road: `corners(x)` gives [dy, u] clockwise seen from the negative end with +Z to the
 * right, `looks[i]` the [surface, color] of the side from corner i to the next, or null where it stays open. */
function tube(out, xs, corners, looks) {
  const rings = xs.map((x) => corners(x).map(([dy, u]) => at(x, u, dy)));
  for (let i = 1; i < rings.length; i++)
    looks.forEach((look, k) => {
      if (!look) return;
      const m = (k + 1) % looks.length;
      fan(out, look[0], [rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k]], look[1]);
    });
}
/** Section of the girder from its right half, listed from the middle below to the middle above. */
const mirrored = (half) => [...half.map(([y, u]) => [y, -u]), ...[...half].reverse()];
/** A box along the road from station a to b, between offsets u0 and u1 and heights y0 and y1 over the road. */
function block(out, key, a, b, u0, u1, y0, y1, color, options) {
  const ring = (y) => [at(a, u0, y), at(b, u0, y), at(b, u1, y), at(a, u1, y)];
  solid(out, key, [ring(y0), ring(y1)], color, options);
}
/** Straight piece between two knots, clamped outside them. */
const ease = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
/** Middle of the main cables at x: a parabola between the towers, nearly straight stays outside them. */
const BEND_Y = (2 * (SADDLE - LOW)) / TOWER ** 2;
export function cable(x) {
  if (Math.abs(x) <= TOWER) return LOW + (SADDLE - LOW) * (x / TOWER) ** 2;
  const [end, y] = CABLE_END[x < 0 ? 0 : 1],
    span = Math.abs(end) - TOWER,
    t = (Math.abs(x) - TOWER) / span;
  return SADDLE + (y - SADDLE) * t - (BEND_Y / 2) * SLACK * span * span * t * (1 - t);
}
/** Pieces of a round rope; `z` is a number or gives the offset at x. */
function rope(out, key, xs, height, z, radius, sides, color) {
  const side = typeof z === 'function' ? z : () => z;
  const rings = xs.map((x, i) => {
    const e = i === xs.length - 1 ? -0.4 : 0.4,
      rise = (height(x + e) - height(x)) / e,
      n = Math.hypot(1, rise);
    return Array.from({ length: sides }, (_, k) => {
      const w = (2 * Math.PI * (k + 0.5)) / sides,
        r = radius * Math.cos(w);
      return [x - (rise / n) * r, height(x) + r / n, side(x) - radius * Math.sin(w)];
    });
  });
  solid(out, key, rings, color, { top: false });
}
/** An upright member of three sides, or a sheet in the far levels. */
function strand(out, key, x, z, y0, y1, r, detail, color) {
  if (y1 - y0 < 0.8) return;
  if (detail < 3) return sheet(out, key, [[x - r, y0, z], [x + r, y0, z], [x + r, y1, z], [x - r, y1, z]], color);
  const ring = (h) => [[x - r, h, z + r * 0.6], [x + r, h, z + r * 0.6], [x, h, z - r]];
  solid(out, key, [ring(y0), ring(y1)], color, { top: false });
}
const lerp = (rows, y, column) => {
  let i = 1;
  while (i < rows.length - 1 && rows[i][0] < y) i++;
  const [a, b] = [rows[i - 1], rows[i]];
  return a[column] + ((b[column] - a[column]) * Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))));
};
/** End faces of a member: convex pieces [dy, u] of its section at station x, looking along `dir`. */
function cap(out, x, dir, pieces, [key, color]) {
  for (const piece of pieces) face(out, key, piece.map(([dy, u]) => at(x, u, dy)), [dir, 0, 0], color);
}
const both = (half) => [-1, 1].map((s) => half.map(([dy, u]) => [dy, s * u]));

const STEP = [240, 118, 59, 48];
function stations(a, b, detail) {
  const marks = [a, b, ...[-TOWER, 0, TOWER].filter((x) => x > a && x < b)].sort((p, q) => p - q);
  const out = [a];
  for (let i = 1; i < marks.length; i++) out.push(...line(marks[i - 1], marks[i], STEP[detail]).slice(1));
  return out;
}

function girder(out, detail) {
  const top = ['road', ROAD],
    path = ['road', PATH],
    strip = ['road', STRIP];
  // The steel box over the water and the concrete deck over both shores have one outline.
  const parts = detail === 0 ? [[S0, S1, 'steel', BOX, EDGE, SOFFIT]] : [[S0, -TOWER, 'concrete', CONCRETE_SHADE, CONCRETE, CONCRETE_SHADE], [-TOWER, TOWER, 'steel', BOX, EDGE, SOFFIT], [TOWER, S1, 'concrete', CONCRETE_SHADE, CONCRETE, CONCRETE_SHADE]];
  for (const [a, b, key, web, edge, under] of parts) {
    const xs = stations(a, b, detail);
    if (detail === 0) {
      tube(out, xs, () => mirrored([[-5.3, 12], [-1.2, OUTER], [0, OUTER], [0, MEDIAN]]), [[key, web], [key, edge], top, strip, top, [key, edge], [key, web], [key, under]]);
    } else {
      const half = [[-5.3, 12.5], [-1.9, 27.4], [-1.3, OUTER], [0, OUTER], [0, CURB], [0, MEDIAN]];
      const looks = [[key, web], [key, web], [key, edge], path, top];
      tube(out, xs, () => mirrored(half), [...looks, strip, ...[...looks].reverse(), [key, under]]);
    }
    for (const [x, dir] of [[a, -1], [b, 1]])
      if (Math.abs(Math.abs(x) - TOWER) > 1) cap(out, x, dir, [mirrored([[-5.3, 12], [0, 12]]), ...both([[-5.3, 12], [-1.2, OUTER], [0, OUTER], [0, 12]])], [key, under]);
  }
}

/** Markings, crash barriers, wind screens on both edges, the kerbs of the railway strip and the lamps. */
function road(out, detail) {
  if (detail === 0) return;
  const xs = stations(S0, S1, detail);
  const flat = (x0, x1, u, w) => fan(out, 'paint', [at(x0, u + w, 0.05), at(x1, u + w, 0.05), at(x1, u - w, 0.05), at(x0, u - w, 0.05)], LINE);
  const band = (u, y0, y1, key, color) => {
    for (let i = 1; i < xs.length; i++) sheet(out, key, [at(xs[i - 1], u, y0), at(xs[i], u, y0), at(xs[i], u, y1), at(xs[i - 1], u, y1)], color);
  };
  const SCREEN = OUTER - 0.15;
  if (detail === 1) {
    for (const s of [-1, 1]) {
      band(s * SCREEN, 0.2, 2.6, 'steel', RAIL);
      band(s * (MEDIAN + 0.1), 0, 1, 'steel', BARRIER);
    }
    return;
  }
  const w = detail === 3 ? 0.1 : 0.16;
  const rail = (u, y, h, d, key, color) => tube(out, xs, () => [[y, u - d], [y + h, u - d], [y + h, u + d], [y, u + d]], Array.from({ length: 4 }, () => [key, color]));
  for (const s of [-1, 1]) {
    for (const u of [9.4, 24.2]) for (let i = 1; i < xs.length; i++) flat(xs[i - 1], xs[i], s * u, w);
    const [dash, gap] = detail === 3 ? [6, 12] : [12, 24];
    for (const u of [13.1, 16.8, 20.5]) for (let x = S0 + 4; x + dash < S1 - 2; x += dash + gap) flat(x, x + dash, s * u, w);
    if (detail === 2) {
      for (const y of [0.35, 1, 1.65, 2.3]) band(s * SCREEN, y, y + 0.26, 'steel', RAIL);
      for (const u of [MEDIAN + 0.1, CURB - 0.35]) band(s * u, 0.4, 0.95, 'steel', BARRIER);
    } else {
      for (const y of [0.25, 0.8, 1.35, 1.9, 2.45]) rail(s * SCREEN, y, 0.28, 0.035, 'steel', RAIL);
      for (const u of [MEDIAN + 0.1, CURB - 0.35]) for (const y of [0.4, 0.78]) rail(s * u, y, 0.2, 0.06, 'steel', BARRIER);
    }
    const every = detail === 3 ? 8 : 48;
    for (let x = S0 + 2; x < S1 - 1; x += every)
      for (const [u, h, t, color] of [[s * (SCREEN - 0.06), 2.8, 0.12, RAIL], [s * (MEDIAN - 0.03), 1, 0.1, BARRIER], [s * (CURB - 0.22), 1, 0.1, BARRIER]]) {
        const k = detail === 3 ? t : t * 2;
        sheet(out, 'steel', [at(x - k, u, 0), at(x + k, u, 0), at(x + k, u, h), at(x - k, u, h)], color);
      }
    // Lamps at the edges, with one arm over the lanes.
    const pace = detail === 3 ? 48 : 96;
    for (let x = S0 + 20; x < S1 - 8; x += pace) {
      if (Math.abs(Math.abs(x) - TOWER) < 14) continue;
      const r = detail === 3 ? 0.14 : 0.24;
      const ring = (u, y, k) => [at(x - k, u - k, y), at(x + k, u - k, y), at(x + k, u + k, y), at(x - k, u + k, y)];
      solid(out, 'steel', [ring(s * 26.5, 0, r), ring(s * 26.2, 11, r * 0.7)], LAMP, { top: false });
      const arm = (u, y, k, h) => [at(x - k, s * u, y - h), at(x + k, s * u, y - h), at(x + k, s * u, y + h), at(x - k, s * u, y + h)];
      solid(out, 'steel', [arm(26.3, 10.9, r * 0.7, r * 0.7), arm(24.2, 11.7, r * 0.6, r * 0.6)], LAMP, { top: false });
      solid(out, 'steel', [arm(24.3, 11.7, 0.22, 0.1), arm(22.8, 11.8, 0.22, 0.07)], LAMP, { bottom: true });
    }
  }
}

/** A leg by height: its outer edge, inner side, and half widths along the road of both. */
const BASE = -4,
  NOTCH = 303, // top of the plate between the legs
  TIP = 326,
  INNER_TIP = 313.5;
const outerZ = (y) => 51 - (Math.max(y, 3) - 3) * 0.1205,
  innerZ = (y) => (y > NOTCH ? 4 : 36 - ((Math.max(y, 3) - 3) * 32) / 300),
  narrow = (y) => 2.7 - ((y - 3) * 0.9) / 323,
  wide = (y) => 11.4 - ((y - 3) * 6.2) / 323;

/** The stays: 22 to a fan; nearest first. Returns the ends at the deck and in the pylon. */
const FAN = 22;
function stay(dir, side, s, i) {
  // `dir` is the pylon, `side` +1 toward the shore and -1 over the water.
  const end = dir < 0 ? -S0 - 8 : S1 - 7;
  const x = side < 0 ? TOWER - 24 - 24 * i : TOWER + 16 + ((end - TOWER - 16) * i) / (FAN - 1);
  const y = 208 + 4 * i;
  return [at(dir * x, s * 27.3, 0.2), [dir * (TOWER + side * (wide(y) - 1.2)), y, s * (innerZ(y) + 4.2)]];
}

function pylon(out, dir, detail) {
  const X = dir * TOWER;
  const ring = (y, s, yi = y) => {
    const [o, i, n, w] = [outerZ(y), innerZ(yi), narrow(y), wide(yi)];
    const low = i + 2.4; // the inner side has a straight return before the leg narrows
    const p =
      detail === 0
        ? [[-w, i, yi], [w, i, yi], [n, o, y], [-n, o, y]]
        : [[-w, i, yi], [w, i, yi], [w, low, yi + (y - yi) * 0.22], [n, o, y], [-n, o, y], [-w, low, yi + (y - yi) * 0.22]];
    return p.map(([a, z, h]) => [X + a, h, s * z]);
  };
  const lifts = detail === 0 ? [BASE, INNER_TIP] : detail === 1 ? [BASE, NOTCH, INNER_TIP] : [BASE, ...line(16, NOTCH, detail === 2 ? 28.7 : 20.5), INNER_TIP];
  for (const s of [-1, 1]) {
    for (let i = 1; i < lifts.length; i++) solid(out, 'concrete', [ring(lifts[i - 1], s), ring(lifts[i], s)], i % 2 ? CONCRETE : CONCRETE_LIGHT, { top: false });
    // The slanted tip.
    solid(out, 'concrete', [ring(INNER_TIP, s), ring(TIP, s, INNER_TIP + 0.05)], CONCRETE_LIGHT);
    if (detail > 0) {
      const foot = (y, r) => Array.from({ length: 8 }, (_, k) => [X + r * Math.cos((Math.PI * (k + 0.5)) / 4), y, s * 44.5 + r * Math.sin((Math.PI * (k + 0.5)) / 4)]);
      solid(out, 'concrete', [foot(-6, 15.5), foot(3.4, 15.5)], CONCRETE_SHADE);
    }
    if (detail === 3)
      // Red lamps for aircraft on the tips.
      abox(out, 'paint', [X - 0.3, TIP - 0.05, s * outerZ(TIP) - 0.3], [X + 0.3, TIP + 0.9, s * outerZ(TIP) + 0.3], rgb('b0483a'));
  }
  // The steel plate that joins the legs, with its pointed opening.
  const t = 4.3,
    apex = 260,
    low = 238;
  for (const e of [-1, 1])
    for (const s of [-1, 1]) face(out, 'steel', [[X + e * t, apex, 0], [X + e * t, low, s * (innerZ(low) + 0.2)], [X + e * t, NOTCH, s * (innerZ(NOTCH) + 0.2)], [X + e * t, NOTCH, 0]], [e, 0, 0], PLATE);
  for (const s of [-1, 1]) face(out, 'steel', [[X - t, apex, 0], [X + t, apex, 0], [X + t, low, s * (innerZ(low) + 0.2)], [X - t, low, s * (innerZ(low) + 0.2)]], [0, -1, 0], PLATE);
  const n = innerZ(NOTCH) + 0.2;
  face(out, 'steel', [[X - t, NOTCH, -n], [X + t, NOTCH, -n], [X + t, NOTCH, n], [X - t, NOTCH, n]], [0, 1, 0], PLATE);
  // The beam under the deck.
  const beam = (y, h) => [[X - h, y, -innerZ(y) - 0.4], [X + h, y, -innerZ(y) - 0.4], [X + h, y, innerZ(y) + 0.4], [X - h, y, innerZ(y) + 0.4]];
  solid(out, 'concrete', [beam(53.5, 4.6), beam(63.6, 5.4)], CONCRETE_SHADE, { bottom: true });
  if (detail > 1) for (const u of [-10.5, 10.5]) abox(out, 'concrete', [X - 2.2, 63.5, u - 1.6], [X + 2.2, deck(X) - 5.25, u + 1.6], CONCRETE);

  for (const side of [-1, 1])
    for (const s of [-1, 1])
      for (let i = 0; i < FAN; i++) {
        if (detail === 0 && i % 4 !== 1) continue;
        const [a, b] = stay(dir, side, s, i);
        const toward = Math.sign(b[0] - a[0]);
        if (detail < 3) {
          const r = [0.7, 0.36, 0.22][detail];
          sheet(out, 'paint', detail === 2 ? [[a[0] - r, a[1], a[2]], [a[0] + r, a[1], a[2]], [b[0], b[1] + r, b[2]], [b[0], b[1] - r, b[2]]] : [[a[0] - r, a[1], a[2]], [a[0] + r, a[1], a[2]], b], STAY);
          continue;
        }
        const n2 = Math.hypot(b[0] - a[0], b[1] - a[1]),
          [ex, ey] = [(b[1] - a[1]) / n2, -(b[0] - a[0]) / n2];
        const tri = (p, r) => [[p[0] + ex * r, p[1] + ey * r, p[2]], [p[0] - ex * r * 0.5, p[1] - ey * r * 0.5, p[2] + r * 0.87], [p[0] - ex * r * 0.5, p[1] - ey * r * 0.5, p[2] - r * 0.87]];
        const along = (q) => a.map((v, k) => v + (b[k] - v) * q);
        const q = 5.5 / Math.hypot(...b.map((v, k) => v - a[k]));
        solid(out, 'paint', [tri(a, 0.24), tri(along(q), 0.22)], RAIL);
        solid(out, 'paint', [tri(along(q), 0.15), tri(b, 0.15)], STAY, { top: false });
        abox(out, 'steel', [a[0] - 0.9, a[1] - 0.25, a[2] - 0.35], [a[0] + 0.9, a[1] + 0.35, a[2] + 0.35], BARRIER);
        if (i % 2 === 0) sheet(out, 'steel', [[a[0] + toward * 2.4 * Math.abs(ey) - 0.1, a[1] - 0.2, a[2] + 0.3], [a[0] + toward * 2.4 * Math.abs(ey) + 0.1, a[1] - 0.2, a[2] + 0.3], [along(q * 0.95)[0] + 0.1, along(q * 0.95)[1], a[2]], [along(q * 0.95)[0] - 0.1, along(q * 0.95)[1], a[2]]], RAIL);
      }
}

/** Upright ropes in the middle of the span, 24 m apart. */
const ROPES = Array.from({ length: 34 }, (_, i) => 24 * (i - 16.5));
function cables(out, detail) {
  const radius = [1.1, 0.7, 0.5, 0.42][detail],
    sides = [3, 4, 6, 8][detail],
    pace = [176, 101, 59, 35][detail];
  for (const s of [-1, 1]) {
    for (const [a, b, step] of [[CABLE_END[0][0], -TOWER, pace * 1.5], [-TOWER, TOWER, pace], [TOWER, CABLE_END[1][0], pace * 1.5]]) rope(out, 'paint', line(a, b, step), cable, cableSide(s), radius, sides, STAY);
    if (detail === 0) continue;
    ROPES.forEach((x, n) => {
      if (detail === 1 && n % 2) return;
      const [y0, y1] = [deck(x) + 0.05, cable(x) - radius * 0.7];
      if (detail < 3) return strand(out, 'paint', x, s * CABLE_Z, y0, y1, [0, 0.3, 0.17][detail], detail, STAY);
      strand(out, 'paint', x, s * CABLE_Z, y0, y1, 0.11, 3, STAY);
      const rise = (cable(x + 0.3) - cable(x - 0.3)) / 0.6;
      const band = (d) => [[-0.5, 0.5], [0.5, 0.5], [0.25, -0.8], [-0.25, -0.8]].map(([p, q]) => [x + d, cable(x) + q + d * rise, s * CABLE_Z + p]);
      solid(out, 'paint', [band(-0.7), band(0.7)], RAIL, { bottom: true });
      abox(out, 'steel', [x - 0.6, y0 - 0.1, s * CABLE_Z - 0.3], [x + 0.6, y0 + 0.9, s * CABLE_Z + 0.3], BARRIER);
    });
  }
}

/** Abutments in the headlands, and the housings of the main cables between the carriageways behind them. */
function shores(out, detail) {
  for (const [xs, low] of [[[S0 + 0.05, -930, -868], -35], [[836, 900, S1 - 0.05], -30]]) {
    const section = [[low, -20], [-3.55, -20], [-3.55, 20], [low, 20]];
    tube(out, xs, () => section, Array.from({ length: 4 }, () => ['concrete', CONCRETE_SHADE]));
    for (const [x, dir] of [[xs[0], -1], [xs[2], 1]]) cap(out, x, dir, [section], ['concrete', CONCRETE_SHADE]);
  }
  if (detail === 0) return;
  for (const s of [-1, 1])
    for (const [a, b, foot, y0, y1] of [[-1062, -1096, 66, 84.4, 80.8], [1062, 1096, 70, 89.4, 86]]) {
      const ring = (x, y) => [[x, foot, s * 3.1], [x, y, s * 3.1], [x, y, s * 6.9], [x, foot, s * 6.9]];
      solid(out, 'concrete', [ring(a, y0), ring(b, y1)], CONCRETE, { bottom: true });
    }
}

function build(out, detail) {
  girder(out, detail);
  road(out, detail);
  cables(out, detail);
  for (const dir of [-1, 1]) pylon(out, dir, detail);
  shores(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: Object.keys(surfaces) });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
