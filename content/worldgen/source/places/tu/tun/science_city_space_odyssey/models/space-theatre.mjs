/** The terracotta theater drum and radial Space Odyssey forecourt. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  masonry: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.64, metallic: 0.08 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.34, metallic: 0.12 },
};

const tau = Math.PI * 2;
const sand = [0.68, 0.55, 0.39];
const cream = [0.76, 0.695, 0.539];
const brick = [0.54, 0.315, 0.23];
const band = [0.57, 0.46, 0.331];
const red = [0.59, 0.248, 0.16];
const glass = [0.2, 0.34, 0.33];
const trim = [0.68, 0.62, 0.506];
const tint = (color, amount) => color.map((value) => value * amount);

function panel(out, slot, points, rgb) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), rgb);
}

function globePoint(theta, latitude, shim = 0) {
  const r = Math.cos(latitude);
  return [
    (16.6 * r + shim) * Math.cos(theta),
    8.15 + 14.7 * Math.sin(latitude),
    (16.6 * r + shim) * Math.sin(theta),
  ];
}

function theaterDome(out, sides, rows) {
  const step = -tau / sides;
  const maxPhi = 1.55;
  for (let i = 0; i < sides; i++) {
    const a = i * step;
    const b = a + step;
    for (let row = 0; row < rows; row++) {
      const lo = (row * maxPhi) / rows;
      const hi = ((row + 1) * maxPhi) / rows;
      const rgb = i % 5 === 0 || (i - row * 3) % 11 === 0 ? cream : sand;
      panel(
        out,
        'masonry',
        [globePoint(a, lo), globePoint(b, lo), globePoint(b, hi), globePoint(a, hi)],
        tint(rgb, 0.88 + ((i * 37 + row * 73) % 23) * 0.011),
      );
    }
  }
  const cap = Array.from({ length: sides }, (_, i) => globePoint(i * step, maxPhi));
  out.addConvexPolygon('roof', 'palette:#ffffff', cap, [0, 1, 0], ([x, , z]) => [x, z], cream);
}

function radialSupport(out, count) {
  for (let i = 0; i < count; i++) {
    const point = (radius, y, z = 0) => {
      const angle = (tau * i) / count + z;
      return [radius * Math.cos(angle), y, radius * Math.sin(angle)];
    };
    tube(out, 'frame', point(20.42, 0.08, -0.085), point(16.63, 8.72, 0.02), 0.11, red, 4);
    tube(out, 'frame', point(20.42, 0.08, 0.125), point(16.63, 8.72, 0.02), 0.11, red, 4);
  }
}

function complex(out, tier) {
  const master = tier === 'master';
  const district = tier === 'district';
  const count = master ? 72 : district ? 38 : 20;
  theaterDome(out, count, master ? 22 : district ? 12 : 6);
  profile(
    out,
    [
      [0, 16.54, 16.54, 'masonry', brick],
      [1.5, 16.54, 16.54, 'masonry', brick],
      [7.84, 16.55, 16.55, 'masonry', brick],
      [8.21, 16.61, 16.61, 'frame', band],
    ],
    master ? 52 : district ? 32 : 18,
  );
  profile(
    out,
    [
      [0, 22.7, 21.5, 'masonry', band],
      [0.65, 22.7, 21.5, 'masonry', band],
      [2.65, 22.7, 21.5, 'glass', glass],
      [2.92, 22.98, 21.74, 'frame', trim],
      [3.45, 22.96, 21.72, 'masonry', sand],
      [3.62, 21.2, 20.1, 'roof', band],
      [4.12, 17.1, 16.6, 'roof', band],
    ],
    master ? 48 : district ? 32 : 18,
  );
  profile(
    out,
    [
      [0, 11.1, 6.67, 'masonry', band],
      [0.4, 11.1, 6.67, 'masonry', band],
      [2.52, 11.1, 6.67, 'glass', glass],
      [2.77, 11.22, 6.73, 'frame', trim],
      [3.02, 11.31, 6.72, 'masonry', cream],
      [3.16, 10.93, 6.36, 'roof', band],
    ],
    master ? 28 : district ? 20 : 12,
    [0, 21.4],
  );
  if (master || district) radialSupport(out, master ? 12 : 6);
}

export const buildMaster = (out) => complex(out, 'master');
export const buildDistrict = (out) => complex(out, 'district');
export const buildSkyline = (out) => complex(out, 'skyline');
