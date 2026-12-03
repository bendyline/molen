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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.86 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dark muted historic window glazing',
    roughness: 0.48,
  },
};
const brick = rgb('a59690'),
  patch = rgb('ab9b93'),
  tile = rgb('655e60'),
  stone = rgb('96968b'),
  frame = rgb('746955'),
  iron = rgb('626760'),
  glass = rgb('39403d');
const xmin = -22.38,
  xmax = 22.38,
  zmin = -6.77,
  zmax = 6.78,
  eave = 8.55,
  ridge = 11.95;
const court = facade([0, zmin], [-1, 0]),
  outside = facade([0, zmax], [1, 0]),
  front = facade([xmin, 0], [0, 1]),
  rear = facade([xmax, 0], [0, -1]);
function box(out, slot, lo, hi, col) {
  abox(out, slot, lo, hi, col, { bottom: false });
}
function hip(out) {
  const a = [xmin - 0.23, eave, zmin - 0.23],
    b = [xmax + 0.23, eave, zmin - 0.23],
    c = [xmax + 0.23, eave, zmax + 0.23],
    d = [xmin - 0.23, eave, zmax + 0.23],
    l = [xmin + 6.75, ridge, 0],
    r = [xmax - 6.75, ridge, 0];
  quad4(out, 'roof', b, a, l, r, tile);
  quad4(out, 'roof', d, c, r, l, tile);
  tri(out, 'roof', a, d, l, tile);
  tri(out, 'roof', c, b, r, tile);
  box(out, 'metal', [xmin - 0.26, eave - 0.13, zmin - 0.3], [xmax + 0.26, eave, zmin - 0.17], iron);
  box(out, 'metal', [xmin - 0.26, eave - 0.13, zmax + 0.17], [xmax + 0.26, eave, zmax + 0.3], iron);
}
function pane(out, F, u, y, w, h, tier, { small = false } = {}) {
  opening(out, F, u, y, w, h, {
    glassSlot: 'glass',
    frameSlot: 'timber',
    glass,
    frame,
    frameWidth: tier > 1 ? 0.065 : 0,
    frameDepth: 0.07,
    sill: false,
    mullions: tier > 1 && !small ? 1 : 0,
    transoms: tier > 1 && !small ? 2 : 0,
    d: 0.024,
  });
  if (tier > 0)
    fbox(out, 'stone', F, u - w / 2 - 0.08, u + w / 2 + 0.08, y - 0.11, y - 0.035, 0, 0.15, stone);
  if (tier > 1) {
    fbox(
      out,
      'brick',
      F,
      u - w / 2 - 0.12,
      u + w / 2 + 0.12,
      y + h + 0.05,
      y + h + 0.28,
      0.015,
      0.08,
      brick,
    );
  }
  if (tier > 2 && !small) {
    for (let i = 0; i < 6; i++) {
      const x = u - w / 2 + 0.09 + (i * (w - 0.18)) / 5;
      fbox(out, 'metal', F, x - 0.017, x + 0.017, y + 0.03, y + h - 0.03, 0.14, 0.175, iron);
    }
    for (const v of [0.35, 0.72])
      fbox(
        out,
        'metal',
        F,
        u - w / 2,
        u + w / 2,
        y + v * h - 0.018,
        y + v * h + 0.018,
        0.14,
        0.175,
        iron,
      );
  }
}
function door(out, F, u, tier, base = 1.0) {
  opening(out, F, u, base, 1.8, 2.65, {
    glassSlot: 'timber',
    frameSlot: 'brick',
    glass: rgb('3f3b32'),
    frame: brick,
    frameWidth: tier > 0 ? 0.13 : 0,
    frameDepth: 0.16,
    sill: false,
    d: 0.04,
  });
  if (tier > 1) {
    fbox(out, 'timber', F, u - 0.9, u + 0.9, base + 2.12, base + 2.2, 0.08, 0.15, frame);
    fbox(out, 'timber', F, u - 0.035, u + 0.035, base, base + 2.6, 0.08, 0.15, frame);
  }
}
function steps(out, F, u, tier, base = 1) {
  const count = tier === 0 ? 2 : 6,
    depth = 1.95;
  for (let i = 0; i < count; i++) {
    const d0 = ((count - i - 1) * depth) / count,
      d1 = ((count - i) * depth) / count;
    fbox(out, 'stone', F, u - 1.45, u + 1.45, -0.32, (base * (i + 1)) / count, d0, d1, stone);
  }
  if (tier > 1)
    for (const side of [-1, 1]) {
      fbox(
        out,
        'brick',
        F,
        u + side * 1.64 - 0.15,
        u + side * 1.64 + 0.15,
        -0.25,
        0.85,
        0,
        1.95,
        brick,
      );
    }
}
function build(out, tier) {
  box(
    out,
    'stone',
    [xmin - 0.015, -0.45, zmin - 0.015],
    [xmax + 0.015, 0.42, zmax + 0.015],
    rgb('7f7f75'),
  );
  box(out, 'brick', [xmin, 0.4, zmin], [xmax, eave, zmax], brick);
  hip(out);
  // The exact mapped southwest projection is a low service access, not another full-height wing.
  box(out, 'stone', [-1.25, -0.35, zmax], [1.25, 0.35, 8.5], stone);
  const bays = 13;
  for (const F of [court, outside])
    for (let i = 0; i < bays; i++) {
      const u = (i - (bays - 1) / 2) * 3.25;
      if (F === court && Math.abs(u + 2) < 1.3) {
        door(out, F, -1.98, tier, 0.7);
        steps(out, F, -1.98, tier, 0.7);
      } else pane(out, F, u, 1.45, 1.25, 2.05, tier);
      // Brick-infilled upper openings with the surviving small high windows visible in daylight.
      if (tier > 0)
        quad4(
          out,
          'brick',
          F.P(u - 0.66, 4.62, 0.012),
          F.P(u + 0.66, 4.62, 0.012),
          F.P(u + 0.66, 7.85, 0.012),
          F.P(u - 0.66, 7.85, 0.012),
          patch,
        );
      pane(out, F, u, 7.05, 0.92, 0.85, tier, { small: true });
      if (tier > 1) fbox(out, 'stone', F, u - 0.67, u + 0.67, 4.58, 4.66, 0.01, 0.1, rgb('7f7d6d'));
      if (tier > 1 && (F === court || i % 2 === 0) && !(F === court && Math.abs(u + 2) < 1.3)) {
        fbox(out, 'stone', F, u - 0.62, u + 0.62, -0.3, 0.82, 0.03, 0.82, stone);
        const a = F.P(u - 0.62, 0.82, 0.82),
          b = F.P(u + 0.62, 0.82, 0.82),
          c = F.P(u + 0.62, 1.15, 0.03),
          d = F.P(u - 0.62, 1.15, 0.03);
        quad4(out, 'stone', a, b, c, d, stone);
        tri(out, 'stone', F.P(u - 0.62, 0.82, 0.03), a, d, stone);
        tri(out, 'stone', b, F.P(u + 0.62, 0.82, 0.03), c, stone);
      }
    }
  for (const F of [front, rear]) {
    door(out, F, 0, tier);
    steps(out, F, 0, tier);
    pane(out, F, 0, 5.25, 1.6, 2.1, tier);
  }
  for (let i = 0; i < 7; i++) {
    const x = -15.6 + i * 5.2,
      z = -1.35,
      roof = ridge - ((ridge - eave) * Math.abs(z)) / (6.78 + 0.23);
    box(out, 'brick', [x - 0.4, roof - 0.25, z - 0.37], [x + 0.4, roof + 1.1, z + 0.37], brick);
    if (tier > 0)
      box(
        out,
        'brick',
        [x - 0.5, roof + 0.98, z - 0.47],
        [x + 0.5, roof + 1.17, z + 0.47],
        rgb('93857e'),
      );
    if (tier > 1)
      box(
        out,
        'metal',
        [x - 0.28, roof + 1.171, z - 0.25],
        [x + 0.28, roof + 1.185, z + 0.25],
        rgb('393c35'),
      );
  }
  if (tier > 0) {
    for (const F of [front, rear])
      for (const u of [-6.5, 6.5])
        fbox(out, 'metal', F, u - 0.06, u + 0.06, -0.2, eave, 0.07, 0.18, rgb('8a9291'));
  }
  if (tier > 1) {
    // Small '11' identity plate beside the public doorway, with pale upright numeral strokes.
    fbox(out, 'metal', front, 1.34, 1.66, 3.09, 3.46, 0.025, 0.08, rgb('363d39'));
    for (const u of [1.43, 1.56])
      fbox(out, 'metal', front, u - 0.015, u + 0.015, 3.14, 3.4, 0.081, 0.092, rgb('deded1'));
    fbox(out, 'metal', front, -4.55, -3.78, 1.9, 3.2, 0.025, 0.065, rgb('3f4e49'));
    // One restrained roof access light follows the ordinary front photograph.
    quad4(
      out,
      'metal',
      [-18.45, 10.645, -0.4],
      [-18.45, 10.645, 0.4],
      [-17.5, 11.108, 0.4],
      [-17.5, 11.108, -0.4],
      rgb('899594'),
    );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
