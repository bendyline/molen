/**
 * Maharashtra Cricket Association Stadium, Gahunje near Pune: an oval bowl of blue seats sunk
 * into a slope, and one tall south stand of five bays between six twin masts that carry five
 * white membrane canopies. Four floodlight masts stand on the rim.
 *
 * Plan: OpenStreetMap relation 9080576 (rim and field), +X east and +Z south of the origin,
 * y = 0 at the field. Heights are read off the open photographs named in
 * reference-rights/open-review.md.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  cover: { graph: 'membrane', slot: 'roof', roughness: 0.7, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.15 },
  color: { localRef: 'palette:#ffffff', slot: 'wall', roughness: 0.85, metallic: 0 },
};

const GRASS = rgb('56803a');
const GRASS_LIGHT = rgb('628f40');
const TRACK = rgb('b9a27c');
const ROPE = rgb('e9e9e4');
const SEAT = rgb('3d62a3');
const SEAT_DARK = rgb('2f4d86');
const SEAT_GREY = rgb('3c4046');
const RISER = rgb('5b6f97');
const CONCRETE = rgb('b5b0a6');
const CONCRETE_DARK = rgb('8d8980');
const STEEL = rgb('d5d6d2');
const MEMBRANE = rgb('efeade');
const MEMBRANE_SHADE = rgb('d9d0b4');
const DARK = rgb('35373a');
// Dark glass, columns and braces of the tall front mixed by area, for the skyline.
const FRONT_FAR = rgb('777a7c');
const DECK = rgb('857f76');
const DECK_LINE = rgb('5a5650');
const SCREEN = rgb('23303f');
const LAMP = rgb('dfe3e4');
const BLUE = rgb('4f86b8');

const FOOT = -4;
const RIM = 7.6;
// Field edge, in metres east and north.
const FIELD = [
  [57.13, -7.14],
  [53.43, -19.76],
  [47.48, -31.49],
  [39.47, -41.96],
  [29.69, -50.79],
  [18.44, -57.71],
  [6.12, -62.47],
  [-6.88, -64.93],
  [-20.09, -64.98],
  [-33.1, -62.64],
  [-45.46, -57.98],
  [-56.77, -51.16],
  [-66.63, -42.4],
  [-74.72, -32.01],
  [-80.77, -20.32],
  [-84.59, -7.73],
  [-86.02, 5.34],
  [-84.7, 20.3],
  [-80.29, 34.66],
  [-72.96, 47.8],
  [-63.05, 59.13],
  [-50.99, 68.16],
  [-37.3, 74.5],
  [-22.58, 77.88],
  [-7.48, 78.15],
  [7.35, 75.28],
  [21.25, 69.41],
  [33.62, 60.79],
  [43.92, 49.81],
  [51.7, 36.94],
  [56.61, 22.74],
  [58.46, 7.83],
];
// Rim of the bowl without the south stand, whose front closes it.
const RIM_LINE = [
  [48.69, -76.95],
  [71.79, -58.81],
  [86.91, -29.17],
  [92.28, 2.05],
  [90.29, 32.13],
  [78.18, 60.36],
  [59.14, 85.97],
  [32.65, 103.42],
  [3.16, 112.32],
  [-30.06, 111.95],
  [-60.3, 102.1],
  [-89.03, 81.89],
  [-110.68, 49.23],
  [-119.8, 12.49],
  [-113.66, -30.56],
  [-97.98, -55.39],
  [-84.51, -70.45],
];
const MIDDLE = [-14, 6.6];
// The south stand follows a circle; its five bays lie between six mast lines.
const STAND = [-12, -7];
const STAND_FROM = 224.9;
const STAND_TO = 308.6;
const BAYS = 5;

const TAU = Math.PI * 2;
const rad = (d) => (d * Math.PI) / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const xyz = ([e, n], y) => [e, y, -n];

/** Distance from the middle of the field to a ring along a direction. */
function reach(ring, angle, closed) {
  const d = [Math.cos(angle), Math.sin(angle)];
  let best = 0;
  const count = closed ? ring.length : ring.length - 1;
  for (let i = 0; i < count; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const ax = a[0] - MIDDLE[0];
    const ay = a[1] - MIDDLE[1];
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    const det = d[0] * -ey + ex * d[1];
    if (Math.abs(det) < 1e-9) continue;
    const s = (ax * -ey + ex * ay) / det;
    const t = (d[0] * ay - d[1] * ax) / det;
    if (t >= -1e-6 && t <= 1 + 1e-6 && s > best) best = s;
  }
  return best;
}
const ringPoint = (angle, r) => [MIDDLE[0] + Math.cos(angle) * r, MIDDLE[1] + Math.sin(angle) * r];
const standPoint = (deg, r) => [
  STAND[0] + Math.cos(rad(deg)) * r,
  STAND[1] + Math.sin(rad(deg)) * r,
];
/** Rim distance; in the south the ring runs under the front of the tall stand. */
function rimReach(angle) {
  const open = reach(RIM_LINE, angle, false);
  if (open > 0) return open;
  const d = [Math.cos(angle), Math.sin(angle)];
  const q = [MIDDLE[0] - STAND[0], MIDDLE[1] - STAND[1]];
  const b = q[0] * d[0] + q[1] * d[1];
  return -b + Math.sqrt(b * b - (q[0] * q[0] + q[1] * q[1] - 95 * 95));
}

function bowl(out, detail) {
  const sectors = [16, 24, 48, 48][detail];
  const steps = [1, 1, 5, 11][detail];
  const lines = [];
  for (let i = 0; i < sectors; i++) {
    const a = rad(-90) + (i / sectors) * TAU;
    lines.push({ a, aisle: false });
    if (detail > 1) lines.push({ a: a + (TAU / sectors) * 0.86, aisle: true });
  }
  const at = lines.map(({ a, aisle }) => ({
    a,
    aisle,
    field: reach(FIELD, a, true),
    rim: rimReach(a),
  }));
  const n = at.length;
  // Seats, aisles and the shade between the steps, for the levels without steps.
  const mean = SEAT.map((v, i) => (v * 0.8 + CONCRETE[i] * 0.09 + RISER[i] * 0.11) * 0.8);
  // Mown field in broad rings, then the boundary track.
  const middle = xyz(MIDDLE, 0.05);
  for (let i = 0; i < n; i++) {
    const p = at[i];
    const q = at[(i + 1) % n];
    const P = (o, f, y) => xyz(ringPoint(o.a, o.field * f), y);
    tri(out, 'color', middle, P(p, 0.5, 0.05), P(q, 0.5, 0.05), GRASS);
    quad4(
      out,
      'color',
      P(p, 0.5, 0.05),
      P(p, 0.96, 0.03),
      P(q, 0.96, 0.03),
      P(q, 0.5, 0.05),
      GRASS_LIGHT,
    );
    const E = (o, d, y) => xyz(ringPoint(o.a, o.field + d), y);
    quad4(out, 'color', P(p, 0.96, 0.03), E(p, 3.4, 0), E(q, 3.4, 0), P(q, 0.96, 0.03), TRACK);
    // Front wall with its pale band, then the seat steps.
    const y0 = 1.1;
    quad4(
      out,
      'concrete',
      E(q, 3.4, 0),
      E(p, 3.4, 0),
      E(p, 3.4, y0),
      E(q, 3.4, y0),
      detail > 1 ? CONCRETE : ROPE,
    );
    const depth = (o) => Math.min(27, o.rim - o.field - 5.5) - 3.4;
    const screen = (deg) => deg > 73 && deg < 107;
    const mid = ((p.a * 180) / Math.PI + 360) % 360;
    for (let j = 0; j < steps; j++) {
      const f0 = j / steps;
      const f1 = (j + 1) / steps;
      const flat = detail > 1;
      const ya = lerp(y0, RIM, flat ? (j + 1) / steps : f0);
      const yb = lerp(y0, RIM, f1);
      const yc = lerp(y0, RIM, f0);
      const seat = p.aisle
        ? CONCRETE
        : screen(mid)
          ? SEAT_GREY
          : Math.floor(i / 8) % 2
            ? SEAT_DARK
            : SEAT;
      const color = detail > 1 ? seat : screen(mid) ? SEAT_GREY : mean;
      const slot = p.aisle ? 'concrete' : 'color';
      const S = (o, f, y) => E(o, 3.4 + depth(o) * f, y);
      if (flat)
        quad4(
          out,
          slot,
          S(q, f0, yc),
          S(p, f0, yc),
          S(p, f0, ya),
          S(q, f0, ya),
          p.aisle ? CONCRETE_DARK : screen(mid) ? SEAT_GREY : RISER,
        );
      quad4(out, slot, S(p, f0, ya), S(p, f1, yb), S(q, f1, yb), S(q, f0, ya), color);
    }
    // Concourse on the rim and the outer wall down into the slope.
    const R = (o, y, d = 0) => xyz(ringPoint(o.a, o.rim + d), y);
    const back = (o) => E(o, 3.4 + depth(o), RIM);
    quad4(out, 'concrete', back(p), R(p, RIM), R(q, RIM), back(q), CONCRETE);
    quad4(out, 'concrete', R(p, FOOT), R(q, FOOT), R(q, RIM), R(p, RIM), CONCRETE_DARK);
    if (detail > 1) {
      // Rail along the rim.
      tube(out, 'steel', R(p, RIM + 1.1, -0.5), R(q, RIM + 1.1, -0.5), 0.06, STEEL, 3);
      tube(out, 'steel', R(p, RIM, -0.5), R(p, RIM + 1.1, -0.5), 0.05, STEEL, 3);
    }
  }
  if (detail < 1) return;
  // Pitch strips across the square.
  for (let i = -2; i <= 2; i++)
    quad4(
      out,
      'color',
      [MIDDLE[0] + i * 7 - 1.6, 0.12, -MIDDLE[1] + 11],
      [MIDDLE[0] + i * 7 + 1.6, 0.12, -MIDDLE[1] + 11],
      [MIDDLE[0] + i * 7 + 1.6, 0.12, -MIDDLE[1] - 11],
      [MIDDLE[0] + i * 7 - 1.6, 0.12, -MIDDLE[1] - 11],
      TRACK,
    );
}

/** A wedge of the stand between two directions and two radii with given lower and upper lines. */
function wedge(
  out,
  slot,
  d0,
  d1,
  r0,
  r1,
  low,
  high,
  color,
  { segments = 1, sides = true, top = color } = {},
) {
  for (let i = 0; i < segments; i++) {
    const a = lerp(d0, d1, i / segments);
    const b = lerp(d0, d1, (i + 1) / segments);
    const P = (d, r, y) => xyz(standPoint(d, r), y);
    quad4(
      out,
      slot,
      P(a, r1, high[1]),
      P(b, r1, high[1]),
      P(b, r0, high[0]),
      P(a, r0, high[0]),
      top,
    );
    quad4(out, slot, P(a, r0, low[0]), P(b, r0, low[0]), P(b, r1, low[1]), P(a, r1, low[1]), color);
    quad4(
      out,
      slot,
      P(a, r1, low[1]),
      P(b, r1, low[1]),
      P(b, r1, high[1]),
      P(a, r1, high[1]),
      color,
    );
    quad4(
      out,
      slot,
      P(b, r0, low[0]),
      P(a, r0, low[0]),
      P(a, r0, high[0]),
      P(b, r0, high[0]),
      color,
    );
    if (sides && i === 0)
      quad4(
        out,
        slot,
        P(a, r0, low[0]),
        P(a, r1, low[1]),
        P(a, r1, high[1]),
        P(a, r0, high[0]),
        color,
      );
    if (sides && i === segments - 1)
      quad4(
        out,
        slot,
        P(b, r1, low[1]),
        P(b, r0, low[0]),
        P(b, r0, high[0]),
        P(b, r1, high[1]),
        color,
      );
  }
}

const bayAngle = (i) => lerp(STAND_FROM, STAND_TO, i / BAYS);

function southStand(out, detail) {
  const seg = [1, 2, 3, 4][detail];
  const P = (d, r, y) => xyz(standPoint(d, r), y);
  // Plinth, dark interior and floors, as one ring sector over all bays.
  const total = detail > 0 ? seg * BAYS : BAYS;
  wedge(out, 'concrete', STAND_FROM, STAND_TO, 95, 117, [FOOT, FOOT], [RIM, RIM], CONCRETE, {
    segments: total,
  });
  wedge(
    out,
    'color',
    STAND_FROM + 0.8,
    STAND_TO - 0.8,
    97.5,
    107,
    [RIM - 0.1, RIM - 0.1],
    [20, 26.5],
    detail > 0 ? DARK : FRONT_FAR,
    { segments: total },
  );
  const floors =
    detail > 0
      ? [
          [12.2, 95, 114],
          [16.6, 93.4, 114],
          [21.6, 106.8, 114],
          [26, 106.8, 113],
        ]
      : [
          [12.2, 106.8, 114],
          [16.6, 106.8, 114],
        ];
  for (const [y, r0, r1] of floors)
    wedge(out, 'concrete', STAND_FROM, STAND_TO, r0, r1, [y - 0.5, y - 0.5], [y, y], CONCRETE, {
      segments: total,
    });
  if (detail > 1) {
    // Blue advertising bands on the two box balconies.
    for (const y of [12.2, 16.6]) {
      const r = y < 14 ? 94.92 : 93.32;
      for (let i = 0; i < total; i++) {
        const a = lerp(STAND_FROM, STAND_TO, i / total);
        const b = lerp(STAND_FROM, STAND_TO, (i + 1) / total);
        quad4(
          out,
          'color',
          P(b, r, y - 0.5),
          P(a, r, y - 0.5),
          P(a, r, y + 0.7),
          P(b, r, y + 0.7),
          BLUE,
        );
        quad4(
          out,
          'color',
          P(a, r + 0.06, y),
          P(b, r + 0.06, y),
          P(b, r + 0.06, y + 0.7),
          P(a, r + 0.06, y + 0.7),
          CONCRETE,
        );
      }
    }
  }
  // The raking upper deck in five bays with open slots between them.
  const front = 94.2;
  const back = 127.4;
  const [y0, y1] = [17.4, 40];
  const rake = (r) => lerp(y0, y1, (r - front) / (back - front));
  const gap = 1.05;
  for (let b = 0; b < BAYS; b++) {
    const d0 = bayAngle(b) + (b ? gap : 0.2);
    const d1 = bayAngle(b + 1) - (b < BAYS - 1 ? gap : 0.2);
    wedge(out, 'concrete', d0, d1, front, back, [y0 - 1.6, y1 - 2.4], [y0 - 0.4, y1 - 0.9], DECK, {
      segments: seg,
    });
    if (detail > 1) {
      // The stepped underside shows as bands from outside.
      const under = (r) => lerp(y0 - 1.6, y1 - 2.4, (r - front) / (back - front)) - 0.05;
      for (let k = 0; k < 9; k++) {
        const ra = lerp(110, 126, k / 9);
        for (let i = 0; i < seg; i++) {
          const a = lerp(d0, d1, i / seg);
          const e = lerp(d0, d1, (i + 1) / seg);
          quad4(
            out,
            'concrete',
            P(a, ra, under(ra)),
            P(e, ra, under(ra)),
            P(e, ra + 0.7, under(ra + 0.7)),
            P(a, ra + 0.7, under(ra + 0.7)),
            DECK_LINE,
          );
        }
      }
    }
    const steps = [1, 2, 7, 15][detail];
    const cols = detail > 1 ? 4 : 1;
    const mean = SEAT.map((v, i) => v * 0.76 + CONCRETE[i] * 0.1 + RISER[i] * 0.14);
    for (let c = 0; c < cols; c++) {
      const c0 = lerp(d0, d1, c / cols);
      const c1 = lerp(d0, d1, (c + 1) / cols);
      const strips =
        detail > 1
          ? [
              [c0, lerp(c0, c1, 0.88), false],
              [lerp(c0, c1, 0.88), c1, true],
            ]
          : Array.from({ length: seg }, (_, k) => [
              lerp(c0, c1, k / seg),
              lerp(c0, c1, (k + 1) / seg),
              false,
            ]);
      for (const [a, e, aisle] of strips)
        for (let j = 0; j < steps; j++) {
          const ra = lerp(front, back, j / steps);
          const rb = lerp(front, back, (j + 1) / steps);
          // A cross aisle halfway up divides the two tiers.
          const cross = detail > 1 && j === Math.floor(steps * 0.4);
          const lift = detail > 1 ? rake(rb) : rake(ra);
          const color =
            detail < 2
              ? mean
              : cross
                ? CONCRETE
                : aisle
                  ? CONCRETE
                  : (b + c) % 2
                    ? SEAT
                    : SEAT_DARK;
          const slot = aisle || cross ? 'concrete' : 'color';
          quad4(
            out,
            slot,
            P(a, rb, rake(rb)),
            P(e, rb, rake(rb)),
            P(e, ra, lift),
            P(a, ra, lift),
            color,
          );
          if (detail > 1)
            quad4(
              out,
              slot,
              P(e, ra, rake(ra) - 0.42),
              P(a, ra, rake(ra) - 0.42),
              P(a, ra, lift),
              P(e, ra, lift),
              aisle ? CONCRETE_DARK : RISER,
            );
          // The steps end in a cheek on both sides of the bay.
          const cheek = (d) => [P(d, ra, rake(ra) - 0.42), P(d, ra, lift), P(d, rb, rake(rb))];
          if (detail > 1 && c === 0 && !aisle)
            tri(out, 'concrete', ...cheek(a).reverse(), CONCRETE_DARK);
          if (detail > 1 && c === cols - 1 && aisle)
            tri(out, 'concrete', ...cheek(e), CONCRETE_DARK);
        }
    }
    // Side and back parapets close the steps.
    const w = 0.16;
    for (const [a, e] of [
      [d0 - w, d0],
      [d1, d1 + w],
    ])
      wedge(out, 'concrete', a, e, front, back, [y0 - 1.6, y1 - 2.4], [y0 + 1, y1 + 1], CONCRETE);
    wedge(
      out,
      'concrete',
      d0,
      d1,
      back,
      back + 0.5,
      [y1 - 3.4, y1 - 3.4],
      [y1 + 1, y1 + 1],
      CONCRETE,
      { segments: seg },
    );
    if (detail > 0) rakers(out, d0, d1, detail);
    if (detail > 1) facade(out, bayAngle(b), bayAngle(b + 1), detail);
  }
  // Pale stair cores behind the slots.
  for (let i = 1; i < BAYS; i++)
    wedge(
      out,
      'concrete',
      bayAngle(i) - 1.35,
      bayAngle(i) + 1.35,
      107.5,
      114.6,
      [RIM - 0.1, RIM - 0.1],
      [27.5, 28.5],
      STEEL,
    );
  if (detail < 2) return;
  for (const d of [bayAngle(0) - 2.6, bayAngle(1), bayAngle(4), bayAngle(5) + 2.6])
    stairTower(out, d, detail);
  // Main entrance in the middle of the plinth.
  const e = (STAND_FROM + STAND_TO) / 2;
  wedge(out, 'color', e - 2.2, e + 2.2, 116.9, 117.08, [0.4, 0.4], [4.4, 4.4], DARK);
  wedge(out, 'concrete', e - 3, e + 3, 117, 119.4, [4.6, 4.6], [5.1, 5.1], CONCRETE);
}

/** Slanting struts from the facade up to the back edge of the deck. */
function rakers(out, d0, d1, detail) {
  const P = (d, r, y) => xyz(standPoint(d, r), y);
  const n = detail > 1 ? 4 : 2;
  const size = detail > 1 ? 0.24 : 0.4;
  const pipe = (a, b, r = size) =>
    detail > 2
      ? tube(out, 'steel', a, b, r, STEEL, 5)
      : beam(out, 'steel', a, b, r * 1.8, r * 1.8, STEEL);
  for (let i = 0; i <= n; i++) {
    const d = lerp(d0 + 0.3, d1 - 0.3, i / n);
    pipe(P(d, 113.4, 20.5), P(d, 127, 37.2), size * 1.3);
    if (detail > 1 && i < n) {
      const m = lerp(d0 + 0.3, d1 - 0.3, (i + 0.5) / n);
      pipe(P(m, 113.4, 21.5), P(d, 126.8, 36.9));
      pipe(P(m, 113.4, 21.5), P(lerp(d0 + 0.3, d1 - 0.3, (i + 1) / n), 126.8, 36.9));
    }
  }
}

/** Columns, crossed braces and the balcony rails of the outer front. */
function facade(out, b0, b1, detail) {
  const P = (d, r, y) => xyz(standPoint(d, r), y);
  const n = 4;
  const r = 113.6;
  for (let i = 0; i <= n; i++) {
    const d = lerp(b0, b1, i / n);
    if (i < n || b1 > STAND_TO - 0.1)
      beam(out, 'steel', P(d, r, RIM - 0.1), P(d, r, 21.4), 0.55, 0.55, STEEL);
  }
  const [a, c] = [lerp(b0, b1, 0.375), lerp(b0, b1, 0.625)];
  for (const [lo, hi] of [
    [RIM, 14],
    [14, 21.2],
  ]) {
    beam(out, 'steel', P(a, r + 0.1, lo), P(c, r + 0.1, hi), 0.35, 0.35, STEEL);
    beam(out, 'steel', P(c, r + 0.3, lo), P(a, r + 0.3, hi), 0.35, 0.35, STEEL);
  }
  if (detail < 3) return;
  for (const y of [13.3, 17.7, 22.7])
    for (let i = 0; i < n; i++)
      tube(
        out,
        'steel',
        P(lerp(b0, b1, i / n), 113.9, y),
        P(lerp(b0, b1, (i + 1) / n), 113.9, y),
        0.07,
        STEEL,
        3,
      );
}

/** Open steel stair with landings, outside the facade. */
function stairTower(out, d, detail) {
  const [r0, r1] = [117.2, 121.6];
  const h = 1.5;
  const P = (o, r, y) => xyz(standPoint(d + o, r), y);
  for (const o of [-h, h])
    for (const r of [r0, r1]) beam(out, 'steel', P(o, r, FOOT), P(o, r, 22.4), 0.32, 0.32, STEEL);
  const floors = [4, 8.4, 12.8, 17.2, 21.6];
  for (const [i, y] of floors.entries()) {
    wedge(out, 'concrete', d - h, d + h, r1 - 1.4, r1, [y - 0.3, y - 0.3], [y, y], CONCRETE);
    wedge(
      out,
      'concrete',
      d - h,
      d + h,
      r0,
      r0 + 1.4,
      [y - 2.5, y - 2.5],
      [y - 2.2, y - 2.2],
      CONCRETE,
    );
    beam(
      out,
      'concrete',
      P(-h / 2, r1 - 1, y - 0.2),
      P(-h / 2, r0 + 1, y - 2.4),
      1.9,
      0.3,
      CONCRETE,
    );
    if (i)
      beam(
        out,
        'concrete',
        P(h / 2, r0 + 1, y - 2.4),
        P(h / 2, r1 - 1, y - 4.6),
        1.9,
        0.3,
        CONCRETE,
      );
    if (detail > 2) tube(out, 'steel', P(-h, r1, y + 1), P(h, r1, y + 1), 0.06, STEEL, 3);
  }
}

/** One membrane bay: high in the middle, held down at the two boom arcs beside the masts. */
function canopies(out, detail) {
  const nu = [2, 4, 8, 12][detail];
  const nv = [1, 2, 4, 6][detail];
  const P = (d, r, y) => xyz(standPoint(d, r), y);
  for (let b = 0; b < BAYS; b++) {
    const d0 = bayAngle(b) + 0.9;
    const d1 = bayAngle(b + 1) - 0.9;
    const profile = (u) => Math.min(1, Math.sin(Math.PI * u) ** 0.62);
    const crown = (v) => lerp(4.4, 8.6, v ** 0.8);
    const edge = (v) => lerp(42.4, 44.4, v);
    const radius = (u, v) => lerp(130.4, 102.5 - 3.2 * Math.sin(Math.PI * u), v);
    const at = (u, v, drop = 0) =>
      P(
        lerp(d0, d1, u),
        radius(u, v),
        edge(v) + crown(v) * profile(u) - 0.8 * Math.sin(Math.PI * v) - drop,
      );
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const [u0, u1, v0, v1] = [i / nu, (i + 1) / nu, j / nv, (j + 1) / nv];
        const [p, q, r, s] = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
        tri(out, 'cover', p, q, r, MEMBRANE);
        tri(out, 'cover', p, r, s, MEMBRANE);
        const [p2, q2, r2, s2] = [
          at(u0, v0, 0.15),
          at(u1, v0, 0.15),
          at(u1, v1, 0.15),
          at(u0, v1, 0.15),
        ];
        tri(out, 'cover', r2, q2, p2, MEMBRANE_SHADE);
        tri(out, 'cover', s2, r2, p2, MEMBRANE_SHADE);
        // The hem along the boom arcs closes the edge between the two skins.
        if (i === 0) quad4(out, 'cover', p, s, s2, p2, MEMBRANE);
        if (i === nu - 1) quad4(out, 'cover', r, q, q2, r2, MEMBRANE);
      }
    // The faceted lens that closes the front toward the field, and the lower one at the back.
    for (const v of [0, 1]) {
      const low = (u) =>
        P(
          lerp(d0, d1, u),
          radius(u, v) + (v ? 2.6 : -1.2),
          edge(v) - 0.7 + (v ? 0.4 : 0.9) * Math.sin(Math.PI * u),
        );
      for (let i = 0; i < nu; i++) {
        const [u0, u1] = [i / nu, (i + 1) / nu];
        const [a, c, e, f] = [low(u0), low(u1), at(u1, v), at(u0, v)];
        const color = detail > 1 && i % 2 ? MEMBRANE_SHADE : MEMBRANE;
        // Both faces share one diagonal, so that no back shows between them.
        const [o0, o1] = v ? [color, MEMBRANE_SHADE] : [MEMBRANE_SHADE, color];
        tri(out, 'cover', c, a, f, o0);
        tri(out, 'cover', c, f, e, o0);
        tri(out, 'cover', f, a, c, o1);
        tri(out, 'cover', e, f, c, o1);
        if (detail > 1) {
          tube(out, 'steel', f, e, 0.17, STEEL, detail > 2 ? 5 : 3);
          tube(out, 'steel', a, c, 0.17, STEEL, detail > 2 ? 5 : 3);
          if (v) tube(out, 'steel', i % 2 ? a : f, i % 2 ? e : c, 0.09, STEEL, 3);
        }
      }
    }
    if (detail < 2) continue;
    // Boom arcs along both sides of the bay.
    for (const u of [0, 1])
      for (const [lift, thick] of detail > 2
        ? [
            [0, 0.22],
            [1.9, 0.18],
          ]
        : [[1.2, 0.24]]) {
        const n = 6;
        const arc = (t) => {
          const p = at(u, t);
          return [p[0], p[1] + lift * Math.sin(Math.PI * t) + 0.1, p[2]];
        };
        for (let j = 0; j < n; j++)
          tube(out, 'steel', arc(j / n), arc((j + 1) / n), thick, STEEL, detail > 2 ? 5 : 3);
      }
  }
}

/** Six pairs of leaning poles between the bays, with their stays. */
function masts(out, detail) {
  const P = (d, r, y) => xyz(standPoint(d, r), y);
  for (let i = 0; i <= BAYS; i++) {
    const d = bayAngle(i);
    const spread = [1, 0.32];
    const foot = detail > 0 ? 7 : 26;
    for (const s of detail > 0 ? [-1, 1] : [0]) {
      const a = P(d + s * spread[0], 112.5, foot);
      const b = P(d + s * spread[1], 111, 65.4);
      if (detail > 1) tube(out, 'steel', a, b, 0.42, STEEL, detail > 2 ? 8 : 5);
      else beam(out, 'steel', a, b, detail ? 0.8 : 1.5, detail ? 0.8 : 1.5, STEEL);
    }
    if (detail < 2) continue;
    for (const s of [-1, 1]) {
      const inside = s < 0 ? i > 0 : i < BAYS;
      if (!inside) continue;
      tube(out, 'steel', P(d + s * 0.32, 111, 64.2), P(d + s * 6.2, 126, 47.2), 0.08, STEEL, 3);
      tube(out, 'steel', P(d + s * 0.32, 111, 64.2), P(d + s * 6.2, 101.6, 52), 0.08, STEEL, 3);
    }
    if (detail > 2) {
      tube(out, 'steel', P(d - 0.55, 111.6, 52), P(d + 0.55, 111.6, 52), 0.14, STEEL, 4);
      tube(out, 'steel', P(d - 0.75, 112, 40), P(d + 0.75, 112, 40), 0.14, STEEL, 4);
    }
  }
}

/** The four floodlight masts: a lattice of two tubes under a leaning lamp field. */
function floodlights(out, detail) {
  for (const [deg, far] of [
    [30, 116],
    [150, 121],
    [210, 122],
    [330, 118],
  ]) {
    const c = [STAND[0] + Math.cos(rad(deg)) * far, STAND[1] + Math.sin(rad(deg)) * far];
    const into = [STAND[0] - c[0], STAND[1] - c[1]].map((v) => v / far);
    const side = [-into[1], into[0]];
    const Q = (s, f, y) =>
      xyz([c[0] + side[0] * s + into[0] * f, c[1] + side[1] * s + into[1] * f], y);
    if (detail > 1)
      for (const s of [-1.6, 1.6])
        tube(out, 'steel', Q(s, 0, FOOT), Q(s, 0, 56), 0.5, STEEL, detail > 2 ? 8 : 5);
    else beam(out, 'steel', Q(0, 0, FOOT), Q(0, 0, 56), 1.6, 1.6, STEEL);
    if (detail > 1) {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const [a, b] = [8 + i * 5, 8 + (i + 1) * 5];
        const s = i % 2 ? 1.6 : -1.6;
        tube(out, 'steel', Q(s, 0, a), Q(-s, 0, b), 0.12, STEEL, 3);
        tube(out, 'steel', Q(-1.6, 0, a), Q(1.6, 0, a), 0.12, STEEL, 3);
      }
      for (const s of [-1, 1])
        tube(out, 'steel', Q(s * 1.6, 0, 48), Q(s * 6.4, 0.4, 55.6), 0.2, STEEL, 4);
    }
    // The lamp field leans over the ground; both sides are drawn.
    const [w, h0, h1] = [7, 55, 64.4];
    const F = (s, y, d = 0) => Q(s, 0.6 + (y - h0) * 0.36 + d, y);
    const plate = [F(w, h0), F(-w, h0), F(-w, h1), F(w, h1)];
    if (detail < 2) {
      quad4(out, 'steel', ...plate, LAMP);
      quad4(out, 'steel', plate[3], plate[2], plate[1], plate[0], CONCRETE_DARK);
      continue;
    }
    for (const y of [55, 58.1, 61.2, 64.3])
      beam(out, 'steel', F(-w, y), F(w, y), 0.35, 0.35, STEEL);
    for (const s of [-w, 0, w]) beam(out, 'steel', F(s, h0), F(s, h1), 0.35, 0.35, STEEL);
    const lamps = detail > 2 ? 9 : 5;
    for (const y of [56.55, 59.65, 62.75])
      for (let i = 0; i < lamps; i++) {
        const s = lerp(-w + 0.9, w - 0.9, i / (lamps - 1));
        const k = detail > 2 ? 0.55 : 0.95;
        const f = [
          F(s + k, y - 0.8, 0.2),
          F(s - k, y - 0.8, 0.2),
          F(s - k, y + 0.8, 0.2),
          F(s + k, y + 0.8, 0.2),
        ];
        quad4(out, 'steel', ...f, LAMP);
        quad4(out, 'steel', f[3], f[2], f[1], f[0], DARK);
      }
  }
}

/** Media block and score screens on the open rim, and the small tents in the northwest. */
function rimBuildings(out, detail) {
  const north = -(reach(RIM_LINE, rad(90), false) + MIDDLE[1]);
  abox(out, 'color', [-32, RIM - 0.1, north + 1.2], [0, RIM + 4.6, north + 7.6], DARK, {
    bottom: false,
  });
  abox(out, 'concrete', [-33.4, RIM + 4.6, north + 0.6], [1.4, RIM + 5.7, north + 9.2], STEEL);
  if (detail > 1)
    abox(out, 'color', [-31, RIM + 2.6, north + 7.5], [-1, RIM + 4.2, north + 7.8], BLUE);
  if (detail > 0)
    for (const deg of [34, 214]) {
      const a = rad(deg);
      const p = [STAND[0] + Math.cos(a) * 115, STAND[1] + Math.sin(a) * 115];
      const into = [-Math.cos(a), -Math.sin(a)];
      const side = [-into[1], into[0]];
      const Q = (s, f, y) =>
        xyz([p[0] + side[0] * s + into[0] * f, p[1] + side[1] * s + into[1] * f], y);
      // A closed box: the lit face toward the field, plain faces elsewhere.
      const box = [Q(-4.5, 0, 0), Q(4.5, 0, 0), Q(4.5, -0.6, 0), Q(-4.5, -0.6, 0)];
      const lift = ([x, , z], y) => [x, y, z];
      box.forEach((from, k) => {
        const to = box[(k + 1) % 4];
        quad4(
          out,
          'color',
          lift(from, 11),
          lift(to, 11),
          lift(to, 17),
          lift(from, 17),
          k ? CONCRETE_DARK : SCREEN,
        );
      });
      quad4(out, 'color', ...box.map((c) => lift(c, 17)), CONCRETE_DARK);
      quad4(out, 'color', ...box.map((c) => lift(c, 11)).reverse(), CONCRETE_DARK);
      for (const s of [-3, 3])
        beam(out, 'steel', Q(s, -0.3, RIM - 0.2), Q(s, -0.3, 11.1), 0.4, 0.4, STEEL);
    }
  if (detail < 1) return;
  const tents = 7;
  for (let i = 0; i < tents; i++) {
    const a = rad(126 + i * 9.4);
    const r = reach(RIM_LINE, a, false) - 5.2;
    const c = ringPoint(a, r);
    const u = [Math.cos(a), Math.sin(a)];
    const Q = (s, f, y) => xyz([c[0] - u[1] * s + u[0] * f, c[1] + u[0] * s + u[1] * f], y);
    const top = Q(0, 0, RIM + 9);
    const rim = [
      Q(7.8, -5.6, RIM + 4.2),
      Q(-7.8, -5.6, RIM + 4.2),
      Q(-7.8, 4.9, RIM + 4.2),
      Q(7.8, 4.9, RIM + 4.2),
    ];
    for (let k = 0; k < 4; k++) {
      const [p, q] = [rim[k], rim[(k + 1) % 4]];
      const m = mix(mix(p, q, 0.5), top, 0.45);
      m[1] -= 1;
      const under = (v) => [v[0], v[1] - 0.12, v[2]];
      for (const [x, y, z] of [
        [p, q, m],
        [q, top, m],
        [top, p, m],
      ]) {
        tri(out, 'cover', x, y, z, MEMBRANE);
        tri(out, 'cover', under(z), under(y), under(x), MEMBRANE_SHADE);
      }
      // The hem closes the edge between the two skins.
      quad4(out, 'cover', under(p), under(q), q, p, MEMBRANE);
      if (detail > 1) tube(out, 'steel', [p[0], RIM - 0.1, p[2]], p, 0.12, STEEL, 4);
    }
    if (detail > 1) tube(out, 'steel', Q(0, 0, RIM - 0.1), Q(0, 0, RIM + 9.6), 0.16, STEEL, 5);
  }
}

function build(out, detail) {
  bowl(out, detail);
  southStand(out, detail);
  canopies(out, detail);
  masts(out, detail);
  floodlights(out, detail);
  rimBuildings(out, detail);
}

export const buildCloseup = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
