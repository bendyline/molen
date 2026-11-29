import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  cutstone: { slot: 'trim', graph: 'stone_granite', roughness: 0.93 },
  footing: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.87 },
  bronze: { slot: 'trim', graph: 'metal_copper', roughness: 0.81 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark leaded grilles and timber',
    roughness: 0.76,
  },
};
const [wall, trim, old, foundation, white, clay, burnt, black, patina, glass, wood, orb] = [
  '999386',
  'ae9d85',
  '877c68',
  '817764',
  'd8d4c4',
  'a36149',
  '8f533e',
  '484b43',
  '66847a',
  '414c4a',
  '665347',
  '938155',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const face = (p, q) => wallFace(Q(...p), Q(...q));
const rect = (a, b, c, d) => [
  [a, c],
  [a, d],
  [b, d],
  [b, c],
];
const volume = (o, s, r, a, b, c) =>
  extrude(withFootprintCaps(o), s, outwardRing(r.map((v) => Q(...v))), a, b, c, { bottom: true });
const box = (o, s, a, b, c, d, y0, y1, k) => volume(o, s, rect(a, b, c, d), y0, y1, k);
const shell = (o, s, f, u, v, y0, y1, d0, d1, c) =>
  fbox(o, s, f, u, v, y0, y1, d0, d1, c, { bottom: true });
const slab = (o, s, f, y, h, e, k) => shell(o, s, f, -e, f.length + e, y, y + h, -e, e, k);

function window(out, f, u, y, w, h, level, head = 'pointed', tint = glass) {
  if (level < 3) {
    const r = w / 2,
      spring = y + h - 0.38 * w;
    const arch =
      head === 'round'
        ? [
            [r, spring],
            [r * 0.72, spring + 0.27 * w],
            [0, y + h],
            [-r * 0.72, spring + 0.27 * w],
            [-r, spring],
          ]
        : [
            [r, spring],
            [r * 0.55, spring + 0.22 * w],
            [0, y + h],
            [-r * 0.55, spring + 0.22 * w],
            [-r, spring],
          ];
    const interior = [[-r, y], [r, y], ...arch];
    if (level > 0) {
      const edge = interior.map(([x, v]) => [x * 1.15, y + (v - y) * 1.08 - 0.06]);
      fan(
        out,
        'cutstone',
        edge.map(([x, v]) => f.P(u + x, v, 0.028)),
        trim,
      );
    }
    fan(
      out,
      'glass',
      interior.map(([x, v]) => f.P(u + x, v, 0.042)),
      tint,
    );
    if (level === 2) {
      shell(out, 'cutstone', f, u - 0.034, u + 0.034, y, spring + 0.059, 0.04, 0.082, old);
      shell(out, 'cutstone', f, u - r, u + r, y + h * 0.46, y + h * 0.46 + 0.06, 0.052, 0.092, old);
    }
    return;
  }
  opening(out, f, u, y, w, h, {
    head,
    glassSlot: 'glass',
    frameSlot: 'cutstone',
    glass: tint,
    frame: trim,
    frameWidth: level === 0 ? 0 : 0.112,
    frameDepth: 0.141,
    sill: level >= 1,
    d: 0.037,
    mullions: level >= 2 ? 1 : 0,
    transoms: level >= 2 ? 2 : 0,
    mullionColor: old,
  });
}

function archBand(out, f, u, spring, r, w, d, hue = trim, n = 14) {
  const make = (v, t) => f.P(u + v * Math.cos(t), spring + v * Math.sin(t), d);
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1 - i / n),
      b = Math.PI * (1 - (i + 1) / n);
    quad4(out, 'cutstone', make(r, a), make(r, b), make(r + w, b), make(r + w, a), hue);
  }
}

function passage(out, f, u, y0, spring, r, top, level, depth = 0.57) {
  const samples = roundArch(r, [3, 4, 7, 18][level]);
  for (let i = 1; i < samples.length; i++) {
    const [a, y] = samples[i - 1],
      [b, v] = samples[i];
    const p = f.P(u + a, spring + y, 0.21),
      q = f.P(u + b, spring + v, 0.21);
    const yP = f.P(u + a, spring + y, -depth),
      yQ = f.P(u + b, spring + v, -depth);
    quad4(out, 'masonry', p, q, f.P(u + b, top, 0.21), f.P(u + a, top, 0.21), wall);
    if (level > 0)
      quad4(out, 'masonry', yQ, yP, f.P(u + a, top, -depth), f.P(u + b, top, -depth), wall);
    quad4(out, 'cutstone', q, p, yP, yQ, old);
  }
  for (const s of [-1, 1]) {
    const x = u + s * r;
    const pp = [f.P(x, y0, 0.21), f.P(x, y0, -depth), f.P(x, spring, -depth), f.P(x, spring, 0.21)];
    quad4(out, 'cutstone', ...(s < 0 ? pp : pp.toReversed()), trim);
  }
  if (level > 1) archBand(out, f, u, spring, r, 0.15, 0.264, trim, level === 3 ? 26 : 10);
}

function arcades(out, f, centers, r, spring, top, y, level) {
  let previous = 0;
  for (const u of centers) {
    shell(out, 'masonry', f, previous, u - r, y, top, -0.57, 0.21, wall);
    passage(out, f, u, y, spring, r, top, level);
    if (level >= 2) {
      for (const d of [-r - 0.14, r + 0.14]) {
        shell(
          out,
          'cutstone',
          f,
          u + d - 0.09,
          u + d + 0.09,
          y + 0.08,
          spring + 0.02,
          -0.022,
          0.27,
          trim,
        );
        shell(
          out,
          'cutstone',
          f,
          u + d - 0.17,
          u + d + 0.16,
          spring - 0.14,
          spring + 0.06,
          0.02,
          0.32,
          old,
        );
      }
    }
    previous = u + r;
  }
  shell(out, 'masonry', f, previous, f.length, y, top, -0.57, 0.21, wall);
}

function roof(out, a, b, z, width, eave, ridge, level, hue = clay) {
  gableRoof(out, 'tile', Q(a, z), Q(b, z), width, eave, ridge, hue, {
    overhang: 0.22,
    endSlot: 'masonry',
    endColor: wall,
  });
  if (level > 0)
    beam(
      out,
      'tile',
      P(a - 0.12, ridge + 0.051, z),
      P(b + 0.13, ridge + 0.051, z),
      0.223,
      0.193,
      burnt,
    );
  if (level < 2) return;
  for (const s of [-1, 1]) {
    const zf = z + s * width * 0.5;
    beam(
      out,
      'bronze',
      P(a - 0.14, eave - 0.05, zf),
      P(b + 0.14, eave - 0.05, zf),
      0.117,
      0.115,
      black,
    );
    for (const x of [a + (b - a) * 0.24, a + (b - a) * 0.62, a + (b - a) * 0.84]) {
      box(
        out,
        'masonry',
        x - 0.4,
        x + 0.4,
        z + s * width * 0.19 - 0.31,
        z + s * width * 0.19 + 0.31,
        ridge - 1.92,
        ridge - 0.88,
        old,
      );
      if (level === 3)
        box(
          out,
          'tile',
          x - 0.52,
          x + 0.52,
          z + s * width * 0.19 - 0.39,
          z + s * width * 0.19 + 0.39,
          ridge - 0.93,
          ridge - 0.72,
          burnt,
        );
    }
  }
}

function copperCrown(out, x, z, y, r, level, weathered = false) {
  const rings = [
    [0, 1],
    [0.28, 1.02],
    [0.55, 0.94],
    [1.28, 0.83],
    [1.72, 0.92],
    [2.52, 0.97],
    [3.2, 0.88],
    [3.96, 0.68],
    [4.59, 0.48],
    [5.25, 0.26],
    [5.52, 0.31],
    [5.76, 0.325],
    [6.42, 0.113],
    [6.68, 0.1],
    [6.87, 0.28],
    [7.14, 0.21],
    [7.35, 0.058],
  ];
  const max =
    level === 0
      ? [0, 3, 5, 7, 9, 12, 16]
      : level === 1
        ? [0, 2, 3, 5, 7, 9, 11, 13, 15, 16]
        : rings.map((_, i) => i);
  lathe(
    out,
    'bronze',
    Q(x, z),
    max.map((i) => [y + (rings[i][0] * r) / 3, r * rings[i][1], r * rings[i][1]]),
    level === 0 ? 6 : level === 3 ? 20 : 12,
    weathered ? patina : black,
    { rotation: Math.atan2(east[1], east[0]) + Math.PI / 8 },
  );
  const h = y + (7.35 * r) / 3;
  beam(out, 'bronze', P(x, h - 0.06, z), P(x, h + 1.08, z), 0.096, 0.091, orb);
  if (level > 0)
    for (const dy of [0.49, 0.75])
      beam(out, 'bronze', P(x, h + dy, z - 0.42), P(x, h + dy, z + 0.42), 0.074, 0.075, orb);
}

function westFront(out, level) {
  const w = site.towerRings[0],
    s = site.towerRings[1];
  const a = [-32.64, 0.42],
    b = [-32.47, 8.94];
  volume(out, 'plaster', [a, b, [-23.04, 8.94], [-23.04, 0.42]], 0.25, 13.47, white);
  const F = face(a, b);
  const u = F.length * 0.5;
  if (level > 0) for (const d of [-2.75, 2.75]) window(out, F, u + d, 0.68, 1.1, 2.38, level);
  window(out, F, u, 0.37, 2.44, 3.42, level, 'pointed', wood);
  window(out, F, u, 4.72, 3.49, 7.36, level);
  slab(out, 'cutstone', F, 3.91, 0.16, 0.16, trim);
  slab(out, 'cutstone', F, 13.13, 0.35, 0.31, old);
  if (level > 1)
    for (const i of [u - 2.48, u + 2.48])
      for (let y = 4.54; y < 12.62; y += 0.63)
        shell(out, 'plaster', F, i - 0.38, i + 0.38, y, 0.046 + y, 0.002, 0.095, white);
  const zmid = 4.68;
  const pediment = [
    F.P(0.04, 13.44, 0.035),
    F.P(F.length - 0.04, 13.44, 0.035),
    F.P(u, 19.33, 0.035),
  ];
  tri(out, 'plaster', ...pediment, white);
  box(out, 'plaster', -32.45, -23.11, 0.44, 8.91, 13.03, 16.36, white);
  if (level > 0) {
    beam(out, 'cutstone', F.P(0.04, 13.47, 0.15), F.P(u, 19.31, 0.15), 0.181, 0.2, old);
    beam(out, 'cutstone', F.P(u, 19.31, 0.15), F.P(F.length - 0.04, 13.47, 0.15), 0.181, 0.2, old);
    beam(out, 'bronze', P(-32.64, 19.3, zmid), P(-32.64, 20.3, zmid), 0.11, 0.12, old);
    window(out, F, u, 14.39, 1.4, 2.7, level, 'round');
  }
  for (const [i, r] of [w, s].entries()) {
    volume(out, 'plaster', r, 0.24, 21.09, white);
    const a = i === 0 ? [-28.36, -3.61] : [-27.87, 12.78],
      rad = 3.52;
    for (const y of [13.32, 20.86])
      box(out, 'cutstone', a[0] - 4.73, a[0] + 4.73, a[1] - 4.42, a[1] + 4.42, y, y + 0.32, old);
    box(out, 'bronze', a[0] - 4.07, a[0] + 4.07, a[1] - 3.97, a[1] + 3.97, 21.03, 21.62, black);
    copperCrown(out, a[0], a[1], 21.6, rad, level);
    const westFace = i === 0 ? face(r[3], r[4]) : face(r[4], r[3]);
    if (level > 0) slab(out, 'cutstone', westFace, 3.91, 0.16, 0.16, trim);
    window(out, westFace, westFace.length * 0.5, 15.12, 1.56, 4.34, level);
    if (level === 0) continue;
    for (const y of [0.68, 4.54, 9.21])
      window(
        out,
        westFace,
        westFace.length * 0.5,
        y,
        y < 1 ? 1.24 : 1.75,
        y < 1 ? 2.42 : 3.04,
        level,
      );
    const sideFace = i === 0 ? face(r[2], r[3]) : face(r[2], r[1]);
    window(out, sideFace, sideFace.length * 0.5, 15.12, 1.48, 4.32, level);
  }
}

function basilicaNave(out, level) {
  box(out, 'masonry', -24.14, 32.86, -6.98, 16.42, 0.12, 10.15, wall);
  box(out, 'masonry', -24.12, 5.88, -1.53, 11.02, 9.72, 17.91, wall);
  box(out, 'masonry', 5.88, 32.78, -1.54, 11.05, 9.72, 18.13, wall);
  roof(out, -24.02, 5.92, 4.75, 12.63, 17.9, 24.87, level);
  roof(out, 5.79, 32.77, 4.76, 12.65, 18.13, 25.31, level, burnt);
  for (const z of [-7.04, 11.03]) {
    const outer = z < 0 ? -2.23 : 16.49;
    const F = face(z < 0 ? [32.71, z] : [-24.12, outer], z < 0 ? [-23.58, z] : [31.96, outer]);
    const lean = z < 0 ? [-7.17, -1.41] : [11.01, 16.58];
    const ylo = 9.47,
      yhi = 12.53;
    const [zy0, zy1] = z < 0 ? [ylo, yhi] : [yhi, ylo];
    quad4(
      out,
      'tile',
      P(-23.69, zy0, lean[0]),
      P(-23.69, zy1, lean[1]),
      P(32.59, zy1, lean[1]),
      P(32.59, zy0, lean[0]),
      clay,
    );
    if (level === 0) continue;
    for (let i = 0; i < 10; i++) {
      const u = 2.52 + i * 5.55;
      if (z < 0 && u > 38 && u < 51) continue;
      window(out, F, u, 3.65, 1.21, 4.02, level);
      if (level >= 2) shell(out, 'masonry', F, u - 2.48, u - 1.91, 0.08, 8.96, -0.07, 0.35, old);
    }
    const inZ = z < 0 ? -1.568 : 11.07;
    const G = face(z < 0 ? [32.76, inZ] : [-23.78, inZ], z < 0 ? [-23.71, inZ] : [32.77, inZ]);
    for (let i = 0; i < 9; i++) window(out, G, 3.55 + i * 5.83, 13.29, 1.58, 3.28, level, 'round');
    slab(out, 'cutstone', G, 12.77, 0.22, 0.139, old);
  }
  const x = 19.86,
    z = 4.75;
  box(out, 'bronze', x - 1.03, x + 1.03, z - 1.02, z + 1.02, 24.27, 25.78, patina);
  if (level === 0) box(out, 'bronze', x - 0.72, x + 0.72, z - 0.72, z + 0.72, 25.68, 27.37, black);
  else
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        u = x + 0.86 * Math.cos(a),
        v = z + 0.86 * Math.sin(a);
      beam(out, 'bronze', P(u, 25.71, v), P(u, 27.42, v), 0.149, 0.149, patina);
    }
  copperCrown(out, x, z, 27.36, 1.19, level, true);
}

function rosette(out, f, u, y, r, level) {
  const n = level === 0 ? 9 : level === 3 ? 32 : 18,
    plate = [],
    ring = [];
  for (let i = 0; i <= n; i++) {
    const a = (i * 2 * Math.PI) / n;
    plate.push(f.P(u + r * 0.83 * Math.cos(a), y + r * 0.83 * Math.sin(a), 0.169));
    ring.push(f.P(u + r * Math.cos(a), y + r * Math.sin(a), 0.201));
  }
  fan(out, 'glass', plate.slice(0, -1), glass);
  for (let i = 0; i < n; i++)
    quad4(out, 'cutstone', plate[i], ring[i], ring[i + 1], plate[i + 1], trim);
  if (level > 1)
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5;
      beam(
        out,
        'cutstone',
        f.P(u, y, 0.212),
        f.P(u + 0.84 * r * Math.cos(a), y + 0.84 * r * Math.sin(a), 0.212),
        r * 0.14,
        r * 0.16,
        trim,
      );
    }
}

function chancel(out, level) {
  const ring = [
    [32.62, -0.36],
    [35.48, -0.36],
    [38.54, 3.31],
    [38.54, 6.62],
    [35.45, 9.99],
    [32.72, 9.99],
  ];
  volume(out, 'masonry', ring, -0.81, level === 0 ? 12.05 : 10.12, wall);
  const hull = outwardRing(ring.map((p) => Q(...p)));
  for (const [i, a] of hull.entries()) {
    if (level === 0) break;
    const b = hull[(i + 1) % hull.length],
      f = wallFace(a, b);
    if (i === 0 || f.length > 9) {
      shell(out, 'masonry', f, 0, f.length, 9.97, 12.05, -0.13, 0.07, wall);
      continue;
    }
    const count = level === 1 ? 3 : f.length > 3.4 ? 4 : 3;
    const centers = Array.from({ length: count }, (_, k) => ((k + 0.5) * f.length) / count);
    arcades(out, f, centers, Math.min(0.33, (f.length / count) * 0.32), 11.11, 12.04, 10.15, level);
    slab(out, 'cutstone', f, 9.98, 0.17, 0.16, old);
    slab(out, 'cutstone', f, 11.96, 0.17, 0.18, old);
    if (level > 0) {
      const u = f.length * 0.5;
      if (level > 1)
        archBand(
          out,
          f,
          u,
          7.62,
          Math.min(1.52, f.length * 0.37),
          0.186,
          0.17,
          old,
          level === 3 ? 26 : 12,
        );
      if (f.length > 3) {
        rosette(out, f, u, 7.42, Math.min(1.13, f.length * 0.23), level);
        rosette(out, f, u, 13.75, 0.32, level);
      } else window(out, f, u, 6.05, 1.02, 2.34, level, 'pointed');
    }
  }
  const upper = [
    [32.65, 0.02],
    [35.2, 0.02],
    [38.05, 3.41],
    [38.05, 6.43],
    [35.25, 9.59],
    [32.66, 9.59],
  ];
  volume(out, 'masonry', upper, 12.11, 15.27, wall);
  const outlines = outwardRing(upper.map((p) => Q(...p)));
  const peak = P(34.34, 19.52, 4.94);
  for (const [i, [x, z]] of outlines.entries()) {
    const [a, b] = outlines[(i + 1) % outlines.length];
    tri(out, 'tile', [x, 15.24, z], [a, 15.24, b], peak, i % 2 ? clay : burnt);
  }
  const chapel = Array.from({ length: level === 0 ? 6 : 12 }, (_, i) => {
    const a = (i * 2 * Math.PI) / (level === 0 ? 6 : 12);
    return [32.25 + 2.33 * Math.cos(a), 13.16 + 2.48 * Math.sin(a)];
  });
  volume(out, 'masonry', chapel, -3.1, 6.33, wall);
  lathe(
    out,
    'tile',
    Q(32.25, 13.16),
    [
      [6.28, 2.42, 2.55],
      [8.27, 0, 0],
    ],
    level === 0 ? 6 : 14,
    clay,
  );
  if (level > 1)
    for (const [i, p] of site.chancel.entries())
      if (i % 2 === 1) {
        const [x, z] = p;
        box(out, 'masonry', x - 0.3, x + 0.31, z - 0.31, z + 0.31, -0.1, 9.58, old);
      }
}

function northPorch(out, level) {
  const [a, b, c, d] = [-17.42, -6.91, -16.62, -7.13],
    sill = 0.29;
  const F = face([b, c], [a, c]),
    sideA = face([a, c], [a, d]),
    sideB = face([b, d], [b, c]);
  for (const side of [F, sideA, sideB]) {
    arcades(out, side, [side.length * 0.361, side.length * 0.731], 1.28, 3.37, 5.25, sill, level);
    shell(out, 'masonry', side, 0, side.length, 5.22, 7.91, -0.57, 0.21, wall);
    if (level > 0) {
      slab(out, 'cutstone', side, 5.26, 0.172, 0.17, trim);
      slab(out, 'cutstone', side, 7.59, 0.207, 0.211, trim);
      const front = { ...side, P: (u, y, d = 0) => side.P(u, y, d + 0.21) };
      for (const u of [side.length * 0.365, side.length * 0.728])
        for (const t of [-0.27, 0.27]) window(out, front, u + t, 5.87, 0.34, 1.03, level, 'round');
    }
    if (level >= 2)
      for (let u = 0.39; u < side.length - 0.32; u += 0.39)
        shell(out, 'cutstone', side, u - 0.07, u + 0.07, 7.31, 7.58, -0.016, 0.162, trim);
  }
  const pt = (x, z) => P(x, 7.93, z),
    k = P((a + b) * 0.5, 11.97, -12.21),
    l = P((a + b) * 0.5, 11.97, -11.5);
  tri(out, 'tile', pt(b, c - 0.24), pt(a, c - 0.24), k, clay);
  quad4(out, 'tile', pt(a, c - 0.24), pt(a, d + 0.2), l, k, clay);
  quad4(out, 'tile', pt(b, d + 0.2), pt(b, c - 0.24), k, l, burnt);
  tri(out, 'tile', pt(a, d + 0.2), pt(b, d + 0.2), l, burnt);
  box(out, 'footing', a, b, c, d, -0.21, sill, foundation);
  if (level > 0)
    for (const u of [F.length * 0.361, F.length * 0.731]) {
      shell(out, 'cutstone', F, u - 1.26, u + 1.26, -0.29, -0.022, -0.01, 0.65, trim);
      shell(out, 'cutstone', F, u - 1.24, u + 1.24, -0.024, 0.222, -0.016, 0.38, trim);
    }
  const Gate = face([b + 0.05, d], [a - 0.06, d]);
  const mid = Gate.length * 0.51;
  window(out, Gate, mid, 0.44, 2.81, 4.07, level, 'round', wood);
  for (let i = 0; i < [2, 4, 7, 9][level]; i++) {
    const r = 1.43 + i * 0.19,
      dep = 0.22 + i * 0.086;
    archBand(
      out,
      Gate,
      mid,
      2.82,
      r,
      0.151,
      dep,
      i % 3 ? trim : old,
      level === 3 ? 30 : level === 2 ? 17 : 10,
    );
    if (level > 0)
      for (const u of [mid - r - 0.08, mid + r + 0.08])
        shell(out, 'cutstone', Gate, u - 0.079, u + 0.08, 0.43, 2.86, 0.05, dep + 0.053, trim);
  }
}

function build(out, level) {
  const base = level < 2 ? site.baseOutline : site.ring;
  volume(out, 'footing', base, -7.4, 0.255, foundation);
  basilicaNave(out, level);
  westFront(out, level);
  chancel(out, level);
  northPorch(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
