import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stucco: { graph: 'stucco', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: { graph: 'stucco', slot: 'trim', roughness: 0.83, metallic: 0 },
  grade: { graph: 'stone_granite', slot: 'foundation', roughness: 0.93, metallic: 0 },
  terrace: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93, metallic: 0 },
  joinery: { graph: 'wood_plain', slot: 'trim', roughness: 0.72, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.53, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.41, metallic: 0.1 },
  flag: {
    localRef: 'palette:#ffffff',
    slot: 'trim',
    roughness: 0.76,
    metallic: 0,
    doubleSided: true,
  },
};

const cream = [0.93, 0.79, 0.52];
const cap = [1, 0.86, 0.62];
const grade = [0.58, 0.46, 0.35];
const terrace = [0.66, 0.59, 0.47];
const wood = [0.065, 0.13, 0.094];
const glass = [0.095, 0.139, 0.119];
const zinc = [0.78, 0.77, 0.65];
const darkGreen = [0.047, 0.16, 0.112];
const mutedRed = [0.25, 0.068, 0.047];
const tierDims = [
  [5.62, 7.98, 2.24, 0.48, 3.8],
  [4.26, 6.02, 1.82, 3.8, 6.8],
  [2.96, 3.93, 1.32, 6.8, 9.48],
  [1.76, 2.06, 0.73, 9.48, 11.05],
];

function octagon(x, z, chamfer) {
  return [
    [-x + chamfer, -z],
    [x - chamfer, -z],
    [x, -z + chamfer],
    [x, z - chamfer],
    [x - chamfer, z],
    [-x + chamfer, z],
    [-x, z - chamfer],
    [-x, -z + chamfer],
  ];
}

/** Draw an edge-aligned solid with the long axis following the octagon parapet. */
function coping(out, a, b, y, width, height, tint) {
  beam(out, 'trim', [a[0], y, a[1]], [b[0], y, b[1]], width, height, tint);
}

function battlements(out, footprint, y, detail, last) {
  for (let edge = 0; edge < footprint.length; edge++) {
    if (edge % 2 !== 0 && detail === 0) continue;
    const a = footprint[edge];
    const b = footprint[(edge + 1) % footprint.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const along = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    coping(out, a, b, y + 0.22, 0.28, 0.44, cream);
    if (detail > 0) coping(out, a, b, y + 0.055, 0.296, 0.068, darkGreen);
    const count = detail === 0 ? 2 : Math.max(1, Math.round(length / (last ? 0.72 : 1.16)));
    for (let t = 0; t < count; t++) {
      const start = along((t + 0.09) / count);
      const end = along((t + 0.57) / count);
      coping(out, start, end, y + 0.56, 0.31, 0.35, cap);
      if (detail > 1) {
        const [x, z] = along((t + 0.33) / count);
        const dx = (b[1] - a[1]) / length;
        const dz = (a[0] - b[0]) / length;
        tube(
          out,
          'trim',
          [x + dx * 0.151, y + 0.59, z + dz * 0.151],
          [x + dx * 0.174, y + 0.59, z + dz * 0.174],
          0.062,
          last || (edge + t) % 2 === 0 ? darkGreen : mutedRed,
          6,
        );
      }
    }
  }
}

function recess(out, a, b, u, y, width, height, detail, isDoor = false) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const r = Math.hypot(dx, dz);
  const normal = [dz / r, 0, -dx / r];
  const center = [a[0] + u * dx, a[1] + u * dz];
  const p = (offset, level, stand) => [
    center[0] + (offset * dx) / r + normal[0] * stand,
    level,
    center[1] + (offset * dz) / r + normal[2] * stand,
  ];
  const face = (slot, w, lo, hi, stand, tint) =>
    quad(
      out,
      slot,
      [p(w / 2, lo, stand), p(-w / 2, lo, stand), p(-w / 2, hi, stand), p(w / 2, hi, stand)],
      normal,
      tint,
    );
  face('joinery', width + 0.12, y - 0.03, y + height + 0.09, 0.023, wood);
  face('glass', width - 0.07, y + (isDoor ? 0.37 : 0.04), y + height - 0.065, 0.032, glass);
  if (detail === 2) {
    beam(out, 'joinery', p(0, y + 0.04, 0.055), p(0, y + height - 0.06, 0.055), 0.044, 0.038, wood);
    for (const t of [0.38, 0.69])
      beam(
        out,
        'joinery',
        p(-width / 2, y + height * t, 0.055),
        p(width / 2, y + height * t, 0.055),
        0.036,
        0.03,
        wood,
      );
  }
}

function tower(out, detail) {
  for (const [index, [x, z, corner, lo, hi]] of tierDims.entries()) {
    const footprint = octagon(x, z, corner);
    prism(out, 'stucco', footprint, lo, hi, cream);
    prism(out, 'trim', octagon(x + 0.1, z + 0.1, corner + 0.08), hi - 0.18, hi + 0.06, cap);
    if (index < 3 || detail > 0) battlements(out, footprint, hi, detail, index === 3);
    if (detail === 0) continue;
    for (const edge of [0, 2, 4, 6]) {
      const a = footprint[edge],
        b = footprint[(edge + 1) % 8];
      if (index === 0 && edge === 4) {
        recess(out, a, b, 0.5, lo, 1.18, 2.13, detail, true);
        for (const u of [0.427, 0.573]) recess(out, a, b, u, lo + 0.42, 0.42, 1.55, detail);
      }
      const centers =
        index === 3 ? [0.5] : edge % 4 === 0 ? [0.18, 0.34, 0.66, 0.82] : [0.23, 0.5, 0.77];
      for (const u of centers) {
        if (index === 0 && edge === 4 && u > 0.25 && u < 0.75) continue;
        recess(
          out,
          a,
          b,
          u,
          lo + (index === 3 ? 0.34 : 0.78),
          index === 3 ? 0.49 : 0.8,
          index === 3 ? 0.78 : 1.25,
          detail,
        );
      }
    }
  }
}

function dome(out, detail) {
  const layers = [
    [11.06, 1.83, 1.46],
    [11.24, 1.84, 1.47],
    [11.64, 1.68, 1.33],
    [12.0, 1.32, 1.05],
    [12.26, 0.82, 0.64],
    [12.4, 0.17, 0.17],
  ];
  const sides = detail === 2 ? 32 : 16;
  const point = ([y, x, z], angle) => [x * Math.cos(angle), y, z * Math.sin(angle)];
  for (let j = 1; j < layers.length; j++) {
    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * 2 * Math.PI,
        next = ((i + 1) / sides) * 2 * Math.PI;
      const p = [
        point(layers[j - 1], next),
        point(layers[j - 1], angle),
        point(layers[j], angle),
        point(layers[j], next),
      ];
      quad(
        out,
        'roof',
        p,
        normalFor(...p.slice(0, 3)),
        Math.floor((i * 16) / sides) % 2 === 0 ? darkGreen : zinc,
      );
    }
  }
  tube(out, 'roof', [0, 12.38, 0], [0, 12.4 + 8 * 0.3048, 0], 0.048, zinc, 6);
  if (detail === 0) return;
  const x = 1.55;
  const upper = 14.68,
    middle = 14.14,
    lower = 13.55;
  const flagSurface = [0, 0, 1];
  quad(
    out,
    'flag',
    [
      [0.07, lower, 0.03],
      [x, lower + 0.1, 0.105],
      [x, middle + 0.07, 0.105],
      [0.07, middle, 0.03],
    ],
    flagSurface,
    [0.075, 0.21, 0.41],
  );
  quad(
    out,
    'flag',
    [
      [0.07, middle, 0.03],
      [x, middle + 0.07, 0.105],
      [x, upper + 0.05, 0.105],
      [0.07, upper, 0.03],
    ],
    flagSurface,
    [0.85, 0.49, 0.16],
  );
  if (detail === 2)
    for (const [i, end] of [
      [0, 0.25],
      [1, 0.65],
      [2, 1.08],
      [3, 1.47],
    ])
      out.addTriangle(
        'flag',
        'palette:#ffffff',
        [
          [0.79, middle + 0.04, 0.07],
          [end, upper - 0.02, 0.108],
          [end - 0.14, upper - 0.03, 0.109],
        ],
        flagSurface,
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        i % 2 === 0 ? [0.77, 0.18, 0.14] : [1.0, 0.77, 0.16],
      );
}

function build(out, detail) {
  // The narrow terrace runs around the elongated mapped octagon on the rocky knoll.
  prism(out, 'grade', octagon(6.48, 9.18, 2.26), -2.2, 0.2, grade);
  prism(out, 'terrace', octagon(6.46, 9.17, 2.26), 0.19, 0.35, terrace);
  prism(out, 'grade', octagon(5.7, 8.04, 2.27), 0.27, 0.48, grade);
  for (let i = 0; i < 3; i++)
    box(
      out,
      'terrace',
      [-1.36, 0.31 + i * 0.06, 7.97],
      [1.36, 0.37 + i * 0.06, 9.11 - i * 0.34],
      terrace,
    );
  if (detail > 0) {
    // The north terrace sits above the hill. Continue the centered approach down its stone edge.
    for (let step = 0; step < 8; step++) {
      const front = 9.16 + step * 0.275;
      const top = 0.35 - step * 0.18;
      box(out, 'terrace', [-1.36, -2.2, front], [1.36, top, front + 0.275], terrace);
    }
  }
  tower(out, detail);
  dome(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
