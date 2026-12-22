import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  seat: surface('wall', 'stone_limestone_raw', 0.93),
  ruin: surface('foundation', 'stone_limestone_weathered', 0.96),
  earth: surface('foundation', 'stone_sandstone_raw', 0.98),
};
const tint = palette({
  limestone: 'bbaa8d',
  edge: 'c6b89f',
  old: 'b0a085',
  cool: 'b6ada0',
  clay: 'a89172',
  dust: 'b2a285',
  tray: 'b6ad98',
  weather: 'a39781',
});
const [c, s] = site.axis;
const world = (x, y, z) => [c * x + s * z, y, -s * x + c * z];
const ground = floorSampler(site.terrainGrid);
const height = -1.12;
const centre = -0.46;
const radial = (a, r) => [Math.sin(a) * r, centre - Math.cos(a) * r];
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const rows = [
  { inner: 1.32, outer: 1.91, top: 0.24, angles: [-1.59, 1.58] },
  { inner: 1.9, outer: 2.49, top: 0.46, angles: [-1.63, 1.53] },
  { inner: 2.47, outer: 3.13, top: 0.68, angles: [-1.59, 1.44] },
  { inner: 3.1, outer: 3.75, top: 0.88, angles: [-1.49, 1.36] },
  { inner: 3.71, outer: 4.35, top: 1.08, angles: [-1.43, 1.16] },
  { inner: 4.3, outer: 4.94, top: 1.29, angles: [-1.37, 0.94] },
  { inner: 4.93, outer: 5.57, top: 1.5, angles: [-1.28, 0.71] },
];

function variation(seed, salt) {
  let mixed = Math.imul(seed + 71, 0x27d4eb2d) ^ Math.imul(salt + 17, 0x85ebca6b);
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0xc2b2ae35);
  return ((mixed ^ (mixed >>> 13)) >>> 0) / 0x100000000;
}

function block(out, slot, outline, bottom, top, color, id, wear = 0) {
  const [cx, cz] = outline.reduce(
    ([x, z], [u, v]) => [x + u / outline.length, z + v / outline.length],
    [0, 0],
  );
  const base = outline.map(([x, z]) => world(x, bottom, z));
  const cap = outline.map(([x, z], i) =>
    world(mix(x, cx, wear * 0.21), top + wear * (variation(id, i) - 0.44), mix(z, cz, wear * 0.21)),
  );
  loft(out, slot, [base, cap], color);
}

function wedge(out, slot, inner, outer, a, b, y0, y1, color, id, wear) {
  const corners = [radial(a, outer), radial(a, inner), radial(b, inner), radial(b, outer)];
  const points =
    wear > 0.055
      ? corners.flatMap((point, i) => [
          blend(point, corners[(i + 3) % 4], 0.1 + variation(id, i) * 0.08),
          blend(point, corners[(i + 1) % 4], 0.1 + variation(id, i + 12) * 0.08),
        ])
      : corners;
  block(out, slot, points, y0, y1, color, id, wear);
}

function seats(out, level) {
  for (const [i, row] of rows.entries()) {
    const {
      inner,
      outer,
      top,
      angles: [start, end],
    } = row;
    const y = height + top;
    const bottom = height + (i === 0 ? -0.13 : rows[i - 1].top - 0.1);
    const stairAngles = [-0.78, 0.88].filter((a) => a > start + 0.12 && a < end - 0.12);
    const riserAngle = 0.21 / (inner + 0.26);
    const bounds = [start, ...stairAngles.flatMap((a) => [a - riserAngle, a + riserAngle]), end];
    for (let section = 0; section < bounds.length; section += 2) {
      const a = bounds[section],
        b = bounds[section + 1];
      const spacing = [1.54, 1.02, 0.78, 0.68][level];
      const count = Math.max(1, Math.ceil(((b - a) * outer) / spacing));
      for (let j = 0; j < count; j++) {
        const id = i * 191 + section * 37 + j;
        if (i >= 4 && level >= 2 && (j === count - 1 || j === 0) && variation(id, 8) > 0.73)
          continue;
        const gap = level >= 2 ? 0.014 / outer : 0.003 / outer;
        const q = mix(a, b, j / count) + gap,
          r = mix(a, b, (j + 1) / count) - gap;
        const p = i < 4 ? tint.limestone : tint.edge;
        const color = blend(
          p,
          variation(id, 5) > 0.55 ? tint.cool : tint.old,
          variation(id, 7) * 0.65,
        );
        wedge(
          out,
          'seat',
          inner + (level >= 2 ? 0.052 * variation(id, 2) : 0),
          outer - 0.012 - (level >= 2 ? 0.046 * variation(id, 2) : 0),
          q,
          r,
          bottom,
          y + 0.056 * (variation(id, 3) - 0.5),
          color,
          id,
          level >= 2 ? 0.102 : 0.028,
        );
      }
      if (section + 2 >= bounds.length) continue;
      const [left, right] = [b, bounds[section + 2]];
      const middle = mix(inner, outer, 0.53);
      wedge(
        out,
        'ruin',
        inner,
        middle,
        left,
        right,
        bottom,
        y - 0.12,
        tint.old,
        i * 23 + section,
        0.031,
      );
      wedge(
        out,
        'seat',
        middle,
        outer,
        left,
        right,
        bottom,
        y - 0.025,
        tint.limestone,
        i * 19 + section,
        0.03,
      );
    }
  }
}

function terrainCourt(out, level) {
  const ring = site.excavation;
  const doorwayAt = 3;
  const jamb = 1.66;
  const boundary = ring.flatMap((point, i) => {
    const next = ring[(i + 1) % ring.length];
    if (i === doorwayAt)
      return [
        point,
        ...[-jamb, jamb].map((x) => [
          x,
          mix(point[1], next[1], (x - point[0]) / (next[0] - point[0])),
        ]),
      ];
    return level === 0 ? [point] : [point, blend(point, next, 0.43)];
  });
  const entrance = (point) => Math.abs(point[0]) === jamb;
  const nearJamb = boundary.map(entrance);
  const outer = boundary.map(([x, z], i) => [nearJamb[i] ? x : x * 1.024, z * 1.024]);
  const shelf = boundary.map(([x, z], i) => [
    nearJamb[i] ? x : x * (0.87 + variation(31, i) * 0.075),
    z * (0.84 + variation(49, i) * 0.1),
  ]);
  const inner = boundary.map(([x, z], i) => [
    nearJamb[i] ? x : x * (0.794 + variation(71, i) * 0.072),
    z * (0.75 + variation(81, i) * 0.084),
  ]);
  const rings = [
    outer.map(([x, z]) => world(x, ground([x, z]) - 0.006, z)),
    shelf.map(([x, z], i) =>
      world(x, Math.max(height + 0.3, ground([x, z]) - 0.22 - variation(93, i) * 0.24), z),
    ),
    inner.map(([x, z]) => world(x, height - 0.02, z)),
  ];
  for (let row = 1; row < rings.length; row++) {
    const previous = rings[row - 1],
      next = rings[row];
    for (let i = 0; i < next.length; i++) {
      const j = (i + 1) % next.length;
      if (nearJamb[i] && nearJamb[j]) continue;
      const points = [previous[i], previous[j], next[j], next[i]];
      quad(
        out,
        'earth',
        points,
        normalFor(points[0], points[1], points[2]),
        blend(tint.dust, tint.clay, variation(row * 7, i) * 0.51),
      );
    }
  }
  // Keep the playable exposed floor continuous across the irregular edge shelves.
  const floor = site.excavation.map(([x, z]) => [x * 0.875, z * 0.84]);
  block(out, 'earth', floor, height - 0.19, height - 0.014, tint.dust, 7);
}

const rect = (x, z, w, d) => [
  [x - w / 2, z - d / 2],
  [x - w / 2, z + d / 2],
  [x + w / 2, z + d / 2],
  [x + w / 2, z - d / 2],
];
function threshold(out, level) {
  block(out, 'earth', rect(0, 1.44, 4.16, 1.12), height - 0.29, height - 0.014, tint.dust, 28);
  block(out, 'seat', rect(0, 1.38, 3.29, 0.86), height - 0.18, height + 0.09, tint.tray, 17, 0.018);
  block(
    out,
    'seat',
    rect(0, 0.36, 2.77, 1.38),
    height - 0.09,
    height + 0.026,
    tint.tray,
    21,
    0.016,
  );
  for (const [side, sign] of [-1, 1].entries()) {
    const count = level === 0 ? 1 : level < 3 ? 3 : 5;
    for (let i = 0; i < count; i++) {
      const id = 65 + i + side * 49;
      const x = sign * (1.66 + ((i + 0.5) * 2.63) / count);
      block(
        out,
        'ruin',
        rect(x, 1.56 + (variation(id, 3) - 0.5) * 0.11, 2.63 / count - 0.035, 0.62),
        height - 0.13,
        height + 0.21 + variation(id, 6) * 0.12,
        blend(tint.old, tint.limestone, variation(id, 7) * 0.65),
        id,
        0.06,
      );
    }
  }
}

function fallen(out, level) {
  if (level < 2) return;
  const stones = [
    [-0.54, -0.43, 0.37, 0.35, 0.34],
    [0.57, -0.51, 0.47, 0.31, 0.27],
    [-0.41, 0.02, 0.49, 0.33, 0.18],
    [-1.87, 0.49, 0.58, 0.47, 0.16],
    [1.7, -0.04, 0.51, 0.34, 0.22],
    [-4.45, 0.51, 0.53, 0.41, 0.26],
    [4.85, -2.02, 0.47, 0.32, 0.21],
  ];
  for (const [i, [x, z, w, d, h]] of stones.entries()) {
    const ring = rect(x, z, w, d);
    ring[1][0] += 0.09;
    ring[3][1] += 0.067;
    block(
      out,
      'ruin',
      ring,
      height - 0.03,
      height + h,
      blend(tint.weather, tint.limestone, variation(i, 5) * 0.59),
      i,
      0.087,
    );
  }
}

function build(out, level) {
  terrainCourt(out, level);
  seats(out, level);
  threshold(out, level);
  fallen(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['earth'], grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['earth'], grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['earth'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['earth'], grade: -2 });
export const buildMaster = buildCloseup;
