import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  facade,
  fan,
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
  log: { slot: 'wall', graph: 'wood_log', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.94, metallic: 0.03 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.74, alphaMode: 'OPAQUE' },
};
const {
  primary: b,
  porch,
  axes: { along, across },
} = site;
const xy = ([u, v]) => [u * along[0] + v * across[0], u * along[1] + v * across[1]];
const P = (u, v, y) => {
  const [x, z] = xy([u, v]);
  return [x, y, z];
};
const centerX = (b.x0 + b.x1) / 2,
  centerZ = (b.z0 + b.z1) / 2;
const white = rgb('d9d2b7'),
  pale = rgb('cfc5ab'),
  chert = rgb('817b70'),
  slate = rgb('414746'),
  red = rgb('8c4836'),
  redShade = rgb('7e3e2b'),
  slim = rgb('56594d'),
  dark = rgb('353632'),
  glass = rgb('626660');
const redTints = ['914a34', '8b4431', '8e462f', '874431', '934c36'].map(rgb);
const roofTints = ['505450', '515453', '4e514e', '575953', '4f534e'].map(rgb);
const ring = (x0, x1, z0, z1) =>
  [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ].map(xy);
const panel = (out, role, F, u0, u1, y0, y1, color, d = 0) =>
  quad4(out, role, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
function box(out, role, x0, x1, z0, z1, y0, y1, color) {
  const r = outwardRing(ring(x0, x1, z0, z1));
  extrude(out, role, r, y0, y1, color, { top: false });
  fan(
    out,
    role,
    r.map(([x, z]) => [x, y1, z]),
    color,
  );
}
function sash(out, F, u, z, w, h, tier) {
  const a = u - w / 2,
    c = u + w / 2;
  panel(out, 'iron', F, a - 0.036, c + 0.036, z - 0.027, z + h + 0.037, dark, 0.019);
  panel(out, 'glass', F, a, c, z, z + h, glass, 0.032);
  if (tier === 0) return;
  for (const x of [a, u, c])
    fbox(out, 'trim', F, x - 0.039, x + 0.039, z - 0.057, z + h + 0.061, 0.021, 0.078, white);
  const bars = tier === 1 ? 2 : 4;
  for (let j = 0; j <= bars; j++) {
    const y = z + (j * h) / bars;
    panel(out, 'trim', F, a, c, y - 0.024, y + 0.024, white, 0.086);
  }
  fbox(out, 'trim', F, a - 0.098, c + 0.098, z - 0.09, z - 0.02, -0.022, 0.123, pale);
}
function door(out, F, mid, y, tier) {
  panel(out, 'trim', F, mid - 0.79, mid + 0.79, y, y + 2.37, white, 0.026);
  if (tier === 0) return;
  for (const x of [mid - 0.81, mid, mid + 0.81])
    fbox(out, 'trim', F, x - 0.032, x + 0.032, y - 0.008, y + 2.37, 0.025, 0.093, pale);
  for (const x of [mid - 0.39, mid + 0.39]) {
    sash(out, F, x, y + 1.37, 0.57, 0.71, tier);
    if (tier > 1)
      for (const yy of [y + 0.13, y + 0.72]) {
        fbox(out, 'trim', F, x - 0.281, x + 0.281, yy, yy + 0.41, 0.035, 0.059, pale);
      }
  }
  fbox(out, 'iron', F, mid + 0.057, mid + 0.124, y + 1.02, y + 1.081, 0.062, 0.099, dark);
}
function block(out, tier) {
  const rr = outwardRing(ring(b.x0, b.x1, b.z0, b.z1));
  box(out, 'stone', b.x0, b.x1, b.z0, b.z1, b.base, 0.5, chert);
  for (let i = 0; i < rr.length; i++) {
    const F = wallFace(rr[i], rr[(i + 1) % rr.length]);
    panel(out, 'log', F, 0, F.length, 0.47, b.eave, red);
    for (const x of [0.16, F.length - 0.16]) {
      fbox(out, 'trim', F, x - 0.127, x + 0.127, 0.46, b.eave, -0.04, 0.11, white);
      if (tier > 1) fbox(out, 'trim', F, x - 0.15, x + 0.15, 0.49, 0.66, -0.041, 0.122, pale);
    }
    if (tier > 1)
      for (let j = 0; j < 17; j++) {
        const y = 0.52 + j * 0.165;
        panel(
          out,
          'log',
          F,
          0.291,
          F.length - 0.291,
          y,
          y + 0.126,
          redTints[(j * 2 + i) % redTints.length],
          0.013 + (j % 2) * 0.001,
        );
      }
    if (tier > 0) fbox(out, 'trim', F, 0, F.length, 3.25, 3.43, -0.018, 0.174, pale);
    fbox(out, 'trim', F, 0, F.length, 3.39, 3.57, -0.026, 0.246, white);
    for (const u of [F.length * 0.237, F.length * 0.764]) sash(out, F, u, 1.16, 1.25, 1.53, tier);
    if (i === 0) door(out, F, F.length * 0.535, 0.44, tier);
    if (i === 2) door(out, F, F.length * 0.53, 0.44, tier);
  }
}
function roofStage(out, tier, lo, upper, slot = 'roof') {
  const form = ([y, w, l]) => [
    P(centerX - w, centerZ - l, y),
    P(centerX - w, centerZ + l, y),
    P(centerX + w, centerZ + l, y),
    P(centerX + w, centerZ - l, y),
  ];
  const a = form(lo),
    b = form(upper);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, a[i], a[j], b[j], b[i], roofTints[i % roofTints.length]);
    if (tier < 2 || slot !== 'roof') continue;
    const length = Math.hypot(a[j][0] - a[i][0], a[j][2] - a[i][2]),
      n = Math.round(length / (tier === 2 ? 1.15 : 0.62));
    for (let k = 1; k < n; k++) {
      const mix = (p, q) =>
        p.map((v, index) => v + ((q[index] - v) * k) / n + (index === 1 ? 0.024 : 0));
      beam(
        out,
        'roof',
        mix(a[i], a[j]),
        mix(b[i], b[j]),
        0.037,
        0.024,
        roofTints[(k + i) % roofTints.length],
      );
    }
  }
}
function dormer(out, tier, side, v) {
  const x = centerX + side * 5.13;
  const F = facade(
    xy([x, v]),
    across.map((a) => a * -side),
  );
  fbox(out, 'roof', F, -0.9, 0.9, 4.08, 5.31, -0.91, 0.085, slate);
  const front = facade(
    xy([x + side * 0.11, v]),
    across.map((a) => a * -side),
  );
  panel(out, 'trim', front, -0.92, 0.92, 4.1, 5.38, white, 0.026);
  sash(out, front, 0, 4.22, 1.14, 0.94, tier);
  const vol = [
    F.P(-0.98, 5.24, 0.18),
    F.P(-0.69, 5.53, 0.18),
    F.P(0, 5.7, 0.18),
    F.P(0.69, 5.53, 0.18),
    F.P(0.98, 5.24, 0.18),
  ];
  fan(out, 'trim', vol.slice().reverse(), white);
  for (let j = 0; j + 1 < vol.length; j++) {
    const a = vol[j],
      b = vol[j + 1],
      c = F.P(-0.98 + (1.96 * (j + 1)) / (vol.length - 1), 5.92, -1.13),
      d = F.P(-0.98 + (1.96 * j) / (vol.length - 1), 5.92, -1.13);
    quad4(out, 'roof', a, b, c, d, slate);
  }
}
function roofs(out, tier) {
  const w = (b.x1 - b.x0) / 2,
    l = (b.z1 - b.z0) / 2;
  roofStage(out, tier, [3.54, w + 0.24, l + 0.26], [5.82, 3.91, 4.83]);
  roofStage(out, tier, [5.8, 3.91, 4.83], [6.21, 3.93, 4.84], 'iron');
  roofStage(out, tier, [6.2, 4.05, 5.0], [7.84, 0.08, 2.62]);
  const eaveRing = (x, z) => [
    P(centerX - x, centerZ - z, 6.199),
    P(centerX - x, centerZ + z, 6.199),
    P(centerX + x, centerZ + z, 6.199),
    P(centerX + x, centerZ - z, 6.199),
  ];
  const outer = eaveRing(4.05, 5);
  const inner = eaveRing(3.918, 4.818);
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    quad4(out, 'roof', outer[j], outer[i], inner[i], inner[j], slate);
  }
  beam(
    out,
    'roof',
    P(centerX, centerZ - 2.7, 7.83),
    P(centerX, centerZ + 2.7, 7.83),
    0.15,
    0.09,
    slate,
  );
  for (const side of [-1, 1]) for (const v of [-3.07, 3.08]) dormer(out, tier, side, v + centerZ);
  for (const [x, z] of [
    [-0.91, -3.08],
    [0.89, 2.98],
  ]) {
    box(
      out,
      'lime',
      centerX + x - 0.36,
      centerX + x + 0.35,
      centerZ + z - 0.33,
      centerZ + z + 0.34,
      6.82,
      8.43,
      white,
    );
    box(
      out,
      'iron',
      centerX + x - 0.39,
      centerX + x + 0.41,
      centerZ + z - 0.39,
      centerZ + z + 0.4,
      8.35,
      8.52,
      slate,
    );
  }
  if (tier > 1) {
    for (const z of [-0.14, 0.36])
      beam(
        out,
        'iron',
        P(centerX - 6.39, centerZ + z, 3.56),
        P(centerX - 4.01, centerZ + z, 6.11),
        0.029,
        0.031,
        dark,
      );
    for (let j = 0; j < 9; j++) {
      const f = j / 8,
        x = centerX - 6.39 + 2.38 * f,
        y = 3.57 + 2.55 * f;
      beam(out, 'iron', P(x, centerZ - 0.15, y), P(x, centerZ + 0.38, y), 0.028, 0.026, dark);
    }
  }
}
function stoop(out, tier) {
  const { x0, x1, z0, z1 } = porch;
  for (let j = 0; j < 3; j++)
    box(
      out,
      'stone',
      x0 - 0.2 + j * 0.234,
      x1 - 0.03,
      z0 + 0.112 * j,
      z1 - 0.11 * j,
      -0.21,
      0.045 + 0.137 * j,
      chert,
    );
  for (const z of [z0 + 0.23, z1 - 0.23]) {
    const p = xy([x0 + 0.25, z]),
      s = tier === 0 ? 5 : 8;
    lathe(
      out,
      'trim',
      p,
      [
        [0.31, 0.13, 0.13],
        [0.42, 0.15, 0.15],
        [0.53, 0.113, 0.113],
        [2.91, 0.104, 0.104],
        [3.06, 0.152, 0.152],
      ],
      s,
      white,
    );
  }
  box(out, 'trim', x0 - 0.012, x1, z0 - 0.084, z1 + 0.085, 3.02, 3.21, white);
  const a = P(x0 - 0.134, z0 - 0.16, 3.19),
    b = P(x0 - 0.134, z1 + 0.16, 3.19),
    c = P(x1, z1 + 0.16, 3.45),
    d = P(x1, z0 - 0.16, 3.45);
  quad4(out, 'roof', a, b, c, d, slate);
  const K = facade(
    xy([bEdge(), centerZ]),
    across.map((v) => -v),
  );
  for (let i = 0; i < 3; i++)
    fbox(
      out,
      'stone',
      K,
      -0.95 + i * 0.1,
      0.95 - i * 0.1,
      -0.13,
      0.09 + i * 0.129,
      0,
      0.91 - i * 0.27,
      chert,
    );
  if (tier > 0) {
    for (const z of [centerZ - 0.67, centerZ + 0.68])
      beam(out, 'iron', P(bEdge() + 0.86, z, 0.47), P(bEdge() + 0.06, z, 1.02), 0.048, 0.04, dark);
  }
}
const bEdge = () => b.x1;
function build(out, tier) {
  block(out, tier);
  roofs(out, tier);
  stoop(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
