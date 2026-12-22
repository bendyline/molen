import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.91, metallic: 0 },
  step: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.89, metallic: 0 },
  dark: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.81, metallic: 0 },
};
const foot = [0.63, 0.55, 0.44];
const lime = [0.77, 0.68, 0.52];
const upper = [0.81, 0.73, 0.59];
const run = [0.76, 0.66, 0.51];
const aged = [0.71, 0.59, 0.44];
const shadow = [0.17, 0.15, 0.12];
const domeProfile = [
  [0.63, 17.25],
  [2.4, 17.24],
  [6.2, 16.83],
  [9.3, 16.18],
  [13.1, 14.99],
  [16.5, 13.49],
  [19.7, 11.63],
  [22.3, 9.78],
  [24.6, 7.79],
  [26.25, 5.99],
  [27.75, 4.04],
  [28.32, 2.63],
];

function ring(y, radius, segments) {
  return Array.from({ length: segments }, (_, i) => {
    const angle = (-2 * Math.PI * i) / segments;
    return [radius * Math.cos(angle), y, radius * Math.sin(angle)];
  });
}
function radiusAt(y) {
  for (let i = 1; i < domeProfile.length; i++) {
    const [level, radius] = domeProfile[i];
    if (y <= level) {
      const [prevY, prevRadius] = domeProfile[i - 1];
      return prevRadius + ((y - prevY) / (level - prevY)) * (radius - prevRadius);
    }
  }
  return domeProfile.at(-1)[1];
}
function face(out, material, points, color, isClockwise = true) {
  if (!isClockwise) points.reverse();
  quad(out, material, points, normalFor(...points.slice(0, 3)), color);
}

function stair(out, sign, detail) {
  const count = [16, 42, 145][detail];
  const height = (t) => 0.68 + 27.5 * t;
  const path = (t, offset, y) => {
    const theta = sign * (0.28 + 2.84 * t);
    const r = radiusAt(height(t)) + offset;
    return [r * Math.sin(theta), y, r * Math.cos(theta)];
  };
  for (let i = 0; i < count; i++) {
    const a = i / count;
    const b = (i + 1) / count;
    const ya = height(a);
    const yb = height(b);
    const p = (t, r, y) => path(t, r, y);
    const lowA = detail ? yb : ya;
    face(
      out,
      'step',
      [p(a, -0.08, lowA), p(a, 1.7, lowA), p(b, 1.7, yb), p(b, -0.08, yb)],
      run,
      sign > 0,
    );
    if (detail) {
      face(
        out,
        'step',
        [p(a, -0.081, ya), p(a, 1.7, ya), p(a, 1.7, yb), p(a, -0.081, yb)],
        aged,
        sign > 0,
      );
    }
    face(
      out,
      'trim',
      [p(a, 1.74, ya - 0.46), p(b, 1.74, yb - 0.46), p(b, 1.74, yb + 0.82), p(a, 1.74, ya + 0.82)],
      upper,
      sign > 0,
    );
    face(
      out,
      'trim',
      [p(a, 1.54, ya + 0.82), p(a, 1.74, ya + 0.82), p(b, 1.74, yb + 0.82), p(b, 1.54, yb + 0.82)],
      aged,
      sign > 0,
    );
    face(
      out,
      'step',
      [p(a, 1.54, ya), p(a, 1.54, ya + 0.82), p(b, 1.54, yb + 0.82), p(b, 1.54, yb)],
      run,
      sign > 0,
    );
  }
}

function granary(out, detail) {
  const count = [20, 32, 48][detail];
  // Wider mapped circle surrounds the compact masonry shell and stair feet.
  loft(
    out,
    'step',
    [ring(-1.85, 20.53, count), ring(0.36, 20.52, count), ring(0.65, 19.76, count)],
    foot,
  );
  const profile =
    detail === 0
      ? domeProfile.filter((_, i) => i % 2 === 0 || i === domeProfile.length - 1)
      : domeProfile;
  loft(
    out,
    'wall',
    profile.map(([y, r]) => ring(y, r, count)),
    lime,
  );
  loft(
    out,
    'trim',
    [ring(28.23, 2.63, count), ring(28.55, 2.62, count), ring(29, 2.15, count)],
    upper,
  );
  stair(out, -1, detail);
  stair(out, 1, detail);
  box(out, 'trim', [-1.44, 0.63, 16.97], [1.44, 3.99, 17.3], upper);
  box(out, 'dark', [-0.98, 0.65, 17.27], [0.98, 2.45, 17.37], shadow);
  const center = [0, 2.46, 17.39];
  const arcs = detail === 0 ? 6 : 12;
  for (let i = 0; i < arcs; i++) {
    const point = (index) => [
      Math.cos((Math.PI * index) / arcs) * 0.98,
      2.46 + Math.sin((Math.PI * index) / arcs) * 0.98,
      17.39,
    ];
    const points = [center, point(i), point(i + 1)];
    out.addTriangle(
      'dark',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      shadow,
    );
  }
}
export const buildSkyline = outward((out) => granary(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => granary(out, 1), { grade: -2 });
export const buildMaster = outward((out) => granary(out, 2), { grade: -2 });
