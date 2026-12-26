import { prism, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outline, pavement } from './plan.mjs';

export const surfaces = {
  ceramic: { graph: 'tile_glazed', slot: 'wall', roughness: 0.51, metallic: 0 },
  backing: { graph: 'metal_painted', slot: 'trim', roughness: 0.72, metallic: 0.16 },
  // The photographed upper band reads as continuous charcoal glass between thin mullions.
  ribbon: {
    localRef: 'palette:#ffffff',
    name: 'Charcoal clerestory glazing',
    slot: 'window',
    roughness: 0.29,
    metallic: 0.18,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Muted reflective entrance glazing',
    slot: 'window',
    roughness: 0.29,
    metallic: 0.24,
  },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.85, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.72, metallic: 0.08 },
};
const pastels = [
  [0.88, 0.64, 0.40],
  [0.80, 0.47, 0.34],
  [0.71, 0.69, 0.54],
  [0.87, 0.76, 0.55],
  [0.64, 0.71, 0.68],
  [0.88, 0.58, 0.47],
  [0.78, 0.61, 0.51],
  [0.83, 0.69, 0.49],
];
const bright = [
  [0.73, 0.22, 0.13],
  [0.82, 0.37, 0.2],
  [0.74, 0.5, 0.32],
  [0.68, 0.25, 0.29],
  [0.6, 0.41, 0.43],
  [0.74, 0.47, 0.22],
  [0.53, 0.49, 0.3],
  [0.77, 0.54, 0.41],
];
const dark = [
  [0.26, 0.22, 0.24],
  [0.43, 0.25, 0.27],
  [0.57, 0.26, 0.19],
  [0.23, 0.31, 0.45],
  [0.41, 0.28, 0.38],
  [0.53, 0.33, 0.33],
  [0.35, 0.42, 0.46],
];
const zinc = [0.37, 0.37, 0.35],
  shadow = [0.29, 0.25, 0.24],
  warm = [0.61, 0.49, 0.43];
const pane = [0.13, 0.18, 0.19],
  door = [0.31, 0.38, 0.39],
  concrete = [0.57, 0.55, 0.51];
const galleryTop = 17,
  headTop = 23,
  bandBottom = 7.37,
  bandTop = 8.58;

function face(out, slot, a, b, lo, hi, depth, color) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const n = [dz / Math.hypot(dx, dz), 0, -dx / Math.hypot(dx, dz)];
  const point = (v, y) => [v[0] + depth * n[0], y, v[1] + depth * n[2]];
  quad(out, slot, [point(a, lo), point(b, lo), point(b, hi), point(a, hi)], n, color);
}
function portion(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function ceramicField(out, a, b, lo, hi, palette, band, detail) {
  face(out, 'backing', a, b, lo, hi, 0.021, band);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const spacing = [2.08, 0.89, 0.55, 0.31][detail];
  const count = Math.max(1, Math.round(length / spacing));
  const cells = detail < 2 ? 1 : 2;
  for (let i = 0; i < count; i++) {
    const start = portion(a, b, (i + 0.1) / count),
      end = portion(a, b, (i + 0.9) / count);
    for (let row = 0; row < cells; row++) {
      const pattern = (i * 73 + row * 19 + (i % 5) * 3) % palette.length;
      const y0 = lo + ((hi - lo) * row) / cells + 0.025,
        y1 = lo + ((hi - lo) * (row + 1)) / cells - 0.025;
      face(out, 'ceramic', start, end, y0, y1, 0.06, palette[pattern]);
      if (detail >= 2 && i % 2 === 0) {
        face(out, 'backing', end, portion(a, b, (i + 1) / count), y0, y1, 0.032, band);
      }
    }
  }
}

function glazing(out, a, b, y0, y1, detail, full) {
  face(out, full ? 'glass' : 'ribbon', a, b, y0, y1, 0.042, full ? door : pane);
  const count = Math.max(
    1,
    Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail > 1 ? 1.7 : 3.2)),
  );
  for (let i = 0; i <= count; i++) {
    const t = i / count,
      width = 0.006;
    const start = portion(a, b, Math.max(0, t - width)),
      end = portion(a, b, Math.min(1, t + width));
    face(out, 'backing', start, end, y0, y1, 0.062, shadow);
  }
  if (full) {
    face(out, 'backing', a, b, 2.52, 2.59, 0.064, shadow);
    face(out, 'backing', a, b, 4.66, 4.74, 0.064, zinc);
  }
}
function renderBuilding(out, detail) {
  const [a, b, c, d, e, f, g] = outline;
  const long = [a, b, f, g];
  const head = [b, c, d, e, f];
  prism(out, 'base', outline, -2.75, 0.081, concrete);
  // The contiguous envelope is split at the taller corner gallery.
  prism(out, 'backing', long, 0.081, galleryTop - 0.12, shadow);
  prism(out, 'backing', head, 0.081, headTop - 0.12, warm);
  const segments = outline.map((a, i) => [i, a, outline[(i + 1) % outline.length]]);
  for (const [i, a, b] of segments) {
    const raised = i >= 1 && i <= 4;
    const top = raised ? headTop : galleryTop;
    const dominant = raised ? pastels : bright;
    face(out, 'backing', a, b, top - 0.15, top, 0.027, zinc);
    // The glazing wraps the northwestern corner and breaks into long clerestories.
    for (const [start, end, full] of i === 3
      ? [
          [0, 0.49, true],
          [0.49, 1, false],
        ]
      : i === 2
        ? [
            [0, 0.62, false],
            [0.62, 1, true],
          ]
        : [[0, 1, false]]) {
      const p = portion(a, b, start),
        q = portion(a, b, end);
      if (full) glazing(out, p, q, 0.089, bandTop, detail, true);
      else {
        ceramicField(out, p, q, 0.082, bandBottom, dark, shadow, detail);
        glazing(out, p, q, bandBottom, bandTop, detail, false);
      }
      const seamEnd = i === 2 && full ? 0.9 : 1;
      const split = portion(p, q, seamEnd);
      ceramicField(out, p, split, bandTop, top - 0.13, dominant, warm, detail);
      if (seamEnd < 1) glazing(out, split, q, bandTop, top - 0.13, detail, true);
    }
  }
  // Close the exposed step above the 17-m gallery roof.
  ceramicField(out, f, b, galleryTop, headTop - 0.13, pastels, warm, detail);
  prism(out, 'roof', long, galleryTop - 0.12, galleryTop, zinc);
  prism(out, 'roof', head, headTop - 0.12, headTop, zinc);
  const portalLeft = [12.6, 48.686],
    portalRight = [9.45, 48.689];
  face(out, 'glass', portalLeft, portalRight, 0.176, 2.52, 0.077, [0.17, 0.25, 0.27]);
  face(out, 'backing', portalLeft, portalRight, 2.49, 2.57, 0.085, zinc);
  const center = portion(portalLeft, portalRight, 0.5);
  face(
    out,
    'backing',
    portion(portalLeft, center, 0.962),
    portion(center, portalRight, 0.038),
    0.176,
    2.51,
    0.089,
    zinc,
  );
  const sill = 0.176;
  // Keep the inner door sill level and ease the outer stone edge into the drawn sidewalk.
  for (let i = 1; i < pavement.length; i++) {
    const [x0, z0, y0] = pavement[i - 1],
      [x1, z1, y1] = pavement[i];
    const top = [
      [x0, sill, 48.66],
      [x0, y0, z0],
      [x1, y1, z1],
      [x1, sill, 48.66],
    ];
    for (const vertices of [
      [top[0], top[1], top[2]],
      [top[0], top[2], top[3]],
    ]) {
      const points = normalFor(...vertices)[1] > 0 ? vertices : vertices.toReversed();
      out.addTriangle(
        'base',
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0, 0],
          [0, 1],
          [1, 1],
        ],
        concrete,
      );
    }
    const edge = [
      [x1, -0.52, z1],
      [x0, -0.52, z0],
      [x0, y0, z0],
      [x1, y1, z1],
    ];
    quad(out, 'base', edge, normalFor(...edge.slice(0, 3)), concrete);
  }
}
export const buildSkyline = (out) => renderBuilding(out, 0);
export const buildDistrict = (out) => renderBuilding(out, 1);
export const buildStreet = (out) => renderBuilding(out, 2);
export const buildCloseup = (out) => renderBuilding(out, 3);
