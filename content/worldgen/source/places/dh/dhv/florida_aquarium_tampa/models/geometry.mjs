/**
 * The Florida Aquarium, Tampa. Plan in metres from the anchor (x east, z south, heading 0) on the
 * OpenStreetMap ring of way 1043784499. The glass shell is a fan of eight ribs: their plan is read
 * from the public-domain orthophoto, their rise from a public-domain photograph and the published
 * 80 ft (24.4 m) height.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Clear shell glazing',
    roughness: 0.16,
  },
};
const C = {
  teal: rgb('6fa3a4'),
  purple: rgb('4c4390'),
  yellow: rgb('dcc878'),
  cream: rgb('d9d6cb'),
  pale: rgb('c9cfcd'),
  roof: rgb('d3d1c9'),
  grey: rgb('a5a39d'),
  white: rgb('eef0ee'),
  solar: rgb('2a3654'),
  dark: rgb('33434a'),
  brick: rgb('8a5a44'),
  canopy: rgb('9cc3dc'),
  base: rgb('aca89d'),
  plant: rgb('7f8a86'),
  glass: ['58818b', '658f97', '4d747f', '739ca2'].map(rgb),
};
const FOOT = -4.2;
const LOW = 7.6;

/** Way 1043784499. */
const OUTLINE = [
  [-55.24, -55.69],
  [-53.62, -43.54],
  [-53.52, -42.75],
  [-51.48, -42.82],
  [-51.48, -18.6],
  [-57.2, -17.13],
  [-58.66, -16.76],
  [-51.22, 8.64],
  [-51.94, 8.84],
  [-50.08, 15.29],
  [-46.2, 29.54],
  [-35.65, 26.55],
  [-33.25, 35.16],
  [-27.31, 33.52],
  [-23.45, 47.6],
  [-12.86, 44.46],
  [-13.71, 41.63],
  [-2.71, 38.64],
  [2.73, 58.99],
  [15.52, 58.89],
  [15.68, 60.09],
  [23.87, 60.19],
  [32.13, 48.2],
  [45.53, 28.76],
  [41.28, 25.96],
  [47.94, 16.14],
  [49.38, 17.09],
  [54.09, 16.08],
  [55.05, 14.65],
  [50.85, 11.98],
  [58.07, 1.45],
  [43.67, -8.71],
  [29.7, -8.68],
  [4.22, -8.6],
  [1.04, -11.8],
  [0.85, -22.74],
  [0.65, -34.02],
  [4.8, -39.94],
  [-4.29, -46.22],
  [-16.15, -54.41],
  [-26.38, -60.04],
  [-31.04, -50.29],
  [-40.54, -53.32],
  [-40.33, -54.27],
  [-51.53, -55.33],
];
/** The fan: one apex over the entrance, the outer rib ends, their crests and their end heights. */
const APEX = [-51.2, -7.2];
const RIBS = [
  { end: [-49.9, -43.2], crest: 18, tip: 11.6 },
  { end: [-40.6, -46], crest: 20.9, tip: 14.4 },
  { end: [-30.7, -44.6], crest: 23.2, tip: 16 },
  { end: [-22, -40.4], crest: 23.95, tip: 16.8 },
  { end: [-14.1, -32.2], crest: 23.95, tip: 16.6 },
  { end: [-12, -24.4], crest: 23, tip: 15.6 },
  { end: [-11.6, -15.8], crest: 20.6, tip: 14.2 },
  { end: [-12.9, -7.2], crest: 17.8, tip: 12.4 },
];
const START = 8.6;
const PEAK = 0.58;
const rise = (rib, t) =>
  t < PEAK
    ? START + (rib.crest - START) * Math.sin(((Math.PI / 2) * t) / PEAK)
    : rib.crest - (rib.crest - rib.tip) * ((t - PEAK) / (1 - PEAK)) ** 2;
const ribPoint = (k, t) => {
  const rib = RIBS[k];
  const u = 0.03 + 0.97 * t;
  return [APEX[0] + (rib.end[0] - APEX[0]) * u, rise(rib, t), APEX[1] + (rib.end[1] - APEX[1]) * u];
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** A point on the glass; the bays between ribs lie a little lower than the ribs. */
const shell = (k, s, t) => {
  const p = mix(ribPoint(k, t), ribPoint(k + 1, t), s);
  p[1] -= Math.sin(Math.PI * s) * 0.5 * Math.min(1, t * 3);
  return p;
};
function rod(out, a, b, radius, sides, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const u = normalize(cross(axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const v = cross(axis, u);
  const at = (p, k) => {
    const t = (k / sides) * Math.PI * 2;
    return p.map((x, i) => x + radius * (u[i] * Math.cos(t) + v[i] * Math.sin(t)));
  };
  for (let k = 0; k < sides; k++)
    quad4(out, 'frame', at(a, k), at(a, k + 1), at(b, k + 1), at(b, k), color);
}
const lift = (p, y) => [p[0], p[1] + y, p[2]];

function fanShell(out, level) {
  const steps = [5, 9, 16][level];
  const across = [1, 1, 2][level];
  const n = RIBS.length;
  for (let k = 0; k + 1 < n; k++)
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < across; j++) {
        const q = [
          [j, i],
          [j + 1, i],
          [j + 1, i + 1],
          [j, i + 1],
        ].map(([a, b]) => shell(k, a / across, b / steps));
        const color = C.glass[(k * 3 + i + j * 2) % 4];
        // Counterclockwise from above.
        tri(out, 'glass', q[0], q[1], q[2], color);
        tri(out, 'glass', q[0], q[2], q[3], color);
      }
  // White trusses on the ribs and the purlins between them.
  if (level)
    for (let k = 0; k < n; k++)
      for (let i = 0; i < steps; i++)
        rod(
          out,
          lift(ribPoint(k, i / steps), 0.12),
          lift(ribPoint(k, (i + 1) / steps), 0.12),
          0.3,
          level > 1 ? 4 : 3,
          C.white,
        );
  if (level > 1)
    for (let k = 0; k + 1 < n; k++) {
      for (let i = 2; i <= steps; i++) {
        const t = i / steps;
        rod(out, shell(k, 0, t), shell(k, 0.5, t), 0.075, 3, C.white);
        rod(out, shell(k, 0.5, t), shell(k, 1, t), 0.075, 3, C.white);
      }
      for (let i = 4; i < steps; i++)
        rod(out, shell(k, 0.5, i / steps), shell(k, 0.5, (i + 1) / steps), 0.06, 3, C.white);
    }
  westWall(out, level, steps);
  // The south side: glass down to the roof.
  for (let i = 0; i < steps; i++) {
    const a = ribPoint(n - 1, i / steps);
    const b = ribPoint(n - 1, (i + 1) / steps);
    quad4(out, 'glass', [a[0], LOW, a[2]], [b[0], LOW, b[2]], b, a, C.glass[i % 4]);
    if (level > 1) rod(out, [b[0], LOW, b[2] + 0.05], [b[0], b[1], b[2] + 0.05], 0.08, 3, C.white);
  }
  // White stepped gables close the outer ends of the bays.
  for (let k = 0; k + 1 < n; k++) {
    const a = ribPoint(k, 1);
    const b = ribPoint(k + 1, 1);
    const F = wallFace([b[0], b[2]], [a[0], a[2]]);
    const top = Math.min(a[1], b[1]);
    fbox(out, 'wall', F, 0, F.length, LOW - 0.1, top - 0.6, -0.4, 0, C.cream);
    quad4(out, 'wall', F.P(0, top - 0.6, 0), F.P(F.length, top - 0.6, 0), a, b, C.cream);
    if (level) {
      const drop = [a, b].map((p) => lift(p, 0.25));
      rod(out, drop[0], drop[1], 0.42, 4, C.white);
    }
  }
}
/** The tall glass wall to the west: a curtain wall under a leaning band between two white arches. */
function westWall(out, level, steps) {
  const X = -51.42;
  const low = (t) => {
    const p = ribPoint(0, t);
    return [X, START - 0.4 + (p[1] - START) * 0.76, p[2]];
  };
  // The narrow north end between the wall and the first rib.
  const [end, foot] = [ribPoint(0, 1), low(1)];
  quad4(out, 'wall', [end[0], LOW, end[2]], [X, LOW, end[2]], foot, end, C.cream);
  for (let i = 0; i < steps; i++) {
    const [s, t] = [i / steps, (i + 1) / steps];
    const [a, b, c, d] = [low(s), low(t), ribPoint(0, t), ribPoint(0, s)];
    quad4(out, 'glass', b, a, d, c, C.glass[(i + 1) % 4]);
    quad4(out, 'glass', [X, LOW, b[2]], [X, LOW, a[2]], a, b, C.glass[(i + 2) % 4]);
    if (!level) continue;
    rod(out, a, b, level > 1 ? 0.18 : 0.22, level > 1 ? 4 : 3, C.white);
    if (level < 2) continue;
    rod(out, b, c, 0.09, 3, C.white);
    rod(out, mix(a, d, 0.5), mix(b, c, 0.5), 0.07, 3, C.white);
    rod(out, [X, LOW, b[2]], b, 0.1, 3, C.white);
    for (const y of [10, 12.4, 14.6])
      if (y < Math.min(a[1], b[1])) rod(out, [X, y, a[2]], [X, y, b[2]], 0.06, 3, C.white);
  }
}

function disc(out, F, u, y, r, d, slot, color) {
  const ring = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return F.P(u + r * Math.cos(a), y + r * Math.sin(a), d);
  });
  fan(out, slot, ring, color);
}

function body(out, level) {
  const ring = outwardRing(OUTLINE);
  // Teal to the west, cream round the back and to the harbour.
  extrude(out, 'wall', ring, FOOT, LOW, C.cream, { topSlot: 'roof', topColor: C.roof });
  const over = (points, y0, y1, color, roof = C.roof) =>
    extrude(out, 'wall', points, y0, y1, color, { topSlot: 'roof', topColor: roof });
  // Entrance wing with the purple sign wall.
  over(
    [
      [-58.66, -16.76],
      [-51.48, -18.6],
      [-46, 1.2],
      [-51.22, 8.64],
    ],
    LOW,
    9,
    C.purple,
  );
  // Plant and gallery blocks behind the shell, from the orthophoto.
  over(
    [
      [-11, -12.8],
      [-1.4, -12.8],
      [-1.4, -1.4],
      [-11, -1.4],
    ],
    LOW,
    13,
    C.pale,
    C.grey,
  );
  over(
    [
      [-53, 8.4],
      [-35.6, 3.2],
      [-31, 21.4],
      [-47.2, 26.4],
    ],
    LOW,
    10.6,
    C.cream,
    C.grey,
  );
  over(
    [
      [-35, -0.4],
      [-14, -5.6],
      [-1.6, -0.6],
      [-1.6, 21.6],
      [-31, 20.6],
    ],
    LOW,
    11,
    C.cream,
  );
  over(
    [
      [0.8, 7.7],
      [28.3, -5.6],
      [37.2, 16.6],
      [25.6, 27.4],
      [6.6, 26.2],
    ],
    LOW,
    14.2,
    C.pale,
  );
  over(
    [
      [-26, 24],
      [-5.4, 22],
      [-3.8, 35],
      [-24.8, 41],
    ],
    LOW,
    9.2,
    C.cream,
  );
  solar(out);
  if (!level) {
    // From far away: the teal west wall as one plain band.
    const F = wallFace([-51.48, -42.82], [-51.48, -18.6]);
    const d = F.normal[0] < 0 ? 0.15 : -0.15;
    quad4(
      out,
      'wall',
      F.P(0, 0, d),
      F.P(F.length, 0, d),
      F.P(F.length, LOW, d),
      F.P(0, LOW, d),
      C.teal,
    );
    return;
  }
  roofWork(out, level);
  walls(out, ring, level);
}
/** Five leaning solar frames over the coral reef gallery. */
function solar(out) {
  const strips = [
    [
      [0.9, 8.1],
      [7.4, 5],
      [14.2, 23.6],
      [7.2, 25.8],
    ],
    [
      [8, 4.4],
      [14, 1.6],
      [21.4, 20.6],
      [15.2, 23.2],
    ],
    [
      [14.6, -0.6],
      [21, -3.6],
      [30.4, 19.4],
      [23.6, 22.4],
    ],
    [
      [21.6, -4.2],
      [27.4, -6.4],
      [30.6, 1.6],
      [25, 4.2],
    ],
    [
      [25.4, 4.8],
      [31.4, 2.2],
      [36.4, 14.4],
      [30.4, 17.2],
    ],
  ];
  strips.forEach((s, i) => {
    const y = 15.2 + (i % 2) * 0.8;
    extrude(out, 'frame', s, 14.1, y, C.white);
    const m = [0, 1].map((a) => s.reduce((sum, p) => sum + p[a], 0) / 4);
    extrude(
      out,
      'roof',
      s.map((p) => [m[0] + (p[0] - m[0]) * 0.88, m[1] + (p[1] - m[1]) * 0.95]),
      y - 0.1,
      y + 0.08,
      C.solar,
    );
  });
}
function roofWork(out, level) {
  // Tent roof over the harbour terrace: a low white pyramid on its deck.
  const tent = [
    [4.8, 29.8],
    [19.4, 36.8],
    [13, 48.4],
    [-2.4, 43.2],
  ];
  const top = [8.7, 14.4, 39.6];
  const r = outwardRing(tent);
  r.forEach((a, i) => {
    const b = r[(i + 1) % 4];
    tri(out, 'roof', [a[0], 10.8, a[1]], [b[0], 10.8, b[1]], top, C.white);
  });
  extrude(out, 'frame', tent, 10.4, 10.82, C.white, { bottom: true });
  for (const [x, z] of tent)
    rod(
      out,
      [x * 0.97 + 0.26, LOW, z * 0.97 + 1.2],
      [x * 0.97 + 0.26, 10.6, z * 0.97 + 1.2],
      0.18,
      4,
      C.white,
    );
  if (level < 2) return;
  const flat = (x, z, w, d, h, y, color) =>
    extrude(
      out,
      'roof',
      [
        [x, z],
        [x + w, z],
        [x + w, z + d],
        [x, z + d],
      ],
      y,
      y + h,
      color,
    );
  flat(-20, 24.6, 6.4, 6.2, 0.5, 9.2, C.solar);
  flat(-24, 33, 17, 4, 0.45, 9.2, C.solar);
  for (const [x, z, w, d, h] of [
    [-31, 13.4, 4.2, 5.4, 2.2],
    [-28, 3.6, 8, 3.2, 2],
    [-17, 9, 3.6, 4.6, 2.4],
    [-12, 14.6, 4, 3, 1.8],
    [-19.6, 2, 2.6, 5, 2],
  ])
    flat(x, z, w, d, h, 11, C.plant);
  // Rooflight south of the shell.
  flat(-24.6, -5.6, 11.6, 4, 1, LOW, C.glass[1]);
}
function walls(out, ring, level) {
  const color = (F, middle) => (F.normal[0] < -0.75 && middle[1] < -17 ? C.teal : C.pale);
  let k = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (F.length < 3.5) continue;
    const west = Math.abs(a[0] + 51.48) < 0.1 && Math.abs(b[0] + 51.48) < 0.1;
    if (west) {
      fbox(out, 'wall', F, 0, F.length, 0, LOW + 0.15, 0, 0.12, C.teal);
      // Porthole windows, the yellow terrace at the north end and its rail.
      const north = F.along[1] < 0 ? 1 : 0;
      const u = (v) => (north ? F.length - v : v);
      // The wall rises in a low arch beside the purple sign wall.
      const at = (j, d) =>
        F.P(u(13.6 + (10.6 * j) / 8), LOW - 0.1 + 2.2 * Math.sin((Math.PI * j) / 8), d);
      const arch = Array.from({ length: 9 }, (_, j) => at(j, 0.14));
      // A thin solid slab, so that both faces and the rim close.
      const back = Array.from({ length: 9 }, (_, j) => at(j, 0.02));
      fan(out, 'wall', north ? [...arch].reverse() : arch, C.teal);
      fan(out, 'wall', north ? back : [...back].reverse(), C.teal);
      for (let j = 0; j < 9; j++) {
        const m = (j + 1) % 9;
        quad4(out, 'wall', arch[j], back[j], back[m], arch[m], C.teal);
      }
      if (level > 1) for (let j = 0; j < 8; j++) rod(out, arch[j], arch[j + 1], 0.12, 4, C.white);
      for (const v of [2.6, 6.6, 10.6, 14.6]) {
        disc(out, F, u(v), 2.6, 1.32, 0.18, 'frame', C.white);
        disc(out, F, u(v), 2.6, 1.05, 0.23, 'glass', C.glass[3]);
      }
      const [p, q] = [u(0), u(13)].sort((x, y) => x - y);
      fbox(out, 'wall', F, p, q, 5.7, 6.9, 0.05, 2.6, C.yellow, { bottom: true });
      if (level > 1) {
        for (const y of [7.4, 7.9])
          fbox(out, 'frame', F, p, q, y, y + 0.07, 2.45, 2.52, C.white, { bottom: true });
        for (let n = 0; n <= 6; n++)
          fbox(
            out,
            'frame',
            F,
            p + ((q - p - 0.08) * n) / 6,
            p + ((q - p - 0.08) * n) / 6 + 0.08,
            6.9,
            7.95,
            2.43,
            2.53,
            C.white,
          );
      }
      continue;
    }
    if (F.length < 9 && Math.abs(middle[0] + 54.5) < 1.5 && middle[1] < -17 && middle[1] > -19)
      continue;
    if (middle[0] < -53 && middle[1] > -10 && middle[1] < 0) {
      entrance(out, F, level);
      continue;
    }
    fbox(out, 'wall', F, 0.02, F.length - 0.02, 0, 3.1, 0, 0.1, color(F, middle));
    fbox(out, 'frame', F, 0, F.length, LOW - 0.35, LOW + 0.3, -0.3, 0.14, C.white);
    const n = Math.max(1, Math.round(F.length / 5));
    const w = F.length / n;
    for (let j = 0; j < n; j++, k++) {
      if (k % 3 === 2) continue;
      fbox(out, 'glass', F, j * w + w * 0.2, j * w + w * 0.8, 3.6, 6.2, 0, 0.08, C.dark);
    }
  }
  // The purple sign wall looks north-northwest beside the shell.
  const P = wallFace([-51.48, -18.6], [-58.66, -16.76]);
  fbox(out, 'wall', P, 0, P.length, 3.2, 9.4, -0.4, 0.35, C.purple, { bottom: true });
  fbox(out, 'glass', P, 0.6, P.length - 0.6, 0, 3.2, 0, 0.05, C.dark);
  if (level > 1) {
    // A plain pale band in place of the lettering.
    fbox(out, 'frame', P, 1.8, P.length - 1.4, 5, 5.7, 0.35, 0.43, C.pale);
    fbox(out, 'frame', P, 2.4, P.length - 2, 6, 6.5, 0.35, 0.43, C.pale);
  }
}
/** The entrance front under its row of pale blue sails. */
function entrance(out, F, level) {
  fbox(out, 'wall', F, 0, F.length, 3.6, 9.2, 0, 0.14, C.purple);
  fbox(out, 'glass', F, 1.4, F.length - 1.4, 0, 3.4, 0, 0.1, C.dark);
  const n = 5;
  const w = F.length / n;
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [i * w + 0.3, (i + 1) * w - 0.3];
    // A sail: two corners on the wall, one out over the walk.
    const p = [F.P(u0, 5.4, 0.1), F.P(u1, 5.4, 0.1), F.P(u0 + 0.8, 4.4, 5.2)];
    tri(out, 'roof', p[2], p[1], p[0], C.canopy);
    tri(out, 'roof', lift(p[0], -0.05), lift(p[1], -0.05), lift(p[2], -0.05), C.canopy);
    if (level > 1) {
      rod(out, F.P(u0 + 0.8, -1.2, 5.2), F.P(u0 + 0.8, 4.6, 5.2), 0.1, 4, C.white);
      fbox(out, 'frame', F, i * w - 0.15, i * w + 0.15, 0, 3.6, 0, 0.3, C.brick);
    }
  }
}
function build(out, level) {
  body(out, level);
  fanShell(out, level);
}
const level = (n, maxTriangles) =>
  layered(
    outward((out) => build(out, n), { grade: -1, maxTriangles }),
    {
      over: ['base', 'roof', 'wall', 'glass', 'frame'],
      grade: -1,
    },
  );
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(2, 16000);
