/** Asymmetric broadcast-center shell and its two independent building volumes. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-reference.json' with { type: 'json' };

export const surfaces = {
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.22,
    metallic: 0.11,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.68],
  },
  lattice: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.19 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  interiorGlass: { localRef: 'palette:#fffffd', slot: 'window', roughness: 0.37, metallic: 0.15 },
};

const pale = [0.86, 0.89, 0.89];
const steel = [0.48, 0.55, 0.57];
const glass = [0.31, 0.48, 0.53];
const interior = [0.16, 0.26, 0.29];
const concrete = [0.51, 0.5, 0.47];
const roof = [0.59, 0.61, 0.59];
const tau = Math.PI * 2;
const tint = (color, amount) => color.map((v) => v * amount);
const shellRadii = site.layout.shellRadii;

function radiusAt(theta, phi, offset) {
  const index = (((theta % tau) + tau) % tau) * shellRadii.length / tau;
  const i = Math.floor(index);
  const [outerA, innerA] = shellRadii[i % shellRadii.length];
  const [outerB, innerB] = shellRadii[(i + 1) % shellRadii.length];
  const outer = outerA + (outerB - outerA) * (index - i);
  const inner = innerA + (innerB - innerA) * (index - i);
  const middle = (outer + inner) / 2;
  return middle + ((outer - inner) / 2 + offset) * Math.cos(phi);
}

// +Z faces the public road. Its high southern shell encloses the office block.
function shellPoint(theta, phi, offset = 0) {
  const high = (1 + Math.sin(theta)) / 2;
  const lift = Math.pow(Math.cos(theta), 4);
  const lower = 0.15 + (Math.cos(theta) > 0 ? 8.9 : 6.6) * lift + high * 0.35;
  const upper = 27 + high * 27;
  const radial = radiusAt(theta, phi, offset);
  return [
    radial * Math.cos(theta),
    (upper + lower) / 2 + ((upper - lower) / 2 + offset) * Math.sin(phi),
    radial * Math.sin(theta),
  ];
}

function panel(out, slot, points, shade) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), shade);
}

function glazing(out, count, sides, ribs) {
  const step = tau / count;
  const arc = tau / sides;
  const twist = (angle) => 0.25 * Math.sin(angle) + 0.1 * Math.cos(angle);
  for (let i = 0; i < count; i++) {
    const theta = i * step;
    for (let j = 0; j < sides; j++) {
      const p = j * arc;
      const q = p + arc;
      const point = (t, angle, offset) => shellPoint(t + twist(angle), angle, offset);
      const glassColor = tint(glass, 0.86 + ((i * 37 + j * 67) % 13) * 0.025);
      panel(
        out,
        'glass',
        [
          point(theta, p, 0),
          point(theta, q, 0),
          point(theta + step, q, 0),
          point(theta + step, p, 0),
        ],
        glassColor,
      );
      if (i % ribs === 0) {
        const half = count >= 72 ? 0.0059 : count >= 44 ? 0.008 : 0.012;
        panel(
          out,
          'lattice',
          [
            point(theta - half, p, 0.26),
            point(theta - half, q, 0.26),
            point(theta + half, q, 0.26),
            point(theta + half, p, 0.26),
          ],
          pale,
        );
      }
      if (count >= 44 && j % 2 === 0) {
        panel(
          out,
          'lattice',
          [
            point(theta, p - 0.014, 0.21),
            point(theta, p + 0.014, 0.21),
            point(theta + step, p + 0.014, 0.21),
            point(theta + step, p - 0.014, 0.21),
          ],
          steel,
        );
      }
    }
  }
}

function internalVolume(out, center, rx, rz, floors, floorHeight, sides) {
  const shape = [
    [-4.75, rx, rz, 'foundation', concrete],
    [1.13, rx, rz, 'foundation', concrete],
  ];
  for (let floor = 1; floor <= floors; floor++) {
    const y = 1.13 + floor * floorHeight;
    shape.push([y - 0.45, rx - 0.4, rz - 0.4, 'interiorGlass', interior]);
    shape.push([y, rx, rz, 'lattice', steel]);
  }
  profile(out, shape, sides, center);
  profile(
    out,
    [
      [shape.at(-1)[0] - 0.55, rx, rz, 'roof', roof],
      [shape.at(-1)[0] + 0.2, rx - 0.5, rz - 0.5, 'roof', roof],
    ],
    sides,
    center,
  );
}

function center(out, tier) {
  const master = tier === 'master';
  const district = tier === 'district';
  glazing(out, master ? 72 : district ? 48 : 24, master ? 24 : district ? 12 : 8, master ? 1 : 2);
  internalVolume(
    out,
    [1, 33.4],
    27.8,
    9.45,
    master ? 9 : district ? 5 : 2,
    master ? 4.46 : district ? 8.03 : 20.07,
    master ? 28 : district ? 20 : 12,
  );
  internalVolume(
    out,
    [0, -40.0],
    31.6,
    15.4,
    master ? 5 : district ? 4 : 2,
    master ? 4.34 : district ? 5.43 : 10.85,
    master ? 24 : district ? 18 : 12,
  );
}

export const buildMaster = (out) => center(out, 'master');
export const buildDistrict = (out) => center(out, 'district');
export const buildSkyline = (out) => center(out, 'skyline');
