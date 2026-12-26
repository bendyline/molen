/**
 * Monument du 22 Novembre 1970: a tapering square shaft of stone blocks on a broad pedestal with
 * relief friezes, carrying a soldier, a woman with a raised arm and a boy in dark cast metal. The
 * pedestal stands on a low terrace with a flight of steps to the front. +Z is the front, toward
 * the Palais du Peuple. Proportions come from open photographs, the scale from the 8.6 by 9.6 m
 * pedestal that OpenStreetMap maps (way 39240323).
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.91, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  bronze: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.72, metallic: 0.28 },
};

const block = rgb('aca28d');
const pale = rgb('b8ae98');
const carved = rgb('9a8f7a');
const recess = rgb('857b69');
const dark = rgb('6b6555');
const paving = rgb('b9b2a3');
const riser = rgb('a29a8a');
const metal = rgb('5a584e');
const metalLight = rgb('6a675b');

/** The terrace floor; the pedestal and everything above it is measured from here. */
const T = 1.5;
const BASE = -1.2;

const turns = (hx, hz = hx) => [
  { F: facade([0, hz], [1, 0]), half: hx },
  { F: facade([hx, 0], [0, -1]), half: hz },
  { F: facade([0, -hz], [-1, 0]), half: hx },
  { F: facade([-hx, 0], [0, 1]), half: hz },
];

function block4(out, slot, hx, hz, y0, y1, color, top = true) {
  const F = facade([0, hz], [1, 0]);
  if (top) return fbox(out, slot, F, -hx, hx, y0, y1, -2 * hz, 0, color, { bottom: true });
  for (const { F: G, half } of turns(hx, hz))
    quad4(out, slot, G.P(-half, y0), G.P(half, y0), G.P(half, y1), G.P(-half, y1), color);
}

/** Four sloping faces between two squares. */
function taper(out, slot, h0, y0, h1, y1, color) {
  const a = turns(h0);
  const b = turns(h1);
  for (let i = 0; i < 4; i++)
    quad4(
      out,
      slot,
      a[i].F.P(-h0, y0),
      a[i].F.P(h0, y0),
      b[i].F.P(h1, y1),
      b[i].F.P(-h1, y1),
      color,
    );
}

function terrace(out, detail) {
  const F = facade([0, 14.5], [1, 0]);
  fbox(out, 'concrete', F, -17, 17, BASE, T, -31.5, 0, paving);
  const n = [3, 5, 10][detail];
  for (let i = 0; i < n; i++) {
    const depth = 3.6 / n;
    const y = T - (T * (i + 1)) / (n + 1);
    fbox(out, 'concrete', F, -14, 14, BASE, y, i * depth, (i + 1) * depth, i % 2 ? paving : riser);
  }
  // Low cheek walls end the flight.
  for (const s of [-1, 1]) {
    const u = s < 0 ? [-17, -14] : [14, 17];
    fbox(out, 'concrete', F, u[0], u[1], BASE, T + 0.45, -0.5, 3.7, pale);
  }
}

function frieze(out, F, half, detail) {
  const w = half - 0.55;
  const y0 = T + 0.95;
  const y1 = T + 3.05;
  const quad = (a, b, c, d, e, color, slot = 'stone') =>
    quad4(out, slot, F.P(a, c, e), F.P(b, c, e), F.P(b, d, e), F.P(a, d, e), color);
  quad(-w, w, y0, y1, 0.05, recess);
  if (!detail) return;
  const count = detail === 2 ? 17 : 8;
  const step = (2 * w) / count;
  for (let i = 0; i < count; i++) {
    const u = -w + (i + 0.5) * step;
    const h = 1.55 + 0.22 * ((i * 7) % 3);
    const lean = 0.16 * (((i * 5) % 4) - 1.5);
    const b = step * 0.34;
    const d = i % 2 ? 0.17 : 0.12;
    const body = [
      F.P(u - b, y0 + 0.03, d),
      F.P(u + b * 0.7, y0 + 0.03, d),
      F.P(u + lean + b, y0 + h * 0.55, d),
      F.P(u + lean + b * 0.75, y0 + h * 0.82, d),
      F.P(u + lean - b * 0.75, y0 + h * 0.82, d),
      F.P(u + lean - b, y0 + h * 0.5, d),
    ];
    fan(out, 'stone', body, i % 2 ? carved : dark);
    if (detail < 2) continue;
    const c = [u + lean, y0 + h * 0.93];
    const r = 0.13;
    const head = [0, 1, 2, 3, 4, 5].map((k) => {
      const a = (k / 6) * Math.PI * 2;
      return F.P(c[0] + r * Math.cos(a), c[1] + r * 1.15 * Math.sin(a), d);
    });
    fan(out, 'stone', head, i % 2 ? carved : dark);
    // Raised arms and rifles cross the row.
    const s = i % 3 ? 1 : -1;
    const from = [u + lean, y0 + h * 0.7];
    const to = [u + lean + s * step * 0.85, y0 + h * (0.55 + 0.15 * (i % 4))];
    const p = (q, dy) => F.P(q[0], q[1] + dy, d + 0.05);
    const arm = [p(from, -0.06), p(to, -0.05), p(to, 0.05), p(from, 0.06)];
    fan(out, 'stone', s > 0 ? arm : arm.reverse(), pale);
  }
}

function pedestal(out, detail) {
  block4(out, 'stone', 4.3, 4.8, T - 0.2, T + 0.35, dark);
  block4(out, 'stone', 4.42, 4.92, T + 0.35, T + 0.9, pale);
  block4(out, 'stone', 4.25, 4.75, T + 0.9, T + 3.15, block);
  block4(out, 'stone', 4.4, 4.9, T + 3.15, T + 3.65, pale);
  block4(out, 'stone', 4.2, 4.7, T + 3.65, T + 3.85, block);
  for (const { F, half } of turns(4.25, 4.75)) frieze(out, F, half, detail);
}

const shaftHalf = (y) => 1.42 - ((y - T - 5.0) / 12.3) * 0.28;

function shaft(out, detail) {
  block4(out, 'stone', 1.6, 1.6, T + 3.85, T + 4.65, pale);
  taper(out, 'stone', 1.58, T + 4.65, 1.42, T + 5.0, pale);
  const top = T + 17.3;
  taper(out, 'stone', shaftHalf(T + 5.0), T + 5.0, shaftHalf(top), top, block);
  // The recess and the band of draped cloth under the figures.
  block4(out, 'stone', 1.1, 1.1, top, top + 0.25, recess);
  block4(out, 'stone', 1.27, 1.27, top + 0.25, top + 1.15, pale);
  block4(out, 'stone', 1.13, 1.13, top + 1.15, top + 1.4, dark);
  if (!detail) return;
  const onShaft = (i, y0, y1, w0, w1, d, color) => {
    const a = turns(shaftHalf(y0))[i].F;
    const b = turns(shaftHalf(y1))[i].F;
    quad4(out, 'stone', a.P(-w0, y0, d), a.P(w0, y0, d), b.P(w1, y1, d), b.P(-w1, y1, d), color);
  };
  for (let i = 0; i < 4; i++) {
    // Zigzag band at the foot, the two inscription panels on the front face only.
    const F = turns(1.6)[i].F;
    if (detail === 2)
      for (let k = 0; k < 8; k++) {
        const u = -1.4 + k * 0.35;
        fan(
          out,
          'stone',
          [F.P(u, T + 4.36, 0.04), F.P(u + 0.35, T + 4.36, 0.04), F.P(u + 0.175, T + 4.58, 0.04)],
          carved,
        );
      }
    const G = turns(1.27)[i].F;
    const n = detail === 2 ? 8 : 4;
    const sag = (u) => top + 0.98 - 0.6 * (1 - (u / 1.05) ** 2);
    for (let k = 0; k < n; k++) {
      const a = -1.05 + (2.1 * k) / n;
      const b = -1.05 + (2.1 * (k + 1)) / n;
      quad4(
        out,
        'stone',
        G.P(a, sag(a) - 0.02, 0.07),
        G.P(b, sag(b) - 0.02, 0.07),
        G.P(b, sag(b) + 0.2, 0.07),
        G.P(a, sag(a) + 0.2, 0.07),
        carved,
      );
    }
  }
  onShaft(0, T + 6.7, T + 9.6, 0.98, 0.94, 0.05, carved);
  onShaft(0, T + 14.4, T + 15.9, 0.92, 0.9, 0.05, carved);
  if (detail < 2) return;
  // Rows that stand for the raised letters; the text itself is not reproduced.
  for (const [y, w] of [
    [T + 7.2, 0.72],
    [T + 7.6, 0.74],
    [T + 8.0, 0.66],
    [T + 8.7, 0.66],
    [T + 9.1, 0.62],
    [T + 14.65, 0.76],
    [T + 14.98, 0.16],
    [T + 15.35, 0.8],
  ])
    onShaft(0, y, y + (y > T + 15.2 ? 0.24 : 0.17), w, w, 0.09, dark);
}

/** One standing figure facing +Z: legs or a skirt, a tapering body, arms and a head. */
function figure(out, [x, z], y, h, detail, { skirt = false, stride = 0.3, arms, helmet = false }) {
  const k = h / 3;
  const n = [5, 7, 10][detail];
  const p = (a, b, c) => [x + a * k, y + b * k, z + c * k];
  const limb = (a, b, r, color = metal) =>
    tube(out, 'bronze', a, b, r * k, color, [3, 4, 6][detail]);
  if (skirt)
    lathe(
      out,
      'bronze',
      [x, z],
      [
        [y, 0.52 * k, 0.5 * k],
        [y + 0.7 * k, 0.44 * k, 0.42 * k],
        [y + 1.6 * k, 0.27 * k, 0.24 * k],
      ],
      n,
      metal,
    );
  else {
    limb(p(-0.2, 0, stride), p(-0.16, 1.5, 0), 0.17);
    limb(p(0.22, 0, -stride), p(0.16, 1.5, 0), 0.17);
  }
  lathe(
    out,
    'bronze',
    [x, z],
    [
      [y + 1.35 * k, 0.34 * k, 0.25 * k],
      [y + 1.62 * k, 0.28 * k, 0.21 * k],
      [y + 2.2 * k, 0.42 * k, 0.25 * k],
      [y + 2.5 * k, 0.4 * k, 0.2 * k],
      [y + 2.62 * k, 0.11 * k, 0.11 * k],
    ],
    n,
    metalLight,
    { capBottom: true },
  );
  lathe(
    out,
    'bronze',
    [x, z + 0.03 * k],
    [
      [y + 2.55 * k, 0.09 * k, 0.09 * k],
      [y + 2.7 * k, 0.16 * k, 0.18 * k],
      [y + 2.8 * k, (helmet ? 0.24 : 0.17) * k, (helmet ? 0.26 : 0.19) * k],
      [y + 2.95 * k, (helmet ? 0.17 : 0.13) * k, (helmet ? 0.18 : 0.14) * k],
      [y + 3.03 * k, 0.04 * k, 0.05 * k],
    ],
    n,
    metal,
  );
  for (const [a, b, c] of arms) {
    limb(p(...a), p(...b), 0.105, metalLight);
    limb(p(...b), p(...c), 0.085, metalLight);
  }
}

function group(out, detail) {
  const y = T + 18.7;
  // Rock and drapery between the feet hold the three together.
  lathe(
    out,
    'bronze',
    [0.05, -0.15],
    [
      [y, 0.95, 0.8],
      [y + 0.45, 0.75, 0.6],
      [y + 0.95, 0.3, 0.3],
    ],
    [5, 7, 9][detail],
    metal,
  );
  figure(out, [0.42, -0.05], y, 3.15, detail, {
    stride: 0.22,
    helmet: true,
    arms: [
      [
        [0.4, 2.4, 0],
        [0.62, 1.95, 0.3],
        [0.1, 2.15, 0.55],
      ],
      [
        [-0.4, 2.4, 0],
        [-0.45, 1.9, 0.35],
        [-0.12, 1.85, 0.6],
      ],
    ],
  });
  // The rifle held across the soldier's chest.
  if (detail) tube(out, 'bronze', [0.1, y + 1.75, 0.5], [0.82, y + 3.05, 0.42], 0.055, metal, 4);
  figure(out, [-0.32, -0.4], y, 3.0, detail, {
    skirt: true,
    arms: [
      [
        [-0.38, 2.42, 0],
        [-0.42, 2.95, 0.12],
        [-0.5, 3.62, 0.2],
      ],
      [
        [0.38, 2.4, 0],
        [0.4, 1.9, -0.1],
        [0.3, 1.45, 0.1],
      ],
    ],
  });
  figure(out, [-0.5, 0.42], y, 2.45, detail, {
    stride: 0.42,
    arms: [
      [
        [-0.4, 2.4, 0],
        [-0.55, 1.85, -0.05],
        [-0.35, 1.45, 0.15],
      ],
      [
        [0.4, 2.4, 0],
        [0.5, 1.9, 0.15],
        [0.15, 1.75, 0.5],
      ],
    ],
  });
}

function build(out, detail) {
  terrace(out, detail);
  pedestal(out, detail);
  shaft(out, detail);
  group(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
