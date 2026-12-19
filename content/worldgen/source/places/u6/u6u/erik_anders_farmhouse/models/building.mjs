import {
  abox,
  fbox,
  quad4,
  tri,
  facade,
  opening,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

// Isolated exterior study. A bounded stock-terrain contact proposal is recorded separately.
export const surfaces = {
  log: { slot: 'wall', graph: 'wood_log', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.86 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  foundation: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  chimney: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.25 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.33, metallic: 0.05 },
};

const C = {
  wall: rgb('843f32'),
  trim: rgb('e3dfcd'),
  roof: rgb('a37b61'),
  stone: rgb('888176'),
  chimney: rgb('c5bba2'),
  metal: rgb('655f52'),
  door: rgb('be8b43'),
  glass: rgb('3b4543'),
};
const X = 7.175,
  Z = 4.7,
  E = 6.55,
  H = 9.2;
const front = facade([0, Z], [1, 0]);

function up(out, slot, points, color) {
  points = points.filter(
    (p, i) => !points.slice(0, i).some((q) => p.every((v, k) => Math.abs(v - q[k]) < 1e-7)),
  );
  const [a, b, c] = points;
  const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (y < 0) points = [...points].reverse();
  if (points.length === 3) tri(out, slot, ...points, color);
  else quad4(out, slot, ...points, color);
}

function window(out, F, u, y, tier, width = 1.13, height = 1.67) {
  if (tier === 0) {
    const q = (w, h, yy, d, col) =>
      quad4(
        out,
        'trim',
        F.P(u - w / 2, yy, d),
        F.P(u + w / 2, yy, d),
        F.P(u + w / 2, yy + h, d),
        F.P(u - w / 2, yy + h, d),
        col,
      );
    q(width + 0.2, height + 0.18, y - 0.07, 0.12, C.trim);
    q(width, height, y, 0.125, C.glass);
    q(0.035, height, y, 0.13, C.trim);
    q(width, 0.035, y + height / 2, 0.13, C.trim);
    return;
  }
  opening(out, F, u, y, width, height, {
    glassSlot: 'glass',
    frameSlot: 'trim',
    glass: C.glass,
    frame: C.trim,
    frameWidth: 0.105,
    frameDepth: 0.14,
    d: 0.13,
    mullions: 1,
    transoms: 2,
  });
  fbox(
    out,
    'trim',
    F,
    u - width / 2 - 0.14,
    u + width / 2 + 0.14,
    y + height + 0.06,
    y + height + 0.16,
    0.1,
    0.23,
    C.trim,
  );
}

function roof(out, tier) {
  const x = X + 0.35,
    z = Z + 0.42,
    ridgeX = X - 1.4,
    hipY = 8.05;
  // Half-hipped ends: the broad gable remains below each small clipped upper hip.
  const hipZ = (z * (H - hipY)) / (H - E);
  const A = [-x, E, z],
    B = [x, E, z],
    Cc = [x, E, -z],
    D = [-x, E, -z];
  const R0 = [-ridgeX, H, 0],
    R1 = [ridgeX, H, 0];
  const L0 = [-x, hipY, hipZ],
    L1 = [-x, hipY, -hipZ];
  const Q0 = [x, hipY, hipZ],
    Q1 = [x, hipY, -hipZ];
  up(out, 'roof', [D, Cc, Q1, R1], C.roof);
  up(out, 'roof', [D, R1, R0, L1], C.roof);
  up(out, 'roof', [L0, L1, R0], C.roof);
  up(out, 'roof', [Q1, Q0, R1], C.roof);

  // Central frontispiece intersects the principal roof. There is no second roof
  // sheet underneath it: the two slopes meet along these exact intersection lines.
  const peakX = -0.32,
    half = 2.2,
    peakY = 8.75;
  const join = (xx) => [
    xx,
    peakY - ((peakY - E) * Math.abs(xx - peakX)) / half,
    (z * (H - (peakY - ((peakY - E) * Math.abs(xx - peakX)) / half))) / (H - E),
  ];
  const J0 = join(peakX - half),
    J1 = join(peakX),
    J2 = join(peakX + half);
  up(out, 'roof', [A, J0, R0, L0], C.roof);
  up(out, 'roof', [J2, B, Q0, R1], C.roof);
  up(out, 'roof', [J0, J1, R0], C.roof);
  up(out, 'roof', [J1, J2, R1, R0], C.roof);
  const F0 = [peakX - half, E, z],
    F1 = [peakX, peakY, z],
    F2 = [peakX + half, E, z];
  up(out, 'roof', [F0, F1, J1, J0], C.roof);
  up(out, 'roof', [F1, F2, J2, J1], C.roof);
  tri(out, 'log', F0, F2, F1, C.wall);
  window(out, facade([0, z], [1, 0]), peakX, E + 0.12, tier, 1.13, 1.46);

  // Opaque soffits and pale classical eave fascia.
  quad4(out, 'trim', [-x, E, -z], [x, E, -z], [x, E, z], [-x, E, z], C.trim);
  for (const s of [-1, 1]) {
    const F = facade([0, s * z], [s, 0]);
    fbox(out, 'trim', F, -x, x, E - 0.19, E - 0.05, 0, 0.08, C.trim);
    if (tier) fbox(out, 'trim', F, -x, x, E - 0.06, E + 0.015, -0.015, 0.14, C.trim);
  }
  for (const s of [-1, 1]) {
    const F = facade([s * X, 0], [0, -s]);
    quad4(out, 'log', F.P(-Z, E), F.P(Z, E), F.P(hipZ, hipY), F.P(-hipZ, hipY), C.wall);
    for (const [a, b] of [
      [
        [-z, E],
        [-hipZ, hipY],
      ],
      [
        [-hipZ, hipY],
        [hipZ, hipY],
      ],
      [
        [hipZ, hipY],
        [z, E],
      ],
    ]) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        length = Math.hypot(dx, dy),
        u = [(-dy / length) * 0.065, (dx / length) * 0.065];
      quad4(
        out,
        'trim',
        F.P(a[0] - u[0], a[1] - u[1], 0.37),
        F.P(b[0] - u[0], b[1] - u[1], 0.37),
        F.P(b[0] + u[0], b[1] + u[1], 0.37),
        F.P(a[0] + u[0], a[1] + u[1], 0.37),
        C.trim,
      );
    }
  }
  for (const [a, b] of [
    [F0, F1],
    [F1, F2],
  ]) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy),
      nx = (-dy / l) * 0.065,
      ny = (dx / l) * 0.065;
    quad4(
      out,
      'trim',
      [a[0] - nx, a[1] - ny, z + 0.035],
      [b[0] - nx, b[1] - ny, z + 0.035],
      [b[0] + nx, b[1] + ny, z + 0.035],
      [a[0] + nx, a[1] + ny, z + 0.035],
      C.trim,
    );
  }
  if (tier >= 2) {
    // Visible ridge tiles; broad roof tiling comes from the metric shared graph.
    for (let xx = -ridgeX; xx < ridgeX; xx += 0.32)
      abox(
        out,
        'roof',
        [xx, H - 0.035, -0.11],
        [Math.min(xx + 0.3, ridgeX), H + 0.09, 0.11],
        C.roof,
      );
  }
}

function farmhouse(out, tier) {
  abox(out, 'foundation', [-X, -0.9, -Z], [X, 0.22, Z], C.stone);
  abox(out, 'log', [-X, 0.2, -Z], [X, E, Z], C.wall);
  const back = facade([0, -Z], [-1, 0]);
  const sides = [facade([-X, 0], [0, 1]), facade([X, 0], [0, -1])];
  for (const y of [0.65, 3.75]) {
    for (const x of [-5.35, -2.65, 0, 2.85, 5.55]) {
      if (y > 1 || x !== 0) window(out, front, x, y, tier);
      window(out, back, x, y, tier);
    }
    for (const F of sides) for (const u of [-2.35, 1.85]) window(out, F, u, y, tier);
  }
  opening(out, front, -0.1, 0.23, 1.37, 2.26, {
    glassSlot: 'door',
    frameSlot: 'trim',
    glass: C.door,
    frame: C.trim,
    frameWidth: 0.13,
    frameDepth: 0.2,
    d: 0.12,
    sill: false,
  });
  fbox(out, 'trim', front, -0.93, 0.73, 2.54, 2.7, 0.02, 0.28, C.trim);
  if (tier) {
    window(out, front, -0.1, 2.31, tier, 1.37, 0.25);
    for (const x of [-0.45, 0.24])
      for (const y of [0.47, 1.28])
        fbox(out, 'door', front, x - 0.22, x + 0.22, y, y + 0.56, 0.145, 0.18, rgb('b7813e'));
    fbox(out, 'door', front, -0.12, -0.08, 0.24, 2.25, 0.16, 0.2, rgb('97662f'));
    for (let x = -0.85; x <= 0.65; x += 0.16)
      fbox(out, 'trim', front, x, x + 0.065, 2.47, 2.56, 0.12, 0.23, C.trim);
  }
  fbox(out, 'foundation', front, -0.95, 0.75, -0.15, 0.17, 0.02, 0.55, C.stone);
  if (tier >= 2) {
    // Small proud log ends, tied to the photographed joints rather than random ornament.
    for (const F of [front, back])
      for (const x of [-X + 0.11, -2.0, 2.35, X - 0.11]) {
        for (let y = 0.25; y < E - 0.1; y += 0.25)
          fbox(out, 'log', F, x - 0.07, x + 0.07, y, y + 0.205, 0.01, 0.085, rgb('7b3b30'));
      }
    for (const F of [front, back])
      for (const x of [-X + 0.07, X - 0.07])
        fbox(out, 'trim', F, x - 0.07, x + 0.07, 0.2, E, 0.08, 0.11, C.wall);
  }
  roof(out, tier);
  for (const x of [-4.05, 3.3]) {
    abox(out, 'chimney', [x - 0.4, 8.5, -0.4], [x + 0.4, 10.1, 0.4], C.chimney);
    abox(out, 'metal', [x - 0.49, 10.08, -0.48], [x + 0.49, 10.2, 0.48], C.metal);
    if (tier >= 1) {
      for (const z of [-0.35, 0.35])
        abox(out, 'metal', [x - 0.035, 10.2, z - 0.025], [x + 0.035, 10.4, z + 0.025], C.metal);
      abox(out, 'metal', [x - 0.54, 10.4, -0.51], [x + 0.54, 10.47, 0.51], C.metal);
    }
  }
  if (tier >= 3)
    for (const F of [front, back])
      for (const x of [-X - 0.2, X + 0.2])
        fbox(out, 'metal', F, x - 0.035, x + 0.035, 0.1, E - 0.1, 0.08, 0.15, C.metal);
}

export const buildSkyline = outward((out) => farmhouse(out, 0));
export const buildDistrict = outward((out) => farmhouse(out, 1));
export const buildStreet = outward((out) => farmhouse(out, 2));
export const buildCloseup = outward((out) => farmhouse(out, 3));
export const buildMaster = buildCloseup;
