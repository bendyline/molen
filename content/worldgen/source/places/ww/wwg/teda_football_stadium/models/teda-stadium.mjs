/** TEDA Football Stadium's oval roof, bowed cable masts and pitch. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.52, metallic: 0.19 },
  fabric: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.14 },
  grass: { localRef: 'palette:#ffffed', slot: 'wall', roughness: 0.94, metallic: 0 },
};

const tau = 2 * Math.PI;
const roof = [0.852, 0.875, 0.854];
const steel = [0.683, 0.726, 0.719];
const anchorGray = [0.556, 0.58, 0.572];
const metal = [0.619, 0.654, 0.639];
const wall = [0.577, 0.586, 0.555];
const glass = [0.254, 0.387, 0.411];
const field = [0.303, 0.46, 0.244];
const blue = [0.295, 0.379, 0.543];
const rose = [0.525, 0.317, 0.338];
const turfStripe = [0.326, 0.49, 0.265];
const white = [0.851, 0.865, 0.787];
const tint = (c, k) => c.map((v) => v * k);

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}
const signedPow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);

function rim(theta, y, rx, rz, p = 0.77) {
  return [rx * signedPow(Math.cos(theta), p), y, rz * signedPow(Math.sin(theta), p)];
}

function fieldLines(out, tier) {
  box(out, 'grass', [-57.1, 0, -37.7], [57.1, 0.19, 37.7], field);
  const count = tier === 'master' ? 12 : tier === 'district' ? 8 : 4;
  for (let i = 0; i < count; i += 2) {
    const x = -52.5 + (105 * i) / count;
    box(out, 'grass', [x, 0.19, -34], [x + 105 / count, 0.196, 34], turfStripe);
  }
  for (const side of [-1, 1]) {
    box(out, 'grass', [-52.5, 0.196, side * 34 - 0.057], [52.5, 0.204, side * 34 + 0.057], white);
    box(out, 'grass', [side * 52.5 - 0.057, 0.196, -34], [side * 52.5 + 0.057, 0.204, 34], white);
    if (tier === 'skyline') continue;
    box(
      out,
      'grass',
      [Math.min(side * 52.5, side * 36), 0.196, -20.16 - 0.057],
      [Math.max(side * 52.5, side * 36), 0.204, -20.16 + 0.057],
      white,
    );
    box(
      out,
      'grass',
      [Math.min(side * 52.5, side * 36), 0.196, 20.16 - 0.057],
      [Math.max(side * 52.5, side * 36), 0.204, 20.16 + 0.057],
      white,
    );
    box(out, 'grass', [side * 36 - 0.057, 0.196, -20.16], [side * 36 + 0.057, 0.204, 20.16], white);
  }
  box(out, 'grass', [-0.057, 0.196, -34], [0.057, 0.204, 34], white);
  const ring = tier === 'master' ? 32 : tier === 'district' ? 20 : 12;
  for (let i = 0; i < ring; i++) {
    const a = (tau * i) / ring;
    const b = (tau * (i + 1)) / ring;
    panel(
      out,
      'grass',
      [
        rim(a, 0.205, 9.1, 9.1, 1),
        rim(b, 0.205, 9.1, 9.1, 1),
        rim(b, 0.205, 9.24, 9.24, 1),
        rim(a, 0.205, 9.24, 9.24, 1),
      ],
      white,
    );
  }
}

function bowl(out, tier) {
  const master = tier === 'master';
  const skyline = tier === 'skyline';
  const count = master ? 62 : skyline ? 20 : 34;
  const rows = master ? 13 : skyline ? 2 : 6;
  const step = -tau / count;
  for (let i = 0; i < count; i++) {
    const a = i * step;
    const b = a + step;
    const face = (slot, y0, y1, x0, x1, z0, z1, color) =>
      panel(
        out,
        slot,
        [rim(a, y0, x0, z0), rim(b, y0, x0, z0), rim(b, y1, x1, z1), rim(a, y1, x1, z1)],
        color,
      );
    face('concrete', 0, 3.1, 107, 107, 79, 79, wall);
    face('glass', 3.1, 12.6, 107, 108.4, 79, 81, glass);
    face('steel', 12.6, 23.82, 108.4, 108.8, 81, 81.8, tint(metal, 0.93 + (i % 8) * 0.018));
    if (!skyline) {
      face('steel', 6.38, 6.72, 108.02, 108.08, 80.35, 80.42, anchorGray);
      face('steel', 10.5, 10.72, 108.43, 108.48, 81.03, 81.09, anchorGray);
    }
    const contour = (t, dt) => [
      57.1 + 35.2 * t,
      37.7 + 29.8 * t,
      0.26 + 21.8 * t + 1.3 * dt * Math.abs(Math.sin((a + b) / 2)),
    ];
    const aisle = i % 8 === 0;
    const rowColor = aisle ? wall : Math.sin((a + b) / 2) > 0.06 ? blue : rose;
    for (let j = 0; j < rows; j++) {
      const [x0, z0, y0] = contour(j / rows, j / rows);
      const [x1, z1, y1] = contour((j + 1) / rows, (j + 1) / rows);
      const inner = (y0, y1, u0, u1, v0, v1, color) =>
        panel(
          out,
          'concrete',
          [rim(b, y0, u0, v0), rim(a, y0, u0, v0), rim(a, y1, u1, v1), rim(b, y1, u1, v1)],
          color,
        );
      inner(y0, y1, x0, x0, z0, z0, wall);
      inner(y1, y1, x0, x1, z0, z1, tint(rowColor, 0.93 + (j % 4) * 0.035));
    }
  }

  const roofP = (ang, depth) => {
    const wave = 2.5 * Math.abs(Math.sin(ang));
    return rim(ang, 25.5 + wave + 3.25 * depth, 108.9 - 23.1 * depth, 82.1 - 29 * depth);
  };
  for (let i = 0; i < count; i++) {
    const a = i * step;
    const b = a + step;
    panel(
      out,
      'fabric',
      [roofP(a, 0), roofP(b, 0), roofP(b, 0.58), roofP(a, 0.58)],
      tint(roof, 0.95 + (i % 4) * 0.013),
    );
    panel(out, 'fabric', [roofP(a, 0.58), roofP(b, 0.58), roofP(b, 1), roofP(a, 1)], roof);
    if (skyline || i % 2 !== 0) continue;
    const p = roofP(a, 1);
    const q = roofP(a, 0);
    tube(out, 'steel', [p[0], p[1] - 0.39, p[2]], [q[0], q[1] - 0.39, q[2]], 0.125, steel, 4);
  }
}

function approach(out, tier) {
  const steps = tier === 'master' ? 18 : tier === 'district' ? 9 : 3;
  for (let i = 0; i < steps; i++) {
    const z = 71.5 + (19 * i) / steps;
    box(out, 'concrete', [-39.7, 0, z], [39.7, 3.62 * (1 - i / steps), z + 19 / steps], wall);
  }
  box(out, 'fabric', [-40.2, 9.7, 74.6], [40.2, 10.18, 84.32], roof);
  for (let i = -4; i <= 4; i++) {
    const x = i * 8.9;
    const s = i % 2 === 0 ? 1 : -1;
    tube(out, 'steel', [x - s * 1.77, 3.58, 81.8], [x + s * 0.54, 9.88, 82.12], 0.29, steel, 4);
    if (tier === 'skyline') continue;
    tube(out, 'steel', [x + s * 1.25, 3.58, 81.8], [x - s * 0.38, 9.88, 82.12], 0.22, steel, 4);
  }
}

function masts(out, tier) {
  const skyline = tier === 'skyline';
  for (const z of [-1, 1]) {
    for (const x of skyline ? [-63, 63] : [-68, -24, 24, 68]) {
      const bow = [
        [x - 2.7, 0.61, z * (77.2 - 0.0017 * x * x)],
        [x - 1.5, 15.3, z * (87.7 - 0.002 * x * x)],
        [x, 29.3, z * (87.2 - 0.002 * x * x)],
        [x + 0.9, 41.6, z * (78.1 - 0.0016 * x * x)],
        [x + 1.7, 49.74, z * (68.8 - 0.0019 * x * x)],
      ];
      tubePath(out, 'steel', bow, skyline ? 0.87 : 0.41, steel, 4);
      if (!skyline) {
        const inner = bow.map(([px, y, pz], i) => [
          px + 3.3 * (1 - i / bow.length),
          y,
          pz - z * (3.1 - i * 0.38),
        ]);
        tubePath(out, 'steel', inner, 0.32, steel, 4);
        for (let i = 0; i < bow.length - 1; i++)
          tube(out, 'steel', bow[i], inner[i + 1], 0.16, steel, 4);
      }
      const last = bow.at(-1);
      tube(out, 'steel', last, [x, 31.1, z * (53.1 - 0.0014 * x * x)], 0.074, anchorGray, 4);
    }
  }
}

function stadium(out, tier) {
  bowl(out, tier);
  fieldLines(out, tier);
  approach(out, tier);
  masts(out, tier);
}

export const buildMaster = (out) => stadium(out, 'master');
export const buildDistrict = (out) => stadium(out, 'district');
export const buildSkyline = (out) => stadium(out, 'skyline');
