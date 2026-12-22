import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  cap,
  edge,
  face,
  floorSampler,
  mix,
  palette,
  rect,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: surface('foundation', 'stone_sandstone_raw', 0.96),
  dome: surface('roof', 'stone_sandstone_raw', 0.94),
  metal: surface('trim', 'metal_painted', 0.83, 0.12),
};
const colors = palette({
  base: 'b3a083',
  floor: 'b8aa93',
  shaft: 'c8aa7b',
  bright: 'd1b88c',
  court: 'b8996b',
  trim: 'cbb187',
  carving: 'a68b62',
  shadow: 'aa8f66',
  ceiling: 'b59871',
  roof: 'a4a4a0',
  ash: '828583',
  whitish: 'c6c1af',
  buff: 'aaa28d',
  steel: '505657',
});
const [east, south] = site.axes;
const stock = floorSampler(site.gradeGrid);
const tau = Math.PI * 2;
const up = [0, 1, 0];
const down = [0, -1, 0];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const position = ([x, z], y) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const point = (center, r, a) => [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
const flat = ([x, , z]) => [x, z];
const grade = (p) => stock(flat(position(p, 0)));
const center = [0, 0];
const oct = Math.PI / 8;
const base = 3.27;
const deck = 0.49;
const outerRoof = [
  [3.64, 2.83],
  [4.05, 2.52],
  [4.45, 2.11],
  [4.82, 1.65],
  [5.14, 1.19],
  [5.43, 0.7],
  [5.59, 0.33],
  [5.65, 0.15],
];
const ringPoints = (p, y, r, n, phase = oct) =>
  Array.from({ length: n }, (_, i) => position(point(p, r, phase + (tau * i) / n), y));
const normal = (a, y = 0) => position([Math.cos(a), Math.sin(a)], y);
function roundBand(out, slot, p, profile, n, phase, color, inward = false) {
  for (let j = 1; j < profile.length; j++) {
    const [y0, r0] = profile[j - 1];
    const [y1, r1] = profile[j];
    const a = ringPoints(p, y0, r0, n, phase),
      b = ringPoints(p, y1, r1, n, phase);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        angle = phase + (tau * (i + 0.5)) / n;
      const nrm = y1 === y0 ? (r0 > r1 ? up : down) : normal(angle);
      const facing = inward ? nrm.map((v) => -v) : nrm;
      face(
        out,
        slot,
        [a[i], a[k], b[k], b[i]],
        facing,
        typeof color === 'function' ? color(j, i) : color,
      );
    }
  }
}
function slab(out, outline, bottom, top, color) {
  const q = outline.map((p) => flat(position(p, 0)));
  const verts = outline.map((p) => position(p, top));
  for (let i = 0; i < q.length; i++) {
    const j = (i + 1) % q.length;
    face(
      out,
      'stone',
      [
        position(outline[i], bottom(outline[i])),
        position(outline[j], bottom(outline[j])),
        verts[j],
        verts[i],
      ],
      edge(q[i], q[j]).normal,
      color,
    );
  }
  cap(out, 'stone', q, top, color);
}
function plinth(out, lod) {
  const loop = (radius) =>
    Array.from({ length: 8 }, (_, i) => point(center, radius, oct + (i * Math.PI) / 4));
  slab(out, loop(base), (p) => grade(p) - 0.11, deck, lod === 0 ? colors.base : colors.floor);
  if (lod > 0) {
    const q = loop(base).map((p) => flat(position(p, 0)));
    for (let i = 0; i < 8; i++) {
      const w = edge(q[i], q[(i + 1) % 8]);
      const n = lod === 1 ? 3 : 5;
      for (let j = 0; j < n; j++) {
        const a = (w.length * j) / n + 0.006,
          b = (w.length * (j + 1)) / n - 0.006;
        const y = Math.max(stock(flat(w.p(a, 0))), stock(flat(w.p(b, 0)))) + 0.026;
        if (deck - y > 0.051)
          trimBlock(
            out,
            'stone',
            w,
            a,
            b,
            y,
            deck - 0.018,
            0.001,
            0.017,
            tint(colors.base, colors.carving, ((i + j) % 5) * 0.05),
          );
      }
    }
  }
}
function bracket(out, p, lod) {
  const profile =
    lod === 0
      ? [
          [2.84, 0.2],
          [3.22, 0.35],
        ]
      : lod === 1
        ? [
            [2.76, 0.23],
            [3.02, 0.39],
            [3.22, 0.41],
          ]
        : [
            [2.76, 0.23],
            [2.8, 0.26],
            [2.84, 0.28],
            [2.92, 0.335],
            [3.04, 0.4],
            [3.13, 0.43],
            [3.22, 0.41],
          ];
  roundBand(out, 'stone', p, profile, lod < 2 ? 4 : 8, Math.PI / 4, colors.bright);
  if (lod >= 2) {
    const arms = [
      [0.27, 0],
      [0, 0.27],
      [-0.27, 0],
      [0, -0.27],
    ];
    for (const [x, z] of arms) {
      beam(
        out,
        'stone',
        position([p[0] + x * 0.4, p[1] + z * 0.4], 2.84),
        position([p[0] + x * 1.22, p[1] + z * 1.22], 3.07),
        0.12,
        0.18,
        colors.trim,
      );
    }
  }
}
function column(out, p, lod, side) {
  const n = [6, 6, 10, 12][lod];
  const shade = tint(colors.shaft, colors.bright, (side % 3) * 0.12);
  if (lod === 0) {
    roundBand(
      out,
      'stone',
      p,
      [
        [deck, 0.27],
        [0.75, 0.23],
        [2.84, 0.19],
      ],
      n,
      oct,
      shade,
    );
  } else {
    roundBand(
      out,
      'stone',
      p,
      [
        [deck, 0.35],
        [0.58, 0.35],
        [0.61, 0.282],
        [1.03, 0.264],
        [1.15, 0.232],
      ],
      4,
      Math.PI / 4,
      colors.court,
    );
    roundBand(
      out,
      'stone',
      p,
      [
        [1.15, 0.205],
        [2.6, 0.179],
        [2.645, 0.216],
        [2.69, 0.225],
        [2.74, 0.208],
        [2.79, 0.22],
      ],
      n,
      oct,
      shade,
    );
    const courses =
      lod === 1 ? [1.29, 1.87, 2.45] : [1.19, 1.38, 1.56, 1.76, 1.96, 2.16, 2.36, 2.53];
    for (const [i, y] of courses.entries()) {
      const r = 0.226 - i * 0.004;
      const width = i % 2 === 0 ? 0.055 : 0.079;
      roundBand(
        out,
        'stone',
        p,
        [
          [y, r - 0.023],
          [y + 0.012, r],
          [y + width, r],
          [y + width + 0.012, r - 0.023],
        ],
        n,
        oct,
        (k) => (k === 2 ? colors.trim : colors.shadow),
      );
      if (lod >= 2)
        for (let j = 0; j < n; j++) {
          const a = oct + (tau * j) / n,
            s = lod === 2 ? 0.034 : 0.045;
          const leaf = position(point(p, r + 0.001, a), y + 0.021);
          const tip = position(point(p, r + 0.018, a), y + width * 0.57);
          const right = position(point(p, r + 0.01, a + s * 4), y + width * 0.92);
          const left = position(point(p, r + 0.01, a - s * 4), y + width * 0.92);
          face(out, 'stone', [leaf, right, tip, left], normal(a), colors.carving);
        }
    }
  }
  bracket(out, p, lod);
}
function outsideDome(out, lod) {
  const n = [16, 24, 40, 64][lod];
  const profile = lod === 0 ? [outerRoof[0], outerRoof[2], outerRoof[4], outerRoof[7]] : outerRoof;
  const crown = (j, i) => {
    const a = i / n,
      cloud =
        (a > 0.04 && a < 0.26 && j < 5) || (a > 0.66 && a < 0.78 && j >= 4) || (a > 0.84 && j < 2);
    const west = a > 0.28 && a < 0.58;
    return tint(
      cloud ? colors.whitish : west ? colors.ash : colors.roof,
      colors.buff,
      0.06 + ((i * 7 + j * 3) % 9) * 0.013,
    );
  };
  roundBand(out, 'dome', center, profile, n, oct, crown);
  const finial =
    lod === 0
      ? [
          [5.62, 0.18],
          [5.96, 0.04],
        ]
      : [
          [5.62, 0.23],
          [5.69, 0.23],
          [5.73, 0.13],
          [5.82, 0.105],
          [5.86, 0.139],
          [5.99, 0.124],
          [6.05, 0.075],
          [6.105, 0.067],
          [6.12, 0.033],
        ];
  roundBand(out, 'stone', center, finial, lod === 0 ? 8 : 16, oct, colors.trim);
  cap(
    out,
    'stone',
    ringPoints(center, finial.at(-1)[0], finial.at(-1)[1], 8).map(flat),
    finial.at(-1)[0],
    colors.bright,
  );
}
function underside(out, lod) {
  const n = [8, 12, 32, 48][lod],
    thickness = lod < 2 ? 0 : 0.036;
  const circles = [
    [3.26, 2.435],
    [3.49, 2.435],
    [3.63, 2.195],
    [3.81, 1.97],
    [3.985, 1.73],
    [4.16, 1.5],
    [4.345, 1.26],
    [4.51, 1.035],
    [4.68, 0.8],
    [4.84, 0.565],
    [5.0, 0.355],
    [5.2, 0.195],
    [5.355, 0.11],
  ];
  const steps = lod < 2 ? circles.filter((_, i) => i % (lod === 0 ? 4 : 2) === 0) : circles;
  const profiles = steps.flatMap(([y, r], i) =>
    i === 0 || i === steps.length - 1 || !thickness
      ? [[y, r]]
      : [
          [y - 0.047, r + 0.065],
          [y - 0.047, r],
          [y + 0.014, r],
        ],
  );
  roundBand(
    out,
    'stone',
    center,
    profiles,
    n,
    oct,
    (j, i) => tint(colors.ceiling, colors.shadow, (j % 3) * 0.08 + (i % 4) * 0.035),
    true,
  );
  if (lod >= 2)
    for (const [y, r] of circles.slice(1, -1)) {
      for (let i = 0; i < n; i++) {
        const a = oct + (tau * (i + 0.48)) / n,
          s = 1.9 / n;
        const q = (ang, Y, R) => position(point(center, R, ang), Y);
        face(
          out,
          'stone',
          [
            q(a - s, y - 0.038, r - 0.004),
            q(a + s, y - 0.038, r - 0.004),
            q(a, y + 0.008, r - 0.016),
          ],
          normal(a, -0.6).map((v, k) => (k === 1 ? v : -v)),
          tint(colors.carving, colors.ceiling, (i % 5) * 0.055),
        );
      }
    }
  if (lod > 0) {
    const knop = [
      [4.99, 0.04],
      [5.08, 0.135],
      [5.16, 0.168],
      [5.24, 0.109],
      [5.355, 0.167],
    ];
    roundBand(out, 'stone', center, knop, lod === 1 ? 8 : 16, oct, colors.carving);
  }
}
function eaves(out, lod) {
  roundBand(
    out,
    'stone',
    center,
    [
      [3.12, 3.11],
      [3.22, 3.29],
      [3.33, 3.26],
      [3.54, 2.96],
      [3.56, 2.98],
      [3.63, 2.99],
      [3.74, 2.99],
      [3.78, 2.95],
      [3.78, 2.75],
    ],
    8,
    oct,
    (j, i) => tint(j === 3 ? colors.trim : colors.shaft, colors.shadow, (i % 3) * 0.08),
  );
  roundBand(
    out,
    'stone',
    center,
    [
      [3.12, 3.11],
      [3.12, 2.435],
      [3.31, 2.435],
    ],
    8,
    oct,
    colors.ceiling,
  );
  if (lod === 0) return;
  const q = ringPoints(center, 3.75, 2.99, 8).map(flat);
  for (let i = 0; i < 8; i++) {
    const w = edge(q[i], q[(i + 1) % 8]);
    const n = lod === 1 ? 4 : 12;
    for (let j = 0; j < n; j++) {
      const u = (w.length * (j + 0.5)) / n,
        half = (w.length / n) * 0.465;
      const crest = [
        [u - half, 3.7],
        [u + half, 3.7],
        [u + half, 3.82],
        [u + 0.59 * half, 3.9],
        [u, 3.945],
        [u - 0.59 * half, 3.9],
        [u - half, 3.82],
      ];
      const a = crest.map(([x, y]) => w.p(x, y, 0.018)),
        b = crest.map(([x, y]) => w.p(x, y, -0.09));
      face(out, 'stone', a, w.normal, tint(colors.trim, colors.shadow, (j % 4) * 0.05));
      face(
        out,
        'stone',
        b,
        w.normal.map((v) => -v),
        colors.ceiling,
      );
      for (let k = 0; k < crest.length; k++) {
        const next = (k + 1) % crest.length;
        face(out, 'stone', [a[k], a[next], b[next], b[k]], k > 1 && k < 6 ? up : down, colors.trim);
      }
      if (lod >= 2)
        trimBlock(
          out,
          'stone',
          w,
          u - 0.017,
          u + 0.017,
          3.602,
          3.681,
          0.009,
          0.032,
          colors.carving,
        );
    }
  }
}
function cenotaph(out, x, z, width, len, height, lod) {
  const top = deck + height;
  const footprint = (w, l) => rect(x - w / 2, z - l / 2, x + w / 2, z + l / 2);
  slab(out, footprint(width + 0.24, len + 0.23), () => deck - 0.003, deck + 0.105, colors.base);
  slab(out, footprint(width + 0.09, len + 0.12), () => deck + 0.105, deck + 0.22, colors.court);
  const sides = lod === 0 ? 4 : lod === 1 ? 6 : 10;
  const ribs = [];
  for (let i = 0; i <= sides; i++) {
    const a = (i * Math.PI) / sides;
    const x1 = x + width * 0.5 * Math.cos(a),
      y = deck + 0.22 + (height - 0.22) * Math.sin(a);
    ribs.push([position([x1, z - len * 0.5], y), position([x1, z + len * 0.5], y)]);
  }
  for (let i = 1; i < ribs.length; i++) {
    const [a, b] = ribs[i - 1],
      [c, d] = ribs[i];
    face(
      out,
      'stone',
      [a, b, d, c],
      position([Math.cos((i * Math.PI) / sides), 0], 1),
      tint(colors.shaft, colors.carving, (i % 3) * 0.09),
    );
    for (let j = 0; j < 2; j++)
      face(
        out,
        'stone',
        [ribs[i - 1][j], ribs[i][j], position([x, z + (j - 0.5) * len], deck + 0.22)],
        position([0, j === 0 ? -1 : 1], 0),
        colors.trim,
      );
  }
  if (lod >= 2)
    for (const side of [-1, 1]) {
      const w = edge(
        flat(position([x + side * (width + 0.09) * 0.5, z - side * len * 0.5], 0)),
        flat(position([x + side * (width + 0.09) * 0.5, z + side * len * 0.5], 0)),
      );
      const n = Math.round(len / 0.095);
      for (let j = 0; j < n; j++) {
        const a = (w.length / n) * (j + 0.2),
          b = (w.length / n) * (j + 0.76);
        face(
          out,
          'stone',
          [
            w.p(a, deck + 0.123, 0.005),
            w.p(b, deck + 0.123, 0.005),
            w.p((a + b) * 0.5, deck + 0.211, 0.005),
          ],
          w.normal,
          colors.carving,
        );
      }
    }
}
function bracing(out, lod) {
  for (const a of [-oct, oct]) {
    const p = point(center, 2.91, a),
      q = [p[0] + 1.47, p[1] + 0.16 * Math.sign(a)];
    const pad = rect(q[0] - 0.19, q[1] - 0.16, q[0] + 0.19, q[1] + 0.16);
    const baseY = Math.max(...pad.map(grade)) + 0.09;
    slab(out, pad, (v) => grade(v) - 0.08, baseY, colors.base);
    const high = position(p, 3.19),
      low = position(q, baseY);
    beam(out, 'metal', low, high, 0.14, 0.11, colors.steel);
    if (lod >= 2) {
      for (const d of [-0.047, 0.047])
        beam(
          out,
          'metal',
          position([q[0], q[1] + d], baseY),
          position([p[0], p[1] + d], 3.19),
          0.158,
          0.021,
          colors.steel,
        );
    }
  }
}
function build(out, lod) {
  plinth(out, lod);
  for (let i = 0; i < 8; i++) column(out, point(center, 2.666, oct + (i * Math.PI) / 4), lod, i);
  eaves(out, lod);
  outsideDome(out, lod);
  underside(out, lod);
  bracing(out, lod);
  cenotaph(out, -0.57, 0.04, 0.69, 2.03, 1.01, lod);
  cenotaph(out, 0.43, -0.22, 0.61, 1.8, 0.88, lod);
  cenotaph(out, 1.08, 0.93, 0.37, 1.08, 0.54, lod);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
