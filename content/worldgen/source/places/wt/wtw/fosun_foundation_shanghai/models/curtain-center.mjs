/** The Fosun Foundation's cantilevered gallery and three concentric curtain tracks. */
import {
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.79, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.37, metallic: 0.37 },
  underside: { slot: 'trim', graph: 'metal_painted', roughness: 0.67, metallic: 0.18 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.23 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84, metallic: 0 },
};

export const plinthBottom = -1.25;

const tau = 2 * Math.PI;
const granite = [0.25, 0.17, 0.12];
const lightStone = [0.4, 0.32, 0.26];
const clearGlass = [0.07, 0.09, 0.11];
const darkGlass = [0.05, 0.09, 0.11];
const railBronze = [0.45, 0.21, 0.1];
const screenTints = [
 [0.51, 0.27, 0.13],
 [0.59, 0.32, 0.16],
 [0.46, 0.23, 0.1],
 [0.54, 0.29, 0.14],
 [0.42, 0.21, 0.09],
];

function outline(width, depth, radius, steps) {
  const x = width / 2 - radius;
  const z = depth / 2 - radius;
  const centers = [
    [-x, -z],
    [-x, z],
    [x, z],
    [x, -z],
  ];
  return centers.flatMap(([cx, cz], corner) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const angle = (-(corner + 1 + i / steps) * Math.PI) / 2;
      return [cx + Math.cos(angle) * radius, cz + Math.sin(angle) * radius];
    }),
  );
}

function roundedSlab(out, slot, width, depth, radius, bottom, top, color, steps) {
  const plan = outline(width, depth, radius, steps);
  loft(
    out,
    slot,
    [bottom, top].map((y) => plan.map(([x, z]) => [x, y, z])),
    color,
  );
}

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function lintel(out, slot, centerX, centerZ, width, depth, lo, hi, cut, color) {
  loft(
    out,
    slot,
    [lo, hi].map((y) => chamferedRectangle(centerX, y, centerZ, width, depth, cut)),
    color,
  );
}

function core(out, detailed, cornerSteps) {
  lintel(out, 'paving', 0, -0.7, 27.3, 19.4, plinthBottom, 0.2, 0.4, lightStone);
  box(out, 'glass', [-9.5, 0.2, -9.05], [9.5, 4.65, 6.05], clearGlass);
  for (const x of [-10.85, 10.85]) {
    lintel(out, 'granite', x, -0.1, 3.35, 18.35, 0.2, 4.7, 0.28, granite);
  }
  lintel(out, 'underside', 0, 0, 37, 26.1, 4.6, 5.0, 1.5, [0.26, 0.22, 0.18]);
  roundedSlab(out, 'bronze', 39.5, 28.8, 3.2, 5.0, 6.45, railBronze, cornerSteps);
  lintel(out, 'granite', 0, -0.7, 30.8, 21.8, 6.45, 10.5, 0.6, lightStone);
  lintel(out, 'glass', 0, 0, 32, 21.5, 10.5, 17.1, 1.05, darkGlass);
  roundedSlab(out, 'granite', 36, 25.6, 2.9, 16.95, 17.65, granite, cornerSteps);
  lintel(out, 'granite', 0, -0.65, 31.7, 22.1, 17.65, 20.55, 0.85, lightStone);
  roundedSlab(out, 'underside', 41.0, 29.5, 4.1, 20.48, 20.9, railBronze, cornerSteps);
  roundedSlab(out, 'bronze', 40.3, 28.9, 3.9, 20.9, 21.45, railBronze, cornerSteps);
  roundedSlab(out, 'roof', 38.3, 27.2, 3.3, 21.45, 21.58, [0.49, 0.49, 0.46], cornerSteps);
  // Generic rule: the rooftop terrace pavilion is centred on the roof.
  lintel(out, 'granite', 0, -0.65, 25.0, 17.4, 21.58, 22.25, 1.2, lightStone);
  lintel(out, 'roof', 0, -0.65, 24.2, 16.6, 22.25, 22.4, 1.1, [0.44, 0.43, 0.39]);
  if (!detailed) return;

  // Five stepped bronze fascias behind the moving sleeves, each carried
  // by the stone gallery. Leave the glazing above the balcony clear.
  for(let i=0;i<5;i++){
    const lo=6.46+.8*i;
    roundedSlab(out, 'bronze', 35.8-.32*i, 24.9-.28*i, 2.5,lo,lo+.67,railBronze,cornerSteps);
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.65;
    box(out, 'underside', [x - 0.045, 0.2, 6.052], [x + 0.045, 4.58, 6.15], railBronze);
  }
  box(out, 'underside', [-3.2, 0.2, 6.17], [3.2, 0.34, 6.58], [0.36, 0.31, 0.26]);
  for (let i = -7; i <= 7; i++) {
    const x = i * 2.07;
    box(out, 'underside', [x - 0.055, 10.52, 10.755], [x + 0.055, 16.94, 10.84], railBronze);
    box(out, 'underside', [x - 0.055, 10.52, -10.84], [x + 0.055, 16.94, -10.755], railBronze);
  }
  box(out, 'underside', [-15.15, 13.55, 10.754], [15.15, 13.66, 10.86], railBronze);
  box(out, 'underside', [-15.15, 13.55, -10.86], [15.15, 13.66, -10.754], railBronze);
  // Bronze rails sit above the exposed balcony while the screen passes outside it.
  roundedSlab(out, 'underside', 35.1, 24.45, 2.6, 10.5, 10.71, railBronze, cornerSteps);
  // Two generic rooftop plant boxes, symmetric about the roof centre.
  for (const x of [-9.7, 4.9]) {
    box(out, 'underside', [x, 22.4, -2.2], [x + 4.8, 22.85, 0.9], [0.53, 0.46, 0.36]);
  }
}

function track(plan) {
  let length = 0;
  const edges = plan.map((a, i) => {
    const b = plan[(i + 1) % plan.length];
    const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const start = length;
    length += size;
    return { a, b, start, size };
  });
  return (u) => {
    const distance = (u % 1) * length;
    const edge = edges.find(({ start, size }) => distance < start + size) ?? edges.at(-1);
    const fraction = (distance - edge.start) / edge.size;
    return edge.a.map((value, i) => value + (edge.b[i] - value) * fraction);
  };
}

const curtainTracks = [
  { width: 40.6, depth: 29.15, radius: 4.05, top: 20.56, offset: 0.055 },
  { width: 39.35, depth: 27.9, radius: 3.8, top: 20.56, offset: 0.13 },
  { width: 38.1, depth: 26.65, radius: 3.6, top: 20.56, offset: 0.205 },
];

function hem(u, phase, variation) {
  const envelope = Math.cos(tau * (2 * u + phase)) * 0.46;
  const smallWave = Math.cos(tau * (3 * u + phase + 0.18)) * 0.055;
  return 2 + 14 * Math.max(0, Math.min(1, 0.5 + envelope + smallWave + variation));
}

function screenTubes(out, tier, cornerSteps) {
  const count = tier === 'master' ? 225 : 51;
  for (const [layer, curtain] of curtainTracks.entries()) {
    const { width, depth, radius, top, offset } = curtain;
    const sample = track(outline(width, depth, radius, cornerSteps));
    for (let index = 0; index < count; index++) {
      const u = (index + 0.5 * layer) / count;
      const [x, z] = sample(u);
      const variation = ((index % 5) - 2) * 0.008;
      tube(
        out,
        'bronze',
        [x, top - hem(u, offset, variation), z],
        [x, top, z],
        tier === 'master' ? 0.15 : 0.4,
        screenTints[(index + 2 * layer) % screenTints.length],
        6,
      );
    }
  }
}

function skylineScreen(out) {
  for (const [layer, { width, depth, radius, top, offset }] of curtainTracks.entries()) {
    const sample = track(outline(width, depth, radius, 2));
    const count = 32;
    for (let i = 0; i < count; i++) {
      const a = i / count;
      const b = (i + 1) / count;
      const [x0, z0] = sample(a);
      const [x1, z1] = sample(b);
      const points = [
        [x0, top - hem(a, offset, 0), z0],
        [x1, top - hem(b, offset, 0), z1],
        [x1, top, z1],
        [x0, top, z0],
      ];
      const tint = screenTints[(layer + Math.floor(i / 3)) % screenTints.length];
      face(out, 'bronze', points, tint);
      face(out, 'bronze', [...points].reverse(), tint);
    }
  }
}

export function buildFosunFoundation(out, tier = 'master') {
  const cornerSteps = tier === 'master' ? 5 : 2;
  core(out, tier === 'master', cornerSteps);
  if (tier === 'skyline') skylineScreen(out);
  else screenTubes(out, tier, cornerSteps);
}

export const buildSkyline = (out) => buildFosunFoundation(out, 'skyline');
export const buildDistrict = (out) => buildFosunFoundation(out, 'district');
