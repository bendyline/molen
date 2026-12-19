import { createRequire } from 'node:module';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { default: earcut } = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
)('earcut');

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  seats: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  carving: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.83 },
  slabs: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  ground: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.86 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
};
const color = Object.fromEntries(
  Object.entries({
    masonry: 'b59a75',
    seats: 'a4a199',
    carving: 'c9c1ae',
    slabs: 'a9a393',
    ground: '8d8474',
    rim: 'b2a18b',
    risers: '95938a',
    stageBack: 'ac8e6a',
    timber: '886443',
    iron: '4f5143',
  }).map(([key, value]) => [key, rgb(value)]),
);

const {
  caveaCenter: [centreU, centreV],
  fieldAngle,
  perimeter,
  terrainDatum,
} = site;
const sin = Math.sin(fieldAngle),
  cos = Math.cos(fieldAngle);
const turn = ([u, y, v]) => [u * sin + v * cos, y, v * sin - u * cos];
const up = [0, 1, 0];
const floor = -0.7;
const stageFloor = 2.15;
const half = Math.PI / 2;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (base, factor) => base.map((value) => Math.min(1, value * factor));
const cross2 = ([a, b], [c, d]) => a * d - b * c;

function face(out, slot, points, c, n) {
  const desired = n ? turn(n) : undefined;
  const vertices = points.map(turn);
  const normal = normalFor(...vertices);
  if (Math.hypot(...normal) < 0.8) return;
  if (desired && normal.reduce((sum, v, i) => sum + v * desired[i], 0) < 0) vertices.reverse();
  out.addTriangle(slot, '', vertices, normalFor(...vertices), null, c);
}
function quad(out, slot, a, b, c, d, paint, normal) {
  face(out, slot, [a, b, c], paint, normal);
  face(out, slot, [a, c, d], paint, normal);
}
function cap(out, slot, ring, height, paint) {
  const triangles = earcut(ring.flat(), null, 2);
  for (let i = 0; i < triangles.length; i += 3) {
    const p = triangles.slice(i, i + 3).map((id) => {
      const [u, v] = ring[id];
      return [u, height(u, v), v];
    });
    face(out, slot, p, paint, up);
  }
}
function box(out, slot, [a, y, c], [b, h, d], paint) {
  quad(out, slot, [a, y, c], [b, y, c], [b, h, c], [a, h, c], paint, [0, 0, -1]);
  quad(out, slot, [a, y, d], [b, y, d], [b, h, d], [a, h, d], paint, [0, 0, 1]);
  quad(out, slot, [a, y, c], [a, y, d], [a, h, d], [a, h, c], paint, [-1, 0, 0]);
  quad(out, slot, [b, y, c], [b, y, d], [b, h, d], [b, h, c], paint, [1, 0, 0]);
  quad(out, slot, [a, h, c], [b, h, c], [b, h, d], [a, h, d], paint, up);
}
const polar = (angle, radius, y) => [
  centreU + Math.cos(angle) * radius,
  y,
  centreV + Math.sin(angle) * radius,
];
const rimHeight = (angle) => 15.55 - 4.15 * (1 - Math.cos(angle)) + 0.35 * Math.sin(angle);
const scallop = (angle) => 1 + 0.026 * Math.cos(angle * 2) - 0.035 * Math.sin(angle);
const ring = (theta, r, y) => polar(theta, r * scallop(theta), y);

const outside = perimeter.map(({ local }) => local);
const edges = perimeter.map((a, i) => {
  const b = perimeter[(i + 1) % perimeter.length];
  return { a, b, delta: b.local.map((v, axis) => v - a.local[axis]) };
});
function edgeAt(angle) {
  const ray = [Math.cos(angle), Math.sin(angle)];
  for (const { a, b, delta } of edges) {
    const relative = [a.local[0] - centreU, a.local[1] - centreV];
    const denominator = cross2(ray, delta);
    if (Math.abs(denominator) < 1e-9) continue;
    const r = cross2(relative, delta) / denominator;
    const t = cross2(relative, ray) / denominator;
    if (r > 0 && t >= 0 && t <= 1) return { r, y: mix(a.elevation, b.elevation, t) - terrainDatum };
  }
  throw Error('Missing native theatre perimeter at ' + angle);
}

function rimWall(out, from, to, tier) {
  const a = edgeAt(from),
    b = edgeAt(to);
  const innerA = ring(from, 42.2, rimHeight(from));
  const innerB = ring(to, 42.2, rimHeight(to));
  const radiusA = Math.max(Math.hypot(innerA[0] - centreU, innerA[2] - centreV) + 0.06, a.r - 0.1);
  const radiusB = Math.max(Math.hypot(innerB[0] - centreU, innerB[2] - centreV) + 0.06, b.r - 0.1);
  const topA = polar(from, radiusA, rimHeight(from) - 0.33);
  const topB = polar(to, radiusB, rimHeight(to) - 0.33);
  const tintStone = tint(color.rim, 0.95 + 0.09 * Math.cos(from * 9 + 0.3));
  quad(out, 'seats', innerA, innerB, topB, topA, tintStone, up);
  quad(
    out,
    'masonry',
    topA,
    topB,
    polar(to, b.r, b.y - 0.1),
    polar(from, a.r, a.y - 0.1),
    color.rim,
    [Math.cos(from), 0, Math.sin(from)],
  );
  if (tier > 0 && Math.cos(from * 14) > -0.6) {
    const top = Math.max(topA[1], topB[1]) + 0.6;
    quad(
      out,
      'masonry',
      topA,
      topB,
      polar(to, radiusB, top),
      polar(from, radiusA, top),
      color.rim,
      [-Math.cos(from), 0, -Math.sin(from)],
    );
  }
}

const lower = [
  [17.7, -0.7],
  [23.3, 2.55],
];
const upper = [
  [25.0, 2.65],
  [40.25, 13.95],
];
const upperPath = [
  [40.25, 13.95],
  [42.2, 15.55],
];
const radialStairs = [-1.36, -0.98, -0.61, -0.23, 0.25, 0.66, 1.05, 1.41];
const sections = [
  { samples: 11, lowerSteps: 2, upperSteps: 5 },
  { samples: 22, lowerSteps: 5, upperSteps: 10 },
  { samples: 32, lowerSteps: 10, upperSteps: 24 },
  { samples: 53, lowerSteps: 14, upperSteps: 31 },
];
function adjusted(y, angle) {
  const t = Math.max(0, (y - floor) / (rimHeight(0) - floor));
  return y + t * (rimHeight(angle) - rimHeight(0));
}
function seating(out, tier) {
  const { samples, lowerSteps, upperSteps } = sections[tier];
  const angularGrid = Array.from({ length: samples + 1 }, (_, i) => mix(-half, half, i / samples));
  if (tier > 1) for (const angle of radialStairs) angularGrid.push(angle - 0.016, angle + 0.016);
  angularGrid.sort((a, b) => a - b);
  for (let i = 1; i < angularGrid.length; i++) {
    const a = angularGrid[i - 1],
      b = angularGrid[i],
      mid = (a + b) / 2;
    const stair = tier > 1 && radialStairs.some((value) => Math.abs(value - mid) < 0.0159);
    const surface = stair ? 'slabs' : 'seats';
    const wedge = (r, t, y, k, slot, paint, normal) =>
      quad(
        out,
        slot,
        ring(a, r, adjusted(y, a)),
        ring(b, r, adjusted(y, b)),
        ring(b, t, adjusted(k, b)),
        ring(a, t, adjusted(k, a)),
        paint,
        normal,
      );
    for (const [run, rowCount] of [
      [lower, lowerSteps],
      [upper, upperSteps],
    ]) {
      const [[start, bottom], [end, top]] = run;
      for (let j = 0; j < rowCount; j++) {
        const next = j + 1,
          f = j / rowCount,
          g = next / rowCount;
        const r = mix(start, end, f),
          t = mix(start, end, g);
        const low = mix(bottom, top, f),
          high = mix(bottom, top, g) - (stair ? 0.23 : 0);
        const paint = stair
          ? color.slabs
          : tint(color.seats, 0.93 + 0.14 * Math.sin(2.76 * j + 1.4 * i));
        wedge(r, r, low, high, surface, color.risers, [-Math.cos(mid), 0, -Math.sin(mid)]);
        wedge(r, t, high, high, surface, paint, up);
      }
    }
    wedge(lower[1][0], upper[0][0], lower[1][1], upper[0][1], 'slabs', color.slabs, up);
    wedge(
      upperPath[0][0],
      upperPath[1][0],
      upperPath[0][1],
      upperPath[1][1],
      'slabs',
      color.slabs,
      up,
    );
    rimWall(out, a, b, tier);
  }
  const orchestra = [
    [centreU - 2.4, centreV - 17.7],
    ...angularGrid.map((t) => {
      const [u, , v] = ring(t, 17.7, floor);
      return [u, v];
    }),
    [centreU - 2.4, centreV + 16.78],
  ];
  cap(out, 'ground', orchestra, () => floor, color.ground);
  if (tier > 1) {
    for (let i = 0; i < 32; i++) {
      const a = mix(-half, half, i / 32),
        b = mix(-half, half, (i + 1) / 32);
      const p = (t, y) => turn(ring(t, 40.4, adjusted(14.15, t) + y));
      beam(out, 'timber', p(a, 0.8), p(b, 0.8), 0.095, 0.1, color.timber);
      beam(out, 'timber', p(a, 0), p(a, 0.81), 0.11, 0.11, color.timber);
      if (tier === 3) {
        beam(out, 'timber', p(a, 0.07), p(b, 0.76), 0.064, 0.066, color.timber);
        beam(out, 'timber', p(a, 0.76), p(b, 0.07), 0.064, 0.066, color.timber);
      }
    }
  }
}

/** Stone wall with a real arch void and a radial stone order on its lit lip. */
function arch(
  out,
  u,
  depth,
  v,
  width,
  halfOpening,
  base,
  spring,
  top,
  slices,
  decorated,
  paint = color.stageBack,
) {
  const l = v - width / 2,
    r = v + width / 2,
    innerL = v - halfOpening,
    innerR = v + halfOpening;
  box(out, 'masonry', [u - depth, base, l], [u, top, innerL], paint);
  box(out, 'masonry', [u - depth, base, innerR], [u, top, r], paint);
  for (let i = 0; i < slices; i++) {
    const a = Math.PI - (i * Math.PI) / slices,
      b = Math.PI - ((i + 1) * Math.PI) / slices;
    const va = innerL + halfOpening * (Math.cos(a) + 1),
      vb = innerL + halfOpening * (Math.cos(b) + 1);
    const ha = spring + halfOpening * Math.sin(a),
      hb = spring + halfOpening * Math.sin(b);
    quad(out, 'masonry', [u, ha, va], [u, hb, vb], [u, top, vb], [u, top, va], paint, [1, 0, 0]);
    quad(
      out,
      'masonry',
      [u - depth, ha, va],
      [u - depth, hb, vb],
      [u - depth, top, vb],
      [u - depth, top, va],
      paint,
      [-1, 0, 0],
    );
    quad(
      out,
      'masonry',
      [u - depth, ha, va],
      [u, ha, va],
      [u, hb, vb],
      [u - depth, hb, vb],
      paint,
      [0, -1, 0],
    );
    quad(
      out,
      'masonry',
      [u - depth, top, va],
      [u, top, va],
      [u, top, vb],
      [u - depth, top, vb],
      paint,
      up,
    );
    if (decorated) {
      const lip = (alpha, h) => [u + 0.1, spring + h * Math.sin(alpha), v + h * Math.cos(alpha)];
      quad(
        out,
        'carving',
        lip(a, halfOpening),
        lip(b, halfOpening),
        lip(b, halfOpening + 0.29),
        lip(a, halfOpening + 0.29),
        color.carving,
        [1, 0, 0],
      );
    }
  }
}
function column(out, u, v, y, height, radius, sides) {
  const sections =
    sides === 6
      ? [
          [0, 1.12],
          [height, 1.02],
        ]
      : [
          [0, 1.2],
          [0.2, 1.2],
          [0.29, 1.04],
          [height - 0.5, 0.86],
          [height - 0.32, 1.1],
          [height, 1.2],
        ];
  const rings = sections.map(([h, r]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (-2 * Math.PI * i) / sides;
      return turn([u + radius * r * Math.cos(a), y + h, v + radius * r * Math.sin(a)]);
    }),
  );
  loft(out, 'carving', rings, color.carving);
}
function stage(out, tier) {
  const a = -32.86,
    b = centreU - 4.18,
    n = -25.7,
    s = 28.0;
  box(out, 'masonry', [a + 0.59, 0.06, n], [b, stageFloor, s], color.stageBack);
  box(
    out,
    'slabs',
    [a + 0.3, stageFloor - 0.06, n + 0.2],
    [b + 1.26, stageFloor + 0.07, s - 0.2],
    color.slabs,
  );
  const east = centreU - 3.14;
  if (tier === 0) {
    box(out, 'masonry', [east - 0.38, 0, n], [east, 2.11, s], color.stageBack);
    for (let i = 0; i < 5; i++) {
      const v = -21.6 + i * 10.8;
      arch(out, -31.2, 1.62, v, 10.8, 1.35, stageFloor, 5.1, 10.4 + (i % 2) * 0.65, 2, false);
      box(out, 'carving', [-31.2, 8.84, v - 4.8], [-29.1, 9.29, v + 4.8], color.carving);
    }
    for (const v of [-28.59, 27.8])
      box(out, 'masonry', [-23.3, 0, v - 2.26], [-12.07, 7.5, v + 2.26], color.stageBack);
    return;
  }
  for (let i = 0; i < 11; i++) {
    const v = mix(-21, 23, i / 10);
    const gate = i === 0 || i === 5 || i === 10;
    const y = gate ? floor : 0.16;
    arch(
      out,
      east,
      0.52,
      v,
      4.4,
      gate ? 0.84 : 1.08,
      y,
      0.87,
      stageFloor + 0.04,
      tier === 1 ? 3 : 7,
      tier > 1,
    );
    if (!gate)
      box(out, 'masonry', [east - 0.52, floor, v - 2.2], [east, 0.16, v + 2.2], color.stageBack);
  }
  const west = -31.2;
  for (let i = 0; i < 9; i++) {
    const v = -21.2 + i * 5.63,
      gate = i % 2 === 0;
    const rising = [9.86, 10.65, 10.38, 10.77, 10.1, 10.94, 10.39, 10.77, 10.24][i];
    const depth = v - 2.815 > -13.7 && v + 2.815 < 17.7 ? 3.3 : 1.64;
    if (gate)
      arch(out, west, depth, v, 5.63, 1.25, stageFloor, 5.4, rising, tier === 1 ? 4 : 8, tier > 1);
    else
      box(
        out,
        'masonry',
        [west - depth, stageFloor, v - 2.815],
        [west, rising, v + 2.815],
        color.stageBack,
      );
    const projection = gate ? 2.25 : 2.78;
    box(
      out,
      'carving',
      [west, stageFloor, v - 2.5],
      [west + projection, 2.94, v + 2.5],
      color.carving,
    );
    box(
      out,
      'carving',
      [west - 0.2, 8.84, v - 2.66],
      [west + projection, 9.24, v + 2.66],
      color.carving,
    );
    box(
      out,
      'carving',
      [west - 0.13, 9.53, v - 2.54],
      [west + projection + 0.15, 9.79, v + 2.54],
      color.carving,
    );
    for (const side of [-1, 1]) {
      const at = v + side * 1.95;
      box(
        out,
        'carving',
        [west + projection - 1.08, 2.93, at - 0.49],
        [west + projection + 0.1, 3.48, at + 0.49],
        color.carving,
      );
      column(
        out,
        west + projection - 0.6,
        at,
        3.47,
        5.36,
        0.38,
        tier === 1 ? 6 : tier === 2 ? 9 : 14,
      );
    }
    if (!gate) {
      const peaks = [
        [west + projection, 9.78, v - 2.18],
        [west + projection, rising, v],
        [west + projection, 9.78, v + 2.18],
      ];
      face(out, 'carving', peaks, color.carving, [1, 0, 0]);
      if (tier > 1)
        for (let j = 1; j < peaks.length; j++)
          beam(out, 'carving', turn(peaks[j - 1]), turn(peaks[j]), 0.22, 0.24, color.carving);
      if (tier === 3) {
        box(
          out,
          'carving',
          [west + 1.1, 2.95, v - 0.72],
          [west + 1.91, 3.49, v + 0.72],
          color.carving,
        );
        column(out, west + 1.54, v, 3.49, 1.3, 0.24, 8);
      }
    }
  }
  if (tier > 1)
    for (let i = 0; i < 8; i++) {
      const v = -19.3 + i * 5.83;
      arch(
        out,
        a + 0.5,
        0.53,
        v,
        5.83,
        0.71,
        0.02,
        0.86,
        1.96,
        7,
        false,
        tint(color.stageBack, 0.92 + 0.14 * Math.sin(i * 1.68)),
      );
    }
  for (const [side, tail] of [
    [-1, -26.35],
    [1, 28.52],
  ]) {
    const v = centreV + side * 28.48;
    arch(
      out,
      -12.07,
      5.45,
      v,
      4.9,
      1.56,
      0.06,
      2.55,
      5.75,
      tier === 1 ? 5 : 10,
      tier > 1,
      color.rim,
    );
    box(out, 'masonry', [-20.1, 0.04, tail - 1.58], [-11.7, 3.9, tail + 1.58], color.rim);
    for (let i = 0; i < (tier > 1 ? 5 : 2); i++) {
      const d = i * 0.69,
        c = v + side * (1.42 - i * 0.27);
      const lo = [-20.2 + d, 4.06, c - 1.1],
        hi = [-18.9 + d, 6.56 + (i % 3) * 0.47, c + 0.81];
      box(out, 'masonry', lo, hi, tint(color.rim, 0.88 + 0.14 * Math.sin(i * 1.73)));
    }
    for (let i = 0; i < tier * 4; i++) {
      const step = (i + 1) * 0.32;
      box(
        out,
        'carving',
        [-22.7 + i * 0.35, 0.03, v + side * 1.55 - 0.83],
        [-22.34 + i * 0.35, step, v + side * 1.55 + 0.83],
        color.rim,
      );
    }
  }
}

function siteGround(out) {
  // Sub-seat base and continuous cover inside the native theatre perimeter. The strip sets the
  // ground edge at sampled stock height so unloading can restore the original terrain seam.
  const inner = outside.map(([u, v]) => [mix(u, centreU, 0.095), mix(v, centreV, 0.095)]);
  cap(out, 'ground', inner, () => floor - 0.1, color.ground);
  for (let i = 0; i < outside.length; i++) {
    const j = (i + 1) % outside.length;
    const a = perimeter[i],
      b = perimeter[j];
    quad(
      out,
      'ground',
      [a.local[0], a.elevation - terrainDatum - 0.03, a.local[1]],
      [b.local[0], b.elevation - terrainDatum - 0.03, b.local[1]],
      [inner[j][0], floor - 0.1, inner[j][1]],
      [inner[i][0], floor - 0.1, inner[i][1]],
      color.ground,
      up,
    );
  }
}

function sideLandings(out) {
  const north = [
    [-17.1, -40.6],
    [-8.3, -43.1],
    [-5.6, -32.5],
    [-8.6, -27.1],
    [-14.8, -27.4],
  ];
  const south = [
    [-20.7, 30.15],
    [-20.4, 42.05],
    [-13.8, 43.3],
    [-7.1, 43.7],
    [-5.75, 30.2],
    [-8.9, 26.8],
    [-13.5, 26.8],
  ];
  for (const [ring, sign] of [
    [north, -1],
    [south, 1],
  ]) {
    const height = (u, v) => 1.22 + (u + 17) * 0.17 + sign * (v - sign * 35) * 0.17;
    cap(out, 'slabs', ring, height, color.slabs);
    for (let i = 0; i < ring.length; i++) {
      const [u, v] = ring[i],
        [a, b] = ring[(i + 1) % ring.length];
      quad(
        out,
        'masonry',
        [a, -0.81, b],
        [u, -0.81, v],
        [u, height(u, v), v],
        [a, height(a, b), b],
        color.rim,
      );
    }
  }
}

function build(out, tier) {
  siteGround(out);
  sideLandings(out);
  seating(out, tier);
  stage(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['ground'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['ground'], maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['ground'], maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['ground'] });
export const buildMaster = buildCloseup;
