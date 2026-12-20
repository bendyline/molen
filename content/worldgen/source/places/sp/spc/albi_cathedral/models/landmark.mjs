import {
  extrude,
  facade,
  fan,
  fbox,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  darkBrick: { slot: 'trim', graph: 'brick_flemish', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.91 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.91 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.61 },
  recess: { slot: 'door', graph: 'stone_limestone_raw', roughness: 0.99 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
};

const { axis, front, gradeGrid, buttresses, towerTurrets, spireTurrets, annex } = controls;
const brick = rgb('be8b6f'),
  clay = rgb('a66e59'),
  cap = rgb('ad7f65'),
  stone = rgb('d5c5a7'),
  brown = rgb('59473d');
const glass = rgb('586574'),
  roof = rgb('756354');
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const F = (u, v, along = axis) => facade(XZ([u, v]), along);
const mix = (a, b, t) => a + (b - a) * t;
const tint = (color, scale) => color.map((c) => c * scale);
const tone = (x, y) =>
  0.55 * Math.sin(3.197 * x + 7.349 * y) + 0.45 * Math.cos(13.19 * x - 5.327 * y);
const tau = Math.PI * 2;

function grade(u, v) {
  const { center, values } = gradeGrid,
    x = u + center,
    z = v + center;
  const i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(values[j][i], values[j][i + 1], x - i),
    mix(values[j + 1][i], values[j + 1][i + 1], x - i),
    z - j,
  );
}

function stoneRing(out, slot, points, y0, y1, color, { top = false } = {}) {
  const ring = points.map(XZ);
  extrude(out, slot, ring, y0, y1, color, { top: false });
  if (top)
    fan(
      out,
      slot,
      outwardRing(ring).map(([x, z]) => [x, y1, z]),
      color,
    );
}

function cylinder(out, slot, u, v, rx, rz, rows, sides, color, seed) {
  const rings = rows.map(([height, radius], j) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (tau * i) / sides,
        r = radius * (1 + 0.009 * tone(i, seed));
      return W(u + rx * r * Math.sin(a), height, v + rz * r * Math.cos(a));
    }),
  );
  for (let i = 0; i + 1 < rings.length; i++) {
    const p = rings[i],
      q = rings[i + 1];
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      quad4(
        out,
        slot,
        p[j],
        p[k],
        q[k],
        q[j],
        tint(color, 0.977 + 0.05 * tone(j, seed) + 0.021 * tone(j, i)),
      );
    }
  }
  fan(out, slot, rings.at(-1), tint(color, 1.013));
}

const core = [
  [-39.45, -8.17],
  [40.44, -8.17],
  [50.66, -5.92],
  [55.89, 1.8],
  [56.02, 10.11],
  [50.61, 17.99],
  [40.47, 19.95],
  [-39.45, 20.0],
];
const eaves = [
  [-39.45, -9.92],
  [41.01, -9.94],
  [51.07, -6.73],
  [57.3, 0.98],
  [57.48, 11.18],
  [51.35, 18.89],
  [41.29, 21.98],
  [-39.45, 21.98],
];
const roofNoseCenter = [40.1, 43.96, 6.0];

function mainRoof(out, level) {
  const [ridgeU, ridgeY, ridgeV] = roofNoseCenter,
    a = W(-39.45, ridgeY, ridgeV),
    b = W(ridgeU, ridgeY, ridgeV);
  const p = (i) => W(eaves[i][0], 40.16, eaves[i][1]);
  quad4(out, 'roof', p(1), p(0), a, b, tint(roof, 0.97));
  quad4(out, 'roof', p(7), p(6), b, a, tint(roof, 1.07));
  for (let i = 1; i < 6; i++)
    tri(out, 'roof', p(i + 1), p(i), b, tint(roof, 1 + 0.075 * tone(i, 81)));
  tri(out, 'roof', p(0), p(7), a, roof);
  const rail = outwardRing(eaves.map(XZ));
  for (let i = 0; i < rail.length; i++) {
    const side = wallFace(rail[i], rail[(i + 1) % rail.length]);
    fbox(out, 'darkBrick', side, 0, side.length, 39.68, 40.92, -1, 0, tint(cap, 1.06));
    if (level < 2) continue;
    const n = Math.ceil(side.length / (level === 2 ? 4.6 : 2.3));
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * side.length) / n;
      fbox(
        out,
        'brick',
        side,
        u - 0.21,
        u + 0.22,
        40.56,
        41.59 + 0.1 * tone(i, j),
        -0.56,
        0.09,
        tint(brick, 1.055 + 0.08 * tone(j, i)),
      );
    }
  }
}

function naveWindows(out, level) {
  if (level === 0) return;
  const points = [-30.3, -23.07, -15.98, -8.9, -1.89, 5.38, 12.4, 19.25, 25.08, 31.86, 38.0];
  for (const side of [-1, 1]) {
    const face = F(
      0,
      side > 0 ? 20.0 : -8.17,
      axis.map((n) => n * side),
    );
    for (const [i, u] of points.entries()) {
      if (side < 0 && u >= 21.3 && u <= 41.6) continue;
      if (side > 0 && u < -2.3 && u > -7.7) continue;
      const width = 1.57 + 0.15 * tone(i, side),
        low = 18.8 + 0.36 * tone(i + 8, side),
        high = 15.4 + 0.49 * tone(i, 8);
      opening(out, face, u * side, low, width, high, {
        head: 'pointed',
        rise: 2.41,
        d: 0.046,
        glassSlot: 'window',
        glass: tint(glass, 0.87 + 0.11 * tone(i, side)),
        frameSlot: 'darkBrick',
        frame: tint(cap, 1.09),
        frameWidth: level === 3 ? 0.205 : 0,
        frameDepth: 0.12,
        mullions: level > 1 ? 1 : 0,
        sill: false,
      });
      if (level > 1)
        fbox(
          out,
          'darkBrick',
          face,
          u * side - width * 0.57,
          u * side + width * 0.57,
          low - 0.22,
          low - 0.033,
          0,
          0.24,
          tint(cap, 1.08),
        );
      if (level > 1 && i % 2 === 1)
        fbox(
          out,
          'recess',
          face,
          u * side - 0.21,
          u * side + 0.21,
          6.58,
          10.72,
          0.026,
          0.053,
          brown,
        );
    }
  }
  const path = outwardRing(core.slice(1, 7).map(XZ));
  for (let j = 0; j + 1 < path.length; j++) {
    const face = wallFace(path[j], path[j + 1]);
    opening(out, face, face.length * 0.51, 19.42, 2.2, 15.0, {
      head: 'pointed',
      rise: 3.0,
      d: 0.074,
      glassSlot: 'window',
      glass: tint(glass, 0.94),
      frameSlot: 'darkBrick',
      frame: cap,
      frameWidth: level === 3 ? 0.28 : 0,
      frameDepth: 0.18,
      mullions: level > 1 ? 1 : 0,
      transoms: level > 2 ? 1 : 0,
      sill: false,
    });
  }
}

function brickButtresses(out, level) {
  const sides = [4, 6, 10, 18][level];
  for (const [i, p] of buttresses.entries()) {
    const {
      centroid: [u, v],
      radius: [rx, rz],
    } = p;
    const rain = grade(u, v),
      c = tint(brick, 0.974 + 0.063 * tone(i, 0.9));
    const rows =
      level === 0
        ? [
            [rain - 0.2, 1.01],
            [41.8, 0.87],
          ]
        : level === 1
          ? [
              [rain - 0.22, 1.06],
              [21, 0.95],
              [41.89, 0.88],
            ]
          : level === 2
            ? [
                [rain - 0.22, 1.06],
                [5.3, 1.02],
                [21.1, 0.95],
                [40.66, 0.863],
                [41.89, 0.94],
              ]
            : [
                [rain - 0.24, 1.08],
                [4.88, 1.07],
                [5.33, 1.01],
                [18.71, 1.0],
                [19.31, 0.935],
                [29.49, 0.93],
                [30.12, 0.875],
                [40.7, 0.846],
                [40.89, 0.984],
                [41.81, 0.986],
                [42.08, 0.9],
              ];
    cylinder(out, 'brick', u, v, rx, rz, rows, sides, c, i);
    if (level > 1 && i % 3 === 1) {
      const axis0 = v > 5.9 ? axis : axis.map((n) => -n);
      const spec = F(u, v + (v > 5.9 ? rz : -rz), axis0);
      const loc = 35.25 - 0.31 * tone(i, 3.41);
      fbox(out, 'stone', spec, -0.15, 0.15, loc - 0.16, loc + 0.18, -0.21, 0.55, tint(stone, 0.94));
    }
  }
}

function archBand(out, F, u, y0, spring, width, rise, level, outlineOnly = false) {
  const n = [3, 5, 7, 11][level],
    r = width * 0.5;
  const inner = pointedArch(r, rise, n);
  const outer = pointedArch(r + 0.37, rise + 0.41, n);
  for (let j = 0; j + 1 < inner.length; j++) {
    const [a, b] = inner[j],
      [c, d] = inner[j + 1],
      [aa, bb] = outer[j],
      [cc, dd] = outer[j + 1];
    quad4(
      out,
      'stone',
      F.P(u + a, spring + b, 0.37),
      F.P(u + c, spring + d, 0.37),
      F.P(u + cc, spring + dd, 0.39),
      F.P(u + aa, spring + bb, 0.39),
      tint(stone, 0.94 + 0.1 * tone(j, spring)),
    );
    if (level > 1)
      quad4(
        out,
        'stone',
        F.P(u + c, spring + d, 0.37),
        F.P(u + a, spring + b, 0.37),
        F.P(u + a, spring + b, -0.08),
        F.P(u + c, spring + d, -0.08),
        tint(stone, 0.88),
      );
  }
  if (!outlineOnly) {
    for (const x of [-r, r])
      fbox(out, 'stone', F, u + x - 0.12, u + x + 0.12, y0, spring, 0.1, 0.37, tint(stone, 0.99));
  }
}

function bellTower(out, level) {
  const shape = [
    [-54.88, -1.0],
    [-40.24, -0.87],
    [-40.22, 13.26],
    [-54.84, 13.22],
  ];
  const big = [
    [-54, -0.18],
    [-41.1, -0.19],
    [-41.09, 12.5],
    [-53.99, 12.29],
  ];
  const mid = [
    [-53.38, 0.39],
    [-41.77, 0.33],
    [-41.72, 11.61],
    [-53.27, 11.62],
  ];
  const top = [
    [-49.48, 1.32],
    [-45.4, 1.32],
    [-42.59, 4.33],
    [-42.79, 7.99],
    [-45.39, 10.78],
    [-49.48, 10.78],
    [-52.27, 7.99],
    [-52.28, 4.12],
  ];
  stoneRing(out, 'brick', shape, -4.55, 41.15, tint(brick, 1.03));
  stoneRing(out, 'brick', big, 40.78, 50.26, brick);
  stoneRing(out, 'brick', mid, 49.97, 65.97, tint(brick, 0.98));
  stoneRing(out, 'brick', top, 65.81, 76.77, tint(brick, 1.02), { top: true });
  for (const [ring, y, width] of [
    [shape, 18.63, 0.33],
    [shape, 29.44, 0.32],
    [shape, 39.89, 0.79],
    [big, 49.75, 0.61],
    [mid, 57.88, 0.57],
    [mid, 65.43, 0.53],
    [top, 76.21, 0.54],
  ]) {
    if (level === 0 && y < 36) continue;
    const outer = outwardRing(ring.map(XZ));
    for (let i = 0; i < outer.length; i++) {
      const face = wallFace(outer[i], outer[(i + 1) % outer.length]);
      if (level < 2)
        quad4(
          out,
          'stone',
          face.P(0, y, 0.16),
          face.P(face.length, y, 0.16),
          face.P(face.length, y + width, 0.16),
          face.P(0, y + width, 0.16),
          tint(stone, 0.92),
        );
      else
        fbox(
          out,
          'stone',
          face,
          -0.18,
          face.length + 0.18,
          y,
          y + width,
          -0.32,
          0.27,
          tint(stone, 0.84 + 0.08 * tone(i, y)),
        );
    }
  }
  for (const [i, t] of towerTurrets.entries()) {
    const {
      centroid: [u, v],
      radius: [rx, rz],
    } = t;
    const ground = grade(u, v);
    const row =
      level < 2
        ? [
            [ground - 0.36, 1.03],
            [41, 0.86],
          ]
        : level === 2
          ? [
              [ground - 0.36, 1.03],
              [12.22, 1.02],
              [25.87, 0.858],
              [40.31, 0.755],
              [41.25, 0.91],
            ]
          : [
              [ground - 0.36, 1.03],
              [12.22, 1.02],
              [12.49, 0.96],
              [25.21, 0.956],
              [25.87, 0.858],
              [31.45, 0.858],
              [32.12, 0.756],
              [40.31, 0.755],
              [40.91, 0.93],
              [41.25, 0.91],
            ];
    cylinder(
      out,
      'brick',
      u,
      v,
      rx,
      rz,
      row,
      [5, 8, 13, 16][level],
      tint(brick, 0.97 + 0.07 * tone(i, 7)),
      i + 80,
    );
  }
  for (const [i, [u, v]] of [
    [-41.72, 0.68],
    [-41.7, 11.4],
  ].entries()) {
    cylinder(
      out,
      'brick',
      u,
      v,
      1.15,
      1.26,
      level === 0
        ? [
            [41.0, 1.12],
            [77.09, 1.02],
          ]
        : [
            [41.0, 1.12],
            [57.85, 1],
            [58.17, 1.09],
            [66.02, 0.92],
            [76.26, 0.92],
            [77.09, 1.02],
          ],
      level === 0 ? 5 : level === 1 ? 8 : 12,
      tint(brick, 0.99 + 0.025 * i),
      i + 251,
    );
  }
  for (const v of [1.74, 10.4]) {
    fbox(out, 'brick', F(-44.2, v), -1.38, 2.48, 65.85, 76.81, -0.63, 0.6, tint(brick, 0.98));
  }
  if (level === 0) return;
  const west = F(-54.84, 6.1, front),
    westUpper = F(-53.3, 6.1, front),
    westMid = F(-53.99, 6.14, front);
  for (const [start, central] of [
    [14.5, 25.8],
    [26.6, 37.65],
  ]) {
    opening(out, west, 0, start, 6.55, central - start, {
      head: 'round',
      d: 0.037,
      glassSlot: 'darkBrick',
      glass: tint(brick, 0.83),
      frameSlot: 'darkBrick',
      frame: tint(cap, 0.91),
      frameWidth: level >= 2 ? 0.37 : 0,
      frameDepth: 0.21,
      sill: false,
    });
    fbox(
      out,
      'recess',
      west,
      -0.16,
      0.16,
      start + 2.38,
      start + 5.41,
      0.051,
      0.078,
      tint(brown, 0.85),
    );
    if (level > 1) {
      const south = F(-47.63, 13.265);
      opening(out, south, 0, start, 6.44, central - start, {
        head: 'round',
        d: 0.037,
        glassSlot: 'darkBrick',
        glass: tint(brick, 0.88),
        frameSlot: 'darkBrick',
        frame: tint(cap, 0.92),
        frameWidth: level === 3 ? 0.31 : 0,
        frameDepth: 0.2,
        sill: false,
      });
      fbox(
        out,
        'recess',
        south,
        -0.13,
        0.13,
        start + 2.56,
        start + 5.17,
        0.052,
        0.082,
        tint(brown, 0.86),
      );
    }
  }
  const tiers = [
    { from: 43.3, to: 48.4, face: westMid },
    { from: 51.18, to: 56.64, face: westUpper },
    { from: 59.1, to: 65.36, face: westUpper },
  ];
  for (const [i, { from, to, face }] of tiers.entries()) {
    for (const u of [-0.64, 0.64]) {
      opening(out, face, u, from, 0.98, to - from, {
        head: 'pointed',
        rise: 0.67,
        d: 0.15,
        glassSlot: 'recess',
        glass: tint(brown, 0.62),
        frameSlot: 'stone',
        frame: tint(stone, 0.96),
        frameWidth: level === 3 ? 0.105 : 0,
        frameDepth: 0.11,
        sill: false,
      });
      for (let r = 0; r < (level > 1 ? 7 : 4); r++) {
        const y = from + 0.2 + 0.66 * r;
        if (level < 3)
          quad4(
            out,
            'darkBrick',
            face.P(u - 0.44, y, 0.22),
            face.P(u + 0.44, y, 0.22),
            face.P(u + 0.44, y + 0.16, 0.22),
            face.P(u - 0.44, y + 0.16, 0.22),
            tint(cap, 0.96),
          );
        else
          fbox(
            out,
            'darkBrick',
            face,
            u - 0.44,
            u + 0.44,
            y,
            y + 0.16,
            0.14,
            0.27,
            tint(cap, 0.96),
          );
      }
    }
  }
  if (level > 1) {
    for (const s of [-1, 1]) {
      const normalSide = F(
          -47.57,
          s > 0 ? 12.44 : -0.185,
          axis.map((n) => s * n),
        ),
        high = F(
          -47.55,
          s > 0 ? 11.63 : 0.33,
          axis.map((n) => s * n),
        );
      for (const u of [-0.65, 0.65]) {
        opening(out, normalSide, u, 43.23, 1.01, 5.15, {
          head: 'pointed',
          rise: 0.63,
          d: 0.072,
          glassSlot: 'recess',
          glass: tint(brown, 0.69),
          frameSlot: 'stone',
          frame: tint(stone, 0.98),
          frameWidth: level === 3 ? 0.096 : 0,
          frameDepth: 0.11,
          sill: false,
        });
        opening(out, high, u, 59.44, 0.92, 5.02, {
          head: 'pointed',
          rise: 0.69,
          d: 0.071,
          glassSlot: 'recess',
          glass: tint(brown, 0.61),
          frameSlot: 'stone',
          frame: stone,
          frameWidth: level === 3 ? 0.095 : 0,
          frameDepth: 0.11,
          sill: false,
        });
        for (const [f, y] of [
          [normalSide, 43.23],
          [high, 59.44],
        ])
          for (let i = 0; i < 6; i++) {
            const b = y + 0.39 + 0.68 * i;
            quad4(
              out,
              'darkBrick',
              f.P(u - 0.42, b, 0.144),
              f.P(u + 0.42, b, 0.144),
              f.P(u + 0.42, b + 0.16, 0.144),
              f.P(u - 0.42, b + 0.16, 0.144),
              tint(cap, 0.9),
            );
          }
      }
    }
  }
  const oct = outwardRing(top.map(XZ));
  for (let i = 0; i < oct.length; i++) {
    const a = oct[i],
      b = oct[(i + 1) % oct.length],
      face = wallFace(a, b),
      width = Math.min(face.length * 0.33, 1.16);
    for (const frac of [0.31, 0.69]) {
      const u = face.length * frac;
      opening(out, face, u, 67.81, width, 7.09, {
        head: 'pointed',
        rise: 0.82,
        d: 0.042,
        glassSlot: 'recess',
        glass: tint(brown, 0.6),
        frameSlot: 'stone',
        frame: tint(stone, 0.97),
        frameWidth: level === 3 ? 0.11 : 0,
        frameDepth: 0.11,
        sill: false,
      });
      for (let j = 0; j < (level > 1 ? 6 : 3); j++) {
        const y = 68.2 + j * 0.88,
          h = y + 0.17,
          lo = u - width * 0.47,
          hi = u + width * 0.47;
        if (level < 3)
          quad4(
            out,
            'darkBrick',
            face.P(lo, y, 0.17),
            face.P(hi, y, 0.17),
            face.P(hi, h, 0.17),
            face.P(lo, h, 0.17),
            tint(cap, 0.88),
          );
        else fbox(out, 'darkBrick', face, lo, hi, y, h, 0.037, 0.2, tint(cap, 0.88));
      }
    }
    if (level > 1) {
      fbox(out, 'stone', face, -0.17, 0.23, 66.55, 76.78, -0.13, 0.22, tint(stone, 0.84));
      for (let q = 0; q < 3; q++) {
        const t = (q + 0.5) / 3;
        fbox(
          out,
          'stone',
          face,
          face.length * t - 0.15,
          face.length * t + 0.15,
          76.7,
          77.14,
          -0.19,
          0.17,
          tint(stone, 0.96),
        );
      }
    }
    const u = top[i][0],
      v = top[i][1];
    cylinder(
      out,
      'stone',
      u,
      v,
      0.22,
      0.22,
      [
        [76.61, 1],
        [77.52, 0.81],
        [78, 0.17],
      ],
      level > 1 ? 6 : 4,
      tint(stone, 1.1),
      i + 101,
    );
  }
  if (level === 3) {
    for (let i = 0; i < 9; i++) {
      const u = -5.88 + i * 1.47;
      archBand(out, westMid, u, 48.19, 48.67, 1.1, 0.71, level, true);
    }
  }
}

function spires(out, level) {
  const sides = level === 0 ? 4 : level === 1 ? 7 : 11;
  for (const [
    i,
    {
      centroid: [u, v],
      base,
      spring,
      tip,
      radius,
    },
  ] of spireTurrets.entries()) {
    cylinder(
      out,
      'brick',
      u,
      v,
      radius,
      radius,
      [
        [base, 1.01],
        [spring - 0.4, 0.93],
        [spring, 0.99],
      ],
      sides,
      tint(brick, 0.98 + 0.05 * tone(i, 4)),
      70 + i,
    );
    cylinder(
      out,
      'roof',
      u,
      v,
      radius,
      radius,
      [
        [spring, 1.07],
        [spring + 0.63, 0.81],
        [tip - 0.25, 0.11],
        [tip, 0.026],
      ],
      sides,
      tint(roof, 0.96 + 0.13 * tone(i, 5)),
      75 + i,
    );
    if (level === 0) continue;
    for (const side of [-1, 1]) {
      const face = F(
        u,
        v + side * (radius + 0.027),
        axis.map((n) => n * side),
      );
      opening(out, face, 0, spring - 4.11, 0.82, 2.98, {
        head: 'pointed',
        rise: 0.54,
        d: 0.03,
        glassSlot: 'recess',
        glass: brown,
        frameSlot: 'darkBrick',
        frame: cap,
        frameWidth: level === 3 ? 0.09 : 0,
        frameDepth: 0.076,
        sill: false,
      });
    }
  }
}

function stairRun(out, from, to, v0, v1, low, high, steps) {
  for (let i = 0; i < steps; i++) {
    const a = mix(from, to, i / steps),
      b = mix(from, to, (i + 1) / steps),
      y = mix(low, high, (i + 1) / steps);
    const face = F(a, v1);
    fbox(
      out,
      'paving',
      face,
      0,
      b - a,
      Math.min(low, grade((a + b) * 0.5, (v0 + v1) * 0.5)) - 0.2,
      y,
      v0 - v1,
      0,
      tint(stone, 0.83 + 0.065 * tone(i, 6)),
    );
  }
}

function vaultRib(out, a, b, height, level) {
  const [u, v] = a,
    [c, d] = b,
    length = Math.hypot(c - u, d - v);
  const face = facade(XZ(a), [
    (c - u) * axis[0] + (d - v) * front[0],
    (c - u) * axis[1] + (d - v) * front[1],
  ]);
  const n = level === 2 ? 7 : 12;
  const rib = (t) => [length * t, 11.28 + height * Math.sin(t * Math.PI * 0.5)];
  for (let i = 0; i < n; i++) {
    const [x, y] = rib(i / n),
      [nextX, nextY] = rib((i + 1) / n);
    quad4(
      out,
      'stone',
      face.P(x, y, -0.083),
      face.P(nextX, nextY, -0.083),
      face.P(nextX, nextY, 0.083),
      face.P(x, y, 0.083),
      tint(stone, 1.01 + 0.05 * tone(i, height)),
    );
    quad4(
      out,
      'stone',
      face.P(x, y, 0.083),
      face.P(nextX, nextY, 0.083),
      face.P(nextX, nextY + 0.17, 0.083),
      face.P(x, y + 0.17, 0.083),
      tint(stone, 0.91),
    );
    quad4(
      out,
      'stone',
      face.P(nextX, nextY, -0.083),
      face.P(x, y, -0.083),
      face.P(x, y + 0.17, -0.083),
      face.P(nextX, nextY + 0.17, -0.083),
      tint(stone, 0.94),
    );
  }
}

function porch(out, level) {
  const p0 = -8.07,
    p1 = -1.11,
    near = 30.36,
    far = 21.86,
    floor = 3.75;
  const outer = F((p0 + p1) * 0.5, near),
    back = F((p0 + p1) * 0.5, far);
  const steps = [1, 2, 9, 17][level];
  stairRun(out, -14.4, -8.18, 22.42, 30.28, 0.88, floor, steps);
  stairRun(out, 5.57, 18.09, 22.37, 28.86, floor, 3.08, steps);
  stairRun(out, 18.09, 25.59, 22.32, 28.77, 3.08, 1.95, steps);
  fbox(
    out,
    'paving',
    outer,
    -3.62,
    10.34,
    Math.min(0, grade(-6, 29)) - 0.19,
    floor,
    far - near,
    0.09,
    tint(stone, 0.84),
  );
  const col = [p0, p1];
  for (const [i, u] of col.entries())
    for (const [j, v] of [near - 0.21, far + 0.12].entries()) {
      cylinder(
        out,
        'stone',
        u,
        v,
        0.36,
        0.37,
        level === 0
          ? [
              [floor - 0.03, 1.21],
              [12.12, 1.19],
            ]
          : [
              [floor - 0.03, 1.21],
              [floor + 0.31, 1.2],
              [floor + 0.42, 0.88],
              [11.77, 0.82],
              [12.12, 1.19],
            ],
        level === 0 ? 4 : level === 1 ? 6 : 10,
        tint(stone, 0.98 + 0.07 * tone(i, j)),
        i + j * 3,
      );
      if (level > 1) {
        for (const s of [-1, 1])
          cylinder(
            out,
            'stone',
            u + s * 0.27,
            v - 0.22,
            0.08,
            0.09,
            [
              [floor + 0.23, 1.31],
              [11.53, 0.91],
              [11.82, 1.18],
            ],
            6,
            tint(stone, 1.05),
            i + level,
          );
      }
    }
  archBand(out, outer, 0, floor, 11.37, 6.56, 3.12, level);
  if (level > 0) archBand(out, back, 0, floor, 11.24, 6.56, 3.11, level);
  for (const s of [-1, 1]) {
    const originX = s > 0 ? p1 : p0,
      centerV = (far + near) * 0.5;
    const side = F(
      originX,
      centerV,
      front.map((n) => -s * n),
    );
    if (level > 0) archBand(out, side, 0, floor, 11.13, 8.11, 3.21, level);
    fbox(out, 'stone', side, -4.28, 4.28, 14.57, 15.28, -0.28, 0.22, tint(stone, 1.04));
  }
  fbox(
    out,
    'stone',
    outer,
    -3.96,
    4.02,
    14.53,
    15.36,
    far - near - 0.17,
    0.22,
    tint(stone, 1.015),
    { bottom: true },
  );
  fbox(out, 'stone', outer, -4.1, 4.13, 15.35, 15.65, far - near - 0.29, 0.39, tint(stone, 1.05));
  if (level > 1) {
    const hub = [(p0 + p1) * 0.5, (far + near) * 0.5];
    for (const u of col)
      for (const v of [near - 0.21, far + 0.12]) vaultRib(out, [u, v], hub, 3.28, level);
    cylinder(
      out,
      'stone',
      hub[0],
      hub[1],
      0.31,
      0.3,
      [
        [14.22, 0.36],
        [14.42, 1],
        [14.59, 0.85],
      ],
      7,
      tint(stone, 1.06),
      25,
    );
    for (const side of [-1, 1]) {
      const h = side * (3.95 - 0.23);
      fbox(out, 'stone', outer, h - 0.074, h + 0.074, 11.72, 15.6, -0.03, 0.52, tint(stone, 1.03));
      for (let i = 0; i < 6; i++) {
        const y = 13.22 + i * 0.32;
        fbox(out, 'stone', outer, h - 0.13, h + 0.13, y, y + 0.11, 0.305, 0.508, tint(stone, 0.96));
      }
    }
  }
  if (level > 0) {
    for (const [i, [u, v]] of [
      [p0 - 0.17, near + 0.12],
      [p1 + 0.16, near + 0.1],
      [p0 - 0.17, far - 0.07],
      [p1 + 0.16, far - 0.05],
    ].entries()) {
      cylinder(
        out,
        'stone',
        u,
        v,
        0.43,
        0.42,
        [
          [15.63, 1],
          [16.16, 0.9],
          [16.88, 0.74],
          [17.41, 0.46],
          [18.05, 0.05],
        ],
        level > 1 ? 7 : 5,
        tint(stone, 1.01),
        i + 51,
      );
      if (level > 1) {
        for (let j = 0; j < 3; j++) {
          const h = 16.48 + j * 0.42;
          cylinder(
            out,
            'stone',
            u,
            v,
            0.41 - j * 0.07,
            0.39 - j * 0.06,
            [
              [h, 1],
              [h + 0.18, 0.7],
            ],
            5,
            tint(stone, 1.09),
            i + j,
          );
        }
      }
    }
    for (let i = 0; i < 8; i++) {
      const u = -3.46 + 0.985 * i;
      fbox(
        out,
        'stone',
        outer,
        u - 0.18,
        u + 0.18,
        15.62,
        16.2,
        0,
        0.24,
        tint(stone, 0.99 + 0.08 * tone(i, 2)),
      );
      if (level > 1) archBand(out, outer, u, 15.62, 15.68, 0.55, 0.4, 1, true);
    }
    const door = F(-4.65, 20.055);
    opening(out, door, 0, floor, 3.9, 8.17, {
      head: 'pointed',
      rise: 2.11,
      d: 0.11,
      glassSlot: 'recess',
      glass: tint(brown, 0.58),
      frameSlot: 'stone',
      frame: stone,
      frameWidth: 0.34,
      frameDepth: 0.28,
      mullions: level > 1 ? 1 : 0,
      transoms: level === 3 ? 2 : 0,
    });
  }
  const entrance = F(
    27.82,
    28.77,
    front.map((n) => -n),
  );
  cylinder(
    out,
    'brick',
    27.87,
    29.75,
    2.39,
    2.37,
    [
      [grade(27.87, 29.75) - 0.18, 1],
      [9.6, 0.97],
      [10.1, 1.04],
    ],
    level === 0 ? 6 : level === 1 ? 9 : 16,
    brick,
    28,
  );
  archBand(out, entrance, -1.82, 2.18, 5.65, 3.12, 2.09, level);
  fbox(out, 'stone', entrance, -3.71, 0.2, 7.69, 9.61, -0.4, 0.31, tint(stone, 0.96));
  if (level > 1) {
    const opening = pointedArch(1.56, 2.09, 8);
    for (let i = 0; i + 1 < opening.length; i++) {
      const [x, y] = opening[i],
        [b, h] = opening[i + 1];
      quad4(
        out,
        'stone',
        entrance.P(x - 1.82, y + 5.65, 0.12),
        entrance.P(b - 1.82, h + 5.65, 0.12),
        entrance.P(b - 1.82, 7.98, 0.12),
        entrance.P(x - 1.82, 7.98, 0.12),
        tint(stone, 0.96 + 0.07 * tone(i, 21)),
      );
    }
    for (let i = 0; i < 5; i++) {
      const u = -3.48 + i * 0.83;
      fbox(out, 'stone', entrance, u, u + 0.44, 9.57, 10.34, -0.38, 0.35, tint(stone, 1.03));
    }
  }
  if (level > 0) {
    for (let i = 0; i < 7; i++) {
      const a = (i * tau) / 7,
        u = 27.87 + 2.05 * Math.sin(a),
        v = 29.75 + 2.05 * Math.cos(a);
      cylinder(
        out,
        'brick',
        u,
        v,
        0.3,
        0.36,
        [
          [10.05, 1.2],
          [11.21, 0.9],
        ],
        4,
        tint(brick, 1.02),
        i,
      );
    }
  }
}

function northRange(out, level) {
  const lower = Math.min(...annex.map((p) => grade(...p))) - 0.24;
  stoneRing(out, 'brick', annex, lower, 24.07, tint(brick, 0.998));
  const ridge = W(31.7, 27.18, -20.44);
  const ring = outwardRing(annex.map(XZ));
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    tri(
      out,
      'roof',
      [a[0], 24.07, a[1]],
      [b[0], 24.07, b[1]],
      ridge,
      tint(roof, 0.98 + 0.065 * tone(i, 9)),
    );
    if (level === 0) continue;
    const face = wallFace(a, b);
    if (face.length < 10) continue;
    const bays = Math.max(2, Math.round(face.length / 5.1));
    for (let k = 0; k < bays; k++)
      for (const y of [6.3, 14.13]) {
        const u = ((k + 0.5) / bays) * face.length;
        opening(out, face, u, y, 1.4, 4.29, {
          head: 'pointed',
          rise: 1.03,
          d: 0.053,
          glassSlot: 'recess',
          glass: tint(brown, 0.73),
          frameSlot: 'darkBrick',
          frame: cap,
          frameWidth: level === 3 ? 0.16 : 0,
          frameDepth: 0.11,
          sill: false,
        });
      }
  }
}

function build(out, level) {
  stoneRing(out, 'brick', core, -3.6, 40.05, brick);
  stoneRing(out, 'darkBrick', core, -3.55, 4.45, tint(clay, 1.01));
  mainRoof(out, level);
  brickButtresses(out, level);
  naveWindows(out, level);
  bellTower(out, level);
  spires(out, level);
  northRange(out, level);
  porch(out, level);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
