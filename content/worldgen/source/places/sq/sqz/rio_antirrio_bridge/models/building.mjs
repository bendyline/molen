/**
 * Rio-Antirrio Bridge (Charilaos Trikoupis Bridge; Berdj Mikaelian, Vinci, 2004), over the mouth of the Gulf of
 * Corinth, Greece: a cable-stayed deck 2,252 m long that hangs from four concrete pylons 560 m apart. Each pylon
 * is an eight-sided shaft in the sea that spreads into an upturned pyramid with a square head 39 m wide, four
 * leaning legs, and a mast with a slot for the cables; the two middle pylons stand 164 m over the sea, the two
 * outer ones 141 m. Girder viaducts lead down to both shores.
 *
 * Frame (footprint.json): origin at the middle of the cable-stayed bridge, +X south-south-east to Rio, +Z
 * west-south-west, Y above sea level. The bridge is straight from Antirrio to x = 1440 and then bends a little, so
 * everything along the road is placed by `at(x, u, dy)`: `x` is the station, `u` the offset toward +Z, `dy` the
 * height over the road. The model's road ends at S0 and S1.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const CONCRETE = rgb('bdb6a5'),
  CONCRETE_LIGHT = rgb('c9c2b2'),
  CONCRETE_SHADE = rgb('aaa392'),
  CONCRETE_WET = rgb('7d7868');
const GIRDER = rgb('c4b64c'),
  GIRDER_DARK = rgb('a99d43'),
  SOFFIT = rgb('8d8558'),
  STAY = rgb('e4e5e2'),
  RAIL = rgb('d9dddb'),
  BARRIER = rgb('7d8180'),
  ANCHOR = rgb('2f69a3'),
  LAMP = rgb('b9bfc0');
const ROAD = rgb('77777a'),
  PATH = rgb('a9a69d'),
  LINE = rgb('efeee6'),
  MEDIAN = rgb('c3b9a4');

/** The road's ends: short of the abutment at Antirrio, and where the map's next viaduct begins at Rio. */
export const S0 = -1355,
  S1 = 1524;
const END = 1126, // of the deck that hangs from the cables
  HALF = 13.6; // of the deck
/** Pylons: [x, top, top of the square head]. */
const PYLONS = [[-840, 141, 27.1], [-280, 164, 48.9], [280, 164, 48.9], [840, 141, 27.1]];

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
const HEIGHT = through([
  [S0, 10.2], [-1126, 19.5], [-840, 32.1], [-550, 44.9], [-280, 53.9], [0, 57], [280, 53.9], [550, 44.9], [840, 32.1], [1126, 19.5], [1310, 13.8], [S1, 9],
]);
const BEND = through([[1440, 0], [1475, 0], [1500, -0.65], [S1, -2.1]]);
/** Road height at the centreline. */
export const deck = (x) => HEIGHT(x).value;
export const centre = (x) => (x <= 1475 ? { value: 0, slope: 0 } : BEND(x));
/** The point `u` toward +Z from the centreline at station x, `dy` over the road. */
export function at(x, u, dy = 0) {
  const c = centre(x),
    n = Math.hypot(1, c.slope);
  return [x - (c.slope / n) * u, deck(x) + dy, c.value + u / n];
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

const STEP = [285, 96, 96, 48];
function stations(a, b, detail, step = STEP[detail]) {
  const marks = [a, b, ...[-END, -840, -280, 0, 280, 840, END, 1475, 1500].filter((x) => x > a && x < b)].sort((p, q) => p - q);
  const out = [a];
  for (let i = 1; i < marks.length; i++) out.push(...line(marks[i - 1], marks[i], step).slice(1));
  return out;
}

const PLATE = 11.5; // middle of the edge girders
function girder(out, detail) {
  const web = ['steel', GIRDER],
    under = ['steel', SOFFIT],
    edge = ['paint', RAIL],
    top = ['road', ROAD],
    path = ['road', PATH];
  for (const [a, b, depth] of [[S0, -END, 3.1], [-END, END, 2.6], [END, S1, 3.1]]) {
    const xs = stations(a, b, detail);
    if (detail < 2) {
      const looks = detail === 0 ? [web, web, top, web, web, under] : [web, edge, top, edge, web, under];
      tube(out, xs, () => mirrored([[-depth, PLATE - 1], [-0.7, HALF], [0, HALF]]), looks);
    } else {
      const half = [[-0.35, PLATE - 0.3], [-depth, PLATE - 0.3], [-depth, PLATE + 0.3], [-0.35, PLATE + 0.3], [-0.35, HALF], [0, HALF], [0, 11.95]];
      const looks = [['steel', GIRDER_DARK], under, web, under, edge, path];
      tube(out, xs, () => mirrored(half), [...looks, top, path, edge, under, web, under, ['steel', GIRDER_DARK], under]);
      // Cross-beams under the slab.
      const pace = detail === 3 ? (depth > 3 ? 8 : 4) : 16;
      for (let x = a + pace / 2; x < b; x += pace) {
        const t = detail === 3 ? 0.14 : 0.25,
          [y0, y1, u] = [-depth + 0.45, -0.34, PLATE - 0.29];
        for (const s of [-1, 1]) face(out, 'steel', [at(x + s * t, -u, y0), at(x + s * t, u, y0), at(x + s * t, u, y1), at(x + s * t, -u, y1)], [s, 0, 0], GIRDER_DARK);
        face(out, 'steel', [at(x - t, -u, y0), at(x + t, -u, y0), at(x + t, u, y0), at(x - t, u, y0)], [0, -1, 0], SOFFIT);
        if (detail === 3)
          // Stiffeners outside the webs, under the edge of the slab.
          for (const s of [-1, 1]) sheet(out, 'steel', [at(x, s * (PLATE + 0.29), -depth + 0.2), at(x, s * (PLATE + 0.8), -depth + 0.5), at(x, s * (PLATE + 0.8), -0.36), at(x, s * (PLATE + 0.29), -0.36)], GIRDER);
      }
      // Ends of the plate girders.
      for (const [x, s] of [[a, -1], [b, 1]])
        for (const e of [-1, 1]) {
          const u = [e * (PLATE - 0.3), e * (PLATE + 0.3)];
          face(out, 'steel', [at(x, u[0], -depth), at(x, u[1], -depth), at(x, u[1], -0.35), at(x, u[0], -0.35)], [s, 0, 0], GIRDER);
        }
    }
  }
}

/** Markings, median, crash barriers, parapets, lamps and the feet of the cables. */
function road(out, detail) {
  if (detail === 0) return;
  const xs = stations(S0, S1, detail, STEP[detail]);
  const flat = (x0, x1, u, w, color) => fan(out, 'paint', [at(x0, u + w, 0.05), at(x1, u + w, 0.05), at(x1, u - w, 0.05), at(x0, u - w, 0.05)], color);
  const band = (u, y0, y1, key, color) => {
    for (let i = 1; i < xs.length; i++) sheet(out, key, [at(xs[i - 1], u, y0), at(xs[i], u, y0), at(xs[i], u, y1), at(xs[i - 1], u, y1)], color);
  };
  if (detail === 1) {
    band(0, 0, 0.9, 'road', MEDIAN);
    for (const s of [-1, 1]) band(s * (HALF - 0.1), 0, 1.3, 'paint', RAIL);
    return;
  }
  tube(out, xs, () => [[0, -0.33], [0.32, -0.2], [0.9, -0.1], [0.9, 0.1], [0.32, 0.2], [0, 0.33]], [...Array.from({ length: 5 }, () => ['road', MEDIAN]), null]);
  const w = detail === 3 ? 0.1 : 0.16;
  for (const s of [-1, 1]) {
    for (const u of [0.95, 8.15]) for (let i = 1; i < xs.length; i++) flat(xs[i - 1], xs[i], s * u, w, LINE);
    const [dash, gap] = detail === 3 ? [4, 8] : [8, 16];
    for (let x = S0 + 4; x + dash < S1 - 2; x += dash + gap) flat(x, x + dash, s * 4.55, w, LINE);
  }
  const rail = (u, y, h, d, key, color) => tube(out, xs, () => [[y, u - d], [y + h, u - d], [y + h, u + d], [y, u + d]], Array.from({ length: 4 }, () => [key, color]));
  for (const s of [-1, 1]) {
    const parapet = s * (HALF - 0.12);
    if (detail === 2) {
      band(parapet, 0.1, 0.22, 'paint', RAIL);
      band(parapet, 0.62, 0.76, 'paint', RAIL);
      band(parapet, 1.16, 1.34, 'paint', RAIL);
      band(s * 10.35, 0.35, 0.95, 'steel', BARRIER);
    } else {
      rail(parapet, 0.1, 0.09, 0.03, 'paint', RAIL);
      rail(parapet, 0.64, 0.09, 0.03, 'paint', RAIL);
      rail(parapet, 1.22, 0.12, 0.08, 'paint', RAIL);
      for (const y of [0.3, 0.58, 0.86]) rail(s * 10.35, y, 0.13, 0.06, 'steel', BARRIER);
    }
    const every = detail === 3 ? 6 : 24;
    for (let x = S0 + 1.5; x < S1 - 1; x += every)
      for (const [u, h, t, key, color] of [[parapet, 1.24, 0.08, 'paint', RAIL], [s * 10.55, 0.95, 0.14, 'steel', BARRIER]]) {
        const k = detail === 3 ? t : t * 2;
        sheet(out, key, [at(x - k, u, 0), at(x + k, u, 0), at(x + k, u, h), at(x - k, u, h)], color);
      }
    // Lamps at the edges, leaning in a little.
    const pace = detail === 3 ? 48 : 96;
    for (let x = S0 + (s > 0 ? 18 : 42); x < S1 - 6; x += pace) {
      if (PYLONS.some(([p]) => Math.abs(p - x) < 21)) continue;
      const r = detail === 3 ? 0.13 : 0.22;
      const ring = (u, y, k) => [at(x - k, u - k, y), at(x + k, u - k, y), at(x + k, u + k, y), at(x - k, u + k, y)];
      solid(out, 'steel', [ring(s * 13.3, 0, r), ring(s * 12.3, 9.8, r * 0.7)], LAMP, { top: false });
      block(out, 'steel', x - 0.28, x + 0.28, s * 11.1, s * 12.4, 9.7, 9.9, LAMP, { bottom: true });
    }
  }
}

/** Heights of the shaft: where the pyramid begins, the rim of its head. */
const HEAD = 3.6, // depth of the square head's rim
  FLARE = 16;
const eight = (X, y, r) => Array.from({ length: 8 }, (_, k) => [X + (r / Math.cos(Math.PI / 8)) * Math.cos((Math.PI * (k + 0.5)) / 4), y, (r / Math.cos(Math.PI / 8)) * Math.sin((Math.PI * (k + 0.5)) / 4)]);
const square = (X, y, r) => [[X + r, y, -r], [X + r, y, r], [X - r, y, r], [X - r, y, -r]];

/** The stays: 23 to each half-fan, 12 m apart on the deck, anchored in the slot of the mast. */
const STAYS = Array.from({ length: 23 }, (_, i) => i);
const stay = (X, top, dir, s, i) => {
  const x = X + dir * (12 * (i + 1));
  const rise = top - 33.5 + (i / 22) * 26;
  return [at(x, s * 11.3, 0.4), [X + dir * 2.6, rise, s * 0.75]];
};

function pylon(out, [X, top, rim], detail) {
  const under = rim - HEAD,
    neck = under - FLARE;
  // The shaft from below the sea, with a collar at the water.
  if (detail === 0) solid(out, 'concrete', [square(X, -12, 12.3), square(X, neck, 12.3)], CONCRETE, { top: false });
  else {
    solid(out, 'concrete', [eight(X, -12, 13.1), eight(X, 1, 13.1)], CONCRETE_WET, { top: false });
    solid(out, 'concrete', [eight(X, 1, 13.1), eight(X, 2.6, 13.1)], CONCRETE_SHADE);
    const lifts = detail === 1 ? [2.55, neck] : line(2.55, neck, 5);
    for (let i = 1; i < lifts.length; i++) solid(out, 'concrete', [eight(X, lifts[i - 1], 12.35), eight(X, lifts[i], 12.35)], detail > 1 && i % 2 === 0 ? CONCRETE_LIGHT : CONCRETE, { top: false });
  }
  // The upturned pyramid: eight sides below, four above, with a bent triangle under each side of the rim.
  const up = square(X, under, 18.8);
  if (detail === 0) solid(out, 'concrete', [square(X, neck, 12.3), up], CONCRETE_SHADE, { top: false });
  else {
    const low = eight(X, neck, 12.35);
    for (let k = 0; k < 4; k++) {
      // Side k looks toward (cos, sin) of k quarter turns; low[k * 2 - 1] and low[k * 2] are its ends.
      const a = (Math.PI * k) / 2,
        [cx, cz] = [Math.round(Math.cos(a)), Math.round(Math.sin(a))];
      const [b0, b1] = [low[(k * 2 + 7) % 8], low[k * 2]];
      const corner = (t) => [X + cx * 18.8 - cz * t * 18.8, under, cz * 18.8 + cx * t * 18.8];
      const apex = [X + cx * 13.7, neck + 6.2, cz * 13.7];
      const dir = [cx, -0.4, cz];
      face(out, 'concrete', [corner(-1), corner(1), apex], dir, CONCRETE_SHADE);
      face(out, 'concrete', [b0, b1, apex], dir, CONCRETE);
      face(out, 'concrete', [b0, apex, corner(-1)], dir, CONCRETE);
      face(out, 'concrete', [b1, corner(1), apex], dir, CONCRETE);
      const next = low[(k * 2 + 1) % 8];
      face(out, 'concrete', [b1, next, corner(1)], [cx - cz, -0.4, cz + cx], CONCRETE_LIGHT);
    }
  }
  solid(out, 'concrete', [square(X, under, 19.5), square(X, rim, 19.5)], CONCRETE_LIGHT, { bottom: true });

  // Four legs that lean together, 36 m below the top.
  const join = top - 36;
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const ring = (t, y) => {
        const [cx, cz, hx, hz] = [16.6 + (2.2 - 16.6) * t, 16.95 + (1.9 - 16.95) * t, 2.2 - 0.05 * t, 2.1 - 0.2 * t];
        return [[X + a * cx - hx, y, b * cz - hz], [X + a * cx + hx, y, b * cz - hz], [X + a * cx + hx, y, b * cz + hz], [X + a * cx - hx, y, b * cz + hz]];
      };
      const lifts = detail < 2 ? [0, 1] : line(0, 1, 0.2);
      for (let i = 1; i < lifts.length; i++) {
        const y = (t) => rim - 0.05 + (join - rim + 0.05) * t;
        solid(out, 'concrete', [ring(lifts[i - 1], y(lifts[i - 1])), ring(lifts[i], y(lifts[i]))], detail > 1 && i % 2 === 0 ? CONCRETE_LIGHT : CONCRETE, { top: false });
      }
      if (detail === 3) {
        // The dark blocks round the foot of the leg.
        const f = ring(0, 0);
        abox(out, 'steel', [f[0][0] - 0.5, rim - 0.05, f[0][2] - 0.5], [f[2][0] + 0.5, rim + 0.45, f[2][2] + 0.5], BARRIER);
      }
    }
  // The mast: two walls, a steel box between them that holds the cables, and a window under the top beam.
  if (detail === 0) abox(out, 'concrete', [X - 4.3, join - 0.1, -3.8], [X + 4.3, top, 3.8], CONCRETE_LIGHT);
  else {
    for (const s of [-1, 1]) abox(out, 'concrete', [X - 4.3, join - 0.1, s > 0 ? 1.75 : -3.8], [X + 4.3, top, s > 0 ? 3.8 : -1.75], CONCRETE_LIGHT);
    abox(out, 'steel', [X - 2.7, join - 0.05, -1.76], [X + 2.7, top - 7.4, 1.76], detail > 1 ? STAY : CONCRETE);
    if (detail > 1) abox(out, 'steel', [X - 2.4, top - 7.4, -1.76], [X + 2.4, top - 6.6, 1.76], ANCHOR);
    abox(out, 'concrete', [X - 4.2, top - 3.5, -1.76], [X + 4.2, top - 0.6, 1.76], CONCRETE);
    if (detail === 3) for (const a of [-1, 1]) for (const b of [-1, 1]) abox(out, 'steel', [X + a * 3.9 - 0.12, top - 0.02, b * 3.4 - 0.12], [X + a * 3.9 + 0.12, top + 0.9, b * 3.4 + 0.12], rgb('a04436'));
  }

  // The stays.
  for (const dir of [-1, 1])
    for (const s of [-1, 1])
      for (const i of STAYS) {
        if (detail === 0 && i % 3 !== 1) continue;
        const [a, b] = stay(X, top, dir, s, i);
        const along = (t) => a.map((v, k) => v + (b[k] - v) * t);
        if (detail < 3) {
          const r = [0.55, 0.32, 0.18][detail];
          const foot = [[a[0] - dir * r, a[1], a[2]], [a[0] + dir * r, a[1], a[2]]];
          sheet(out, 'paint', detail === 2 ? [...foot, [b[0], b[1] + r, b[2]], [b[0], b[1] - r, b[2]]] : [...foot, b], STAY);
          continue;
        }
        const ring = (p, r) => {
          const n = Math.hypot(b[0] - a[0], b[1] - a[1]),
            [ex, ey] = [(b[1] - a[1]) / n, -(b[0] - a[0]) / n];
          return [[p[0] + ex * r, p[1] + ey * r, p[2]], [p[0] - ex * r * 0.5, p[1] - ey * r * 0.5, p[2] + r * 0.87], [p[0] - ex * r * 0.5, p[1] - ey * r * 0.5, p[2] - r * 0.87]];
        };
        const length = Math.hypot(...b.map((v, k) => v - a[k]));
        solid(out, 'paint', [ring(a, 0.21), ring(along(5 / length), 0.19)], BARRIER, { top: false });
        solid(out, 'paint', [ring(along(5 / length), 0.13), ring(b, 0.13)], STAY, { top: false });
        // The blue anchor on the deck, and the damper on its post.
        const p = along(6.5 / length);
        const x = a[0] - dir * 0.9;
        abox(out, 'steel', [a[0] - 0.8, a[1] - 0.75, a[2] - 0.22], [a[0] + 0.8, a[1] + 0.25, a[2] + 0.22], ANCHOR, { bottom: false });
        if (Math.abs(p[0] - x) > 1.6) {
          const post = (y, r) => square(p[0], y, r).map(([h, v, z]) => [h, v, z + p[2]]);
          solid(out, 'steel', [post(a[1] - 0.6, 0.2), post(p[1] - 0.1, 0.12)], p[1] - a[1] > 5 ? LAMP : ANCHOR, { top: false });
        }
      }
}

/** Piers of the viaducts at both ends: [x, rows of columns]. */
const PIERS = [[-1131, 2], ...[-1167, -1207, -1247, -1287, -1327].map((x) => [x, 1]), [1131, 2], ...[1175, 1224, 1273, 1325, 1377, 1428, 1484].map((x) => [x, 1])];
function piers(out, detail) {
  for (const [n, [x, rows]] of PIERS.entries()) {
    const top = deck(x) - 3.1;
    const wet = x > -1290 && x < 1330;
    const foot = wet ? -8 : -3;
    const plinth = wet ? 2.6 : 0;
    const across = [[-12.1, 12.1]];
    if (detail === 0) {
      if (rows === 1 && n % 2) continue;
      abox(out, 'concrete', [x - 1.2 * rows, foot, -12.1], [x + 1.2 * rows, top + 0.6, 12.1], CONCRETE_SHADE, { bottom: false });
      continue;
    }
    if (wet) for (const [a, b] of across) solid(out, 'concrete', [-1, 1].map((e) => [[x - 4.4 * rows, e < 0 ? foot : plinth, a - 3], [x + 4.4 * rows, e < 0 ? foot : plinth, a - 3], [x + 4.4 * rows, e < 0 ? foot : plinth, b + 3], [x - 4.4 * rows, e < 0 ? foot : plinth, b + 3]]), CONCRETE_LIGHT);
    for (const r of rows === 2 ? [-3.6, 3.6] : [0])
      for (const z of [-11.3, -3.3, 3.3, 11.3]) {
        const column = (y) => (detail === 1 ? square(x + r, y, 1.05) : eight(0, y, 1.15).map(([a, h, c]) => [a + x + r, h, c])).map(([a, h, c]) => [a, h, detail === 1 ? c + z : c + z]);
        solid(out, 'concrete', [column(wet ? plinth - 0.05 : foot), column(top + 0.05)], CONCRETE, { top: detail > 1 });
      }
    // Beams between each pair of columns, and the head of the pier where the hanging deck ends.
    for (const r of rows === 2 ? [-3.6, 3.6] : [0]) for (const s of [-1, 1]) abox(out, 'concrete', [x + r - 0.7, top - 2, s * 7.3 - 3.3], [x + r + 0.7, top - 0.4, s * 7.3 + 3.3], CONCRETE_SHADE);
    if (rows === 2) {
      const s = Math.sign(x);
      abox(out, 'concrete', [Math.min(s * 1126.2, s * 1134.5), top - 0.4, -13.2], [Math.max(s * 1126.2, s * 1134.5), top + 0.95, 13.2], CONCRETE_LIGHT);
    } else if (detail === 3)
      // Blue dampers from the columns to the girders.
      for (const z of [-11.3, 11.3]) for (const e of [-1, 1]) solid(out, 'steel', [square(x + e * 1.1, top - 1.1, 0.16), square(x + e * 4.4, top + 0.1, 0.16)].map((q) => q.map(([a, h, c]) => [a, h, c + z])), ANCHOR, { top: false });
  }
  // The abutment at Antirrio, clear of the street that passes under the last span.
  if (detail === 0) return;
  block(out, 'concrete', S0 - 0.03, S0 + 4.5, -13.3, 13.3, -14, -0.36, CONCRETE, { top: true });
  if (detail < 2) return;
  // Stairs from the ground to both walkways, at each end of the bridge.
  for (const x of [-1323, 1519])
    for (const s of [-1, 1]) {
      const z0 = centre(x).value + s * 13.75,
        z1 = z0 + s * 3.1,
        [a, b] = [Math.min(z0, z1), Math.max(z0, z1)];
      const h = deck(x);
      for (const px of [x - 2.6, x + 2.6]) for (const pz of [a + 0.15, b - 0.15]) abox(out, 'steel', [px - 0.12, -2, pz - 0.12], [px + 0.12, h + 1.2, pz + 0.12], LAMP, { bottom: false });
      const floors = Math.max(2, Math.round((h - 1) / 3));
      for (let i = 0; i < floors; i++) {
        const [y0, y1] = [h - 0.1 - (i + 1) * 3, h - 0.1 - i * 3];
        abox(out, 'steel', [x + 1.7, y1 - 0.15, a], [x + 2.7, y1, b], LAMP);
        abox(out, 'steel', [x - 2.7, y1 - 1.65, a], [x - 1.7, y1 - 1.5, b], LAMP);
        for (const [k, u0, u1] of [[0, a + 0.05, (a + b) / 2 - 0.05], [1, (a + b) / 2 + 0.05, b - 0.05]]) {
          const [p, q] = k === 0 ? [y1, y1 - 1.5] : [y0, y1 - 1.5];
          const ring = (e) => [[x + 1.75, p - (e ? 0.3 : 0), u0], [x + 1.75, p - (e ? 0.3 : 0), u1], [x - 1.75, q - (e ? 0.3 : 0), u1], [x - 1.75, q - (e ? 0.3 : 0), u0]];
          face(out, 'steel', ring(0), [0, 1, 0], LAMP);
          face(out, 'steel', ring(1), [0, -1, 0], BARRIER);
        }
      }
    }
}

function build(out, detail) {
  girder(out, detail);
  road(out, detail);
  for (const p of PYLONS) pylon(out, p, detail);
  piers(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['concrete', 'steel', 'road', 'paint'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
