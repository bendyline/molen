import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  dressed: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  footing: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.98 },
  paving: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
};

const limestone = rgb('c9b592');
const pitotStone = rgb('c0ad8d');
const intrados = rgb('b0a085');
const course = rgb('dbcaac');
const footing = rgb('a79b87');
const paving = rgb('b9b2a1');
const channel = rgb('968b76');
const stoneShades = ['d9c4a0', 'd2bf9b', 'cbb896', 'dec9a6', 'c7b692'].map(rgb);
const frame = facade([0, 0], site.axis);
const { P } = frame;
const lerp = (a, b, t) => a + (b - a) * t;
const along = (u, limits, offsets) => lerp(...offsets, (u - limits[0]) / (limits[1] - limits[0]));
const xz = (u, v) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const sideRing = (a, b, edge, offset) => [
  xz(a, edge(a, -1) - offset),
  xz(b, edge(b, -1) - offset),
  xz(b, edge(b, 1) + offset),
  xz(a, edge(a, 1) + offset),
];

function stoneArcade(out, row, edge, color, level, rowIndex) {
  const [start, end] = row.limits;
  const rowTop = row.top - row.band;
  const wall = (side, a, y0, b, y1, topA, topB, slot, tint, outset = 0) => {
    const point = (u, y) => P(u, y, edge(u, side) + side * outset);
    const points = [point(a, y0), point(b, y1), point(b, topB), point(a, topA)];
    quad4(out, slot, ...(side < 0 ? points.reverse() : points), tint);
  };
  const pier = (a, b, base, height) => {
    if (level === 0) {
      for (const side of [-1, 1]) wall(side, a, base, b, base, height, height, 'masonry', color);
      return;
    }
    extrude(out, 'masonry', sideRing(a, b, edge, 0), base, height, color, { top: false });
  };

  for (let index = 0; index < row.arches.length; index++) {
    const span = row.arches[index];
    const [a, b] = span;
    const center = (a + b) / 2;
    const radius = (b - a) / 2;
    const crown = row.crown - (row.widest - 2 * radius) * 0.065;
    const rise = ((row.crown - row.spring) * 2 * radius) / row.widest;
    const base = crown - rise;
    const arch = roundArch(radius, rowIndex === 2 ? [2, 6, 8, 12][level] : [4, 10, 14, 22][level]);
    const jointDepth = rowIndex === 2 ? 0.33 : 0.67;
    const stone = (u, h, offset) => [
      center + u * (1 + offset / radius),
      base + (h / radius) * (rise + offset),
    ];
    for (let i = 1; i < arch.length; i++) {
      const p0 = arch[i - 1],
        p1 = arch[i];
      const [u0, h0] = stone(...p0, 0);
      const [u1, h1] = stone(...p1, 0);
      for (const side of [-1, 1]) wall(side, u0, h0, u1, h1, rowTop, rowTop, 'masonry', color);
      if (level === 0) continue;
      quad4(
        out,
        'footing',
        P(u1, h1, edge(u1, 1)),
        P(u0, h0, edge(u0, 1)),
        P(u0, h0, edge(u0, -1)),
        P(u1, h1, edge(u1, -1)),
        intrados,
      );

      if (level < 2) continue;
      const seam = level === 3 ? 0.014 : 0;
      const insideA = [lerp(p0[0], p1[0], seam), lerp(p0[1], p1[1], seam)];
      const insideB = [lerp(p1[0], p0[0], seam), lerp(p1[1], p0[1], seam)];
      const polygon = [
        stone(...insideA, 0.014),
        stone(...insideB, 0.014),
        stone(...insideB, jointDepth),
        stone(...insideA, jointDepth),
      ];
      const tint = stoneShades[(i * 7 + index * 11 + rowIndex * 3) % stoneShades.length];
      for (const side of [-1, 1]) {
        const points = polygon.map(([u, y]) => P(u, y, edge(u, side) + side * 0.035));
        quad4(out, 'dressed', ...(side < 0 ? points.reverse() : points), tint);
      }
    }
    if (index === 0) pier(start, a, row.bottom, rowTop);
    pier(b, row.arches[index + 1]?.[0] ?? end, row.bottom, rowTop);
  }
  extrude(out, 'dressed', sideRing(start, end, edge, 0.13), rowTop, row.top, course);
}

function romanEdge(row) {
  return (u, side) => along(u, row.limits, row.centers) + (side * row.width) / 2;
}

function bridgeFootings(out, row, edge, level) {
  for (let i = 1; i < row.arches.length; i++) {
    const a = row.arches[i - 1][1],
      b = row.arches[i][0];
    const center = (a + b) / 2;
    const y = site.riverY + 1.55;
    extrude(out, 'footing', sideRing(a - 0.23, b + 0.23, edge, 0.28), row.bottom, y, footing);
    if (i > 2) continue;
    const tip = xz(center, edge(center, 1) + 1.13);
    const base = [xz(a, edge(a, 1)), tip, xz(b, edge(b, 1))];
    extrude(out, 'footing', base, row.bottom, y - 0.1, footing, { top: false });
    const eave = base.map(([x, z]) => [x, y - 0.1, z]);
    const ridge = P(center, y + 1.1, edge(center, 1) - 0.02);
    tri(out, 'dressed', eave[0], eave[1], ridge, course);
    tri(out, 'dressed', eave[1], eave[2], ridge, course);
  }
  if (level < 2) return;
  for (let i = 1; i < row.arches.length; i++) {
    const u = (row.arches[i - 1][1] + row.arches[i][0]) / 2;
    for (const side of [-1, 1]) {
      const d = edge(u, side);
      fbox(
        out,
        'dressed',
        frame,
        u - 0.95,
        u + 0.95,
        site.riverY + 1.55,
        site.riverY + 1.88,
        Math.min(d, d + side * 0.25),
        Math.max(d, d + side * 0.25),
        course,
      );
    }
  }
}

function projectingStones(out, row, edge, level, rowIndex) {
  const visible = level === 3 ? [0.31, 0.6, 0.85] : [0.54];
  for (let i = 0; i < row.arches.length - 1; i++) {
    const pier = (row.arches[i][1] + row.arches[i + 1][0]) / 2;
    for (const [index, fraction] of visible.entries()) {
      const height = lerp(row.bottom, row.top, fraction);
      const u = pier + (((i * 7 + index * 3 + rowIndex) % 5) - 2) * 0.28;
      for (const side of [-1, 1]) {
        const d = edge(u, side),
          outer = d + side * (0.2 + (i % 3) * 0.095);
        fbox(
          out,
          'dressed',
          frame,
          u - 0.34,
          u + 0.34,
          height,
          height + 0.33,
          Math.min(d - side * 0.06, outer),
          Math.max(d - side * 0.06, outer),
          stoneShades[(i + index) % stoneShades.length],
          { bottom: true },
        );
      }
    }
  }
}

function pitotBridge(out, lower, level) {
  const { limits, height, outside } = site.bridge.walkway;
  const edge = (u, side) => (side < 0 ? along(u, limits, outside) : -7.42);
  const row = { ...lower, limits, top: height - 0.12, band: 0.26 };
  stoneArcade(out, row, edge, pitotStone, level, 0);
  const [a, b] = limits;
  const parapetEdge = (u, side) => edge(u, -1) + (side < 0 ? -0.025 : 0.54);
  extrude(out, 'paving', sideRing(a, b, edge, 0.02), height - 0.12, height, paving);
  extrude(out, 'masonry', sideRing(a, b, parapetEdge, 0), height, height + 0.94, pitotStone);
  extrude(out, 'dressed', sideRing(a, b, parapetEdge, 0.09), height + 0.94, height + 1.09, course);
  if (level < 2) return;
  const west = [a, a + 2.1],
    east = [b - 2.1, b];
  for (const [begin, end] of [west, east])
    extrude(
      out,
      'dressed',
      sideRing(begin, end, parapetEdge, 0.16),
      height + 0.1,
      height + 1.15,
      course,
    );
}

function upperChannel(out, top, edge, level) {
  const [a, b] = top.limits;
  if (level === 0) return;
  const center = (u) => along(u, top.limits, top.centers);
  for (const side of [-1, 1]) {
    const lip = (u, s) => (s === side ? edge(u, s) : center(u) + side * 0.49);
    extrude(out, 'masonry', sideRing(a, b, lip, 0), top.top - 0.04, top.top + 0.59, limestone);
    extrude(out, 'dressed', sideRing(a, b, lip, 0.028), top.top + 0.59, top.top + 0.74, course);
  }
  const trough = (u, side) => center(u) + side * 0.49;
  extrude(out, 'paving', sideRing(a, b, trough, 0), top.top - 0.02, top.top + 0.015, channel);
}

function build(mesh, level) {
  const out = withFootprintCaps(mesh);
  const [lower, middle, top] = site.rows.map((row) => ({
    ...row,
    widest: Math.max(...row.arches.map(([a, b]) => b - a)),
  }));
  const rows = [lower, middle, top];
  for (const [index, row] of rows.entries()) {
    const edge = romanEdge(row);
    stoneArcade(out, row, edge, limestone, level, index);
    if (level >= 2 && index < 2) projectingStones(out, row, edge, level, index);
  }
  if (level > 0) bridgeFootings(out, lower, romanEdge(lower), level);
  pitotBridge(out, lower, level);
  upperChannel(out, top, romanEdge(top), level);

  for (const [a, b, base] of [
    [top.limits[0], middle.limits[0] + 0.03, 29.3],
    [middle.limits[1] - 0.03, top.limits[1], 15.7],
  ]) {
    const edge = romanEdge(top);
    extrude(out, 'footing', sideRing(a, b, edge, 0.15), base, top.bottom, footing, { top: false });
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
