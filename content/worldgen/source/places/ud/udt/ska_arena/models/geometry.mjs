/** Built 2023 arena shell, with leaning white perimeter frames and shaded recessed glass. */
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.69 },
  rib: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#62797b',
    name: 'Recessed arena glazing',
    roughness: 0.46,
  },
};
const light = rgb('dfe1dc'),
  white = rgb('d0d4d0'),
  seam = rgb('aeb7b7');
const roof = rgb('a7b0b1'),
  glass = rgb('758486'),
  shaded = rgb('617376'),
  ground = rgb('a6a69f');
const tau = Math.PI * 2;
const place = (a, x, z, y) => [x * Math.cos(a), y, z * Math.sin(a)];
function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points), color);
}

function arena(out, detail) {
  // OSM 1346091702 is the inner cylinder. Ways 1346091700/1 are the much broader roof.
  // The edge rises above the main axis and pinches down on the long sides.
  const n = [24, 48, 84, 144][detail];
  const tier = (a, i) => {
    const wave = Math.cos(2 * a);
    const levels = [
      [92, 92, -0.4],
      [92, 92, 3.1],
      [90, 90, 4.4],
      [91, 91, 12],
      [91.5, 91.5, 22],
      [91.8, 91.8, 30],
      [92, 92, 37],
      [163, 138, 37 + 3.2 * wave],
      [164.4, 139.3, 47.4 + 3.2 * wave],
      [146, 119, 49 + 2 * wave],
      [106, 92, 51.1],
      [60, 51, 52.6],
      [15, 13, 53.7],
    ];
    return place(a, ...levels[i]);
  };
  const indices = detail ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [0, 1, 2, 6, 7, 8, 10, 12];
  for (let k = 0; k < n; k++) {
    const a = (k * tau) / n,
      b = ((k + 1) * tau) / n;
    for (let j = 1; j < indices.length; j++) {
      const f = indices[j - 1],
        g = indices[j];
      const slot = f < 2 ? 'wall' : f < 6 ? 'glass' : 'roof';
      const color =
        f < 2
          ? ground
          : f < 6
            ? k % 3
              ? shaded
              : glass
            : f === 6
              ? rgb('414851')
              : f === 7
                ? seam
                : roof;
      face(out, slot, [tier(a, f), tier(a, g), tier(b, g), tier(b, f)], color);
    }
    if (detail > 1) {
      for (const j of [3, 4, 5]) {
        const band = (a, t) => {
          const [x, y, z] = tier(a, j);
          return [x * 1.002, y + t, z * 1.002];
        };
        face(out, 'rib', [band(a, 0), band(a, 0.47), band(b, 0.47), band(b, 0)], seam);
      }
      beam(out, 'rib', place(a, 91, 91, 4), place(a, 92.5, 92.5, 37), 0.23, 0.23, white);
      const [x, y, z] = tier(a, 7);
      beam(out, 'rib', place(a, 91, 91, 35.6), [x, y - 0.2, z], 0.44, 0.54, seam);
      if (detail === 3) {
        beam(out, 'rib', [x, y, z], tier(a, 8), 0.1, 0.13, seam);
        beam(out, 'rib', place(a, 93, 93, 36.3), tier(b, 7), 0.32, 0.35, seam);
      }
    }
  }
  for (const [i, slot, normal, color] of [
    [0, 'wall', [0, -1, 0], ground],
    [12, 'roof', [0, 1, 0], roof],
  ]) {
    const pts = Array.from({ length: n }, (_, k) => tier((k * tau) / n, i));
    out.addConvexPolygon(slot, 'palette:#ffffff', pts, normal, (p) => [p[0], p[2]], color);
  }
  // Leave the centre of the west entry free of low bracing.
  const bays = [18, 48, 84, 108][detail];
  for (let i = 0; i < bays; i++) {
    const a = (i * tau) / bays;
    if (Math.abs(a - Math.PI) < 0.29) continue;
    for (const turn of [-1, 1]) {
      const b = a + turn * 0.154;
      const landing = place(a, 116, 105, -0.36);
      const top = place(b, 136, 124, 38.1 + 2.65 * Math.cos(2 * b));
      const w = [2, 1.32, 0.84, 0.76][detail];
      beam(out, 'rib', landing, top, w, w, i % 3 ? seam : white);
      if (detail > 1) {
        beam(
          out,
          'rib',
          place(a, 106, 99, -0.33),
          place(b, 113, 108, 38.1 + 1.75 * Math.cos(2 * b)),
          0.55,
          0.66,
          seam,
        );
      }
    }
  }
  const steps = [2, 7, 12, 17][detail];
  for (let j = 0; j < steps; j++) {
    const x = -91 - (j * 36) / steps;
    box(out, 'wall', [x - 36 / steps, -0.31, -29], [x + 0.24, 3.05 * (1 - j / steps), 29], ground);
  }
  if (detail) {
    const points = Array.from({ length: 21 }, (_, i) => [
      -118,
      -0.4 + 31 * Math.sin((i * Math.PI) / 20),
      -44 * Math.cos((i * Math.PI) / 20),
    ]);
    beamPath(out, 'rib', points, 1.72, 2.28, seam);
    const ring = Array.from({ length: n }, (_, i) => tier((i * tau) / n, 7));
    beamPath(out, 'rib', ring, 0.81, 0.75, light, true);
    if (detail > 1)
      for (const [x, y, z] of points.slice(2, -2)) {
        beam(out, 'rib', [x, y, z], [-135, 39.5, z], 0.45, 0.44, white);
      }
  }
}
export const buildSkyline = (out) => arena(out, 0);
export const buildDistrict = (out) => arena(out, 1);
export const buildStreet = (out) => arena(out, 2);
export const buildCloseup = (out) => arena(out, 3);
