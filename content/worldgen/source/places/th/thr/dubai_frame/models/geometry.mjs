import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  cladding: { graph: 'metal_stainless', slot: 'wall', roughness: 0.47, metallic: 0.63 },
  ornament: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.55, metallic: 0.62 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.68, metallic: 0.38 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'cool observation glazing',
    slot: 'window',
    roughness: 0.22,
    metallic: 0.18,
  },
};

const gold = [0.74, 0.52, 0.23];
const paleGold = [0.82, 0.63, 0.32];
const ornament = [0.47, 0.28, 0.098];
const glass = [0.17, 0.29, 0.33];
const galleryGlass = [0.17, 0.32, 0.45];
const limestone = [0.55, 0.49, 0.38];
const recessedBase = [0.095, 0.105, 0.11];
const towerDepth = 7.45;
export const entranceSill = 2.63;

function plate(out, slot, x0, y0, x1, y1, z, color) {
  const points = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ];
  quad(out, slot, z > 0 ? points : points.reverse(), [0, 0, Math.sign(z)], color);
}

function rosette(out, x, y, z, radius, sides, depthSlope = 0) {
  const facing = Math.sign(z);
  const normalLength = Math.hypot(1, depthSlope);
  for (let i = 0; i < sides; i++) {
    const a = (Math.PI * 2 * i) / sides;
    const b = (Math.PI * 2 * (i + 1)) / sides;
    const edge = (angle, r) => {
      const rise = r * Math.sin(angle);
      return [x + r * Math.cos(angle), y + rise, z + rise * depthSlope];
    };
    const points = [
      edge(a, radius * 0.79),
      edge(a, radius),
      edge(b, radius),
      edge(b, radius * 0.79),
    ];
    quad(
      out,
      'ornament',
      facing > 0 ? points : points.reverse(),
      [0, (-facing * depthSlope) / normalLength, facing / normalLength],
      ornament,
    );
  }
}

function tower(out, side, details) {
  const cx = side * 40.25;
  const liftCenter = cx - side * 2.6;
  const outline = [
    [cx - 6.25, -towerDepth],
    [cx + 4.2, -towerDepth],
    [cx + 6.25, towerDepth],
    [cx - 4.2, towerDepth],
  ];
  prism(out, 'cladding', outline, 2.8, 150, gold);
  prism(out, 'base', outline, 0, 2.8, limestone);
  if (!details) return;
  for (const z of [-7.53, 7.53]) {
    const offset = z > 0 ? 1.025 : -1.025;
    plate(out, 'cladding', cx + offset - 4.9, 6, cx + offset - 4.64, 145, z, paleGold);
    plate(out, 'cladding', cx + offset + 4.64, 6, cx + offset + 4.9, 145, z, paleGold);
    if (details > 1) {
      for (let i = 0; i < 28; i++) {
        for (let j = -1; j <= 1; j++) {
          const radius = (i + j) % 3 === 0 ? 1.24 : 0.86;
          const x = cx + offset + j * 2.85;
          if (z < 0 && Math.abs(x - liftCenter) < 1.25 + radius) continue;
          rosette(out, x, 10 + i * 4.66 + (j === 0 ? 1.6 : 0), z, radius, 8);
        }
      }
    }
  }
  plate(out, 'glazing', liftCenter - 1.25, 6, liftCenter + 1.25, 137.5, -7.56, glass);
  if (details > 1)
    for (let i = 0; i < 42; i++)
      plate(
        out,
        'cladding',
        liftCenter - 1.24,
        7.6 + i * 3.06,
        liftCenter + 1.24,
        7.73 + i * 3.06,
        -7.64,
        paleGold,
      );
}

function podiumBand(out, slot, lowY, highY, lowDepth, highDepth, color) {
  const east = 46.18;
  const slope = (lowDepth - highDepth) / (highY - lowY);
  const normalLength = Math.hypot(1, slope);
  for (const side of [-1, 1]) {
    const face = [
      [-east, lowY, side * lowDepth],
      [east, lowY, side * lowDepth],
      [east, highY, side * highDepth],
      [-east, highY, side * highDepth],
    ];
    quad(
      out,
      slot,
      side > 0 ? face : face.reverse(),
      [0, slope / normalLength, side / normalLength],
      color,
    );
    const end = [
      [side * east, lowY, -lowDepth],
      [side * east, highY, -highDepth],
      [side * east, highY, highDepth],
      [side * east, lowY, lowDepth],
    ];
    quad(out, 'cladding', side > 0 ? end : end.reverse(), [side, 0, 0], gold);
  }
}

function entrance(out, details) {
  const back = -7.46;
  const front = -11.45;
  const header = 5.45;
  const roof = 6.25;
  box(out, 'base', [-5.25, 0, front], [5.25, entranceSill, back], recessedBase);
  box(out, 'cladding', [-5.25, header, front], [5.25, roof, back], gold);
  box(out, 'cladding', [-5.25, entranceSill, front], [-4.55, header, back], gold);
  box(out, 'cladding', [4.55, entranceSill, front], [5.25, header, back], gold);
  plate(out, 'base', -4.55, entranceSill, 4.55, header, -10.85, recessedBase);
  plate(out, 'glazing', -0.96, entranceSill, 0.96, 5.16, -11.14, glass);
  if (details) {
    for (const x of [-1.02, -0.03, 0.99]) {
      plate(out, 'cladding', x, entranceSill, x + 0.05, 5.18, -11.21, paleGold);
    }
  }
  for (const center of [-2.86, 2.86]) {
    const steps = details > 1 ? 8 : 4;
    for (let step = 0; step < steps; step++) {
      const a = (step / steps) * Math.PI;
      const b = ((step + 1) / steps) * Math.PI;
      const p = [center + 1.34 * Math.cos(a), -11.13 - 0.34 * Math.sin(a)];
      const q = [center + 1.34 * Math.cos(b), -11.13 - 0.34 * Math.sin(b)];
      const dx = q[0] - p[0];
      const dz = q[1] - p[1];
      const length = Math.hypot(dx, dz);
      quad(
        out,
        'glazing',
        [
          [p[0], entranceSill, p[1]],
          [q[0], entranceSill, q[1]],
          [q[0], 5.08, q[1]],
          [p[0], 5.08, p[1]],
        ],
        [-dz / length, 0, dx / length],
        glass,
      );
      quad(
        out,
        'cladding',
        [
          [p[0], 5.08, p[1]],
          [q[0], 5.08, q[1]],
          [q[0], 5.32, q[1]],
          [p[0], 5.32, p[1]],
        ],
        [-dz / length, 0, dx / length],
        paleGold,
      );
    }
  }
}

function frame(out, details) {
  tower(out, -1, details);
  tower(out, 1, details);
  // The occupied mapped plan includes a shallow centered vestibule on the northeast side.
  box(out, 'base', [-46.18, 0, -7.48], [46.18, 1.25, 7.48], recessedBase);
  podiumBand(out, 'cladding', 1.25, 3.2, 7.48, 7.44, gold);
  podiumBand(out, 'glazing', 3.2, 8.4, 7.44, 4.92, galleryGlass);
  podiumBand(out, 'cladding', 8.4, 9.65, 4.92, 4.48, gold);
  box(out, 'roof', [-46.18, 9.65, -4.48], [46.18, 9.92, 4.48], paleGold);
  entrance(out, details);
  box(out, 'cladding', [-40.4, 140.4, -7.4], [40.4, 143.8, 7.4], gold);
  box(out, 'glazing', [-40.4, 143.8, -7.11], [40.4, 147.2, 7.11], glass);
  box(out, 'cladding', [-40.4, 147.2, -7.4], [40.4, 149.7, 7.4], gold);
  // 3 cm under the tops of the two legs, which reach the published height.
  box(out, 'roof', [-40.5, 149.7, -7.42], [40.5, 149.97, 7.42], paleGold);
  if (!details) return;
  for (const z of [-7.19, 7.19]) {
    for (let i = 0; i <= 34; i++) {
      const x = -34 + i * 2;
      plate(out, 'cladding', x - 0.065, 143.8, x + 0.065, 147.2, z, gold);
      if (details > 1 && i < 34) rosette(out, x + 1, 142.23, Math.sign(z) * 7.48, 0.64, 8);
    }
  }
  if (details > 1) {
    for (const side of [-1, 1]) {
      const slope = (-side * 2.52) / 5.2;
      for (let i = 0; i < 58; i++) {
        const x = -34 + i * 1.19;
        const y = 4.18 + (i % 3) * 1.44;
        const z = side * 7.52 + (y - 3.2) * slope;
        rosette(out, x, y, z, i % 2 === 0 ? 0.94 : 0.68, 10, slope);
      }
    }
  }
}

export const buildSkyline = layered((out) => frame(out, 0), { grade: 0 });
export const buildDistrict = layered((out) => frame(out, 1), { grade: 0 });
export const buildMaster = layered((out) => frame(out, 2), { grade: 0 });
