import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  siding: { slot: 'wall', graph: 'siding_lap', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'wood_vertical', roughness: 0.91 },
  loading: { slot: 'foundation', graph: 'wood_board_batten', roughness: 0.94 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const { axis, front, body } = site;
const { a, b, c, d, platform, pitch, high, ridgeV, canopy, stockBottom, rampLow } = body;
const P = (x, y, z) => [axis[0] * x + front[0] * z, y, axis[1] * x + front[1] * z];
const xz = (u, v) => [P(u, 0, v)[0], P(u, 0, v)[2]];
const north = facade(
  xz(0, c),
  axis.map((p) => -p),
);
const south = facade(xz(0, d), axis);
const east = facade(
  xz(b, 0),
  front.map((p) => -p),
);
const west = facade(xz(a, 0), front);
const local = { P };
const tint = {
  wood: rgb('ae5d46'),
  oxidation: rgb('9b543f'),
  border: rgb('934733'),
  sage: rgb('879682'),
  darkSage: rgb('626f62'),
  cement: rgb('b5ad99'),
  panes: rgb('485d61'),
  roof: rgb('a5a6a0'),
  iron: rgb('868e86'),
};
const fade = (c, t) => c.map((x) => x * t);
const mix = (a, b, f) => a + (b - a) * f;
const roofY = (z) => high - pitch * Math.abs(z - ridgeV);
const box = (out, s, a, b, y, h, c, d, C, base = false) =>
  fbox(out, s, local, a, b, y, h, c, d, C, { bottom: base });
function panel(out, s, F, a, b, y, h, d, c) {
  quad4(out, s, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), c);
}
function opening(out, level, F, { x, y, w, h, type = 'glass', parts = 3, overlay = false }) {
  const l = x - w / 2,
    r = x + w / 2,
    t = y + h;
  const z = level === 0 || overlay ? 0.014 : -0.093;
  const d = type === 'double' || type === 'door';
  panel(
    out,
    d ? 'trim' : 'glass',
    F,
    l,
    r,
    y,
    t,
    z,
    d ? (type === 'double' ? tint.darkSage : tint.sage) : tint.panes,
  );
  if (level === 0) return;
  for (const u of [l, r])
    fbox(out, 'trim', F, u - 0.057, u + 0.057, y - 0.03, t + 0.09, -0.102, 0.051, tint.sage);
  for (const y0 of [y - 0.045, t - 0.001])
    fbox(
      out,
      'trim',
      F,
      l + 0.003,
      r - 0.003,
      y0,
      y0 + 0.053,
      -0.102,
      0.057,
      fade(tint.sage, 1.058),
    );
  if (d) {
    const leaves = type === 'double' ? 2 : 1;
    for (let k = 0; k < leaves; k++) {
      const a = mix(l, r, k / leaves),
        b = mix(l, r, (k + 1) / leaves);
      for (const s of [0.23, 0.66]) {
        const u = mix(a, b, s);
        panel(
          out,
          'trim',
          F,
          u - 0.024,
          u + 0.024,
          y + 0.11,
          t - 0.11,
          z + 0.018,
          fade(tint.sage, 0.88),
        );
      }
      for (const u of [y + 0.28, t - 0.53])
        panel(
          out,
          'trim',
          F,
          a + 0.094,
          b - 0.09,
          u - 0.024,
          u + 0.023,
          z + 0.024,
          fade(tint.darkSage, 0.86),
        );
    }
    if (leaves === 2)
      panel(
        out,
        'trim',
        F,
        x - 0.018,
        x + 0.018,
        y + 0.084,
        t - 0.05,
        z + 0.026,
        fade(tint.darkSage, 0.73),
      );
    if (level > 1)
      fbox(
        out,
        'metal',
        F,
        r - 0.31,
        r - 0.25,
        y + 1.03,
        y + 1.085,
        z + 0.025,
        z + 0.084,
        fade(tint.iron, 0.67),
      );
    return;
  }
  for (let i = 1; i < parts; i++) {
    const u = mix(l, r, i / parts);
    panel(out, 'trim', F, u - 0.017, u + 0.017, y + 0.036, t - 0.036, z + 0.019, tint.sage);
  }
  for (const g of level > 1 ? [0.35, 0.67] : [0.5]) {
    const v = mix(y, t, g);
    panel(out, 'trim', F, l + 0.03, r - 0.03, v - 0.021, v + 0.02, z + 0.02, tint.sage);
  }
}
function wall(out, level, F, a, b, y, h, holes) {
  let u = a;
  for (const entry of holes) {
    const { x, y: y0, w, h: height } = entry;
    const [l, r] = [x - w / 2, x + w / 2];
    if (level > 0) {
      panel(out, 'siding', F, u, l, y, h, 0, tint.wood);
      if (y0 > y + 0.003) panel(out, 'siding', F, l, r, y, y0, 0, tint.wood);
      if (y0 + height < h - 0.003) panel(out, 'siding', F, l, r, y0 + height, h, 0, tint.wood);
    }
    opening(out, level, F, entry);
    u = r;
  }
  panel(out, 'siding', F, level === 0 ? a : u, b, y, h, 0, tint.wood);
}

function mainWalls(out, level) {
  const eaveN = roofY(c),
    eaveS = roofY(d);
  wall(out, level, north, -b, -a, platform, eaveN, [
    { x: -5.71, y: platform + 0.038, w: 0.84, h: 2.26, type: 'door' },
    { x: -0.43, y: platform + 0.034, w: 2.68, h: 2.37, type: 'double' },
    { x: 4.7, y: platform + 0.038, w: 0.94, h: 2.25, type: 'door' },
  ]);
  wall(out, level, south, a, b, platform, eaveS, [
    { x: 0.03, y: platform + 0.041, w: 2.73, h: 2.35, type: 'double' },
  ]);
  const eave = Math.min(eaveN, eaveS);
  wall(out, level, east, -d, -c, platform, eave, [
    { x: -0.62, y: platform + 0.031, w: 1.04, h: 2.46, type: 'door' },
  ]);
  wall(out, level, west, c, d, platform, eave, [
    { x: -1.14, y: 1.95, w: 1.06, h: 1.21, parts: 3 },
    { x: 1.35, y: 1.95, w: 1.23, h: 1.21, parts: 3 },
  ]);
  for (const [F, lo, hi, r] of [
    [east, -d, -c, -ridgeV],
    [west, c, d, ridgeV],
  ]) {
    const y0 = eave - 0.001,
      gy = roofY(c),
      sy = roofY(d);
    const [leftElev, rightElev] = F === east ? [sy, gy] : [gy, sy];
    const pts = [
      [lo, y0],
      [hi, y0],
      [hi, rightElev],
      [r, high],
      [lo, leftElev],
    ];
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[0], pts[i], pts[i + 1]].map(([u, v]) => F.P(u, v, 0));
      if (Math.hypot(...b.map((x, j) => x - c[j])) > 0.0002) tri(out, 'siding', a, b, c, tint.wood);
    }
  }
  opening(out, level, east, { x: -0.19, y: 3.52, w: 1.69, h: 0.68, parts: 6, overlay: true });
  if (level > 0) {
    for (const [u, F, w] of [
      [a, west, 1],
      [b, east, -1],
    ]) {
      const [p, q] = [c, d].map((x) => x * w).sort((a, b) => a - b);
      for (const x of [p + 0.043, q - 0.043])
        fbox(
          out,
          'trim',
          F,
          x - 0.059,
          x + 0.059,
          platform,
          roofY(x * w) - 0.052,
          0,
          0.045,
          tint.border,
        );
    }
  }
}

function structure(out, level) {
  box(out, 'slab', a, b, stockBottom, platform, c, c + 0.51, tint.cement);
  box(out, 'slab', a, b, stockBottom, platform, d - 0.41, d, tint.cement);
  for (const u of [-5.6, -2.7, 0, 2.8, 5.64]) {
    box(
      out,
      'slab',
      u - 0.35,
      u + 0.35,
      stockBottom,
      platform,
      -0.36,
      0.2,
      fade(tint.cement, 0.89),
    );
  }
  box(out, 'slab', a, b, platform - 0.29, platform, c, d, tint.cement);

  const [left, end] = [-6.78, 5.14],
    [front, back] = [c - 1.24, c + 0.024];
  box(out, 'loading', left, end, stockBottom, platform, front, back, tint.darkSage, true);
  const toe = 7.65;
  const A = P(end, platform, front),
    B = P(toe, rampLow, front),
    C = P(toe, rampLow, back),
    D = P(end, platform, back);
  quad4(out, 'loading', A, D, C, B, tint.sage);
  quad4(
    out,
    'loading',
    P(toe, stockBottom, front),
    P(end, stockBottom, front),
    A,
    B,
    tint.darkSage,
  );
  quad4(out, 'loading', P(end, stockBottom, back), P(toe, stockBottom, back), C, D, tint.darkSage);
  box(out, 'slab', toe - 0.14, toe + 0.008, stockBottom, rampLow, front, back, tint.cement);
  if (level > 0) {
    for (const u of [-5.88, -3.97, -1.95, -0.02, 1.95, 3.83]) {
      box(
        out,
        'trim',
        u - 0.042,
        u + 0.042,
        stockBottom + 0.118,
        platform - 0.006,
        front - 0.036,
        front + 0.005,
        fade(tint.sage, 0.95),
      );
      box(
        out,
        'trim',
        u - 0.29,
        u + 0.31,
        platform - 0.273,
        platform - 0.036,
        front - 0.041,
        front - 0.012,
        tint.sage,
      );
    }
  }
  if (level > 2) {
    for (const u of [-5.88, -3.97, -1.95, -0.02, 1.95, 3.83]) {
      box(
        out,
        'metal',
        u + 0.12,
        u + 0.19,
        platform - 0.17,
        platform - 0.13,
        front - 0.053,
        front - 0.037,
        fade(tint.iron, 0.87),
      );
    }
  }
  if (level > 1) {
    for (let i = 1; i < 30; i++) {
      const u = mix(left, end, i / 30);
      box(
        out,
        'loading',
        u - 0.008,
        u + 0.008,
        platform,
        platform + 0.007,
        front + 0.012,
        back - 0.016,
        fade(tint.sage, 0.88),
      );
    }
    // Low-contrast tread joints on the photographed timber loading ramp.
    for (let i = 1; i < 14; i++) {
      const t = i / 14,
        u = mix(end, toe, t),
        h = mix(platform, rampLow, t);
      beam(
        out,
        'loading',
        P(u, h + 0.004, front + 0.039),
        P(u, h + 0.004, back - 0.036),
        0.016,
        0.013,
        fade(tint.sage, 0.88),
      );
    }
  }
}

function roofline(out, level) {
  const { west: u0, east: u1, north: v0, south: v1 } = canopy;
  const y0 = roofY(v0),
    y1 = roofY(v1);
  const [A, B, C, D, L, R] = [
    P(u0, y1, v1),
    P(u1, y1, v1),
    P(u1, y0, v0),
    P(u0, y0, v0),
    P(u0, high, ridgeV),
    P(u1, high, ridgeV),
  ];
  quad4(out, 'roof', A, B, R, L, tint.roof);
  quad4(out, 'roof', C, D, L, R, fade(tint.roof, 0.92));
  for (const [p, q] of [
    [A, L],
    [B, R],
    [C, R],
    [D, L],
    [A, B],
    [C, D],
  ])
    beam(out, 'trim', p, q, 0.113, 0.154, tint.border);
  beam(out, 'roof', L, R, 0.086, 0.089, fade(tint.roof, 0.95));
  for (const [p, q] of [
    [R, C],
    [L, D],
  ])
    beam(out, 'trim', p, q, 0.055, 0.074, fade(tint.oxidation, 0.96));
  if (level > 0) {
    for (const u of [-6.95, -4.72, -2.49, -0.23, 2.14, 4.5, 6.84]) {
      beam(
        out,
        'trim',
        P(u, 2.49, c - 0.015),
        P(u, y0 - 0.108, v0 + 0.085),
        0.104,
        0.162,
        tint.border,
      );
      beam(
        out,
        'trim',
        P(u, roofY(c) - 0.157, c),
        P(u, y0 - 0.182, v0 + 0.076),
        0.091,
        0.133,
        tint.oxidation,
      );
    }
    beam(
      out,
      'metal',
      P(u0 + 0.04, y0 - 0.041, v0 - 0.02),
      P(u1 - 0.02, y0 - 0.041, v0 - 0.02),
      0.047,
      0.05,
      tint.iron,
    );
    const bend = P(b - 0.28, y0 - 0.265, c - 0.059);
    beam(out, 'metal', P(b - 0.28, y0 - 0.041, v0 - 0.026), bend, 0.054, 0.054, tint.iron);
    beam(out, 'metal', bend, P(b - 0.28, platform + 0.185, c - 0.059), 0.054, 0.054, tint.iron);
  }
}

function model(out, level) {
  structure(out, level);
  mainWalls(out, level);
  roofline(out, level);
}
export const buildSkyline = outward((out) => model(out, 0));
export const buildDistrict = outward((out) => model(out, 1));
export const buildStreet = outward((out) => model(out, 2));
export const buildCloseup = outward((out) => model(out, 3));
export const buildMaster = buildCloseup;
