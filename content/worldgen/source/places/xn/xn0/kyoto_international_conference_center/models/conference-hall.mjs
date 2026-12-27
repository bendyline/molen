import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { ShapeUtils, Vector2 } from 'three';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { footprint } from './footprint-controls.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94, metallic: 0 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.93, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88, metallic: 0.04 },
  roofMetal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.37, metallic: 0.1 },
  dark: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.92, metallic: 0 },
  silhouette: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.9, metallic: 0 },
};
const t = {
  ash: rgb('a7a8a3'),
  ashDark: rgb('777971'),
  pale: rgb('bfbdb2'),
  warm: rgb('a6a297'),
  edge: rgb('bab8ae'),
  beige: rgb('a29e91'),
  base: rgb('9d9b8d'),
  cool: rgb('999c96'),
  annex: rgb('a1a19d'),
  glass: rgb('505c62'),
  darkGlass: rgb('373d41'),
  asphalt: rgb('777b76'),
  roof: rgb('868885'),
  seam: rgb('8a918e'),
  ventilator: rgb('c3c1b8'),
};
const tint = (color, amount) => color.map((v) => amount * v);
const mix = (a, b, s) => a.map((v, i) => v + s * (b[i] - v));
const sideNormal = [
  [0, 0, -1],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
];
const rectangle = ([x0, z0, x1, z1], y) => [
  [x0, y, z0],
  [x1, y, z0],
  [x1, y, z1],
  [x0, y, z1],
];

function surface(out, slot, points, intent, color) {
  let n = normalFor(...points.slice(0, 3));
  if (n.reduce((a, v, i) => a + v * intent[i], 0) < 0) {
    points = points.slice().reverse();
    n = normalFor(...points.slice(0, 3));
  }
  if (points.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, slot, points, n, color);
}

function perimeterBase(out, detail) {
  const [outer, hole] = footprint;
  const ring = detail ? outer : outer.filter((_, i) => i % 2 === 0);
  const voids = detail ? [hole] : [];
  const samples = [ring, ...voids].flat();
  const slivers = ShapeUtils.triangulateShape(
    ring.map((p) => new Vector2(p[0], p[1])),
    voids.map((r) => r.map((p) => new Vector2(p[0], p[1]))),
  );
  const top = ([x, z, ground]) => {
    // Grade zones follow the outline: the Annex west of its east edge and south of the link,
    // and the upper west arrival west of the courtyard and north of its south edge.
    const lowerAnnex = x < annexRect[2] && z > linkRect[1];
    const entrance = x < courtEast && z < HZ(7, 8);
    return lowerAnnex
      ? Math.max(0.6, ground + 0.07)
      : entrance
        ? Math.min(4.02, Math.max(0.4, ground + 0.13))
        : Math.max(0.52, ground + 0.07);
  };
  for (const indices of slivers)
    surface(
      out,
      'base',
      indices.map((i) => {
        const p = samples[i];
        return [p[0], top(p), p[1]];
      }),
      [0, 1, 0],
      t.base,
    );
  for (const [i, loop] of [ring, ...voids].entries()) {
    const direction =
      Math.sign(
        loop.reduce((area, p, j) => {
          const q = loop[(j + 1) % loop.length];
          return area + p[0] * q[1] - q[0] * p[1];
        }, 0),
      ) * (i ? -1 : 1);
    for (let j = 0; j < loop.length; j++) {
      const a = loop[j],
        b = loop[(j + 1) % loop.length];
      const bottom = (p) => [p[0], Math.min(top(p) - 0.35, p[2] - 0.58), p[1]];
      const upper = (p) => [p[0], top(p), p[1]];
      surface(
        out,
        'base',
        [bottom(a), bottom(b), upper(b), upper(a)],
        [direction * (b[1] - a[1]), 0, direction * (a[0] - b[0])],
        t.base,
      );
    }
  }
}

function fascia(out, a, b, raise, color = t.edge) {
  for (let i = 0; i < 4; i++) {
    const p = a[i],
      q = a[(i + 1) % 4],
      r = b[(i + 1) % 4],
      s = b[i];
    surface(out, 'trim', [p, q, r, s], sideNormal[i], tint(color, i % 2 ? 0.96 : 1));
  }
  surface(out, 'roof', b, [0, 1, 0], raise);
}

function band(out, bottom, top, side, low, high, bays, glass, detail) {
  const n = sideNormal[side],
    j = (side + 1) % 4;
  const world = (u, v, offset) => {
    const p = mix(mix(bottom[side], bottom[j], u), mix(top[side], top[j], u), v);
    p[0] += n[0] * offset;
    p[2] += n[2] * offset;
    return p;
  };
  const segment = (a, b) =>
    surface(
      out,
      'glass',
      [world(a, low, 0.052), world(b, low, 0.052), world(b, high, 0.053), world(a, high, 0.053)],
      n,
      glass,
    );
  if (detail === 0) {
    segment(0.11, 0.89);
    return;
  }
  if (detail === 1) {
    segment(0.1, 0.49);
    segment(0.51, 0.9);
    return;
  }
  const width = (0.9 - 0.1) / bays;
  for (let k = 0; k < bays; k++) {
    const a = 0.1 + k * width,
      b = 0.1 + (k + 1) * width;
    segment(a + width * 0.1, b - width * 0.14);
  }
  beam(out, 'trim', world(0.085, low, 0.15), world(0.915, low, 0.15), 0.27, 0.31, t.pale);
}

function trapezoid(out, detail, vol) {
  const { bounds, base, waist, roof, lift, stone, windows } = vol;
  const [x0, z0, x1, z1] = bounds;
  const rim = rectangle(bounds, roof - 0.75);
  const central = rectangle([x0 + lift[0], z0 + lift[1], x1 - lift[0], z1 - lift[1]], waist);
  const floor = rectangle([x0 + 0.55, z0 + 0.48, x1 - 0.55, z1 - 0.48], base);
  for (let side = 0; side < 4; side++) {
    const j = (side + 1) % 4,
      normal = sideNormal[side];
    surface(
      out,
      'concrete',
      [floor[side], floor[j], central[j], central[side]],
      normal,
      tint(stone, side % 2 ? 0.94 : 1),
    );
    surface(
      out,
      'concrete',
      [central[side], central[j], rim[j], rim[side]],
      normal,
      tint(stone, side === 0 ? 0.89 : 1),
    );
    if (windows.includes(side)) {
      const sideLength = side % 2 ? z1 - z0 : x1 - x0;
      const count = Math.max(3, Math.round(sideLength / (detail > 1 ? 3.0 : 5.2)));
      band(out, floor, central, side, 0.12, 0.56, count, t.glass, detail);
      band(out, central, rim, side, 0.67, 0.87, count, t.darkGlass, detail);
      if (detail > 0 && roof - base > 13)
        band(out, floor, central, side, 0.69, 0.85, count, t.darkGlass, detail);
    }
  }
  const edge = [x0 - 0.35, z0 - 0.35, x1 + 0.35, z1 + 0.35];
  fascia(out, rectangle(edge, roof - 0.88), rectangle(edge, roof), t.roof);
  if (detail > 0) {
    const roofShade = tint(t.roof, 0.89);
    box(
      out,
      'roof',
      [x0 + 0.72, roof + 0.018, z0 + 0.78],
      [x1 - 0.7, roof + 0.11, z1 - 0.76],
      roofShade,
    );
  }
}

// Plan layout rules. Every plan position below comes from the retained OpenStreetMap outline in
// footprint-controls.mjs (outer ring `o`, courtyard `h`), OpenStreetMap paths and ponds, or PLATEAU
// measured heights. No imagery is used. Edge values average the named outline vertices.
const [o, h] = footprint;
const avg = (values) => Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100;
const X = (...i) => avg(i.map((k) => o[k][0]));
const Z = (...i) => avg(i.map((k) => o[k][1]));
const HX = (...i) => avg(i.map((k) => h[k][0]));
const HZ = (...i) => avg(i.map((k) => h[k][1]));
const measuredTop = 27.8; // PLATEAU measured height of the main building.
const tallRoof = measuredTop - 4.5; // Tall-tier eaves leave 4.5 m for the central service crown.
const lowRoof = measuredTop / 2; // Low-tier eaves at half the measured height.

function inside(ring, x, z) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i],
      [xj, zj] = ring[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
}
const onFootprint = (x, z) => inside(o, x, z) && !inside(h, x, z);
const corners = [...o, ...h];
// Footing: lowest outline grade within 2 m of the rectangle (else the three nearest), plus 0.1 m.
function footingBase([x0, z0, x1, z1]) {
  const gap = (p) => Math.hypot(Math.max(x0 - p[0], 0, p[0] - x1), Math.max(z0 - p[1], 0, p[1] - z1));
  const near = corners.filter((p) => gap(p) <= 2);
  const pool = near.length ? near : corners.toSorted((a, b) => gap(a) - gap(b)).slice(0, 3);
  return Math.max(0.45, Math.min(...pool.map((p) => p[2])) + 0.1);
}
// A side is exterior when the point 3 m outside its midpoint is off the mapped building.
function exteriorSides([x0, z0, x1, z1]) {
  const xm = (x0 + x1) / 2,
    zm = (z0 + z1) / 2;
  return [
    [xm, z0 - 3],
    [x1 + 3, zm],
    [xm, z1 + 3],
    [x0 - 3, zm],
  ].flatMap(([x, z], side) => (onFootprint(x, z) ? [] : [side]));
}

// The main building is cut into rectangular ranges along its own outline and courtyard edges.
const westFace = X(8, 9);
const northLine = Z(9, 10);
const notchWest = X(32, 33);
const courtNorth = HZ(0, 9);
const courtEast = HX(8, 9);
const southEdge = Z(33, 34);
const middleEast = X(18, 19, 31);
const eastRangeWest = X(22, 23);
const ranges = [
  [westFace, northLine, notchWest, courtNorth],
  [courtEast, courtNorth, notchWest, southEdge],
  [HX(7), HZ(7, 8), courtEast, Math.min(o[35][1], o[36][1])],
  [X(10, 11), Z(13, 14), X(16, 17), northLine],
  [notchWest, northLine, middleEast, Z(31, 32)],
  [middleEast, Z(21, 22), eastRangeWest, Z(23, 24)],
  [eastRangeWest, Z(25, 26), X(26, 27), Z(27, 28)],
  [middleEast, Z(23, 24), eastRangeWest, Z(27, 28)],
  [Math.max(o[30][0], o[31][0]), Z(27, 28), X(28, 29), Math.min(o[29][1], o[30][1])],
];
const stones = [t.ash, t.cool, t.warm];
// Ranges at least 30 m deep carry the tall hall tier; the rest carry the low tier.
const halls = ranges.map((bounds, i) => {
  const [x0, z0, x1, z1] = bounds;
  const base = footingBase(bounds);
  const tall = Math.min(x1 - x0, z1 - z0) >= 30;
  const roof = tall ? tallRoof : lowRoof;
  return {
    bounds,
    tall,
    base,
    waist: base + 0.5 * (roof - base),
    roof,
    lift: [Math.min(4, 0.09 * (x1 - x0)), Math.min(4, 0.09 * (z1 - z0))],
    stone: stones[i % 3],
    windows: exteriorSides(bounds),
  };
});
const area = ({ bounds: [x0, z0, x1, z1] }) => (x1 - x0) * (z1 - z0);
const crowned = halls.filter((hall) => hall.tall).toSorted((a, b) => area(b) - area(a));

function foldedEnd(out, detail, x, zc, spread, lower, upper, normal) {
  const mid = lower + (upper - lower) * 0.52;
  for (const side of [-1, 1]) {
    beam(
      out,
      'trim',
      [x, lower, zc + side * spread],
      [x, mid, zc + side * spread * 0.48],
      1.02,
      1.25,
      t.pale,
    );
    beam(
      out,
      'trim',
      [x, mid, zc + side * spread * 0.48],
      [x + 0.19 * normal, upper, zc + side * spread * 1.04],
      1.15,
      1.12,
      t.pale,
    );
    if (detail > 1)
      beam(
        out,
        'trim',
        [x, lower, zc + side * spread],
        [x - 0.12 * normal, mid, zc + side * spread * 0.66],
        0.43,
        0.49,
        t.cool,
      );
  }
  if (detail > 0)
    beam(
      out,
      'trim',
      [x, mid, zc - spread * 0.52],
      [x, mid, zc + spread * 0.52],
      0.55,
      0.49,
      t.edge,
    );
}

function sunLedges(out, detail, span) {
  const [x0, x1, z, y] = span;
  for (const dy of [0, 2.8, 5.5]) {
    beam(out, 'trim', [x0, y + dy, z], [x1, y + dy, z], 0.42, 0.54, t.pale);
    const spacing = detail > 1 ? 5.3 : 14.4;
    if (detail > 0)
      for (let i = 0; i < Math.floor((x1 - x0) / spacing); i++) {
        const x = x0 + 1.65 + i * spacing;
        beam(
          out,
          'trim',
          [x, y + dy - 0.19, z + 1.22],
          [x, y + dy - 0.85, z - 1.82],
          0.23,
          0.36,
          t.warm,
        );
      }
  }
}

// The Annex is the outline's western rectangle; the low link is the outline strip between the
// Annex and the courtyard, topped at PLATEAU's 8.2 m low-part height.
const annexRect = [X(48, 49), Z(49, 50), X(38, 39, 42, 43), Z(43, 44, 47, 48)];
const linkRect = [X(50, 51), Z(0, 51), HX(3, 4, 5), Z(49, 50)];
const lobby = [X(39, 42), Z(39, 40), X(40, 41), Z(41, 42)];

function annex(out, detail) {
  const [ax0, az0, ax1, az1] = annexRect.map((v, i) => v + (i < 2 ? 1.5 : -1.5));
  const bounds = [ax0, az0, ax1, az1];
  const base = footingBase(annexRect);
  trapezoid(out, detail, {
    bounds,
    base,
    waist: 7.25,
    roof: 13.5,
    lift: [1.67, 3.37],
    stone: t.annex,
    windows: exteriorSides(annexRect),
  });
  const [lx0, lz0, lx1, lz1] = linkRect;
  const linkBase = footingBase(linkRect) - 0.4;
  box(out, 'concrete', [lx0, linkBase, lz0], [lx1, 8.2, lz1], t.cool);
  box(out, 'trim', [lx0 - 0.23, 8.16, lz0 - 0.3], [lx1 + 0.33, 8.65, lz1 + 0.17], t.pale);
  // A lantern ridge centred on the Annex rectangle, inset from its eaves.
  const depth = az1 - az0,
    zc = (az0 + az1) / 2;
  const y0 = 13.52;
  const lo = rectangle([ax0 + 2.5, zc - 0.21 * depth, ax1 - 2.5, zc + 0.21 * depth], y0);
  const hi = rectangle([ax0 + 2.5, zc - 0.07 * depth, ax1 - 2.5, zc + 0.07 * depth], 15.2);
  fascia(out, lo, hi, t.seam, t.warm);
  box(out, 'roofMetal', [ax0 + 8, 15.18, zc - 2.25], [ax1 - 8, 16.32, zc + 2.25], t.seam);
  box(out, 'trim', [ax0 + 12.5, 16.29, zc - 2.07], [ax1 - 12.5, 17.01, zc + 2.07], t.pale);
  if (detail > 0)
    for (let i = 0; i < 7; i++) {
      const x = ax0 + 10 + (i * (ax1 - ax0 - 22.65)) / 6;
      box(out, 'roofMetal', [x, 13.55, zc + 5.6], [x + 2.65, 14.11, zc + 9.2], t.ventilator);
    }
  if (detail === 0) return;
  // Glazed lobby filling the outline's eastern projection, with an apron outside it.
  const [px0, pz0, px1, pz1] = lobby;
  box(out, 'concrete', [ax1, 0.01, pz0], [px1, 4.52, pz1], t.ashDark);
  box(out, 'glass', [px1 - 0.07, 0.35, pz0 + 2], [px1 + 0.04, 3.38, pz1 - 2], t.glass);
  surface(
    out,
    'trim',
    [
      [px1 - 0.02, 0.34, o[36][1]],
      [px1 + 4.43, 0.19, o[36][1]],
      [px1 + 4.43, 0.22, pz1],
      [px1 - 0.02, 0.34, pz1],
    ],
    [0, 1, 0],
    t.pale,
  );
  if (detail > 1)
    for (let z = pz0 + 2.1; z < pz1 - 2; z += 1.62)
      beam(out, 'trim', [px1 + 0.12, 0.37, z], [px1 + 0.12, 3.36, z], 0.12, 0.13, t.edge);
}

// West arrival: the covered walk spans the outline's narrow western wing, and the entrance faces
// the end of OpenStreetMap footway 473990227 on the outline's west face.
const westWing = [X(6, 7), Z(7, 8), westFace, Z(1, 2)];
const pavilion = [X(4, 5), Z(5, 6), X(3, 6), Z(3, 4)];
const entryZ = 3.59;

function arrival(out, detail) {
  const [wx0, wz0, wx1, wz1] = westWing;
  const [e0, e1] = [entryZ - 10, entryZ + 10];
  surface(
    out,
    'trim',
    [
      [westFace - 6, 3.58, e0],
      [westFace, 3.87, e0],
      [westFace, 3.87, e1],
      [westFace - 6, 3.61, e1],
    ],
    [0, 1, 0],
    t.pale,
  );
  box(out, 'concrete', [westFace - 0.8, 3.82, e0 + 1], [westFace + 4.8, 7.37, e1 - 1], t.ashDark);
  box(out, 'glass', [westFace - 0.95, 3.86, e0 + 2.4], [westFace - 0.77, 6.98, e1 - 2.4], t.glass);
  if (detail > 0)
    for (let z = e0 + 2.5; z < e1 - 2.3; z += 2.15)
      box(out, 'trim', [westFace - 0.99, 3.86, z], [westFace - 0.71, 7.02, z + 0.17], t.edge);
  if (detail > 1)
    for (const z of [entryZ - 2.9, entryZ + 1.4]) {
      box(out, 'trim', [westFace - 1.04, 4.91, z], [westFace - 0.84, 5.03, z + 1.5], t.edge);
      box(out, 'trim', [westFace - 1.04, 4.87, z + 0.72], [westFace - 0.84, 5.31, z + 0.81], t.edge);
    }
  box(out, 'concrete', [wx0, 7.61, wz0 + 0.4], [wx1, 8.74, wz1 - 0.4], t.warm);
  box(out, 'roof', [wx0 + 0.4, 8.72, wz0 + 0.69], [wx1 - 0.05, 9.01, wz1 - 0.69], t.roof);
  const count = detail > 0 ? 10 : 2;
  const zc = (wz0 + wz1) / 2;
  for (let i = 0; i < count; i++) {
    const x = wx0 + 3 + (i * (wx1 - wx0 - 8)) / (count - 1);
    beam(out, 'trim', [x, 7.68, wz0 + 1.34], [x + 2.0, 3.13, zc], 0.83, 0.72, t.edge);
    beam(out, 'trim', [x, 7.68, wz1 - 1.34], [x + 2.0, 3.13, zc], 0.83, 0.72, t.edge);
  }
  // PLATEAU records the far end of the wing as a separate 4.1 m building.
  const [px0, pz0, px1, pz1] = pavilion;
  const grade = avg([3, 4, 5, 6].map((k) => o[k][2]));
  box(out, 'concrete', [px0, grade - 0.5, pz0], [px1, grade + 4.1, pz1], t.cool);
  if (detail === 0) return;
  // Garden terrace on the dry land between the outline and OpenStreetMap pond way 473990226:
  // the notch west of the pond's east arm (x 16.77), then the landing down to its west inlet.
  const pondEast = 16.77 - 0.5,
    pondWest = -10.5 + 0.5,
    shore = 57.5;
  box(out, 'trim', [notchWest, -0.07, Z(31, 32)], [pondEast, 2.03, southEdge], t.edge);
  box(out, 'trim', [pondWest, -0.07, southEdge], [pondEast, 2.05, shore], t.edge);
  const terrace = { n: 7, x0: pondWest, x1: pondEast, z: shore, y: 2.05 };
  for (let j = 0; j < terrace.n; j++) {
    const { x0, x1, z, y, n } = terrace;
    box(
      out,
      'trim',
      [x0, 0.04, z + j * 0.67],
      [x1, y - (j * 1.52) / n, z + (j + 1) * 0.67 + 0.018],
      t.pale,
    );
  }
  box(out, 'trim', [pondWest, -0.1, shore + 7 * 0.67], [pondEast, 0.56, 65.8], t.pale);
}

function skylineShape(out, detail) {
  perimeterBase(out, detail);
  for (const vol of halls) trapezoid(out, detail, vol);
  annex(out, detail);
  arrival(out, detail);
  // Folded concrete end frames on the exterior short ends of the tall ranges.
  for (const { bounds, base, roof, tall, windows } of halls) {
    if (!tall) continue;
    const [x0, z0, x1, z1] = bounds;
    for (const side of [1, 3])
      if (windows.includes(side))
        foldedEnd(
          out,
          detail,
          side === 1 ? x1 + 0.35 : x0 - 0.35,
          (z0 + z1) / 2,
          0.4 * (z1 - z0),
          base + 0.9,
          roof + 0.25,
          side === 1 ? 1 : -1,
        );
  }
  if (detail > 0) {
    // Sun ledges along the exterior garden (+Z) faces of the low ranges.
    for (const { bounds, base, waist, lift, tall, windows } of halls) {
      if (tall || !windows.includes(2)) continue;
      const [x0, , x1, z1] = bounds;
      const y = base + 2.6;
      const face = z1 - 0.48 - ((lift[1] - 0.48) * (y - base)) / (waist - base);
      sunLedges(out, detail, [x0 + 2, x1 - 2, face + 0.4, y]);
    }
  }
  // Service crowns centred on the two largest tall ranges; the first reaches the measured top.
  for (const [i, { bounds }] of crowned.slice(0, 2).entries()) {
    const [x0, z0, x1, z1] = bounds;
    const xm = (x0 + x1) / 2,
      zm = (z0 + z1) / 2;
    const top = i ? (tallRoof + measuredTop) / 2 : measuredTop;
    box(out, 'concrete', [xm - 3, 8.9, zm - 3.75], [xm + 3, top, zm + 3.75], i ? t.pale : t.edge);
  }
  if (detail > 0) {
    // Roof bar grids on every low-tier range, inset 2 m from its eaves.
    for (const { bounds, roof, tall } of halls) {
      if (tall) continue;
      const [x0, z0, x1, z1] = bounds.map((v, i) => v + (i < 2 ? 2 : -2));
      const y = roof + 0.22;
      beam(out, 'trim', [x0, y, z0], [x1, y, z0], 0.17, 0.26, t.edge);
      beam(out, 'trim', [x0, y, z1], [x1, y, z1], 0.17, 0.26, t.edge);
      for (let x = x0 + 1.6; x < x1; x += detail > 1 ? 3.08 : 12.9)
        beam(out, 'trim', [x, y, z0], [x, y, z1], 0.12, 0.18, t.edge);
    }
  }
}

export const { buildSkyline, buildDistrict, buildStreet, buildMaster } = outwardLevels({
buildSkyline: (out) =>
  skylineShape(
    {
      addTriangle: (_slot, ...args) => out.addTriangle('silhouette', ...args),
      addQuad: (_slot, ...args) => out.addQuad('silhouette', ...args),
      addConvexPolygon: (_slot, ...args) => out.addConvexPolygon('silhouette', ...args),
    },
    0,
  ),
buildDistrict: (out) => skylineShape(out, 1),
buildStreet: (out) => skylineShape(out, 2),
buildMaster: (out) => skylineShape(out, 3),
});
