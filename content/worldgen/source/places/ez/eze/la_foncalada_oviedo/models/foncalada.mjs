import { ShapeUtils, Vector2 } from 'three';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './foncalada-fit.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  slab: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ruin: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.99 },
  wet: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.25 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.13 },
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94 },
};
const ashlar = rgb('c4ad8a'),
  slab = rgb('827861'),
  shade = rgb('665949'),
  dry = rgb('90836e');
const rust = rgb('59402f'),
  water = rgb('524435'),
  dark = rgb('312d24'),
  patina = rgb('756d53'),
  wall = rgb('b9b3a5'),
  coping = rgb('a39c8d'),
  voussoir = rgb('ad9571'),
  railing = rgb('5a3830');
const xz = (u, v) => site.east.map((x, i) => x * u + site.south[i] * v);
const at = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, y, z];
};
const face = (a, b) => wallFace(xz(...a), xz(...b));
const west = -1.92,
  east = 1.86,
  north = -1.55,
  south = 1.55;
const roofBase = 2.95,
  gableEave = 3.04,
  ridge = 3.89,
  archRadius = 0.9,
  spring = 1.56;

function masonryFace(out, F, edge, holes = [], color = ashlar) {
  const points = edge.concat(holes.flat());
  const vertex = ([u, y]) => new Vector2(u, y);
  for (const [a, b, c] of ShapeUtils.triangulateShape(
    edge.map(vertex),
    holes.map((r) => r.map(vertex)),
  )) {
    const [p, q, r] = [points[a], points[b], points[c]];
    const forward = (q[0] - p[0]) * (r[1] - p[1]) > (r[0] - p[0]) * (q[1] - p[1]);
    tri(out, 'stone', F.P(...p), F.P(...(forward ? q : r)), F.P(...(forward ? r : q)), color);
  }
}
function roofSlabs(out, lod) {
  const span = 1.71,
    left = west - 0.15,
    right = east + 0.15;
  for (const sign of [-1, 1]) {
    const rows = lod < 2 ? 2 : 4,
      cols = lod === 3 ? 10 : lod === 2 ? 6 : 2;
    const low = roofBase + 0.008;
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < cols; col++) {
        const slope = (v) => ridge - ((ridge - low) * v) / span;
        const u0 = left + ((right - left) * col) / cols + 0.006,
          u1 = left + ((right - left) * (col + 1)) / cols - 0.006;
        const v0 = (row * span) / rows,
          v1 = ((row + 1) * span) / rows - 0.009;
        const patch = [
          at(u0, slope(v1), sign * v1),
          at(u1, slope(v1), sign * v1),
          at(u1, slope(v0), sign * v0),
          at(u0, slope(v0), sign * v0),
        ];
        quad4(
          out,
          'slab',
          ...(sign === 1 ? patch : patch.toReversed()),
          (row + 2 * col) % 4 === 0 ? dry : slab,
        );
      }
    const cover = [
      at(left, low - 0.025, sign * span),
      at(right, low - 0.025, sign * span),
      at(right, ridge - 0.025, 0),
      at(left, ridge - 0.025, 0),
    ];
    quad4(out, 'slab', ...(sign === 1 ? cover : cover.toReversed()), patina);
    quad4(out, 'slab', ...(sign === 1 ? cover.toReversed() : cover), patina);
    const F =
      sign === 1
        ? face([west, sign * 1.58], [east, sign * 1.58])
        : face([east, sign * 1.58], [west, sign * 1.58]);
    fbox(out, 'slab', F, -0.12, F.length + 0.12, 2.75, 2.96, 0, 0.155, slab);
  }
}
function vaultHouse(out, lod) {
  const front = face([east, south], [east, north]),
    behind = face([west, north], [west, south]);
  const mid = front.length * 0.5;
  const upper = roundArch(archRadius, [5, 9, 14, 20][lod]).map(([x, y]) => [mid + x, spring + y]);
  const ring = [[mid - archRadius, 0.12], ...upper, [mid + archRadius, 0.12]];
  const outline = (F) => [
    [0, -0.17],
    [F.length, -0.17],
    [F.length, gableEave],
    [F.length * 0.5, ridge - 0.024],
    [0, gableEave],
  ];
  masonryFace(out, front, outline(front), [ring]);
  masonryFace(out, behind, outline(behind), [], slab);
  // Follow the façade aperture through the real barrel vault.
  const depth = 3.19;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (i !== ring.length - 1)
      quad4(
        out,
        'stone',
        front.P(...a),
        front.P(...a, -depth),
        front.P(...b, -depth),
        front.P(...b),
        shade,
      );
    const cx = [mid, 1.08];
    tri(out, 'stone', front.P(...b, -depth), front.P(...a, -depth), front.P(...cx, -depth), shade);
  }
  for (const f of [face([east, north], [west, north]), face([west, south], [east, south])]) {
    masonryFace(out, f, [
      [0, -0.17],
      [f.length, -0.17],
      [f.length, gableEave],
      [0, gableEave],
    ]);
    fbox(out, 'slab', f, -0.05, f.length + 0.05, -0.16, 0.18, 0, 0.095, patina);
  }
  if (lod > 0) {
    const widen = ([u, y]) => [mid + (u - mid) * 1.2, spring + (y - spring) * 1.26];
    for (let j = 1; j < upper.length; j++) {
      const a = upper[j - 1],
        b = upper[j];
      quad4(
        out,
        'ruin',
        front.P(...b, 0.047),
        front.P(...a, 0.047),
        front.P(...widen(a), 0.047),
        front.P(...widen(b), 0.047),
        j % 2 === 0 ? voussoir : ashlar,
      );
    }
    for (const sign of [-1, 1])
      fbox(
        out,
        'ruin',
        front,
        mid + sign * 1.04 - 0.16,
        mid + sign * 1.04 + 0.16,
        0.08,
        spring + 0.04,
        0.008,
        0.075,
        ashlar,
      );
    const crossY = 3.365;
    fbox(
      out,
      'slab',
      front,
      mid - 0.032,
      mid + 0.032,
      crossY - 0.176,
      crossY + 0.14,
      0.003,
      0.025,
      patina,
    );
    fbox(
      out,
      'slab',
      front,
      mid - 0.141,
      mid + 0.141,
      crossY - 0.035,
      crossY + 0.034,
      0.004,
      0.026,
      patina,
    );
    if (lod > 1) {
      const rear = face([west + 0.23, north], [west + 0.23, south]);
      fbox(
        out,
        'ruin',
        rear,
        rear.length * 0.5 - 0.21,
        rear.length * 0.5 + 0.21,
        0.13,
        0.51,
        0,
        0.015,
        dark,
      );
      for (const sign of [-1, 1]) {
        const mark = mid + sign * 0.29;
        beam(
          out,
          'slab',
          front.P(mark - 0.05, crossY - 0.14, 0.021),
          front.P(mark, crossY - 0.04, 0.021),
          0.021,
          0.022,
          patina,
        );
        beam(
          out,
          'slab',
          front.P(mark + 0.05, crossY - 0.14, 0.021),
          front.P(mark, crossY - 0.04, 0.021),
          0.021,
          0.022,
          patina,
        );
      }
    }
  }
  roofSlabs(out, lod);
}
function capped(out, slot, ring, bottom, top, color, { holes = [], surface = slot } = {}) {
  extrude(out, slot, ring, bottom, top, color, { holes, top: false });
  const points = ring.concat(holes.flat());
  const vec = ([x, z]) => new Vector2(x, z);
  const atTop = ([x, z]) => [x, top, z];
  for (const [a, b, c] of ShapeUtils.triangulateShape(
    ring.map(vec),
    holes.map((h) => h.map(vec)),
  )) {
    const [p, q, r] = [points[a], points[b], points[c]];
    const forward = (r[0] - p[0]) * (q[1] - p[1]) > (q[0] - p[0]) * (r[1] - p[1]);
    tri(out, surface, atTop(p), atTop(forward ? q : r), atTop(forward ? r : q), color);
  }
}
function apron(out, lod) {
  const channel = [
    [-1.61, -0.245],
    [5.74, -0.245],
    [7.78, -0.186],
    [7.78, 0.176],
    [5.74, 0.23],
    [-1.61, 0.245],
  ].map((p) => xz(...p));
  capped(out, 'slab', site.outline, -2.2, 0.006, dry, { holes: [channel], surface: 'ruin' });
  capped(out, 'ruin', channel, -0.25, -0.13, rust);
  const pool = [
    [-1.48, -0.19],
    [2.55, -0.17],
    [6.82, -0.145],
    [7.66, -0.1],
    [7.66, 0.108],
    [3.4, 0.148],
    [-1.48, 0.17],
  ].map((p) => xz(...p));
  capped(out, 'wet', pool, -0.12, -0.084, water);
  for (const side of [-1, 1]) {
    const v = side * 1.84;
    const F = side === 1 ? face([1.13, v], [6.78, v]) : face([6.78, v], [1.13, v]);
    const length = F.length;
    const count = [2, 6, 10, 13][lod];
    for (let j = 0; j < count; j++) {
      const base = ((j + 0.06) * length) / count,
        end = ((j + 0.94) * length) / count;
      const h = 0.19 + (j % 4) * 0.056;
      fbox(out, 'ruin', F, base, end, 0.008, h, -0.29, 0.16, (j + 1) % 3 === 0 ? shade : slab);
    }
  }
  if (lod > 1) {
    for (const [u0, u1, v0, v1] of [
      [-2.58, 1.66, -2.25, -1.61],
      [-2.62, 1.62, 1.73, 2.27],
      [2.29, 7.06, -1.46, -0.52],
      [2.29, 7.06, 0.54, 1.53],
    ]) {
      // Large worn slabs flank the channel; smaller stones lie beside the house.
      const beside = u0 < 0;
      const rows = beside ? 2 : 1,
        cols = beside ? (lod === 3 ? 6 : 4) : 3;
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < cols; col++) {
          const cut0 = u0 + ((u1 - u0) * col) / cols + 0.039,
            cut1 = u0 + ((u1 - u0) * (col + 1)) / cols - 0.036;
          const vv0 = v0 + ((v1 - v0) * row) / rows + 0.026,
            vv1 = v0 + ((v1 - v0) * (row + 1)) / rows - 0.024;
          const h = 0.014 + ((row * 11 + col * 7) % 5) * 0.006;
          const ring = [
            [cut0, vv0],
            [cut1, vv0 + 0.016],
            [cut1 - 0.026, vv1],
            [cut0 + 0.036, vv1],
          ].map((p) => xz(...p));
          capped(out, 'ruin', ring, 0.009, h + 0.015, (col + row) % 3 === 1 ? slab : dry);
        }
    }
  }
  const rim = site.apronAxes;
  // Bounded masonry meets the preserved higher public walks around the dig.
  for (const [a, b, h] of [
    [0, 1, 1.47],
    [1, 2, 1.78],
    [5, 0, 1.66],
  ]) {
    const A = rim[a],
      B = rim[b],
      F = face(A, B);
    fbox(out, 'concrete', F, 0.015, F.length - 0.015, -1.46, h, -0.11, 0.1, wall);
    fbox(out, 'concrete', F, 0.017, F.length - 0.017, h, h + 0.13, -0.15, 0.13, coping);
    if (lod > 0) {
      const bars = Math.floor(F.length / 1.51);
      for (let j = 0; j <= bars; j++) {
        const u = 0.1 + ((F.length - 0.2) * j) / bars;
        fbox(out, 'iron', F, u - 0.027, u + 0.027, h + 0.11, h + 0.8, -0.025, 0.026, railing);
      }
      for (const y of [h + 0.46, h + 0.79])
        fbox(out, 'iron', F, 0.067, F.length - 0.07, y - 0.018, y + 0.019, -0.023, 0.022, railing);
    }
  }
}
function build(out, lod) {
  apron(out, lod);
  vaultHouse(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
