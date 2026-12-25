import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { coveredOpening, outerBowl } from './plan.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.86 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.83, metallic: 0.12 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.73, metallic: 0.2 },
  color: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.77 },
};
const mint = rgb('86c3b8');
const mintLight = rgb('93cec2');
const cream = rgb('cfc3a0');
const gray = rgb('a9a79d');
const dark = rgb('4d5654');
const seatBack = rgb('6f8d88');
// Frame and dark bays together, as they look from afar.
const distant = rgb('647772');
const strut = rgb('a7aba8');
const white = rgb('d9d9d2');
const lampBack = rgb('8f9696');
const lamp = rgb('f3f0dc');
const red = rgb('a8493f');
const redLight = rgb('b04f44');
const underside = rgb('6b6a64');
const edgeBoard = rgb('c79d80');
const eaveBoard = rgb('4f5654');
const navy = rgb('3c5478');
const band = rgb('c9b03e');
const green = rgb('547745');
const fair = rgb('63844f');
const surroundingTurf = rgb('708758');
const line = rgb('e2e3c6');
const seats = {
  red: rgb('a8504a'),
  green: rgb('3f8f70'),
  gold: rgb('c7a44c'),
  blue: rgb('4f76a8'),
};
const tau = Math.PI * 2;

function ray(outline, angle) {
  const x = Math.cos(angle),
    z = Math.sin(angle);
  let radius = Infinity;
  for (const [i, [a, b]] of outline.entries()) {
    const [p, q] = outline[(i + 1) % outline.length];
    const u = p - a,
      v = q - b;
    const det = x * v - z * u;
    if (Math.abs(det) < 1e-10) continue;
    const t = (a * v - b * u) / det;
    const s = (a * z - b * x) / det;
    if (s >= -0.000001 && s <= 1.000001 && t > 0) radius = Math.min(radius, t);
  }
  return radius;
}
function section(angle, height, blend) {
  const outer = ray(outerBowl, angle);
  const inner = ray(coveredOpening, angle);
  const radius = outer * blend + inner * (1 - blend);
  return [radius * Math.cos(angle), height, radius * Math.sin(angle)];
}

/** A strip of the bowl between two angles, given as [height, blend] at both edges. */
function surface(out, material, begin, end, first, second, tint) {
  const [a, z] = first;
  const [b, w] = second;
  const points = [
    section(begin, a, z),
    section(end, a, z),
    section(end, b, w),
    section(begin, b, w),
  ];
  face(out, material, points, tint);
}
function face(out, material, points, tint) {
  const u = points[1].map((n, i) => n - points[0][i]);
  const v = points[3].map((n, i) => n - points[0][i]);
  const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  quad(out, material, points, normal, tint);
}
/** An upright strip that looks away from the field, or towards it. */
function upright(out, material, a, b, blend, bottom, top, tint, inward = false) {
  const [p, q] = inward ? [a, b] : [b, a];
  surface(out, material, p, q, [bottom, blend], [top, blend], tint);
}

/**
 * The folds of the roof in one quarter, in degrees from the axis across the field:
 * [at the inner edge, at the outer edge, is it a ridge]. Read from photograph and map.
 */
const quarter = [
  [0, 0, true],
  [22.3, 16.5, false],
  [36, 31, true],
  [49, 45, false],
  [60, 59, true],
  [72.7, 73, false],
  [81.6, 82, true],
  [90, 90, false],
];
const mirror = (list, axis) =>
  list
    .slice(0, -1)
    .reverse()
    .map(([a, b, ridge]) => [axis - a, axis - b, ridge]);
const half = [...quarter, ...mirror(quarter, 180)];
const folds = [...half, ...mirror(half, 360).slice(0, -1)].map(([inner, outer, ridge]) => {
  const across = inner % 180 === 0;
  return {
    ridge,
    inner: (inner * tau) / 360,
    outer: (outer * tau) / 360,
    innerTop: ridge ? (across ? 32.6 : 30.8) : 28.2,
    outerTop: ridge ? 31.8 : 27.8,
  };
});
/** Folded plates: straight valleys and ridges between a board at the field and a dark eave. */
function canopy(out, tier) {
  for (const [i, a] of folds.entries()) {
    const b = folds[(i + 1) % folds.length];
    const at = (fold, outer, drop) =>
      section(
        outer ? fold.outer : fold.inner,
        (outer ? fold.outerTop : fold.innerTop) - drop,
        outer ? 0.995 : 0,
      );
    const strip = (slot, p, q, r, s, tint) => face(out, slot, [p, q, r, s], tint);
    const tone = a.ridge ? red : redLight;
    strip('roof', at(b, false, 0), at(b, true, 0), at(a, true, 0), at(a, false, 0), tone);
    strip(
      'steel',
      at(a, false, 1.9),
      at(b, false, 1.9),
      at(b, false, 0),
      at(a, false, 0),
      edgeBoard,
    );
    strip('steel', at(b, true, 0.9), at(a, true, 0.9), at(a, true, 0), at(b, true, 0), eaveBoard);
    strip(
      'steel',
      at(a, false, 1.9),
      at(a, true, 0.9),
      at(b, true, 0.9),
      at(b, false, 1.9),
      underside,
    );
  }
}

const portals = 36;
const portalAngle = (i) => (tau * i) / portals;
/** Point beside a radius: `side` meters along the bowl at the given height and blend. */
function beside(angle, side, height, blend) {
  const [x, y, z] = section(angle, height, blend);
  return [x - Math.sin(angle) * side, y, z + Math.cos(angle) * side];
}
/** The painted concrete frame: upright legs, bent outwards under the stand, with a head beam. */
function frame(out, tier) {
  const sides = [32, 36, 72][tier];
  for (let i = 0; i < sides; i++) {
    // The far level shares its corners with the stands inside.
    const start = tier ? i : i - 0.5;
    const a = (tau * start) / sides,
      b = (tau * (start + 1)) / sides;
    const bay = Math.floor((i * portals) / sides);
    upright(out, 'concrete', a, b, tier ? 0.8 : 0.875, -2, tier ? 14.3 : 19.4, tier ? dark : distant);
    if (tier) upright(out, 'concrete', a, b, 0.8, 14.3, 19.4, bay % 5 === 1 ? cream : dark);
    // The sloping underside and the back of the upper stand.
    surface(out, 'concrete', b, a, [19.4, tier ? 0.8 : 0.875], [21.6, 0.9], gray);
    upright(out, 'concrete', a, b, 0.9, 21.6, 23.9, tier ? seatBack : mint);
    if (tier) {
      const back = tier === 2 ? 23.35 : 23;
      upright(out, 'concrete', a, b, 0.895, back, 23.9, seatBack, true);
      surface(out, 'deck', a, b, [23.9, 0.895], [23.9, 0.9], seatBack);
      surface(out, 'deck', a, b, [back, 0.86], [back, 0.895], gray);
    }
    for (const [low, high] of tier ? [[19.4, 20.9], [13.9, 14.8], [6.6, 7.5]] : []) {
      upright(out, 'concrete', a, b, 0.875, low, high, mint);
      if (tier) {
        surface(out, 'deck', b, a, [high, 0.875], [high, 0.8], gray);
        surface(out, 'deck', a, b, [low, 0.875], [low, 0.8], gray);
      }
    }
  }
  for (let i = 0; i < portals; i++) {
    const angle = portalAngle(i);
    for (const side of [-3.1, 3.1]) {
      const foot = beside(angle, side, -2, 0.88);
      const knee = beside(angle, side, 19.8, 0.88);
      const head = beside(angle, side, 24.4, 0.965);
      if (tier === 2) beamPath(out, 'concrete', [foot, knee, head], 0.95, 1.3, mintLight);
      else if (tier) {
        // From afar each leg is one strip that faces outwards.
        const strip = ([a, h, c], reach) => {
          const dx = -Math.sin(angle) * reach,
            dz = Math.cos(angle) * reach;
          return [a + dx, h, c + dz];
        };
        for (const [p, q] of [
          [foot, knee],
          [knee, head],
        ])
          face(
            out,
            'concrete',
            [strip(p, 0.6), strip(p, -0.6), strip(q, -0.6), strip(q, 0.6)],
            mintLight,
          );
      }
      if (tier === 2)
        for (const [along, blend] of [
          [-3.2, 0.93],
          [3.2, 0.93],
          [0, 0.72],
        ]) {
          const foot = beside(angle, side, 25.1, 0.955);
          const reach = beside(angle, side + along, 0, blend);
          beam(out, 'steel', foot, [reach[0], roofHeight(reach) - 0.5, reach[2]], 0.28, 0.28, strut);
        }
    }
    if (tier) {
      const head = [-4.2, 4.2].map((side) => beside(angle, side, 24.75, 0.965));
      beam(out, 'concrete', head[0], head[1], 1.2, 1.1, mintLight);
    }
    if (tier === 2) {
      // One plain column stands between two portals, under the ring beam.
      const middle = angle + tau / portals / 2;
      beam(out, 'concrete', section(middle, -2, 0.885), section(middle, 19.5, 0.885), 0.9, 0.9, mint);
    }
  }
}
/** Height of the folded roof over a point of the plan. */
function roofHeight([x, , z]) {
  const angle = Math.atan2(z, x);
  const inner = Math.hypot(...pick(section(angle, 0, 0)));
  const outer = Math.hypot(...pick(section(angle, 0, 0.995)));
  const t = Math.min(1, Math.max(0, (Math.hypot(x, z) - inner) / (outer - inner)));
  const line = folds.map((fold) => {
    let a = fold.inner + (fold.outer - fold.inner) * t;
    a = Math.atan2(Math.sin(a - angle), Math.cos(a - angle));
    return [a, fold.innerTop + (fold.outerTop - fold.innerTop) * t];
  });
  const before = line.filter(([a]) => a <= 0).sort((p, q) => q[0] - p[0])[0];
  const after = line.filter(([a]) => a > 0).sort((p, q) => p[0] - q[0])[0];
  const share = -before[0] / (after[0] - before[0]);
  return before[1] + (after[1] - before[1]) * share;
}
const pick = ([x, , z]) => [x, z];

function infield(out) {
  for (let i = 0; i < outerBowl.length; i++) {
    const [x, z] = outerBowl[i];
    const [u, v] = outerBowl[(i + 1) % outerBowl.length];
    const points = [
      [0, 0.07, 0],
      [x * 0.72, 0.07, z * 0.72],
      [u * 0.72, 0.07, v * 0.72],
    ];
    out.addTriangle(
      'color',
      'palette:#ffffff',
      points,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      surroundingTurf,
    );
  }
}
/** Seat colors run in blocks from the middle of each long side, mirrored about both axes. */
const blocks = ['red', 'green', 'gold', 'blue', 'green', 'gold', 'blue', 'green', 'red'];
function seatColor(angle, shift) {
  const block = Math.floor((angle / tau) * 32 + 0.5 + shift) % 16;
  return seats[blocks[Math.min(block, 16 - block)]];
}
const shade = (tint) => tint.map((n) => n * 0.72);
function terracing(out, a, b, tier) {
  const rows = [1, 1, 6][tier];
  const middle = (a + b) / 2;
  // [front height, back height, front blend, back blend, wall below the front, its color, shift]
  const near = [
    [2.4, 8.2, -0.04, 0.22, 0, navy, 0],
    [10.4, 15, 0.16, 0.42, 8.5, band, 1],
    [17.4, 23, 0.42, 0.86, 15.3, band, 2],
  ];
  // From afar the three stands and their boards are one closed sheet.
  const far = [
    [0.1, 8.5, -0.04, 0.16, 0.1, navy, 0],
    [10.4, 15.3, 0.16, 0.42, 8.5, band, 1],
    [17.4, 23.9, 0.42, 0.9, 15.3, band, 2],
  ];
  for (const [low, high, front, back, foot, board, shift] of tier ? near : far) {
    const seat = seatColor(middle, shift);
    if (tier || foot > 1) upright(out, 'color', a, b, front, foot, low + (tier ? 0.9 : 0), board, true);
    if (tier === 2) {
      surface(out, 'color', a, b, [low + 0.9, front], [low + 0.9, front + 0.004], board);
      upright(out, 'color', a, b, front + 0.004, low, low + 0.9, board);
    }
    if (foot && tier) surface(out, 'deck', b, a, [foot, front], [foot, Math.min(back, 0.8)], gray);
    for (let row = 0; row < rows; row++) {
      const p = row / rows,
        q = (row + 1) / rows;
      const y = low + (high - low) * p,
        y2 = low + (high - low) * q;
      const z = front + (back - front) * p,
        z2 = front + (back - front) * q;
      if (tier < 2) surface(out, 'color', a, b, [y, z], [y2, z2], seat);
      else {
        surface(out, 'color', a, b, [y + 0.35, z], [y + 0.35, z2], seat);
        surface(out, 'color', a, b, [y + 0.35, z2], [y2 + 0.35, z2], shade(seat));
      }
    }
  }
}
/** Four frames of two curved legs through the roof, tied like a ladder, with a wide lamp panel. */
function lights(out, tier) {
  const legs = [45.4, 55.7];
  const profile = [
    [103, 20.5],
    [97.2, 26],
    [94.4, 31],
    [91.3, 36.5],
    [89.2, 42.4],
  ];
  for (const turn of [0, 1, 2, 3]) {
    const quadrant = ([degrees, radius, y]) => {
      const a = ((turn % 2 ? 180 - degrees : degrees) * tau) / 360 + (turn > 1 ? Math.PI : 0);
      return [Math.cos(a) * radius, y, Math.sin(a) * radius];
    };
    const leg = (degrees, list) => list.map(([r, y]) => quadrant([degrees, r, y]));
    for (const degrees of legs)
      if (tier) beamPath(out, 'steel', leg(degrees, profile), 1.45, 1.45, white);
      else beam(out, 'steel', ...leg(degrees, [profile[1], profile[4]]), 1.6, 1.6, white);
    if (tier)
      for (const [r, y] of [
        [98.9, 24.4],
        [94.1, 31.6],
        [91.1, 37],
      ])
        beam(out, 'steel', quadrant([legs[0], r, y]), quadrant([legs[1], r, y]), 0.55, 0.55, white);
    // The panel hangs before the legs and looks down to the field.
    const ends = [quadrant([43, 86.4, 0]), quadrant([59.2, 88.6, 0])];
    const middle = ends[0].map((n, i) => (n + ends[1][i]) / 2);
    const length = Math.hypot(middle[0], middle[2]);
    const inward = [-middle[0] / length, 0, -middle[2] / length];
    const at = (u, y, depth) =>
      ends[0].map((n, i) =>
        i === 1 ? y : n + (ends[1][i] - n) * u + inward[i] * (depth + (y - 42.3) * 0.18),
      );
    const low = 42.3,
      high = 46.1;
    const slab = (u0, u1, y0, y1, d0, d1, tint, slot, full) => {
      const points = (depth) => [
        at(u0, y0, depth),
        at(u1, y0, depth),
        at(u1, y1, depth),
        at(u0, y1, depth),
      ];
      const front = points(d1),
        rear = points(d0);
      const wind = (list) => (front[0][0] * front[1][2] - front[0][2] * front[1][0] > 0 ? list : [...list].reverse());
      face(out, slot, wind(front), tint);
      if (!full) return;
      face(out, slot, wind(rear).toReversed(), tint);
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4;
        face(out, slot, wind([front[n], front[k], rear[k], rear[n]]), tint);
      }
    };
    slab(0, 1, low, high, 0, 0.5, lampBack, 'steel', true);
    if (tier === 2) {
      const columns = 16;
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < columns; i++)
          slab(
            (i + 0.14) / columns,
            (i + 0.86) / columns,
            low + 0.95 * row + 0.14,
            low + 0.95 * row + 0.8,
            0,
            0.56,
            lamp,
            'color',
          );
    } else slab(0.02, 0.98, low + 0.3, high - 0.3, 0, 0.58, lamp, 'color');
  }
}
function playingField(out, tier) {
  const side = 37.2;
  const n = [2, 8, 12][tier];
  for (let i = 0; i < n; i++) {
    const z = -57 + (114 * i) / n;
    box(out, 'color', [-side, 0.05, z], [side, 0.16, z + 114 / n], i % 2 ? fair : green);
  }
  if (!tier) return;
  for (const x of [-34.0, 34.0])
    box(out, 'color', [x - 0.09, 0.159, -52.5], [x + 0.09, 0.171, 52.5], line);
  for (const z of [-52.5, 0, 52.5])
    box(out, 'color', [-34, 0.159, z - 0.09], [34, 0.171, z + 0.09], line);
  if (tier) {
    for (const z of [-1, 1]) {
      const baseline = 52.5 * z;
      const front = 36.0 * z;
      for (const x of [-20.16, 20.16])
        box(
          out,
          'color',
          [x - 0.09, 0.159, Math.min(front, baseline)],
          [x + 0.09, 0.171, Math.max(front, baseline)],
          line,
        );
      box(out, 'color', [-20.16, 0.159, front - 0.09], [20.16, 0.171, front + 0.09], line);
    }
    for (let i = 0; i < 32; i++) {
      const a = (tau * i) / 32,
        b = (tau * (i + 1)) / 32;
      const p = (angle, r) => [Math.cos(angle) * r, 0.173, Math.sin(angle) * r];
      quad(out, 'color', [p(a, 9.04), p(b, 9.04), p(b, 9.2), p(a, 9.2)], [0, 1, 0], line);
    }
  }
}
function build(out, tier) {
  infield(out);
  playingField(out, tier);
  frame(out, tier);
  const count = [32, 32, 64][tier];
  for (let i = 0; i < count; i++)
    terracing(out, (tau * (i - 0.5 * (count / 32))) / count, (tau * (i + 1 - 0.5 * (count / 32))) / count, tier);
  canopy(out, tier);
  lights(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000, bowl: true });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000, bowl: true });
export const buildStreet = outward((out) => build(out, 2), { bowl: true });
export const buildCloseup = buildStreet;
