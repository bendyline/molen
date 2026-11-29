import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { cleanRing } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  rubble: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.91 },
  mosaic: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.91 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
};
const C = {
  stone: rgb('c2bdab'),
  shade: rgb('aaa99a'),
  trim: rgb('d0cbb7'),
  block: rgb('a5a493'),
  rubble: rgb('aba391'),
  roof: rgb('7c8384'),
  dome: rgb('8b8674'),
  blueRoof: rgb('8c9a9c'),
  glass: rgb('788589'),
  winter: rgb('9fac9f'),
  deep: rgb('68766d'),
  oak: rgb('806a54'),
  mosaic: rgb('a1b5ac'),
  blue: rgb('89a29b'),
  marble: rgb('e2decb'),
  pavement: rgb('b1a794'),
};
const frame = facade(site.frame.origin, site.frame.axis);
const P = (u, y, v) => frame.P(u, y, v);
const xz = ([x, , z]) => [x, z];
const point = (u, v) => xz(P(u, 0, v));
const xyz = ([x, z], y) => [x, y, z];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const local = (p) => [
  dot(
    p.map((x, i) => x - frame.origin[i]),
    frame.along,
  ),
  dot(
    p.map((x, i) => x - frame.origin[i]),
    frame.normal,
  ),
];
const F = (u, v, front = true) =>
  facade(
    point(u, v),
    frame.along.map((a) => a * (front ? 1 : -1)),
  );
const faces = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const box = (o, s, a, b, y, h, c, d, color) => fbox(o, s, frame, a, b, y, h, c, d, color);
const portal = site.portal;

function cap(out, slot, rings, h, color) {
  const [outer, ...holes] = rings;
  if (!out.addCap(slot, 'palette:#ffffff', outer, holes, h, [0, 1, 0], (p) => p, color))
    throw Error('Palace roof or terrace did not triangulate');
}

function fenestration(
  out,
  A,
  u,
  y,
  w,
  h,
  level,
  { kind = 'flat', type = 'glass', tint = C.glass, depth = 0.032, secondary = false } = {},
) {
  opening(out, A, u, y, w, h, {
    head: kind,
    glassSlot: type,
    frameSlot: 'stone',
    glass: tint,
    frame: C.trim,
    d: depth,
    frameWidth: level === 3 ? 0.105 : 0,
    frameDepth: depth + 0.13,
    sill: level >= 2 && type === 'glass' && !secondary,
    mullions: level >= 2 && type === 'glass' && kind === 'flat' && !secondary ? 1 : 0,
    transoms: level === 3 && type === 'glass' ? 1 : 0,
  });
}
const mold = (out, A, a, b, y, thickness = 0.21, d = 0.18) =>
  fbox(out, 'stone', A, a, b, y - thickness * 0.5, y + thickness * 0.5, -0.066, d, C.trim);

function parapet(out, A, base, level, { pointed = false, coarse = false } = {}) {
  if (A.length < 0.79) return;
  const n = Math.max(1, Math.round(A.length / (coarse ? 3.4 : 2.08))),
    w = A.length / n;
  if (level >= 2) mold(out, A, 0, A.length, base - 0.31, 0.26, 0.22);
  for (let i = 0; i < n; i++) {
    const x = w * (i + 0.5),
      h = pointed ? 0.66 : 0.81;
    fbox(out, 'stone', A, x - w * 0.24, x + w * 0.24, base - 0.23, base + h, -0.44, 0.067, C.stone);
    if (pointed && level >= 2)
      tri(
        out,
        'stone',
        A.P(x - w * 0.257, base + h, 0.087),
        A.P(x + w * 0.257, base + h, 0.087),
        A.P(x, base + h + 0.42, 0.087),
        C.trim,
      );
  }
}

function ordinaryWing(out, w, level) {
  const roundTower = /tower|turret/i.test(w.name);
  const wall = w.name === 'western connecting wall';
  const greenhouse = w.name === 'winter gallery';
  const polygon = level === 0 ? cleanRing(w.outline) : w.outline;
  const y = w.roof,
    warm = greenhouse ? C.winter : roundTower ? C.shade : C.stone;
  extrude(out, greenhouse ? 'glass' : 'stone', polygon, w.foundation, y, warm, {
    top: true,
    topSlot: 'roof',
    topColor: greenhouse ? C.blueRoof : C.roof,
  });
  if (level === 0) return;
  const showWindows = !wall && (!roundTower || w.height > 8);
  for (const [i, A] of faces(polygon).entries()) {
    if (A.length < 1.15) continue;
    if (
      level >= 2 &&
      !greenhouse &&
      (roundTower || wall || w.name === 'dining hall' || w.name === 'Shuvalov wing')
    )
      parapet(out, A, y, level, { coarse: A.length > 12, pointed: w.name === 'dining hall' });
    else if (level === 1 && (roundTower || w.name === 'dining hall') && A.length > 4.1)
      parapet(out, A, y, level, { coarse: true });
    if (!showWindows) continue;
    if (greenhouse) {
      const n = Math.max(1, Math.round(A.length / (level === 1 ? 2.1 : 1.14)));
      mold(out, A, 0, A.length, w.grade + 0.68, 0.28, 0.13);
      mold(out, A, 0, A.length, y - 0.22, 0.19, 0.11);
      for (let j = 0; j <= n; j++) {
        const u = (A.length * j) / n;
        fbox(out, 'stone', A, u - 0.043, u + 0.043, w.grade + 0.52, y - 0.18, -0.04, 0.095, C.trim);
      }
      continue;
    }
    if (level === 1 && (roundTower || A.length < 9.0)) continue;
    const n = Math.max(1, Math.round(A.length / (roundTower ? 2.87 : 3.65))),
      width = A.length / n;
    for (let j = 0; j < n; j++) {
      const s = (j + 0.5) * width;
      fenestration(
        out,
        A,
        s,
        y - 3.57,
        Math.min(roundTower ? 0.72 : 1.32, width * 0.52),
        roundTower ? 1.46 : 2.31,
        level,
        {
          kind: roundTower ? 'pointed' : 'flat',
          tint: roundTower ? C.deep : C.glass,
          secondary: level === 2,
        },
      );
      if (!roundTower && w.height >= 7 && (level === 3 || (level === 2 && A.length > 11)))
        fenestration(out, A, s, y - 7.05, Math.min(1.4, width * 0.55), 2.52, level, {
          secondary: level === 2,
          tint: C.glass,
        });
      if ((j + i) % 3 === 1 && w.name === 'library' && level >= 2)
        fbox(out, 'stone', A, s - 0.37, s + 0.37, y + 0.02, y + 1.26, -0.63, -0.13, C.shade);
    }
    if (level >= 2 && A.length > 7) mold(out, A, 0, A.length, y - 0.55, 0.25, 0.19);
  }
  if (w.name === 'clock tower' && level >= 1) {
    const A = faces(polygon).sort((a, b) => b.length - a.length)[0],
      u = A.length * 0.5,
      g = y - 3.28;
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7,
        b = ((i + 1) * Math.PI) / 7,
        r = 0.79;
      tri(
        out,
        'glass',
        A.P(u, g, 0.11),
        A.P(u + r * Math.cos(a), g + r * Math.sin(a), 0.11),
        A.P(u + r * Math.cos(b), g + r * Math.sin(b), 0.11),
        C.deep,
      );
    }
    fbox(out, 'marble', A, u - 0.035, u + 0.035, g - 0.02, g + 0.48, 0.111, 0.148, C.marble);
    fbox(out, 'marble', A, u, u + 0.33, g - 0.044, g + 0.044, 0.112, 0.145, C.marble);
  }
}

function mainShell(out, level) {
  const main = site.wings.find((w) => w.name === 'main');
  for (const [outline, ...holes] of site.mainLower)
    extrude(out, 'stone', outline, main.foundation, portal.crown, C.stone, { holes, top: false });
  extrude(out, 'stone', main.outline, portal.crown, portal.parapet, C.stone, {
    top: true,
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (level >= 1) {
    for (const A of faces(main.outline)) {
      if (A.length < (level === 1 ? 8.0 : 2.6)) continue;
      mold(out, A, 0, A.length, portal.parapet - 0.36, 0.25, 0.2);
    }
  }
}

function domes(out, level) {
  for (const u of [3.14, 28.75]) {
    const v = -18.46;
    box(out, 'stone', u - 2.89, u + 2.89, 1.18, 15.61, v - 3.96, v + 3.62, C.stone);
    const curve =
      level === 0
        ? [
            [15.56, 1.43],
            [16.66, 2.07],
            [17.81, 0.92],

            [19.42, 0.022],
          ]
        : [
            [15.58, 1.43],
            [16.16, 1.87],
            [16.72, 2.08],
            [17.08, 1.99],
            [17.51, 1.41],
            [18.04, 0.89],
            [18.69, 0.44],
            [19.01, 0.27],
            [19.1, 0.38],
            [19.42, 0.16],
            [19.72, 0.042],
          ];
    lathe(
      out,
      'roof',
      point(u, v),
      curve.map(([y, r]) => [y, r, r]),
      level === 0 ? 6 : level === 1 ? 8 : 17,
      C.dome,
      { capTop: true },
    );
    const A = F(0, v - 3.99, false),
      U = -u;
    if (level >= 1) {
      mold(out, A, U - 2.88, U + 2.88, 14.82, 0.36, 0.27);
      for (const [h, w, Y] of [
        [2.21, 1.32, 3.28],
        [7.13, 1.25, 3.48],
        [11.71, 0.75, 2.09],
      ])
        fenestration(out, A, U, h, w, Y, level, { tint: C.deep });
    }
    if (level >= 2) {
      for (const s of [-1, 1]) {
        box(
          out,
          'stone',
          u + s * 2.83 - 0.13,
          u + s * 2.83 + 0.13,
          1.1,
          15.93,
          v - 4.12,
          v - 3.83,
          C.trim,
        );
        lathe(
          out,
          'stone',
          point(u + s * 2.83, v - 4.0),
          [
            [15.93, 0.17, 0.17],
            [16.91, 0.14, 0.14],
            [17.3, 0, 0],
          ],
          7,
          C.trim,
        );
      }
    }
  }
}

function northFront(out, level) {
  const A = F(0, -21.55, false);
  const door = F(0, -23.99, false);
  fenestration(out, door, -15.22, 1.78, 2.89, 4.12, level, {
    type: 'oak',
    tint: C.oak,
    kind: 'pointed',
  });
  if (level === 0) return;
  parapet(out, wallFace(point(26.29, -21.57), point(6.04, -21.57)), portal.parapet, level, {
    pointed: true,
  });
  for (const u of [6.9, 9.66, 12.37, 18.42, 21.34, 24.43]) {
    // Two of the building's shallow bays stand proud of the main front.
    const wall = F(
      0,
      u > 4.86 && u < 8.6 ? -22.038 : u > 21.75 && u < 26.9 ? -22.323 : -21.572,
      false,
    );
    for (const y of [2.42, 8.42]) fenestration(out, wall, -u, y, 1.66, 3.41, level);
    if (level >= 2) {
      fbox(out, 'stone', wall, -u - 1.29, -u - 1.15, 2.08, 13.75, -0.12, 0.18, C.trim);
      mold(out, wall, -u - 0.92, -u + 0.92, 12.19, 0.19, 0.27);
    }
  }
  if (level >= 2) {
    fenestration(out, door, -15.22, 8.27, 2.16, 3.81, level);
    mold(out, door, -17.18, -13.07, 6.08, 0.25, 0.26);
    for (const u of [-17.02, -13.26])
      fbox(out, 'stone', door, u - 0.16, u + 0.16, 1.76, 7.06, -0.05, 0.27, C.trim);
    for (const y of [6.23, 8.04]) mold(out, A, -26.1, -5.85, y, 0.2, 0.13);
  }
}

function iwan(out, level) {
  const p = portal,
    n = [6, 10, 14, 20][level];
  const w = p.halfWidth,
    rise = p.crown - p.spring;
  const front = p.front + 0.015,
    back = p.back + 0.042;
  const Y = (x) => p.spring + rise * Math.sqrt(Math.max(0, 1 - Math.pow((x - p.center) / w, 2)));
  const face = F(0, front);
  const inside = F(0, back);
  const base = p.grade;
  box(out, 'paving', p.center - w, p.center + w, base - 0.28, base, back, front + 0.12, C.pavement);
  if (level >= 1)
    for (const u of [p.center - w, p.center + w])
      box(out, 'stone', u - 0.235, u + 0.235, base, p.spring + 0.14, back, front + 0.13, C.trim);
  for (let i = 0; i < n; i++) {
    const u = p.center - w + (i * (2 * w)) / n,
      v = p.center - w + ((i + 1) * (2 * w)) / n;
    const y = Y(u),
      h = Y(v);
    const a = P(u, y, front),
      b = P(v, h, front);
    // Close the corners above the ordered arch, leaving a view into the recessed room.
    const c = P(v, p.crown, front),
      d = P(u, p.crown, front);
    if (p.crown - y < 0.0001) tri(out, 'stone', a, b, c, C.stone);
    else if (p.crown - h < 0.0001) tri(out, 'stone', a, b, d, C.stone);
    else quad4(out, 'stone', a, b, c, d, C.stone);
    quad4(out, 'mosaic', b, a, P(u, y, back), P(v, h, back), C.mosaic);
    if (level >= 2) {
      const d = back + 0.014;
      const baseU = P(u, p.spring, d),
        baseV = P(v, p.spring, d);
      const upperU = P(u, y, d),
        upperV = P(v, h, d);
      if (y - p.spring < 0.001) tri(out, 'mosaic', baseU, baseV, upperV, C.mosaic);
      else if (h - p.spring < 0.001) tri(out, 'mosaic', baseU, baseV, upperU, C.mosaic);
      else quad4(out, 'mosaic', baseU, baseV, upperV, upperU, C.mosaic);
      beam(out, 'stone', upperU, upperV, 0.079, 0.067, C.trim);
    }
    if (level >= 1) {
      quad4(
        out,
        'stone',
        P(u, y - 0.03, front + 0.132),
        P(v, h - 0.03, front + 0.132),
        P(v, h + 0.398, front + 0.132),
        P(u, y + 0.398, front + 0.132),
        C.trim,
      );
      if (level >= 2 && i % 2 === 0)
        beam(out, 'stone', P(v, h - 0.035, front), P(v, h - 0.035, back), 0.083, 0.083, C.trim);
    }
  }
  if (level >= 1) {
    for (const [u, W, t] of [
      [p.center - 2.83, 1.95, C.blue],
      [p.center, 2.62, C.deep],
      [p.center + 2.83, 1.95, C.blue],
    ])
      fenestration(out, inside, u, base + 0.12, W, p.spring - base - 0.35, level, {
        kind: 'pointed',
        tint: t,
      });
    for (const y of [p.spring - 1.03, p.spring - 0.51])
      mold(out, inside, p.center - w, p.center + w, y, 0.19, 0.11);
    mold(out, face, p.center - w - 0.63, p.center + w + 0.63, p.crown + 0.67, 0.38, 0.3);
    for (const u of [p.center - w - 0.48, p.center + w + 0.48]) {
      box(
        out,
        'stone',
        u - 0.25,
        u + 0.25,
        base,
        portal.parapet + 0.61,
        front - 0.44,
        front + 0.23,
        C.trim,
      );
      lathe(
        out,
        'stone',
        point(u, front - 0.04),
        [
          [portal.parapet + 0.59, 0.35, 0.35],
          [portal.parapet + 1.8, 0.34, 0.34],
          [portal.parapet + 2.31, 0.51, 0.51],
          [portal.parapet + 2.91, 0.26, 0.26],
          [portal.parapet + 3.19, 0.018, 0.018],
        ],
        level === 1 ? 6 : 10,
        C.trim,
      );
    }
    if (level >= 2) {
      const u0 = p.center - w - 0.31,
        u1 = p.center + w + 0.31,
        y = portal.parapet;
      box(out, 'stone', u0, u1, y + 0.91, y + 1.065, front - 0.4, front - 0.04, C.trim);
      for (let j = 0; j <= 15; j++) {
        const u = u0 + ((u1 - u0) * j) / 15;
        box(
          out,
          'stone',
          u - 0.044,
          u + 0.044,
          y + 0.03,
          y + 1.02,
          front - 0.32,
          front - 0.119,
          C.trim,
        );
      }
    }
    for (const [l, r] of [
      [0.29, 10.56],
      [21.48, 31.55],
    ]) {
      const A = F(0, 0.035);
      for (const y of [base + 0.32, 5.17]) {
        box(out, 'roof', l, r, y - 0.26, y, -0.11, 1.72, C.blueRoof);
        for (const u of [l + 0.4, r - 0.38])
          box(out, 'stone', u - 0.092, u + 0.092, base, y + 1.08, 1.51, 1.72, C.trim);
        if (level >= 2) {
          box(out, 'stone', l, r, y + 1.0, y + 1.095, 1.58, 1.7, C.trim);
          const n = Math.max(3, Math.round((r - l) / (level === 2 ? 1.24 : 0.57)));
          for (let i = 1; i < n; i++) {
            const u = l + ((r - l) * i) / n;
            box(out, 'stone', u - 0.033, u + 0.033, y + 0.07, y + 0.99, 1.61, 1.68, C.trim);
          }
        }
      }
      const n = Math.max(2, Math.round((r - l) / (level === 1 ? 4.36 : 2.64)));
      for (let i = 0; i < n; i++) {
        const u = l + ((i + 0.5) * (r - l)) / n;
        for (const y of [base + 0.55, 5.54])
          fenestration(out, A, u, y, 1.39, 3.92, level, { kind: 'pointed', tint: C.glass });
      }
    }
  }
}

function terrace(out, polygon, level) {
  const byPoint = new Map(polygon.map(({ p, y }) => [p.join(','), y]));
  const edge = outwardRing(polygon.map((p) => p.p));
  const h = (p) => byPoint.get(p.join(','));
  cap(out, 'paving', [edge], h, C.pavement);
  if (level === 0) return;
  for (const [i, a] of edge.entries()) {
    const b = edge[(i + 1) % edge.length];
    quad4(
      out,
      'rubble',
      xyz(a, h(a) - 0.46),
      xyz(b, h(b) - 0.46),
      xyz(b, h(b)),
      xyz(a, h(a)),
      C.rubble,
    );
  }
}

function stairs(out, s, level) {
  for (let i = 1; i < s.points.length; i++) {
    const a = s.points[i - 1],
      b = s.points[i],
      A = wallFace(a.at, b.at),
      half = s.width * 0.5;
    const top = s.curved ? s.tops[i - 1] : s.tops[0],
      bottom = s.curved ? s.tops[i] : s.tops[1];
    if (level === 0) {
      quad4(
        out,
        'paving',
        A.P(0, top, -half),
        A.P(0, top, half),
        A.P(A.length, bottom, half),
        A.P(A.length, bottom, -half),
        C.pavement,
      );
      continue;
    }
    const n =
      level === 0
        ? s.curved
          ? 1
          : 3
        : level === 1
          ? s.curved
            ? 2
            : Math.ceil(s.steps * 0.55)
          : s.steps;
    for (let k = 0; k < n; k++) {
      const lo = (k * A.length) / n,
        hi = ((k + 1) * A.length) / n,
        y = top + ((bottom - top) * k) / n;
      fbox(out, 'paving', A, lo - 0.011, hi + 0.012, y - 0.38, y, -half, half, C.pavement);
      if (level >= 2 && !s.curved)
        fbox(
          out,
          'stone',
          A,
          hi - 0.063,
          hi + 0.019,
          y - 0.09,
          y + 0.008,
          -half - 0.014,
          half + 0.014,
          C.trim,
        );
    }
    if (level >= 1 && !s.curved)
      for (const sign of [-1, 1]) {
        const d = sign * (half + 0.16);
        beam(
          out,
          'stone',
          A.P(0, top + 0.39, d),
          A.P(A.length, bottom + 0.39, d),
          0.24,
          0.45,
          C.trim,
        );
      }
  }
}

function retainingWalls(out, level) {
  if (level === 0) return;
  for (const w of site.walls) {
    for (let i = 1; i < w.points.length; i++) {
      const a = w.points[i - 1],
        b = w.points[i];
      const A = wallFace(a.at, b.at),
        d = 0.19;
      const top1 = a.y + 0.51,
        top2 = b.y + 0.51;
      quad4(
        out,
        'rubble',
        A.P(0, a.y - 1.51, d),
        A.P(A.length, b.y - 1.51, d),
        A.P(A.length, top2, d),
        A.P(0, top1, d),
        C.rubble,
      );
      quad4(
        out,
        'rubble',
        A.P(A.length, b.y - 1.51, -d),
        A.P(0, a.y - 1.51, -d),
        A.P(0, top1, -d),
        A.P(A.length, top2, -d),
        C.rubble,
      );
      quad4(
        out,
        'stone',
        A.P(0, top1, -d),
        A.P(0, top1, d),
        A.P(A.length, top2, d),
        A.P(A.length, top2, -d),
        C.trim,
      );
    }
  }
}

function lion(out, statue, level) {
  const A = facade(
    statue.at,
    frame.along.map((a) => a * statue.side),
  );
  const base = statue.grade;
  if (level === 0) {
    fbox(out, 'marble', A, -0.58, 0.58, base - 0.24, base + 0.94, -0.86, 1.08, C.marble);
    return;
  }
  fbox(out, 'stone', A, -0.67, 0.67, base - 0.46, base + 0.7, -1.06, 1.04, C.trim);
  fbox(out, 'marble', A, -0.68, 0.68, base + 0.61, base + 0.79, -1.12, 1.14, C.marble);
  const stand = statue.pose === 'standing',
    sleep = statue.pose === 'sleeping';
  const Y = base + 0.79;
  const ellipsoid = (u, y, d, w, h, r, tint = C.marble) => {
    const n = level === 1 ? 4 : level === 2 ? 6 : 10;
    const forms = [
      [y - h, 0.001],
      [y - h * 0.53, 0.85],
      [y, 1],
      [y + h * 0.68, 0.74],
      [y + h, 0.001],
    ];
    const profile = level <= 2 ? forms.filter((_, i) => i % 2 === 0) : forms;
    const vertices = profile.map(([v, s]) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i * Math.PI * 2) / n;
        return A.P(u + w * s * Math.cos(a), Y + v, d + r * s * Math.sin(a));
      }),
    );
    for (let j = 1; j < vertices.length; j++)
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        quad4(
          out,
          'marble',
          vertices[j - 1][k],
          vertices[j - 1][i],
          vertices[j][i],
          vertices[j][k],
          tint,
        );
      }
  };
  ellipsoid(0, stand ? 0.62 : 0.36, -0.21, 0.333, stand ? 0.45 : 0.29, 0.77);
  ellipsoid(-0.012, stand ? 1.0 : sleep ? 0.43 : 0.66, 0.47, 0.373, stand ? 0.4 : 0.29, 0.387);
  ellipsoid(0.01, stand ? 1.22 : sleep ? 0.43 : 0.79, 0.67, 0.249, 0.226, 0.22);
  if (level >= 2) ellipsoid(0.023, stand ? 1.14 : sleep ? 0.355 : 0.71, 0.83, 0.214, 0.117, 0.145);
  if (level === 1) {
    return;
  }
  for (const s of [-1, 1]) {
    ellipsoid(s * 0.239, stand ? 0.22 : 0.104, 0.53, 0.11, 0.099, 0.39);
    ellipsoid(s * 0.19, stand ? 0.38 : 0.2, -0.61, 0.14, 0.18, 0.24);
    if (stand)
      beam(
        out,
        'marble',
        A.P(s * 0.21, Y + 0.68, 0.44),
        A.P(s * 0.25, Y + 0.204, 0.79),
        0.168,
        0.168,
        C.marble,
      );
  }
  if (stand) ellipsoid(0.26, 0.22, 0.86, 0.22, 0.22, 0.22);
  if (level === 3) {
    for (const s of [-1, 1]) {
      ellipsoid(s * 0.19, stand ? 1.38 : sleep ? 0.59 : 0.94, 0.565, 0.079, 0.078, 0.082);
      for (const d of [0.29, 0.44, 0.62])
        ellipsoid(s * 0.28, stand ? 0.99 : sleep ? 0.42 : 0.65, d, 0.095, 0.21, 0.111);
    }
    beam(
      out,
      'marble',
      A.P(-0.23, Y + 0.29, -0.92),
      A.P(-0.39, Y + 0.112, -0.48),
      0.094,
      0.086,
      C.marble,
    );
  }
}

function build(out, level) {
  const m = withFootprintCaps(out);
  for (const wing of site.wings) if (wing.name !== 'main') ordinaryWing(m, wing, level);
  mainShell(m, level);
  domes(m, level);
  iwan(m, level);
  northFront(m, level);
  terrace(m, site.upperTerrace, level);
  terrace(m, site.lowerTerrace, level);
  for (const s of site.stairs) stairs(m, s, level);
  retainingWalls(m, level);
  for (const s of site.statues) lion(m, s, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
