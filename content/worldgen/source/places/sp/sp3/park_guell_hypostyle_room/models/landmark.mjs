import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  limestone: surface('wall', 'stone_limestone', 0.85),
  carving: surface('trim', 'stone_limestone_raw', 0.86),
  sandstone: surface('wall', 'stone_sandstone_raw', 0.86),
  ceiling: surface('trim', 'plaster_lime', 0.88),
  mosaic: surface('trim', 'tile_mosaic', 0.77),
  glazed: surface('trim', 'tile_glazed', 0.61),
  earth: surface('trim', 'gravel', 0.93),
};
const C = palette({
  stone: 'c2a273',
  shaft: 'be9a69',
  shade: 'aa8054',
  capital: 'd8ba8b',
  fascia: 'e2c89c',
  lip: 'ede0bf',
  floor: 'c0ac88',
  grout: 'b4af9b',
  ceiling: 'e2d8bd',
  recess: 'dcd4bc',
  ivory: 'e0dfcc',
  white: 'eee7d1',
  sand: 'b4a079',
  blue: '406fa3',
  navy: '28567d',
  jade: '75a38d',
  ochre: 'c29b51',
  sea: '6d98a2',
  rust: 'aa665c',
  rose: 'b78e8e',
});

const {
  axis: [U, V],
  outline,
  boundaryGrades,
} = JSON.parse(readFileSync(new URL('../hypostyle-plan.json', import.meta.url), 'utf8'));
const positive = areaSign(outline);
const FLOOR = -3.044;
const DECK = 2.98;
const SOFFIT = 1.905;
const down = [0, -1, 0];
const TAU = 2 * Math.PI;
const deckHeight = ([x, z]) => DECK + 0.0025 * x - 0.0051 * z;
const turn = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const between = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const shade = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const noise = (a, b, k = 0) =>
  ((((a * 1891 + b * 4271 + k * 1817 + a * b * 279 + 3001) % 991) + 991) % 991) / 991;
const polar = (x, z, y, r, a) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
const clean = (p) => p.map((v) => Math.round(v * 1e7) / 1e7);

function target(out) {
  return {
    addConvexPolygon(slot, ref, points, normal, uv, color) {
      out.addConvexPolygon(slot, ref, points.map(turn), turn(normal), uv, color);
    },
  };
}
function flat(out, slot, ring, y, color, normal = up, holes = []) {
  const indices = [];
  const flat = ring.concat(...holes);
  let index = ring.length;
  for (const hole of holes) {
    indices.push(index);
    index += hole.length;
  }
  const triangles = earcut(flat.flat(), indices);
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((k) => at(flat[k], y(flat[k])));
    const [a, b, c] = points;
    const twiceArea = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
    if (Math.abs(twiceArea) > 0.00001) face(out, slot, points, normal, color);
  }
}
function wrap(out, slot, a, b, ya, yb, normal, color) {
  face(out, slot, [at(a, ya(a)), at(b, ya(b)), at(b, yb(b)), at(a, yb(a))], normal, color);
}

/** Resample only the curving bench. The unbenched rear is the exact closing chord. */
const distances = [0];
for (const [a, b] of pairs(outline)) distances.push(distances.at(-1) + dist(a, b));
function perimeter(lod) {
  const segments = [26, 44, 95, outline.length - 1][lod];
  if (lod === 3)
    return outline.map((p, i) => ({ p, s: distances[i], grade: boundaryGrades[i][2] }));
  let i = 0;
  return Array.from({ length: segments + 1 }, (_, j) => {
    const s = (distances.at(-1) * j) / segments;
    while (i < distances.length - 2 && distances[i + 1] < s) i++;
    const t = (s - distances[i]) / (distances[i + 1] - distances[i]);
    return {
      p: between(outline[i], outline[i + 1], t),
      s,
      grade: mix(boundaryGrades[i][2], boundaryGrades[i + 1][2], t),
    };
  });
}
const inset = ([x, z], d) => [x * (1 - d), z * (1 - d)];
function levelRing(out, rows, specA, specB, slot, color) {
  const count = rows.length;
  for (let i = 0; i < count; i++) {
    const a = rows[i].p,
      b = rows[(i + 1) % count].p;
    const [scaleA, dyA] = specA,
      [scaleB, dyB] = specB;
    const low = (p) => deckHeight(p) + dyA;
    const high = (p) => deckHeight(p) + dyB;
    face(
      out,
      slot,
      [
        at(inset(a, scaleA), low(a)),
        at(inset(b, scaleA), low(b)),
        at(inset(b, scaleB), high(b)),
        at(inset(a, scaleB), high(a)),
      ],
      Math.abs(dyB - dyA) > 0.003 ? edge(a, b, positive).normal : down,
      color,
    );
  }
}

/** The access court rises to the open rear chord. Close only the buried underside behind it. */
function retaining(out, rows) {
  const a = rows[0].p,
    b = rows.at(-1).p;
  wrap(
    out,
    'sandstone',
    a,
    b,
    () => FLOOR - 0.045,
    () => SOFFIT + 0.19,
    [0, 0, 1],
    C.shade,
  );
  for (const [first, last] of pairs(rows)) {
    if (Math.max(first.grade, last.grade) < FLOOR + 0.02) continue;
    // Blend the retaining height to stock terrain while keeping the front colonnade open.
    const height = (grade) => clamp(grade + 0.02, FLOOR + 0.028, SOFFIT + 0.12);
    const section = edge(first.p, last.p, positive);
    face(
      out,
      'limestone',
      [
        at(first.p, FLOOR - 0.05),
        at(last.p, FLOOR - 0.05),
        at(last.p, height(last.grade)),
        at(first.p, height(first.grade)),
      ],
      section.normal.map((v) => -v),
      C.shade,
    );
  }
}
const mosaicColors = [C.white, C.blue, C.ochre, C.jade, C.navy, C.ivory, C.sea, C.rust, C.rose];
function bench(out, rows, lod) {
  const sections =
    lod === 0
      ? [
          [0.003, 0.09],
          [0.008, 0.99],
          [0.047, 0.84],
          [0.046, 0.12],
        ]
      : lod === 1
        ? [
            [0.003, 0.09],
            [0.008, 0.99],
            [0.026, 1.045],
            [0.073, 0.48],
            [0.08, 0.12],
          ]
        : [
            [0.004, 0.08],
            [0.006, 0.3],
            [0.012, 1.05],
            [0.028, 1.076],
            [0.036, 0.89],
            [0.043, 0.49],
            [0.072, 0.46],
            [0.076, 0.255],
            [0.069, 0.06],
          ];
  const crest = ({ s }) => 0.17 * Math.cos(s * 1.49 + 0.3) + 0.088 * Math.cos(s * 0.72);
  const vertex = (row, [d, base]) =>
    at(inset(row.p, d), deckHeight(row.p) + base + Math.max(0, base - 0.22) * crest(row));
  for (const [[a, b], i] of pairs(rows).map((p, i) => [p, i])) {
    const normal = edge(a.p, b.p, positive).normal;
    for (let j = 0; j < sections.length - 1; j++) {
      const low = sections[j],
        high = sections[j + 1];
      const top = j === 2 || j === 5;
      const outside = j < 2;
      const color = outside ? shade(C.ivory, C.sea, 0.28 + noise(i, j) * 0.14) : C.white;
      face(
        out,
        top ? 'glazed' : 'mosaic',
        [vertex(a, low), vertex(b, low), vertex(b, high), vertex(a, high)],
        top ? up : outside ? normal : normal.map((v) => -v),
        color,
      );
    }
    if (lod < 2) continue;
    const panels = lod === 3 ? 3 : 1;
    const planes = lod === 3 ? [1, 5] : [1];
    for (const j of planes) {
      const low = sections[j],
        high = sections[j + 1];
      const exterior = j === 1;
      const sign = exterior ? 1 : -1;
      const panelTilt = j === 5 ? [0, 1, 0] : normal.map((v) => sign * v);
      const span = (u, v) => {
        const pt = between(vertex(a, low), vertex(b, low), u);
        const qt = between(vertex(a, high), vertex(b, high), u);
        return clean(between(pt, qt, v).map((x, k) => x + panelTilt[k] * 0.011));
      };
      for (let x = 0; x < panels; x++) {
        const left = (x + 0.045) / panels,
          right = (x + 0.955) / panels;
        for (let z = 0; z < panels; z++) {
          const bot = (z + 0.047) / panels,
            top = (z + 0.951) / panels;
          const wiggle = (noise(i * panels + x, j, z) * 0.13) / panels;
          const pigment =
            mosaicColors[
              Math.floor(noise(i * panels + x, j * panels + z, 7) * mosaicColors.length)
            ];
          const tint = exterior ? 0.3 : 0.73;
          face(
            out,
            'glazed',
            [
              span(left, bot + wiggle),
              span(right, bot + wiggle * 0.22),
              span(right - 0.009, top - wiggle * 0.48),
              span(left + 0.007, top),
            ],
            panelTilt,
            shade(pigment, C.ivory, tint),
          );
        }
      }
    }
  }
  for (const [row, normal] of [
    [rows[0], [0, 0, -1]],
    [rows.at(-1), [0, 0, -1]],
  ]) {
    const inner = sections.map((s) => vertex(row, s));
    const section = inner.map(([x, y, z]) => [x, y, z - 0.023]);
    for (let j = 0; j < section.length - 1; j++) {
      const [a, b] = [inner[j], inner[j + 1]];
      face(out, 'glazed', [a, b, section[j + 1], section[j]], up, C.ivory);
    }
    // The last rounded section ends at the rear chord, open to the public square.
    const vertices = inner.map(([x, y, z]) => [Math.hypot(x, z), y]);
    const endTriangles = earcut(vertices.flat());
    for (let j = 0; j < endTriangles.length; j += 3) {
      face(
        out,
        'glazed',
        endTriangles.slice(j, j + 3).map((k) => inner[k]),
        normal,
        C.white,
      );
    }
  }
}

const gridStep = 3.95;
const columnRows = [
  [-5, 4],
  [-5, 4],
  [-5, 4],
  [-5, 4],
  [-5, 4],
  [-5, 4],
  [-5, 4],
  [-4, 3],
  [-3, 2],
  [-2, 1],
  [-1, 0],
];
const missing = [
  [-2, -2],
  [2, -2],
  [-2, 1],
  [2, 1],
];
const grid = (i, j) => [1 + gridStep * i, -1 + gridStep * j];
export const columnCentres = columnRows.flatMap(([left, right], k) => {
  const j = k - 4;
  return Array.from({ length: right - left + 1 }, (_, n) => left + n)
    .filter((i) => !missing.some(([a, b]) => i === a && j === b))
    .map((i) => {
      const p = grid(i, j);
      const outer = i === left || i === right || j === -4 || j >= 5;
      return { i, j, p, outer };
    });
});
function column(out, column, lod, index) {
  const {
    p: [x, z],
    outer,
  } = column;
  const lean = outer ? [-0.014 * x, -0.014 * z] : [0, 0];
  const segments = [4, 4, 6, 20][lod];
  const lift = SOFFIT - FLOOR;
  const levels =
    lod === 0
      ? [
          [0, 0.46, 'sandstone', C.shaft],
          [lift - 0.5, 0.36, 'sandstone', C.shaft],
          [lift, 0.57, 'sandstone', C.capital],
        ]
      : lod === 1
        ? [
            [0, 0.52, 'ceiling', C.white],
            [0.82, 0.45, 'sandstone', C.shaft],
            [lift - 0.41, 0.35, 'carving', C.capital],
            [lift, 0.58, 'carving', C.capital],
          ]
        : [
            [0, 0.52, 'mosaic', C.grout],
            [0.12, 0.52, 'mosaic', C.ivory],
            [0.92, 0.455, 'sandstone', C.shaft],
            [1.03, 0.446, 'sandstone', C.shaft],
            [lift - 0.57, 0.347, 'sandstone', C.stone],
            [lift - 0.46, 0.369, 'carving', C.capital],
            [lift - 0.36, 0.47, 'carving', C.capital],
            [lift - 0.25, 0.61, 'carving', C.capital],
            [lift - 0.12, 0.628, 'carving', C.fascia],
            [lift + 0.027, 0.63, 'carving', C.fascia],
          ];
  for (const [[lo, r, slot, color], [hi, R]] of pairs(levels)) {
    for (const n of Array.from({ length: segments }, (_, i) => i)) {
      const a = (n / segments) * TAU,
        b = ((n + 1) / segments) * TAU;
      const flute = (v, d) =>
        lod === 3 && slot === 'sandstone' ? v - (d % 2 === 1 ? 0.039 : 0.002) : v;
      const p = (h, radius, theta, k) =>
        polar(
          x + (h * lean[0]) / lift,
          z + (h * lean[1]) / lift,
          FLOOR + h,
          flute(radius, k),
          theta,
        );
      face(
        out,
        slot,
        [p(lo, r, a, n), p(lo, r, b, n + 1), p(hi, R, b, n + 1), p(hi, R, a, n)],
        [Math.cos((a + b) * 0.5), 0, Math.sin((a + b) * 0.5)],
        shade(color, C.shade, noise(index, n, 7) * 0.1),
      );
    }
  }
}

const bigCupolas = missing.map(([i, j], index) => ({ p: grid(i, j), r: 1.69, art: index }));
const smallCupolas = [-3, -2, -1, 0, 1, 2, 3].flatMap((j) =>
  [-3, -2, -1, 0, 1, 2, 3]
    .filter((i) => j <= 0 || Math.abs(i) <= 3 - j)
    .map((i) => ({ p: grid(i + 0.5, j + 0.5), r: 1.31, art: (i + 3 * j) % 5 === 0 ? 4 : -1 })),
);
function ceiling(out, ring, lod) {
  if (lod < 2) {
    flat(out, 'ceiling', ring, () => SOFFIT, C.recess, down);
    return;
  }
  const small = lod === 3 ? smallCupolas : smallCupolas.filter((_, i) => i % 2 === 0);
  const bays = [
    ...bigCupolas,
    ...small.filter(({ p, r }) => bigCupolas.every((b) => dist(p, b.p) > r + b.r + 0.015)),
  ];
  const sections = lod === 3 ? 18 : 10;
  const perimeter = ({ p: [x, z], r }) =>
    Array.from({ length: sections }, (_, i) => {
      const [, , v] = polar(x, z, 0, r, (i * TAU) / sections);
      return [x + r * Math.cos((i * TAU) / sections), v];
    });
  flat(out, 'ceiling', ring, () => SOFFIT, C.ceiling, down, bays.map(perimeter));
  for (const [
    index,
    {
      p: [x, z],
      r,
      art,
    },
  ] of bays.entries()) {
    const heights =
      lod === 3
        ? [
            [1, 0],
            [0.82, 0.22],
            [0.59, 0.4],
            [0.32, 0.49],
          ]
        : [
            [1, 0],
            [0.65, 0.38],
            [0.27, 0.48],
          ];
    const point = ([fraction, h], n) => polar(x, z, SOFFIT + h, r * fraction, (n * TAU) / sections);
    for (let n = 0; n < sections; n++) {
      for (const [a, b] of pairs(heights)) {
        face(
          out,
          'ceiling',
          [point(a, n), point(a, n + 1), point(b, n + 1), point(b, n)],
          down,
          shade(C.recess, C.white, noise(index, n, 4) * 0.3),
        );
      }
      face(
        out,
        'ceiling',
        [point(heights.at(-1), n), point(heights.at(-1), n + 1), [x, SOFFIT + 0.505, z]],
        down,
        C.ceiling,
      );
    }
    if (art < 0) continue;
    const size = art === 4 ? 0.265 : 1.035;
    const middle = SOFFIT + 0.287;
    const pointArt = (a, rho, dy = 0) => polar(x, z, middle - 0.14 * (1 - rho) + dy, size * rho, a);
    const number = lod === 3 ? 48 : 16;
    const field = [C.navy, C.blue, C.jade, C.rust, C.ochre];
    for (let i = 0; i < number; i++) {
      const a = (i * TAU) / number,
        b = ((i + 1) * TAU) / number,
        m = (a + b) * 0.5;
      const petal = i % 4 === 0 ? C.sea : i % 4 === 1 ? C.ochre : i % 4 === 2 ? C.blue : C.jade;
      for (const [from, to, color] of [
        [0.82, 1, C.navy],
        [0.73, 0.82, C.white],
        [0.27, 0.73, field[art]],
        [0.118, 0.27, C.ochre],
      ]) {
        face(
          out,
          'mosaic',
          [pointArt(a, from), pointArt(b, from), pointArt(b, to), pointArt(a, to)],
          down,
          shade(color, C.sea, noise(index, i) * 0.19),
        );
      }
      face(
        out,
        'glazed',
        [
          pointArt(a + 0.021, 0.29, -0.014),
          pointArt(m, 0.76, -0.015),
          pointArt(b - 0.021, 0.32, -0.014),
          pointArt(m, 0.223, -0.013),
        ],
        down,
        petal,
      );
      face(out, 'mosaic', [pointArt(a, 0.118), pointArt(b, 0.118), pointArt(m, 0)], down, C.white);
    }
  }
}
function build(raw, lod) {
  const out = target(raw);
  const rows = perimeter(lod);
  const outline = rows.map(({ p }) => p);
  const inner = outline.map((p) => inset(p, 0.024));
  flat(out, 'earth', outline, deckHeight, C.sand);
  flat(out, 'limestone', outline, () => FLOOR, C.floor);
  retaining(out, rows);
  const courses =
    lod === 0
      ? [[[0.024, -1.075], [0, 0], 'carving', C.fascia]]
      : lod === 1
        ? [
            [[0.024, -1.075], [0.02, -0.78], 'sandstone', C.stone],
            [[0.02, -0.78], [0.014, -0.49], 'carving', C.fascia],
            [[0.014, -0.49], [0, 0], 'carving', C.lip],
          ]
        : [
            [[0.024, -1.075], [0.025, -0.885], 'sandstone', C.stone],
            [[0.025, -0.885], [0.015, -0.827], 'carving', C.capital],
            [[0.015, -0.827], [0.015, -0.634], 'carving', C.fascia],
            [[0.015, -0.634], [0.004, -0.59], 'sandstone', C.shade],
            [[0.004, -0.59], [0.004, -0.367], 'carving', C.fascia],
            [[0.004, -0.367], [0, -0.277], 'carving', C.lip],
            [[0, -0.277], [0, 0], 'carving', C.fascia],
          ];
  for (const [a, b, slot, color] of courses) levelRing(out, rows, a, b, slot, color);
  bench(out, rows, lod);
  const columns =
    lod === 0
      ? columnCentres.filter(({ i, j, outer }) => outer || ((i + j * 2) % 6 === 0 && j > 0))
      : columnCentres;
  columns.forEach((p, i) => {
    column(out, p, lod, i);
  });
  ceiling(out, inner, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['earth'], grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['earth'], grade: -4 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['earth'], grade: -4, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['earth'], grade: -4 });
export const buildMaster = buildCloseup;
