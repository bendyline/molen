import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'brick', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};

const tier = (detail, coarse, middle, fine) =>
  detail === 0 ? coarse : detail === 1 ? middle : fine;
const box = (out, slot, x, z, w, d, bottom, top, paint, options) =>
  abox(out, slot, [x - w / 2, bottom, z - d / 2], [x + w / 2, top, z + d / 2], paint, options);

function faces(half) {
  return [
    facade([-half, half], [1, 0]),
    facade([half, -half], [-1, 0]),
    facade([half, half], [0, -1]),
    facade([-half, -half], [0, 1]),
  ];
}

function exportLevels(make) {
  return {
    buildSkyline: (out) => make(out, 0),
    buildDistrict: (out) => make(out, 1),
    buildMaster: (out) => make(out, 2),
  };
}

const pale = rgb('dad0b7'),
  shaft = rgb('bea991'),
  glass = rgb('57666d'),
  dial = rgb('354a55'),
  gold = rgb('af9250'),
  bronze = rgb('80684b');

// The crown's layered masonry and cupola remain recognizable in every level. The 99.1 m
// architectural height ends at the cupola finial, with the temporary flag omitted.
function crown(out, detail) {
  const roof = [
    [85.2, 4.57],
    [94.5, 2.12],
  ].map(([height, half]) => [height, half * Math.SQRT2, half * Math.SQRT2]);
  lathe(out, 'wall', [0, 0], roof, 4, shaft, { rotation: Math.PI / 4, capBottom: true });
  box(out, 'stone', 0, 0, 9.82, 9.82, 84.56, 85.27, pale);
  box(out, 'stone', 0, 0, 4.72, 4.72, 94.47, 95.05, pale);
  if (detail) {
    for (const F of faces(3.55)) {
      quad4(
        out,
        'dark',
        F.P(3.27, 88.0, 0.35),
        F.P(3.83, 88.0, 0.35),
        F.P(3.83, 89.24, 0.02),
        F.P(3.27, 89.24, 0.02),
        dial,
      );
    }
    for (const F of faces(2.31)) {
      for (let i = 0; i < 5; i++) {
        const u = 0.34 + i * 0.98;
        fbox(out, 'stone', F, u - 0.064, u + 0.064, 95.02, 95.65, 0, 0.14, pale);
      }
      fbox(out, 'stone', F, 0.07, 4.55, 95.65, 95.78, 0, 0.14, pale);
    }
  }
  const sides = tier(detail, 6, 8, 12);
  lathe(
    out,
    'stone',
    [0, 0],
    [
      [95.01, 1.43, 1.43],
      [95.21, 1.37, 1.37],
    ],
    sides,
    pale,
  );
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    box(
      out,
      'stone',
      1.04 * Math.cos(angle),
      1.04 * Math.sin(angle),
      0.19,
      0.19,
      95.17,
      98.0,
      pale,
    );
  }
  lathe(
    out,
    'trim',
    [0, 0],
    [
      [97.86, 1.36, 1.36],
      [98.05, 1.37, 1.37],
      [98.45, 1.06, 1.06],
      [98.91, 0.47, 0.47],
      [99.1, 0, 0],
    ],
    sides,
    gold,
    { capBottom: true },
  );
}

function entrances(out, detail) {
  if (!detail) return;
  const base = faces(5.4);
  for (const F of [base[0], base[3]]) {
    const u = 5.4;
    opening(out, F, u, 1.16, 3.65, 7.38, {
      head: 'round',
      frameSlot: 'stone',
      glass,
      frame: pale,
      d: 0.06,
      frameWidth: 0.35,
      frameDepth: 0.21,
      sill: false,
      mullions: 2,
      mullionColor: bronze,
    });
    fbox(out, 'trim', F, u - 1.8, u + 1.8, 3.26, 3.96, 0.11, 0.24, gold);
    fbox(out, 'stone', F, u - 1.92, u + 1.92, 4.08, 4.32, 0.11, 0.3, pale);
    for (let post = -3; post <= 3; post++) {
      const x = u + post * 0.46;
      fbox(out, 'trim', F, x - 0.038, x + 0.038, 4.29, 5.0, 0.24, 0.3, bronze);
    }
    fbox(out, 'trim', F, u - 1.92, u + 1.92, 5.0, 5.1, 0.24, 0.3, bronze);
  }
  // Carry the entrance glazing down across the plinth. A simple paired glazed door with a
  // center stile stands in for the lower revolving entrance whose dimensions are unmeasured.
  for (const [F, center] of [
    [facade([-5.9, 5.6], [1, 0]), 5.9],
    [facade([-5.9, -5.6], [0, 1]), 5.6],
  ]) {
    fbox(out, 'trim', F, center - 1.24, center + 1.24, 0.03, 1.3, 0.025, 0.12, bronze);
    for (const [lo, hi] of [
      [-1.12, -0.05],
      [0.05, 1.12],
    ]) {
      fbox(out, 'glass', F, center + lo, center + hi, 0.12, 1.21, 0.12, 0.16, glass);
    }
  }
}
function make(out, detail) {
  const baseDepth = 11.2;
  box(out, 'base', 0, 0, 11.8, baseDepth, -0.12, 1.14, pale);
  box(out, 'stone', 0, 0, 10.8, 10.8, 1.05, 13.28, rgb('c4baa3'));
  box(out, 'wall', 0, 0, 9.7536, 9.7536, 13.22, 63.75, shaft);
  box(out, 'stone', 0, 0, 10.52, 10.52, 63.47, 64.4, pale);
  box(out, 'wall', 0, 0, 9.88, 9.88, 64.31, 74.35, shaft);
  box(out, 'stone', 0, 0, 11.0, 11.0, 73.95, 75.22, pale);
  box(out, 'wall', 0, 0, 10.2, 10.2, 75.08, 84.75, shaft);
  crown(out, detail);
  entrances(out, detail);

  const front = faces(4.8768);
  const gallery = faces(4.94);
  const cap = faces(5.1);
  const n = tier(detail, 4, 9, 13);
  for (let nside = 0; nside < 4; nside++) {
    const F = front[nside],
      K = cap[nside],
      w = 9.7536,
      u = w / 2;
    for (let floor = 0; floor < n; floor++)
      for (const k of [-1, 0, 1]) {
        const y = 15.1 + floor * (47 / n);
        const w0 = 0.77,
          w1 = 1.22,
          center = u + k * 2.67;
        quad4(
          out,
          'glass',
          F.P(center - w0, y, 0.04),
          F.P(center + w0, y, 0.04),
          F.P(center + w0, y + w1, 0.04),
          F.P(center - w0, y + w1, 0.04),
          glass,
        );
      }
    for (const x of [-2.71, 0, 2.71]) {
      opening(out, gallery[nside], 4.94 + x, 65.39, 1.9, 7.28, {
        head: 'round',
        glassSlot: 'dark',
        frameSlot: 'stone',
        glass: dial,
        frame: pale,
        d: 0.04,
        frameWidth: detail ? 0.18 : 0,
        frameDepth: 0.15,
        sill: false,
      });
    }
    const at = (angle, radius, depth) =>
      K.P(5.1 + Math.cos(angle) * radius, 79.7 + Math.sin(angle) * radius, depth);
    const count = tier(detail, 12, 18, 24);
    const center = K.P(5.1, 79.7, 0.065);
    for (const x of [2.51, 7.57])
      fbox(out, 'stone', K, x, x + 0.12, 77.08, 82.32, 0.015, 0.055, pale);
    for (const y of [77.08, 82.2])
      fbox(out, 'stone', K, 2.63, 7.57, y, y + 0.12, 0.015, 0.055, pale);
    for (let i = 0; i < count; i++) {
      const a = (2 * Math.PI * i) / count;
      const b = (2 * Math.PI * (i + 1)) / count;
      tri(out, 'dark', center, at(a, 2.4384, 0.065), at(b, 2.4384, 0.065), dial);
      quad4(
        out,
        'trim',
        at(a, 2.35, 0.115),
        at(a, 2.48, 0.115),
        at(b, 2.48, 0.115),
        at(b, 2.35, 0.115),
        gold,
      );
    }
    const handPin = K.P(5.1, 79.7, 0.155);
    beam(out, 'trim', handPin, K.P(6.15, 80.82, 0.155), 0.075, 0.045, gold);
    beam(out, 'trim', handPin, K.P(4.95, 81.43, 0.155), 0.09, 0.045, gold);
    if (detail) {
      for (let hour = 0; hour < 12; hour++) {
        const angle = (Math.PI * hour) / 6;
        const left = angle - 0.027;
        const right = angle + 0.027;
        quad4(
          out,
          'trim',
          at(left, 1.94, 0.112),
          at(left, 2.28, 0.112),
          at(right, 2.28, 0.112),
          at(right, 1.94, 0.112),
          gold,
        );
      }
      for (const x of [1.15, w - 1.15])
        beam(out, 'stone', F.P(x, 13.57, 0.03), F.P(x, 63.47, 0.03), 0.32, 0.31, pale);
    }
  }
}
export const { buildSkyline, buildDistrict, buildMaster } = exportLevels(make);
