import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  ring,
  shell,
  surface,
  trimBlock,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: surface('wall', 'brick', 0.96),
  stone: surface('trim', 'stone_limestone_weathered', 0.91),
  footing: surface('foundation', 'stone_sandstone_raw', 0.97),
  tile: surface('roof', 'tile_flat', 0.91),
  sheet: surface('roof', 'metal_standing_seam', 0.83, 0.18),
  glazing: surface('window', 'window_grid', 0.53),
  wood: surface('door', 'wood_vertical', 0.78),
  metal: surface('trim', 'metal_painted', 0.77, 0.1),
};
const C = palette({
  brick: '985d50',
  brickSun: 'a06653',
  brickAge: '8b554c',
  brickWine: '855249',
  brickLight: 'a46a56',
  stone: 'ddd3bd',
  stoneShadow: 'b6ad9b',
  base: '979180',
  tile: 'b67459',
  tileShade: 'aa6550',
  darkRoof: '5a625f',
  stoneClock: 'f5efe0',
  hand: '424b4a',
  gate: '534b43',
  blue: '657783',
  glass: '4e5b65',
  glassShadow: '444d53',
  amber: '887162',
  steel: '535c59',
  oxide: '676d65',
  mortar: 'bb9983',
});
const {
  outline: o,
  partOutline: tower,
  corners: [tx, tz],
  eave,
  ridge,
  baseElevation,
  portals,
  mappedSouthEntrance,
  towerHeight,
} = site;
const sg = areaSign(o),
  bodyWall = (a, b) => edge(a, b, sg);
const midpoint = (a, b) => a.map((n, i) => (n + b[i]) / 2);
const v3mix = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const wallU = (w, point) => {
  const a = w.p(0, 0),
    b = w.p(w.length, 0);
  return ((point[0] - a[0]) * (b[0] - a[0]) + (point[1] - a[2]) * (b[2] - a[2])) / w.length;
};
const soffit = -0.018;

function pointed(
  out,
  w,
  x,
  y,
  width,
  spring,
  rise,
  lod,
  body = 'glazing',
  tint = C.glass,
  trim = C.stone,
  depth = 0.021,
) {
  const n = [2, 3, 5, 7][lod],
    r = width / 2,
    k = body === 'wood' ? 0.19 : lod < 2 ? 0.118 : 0.108;
  if (lod === 0) {
    const shape = (d, h) => [
      w.p(x - d, y, h),
      w.p(x + d, y, h),
      w.p(x + d, spring, h),
      w.p(x, spring + rise + (d - r), h),
      w.p(x - d, spring, h),
    ];
    face(out, 'stone', shape(r + k, depth), w.normal, trim);
    face(out, body, shape(r, depth + 0.026), w.normal, tint);
    return;
  }
  panel(out, body, w, x - r, x + r, y, spring, depth, tint);
  const curve = (side, i, pad = 0) => {
    const t = i / n;
    return [x + side * (r + pad) * (1 - t * t), spring + (rise + pad * 1.23) * t];
  };
  const profile = [
    ...Array.from({ length: n + 1 }, (_, i) => curve(1, i)),
    ...Array.from({ length: n }, (_, i) => curve(-1, n - 1 - i)),
  ];
  face(
    out,
    body,
    profile.map(([u, h]) => w.p(u, h, depth)),
    w.normal,
    tint,
  );
  const surround = (a, b) => panel(out, 'stone', w, a, b, y, spring, depth + 0.036, trim);
  surround(x - r - k, x - r);
  surround(x + r, x + r + k);
  for (const side of [-1, 1])
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [
        curve(side, i),
        curve(side, i + 1),
        curve(side, i + 1, k),
        curve(side, i, k),
      ];
      face(
        out,
        'stone',
        [a, b, c, d].map(([u, h]) => w.p(u, h, depth + 0.039)),
        w.normal,
        trim,
      );
    }
  if (lod >= 1 && body === 'glazing') {
    panel(
      out,
      'stone',
      w,
      x - 0.033,
      x + 0.033,
      y + 0.02,
      spring + rise * 0.74,
      depth + 0.043,
      C.stone,
    );
    if (lod >= 2 && width > 0.74)
      panel(
        out,
        'stone',
        w,
        x - r + 0.053,
        x + r - 0.053,
        mix(y, spring, 0.61),
        mix(y, spring, 0.61) + 0.05,
        depth + 0.043,
        C.stoneShadow,
      );
  }
}

function disc(out, w, x, y, r, lod, tint, slot = 'stone', depth = 0.075) {
  const n = [8, 12, 18, 24][lod];
  const shape = Array.from({ length: n }, (_, i) => {
    const a = (i * Math.PI * 2) / n;
    return w.p(x + r * Math.cos(a), y + r * Math.sin(a), depth);
  });
  face(out, slot, shape, w.normal, tint);
}
function rose(out, w, x, y, r, lod) {
  disc(out, w, x, y, r, lod, C.stone);
  disc(out, w, x, y, r * 0.81, lod, C.glassShadow, 'glazing', 0.088);
  if (lod === 0) return;
  const n = lod === 1 ? 5 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    beam(
      out,
      'stone',
      w.p(x, y, 0.122),
      w.p(x + r * 0.79 * Math.cos(a), y + r * 0.79 * Math.sin(a), 0.122),
      0.06,
      0.046,
      C.stone,
    );
  }
  disc(out, w, x, y, r * 0.21, lod, C.stoneShadow, 'stone', 0.139);
}

function wallMass(out, ringOutline, bottom, top, tint) {
  shell(out, ringOutline, () => bottom, top, { wall: 'brick', roof: 'brick', color: tint });
}
function hip(out, outline, atEave, ridgeWest, ridgeEast, tint) {
  for (let i = 0; i < outline.length; i++) {
    const a = at(outline[i], atEave),
      b = at(outline[(i + 1) % outline.length], atEave);
    const isLong = i === 0 || i === outline.length - 2;
    const pts = isLong
      ? i === 0
        ? [a, b, ridgeEast, ridgeWest]
        : [a, b, ridgeWest, ridgeEast]
      : [a, b, i === outline.length - 1 ? ridgeWest : ridgeEast];
    face(out, 'tile', pts, up, i % 2 ? tint : C.tileShade);
  }
}
function sill(out, w, x, y, width, lod) {
  if (lod > 0)
    trimBlock(
      out,
      'stone',
      w,
      x - width / 2,
      x + width / 2,
      y - 0.13,
      y - 0.03,
      0.013,
      0.154,
      C.stoneShadow,
    );
}
function brickField(out, w, y0, y1, index, lod) {
  if (lod < 2) return;
  const m = lod === 2 ? 0.51 : 0.257,
    stride = lod === 2 ? 0.78 : 0.49;
  const tints = [
    C.brick,
    C.brickAge,
    C.brick,
    C.brickWine,
    C.brickSun,
    C.brickLight,
    C.brickAge,
    C.brick,
  ];
  for (let row = 0, y = y0; y < y1 - 0.035; row++, y += m) {
    for (
      let col = 0, a = 0.026 + ((row % 2) * stride) / 2;
      a < w.length - 0.07;
      col++, a += stride
    ) {
      const k =
        (Math.imul(row + 2, 0x85ebca6b) ^
          Math.imul(col + 3, 0x9e3779b1) ^
          Math.imul(index + 6, 0xc2b2ae35)) >>>
        13;
      panel(
        out,
        'brick',
        w,
        a,
        Math.min(w.length - 0.019, a + stride - 0.023),
        y + 0.008,
        Math.min(y1, y + m - 0.02),
        0.009 + (k % 3) * 0.002,
        tints[k % tints.length],
      );
    }
  }
}

function porch(out, w, cx, y, width, height, lod) {
  const a = cx - width / 2,
    b = cx + width / 2,
    z = 0.47;
  const spring = y + height * 0.55,
    top = y + height;
  if (lod >= 1) {
    trimBlock(out, 'stone', w, a - 0.29, a - 0.102, y - 0.12, top + 0.48, soffit, z, C.stone);
    trimBlock(out, 'stone', w, b + 0.102, b + 0.29, y - 0.12, top + 0.48, soffit, z, C.stone);
    const [p, q, r] = [
      w.p(a - 0.28, top - 0.04, z - 0.11),
      w.p(cx, top + 1.66, z + 0.08),
      w.p(b + 0.28, top - 0.04, z - 0.11),
    ];
    face(out, 'brick', [p, q, r], w.normal, C.brickSun);
    beam(out, 'stone', p, q, 0.126, 0.158, C.stone);
    beam(out, 'stone', q, r, 0.126, 0.158, C.stone);
  }
  pointed(out, w, cx, y, width * 0.76, spring, height * 0.37, lod, 'wood', C.gate, C.stone, 0.105);
  if (lod >= 2) {
    for (const t of [-0.29, -0.14, 0, 0.14, 0.29]) {
      panel(
        out,
        'metal',
        w,
        cx + width * t - 0.017,
        cx + width * t + 0.017,
        y + 0.08,
        spring + height * 0.09,
        0.155,
        C.steel,
      );
    }
  }
}

function nave(out, lod) {
  const ne = [16.77, o[0][1]],
    se = [16.25, o[24][1]];
  const outline = [o[0], ne, o[8], o[9], o[10], o[13], o[14], o[15], se, o[24]];
  wallMass(out, outline, baseElevation, eave, C.brick);
  hip(out, outline, eave, [-14.43, ridge, -0.83], [18.42, ridge, -0.62], C.tile);
  for (const [j, [a, b]] of [
    [o[0], o[1]],
    [o[22], o[24]],
  ].entries()) {
    const w = bodyWall(a, b),
      nw = j === 0;
    const entryCenters = nw
      ? [0.14, 0.54, 0.87].map((t) => t * w.length)
      : [wallU(w, mappedSouthEntrance)];
    panel(out, 'footing', w, 0, w.length, baseElevation, 0.48, 0.021, C.base);
    panel(out, 'stone', w, 0, w.length, eave - 0.08, eave + 0.085, 0.045, C.stoneShadow);
    brickField(out, w, 0.65, eave - 0.13, j, lod);
    const count = 6;
    for (let k = 0; k < count; k++) {
      const x = (w.length * (k + 0.5)) / count;
      pointed(out, w, x, 11.1, 1.23, 13.21, 1.035, lod, 'glazing', k % 3 === 0 ? C.blue : C.glass);
      sill(out, w, x, 11.07, 1.43, lod);
      if (k < count - 1 && lod >= 1) {
        const bx = (w.length * (k + 1)) / count;
        if (!entryCenters.some((x) => Math.abs(x - bx) < (nw ? 1.26 : 1.59))) {
          trimBlock(out, 'brick', w, bx - 0.25, bx + 0.25, 0.25, 10.92, 0.015, 0.54, C.brickAge);
          trimBlock(out, 'stone', w, bx - 0.31, bx + 0.31, 10.8, 11.07, 0.012, 0.58, C.stoneShadow);
        }
      }
    }
    if (nw) {
      for (const [i, t] of [0.18, 0.48, 0.81].entries()) {
        const x = w.length * t,
          y = 19.8;
        const a = w.p(x - 0.69, y, -1.95),
          b = w.p(x + 0.69, y, -1.95),
          apex = w.p(x, y + 2.63, -2.86);
        face(out, 'tile', [a, apex, w.p(x - 0.69, y + 0.83, -4.05)], up, C.tileShade);
        face(out, 'tile', [b, w.p(x + 0.69, y + 0.83, -4.05), apex], up, C.tile);
        const shell = { ...w, p: (u, h, d = 0) => w.p(u, h, d - 1.93) };
        pointed(
          out,
          shell,
          x,
          y + 0.17,
          1.07,
          y + 1.2,
          0.91,
          lod,
          'glazing',
          i % 2 ? C.glass : C.blue,
        );
      }
      if (lod >= 1)
        entryCenters.forEach((x, i) => {
          porch(out, w, x, 0.13, i === 1 ? 2.03 : 1.46, i === 1 ? 4.23 : 2.75, lod);
        });
    } else porch(out, w, entryCenters[0], portals[0].thresholdModelY, 2.36, 3.98, lod);
  }
  for (const [i, [a, b]] of [
    [o[9], o[10]],
    [o[13], o[14]],
  ].entries()) {
    const w = bodyWall(a, b);
    pointed(out, w, w.length * 0.48, 4.0, 1.13, 12.32, 1.46, lod, 'glazing', i ? C.glass : C.blue);
  }
  const annex = [o[10], o[11], o[12], o[13]];
  wallMass(out, annex, baseElevation, 8.3, C.brickAge);
  cap(out, 'tile', annex, 8.38, C.tileShade);
  if (lod >= 1)
    for (const [a, b] of [
      [o[11], o[12]],
      [o[10], o[11]],
      [o[12], o[13]],
    ]) {
      const w = bodyWall(a, b);
      pointed(out, w, w.length * 0.5, 2.92, 0.83, 5.65, 0.77, lod);
    }
}

function gable(out, w, y, tall, lod) {
  const n = [6, 8, 10, 11][lod],
    mid = w.length / 2;
  for (let i = 0; i < n; i++) {
    const r = mid * (1 - i / n),
      bottom = mix(y, tall, i / n),
      top = mix(y, tall, (i + 1) / n);
    panel(out, 'brick', w, mid - r, mid + r, bottom, top, 0, i % 3 === 0 ? C.brickSun : C.brick);
    if (lod >= 1) {
      const width = mid / n;
      for (const q of [mid - r, mid + r - width])
        panel(out, 'brick', w, q, q + width, top - 0.115, top + 0.027, 0.074, C.brickLight);
    }
  }
  for (const dir of [-1, 1]) {
    const a = w.p(mid + dir * mid * 0.77, y + 0.18, 0.095),
      b = w.p(mid, tall - 2.37, 0.095);
    beam(out, 'stone', a, b, lod === 0 ? 0.129 : 0.117, 0.095, C.stone);
    if (lod >= 2)
      for (const t of [0.16, 0.32, 0.49, 0.64, 0.82]) {
        const start = v3mix(a, b, t);
        beam(
          out,
          'stone',
          start,
          start.map((n, i) => (i === 1 ? n - 0.96 : n)),
          0.079,
          0.073,
          C.stoneShadow,
        );
      }
  }
  beam(
    out,
    'metal',
    w.p(mid, tall - 0.08, 0.042),
    w.p(mid, tall + 1.07, 0.042),
    0.08,
    0.07,
    C.hand,
  );
  beam(
    out,
    'metal',
    w.p(mid - 0.33, tall + 0.71, 0.042),
    w.p(mid + 0.33, tall + 0.71, 0.042),
    0.079,
    0.07,
    C.hand,
  );
}

function transepts(out, lod) {
  const ends = [
    {
      p: [o[1], o[2], o[7], o[8], [o[8][0], -1.05], [o[1][0], -1.05]],
      a: o[2],
      b: o[7],
      vestibule: [o[3], o[4], o[5], o[6]],
      facing: -1,
      level: portals[2].thresholdModelY,
    },
    {
      p: [[o[22][0], -0.96], [o[15][0], -0.96], o[15], o[16], o[21], o[22]],
      a: o[16],
      b: o[21],
      vestibule: [o[17], o[18], o[19], o[20]],
      facing: 1,
      level: 0,
    },
  ];
  for (const { p, a, b, vestibule, facing, level } of ends) {
    const w = bodyWall(a, b),
      m = w.length * 0.5,
      front = midpoint(a, b),
      tall = 32.5;
    wallMass(out, p, baseElevation, eave, C.brickSun);
    const [left, right] = [a, b].map((q) => [q[0], 0.42]);
    const ridgeA = at(front, 29.54),
      ridgeB = at(midpoint(left, right), 29.04);
    face(out, 'tile', [at(a, eave), ridgeA, ridgeB, at(left, eave)], up, C.tile);
    face(out, 'tile', [ridgeA, at(b, eave), at(right, eave), ridgeB], up, C.tileShade);
    gable(out, w, eave, tall, lod);
    brickField(out, w, 0.44, eave - 0.2, facing < 0 ? 2 : 3, lod);
    for (const sign of [-1, 1]) {
      pointed(out, w, m + sign * w.length * 0.31, 4.13, 1.16, 14.9, 1.61, lod, 'glazing', C.blue);
      if (lod >= 1) pointed(out, w, m + sign * 1.02, 20.8, 0.57, 23.2, 0.84, lod);
      trimBlock(
        out,
        'stone',
        w,
        m + sign * w.length * 0.44 - 0.079,
        m + sign * w.length * 0.44 + 0.079,
        baseElevation,
        eave,
        0.043,
        0.218,
        C.stone,
      );
    }
    rose(out, w, m, 18.92, 0.87, lod);
    const roofM = vestibule.reduce((r, p) => r.map((x, i) => x + p[i] / 4), [0, 0]);
    wallMass(out, vestibule, baseElevation, 9.65, C.brick);
    for (let i = 0; i < 4; i++)
      face(
        out,
        'tile',
        [at(vestibule[i], 9.65), at(vestibule[(i + 1) % 4], 9.65), at(roofM, 12.05)],
        up,
        C.tile,
      );
    const entry = bodyWall(vestibule[1], vestibule[2]);
    if (facing < 0) {
      porch(out, entry, entry.length * 0.5, level, 1.78, 3.62, lod);
      rose(out, entry, entry.length * 0.5, 8.49, 0.43, lod);
    } else
      for (const t of [0.32, 0.69])
        pointed(out, entry, entry.length * t, 2.2, 0.55, 4.4, 0.73, lod);
  }
  const spire = [11.26, -0.53];
  ring(
    out,
    'brick',
    spire,
    [
      [28.8, 0.94],
      [32.6, 0.72],
    ],
    lod < 2 ? 6 : 8,
    C.brickAge,
  );
  ring(
    out,
    'sheet',
    spire,
    [
      [32.2, 0.98],
      [34.11, 0.71],
      [42.39, 0.026],
    ],
    lod < 2 ? 6 : 8,
    C.darkRoof,
  );
  ring(
    out,
    'metal',
    spire,
    [
      [42.22, 0.05],
      [42.53, 0.15],
      [42.71, 0.12],
      [42.8, 0.019],
    ],
    lod < 2 ? 5 : 8,
    C.hand,
  );
}

function clock(out, w, mid, y, lod) {
  if (lod >= 1) disc(out, w, mid, y, 1.15, lod, C.stoneShadow, 'stone', 0.072);
  disc(out, w, mid, y, 1.03, lod, C.stoneClock, 'stone', 0.086);
  if (lod === 0) return;
  for (const [u, v] of [
    [0.39, 0.46],
    [-0.52, 0.34],
  ])
    beam(out, 'metal', w.p(mid, y, 0.12), w.p(mid + u, y + v, 0.122), 0.082, 0.054, C.hand);
  if (lod >= 2)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        u = Math.cos(a),
        v = Math.sin(a);
      beam(
        out,
        'metal',
        w.p(mid + u * 0.81, y + v * 0.81, 0.121),
        w.p(mid + u * 0.93, y + v * 0.93, 0.125),
        0.055,
        0.039,
        C.hand,
      );
    }
}

function towerBody(out, lod) {
  wallMass(out, tower, baseElevation, 45.3, C.brickAge);
  const s = areaSign(tower);
  for (const [i, a] of tower.entries()) {
    const w = edge(a, tower[(i + 1) % 4], s),
      x = w.length * 0.5;
    panel(out, 'footing', w, 0, w.length, baseElevation, 0.48, 0.03, C.base);
    if (lod === 3) brickField(out, w, 0.64, 45.23, i + 4, 2);
    for (const h of [15.64, 32.9, 44.94]) {
      panel(out, 'stone', w, 0, w.length, h, h + 0.39, 0.092, C.stone);
      if (lod >= 1)
        for (let n = 0; n < 8; n++) {
          const cx = (w.length * (n + 0.5)) / 8;
          if (lod === 1)
            panel(out, 'stone', w, cx - 0.069, cx + 0.069, h - 0.82, h + 0.035, 0.116, C.stone);
          else
            trimBlock(
              out,
              'stone',
              w,
              cx - 0.069,
              cx + 0.069,
              h - 0.82,
              h + 0.035,
              0.027,
              0.116,
              C.stone,
            );
        }
    }
    clock(out, w, x, 30.38, lod);
    if (lod >= 1) {
      for (const dir of [-1, 1]) {
        pointed(
          out,
          w,
          x + dir * 1.38,
          16.92,
          0.67,
          26.53,
          1.34,
          lod,
          'glazing',
          C.glassShadow,
          C.stoneShadow,
        );
        pointed(
          out,
          w,
          x + dir * 1.31,
          35.62,
          0.73,
          41.22,
          1.26,
          lod,
          'glazing',
          C.glass,
          C.stoneShadow,
        );
        if (lod >= 2) {
          panel(
            out,
            'stone',
            w,
            x + dir * 2.12 - 0.088,
            x + dir * 2.12 + 0.088,
            10.82,
            44.68,
            0.075,
            C.stoneShadow,
          );
        }
      }
    }
    if (i === 2) porch(out, w, x, portals[1].thresholdModelY, 2.08, 4.76, lod);
  }
}

function towerCrown(out, lod) {
  const n = [4, 6, 8, 10][lod],
    center = [tx, tz];
  const bank = Math.PI * 0.25;
  const foot = radialRing(44.95, 1.94, 1.87, 4, center, bank);
  const head = radialRing(56.52, 1.22, 1.24, 4, center, bank);
  loft(out, 'brick', [foot, head], C.brickAge);
  if (lod >= 1)
    for (let i = 0; i < 4; i++) beam(out, 'stone', foot[i], head[i], 0.158, 0.151, C.stoneShadow);
  const openLevel = lod > 0;
  for (const [i, p] of tower.entries()) {
    const q = v3mix(p, center, 0.09);
    ring(
      out,
      'brick',
      q,
      lod === 0
        ? [
            [37.4, 0.43],
            [49.8, 0.345],
          ]
        : [
            [37.4, 0.43],
            [45.28, 0.48],
            [49.8, 0.345],
          ],
      n,
      C.brickSun,
    );
    if (lod >= 1)
      ring(
        out,
        'stone',
        q,
        [
          [49.66, 0.375],
          [49.91, 0.373],
          [50.08, 0.29],
        ],
        n,
        C.stoneShadow,
      );
    ring(
      out,
      'sheet',
      q,
      [
        [50.02, 0.27],
        [56.56, 0.019],
      ],
      n,
      C.darkRoof,
    );
    if (lod >= 1)
      ring(
        out,
        'metal',
        q,
        [
          [56.42, 0.052],
          [56.57, 0.13],
          [56.77, 0.019],
        ],
        n,
        C.hand,
      );
    const inner = v3mix(p, center, 0.63);
    const [ax, az] = v3mix(p, center, 0.16),
      [bx, bz] = inner;
    const stem =
      lod === 0
        ? [
            [ax, 46.27, az],
            [bx, 49.08, bz],
          ]
        : [
            [ax, 46.27, az],
            [mix(ax, bx, 0.45), 47.1, mix(az, bz, 0.45)],
            [bx, 49.08, bz],
          ];
    for (let j = 0; j + 1 < stem.length; j++)
      beam(out, 'stone', stem[j], stem[j + 1], 0.236, 0.176, C.stone);
    if (openLevel) {
      const next = tower[(i + 1) % tower.length];
      const end = v3mix(next, center, 0.075),
        start = v3mix(p, center, 0.075);
      const p2 = (v, y) => [v[0], y, v[1]];
      beam(out, 'stone', p2(start, 46.02), p2(end, 46.02), 0.172, 0.208, C.stone);
      for (const a of [0.18, 0.38, 0.59, 0.8]) {
        const foot = v3mix(start, end, a),
          crossFace = v3mix(start, end, a + 0.104);
        beam(out, 'stone', p2(foot, 45.23), p2(crossFace, 45.99), 0.091, 0.151, C.stoneShadow);
        if (lod >= 2)
          beam(out, 'stone', p2(foot, 45.97), p2(crossFace, 45.24), 0.083, 0.143, C.stone);
      }
    }
  }
  ring(
    out,
    'brick',
    center,
    [
      [55.6, 1.31],
      [57.25, 1.62],
    ],
    n,
    C.brickAge,
  );
  ring(
    out,
    'stone',
    center,
    [
      [56.55, 1.38],
      [57.37, 2.04],
      [57.68, 2.13],
      [57.88, 2.1],
    ],
    n,
    C.stone,
  );
  ring(
    out,
    'stone',
    center,
    [
      [58.65, 2.03],
      [58.8, 1.99],
    ],
    n,
    C.stone,
  );
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      x = tx + 1.97 * Math.cos(a),
      z = tz + 1.97 * Math.sin(a);
    beam(out, 'stone', [x, 57.8, z], [x, 58.7, z], 0.136, 0.142, C.stone);
  }
  ring(
    out,
    'sheet',
    center,
    [
      [57.84, 1.04],
      [59.24, 0.93],
      [61.52, 0.73],
      [63.89, 0.37],
    ],
    n,
    C.darkRoof,
  );
  ring(
    out,
    'stone',
    center,
    [
      [61.35, 0.8],
      [61.64, 0.93],
      [62.02, 0.61],
    ],
    n,
    C.stoneShadow,
  );
  for (const a of lod === 0 ? [] : [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    const corner = [tx + 1.06 * Math.cos(a), tz + 1.06 * Math.sin(a)];
    ring(
      out,
      'stone',
      corner,
      [
        [61.27, 0.17],
        [62.98, 0.131],
        [63.64, 0.022],
      ],
      n,
      C.stone,
    );
  }
  ring(
    out,
    'metal',
    center,
    lod === 0
      ? [
          [63.49, 0.23],
          [65.3, 0.29],
          [towerHeight, 0.014],
        ]
      : [
          [63.49, 0.23],
          [64.51, 0.11],
          [65.06, 0.14],
          [65.31, 0.3],
          [65.58, 0.19],
          [towerHeight, 0.014],
        ],
    n,
    C.steel,
  );
}

function build(out, lod) {
  nave(out, lod);
  transepts(out, lod);
  towerBody(out, lod);
  towerCrown(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
