/** Cold-bent glass, rounded roof trim and the curving entrance at Banco Macro. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.17 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.19 },
};

const tau = 2 * Math.PI;
const ref = 'palette:#ffffff';
const blue = [0.247, 0.44, 0.523];
const eave = [0.84, 0.88, 0.887];
const panelBlue = [0.232, 0.389, 0.452];
const entryDark = [0.213, 0.318, 0.354];
const stone = [0.653, 0.651, 0.617];
const roof = [0.61, 0.657, 0.67];
const tint = (color, value) => color.map((v) => v * value);

// W611221580 in local metres at heading -1.46. The entrance faces local +Z.
const groundOutline = [
  [
    15.45195,
    -0.7612
  ],
  [
    18.84956,
    8.26543
  ],
  [
    19.76088,
    13.26279
  ],
  [
    17.8503,
    18.75759
  ],
  [
    12.66779,
    22.75429
  ],
  [
    -0.97909,
    26.6207
  ],
  [
    -8.6723,
    26.90814
  ],
  [
    -13.89037,
    23.87502
  ],
  [
    -16.0923,
    20.20932
  ],
  [
    -17.71735,
    8.43862
  ],
  [
    -18.91653,
    -1.32078
  ],
  [
    -19.79001,
    -9.57791
  ],
  [
    -19.41172,
    -15.89783
  ],
  [
    -17.4829,
    -21.55657
  ],
  [
    -13.57762,
    -25.85211
  ],
  [
    -8.79412,
    -27.77253
  ],
  [
    -4.06047,
    -27.73458
  ],
  [
    2.23472,
    -25.72495
  ],
  [
    6.65716,
    -21.48028
  ],
  [
    11.53342,
    -12.45512
  ]
];

function siteRadius(x, z) {
  for (let i = 0; i < groundOutline.length; i++) {
    const [ax, az] = groundOutline[i];
    const [bx, bz] = groundOutline[(i + 1) % groundOutline.length];
    const dx = bx - ax;
    const dz = bz - az;
    const divisor = x * dz - z * dx;
    if (Math.abs(divisor) < 1e-10) continue;
    const distance = (ax * dz - az * dx) / divisor;
    const segment = (ax * z - az * x) / divisor;
    if (distance > 0 && segment >= 0 && segment <= 1) return distance;
  }
  throw new Error('The Banco Macro ground outline does not enclose its model origin.');
}

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function towerPoint(theta, y, offset = 0) {
  const t = y / 126;
  const sin = Math.sin(theta);
  const cos = Math.cos(theta);
  const tapered = 1 - 0.094 * t + 0.038 * Math.sin(Math.PI * t);
  const pinch = 0.17 * Math.pow(Math.max(0, (t - 0.53) / 0.47), 1.65) * Math.pow(Math.abs(cos), 3);
  const radius = siteRadius(cos, sin) * tapered + offset;
  const curve = 4 * Math.cos(theta * 2) - 1.4 * Math.sin(theta);
  const crest =
    y === 126 ? Math.min(130, y + curve) : y + (y > 112 ? ((y - 112) / (126 - 112)) * curve : 0);
  return [
    radius * cos * (1 - pinch),
    crest,
    radius * sin + 1.8 * t * t,
  ];
}

function body(out, segments, floors, tier) {
  const step = -tau / segments;
  const land = 1.26;
  const lobby = 11.4;
  const work = 113;
  for (let i = 0; i < segments; i++) {
    const a = i * step;
    const b = a + step;
    const face = (slot, y0, y1, shim, color) =>
      panel(
        out,
        slot,
        [
          towerPoint(a, y0, shim),
          towerPoint(b, y0, shim),
          towerPoint(b, y1, shim),
          towerPoint(a, y1, shim),
        ],
        color,
      );
    face('stone', 0, land, 0, stone);
    face('glass', land, lobby, 0, entryDark);
    for (let floor = 0; floor < floors; floor++) {
      const lo = lobby + ((work - lobby) * floor) / floors;
      const hi = lobby + ((work - lobby) * (floor + 1)) / floors;
      const seam = hi - (hi - lo) * 0.14;
      face('glass', lo, seam, 0, tint(blue, 0.885 + ((i * 13 + floor * 23) % 13) * 0.017));
      face('glass', seam, hi, 0, panelBlue);
    }
    face('glass', work, 121.7, 0, tint(blue, 0.95 + (i % 8) * 0.017));
    face('steel', 121.7, 126, 0.015, eave);
    if (tier !== 'skyline' && i % 2 === 0) {
      const width = 0.0067;
      panel(
        out,
        'steel',
        [
          towerPoint(a + width, land, 0.12),
          towerPoint(a - width, land, 0.12),
          towerPoint(a - width, lobby, 0.12),
          towerPoint(a + width, lobby, 0.12),
        ],
        eave,
      );
    }
    const vertices = [towerPoint(a, 126), towerPoint(b, 126), [0, 123.3, 1.8]];
    out.addTriangle(
      'roof',
      ref,
      vertices,
      normalFor(...vertices),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      roof,
    );
  }
}

function canopy(out, tier) {
  const master = tier === 'master';
  const detail = tier !== 'skyline';
  const count = master ? 28 : detail ? 16 : 8;
  const p = (u, d) => {
    const half = 14.22;
    return [u * half, 6.85 + (3.85 - 2.4 * d) * u * u + 1.33 * d, 32.9 - 6.46 * d - 2.7 * u * u];
  };
  const eaves = [];
  for (let i = 0; i < count; i++) {
    const a = -1 + (2 * i) / count;
    const b = -1 + (2 * (i + 1)) / count;
    panel(out, 'glass', [p(a, 0), p(b, 0), p(b, 1), p(a, 1)], tint(blue, 0.97 + (i % 3) * 0.05));
    eaves.push(p(a, 0));
  }
  eaves.push(p(1, 0));
  tubePath(out, 'steel', eaves, 0.237, eave, master ? 6 : 4);
  if (detail) {
    for (let i = 1; i < 9; i++) {
      const u = -1 + i / 4;
      const rib = [p(u, 0), p(u, 0.34), p(u, 0.67), p(u, 1)];
      tubePath(out, 'steel', rib, 0.055, eave, 4);
    }
  }
  for (const x of [-12.31, 12.31]) {
    box(out, 'steel', [x - 0.17, 0, 30.6], [x + 0.17, 9.62, 31.06], eave);
  }
  box(out, 'stone', [-13.1, 0, 23.1], [13.1, 0.9, 31.4], stone);
  box(out, 'stone', [-8.9, 0, 31.4], [8.9, 0.45, 33.15], stone);
}

function crownScreen(out, count) {
  for (let i = 0; i < count; i++) {
    const theta = 0.27 + ((Math.PI - 0.54) * (i + 0.5)) / count;
    const inset = (angle) => {
      const [x, y, z] = towerPoint(angle, 126);
      return [x * 0.94, 123.38 + (y - 123.3) * 0.94, 1.8 + (z - 1.8) * 0.94];
    };
    const back = inset(-theta);
    const front = inset(theta);
    const x = (back[0] + front[0]) / 2;
    const middle = [x, 123.41 + 0.282 * Math.abs(x), 1.8];
    tubePath(out, 'steel', [back, middle, front], 0.069, eave, 4);
  }
}

function macro(out, tier) {
  body(
    out,
    tier === 'master' ? 58 : tier === 'district' ? 34 : 18,
    tier === 'master' ? 26 : tier === 'district' ? 15 : 8,
    tier,
  );
  canopy(out, tier);
  if (tier !== 'skyline') crownScreen(out, tier === 'master' ? 18 : 10);
}

export const buildMaster = (out) => macro(out, 'master');
export const buildDistrict = (out) => macro(out, 'district');
export const buildSkyline = (out) => macro(out, 'skyline');
