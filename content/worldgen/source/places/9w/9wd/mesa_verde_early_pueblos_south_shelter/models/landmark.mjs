import { readFileSync } from 'node:fs';
import {
  areaSign,
  edge,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  roof: surface('roof', 'metal_standing_seam', 0.64, 0.22),
  siding: surface('wall', 'metal_corrugated', 0.87, 0.13),
  steel: surface('trim', 'metal_painted', 0.67, 0.21),
  wood: surface('trim', 'wood_plain', 0.93),
  paving: surface('foundation', 'concrete_plain', 0.97),
  earth: surface('foundation', 'plaster_lime', 0.99),
  sandstone: surface('foundation', 'stone_sandstone_raw', 0.98),
  glazing: {
    slot: 'window',
    localRef: 'palette:#e6e5d8',
    name: 'early-pueblos-south-polycarbonate',
    baseColorFactor: [0.69, 0.71, 0.65, 0.44],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.51,
    metallic: 0,
  },
};

const {
  axis: [across, along],
  roof: survey,
  entryX,
} = JSON.parse(readFileSync(new URL('../shelter-plan.json', import.meta.url), 'utf8'));
const world = ([x, y, z]) => [x * across[0] + z * along[0], y, x * across[1] + z * along[1]];
const target = (out) => ({
  addConvexPolygon: (slot, ref, points, normal, uv, color) =>
    out.addConvexPolygon(slot, ref, points.map(world), world(normal), uv, color),
});
const tones = palette({
  roof: 'eee8d7',
  fascias: 'c3beaa',
  wall: 'b5b4a2',
  ribs: 'b1ad9b',
  lightMetal: 'c3c7c0',
  steel: '656967',
  lightPanel: 'ece8d2',
  glass: 'b1bdb3',
  wood: '8b6850',
  woodDark: '5c4740',
  paving: '7b776d',
  edging: 'ad9d8b',
  earth: 'b09279',
  darkEarth: '7f5e49',
  silt: 'cbaa8e',
  wallStone: 'c5b49a',
  darkStone: 'a39078',
  board: '464d45',
  recess: '443328',
});
const roof = survey.map(([x, z]) => [x, z]);
const rim = [
  [5.33, -7.05],
  [5.35, 7.08],
  [-5.34, 7.08],
  [-5.34, -7.05],
];
const to = ([x, z], y) => [x, y, z];
const cyclic = (loop) => loop.map((a, i) => [a, loop[(i + 1) % loop.length]]);
const rect = (l, r, n, s) => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
const deck = 0.085;
const soil = -0.095;
const roofHeight = ([x, z]) => 3.45 - 0.048 * x + 0.004 * z;
function noise(a, b, c) {
  let bits = Math.imul(a + 129, 8191) ^ Math.imul(b + 912, 32887) ^ Math.imul(c + 133, 54907);
  bits = Math.imul(bits ^ (bits >>> 16), 0x7feb352d);
  bits = Math.imul(bits ^ (bits >>> 15), 0x846ca68b);
  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296;
}
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// Generic skylight layout: two 1.2 by 0.8 m panels on the mapped roof centreline at the thirds of
// its length.
const lights = [
  [0, -2.86],
  [0, 2.86],
].map(([x, z]) => rect(x - 0.6, x + 0.6, z - 0.4, z + 0.4));
function cap(out, slot, loops, height, tone, normal = up) {
  const points = loops.flat(),
    offsets = [];
  let count = 0;
  for (const loop of loops.slice(0, -1)) {
    count += loop.length;
    offsets.push(count);
  }
  const polygons = earcut(points.flat(), offsets);
  for (let i = 0; i < polygons.length; i += 3) {
    const vertices = polygons
      .slice(i, i + 3)
      .map((index) => to(points[index], height(points[index])));
    face(out, slot, vertices, normal, tone);
  }
}

const vectorProduct = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v) => {
  const length = Math.hypot(...v);
  return v.map((x) => x / length);
};
function beam(out, slot, a, b, width, tone, depth = width) {
  const direction = unit(b.map((x, i) => x - a[i]));
  const across = unit(vectorProduct(direction, Math.abs(direction[1]) > 0.97 ? [1, 0, 0] : up));
  const perpendicular = vectorProduct(across, direction);
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const location = (p, [x, y]) =>
    p.map((v, i) => v + x * across[i] * width * 0.5 + y * perpendicular[i] * depth * 0.5);
  for (const [i, [k, j]] of cyclic(corners).entries()) {
    const normal = [perpendicular.map((x) => -x), across, perpendicular, across.map((x) => -x)][i];
    face(out, slot, [location(a, k), location(b, k), location(b, j), location(a, j)], normal, tone);
  }
  face(
    out,
    slot,
    corners.map((c) => location(a, c)),
    direction.map((x) => -x),
    tone,
  );
  face(
    out,
    slot,
    corners.map((c) => location(b, c)),
    direction,
    tone,
  );
}

function roofing(out, tier) {
  cap(out, 'roof', [roof, ...lights], roofHeight, tones.roof);
  if (tier > 0)
    cap(out, 'roof', [roof, ...lights], (p) => roofHeight(p) - 0.095, tones.fascias, [0, -1, 0]);
  for (const [i, loop] of lights.entries()) {
    cap(out, 'glazing', [loop], (p) => roofHeight(p) + 0.024, tones.lightPanel);
    if (tier < 2) continue;
    for (const [a, b] of cyclic(loop)) {
      beam(
        out,
        'roof',
        to(a, roofHeight(a) + 0.042),
        to(b, roofHeight(b) + 0.042),
        0.055,
        i % 2 ? tones.fascias : tones.lightMetal,
      );
    }
  }
  for (const [a, b] of cyclic(roof)) {
    const w = edge(a, b, areaSign(roof));
    face(
      out,
      'siding',
      [
        to(a, roofHeight(a) - 0.18),
        to(b, roofHeight(b) - 0.18),
        to(b, roofHeight(b)),
        to(a, roofHeight(a)),
      ],
      w.normal,
      tones.fascias,
    );
  }
}

function wallPatch(out, w, a, b, low, high, color, tier, index) {
  face(
    out,
    'siding',
    [w.p(a, low(a)), w.p(b, low(b)), w.p(b, high(b)), w.p(a, high(a))],
    w.normal,
    color,
  );
  if (tier > 0)
    face(
      out,
      'siding',
      [
        w.p(a, low(a), -0.075),
        w.p(b, low(b), -0.075),
        w.p(b, high(b), -0.075),
        w.p(a, high(a), -0.075),
      ],
      w.normal.map((x) => -x),
      tones.wall,
    );
  if (tier !== 3) return;
  const ribs = Math.ceil((b - a) / 0.22);
  for (let j = 1; j < ribs; j++) {
    const x = mix(a, b, j / ribs);
    const col = blend(tones.ribs, tones.wall, noise(index, j, 12) * 0.39);
    face(
      out,
      'siding',
      [
        w.p(x - 0.015, low(x), 0.003),
        w.p(x + 0.015, low(x), 0.003),
        w.p(x + 0.015, high(x), 0.003),
        w.p(x - 0.015, high(x), 0.003),
      ],
      w.normal,
      col,
    );
  }
}

function shell(out, tier) {
  for (const [i, [a, b]] of cyclic(roof).entries()) {
    const w = edge(a, b, areaSign(roof));
    const point = (x) => [mix(a[0], b[0], x / w.length), mix(a[1], b[1], x / w.length)];
    const upper = (x) => roofHeight(point(x)) - 0.1;
    const lower = (x) => mix(survey[i][2], survey[(i + 1) % survey.length][2], x / w.length) - 0.24;
    const entry = [entryX - a[0] - 0.83, entryX - a[0] + 0.83];
    let frames = [];
    if ([0, 3].includes(i)) {
      const count = [4, 0, 0, 3][i];
      for (let k = 0; k < count; k++) {
        const mid = ((k + 0.5) * w.length) / count;
        const half = Math.min((w.length / count) * 0.37, 1.55);
        frames.push([mid - half, mid + half, false]);
      }
    }
    if (i === 3)
      frames = [
        ...frames.filter((w) => w[1] < entry[0] - 0.16 || w[0] > entry[1] + 0.16),
        [...entry, true],
      ].sort((a, b) => a[0] - b[0]);
    if (tier === 0) frames = frames.filter((w) => w[2]);
    let cursor = 0;
    for (const [x, y, door] of [...frames, [w.length, w.length, false]]) {
      if (x - cursor > 0.005) wallPatch(out, w, cursor, x, lower, upper, tones.wall, tier, i);
      cursor = y;
      if (y - x < 0.005) continue;
      const sill = door ? deck : 0.82,
        head = door ? 2.48 : 2.62;
      wallPatch(out, w, x, y, () => head, upper, tones.wall, tier, i);
      if (door) {
        const grade = lower((x + y) * 0.5) + 0.24;
        face(
          out,
          'paving',
          [
            w.p(x + 0.03, deck),
            w.p(y - 0.03, deck),
            w.p(y - 0.03, grade, 0.6),
            w.p(x + 0.03, grade, 0.6),
          ],
          up,
          tones.edging,
        );
      } else {
        wallPatch(out, w, x, y, lower, () => sill, tones.wall, tier, i);
        face(
          out,
          'glazing',
          [w.p(x, sill, -0.044), w.p(y, sill, -0.044), w.p(y, head, -0.044), w.p(x, head, -0.044)],
          w.normal,
          tones.glass,
        );
      }
      if (tier > 1) {
        beam(out, 'steel', w.p(x, sill), w.p(x, head), 0.066, tones.ribs);
        beam(out, 'steel', w.p(y, sill), w.p(y, head), 0.066, tones.ribs);
        beam(out, 'steel', w.p(x, head), w.p(y, head), 0.065, tones.ribs);
        if (!door) beam(out, 'steel', w.p(x, sill), w.p(y, sill), 0.077, tones.ribs);
      }
    }
    if (tier > 1)
      beam(
        out,
        'steel',
        to(a, roofHeight(a) - 0.21),
        to(b, roofHeight(b) - 0.21),
        0.1,
        tones.fascias,
      );
  }
}

function rubble(out, [x, z], y, r, seed) {
  const pt = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3,
      s = r * (0.78 + 0.32 * noise(seed, i, 3));
    return [x + Math.cos(a) * s, z + Math.sin(a) * s * 0.66];
  });
  const tone = blend(tones.darkStone, tones.wallStone, noise(seed, 17, 36) * 0.8);
  const crown = [x + r * 0.04, y + r * 0.42, z + r * 0.12];
  for (const [a, b] of cyclic(pt)) face(out, 'sandstone', [to(a, y), to(b, y), crown], up, tone);
}

const cut = [
  [3.66, -5.28],
  [4.39, -4.43],
  [4.67, -3.22],
  [4.67, -1.75],
  [4.19, -0.62],
  [4.44, 1.19],
  [4.15, 3.17],
  [3.41, 4.35],
  [1.49, 5.36],
  [-0.27, 5.52],
  [-1.9, 5.08],
  [-3.26, 4.13],
  [-4.12, 2.67],
  [-4.54, 0.63],
  [-4.59, -0.72],
  [-3.98, -1.8],
  [-3.55, -3.74],
  [-2.28, -4.83],
  [-0.67, -5.2],
  [1.51, -5.48],
];
const mid = ([x, z], n, s) => [x * s, z * s + n];
const basin = (p, dz, k) => p.map((a) => mid(a, dz, k));
function ventilationPocket(out, upper, lower, normal, shade) {
  const point = (u, t) =>
    upper[0].map((value, i) =>
      mix(mix(lower[0][i], lower[1][i], u), mix(value, upper[1][i], u), t),
    );
  const recessDirection = unit([normal[0], 0, normal[2]]);
  const inside = (p) => p.map((v, i) => v - recessDirection[i] * 0.28);
  const mouth = [
    [0.21, 0.42],
    [0.33, 0.62],
    [0.48, 0.69],
    [0.65, 0.61],
    [0.77, 0.42],
  ];
  const left = point(0.21, 0),
    right = point(0.77, 0);
  face(out, 'earth', [lower[0], left, point(0.21, 1), upper[0]], normal, shade);
  face(out, 'earth', [right, lower[1], upper[1], point(0.77, 1)], normal, shade);
  for (let i = 1; i < mouth.length; i++) {
    const [a, ha] = mouth[i - 1],
      [b, hb] = mouth[i];
    const A = point(a, ha),
      B = point(b, hb);
    face(out, 'earth', [A, B, point(b, 1), point(a, 1)], normal, shade);
  }
  const opening = [left, ...mouth.map(([u, v]) => point(u, v)), right];
  for (let i = 1; i < opening.length; i++) {
    const A = opening[i - 1],
      B = opening[i];
    face(out, 'earth', [A, B, inside(B), inside(A)], normal, tones.recess);
  }
  for (let i = 2; i < opening.length; i++) {
    face(
      out,
      'earth',
      [inside(opening[0]), inside(opening[i - 1]), inside(opening[i])],
      normal,
      tones.recess,
    );
  }
  face(out, 'earth', [left, right, inside(right), inside(left)], up, tones.recess);
  face(
    out,
    'earth',
    [point(0.15, -0.11), point(0.85, -0.11), point(0.85, 0.82), point(0.15, 0.82)]
      .map(inside)
      .map((p) => p.map((v, i) => v - recessDirection[i] * 0.022)),
    normal,
    tones.recess,
  );
}

function polygonRing(out, a, b, y, q, tint, seed) {
  const [centerX, centerZ] = b.reduce(
    ([x, z], p) => [x + p[0] / b.length, z + p[1] / b.length],
    [0, 0],
  );
  for (const [i, [p, r]] of cyclic(a).entries()) {
    const j = (i + 1) % a.length;
    const normal = [centerX - (p[0] + r[0]) * 0.5, 0.1, centerZ - (p[1] + r[1]) * 0.5];
    const c = blend(tint, tones.silt, noise(i, seed, 91) * 0.26);
    const a0 = to(p, y),
      a1 = to(r, y),
      b0 = to(b[i], q),
      b1 = to(b[j], q);
    if (seed === 33 && a.length === 40 && i === 1) {
      ventilationPocket(out, [a0, a1], [b0, b1], normal, c);
      continue;
    }
    face(out, 'earth', [a0, a1, b1], normal, c);
    face(out, 'earth', [a0, b1, b0], normal, c);
  }
}
function pits(out, tier) {
  const lip =
    tier > 1
      ? cut.flatMap(([x, z], i) => {
          const next = cut[(i + 1) % cut.length];
          return [
            [x, z],
            [
              mix(x, next[0], 0.54) + (noise(i, 52, 7) - 0.5) * 0.17,
              mix(z, next[1], 0.54) + (noise(i, 52, 8) - 0.5) * 0.17,
            ],
          ];
        })
      : cut;
  const bench = basin(lip, 0.04, 0.91);
  const base = basin(lip, 0.04, 0.82);
  const low = -0.97;
  cap(out, 'paving', [roof, rim], () => deck, tones.paving);
  cap(out, 'earth', [rim, lip], () => soil, tones.earth);
  polygonRing(out, lip, bench, soil, -0.39, tones.earth, 17);
  polygonRing(out, bench, base, -0.39, low, tones.darkEarth, 33);
  const hollows = [
    [-1.74, 1.19, 0.29],
    [-0.63, -3.41, 0.18],
    [0.11, 2.52, 0.17],
    [2.15, 1.15, 0.15],
    [-2.66, 0.88, 0.17],
    [1.68, -2.92, 0.2],
    [0.73, -3.02, 0.15],
  ]
    .slice(0, tier === 0 ? 0 : tier === 1 ? 2 : 7)
    .map(([x, z, r], j) =>
      Array.from({ length: tier === 3 ? 11 : 8 }, (_, i) => {
        const a = (i * 2 * Math.PI) / (tier === 3 ? 11 : 8),
          l = r * (0.84 + 0.24 * noise(j, i, 3));
        return [x + l * Math.cos(a), z + l * Math.sin(a)];
      }),
    );
  cap(out, 'earth', [base, ...hollows], () => low, tones.silt);
  for (const [j, edge] of hollows.entries()) {
    const center = edge.reduce(
      ([x, z], p) => [x + p[0] / edge.length, z + p[1] / edge.length],
      [0, 0],
    );
    const lower = edge.map(([x, z]) => [mix(center[0], x, 0.58), mix(center[1], z, 0.58)]);
    polygonRing(out, edge, lower, low, low - (j === 0 ? 0.17 : 0.105), tones.darkEarth, 23);
    cap(out, 'earth', [lower], () => low - (j === 0 ? 0.17 : 0.105), tones.darkEarth);
  }
  if (tier < 1) return;
  const divider = [
    [-3.22, -0.59, 0.44],
    [-2.81, -0.75, 0.38],
    [-2.36, -0.63, 0.24],
    [-1.99, -0.5, 0.31],
    [-1.46, -0.41, 0.29],
    [-0.85, -0.28, 0.23],
    [0.02, -0.22, 0.19],
    [0.44, -0.14, 0.26],
    [0.97, -0.19, 0.28],
    [1.32, -0.22, 0.2],
    [2.02, -0.32, 0.42],
    [2.47, -0.45, 0.37],
    [2.87, -0.28, 0.35],
    [3.28, -0.32, 0.45],
  ];
  for (const [i, [x, z, h]] of divider.entries()) {
    if (tier === 1 && i % 2 !== 0) continue;
    const straights = rect(x - h * 0.74, x + h * 0.69, z - h * 0.31, z + h * 0.28);
    const turn = (noise(i, 12, 31) - 0.5) * 0.43;
    const cosine = Math.cos(turn),
      sine = Math.sin(turn);
    const core = straights.map(([a, b]) => [
      x + (a - x) * cosine + (b - z) * sine,
      z + (b - z) * cosine - (a - x) * sine,
    ]);
    const upper = core.map(([u, v], j) => [
      mix(x, u, 0.87) + (noise(i, j, 1) - 0.5) * 0.11,
      mix(z, v, 0.91) + (noise(i, j, 2) - 0.5) * 0.09,
      low + h * (0.67 + 0.32 * noise(i, j, 11)),
    ]);
    const tone = blend(tones.darkStone, tones.wallStone, 0.38 + 0.51 * noise(i, 6, 8));
    const top = upper.map(([u, v, y]) => [u, y, v]);
    face(out, 'sandstone', [top[0], top[1], top[2]], up, tone);
    face(out, 'sandstone', [top[0], top[2], top[3]], up, tone);
    for (const [j, [p, q]] of cyclic(core).entries()) {
      const n = top[j],
        m = top[(j + 1) % core.length],
        normal = [p[0] + q[0] - 2 * x, 0.16, p[1] + q[1] - 2 * z];
      face(out, 'sandstone', [to(p, low - 0.032), to(q, low - 0.032), m, n], normal, tone);
    }
  }
  if (tier < 2) return;
  for (let i = 0; i < (tier === 3 ? 112 : 42); i++) {
    const angle = (noise(i, 34, 71) - 0.5) * Math.PI * 2;
    const distance = 0.27 + 0.61 * noise(i, 83, 57);
    const bias = noise(i, 61, 0);
    rubble(
      out,
      [Math.cos(angle) * distance * 3.59, Math.sin(angle) * distance * 4.15],
      low,
      0.036 + 0.125 * bias,
      797 + i,
    );
  }
}
function rails(out, tier) {
  if (tier < 1) return;
  for (const [i, [a, b]] of cyclic(rim).entries()) {
    const w = edge(a, b, areaSign(rim));
    face(
      out,
      'paving',
      [to(a, soil), to(b, soil), to(b, deck), to(a, deck)],
      w.normal.map((v) => -v),
      tones.edging,
    );
    beam(out, 'steel', to(a, 0.99), to(b, 0.99), 0.052, tones.steel);
    beam(out, 'steel', to(a, 0.56), to(b, 0.56), 0.041, tones.steel);
    const n = Math.max(1, Math.ceil(w.length / (tier === 3 ? 1.52 : 2.33)));
    for (let j = 0; j < n; j++) {
      const u = (j * w.length) / n;
      beam(out, 'steel', w.p(u, deck), w.p(u, 0.98), 0.045, tones.steel);
      if (tier === 3)
        for (let k = 1; k < 9; k++) {
          const x = ((j + k / 9) * w.length) / n;
          beam(out, 'steel', w.p(x, 0.12), w.p(x, 0.55), 0.008, tones.steel);
        }
    }
    if (tier === 3)
      for (const h of [0.21, 0.29, 0.37, 0.45])
        beam(out, 'steel', to(a, h), to(b, h), 0.009, tones.steel);
    if (tier > 1 && [1, 3, 5].includes(i)) {
      const d = w.length * (i === 1 ? 0.79 : 0.5);
      face(
        out,
        'steel',
        [
          w.p(d - 0.36, 0.75, 0.01),
          w.p(d + 0.36, 0.75, 0.01),
          w.p(d + 0.36, 0.99, 0.32),
          w.p(d - 0.36, 0.99, 0.32),
        ],
        up,
        tones.board,
      );
    }
  }
}
function timber(out, tier) {
  const bands = [-7.81, -6.15, -4.67, -2.16, -0.83, 1.38, 3.92, 5.67, 7.4];
  for (const [i, z] of bands.entries()) {
    const w = -6.79;
    const across = [w, z],
      opposite = [6.79, z];
    const from = to(across, roofHeight(across) - 0.19),
      toEnd = to(opposite, roofHeight(opposite) - 0.19);
    beam(
      out,
      'wood',
      from,
      toEnd,
      0.113,
      blend(tones.woodDark, tones.wood, noise(i, 6, 8) * 0.43),
      0.27,
    );
    if (tier === 3 && i % 2 === 0) {
      const heel = to([-0.62, z], roofHeight([-0.62, z]) - 0.69);
      beam(out, 'steel', to([w + 0.07, z], from[1] - 0.22), heel, 0.024, tones.lightMetal);
      beam(out, 'steel', heel, to([6.73, z], toEnd[1] - 0.22), 0.024, tones.lightMetal);
      beam(out, 'steel', heel, to([-0.62, z], heel[1] + 0.42), 0.062, tones.lightMetal);
    }
  }
}

function make(out, tier) {
  const g = target(out);
  roofing(g, tier);
  shell(g, tier);
  pits(g, tier);
  rails(g, tier);
  if (tier >= 2) timber(g, tier);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
export const buildMaster = buildCloseup;
