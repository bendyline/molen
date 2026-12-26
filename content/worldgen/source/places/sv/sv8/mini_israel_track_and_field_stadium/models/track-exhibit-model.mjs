import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plinth: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.93 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  track: { slot: 'trim', graph: 'concrete_plain', roughness: 0.91 },
  steel: { slot: 'roof', graph: 'metal_painted', roughness: 0.84 },
  field: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Miniature turf and lines',
    roughness: 1,
  },
};

const ref = 'palette:#ffffff';
const stone = [0.48, 0.43, 0.32];
const plinth = [0.64, 0.59, 0.48];
const concrete = [0.67, 0.65, 0.59];
const turf = [0.18, 0.37, 0.137];
const track = [0.58, 0.255, 0.225];
const lane = [0.9, 0.78, 0.64];
const metal = [0.52, 0.51, 0.43];
const seatBands = [
  [0.49, 0.55, 0.57],
  [0.26, 0.41, 0.5],
  [0.6, 0.59, 0.53],
  [0.42, 0.52, 0.49],
];

// Generic 1:25 miniature of a standard 400 m track: 84.39 m straights, 36.5 m inner bend
// radius and eight 1.22 m lanes. A single grandstand lines the +X straight.
const scale = 1 / 25;
const halfStraight = (84.39 / 2) * scale;
const innerRadius = 36.5 * scale;
const laneCount = 8;
const outerRadius = innerRadius + laneCount * 1.22 * scale;
const standFront = outerRadius + 0.15;
const standDepth = 1;
const margin = 0.25;
export const footprint = {
  minX: -(outerRadius + margin),
  maxX: standFront + standDepth + 0.065 + margin,
  minZ: -(halfStraight + outerRadius + margin),
  maxZ: halfStraight + outerRadius + margin,
};
const grade = 0.13;
const tiers = {
  skyline: { segments: 10, lanes: false, rows: 2, details: 0 },
  district: { segments: 16, lanes: true, rows: 6, details: 1 },
  street: { segments: 24, lanes: true, rows: 10, details: 2 },
  closeup: { segments: 40, lanes: true, rows: 14, details: 3 },
  master: { segments: 52, lanes: true, rows: 14, details: 4 },
};

function oval(radius, y, count) {
  const ring = [];
  for (const end of [-1, 1]) {
    for (let i = 0; i <= count; i++) {
      const a = (Math.PI * i) / count;
      ring.push([end * radius * Math.cos(a), y, end * (halfStraight + radius * Math.sin(a))]);
    }
  }
  return ring;
}

function horizontal(out, slot, corners, color) {
  const n = normalFor(corners[0], corners[1], corners[2]);
  out.addQuad(slot, ref, n[1] > 0 ? corners : [...corners].reverse(), [0, 1, 0], [], color);
}

function strip(out, slot, inner, outer, y, count, color) {
  const a = oval(inner, y, count),
    b = oval(outer, y, count);
  for (let j = 0; j < a.length; j++) {
    const k = (j + 1) % a.length;
    horizontal(out, slot, [a[j], a[k], b[k], b[j]], color);
  }
}

function trackFloor(out, tier) {
  const { segments, lanes } = tier;
  strip(out, 'track', innerRadius, outerRadius, grade + 0.005, segments, track);
  const border = oval(innerRadius, grade + 0.006, segments).reverse();
  out.addConvexPolygon('field', ref, border, [0, 1, 0], [], turf);
  if (lanes) {
    const width = (outerRadius - innerRadius) / laneCount;
    for (let i = 0; i <= laneCount; i++) {
      const r = innerRadius + width * i;
      strip(out, 'field', r - 0.004, r + 0.004, grade + 0.008, segments, lane);
    }
    // Finish line across the home straight in front of the stand.
    const middle = (innerRadius + outerRadius) / 2;
    const half = (outerRadius - innerRadius) / 2;
    for (const [x, z, dx, dz] of [[middle, -halfStraight + 0.01, half, 0.008]]) {
      const y = grade + 0.012;
      horizontal(
        out,
        'field',
        [
          [x - dx, y, z - dz],
          [x + dx, y, z - dz],
          [x + dx, y, z + dz],
          [x - dx, y, z + dz],
        ],
        lane,
      );
    }
  }
}

function stand(out, tier) {
  // Generic single uncovered stand along the home straight, 25 m deep and 15 m high at full size.
  const front = standFront;
  const depth = standDepth;
  const half = halfStraight;
  const rows = tier.rows;
  const tread = depth / rows;
  const rise = 0.6 / rows;
  box(out, 'concrete', [front - 0.052, grade, -half], [front, grade + 0.13, half], concrete);
  for (let i = 0; i < rows; i++) {
    const x = front + i * tread;
    const y = grade + 0.12 + (i + 1) * rise;
    box(out, 'concrete', [x, grade, -half], [x + tread, y, half], i % 2 ? concrete : plinth);
    if (!tier.details) continue;
    // Four equal seating sections separated by 3 m aisles at full size.
    const aisle = 0.12;
    const start = -half + 0.08;
    const length = (2 * half - 0.16 - 3 * aisle) / 4;
    const breaks = [0, 1, 2, 3].flatMap((k) => [
      start + k * (length + aisle),
      start + k * (length + aisle) + length,
    ]);
    for (let section = 0; section < breaks.length; section += 2) {
      const z0 = breaks[section],
        z1 = breaks[section + 1];
      const color = seatBands[(i + section) % seatBands.length];
      if (tier.details < 3) {
        box(out, 'steel', [x + tread * 0.19, y, z0], [x + tread * 0.75, y + 0.022, z1], color);
      } else {
        const spacing = (z1 - z0) / 10;
        for (let seat = 0; seat < 10; seat++) {
          const z = z0 + seat * spacing;
          if ((seat + 3 * i + section) % 13 === 0) continue;
          box(
            out,
            'steel',
            [x + tread * 0.19, y, z],
            [x + tread * 0.78, y + 0.019, z + spacing * 0.84],
            color,
          );
        }
      }
    }
  }
  const back = grade + 0.12 + rows * rise;
  box(
    out,
    'concrete',
    [front + depth, grade, -half],
    [front + depth + 0.065, back + 0.07, half],
    concrete,
  );
}

function light(out, tier, x, z) {
  const top = 1.22;
  box(out, 'concrete', [x - 0.024, grade, z - 0.024], [x + 0.024, top, z + 0.024], concrete);
  box(out, 'steel', [x - 0.08, top - 0.035, z - 0.028], [x + 0.08, top + 0.016, z + 0.03], metal);
  if (tier.details >= 2) {
    for (const dx of [-0.054, 0, 0.054]) {
      box(
        out,
        'steel',
        [x + dx - 0.022, top - 0.029, z + 0.022],
        [x + dx + 0.022, top + 0.008, z + 0.04],
        lane,
      );
    }
  }
}

export function buildTrackExhibit(out, level = 'master') {
  const tier = tiers[level];
  const { minX, maxX, minZ, maxZ } = footprint;
  const corners = [
    [minX + 0.16, minZ],
    [minX, minZ + 0.23],
    [minX, maxZ - 0.21],
    [minX + 0.19, maxZ],
    [maxX - 0.2, maxZ],
    [maxX, maxZ - 0.19],
    [maxX, minZ + 0.21],
    [maxX - 0.19, minZ],
  ];
  loft(
    out,
    'plinth',
    [-0.427, grade - 0.014].map((y) => corners.map(([x, z]) => [x, y, z])),
    stone,
  );
  const ground = corners.map(([x, z]) => [x, grade, z]);
  loft(out, 'field', [corners.map(([x, z]) => [x, grade - 0.014, z]), ground], turf);
  trackFloor(out, tier);
  stand(out, tier);
  // Floodlight masts at the four plinth corners.
  for (const x of [minX + 0.15, maxX - 0.15])
    for (const z of [minZ + 0.15, maxZ - 0.15]) light(out, tier, x, z);
}

export const buildSkyline = (out) => buildTrackExhibit(out, 'skyline');
export const buildDistrict = (out) => buildTrackExhibit(out, 'district');
export const buildStreet = (out) => buildTrackExhibit(out, 'street');
export const buildCloseup = (out) => buildTrackExhibit(out, 'closeup');
