/** Long double-curved exhibition roof, raised Summer Street canopy and side halls. */
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.31, roughness: 0.57 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.85 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.35 },
  steel: { slot: 'trim', graph: 'metal_stainless', metallic: 0.33, roughness: 0.52 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
};

const rib = rgb('9eaaab');
const silver = ['afb8b8', 'aab4b4', 'b6bebb', 'a7b1b2'].map(rgb);
const wall = rgb('9b9f9a');
const base = rgb('a4a79d');
const shadow = rgb('7f8a89');
const glass = rgb('557078');
const clear = rgb('6a8387');
const height = 37.5;

function section(t, across, offset = 0) {
  const z = -305 + 610 * t;
  const width = 76 + 10 * Math.sin(t * Math.PI) + Math.max(0, t - 0.86) * 145;
  const ridge = 23.25 + 5.6 * Math.sin(t * Math.PI * 0.87) + 12.025 * t ** 5;
  const y = ridge - 6.15 * across * across + offset;
  return [width * across, y, z];
}

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function shell(out, detail) {
  const { long, across } = detail;
  for (let i = 0; i < long; i++) {
    const a = i / long;
    const b = (i + 1) / long;
    for (let j = 0; j < across; j++) {
      const l = (2 * j) / across - 1;
      const r = (2 * (j + 1)) / across - 1;
      face(
        out,
        'roof',
        [section(a, l), section(b, l), section(b, r), section(a, r)],
        silver[(j + Math.floor(i / 4)) % silver.length],
      );
      face(
        out,
        'roof',
        [section(a, r, -0.75), section(b, r, -0.75), section(b, l, -0.75), section(a, l, -0.75)],
        shadow,
      );
    }
    for (const side of [-1, 1]) {
      const p = [
        section(a, side),
        section(b, side),
        section(b, side, -0.9),
        section(a, side, -0.9),
      ];
      face(out, 'steel', side > 0 ? p : [...p].reverse(), rib);
      if (b > 0.965) continue;
      const [xa, ya, za] = section(a, side, -0.85);
      const [xb, yb, zb] = section(b, side, -0.85);
      const glazing = [
        [xa * 0.985, ya - 3.2, za],
        [xb * 0.985, yb - 3.2, zb],
        [xb * 0.985, yb, zb],
        [xa * 0.985, ya, za],
      ];
      face(out, 'glazing', side > 0 ? [...glazing].reverse() : glazing, clear);
    }
  }
  for (const end of [0, 1])
    for (let i = 0; i < across; i++) {
      const l = (2 * i) / across - 1;
      const r = (2 * (i + 1)) / across - 1;
      const p = [section(end, l, -0.75), section(end, r, -0.75), section(end, r), section(end, l)];
      face(out, 'steel', end === 1 ? p : [...p].reverse(), rib);
    }
  box(out, 'roof', [-0.59, height - 0.27, 302.6], [0.59, height, 305], silver[2]);
  if (detail.long < 20) return;
  for (let i = 1; i < long; i++) {
    const t = i / long;
    const curve = Array.from({ length: across / 2 + 1 }, (_, j) =>
      section(t, (4 * j) / across - 1, 0.022),
    );
    beamPath(out, 'steel', curve, 0.13, 0.16, rib);
  }
}

function mass(out, detail) {
  box(out, 'base', [-108.2, 0, -304.8], [108.2, 0.82, 304.5], base);
  box(out, 'wall', [-75.2, 0.73, -304.5], [75.2, 16.66, 275.1], wall);
  for (const side of [-1, 1]) {
    const left = side > 0 ? 74.9 : -108.2;
    const right = side > 0 ? 108.2 : -74.9;
    box(out, 'wall', [left, 0.78, -292.3], [right, 13.58, 284.1], wall);
    box(out, 'glazing', [left - 0.12, 13.51, -262.5], [right + 0.12, 19.98, 278.6], glass);
    box(out, 'roof', [left - 0.55, 19.84, -295.0], [right + 0.55, 20.98, 286.4], silver[0]);
    if (detail.long < 10) continue;
    for (let i = 0; i < detail.long; i++) {
      const z = -262 + (538 * i) / detail.long;
      const x = side > 0 ? right : left;
      box(out, 'steel', [x - 0.1, 13.57, z], [x + 0.1, 19.9, z + 0.2], rib);
      if (detail.long < 25 || i % 2 === 0) continue;
      box(out, 'glazing', [x - 0.13, 1.4, z + 0.48], [x + 0.13, 7.79, z + 4.88], shadow);
    }
  }
}

function front(out, detail) {
  box(out, 'base', [-98.5, 0.76, 273.2], [98.5, 3.3, 303], base);
  box(out, 'glazing', [-73.5, 3.15, 276.0], [73.5, 25.85, 282.2], glass);
  box(out, 'steel', [-72.9, 15.1, 280.8], [72.9, 16.45, 287.2], rib);
  box(out, 'wall', [-69.3, 26.25, 264.7], [69.3, 29.65, 280.32], wall);
  for (let i = 0; i < detail.portico; i++) {
    const x = -82.5 + (i * 165) / (detail.portico - 1);
    const x2 = x * 0.95;
    const t = (295.2 + 305) / 610;
    const y = section(t, x2 / section(t, 1)[0], -0.45)[1];
    beam(out, 'steel', [x, 3.03, 301.4], [x2, y, 295.2], 1.1, 1.6, rib);
    beam(out, 'steel', [x2, y - 0.7, 295.4], [x * 0.92, 28.8, 274.9], 0.62, 0.92, shadow);
  }
  if (detail.long < 10) return;
  for (let i = 1; i < detail.long; i++) {
    const x = -72.8 + (145.6 * i) / detail.long;
    box(out, 'steel', [x, 3.3, 282.17], [x + 0.19, 25.64, 282.3], rib);
  }
  for (const y of [8.8, 12.7, 20.9, 23.7])
    box(out, 'steel', [-73.2, y, 282.16], [73.2, y + 0.23, 282.3], rib);
}

function build(out, detail) {
  mass(out, detail);
  shell(out, detail);
  front(out, detail);
}

export const buildSkyline = (out) => build(out, { long: 8, across: 6, portico: 4 });
export const buildDistrict = (out) => build(out, { long: 16, across: 8, portico: 6 });
export const buildStreet = (out) => build(out, { long: 27, across: 12, portico: 8 });
export const buildCloseup = (out) => build(out, { long: 40, across: 16, portico: 9 });
