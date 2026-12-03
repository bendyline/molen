import {
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  canvas: { slot: 'roof', graph: 'fabric_canvas', roughness: 0.94 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
};
const cloth = rgb('efebe0');
const limestone = rgb('c7bfa8');
const clean = rgb('c2b9a4');
const metal = rgb('77766c');
const { P, normal, along } = facade(site.center, site.along);
const { halfWidth: w, halfLength: d, floor } = site;

function tube(out, slot, a, b, radius, segments, color) {
  const axis = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...axis);
  const u = axis.map((v) => v / length);
  const seed = Math.abs(u[1]) < 0.85 ? [0, 1, 0] : [0, 0, 1];
  const cross = (x, y) => [
    x[1] * y[2] - x[2] * y[1],
    x[2] * y[0] - x[0] * y[2],
    x[0] * y[1] - x[1] * y[0],
  ];
  const nx = cross(seed, u);
  const normal = nx.map((v) => v / Math.hypot(...nx));
  const binormal = cross(u, normal);
  const ring = (p, i) => {
    const t = (i * Math.PI * 2) / segments;
    return p.map((v, j) => v + radius * (normal[j] * Math.cos(t) + binormal[j] * Math.sin(t)));
  };
  for (let i = 0; i < segments; i++)
    quad4(out, slot, ring(a, i + 1), ring(b, i + 1), ring(b, i), ring(a, i), color);
}

function membrane(out, corners, reverse, inset, color = cloth) {
  const [a, b, c, d] = reverse ? [corners[0], corners[3], corners[2], corners[1]] : corners;
  quad4(out, 'canvas', a, b, c, d, color);
  if (!inset) return;
  const lining = (point) => point.map((v, i) => v + inset[i]);
  quad4(out, 'canvas', lining(a), lining(d), lining(c), lining(b), color);
}

function roofY(x, z) {
  const u = x / w;
  const v = z / d;
  // Tension between the high corner masts lifts the fabric at the ends.
  return floor + 11.3 + 2.2 * v * v + 1.3 * u * u * v * v - 2.1 * u * u * (1 - v * v);
}

function shelter(out, level) {
  const nx = [4, 6, 8, 12][level];
  const nz = [5, 8, 10, 15][level];
  const xAt = (i) => w * ((2 * i) / nx - 1);
  const zAt = (j) => d * ((2 * j) / nz - 1);
  for (let j = 1; j <= nz; j++) {
    for (let i = 1; i <= nx; i++) {
      const x = xAt(i - 1),
        y = xAt(i),
        u = zAt(j - 1),
        v = zAt(j);
      membrane(
        out,
        [P(x, roofY(x, u), u), P(x, roofY(x, v), v), P(y, roofY(y, v), v), P(y, roofY(y, u), u)],
        false,
        level === 0 ? null : [0, -0.075, 0],
      );
    }
  }
  for (const direction of [-1, 1]) {
    const wallX = w * direction;
    const wallZ = d * direction;
    const panels = (fixed, count, toPoint, start, span, opening) => {
      const isSide = toPoint === sidePoint;
      const axis = isSide ? along : normal;
      const reverse = isSide ? direction > 0 : direction < 0;
      const lining =
        level === 0 ? null : [-axis[0] * direction * 0.065, 0, -axis[1] * direction * 0.065];
      for (let i = 0; i < count; i++) {
        const u = start + (i * span) / count,
          v = start + ((i + 1) * span) / count;
        const edge = (q) => floor + 7.75 + 0.52 * Math.cos((Math.PI * q) / span);
        const haze = level >= 2 && i % 2 === 1 ? rgb('e4e1d7') : cloth;
        const close = (a, b, lo) => {
          if (b - a < 0.005) return;
          membrane(
            out,
            [
              toPoint(a, lo(a), fixed),
              toPoint(b, lo(b), fixed),
              toPoint(b, edge(b), fixed),
              toPoint(a, edge(a), fixed),
            ],
            reverse,
            lining,
            haze,
          );
        };
        if (opening && v > opening[0] && u < opening[1]) {
          const a = Math.max(u, opening[0]),
            b = Math.min(v, opening[1]);
          close(u, a, () => floor - 0.45);
          close(a, b, () => floor + 2.74);
          close(b, v, () => floor - 0.45);
        } else close(u, v, () => floor - 0.45);
        const top = (q) => roofY(...(isSide ? [fixed, q] : [q, fixed]));
        membrane(
          out,
          [
            toPoint(u, edge(u), fixed),
            toPoint(v, edge(v), fixed),
            toPoint(v, top(v), fixed),
            toPoint(u, top(u), fixed),
          ],
          reverse,
          lining,
        );
      }
    };
    panels(wallX, nz, sidePoint, -d, 2 * d);
    panels(wallZ, nx, endPoint, -w, 2 * w, direction > 0 ? site.entry : undefined);
  }
  for (const x of [-w, w])
    for (const z of [-d, d]) {
      const toe = P(x * 1.053, floor - 1.15, z * 1.025);
      const mast = P(x, roofY(x, z) + 0.48, z);
      tube(out, 'steel', toe, mast, level === 0 ? 0.15 : 0.106, level < 2 ? 4 : 7, metal);
      if (level >= 2) {
        tube(out, 'steel', mast, P(x * 1.37, floor - 2.0, z * 1.1), 0.022, 4, metal);
        tube(out, 'steel', mast, P(x * 1.1, floor - 0.97, z * 1.23), 0.022, 4, metal);
      }
    }
  if (level < 1) return;
  const pole = (x, z) =>
    tube(
      out,
      'steel',
      P(x * 1.004, floor - 0.52, z * 1.004),
      P(x, floor + 8.08, z),
      0.089,
      level >= 2 ? 6 : 4,
      metal,
    );
  for (const side of [-1, 1]) {
    for (let i = 1; i < 8; i++) pole(side * w, d * (i / 4 - 1));
    for (let i = 1; i < 5; i++) {
      const x = w * (i / 2.5 - 1);
      if (side < 0 || x < site.entry[0] || x > site.entry[1]) pole(x, side * d);
    }
  }
}

const sidePoint = (longitudinal, y, across) => P(across, y, longitudinal);
const endPoint = (across, y, longitudinal) => P(across, y, longitudinal);
const frame = facade(site.center, site.along);
const box = (out, slot, u, v, a, b, y, h, color) => fbox(out, slot, frame, u, v, y, h, a, b, color);

function pillar(out, x, z, level) {
  const n = [0, 6, 12, 32][level];
  const start = floor + 0.79;
  const radius = 0.64;
  const y = 5.88;
  const profile =
    level >= 2
      ? [
          [0, 1],
          [0.11, 1.004],
          [0.34, 0.981],
          [0.69, 0.91],
          [0.97, 0.798],
          [1, 0.78],
        ]
      : [
          [0, 1],
          [1, 0.78],
        ];
  const ring = (i, [height, scale]) => {
    const angle = (i * Math.PI * 2) / n;
    const r = radius * scale * (level === 3 && i % 2 ? 0.948 : 1);
    return P(x + r * Math.cos(angle), start + height * y, z + r * Math.sin(angle));
  };
  for (let i = 0; i < n; i++)
    for (let j = 1; j < profile.length; j++) {
      quad4(
        out,
        'stone',
        ring(i + 1, profile[j - 1]),
        ring(i, profile[j - 1]),
        ring(i, profile[j]),
        ring(i + 1, profile[j]),
        limestone,
      );
    }
  const top = start + y;
  if (level >= 2)
    tube(
      out,
      'trim',
      P(x, top - 0.04, z),
      P(x, top + 0.21, z),
      radius * 1.02,
      level === 3 ? 16 : 8,
      clean,
    );
  box(out, 'trim', x - 0.57, x + 0.57, z - 0.56, z + 0.56, top + 0.15, top + 0.32, clean);
}

function temple(out, level) {
  const length = 38.26,
    width = 14.55,
    halfLength = length / 2,
    halfWidth = width / 2;
  for (let i = 0; i < 3; i++) {
    const x = halfWidth - i * 0.32,
      z = halfLength - i * 0.37;
    box(out, 'stone', -x, x, -z, z, floor - 0.81 + i * 0.28, floor + 0.23 + i * 0.28, limestone);
  }
  const x = 6.03,
    z = 17.68;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 15; i++) pillar(out, side * x, (i / 7 - 1) * z, level);
    for (let i = 1; i < 5; i++) pillar(out, (i / 2.5 - 1) * x, side * z, level);
    box(
      out,
      'stone',
      side * x - 0.58,
      side * x + 0.58,
      -z - 0.57,
      z + 0.57,
      floor + 6.97,
      floor + 7.91,
      limestone,
    );
    box(
      out,
      'trim',
      -x + 0.58,
      x - 0.58,
      side * z - 0.57,
      side * z + 0.57,
      floor + 6.97,
      floor + 7.78,
      clean,
    );
  }
  const y = floor + 0.79;
  box(out, 'stone', -3.77, -3.02, -12.52, 11.92, y, y + 2.51, limestone);
  box(out, 'stone', 3.02, 3.77, -12.52, 7.0, y, y + 2.36, limestone);
  box(out, 'stone', 3.02, 3.77, 9.66, 11.92, y, y + 2.02, limestone);
  for (const edge of [-1, 1]) {
    box(
      out,
      'stone',
      -3.02,
      -1.15,
      edge * 11.95 - 0.57,
      edge * 11.95 + 0.1,
      y,
      y + 1.56,
      limestone,
    );
    box(out, 'stone', 1.15, 3.02, edge * 11.95 - 0.57, edge * 11.95 + 0.1, y, y + 1.56, limestone);
  }
  if (level < 2) return;
  for (const side of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const d = -7.71 + i * 3.53;
      box(
        out,
        'stone',
        side * 2.73 - 0.4,
        side * 2.73 + 0.4,
        d - 0.38,
        d + 0.38,
        y,
        y + 1.11 + (i % 3) * 0.37,
        clean,
      );
    }
  for (const [x, z, breadth, height] of [
    [-4.8, 20.1, 1.35, 0.51],
    [-2.4, 21.8, 1.2, 0.4],
    [5.4, 20.55, 1.1, 0.32],
    [6.5, -20.1, 1.05, 0.44],
  ])
    box(
      out,
      'stone',
      x - breadth * 0.5,
      x + breadth * 0.5,
      z - 0.41,
      z + 0.41,
      floor - 0.13,
      floor + height,
      limestone,
    );
}

function build(out, level) {
  shelter(out, level);
  if (level >= 1) temple(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
