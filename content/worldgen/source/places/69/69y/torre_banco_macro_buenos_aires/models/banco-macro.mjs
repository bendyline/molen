/** Cold-bent glass, rounded roof trim and the curving entrance at Banco Macro. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.17 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.19 },
  lobbyGlass: {
    localRef: 'palette:#edf5fa',
    slot: 'window',
    roughness: 0.21,
    metallic: 0.08,
    alphaMode: 'BLEND',
    baseColorFactor: [0.9, 0.96, 1, 0.49],
    doubleSided: true,
  },
};

const tau = 2 * Math.PI;
const ref = 'palette:#ffffff';
const blue = [0.214, 0.347, 0.47];
const eave = [0.84, 0.88, 0.887];
const panelBlue = [0.096, 0.149, 0.219];
const mullion = [0.128, 0.174, 0.221];
const entryDark = [0.152, 0.23, 0.3];
const stone = [0.653, 0.651, 0.617];
const roof = [0.255, 0.292, 0.31];
const tint = (color, value) => color.map((v) => v * value);

// W611221580 in local metres at heading -1.46. The entrance faces local +Z.
const groundOutline = [
  [15.45195, -0.7612],
  [18.84956, 8.26543],
  [19.76088, 13.26279],
  [17.8503, 18.75759],
  [12.66779, 22.75429],
  [-0.97909, 26.6207],
  [-8.6723, 26.90814],
  [-13.89037, 23.87502],
  [-16.0923, 20.20932],
  [-17.71735, 8.43862],
  [-18.91653, -1.32078],
  [-19.79001, -9.57791],
  [-19.41172, -15.89783],
  [-17.4829, -21.55657],
  [-13.57762, -25.85211],
  [-8.79412, -27.77253],
  [-4.06047, -27.73458],
  [2.23472, -25.72495],
  [6.65716, -21.48028],
  [11.53342, -12.45512],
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

function mixPoint(a, b, t) {
  return a.map((value, axis) => value + (b[axis] - value) * t);
}

function mullionStrip(out, corners, at, slot = 'glass', color = mullion) {
  const [bottomLeft, bottomRight, topRight, topLeft] = corners;
  const normal = normalFor(bottomLeft, bottomRight, topRight);
  const span = Math.hypot(bottomRight[0] - bottomLeft[0], bottomRight[2] - bottomLeft[2]);
  const width = 0.046 / span;
  const cornersOfStrip = [
    mixPoint(bottomLeft, bottomRight, at - width),
    mixPoint(bottomLeft, bottomRight, at + width),
    mixPoint(topLeft, topRight, at + width),
    mixPoint(topLeft, topRight, at - width),
  ];
  panel(
    out,
    slot,
    cornersOfStrip.map((point) => point.map((value, axis) => value + 0.015 * normal[axis])),
    color,
  );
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
  return [radius * cos * (1 - pinch), crest, radius * sin + 1.8 * t * t];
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
      const seam = hi - (hi - lo) * 0.087;
      const glazing = [
        towerPoint(a, lo),
        towerPoint(b, lo),
        towerPoint(b, seam),
        towerPoint(a, seam),
      ];
      panel(out, 'glass', glazing, tint(blue, 0.92 + ((i * 13 + floor * 23) % 13) * 0.012));
      face('glass', seam, hi, 0, panelBlue);
      if (tier === 'master') {
        mullionStrip(out, glazing, 0.055);
        mullionStrip(out, glazing, 0.53);
      } else if (tier === 'district' && i % 3 === 0) {
        mullionStrip(out, glazing, 0.2);
      }
    }
    const crownGlass = [
      towerPoint(a, work),
      towerPoint(b, work),
      towerPoint(b, 124.9),
      towerPoint(a, 124.9),
    ];
    panel(out, 'glass', crownGlass, tint(blue, 0.96 + (i % 8) * 0.012));
    if (tier === 'master') {
      mullionStrip(out, crownGlass, 0.06);
      mullionStrip(out, crownGlass, 0.53);
    }
    face('steel', 124.9, 126, 0.015, tint(eave, 0.74));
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
    const deckY = 118.93;
    const vertices = [towerPoint(a, 123), towerPoint(b, 123), [0, deckY, 1.8]];
    for (const vertex of vertices) vertex[1] = deckY;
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
    const top = [p(a, 0), p(b, 0), p(b, 1), p(a, 1)];
    panel(out, 'lobbyGlass', top, tint(blue, 1.16 + (i % 3) * 0.07));
    eaves.push(p(a, 0));
  }
  eaves.push(p(1, 0));
  tubePath(out, 'steel', eaves, 0.237, eave, master ? 6 : 4);
  if (detail) {
    for (let i = 1; i < 9; i++) {
      const u = -1 + i / 4;
      const rib = [p(u, 0), p(u, 0.34), p(u, 0.67), p(u, 1)];
      tubePath(out, 'steel', rib, 0.055, eave, 4);
      if (master && i < 8) {
        for (const [a, b] of [
          [0, 0.5],
          [0.5, 1],
        ]) {
          const first = p(u, a);
          const next = p(u + 0.25, b);
          first[1] -= 0.06;
          next[1] -= 0.06;
          tubePath(out, 'steel', [first, next], 0.041, eave, 4);
        }
      }
    }
  }
  for (const x of [-12.31, 12.31]) {
    tubePath(
      out,
      'steel',
      [
        [x, 0, 30.83],
        [x, 9.71, 30.83],
      ],
      0.212,
      eave,
      master ? 10 : 6,
    );
  }
  const floor = 0.78;
  const enclosureHalf = 0.865;
  const subdivisions = master ? 18 : detail ? 10 : 5;
  const wallPoint = (u, d, y) => {
    const [x, roofY, z] = p(u, d);
    return [x, y ?? roofY - 0.075, z];
  };
  const inset = 0.43;
  for (let i = 0; i < subdivisions; i++) {
    const a = ((2 * i) / subdivisions - 1) * enclosureHalf;
    const b = ((2 * (i + 1)) / subdivisions - 1) * enclosureHalf;
    const glazing = [
      wallPoint(a, inset, floor),
      wallPoint(b, inset, floor),
      wallPoint(b, inset),
      wallPoint(a, inset),
    ];
    panel(out, 'lobbyGlass', glazing, tint([0.375, 0.514, 0.59], 0.96 + (i % 4) * 0.025));
    if (detail) {
      mullionStrip(out, glazing, 0.065, 'steel', tint(eave, 0.85));
      const bandLeft = wallPoint(a, inset, floor + 3.01);
      const bandRight = wallPoint(b, inset, floor + 3.01);
      const band = [
        bandLeft,
        bandRight,
        [bandRight[0], bandRight[1] + 0.083, bandRight[2]],
        [bandLeft[0], bandLeft[1] + 0.083, bandLeft[2]],
      ];
      panel(
        out,
        'steel',
        band.map(([x, y, z]) => [x, y, z + 0.025]),
        tint(eave, 0.84),
      );
    }
  }
  for (const sign of [-1, 1]) {
    const u = sign * enclosureHalf;
    const corners = [
      wallPoint(u, inset, floor),
      wallPoint(u, 0.99, floor),
      wallPoint(u, 0.99),
      wallPoint(u, inset),
    ];
    panel(out, 'lobbyGlass', sign > 0 ? corners : corners.reverse(), [0.34, 0.46, 0.52]);
  }
  if (detail) {
    const doorZ = p(0, inset)[2] + 0.042;
    for (const x of [-1.62, 0, 1.62])
      box(
        out,
        'steel',
        [x - 0.038, floor, doorZ - 0.025],
        [x + 0.038, floor + 2.93, doorZ + 0.026],
        tint(eave, 0.78),
      );
    box(
      out,
      'steel',
      [-1.67, floor + 2.93, doorZ - 0.025],
      [1.67, floor + 3.01, doorZ + 0.026],
      tint(eave, 0.78),
    );
  }
  box(out, 'stone', [-13.1, 0, 23.1], [13.1, floor, 31.4], stone);
  // The broad apron meets the approximate street grade in shallow courses.
  const steps = 4;
  for (let i = 0; i < steps; i++) {
    const near = 31.4 + (i * 1.75) / steps;
    const far = 31.4 + ((i + 1) * 1.75) / steps;
    const top = (floor * (steps - i)) / (steps + 1);
    box(out, 'stone', [-8.9, 0, near], [8.9, top, far], stone);
  }
}

function crownScreen(out, count) {
  const rim = Array.from({ length: 96 }, (_, i) => towerPoint((tau * i) / 96, 126));
  const xs = rim.map(([x]) => x);
  const left = Math.min(...xs) + 0.55;
  const right = Math.max(...xs) - 0.55;
  const rails = [[], []];
  for (let i = 0; i < count; i++) {
    const x = left + ((right - left) * (i + 0.5)) / count;
    const ends = [];
    for (let j = 0; j < rim.length; j++) {
      const a = rim[j];
      const b = rim[(j + 1) % rim.length];
      if ((a[0] <= x && b[0] > x) || (b[0] <= x && a[0] > x)) {
        ends.push(mixPoint(a, b, (x - a[0]) / (b[0] - a[0])));
      }
    }
    ends.sort((a, b) => a[2] - b[2]);
    const rear = mixPoint(ends[0], ends.at(-1), 0.035);
    const front = mixPoint(ends[0], ends.at(-1), 0.965);
    if (front[2] - rear[2] < 3) continue;
    const screenTop = Math.min(rear[1], front[1], 120.46) - 0.34;
    const tube = [0, 0.32, 0.68, 1].map((fraction) => {
      const point = mixPoint(rear, front, fraction);
      point[1] = screenTop - 0.23 * Math.sin(Math.PI * fraction);
      return point;
    });
    tubePath(out, 'steel', tube, 0.123, tint(eave, 0.91), 4);
    for (const [rail, end] of [
      [rails[0], tube[0]],
      [rails[1], tube.at(-1)],
    ]) {
      rail.push([end[0], end[1] - 0.1, end[2]]);
    }
  }
  for (const rail of rails) {
    tubePath(out, 'steel', rail, 0.174, tint(eave, 0.73), 4);
    const supportSpacing = Math.max(1, Math.floor(rail.length / 4));
    for (let i = 1; i < rail.length; i += supportSpacing) {
      const [x, y, z] = rail[i];
      tubePath(
        out,
        'steel',
        [
          [x, 118.83, z],
          [x, y, z],
        ],
        0.145,
        tint(eave, 0.68),
        4,
      );
    }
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
  if (tier !== 'skyline') crownScreen(out, tier === 'master' ? 32 : 8);
}

export const buildMaster = outward((out) => macro(out, 'master'), { open: ['lobbyGlass'], maxTriangles: 16000 });
export const buildDistrict = outward((out) => macro(out, 'district'), { open: ['lobbyGlass'], maxTriangles: 4000 });
export const buildSkyline = outward((out) => macro(out, 'skyline'), { open: ['lobbyGlass'], maxTriangles: 1000 });
