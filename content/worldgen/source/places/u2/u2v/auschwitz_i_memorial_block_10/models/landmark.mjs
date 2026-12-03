import {
  abox,
  facade,
  fbox,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'muted historic glass',
    roughness: 0.5,
  },
};
const brick = rgb('b58c82'),
  roof = rgb('655853'),
  stone = rgb('95958a'),
  frame = rgb('66574e'),
  cover = rgb('363b36'),
  iron = rgb('737c79'),
  glass = rgb('3c4849'),
  doorTint = rgb('89574b');
const xmin = -22.4,
  xmax = 22.4,
  zmin = -6.7,
  zmax = 6.7,
  eave = 8.45,
  ridge = 11.95;
const court = facade([0, zmax], [1, 0]),
  outside = facade([0, zmin], [-1, 0]),
  front = facade([xmin, 0], [0, 1]),
  rear = facade([xmax, 0], [0, -1]);
const box = (out, slot, lo, hi, col) => abox(out, slot, lo, hi, col, { bottom: false });
function roofAndGables(out, tier) {
  for (const F of [front, rear])
    tri(out, 'brick', F.P(-6.7, eave), F.P(6.7, eave), F.P(0, ridge), brick);
  quad4(
    out,
    'roof',
    [xmax + 0.22, eave, zmin - 0.23],
    [xmin - 0.22, eave, zmin - 0.23],
    [xmin - 0.22, ridge + 0.04, 0],
    [xmax + 0.22, ridge + 0.04, 0],
    roof,
  );
  quad4(
    out,
    'roof',
    [xmin - 0.22, eave, zmax + 0.23],
    [xmax + 0.22, eave, zmax + 0.23],
    [xmax + 0.22, ridge + 0.04, 0],
    [xmin - 0.22, ridge + 0.04, 0],
    roof,
  );
  for (const z of [zmin - 0.27, zmax + 0.27])
    box(out, 'metal', [xmin - 0.24, eave - 0.12, z - 0.065], [xmax + 0.24, eave, z + 0.065], iron);
  if (tier)
    box(out, 'roof', [xmin - 0.23, ridge - 0.01, -0.11], [xmax + 0.23, ridge + 0.14, 0.11], roof);
  for (let i = 0; i < 7; i++) {
    const x = -16.5 + i * 5.5,
      z = -1.1,
      y = ridge - ((ridge - eave) * Math.abs(z)) / (6.7 + 0.23);
    box(out, 'brick', [x - 0.39, y - 0.23, z - 0.36], [x + 0.39, y + 1.05, z + 0.36], brick);
    if (tier)
      box(
        out,
        'stone',
        [x - 0.47, y + 0.97, z - 0.44],
        [x + 0.47, y + 1.13, z + 0.44],
        rgb('72746d'),
      );
    if (tier > 1)
      box(
        out,
        'metal',
        [x - 0.28, y + 1.131, z - 0.25],
        [x + 0.28, y + 1.15, z + 0.25],
        rgb('323733'),
      );
  }
}
function pane(out, F, u, y, w, h, tier, covered = false) {
  opening(out, F, u, y, w, h, {
    glassSlot: covered ? 'timber' : 'glass',
    frameSlot: 'timber',
    glass: covered ? cover : glass,
    frame,
    frameWidth: tier > 1 ? 0.065 : 0,
    frameDepth: 0.08,
    sill: false,
    mullions: tier > 1 && !covered ? 1 : 0,
    transoms: tier > 1 && !covered ? 2 : 0,
    d: 0.025,
  });
  if (tier) {
    fbox(out, 'stone', F, u - w / 2 - 0.1, u + w / 2 + 0.1, y - 0.11, y - 0.035, 0, 0.17, stone);
    fbox(
      out,
      'stone',
      F,
      u - w / 2 - 0.12,
      u + w / 2 + 0.12,
      y + h + 0.03,
      y + h + 0.24,
      0.01,
      0.08,
      stone,
    );
  }
  if (covered) {
    if (tier > 1) {
      const n = y < 4 ? 6 : 9;
      for (let j = 0; j < n; j++)
        fbox(
          out,
          'timber',
          F,
          u - w / 2 + 0.015,
          u + w / 2 - 0.015,
          y + 0.015 + (j * h) / n,
          y + ((j + 1) * h) / n - 0.015,
          0.042,
          0.073,
          cover.map((v) => v * (0.93 + 0.025 * (j % 4))),
        );
    }
    if (tier > 2)
      for (const edge of [-1, 1])
        fbox(
          out,
          'timber',
          F,
          u + edge * (w / 2 - 0.055) - 0.035,
          u + edge * (w / 2 - 0.055) + 0.035,
          y + 0.02,
          y + h - 0.02,
          0.074,
          0.095,
          frame,
        );
  } else if (tier > 2 && y < 4) {
    for (let j = 0; j < 5; j++)
      fbox(
        out,
        'metal',
        F,
        u - w / 2 + 0.1 + (j * (w - 0.2)) / 4 - 0.014,
        u - w / 2 + 0.1 + (j * (w - 0.2)) / 4 + 0.014,
        y + 0.03,
        y + h - 0.03,
        0.12,
        0.15,
        iron,
      );
  }
}
function entrance(out, F, tier) {
  const base = 0.82;
  opening(out, F, 0, base, 1.85, 2.8, {
    glassSlot: 'metal',
    frameSlot: 'timber',
    glass: doorTint,
    frame,
    frameWidth: tier ? 0.11 : 0,
    frameDepth: 0.12,
    sill: false,
    d: 0.035,
  });
  if (tier) {
    fbox(out, 'stone', F, -1.1, 1.1, 3.67, 3.94, 0, 0.17, stone);
    opening(out, F, 0, 2.98, 1.7, 0.59, {
      glassSlot: 'glass',
      frameSlot: 'timber',
      glass,
      frame,
      frameWidth: 0.05,
      frameDepth: 0.08,
      sill: false,
      mullions: tier > 1 ? 5 : 0,
      d: 0.07,
    });
  }
  const n = tier ? 5 : 2;
  for (let i = 0; i < n; i++)
    fbox(
      out,
      'stone',
      F,
      -1.35,
      1.35,
      -0.35,
      (base * (i + 1)) / n,
      (1.85 * (n - i - 1)) / n,
      (1.85 * (n - i)) / n,
      stone,
    );
  if (tier)
    for (const side of [-1, 1])
      fbox(out, 'brick', F, side * 1.5 - 0.13, side * 1.5 + 0.13, -0.3, 0.8, 0, 1.85, brick);
  if (tier > 1) {
    fbox(out, 'metal', F, -0.023, 0.023, base, 2.94, 0.09, 0.12, frame);
    fbox(out, 'metal', F, -0.92, 0.92, 1.75, 1.82, 0.09, 0.13, frame);
    fbox(out, 'metal', F, 0.12, 0.38, 1.55, 1.6, 0.11, 0.19, iron);
    identity(out, F, 1.65, 3.0, tier);
  }
}
function identity(out, F, u, y, tier) {
  fbox(out, 'metal', F, u - 0.31, u + 0.31, y - 0.28, y + 0.28, 0.035, 0.08, rgb('303734'));
  const ink = rgb('dfded0');
  fbox(out, 'metal', F, u - 0.18, u - 0.145, y - 0.12, y + 0.18, 0.081, 0.09, ink);
  for (const [a, b, c, d] of [
    [0.015, 0.16, -0.12, -0.08],
    [0.015, 0.16, 0.14, 0.18],
    [0.015, 0.05, -0.12, 0.18],
    [0.125, 0.16, -0.12, 0.18],
  ])
    fbox(out, 'metal', F, u + a, u + b, y + c, y + d, 0.081, 0.09, ink);
  if (tier > 2) {
    fbox(out, 'metal', F, u - 0.21, u + 0.21, y + 0.48, y + 0.9, 0.025, 0.39, rgb('303734'));
    fbox(out, 'stone', F, u - 0.16, u + 0.16, y + 0.54, y + 0.84, 0.391, 0.403, rgb('cfcec4'));
  }
}
function build(out, tier) {
  box(
    out,
    'stone',
    [xmin - 0.015, -0.5, zmin - 0.015],
    [xmax + 0.015, 0.48, zmax + 0.015],
    rgb('7c7d73'),
  );
  box(out, 'brick', [xmin, 0.45, zmin], [xmax, eave, zmax], brick);
  roofAndGables(out, tier);
  for (const F of [court, outside])
    for (let i = 0; i < 13; i++) {
      const u = (i - 6) * 3.25;
      pane(out, F, u, 1.55, 1.32, 1.65, tier, F === court);
      pane(out, F, u, 5.22, 1.35, 2.45, tier, F === court);
      if (tier > 1 && F === outside && i % 2 === 0) pane(out, F, u, 0.04, 0.7, 0.38, 1);
    }
  for (const F of [front, rear]) {
    entrance(out, F, tier);
    for (const u of [-3.65, 3.65]) pane(out, F, u, 1.55, 1.32, 1.65, tier);
    for (const u of [-3.65, 0, 3.65]) pane(out, F, u, 5.22, 1.35, 2.45, tier);
  }
  if (tier)
    for (const F of [front, rear])
      for (const u of [-6.45, 6.45])
        fbox(out, 'metal', F, u - 0.055, u + 0.055, -0.2, eave, 0.04, 0.15, iron);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
