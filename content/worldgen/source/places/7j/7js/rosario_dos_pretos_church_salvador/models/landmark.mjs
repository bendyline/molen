import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  blue: surface('wall', 'plaster_lime', 0.87),
  sand: surface('trim', 'stone_sandstone', 0.88),
  ceramic: surface('roof', 'tile_ceramic', 0.83),
  glazed: surface('roof', 'tile_glazed', 0.47),
  timber: surface('door', 'wood_plain', 0.82),
  iron: surface('trim', 'metal_painted', 0.69, 0.28),
  walk: surface('foundation', 'stone_checker_fine', 0.88),
};
const C = palette({
  sky: '78b5d6',
  side: '7bb8d4',
  shadowBlue: '639fbe',
  royal: '8ac3db',
  lime: 'e4d9c3',
  trim: 'dac7aa',
  shade: 'b2a08b',
  trimLite: 'e8dec9',
  deep: '8a8173',
  terra: 'a96548',
  roofDark: '62574c',
  roofRed: 'af6e56',
  glazeWhite: 'e6e0d5',
  greenDoor: '416455',
  doorShade: '304439',
  glass: '4b574f',
  sash: 'e5e3d6',
  rail: '403c35',
  bell: '7a603d',
  limestone: 'c8b8a0',
  apron: 'd4cabe',
});
const ton = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const noise = (i) => 0.5 + 0.5 * Math.sin(i * 9.9317 + 7.67);
const pi = Math.PI,
  tau = pi * 2;
const front = site.plan.front,
  back = site.plan.rear,
  foot = site.foundationY;
const y0 = site.terrace.thresholdY;
const X = [
  Math.max(site.outline[0][0], site.outline[3][0]) + 0.019,
  Math.min(site.outline[1][0], site.outline[2][0]) - 0.019,
];
const wallTop = 13.98;
const frontward = [0, 0, -1],
  rearward = [0, 0, 1],
  down = [0, -1, 0];

function grade(x, z) {
  const {
    origin: [a, b],
    resolution: n,
    step,
    values,
  } = site.footingGrid;
  const u = (x - a) / step,
    v = (z - b) / step,
    i = Math.floor(u),
    j = Math.floor(v),
    k = j * n + i;
  return mix(
    mix(values[k], values[k + 1], u - i),
    mix(values[k + n], values[k + n + 1], u - i),
    v - j,
  );
}
function box(out, slot, x0, x1, y0, y1, z0, z1, c) {
  block(out, slot, x0, y0, z0, x1 - x0, y1 - y0, z1 - z0, c);
}
function doorShape(width, sill, spring, crown, n) {
  const half = width * 0.5,
    arc = [];
  for (let i = 0; i <= n; i += 1) {
    const a = (i * pi) / n;
    arc.push([Math.cos(a) * half, spring + Math.sin(a) * (crown - spring)]);
  }
  return [[-half, sill], [half, sill], ...arc];
}
function profileFill(out, slot, polys, place, normal, col) {
  const tri = earcut(polys.flat());
  for (let j = 0; j < tri.length; j += 3) {
    const facePoints = tri.slice(j, j + 3).map((i) => place(polys[i]));
    face(out, slot, facePoints, normal, col);
  }
}
function tube(out, slot, x, z, profile, n, base) {
  const P = (t, y, r) => [x + Math.cos(t) * r, y, z + Math.sin(t) * r];
  for (let j = 1; j < profile.length; j += 1) {
    const [y, r] = profile[j - 1],
      [h, R] = profile[j];
    for (let i = 0; i < n; i += 1) {
      const a = (tau * i) / n,
        b = (tau * (i + 1)) / n,
        m = (a + b) * 0.5;
      const color = ton(base, C.shade, 0.17 * noise(i * 0.43 + j * 1.23));
      const outwards = [Math.cos(m), 0, Math.sin(m)];
      if (R < 0.001) face(out, slot, [P(a, y, r), P(b, y, r), [x, h, z]], up, color);
      else if (r < 0.001) face(out, slot, [[x, y, z], P(a, h, R), P(b, h, R)], down, color);
      else face(out, slot, [P(a, y, r), P(b, y, r), P(b, h, R), P(a, h, R)], outwards, color);
    }
  }
}

function gabledRoof(out, x0, x1, z0, z1, eave, ridge, level, rearWing = false) {
  const mid = (x0 + x1) * 0.5;
  const n = level < 2 ? 1 : level === 2 ? 8 : 19;
  for (const [edge, i] of [
    [x0, 0],
    [x1, 1],
  ]) {
    for (let j = 0; j < n; j += 1) {
      const a = mix(z0, z1, j / n),
        b = mix(z0, z1, (j + 1) / n);
      const col = ton(
        C.terra,
        rearWing ? C.roofRed : C.roofDark,
        (rearWing ? 0.27 : 0.58) + 0.3 * noise(j * 0.42 + i + z0),
      );
      face(
        out,
        'ceramic',
        [
          [edge, eave, a],
          [mid, ridge, a],
          [mid, ridge, b],
          [edge, eave, b],
        ],
        [(i === 0 ? -1 : 1) * 0.5, 1, 0],
        col,
      );
    }
  }
  for (const [z, normal] of [
    [z0, frontward],
    [z1, rearward],
  ])
    face(
      out,
      'blue',
      [
        [x0, eave, z],
        [x1, eave, z],
        [mid, ridge, z],
      ],
      normal,
      C.side,
    );
  if (level < 2) return;
  for (let t = z0 + 0.27; t < z1; t += 0.42) {
    const w = 0.07,
      hi = ridge + 0.038,
      lo = eave + 0.034;
    const col = ton(C.terra, C.roofDark, 0.35 + 0.28 * noise(t));
    face(
      out,
      'ceramic',
      [
        [x0, lo, t],
        [mid, hi, t],
        [mid, hi, t + w],
        [x0, lo, t + w],
      ],
      up,
      col,
    );
    face(
      out,
      'ceramic',
      [
        [x1, lo, t],
        [mid, hi, t],
        [mid, hi, t + w],
        [x1, lo, t + w],
      ],
      up,
      col,
    );
  }
}

function archPlate(out, x, y, depth, width, height, type, level, orientation = 0) {
  const n = [2, 5, 10, 14][level],
    lo = y,
    spring = y + height * 0.67,
    hi = y + height;
  const w = width,
    inward = 0.09;
  const S = doorShape(w, lo, spring, hi, n);
  const B = doorShape(w + 0.38, lo - 0.2, spring, hi + 0.22, n);
  const facing = orientation === 0 ? frontward : [orientation, 0, 0];
  const place = ([u, v], d = 0) =>
    orientation === 0 ? [x + u, v, depth + d] : [depth - orientation * d, v, x + u];
  const body = type === 'door' ? C.greenDoor : C.glass,
    frame = type === 'door' ? C.shade : C.trim;
  profileFill(out, 'timber', S, (p) => place(p, 0.013), facing, body);
  if (level === 0) return;
  for (let i = 0; i < S.length; i += 1) {
    const j = (i + 1) % S.length;
    face(
      out,
      'sand',
      [place(S[i], inward), place(S[j], inward), place(B[j], -0.03), place(B[i], -0.03)],
      facing,
      frame,
    );
  }
  const stroke = (u, v, a, b, color, slot = 'timber') => {
    face(
      out,
      slot,
      [place([u, v], -0.04), place([a, v], -0.04), place([a, b], -0.04), place([u, b], -0.04)],
      facing,
      color,
    );
  };
  if (type === 'door') {
    for (const u of [-0.24, 0.24]) {
      stroke(u * w - 0.026, y + 0.06, u * w + 0.026, y + height * 0.71, C.doorShade);
      if (level > 1) {
        for (const yy of [0.33, 0.64])
          stroke((u - 0.16) * w, y + yy * height, (u + 0.16) * w, y + yy * height + 0.037, C.shade);
      }
    }
  } else {
    const m = level === 1 ? 3 : 5;
    for (let i = 1; i < m; i += 1) {
      const x = (i / m - 0.5) * w;
      stroke(x - 0.023, y + 0.035, x + 0.023, hi - 0.08 - Math.abs(x) * 0.69, C.sash);
    }
    for (let i = 1; i <= [4, 4, 7, 10][level]; i += 1) {
      const h = mix(y + 0.04, spring + 0.31, i / ([4, 4, 7, 10][level] + 1));
      stroke(-w * 0.48, h, w * 0.48, h + 0.038, C.sash);
    }
  }
  if (orientation === 0) {
    const cap = type === 'door' ? C.trimLite : C.trim;
    const ornament = [
      [-0.61 * w, hi + 0.032],
      [-0.42 * w, hi + 0.263],
      [-0.17 * w, hi + 0.39],
      [0, hi + 0.59],
      [0.17 * w, hi + 0.38],
      [0.42 * w, hi + 0.25],
      [0.61 * w, hi + 0.03],
      [0, hi + 0.115],
    ];
    profileFill(out, 'sand', ornament, (p) => place(p, -0.072), facing, cap);
  }
}

function oculus(out, x, y, z, r, level, orientation = 0) {
  const n = [4, 8, 14, 20][level],
    N = orientation === 0 ? frontward : [orientation, 0, 0];
  const P = (a, k, depth) =>
    orientation === 0
      ? [x + Math.cos(a) * k, y + Math.sin(a) * k, z + depth]
      : [z - orientation * depth, y + Math.sin(a) * k, x + Math.cos(a) * k];
  for (let i = 0; i < n; i += 1) {
    const a = (tau * i) / n,
      b = (tau * (i + 1)) / n;
    const rim = r * (1.2 + 0.05 * Math.cos((a + b) * 2.5));
    face(out, 'timber', [P(a, r, 0), P(b, r, 0), P(0, 0, 0.014)], N, C.glass);
    face(
      out,
      'sand',
      [P(a, r, -0.017), P(a, rim, -0.06), P(b, rim, -0.06), P(b, r, -0.017)],
      N,
      C.trim,
    );
  }
  if (level > 1 && orientation === 0) {
    profileFill(
      out,
      'sand',
      [
        [x - r * 0.58, y + r * 1.08],
        [x - r * 0.21, y + r * 1.26],
        [x, y + r * 1.61],
        [x + r * 0.22, y + r * 1.27],
        [x + r * 0.63, y + r * 1.06],
      ],
      ([a, b]) => [a, b, z - 0.065],
      frontward,
      C.trimLite,
    );
  }
}

function nave(out, level) {
  const left = X[0],
    right = X[1],
    z0 = front + 5.61;
  box(out, 'blue', left, right, foot, 8.36, z0, back - 0.02, C.side);
  box(out, 'blue', -6.33, 6.51, 7.83, 13.0, z0 + 0.4, back - 3.5, C.sky);
  box(out, 'blue', -6.14, 6.31, 7.48, 11.45, back - 3.54, back - 0.035, C.sky);
  gabledRoof(out, -6.65, 6.79, z0 - 0.15, back - 3.14, 13.0, 17.88, level);
  gabledRoof(out, -6.43, 6.59, back - 3.28, back + 0.04, 11.48, 14.48, level, true);
  for (const [a, b] of [
    [left - 0.025, -6.21],
    [6.48, right + 0.018],
  ])
    gabledRoof(out, a, b, z0 - 0.038, back - 0.02, 8.33, 9.41, level, true);
  box(out, 'sand', -6.7, 6.82, 12.76, 13.04, z0 - 0.1, back - 3.27, C.lime);
  box(out, 'sand', left, right, 8.12, 8.37, z0 - 0.05, back, C.lime);
  if (level > 0) {
    for (const [sign, edge] of [
      [-1, left],
      [1, right],
    ]) {
      const n = level > 1 ? 5 : 3;
      for (let i = 0; i < n; i += 1) {
        const z = mix(z0 + 2.22, back - 1.7, (i + 0.5) / n);
        archPlate(out, z, 5.31, edge + sign * 0.024, 0.91, 1.71, 'window', level, sign);
      }
      if (level > 1)
        for (let i = 0; i < 5; i += 1) {
          const z = mix(z0 + 1.4, back - 5.21, i / 4);
          archPlate(
            out,
            z,
            10.0,
            sign * (sign > 0 ? 6.56 : 6.38),
            0.85,
            1.86,
            'window',
            level,
            sign,
          );
        }
    }
  }
}

function cornice(out, x, w, d, z, y, level) {
  const c0 = w * 0.5,
    c1 = d * 0.5;
  box(
    out,
    'sand',
    x - c0 - 0.14,
    x + c0 + 0.14,
    y - 0.25,
    y + 0.04,
    z - c1 - 0.19,
    z + c1 + 0.19,
    C.trim,
  );
  if (level === 0) return;
  box(
    out,
    'sand',
    x - c0 - 0.28,
    x + c0 + 0.28,
    y + 0.02,
    y + 0.19,
    z - c1 - 0.28,
    z + c1 + 0.28,
    C.trimLite,
  );
  if (level > 0)
    box(
      out,
      'sand',
      x - c0 - 0.2,
      x + c0 + 0.2,
      y + 0.17,
      y + 0.36,
      z - c1 - 0.22,
      z + c1 + 0.22,
      C.lime,
    );
}

function urn(out, x, z, y, r, level) {
  const n = [3, 5, 10, 14][level];
  const profile = [
    [y, 0],
    [y + 0.035, r * 0.85],
    [y + 0.23, r * 0.68],
    [y + 0.36, r * 0.52],
    [y + 0.53, r * 0.77],
    [y + 0.68, r * 0.67],
    [y + 0.83, r * 0.37],
    [y + 0.99, r * 0.43],
    [y + 1.18, r * 0.2],
    [y + 1.26, 0],
  ];
  tube(
    out,
    'sand',
    x,
    z,
    level < 2 ? [profile[1], profile[4], profile[7], profile[9]] : profile,
    n,
    C.trimLite,
  );
}

function belfry(out, tower, level) {
  const {
    center: [x, z],
    depth: d,
    width: w,
    box: [x0, x1, z0, z1],
  } = tower;
  box(out, 'blue', x0, x1, foot, wallTop, z0, z1, C.sky);
  box(out, 'blue', x0 + 0.1, x1 - 0.1, wallTop, 18.22, z0 + 0.09, z1 - 0.09, C.royal);
  for (const [corner, i] of [
    [x0, 1],
    [x1, -1],
  ]) {
    const u = corner + i * 0.36;
    box(out, 'sand', u - 0.26, u + 0.26, foot, wallTop + 0.26, z0 - 0.075, z0 + 0.16, C.trim);
  }
  for (const [sign, edge] of [
    [-1, x0],
    [1, x1],
  ])
    box(out, 'sand', edge - 0.11, edge + 0.11, wallTop, 18.43, z0 + 0.1, z0 + 0.66, C.trim);
  cornice(out, x, w, d, z, 13.99, level);
  cornice(out, x, w * 0.967, d * 0.966, z, 18.23, level);
  archPlate(out, x, 7.86, z0 - 0.029, 1.39, 3.35, 'window', level);
  if (level > 0) archPlate(out, z, 7.81, x0 - 0.024, 1.37, 3.12, 'window', level, -1);
  oculus(out, x, 16.1, z0 - 0.028, 0.66, level);
  if (level > 0)
    for (const [sign, edge] of [
      [-1, x0],
      [1, x1],
    ])
      oculus(out, z, 16.1, edge + sign * 0.024, 0.6, level, sign);

  const u = w * 0.46,
    v = d * 0.46;
  const bases = [
    [[x - u, z - v], [x + u, z - v], frontward],
    [
      [x + u, z - v],
      [x + u, z + v],
      [1, 0, 0],
    ],
    [[x + u, z + v], [x - u, z + v], rearward],
    [
      [x - u, z + v],
      [x - u, z - v],
      [-1, 0, 0],
    ],
  ];
  const y = 18.41,
    spring = 22.1,
    top = 24.87,
    peak = 23.63;
  const n = [2, 5, 10, 16][level];
  for (const [[A, B], [D, E], normal] of bases) {
    const len = Math.hypot(D - A, E - B);
    const width = Math.min(len * 0.45, 2.08),
      mid = len * 0.5,
      lo = mid - width * 0.5,
      hi = mid + width * 0.5;
    const at = (t, h, off = 0) => [
      mix(A, D, t / len) + normal[0] * off,
      h,
      mix(B, E, t / len) + normal[2] * off,
    ];
    for (const [a, b] of [
      [0, lo],
      [hi, len],
    ])
      face(out, 'blue', [at(a, y), at(b, y), at(b, top), at(a, top)], normal, C.sky);
    for (let i = 0; i < n; i += 1) {
      const a = (pi * i) / n,
        b = (pi * (i + 1)) / n,
        aa = mix(lo, hi, (1 - Math.cos(a)) * 0.5),
        bb = mix(lo, hi, (1 - Math.cos(b)) * 0.5);
      const yy = spring + Math.sin(a) * (peak - spring),
        zz = spring + Math.sin(b) * (peak - spring);
      face(out, 'blue', [at(aa, yy), at(bb, zz), at(bb, top), at(aa, top)], normal, C.royal);
      face(
        out,
        'sand',
        [at(aa, yy, 0.033), at(bb, zz, 0.033), at(bb, zz + 0.19, 0.037), at(aa, yy + 0.19, 0.037)],
        normal,
        C.trim,
      );
      face(
        out,
        'sand',
        [at(aa, yy, 0.01), at(aa, yy, -0.46), at(bb, zz, -0.46), at(bb, zz, 0.01)],
        down,
        C.shade,
      );
    }
    for (const [j, a] of [
      [-1, lo],
      [1, hi],
    ])
      face(
        out,
        'sand',
        [at(a, y), at(a, y, -0.47), at(a, spring, -0.47), at(a, spring)],
        [(D - A) * -j, 0, (E - B) * -j],
        C.shade,
      );
    if (level > 0)
      for (const a of [0.33, len - 0.51]) {
        face(
          out,
          'sand',
          [
            at(a - 0.22, y, 0.051),
            at(a + 0.27, y, 0.051),
            at(a + 0.27, top, 0.051),
            at(a - 0.22, top, 0.051),
          ],
          normal,
          C.trim,
        );
      }
  }
  cornice(out, x, w * 0.98, d * 0.98, z, 24.87, level);
  box(out, 'sand', x - u, x + u, 24.92, 25.29, z - v, z + v, C.shade);
  const capR = Math.min(w, d) * 0.424;
  const profile = [
    [25.27, capR * 0.94],
    [25.56, capR * 0.939],
    [25.85, capR * 0.91],
    [26.19, capR * 0.77],
    [26.42, capR * 0.61],
    [26.64, capR * 0.56],
    [26.89, capR * 0.65],
    [27.08, capR * 0.58],
    [27.32, capR * 0.4],
    [27.51, capR * 0.33],
    [27.7, capR * 0.39],
    [27.93, capR * 0.29],
    [28.17, capR * 0.25],
    [28.43, capR * 0.2],
    [28.51, capR * 0.13],
  ];
  const low = [
    profile[0],
    profile[2],
    profile[5],
    profile[7],
    profile[9],
    profile[11],
    profile[14],
  ];
  tube(out, 'glazed', x, z, level === 0 ? low : profile, [7, 11, 18, 32][level], C.glazeWhite);
  urn(out, x, z, 28.41, 0.34, level);
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      if (level > 0 || a === b) urn(out, x + a * u * 0.9, z + b * v * 0.89, 25.19, 0.35, level);
  if (level > 0) {
    box(out, 'timber', x - w * 0.43, x + w * 0.43, 23.28, 23.51, z - 0.08, z + 0.08, C.doorShade);
    tube(
      out,
      'iron',
      x,
      z,
      [
        [20.54, 0.64],
        [20.64, 0.68],
        [20.77, 0.58],
        [20.99, 0.49],
        [21.27, 0.44],
        [21.76, 0.29],
        [21.99, 0.35],
        [22.1, 0.31],
      ],
      level === 1 ? 8 : level === 2 ? 12 : 20,
      C.bell,
    );
    box(out, 'iron', x - 0.046, x + 0.046, 21.99, 23.28, z - 0.047, z + 0.047, C.bell);
  }
}

const crestSide = [
  [0, 20.37],
  [0.53, 20.22],
  [0.84, 19.86],
  [1.09, 19.45],
  [1.4, 18.5],
  [1.84, 18.1],
  [2.23, 18.19],
  [2.44, 17.86],
  [2.68, 17.08],
  [3.13, 16.9],
  [3.61, 17.04],
  [3.94, 16.74],
  [4.12, 16.18],
  [4.48, 15.9],
  [4.91, 15.85],
  [5.27, 15.37],
  [5.48, 14.12],
];
function pediment(out, level) {
  const side =
    level === 0 ? crestSide.filter((_, i) => i % 3 === 0 || i === crestSide.length - 1) : crestSide;
  const ring = [
    ...side,
    ...side
      .slice(1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
  const z = front + 0.095,
    depth = 1.46;
  profileFill(out, 'blue', ring, ([x, y]) => [x, y, z], frontward, C.royal);
  const f = z + depth;
  profileFill(out, 'sand', ring, ([x, y]) => [x, y, f], rearward, C.lime);
  for (let i = 0; i < ring.length; i += 1) {
    const [x, y] = ring[i],
      [a, b] = ring[(i + 1) % ring.length];
    face(
      out,
      'sand',
      [
        [x, y, z - 0.065],
        [a, b, z - 0.065],
        [a, b, f],
        [x, y, f],
      ],
      up,
      C.trim,
    );
    if (level === 0 || i === side.length - 1) continue;
    const p = (x, y) => [x * 0.936, 14.1 + (y - 14.1) * 0.941, z - 0.091];
    face(
      out,
      'sand',
      [[x, y, z - 0.093], [a, b, z - 0.093], p(a, b), p(x, y)],
      frontward,
      C.trimLite,
    );
  }
  oculus(out, 0, 17.01, z - 0.028, 0.78, level);
  if (level > 0) {
    for (const sign of [-1, 1]) {
      const pts = [];
      const n = level === 1 ? 10 : level === 2 ? 17 : 32;
      for (let j = 0; j <= n; j += 1) {
        const t = j / n,
          a = 1.32 + sign * t * tau * 1.18;
        const r = 0.94 * (1 - t) + 0.14;
        pts.push([sign * (3.61 + Math.cos(a) * r), 15.39 + Math.sin(a) * r]);
      }
      for (let i = 0; i < pts.length - 1; i += 1) {
        const [x, y] = pts[i],
          [a, b] = pts[i + 1],
          d = 0.049;
        face(
          out,
          'sand',
          [
            [x, y - d, z - 0.106],
            [a, b - d, z - 0.106],
            [a, b + d, z - 0.106],
            [x, y + d, z - 0.106],
          ],
          frontward,
          C.trimLite,
        );
      }
    }
  }
  box(out, 'sand', -0.11, 0.11, 20.18, 21.27, z + 0.42, z + 0.72, C.trimLite);
  box(out, 'sand', -0.38, 0.38, 20.88, 21.04, z + 0.42, z + 0.72, C.trimLite);
}

function frontage(out, level) {
  const L = site.towerParts[0].box[1],
    R = site.towerParts[1].box[0];
  box(out, 'blue', L - 0.03, R + 0.03, foot, wallTop, front + 0.008, front + 7.06, C.sky);
  for (const x of [L + 0.17, R - 0.18])
    box(out, 'sand', x - 0.23, x + 0.23, foot, 14.08, front - 0.084, front + 0.06, C.trim);
  box(out, 'sand', L - 0.23, R + 0.23, 13.62, 14.16, front - 0.19, front + 7.05, C.trim);
  if (level > 0)
    box(out, 'sand', L - 0.19, R + 0.19, 14.13, 14.3, front - 0.23, front + 6.98, C.trimLite);
  for (const [i, x] of [-3.06, 0, 2.93].entries()) {
    archPlate(
      out,
      x,
      y0 + 0.015,
      front - 0.017,
      i === 1 ? 1.98 : 1.47,
      i === 1 ? 4.34 : 3.77,
      'door',
      level,
    );
    archPlate(out, x, 7.44, front - 0.028, i === 1 ? 1.62 : 1.43, 3.94, 'window', level);
  }
  if (level > 0)
    for (const x of [-1.59, 1.64])
      box(out, 'sand', x - 0.06, x + 0.06, 6.71, 11.92, front - 0.053, front + 0.007, C.trim);
  pediment(out, level);
}

function terrace(out, level) {
  const { xMin: a, xMax: b, front: z, rear: d, thresholdY: y } = site.terrace;
  box(out, 'sand', a, b, foot, y - 0.024, z, d, C.limestone);
  box(out, 'walk', a + 0.025, b - 0.025, y - 0.041, y, z + 0.022, d - 0.022, C.apron);
  if (level > 0) {
    const cols = Math.floor((b - a) / 0.45),
      rows = 3,
      cut = 0.024;
    for (let i = 0; i < cols; i += 1)
      for (let j = 0; j < rows; j += 1) {
        const x = mix(a + cut, b - cut, i / cols) + 0.006,
          u = mix(a + cut, b - cut, (i + 1) / cols) - 0.006;
        const k = mix(z + cut, d - cut, j / rows) + 0.006,
          v = mix(z + cut, d - cut, (j + 1) / rows) - 0.006;
        const f = y + 0.002;
        const color = (i + j) % 2 === 0 ? ton(C.apron, C.lime, 0.24) : ton(C.rail, C.deep, 0.25);
        face(
          out,
          'walk',
          [
            [x, f, k],
            [u, f, k],
            [u, f, v],
            [x, f, v],
          ],
          up,
          color,
        );
      }
  }
  // Narrow approach steps remain within the mapped church apron.
  const start = a + 0.12,
    end = a + 1.13;
  const low = grade(start, z + 0.35);
  for (let i = 0; i < (level === 0 ? 0 : 3); i += 1) {
    const x = mix(start, end, i / 3),
      j = mix(start, end, (i + 1) / 3),
      h = mix(low - 0.005, y, (i + 1) / 3);
    box(out, 'sand', x, j, foot, h, z - 0.043, z + 0.21, C.trim);
  }
  const postLo = a + 1.2,
    postHi = b - 0.16;
  const h = y + 1.0;
  box(out, 'iron', postLo, postHi, h - 0.054, h, z - 0.004, z + 0.048, C.rail);
  if (level !== 0)
    box(out, 'iron', postLo, postHi, y + 0.17, y + 0.22, z - 0.004, z + 0.048, C.rail);
  const n = [3, 16, 39, 61][level];
  for (let i = 0; i < n; i += 1) {
    const x = mix(postLo + 0.035, postHi - 0.025, i / (n - 1)),
      w = i % 8 === 0 ? 0.051 : 0.026;
    box(out, 'iron', x - w * 0.5, x + w * 0.5, y + 0.026, h, z - 0.002, z + 0.036, C.rail);
  }
}

function build(out, level) {
  nave(out, level);
  frontage(out, level);
  for (const tower of site.towerParts) belfry(out, tower, level);
  terrace(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
