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
  ash: rgb('9b9b91'),
  ashDark: rgb('777971'),
  pale: rgb('bfbdb2'),
  warm: rgb('a6a297'),
  edge: rgb('bab8ae'),
  beige: rgb('a29e91'),
  base: rgb('9d9b8d'),
  cool: rgb('999c96'),
  annex: rgb('a5a59d'),
  glass: rgb('596d70'),
  darkGlass: rgb('484e4c'),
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
    const lowerAnnex = x < -93 && z > 30;
    const entrance = x < -48 && z < 24;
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

const halls = [
  {
    bounds: [-48.7, 3.7, -1.1, 25.7],
    base: 3.3,
    waist: 13.3,
    roof: 23.3,
    lift: [4.6, 2.4],
    stone: t.ash,
    windows: [0, 2, 3],
  },
  {
    bounds: [-0.9, 4.1, 30.8, 25.2],
    base: 3.17,
    waist: 12.36,
    roof: 20.75,
    lift: [4, 2.2],
    stone: t.ash,
    windows: [0, 2],
  },
  {
    bounds: [-73.1, 34.5, 7.0, 48.4],
    base: 1.65,
    waist: 7.9,
    roof: 13.45,
    lift: [2.84, 1.71],
    stone: t.warm,
    windows: [0, 2, 3],
  },
  {
    bounds: [-55.35, -31.35, -1.85, -12.62],
    base: 3.03,
    waist: 8.44,
    roof: 14.58,
    lift: [2.95, 1.59],
    stone: t.ash,
    windows: [0, 2, 3],
  },
  {
    bounds: [5.25, -57.3, 26.28, -12.04],
    base: 0.45,
    waist: 8.76,
    roof: 16.35,
    lift: [1.86, 3.58],
    stone: t.cool,
    windows: [0, 1, 3],
  },
  {
    bounds: [30.53, -52.96, 65.64, -22.36],
    base: 0.75,
    waist: 7.15,
    roof: 14.75,
    lift: [2.1, 2.48],
    stone: t.ash,
    windows: [0, 1, 2],
  },
  {
    bounds: [29.51, -20.6, 84.3, -1.62],
    base: 2.08,
    waist: 8.02,
    roof: 13.4,
    lift: [2.94, 1.65],
    stone: t.cool,
    windows: [0, 2],
  },
  {
    bounds: [47.2, -2.65, 77.88, 29.55],
    base: 2.7,
    waist: 11.17,
    roof: 21.64,
    lift: [3.27, 3.5],
    stone: t.ash,
    windows: [0, 1, 2],
  },
  {
    bounds: [36.8, 31.7, 86.17, 46.25],
    base: 1.32,
    waist: 6.68,
    roof: 12.36,
    lift: [2.83, 1.52],
    stone: t.warm,
    windows: [1, 2, 3],
  },
];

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

function lowerRooms(out, detail) {
  const rows = [
    [-43.35, -10.7, 31.66, 29.1, 4.0, 7.55],
    [-73.25, 17.81, 18.0, 39.0, 2.63, 5.64],
    [33.25, 21.0, 85.0, 38.9, 2.05, 6.14],
    [26.5, -24.75, 87.88, 3.83, 2.58, 6.1],
    [3.52, -59.25, 27.7, -6.66, 0.48, 5.6],
    [-87.85, 28.8, -49.7, 37.48, 0.5, 4.08],
  ];
  for (const [x0, z0, x1, z1, bottom, top] of rows) {
    box(out, 'concrete', [x0, bottom - 0.98, z0], [x1, top, z1], t.ashDark);
    box(
      out,
      'trim',
      [x0 - 0.43, top - 0.36, z0 - 0.42],
      [x1 + 0.42, top + 0.16, z1 + 0.73],
      t.pale,
    );
    if (detail > 0) {
      const a = rectangle([x0, z0 - 0.07, x1, z1 + 0.07], bottom + 0.36);
      const b = rectangle([x0, z0 - 0.07, x1, z1 + 0.07], top - 0.48);
      band(out, a, b, 2, 0.03, 0.95, Math.max(4, Math.round((x1 - x0) / 4.3)), t.glass, detail);
    }
  }
}

function annex(out, detail) {
  trapezoid(out, detail, {
    bounds: [-155.65, 41.7, -88.7, 86.65],
    base: 0.8,
    waist: 7.25,
    roof: 13.5,
    lift: [1.67, 3.37],
    stone: t.annex,
    windows: [0, 2, 3],
  });
  box(out, 'concrete', [-125.84, 2.04, 31.68], [-89.24, 8.67, 45.12], t.cool);
  box(out, 'trim', [-126.07, 8.63, 31.38], [-88.91, 9.12, 45.29], t.pale);
  const y0 = 13.52;
  let lo = rectangle([-153.17, 53.3, -91.06, 72.83], y0);
  let hi = rectangle([-153.17, 59.4, -91.06, 65.68], 15.2);
  fascia(out, lo, hi, t.seam, t.warm);
  box(out, 'roofMetal', [-147.42, 15.18, 60.3], [-96.4, 16.32, 64.8], t.seam);
  box(out, 'trim', [-143.1, 16.29, 60.58], [-100.41, 17.01, 64.72], t.pale);
  if (detail > 0)
    for (const x of [-145.8, -137.8, -129.8, -121.8, -113.8, -105.8, -97.8])
      box(out, 'roofMetal', [x, 13.55, 68.72], [x + 2.65, 14.11, 72.33], t.ventilator);
  if (detail === 0) return;
  // Three visible faces and a band of glazed lower access at the Annex entrance.
  box(out, 'concrete', [-93.55, 0.01, 45.28], [-87.65, 4.52, 61.83], t.ashDark);
  box(out, 'glass', [-87.72, 0.35, 46.51], [-87.61, 3.38, 60.64], t.glass);
  surface(
    out,
    'trim',
    [
      [-87.67, 0.34, 45.2],
      [-83.24, 0.19, 44.9],
      [-83.24, 0.22, 61.56],
      [-87.67, 0.34, 61.83],
    ],
    [0, 1, 0],
    t.pale,
  );
  if (detail > 1)
    for (let z = 47.25; z < 61; z += 1.62)
      beam(out, 'trim', [-87.55, 0.37, z], [-87.55, 3.36, z], 0.12, 0.13, t.edge);
}

function arrival(out, detail) {
  // The photographed entrance sits on the upper west forecourt. The separate lower links meet the Annex and pond.
  surface(
    out,
    'trim',
    [
      [-61.52, 3.58, -5.77],
      [-49.91, 3.87, -5.77],
      [-49.91, 3.87, 18.2],
      [-61.52, 3.61, 18.2],
    ],
    [0, 1, 0],
    t.pale,
  );
  box(out, 'trim', [-50.19, 3.72, -5.77], [-44.78, 3.87, 18.2], t.pale);
  box(out, 'concrete', [-50.14, 3.82, -4.81], [-43.35, 7.37, 19.0], t.ashDark);
  box(out, 'glass', [-50.29, 3.86, -2.83], [-50.11, 6.98, 16.94], t.glass);
  if (detail > 0)
    for (let z = -2.7; z < 17.1; z += 2.15)
      box(out, 'trim', [-50.33, 3.86, z], [-50.05, 7.02, z + 0.17], t.edge);
  if (detail > 1)
    for (const z of [6.2, 10.52]) {
      box(out, 'trim', [-50.38, 4.91, z], [-50.18, 5.03, z + 1.5], t.edge);
      box(out, 'trim', [-50.38, 4.87, z + 0.72], [-50.18, 5.31, z + 0.81], t.edge);
    }
  box(out, 'concrete', [-125.21, 7.61, 6.93], [-48.13, 8.74, 19.2], t.warm);
  box(out, 'roof', [-124.8, 8.72, 7.22], [-48.18, 9.01, 18.91], t.roof);
  const count = detail > 0 ? 10 : 2;
  for (let i = 0; i < count; i++) {
    const x = -121.5 + (i * 69) / (count - 1);
    beam(out, 'trim', [x, 7.68, 8.27], [x + 2.0, 3.13, 13.14], 0.83, 0.72, t.edge);
    beam(out, 'trim', [x, 7.68, 17.62], [x + 2.0, 3.13, 13.14], 0.83, 0.72, t.edge);
  }
  if (detail === 0) return;
  box(out, 'trim', [3.55, -0.07, 30.98], [12.91, 2.03, 55.29], t.edge);
  box(out, 'trim', [-5.2, -0.1, 59.97], [12.92, 0.56, 66.38], t.pale);
  const terrace = { n: 7, x0: -3.1, x1: 12.89, z: 55.27, y: 2.05 };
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
  box(out, 'trim', [12.87, -0.16, 30.95], [13.2, 2.1, 55.27], t.warm);
}

function skylineShape(out, detail) {
  perimeterBase(out, detail);
  lowerRooms(out, detail);
  for (const vol of halls) trapezoid(out, detail, vol);
  annex(out, detail);
  arrival(out, detail);
  for (const args of [
    [-49.05, 13.85, 10.21, 4.23, 23.55, -1],
    [30.1, 15.2, 9.61, 4.0, 21.53, 1],
    [77.6, 13.4, 15.7, 3.5, 21.86, 1],
    [-72.8, 41.35, 7.04, 1.99, 13.66, -1],
  ])
    foldedEnd(out, detail, ...args);
  if (detail > 0) {
    for (const args of [
      [-45.9, -4.4, 24.7, 7.78],
      [43.4, 82.97, 44.38, 3.92],
      [-70.2, 4.71, 47.88, 3.25],
    ])
      sunLedges(out, detail, args);
  }
  // Narrow service crowns rise behind flat horizontal eaves.
  box(out, 'concrete', [-17.5, 8.9, 8.22], [-11.7, 27.8, 15.76], t.edge);
  box(out, 'concrete', [56.1, 8.7, 9.25], [61.05, 25.65, 15.21], t.pale);
  if (detail > 0) {
    for (const [x0, z0, x1, z1, y] of [
      [-70.6, 35.8, 6.2, 47.15, 13.65],
      [-55, -30.8, -3.2, -13.0, 14.82],
      [39.77, 33.1, 84.8, 45.12, 12.63],
      [35.4, -49.25, 62.51, -25.64, 15.0],
    ]) {
      beam(out, 'trim', [x0, y, z0], [x1, y, z0], 0.17, 0.26, t.edge);
      beam(out, 'trim', [x0, y, z1], [x1, y, z1], 0.17, 0.26, t.edge);
      for (let x = x0 + 1.6; x < x1; x += detail > 1 ? 3.08 : 12.9)
        beam(out, 'trim', [x, y, z0], [x, y, z1], 0.12, 0.18, t.edge);
    }
  }
}

export const buildSkyline = (out) =>
  skylineShape(
    {
      addTriangle: (_slot, ...args) => out.addTriangle('silhouette', ...args),
      addQuad: (_slot, ...args) => out.addQuad('silhouette', ...args),
      addConvexPolygon: (_slot, ...args) => out.addConvexPolygon('silhouette', ...args),
    },
    0,
  );
export const buildDistrict = (out) => skylineShape(out, 1);
export const buildStreet = (out) => skylineShape(out, 2);
export const buildMaster = (out) => skylineShape(out, 3);
