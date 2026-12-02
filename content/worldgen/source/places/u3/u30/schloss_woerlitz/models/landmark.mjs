/** The four-column restored palace, rear belvedere and garden-side stair. */
import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { letterAt } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
const o = site.outline;
const cream = rgb('e5dec9');
const lime = rgb('e3c387');
const sun = rgb('ead29c');
const gravel = rgb('b6a690');
const wood = rgb('75513b');
const glass = rgb('6d8290');
const slate = rgb('515a6b');
const lead = rgb('c0c4c8');
const shadow = rgb('6e6c5e');
const brass = rgb('c9a86a');
const eave = 13.73;
const wall = [o[0], o[8], o[2], o[1]];
const x0 = o[0][0],
  x1 = o[1][0],
  z0 = (o[0][1] + o[1][1]) / 2,
  z1 = (o[2][1] + o[8][1]) / 2;
const row = [-15.5, -12.55, -9.6, -6.65, -3.35, 0, 3.35, 6.65, 9.6, 12.55, 15.5];
const columns = [-4.51, -1.74, 1.74, 4.51];
const porchZ = 15.86;
const stairsY = 1.92;
const archF = wallFace([x0, z1], [x1, z1]);
const frontCentre = (x1 - x0) / 2;
const roofX = (x) => Math.min(12.9, Math.max(-12.9, x));
const xy = (p, y) => [p[0], y, p[1]];

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.88 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.86 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.87 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.66, metallic: 0.17 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.86 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'palace-cool-sash-glazing',
    roughness: 0.27,
    metallic: 0.08,
  },
};

function grade(x, z) {
  const [ox, oz] = site.gradeOrigin;
  const i = Math.floor(x - ox),
    j = Math.floor(z - oz);
  const a = x - ox - i,
    b = z - oz - j,
    g = site.gradeGrid;
  return (
    (g[j][i] * (1 - a) + g[j][i + 1] * a) * (1 - b) +
    (g[j + 1][i] * (1 - a) + g[j + 1][i + 1] * a) * b
  );
}

function hip(out) {
  const ridge = (p) => [roofX(p[0]), eave + 2.12, 0.18];
  for (let i = 0; i < wall.length; i++) {
    const a = wall[i],
      b = wall[(i + 1) % wall.length],
      ra = ridge(a),
      rb = ridge(b);
    tri(out, 'roof', xy(a, eave), xy(b, eave), ra, slate);
    if (ra[0] !== rb[0]) tri(out, 'roof', xy(b, eave), rb, ra, slate);
  }
}

function ledge(out, F, u, y, width, depth = 0.2) {
  fbox(out, 'stone', F, u - width / 2, u + width / 2, y, y + 0.14, -0.02, depth, cream, {
    bottom: false,
  });
}

function sash(out, F, u, y, w, h, tier, pediment = false) {
  opening(out, F, u, y, w, h, {
    glassSlot: 'glass',
    frameSlot: 'stone',
    glass,
    frame: cream,
    frameWidth: tier >= 2 ? 0.14 : 0,
    frameDepth: 0.165,
    d: 0.018,
    sill: tier >= 2,
    mullions: tier >= 2 ? 1 : 0,
    transoms: tier === 3 ? 2 : 0,
    mullionColor: wood,
  });
  if (!pediment) {
    if (tier >= 1) ledge(out, F, u, y + h + 0.051, w + 0.33);
  } else {
    const r = (w + 0.35) / 2,
      low = y + h + 0.237,
      high = low + 0.38;
    tri(out, 'stone', F.P(u - r, low, 0.145), F.P(u + r, low, 0.145), F.P(u, high, 0.145), cream);
    if (tier >= 1) ledge(out, F, u, low - 0.14, w + 0.37, 0.23);
    if (tier >= 2) {
      for (const a of [-r, r])
        beam(out, 'stone', F.P(u + a, low, 0.184), F.P(u, high, 0.184), 0.1, 0.092, cream);
    }
  }
}

function facade(out, F, tier, front, bank) {
  const center = F.length / 2;
  for (const x of bank ? row : [-8.7, -4.4, 0, 4.4, 8.7]) {
    const u = center + x;
    if (!front || x !== 0) sash(out, F, u, 8.2, 1.32, 1.64, tier);
    if (!bank || Math.abs(x) > 4.9 || (!front && x !== 0))
      sash(out, F, u, 2.45, 1.38, 3.0, tier, true);
    if (tier >= 1 && Math.abs(x) > 4.9) sash(out, F, u, 0.48, 1.29, 0.76, tier);
    if (!front && tier >= 1) sash(out, F, u, 11.32, 0.58, 0.43, tier);
  }
  for (const [y, h, depth] of [
    [1.56, 0.16, 0.14],
    [11.0, 0.28, 0.15],
    [12.61, 0.81, 0.22],
    [13.48, 0.25, 0.3],
  ]) {
    if (tier === 0)
      quad4(
        out,
        'stone',
        F.P(-0.12, y, depth),
        F.P(F.length + 0.12, y, depth),
        F.P(F.length + 0.12, y + h, depth),
        F.P(-0.12, y + h, depth),
        cream,
      );
    else
      fbox(out, 'stone', F, -0.12, F.length + 0.12, y, y + h, -0.05, depth, cream, {
        bottom: false,
      });
  }
  if (tier >= 2) {
    const count = Math.round(F.length / 0.44);
    for (let i = 0; i < count; i++) {
      const u = (F.length * (i + 0.5)) / count;
      fbox(out, 'stone', F, u - 0.079, u + 0.079, 13.32, 13.49, 0.16, 0.31, cream, {
        bottom: false,
      });
    }
  }
  if (!front && bank) {
    fbox(out, 'wood', F, center - 1.0, center + 1.0, 1.28, 4.76, -0.01, 0.08, wood);
    ledge(out, F, center, 4.76, 2.26);
    lakeSteps(out, F, center, tier);
  }
}

function lakeSteps(out, F, u, tier) {
  const run = 2.9,
    start = 0.22;
  const count = [2, 5, 12, 16][tier];
  const toe = F.P(u, 0, start + run);
  const low = grade(toe[0], toe[2]);
  for (let i = 0; i < count; i++) {
    const height = 1.28 + ((low - 1.28) * i) / count;
    fbox(
      out,
      'plinth',
      F,
      u - 1.46,
      u + 1.46,
      low - 0.19,
      height,
      start + (run * i) / count - 0.018,
      start + (run * (i + 1)) / count,
      gravel,
      { bottom: false },
    );
  }
  fbox(out, 'stone', F, u - 1.46, u + 1.46, low - 0.2, 1.28, -0.05, start, cream, {
    bottom: false,
  });
  if (tier >= 1) {
    for (const x of [u - 1.57, u + 1.57])
      beam(out, 'stone', F.P(x, 1.48, start), F.P(x, low + 0.31, start + run), 0.27, 0.19, cream);
  }
}

function dedication(out, wall) {
  const text = 'FRANCISCVS PR AEDIF INSTRVXIT LVDOVICAE CONIVGI DIGNISS D';
  const columns = text.length * 8;
  const center = wall.length / 2,
    width = 11.28,
    height = 0.375,
    base = 11.89;
  for (let row = 0; row < 8; row++) {
    let start = -1;
    const position = (x, y) =>
      wall.P(center - width / 2 + (width * x) / columns, base + (height * y) / 8, 0.084);
    for (let col = 0; col <= columns; col++) {
      const on = col < columns && letterAt(text, (col + 0.5) / 8, (row + 0.5) / 8, 0.146);
      if (on && start < 0) start = col;
      if (!on && start >= 0) {
        quad4(
          out,
          'stone',
          position(start, row),
          position(col, row),
          position(col, row + 1),
          position(start, row + 1),
          brass,
        );
        start = -1;
      }
    }
  }
}

function portico(out, tier) {
  const detail = [8, 12, 20, 32][tier];
  for (const x of columns) {
    const profile =
      tier === 0
        ? [
            [stairsY, 0.52, 0.52],
            [2.3, 0.45, 0.45],
            [10.12, 0.37, 0.37],
            [10.83, 0.62, 0.62],
          ]
        : [
            [stairsY, 0.56, 0.56],
            [2.08, 0.55, 0.55],
            [2.28, 0.47, 0.47],
            [10.05, 0.367, 0.367],
            [10.32, 0.394, 0.394],
            [10.44, 0.5, 0.5],
            [10.67, 0.58, 0.58],
            [10.83, 0.63, 0.63],
          ];
    lathe(out, 'stone', [x, porchZ], profile, detail, cream);
    abox(out, 'stone', [x - 0.68, 10.81, porchZ - 0.67], [x + 0.68, 10.99, porchZ + 0.67], cream);
    if (tier >= 2)
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * i) / 4,
          b = a + 0.21;
        const source = [x + 0.416 * Math.cos(a), 10.1, porchZ + 0.416 * Math.sin(a)];
        const top = [x + 0.558 * Math.cos(b), 10.64, porchZ + 0.558 * Math.sin(b)];
        beam(out, 'stone', source, top, 0.135, 0.104, cream);
      }
  }
  const peak = 15.94,
    front = 16.38,
    back = z1 - 0.11;
  abox(out, 'stone', [-6.27, 10.99, back], [6.29, 13.04, front], cream);
  const frieze = wallFace([-6.27, front], [6.29, front]);
  fbox(out, 'stone', frieze, 0.29, frieze.length - 0.29, 11.73, 12.4, 0.008, 0.071, shadow, {
    bottom: false,
  });
  if (tier >= 2) dedication(out, frieze);
  tri(out, 'wall', [-6.29, 13.03, front], [6.31, 13.03, front], [0, peak, front], sun);
  quad4(
    out,
    'roof',
    [-6.29, 13.03, front],
    [0, peak, front],
    [0, peak, back],
    [-6.29, 13.03, back],
    slate,
  );
  quad4(
    out,
    'roof',
    [0, peak, front],
    [6.31, 13.03, front],
    [6.31, 13.03, back],
    [0, peak, back],
    slate,
  );
  for (const x of [-6.3, 6.31])
    beam(
      out,
      'stone',
      [x, 13.12, front + 0.09],
      [0, peak + 0.08, front + 0.09],
      0.245,
      0.285,
      cream,
    );
  const brackets = tier === 1 ? 10 : 25;
  if (tier >= 1)
    for (let i = 0; i < brackets; i++) {
      const u = (frieze.length * (i + 0.5)) / brackets;
      fbox(out, 'stone', frieze, u - 0.081, u + 0.081, 12.79, 12.99, 0.086, 0.243, cream, {
        bottom: false,
      });
    }
  const stair = tier === 0 ? 3 : tier === 1 ? 6 : 14;
  const toe = grade(0, 20.07);
  const span = 20.07 - 16.62;
  for (let i = 0; i < stair; i++) {
    const y = stairsY - (stairsY - toe) * (i / stair);
    const z = 16.62 + (span * i) / stair;
    abox(out, 'plinth', [-4.82, toe - 0.15, z - 0.012], [4.82, y, z + span / stair], gravel);
  }
  abox(out, 'plinth', [-6.25, toe - 0.25, z1 - 0.025], [6.25, stairsY, 16.64], gravel);
  for (const x of [-5.6, 5.6]) {
    abox(out, 'stone', [x - 0.63, toe - 0.17, 16.42], [x + 0.63, stairsY + 0.13, 17.38], cream);
    beam(out, 'stone', [x, stairsY + 0.33, 17.18], [x, toe + 0.76, 20.14], 0.6, 0.23, cream);
  }
  fbox(
    out,
    'wood',
    archF,
    frontCentre - 1.19,
    frontCentre + 1.19,
    stairsY,
    5.76,
    -0.015,
    0.1,
    wood,
  );
  ledge(out, archF, frontCentre, 5.77, 2.69, 0.26);
  for (const x of [-3.35, 3.35]) {
    opening(out, archF, frontCentre + x, 2.62, 1.36, 3.2, {
      head: 'round',
      glassSlot: 'stone',
      frameSlot: 'stone',
      glass: shadow,
      frame: cream,
      frameWidth: tier >= 1 ? 0.16 : 0,
      d: 0.019,
      frameDepth: 0.13,
      sill: tier >= 1,
    });
    if (tier >= 2) {
      const p = archF.P(frontCentre + x, 0, 0.22);
      lathe(
        out,
        'stone',
        [p[0], p[2]],
        [
          [2.69, 0.31, 0.25],
          [2.98, 0.25, 0.21],
          [3.65, 0.22, 0.19],
          [4.08, 0.3, 0.19],
          [4.31, 0.16, 0.16],
          [4.53, 0.135, 0.13],
        ],
        tier === 2 ? 8 : 12,
        cream,
      );
    }
  }
}

function crown(out, tier) {
  const z = -4.58,
    r = 4.48,
    top = 17.25;
  const square = [
    [-r, z - r],
    [-r, z + r],
    [r, z + r],
    [r, z - r],
  ];
  extrude(out, 'stone', square, 14.1, top, cream, { top: true });
  for (let i = 0; i < 4; i++) {
    const F = wallFace(square[i], square[(i + 1) % 4]);
    for (const u of [1.88, 4.48, 7.08]) {
      opening(out, F, u, 14.76, 1.39, 2.0, {
        head: tier === 0 ? 'flat' : 'round',
        glassSlot: 'glass',
        frameSlot: 'stone',
        glass,
        frame: cream,
        frameWidth: tier >= 2 ? 0.12 : 0,
        d: 0.023,
        frameDepth: 0.091,
        sill: tier >= 2,
        mullions: tier >= 2 ? 1 : 0,
      });
    }
    fbox(out, 'stone', F, -0.12, F.length + 0.12, 17.18, 17.4, 0, 0.2, cream, { bottom: false });
    if (tier === 0) {
      quad4(
        out,
        'stone',
        F.P(0.07, 17.73, 0.139),
        F.P(F.length - 0.07, 17.73, 0.139),
        F.P(F.length - 0.07, 18.13, 0.139),
        F.P(0.07, 18.13, 0.139),
        cream,
      );
      continue;
    }
    fbox(out, 'stone', F, 0.07, F.length - 0.07, 17.99, 18.13, 0.06, 0.19, cream, {
      bottom: false,
    });
    const bars = tier === 1 ? 6 : 18;
    for (let j = 0; j < bars; j++) {
      const u = (F.length * (j + 0.5)) / bars;
      fbox(out, 'stone', F, u - 0.051, u + 0.051, 17.38, 18.03, 0.071, 0.143, cream, {
        bottom: false,
      });
    }
  }
  const cupola =
    tier === 0
      ? [
          [17.3, 1.48, 1.48],
          [18.34, 1.48, 1.48],
          [19.06, 0.79, 0.79],
          [19.24, 0.08, 0.08],
        ]
      : [
          [17.28, 1.48, 1.48],
          [17.77, 1.48, 1.48],
          [18.34, 1.48, 1.48],
          [18.77, 1.22, 1.22],
          [19.11, 0.75, 0.75],
          [19.24, 0.08, 0.08],
        ];
  lathe(out, 'metal', [0, z], cupola, [8, 14, 22, 32][tier], lead, { capTop: true });
  for (const [x, z] of [
    [-11.36, -7.1],
    [11.36, -7.1],
    [-11.36, 6.6],
    [11.36, 6.6],
  ]) {
    abox(out, 'wall', [x - 0.61, 14.41, z - 0.51], [x + 0.61, 16.65, z + 0.51], lime);
    if (tier >= 1)
      abox(out, 'stone', [x - 0.7, 16.59, z - 0.64], [x + 0.7, 16.78, z + 0.64], cream);
    abox(out, 'roof', [x - 0.72, 16.77, z - 0.66], [x + 0.72, 16.89, z + 0.66], slate);
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  const bottom = Math.min(...wall.map((p) => grade(...p))) - 0.4;
  extrude(out, 'plinth', wall, bottom, 1.7, cream, { top: false });
  extrude(out, 'wall', wall, 1.7, eave, lime, { top: false });
  hip(out);
  for (let i = 0; i < 4; i++)
    facade(out, wallFace(wall[i], wall[(i + 1) % 4]), tier, i === 1, i % 2 === 1);
  portico(out, tier);
  crown(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
