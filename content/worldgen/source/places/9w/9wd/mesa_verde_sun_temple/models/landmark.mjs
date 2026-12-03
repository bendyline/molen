import { readFileSync } from 'node:fs';
import {
  areaSign,
  edge,
  face,
  floorSampler,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  stones: surface('wall', 'stone_sandstone_raw', 0.97),
  joints: surface('foundation', 'stone_sandstone', 0.98),
  cap: surface('trim', 'concrete_plain', 0.965),
  dust: surface('foundation', 'gravel', 0.99),
};

const { floorGrid, rings } = JSON.parse(
  readFileSync(new URL('../sun-plan.json', import.meta.url), 'utf8'),
);
const ground = floorSampler(floorGrid);
const boundaries = new Map(rings.map((ring) => [ring.id, ring.points]));
const Main = 1485156858;
const Court = 1485156832;
const AnnexRound = 1485156837;
const detached = [1485156850, 1485156851];
const courtRounds = [
  [1485156840, 1485156841],
  [1485156839, 1485156842],
];
const circularMembers = new Set([detached, ...courtRounds].flat());
const walls = [
  [
    Main,
    rings
      .filter(({ id, role }) => role === 'inner' && !circularMembers.has(id))
      .map(({ id }) => id),
  ],
  ...[detached, ...courtRounds].map(([outer, inner]) => [outer, [inner]]),
];
const colors = palette({
  sand: 'c59b70',
  honey: 'b2875a',
  rose: 'bb8f72',
  biscuit: 'd0ad83',
  ochre: 'ac815c',
  pale: 'cfb18c',
  gray: 'baaa91',
  mortar: '93775f',
  cap: 'd0aa9b',
  capLight: 'd7b9a6',
  soil: 'a69073',
  drySoil: 'bbab8c',
});
const tones = [
  colors.sand,
  colors.honey,
  colors.rose,
  colors.biscuit,
  colors.ochre,
  colors.pale,
  colors.gray,
];
const noise = (a, b, c) =>
  (((Math.imul(a + 127, 571933) ^ Math.imul(b + 607, 358417) ^ Math.imul(c + 853, 811711)) >>> 0) %
    10709) /
  10709;
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const thickness = 0.074;

function elevation(ring, [x, z, ground]) {
  if (ring === Main) {
    const rise =
      1.63 + Math.max(0, 0.5 - Math.abs(x - 7) * 0.023) + 0.14 * Math.sin(x * 0.36 + z * 0.12);
    return ground + rise;
  }
  if (ring === Court) return ground + 1.19 + 0.14 * Math.sin(x * 0.37 - z * 0.08);
  if (ring === AnnexRound || circularMembers.has(ring)) {
    return ground + (detached.includes(ring) ? 0.67 : 0.89) + 0.07 * Math.sin(x * 0.7 + z * 0.8);
  }
  return ground + 1.23 + 0.21 * Math.cos(x * 0.37) + 0.1 * Math.sin(z * 0.38);
}

function points(id, tier) {
  const ring = boundaries.get(id);
  if (tier === 0 && ring.length > 16) return ring.filter((_, index) => index % 2 === 0);
  return ring;
}

function coping(out, ringIds, tier) {
  const loops = ringIds.map((id) => points(id, tier).map((p) => [p[0], p[1], elevation(id, p)]));
  const vertices = loops.flat();
  const offsets = loops
    .slice(0, -1)
    .map((_, i) => loops.slice(0, i + 1).reduce((sum, loop) => sum + loop.length, 0));
  const triangles = earcut(
    vertices.flatMap(([x, z]) => [x, z]),
    offsets,
  );
  for (let i = 0; i < triangles.length; i += 3) {
    const triangle = triangles.slice(i, i + 3).map((index) => {
      const [x, z, y] = vertices[index];
      return [x, y, z];
    });
    face(
      out,
      'cap',
      triangle,
      up,
      blend(colors.cap, colors.capLight, 0.26 + noise(i, ringIds[0], 11) * 0.28),
    );
  }
}

function ashlar(out, w, a, b, rise, start, end, low, high, color, tier) {
  const u0 = start + 0.013;
  const u1 = end - 0.013;
  const y = (u, level) => mix(a, b, u / w.length) + rise * level;
  const y0 = (u) => y(u, low) + 0.009;
  const y1 = (u) => y(u, high) - 0.009;
  if (tier < 3) {
    face(
      out,
      'stones',
      [w.p(u0, y0(u0), 0.01), w.p(u1, y0(u1), 0.01), w.p(u1, y1(u1), 0.01), w.p(u0, y1(u0), 0.01)],
      w.normal,
      color,
    );
    return;
  }
  const bevel = Math.min(0.035, (u1 - u0) * 0.16, (y1(u0) - y0(u0)) * 0.21);
  const corners = [
    w.p(u0 + bevel, y0(u0), 0.007),
    w.p(u1 - bevel, y0(u1), 0.007),
    w.p(u1, y0(u1) + bevel, 0.007),
    w.p(u1, y1(u1) - bevel, 0.007),
    w.p(u1 - bevel, y1(u1), 0.007),
    w.p(u0 + bevel, y1(u0), 0.007),
    w.p(u0, y1(u0) - bevel, 0.007),
    w.p(u0, y0(u0) + bevel, 0.007),
  ];
  corners.forEach((p, i) => {
    const center = w.p((u0 + u1) * 0.5, (y0(u0) + y1(u1)) * 0.5, 0.021);
    face(
      out,
      'stones',
      [center, p, corners[(i + 1) % corners.length]],
      w.normal,
      blend(color, colors.mortar, noise(i, Math.floor(start * 100), 4) * 0.055),
    );
  });
}

function masonry(out, w, a, b, wallHeight, tier, id, index) {
  const courses = Math.max(2, Math.round(wallHeight / (tier === 3 ? 0.242 : 0.358)));
  const rise = wallHeight;
  for (let row = 0; row < courses; row++) {
    const n = Math.max(1, Math.round(w.length / (tier === 3 ? 0.57 : 0.91)));
    let start = 0;
    for (let col = 0; col < n; col++) {
      const variety = noise(index * 53 + row, col, id);
      const end = col === n - 1 ? w.length : ((col + 1 + 0.51 * (variety - 0.5)) * w.length) / n;
      const c = tones[Math.floor(tones.length * variety)];
      ashlar(out, w, a, b, rise, start, end, row / courses, (row + 1) / courses, c, tier);
      start = end;
    }
  }
}

function sides(out, id, hole, tier) {
  const ring = points(id, tier);
  const sense = areaSign(ring) * (hole ? -1 : 1);
  ring.forEach((a, index) => {
    const b = ring[(index + 1) % ring.length];
    const w = edge(a, b, sense);
    const topA = elevation(id, a);
    const topB = elevation(id, b);
    const footA = a[2] - 0.44;
    const footB = b[2] - 0.44;
    const capDepth = tier ? thickness : 0;
    const foot = [
      [w.p(0, footA), w.p(w.length, footB)],
      [w.p(0, topA - capDepth), w.p(w.length, topB - capDepth)],
    ];
    const tone = blend(colors.honey, colors.pale, 0.28 + 0.39 * noise(index, id, 37));
    face(
      out,
      tier > 1 ? 'joints' : 'stones',
      [...foot[0], ...foot[1].reverse()],
      w.normal,
      tier > 1 ? colors.mortar : tone,
    );
    if (tier)
      face(
        out,
        'cap',
        [
          w.p(0, topA - thickness),
          w.p(w.length, topB - thickness),
          w.p(w.length, topB),
          w.p(0, topA),
        ],
        w.normal,
        colors.cap,
      );
    if (tier > 1) {
      const height = (topA - a[2] + (topB - b[2])) * 0.5 - thickness;
      masonry(
        out,
        w,
        topA - thickness - height,
        topB - thickness - height,
        height,
        tier,
        id,
        index,
      );
    }
  });
}

function build(out, tier) {
  for (const [outer, holes] of walls) {
    const openRooms = tier ? holes : holes.filter((id) => id !== 1485158047);
    coping(out, [outer, ...openRooms], tier);
    sides(out, outer, false, tier);
    for (const ring of openRooms) sides(out, ring, true, tier);
  }
  if (tier >= 2) {
    const openFloors = [
      [Court, ...courtRounds.map(([id]) => id)],
      ...[AnnexRound, 1485156836, ...[detached, ...courtRounds].map(([, id]) => id)].map((id) => [
        id,
      ]),
    ];
    for (const ids of openFloors) {
      const loops = ids.map((id) => points(id, tier).map((p) => p.slice(0, 2)));
      const vertices = loops.flat();
      const offsets = loops
        .slice(0, -1)
        .map((_, i) => loops.slice(0, i + 1).reduce((sum, loop) => sum + loop.length, 0));
      const triangles = earcut(vertices.flat(), offsets);
      for (let i = 0; i < triangles.length; i += 3) {
        courtyardSoil(
          out,
          triangles.slice(i, i + 3).map((index) => vertices[index]),
          tier === 3 ? 1.75 : 3.8,
        );
      }
    }
  }
}

function courtyardSoil(out, [a, b, c], step) {
  const pairs = [
    [a, b, c],
    [b, c, a],
    [c, a, b],
  ].map(([u, v, w]) => ({
    u,
    v,
    w,
    length: Math.hypot(u[0] - v[0], u[1] - v[1]),
  }));
  const { u, v, w, length } = pairs.reduce((longest, candidate) =>
    candidate.length > longest.length ? candidate : longest,
  );
  if (length > step) {
    const middle = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
    courtyardSoil(out, [u, middle, w], step);
    courtyardSoil(out, [middle, v, w], step);
    return;
  }
  const tone = blend(
    colors.soil,
    colors.drySoil,
    0.47 + 0.12 * Math.sin(a[0] * 0.43 + a[1] * 0.59),
  );
  face(
    out,
    'dust',
    [a, b, c].map(([x, z]) => [x, ground([x, z]) + 0.052, z]),
    up,
    tone,
  );
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
