import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import survey from '../survey.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.71 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.87 },
};
const c = {
  rubble: rgb('cfc5b5'),
  plaster: rgb('e0d8c8'),
  roof: rgb('a96755'),
  stone: rgb('b9ac97'),
  inner: rgb('b8ad9e'),
  base: rgb('a99d8c'),
  rail: rgb('76614e'),
  glass: rgb('5b6867'),
  wood: rgb('865843'),
  dark: rgb('473c32'),
};
const outer = survey.residence.polygons[0][0].slice(0, -1);
const datum = 577.57,
  footing = Math.min(...survey.residence.elevations.flat(2)) - datum - 0.48;
const eave = 8.35,
  galleryLevel = 3.71;
const wall = (origin, axis, normal) => ({
  at: (x, y, depth = 0) => [
    origin[0] + x * axis[0] + depth * normal[0],
    y,
    origin[1] + x * axis[1] + depth * normal[1],
  ],
  norm: [normal[0], 0, normal[1]],
});
function face(out, slot, points, color, aim) {
  if (normalFor(...points).reduce((sum, v, i) => sum + v * aim[i], 0) < 0) points.reverse();
  quad(out, slot, points, normalFor(...points), color);
}
function panel(out, w, slot, a, b, y0, y1, d, tint) {
  face(out, slot, [w.at(a, y0, d), w.at(b, y0, d), w.at(b, y1, d), w.at(a, y1, d)], tint, w.norm);
}
const lintel = (out, w, slot, a, b, y, d, wid, depth, tint) =>
  beam(out, slot, w.at(a, y, d), w.at(b, y, d), depth, wid, tint);
const jamb = (out, w, slot, x, y0, y1, d, wid, depth, tint) =>
  beam(out, slot, w.at(x, y0, d), w.at(x, y1, d), wid, depth, tint);
function windowAt(out, w, x, y, width, height, d, detail) {
  const a = x - width / 2,
    b = x + width / 2;
  panel(out, w, 'stone', a - 0.12, b + 0.12, y - 0.09, y + height + 0.12, d + 0.013, c.stone);
  panel(out, w, 'glass', a, b, y, y + height, d + 0.028, c.glass);
  if (detail >= 2) {
    jamb(out, w, 'wood', x, y, y + height, d + 0.068, 0.045, 0.057, c.rail);
    for (const m of [1, 2])
      lintel(out, w, 'wood', a, b, y + (height * m) / 3, d + 0.07, 0.061, 0.044, c.rail);
  }
}
function exterior(out, detail) {
  const streetEdges = [0, 1, 2, 3, 4, 5, 6, 7, 8, 11];
  for (const i of streetEdges) {
    const p = outer[i],
      q = outer[(i + 1) % outer.length];
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const axis = [(q[0] - p[0]) / length, (q[1] - p[1]) / length];
    const norm = [axis[1], -axis[0]];
    const w = wall(p, axis, norm),
      y = eave;
    panel(out, w, 'rubble', 0, length, footing, y, 0, c.rubble);
    if (detail >= 1) lintel(out, w, 'stone', 0, length, y - 0.17, 0.035, 0.235, 0.21, c.stone);
    const n = Math.max(1, Math.floor(length / 5.6));
    if (i === 8) {
      windowAt(out, w, length * 0.31, 5.08, 1.02, 1.53, 0.032, detail);
      panel(out, w, 'wood', length * 0.63, length * 0.63 + 1.17, 0.38, 2.5, 0.045, c.wood);
      if (detail >= 1)
        for (let i = 0; i < 7; i++) {
          const y = 0.38 - 0.2 * i;
          lintel(
            out,
            w,
            'stone',
            length * 0.6,
            length * 0.63 + 1.33,
            y - 0.13,
            0.115 + 0.24 * i,
            0.28,
            0.255,
            c.stone,
          );
        }
    } else {
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) * length) / n;
        windowAt(out, w, x, 4.88, 0.87, 1.42, 0.026, detail);
        if (detail >= 1 && i !== 2 && i !== 11)
          windowAt(out, w, x, 1.27, 0.59, 1.11, 0.026, detail);
      }
    }
  }
}
/** What the arcades leave open of the two court walls: their outer ends and the corners beside them. */
function courtEnds(out, detail) {
  const [from, to] = [outer[10], outer[11]],
    length = Math.hypot(to[0] - from[0], to[1] - from[1]),
    axis = [(to[0] - from[0]) / length, (to[1] - from[1]) / length],
    w = wall(from, axis, [axis[1], -axis[0]]),
    end = (arcadeEnd.west - from[0]) / axis[0],
    z = from[1] + axis[1] * end;
  panel(out, w, 'rubble', end, length, footing, eave, 0, c.rubble);
  if (detail >= 1) lintel(out, w, 'stone', end, length, eave - 0.17, 0.035, 0.235, 0.21, c.stone);
  const side = (z0, z1, y0, y1, color, x) =>
    face(
      out,
      'rubble',
      [z0, z1].flatMap((z, i) => [
        [arcadeEnd.west, i ? y1 : y0, z],
        [arcadeEnd.west, i ? y0 : y1, z],
      ]),
      color,
      [x, 0, 0],
    );
  side(4.62, 6.48, footing, galleryLevel, c.base, -1);
  side(4.62, z, galleryLevel, eave, c.rubble, 1);
  const [a, b] = [[10.9, arcadeEnd.north], outer[9]];
  face(
    out,
    'rubble',
    [
      [a[0], footing, a[1]],
      [b[0], footing, b[1]],
      [b[0], eave, b[1]],
      [a[0], eave, a[1]],
    ],
    c.rubble,
    [-1, 0, 0],
  );
  // Where the two arcades meet.
  const meeting = wall([0, 6.48], [1, 0], [0, 1]);
  panel(out, meeting, 'rubble', 10.44, 10.9, footing, galleryLevel, 0, c.base);
  panel(out, meeting, 'plaster', 10.44, 10.9, galleryLevel, eave, 0, c.plaster);
  const floor = (x, z) => [x, galleryLevel, z];
  face(
    out,
    'stone',
    [floor(10.44, 4.6), floor(12.78, 4.6), floor(12.78, 6.29), floor(10.44, 6.29)],
    c.stone,
    [0, 1, 0],
  );
}
function archOpening(out, w, a, b, base, spring, rise, top, detail) {
  const mid = (a + b) / 2,
    half = (b - a) / 2,
    steps = detail >= 3 ? 13 : detail >= 2 ? 9 : 5;
  const p = (i, d) =>
    w.at(
      mid + half * Math.cos((Math.PI * i) / steps),
      spring + rise * Math.sin((Math.PI * i) / steps),
      d,
    );
  for (let i = 0; i < steps; i++) {
    const a = p(i, 0),
      b = p(i + 1, 0);
    face(out, 'rubble', [a, b, [b[0], top, b[2]], [a[0], top, a[2]]], c.rubble, w.norm);
    if (detail >= 1) face(out, 'stone', [a, b, p(i + 1, -0.44), p(i, -0.44)], c.stone, [0, -1, 0]);
  }
  jamb(out, w, 'stone', a, base, spring, 0, 0.42, 0.57, c.stone);
}
const arcadeEnd = { west: -23.32, north: 32.89 };
const stairs = { a: -11.14, b: -1.65, z0: 6.45, z1: 9.36, x: -6.4, landingHalf: 1.03 };
function courtStair(out, detail) {
  const { a, b, z0, z1, x, landingHalf } = stairs,
    n = detail <= 1 ? 11 : 23;
  const fill = c.stone;
  box(out, 'rubble', [x - landingHalf, footing, z0], [x + landingHalf, galleryLevel, z1], c.rubble);
  for (const [start, end, approach] of [
    [a, x - landingHalf, -0.53],
    [b, x + landingHalf, -0.74],
  ]) {
    const step = (end - start) / n;
    for (let i = 0; i < n; i++) {
      const x0 = start + step * i,
        x1 = start + step * (i + 1),
        y = approach + ((galleryLevel - approach) * (i + 1)) / n;
      box(out, 'stone', [Math.min(x0, x1), footing, z0], [Math.max(x0, x1), y, z1], fill);
    }
    if (detail >= 1) {
      const w = wall([0, z1], [1, 0], [0, 1]),
        lo = Math.min(start, end),
        hi = Math.max(start, end);
      const rampHeight = (t) =>
        approach + 0.85 + ((t - start) / (end - start)) * (galleryLevel - approach - 0.35);
      face(
        out,
        'stone',
        [w.at(lo, footing), w.at(hi, footing), w.at(hi, rampHeight(hi)), w.at(lo, rampHeight(lo))],
        fill,
        w.norm,
      );
      beam(
        out,
        'stone',
        w.at(lo, rampHeight(lo), 0.014),
        w.at(hi, rampHeight(hi), 0.014),
        0.126,
        0.209,
        fill,
      );
    }
  }
}
function arcades(out, detail) {
  const west = wall([0, 6.48], [1, 0], [0, 1]);
  const north = wall([10.9, 0], [0, 1], [-1, 0]);
  for (const [w, a, b, bays, doors] of [
    [west, arcadeEnd.west, 10.44, 7, [7.85]],
    [north, 6.29, arcadeEnd.north, 6, [7.27, 25.91]],
  ]) {
    lintel(out, w, 'stone', a, b, galleryLevel, 0.045, 0.23, 0.19, c.stone);
    lintel(out, w, 'stone', a, b, eave - 0.12, 0.075, 0.28, 0.23, c.stone);
    let from = a;
    for (const door of doors) {
      const left = Math.max(a, door - 0.72),
        right = Math.min(b, door + 0.72);
      if (left > from) panel(out, w, 'rubble', from, left, footing, galleryLevel - 0.12, 0, c.base);
      archOpening(out, w, left, right, 0.03, 1.59, 0.65, galleryLevel - 0.12, detail);
      from = right;
    }
    panel(out, w, 'rubble', from, b, footing, galleryLevel - 0.12, 0, c.base);
    const boundary = Array.from({ length: bays + 1 }, (_, i) => a + ((b - a) * i) / bays);
    if (w === west) {
      boundary[3] = stairs.x - stairs.landingHalf;
      boundary[4] = stairs.x + stairs.landingHalf;
    }
    for (let i = 0; i < bays; i++) {
      const left = boundary[i],
        right = boundary[i + 1],
        openBay = w === west && i === 3;
      const lower = galleryLevel + (openBay ? 0 : 0.68),
        trim = 0.16;
      if (!openBay) panel(out, w, 'plaster', left, right, galleryLevel, lower, 0.012, c.plaster);
      archOpening(out, w, left + trim, right - trim, lower, 6.42, 1.14, eave - 0.21, detail);
      panel(out, w, 'plaster', left, left + trim, galleryLevel, eave - 0.21, 0, c.plaster);
      panel(out, w, 'plaster', right - trim, right, galleryLevel, eave - 0.21, 0, c.plaster);
      const a0 = i === 0 ? left - 1.7 : left,
        a1 = i === bays - 1 ? right + (w === west ? 1.7 : 0.7) : right;
      panel(out, w, 'plaster', a0, a1, galleryLevel, eave, -1.86, c.inner);
      windowAt(out, w, (left + right) / 2, galleryLevel + 1.08, 0.84, 1.54, -1.81, detail);
    }
    face(
      out,
      'stone',
      [
        w.at(a, galleryLevel, 0),
        w.at(b, galleryLevel, 0),
        w.at(b, galleryLevel, -1.88),
        w.at(a, galleryLevel, -1.88),
      ],
      c.stone,
      [0, 1, 0],
    );
  }
  // The central gallery entrance rises into an ornamented gable on the west range.
  const center = stairs.x;
  for (const [half, height] of [
    [3.45, 0.34],
    [2.6, 0.37],
    [1.39, 0.48],
    [0.66, 0.55],
  ]) {
    box(
      out,
      'plaster',
      [center - half, 8.12, 6.36],
      [center + half, 8.45 + height, 6.63],
      c.plaster,
    );
    lintel(
      out,
      west,
      'stone',
      center - half - 0.08,
      center + half + 0.08,
      8.45 + height,
      0,
      0.47,
      0.12,
      c.stone,
    );
  }
  courtStair(out, detail);
}
function roof(out, x0, x1, z0, z1, y, rise, axis) {
  const rect = (a, b, c, d, e) => [
    [a, e, c],
    [a, e, d],
    [b, e, d],
    [b, e, c],
  ];
  const dx = axis === 'x' ? 2.22 : (x1 - x0) * 0.485,
    dz = axis === 'z' ? 2.0 : (z1 - z0) * 0.482;
  const base = rect(x0, x1, z0, z1, y),
    high = rect(x0 + dx, x1 - dx, z0 + dz, z1 - dz, y + rise);
  loft(out, 'roof', [base, high], c.roof);
}
function roofscape(out, detail) {
  // The hips are drawn on straight rectangles: under them a flat roof reaches out to the mapped walls.
  const plan = outer.filter((_, i) => i !== 5 && i !== 6),
    corners = earcut(plan.flat());
  for (let i = 0; i < corners.length && detail > 0; i += 3) {
    const points = corners.slice(i, i + 3).map((k) => [plan[k][0], eave - 0.01, plan[k][1]]);
    if (normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle('roof', 'palette:#ffffff', points, [0, 1, 0], [[0, 0], [1, 0], [0, 1]], c.roof);
  }
  roof(out, -32.15, 11.05, -4.65, 6.74, 8.35, 2.42, 'x');
  roof(out, 10.67, 22.32, -16.64, 32.73, 8.35, 2.46, 'z');
  roof(out, 21.67, 25.58, -1.57, 8.87, 8.05, 1.14, 'z');
  if (detail >= 2)
    for (const [x, z] of [
      [15.12, 19.1],
      [5.4, 1.15],
      [-16.9, 1.12],
    ]) {
      box(out, 'rubble', [x - 0.24, 9.81, z - 0.325], [x + 0.24, 11.03, z + 0.325], c.rubble);
      box(out, 'stone', [x - 0.34, 11.01, z - 0.395], [x + 0.34, 11.19, z + 0.395], c.stone);
    }
}
function build(out, detail) {
  exterior(out, detail);
  courtEnds(out, detail);
  arcades(out, detail);
  roofscape(out, detail);
}
export const buildSkyline = outward(function buildSkyline(out) {
  box(out, 'rubble', [-32.2, footing, -4.42], [10.95, 8.34, 6.52], c.rubble);
  box(out, 'rubble', [10.66, footing, -16.35], [22.12, 8.34, 32.53], c.rubble);
  roofscape(out, 0);
  for (const [w, a, b, count] of [
    [wall([0, 6.52], [1, 0], [0, 1]), -23.25, 10.6, 7],
    [wall([10.65, 0], [0, 1], [-1, 0]), 6.61, 32.4, 6],
  ]) {
    const step = (b - a) / count;
    for (let j = 0; j < count; j++) {
      const x = a + (j + 0.5) * step;
      panel(out, w, 'wood', x - step * 0.31, x + step * 0.31, 4.71, 7.23, 0.017, c.dark);
      panel(out, w, 'wood', x - step * 0.34, x + step * 0.34, 1.14, 3.6, 0.017, c.dark);
    }
  }
});
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
});
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
});
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
});
export const buildMaster = buildCloseup;
