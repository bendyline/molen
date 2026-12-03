import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  fbox,
  gableRoof,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  course: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.92 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#e1e9ed', roughness: 0.84 },
};
const C = {
  wall: rgb('d1bfa3'),
  pale: rgb('d9c8ae'),
  chalk: rgb('dfd4c4'),
  raw: rgb('b8a48a'),
  sorel: rgb('ae8470'),
  brick: rgb('ac7d68'),
  rose: rgb('c6a58c'),
  relief: rgb('c9bba7'),
  marble: rgb('afb1b4'),
  shadow: rgb('887868'),
  shade: rgb('907864'),
  roof: rgb('9b705f'),
  roofFine: rgb('a27a66'),
  bronze: rgb('554035'),
  hinge: rgb('7a5a42'),
  glass: rgb('44545f'),
  darkGlass: rgb('41494f'),
};
const {
  axes: { u, v },
  frontage: { z: front, threshold, median },
} = site;
const transform = (p) => [p[0] * u[0] + p[2] * v[0], p[1], p[0] * u[1] + p[2] * v[1]];
const r = (a, b, t) => a + (b - a) * t;
const mix = (c, seed, spread = 0.075) =>
  c.map((v) => v * (1 + spread * ((Math.imul(seed + 51, 0x3b9aca07) >>> 16) / 32767 - 1)));
const nave = {
  front: [
    [-6.12, front],
    [6.16, front],
  ],
  back: [
    [-5.5, -39.5],
    [6.87, -39.27],
  ],
  wall: 20.05,
  ridge: 24.14,
};
const aisles = [
  { side: -1, front: -13.98, back: -13.22, z: -30.39 },
  { side: 1, front: 14.0, back: 14.73, z: -29.36 },
];
const apse = [
  [-5.48, -39.52],
  [-4.78, -41.82],
  [-3.53, -43.29],
  [-1.8, -44.39],
  [-0.08, -44.88],
  [1.92, -44.63],
  [3.51, -44.34],
  [5.31, -42.83],
  [6.05, -41.38],
  [6.87, -39.27],
];
const capY = 17.8;
const gableBack = -39.34;
const dress = (F, x0, x1, y0, y1, z, slot, c, out) => {
  if (x1 - x0 > 0.003 && y1 - y0 > 0.003)
    quad4(out, slot, F.P(x0, y0, z), F.P(x1, y0, z), F.P(x1, y1, z), F.P(x0, y1, z), c);
};
function lens(out, F, x, y, width, straight, slot, tone, d, segments) {
  const b = width * 0.5,
    s = y + straight,
    p = roundArch(b, segments).map(([u, v]) => F.P(x + u, s + v, d));
  const base = [F.P(x - b, y, d), F.P(x + b, y, d), ...p.reverse()];
  fan(out, slot, base, tone);
}
function courseRing(out, F, x, y, width, height, thick, stage, tint, d = 0.065) {
  const p = roundArch(width * 0.5, [4, 7, 10, 16][stage]),
    ext = roundArch(width * 0.5 + thick, [4, 7, 10, 16][stage]);
  const P = ([u, v], z) => F.P(x + u, y + v, z);
  for (let i = 1; i < p.length; i++) {
    quad4(
      out,
      'marble',
      P(p[i - 1], d),
      P(p[i], d),
      P(ext[i], d + 0.048),
      P(ext[i - 1], d + 0.048),
      mix(tint, i * 51),
    );
    if (stage >= 2)
      quad4(
        out,
        'marble',
        P(p[i], d),
        P(p[i - 1], d),
        P(p[i - 1], d - 0.052),
        P(p[i], d - 0.052),
        C.shadow,
      );
  }
}
function sillWindow(out, F, x, y, w, h, stage, tint = C.rose) {
  const sideH = h - w * 0.5;
  lens(out, F, x, y, w, sideH, 'glass', C.darkGlass, 0.038, [4, 6, 8, 11][stage]);
  const edge = stage === 0 ? 0.095 : 0.14;
  courseRing(out, F, x, y + sideH, w, h, edge, stage, tint);
  for (const q of [-1, 1]) {
    const a = x + q * (w * 0.5 + edge * 0.43);
    fbox(out, 'marble', F, a - edge * 0.47, a + edge * 0.47, y, y + sideH, 0.018, 0.103, tint);
  }
  fbox(
    out,
    'course',
    F,
    x - w * 0.5 - 0.177,
    x + w * 0.5 + 0.177,
    y - 0.123,
    y + 0.017,
    0.025,
    0.179,
    C.relief,
  );
}
function strip(out, F, y, height, tone, slot = 'brick', depth = 0.02) {
  dress(F, 0, F.length, y, y + height, depth, slot, tone, out);
}
function stripes(
  out,
  F,
  start,
  stop,
  stage,
  salt,
  { step = 0.72, width = 0.18, slot = 'brick' } = {},
) {
  if (stage === 0) {
    strip(out, F, start + 0.43, 0.26, mix(C.brick, salt, 0.035));
    return;
  }
  let row = 0;
  for (let y = start + 0.24; y < stop; y += stage === 1 ? step * 1.7 : step) {
    strip(out, F, y, width, mix(C.brick, salt + row * 319, 0.09), slot);
    if (stage === 3 && row % 4 === 1)
      strip(
        out,
        F,
        y + width + 0.047,
        0.076,
        mix(C.sorel, salt + row * 241, 0.05),
        'marble',
        0.021,
      );
    row++;
  }
}
function planeEdge(out, F, base, top, tone) {
  fbox(out, 'course', F, 0, F.length, base, top, 0.002, 0.19, tone);
}
function wallsAndRoofs(out, stage) {
  const [L, R] = nave.front,
    [A, B] = nave.back;
  const main = wallFace(A, L),
    side = wallFace(R, B);
  const back = wallFace(B, A);
  for (const [i, F] of [main, side].entries()) {
    dress(F, 0, F.length, -2.24, nave.wall, 0, 'stone', C.pale, out);
    stripes(out, F, 10.2, nave.wall - 0.41, stage, 167 + i * 73, { step: 0.65, width: 0.145 });
    if (i === 1 && stage >= 1)
      for (let y = 0.48; y < 10.2; y += stage === 1 ? 1.39 : 0.656)
        dress(
          F,
          F.length - 10.0,
          F.length,
          y,
          y + 0.154,
          0.025,
          'brick',
          mix(C.brick, Math.round(y * 421)),
          out,
        );

    if (stage >= 2) {
      const count = 11;
      for (let j = 0; j < count; j++) {
        const x = 2.9 + (j * (F.length - 6.3)) / (count - 1);
        sillWindow(out, F, x, 15.0, [0.53, 0.68, 0.81][j % 3], 2.36, stage, C.relief);
        if (j % 3 === 0)
          fbox(
            out,
            'course',
            F,
            x + 0.95,
            x + 1.27,
            12.5,
            nave.wall,
            0.008,
            0.211,
            mix(C.wall, j * 151),
          );
      }
    } else if (stage === 1)
      for (let x = 4; x < F.length - 3; x += 10)
        lens(out, F, x, 15, 0.6, 1.53, 'glass', C.darkGlass, 0.036, 5);
    planeEdge(out, F, nave.wall - 0.34, nave.wall + 0.02, C.raw);
  }
  dress(back, 0, back.length, -2.24, nave.wall, 0, 'stone', C.pale, out);
  stripes(out, back, capY - 0.16, nave.wall + 0.015, stage, 112, { step: 0.5, width: 0.17 });
  const a = [(L[0] + R[0]) * 0.5, front],
    b = [(A[0] + B[0]) * 0.5, gableBack];
  gableRoof(out, 'roof', a, b, 12.52, nave.wall, nave.ridge, C.roof, {
    overhang: 0.3,
    endSlot: 'stone',
    endColor: C.wall,
  });
  if (stage >= 1)
    for (let y = nave.wall + 0.29; y < nave.ridge - 0.25; y += 0.51) {
      const half = (back.length * 0.5 * (nave.ridge - y)) / (nave.ridge - nave.wall);
      dress(
        back,
        back.length * 0.5 - half,
        back.length * 0.5 + half,
        y,
        y + 0.138,
        0.026,
        'brick',
        C.brick,
        out,
      );
    }
  if (stage >= 2) {
    const F = back,
      center = F.length * 0.5;
    lens(out, F, center, 20.56, 0.97, 0.16, 'glass', C.darkGlass, 0.08, 9);
    courseRing(out, F, center, 20.72, 0.97, 0.67, 0.14, stage, C.relief, 0.104);
  }
  for (const a of aisles) {
    const frontA = [a.front, front],
      backA = [a.back, a.z],
      h0 = 9.42,
      h1 = 13.39;
    const F = a.side < 0 ? wallFace(backA, frontA) : wallFace(frontA, backA);
    const m0 = a.side * 6.09,
      m1 = a.side * 6.06 + 0.56;
    const G = wallFace(a.side < 0 ? [m1, a.z] : backA, a.side < 0 ? backA : [m1, a.z]);
    dress(F, 0, F.length, -2.19, h0, 0, 'stone', C.wall, out);
    dress(G, 0, G.length, -2.13, h0, 0, 'stone', C.pale, out);
    tri(
      out,
      'stone',
      G.P(0, h0 - 0.06, 0.002),
      G.P(G.length, h0 - 0.06, 0.002),
      G.P(a.side < 0 ? 0 : G.length, h1, 0.002),
      C.pale,
    );

    stripes(out, F, 1.72, 9.11, stage, 281 + a.side * 277);
    stripes(out, G, 0.28, 9.02, stage, 717 + a.side * 77, { step: 0.65, width: 0.19 });
    planeEdge(out, F, -1.91, 0.33, C.raw);
    planeEdge(out, F, h0 - 0.23, h0 + 0.06, C.raw);
    planeEdge(out, G, h0 - 0.21, h0 + 0.05, C.raw);
    const [la, lb, ra, rb] =
      a.side < 0
        ? [
            [a.front - 0.21, h0, front + 0.12],
            [a.back - 0.23, h0, a.z - 0.09],
            [m0, h1, front + 0.12],
            [m1, h1, a.z - 0.09],
          ]
        : [
            [m0, h1, front + 0.12],
            [m1, h1, a.z - 0.09],
            [a.front + 0.21, h0, front + 0.12],
            [a.back + 0.23, h0, a.z - 0.09],
          ];
    quad4(out, 'roof', la, ra, rb, lb, C.roofFine);
    if (stage >= 2) {
      beam(out, 'course', la, lb, 0.19, 0.14, C.raw);
      for (let i = 0; i < 7; i++) {
        const x = 4.3 + (i * (F.length - 9.1)) / 6;
        sillWindow(out, F, x, 5.45, 0.75, 2.53, stage);
        if (i % 2 === 1)
          fbox(out, 'course', F, x + 1.57, x + 2.13, 0.08, 9.38, -0.001, 0.26, mix(C.wall, i * 33));
      }
      for (let i = 1; i < 8; i++) {
        const f = i / 8;
        beam(
          out,
          'roof',
          la.map((n, k) => r(n, ra[k], f) + Number(k === 1) * 0.013),
          lb.map((n, k) => r(n, rb[k], f) + Number(k === 1) * 0.013),
          0.145,
          0.105,
          mix(C.roofFine, i * 71),
        );
      }
    } else if (stage === 1)
      for (let i = 0; i < 5; i++)
        lens(
          out,
          F,
          6 + (i * (F.length - 11)) / 4,
          5.37,
          0.68,
          1.7,
          'glass',
          C.darkGlass,
          0.044,
          5,
        );
  }
}
function apseAndSacristy(out, stage) {
  const Fwall = (a, b) => wallFace(a, b);
  const a = [-13.01, -39.77],
    b = [-5.5, -39.5],
    c = [-5.44, -30.23],
    d = [-13.22, -30.39];
  const sideWalls = [Fwall(a, d), Fwall(b, a)];
  for (const [i, F] of sideWalls.entries()) {
    dress(F, 0, F.length, -2.22, 9.16, 0, 'stone', C.pale, out);
    if (stage >= 1) stripes(out, F, 0.32, 9.03, stage, 123 + i * 41, { step: 0.68, width: 0.18 });
    if (stage >= 2) sillWindow(out, F, F.length * 0.49, 4.89, 0.64, 2.25, stage);
  }
  tri(out, 'stone', [b[0], 9.11, b[1]], [a[0], 9.11, a[1]], [b[0], 12.77, b[1]], C.pale);
  tri(out, 'stone', [d[0], 9.11, d[1]], [c[0], 9.11, c[1]], [c[0], 13.31, c[1]], C.pale);
  quad4(
    out,
    'roof',
    [a[0], 9.16, a[1]],
    [d[0], 9.16, d[1]],
    [c[0], 13.31, c[1]],
    [b[0], 12.77, b[1]],
    C.roof,
  );
  for (let i = 1; i < apse.length; i++) {
    const F = Fwall(apse[i], apse[i - 1]);
    dress(F, 0, F.length, -2.29, capY, 0, 'stone', mix(C.pale, i * 61), out);
    stripes(out, F, -0.28, capY - 0.53, stage, i * 211, { step: 0.61, width: 0.18 });
    if (stage >= 1) {
      const a = F.length * 0.05,
        b = F.length * 0.95;
      fbox(out, 'course', F, a, b, capY - 0.46, capY + 0.07, -0.004, 0.177, C.relief);
      if (i % 2 === 0) sillWindow(out, F, F.length * 0.5, 3.63, 0.47, 7.33, stage, C.relief);
    }
    if (stage >= 2) {
      const buttressWidth = 0.46;
      fbox(
        out,
        'course',
        F,
        -buttressWidth * 0.45,
        buttressWidth * 0.52,
        -1.65,
        capY - 0.29,
        0.015,
        0.58,
        mix(C.relief, i * 71),
      );
      for (let y = -0.15; y < capY - 0.58; y += 0.61)
        fbox(
          out,
          'brick',
          F,
          -buttressWidth * 0.44,
          buttressWidth * 0.53,
          y,
          y + 0.149,
          0.018,
          0.584,
          mix(C.sorel, ((y * 631) | 0) + i * 67),
        );
      for (let j = 1; j < 4; j++) {
        const x = F.length * j * 0.25;
        lens(out, F, x, capY - 1.11, 0.342, 0.14, 'stone', C.shade, 0.065, 6);
        courseRing(out, F, x, capY - 0.97, 0.342, 0.318, 0.052, stage, C.relief);
      }
    }
  }
  const roofCenter = [0.81, capY + 1.62, -39.18];
  for (let j = 1; j < apse.length; j++) {
    const p = apse[j - 1],
      q = apse[j];
    tri(
      out,
      'roof',
      [q[0], capY + 0.02, q[1]],
      [p[0], capY + 0.02, p[1]],
      roofCenter,
      mix(C.roofFine, j * 115),
    );
  }
}
function rosette(out, F, stage) {
  const x = F.length * 0.5,
    y = 14.11,
    far = stage === 0,
    N = [20, 40, 64, 84][stage];
  const q = (a, r, d) => F.P(x + r * Math.cos(a), y + r * Math.sin(a), d);
  for (let i = 0; i < N; i++) {
    const a = (2 * Math.PI * i) / N,
      b = (2 * Math.PI * (i + 1)) / N;
    const p = q(a, 3.31, 0.146),
      q1 = q(b, 3.31, 0.146);
    tri(out, far ? 'glass' : 'marble', F.P(x, y, 0.093), p, q1, far ? C.glass : C.rose);
    for (const [inner, outer, di, doo, slot, shade] of [
      [3.18, 3.48, 0.148, 0.228, 'marble', C.marble],
      [3.48, 3.72, 0.228, 0.286, 'marble', C.relief],
      [3.72, 3.89, 0.286, 0.234, 'course', C.raw],
    ]) {
      if (far && inner === 3.48) continue;
      quad4(
        out,
        slot,
        q(a, inner, di),
        q(a, outer, doo),
        q(b, outer, doo),
        q(b, inner, di),
        mix(shade, i * 77, 0.05),
      );
    }
  }
  if (far) return;
  for (let j = 0; j < 12; j++) {
    const angle = (2 * Math.PI * j) / 12,
      span = (2 * Math.PI) / 12;
    const shape = [
      [-0.232, 0.66],
      [-0.355, 1.42],
      [-0.374, 2.32],
      [-0.353, 2.76],
      [-0.249, 3.0],
      [-0.129, 3.09],
      [0, 3.114],
      [0.129, 3.09],
      [0.249, 3.0],
      [0.353, 2.76],
      [0.374, 2.32],
      [0.355, 1.42],
      [0.232, 0.66],
    ];
    const rim = stage === 1 ? shape.filter((_, index) => index % 2 === 0) : shape;
    const ringOuter = rim.map(([a, r]) => q(angle + a * span, r, 0.21));
    const colored = rim.map(([a, r]) => q(angle + a * span, r, 0.169));
    for (let k = 0; k < colored.length; k++)
      tri(
        out,
        'glass',
        q(angle, 2.16, 0.169),
        colored[k],
        colored[(k + 1) % colored.length],
        mix(C.glass, j * 25, 0.05),
      );
    for (let i = 1; i < ringOuter.length; i++)
      beam(
        out,
        'marble',
        ringOuter[i - 1],
        ringOuter[i],
        stage === 1 ? 0.081 : 0.11,
        0.076,
        mix(C.rose, j * 51 + i * 37, 0.15),
      );
    beam(
      out,
      'course',
      q(angle - span * 0.48, 0.68, 0.235),
      q(angle - span * 0.48, 3.23, 0.222),
      0.136,
      0.102,
      mix(C.relief, j * 93),
    );
    if (stage >= 2) {
      beam(out, 'bronze', q(angle, 0.6, 0.167), q(angle, 3.11, 0.167), 0.022, 0.027, C.shade);
      if (j % 2 === 0) {
        const a = angle + span * 0.15;
        beam(out, 'marble', q(a, 3.45, 0.27), q(a, 3.76, 0.315), 0.19, 0.17, C.chalk);
      }
    }
  }
  const ns = stage === 3 ? 28 : 16;
  for (let i = 0; i < ns; i++) {
    const a = (2 * Math.PI * i) / ns,
      b = (2 * Math.PI * (i + 1)) / ns;
    const rr = (a) => 0.338 + 0.035 * Math.sin(a * 12);
    tri(out, 'glass', F.P(x, y, 0.209), q(a, 0.345, 0.21), q(b, 0.345, 0.21), C.darkGlass);
    quad4(
      out,
      'marble',
      q(a, rr(a), 0.237),
      q(a, 0.615, 0.246),
      q(b, 0.615, 0.246),
      q(b, rr(b), 0.237),
      mix(C.chalk, i * 77, 0.035),
    );
  }
}
function porch(out, F, stage) {
  const c = F.length * 0.5,
    y = threshold;
  fbox(out, 'bronze', F, c - 1.83, c + 1.83, y, y + 4.44, 0.015, 0.123, C.bronze);
  fbox(out, 'course', F, c - 2.03, c - 1.86, y, y + 4.66, 0.014, 0.28, C.relief);
  fbox(out, 'course', F, c + 1.86, c + 2.03, y, y + 4.66, 0.014, 0.28, C.relief);
  fbox(out, 'marble', F, c - 2.03, c + 2.03, y + 4.43, y + 4.66, 0.012, 0.28, C.rose);
  for (const side of [-1, 1]) {
    const X = c + side * 2.3;
    const pos = F.P(X, 0, 2.57);
    fbox(out, 'course', F, X - 0.44, X + 0.44, median - 0.16, y + 0.29, 1.94, 3.92, C.raw);
    if (stage >= 1) {
      lathe(
        out,
        'marble',
        [pos[0], pos[2]],
        [
          [y + 0.21, 0.286, 0.286],
          [y + 0.5, 0.21, 0.21],
          [y + 3.33, 0.178, 0.178],
          [y + 3.5, 0.263, 0.263],
          [y + 3.71, 0.357, 0.357],
          [y + 3.94, 0.34, 0.34],
        ],
        stage === 3 ? 12 : 8,
        C.relief,
      );
      fbox(out, 'marble', F, X - 0.4, X + 0.4, y + 3.9, y + 4.07, 2.18, 2.95, C.relief);
      // Short weathered pedestal figures read as supporting crouched lions.
      if (stage >= 2) {
        fbox(out, 'marble', F, X - 0.37, X + 0.37, y + 0.36, y + 0.78, 2.45, 3.45, C.relief);
        const head = F.P(X, 0, 3.37);
        lathe(
          out,
          'marble',
          [head[0], head[2]],
          [
            [y + 0.48, 0.23, 0.23],
            [y + 0.79, 0.27, 0.27],
            [y + 0.96, 0.17, 0.17],
          ],
          stage === 3 ? 10 : 6,
          C.pale,
        );
        for (const off of [-0.24, 0.24])
          fbox(
            out,
            'marble',
            F,
            X + off - 0.115,
            X + off + 0.115,
            y + 0.29,
            y + 0.47,
            3.15,
            3.66,
            C.relief,
          );
      }
    } else fbox(out, 'stone', F, X - 0.28, X + 0.28, y + 0.21, y + 3.96, 2.35, 2.79, C.relief);
    for (let i = 0; i < (stage >= 2 ? 4 : 2); i++) {
      const xx = c + side * (3.95 + i * (stage >= 2 ? 0.55 : 1.13));
      if (stage >= 2) {
        fbox(
          out,
          'marble',
          F,
          xx - 0.235,
          xx + 0.235,
          y + 0.57,
          y + 3.75,
          0.041,
          0.145,
          mix(C.relief, i * 331 + side * 71),
        );
        lens(out, F, xx, y + 4.72, 0.268, 1.42, 'stone', C.shade, 0.143, 7);
        courseRing(out, F, xx, y + 6.14, 0.268, 1.57, 0.075, stage, C.rose, 0.167);
      } else dress(F, xx - 0.22, xx + 0.22, y + 0.6, y + 3.9, 0.057, 'marble', C.relief, out);
    }
  }
  if (stage >= 2) {
    for (let row = 0; row < 6; row++)
      for (let j = 0; j < 8; j++) {
        const x = c - 1.69 + j * 0.484,
          y0 = y + 0.25 + row * 0.663;
        fbox(
          out,
          'bronze',
          F,
          x - 0.189,
          x + 0.189,
          y0,
          y0 + 0.54,
          0.104,
          0.142,
          mix(C.hinge, row * 413 + j * 313, 0.12),
        );
        if (stage === 3) {
          fbox(
            out,
            'bronze',
            F,
            x - 0.1,
            x + 0.1,
            y0 + 0.121,
            y0 + 0.38,
            0.136,
            0.162,
            mix(C.bronze, j * 77 + row * 31, 0.11),
          );
          for (const t of [-0.167, 0.167])
            fbox(
              out,
              'bronze',
              F,
              x + t - 0.018,
              x + t + 0.018,
              y0 + 0.021,
              y0 + 0.061,
              0.141,
              0.174,
              C.hinge,
            );
        }
      }
  }
  if (stage >= 1) {
    lens(out, F, c, y + 4.68, 3.22, 0.039, 'stone', rgb('8c7c64'), 0.048, 13);
    if (stage >= 2) {
      courseRing(out, F, c, y + 4.72, 3.2, 1.61, 0.095, stage, mix(C.sorel, 187), 0.074);
      const spring = y + 4.74;
      for (let j = -4; j <= 4; j++) {
        const x = c + j * 0.301,
          top = spring + 0.77 * (1 - Math.abs(j) * 0.176);
        fbox(
          out,
          'marble',
          F,
          x - 0.068,
          x + 0.068,
          spring,
          top,
          0.059,
          0.086,
          j % 3 === 0 ? C.rose : C.shadow,
        );
      }
      fbox(out, 'course', F, c - 1.53, c + 1.53, y + 4.75, y + 4.81, 0.032, 0.095, C.relief);
    }
  }
  const n = [8, 12, 18, 24][stage],
    arch = roundArch(2.27, n);
  const e = roundArch(2.61, n),
    spring = y + 4.0,
    ledge = 7.29,
    face = 2.84;
  for (let i = 1; i < arch.length; i++) {
    const p = arch[i - 1],
      q = arch[i],
      a = e[i - 1],
      b = e[i];
    const P = ([x, z], d) => F.P(c + x, spring + z, d);
    quad4(
      out,
      'marble',
      P(p, face),
      P(q, face),
      P(b, face + 0.068),
      P(a, face + 0.068),
      mix(C.rose, i * 91),
    );
    quad4(out, 'stone', P(q, face), P(p, face), P(p, 0.1), P(q, 0.1), mix(C.shade, i * 79));
    quad4(
      out,
      'stone',
      P(a, face + 0.05),
      P(b, face + 0.05),
      F.P(c + b[0], ledge, face + 0.05),
      F.P(c + a[0], ledge, face + 0.05),
      mix(C.pale, i * 83),
    );
  }
  const ridge = F.P(c, 8.83, face + 0.17),
    left = F.P(c - 2.8, ledge, face + 0.15),
    right = F.P(c + 2.8, ledge, face + 0.15);
  tri(out, 'marble', left, right, ridge, C.chalk);
  for (const side of [-1, 1]) {
    const roofEdge = F.P(c + side * 2.81, ledge + 0.047, face + 0.31),
      ridgeTop = F.P(c, 8.95, face + 0.31);
    const rearRidge = F.P(c, 8.95, 0.015),
      rearEdge = F.P(c + side * 2.81, ledge + 0.047, 0.015);
    const q = [roofEdge, ridgeTop, rearRidge, rearEdge];
    quad4(out, 'roof', ...(side > 0 ? q.reverse() : q), C.roofFine);
    beam(out, 'course', roofEdge, ridgeTop, 0.18, 0.19, C.raw);
  }
  if (stage >= 1) {
    for (let j = 0; j < 3; j++) {
      const e = 39.59 + (2 - j) * 0.4,
        hgt = median + 0.08 + j * 0.19;
      const x = 2.14 + (2 - j) * 0.07;
      abox(
        out,
        'course',
        [-x, Math.min(median - 0.2, hgt - 0.2), 39.01],
        [x, hgt, e],
        mix(C.relief, j * 117),
      );
    }
  }
}
function frontageModel(out, stage) {
  const x0 = -13.98,
    x1 = 14.0,
    F = wallFace([x0, front], [x1, front]);
  const c = F.length * 0.5;
  dress(F, 0, F.length, -0.49, 9.46, 0, 'stone', C.wall, out);
  dress(F, c - 6.16, c + 6.17, 9.43, 20.09, 0, 'stone', C.wall, out);
  tri(
    out,
    'stone',
    F.P(c - 6.16, 20.07, 0.017),
    F.P(c + 6.17, 20.07, 0.017),
    F.P(c, nave.ridge, 0.017),
    C.chalk,
  );
  for (const lr of [-1, 1]) {
    const a = c + lr * 6.14,
      b = lr < 0 ? 0 : F.length;
    const knots = [
      F.P(Math.min(a, b), 9.36, 0.001),
      F.P(Math.max(a, b), 9.36, 0.001),
      F.P(a, 14.18, 0.001),
    ];
    tri(out, 'stone', ...knots, C.wall);
    if (stage <= 1) continue;
    for (const X of [0.26, 6.1, 11.4]) {
      const xx = c + lr * X;
      const yEnd = X < 6.3 ? 19.96 : 9.46 + (4.72 * (13.98 - X)) / 7.84;
      if (X < 0.38) continue;
      fbox(
        out,
        'course',
        F,
        xx - 0.22,
        xx + 0.24,
        median - 0.14,
        yEnd,
        0.022,
        0.239,
        mix(C.pale, Math.floor(X * 219)),
      );
    }
    for (let j = 1; j < 9; j++) {
      const xx = r(a, b, j / 9),
        top = r(14.18, 9.46, j / 9) - 0.3;
      lens(out, F, xx, top - 0.42, 0.47, 0.3, 'stone', C.shade, 0.035, 6);
      courseRing(out, F, xx, top - 0.12, 0.47, 0.52, 0.066, stage, C.pale, 0.086);
    }
  }
  if (stage >= 1) {
    for (const [row, H] of [20.07, 24.14].entries()) {
      for (let j = 0; j < (row === 0 ? 18 : 14); j++) {
        const x = c - 5.86 + j * (11.71 / (row === 0 ? 17 : 13)),
          top = row === 0 ? H : H - Math.abs(x - c) * 0.63;
        lens(out, F, x, top - 0.42, 0.37, 0.24, 'stone', C.shade, 0.038, 5);
        if (stage >= 2) courseRing(out, F, x, top - 0.18, 0.37, 0.55, 0.054, stage, C.rose);
      }
    }
    for (let j = -3; j <= 3; j++) {
      const x = c + j * 1.67,
        top = nave.ridge - Math.abs(x - c) * 0.66 - 0.45;
      if (top > 20.14)
        fbox(out, 'marble', F, x - 0.103, x + 0.103, 20.08, top, 0.027, 0.132, mix(C.rose, j * 77));
    }
  }
  if (stage >= 2) {
    for (let y = 0.4; y < 18.6; y += 0.47)
      for (let j = 0; j < 4; j++) {
        const x = j < 2 ? c - 13.5 + j * 3.09 : c + 8.43 + (j - 2) * 3.0;
        const shoulder = Math.max(Math.abs(x - c), Math.abs(x + 2.6 - c));
        if (y > 9.35 + (4.72 * Math.max(0, 13.98 - shoulder)) / 7.84) continue;
        dress(
          F,
          x,
          x + 2.6,
          y,
          y + 0.037,
          0.035,
          'marble',
          mix(C.sorel, Math.floor(y * 77) + j * 91, 0.095),
          out,
        );
      }
    lathe(
      out,
      'marble',
      [0.0, 39.04],
      [
        [24.06, 0.181, 0.159],
        [24.22, 0.182, 0.162],
        [24.41, 0.262, 0.22],
        [24.66, 0.208, 0.176],
        [24.78, 0.081, 0.066],
      ],
      10,
      C.relief,
    );
    abox(out, 'bronze', [-0.052, 24.67, 39.02], [0.052, 25.56, 39.18], C.bronze);
    abox(out, 'bronze', [-0.32, 25.26, 39.03], [0.32, 25.36, 39.17], C.bronze);
  }
  rosette(out, F, stage);
  porch(out, F, stage);
}
function build(out, stage) {
  const bind = (method) => (component, ref, points, normal, uv, color) =>
    out[method](component, ref, points.map(transform), transform(normal), uv, color);
  const proxy = {
    addTriangle: bind('addTriangle'),
    addQuad: bind('addQuad'),
    addConvexPolygon: bind('addConvexPolygon'),
  };
  wallsAndRoofs(proxy, stage);
  apseAndSacristy(proxy, stage);
  frontageModel(proxy, stage);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
