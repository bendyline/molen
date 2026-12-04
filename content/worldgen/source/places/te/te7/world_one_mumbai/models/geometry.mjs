/** Completed World One tower, with cloverleaf residences and two narrower upper volumes. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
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

const stone = [0.72, 0.71, 0.65];
const shade = [0.53, 0.55, 0.53];
const glassColor = [0.35, 0.51, 0.55];
const steel = [0.49, 0.55, 0.56];
const roofColor = [0.45, 0.5, 0.46];
const phase = Math.PI / 2;
const plans = [
  {
    base: 5.9,
    top: 179.2,
    floors: 47,
    radius: 26.0,
    taper: 1.05,
    center: [0, 0],
    lobes: [0.205, 0.018],
  },
  {
    base: 179.2,
    top: 243.8,
    floors: 18,
    radius: 20.0,
    taper: 0.95,
    center: [0.9, -2.5],
    lobes: [0.14, 0.008],
  },
  {
    base: 243.8,
    top: 266.5,
    floors: 7,
    radius: 15.65,
    taper: 0.9,
    center: [1.5, -3.05],
    lobes: [0.09, -0.045],
  },
];

function point(tier, y, a, lip = 0) {
  const fraction = (y - tier.base) / (tier.top - tier.base);
  const delta = a - phase;
  const pattern =
    tier === plans[0]
      ? 1 + tier.lobes[0] * Math.cos(3 * delta) + tier.lobes[1] * Math.cos(6 * delta)
      : 1 + tier.lobes[0] * Math.cos(2 * delta) + tier.lobes[1] * Math.cos(delta);
  const radius = (tier.radius - tier.taper * fraction + lip) * pattern;
  return [tier.center[0] + radius * Math.cos(a), y, tier.center[1] + radius * Math.sin(a)];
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
  const columns = detail === 'master' ? Math.trunc(sides / 2) : Math.trunc(sides / 3);
  for (let i = 0; i < columns; i++) {
    const a = phase - (i / columns) * 2 * Math.PI;
    const width = detail === 'master' ? 0.012 : 0.019;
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
  const tier = plans[2];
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
  const footprint = ring(tier, 0, sides, 0.88);
  const plinthTop = ring(tier, 1.25, sides, 0.88);
  loft(out, 'foundation', [footprint, plinthTop], shade, { cap: false });
  cover(out, 'foundation', footprint, [0, 0, 0], shade, true);
  cover(out, 'foundation', plinthTop, [0, 1.25, 0], shade);
  loft(out, 'glass', [ring(tier, 1.22, sides, -0.65), ring(tier, 6.15, sides, -0.03)], glassColor, {
    cap: false,
  });
  if (detail === 'skyline') return;
  box(out, 'foundation', [-9.2, 0, 26], [9.2, 0.74, 37.9], shade);
  const roof = [
    [-8.6, 5.9, 27],
    [-8.3, 5.4, 36.8],
    [8.3, 5.4, 36.8],
    [8.6, 5.9, 27],
  ];
  quad(out, 'canopy', roof, normalFor(...roof.slice(0, 3)), [0.64, 0.75, 0.7]);
  for (const x of [-7.3, 7.3]) {
    box(out, 'metal', [x - 0.23, 0.73, 35.75], [x + 0.23, 5.35, 36.18], steel);
    box(out, 'metal', [x - 0.16, 5.29, 28], [x + 0.16, 5.51, 37.0], steel);
  }
}

function tower(out, detail) {
  const sides = { master: 34, district: 22, skyline: 14 }[detail];
  entry(out, sides, detail);
  for (const tier of plans) tierBody(out, tier, sides, detail);
  crown(out, sides, detail);
}

export const buildModel = (out) => tower(out, 'master');
export const buildDistrict = (out) => tower(out, 'district');
export const buildSkyline = (out) => tower(out, 'skyline');
