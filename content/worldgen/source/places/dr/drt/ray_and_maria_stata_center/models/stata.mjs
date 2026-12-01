/** Offset brick and stainless masses along MIT's Vassar Street. */
import {
  loft,
  normalFor,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', metallic: 0, roughness: 0.85 },
  zinc: { slot: 'wall', graph: 'metal_stainless', metallic: 0.41, roughness: 0.51 },
  paint: { slot: 'wall', graph: 'metal_painted', metallic: 0.16, roughness: 0.63 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.27, roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.18, roughness: 0.34 },
  base: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.84 },
};

const brick = rgb('aa7760');
const russet = rgb('9c624e');
const golden = rgb('c6a65a');
const yellow = rgb('cfb363');
const silver = ['a5afb0', 'c0c4be', '99a5aa', 'b2b9b7', '858f94'].map(rgb);
const glass = ['4e6b75', '648087', '56767c', '729195'].map(rgb);
const frame = rgb('748487');
const base = rgb('a6a59c');
const gray = rgb('7f8a83');

const forms = [
  {
    center: [-37, -12],
    size: [28, 32],
    slot: 'brick',
    floors: [2, 14, 26, 38],
    tips: [
      [0, 0],
      [-2, 3],
      [-0.6, 2],
      [4, 1],
    ],
    phase: 1,
    roof: 40.9,
  },
  {
    center: [-30, 16],
    size: [28, 24],
    slot: 'zinc',
    floors: [6, 15, 25, 38.45],
    tips: [
      [0, 0],
      [3, -1],
      [-1, 5],
      [-4.5, 8],
    ],
    phase: 2,
    roof: 43,
  },
  {
    center: [-9, 20],
    size: [16, 23],
    slot: 'zinc',
    floors: [0.5, 8, 15.5, 20.3],
    tips: [
      [0, 0],
      [2.5, -1],
      [-4, 1],
      [-2.2, 5],
    ],
    phase: 3,
    roof: 22.1,
  },
  {
    center: [28, -13],
    size: [31, 32],
    slot: 'brick',
    floors: [1.2, 13, 26, 39],
    tips: [
      [0, 0],
      [-3.1, -0.5],
      [0.7, 1],
      [3.5, -1.5],
    ],
    phase: 4,
    roof: 41.1,
  },
  {
    center: [37, 18],
    size: [25, 22],
    slot: 'zinc',
    floors: [4.0, 13, 23, 34.5],
    tips: [
      [0, 0],
      [3, 2],
      [0.3, -1],
      [3.6, 3.3],
    ],
    phase: 5,
    roof: 42,
  },
  {
    center: [21, 18.6],
    size: [18, 20],
    slot: 'brick',
    floors: [0.4, 7, 16.4, 27.1],
    tips: [
      [0, 0],
      [1, 1.8],
      [-2.8, 1],
      [-2.9, 6],
    ],
    phase: 6,
    roof: 29.9,
  },
  {
    center: [8.2, -18],
    size: [17, 19],
    slot: 'zinc',
    floors: [4.2, 12, 20.4, 28.3],
    tips: [
      [0, 0],
      [-1, -1],
      [3.3, 0],
      [5.0, -3],
    ],
    phase: 7,
    roof: 34.2,
  },
  {
    center: [-43, 29.8],
    size: [14.5, 14.5],
    slot: 'brick',
    floors: [0.55, 9, 15, 24],
    tips: [
      [0, 0],
      [-1.2, -0.5],
      [0, 2],
      [2, 3.1],
    ],
    phase: 8,
    roof: 27.1,
  },
];

function ring(form, i) {
  const [x, z] = form.center;
  const [dx, dz] = form.tips[i];
  const size = i === 2 ? 1.02 : i === 3 ? 0.89 : 1;
  const angle = ((form.phase % 3) - 1) * 0.055 + 0.033 * i;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const half = form.size.map((value) => value * 0.5 * size);
  return [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ].map(([u, v], corner) => {
    const a = u * half[0] + 1.35 * Math.sin(form.phase + corner * 2 + i * 1.7);
    const b = v * half[1] + 1.46 * Math.cos(form.phase * 2 + corner + i * 0.8);
    return [x + dx + a * c - b * s, form.floors[i], z + dz + a * s + b * c];
  });
}

function face(out, slot, points, tint) {
  for (const indices of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const p = indices.map((i) => points[i]);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  }
}

function shell(out, detail, form) {
  const rows = form.floors.map((_, i) => ring(form, i));
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1];
    const b = rows[i];
    for (let e = 0; e < a.length; e++) {
      const k = (e + 1) % a.length;
      const normal = normalFor(a[e], a[k], b[k]);
      const p = (u, v, offset = 0) =>
        a[e].map((base, axis) => {
          const lo = base * (1 - u) + a[k][axis] * u;
          const hi = b[e][axis] * (1 - u) + b[k][axis] * u;
          return lo * (1 - v) + hi * v + normal[axis] * offset;
        });
      const pane = (slot, u0, u1, v0, v1, tint, offset = 0) =>
        face(
          out,
          slot,
          [p(u0, v0, offset), p(u1, v0, offset), p(u1, v1, offset), p(u0, v1, offset)],
          tint,
        );
      const tone =
        form.slot === 'zinc'
          ? silver[(i + e + form.phase) % silver.length]
          : i === 1
            ? russet
            : brick;
      for (let col = 0; col < detail.joints; col++) {
        const u0 = col / detail.joints;
        const u1 = (col + 1) / detail.joints;
        pane(
          form.slot,
          u0,
          u1,
          0,
          1,
          form.slot === 'zinc' && col % 4 === 0 ? silver[(e + col) % silver.length] : tone,
        );
        if (detail.joints >= 7 && form.slot === 'zinc' && col > 0)
          pane('trim', u0, u0 + 0.004, 0, 1, silver[4], 0.018);
      }
      if (detail.windows === 0) continue;
      for (let j = 0; j < detail.windows; j++) {
        const s = (j + 0.33) / detail.windows;
        const width = (form.slot === 'zinc' ? 0.32 : 0.46) / detail.windows;
        const top = i % 2 ? 0.74 : 0.62;
        pane('glass', s, s + width, 0.23, top, glass[(j + e) % glass.length], 0.095);
        if (detail.windows >= 4) pane('trim', s, s + width, 0.442, 0.49, frame, 0.105);
      }
    }
  }
  const points = rows.at(-1);
  const [x, z] = form.center;
  const cap = [x + form.tips.at(-1)[0] + 3.1, form.roof, z + form.tips.at(-1)[1] - 3.6];
  for (let e = 0; e < points.length; e++) {
    const p = [cap, points[e], points[(e + 1) % points.length]];
    out.addTriangle(
      form.slot === 'zinc' ? 'zinc' : 'roof',
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0.5, 1],
        [0, 0],
        [1, 0],
      ],
      form.slot === 'zinc' ? silver[(e + form.phase) % silver.length] : gray,
    );
  }
}

function drum(out, slot, size, center, y, top, n, tint) {
  loft(
    out,
    slot,
    [
      radialRing(y, size, size * 0.88, n, center),
      radialRing(top, size * 0.96, size * 0.845, n, center),
    ],
    tint,
  );
}

function ground(out, detail) {
  box(out, 'base', [-57.3, 0, -36.2], [52.6, 0.57, 41.7], base);
  box(out, 'brick', [-50.4, 0.49, -31.3], [47.7, 8.86, 24.5], brick);
  box(out, 'glass', [-33.5, 0.51, 24.1], [33.8, 5.86, 31.48], glass[0]);
  box(out, 'roof', [-35.6, 5.79, 24.13], [35.5, 6.58, 33.21], gray);
  drum(out, 'paint', 6.8, [-13.34, 29.8], 1.1, 15.07, detail.ring, yellow);
  drum(out, 'paint', 7.04, [-13.34, 29.8], 14.7, 15.89, detail.ring, golden);
  for (const position of [
    [-1.1, 30.5],
    [7.45, 27.1],
  ]) {
    drum(out, 'zinc', 5.2, position, 3.5, 9.03, detail.ring, silver[1]);
    drum(out, 'glass', 4.92, position, 1.0, 3.9, detail.ring, glass[0]);
  }
  sphere(
    out,
    'glass',
    [-43.9, 9.75, 35.6],
    [3.6, 3, 3.7],
    glass[3],
    detail.ring,
    detail.ring > 10 ? 8 : 4,
  );
  if (detail.windows <= 2) return;
  for (let x = -31.7; x < 33.8; x += 3.2)
    box(out, 'trim', [x, 0.57, 31.43], [x + 0.12, 5.82, 31.55], frame);
}

function build(out, detail) {
  ground(out, detail);
  for (const form of forms) shell(out, detail, form);
}

export const buildSkyline = (out) => build(out, { ring: 8, joints: 1, windows: 0 });
export const buildDistrict = (out) => build(out, { ring: 12, joints: 2, windows: 2 });
export const buildStreet = (out) => build(out, { ring: 18, joints: 4, windows: 3 });
export const buildCloseup = (out) => build(out, { ring: 24, joints: 9, windows: 5 });
