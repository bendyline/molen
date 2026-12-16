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
    name: 'early-pueblos-shelter-polycarbonate',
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
  entryZ,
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
  earth: 'b0937e',
  darkEarth: '92745c',
  silt: 'c2a28a',
  wallStone: 'c5b49a',
  darkStone: 'a39078',
  board: '464d45',
});
const roof = survey.map(([x, z]) => [x, z]);
const rim = [
  [5.05, -15.24],
  [5.04, 16.91],
  [-3.91, 16.9],
  [-3.9, -7.9],
  [-6.92, -7.9],
  [-6.93, -15.24],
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
const roofHeight = ([x, z]) => 3.56 + 0.037 * x - 0.006 * z;
function noise(a, b, c) {
  let bits = Math.imul(a + 129, 8191) ^ Math.imul(b + 912, 32887) ^ Math.imul(c + 133, 54907);
  bits = Math.imul(bits ^ (bits >>> 16), 0x7feb352d);
  bits = Math.imul(bits ^ (bits >>> 15), 0x846ca68b);
  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296;
}
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// Generic skylight layout: two lines at the thirds of the main roof width, in five evenly spaced
// rows along the mapped roof length; 1.2 by 0.8 m panels.
const lights = [0, 1, 2, 3, 4]
  .flatMap((k) => [-1.46, 2.58].map((x) => [x, -16.7 + 7.04 * (k + 0.5)]))
  .map(([x, z]) => rect(x - 0.6, x + 0.6, z - 0.4, z + 0.4));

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
    const entry = [Math.abs(a[1] - entryZ) - 0.82, Math.abs(a[1] - entryZ) + 0.82];
    let frames = [];
    if ([0, 2, 4, 5].includes(i)) {
      const count = [8, 0, 6, 0, 2, 3][i];
      for (let k = 0; k < count; k++) {
        const mid = ((k + 0.5) * w.length) / count;
        const half = Math.min((w.length / count) * 0.37, 1.55);
        frames.push([mid - half, mid + half, false]);
      }
    }
    if (i === 4)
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

const sites = [
  { center: [-0.91, -9.54], radius: [2.81, 4.37], depth: -0.92, stepped: false, seed: 13 },
  { center: [0.38, 9.24], radius: [2.95, 3.37], depth: -1.21, stepped: true, seed: 27 },
];
function pitLoop(site, count, spread = 1) {
  const {
    center: [x, z],
    radius: [rx, rz],
    stepped,
    seed,
  } = site;
  const power = stepped ? 1 : 0.66;
  return Array.from({ length: count }, (_, i) => {
    const a = (2 * Math.PI * i) / count;
    const c = Math.cos(a),
      s = Math.sin(a),
      r = spread * (0.986 + (stepped ? 0.023 : 0.047) * noise(seed, i, 7));
    return [
      x + Math.sign(c) * Math.pow(Math.abs(c), power) * rx * r,
      z + Math.sign(s) * Math.pow(Math.abs(s), power) * rz * r,
    ];
  });
}
function wallBank(out, a, b, y, q, site, silt) {
  for (const [i, [p0, p1]] of cyclic(a).entries()) {
    const c0 = b[i],
      c1 = b[(i + 1) % b.length];
    const normal = [
      site.center[0] - (p0[0] + p1[0]) * 0.5,
      0.29,
      site.center[1] - (p0[1] + p1[1]) * 0.5,
    ];
    const color = blend(silt, tones.silt, noise(site.seed, i, 12) * 0.32);
    face(out, 'earth', [to(p0, y), to(p1, y), to(c1, q)], normal, color);
    face(out, 'earth', [to(p0, y), to(c1, q), to(c0, q)], normal, color);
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

function excavation(out, tier) {
  const rings = sites.map((site) => pitLoop(site, [8, 14, 28, 58][tier]));
  cap(out, 'paving', [roof, rim], () => deck, tones.paving);
  cap(out, 'earth', [rim, ...rings], () => soil, tones.earth);
  for (const [i, site] of sites.entries()) {
    const ring = rings[i],
      count = ring.length;
    const seat = pitLoop(site, count, site.stepped ? 0.89 : 0.84);
    const lowRim = site.stepped ? pitLoop(site, count, 0.72) : seat;
    const bottom = site.stepped ? pitLoop(site, count, 0.65) : seat;
    const seatY = site.stepped ? -0.64 : site.depth;
    wallBank(out, ring, seat, soil, seatY, site, tones.earth);
    if (site.stepped) {
      cap(out, 'earth', [seat, lowRim], () => seatY, tones.silt);
      wallBank(out, lowRim, bottom, seatY, site.depth, site, tones.darkEarth);
    }
    const [x, z] = site.center;
    const centerHole = {
      center: [x + 0.31, z - 0.6],
      radius: [0.29, 0.25],
      stepped: true,
      seed: 41,
    };
    const hole = pitLoop(centerHole, 10);
    const base = pitLoop(centerHole, 10, 0.64);
    cap(
      out,
      'earth',
      tier > 0 ? [bottom, hole] : [bottom],
      () => site.depth,
      i ? tones.earth : tones.silt,
    );
    if (tier > 0) {
      wallBank(out, hole, base, site.depth, site.depth - 0.13, centerHole, tones.darkEarth);
      cap(out, 'earth', [base], () => site.depth - 0.13, tones.darkEarth);
    }
    if (tier > 1) {
      for (let j = 0; j < (tier === 3 ? 36 : 15); j++) {
        const side = site.stepped ? 1.52 : 2.29;
        const angle = noise(j, i, 46) * 2 * Math.PI;
        const distance = (0.32 + 0.61 * noise(j, i, 39)) * side;
        const spread = site.stepped ? 0.58 : 0.9;
        rubble(
          out,
          [x + Math.cos(angle) * distance * spread, z - 0.49 + Math.sin(angle) * distance],
          site.depth,
          0.065 + 0.12 * noise(j, i, 41),
          23 + i * 79 + j,
        );
      }
      if (site.stepped) {
        rubble(out, [x - 0.93, z + 0.7], site.depth, 0.28, 845);
        rubble(out, [x - 0.82, z + 0.98], site.depth, 0.31, 711);
      } else {
        rubble(out, [x + 1.42, z - 1.61], site.depth, 0.39, 482);
        rubble(out, [x + 1.7, z - 1.21], site.depth, 0.27, 627);
      }
    }
  }
  if (tier > 0) {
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
    const fragments = [
      [-1.7, -2.62],
      [-1.65, 1.32],
      [1.72, 2.71],
      [2.39, 2.69],
    ];
    for (const [i, [x, z]] of fragments.entries()) {
      const count = tier === 3 ? 13 : 6;
      for (let j = 0; j < count; j++) {
        const u = j / (count - 1),
          bias = noise(j, 43, i) - 0.5;
        rubble(
          out,
          [x + (i < 2 ? bias * 0.24 : u * 2.2), z + (i < 2 ? u * 2.57 : bias * 0.18)],
          soil,
          0.15 + noise(j, i, 31) * 0.15,
          100 + 31 * i + j,
        );
      }
    }
  }
}

function timber(out, tier) {
  const bands = [
    -15.46, -13.55, -10.92, -8.89, -7.44, -5.15, -2.34, 0.89, 3.93, 7.05, 10.49, 13.66, 16.52,
    17.84,
  ];
  for (const [i, z] of bands.entries()) {
    const w = z < -6.23 ? -8.58 : -5.39;
    const across = [w, z],
      opposite = [6.48, z];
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
      beam(out, 'steel', heel, to([6.4, z], toEnd[1] - 0.22), 0.024, tones.lightMetal);
      beam(out, 'steel', heel, to([-0.62, z], heel[1] + 0.42), 0.062, tones.lightMetal);
    }
  }
}

function make(out, tier) {
  const g = target(out);
  roofing(g, tier);
  shell(g, tier);
  excavation(g, tier);
  if (tier >= 2) timber(g, tier);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
export const buildMaster = buildCloseup;
