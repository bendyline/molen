import { beam } from '../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

// Metres along the canal at the existing Ballard anchor. Gate points are mitre tips.
// Clear widths from USACE, position and intermediate gates from OpenStreetMap.
const chambers = [
  { start: -163, end: 104, z: 3.8, half: 12.2, run: 5.9, tips: [-153.4, -39.3, 97.4] },
  { start: -104, end: -49, z: 31, half: 4.57, run: 2.2, tips: [-97.8, -51.9] },
];
const concrete = [0.51, 0.49, 0.427],
  coping = [0.715, 0.694, 0.637],
  iron = [0.089, 0.112, 0.116],
  stain = [0.225, 0.248, 0.19],
  enamel = [0.867, 0.88, 0.846],
  yellow = [0.944, 0.668, 0.078];

function chambersAt(out, detail) {
  for (const { start, end, z, half, run, tips } of chambers) {
    for (const side of [-1, 1]) {
      const edge = z + side * half;
      function quay(slot, w, lo, hi, over, color) {
        const a = edge + side * w,
          b = edge - side * over;
        box(out, slot, [start, lo, Math.min(a, b)], [end, hi, Math.max(a, b)], color);
      }
      quay('foundation', 2.24, -7.4, 1.11, 0, concrete);
      quay('wall', 2.31, 1.1, 1.4, 0.12, coping);
      quay('wall', 0.05, -4.9, 0.29, 0.045, stain);
      if (detail) {
        for (let x = start + 3.7; x < end - 1; x += 10.2) {
          if (tips.some((t) => Math.abs(t - run - x) < 1.4)) continue;
          const q = edge + side * 0.59;
          box(out, 'trim', [x - 0.14, 1.38, q - 0.14], [x + 0.14, 1.79, q + 0.14], yellow);
          box(out, 'trim', [x - 0.22, 1.78, q - 0.18], [x + 0.22, 1.87, q + 0.18], iron);
        }
      }
      for (const x of tips) {
        const hinge = x - run;
        const leaf = (slot, y, w, h, off, color) =>
          beam(out, slot, [hinge + off, y, edge], [x + off, y, z], w, h, color);
        leaf('wall', -3.05, 1.15, 8.42, 0, iron);
        leaf('roof', 1.27, 1.59, 0.26, 0, concrete);
        for (const offset of [-0.71, 0.71]) {
          leaf('trim', 2.43, 0.092, 0.095, offset, enamel);
          if (!detail) continue;
          leaf('trim', 1.96, 0.064, 0.065, offset, enamel);
          const n = half > 10 ? 6 : 3;
          for (let k = 0; k < n; k++) {
            const u = hinge + (run * k) / n + offset,
              v = edge - (side * half * k) / n;
            box(out, 'trim', [u - 0.047, 1.35, v - 0.045], [u + 0.047, 2.44, v + 0.045], enamel);
          }
        }
        if (detail) {
          // Gate machinery is schematic. Water and the intervening island belong to Earth.
          const v = edge + side * 1.43;
          box(out, 'wall', [hinge - 2.6, 1.36, v - 0.51], [hinge - 1.28, 2.23, v + 0.51], iron);
          box(out, 'trim', [hinge - 2.66, 2.22, v - 0.57], [hinge - 1.22, 2.34, v + 0.57], coping);
        }
      }
    }
  }
}

export function buildSkyline(out) {
  chambersAt(out, false);
}

export function buildCanalLock(out, spec) {
  Object.assign(spec, {
    assetId: spec.id,
    id: 'E19',
    size: [267, 9.8775, 48.99],
    actualBounds: { min: [-163, -7.4, -10.71], max: [104, 2.4775, 37.88] },
    scaleBasis:
      'Ballard Locks. USACE chamber sizes and OpenStreetMap gate axes. Wall thickness, coping heights and gate details estimated. Origin at facility point on upper water level.',
    fidelityTarget: 'medium-fi',
    qaCameras: [
      { name: 'chambers', position: [-81, 142, 125], lookAt: [-30, 0, 11], fov: 60 },
      { name: 'lower-gates', position: [-186, 10, 28], lookAt: [-141, 0, 8], fov: 60 },
      { name: 'small-lock', position: [-83, 4, 43], lookAt: [-95, 0.9, 30], fov: 62 },
      { name: 'footway', position: [-45, 3.1, -9], lookAt: [-39, 1.4, 5], fov: 64 },
    ],
    geographicProposal: { reviewSurface: 'water' },
    mediumFiContext: {
      scale: 2.9,
      focus: { center: [-29, -18, 11] },
      water: { path: 'review-water.json' },
    },
    runtimeLodOverlay: {
      module:
        'content/worldgen/source/reusable/infrastructure/e19_canal_lock/models/canal-lock.mjs',
      export: 'buildSkyline',
      level: 'skyline',
      errorMeters: 0.6,
    },
  });
  chambersAt(out, true);
}
