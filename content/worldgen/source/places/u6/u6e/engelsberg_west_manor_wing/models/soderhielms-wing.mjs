import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  log: { slot: 'wall', graph: 'wood_log', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.94, metallic: 0.03 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.72, alphaMode: 'OPAQUE' },
};
const { primary: b, porch, datumControls, terrainDatum } = site;
const colors = {
  red: rgb('8e4938'),
  darkRed: rgb('733a2e'),
  cream: rgb('d7d1bd'),
  warm: rgb('c1b7a0'),
  stone: rgb('847d71'),
  iron: rgb('373832'),
  slate: rgb('494b48'),
  wood: rgb('675446'),
  glass: rgb('5d6b67'),
};
const eave = 5.1,
  hips = 6.68,
  ridge = 7.96,
  stackTop = 8.95;
const logTints = ['884534', '934d3a', '8d4a36', '864332', '92503d', '894734'].map(rgb);
const roofTints = ['50534e', '535653', '4d514d', '555754'].map(rgb);
const P = (x, z, y) => [x, y, z];
const rect = (x0, x1, z0, z1) =>
  outwardRing([
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ]);
const panel = (out, role, F, u0, u1, y0, y1, c, d = 0) =>
  quad4(out, role, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), c);
function box(out, role, x0, x1, z0, z1, y0, y1, c) {
  const r = rect(x0, x1, z0, z1);
  extrude(out, role, r, y0, y1, c, { top: false });
  fan(
    out,
    role,
    r.map(([x, z]) => P(x, z, y1)),
    c,
  );
}
function sash(out, F, u, y, w, h, tier) {
  const l = u - w / 2,
    r = u + w / 2;
  panel(out, 'iron', F, l - 0.085, r + 0.085, y - 0.06, y + h + 0.07, colors.iron, 0.019);
  panel(out, 'trim', F, l - 0.06, r + 0.06, y - 0.042, y + h + 0.052, colors.cream, 0.038);
  panel(out, 'glass', F, l + 0.02, r - 0.02, y + 0.018, y + h - 0.02, colors.glass, 0.054);
  if (tier === 0) return;
  for (const a of [l, u, r]) {
    fbox(out, 'trim', F, a - 0.027, a + 0.027, y - 0.029, y + h + 0.04, 0.04, 0.084, colors.cream);
  }
  const cells = tier === 1 ? 2 : 3;
  for (let k = 1; k < cells; k++) {
    const h0 = y + (h * k) / cells;
    panel(out, 'trim', F, l, r, h0 - 0.015, h0 + 0.017, colors.cream, 0.072);
  }
  if (tier >= 2) {
    for (const q of [(l + u) / 2, (r + u) / 2])
      panel(out, 'trim', F, q - 0.012, q + 0.012, y, y + h, colors.cream, 0.069);
    fbox(out, 'trim', F, l - 0.094, r + 0.095, y - 0.085, y - 0.03, 0.022, 0.12, colors.warm);
  }
}
function doors(out, F, u, y, w, h, tier, isGlazed) {
  const l = u - w / 2,
    r = u + w / 2;
  fbox(out, 'trim', F, l - 0.066, r + 0.066, y - 0.02, y + h + 0.061, -0.002, 0.091, colors.cream);
  if (tier === 0) return;
  for (const a of [l, u, r]) {
    panel(out, 'trim', F, a - 0.039, a + 0.039, y, y + h, colors.warm, 0.102);
  }
  for (const v of [u - w * 0.24, u + w * 0.24]) {
    for (let i = 0; i < (isGlazed ? 2 : 3); i++) {
      const bottom = y + 0.14 + i * (isGlazed ? 0.64 : 0.57);
      panel(
        out,
        'trim',
        F,
        v - w * 0.176,
        v + w * 0.176,
        bottom,
        bottom + 0.37,
        colors.warm,
        0.105,
      );
      if (tier >= 2)
        panel(
          out,
          'trim',
          F,
          v - w * 0.146,
          v + w * 0.146,
          bottom + 0.035,
          bottom + 0.335,
          colors.cream,
          0.108,
        );
    }
    if (isGlazed)
      panel(
        out,
        'glass',
        F,
        v - w * 0.16,
        v + w * 0.16,
        y + h - 0.49,
        y + h - 0.15,
        colors.glass,
        0.108,
      );
  }
  fbox(out, 'iron', F, u + 0.036, u + 0.12, y + 0.98, y + 1.04, 0.101, 0.137, colors.iron);
}
function elevations(out, tier) {
  const r = rect(b.x0, b.x1, b.z0, b.z1);
  const bell = [1.91, 4.69, 7.63, 10.51, 13.17];
  const lowerDoor = 0.67,
    courtDoor = 1.17;
  box(out, 'stone', b.x0, b.x1, b.z0, b.z1, b.base, 0.5, colors.stone);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    panel(out, 'log', F, 0, F.length, 0.47, eave, colors.red);
    if (tier >= 2) {
      for (let k = 0; k < 27; k++) {
        const y = 0.5 + 0.168 * k;
        panel(
          out,
          'log',
          F,
          0.11,
          F.length - 0.11,
          y,
          y + 0.125,
          logTints[(k + i * 3) % logTints.length],
          0.012,
        );
      }
    }
    for (const u of [0.107, F.length - 0.11]) {
      fbox(out, 'trim', F, u - 0.119, u + 0.119, 0.48, eave, -0.025, 0.101, colors.darkRed);
    }
    fbox(out, 'trim', F, 0, F.length, eave - 0.16, eave, -0.06, 0.236, colors.warm);
    if (tier > 0 && i % 2 === 0) {
      for (const u of [0.34, F.length - 0.34]) {
        beam(
          out,
          'iron',
          F.P(u, 0.35, 0.115),
          F.P(u, eave - 0.47, 0.115),
          0.078,
          0.069,
          colors.iron,
        );
        beam(
          out,
          'iron',
          F.P(u, eave - 0.47, 0.115),
          F.P(u + 0.17, eave - 0.07, 0.288),
          0.078,
          0.069,
          colors.iron,
        );
      }
    }
    if (i === 0) {
      for (const u of bell) sash(out, F, u, 3.0, 1.27, 1.24, tier);
      for (const u of [bell[0], bell[1], bell[3], bell[4]]) sash(out, F, u, 1.06, 1.29, 1.25, tier);
      doors(out, F, F.length / 2, lowerDoor, 1.48, 2.09, tier, true);
    } else if (i === 2) {
      for (const u of [1.65, 3.72, F.length - 3.72, F.length - 1.65])
        sash(out, F, u, 2.29, 1.12, 1.38, tier);
      for (const u of [F.length / 2 - 1.34, F.length / 2 + 1.34])
        doors(out, F, u, courtDoor, 1.42, 2.19, tier, false);
    } else {
      const u = [F.length * 0.21, F.length * 0.495, F.length * 0.783];
      for (const center of u) sash(out, F, center, 3.02, 1.17, 1.23, tier);
      for (const center of u) sash(out, F, center, 1.0, 1.22, 1.1, tier);
    }
  }
}
function roofRing(y, w, l) {
  return [
    [-w, -l],
    [-w, l],
    [w, l],
    [w, -l],
  ].map(([x, z]) => P(x, z, y));
}
function slope(out, tier, a, b) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    quad4(out, 'roof', a[i], a[j], b[j], b[i], roofTints[i]);
    if (tier < 2) continue;
    const width = Math.hypot(a[j][0] - a[i][0], a[j][2] - a[i][2]);
    const n = Math.round(width / (tier === 2 ? 1.17 : 0.62));
    for (let k = 1; k < n; k++) {
      const lerp = (v, w) => v.map((p, q) => p + ((w[q] - p) * k) / n + (q === 1 ? 0.023 : 0));
      beam(out, 'roof', lerp(a[i], a[j]), lerp(b[i], b[j]), 0.033, 0.024, roofTints[(i + k) % 4]);
    }
  }
}
function dormer(out, tier, side, z) {
  const F = facade([side * 4.96, z], [0, -side]);
  const foot = 5.58,
    timber = 6.76,
    head = 7.26;
  fbox(out, 'roof', F, -0.77, 0.77, foot - 0.06, timber, -1.15, 0.015, colors.slate);
  fbox(out, 'trim', F, -0.8, 0.8, foot, timber, -0.058, 0.07, colors.cream);
  const a = F.P(-0.93, timber - 0.011, 0.14),
    c = F.P(0.93, timber - 0.011, 0.14),
    mid = F.P(0, head, 0.14);
  const faceLeft = F.P(-0.809, timber - 0.022, 0.071),
    faceRight = F.P(0.809, timber - 0.022, 0.071),
    facePeak = F.P(0, head - 0.016, 0.071);
  tri(out, 'trim', faceLeft, faceRight, facePeak, colors.cream);
  quad4(out, 'trim', mid, a, faceLeft, facePeak, colors.warm);
  quad4(out, 'trim', c, mid, facePeak, faceRight, colors.warm);
  const tail = [F.P(-0.82, 6.75, -1.2), F.P(0, 6.985, -1.2), F.P(0.82, 6.75, -1.2)];
  quad4(out, 'roof', a, mid, tail[1], tail[0], colors.slate);
  quad4(out, 'roof', mid, c, tail[2], tail[1], colors.slate);
  sash(out, facade([side * 5.04, z], [0, -side]), 0, foot + 0.16, 1.08, 0.9, tier);
  if (tier > 0) {
    beam(out, 'trim', a, mid, 0.067, 0.064, colors.warm);
    beam(out, 'trim', mid, c, 0.067, 0.064, colors.warm);
  }
}
function roof(out, tier) {
  const outside = roofRing(eave - 0.021, b.x1 + 0.3, b.z1 + 0.3);
  const inner = roofRing(eave - 0.022, b.x1 - 0.16, b.z1 - 0.16);
  for (let i = 0; i < outside.length; i++) {
    const j = (i + 1) % outside.length;
    quad4(out, 'trim', outside[j], outside[i], inner[i], inner[j], colors.warm);
  }
  const knee = roofRing(hips, 4.32, 6.04),
    top = roofRing(ridge, 0.061, 2.43);
  slope(out, tier, outside, knee);
  slope(out, tier, knee, top);
  beam(out, 'roof', P(0, -2.48, ridge), P(0, 2.48, ridge), 0.135, 0.08, colors.slate);
  for (const side of [-1, 1]) for (const z of [-2.83, 2.83]) dormer(out, tier, side, z);
  for (const z of [-1.98, 1.98]) {
    box(out, 'lime', -0.3, 0.36, z - 0.29, z + 0.31, 7.11, stackTop - 0.095, colors.cream);
    box(out, 'iron', -0.35, 0.41, z - 0.37, z + 0.39, stackTop - 0.12, stackTop, colors.iron);
  }
}
function stairs(out, tier) {
  const west = facade([b.x0, 0], [0, 1]);
  const low = datumControls.souterrainDoorGround - terrainDatum - 0.13;
  const east = facade([b.x1, 0], [0, -1]);
  const court = datumControls.courtDoorGround - terrainDatum - 0.14;
  for (let i = 0; i < 5; i++) {
    const p = i / 4;
    fbox(
      out,
      'stone',
      west,
      -1.22 + 0.085 * p,
      1.22 - 0.085 * p,
      low - 0.035,
      0.13 + p * 0.45,
      0.0,
      1.58 - 0.985 * p,
      colors.stone,
    );
  }
  fbox(out, 'stone', west, -0.89, 0.89, 0.579, 0.669, -0.01, 0.39, colors.stone);
  const platform = 1.13;
  box(out, 'trim', porch.x0, porch.x1, porch.z0, porch.z1, platform - 0.17, platform, colors.wood);
  for (let i = 0; i < 8; i++) {
    const p = i / 7;
    fbox(
      out,
      'trim',
      east,
      -1.16,
      1.16,
      court - 0.03,
      0.12 + p * 0.99,
      1.18,
      3.05 - p * 1.61,
      colors.wood,
    );
  }
  for (const z of [-2.74, 2.74]) {
    box(
      out,
      'stone',
      porch.x1 - 0.46,
      porch.x1 + 0.014,
      z - 0.228,
      z + 0.228,
      court - 0.08,
      0.27,
      colors.stone,
    );
    box(
      out,
      'trim',
      porch.x1 - 0.232,
      porch.x1 - 0.036,
      z - 0.104,
      z + 0.1,
      0.26,
      platform - 0.15,
      colors.wood,
    );
    box(
      out,
      'trim',
      porch.x1 - 0.2,
      porch.x1 - 0.035,
      z - 0.078,
      z + 0.078,
      platform,
      3.97,
      colors.cream,
    );
    for (const y of [platform, 3.79])
      box(out, 'trim', porch.x1 - 0.23, porch.x1, z - 0.113, z + 0.11, y, y + 0.15, colors.warm);
    const inside = z < 0 ? z + 0.23 : z - 0.23;
    box(
      out,
      'trim',
      porch.x0 + 0.1,
      porch.x1 - 0.135,
      inside - 0.24,
      inside + 0.24,
      platform,
      1.58,
      colors.darkRed,
    );
    if (tier >= 2) {
      const side = z < 0 ? -1 : 1;
      beam(
        out,
        'trim',
        P(porch.x1 - 0.147, z, 3.59),
        P(porch.x1 - 0.147, z - side * 0.33, 3.98),
        0.08,
        0.07,
        colors.cream,
      );
    }
  }
  const a = P(porch.x0 - 0.04, porch.z0 - 0.18, 4.31);
  const b0 = P(porch.x1 + 0.1, porch.z0 - 0.18, 3.98);
  const c = P(porch.x1 + 0.1, porch.z1 + 0.18, 3.98);
  const d = P(porch.x0 - 0.04, porch.z1 + 0.18, 4.31);
  quad4(out, 'roof', a, d, c, b0, colors.slate);
  quad4(out, 'trim', a, b0, c, d, colors.warm);
  if (tier === 0) return;
  for (const z of [-0.99, 0.99]) {
    beam(out, 'iron', P(b.x0 - 1.39, z, 0.63), P(b.x0 - 0.09, z, 1.33), 0.046, 0.041, colors.iron);
    for (const q of [0.15, 0.58, 0.96]) {
      const x = b.x0 - 1.39 + q * 1.3;
      beam(
        out,
        'iron',
        P(x, z, 0.21 + 0.37 * q),
        P(x, z, 0.63 + 0.7 * q),
        0.034,
        0.034,
        colors.iron,
      );
    }
  }
  for (const z of [-1.07, 1.07]) {
    beam(out, 'trim', P(b.x1 + 3.0, z, 0.78), P(b.x1 + 1.34, z, 1.97), 0.1, 0.085, colors.wood);
    for (const q of [0, 0.48, 0.98]) {
      const x = b.x1 + 3 - q * 1.63;
      beam(
        out,
        'trim',
        P(x, z, 0.13 + q * 1.0),
        P(x, z, 0.78 + q * 1.19),
        0.074,
        0.073,
        colors.wood,
      );
    }
  }
}
function build(out, tier) {
  elevations(out, tier);
  roof(out, tier);
  stairs(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
