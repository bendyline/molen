import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { hallFrames } from './hall-controls.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  facade: { graph: 'metal_painted', slot: 'trim', roughness: 0.72, metallic: 0.1 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.89, metallic: 0.05 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.38, metallic: 0.15 },
  silhouette: { localRef: 'palette:#ffffff', slot: 'wall', roughness: 0.89, metallic: 0 },
};

const t = {
  paint: rgb('c4c8bd'),
  white: rgb('ddddcf'),
  eave: rgb('bfc3b7'),
  roof: rgb('bcbeb0'),
  coolRoof: rgb('bbbdb0'),
  seams: rgb('b2b3a7'),
  concrete: rgb('9e9c90'),
  paver: rgb('b1b0a1'),
  gray: rgb('92958f'),
  metal: rgb('747f7b'),
  deep: rgb('555c58'),
  back: rgb('717872'),
  glazing: rgb('74888a'),
  window: rgb('5c6f72'),
  darkGlass: rgb('454f50'),
  brightGlass: rgb('829597'),
};
const tint = (v, s) => v.map((x) => x * s);

function face(out, slot, points, expected, color) {
  let normal = normalFor(...points.slice(0, 3));
  if (normal.reduce((sum, x, i) => sum + x * expected[i], 0) < 0) {
    points = points.slice().reverse();
    normal = normalFor(...points.slice(0, 3));
  }
  if (points.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      normal,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, slot, points, normal, color);
}

function transformed(out, frame, single) {
  const { rotation, center, baseY } = frame,
    C = Math.cos(rotation),
    S = Math.sin(rotation);
  const vector = ([x, y, z]) => [C * x + S * z, y, -S * x + C * z];
  const point = (p) =>
    vector(p).map((n, i) => n + (i === 0 ? center[0] : i === 1 ? baseY : center[1]));
  const write = (method, slot, ref, points, normal, uv, color) =>
    out[method](single ? 'silhouette' : slot, ref, points.map(point), vector(normal), uv, color);
  return {
    addTriangle: (...a) => write('addTriangle', ...a),
    addQuad: (...a) => write('addQuad', ...a),
    addConvexPolygon: (...a) => write('addConvexPolygon', ...a),
  };
}

function shallowApron(out, [x0, z0, x1, z1], entryHeight, drop, toHigh, detail) {
  const ground = entryHeight - drop;
  const zBack = toHigh > 0 ? z0 : z1,
    zFront = toHigh > 0 ? z1 : z0;
  const xy = (x, z, y) => [x, y, z];
  face(
    out,
    'concrete',
    [
      xy(x0, zBack, ground),
      xy(x1, zBack, ground),
      xy(x1, zFront, entryHeight),
      xy(x0, zFront, entryHeight),
    ],
    [0, 1, 0],
    t.paver,
  );
  if (detail > 0)
    for (const side of [x0, x1]) {
      const normal = [side === x0 ? -1 : 1, 0, 0];
      face(
        out,
        'concrete',
        [
          xy(side, zBack, ground - 0.26),
          xy(side, zBack, ground),
          xy(side, zFront, entryHeight),
          xy(side, zFront, entryHeight - 0.31),
        ],
        normal,
        t.concrete,
      );
    }
}

function daylightBay(out, [center, z, direction, width, high], detail) {
  const flank = width / 2;
  const x0 = center - flank,
    x1 = center + flank;
  const rise = high - 5.71;
  const rear = z - direction * ((rise / 14.17) * 27.5 + 0.38);
  const front = z + direction * 0.23;
  const order = (a, b) => [Math.min(a, b), Math.max(a, b)];
  const [lo, hi] = order(rear, front);
  box(out, 'facade', [x0, -0.035, lo], [x1, high, hi], t.back);
  const [g0, g1] = order(front - 0.027 * direction, front + 0.044 * direction);
  box(out, 'glass', [x0 + 0.24, 0.18, g0], [x1 - 0.25, high - 0.35, g1], t.glazing);
  if (detail === 0) return;
  for (const y of [2.34, 5.25, high - 0.27]) {
    const [a, b] = order(front - 0.021 * direction, front + 0.118 * direction);
    box(out, 'facade', [x0 + 0.18, y - 0.07, a], [x1 - 0.16, y + 0.09, b], t.metal);
  }
  const [cx0, cx1] = order(rear - direction * 0.19, z + direction * 0.8);
  box(out, 'facade', [x0 - 0.25, high - 0.14, cx0], [x1 + 0.24, high + 0.19, cx1], t.eave);
  for (let i = 0; i <= 5; i++) {
    const x = x0 + 0.22 + ((width - 0.44) * i) / 5;
    const [u, v] = order(front - 0.01 * direction, front + 0.11 * direction);
    box(out, 'facade', [x - 0.057, 0.18, u], [x + 0.06, high - 0.34, v], t.metal);
  }
}

function visitorGlazing(out, [x0, x1, z, direction, top], detail) {
  const count = detail === 0 ? 8 : detail === 1 ? 15 : 22;
  const spans = (x1 - x0) / count;
  for (let j = 0; j < count; j++) {
    const a = x0 + j * spans + 0.08,
      b = a + spans - 0.14;
    const glass = j % 6 === 4 ? t.darkGlass : j % 3 === 0 ? t.glazing : t.window;
    const plane = z + 0.058 * direction;
    face(
      out,
      'glass',
      [
        [a, 0.16, plane],
        [b, 0.16, plane],
        [b, top, plane],
        [a, top, plane],
      ],
      [0, 0, direction],
      glass,
    );
    if (detail > 1)
      box(
        out,
        'facade',
        [a - 0.12, 0.12, plane - 0.052],
        [a - 0.03, top + 0.025, plane + 0.048],
        t.metal,
      );
  }
  const f = z + 0.06 * direction;
  box(out, 'facade', [x0, 0.03, f - 0.08], [x1, 0.16, f + 0.1], t.metal);
}

function roof(out, [x0, x1, z, half], detail) {
  const peak = 19.88,
    lower = 5.71;
  const cols = detail === 0 ? 4 : detail === 1 ? 8 : 12;
  for (const side of [-1, 1]) {
    const edge = z + side * (half + 0.48);
    for (let i = 0; i < cols; i++) {
      const a = x0 + ((x1 - x0) * i) / cols,
        b = x0 + ((x1 - x0) * (i + 1)) / cols;
      const color = tint(side > 0 ? t.roof : t.coolRoof, 0.96 + ((i * 3) % 7) * 0.011);
      face(
        out,
        'roof',
        [
          [a, peak, z],
          [b, peak, z],
          [b, lower, edge],
          [a, lower, edge],
        ],
        [0, 1, 0],
        color,
      );
    }
    face(
      out,
      'facade',
      [
        [x0, lower - 0.08, edge - 0.02 * side],
        [x1, lower - 0.08, edge - 0.02 * side],
        [x1, lower + 0.18, edge],
        [x0, lower + 0.18, edge],
      ],
      [0, 0, side],
      t.white,
    );
  }
  if (detail > 1)
    for (const [side, x, zStep] of [
      [1, x0 + 4.55, 0.54],
      [-1, x0 + 6.95, 0.48],
      [1, x1 - 13, 0.62],
    ]) {
      const p = (u, v) => [u, peak + (lower - peak) * v + 0.023, z + (half + 0.48) * v * side];
      face(
        out,
        'roof',
        [p(x, zStep), p(x + 8.15, zStep), p(x + 8.15, zStep + 0.18), p(x, zStep + 0.18)],
        [0, 1, 0],
        tint(t.seams, 1.04),
      );
    }
  // The low crown is an open rectangular truss above the continuous roof panels.
  const x = detail === 0 ? [-10.1, 10.1] : [-10.1, -3.57, 3.56, 10.1];
  for (const side of [-1, 1])
    for (const p of x)
      beam(
        out,
        'facade',
        [p, 19.28, z + side * 1.72],
        [p, 22.78, z + side * 0.56],
        0.28,
        0.23,
        t.paint,
      );
  for (const side of [-1, 1])
    beam(
      out,
      'facade',
      [-10.38, 22.78, z + side * 0.57],
      [10.38, 22.78, z + side * 0.57],
      0.28,
      0.43,
      t.white,
    );
  for (const p of [-10.1, 10.1])
    beam(out, 'facade', [p, 22.78, z - 0.57], [p, 22.78, z + 0.57], 0.25, 0.43, t.white);
  if (detail > 0)
    for (let i = 0; i < x.length - 1; i++) {
      beam(
        out,
        'facade',
        [x[i], 19.36, z + 1.64],
        [x[i + 1], 22.78, z + 0.53],
        0.12,
        0.12,
        t.paint,
      );
      beam(
        out,
        'facade',
        [x[i + 1], 19.36, z - 1.64],
        [x[i], 22.78, z - 0.53],
        0.12,
        0.12,
        t.paint,
      );
    }
}

function gables(out, [x0, x1, zone, half], detail) {
  for (const side of [-1, 1]) {
    const x = side === 1 ? x1 : x0;
    const [a, b] = [zone - half + 0.65, zone + half - 0.65];
    face(
      out,
      'facade',
      [
        [x, 0.02, a],
        [x, 5.7, a],
        [x, 5.7, b],
        [x, 0.02, b],
      ],
      [side, 0, 0],
      t.gray,
    );
    face(
      out,
      'glass',
      [
        [x, 5.58, a],
        [x, 19.71, zone],
        [x, 5.58, b],
      ],
      [side, 0, 0],
      t.darkGlass,
    );
    if (detail === 0) continue;
    for (const s of [-1, 1]) {
      beam(
        out,
        'facade',
        [x + 0.18 * side, 5.59, zone + s * (half - 0.17)],
        [x + 0.17 * side, 19.78, zone],
        0.36,
        0.5,
        t.paint,
      );
      for (const factor of [0.25, 0.51, 0.73]) {
        const z = zone + (half - 0.7) * s * factor;
        beam(
          out,
          'facade',
          [x + 0.15 * side, 5.69, z],
          [x + 0.15 * side, 5.68 + 14.13 * (1 - factor), z],
          0.12,
          0.13,
          t.metal,
        );
      }
    }
    beam(
      out,
      'facade',
      [x + 0.15 * side, 9.35, zone - half * 0.7],
      [x + 0.15 * side, 9.35, zone + half * 0.7],
      0.28,
      0.22,
      t.paint,
    );
    if (detail > 1) {
      const doorZ = zone + side * 5.82;
      box(out, 'facade', [x - 0.12, -0.05, doorZ - 2.26], [x + 0.12, 5.21, doorZ + 2.26], t.deep);
    }
  }
}

function visitorBrace(out, [x, z, direction], detail) {
  const lean = x >= 0 ? 1 : -1;
  beam(
    out,
    'facade',
    [x + 2.15 * lean, 0.16, z + 2.14 * direction],
    [x - 0.32 * lean, 5.89, z + 0.26 * direction],
    detail > 0 ? 0.61 : 0.55,
    0.62,
    t.white,
  );
}

function projectingLobby(out, detail) {
  // The uniquely projecting Hall 2 lobby is the geographic tie to the operator floor plan.
  box(out, 'concrete', [-15.71, -0.98, 8.66], [16.64, 0.29, 28.23], t.concrete);
  box(out, 'facade', [-15.49, 0.1, 8.74], [16.42, 10.21, 27.99], t.deep);
  box(out, 'roof', [-15.96, 10.12, 8.23], [16.91, 10.59, 28.51], t.coolRoof);
  box(out, 'glass', [-15.27, 0.27, 27.99], [16.08, 10.04, 28.19], t.glazing);
  for (const x of [-15.28, -5.27, 5.66, 16.05])
    box(out, 'facade', [x - 0.31, 0.235, 28.025], [x + 0.29, 10.26, 28.52], t.metal);
  for (const y of [2.47, 5.56, 8.88, 10.13])
    box(out, 'facade', [-15.42, y - 0.18, 28.03], [16.13, y + 0.16, 28.56], t.paint);
  shallowApron(out, [-16.7, 28.22, -11.08, 38.08], 0.25, 0.9, -1, detail);
  const steps = detail === 0 ? 2 : 5;
  for (let i = 0; i < steps; i++) {
    const z = 28.25 + (i * 2.83) / steps;
    box(
      out,
      'concrete',
      [-11.1, -1.01, z],
      [17.2, 0.25 - (0.9 * i) / steps, z + 2.85 / steps],
      t.paver,
    );
  }
  if (detail === 0) return;
  for (let i = 0; i < 15; i++) {
    const x = -14.92 + 2.12 * i;
    box(out, 'facade', [x - 0.059, 0.31, 28.2], [x + 0.06, 10.1, 28.39], t.metal);
  }
  for (const x of [-10.25, 0.14, 10.53]) {
    box(out, 'glass', [x - 3.91, 0.25, 28.25], [x + 3.91, 2.39, 28.4], t.window);
    if (detail > 1)
      for (const d of [-3.9, -1.94, 0, 1.94, 3.9])
        box(out, 'facade', [x + d - 0.054, 0.22, 28.38], [x + d + 0.054, 2.41, 28.53], t.paint);
  }
}

function hall(out, index, detail) {
  const first = index === 0;
  const geom = first ? [-52.24, 52.19, 0, 27.37] : [-53.42, 51.69, -18.48, 28.19];
  const [x0, x1, z, half] = geom;
  box(
    out,
    'concrete',
    [x0 - 0.34, -1.62, z - half - 0.02],
    [x1 + 0.35, 0.06, z + half + 0.02],
    t.concrete,
  );
  box(out, 'facade', [x0 + 0.08, 0.02, z - half + 1.22], [x1 - 0.08, 6.6, z + half - 1.22], t.deep);
  for (const side of [-1, 1]) {
    const plane = z + (half - 1.18) * side;
    visitorGlazing(out, [x0 + 0.9, x1 - 0.87, plane, side, 5.28], detail);
    const posts =
      detail === 0 ? [-45, -26, 0, 26, 45] : [-45, -35, -25, -15, -5, 5, 15, 25, 35, 45];
    for (const x of posts) {
      if (side === 1 && !first && Math.abs(x) < 18) continue;
      if (side === 1 && [-29.6, 28.7].some((door) => Math.abs(x - door) < 6.7)) continue;
      if (side === -1 && Math.abs(x) < 6.6) continue;
      visitorBrace(out, [x, plane, side], detail);
    }
  }
  roof(out, geom, detail);
  gables(out, geom, detail);
  const front = z + half;
  const garden = z - half;
  for (const x of [-29.6, 28.7]) {
    daylightBay(out, [x, front, 1, 8.55, 11.9], detail);
    shallowApron(
      out,
      [x - 5.1, front + 0.14, x + 5.1, front + 8.5],
      0.18,
      first ? 0.78 : 0.53,
      -1,
      detail,
    );
  }
  daylightBay(out, [0.14, garden, -1, first ? 8.6 : 9.25, first ? 12.15 : 12.4], detail);
  shallowApron(out, [-5.0, garden - 7.8, 5.3, garden - 0.14], 0.14, first ? 0.39 : 0.47, 1, detail);
  if (!first) projectingLobby(out, detail);
}

function build(out, detail) {
  for (const [i, h] of hallFrames.entries()) hall(transformed(out, h, detail === 0), i, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
