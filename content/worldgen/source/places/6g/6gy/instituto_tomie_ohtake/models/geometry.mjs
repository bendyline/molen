/** Aché Cultural complex, with the museum's curved concrete entrance and contrasting office towers. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.82, metallic: 0 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.62, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.52, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85, metallic: 0 },
  blue: {
    slot: 'window',
    localRef: 'palette:#587aab',
    name: 'blue curtain glazing',
    roughness: 0.21,
    metallic: 0.22,
  },
  smoky: {
    slot: 'window',
    localRef: 'palette:#52666c',
    name: 'dark exhibition lobby windows',
    roughness: 0.27,
    metallic: 0.17,
  },
  lavender: {
    slot: 'trim',
    localRef: 'palette:#8f55a2',
    name: 'sweeping purple entrance ribbon',
    roughness: 0.56,
    metallic: 0.04,
  },
  red: {
    slot: 'wall',
    localRef: 'palette:#a44647',
    name: 'wine-red crown and theatre accents',
    roughness: 0.64,
    metallic: 0.03,
  },
};
const concrete = [0.64, 0.62, 0.56];
const shade = [0.47, 0.47, 0.43];
const blue = [0.2, 0.36, 0.57];
const blueShade = [0.16, 0.26, 0.4];
const steel = [0.67, 0.7, 0.68];
const purple = [0.5, 0.23, 0.55];
const red = [0.57, 0.18, 0.2];
const shadow = [0.14, 0.17, 0.18];
const roof = [0.45, 0.46, 0.43];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function mainFrame(y) {
  const t = (y - 10.8) / 77;
  return {
    center: [-10 + 2.4 * Math.sin(t * Math.PI), -10 - 2.3 * t],
    rx: 17.7 - 1.1 * t,
    rz: 11.15 + 1.0 * Math.sin(t * Math.PI),
  };
}

function glassTower(out, detail) {
  const count = { master: 48, district: 30, skyline: 16 }[detail];
  const ring = (y, pad = 0) => {
    const { center, rx, rz } = mainFrame(y);
    return radialRing(y, rx + pad, rz + pad, count, center);
  };
  loft(out, 'blue', [ring(10.8), ring(33), ring(60), ring(82.6)], blue);
  loft(out, 'red', [ring(81.25, 0.13), ring(83.45, 0.13)], red);
  loft(out, 'roof', [ring(83.43, 0.16), ring(84.09, 0.18)], roof);
  loft(
    out,
    'panel',
    [radialRing(84.08, 8.8, 9.7, 12, [-10, -12]), radialRing(85.5, 8.8, 9.7, 12, [-10, -12])],
    shade,
  );
  const stride = detail === 'master' ? 1 : detail === 'district' ? 2 : 6;
  for (let floor = 0; floor < 22; floor += stride) {
    const y = 11.02 + floor * (70.5 / 22);
    loft(out, 'steel', [ring(y, 0.11), ring(y + 0.15, 0.11)], steel, { cap: false });
  }
  if (detail === 'skyline') return;
  const verticalCount = detail === 'master' ? 34 : 13;
  for (let j = 0; j < verticalCount; j++) {
    const a = (-2 * Math.PI * j) / verticalCount;
    const point = (y, theta) => {
      const f = mainFrame(y);
      return [
        f.center[0] + (f.rx + 0.06) * Math.cos(theta),
        y,
        f.center[1] + (f.rz + 0.06) * Math.sin(theta),
      ];
    };
    for (const [y0, y1] of [
      [11, 33],
      [33, 60],
      [60, 81.2],
    ]) {
      const p = [point(y0, a), point(y0, a - 0.011), point(y1, a - 0.011), point(y1, a)];
      face(out, 'steel', p, j % 6 === 0 ? shade : blueShade);
    }
  }
}

function trapezoidTower(out, detail) {
  const ring = (y, r) => [
    [24 - r, y, -28],
    [24 - r, y, -6],
    [24 + r, y, -6],
    [24 + r, y, -28],
  ];
  loft(out, 'panel', [ring(10.2, 7.5), ring(33.2, 12.7)], concrete);
  loft(out, 'roof', [ring(33.12, 12.85), ring(33.77, 12.85)], roof);
  if (detail === 'skyline') return;
  const bays = detail === 'master' ? 8 : 4;
  for (let floor = 0; floor < 6; floor++) {
    const y = 11.75 + floor * 3.49;
    const half = 7.5 + ((y - 10.2) * 5.2) / 23;
    for (let n = 0; n < bays; n++) {
      const x = 24 - half + (2 * half * n) / bays + 0.26;
      const w = (2 * half) / bays - 0.49;
      face(
        out,
        'smoky',
        [
          [x, y, -5.97],
          [x + w, y, -5.97],
          [x + w + 0.29, y + 1.42, -5.97],
          [x - 0.29, y + 1.42, -5.97],
        ],
        shadow,
      );
    }
  }
}

function podiumFront(x) {
  const t = (x + 42) / 81;
  const z = 20.2 + 6.4 * Math.sin(t * Math.PI) - 2.0 * Math.sin(t * 2 * Math.PI);
  const y = 9.4 + 4.35 * Math.sin(t * Math.PI * 0.94) + 1.6 * t;
  return [x, y, z];
}

function entry(out, detail) {
  const samples = { master: 64, district: 36, skyline: 14 }[detail];
  const step = 81 / samples;
  for (let j = 0; j < samples; j++) {
    const p = podiumFront(-42 + j * step);
    const q = podiumFront(-42 + (j + 1) * step);
    const arch = (x) =>
      x <= -20 || x >= 7
        ? 0
        : 6.9 * Math.sqrt(Math.max(0, 1 - ((x + 6.5) * (x + 6.5)) / (13.5 * 13.5)));
    const bottom = (p) => [p[0], 0.28 + arch(p[0]), p[2]];
    const toHall = (p) => [p[0], p[1] - 0.38, p[2] - 4.4];
    const near0 = bottom(p),
      near1 = bottom(q);
    const inside0 = [p[0], near0[1] + 0.03, p[2] - 0.87],
      inside1 = [q[0], near1[1] + 0.03, q[2] - 0.87];
    face(out, 'concrete', [near0, near1, q, p], concrete);
    face(out, 'concrete', [p, q, toHall(q), toHall(p)], shade);
    face(out, 'concrete', [inside0, inside1, near1, near0], shade);
    const ribbon = (p) => {
      const u = (p[0] + 42) / 81;
      return [
        p[0],
        p[1] + 2.2 + 3.5 * Math.sin(u * 2 * Math.PI + 0.7),
        p[2] - 2.6 + 0.62 * Math.cos(u * Math.PI),
      ];
    };
    const r0 = ribbon(p),
      r1 = ribbon(q);
    const upper = ([x, y, z]) => [x, y + 2.8 + 0.95 * Math.cos(x / 23), z - 0.65];
    const back = ([x, y, z]) => [x, y - 0.12, z - 3.2];
    face(out, 'lavender', [r0, r1, upper(r1), upper(r0)], purple);
    face(out, 'lavender', [upper(r0), upper(r1), back(upper(r1)), back(upper(r0))], purple);
    face(out, 'red', [back(upper(r0)), back(upper(r1)), back(r1), back(r0)], red);
    const hallRoof = ([x]) => [x, 10.88, 11.2];
    face(out, 'smoky', [hallRoof(r0), hallRoof(r1), back(r1), back(r0)], shadow);
    const edge = ([x, y, z]) => [x, y, z - 0.28];
    face(out, 'smoky', [back(r0), back(r1), edge(r1), edge(r0)], shadow);
  }
  for (const p of [podiumFront(-42), podiumFront(39)]) {
    const x = p[0];
    box(out, 'concrete', [x - 0.24, 0.2, 11.8], [x + 0.24, p[1], p[2]], concrete);
  }
  box(out, 'smoky', [-22, 0.23, 12], [10, 9.02, 17.6], shadow);
  if (detail === 'skyline') return;
  for (let i = 0; i < 10; i++) {
    const x = -20.6 + i * 2.85;
    box(out, 'steel', [x, 0.35, 17.57], [x + 0.1, 7.2, 17.65], steel);
  }
  for (let i = 0; i < 5; i++) {
    const x = -40 + i * 0.5;
    box(out, 'base', [x, 0, 24 - i * 0.33], [-21, 0.16 * (i + 1), 28.3], shade);
  }
  beam(out, 'steel', [-19.5, 1.2, 26.5], [-19.5, 1.8, 21], 0.057, 0.067, steel);
}

function complex(out, detail) {
  box(out, 'base', [-44, 0, -34], [43, 0.26, 30], shade);
  box(out, 'concrete', [-42, 0.25, -32], [41, 10.85, 12.1], concrete);
  box(out, 'red', [-39, 2, -31], [-26, 16.35, -6.8], red);
  box(out, 'smoky', [-37, 2.5, -32.17], [34, 7.5, -31.8], shadow);
  box(out, 'roof', [-24, 10.8, -30], [40, 11.25, 16], roof);
  glassTower(out, detail);
  trapezoidTower(out, detail);
  entry(out, detail);
}

export const buildModel = (out) => complex(out, 'master');
export const buildDistrict = (out) => complex(out, 'district');
export const buildSkyline = (out) => complex(out, 'skyline');
