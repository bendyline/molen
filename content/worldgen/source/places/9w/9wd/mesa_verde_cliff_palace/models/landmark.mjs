import { readFileSync } from 'node:fs';
import {
  edge,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rock: surface('foundation', 'stone_sandstone_raw', 0.985),
  stone: surface('wall', 'stone_sandstone', 0.96),
  rubble: surface('foundation', 'stone_sandstone', 0.99),
  trail: surface('foundation', 'gravel', 0.985),
  wood: surface('trim', 'wood_plain', 0.92),
};

const { nativeOffsets, profiles } = JSON.parse(
  readFileSync(new URL('../cliff-plan.json', import.meta.url), 'utf8'),
);
const C = palette({
  shale: 'a79278',
  rockLight: 'ba9b72',
  weather: '9d856b',
  stain: '806a50',
  mellow: 'b49772',
  ceiling: '9f805b',
  lip: 'c6a276',
  bench: 'a7967e',
  honey: 'c7ab8a',
  chalk: 'd3bea3',
  adobe: 'baa48c',
  warm: 'bfa386',
  blush: 'b69c82',
  mortar: '9a856d',
  rubble: 'aa9d8b',
  earth: 'a39483',
  wood: '493d30',
});
const lim = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const rgbMix = (a, b, t) => lerp(a, b, t);
const noise = (a, b, c) =>
  (((Math.imul(a + 691, 713783) ^ Math.imul(b + 211, 213019) ^ Math.imul(c + 97, 650541)) >>> 0) %
    10427) /
  10427;

function profileAt(z) {
  const index = Math.max(0, profiles.findIndex((p) => p.z >= z) - 1);
  const [a, b] = profiles.slice(index, index + 2);
  const t = lim((z - a.z) / (b.z - a.z), 0, 1);
  return {
    z,
    trailX: mix(a.trailX, b.trailX, t),
    base: mix(a.base, b.base, t),
    native: lerp(a.native, b.native, t),
  };
}

function stock(p, d) {
  const index = Math.max(0, nativeOffsets.findIndex((v) => v >= d) - 1);
  const t = lim(
    (d - nativeOffsets[index]) / (nativeOffsets[index + 1] - nativeOffsets[index]),
    0,
    1,
  );
  return mix(p.native[index], p.native[index + 1], t);
}

const p3 = (d, y, z) => [profileAt(z).trailX + d, y, z];
const ledge = (d, z) => profileAt(z).base + lim(d - 5, 0, 13) * 0.089;
const plane = ([x, y, z]) => [x, z];

function cutProfile(p, tier) {
  const age = lim(Math.min((p.z + 31) / 5, (48 - p.z) / 7), 0, 1);
  const curl = 0.86 * Math.sin(p.z * 0.21) + 0.27 * Math.cos(p.z * 0.54);
  const crown =
    0.76 * Math.sin(p.z * 0.19) + 0.48 * Math.cos(p.z * 0.13) + 0.37 * Math.sin(p.z * 0.47);
  const relief = [
    [-9, stock(p, -9), 'shale'],
    [-5.6, Math.min(stock(p, -5.6), p.base - 3.3), 'shale'],
    [-0.79, p.base - 0.15, 'bench'],
    [0.8, p.base - 0.12, 'earth'],
    [2.7, p.base + 0.06, 'earth'],
    [4.8, p.base + 0.02, 'earth'],
    [8.1, p.base + 0.29, 'bench'],
    [12.0, p.base + 0.7, 'bench'],
    [15.3, p.base + 1.1, 'shale'],
    [17.5 + curl * 0.35, p.base + 2.02, 'shale'],
    [19.3 + curl * 0.54, p.base + 3.47, 'stain'],
    [19.8 + curl * 0.57, p.base + 6.61 + crown * 0.31, 'weather'],
    [19.4 + curl * 0.5, p.base + 9.13 + crown * 0.45, 'weather'],
    [18.2 + curl * 0.7, p.base + 10.7 + crown * 0.61, 'ceiling'],
    [14.9 + curl * 0.7, p.base + 11.6 + crown * 0.67, 'ceiling'],
    [10.2 + curl * 0.64, p.base + 12.63 + crown * 0.74, 'stain'],
    [6.9 + curl * 0.53, p.base + 12.65 + crown * 0.81, 'ceiling'],
    [4.7 + curl * 0.7, p.base + 12.22 + crown * 0.94, 'rockLight'],
    [3.1 + curl * 0.81, p.base + 13.05 + crown, 'lip'],
    [3.37 + curl * 0.81, p.base + 14.08 + crown, 'weather'],
    [3.8 + curl * 0.75, p.base + 15.51 + crown * 0.87, 'rockLight'],
    [4.7 + curl * 0.73, p.base + 17.05 + crown * 0.79, 'lip'],
    [6.22 + curl * 0.58, p.base + 18.07 + crown * 0.57, 'weather'],
    [8.72 + curl * 0.41, Math.max(p.base + 19.8, stock(p, 8.72)), 'rockLight'],
    [12.0, stock(p, 12), 'shale'],
    [16.0, stock(p, 16), 'shale'],
    [23.0, stock(p, 23), 'weather'],
    [30, stock(p, 30), 'shale'],
  ];
  const keep =
    tier === 0
      ? [0, 3, 6, 10, 13, 18, 21, 24, 27]
      : tier === 1
        ? [0, 1, 2, 3, 5, 7, 9, 10, 11, 13, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]
        : relief.map((_, i) => i);
  return keep.map((i) => {
    const [depth, height, material] = relief[i];
    const d = i <= 3 ? depth : mix(mix(0.8, 30, (i - 3) / (relief.length - 4)), depth, age);
    const grade = mix(stock(p, d), height, age);
    return { point: [p.trailX + d, grade, p.z], material, i };
  });
}

function rockhood(out, tier) {
  const rings = profiles.map((p) => cutProfile(p, tier));
  for (let j = 1; j < rings.length; j++) {
    const prior = rings[j - 1],
      next = rings[j];
    for (let i = 1; i < prior.length; i++) {
      const a = prior[i - 1],
        b = prior[i],
        c = next[i],
        d = next[i - 1];
      const slot = b.i === 3 ? 'trail' : 'rock';
      const tone = rgbMix(C[b.material], C.mellow, noise(j, i, 51) * 0.28);
      const dx = b.point[0] - a.point[0],
        dy = b.point[1] - a.point[1];
      const toward = [-dy, dx, 0];
      face(out, slot, [a.point, b.point, c.point], toward, tone);
      face(out, slot, [a.point, c.point, d.point], toward, rgbMix(tone, C.shale, 0.06));
    }
    seam(out, prior[0].point, next[0].point, [-1, 0, 0]);
    seam(out, prior.at(-1).point, next.at(-1).point, [1, 0, 0]);
  }
  for (const [ring, normal] of [
    [rings[0], [0, 0, -1]],
    [rings.at(-1), [0, 0, 1]],
  ]) {
    for (let i = 1; i < ring.length; i++) {
      seam(out, ring[i - 1].point, ring[i].point, normal, 3.8);
      seam(
        out,
        ring[i - 1].point,
        ring[i].point,
        normal.map((v) => -v),
        3.8,
      );
    }
  }
}

function seam(out, a, b, normal, depth = 1.18) {
  const seal = (p) => [p[0], p[1] - depth, p[2]];
  face(out, 'rock', [a, b, seal(b), seal(a)], normal, C.shale);
}

const rim = [
  // [south start, south end, depth, standing height], exposed west retaining edges
  [-28, -19, 4.3, 1.66],
  [-19, -12, 3.55, 2.1],
  [-12, -4, 3.5, 1.28],
  [-4, 4, 3.55, 1.44],
  [4, 13, 3.27, 1.67],
  [13, 20, 3.62, 1.39],
  [20, 29, 4.37, 1.8],
  [29, 36, 4.54, 1.26],
  [36, 42, 5.47, 0.88],
];
// Photo-scaled visible courts and terraces in north-to-south groups.
// Each is [front depth, rear depth, north edge, south edge, surviving crest, parapet breakup].
const ranges = [
  [6.9, 11.0, -28.0, -22.0, 2.85, 0.74],
  [9.7, 15.5, -25.8, -19.4, 4.64, 0.34],
  [11.2, 16.7, -20.5, -15.3, 3.55, 0.48],
  [5.6, 9.0, -20.0, -15.6, 1.93, 0.59],
  [7.2, 11.8, -17.2, -11.8, 2.47, 0.32],
  [13.1, 17.0, -16.0, -10.2, 3.37, 0.57],
  [6.2, 9.8, -10.2, -6.4, 1.89, 0.48],
  [12.1, 16.2, -10.8, -6.5, 4.59, 0.31],
  [11.3, 16.8, -6.8, -2.5, 4.9, 0.39],
  [6.9, 10.2, 0.4, 3.7, 2.71, 0.32],
  [12.1, 16.8, -1.2, 3.6, 3.54, 0.31],
  [12.0, 16.5, 3.8, 8.0, 3.43, 0.33],
  [7.4, 11.3, 5.9, 9.8, 3.4, 0.56],
  [8.6, 12.9, 10.1, 14.45, 4.69, 0.41],
  [12.3, 16.8, 9.5, 16.0, 4.76, 0.37],
  [7.2, 10.7, 15.8, 19.7, 3.75, 0.59],
  [13.8, 17.0, 15.2, 19.1, 4.64, 0.48],
  [12.7, 16.9, 26.0, 29.8, 4.79, 0.37],
  [6.3, 10.7, 26.7, 31.0, 2.68, 0.67],
  [10.1, 14.5, 29.4, 33.8, 5.03, 0.63],
  [13.1, 17.6, 33.6, 38.6, 3.86, 0.47],
  [6.9, 11.0, 34.4, 38.8, 1.78, 0.39],
  [8.9, 14.2, 38.3, 42.8, 2.05, 0.63],
];
// Position, approximate radius, and relative wall crest from the visible roofless rings.
const rings = [
  [7.2, -24.6, 2.08, 1.14],
  [7.1, -13.4, 2.0, 1.45],
  [9.0, -6.2, 2.4, 1.44],
  [6.35, -0.14, 1.97, 1.3],
  [7.2, 6.3, 2.2, 1.81],
  [5.94, 12.1, 1.84, 1.46],
  [7.42, 21.7, 2.6, 1.71],
  [6.8, 25.6, 1.65, 1.12],
  [7.7, 32.5, 1.64, 0.92],
  [5.9, 37.3, 1.57, 0.76],
];
const tones = [C.honey, C.chalk, C.adobe, C.warm, C.blush];
function blockFace(out, w, from, to, base, height, t, seed, tier) {
  if (height < 0.045 || to - from < 0.035) return;
  const color = tones[Math.floor(noise(t, seed, 33) * tones.length)];
  const point = (x, y, d = 0) => w.p(x, base + y, d);
  face(
    out,
    tier < 2 ? 'stone' : 'rubble',
    [point(from, 0), point(to, 0), point(to, height), point(from, height)],
    w.normal,
    tier < 2 ? color : C.mortar,
  );
  if (tier < 2) return;
  const n = Math.max(1, Math.round((to - from) / (tier === 3 ? 0.53 : 1.05)));
  const rows = Math.max(1, Math.round(height / (tier === 3 ? 0.255 : 0.46)));
  for (let j = 0; j < rows; j++) {
    let x = from;
    for (let k = 0; k < n; k++) {
      const r = noise(seed, t + j, k),
        next = k === n - 1 ? to : from + ((k + 1 + (r - 0.5) * 0.53) * (to - from)) / n;
      const a = x + 0.012,
        b = next - 0.012,
        low = (j * height) / rows + 0.012,
        high = ((j + 1) * height) / rows - 0.012;
      const c = tones[Math.floor(r * tones.length)];
      if (tier === 2) {
        face(
          out,
          'stone',
          [
            point(a, low, 0.012),
            point(b, low, 0.012),
            point(b, high, 0.012),
            point(a, high, 0.012),
          ],
          w.normal,
          c,
        );
      } else {
        const m = point((a + b) / 2, (low + high) / 2, 0.027);
        const corner = [
          point(a, low, 0.004),
          point(b, low, 0.004),
          point(b, high, 0.004),
          point(a, high, 0.004),
        ];
        corner.forEach((p, i) => {
          face(
            out,
            'stone',
            [m, p, corner[(i + 1) % 4]],
            w.normal,
            rgbMix(c, C.mortar, noise(i, j, k) * 0.11),
          );
        });
      }
      x = next;
    }
  }
}

function wallBand(out, a, b, bottom, centerTop, tier, seed, voids = [], depth = 0.36) {
  const w = edge(a, b, -1);
  const length = w.length;
  const strips = [
    ...new Set([0, length, ...voids.flatMap(([left, right]) => [left * length, right * length])]),
  ].sort((p, q) => p - q);
  const cuts = [
    ...new Set([
      bottom,
      centerTop,
      ...voids.flatMap(([, , floor, head]) => [bottom + floor, bottom + head]),
    ]),
  ].sort((p, q) => p - q);
  for (let s = 1; s < strips.length; s++) {
    const from = strips[s - 1],
      to = strips[s];
    for (let y = 1; y < cuts.length; y++) {
      const lo = cuts[y - 1],
        hi = cuts[y],
        center = (from + to) / (2 * length),
        h = (lo + hi) * 0.5 - bottom;
      if (!voids.some(([l, r, b, t]) => center > l && center < r && h > b && h < t))
        blockFace(out, w, from, to, lo, hi - lo, s, seed + y, tier);
    }
  }
  const inside = Object.assign({}, w, {
    p: (u, y, d = 0) => w.p(u, y, -depth - d),
    normal: w.normal.map((v) => -v),
  });
  for (let s = 1; tier > 0 && s < strips.length; s++) {
    const u = strips[s - 1],
      v = strips[s];
    for (let y = 1; y < cuts.length; y++) {
      const lo = cuts[y - 1],
        hi = cuts[y],
        center = (u + v) / (2 * length),
        h = (lo + hi) * 0.5 - bottom;
      if (!voids.some(([l, r, b, t]) => center > l && center < r && h > b && h < t))
        face(
          out,
          'stone',
          [inside.p(u, lo), inside.p(v, lo), inside.p(v, hi), inside.p(u, hi)],
          inside.normal,
          C.warm,
        );
    }
  }
  face(
    out,
    'rubble',
    [
      w.p(0, centerTop),
      w.p(length, centerTop),
      inside.p(length, centerTop),
      inside.p(0, centerTop),
    ],
    up,
    C.rubble,
  );
  for (const [l, r, lo, hi] of voids) {
    const u = l * length,
      v = r * length,
      a = bottom + lo,
      b = bottom + hi;
    face(out, 'rubble', [w.p(u, a), w.p(v, a), inside.p(v, a), inside.p(u, a)], up, C.honey);
    face(
      out,
      'rubble',
      [w.p(u, b), w.p(v, b), inside.p(v, b), inside.p(u, b)],
      [0, -1, 0],
      C.mortar,
    );
    for (const [d, sign] of [
      [u, 1],
      [v, -1],
    ]) {
      const normal = [
        (w.p(1, 0)[0] - w.p(0, 0)[0]) * sign,
        0,
        (w.p(1, 0)[2] - w.p(0, 0)[2]) * sign,
      ];
      face(out, 'stone', [w.p(d, a), inside.p(d, a), inside.p(d, b), w.p(d, b)], normal, C.warm);
    }
  }
}

function room(out, spec, tier, i) {
  const [front, back, north, south, height, chip] = spec;
  const base = Math.min(ledge(front, north), ledge(front, south)) - 0.26;
  const B = [
    [front, north],
    [front, south],
    [back, south],
    [back, north],
  ];
  for (let j = 0; j < 4; j++) {
    const [d0, z0] = B[j],
      [d1, z1] = B[(j + 1) % 4];
    const segments = tier >= 2 && j !== 3 && i % 3 !== 1 ? 3 : 1;
    for (let m = 0; m < segments; m++) {
      const a = plane(p3(mix(d0, d1, m / segments), 0, mix(z0, z1, m / segments)));
      const b = plane(p3(mix(d0, d1, (m + 1) / segments), 0, mix(z0, z1, (m + 1) / segments)));
      const relief = j === 0 ? height : height * (j === 1 ? 0.94 : 0.79);
      const top = base + relief - chip * (m === 1 ? 0.72 : noise(i, j, m) * 0.4);
      const openings =
        tier > 0 && j === 0 && m === Math.floor(segments / 2) && top > base + 2.15 && i % 4 !== 0
          ? [[0.26, 0.7, 0.85, 1.48]]
          : [];
      wallBand(out, a, b, base, top, tier, i * 17 + j * 3 + m, openings);
    }
  }
}

function round(out, d, z, r, wall, tier, idx, raised = false) {
  const n = tier === 0 ? 8 : tier === 1 ? 12 : tier === 2 ? 18 : 26;
  const base = ledge(d, z) - (raised ? 0.32 : 0.24);
  const at = (f, s = 0) => {
    const a = (2 * Math.PI * f) / n;
    return plane(p3(d + (r + s) * Math.cos(a), 0, z + (r + s) * Math.sin(a)));
  };
  for (let i = 0; i < n; i++) {
    const a = at(i + 1),
      b = at(i);
    const uneven = (raised ? 0.19 : 0.095) * noise(idx, i, 5) + 0.065 * Math.sin(i * 0.75);
    wallBand(
      out,
      a,
      b,
      base,
      base + wall + uneven,
      tier,
      idx * 113 + i,
      raised && tier > 0 && i === Math.floor(n * 0.5) ? [[0.22, 0.77, 1.72, 2.37]] : [],
      raised ? 0.46 : 0.36,
    );
  }
}

function squareTower(out, tier) {
  const n = 21.2,
    s = 25.7,
    d = 11.0,
    b = 15.6;
  const floor = ledge(d, (n + s) * 0.5) - 0.35,
    top = floor + 8.65;
  for (const [i, [a, c, h]] of [
    [[d, n], [d, s], top],
    [[d, s], [b, s], top - 0.23],
    [[b, s], [b, n], top - 0.22],
    [[b, n], [d, n], top - 0.15],
  ].entries()) {
    const openings =
      i === 0 && tier > 0
        ? [
            [0.18, 0.38, 0.72, 1.55],
            [0.48, 0.7, 2.95, 3.81],
            [0.28, 0.44, 5.04, 5.79],
            [0.48, 0.65, 6.68, 7.42],
          ]
        : i === 1 && tier > 1
          ? [
              [0.25, 0.43, 4.01, 4.7],
              [0.27, 0.41, 6.75, 7.32],
            ]
          : [];
    wallBand(
      out,
      plane(p3(a[0], 0, a[1])),
      plane(p3(c[0], 0, c[1])),
      floor,
      h,
      tier,
      200 + i,
      openings,
      0.47,
    );
  }
}

function capFloor(out, outline, datum, slot, tone) {
  const indices = earcut(outline.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < indices.length; i += 3)
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((k) => [outline[k][0], datum, outline[k][2]]),
      up,
      tone,
    );
}

function terrace(out, a, b, d, h, tier, i) {
  const base = Math.min(ledge(d, a), ledge(d, b)) - 0.3;
  const top = base + h;
  const surround = [
    p3(d, top, a),
    p3(d, top, b),
    p3(d + 2.0, top, b - 0.38),
    p3(d + 2.25, top, a + 0.38),
  ];
  capFloor(out, surround, top, 'trail', C.earth);
  wallBand(out, plane(surround[0]), plane(surround[1]), base - 0.55, top, tier, 313 + i);
  if (tier > 0) {
    wallBand(
      out,
      plane(surround[1]),
      plane(surround[2]),
      base - 0.55,
      top,
      tier,
      402 + i,
      [],
      0.31,
    );
    wallBand(
      out,
      plane(surround[3]),
      plane(surround[0]),
      base - 0.55,
      top,
      tier,
      440 + i,
      [],
      0.31,
    );
  }
}

function boulder(out, d, z, width, depth, h, i) {
  const y = ledge(d, z) - 0.13;
  const a = p3(d - width * 0.51, y, z - depth * 0.52),
    b = p3(d + width * 0.39, y, z - depth * 0.47);
  const c = p3(d + width * 0.51, y, z + depth * 0.38),
    e = p3(d - width * 0.32, y, z + depth * 0.5);
  const head = p3(d + width * 0.1, y + h, z + depth * 0.048),
    crest = p3(d + width * 0.18, y + h * 0.81, z - depth * 0.26);
  const faces = [
    [a, b, crest],
    [a, crest, head],
    [b, c, crest],
    [c, head, crest],
    [c, e, head],
    [e, a, head],
  ];
  faces.forEach((tri, k) => {
    const toward = tri[0].map(
      (v, j) => (v + tri[1][j] + tri[2][j]) / 3 - [d + profileAt(z).trailX, y + 0.1, z][j],
    );
    face(out, 'rock', tri, toward, rgbMix(C.shale, C.rockLight, noise(i, k, 3)));
  });
}

function ladders(out) {
  for (const [d, z, height] of [
    [6.2, 7.17, 1.88],
    [7.15, 19.23, 1.71],
  ]) {
    const y = ledge(d, z);
    const P = (s, h) => p3(d + h * 0.36, y + h, z + s);
    for (const offset of [-0.31, 0.31]) {
      face(
        out,
        'wood',
        [
          P(offset - 0.035, 0),
          P(offset + 0.035, 0),
          P(offset + 0.035, height),
          P(offset - 0.035, height),
        ],
        [-1, 0, 0],
        C.wood,
      );
    }
    for (let h = 0.25; h < height; h += 0.25) {
      face(
        out,
        'wood',
        [P(-0.32, h - 0.021), P(0.32, h - 0.021), P(0.32, h + 0.021), P(-0.32, h + 0.021)],
        [-1, 0, 0],
        C.wood,
      );
    }
  }
}

function build(out, tier) {
  rockhood(out, tier);
  squareTower(out, tier);
  round(out, 11.7, -2.2, 1.57, 5.64, tier, 51, true);
  ranges
    .filter((_, i) => tier > 0 || [0, 1, 3, 5, 7, 13, 14, 16, 21].includes(i))
    .forEach((range, i) => {
      room(out, range, tier, i);
    });
  rings
    .filter((_, i) => tier > 0 || (i < 8 && i % 2 === 0))
    .forEach(([d, z, r, h], i) => {
      round(out, d, z, r, h, tier, i);
    });
  rim
    .filter((_, i) => tier > 0 || i % 2 === 0)
    .forEach(([a, b, d, h], i) => {
      terrace(out, a, b, d, h, tier, i);
    });
  if (tier > 1) {
    const rocks = [
      [7.4, -26, 1.9, 2.6, 1.7],
      [8.7, -19, 2.4, 2.0, 1.45],
      [7.8, -11.8, 2.5, 2.3, 1.65],
      [11.8, 14.1, 2.5, 2.2, 2.47],
      [8.7, 17.1, 3.2, 2.7, 2.7],
      [7.5, 17.9, 1.6, 1.7, 1.6],
      [14.4, 31.9, 2.6, 2.1, 2.5],
      [9.24, 39.8, 2, 2.2, 1.6],
    ];
    rocks.forEach(([d, z, w, l, h], i) => {
      boulder(out, d, z, w, l, h, i);
    });
    ladders(out);
  }
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['rock'], grade: -22, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['rock'], grade: -22, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['rock'], grade: -22, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['rock'], grade: -22, maxTriangles: 64000 });
export const buildMaster = buildCloseup;
