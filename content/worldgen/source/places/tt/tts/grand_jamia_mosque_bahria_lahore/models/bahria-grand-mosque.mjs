/** Lahore's circular prayer hall, square minarets and arcaded Charbagh. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { graph: 'brick_flemish', slot: 'wall', roughness: 0.87 },
  tile: { graph: 'clay_fired', slot: 'roof', roughness: 0.77 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82 },
  stone: { graph: 'stone_travertine', slot: 'foundation', roughness: 0.89 },
  trim: { graph: 'brick_glazed', slot: 'trim', roughness: 0.65 },
  glass: { localRef: 'palette:#566469', slot: 'window', roughness: 0.48, metallic: 0.09 },
};

const tau = 2 * Math.PI;
const terracotta = rgb('ab8479');
const matte = rgb('946f62');
const rim = rgb('bd9780');
const dark = rgb('4d4946');
const tile = rgb('607b6d');
const jade = rgb('537b6b');
const stone = rgb('bcb6a5');
const brass = rgb('b2935d');
const roof = rgb('bfc1b8');
const courtyardY = 1.64;

function panel(out, key, points, color, preferred) {
  let p = points;
  let n = normalFor(...p);
  if (preferred && n.reduce((sum, v, i) => sum + v * preferred[i], 0) < 0) {
    p = [...p].reverse();
    n = normalFor(...p);
  }
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, n, color);
}

function dome(out, center, y, r, h, tier, large = false) {
  const sides = large
    ? tier === 2
      ? 44
      : tier === 1
        ? 22
        : 12
    : tier === 2
      ? 13
      : tier === 1
        ? 6
        : 5;
  const full = [
    [0, r * 0.96, 'brick', matte],
    [0.12, r, 'trim', large ? jade : rim],
    [0.29, r * 1.047, 'tile', terracotta],
    [0.47, r * 0.986, 'tile', terracotta],
    [0.65, r * 0.79, 'tile', terracotta],
    [0.84, r * 0.495, 'tile', rim],
    [0.96, r * 0.14, 'tile', rim],
  ];
  const simple =
    tier === 2 || (large && tier)
      ? full
      : tier === 1
        ? [full[0], full[2], full[4], full[6]]
        : large
          ? [full[0], full[2], full[4]]
          : [full[0], full[3]];
  const point = (a, [f, r]) => [
    center[0] + r * Math.cos(a),
    y + f * h,
    center[1] + r * Math.sin(a),
  ];
  const tip = [center[0], y + h, center[1]];
  for (let i = 0; i < sides; i++) {
    const a = (-i * tau) / sides,
      b = (-(i + 1) * tau) / sides;
    for (let j = 1; j < simple.length; j++) {
      const lower = simple[j - 1],
        upper = simple[j],
        [, , key, color] = upper;
      panel(out, key, [point(a, lower), point(b, lower), point(b, upper), point(a, upper)], color);
    }
    panel(out, 'tile', [point(a, simple.at(-1)), point(b, simple.at(-1)), tip], rim);
  }
  if (large && tier)
    profile(
      out,
      [
        [y + h - 0.13, 0.22, 0.22, 'trim', brass],
        [y + h + 0.72, 0.13, 0.13, 'trim', brass],
        [y + h + 1.32, 0.039, 0.039, 'trim', brass],
      ],
      8,
      center,
    );
}

/** An arch tangent to the circular wall, or laid along a straight arcade. */
function pointed(f, half, shoulder, top) {
  const u = 2 * f - 1;
  return [u * half, shoulder + (top - shoulder) * Math.pow(Math.max(0, 1 - u * u), 0.78)];
}
function recess(out, point, half, bottom, shoulder, top, segments, w, direction) {
  panel(
    out,
    'glass',
    [
      point(-half, bottom, 0),
      point(half, bottom, 0),
      point(half, shoulder, 0),
      point(-half, shoulder, 0),
    ],
    dark,
    direction,
  );
  const center = point(0, shoulder, 0);
  for (let i = 0; i < segments; i++) {
    const p = pointed(i / segments, half, shoulder, top),
      q = pointed((i + 1) / segments, half, shoulder, top);
    panel(out, 'glass', [center, point(q[0], q[1], 0), point(p[0], p[1], 0)], dark, direction);
    if (w > 0) {
      const a = pointed(i / segments, half + w, shoulder, top + w),
        b = pointed((i + 1) / segments, half + w, shoulder, top + w);
      panel(
        out,
        'trim',
        [
          point(q[0], q[1], 0.014),
          point(b[0], b[1], 0.014),
          point(a[0], a[1], 0.014),
          point(p[0], p[1], 0.014),
        ],
        jade,
        direction,
      );
    }
  }
}

function hall(out, tier) {
  const n = [13, 30, 58][tier];
  const rings = [
    [-4.05, 43.2, 'stone', stone],
    [-1.05, 46.45, 'stone', stone],
    [0.28, 46.75, 'stone', stone],
    [1.25, 43.42, 'brick', rim],
    [4.98, 42.7, 'brick', terracotta],
    [5.77, 42.0, 'stone', stone],
    [6.1, 39.2, 'brick', matte],
    [21.82, 39.06, 'brick', terracotta],
    [22.58, 39.39, 'trim', tile],
    [23.11, 39.11, 'roof', roof],
    [24.29, 39.22, 'roof', roof],
    [27.59, 23.98, 'roof', roof],
  ];
  const shell = tier ? rings : rings.filter((_, i) => [0, 2, 5, 7, 10, 11].includes(i));
  profile(
    out,
    shell.map(([y, r, k, t]) => [y, r, r, k, t]),
    n,
  );
  // Grand dome: 15.2 m spread and 12.1 m rise (Wikipedia), concentric with the hall.
  dome(out, [0, 0], 27.7, 15.2, 12.1, tier, true);
  // Sixteen roof domes (the published 20 smaller domes less the four minaret cupolas), evenly spaced
  // midway between the grand dome rim and the upper roof edge, the first on the +X axis.
  const smallDomes = 16;
  const ringRadius = (15.2 + 23.98) / 2;
  for (let i = 0; i < smallDomes; i++) {
    const angle = (tau * i) / smallDomes;
    dome(
      out,
      [ringRadius * Math.cos(angle), ringRadius * Math.sin(angle)],
      27.34,
      3.01,
      4.24,
      tier,
    );
  }
  const openings = tier === 2 ? 29 : 17;
  if (tier)
    for (let i = 0; i < openings; i++) {
      const a = (tau * (i + 0.53)) / openings;
      const x = Math.cos(a),
        z = Math.sin(a);
      const point = (u, y, v) => [(39.27 + v) * x - u * z, y, (39.27 + v) * z + u * x];
      recess(out, point, 2.29, 8.36, 15.7, 19.88, tier === 2 ? 7 : 4, tier === 2 ? 0.16 : 0, [x, 0, z]);
    }
  const front = 41.78;
  // The porch, stair and entrance corridor are centred on the mapped entrance arm of the compound
  // outline (OSM way 788417487), 5.92 m east of their earlier placement.
  const px = 5.92;
  box(out, 'brick', [px - 18.2, 4.5, 34.3], [px + 8.18, 23.7, front], matte);
  box(out, 'brick', [px - 18.64, 23.69, 34.2], [px + 8.7, 24.52, front + 0.19], rim);
  box(out, 'stone', [px - 18.9, -0.68, 40.5], [px + 8.82, 6.07, 45.56], stone);
  const doors = tier >= 1 ? 3 : 1;
  for (let i = 0; i < doors; i++) {
    const x = px + (doors === 1 ? -4.8 : -13.15 + i * 8.42);
    const center = i === 1 || doors === 1;
    const point = (u, y, v) => [x + u, y, front + 0.08 + v];
    recess(
      out,
      point,
      center ? 3.35 : 2.65,
      6.08,
      center ? 15.65 : 13.16,
      center ? 20.27 : 18.48,
      tier === 2 ? 10 : 5,
      0.22,
      [0, 0, 1],
    );
  }
  const steps = [6, 11, 17][tier];
  for (let i = 0; i < steps; i++) {
    const from = 44.8 + (16.3 * i) / steps,
      to = 44.8 + (16.3 * (i + 1)) / steps;
    const high = 6.1 - ((6.1 - courtyardY) * (i + 1)) / steps;
    box(out, 'stone', [px - 17.0, -0.68, from], [px + 7.85, high, to + 0.018], stone);
  }
  // Red entrance corridor roof gives the garden-side gallery its visual termination.
  box(out, 'brick', [px - 18.2, -0.68, 43.6], [px - 17.48, 13.03, 64.6], matte);
  box(out, 'brick', [px + 7.91, -0.68, 43.6], [px + 8.62, 13.03, 65.21], matte);
  box(out, 'roof', [px - 18.19, 12.38, 44], [px + 8.59, 13.3, 64.96], roof);
}

const towerCenters = [
  [-35.288, 25.358],
  [-33.61, -30.256],
  [29.313, 35.521],
  [31.324, -31.899],
];
function minaret(out, [x, z], tier) {
  const s = 2.23;
  if (!tier) {
    box(out, 'brick', [x - s, -1.8, z - s], [x + s, 40.84, z + s], matte);
    box(out, 'brick', [x - 1.93, 40.84, z - 1.93], [x + 1.93, 47.68, z + 1.93], terracotta);
    dome(out, [x, z], 47.59, 1.21, 2.702, tier);
    return;
  }
  box(out, 'stone', [x - s, -2.45, z - s], [x + s, 1.27, z + s], stone);
  box(out, 'brick', [x - s, 1.26, z - s], [x + s, 5.88, z + s], terracotta);
  box(out, 'brick', [x - 1.93, 5.84, z - 1.93], [x + 1.93, 40.81, z + 1.93], matte);
  box(out, 'brick', [x - 2.06, 40.5, z - 2.06], [x + 2.06, 42.06, z + 2.06], rim);
  for (const a of [-1.51, 1.51])
    for (const b of [-1.51, 1.51])
      box(
        out,
        'brick',
        [x + a - 0.355, 41.95, z + b - 0.355],
        [x + a + 0.355, 47.21, z + b + 0.355],
        terracotta,
      );
  box(out, 'trim', [x - 1.96, 47.07, z - 1.96], [x + 1.96, 47.65, z + 1.96], jade);
  dome(out, [x, z], 47.59, 1.21, 2.702, tier);
  if (tier < 2) return;
  for (const s of [-1, 1]) {
    for (const y of [8.65, 18.36, 28.09, 36.61]) {
      box(
        out,
        'trim',
        [x - 0.93, y, z + s * 1.936 - 0.026],
        [x + 0.93, y + 3.1, z + s * 1.936 + 0.026],
        tile,
      );
      box(
        out,
        'trim',
        [x + s * 1.936 - 0.026, y, z - 0.93],
        [x + s * 1.936 + 0.026, y + 3.1, z + 0.93],
        tile,
      );
    }
    box(
      out,
      'brick',
      [x - 1.55, 9.35, z + s * 1.95 - 0.05],
      [x - 1.44, 37.65, z + s * 1.95 + 0.05],
      rim,
    );
    box(
      out,
      'brick',
      [x + 1.44, 9.35, z + s * 1.95 - 0.05],
      [x + 1.55, 37.65, z + s * 1.95 + 0.05],
      rim,
    );
  }
}

function arcade(out, a, b, count, tier, entrance = false) {
  const y = courtyardY, depth = 5.1, high = entrance ? 11.7 : 8.86;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    span = length / count;
  const ux = (b[0] - a[0]) / length,
    uz = (b[1] - a[1]) / length,
    nx = -uz,
    nz = ux;
  const p = (offset, height, d) => [
    a[0] + offset * ux + d * nx,
    height,
    a[1] + offset * uz + d * nz,
  ];
  const face = (key, points, color, d) => panel(out, key, points, color, [nx * d, 0, nz * d]);
  if (!tier) {
    for (const side of [-1, 1]) {
      const d = (side * depth) / 2;
      face(
        'brick',
        [p(0, y, d), p(length, y, d), p(length, high, d), p(0, high, d)],
        terracotta,
        side,
      );
    }
    panel(
      out,
      'roof',
      [
        p(0, high, -depth / 2),
        p(length, high, -depth / 2),
        p(length, high, depth / 2),
        p(0, high, depth / 2),
      ],
      roof,
      [0, 1, 0],
    );
    return;
  }
  for (let j = 0; j < count; j++) {
    const center = span * (j + 0.5),
      left = center - span * 0.5,
      right = center + span * 0.5;
    const half = span * 0.397,
      shoulder = y + (entrance ? 3.7 : 2.1),
      top = y + (entrance ? 7.7 : 4.44);
    const arch = (z) => pointed(z, half, shoulder, top);
    const segments = tier === 2 ? 6 : 2;
    for (const side of [-1, 1]) {
      const edge = (side * depth) / 2;
      for (const [u, v] of [
        [left, center - half],
        [center + half, right],
      ]) {
        face(
          'brick',
          [p(u, y - 0.61, edge), p(v, y - 0.61, edge), p(v, high, edge), p(u, high, edge)],
          terracotta,
          side,
        );
      }
      for (let i = 0; i < segments; i++) {
        const [u, uy] = arch(i / segments),
          [v, vy] = arch((i + 1) / segments);
        const topU = p(center + u, uy, edge),
          topV = p(center + v, vy, edge);
        face(
          'brick',
          [topU, topV, p(center + v, high, edge), p(center + u, high, edge)],
          terracotta,
          side,
        );
        if (tier === 2)
          face(
            'trim',
            [
              p(center + u, uy, edge + 0.019 * side),
              p(center + v, vy, edge + 0.019 * side),
              p(center + v, vy + 0.16, edge + 0.019 * side),
              p(center + u, uy + 0.16, edge + 0.019 * side),
            ],
            jade,
            side,
          );
      }
    }
    panel(
      out,
      'roof',
      [
        p(left, high, -depth / 2),
        p(right, high, -depth / 2),
        p(right, high, depth / 2),
        p(left, high, depth / 2),
      ],
      roof,
      [0, 1, 0],
    );
    if (tier === 2) {
      const l = center - half,
        r = center + half,
        d = depth / 2;
      panel(
        out,
        'brick',
        [p(l, y - 0.61, -d), p(l, shoulder, -d), p(l, shoulder, d), p(l, y - 0.61, d)],
        matte,
        [ux, 0, uz],
      );
      panel(
        out,
        'brick',
        [p(r, y - 0.61, -d), p(r, shoulder, -d), p(r, shoulder, d), p(r, y - 0.61, d)],
        matte,
        [-ux, 0, -uz],
      );
    }
  }
}

function gate(out, [x, z], side, tier) {
  const along = side === 'north';
  const half = 6.7;
  const to = (u, h, v) => (along ? [x + u, h, z + v] : [x + v, h, z + u]);
  const top = 10.6;
  if (!tier) {
    box(out, 'brick', [x - half, courtyardY - 0.92, z - half], [x + half, top, z + half], matte);
    return;
  }
  const portal = half * 0.63;
  for (const s of [-1, 1]) {
    const lo = along
      ? [x + s * 4.75 - 1.8, courtyardY - 0.92, z - half]
      : [x - half, courtyardY - 0.92, z + s * 4.75 - 1.8];
    const hi = along ? [x + s * 4.75 + 1.8, top, z + half] : [x + half, top, z + s * 4.75 + 1.8];
    box(out, 'brick', lo, hi, matte);
  }
  box(out, 'roof', [x - half, top, z - half], [x + half, top + 0.57, z + half], roof);
  for (const depth of [-half, half]) {
    const steps = tier >= 2 ? 8 : tier ? 5 : 2;
    for (let i = 0; i < steps; i++) {
      const [a, ya] = pointed(i / steps, portal, courtyardY + 1.9, 9.45);
      const [b, yb] = pointed((i + 1) / steps, portal, courtyardY + 1.9, 9.45);
      panel(
        out,
        'brick',
        [to(a, ya, depth), to(b, yb, depth), to(b, top, depth), to(a, top, depth)],
        terracotta,
        along ? [0, 0, Math.sign(depth)] : [Math.sign(depth), 0, 0],
      );
      if (tier)
        panel(
          out,
          'trim',
          [
            to(a, ya, depth + Math.sign(depth) * 0.015),
            to(b, yb, depth + Math.sign(depth) * 0.015),
            to(b, yb + 0.19, depth + Math.sign(depth) * 0.016),
            to(a, ya + 0.19, depth + Math.sign(depth) * 0.016),
          ],
          jade,
          along ? [0, 0, Math.sign(depth)] : [Math.sign(depth), 0, 0],
        );
    }
    if (tier === 2)
      for (const x of [-5.35, 5.35]) {
        const point = (u, y, v) => to(x + u, y, depth + Math.sign(depth) * (0.025 + v));
        recess(
          out,
          point,
          1.03,
          courtyardY + 1.28,
          courtyardY + 2.95,
          courtyardY + 4.07,
          5,
          0.11,
          along ? [0, 0, Math.sign(depth)] : [Math.sign(depth), 0, 0],
        );
      }
  }
  if (tier && along) {
    for (let i = 0; i < 6; i++) {
      const top = courtyardY - i * 0.225;
      box(
        out,
        'stone',
        [x - half + 0.14, courtyardY - 1.45, z + half + i * 0.69],
        [x + half - 0.14, top, z + half + (i + 1) * 0.69],
        stone,
      );
    }
  }
}

function compound(out, tier) {
  // Gallery corners: the mapped courtyard walls of the compound outline (OSM way 788417487) inset 3 m.
  const north = [
      [-51.02, 158.66],
      [23.27, 161.69],
    ],
    south = [
      [-48.19, 66.26],
      [24.7, 69.63],
    ];
  const short = tier === 2 ? 4 : 3;
  const long = tier === 2 ? 7 : 5;
  const galleries = [
    [north[0], [-22.02, 159.84], [-11.9, 160.26], north[1], short, short],
    [south[0], [-12.2, 67.92], [14.1, 69.14], south[1], short + 1, 2],
    [south[0], [-49.52, 109.57], [-49.83, 119.75], north[0], long, long],
    [south[1], [24.09, 109.0], [23.93, 119.28], north[1], long, long],
  ];
  for (const [start, entryStart, entryEnd, end, before, after] of galleries) {
    arcade(out, start, entryStart, before, tier);
    const prayerEntrance = start === south[0];
    arcade(out, entryStart, entryEnd, prayerEntrance ? 3 : 1, tier, prayerEntrance);
    arcade(out, entryEnd, end, after, tier);
  }
  gate(out, [-16.96, 168.02], 'north', tier);
  gate(out, [-60.58, 114.66], 'side', tier);
  gate(out, [27.97, 114.14], 'side', tier);
  // The native fountain stays inside this stone rim and either side is open to the garden walk.
  const [left, right, low, high] = [-21.92, -10.23, 103.83, 124.05],
    y = courtyardY + 0.18;
  for (const z of [low, high])
    box(out, 'stone', [left, y - 0.18, z - 0.24], [right, y + 0.17, z + 0.24], stone);
  for (const x of [left, right])
    box(out, 'stone', [x - 0.24, y - 0.18, low], [x + 0.24, y + 0.17, high], stone);
}

function mosque(out, tier) {
  hall(out, tier);
  for (const p of towerCenters) minaret(out, p, tier);
  compound(out, tier);
}
export const buildMaster = outward((out) => mosque(out, 2), { grade: -2 });
export const buildDistrict = outward((out) => mosque(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildSkyline = outward((out) => mosque(out, 0), { grade: -2, maxTriangles: 1000 });
