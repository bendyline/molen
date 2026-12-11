/** Completed World One tower, with cloverleaf residences and two narrower upper volumes. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  body: { slot: 'wall', graph: 'concrete_panel', roughness: 0.62, metallic: 0 },
  slab: { slot: 'trim', graph: 'concrete_plain', roughness: 0.74, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.14 },
  glass: {
    slot: 'window',
    localRef: 'palette:#a7c5c7',
    name: 'smoky gray-blue windows',
    roughness: 0.25,
    metallic: 0.19,
  },
  canopy: {
    slot: 'window',
    localRef: 'palette:#bad3ce',
    name: 'shaded entry canopy',
    roughness: 0.31,
    metallic: 0.13,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.65],
    doubleSided: true,
  },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88, metallic: 0 },
};

const stone = [0.83, 0.84, 0.83];
const shade = [0.64, 0.65, 0.64];
const glassColor = [0.31, 0.41, 0.48];
const steel = [0.73, 0.76, 0.76];
const roofColor = [0.45, 0.5, 0.46];
const phase = Math.PI / 2;
const { lower, upper } = JSON.parse(readFileSync(new URL('../map-frame.json', import.meta.url)));

function outline(points) {
  const ring = [...points].reverse();
  let distance = 0;
  const stations = ring.map(([x, z], i) => {
    const start = distance;
    const [a, b] = ring[(i + 1) % ring.length];
    distance += Math.hypot(a - x, b - z);
    return start;
  });
  stations.push(distance);
  return { ring, stations, distance };
}

const plans = [
  {
    base: 5.9,
    top: 179.2,
    floors: 47,
    center: [0, 0],
    outline: outline(lower),
  },
  {
    base: 179.2,
    top: 266.5,
    floors: 25,
    center: [-6, -1.5],
    outline: outline(upper),
  },
];

function point(tier, y, a, lip = 0) {
  const { ring: vertices, stations, distance } = tier.outline;
  const fraction = (phase - a) / (2 * Math.PI);
  const station = (fraction - Math.floor(fraction)) * distance;
  const i = stations.findIndex((end) => end > station) - 1;
  const t = (station - stations[i]) / (stations[i + 1] - stations[i]);
  const vertex = (offset) => vertices[(i + offset + vertices.length) % vertices.length];
  const radius = Math.hypot(...vertex(0).map((v, axis) => v - tier.center[axis]));
  const shape = tier.center.map((origin, axis) => {
    const p = vertex(-1)[axis], q = vertex(0)[axis], r = vertex(1)[axis], s = vertex(2)[axis];
    const curved = q + 0.5 * t * ((r - p) + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
    return origin + (curved - origin) * (1 + lip / radius);
  });
  return [shape[0], y, shape[1]];
}

function ring(tier, y, count, lip = 0) {
  return Array.from({ length: count }, (_, i) =>
    point(tier, y, phase - (i / count) * 2 * Math.PI, lip),
  );
}

function cover(out, slot, polygon, center, color, reverse = false) {
  for (let i = 0; i < polygon.length; i++) {
    const pair = [polygon[i], polygon[(i + 1) % polygon.length]];
    if (reverse) pair.reverse();
    const triangle = [center, ...pair];
    out.addTriangle(
      slot,
      '',
      triangle,
      normalFor(...triangle),
      [
        [0, 0],
        [0, 1],
        [1, 0],
      ],
      color,
    );
  }
}

function tierBody(out, tier, sides, detail) {
  const shape = [ring(tier, tier.base, sides), ring(tier, tier.top, sides)];
  loft(out, 'glass', shape, glassColor, { cap: false });
  cover(out, 'roof', shape[1], [tier.center[0], tier.top, tier.center[1]], roofColor);
  if (detail === 'skyline') return;
  const step = detail === 'master' ? 1 : 3;
  for (let floor = 1; floor < tier.floors; floor += step) {
    const y = tier.base + ((tier.top - tier.base) * floor) / tier.floors;
    const width = (tier === plans[0] ? 1.8 : 1.35) + (floor % 7 === 0 ? 0.35 : 0);
    loft(
      out,
      'slab',
      [
        ring(tier, y, sides, -0.11),
        ring(tier, y, sides, width),
        ring(tier, y + 0.44, sides, width),
        ring(tier, y + 0.44, sides, -0.11),
      ],
      floor % 7 === 0 ? shade : stone,
      { cap: false },
    );
  }
  const columns = detail === 'master' ? sides : Math.trunc(sides / 2);
  for (let i = 0; i < columns; i++) {
    const a = phase - (i / columns) * 2 * Math.PI;
    const width = detail === 'master' ? 0.024 : 0.037;
    const p = [
      point(tier, tier.base, a, 0.09),
      point(tier, tier.base, a - width, 0.09),
      point(tier, tier.top, a - width, 0.09),
      point(tier, tier.top, a, 0.09),
    ];
    quad(out, 'metal', p, normalFor(...p.slice(0, 3)), steel);
  }
}

function crown(out, sides, detail) {
  const tier = plans[1];
  const base = ring(tier, 266.22, sides, 0.04);
  const heights = base.map(
    (_, i) => 275.25 + 4.95 * Math.sin((i / sides) * Math.PI) * Math.sin((i / sides) * Math.PI),
  );
  const rim = base.map(([x, , z], i) => [x, heights[i], z]);
  const top = rim.map(([x, y, z]) => [
    tier.center[0] + (x - tier.center[0]) * 0.91,
    y,
    tier.center[1] + (z - tier.center[1]) * 0.91,
  ]);
  loft(out, 'body', [base, rim, top], stone, { cap: false });
  cover(out, 'roof', top, [tier.center[0], 274.93, tier.center[1]], roofColor);
  if (detail === 'skyline') return;
  const stride = detail === 'master' ? 2 : 4;
  for (let i = 0; i < sides; i += stride) {
    const a = phase - (i / sides) * 2 * Math.PI;
    const y = heights[i] - 0.58;
    const p = [
      point(tier, 267.35, a, 0.2),
      point(tier, 267.35, a - 0.027, 0.2),
      point(tier, y, a - 0.027, 0.27),
      point(tier, y, a, 0.27),
    ];
    quad(out, 'metal', p, normalFor(...p.slice(0, 3)), steel);
  }
}

function entry(out, sides, detail) {
  const tier = plans[0];
  const footprint = ring(tier, -3.2, sides, 0.1);
  const plinthTop = ring(tier, 0.44, sides, 0.1);
  loft(out, 'foundation', [footprint, plinthTop], shade, { cap: false });
  cover(out, 'foundation', footprint, [0, -3.2, 0], shade, true);
  cover(out, 'foundation', plinthTop, [0, 0.44, 0], shade);
  loft(out, 'glass', [ring(tier, 0.43, sides, -0.65), ring(tier, 6.15, sides, -0.03)], glassColor, {
    cap: false,
  });
  if (detail === 'skyline') return;
  box(out, 'foundation', [-3, -1.6, 19], [13.8, 0.38, 34], shade);
  const threshold = [[-3, 0.38, 33.9], [-3, 0.03, 38], [13.8, 0.03, 38], [13.8, 0.38, 33.9]];
  quad(out, 'foundation', threshold, normalFor(...threshold.slice(0, 3)), shade);
  box(out, 'glass', [2.07, 0.39, 21], [8.73, 4.12, 22.05], [0.19, 0.27, 0.33]);
  for (const x of [2.18, 4.3, 6.48, 8.6])
    box(out, 'metal', [x - 0.09, 0.39, 22.01], [x + 0.09, 4.18, 22.12], steel);
  box(out, 'metal', [2.09, 4.06, 22.01], [8.69, 4.21, 22.12], steel);
  const canopy = (y, scale) => Array.from({ length: 20 }, (_, i) => {
    const turn = phase - i * Math.PI / 10;
    return [5.4 + 9.3 * scale * Math.cos(turn), y - 0.45 * Math.sin(turn), 25.6 + 8 * scale * Math.sin(turn)];
  });
  const rim = canopy(5.75, 1);
  loft(out, 'metal', [canopy(5.42, 1), rim, canopy(5.74, 0.965)], steel, { cap: false });
  cover(out, 'canopy', canopy(5.74, 0.965), [5.4, 5.74, 25.6], [0.64, 0.75, 0.7]);
  for (const x of [-1.5, 12.3]) {
    box(out, 'metal', [x - 0.23, 0.36, 29.5], [x + 0.23, 5.4, 29.96], steel);
    box(out, 'metal', [x - 0.14, 5.32, 20.2], [x + 0.14, 5.52, 31.15], steel);
  }
}

function tower(out, detail) {
  const sides = { master: 34, district: 22, skyline: 18 }[detail];
  entry(out, sides, detail);
  for (const tier of plans) tierBody(out, tier, sides, detail);
  crown(out, sides, detail);
}

export const buildModel = (out) => tower(out, 'master');
export const buildDistrict = (out) => tower(out, 'district');
export const buildSkyline = (out) => tower(out, 'skyline');
