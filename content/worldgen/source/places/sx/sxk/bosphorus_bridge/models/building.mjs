/**
 * Bosphorus Bridge (15 July Martyrs Bridge; Freeman Fox and Partners, 1973), Istanbul: a suspension bridge with a
 * main span of 1,074 m between two pairs of hollow steel legs 165 m tall that stand on the two shores. The deck is
 * a slim steel box 3 m deep whose long sloping undersides end in the walkways, 33.4 m wide in all; it carries six
 * lanes 64 m over the strait. Pairs of upright ropes hold it (since 2015, before that they leaned). The cables run
 * straight from the towers down to the anchorages, and the road goes on to both hillsides on two narrow girders and
 * slender steel columns, over five spans at Ortaköy and four at Beylerbeyi.
 *
 * Frame (footprint.json): origin at the middle between the towers, +X south-east to Beylerbeyi (Asia), +Z
 * south-west, Y above sea level. The bridge is straight; everything along the road is placed by `at(x, u, dy)`: `x`
 * is the station, `u` the offset toward +Z, `dy` the height over the road. The model's road ends at S0 and S1.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const TOWER_STEEL = rgb('b7bbc0'),
  TOWER_LIGHT = rgb('bfc3c7'),
  TOWER_SHADE = rgb('9fa4a9');
const BOX = rgb('8b9292'),
  EDGE = rgb('99a0a1'),
  SOFFIT = rgb('737a7a'),
  CABLE = rgb('63676b'),
  HANGER = rgb('83888c'),
  CLAMP = rgb('565b60'),
  RAIL = rgb('a9aeb0'),
  BARRIER = rgb('8b9092'),
  LAMP = rgb('b9bfc2');
const CONCRETE = rgb('b3aca0'),
  CONCRETE_SHADE = rgb('9c9589');
const ROAD = rgb('6b6c6f'),
  VERGE = rgb('7c7e80'),
  PATH = rgb('8d8f8f'),
  LINE = rgb('e9e8e3');

/** Ends of the model's road: where the map's own viaduct begins at Ortaköy, and just short of the ground at Beylerbeyi. */
export const S0 = -757.3,
  S1 = 787;
const TOWER = 540.15,
  SADDLE = 163.6, // middle of the cables on the towers
  LOW = 70.4, // and at midspan
  SLACK = 0.35,
  CABLE_Z = 14,
  HALF = 14, // of the box, where the ropes hold it
  OUTER = 16.7; // edge of the walkways
const HEIGHT = through([
  [S0, 53.6], [-690, 55.5], [-615, 57.6], [-540, 59.7], [-405, 63], [-270, 65.5], [-135, 67], [0, 67.5], [135, 67], [270, 65.5], [405, 63], [540, 59.7], [615, 57.6], [700, 55.1], [S1, 52.5],
]);
/** Road height at the centreline. */
export const deck = (x) => HEIGHT(x).value;
/** The point `u` toward +Z from the centreline at station x, `dy` over the road. */
export const at = (x, u, dy = 0) => [x, deck(x) + dy, u];
/** Where the cables go into the anchorages: [x, y]. */
const CABLE_END = [[-776, 49.5], [797, 48.5]];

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
/** Pieces of a round rope through points in the plane z = const. */
function rope(out, key, xs, height, z, radius, sides, color) {
  const rings = xs.map((x, i) => {
    const e = i === xs.length - 1 ? -0.4 : 0.4,
      rise = (height(x + e) - height(x)) / e,
      n = Math.hypot(1, rise);
    return Array.from({ length: sides }, (_, k) => {
      const w = (2 * Math.PI * (k + 0.5)) / sides,
        r = radius * Math.cos(w);
      return [x - (rise / n) * r, height(x) + r / n, z - radius * Math.sin(w)];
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

const STEP = [270, 135, 67.5, 33.75];
function stations(a, b, detail) {
  const marks = a < 0 && b > 0 ? [a, 0, b] : [a, b];
  for (const s of [-TOWER, TOWER]) for (const d of detail === 0 ? [0] : detail === 1 ? [-12, -6, 6, 12] : [-13, -7, -5, -4.2, 4.2, 5, 7, 13]) if (s + d > a && s + d < b) marks.push(s + d);
  const sorted = [...new Set(marks)].sort((p, q) => p - q);
  const out = [a];
  for (let i = 1; i < sorted.length; i++) out.push(...line(sorted[i - 1], sorted[i], STEP[detail]).slice(1));
  return out;
}
const fromTower = (x) => Math.abs(Math.abs(x) - TOWER);
/** The walkways lie a little lower than the road and go round the outside of the towers' legs. */
const outer = (x) => OUTER + 3.6 * ease(-fromTower(x), -13, -7);
const WALK = -0.7;

function girder(out, detail) {
  const web = ['steel', BOX],
    edge = ['steel', EDGE],
    under = ['steel', SOFFIT],
    top = ['road', ROAD],
    verge = ['road', VERGE],
    path = ['road', PATH];
  if (detail === 0) {
    tube(out, stations(S0, S1, 0), () => mirrored([[-3, 9], [-0.8, OUTER], [0, 13]]), [web, edge, top, edge, web, under]);
    return;
  }
  // The hanging deck: a flat box with long sloping undersides that end in the walkways.
  const box = (x) => mirrored([[-3, 9], [-1.2, HALF], [WALK - 0.25, outer(x)], [WALK, outer(x)], [WALK, HALF], [0, 12.5]]);
  const looks = [web, web, edge, path, verge];
  if (detail === 1) tube(out, stations(-TOWER, TOWER, 1), (x) => mirrored([[-3, 9], [WALK - 0.25, outer(x)], [WALK, outer(x)], [0, 12.5]]), [web, edge, path, top, path, edge, web, under]);
  else tube(out, stations(-TOWER, TOWER, detail), box, [...looks, top, ...[...looks].reverse(), under]);
  for (const s of [-1, 1])
    cap(out, s * TOWER, s, [mirrored([[-3, 9], [0, 9]]), ...both([[-3, 9], [WALK - 0.25, outer(TOWER)], [WALK, outer(TOWER)], [WALK, 9]]), ...both([[WALK, 9], [WALK, HALF], [0, 12.5], [0, 9]])], under);
  // The side spans: a slab on two narrow box girders.
  const ribs = [web, under, web, under, edge, path, verge];
  const slab = (x) => mirrored([[WALK - 0.35, 8.1], [-3, 8.1], [-3, 9.9], [WALK - 0.45, 9.9], [WALK - 0.25, outer(x)], [WALK, outer(x)], [WALK, HALF], [0, 12.5]]);
  for (const [a, b] of [[S0, -TOWER], [TOWER, S1]]) {
    if (detail === 1) tube(out, stations(a, b, 1), (x) => mirrored([[-3, 9.9], [WALK - 0.25, 10.5], [WALK, outer(x)], [0, 12.5]]), [web, under, path, top, path, under, web, under]);
    else tube(out, stations(a, b, detail), slab, [...ribs, top, ...[...ribs].reverse(), under]);
    for (const [x, dir] of [[a, -1], [b, 1]])
      cap(out, x, dir, [mirrored([[WALK - 0.35, 12.5], [0, 12.5]]), ...both([[-3, 8.1], [WALK - 0.35, 8.1], [WALK - 0.35, 9.9], [-3, 9.9]]), ...both([[WALK - 0.35, 12.5], [WALK, 12.5], [WALK, outer(x)], [WALK - 0.25, outer(x)]])], under);
    if (detail < 3) continue;
    // Cross-beams between and outside the girders.
    for (let x = a + 5; x < b; x += 5) {
      sheet(out, 'steel', [at(x, -8.12, -2.1), at(x, 8.12, -2.1), at(x, 8.12, WALK - 0.3), at(x, -8.12, WALK - 0.3)], SOFFIT);
      for (const s of [-1, 1]) sheet(out, 'steel', [at(x, s * 9.88, -2.1), at(x, s * 15.6, WALK - 0.35), at(x, s * 9.88, WALK - 0.4)], BOX);
    }
  }
}

/** Markings, median, crash barriers, parapets and the twin-armed lamps down the middle. */
function road(out, detail) {
  if (detail === 0) return;
  const xs = stations(S0, S1, detail);
  const flat = (x0, x1, u, w) => fan(out, 'paint', [at(x0, u + w, 0.05), at(x1, u + w, 0.05), at(x1, u - w, 0.05), at(x0, u - w, 0.05)], LINE);
  const band = (u, y0, y1, color) => {
    for (let i = 1; i < xs.length; i++) sheet(out, 'steel', [at(xs[i - 1], u(xs[i - 1]), y0), at(xs[i], u(xs[i]), y0), at(xs[i], u(xs[i]), y1), at(xs[i - 1], u(xs[i - 1]), y1)], color);
  };
  const parapet = (s) => (x) => s * (outer(x) - 0.12);
  const PARAPET = WALK + 0.02;
  if (detail === 1) {
    band(() => 0, 0, 0.9, BARRIER);
    for (const s of [-1, 1]) band(parapet(s), PARAPET, PARAPET + 1.25, RAIL);
    return;
  }
  const w = detail === 3 ? 0.09 : 0.15;
  for (const s of [-1, 1]) {
    for (const u of [0.95, 11.75]) for (let i = 1; i < xs.length; i++) flat(xs[i - 1], xs[i], s * u, w);
    const [dash, gap] = detail === 3 ? [5, 10] : [10, 20];
    for (const u of [4.55, 8.15]) for (let x = S0 + 4; x + dash < S1 - 2; x += dash + gap) flat(x, x + dash, s * u, w);
  }
  const rail = (u, y, h, d, color) => tube(out, xs, (x) => [[y, u(x) - d], [y + h, u(x) - d], [y + h, u(x) + d], [y, u(x) + d]], Array.from({ length: 4 }, () => ['steel', color]));
  for (const s of [-1, 1]) {
    if (detail === 2) {
      for (const [a, b] of [[0.2, 0.32], [0.66, 0.8], [1.18, 1.36]]) band(parapet(s), PARAPET + a, PARAPET + b, RAIL);
      band(() => s * 12.3, 0.4, 0.95, BARRIER);
      band(() => s * 0.42, 0.4, 0.9, BARRIER);
    } else {
      for (const [y, h, d] of [[0.2, 0.08, 0.03], [0.5, 0.06, 0.025], [0.8, 0.06, 0.025], [1.22, 0.12, 0.07]]) rail(parapet(s), PARAPET + y, h, d, RAIL);
      for (const y of [0.42, 0.78]) rail(() => s * 12.3, y, 0.2, 0.06, BARRIER);
      rail(() => s * 0.42, 0.5, 0.3, 0.06, BARRIER);
    }
    const every = detail === 3 ? 6 : 27;
    for (let x = S0 + 1.5; x < S1 - 1; x += every)
      for (const [u, y, h, t, color] of [[parapet(s)(x), WALK, 1.26, 0.07, RAIL], [s * 12.42, 0, 0.98, 0.1, BARRIER], [s * 0.3, 0, 0.8, 0.08, BARRIER]]) {
        const k = detail === 3 ? t : t * 2;
        sheet(out, 'steel', [at(x - k, u, y), at(x + k, u, y), at(x + k, u, y + h), at(x - k, u, y + h)], color);
      }
  }
  const pace = detail === 3 ? 35.8 : 71.6;
  for (let x = -752 + 8.95; x < S1 - 6; x += pace) {
    if (fromTower(x) < 6) continue;
    const r = detail === 3 ? 0.13 : 0.2;
    const post = (y, k) => [at(x - k, -k, y), at(x + k, -k, y), at(x + k, k, y), at(x - k, k, y)];
    solid(out, 'paint', [post(0, r), post(11.4, r * 0.7)], LAMP, { top: false });
    for (const s of [-1, 1]) {
      const arm = (u, y, k, h) => [at(x - k, s * u, y - h), at(x + k, s * u, y - h), at(x + k, s * u, y + h), at(x - k, s * u, y + h)];
      solid(out, 'paint', [arm(0, 11.3, r * 0.6, r * 0.6), arm(1.9, 11.7, r * 0.5, r * 0.5)], LAMP, { top: false });
      solid(out, 'paint', [arm(1.8, 11.7, 0.2, 0.09), arm(3.1, 11.8, 0.2, 0.06)], LAMP, { bottom: true });
    }
  }
}

const PANEL = 17.9, // of the box, one pair of ropes to each
  ROPES = Array.from({ length: 59 }, (_, i) => -537 + PANEL * (i + 1));
function cables(out, detail) {
  const radius = [0.8, 0.55, 0.36, 0.3][detail],
    sides = [3, 4, 6, 8][detail],
    pace = [180, 77.2, 54, 27][detail];
  for (const z of [-CABLE_Z, CABLE_Z]) {
    for (const [a, b, step] of [[CABLE_END[0][0], -TOWER, pace * 1.5], [-TOWER, TOWER, pace], [TOWER, CABLE_END[1][0], pace * 1.5]]) rope(out, 'steel', line(a, b, step), cable, z, radius, sides, CABLE);
    if (detail === 0) continue;
    ROPES.forEach((x, n) => {
      if (detail === 1 && n % 2) return;
      const [y0, y1] = [deck(x) + WALK + 0.02, cable(x) - radius * 0.7];
      if (detail < 3) return strand(out, 'steel', x, z, y0, y1, [0, 0.22, 0.14][detail], detail, HANGER);
      for (const e of [-0.32, 0.32]) strand(out, 'steel', x + e, z, y0, y1, 0.055, 3, HANGER);
      const rise = (cable(x + 0.3) - cable(x - 0.3)) / 0.6;
      const band = (d) => [[-0.36, 0.36], [0.36, 0.36], [0.2, -0.65], [-0.2, -0.65]].map(([a, b]) => [x + d, cable(x) + b + d * rise, z + a]);
      solid(out, 'steel', [band(-0.55), band(0.55)], CLAMP, { bottom: true });
      abox(out, 'steel', [x - 0.55, y0 - 0.1, z - 0.16], [x + 0.55, y0 + 0.55, z + 0.16], CLAMP);
    });
  }
}

/** A leg by height: [y, middle z, half width across, half width along the road]. */
const TOP = 162.6,
  LEG = [[2, 16.3, 2.6, 3.7], [TOP, 14.4, 2, 2.8]];
/** Cross-beams: [underside, top]; the lowest carries the deck. */
const BEAMS = [[47.6, 56.5], [104, 110.6], [153.4, 160]];
function tower(out, dir, detail) {
  const X = dir * TOWER;
  const lifts = detail < 2 ? [-3, TOP] : [-3, ...line(9, TOP, 17.1)];
  const ring = (y, s) => {
    const [z, w, t] = [1, 2, 3].map((i) => lerp(LEG, y, i));
    return [[X - t, y, s * z - w], [X + t, y, s * z - w], [X + t, y, s * z + w], [X - t, y, s * z + w]];
  };
  for (const s of [-1, 1]) {
    for (let i = 1; i < lifts.length; i++) solid(out, 'steel', [ring(lifts[i - 1], s), ring(lifts[i], s)], i % 2 ? TOWER_STEEL : TOWER_LIGHT, { top: i === lifts.length - 1 });
    abox(out, 'concrete', [X - 6.2, -6, s * 16.3 - 5], [X + 6.2, 3.1, s * 16.3 + 5], CONCRETE);
    // The saddle in its housing.
    abox(out, 'steel', [X - 2.5, TOP - 0.05, s * CABLE_Z - 1.2], [X + 2.5, 165, s * CABLE_Z + 1.2], TOWER_SHADE);
    if (detail < 3) continue;
    for (const a of [-1, 1]) for (const b of [-1, 1]) abox(out, 'steel', [X + a * 2.2 - 0.05, 164.95, s * CABLE_Z + b - 0.05], [X + a * 2.2 + 0.05, 166.05, s * CABLE_Z + b + 0.05], TOWER_SHADE);
    for (const b of [-1, 1]) abox(out, 'steel', [X - 2.25, 165.95, s * CABLE_Z + b - 0.05], [X + 2.25, 166.06, s * CABLE_Z + b + 0.05], TOWER_SHADE);
    abox(out, 'paint', [X - 0.25, 164.95, s * CABLE_Z - 0.25], [X + 0.25, 165.7, s * CABLE_Z + 0.25], rgb('b0483a'));
    // The door from the leg to the walkway.
    const y = deck(X) + WALK + 0.02,
      face = lerp(LEG, y, 1) + lerp(LEG, y, 2);
    abox(out, 'steel', [X - 0.5, y, s * face - 0.07], [X + 0.5, y + 2.1, s * face + 0.07], CLAMP);
  }
  for (const [n, [y0, y1]] of BEAMS.entries()) {
    const slab = (y) => {
      const t = lerp(LEG, y, 3) - 0.45,
        z = lerp(LEG, y, 1) - lerp(LEG, y, 2) + 0.1;
      return [[X - t, y, -z], [X + t, y, -z], [X + t, y, z], [X - t, y, z]];
    };
    solid(out, 'steel', [slab(y0), slab(y1)], n ? TOWER_LIGHT : TOWER_STEEL, { bottom: true });
    if (detail < 3) continue;
    // Bearings of the deck on the lowest beam, hand rails on the others.
    if (n === 0) for (const u of [-8, 8]) for (const e of [-1.7, 1.7]) abox(out, 'steel', [X + e - 0.6, y1 - 0.05, u - 0.8], [X + e + 0.6, deck(X) - 2.95, u + 0.8], CLAMP);
    else {
      const [p] = slab(y1);
      for (const e of [-1, 1]) for (const h of [0.55, 1.05]) abox(out, 'steel', [X + e * (X - p[0] - 0.2) - 0.03, y1 + h, p[2]], [X + e * (X - p[0] - 0.2) + 0.03, y1 + h + 0.06, -p[2]], TOWER_SHADE);
    }
  }
}

/** Columns under the side spans: [x, foot], in pairs. */
const BENTS = [[-597, 16.5], [-641, 25], [-686, 33.5], [-731, 35], [604, 9.5], [668, 17], [731.5, 21.5]];
function shores(out, detail) {
  const ringOf = (x, u, r, sides) => (y) => Array.from({ length: sides }, (_, k) => [x + r * Math.cos((2 * Math.PI * (k + 0.5)) / sides), y, u + r * Math.sin((2 * Math.PI * (k + 0.5)) / sides)]);
  for (const [x, foot] of BENTS)
    for (const u of [-9, 9]) {
      const top = deck(x) - 2.95;
      const c = ringOf(x, u, 1 + (detail < 2 ? 0.1 : 0), detail < 2 ? 4 : detail === 2 ? 6 : 12);
      solid(out, 'steel', [c(foot), c(top)], TOWER_SHADE, { top: false });
      if (detail < 3) continue;
      abox(out, 'steel', [x - 1.3, top - 0.7, u - 1.3], [x + 1.3, top + 0.06, u + 1.3], CLAMP);
      const g = foot + 4.5;
      abox(out, 'concrete', [x - 2, foot, u - 2], [x + 2, g, u + 2], CONCRETE);
    }
  // Abutments, and the blocks beside the road that take the cables.
  abox(out, 'concrete', [772, 24, -13.8], [S1 - 0.05, deck(S1) - 1.2, 13.8], CONCRETE);
  abox(out, 'concrete', [S0 + 0.05, 33, -13.8], [-749, deck(S0) - 1.2, 13.8], CONCRETE);
  for (const s of [-1, 1])
    for (const [a, b, foot, y0, y1] of [[-768, -794, 30, 51.6, 48.4], [789, 806, 24, 50.4, 47.6]]) {
      const ring = (x, y) => [[x, foot, s * 12.9], [x, y, s * 12.9], [x, y, s * 17.3], [x, foot, s * 17.3]];
      solid(out, 'concrete', [ring(a, y0), ring(b, y1)], CONCRETE_SHADE, { bottom: true });
    }
}

function build(out, detail) {
  girder(out, detail);
  road(out, detail);
  cables(out, detail);
  for (const dir of [-1, 1]) tower(out, dir, detail);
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
