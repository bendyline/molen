/** Three red granite gables and the lower banking hall at 700 Louisiana. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  trim: { slot: 'trim', graph: 'stone_granite', metallic: 0, roughness: 0.8 },
  cap: { slot: 'roof', graph: 'metal_painted', metallic: 0.32, roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.42 },
};

const granite = rgb('9d7770');
const edge = rgb('ac8276');
const cap = rgb('7e6660');
const copper = rgb('816d5e');
const glass = ['525759', '586063', '626568', '656767'].map(rgb);
const dark = rgb('555457');
const towerParts = [
  { x: -28.0, w: 12.8, z0: -28.6, z1: 8.1, eave: 127.6, peak: 151.1 },
  { x: -4.2, w: 12.1, z0: -29.9, z1: 7.3, eave: 173.5, peak: 195.9 },
  { x: 22.9, w: 16.55, z0: -32.2, z1: 5.8, eave: 205.6, peak: 235.3 },
];

function face(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function frontPanel(out, slot, [x0, y0, z], [x1, y1], tint, side = 1) {
  const p = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ];
  if (side < 0) p.reverse();
  face(out, slot, p, tint);
}

function finial(out, [x, y, z], height, scale) {
  const radius = height * 0.22;
  const levels = [
    [0, 0.78],
    [0.12, 1],
    [0.24, 0.7],
    [1, 0.08],
  ];
  loft(
    out,
    'cap',
    levels
      .filter((_, i) => scale > 3 || i !== 1)
      .map(([h, t]) => radialRing(y + height * h, radius * t, radius * t, scale, [x, z])),
    copper,
  );
}

function gable(out, part, detail) {
  const { x, w, z0, z1, eave, peak } = part;
  const cuts =
    detail.bays < 5
      ? [
          [0, 1],
          [0.48, 0.56],
          [1, 0],
        ]
      : [
          [0, 1],
          [0.16, 0.82],
          [0.31, 0.7],
          [0.47, 0.57],
          [0.52, 0.44],
          [0.69, 0.28],
          [0.83, 0.12],
          [1, 0],
        ];
  const slope = [
    ...cuts
      .slice(1)
      .reverse()
      .map(([u, v]) => [-u, v]),
    ...cuts,
  ].map(([u, v]) => [x + u * w, eave + v * (peak - eave)]);
  for (let i = 1; i < slope.length; i++) {
    const [a, b] = [slope[i - 1], slope[i]];
    for (const [z, s] of [
      [z0, -1],
      [z1, 1],
    ]) {
      const points = [
        [a[0], eave - 0.14, z],
        [b[0], eave - 0.14, z],
        [b[0], b[1] + 0.07, z],
        [a[0], a[1] + 0.07, z],
      ];
      if (s < 0) points.reverse();
      face(out, 'stone', points, granite);
      if (detail.bays > 4)
        beam(out, 'trim', [a[0], a[1], z + 0.15 * s], [b[0], b[1], z + 0.15 * s], 0.38, 0.5, edge);
    }
    face(
      out,
      'cap',
      [
        [a[0], a[1], z0],
        [a[0], a[1], z1],
        [b[0], b[1], z1],
        [b[0], b[1], z0],
      ],
      cap,
    );
  }
  for (const z of [z0, z1]) {
    finial(out, [x, peak - 0.18, z], 2.68, detail.bays < 5 ? 3 : 6);
    if (detail.bays > 4)
      for (const u of [-0.69, -0.31, 0.31, 0.69]) {
        const y = eave + (Math.abs(u) === 0.69 ? 0.28 : 0.7) * (peak - eave);
        finial(out, [x + u * w, y - 0.31, z], 2.56, 5);
      }
  }
}

function shaft(out, part, detail) {
  const { x, w, z0, z1, eave } = part;
  box(out, 'stone', [x - w, -1.6, z0], [x + w, eave + 0.05, z1], granite);
  const count = detail.bays;
  const grid = (extent) =>
    Array.from({ length: count }, (_, i) => ((2 * (i + 1)) / (count + 1) - 1) * extent);
  for (const [z, sign] of [
    [z0 - 0.022, -1],
    [z1 + 0.022, 1],
  ]) {
    for (const [i, u] of grid(w).entries()) {
      const half = (w / (count + 1)) * 0.68;
      frontPanel(
        out,
        'glass',
        [x + u - half, 14.6, z],
        [x + u + half, eave - 1.13],
        glass[i % glass.length],
        sign,
      );
    }
    for (let y = 19; y < eave - 5; y += detail.floorSpacing) {
      frontPanel(
        out,
        'trim',
        [x - w, y, z + sign * 0.03],
        [x + w, y + Math.min(detail.floorSpacing * 0.24, 2.2)],
        granite,
        sign,
      );
    }
  }
  const mid = (z1 + z0) / 2;
  const halfDepth = (z1 - z0) / 2;
  for (const sign of [-1, 1]) {
    const q = x + sign * (w + 0.021);
    const panel = (slot, [s, a], [t, b], tint, offset = 0) => {
      const x = q + sign * offset;
      const p = [
        [x, a, t],
        [x, a, s],
        [x, b, s],
        [x, b, t],
      ];
      if (sign < 0) p.reverse();
      face(out, slot, p, tint);
    };
    for (const [i, p] of grid(halfDepth).entries()) {
      const half = (halfDepth / (count + 1)) * 0.63;
      panel(
        'glass',
        [mid + p - half, 15.1],
        [mid + p + half, eave - 0.85],
        glass[(i + 1) % glass.length],
      );
    }
    for (let y = 18.8; y < eave - 5; y += detail.floorSpacing) {
      panel('trim', [z0, y], [z1, y + Math.min(detail.floorSpacing * 0.24, 2.2)], granite, 0.03);
    }
  }
  gable(out, part, detail);
}

function entryArch(out, detail, { z, facing, r, base, rise, sill }) {
  const entryFace = (out, slot, points, tint) =>
    face(out, slot, facing > 0 ? points : [...points].reverse(), tint);
  const n = Math.max(4, detail.bays);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n;
    const b = (Math.PI * (i + 1)) / n;
    const path = (t, inset) => [-Math.cos(t) * (r + inset), base + Math.sin(t) * (rise + inset)];
    const [p, q, s, t] = [path(a, 0), path(b, 0), path(b, 0.88), path(a, 0.88)];
    entryFace(
      out,
      'trim',
      [
        [...p, z + facing * 0.23],
        [...q, z + facing * 0.23],
        [...s, z + facing * 0.24],
        [...t, z + facing * 0.24],
      ],
      edge,
    );
    entryFace(
      out,
      'glass',
      [
        [p[0], base - 0.14, z + facing * 0.05],
        [q[0], base - 0.14, z + facing * 0.05],
        [...q, z + facing * 0.05],
        [...p, z + facing * 0.05],
      ],
      dark,
    );
  }
  frontPanel(out, 'glass', [-r, sill, z + facing * 0.085], [r, base - 0.05], dark, facing);
  for (const side of [-1, 1]) {
    const c = side * (r + 0.43);
    const outer = z + facing * 0.28;
    const inner = z - facing * 0.95;
    box(
      out,
      'trim',
      [c - 0.47, sill, Math.min(inner, outer)],
      [c + 0.47, base + 0.1, Math.max(inner, outer)],
      edge,
    );
  }
  if (detail.bays > 4)
    for (const u of [-3.3, -1.64, 0, 1.64, 3.3]) {
      frontPanel(
        out,
        'trim',
        [u - 0.05, sill, z + facing * 0.15],
        [u + 0.05, base + 2.55],
        cap,
        facing,
      );
    }
  for (const x of [-0.86, 0.86]) {
    frontPanel(
      out,
      'trim',
      [x - 0.045, sill, z + facing * 0.18],
      [x + 0.045, sill + 2.55],
      edge,
      facing,
    );
  }
  frontPanel(
    out,
    'trim',
    [-1.78, sill + 2.48, z + facing * 0.182],
    [1.78, sill + 2.55],
    edge,
    facing,
  );
}

function bankingHall(out, detail) {
  const hall = { x: 1.0, w: 35.35, z0: 5.62, z1: 33.7, eave: 29.24, peak: 35.6 };
  // The entrance landing meets the public granite approach at the floor of the arch.
  box(out, 'stone', [-40.8, -1.6, 5.21], [-6.65, 1.21, 34.08], granite);
  box(out, 'stone', [6.65, -1.6, 5.21], [39.48, 1.21, 34.08], granite);
  box(out, 'stone', [-6.65, -1.6, 5.21], [6.65, 1.21, 33.57], granite);
  box(out, 'stone', [-6.65, -1.6, 33.57], [6.65, 0.24, 34.08], granite);
  box(out, 'stone', [-34.35, 0.86, hall.z0], [36.35, hall.eave + 0.05, hall.z1], granite);
  gable(out, hall, { ...detail, bays: 3 });
  const z = hall.z1;
  for (let i = -4; i <= 4; i++) {
    if (i === 0) continue;
    const x = i * 7.65;
    frontPanel(out, 'glass', [x - 2.35, 2.8, z + 0.06], [x + 2.35, 25.9], dark);
    if (detail.bays > 4)
      frontPanel(out, 'trim', [x - 2.35, 10.11, z + 0.2], [x + 2.35, 10.37], edge);
  }
  entryArch(out, detail, { z, facing: 1, r: 5.53, base: 16.36, rise: 6.5, sill: 0.24 });
}

function build(out, detail) {
  for (const part of towerParts) shaft(out, part, detail);
  bankingHall(out, detail);
  entryArch(out, detail, { z: -29.91, facing: -1, r: 4.95, base: 13.85, rise: 5.72, sill: -0.12 });
}

export const buildSkyline = (out) => build(out, { bays: 3, floorSpacing: 38 });
export const buildDistrict = (out) => build(out, { bays: 6, floorSpacing: 12 });
export const buildStreet = (out) => build(out, { bays: 8, floorSpacing: 6.5 });
export const buildCloseup = (out) => build(out, { bays: 13, floorSpacing: 4.15 });
