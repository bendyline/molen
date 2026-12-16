/** Space Theatre dome, angular pavilion and open north canopy. */
import site from '../site-reference.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube, tubePath } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  masonry: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.64, metallic: 0.08 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.34, metallic: 0.12 },
};

const buff = rgb('d8b27e');
const cream = rgb('d6b896');
const rootWall = rgb('a0805e');
const roof = rgb('969189');
const rearTerrace = rgb('635b4e');
const fascia = rgb('b46b42');
const stripe = rgb('873d30');
const canopy = rgb('bc711f');
const glazing = rgb('454743');
const footing = rgb('a68e74');
const spring = 4.22;
const tilt = 0.425;
const sinTilt = Math.sin(tilt);
const cosTilt = Math.cos(tilt);
const tau = 2 * Math.PI;
const rim = site.outlineMeters;

function point(theta, phi) {
  const sinPhi = Math.sin(phi);
  const radial = Math.cos(phi);
  const side = radial * Math.sin(theta);
  return [
    15.42 * radial * Math.cos(theta),
    spring + 15.1 * (sinPhi * cosTilt - side * sinTilt),
    15.72 * (sinPhi * sinTilt + side * cosTilt),
  ];
}

function abovePavilion(polygon) {
  const clipped = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i], b = polygon[(i + 1) % polygon.length];
    if (a[1] > spring) clipped.push(a);
    if ((a[1] > spring) === (b[1] > spring)) continue;
    const offset = (spring - a[1]) / (b[1] - a[1]);
    clipped.push(a.map((value, axis) => value + (b[axis] - value) * offset));
  }
  return clipped;
}

function shellPanel(out, corners, color) {
  const face = abovePavilion(corners);
  for (let i = 1; i < face.length - 1; i++) {
    const points = [face[0], face[i], face[i + 1]];
    const [u, v] = points.slice(1).map(point => point.map((value, k) => value - points[0][k]));
    const cross = [u[1]*v[2] - u[2]*v[1], u[2]*v[0] - u[0]*v[2], u[0]*v[1] - u[1]*v[0]];
    if (Math.hypot(...cross) <= 0.00001) continue;
    out.addTriangle('masonry', 'palette:#ffffff', points, normalFor(...points),
      [[0, 0], [1, 0], [1, 1]], color);
  }
}

function dome(out, sides, rows) {
  const bottom = -0.46;
  const top = 1.55;
  const bands = [[0.155, 0.205], [0.705, 0.754]];
  const regular = Array.from({ length: rows + 1 }, (_, i) => bottom + (top - bottom) * i / rows)
    .filter(phi => !bands.some(([lo, hi]) => phi >= lo - 0.018 && phi <= hi + 0.018));
  const levels = [...regular, ...bands.flat()].sort((a, b) => a - b);
  for (let i = 0; i < sides; i++) {
    const a = -tau * i / sides, b = -tau * (i + 1) / sides;
    for (let j = 0; j < levels.length - 1; j++) {
      const lo = levels[j], hi = levels[j + 1], middle = (lo + hi) / 2;
      const color = bands.some(([start, finish]) => middle > start && middle < finish) ? stripe : buff;
      shellPanel(out, [point(a, lo), point(b, lo), point(b, hi), point(a, hi)], color);
    }
  }
  const pole = Array.from({ length: sides }, (_, i) => point(-tau * i / sides, top));
  out.addConvexPolygon('masonry', 'palette:#ffffff', pole, [0, cosTilt, sinTilt], ([x, , z]) => [x, z], buff);
}

function pavilion(out, detail) {
  prism(out, 'masonry', rim, -1.45, 0.35, rootWall, { top: false });
  prism(out, 'masonry', rim, 0.35, 3.97, cream, { top: false, bottom: false });
  prism(out, 'frame', rim, 3.97, 4.16, fascia, { top: false, bottom: false });
  prism(out, 'roof', rim, 4.16, spring, roof, { bottom: false });
  // The rear terrace runs to the seam where the mapped shared footprint widens (OSM way 221183316).
  box(out, 'roof', [-18.69, spring, -47.09], [22.41, spring + 0.04, -13.5], rearTerrace);
  if (detail === 0) return;
  for (const z of [-30.5, -27.5, -24.5, -16, -12.9, -9.8, -6.7, -3.6]) {
    box(out, 'glass', [-19.2, 1.32, z - 0.34], [-19.07, 3.28, z + 0.34], glazing);
    box(out, 'glass', [22.87, 1.32, z - 0.34], [23.02, 3.28, z + 0.34], glazing);
  }
  box(out, 'glass', [22.89, 0.41, -23.3], [23.025, 2.7, -17.15], glazing);
  for (const z of [-22.1, -20.9, -19.7, -18.5]) {
    box(out, 'frame', [23.02, 0.43, z], [23.06, 2.72, z + 0.07], footing);
  }
}

function canopyPoint(theta) {
  const x = 19.2 * Math.cos(theta);
  const reach = 16.9 * Math.sin(theta);
  return [x, 12.7 + 0.66 * reach + 0.04 * x, 31 + reach];
}

function gardenCanopy(out, detail) {
  const count = [14, 24, 36][detail];
  const ring = Array.from({ length: count }, (_, i) => canopyPoint(tau * i / count));
  tubePath(out, 'frame', ring, 0.15, canopy, 4, true);
  const footings = [[-18, 14.7], [-15, 16], [-11, 17.2], [-5, 18], [3, 17.6], [9.2, 16.8], [15, 15.5], [20, 14.6]];
  const feet = detail === 0 ? footings.filter((_, i) => i % 2 === 0) : footings;
  for (const [x, z] of feet) {
    const theta = Math.acos(x / 20.5);
    const high = canopyPoint(theta);
    tube(out, 'frame', [x, -0.11, z], high, 0.17, canopy, 4);
    box(out, 'masonry', [x - 0.28, -0.85, z - 0.28], [x + 0.28, 0.12, z + 0.28], footing);
  }
}

function build(out, detail) {
  dome(out, [16, 34, 54][detail], [7, 13, 21][detail]);
  pavilion(out, detail);
  gardenCanopy(out, detail);
}

export const buildMaster = out => build(out, 2);
export const buildDistrict = out => build(out, 1);
export const buildSkyline = out => build(out, 0);
