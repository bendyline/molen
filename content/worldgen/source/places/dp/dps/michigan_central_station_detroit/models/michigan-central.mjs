/**
 * Michigan Central Station, Detroit, as restored in 2024. Plan from the mapped building parts,
 * heights from the USGS lidar of 2017, bays and orders from openly licensed photographs. Local +Z
 * is the front toward Roosevelt Park, -X the 15th Street side, y = 0 the front sidewalk.
 */
import {
  abox,
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.86, metallic: 0 },
  limestone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.84, metallic: 0 },
  terracotta: { graph: 'clay_fired', slot: 'trim', roughness: 0.82, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.88, metallic: 0 },
  metal: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.55, metallic: 0.2 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'restored station glazing',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.05,
  },
};

const buff = rgb('cdb891');
const pierBuff = rgb('d6c29b');
const cream = rgb('c9b896');
const creamDark = rgb('ad9c7c');
const spandrel = rgb('c9c9ba');
const stone = rgb('a8a6a0');
const stoneLight = rgb('b9b7b0');
const stoneDark = rgb('8d8b86');
const glass = rgb('4c637c');
const mixed = rgb('808583');
const sash = rgb('dcdccf');
const deck = rgb('c3c0b8');
const lead = rgb('9a968b');
const tile = rgb('a58470');
const skylight = rgb('8fa5ab');
const bronze = rgb('5c564b');

const STOREY = 3.62;
const TOP_ROW = 54.1; // center of the uppermost full office row
const FOOT = -4.4; // foundations reach the lower ground of the rear yard
const levels = {
  skyline: { strips: true, arc: 2 },
  district: { rows: true, arc: 5, columns: 4 },
  master: { rows: true, sash: true, relief: true, arc: 8, columns: 10 },
};

const face = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

function arch(out, slot, F, u, y0, spring, half, d, color, steps) {
  const head = roundArch(half, steps)
    .reverse()
    .map(([du, dy]) => F.P(u + du, spring + dy, d));
  fan(out, slot, [F.P(u - half, y0, d), F.P(u + half, y0, d), ...head], color);
}

/** Raised stone ring round an arch, from the spring line up. */
function archivolt(out, F, u, spring, half, width, d, color, steps) {
  const inner = roundArch(half, steps);
  const outer = roundArch(half + width, steps);
  for (let i = 0; i < steps; i++) {
    const p = (q, depth) => F.P(u + q[0], spring + q[1], depth);
    quad4(out, 'limestone', p(inner[i], d), p(inner[i + 1], d), p(outer[i + 1], d), p(outer[i], d), color);
    quad4(out, 'limestone', p(outer[i], d), p(outer[i + 1], d), p(outer[i + 1], 0), p(outer[i], 0), color);
  }
}

/** Walls over a ring that runs so that wallFace(ring[i], ring[i+1]) faces out. */
function walls(out, slot, ring, y0, y1, color) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
  });
}
const flat = (out, slot, x0, z0, x1, z1, y, color) =>
  quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);

/** Right-angled ring moved out by d; the ring runs so that wallFace(ring[i], ring[i+1]) faces out. */
function grow(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const a = wallFace(ring[(i + n - 1) % n], p).normal;
    const b = wallFace(p, ring[(i + 1) % n]).normal;
    return [p[0] + d * (a[0] + b[0]), p[1] + d * (a[1] + b[1])];
  });
}

/** Hollow band round a ring: outer face, soffit, top and, when `inner` is given, an inner face. */
function band(out, slot, ring, y0, y1, outer, color, { inner = null, soffit = true } = {}) {
  const a = grow(ring, outer);
  const b = inner === null ? ring : grow(ring, -inner);
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const P = (q, y) => [q[0], y, q[1]];
    quad4(out, slot, P(a[i], y0), P(a[j], y0), P(a[j], y1), P(a[i], y1), color);
    quad4(out, slot, P(a[i], y1), P(a[j], y1), P(b[j], y1), P(b[i], y1), color);
    if (soffit) quad4(out, slot, P(ring[i], y0), P(ring[j], y0), P(a[j], y0), P(a[i], y0), color);
    if (inner !== null) quad4(out, slot, P(b[j], y0), P(b[i], y0), P(b[i], y1), P(b[j], y1), color);
  }
}

// Tower plan, front left corner first.
const EAST = [-56.4, -38.7];
const WEST = [32.4, 49];
const REAR_WEST = 28.2;
const towerRing = [
  [EAST[0], 27.5],
  [EAST[1], 27.5],
  [EAST[1], 19.2],
  [WEST[0], 19.2],
  [WEST[0], 27.2],
  [WEST[1], 27.2],
  [WEST[1], -5.3],
  [REAR_WEST, -5.3],
  [REAR_WEST, 2.1],
  [EAST[1], 2.1],
  [EAST[1], -5.3],
  [EAST[0], -5.3],
];

/** One office bay: twelve rows, a small row and the two-storey round-headed belvedere window. */
function bay(out, L, F, u, { half = 1.1, first = 0, belvedere = true, base = 11 } = {}) {
  const low = Math.max(base, TOP_ROW - 11 * STOREY - 1.6);
  if (L.strips) {
    face(out, 'glass', F, u - half, u + half, low, 56.4, 0.06, mixed);
    if (belvedere) face(out, 'glass', F, u - half, u + half, 61.2, 67, 0.06, mixed);
    return;
  }
  face(out, 'terracotta', F, u - half - 0.08, u + half + 0.08, low, 55.7, 0.04, spandrel);
  for (let i = first; i < 12; i++) {
    const y = TOP_ROW - i * STOREY;
    if (y - 1.2 < base) break;
    face(out, 'glass', F, u - half, u + half, y - 1.2, y + 1.2, 0.08, glass);
    if (L.sash) {
      face(out, 'terracotta', F, u - 0.07, u + 0.07, y - 1.2, y + 1.2, 0.12, sash);
      face(out, 'terracotta', F, u - half, u + half, y + 0.32, y + 0.42, 0.12, sash);
    }
  }
  face(out, 'glass', F, u - half, u + half, 57.3, 59, 0.08, glass);
  if (!belvedere) return;
  if (!L.sash) {
    arch(out, 'glass', F, u, 61.2, 66, half + 0.1, 0.08, glass, L.arc);
    return;
  }
  face(out, 'terracotta', F, u - 0.07, u + 0.07, 57.3, 59, 0.12, sash);
  arch(out, 'terracotta', F, u, 60.9, 66, half + 0.34, 0.04, creamDark, L.arc);
  arch(out, 'glass', F, u, 61.2, 66, half + 0.1, 0.08, glass, L.arc);
  face(out, 'terracotta', F, u - half - 0.1, u + half + 0.1, 63.3, 64.3, 0.12, spandrel);
  face(out, 'terracotta', F, u - 0.07, u + 0.07, 61.2, 66.9, 0.15, sash);
}

/** Tall piers between the bays, with the engaged columns of the belvedere over them. */
function piers(out, L, F, at, width, y0 = 11) {
  if (!L.relief) return;
  for (const u of at) {
    fbox(out, 'brick', F, u - width / 2, u + width / 2, y0, 56.4, -0.2, 0.26, pierBuff);
    fbox(out, 'terracotta', F, u - 0.42, u + 0.42, 60.6, 68.1, -0.2, 0.5, cream);
    fbox(out, 'terracotta', F, u - 0.55, u + 0.55, 68.1, 68.7, -0.2, 0.62, cream);
  }
}

function towerWalls(out, L) {
  walls(out, 'brick', towerRing, FOOT, 69.75, buff);
  const deckAt = L.strips ? 70.95 : 69.75;
  flat(out, 'roof', EAST[0], -5.3, EAST[1], 27.5, deckAt, deck);
  flat(out, 'roof', EAST[1], 2.1, WEST[0], 19.2, deckAt, deck);
  flat(out, 'roof', WEST[0], -5.3, WEST[1], 27.2, deckAt, deck);
  flat(out, 'roof', REAR_WEST, -5.3, WEST[0], 2.1, deckAt, deck);
  // deep bracketed cornice with a parapet round the flat roof
  band(out, 'terracotta', towerRing, 69.4, 70.9, 2.25, cream, { inner: L.strips ? null : 1.6 });
  if (!L.strips) {
    band(out, 'terracotta', towerRing, 68.7, 69.4, 0.55, creamDark);
    band(out, 'terracotta', towerRing, 59.5, 60.5, 0.6, cream);
  }
  if (L.relief) {
    band(out, 'terracotta', towerRing, 56.4, 56.9, 0.34, cream);
    towerRing.forEach((p, i) => {
      const F = wallFace(p, towerRing[(i + 1) % towerRing.length]);
      const n = Math.max(2, Math.round(F.length / 1.96));
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) * F.length) / n;
        const q = (x, y, d) => F.P(u + x, y, d);
        quad4(out, 'terracotta', q(-0.24, 68.8, 0.6), q(0.24, 68.8, 0.6), q(0.24, 69.15, 1.9), q(-0.24, 69.15, 1.9), creamDark);
        quad4(out, 'terracotta', q(-0.24, 69.15, 1.9), q(0.24, 69.15, 1.9), q(0.24, 69.42, 1.9), q(-0.24, 69.42, 1.9), cream);
        quad4(out, 'terracotta', q(-0.24, 68.8, 0.5), q(-0.24, 69.15, 1.9), q(-0.24, 69.42, 1.9), q(-0.24, 69.42, 0.5), creamDark);
        quad4(out, 'terracotta', q(0.24, 69.15, 1.9), q(0.24, 68.8, 0.5), q(0.24, 69.42, 0.5), q(0.24, 69.42, 1.9), creamDark);
      }
    });
  }
  // roof houses
  abox(out, 'brick', [-50, 69.7, -3], [-42, 71.7, 22], buff, { bottom: false });
  abox(out, 'brick', [-42.1, 69.7, 3], [-35, 71.5, 16], buff, { bottom: false });
  abox(out, 'brick', [31.4, 69.7, -3.4], [42.2, 74, 12.6], buff, { bottom: false });
  if (L.rows) abox(out, 'brick', [28.6, 69.7, -3], [31.5, 73.2, 3.6], buff, { bottom: false });

  // bays, counted on the photographs
  const run = (a, b, n, margin, options = {}) => {
    const F = wallFace(a, b);
    const pitch = (F.length - 2 * margin) / n;
    const u = (i) => margin + pitch * (i + 0.5);
    for (let i = 0; i < n; i++) bay(out, L, F, u(i), options);
    piers(
      out,
      L,
      F,
      Array.from({ length: n + 1 }, (_, i) => margin + pitch * i).filter(
        (v, i) => v > 0.9 && v < F.length - 0.9 && !(options.skipEnd && i === n),
      ),
      1.45,
      options.base ?? 11,
    );
    return F;
  };
  // front: three bays, eighteen, three; the waiting room hides the lower rows of the middle
  run([EAST[0], 27.5], [EAST[1], 27.5], 3, 2.9);
  run([EAST[1], 19.2], [WEST[0], 19.2], 18, 0, { base: 19.6 });
  run([WEST[0], 27.2], [WEST[1], 27.2], 3, 2.4);
  // rear: four, seventeen, three
  run([WEST[1], -5.3], [REAR_WEST, -5.3], 4, 2.4);
  run([REAR_WEST, 2.1], [EAST[1], 2.1], 17, 0, { base: 13.2 });
  run([EAST[1], -5.3], [EAST[0], -5.3], 3, 2.9);
  // ends: six bays between narrow corner lights
  for (const F of [
    run([WEST[1], 27.2], [WEST[1], -5.3], 6, 4.2),
    run([EAST[0], -5.3], [EAST[0], 27.5], 6, 4.3),
  ])
    if (L.rows)
      for (const u of [2, F.length - 2]) bay(out, L, F, u, { half: 0.42, belvedere: false });
  if (L.rows)
    for (const [a, b] of [
      [[EAST[1], 27.5], [EAST[1], 19.2]],
      [[WEST[0], 19.2], [WEST[0], 27.2]],
      [[REAR_WEST, -5.3], [REAR_WEST, 2.1]],
      [[EAST[1], 2.1], [EAST[1], -5.3]],
    ]) {
      const F = wallFace(a, b);
      const front = a[1] > 10;
      const near = F.normal[0] > 0 === front ? 2.2 : F.length - 2.2;
      bay(out, L, F, near, { half: 0.42, belvedere: false, base: front ? 19.6 : 13.2 });
      bay(out, L, F, F.length - near, { half: 0.9, base: front ? 19.6 : 13.2 });
    }
}

/** Low limestone blocks round the tower: front corners, both side ranges and the rear stem. */
function lowBlocks(out, L) {
  const ring = [
    [-56.55, 46.6],
    [49.15, 46.6],
    [49.15, -30.4],
    [16.4, -30.4],
    [16.4, -53.9],
    [-23.9, -53.9],
    [-23.9, -30],
    [-56.55, -30],
  ];
  walls(out, 'limestone', ring, FOOT, 10.3, stone);
  flat(out, 'roof', -56.55, -30, 49.15, 46.6, 10.3, deck);
  flat(out, 'roof', -23.9, -53.9, 16.4, -30, 10.3, deck);
  band(out, 'limestone', ring, 9.6, 11.3, 0.45, stoneLight, { inner: 0.25 });
  // terrace on the 15th Street side
  abox(out, 'limestone', [-62, FOOT, -18.2], [-56.4, 0.95, 46.4], stoneDark, { bottom: false });
  // steel-framed shed on the west side
  abox(out, 'limestone', [49, FOOT, -30.9], [65.8, 6.2, -5.1], stoneDark, { bottom: false });
  const gable = (a, b, c, d, y0, y1, along, color) => {
    // roof over the rectangle x a..b, z c..d with its ridge along x or z
    const g = 'glass';
    if (along === 'x') {
      const m = (c + d) / 2;
      quad4(out, g, [a, y0, d], [b, y0, d], [b, y1, m], [a, y1, m], color);
      quad4(out, g, [b, y0, c], [a, y0, c], [a, y1, m], [b, y1, m], color);
      tri(out, 'limestone', [a, y0, c], [a, y0, d], [a, y1, m], stoneLight);
      tri(out, 'limestone', [b, y0, d], [b, y0, c], [b, y1, m], stoneLight);
    } else {
      const m = (a + b) / 2;
      quad4(out, g, [b, y0, d], [b, y0, c], [m, y1, c], [m, y1, d], color);
      quad4(out, g, [a, y0, c], [a, y0, d], [m, y1, d], [m, y1, c], color);
      tri(out, 'limestone', [a, y0, d], [b, y0, d], [m, y1, d], stoneLight);
      tri(out, 'limestone', [b, y0, c], [a, y0, c], [m, y1, c], stoneLight);
    }
  };
  gable(49.2, 65.6, -30.7, -5.3, 6.3, 10, 'z', skylight);
  // glazed gable roofs of the concourse and of the rear stem
  abox(out, 'limestone', [-36.4, 10, -23.2], [27.6, 12.8, -2.9], stoneLight, { bottom: false });
  abox(out, 'limestone', [-15.6, 10, -53.7], [7.6, 12.7, -23.1], stoneLight, { bottom: false });
  gable(-36, 27.2, -22.8, -3.3, 12.85, 18.3, 'x', skylight);
  gable(-15.2, 7.2, -53.4, -13, 12.85, 18.25, 'z', skylight);
  if (L.relief) {
    for (let x = -33.5; x < 27; x += 3.9)
      for (const s of [-1, 1]) {
        const z = -13.05 + s * 9.75;
        const m = -13.05 + s * 0.1;
        const p = [x - 0.12, 12.98, z];
        const q = [x + 0.12, 12.98, z];
        const r = [x + 0.12, 18.42, m];
        const t = [x - 0.12, 18.42, m];
        if (s > 0) quad4(out, 'metal', p, q, r, t, bronze);
        else quad4(out, 'metal', q, p, t, r, bronze);
      }
    for (let z = -51; z < -24; z += 3.9)
      for (const s of [-1, 1]) {
        const x = -4 + s * 11.2;
        const m = -4 + s * 0.1;
        const p = [x, 12.98, z + 0.12];
        const q = [x, 12.98, z - 0.12];
        const r = [m, 18.38, z - 0.12];
        const t = [m, 18.38, z + 0.12];
        if (s > 0) quad4(out, 'metal', p, q, r, t, bronze);
        else quad4(out, 'metal', q, p, t, r, bronze);
      }
  }
  const windows = (a, b, at, { y0 = 0.9, top = 7.7, half = 1.35, round = true } = {}) => {
    const F = wallFace(a, b);
    for (const u of at) {
      if (L.strips) {
        face(out, 'glass', F, u - half * 1.4, u + half * 1.4, y0, top - 0.5, 0.06, mixed);
        continue;
      }
      if (round) {
        if (L.relief) arch(out, 'limestone', F, u, y0, top - half, half + 0.35, 0.05, stoneLight, L.arc);
        arch(out, 'glass', F, u, y0, top - half, half, 0.1, glass, L.arc);
      } else face(out, 'glass', F, u - half, u + half, y0, top, 0.1, glass);
      if (L.sash) {
        face(out, 'terracotta', F, u - 0.07, u + 0.07, y0, top - 0.1, 0.15, sash);
        face(out, 'terracotta', F, u - half, u + half, top - half - 0.1, top - half + 0.06, 0.15, sash);
      }
    }
  };
  const every = (from, to, pitch) =>
    Array.from({ length: Math.round((to - from) / pitch) + 1 }, (_, i) => from + i * pitch);
  // three arches beside the waiting room on each side, then the side streets
  windows([-56.55, 46.6], [-41, 46.6], [4.5, 8.5, 12.5]);
  windows([34.8, 46.6], [49.15, 46.6], [2.6, 6.6, 10.6]);
  const step = L.strips ? 8.4 : 4.2;
  // the terrace along 15th Street stands in front of the lower wall
  windows([-56.55, -30], [-56.55, 46.6], [...every(3.4, 60, step), 65, 69, 73], { y0: 1.4 });
  windows([49.15, 46.6], [49.15, -4.9], [3.6, 7.6, 11.6, ...every(16.8, 48, step)], { y0: 0.6 });
  const low = { y0: 4, top: 8, half: 1.2, round: false };
  windows([-23.9, -30], [-56.55, -30], every(3.4, 29, step), low);
  windows([49.15, -30.4], [16.4, -30.4], every(3.4, 29, step), low);
  windows([16.4, -53.9], [-23.9, -53.9], every(3.4, 37, step), low);
}

const MID = -3.1;
const SPAN = 20.6;
const ARCHES = [-1, 0, 1].map((k) => MID + k * SPAN);
const hall = { x0: -41, x1: 34.8, z0: 22, z1: 49.6, wall: 13.3 };

/** The waiting room: three great arched windows between paired Corinthian columns. */
function waitingRoom(out, L) {
  const { x0, x1, z0, z1 } = hall;
  abox(out, 'limestone', [x0, FOOT, z0], [x1, 16.3, z1], stone, { bottom: false });
  const F = wallFace([0, z1], [1, z1]); // u is x
  const bronzeSlot = 'metal';

  // hipped roof up to a tiled flat, cut off at the rear by the light slot before the tower
  const e = { x0: x0 + 0.6, x1: x1 - 0.6, z: 50.4, y: 17 };
  const r = { x0: -27.8, x1: 21.4, z0: 28.5, z1: 36.8, y: 23 };
  const back = 0.59;
  const bx0 = r.x0 + (e.x0 - r.x0) * back;
  const bx1 = r.x1 + (e.x1 - r.x1) * back;
  const by = 23 - 6 * back;
  const V = (x, y, z) => [x, y, z];
  quad4(out, 'roof', V(e.x0, e.y, e.z), V(e.x1, e.y, e.z), V(r.x1, r.y, r.z1), V(r.x0, r.y, r.z1), lead);
  quad4(out, 'roof', V(bx1, by, z0), V(bx0, by, z0), V(r.x0, r.y, r.z0), V(r.x1, r.y, r.z0), lead);
  fan(out, 'roof', [V(e.x0, e.y, z0), V(e.x0, e.y, e.z), V(r.x0, r.y, r.z1), V(r.x0, r.y, r.z0), V(bx0, by, z0)], lead);
  fan(out, 'roof', [V(e.x1, e.y, e.z), V(e.x1, e.y, z0), V(bx1, by, z0), V(r.x1, r.y, r.z0), V(r.x1, r.y, r.z1)], lead);
  quad4(out, 'terracotta', V(r.x0, r.y, r.z1), V(r.x1, r.y, r.z1), V(r.x1, r.y, r.z0), V(r.x0, r.y, r.z0), tile);
  quad4(out, 'limestone', V(e.x1, 16.2, z0), V(e.x0, 16.2, z0), V(bx0, by, z0), V(bx1, by, z0), stone);

  // eaves board where no pediment stands before it
  for (const [a, b] of [
    [e.x0, ARCHES[0] - 9],
    [ARCHES[0] + 8.4, ARCHES[1] - 8.4],
    [ARCHES[1] + 8.4, ARCHES[2] - 8.4],
    [ARCHES[2] + 9, e.x1],
  ])
    fbox(out, 'limestone', F, a, b, 16.2, 17.02, -0.3, 0.82, stone);
  // the feet of the raking cornices
  for (const x of [ARCHES[0] - 10, MID - SPAN / 2, MID + SPAN / 2, ARCHES[2] + 10])
    fbox(out, 'limestone', F, x - 1, x + 1, 16.3, 16.95, -0.3, 2.5, stoneLight);
  for (const x of [e.x0, e.x1])
    fbox(out, 'limestone', wallFace([x, z0], [x, e.z]), 0, e.z - z0, 16.2, 17, -0.2, 0.2, stone);

  // entablature: broken forward over the columns, plain across the arches
  const blocks = [
    [x0 - 0.5, ARCHES[0] - 4],
    [ARCHES[0] + 4, ARCHES[1] - 4],
    [ARCHES[1] + 4, ARCHES[2] - 4],
    [ARCHES[2] + 4, x1 + 0.5],
  ];
  for (const [a, b] of blocks) {
    fbox(out, 'limestone', F, a, b, 13.3, 15.35, -0.3, 1.6, stoneLight, { bottom: true });
    fbox(out, 'limestone', F, a - 0.55, b + 0.55, 15.35, 16.4, -0.3, 2.6, stoneLight, { bottom: true });
    fbox(out, 'limestone', F, a, b, FOOT, 1.15, -0.3, 1.75, stoneDark);
    if (L.relief)
      for (let x = a + 0.35; x < b; x += 1.05)
        fbox(out, 'limestone', F, x - 0.2, x + 0.2, 14.9, 15.38, 1.55, 2.4, stoneDark, { bottom: true });
  }
  // the cornice returns along both ends
  for (const [G, len] of [
    [wallFace([x0, z0], [x0, z1]), z1 - z0],
    [wallFace([x1, z1], [x1, z0]), z1 - z0],
  ]) {
    const u0 = G.normal[0] < 0 ? 5.8 : 0;
    const u1 = G.normal[0] < 0 ? len : len - 5.8;
    fbox(out, 'limestone', G, u0, u1, 15.45, 16.35, -0.3, 1.2, stoneLight, { bottom: true });
    // end pediment with its half-round window over the corner block
    const c = G.normal[0] < 0 ? 14 : len - 14;
    const w = 6.6;
    const P = (u, y, d) => G.P(u, y, d);
    tri(out, 'limestone', P(c - w, 16.3, 0.3), P(c + w, 16.3, 0.3), P(c, 19, 0.3), stone);
    for (const s of [-1, 1]) {
      const lo = [c + s * (w + 0.6), 16.3];
      const hi = [c, 19];
      const seg = s < 0 ? [lo, hi] : [hi, lo];
      quad4(out, 'limestone', P(seg[0][0], seg[0][1] - 0.4, 1.2), P(seg[1][0], seg[1][1] - 0.4, 1.2), P(seg[1][0], seg[1][1] + 0.3, 1.2), P(seg[0][0], seg[0][1] + 0.3, 1.2), stoneLight);
      quad4(out, 'roof', P(seg[0][0], seg[0][1] + 0.3, 1.2), P(seg[1][0], seg[1][1] + 0.3, 1.2), P(seg[1][0], seg[1][1] + 0.3, -8), P(seg[0][0], seg[0][1] + 0.3, -8), lead);
      if (!L.strips)
        quad4(out, 'limestone', P(seg[1][0], seg[1][1] - 0.4, 1.2), P(seg[0][0], seg[0][1] - 0.4, 1.2), P(seg[0][0], seg[0][1] - 0.4, 0.3), P(seg[1][0], seg[1][1] - 0.4, 0.3), stoneDark);
    }
    arch(out, 'glass', G, c, 11.4, 12, 3, 0.1, glass, Math.max(4, L.arc));
  }

  ARCHES.forEach((x) => {
    const half = 3.35;
    const spring = 10.35;
    // recessed arch bay: a raised round frame, the glazing, bronze doors and steps
    if (L.strips) {
      arch(out, 'glass', F, x, 0.8, spring, half, 0.08, mixed, 4);
    } else {
      archivolt(out, F, x, spring, half, 1, 0.45, stoneLight, L.arc);
      for (const s of [-1, 1])
        fbox(out, 'limestone', F, x + s * (half + 0.5) - 0.5, x + s * (half + 0.5) + 0.5, 0, spring, -0.2, 0.45, stoneLight);
      arch(out, 'glass', F, x, 1, spring, half, 0.08, glass, L.arc);
      fbox(out, bronzeSlot, F, x - half, x + half, 1, 4, 0, 0.24, bronze);
      fbox(out, 'limestone', F, x - 4, x + 4, FOOT, 1, -0.2, 1.4, stoneDark);
    }
    if (L.relief) {
      for (const u of [-2.45, -1.6, 1.6, 2.45])
        face(out, bronzeSlot, F, x + u - 0.08, x + u + 0.08, 4, spring + (Math.abs(u) > 2 ? 2 : 2.8), 0.14, sash);
      for (const u of [-0.8, 0, 0.8]) face(out, bronzeSlot, F, x + u - 0.05, x + u + 0.05, 4, spring + 3.1, 0.13, sash);
      for (const y of [5.6, 7.2, 8.8, 10.4, 12]) {
        const w = y > spring ? Math.sqrt(half * half - (y - spring) ** 2) : half;
        face(out, bronzeSlot, F, x - w, x + w, y - 0.05, y + 0.05, 0.12, sash);
      }
      for (const u of [-2.2, 0, 2.2]) face(out, 'glass', F, x + u - 0.85, x + u + 0.85, 1.15, 3.4, 0.28, glass);
      for (const [d, y] of [
        [2.1, 0.66],
        [2.8, 0.33],
      ])
        fbox(out, 'limestone', F, x - 4, x + 4, FOOT, y, -0.2, d, stoneDark);
      // cartouche over the crown of the arch
      fbox(out, 'limestone', F, x - 0.75, x + 0.75, 16.5, 18.6, 0.5, 1.3, stoneLight, { bottom: true });
      fbox(out, 'limestone', F, x - 0.45, x + 0.45, 13.6, 15.4, 0.3, 1, stoneLight, { bottom: true });
    }
    // pediment, apex 20 m, running back into the hipped roof
    const w = 9.6;
    const base = 16.35;
    const apex = 19.3;
    const Q = (u, y, d) => F.P(x + u, y, d);
    tri(out, 'limestone', Q(-w, base, 0.5), Q(w, base, 0.5), Q(0, apex, 0.5), stone);
    face(out, 'limestone', F, x - 4, x + 4, 14.4, base + 0.02, 0.5, stone);
    quad4(out, 'limestone', Q(-4, 14.4, 0), Q(4, 14.4, 0), Q(4, 14.4, 0.5), Q(-4, 14.4, 0.5), stoneDark);
    for (const s of [-1, 1]) {
      const lo = [s * (w + 0.4), base - 0.12];
      const hi = [0, apex];
      const [a, b] = s < 0 ? [lo, hi] : [hi, lo];
      const t = 0.7;
      quad4(out, 'limestone', Q(a[0], a[1], 2.7), Q(b[0], b[1], 2.7), Q(b[0], b[1] + t, 2.7), Q(a[0], a[1] + t, 2.7), stoneLight);
      quad4(out, 'roof', Q(a[0], a[1] + t, 2.7), Q(b[0], b[1] + t, 2.7), Q(b[0], b[1] + t, -8), Q(a[0], a[1] + t, -8), lead);
      if (!L.strips) quad4(out, 'limestone', Q(b[0], b[1], 2.7), Q(a[0], a[1], 2.7), Q(a[0], a[1], 0.5), Q(b[0], b[1], 0.5), stoneDark);
    }
  });

  // columns in pairs beside every arch, flat pilasters at the outer corners
  const shafts = [];
  ARCHES.forEach((x, i) => {
    for (const s of [-1, 1]) for (const o of [4.95, 7.45]) shafts.push([x + s * o, false]);
    if (i === 0) shafts.push([x0 + 0.75, true], [x0 + 3.9, true]);
    if (i === 2) shafts.push([x1 - 0.75, true], [x1 - 3.9, true]);
  });
  if (L.rows)
    for (const [x, flat] of shafts) {
      if (flat || !L.relief) {
        fbox(out, 'limestone', F, x - 0.62, x + 0.62, 1.15, 13.3, -0.1, flat ? 0.6 : 1.4, stoneLight);
        continue;
      }
      const n = L.columns;
      const z = z1 + 0.85;
      const ringAt = (radius) =>
        Array.from({ length: n }, (_, k) => {
          const t = (-k / n) * Math.PI * 2;
          return [x + radius * Math.cos(t), z + radius * Math.sin(t)];
        });
      walls(out, 'limestone', ringAt(0.68), 1.6, 11.8, stoneLight);
      const foot = ringAt(0.86);
      walls(out, 'limestone', foot, 1.15, 1.6, stone);
      fan(out, 'limestone', foot.map(([a, b]) => [a, 1.6, b]), stone);
      fbox(out, 'limestone', F, x - 0.78, x + 0.78, 11.8, 12.9, 0.07, 1.63, stoneLight, { bottom: true });
      fbox(out, 'limestone', F, x - 0.95, x + 0.95, 12.9, 13.32, 0, 1.75, stone, { bottom: true });
    }
  // small arched niches with relief panels between the pairs
  for (const x of [ARCHES[0] - 10.4, MID - SPAN / 2, MID + SPAN / 2, ARCHES[2] + 10.2]) {
    if (L.strips) continue;
    arch(out, 'glass', F, x, 1.2, 6.1, 1.25, 0.1, glass, L.arc);
    if (!L.relief) continue;
    archivolt(out, F, x, 6.1, 1.25, 0.4, 0.2, stoneLight, L.arc);
    fbox(out, 'limestone', F, x - 1.6, x + 1.6, 8.5, 9, -0.1, 0.22, stoneLight, { bottom: true });
    fbox(out, 'limestone', F, x - 1.35, x + 1.35, 10, 11.7, -0.1, 0.18, stoneDark, { bottom: true });
  }
}

function station(out, name) {
  const L = levels[name];
  towerWalls(out, L);
  lowBlocks(out, L);
  waitingRoom(out, L);
}

export const buildMaster = (out) => station(out, 'master');
export const buildDistrict = (out) => station(out, 'district');
export const buildSkyline = (out) => station(out, 'skyline');
