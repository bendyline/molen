/** Quincy Market's long granite frame, twin Doric porches and copper central dome. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_granite', slot: 'wall', roughness: 0.83, metallic: 0 },
  foundation: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  trim: { graph: 'stone_granite', slot: 'trim', roughness: 0.81, metallic: 0 },
  roof: { graph: 'slate', slot: 'roof', roughness: 0.78, metallic: 0 },
  copper: { graph: 'metal_copper', slot: 'roof', roughness: 0.6, metallic: 0.16 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'market glazing',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.02,
    doubleSided: true,
  },
};

const half = 81.534;
const width = 7.62;
const pavilionHalf = 11.3538;
const pavilionDepth = 8.382;
const stone = [0.67, 0.655, 0.619];
const granite = [0.56, 0.55, 0.525];
const pale = [0.75, 0.727, 0.683];
const window = [0.23, 0.3, 0.31];
const slate = [0.38, 0.4, 0.395];
const copper = [0.51, 0.61, 0.565];
const ref = 'palette:#ffffff';

function face(out, slot, p, tint) {
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), tint);
}

function tri(out, slot, p, tint) {
  out.addTriangle(
    slot,
    ref,
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    tint,
  );
}

function fill(out, slot, x0, z0, x1, z1, y0, y1, tint) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}

function gable(out, x0, x1, radius, eave, peak) {
  face(
    out,
    'roof',
    [
      [x0, eave, radius],
      [x1, eave, radius],
      [x1, peak, 0],
      [x0, peak, 0],
    ],
    slate,
  );
  face(
    out,
    'roof',
    [
      [x0, peak, 0],
      [x1, peak, 0],
      [x1, eave, -radius],
      [x0, eave, -radius],
    ],
    slate,
  );
  tri(
    out,
    'stone',
    [
      [x0, eave, radius],
      [x0, peak, 0],
      [x0, eave, -radius],
    ],
    stone,
  );
  tri(
    out,
    'stone',
    [
      [x1, eave, -radius],
      [x1, peak, 0],
      [x1, eave, radius],
    ],
    stone,
  );
}

function wing(out, level, sign) {
  const x0 = sign < 0 ? -76.9 : pavilionHalf;
  const x1 = sign < 0 ? -pavilionHalf : 76.9;
  fill(out, 'stone', x0, -width, x1, width, 0.69, 7.63, stone);
  fill(out, 'trim', x0, -width - 0.25, x1, width + 0.25, 7.53, 8.03, pale);
  gable(out, x0, x1, width + 0.22, 8.02, 10.35);
  const bays = level === 'master' ? 27 : level === 'district' ? 14 : 7;
  const step = (x1 - x0) / bays;
  for (let i = 0; i < bays; i++) {
    const x = x0 + step * i + 0.18;
    for (const side of [-1, 1]) {
      const z = side * (width + 0.015);
      const panel = (y0, y1, margin, tint) =>
        face(
          out,
          'glazing',
          [
            [x + margin, y0, z],
            [x + step - 0.46 - margin, y0, z],
            [x + step - 0.46 - margin, y1, z],
            [x + margin, y1, z],
          ],
          tint,
        );
      panel(0.88, 3.83, 0.07, window);
      panel(4.55, 6.9, 0.33, [0.29, 0.33, 0.318]);
      if (level === 'skyline') continue;
      const z0 = Math.min(z, z + side * 0.1);
      const z1 = Math.max(z, z + side * 0.1);
      fill(out, 'trim', x - 0.035, z0, x + step - 0.42, z1, 3.88, 4.13, pale);
      if (level === 'master') {
        fill(out, 'trim', x + step * 0.47, z0, x + step * 0.47 + 0.065, z1, 0.95, 3.83, granite);
        fill(out, 'trim', x + 0.28, z0, x + step - 0.72, z1, 4.4, 4.53, pale);
      }
    }
  }
}

function portico(out, level, sign) {
  const span = width + 0.35;
  const line = sign * 79.23;
  const x0 = sign < 0 ? -half : 76.9;
  const x1 = sign < 0 ? -76.9 : half;
  fill(out, 'trim', x0, -span, x1, span, 7.02, 8.03, pale);
  gable(out, x0, x1, span + 0.14, 8.02, 10.35);
  for (const z of [-5.84, -1.95, 1.95, 5.84]) {
    tubePath(
      out,
      'stone',
      [
        [line, 0.82, z],
        [line, 6.83, z],
      ],
      0.49,
      pale,
      level === 'master' ? 10 : level === 'district' ? 8 : 5,
    );
    fill(out, 'trim', line - 0.59, z - 0.59, line + 0.59, z + 0.59, 6.76, 7.03, pale);
    if (level !== 'skyline')
      fill(out, 'trim', line - 0.54, z - 0.54, line + 0.54, z + 0.54, 0.73, 0.89, granite);
  }
  const steps = level === 'skyline' ? 2 : 4;
  for (let i = 0; i < steps; i++) {
    const a = sign * (79.96 + (1.574 * i) / steps);
    const b = sign * (79.96 + (1.574 * (i + 1)) / steps);
    fill(
      out,
      'foundation',
      Math.min(a, b),
      -span,
      Math.max(a, b),
      span,
      0,
      0.75 * (1 - i / steps),
      granite,
    );
  }
  if (level !== 'skyline') {
    const x = sign * (half + 0.012);
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6;
      const next = ((i + 1) * Math.PI) / 6;
      tri(
        out,
        'glazing',
        [
          [x, 8.97, 0],
          [x, 8.97 + 0.38 * Math.cos(angle), 0.38 * Math.sin(angle)],
          [x, 8.97 + 0.38 * Math.cos(next), 0.38 * Math.sin(next)],
        ],
        window,
      );
    }
  }
}

function arch(out, level, x, z, height, y0, sign) {
  const r = 1.25;
  const spring = height - r;
  face(
    out,
    'glazing',
    [
      [x - r, y0, z],
      [x + r, y0, z],
      [x + r, spring, z],
      [x - r, spring, z],
    ],
    window,
  );
  const steps = level === 'master' ? 10 : level === 'district' ? 6 : 4;
  const ring = Array.from({ length: steps + 1 }, (_, i) => [
    x + r * Math.cos((Math.PI * i) / steps),
    spring + r * Math.sin((Math.PI * i) / steps),
    z,
  ]);
  for (let i = 0; i < steps; i++)
    tri(out, 'glazing', [[x, spring, z], ring[i], ring[i + 1]], window);
  if (level !== 'skyline') {
    tubePath(
      out,
      'trim',
      ring.map(([x, y, z]) => [x, y, z - 0.021 * sign]),
      0.105,
      pale,
      5,
    );
    const z0 = Math.min(z, z - sideDepth(sign));
    const z1 = Math.max(z, z - sideDepth(sign));
    fill(out, 'trim', x - 0.039, z0, x + 0.039, z1, y0, spring + r - 0.08, granite);
  }
}

function sideDepth(sign) {
  return 0.065 * sign;
}

function pavilion(out, level) {
  fill(
    out,
    'foundation',
    -pavilionHalf - 0.3,
    -pavilionDepth - 0.27,
    pavilionHalf + 0.3,
    pavilionDepth + 0.27,
    0,
    0.89,
    granite,
  );
  fill(
    out,
    'stone',
    -pavilionHalf,
    -pavilionDepth,
    pavilionHalf,
    pavilionDepth,
    0.89,
    10.55,
    stone,
  );
  for (const y of [4.32, 9.65, 10.23])
    fill(
      out,
      'trim',
      -pavilionHalf - 0.22,
      -pavilionDepth - 0.21,
      pavilionHalf + 0.22,
      pavilionDepth + 0.21,
      y,
      y + 0.2,
      pale,
    );
  for (const side of [-1, 1])
    for (let i = -2; i <= 2; i++) {
      arch(out, level, i * 4.06, side * (pavilionDepth + 0.025), 4.0, 0.87, side);
      arch(out, level, i * 4.06, side * (pavilionDepth + 0.025), 9.06, 4.74, side);
    }
  const segments = level === 'master' ? 30 : level === 'district' ? 18 : 10;
  const rows = level === 'master' ? 11 : level === 'district' ? 7 : 4;
  const profile = (angle, bend) => [
    9.1 * Math.cos(angle) * Math.cos(bend),
    10.55 + 4.2 * Math.sin(bend),
    7.63 * Math.sin(angle) * Math.cos(bend),
  ];
  for (let i = 0; i < segments; i++) {
    const a = (2 * Math.PI * i) / segments;
    const b = (2 * Math.PI * (i + 1)) / segments;
    for (let row = 0; row < rows; row++) {
      const p = (1.47 * row) / rows;
      const q = (1.47 * (row + 1)) / rows;
      const tone = 0.92 + 0.025 * (i % 6);
      face(
        out,
        'copper',
        [profile(b, p), profile(a, p), profile(a, q), profile(b, q)],
        copper.map((v) => v * tone),
      );
    }
  }
  tubePath(
    out,
    'trim',
    [
      [0, 14.69, 0],
      [0, 15.19, 0],
    ],
    0.98,
    pale,
    level === 'skyline' ? 6 : 12,
  );
  tubePath(
    out,
    'glazing',
    [
      [0, 15.16, 0],
      [0, 16.38, 0],
    ],
    0.68,
    window,
    level === 'skyline' ? 6 : 10,
  );
  tubePath(
    out,
    'copper',
    [
      [0, 16.31, 0],
      [0, 16.58, 0],
    ],
    0.84,
    copper,
    level === 'skyline' ? 6 : 10,
  );
  tubePath(
    out,
    'trim',
    [
      [0, 16.57, 0],
      [0, 17.05, 0],
    ],
    0.11,
    pale,
    5,
  );
}

// Minimum retained Mapzen ground at each station across the market footprint.
const groundProfile = [
  [-81.534, 0.89885],
  [-61.5, 0.80513],
  [-41.5, 0.6915],
  [-21.5, 0.57146],
  [-1.5, 0.45153],
  [18.5, 0.34288],
  [38.5, 0.22685],
  [58.5, 0.10205],
  [78.5, 0],
  [81.534, 0],
];

function fitPoint([x, y, z]) {
  let ground = 0;
  for (let i = 1; i < groundProfile.length; i++) {
    const [end, height] = groundProfile[i];
    if (x > end) continue;
    const [start, lower] = groundProfile[i - 1];
    const t = Math.max(0, (x - start) / (end - start));
    ground = lower + (height - lower) * t;
    break;
  }
  return [x, y + ground * Math.max(0, 1 - y / 7), z];
}

function market(authoring, level) {
  const out = {
    addQuad(slot, ref, points, _normal, uv, color) {
      const p = points.map(fitPoint);
      authoring.addQuad(slot, ref, p, normalFor(p[0], p[1], p[2]), uv, color);
    },
    addTriangle(slot, ref, points, _normal, uv, color) {
      const p = points.map(fitPoint);
      authoring.addTriangle(slot, ref, p, normalFor(...p), uv, color);
    },
  };
  fill(out, 'foundation', -80.04, -width - 0.18, 80.04, width + 0.18, 0, 0.73, granite);
  for (const side of [-1, 1]) {
    wing(out, level, side);
    portico(out, level, side);
  }
  pavilion(out, level);
}

export const buildMaster = (out) => market(out, 'master');
export const buildDistrict = (out) => market(out, 'district');
export const buildSkyline = (out) => market(out, 'skyline');
