import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  panel,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  shell: surface('wall', 'concrete_plain', 0.92),
  edge: surface('trim', 'concrete_panel', 0.87),
  frame: surface('trim', 'metal_painted', 0.72, 0.16),
  glass: surface('window', 'glass_frit_triangular', 0.34, 0.19),
  upperGlass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'smoky upper glazing',
    roughness: 0.58,
    metallic: 0.025,
    baseColorFactor: [0.35, 0.4, 0.38, 1],
  },
  apron: surface('foundation', 'stone_marble', 0.84),
  foothold: surface('foundation', 'stone_limestone_raw', 0.95),
  floor: surface('foundation', 'concrete_boardformed', 0.9),
};
const C = palette({
  concrete: 'a8a69b',
  shade: '8e908b',
  age: '888980',
  panel: 'acaba3',
  white: 'cecec1',
  pale: 'eeeadc',
  cream: 'bdbfb3',
  shellEdge: 'bbbbb0',
  char: '444744',
  sign: '353a36',
  brass: '8a6850',
  marble: 'b9bab1',
  gray: '9d9e95',
  paving: 'b1b3a9',
  rock: 'afa895',
  shadowRock: '8f8a7c',
  glass: '839088',
  smoky: 'a8ada4',
  glazed: '686e6d',
  lightGlass: '9c9f93',
  shadows: '363d40',
  cave: '615d52',
});
const {
  axis: [U, V],
  threshold: G,
  frontZ: Z,
  anchorSupports,
} = JSON.parse(readFileSync(new URL('../museum-plan.json', import.meta.url), 'utf8'));
const FRONT = [0, 0, 1];
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const sep = (t) => (t * Math.PI) / 180;
const angle = (i, n) => mix(-sep(40.45), Math.PI + sep(40.45), i / n);
const W = 8.26,
  GLASS = Z - 2.93;
const glassWidth = 8.07;
const shade = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const band = (out, mat, x1, x2, y1, y2, z, col) =>
  panel(out, mat, { p: (x, y) => [x, y, z], normal: FRONT }, x1, x2, y1, y2, 0, col);
const point = ([w, h, o, z], a) => [
  w * Math.cos(a),
  G + o + h * Math.sin(a),
  Z + z - 0.18 * Math.sin(a),
];

function rotated(out) {
  const add = (key) => (slot, graph, points, normal, uv, color) =>
    out[key](slot, graph, points.map(world), world(normal), uv, color);
  return {
    addQuad: add('addQuad'),
    addTriangle: add('addTriangle'),
    addConvexPolygon: add('addConvexPolygon'),
  };
}

function canopy(out, lod) {
  const n = [24, 42, 68, 96][lod];
  const faceRings = [
    [10.72, 11.74, 7.63, -0.065],
    [10.55, 11.58, 7.63, -0.35],
    [10.22, 11.28, 7.54, -0.74],
    [9.7, 10.7, 7.35, -1.39],
    [8.96, 9.85, 7.1, -2.39],
    [8.29, 8.98, 6.83, -3.34],
    [7.38, 8.43, 6.72, -4.23],
    [6.44, 7.78, 6.56, -5.06],
  ];
  const indices =
    lod === 0 ? [0, 2, 5, 7] : lod === 1 ? [0, 1, 3, 5, 7] : faceRings.map((_, i) => i);
  const rings = indices.map((i) => faceRings[i]);
  const thickness = lod === 0 ? 0.29 : 0.24;
  for (const [j, a] of rings.slice(0, -1).entries()) {
    const b = rings[j + 1];
    for (let i = 0; i < n; i++) {
      const x = angle(i, n),
        y = angle(i + 1, n);
      const inner = [point(a, x), point(a, y), point(b, y), point(b, x)];
      const innerNormal = [-Math.cos((x + y) / 2), -0.64 * Math.sin((x + y) / 2), 0.32];
      const color = shade(C.concrete, C.age, ((i * 17 + j * 29) % 19) / 111);
      face(out, 'shell', inner, innerNormal, color);
      const outside = ([w, h, o, z]) => [w + thickness, h + thickness, o, z + 0.04];
      const aa = outside(a),
        bb = outside(b);
      face(
        out,
        'shell',
        [point(aa, x), point(aa, y), point(bb, y), point(bb, x)],
        innerNormal.map((v) => -v),
        shade(C.concrete, C.cream, 0.09 + ((i * 11 + j * 19) % 19) / 142),
      );
      if (j === 0)
        face(
          out,
          'edge',
          [point(a, x), point(a, y), point(aa, y), point(aa, x)],
          FRONT,
          shade(C.shellEdge, C.age, ((i * 3) % 13) / 87),
        );
    }
  }
  const back = rings.at(-1);
  const reveal = [0, G + 5.68, Z - 5.44];
  const rear = [0, G + 5.68, Z - 5.48];
  for (let i = 0; i < n; i++) {
    const x = angle(i, n),
      y = angle(i + 1, n);
    const a = point(back, x),
      b = point(back, y);
    const muted = shade(C.cave, C.shadowRock, (i % 11) / 48);
    face(out, 'foothold', [reveal, a, b], FRONT, muted);
    face(out, 'foothold', [rear, a, b], [0, 0, -1], shade(C.rock, C.shadowRock, (i % 13) / 45));
  }
  if (lod < 2) return;
  const step = lod === 3 ? 6 : 8;
  for (let i = step; i < n; i += step) {
    const a = angle(i, n);
    for (const [j, ring] of faceRings.slice(0, -1).entries()) {
      const radii = ([w, h, o, z]) => [w - 0.025, h - 0.025, o, z + 0.018];
      const p = point(radii(ring), a),
        q = point(radii(faceRings[j + 1]), a);
      beam(out, 'edge', p, q, 0.021, 0.02, shade(C.shade, C.cream, (i % 7) / 30));
    }
  }
  if (lod === 3) {
    for (const j of [2, 4, 6]) {
      const a = faceRings[j];
      for (let i = 0; i < n; i++) {
        const u = angle(i, n),
          v = angle(i + 1, n);
        const inset = ([h, w, o, z]) => [h - 0.014, w - 0.014, o, z + 0.016];
        const p = point(inset(a), u),
          q = point(inset(a), v);
        beam(out, 'edge', p, q, 0.013, 0.016, C.gray);
      }
    }
  }
}

const glazingHeight = (x) => G + 1.47 + 10.99 * Math.sqrt(1 - (x / (glassWidth + 0.21)) ** 2);
function mouth(out, lod) {
  const bars = [-7.54, -6.32, -4.9, -3.19, -1.57, 0, 1.57, 3.19, 4.9, 6.32, 7.54];
  const panelLines = [-glassWidth, ...bars, glassWidth];
  const g = G + 0.26;
  const counts = [4, 7, 9, 9][lod];
  for (let j = 0; j < panelLines.length - 1; j++) {
    const a = panelLines[j],
      b = panelLines[j + 1];
    const c = Math.min(glazingHeight(a), glazingHeight(b));
    for (let i = 0; i < counts; i++) {
      const y = mix(g, c, i / counts),
        h = mix(g, c, (i + 1) / counts);
      const divide = G + 6.88;
      if (y < divide)
        band(
          out,
          'glass',
          a,
          b,
          y,
          Math.min(h, divide),
          GLASS - 0.013,
          shade(C.glazed, C.lightGlass, ((j * 21 + i * 19) % 11) / 14),
        );
      if (h > divide)
        band(
          out,
          'upperGlass',
          a,
          b,
          Math.max(y, divide),
          h,
          GLASS - 0.013,
          shade(C.glass, C.smoky, ((j * 13 + i * 7) % 15) / 19),
        );
    }
    face(
      out,
      c > G + 6.3 ? 'upperGlass' : 'glass',
      [
        [a, c - 0.012, GLASS - 0.014],
        [b, c - 0.012, GLASS - 0.014],
        [b, glazingHeight(b), GLASS - 0.014],
        [a, glazingHeight(a), GLASS - 0.014],
      ].filter((p, k) => k < 2 || p[1] > c + 0.001),
      FRONT,
      C.glass,
    );
  }
  const metal = 'frame';
  if (lod > 0) {
    const railHeights = [
      G + 0.88,
      G + 2.08,
      G + 3.28,
      G + 4.48,
      G + 5.68,
      G + 6.88,
      G + 8.08,
      G + 9.28,
      G + 10.48,
      G + 11.66,
    ];
    for (const [i, y] of railHeights.entries()) {
      const x = glassWidth * Math.sqrt(Math.max(0, 1 - ((y - (G + 1.49)) / 11.38) ** 2));
      const h = i % 3 === 0 ? 0.064 : 0.046;
      block(out, metal, -x, y, GLASS + 0.013, 2 * x, h, 0.069, shade(C.white, C.cream, i * 0.019));
    }
  } else {
    for (const y of [G + 2.5, G + 5.1, G + 7.7, G + 10.1]) {
      const x = glassWidth * Math.sqrt(Math.max(0, 1 - ((y - (G + 1.72)) / 11.38) ** 2));
      band(out, metal, -x, x, y, y + 0.09, GLASS + 0.028, C.white);
    }
  }
  const major = [-4.9, -3.19, -1.57, 0, 1.57, 3.19, 4.9];
  for (const [i, x] of (lod === 0 ? major : bars).entries()) {
    const fin = major.includes(x);
    const extra = fin ? [0.14, 0.26, 0.65, 1, 0.77, 0.48, 0.37][major.indexOf(x)] : 0.01;
    const w = fin ? 0.245 : 0.074;
    const hz = glazingHeight(x) + extra;
    block(
      out,
      metal,
      x - w / 2,
      g - 0.028,
      GLASS + 0.045,
      w,
      hz - g + 0.028,
      fin ? 0.43 : 0.092,
      shade(C.pale, C.white, (i % 4) / 9),
    );
    if (lod > 1 && fin) {
      band(out, 'edge', x - w * 0.3, x + w * 0.3, g - 0.008, hz - 0.04, GLASS + 0.483, C.pale);
    }
  }
  if (lod > 1) {
    for (const [i, y] of [G + 1.75, G + 3.14, G + 4.54, G + 5.88].entries()) {
      for (const [j, x] of [
        -6.68, -5.51, -4, -2.36, -0.76, 0.8, 2.36, 4.02, 5.54, 6.74,
      ].entries()) {
        if (Math.abs(x) > 4.4 && i > 1) continue;
        const n = lod === 3 ? 10 : 6,
          r = 0.33 + ((i + 2 * j) % 4) * 0.043;
        for (let k = 0; k < n; k++) {
          const a = (2 * Math.PI * k) / n,
            b = (2 * Math.PI * (k + 1)) / n;
          const pos = (t) => [
            x + r * Math.cos(t) * (1 + (j % 2) * 0.16),
            y + r * Math.sin(t),
            GLASS + 0.027,
          ];
          beam(
            out,
            metal,
            pos(a),
            pos(b),
            0.018 + 0.008 * (i % 2),
            0.021,
            shade(C.char, C.shadows, (j % 4) / 6),
          );
        }
      }
    }
  }
  if (lod > 0) {
    const d = -5.68;
    band(out, 'glass', d - 0.56, d + 0.56, g, g + 2.32, GLASS + 0.078, C.shadows);
    for (const x of [d - 0.56, d + 0.56])
      block(out, metal, x - 0.033, g, GLASS + 0.081, 0.066, 2.38, 0.081, C.white);
    block(out, metal, d - 0.57, g + 2.32, GLASS + 0.08, 1.14, 0.077, 0.076, C.white);
    if (lod > 1) block(out, metal, d + 0.29, g + 1.03, GLASS + 0.167, 0.04, 0.31, 0.064, C.gray);
  }
}

function structureBase(out, lod) {
  const lip = Z + 0.24;
  block(out, 'apron', -W, G - 0.46, Z - 1.17, 2 * W, 0.83, 1.47, C.marble);
  block(
    out,
    'floor',
    -W + 0.028,
    G - 0.104,
    GLASS - 0.59,
    2 * (W - 0.028),
    0.137,
    lip - GLASS + 0.59,
    C.paving,
  );
  block(out, 'edge', -W - 0.036, G + 0.079, Z + 0.064, 2 * W + 0.072, 0.071, 0.269, C.shellEdge);
  for (const pin of anchorSupports) {
    const { x, z, grade } = pin;
    const h = G - 0.112,
      base = grade - 0.39;
    const under = Math.min(h - 0.04, base);
    const w = Math.abs(x) > 4 ? 1.47 : 1.06;
    const p0 = z - 0.66,
      p1 = z + 0.53;
    const high = [
      [x - w / 2, h, p0],
      [x + w / 2, h, p0],
      [x + w / 2, h, p1],
      [x - w / 2, h, p1],
    ];
    const lo = [
      [x - w * 0.91, under, p0 - 0.4],
      [x + w * 0.8, under, p0 - 0.31],
      [x + w * 0.79, under, p1 + 0.65],
      [x - w * 0.83, under, p1 + 0.44],
    ];
    const color = shade(C.rock, C.shadowRock, x < 0 ? 0.13 : 0.19);
    const normals = [
      [0, 0, -1],
      [1, 0, 0],
      [0, 0, 1],
      [-1, 0, 0],
    ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      face(out, 'foothold', [lo[i], lo[j], high[j], high[i]], normals[i], color);
    }
    face(out, 'foothold', high, [0, 1, 0], color);
    block(out, 'edge', x - w * 0.58, h - 0.15, p0 - 0.081, w * 1.16, 0.19, p1 - p0 + 0.153, C.gray);
  }
  const y = G + 0.47,
    z = lip - 0.18;
  const segments = lod === 0 ? 12 : lod === 1 ? 18 : 30;
  const step = (2 * W - 0.54) / segments;
  for (let i = 0; i <= segments; i++) {
    const x = -W + 0.27 + step * i;
    block(out, 'frame', x - 0.016, y, z, 0.032, 0.71, 0.037, C.char);
  }
  const edgeColor = shade(C.char, C.cream, 0.17);
  for (const h of [y + 0.27, y + 0.71]) {
    block(out, 'frame', -W + 0.237, h, z - 0.008, 2 * W - 0.474, 0.039, 0.045, edgeColor);
    if (lod > 0)
      for (const s of [-1, 1])
        block(out, 'frame', s * (W - 0.255) - 0.02, h, z - 0.88, 0.04, 0.043, 0.9, edgeColor);
  }
  if (lod > 0) {
    for (const [i, x] of [-8.0, -6.31, -4.61, -2.88, -1.16, 0.53, 2.23, 3.94, 5.63, 7.34].entries())
      band(
        out,
        'apron',
        x - 0.009,
        x + 0.01,
        G - 0.44,
        G + 0.32,
        Z + 0.302,
        shade(C.gray, C.marble, (i % 4) / 8),
      );
  }
}

const museumSign = [
  [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.48],
      [1, 1],
      [1, 0],
    ],
  ],
  [
    [
      [0, 1],
      [0.53, 0.55],
      [0.93, 1],
    ],
    [
      [0.53, 0.55],
      [0.36, 0.23],
      [0.12, 0],
    ],
  ],
  [
    [
      [0, 0.97],
      [0.71, 0.99],
      [0.97, 0.82],
      [0.74, 0.57],
      [0.3, 0.54],
      [0.76, 0.53],
      [0.98, 0.33],
      [0.8, 0.075],
      [0.13, 0.042],
      [0, 0.14],
    ],
  ],
  [
    [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
    ],
    [
      [0, 0.52],
      [0.79, 0.52],
    ],
  ],
  [
    [
      [0, 1],
      [0, 0],
      [1, 1],
      [1, 0],
    ],
    [
      [0.29, 1.25],
      [0.49, 1.15],
      [0.72, 1.23],
    ],
  ],
];
function sign(out, lod) {
  if (lod === 0) {
    band(out, 'frame', -2.45, 2.45, G - 0.23, G + 0.23, Z + 0.306, C.char);
    return;
  }
  const scale = 0.61,
    gap = 0.99;
  for (const [i, mark] of museumSign.entries()) {
    const anchor = (i - 2.28) * gap;
    for (const path of mark)
      for (let j = 1; j < path.length; j++) {
        const p = ([x, y]) => [anchor + x * scale, G - 0.27 + y * 0.5, Z + 0.333];
        beam(out, 'frame', p(path[j - 1]), p(path[j]), 0.097, 0.056, C.sign);
      }
  }
}

function build(out, lod) {
  const mesh = rotated(out);
  structureBase(mesh, lod);
  canopy(mesh, lod);
  mouth(mesh, lod);
  sign(mesh, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
