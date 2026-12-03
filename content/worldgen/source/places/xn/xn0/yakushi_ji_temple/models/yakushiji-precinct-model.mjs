import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { courtyardRoof } from '../../../../../../../../packages/worldgen/scripts/place-courtyard-roof.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'wood_vertical', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  plinth: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.96 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.69, metallic: 0.26 },
  green: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.93 },
};
const C = {
  roof: rgb('5f666d'),
  plaque: rgb('936e4b'),
  clay: rgb('9b5647'),
  red: rgb('84483a'),
  dark: rgb('594941'),
  plaster: rgb('ddd7c7'),
  stone: rgb('b3aa9a'),
  gold: rgb('b49a65'),
  ornaments: rgb('a8a08d'),
  green: rgb('546555'),
};
const point = ([x, , z]) => [x, z];
const at = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const midpoint = ([a, b]) => mix(a, b, 0.5);
const ring = (F, w, d) =>
  [
    [-w, d],
    [w, d],
    [w, -d],
    [-w, -d],
  ].map(([u, v]) => point(F.P(u, 0, v)));
const frames = (polygon) =>
  outwardRing(polygon).map((p, i, r) => wallFace(p, r[(i + 1) % r.length]));
const box = (out, slot, F, w, d, low, high, tint) =>
  fbox(out, slot, F, -w, w, low, high, -d, d, tint);

function panels(out, polygon, low, high, level, tint, main = false) {
  if (!level) return;
  for (const F of frames(polygon)) {
    const L = F.length;
    if (L < 0.57) continue;
    const n = Math.max(1, Math.round(L / (main ? 3.07 : 3.8)));
    for (let j = 0; j <= n; j++) {
      const u = (L * j) / n;
      fbox(out, 'trim', F, u - 0.088, u + 0.088, low, high, 0, 0.14, tint);
      if (level >= 2)
        fbox(out, 'trim', F, u - 0.22, u + 0.22, high - 0.27, high + 0.02, 0.04, 0.26, tint);
    }
    fbox(out, 'trim', F, 0, L, high - 0.38, high - 0.18, 0.011, 0.095, tint);
    if (main || level >= 2)
      for (let j = 0; j < n; j++) {
        const u = (L * (j + 0.5)) / n;
        const w = Math.min(0.67, (L / n) * 0.285);
        fbox(
          out,
          'green',
          F,
          u - w,
          u + w,
          low + (high - low) * 0.22,
          high - 0.52,
          0.015,
          0.034,
          C.green,
        );
      }
  }
}

function tileRoof(out, mesh, F, w, d, eave, rise, level) {
  courtyardRoof(out, mesh, F.P, w, d, eave, rise, C.roof, level);
}

function steepRoof(out, F, w, d, base, rise, level) {
  const eaves = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  const levels =
    level >= 2
      ? [
          [1, 0],
          [0.83, 0.17],
          [0.47, 0.55],
          [0.17, 0.91],
        ]
      : [[1, 0]];
  const shells = levels.map(([scale, height]) => {
    const corner = base + rise * (height + (level >= 2 && height < 0.8 ? 0.11 * (1 - height) : 0));
    return eaves.flatMap(([u, v], i) => {
      const p = F.P(u * w * scale, corner, v * d * scale);
      if (level < 2) return [p];
      return [p, F.P(i % 2 ? u * w * scale : 0, base + rise * height, i % 2 ? 0 : v * d * scale)];
    });
  });
  for (let j = 1; j < shells.length; j++) {
    const a = shells[j - 1],
      b = shells[j];
    for (let k = 0; k < a.length; k++) {
      const n = (k + 1) % a.length;
      tri(out, 'roof', a[k], a[n], b[n], C.roof);
      tri(out, 'roof', a[k], b[n], b[k], C.roof);
    }
  }
  const upper = shells.at(-1),
    tip = F.P(0, base + rise, 0);
  for (let k = 0; k < upper.length; k++)
    tri(out, 'roof', upper[k], upper[(k + 1) % upper.length], tip, C.roof);
  if (level) {
    const edge = shells[0],
      center = F.P(0, base - 0.105, 0);
    for (let k = 0; k < edge.length; k++)
      tri(out, 'trim', center, edge[(k + 1) % edge.length], edge[k], C.dark);
    if (level >= 3) beamPath(out, 'roof', edge, 0.092, 0.135, C.roof, true);
  }
}

function stair(out, F, center, width, front, y, rise, sign, level) {
  const count = level >= 2 ? 6 : level ? 3 : 1;
  for (let k = 0; k < count; k++) {
    const a = sign * front,
      b = sign * (front + (count - k) * 0.4);
    fbox(
      out,
      'plinth',
      F,
      center - width / 2,
      center + width / 2,
      y - 0.13,
      y + (rise * (k + 1)) / count,
      Math.min(a, b),
      Math.max(a, b),
      C.stone,
    );
  }
}

function tower(out, mesh, p, F, level) {
  const wet = p.type === 'westPagoda',
    T = wet ? C.red : C.dark;
  const g = p.grade,
    plinth = g + 1.28;
  extrude(mesh, 'plinth', p.ring, p.foundation, plinth, C.stone);
  stair(out, F, 0, p.w * 0.63, p.d * 0.955, g, 1.28, 1, level);
  const stations = [
    [0.146, 0.87, 0.058, 0.66],
    [0.286, 0.99, 0.087, 0.66],
    [0.379, 0.62, 0.051, 0.481],
    [0.483, 0.78, 0.096, 0.481],
    [0.596, 0.47, 0.053, 0.363],
    [0.695, 0.622, 0.119, 0.363],
  ];
  let floor = plinth;
  for (const [fraction, radius, incline, wall] of stations) {
    const eave = g + p.height * fraction,
      baseR = p.w * wall,
      baseD = p.d * wall;
    box(out, 'wall', F, baseR, baseD, floor, eave + 0.16, C.plaster);
    if (level >= 2) panels(out, ring(F, baseR, baseD), floor + 0.08, eave - 0.16, level, T, true);
    else if (level) box(out, 'trim', F, baseR + 0.12, baseD + 0.12, eave - 0.46, eave + 0.01, T);
    steepRoof(out, F, p.w * radius, p.d * radius, eave, p.height * incline, level);
    floor = eave;
  }
  const cap = g + p.height * 0.814,
    top = g + p.height,
    metal = wet ? C.gold : C.ornaments;
  const sections = [
    [cap - 0.07, 0.43, 0.43],
    [cap + 0.34, 0.39, 0.39],
    [cap + 0.45, 0.13, 0.13],
    [top - 0.81, 0.097, 0.097],
    [top, 0, 0],
  ];
  lathe(out, 'bronze', p.center, sections, level >= 2 ? 12 : 6, metal);
  if (level)
    for (let i = 0; i < 9; i++) {
      const h = cap + 0.6 + (i * (top - cap - 1.1)) / 10;
      const r = 0.35 - i * 0.013;
      lathe(
        out,
        'bronze',
        p.center,
        [
          [h, 0.11, 0.11],
          [h + 0.078, r, r],
          [h + 0.133, 0.112, 0.112],
        ],
        level >= 2 ? 12 : 6,
        metal,
      );
    }
}

function hall(out, mesh, p, F, level) {
  const g = p.grade;
  const main = p.type === 'goldenHall';
  const floor = g + (main ? 1.47 : 0.56);
  const base = p.outline ?? p.ring;
  extrude(mesh, 'plinth', base, p.foundation, floor, C.stone);
  const ratios = main
    ? [
        [0.82, 0.84, 0.305, 0.105],
        [0.73, 0.73, 0.57, 0.135],
        [0.58, 0.64, 0.79, 0.21],
      ]
    : [[1, 1, 0.69, 0.31]];
  let low = floor;
  for (const [w, d, e, r] of ratios) {
    const y = g + p.height * e;
    const outline = ring(F, p.w * w * 0.85, p.d * d * 0.81);
    extrude(mesh, 'wall', outline, low, y + 0.075, C.plaster);
    if (p.type !== 'support' || level >= 2)
      panels(
        out,
        outline,
        low + 0.041,
        y - 0.094,
        level,
        main || p.type === 'lectureHall' ? C.red : C.dark,
        main,
      );
    tileRoof(
      out,
      mesh,
      F,
      p.w * w,
      p.d * d,
      y,
      p.height * r,
      Math.min(level, p.type === 'support' ? 1 : 2),
    );
    low = y;
  }
  if (main || p.type === 'historicHall')
    stair(out, F, 0, p.w * 0.58, p.d * 0.94, g, floor - g, 1, level);
  if (main && level >= 2) {
    const e = g + p.height;
    for (const sign of [-1, 1])
      fbox(
        out,
        'bronze',
        F,
        sign * p.w * 0.388 - 0.22,
        sign * p.w * 0.388 + 0.22,
        e - 0.11,
        e + 0.51,
        -0.16,
        0.16,
        C.gold,
      );
  }
}

function centralGate(out, mesh, p, F, level) {
  const g = p.grade,
    floor = g + 0.57;
  const eave = g + p.height * 0.65;
  const thick = Math.min(1.18, p.d * 0.8);
  extrude(mesh, 'plinth', p.ring, p.foundation, floor, C.stone);
  stair(out, F, 0, Math.min(6.5, p.w * 0.81), p.d * 0.9, g, 0.57, 1, level);
  const opening = Math.min(3.1, p.w * 0.37);
  for (const side of [-1, 1]) {
    const [u, U] = [side * opening, side * p.w * 0.89].sort((a, b) => a - b);
    const tint = p.name === 'Nakamon' ? C.red : C.dark;
    const central = p.name === 'Nakamon' && level > 0;
    fbox(
      out,
      'wall',
      F,
      u,
      U,
      floor,
      eave - 0.067,
      -thick,
      central ? -thick + 0.38 : thick,
      C.plaster,
    );
    if (central) {
      const z = p.d * 0.74;
      fbox(
        out,
        'trim',
        F,
        u + 0.063,
        U - 0.063,
        floor + 0.89,
        floor + 1.06,
        z - 0.115,
        z + 0.114,
        tint,
      );
      fbox(
        out,
        'trim',
        F,
        u + 0.063,
        U - 0.063,
        floor + 0.11,
        floor + 0.22,
        z - 0.11,
        z + 0.11,
        tint,
      );
      for (let j = 1; j < 8; j++) {
        const k = u + ((U - u) * j) / 8;
        fbox(
          out,
          'trim',
          F,
          k - 0.071,
          k + 0.071,
          floor + 0.18,
          floor + 0.97,
          z - 0.08,
          z + 0.08,
          tint,
        );
      }
      fbox(out, 'trim', F, u, U, eave - 0.75, eave - 0.48, z - 0.113, z + 0.13, C.dark);
    }
    for (const z of [-p.d * 0.74, p.d * 0.74])
      for (const k of [u, U]) {
        fbox(out, 'trim', F, k - 0.205, k + 0.205, floor, eave, z - 0.212, z + 0.212, tint);
        if (level >= 2)
          fbox(
            out,
            'trim',
            F,
            k - 0.48,
            k + 0.48,
            eave - 0.36,
            eave + 0.025,
            z - 0.27,
            z + 0.27,
            tint,
          );
      }
  }
  for (const side of [-1, 1]) {
    const z = side * p.d * 0.7;
    fbox(
      out,
      'trim',
      F,
      -p.w * 0.9,
      p.w * 0.9,
      eave - 0.38,
      eave + 0.071,
      z - 0.19,
      z + 0.19,
      C.red,
    );
  }
  tileRoof(out, mesh, F, p.w, p.d, eave, p.height * 0.35, Math.min(level, 2));
}

function roofQuad(out, slot, quad, tint, upper) {
  const [a, b, c] = quad;
  const n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (n > 0 !== upper) quad.reverse();
  quad4(out, slot, ...quad, tint);
}

function coveredWalk(out, mesh, p, level) {
  const g = p.grade,
    eave = g + 3.49;
  extrude(mesh, 'plinth', p.ring, p.foundation, g + 0.19, C.stone);
  for (let i = 1; i < p.sections.length; i++) {
    const a = p.sections[i - 1],
      b = p.sections[i],
      A = midpoint(a),
      B = midpoint(b);
    for (let side = 0; side < 2; side++) {
      const face = [at(a[side], eave), at(b[side], eave), at(B, g + p.height), at(A, g + p.height)];
      roofQuad(out, 'roof', face, C.roof, true);
      if (level)
        roofQuad(
          out,
          'trim',
          face.map(([x, y, z]) => [x, y - 0.092, z]),
          C.dark,
          false,
        );
      const F = wallFace(a[side], b[side]);
      const n = Math.ceil(F.length / (level >= 2 ? 3.45 : level ? 6.45 : 15.8));
      for (let k = 0; k <= n; k++) {
        const u = (F.length * k) / n;
        if (level)
          fbox(out, 'trim', F, u - 0.147, u + 0.147, g + 0.18, eave - 0.04, -0.225, 0.225, C.red);
        else {
          const a = F.P(u - 0.161, g + 0.18, 0),
            b = F.P(u + 0.161, g + 0.18, 0),
            c = F.P(u + 0.161, eave, 0),
            d = F.P(u - 0.161, eave, 0);
          quad4(out, 'trim', a, b, c, d, C.red);
          quad4(out, 'trim', d, c, b, a, C.red);
        }
        if (level >= 2)
          fbox(out, 'trim', F, u - 0.32, u + 0.32, eave - 0.33, eave + 0.06, -0.27, 0.27, C.dark);
      }
      if (level) fbox(out, 'trim', F, 0, F.length, eave - 0.29, eave - 0.07, -0.16, 0.19, C.dark);
    }
  }
}

function bellTower(out, mesh, p, F, level) {
  const g = p.grade;
  extrude(mesh, 'plinth', p.ring, p.foundation, g + 0.43, C.stone);
  for (const u of [-p.w * 0.64, p.w * 0.64])
    for (const v of [-p.d * 0.61, p.d * 0.61]) {
      fbox(out, 'trim', F, u - 0.19, u + 0.19, g + 0.43, g + 4.96, v - 0.19, v + 0.19, C.dark);
    }
  lathe(
    out,
    'bronze',
    p.center,
    [
      [g + 1.86, 0.82, 0.82],
      [g + 2.16, 0.74, 0.74],
      [g + 3.11, 0.75, 0.75],
      [g + 3.78, 0.53, 0.53],
    ],
    level >= 2 ? 20 : 8,
    C.ornaments,
    { capBottom: true },
  );
  tileRoof(out, mesh, F, p.w, p.d, g + 4.86, 3.49, Math.min(level, 2));
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  for (const p of site.buildings) {
    const background = p.type === 'support' || p.type === 'range' || p.type === 'historicHall';
    if (
      !level &&
      (background || p.type === 'belfry' || (p.type === 'gate' && p.name !== 'Nakamon'))
    )
      continue;
    const F = facade(p.center, p.axis);
    if (p.type.endsWith('Pagoda')) tower(out, mesh, p, F, level === 2 ? 1 : level);
    else if (p.type.endsWith('Walk')) coveredWalk(out, mesh, p, Math.max(level - 1, 0));
    else if (p.type === 'lectureHall')
      for (const part of p.units)
        hall(
          out,
          mesh,
          { ...p, ...part },
          facade(part.center, part.axis),
          level === 3 ? 3 : Math.max(level - 1, 0),
        );
    else if (p.type === 'gate') centralGate(out, mesh, p, F, level);
    else if (p.type === 'belfry') bellTower(out, mesh, p, F, level);
    else hall(out, mesh, p, F, background && level < 3 ? 0 : level === 1 ? 0 : level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
