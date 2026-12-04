import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ashlar: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.89, metallic: 0 },
  sandstone: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.92, metallic: 0 },
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.88, metallic: 0 },
  crown: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.26 },
};
const red = [0.64, 0.31, 0.23];
const deeper = [0.5, 0.23, 0.17];
const buff = [0.87, 0.76, 0.6];
const cream = [0.96, 0.84, 0.65];
const capColor = [0.74, 0.46, 0.2];

function plane(out, material, points, shade) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), shade);
}

function section(out, slot, x, z, profile, sides, shade) {
  loft(
    out,
    slot,
    profile.map(([y, r]) =>
      Array.from({ length: sides }, (_, i) => {
        const a = (-2 * Math.PI * i) / sides;
        return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
      }),
    ),
    shade,
  );
}

function portal(out, center, inner, outer, start, shoulder, top, halfDepth, cuts, bands) {
  for (const side of [-1, 1]) {
    const x0 = center + Math.min(side * inner, side * outer);
    const x1 = center + Math.max(side * inner, side * outer);
    box(out, 'ashlar', [x0, start, -halfDepth], [x1, shoulder, halfDepth], buff);
    box(out, 'limestone', [x0, shoulder, -halfDepth], [x1, top, halfDepth], buff);
    box(
      out,
      'sandstone',
      [x0, start, -halfDepth - 0.26],
      [x1, start + 0.58, halfDepth + 0.26],
      red,
    );
  }
  const arc = (i, radius, z) => {
    const a = Math.PI - (i * Math.PI) / cuts;
    return [center + radius * Math.cos(a), shoulder + radius * Math.sin(a), z];
  };
  for (let i = 0; i < cuts; i++) {
    const a = arc(i, inner, halfDepth);
    const b = arc(i + 1, inner, halfDepth);
    for (const face of [-1, 1]) {
      const z = halfDepth * face;
      const points = [arc(i, inner, z), arc(i + 1, inner, z), [b[0], top, z], [a[0], top, z]];
      plane(out, 'limestone', face > 0 ? points : points.reverse(), buff);
      if (bands) {
        const faceZ = z + face * 0.046;
        const points = [
          arc(i, inner, faceZ),
          arc(i + 1, inner, faceZ),
          arc(i + 1, inner + 0.4, faceZ),
          arc(i, inner + 0.4, faceZ),
        ];
        plane(out, 'sandstone', face > 0 ? points : points.reverse(), i % 3 === 0 ? deeper : red);
      }
    }
    plane(out, 'ashlar', [a, arc(i, inner, -halfDepth), arc(i + 1, inner, -halfDepth), b], cream);
  }
  box(
    out,
    'sandstone',
    [center - outer - 0.23, top, -halfDepth - 0.24],
    [center + outer + 0.23, top + 0.45, halfDepth + 0.24],
    red,
  );
}

function disk(out, x, y, face, cuts) {
  const center = [x, y, face * 4.08];
  const point = (i) => {
    const a = (face * 2 * Math.PI * i) / cuts;
    return [x + 0.79 * Math.cos(a), y + 0.79 * Math.sin(a), center[2]];
  };
  for (let i = 0; i < cuts; i++) {
    const points = [center, point(i), point(i + 1)];
    out.addTriangle(
      'sandstone',
      'palette:#ffffff',
      points,
      [0, 0, face],
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      i % 3 ? red : deeper,
    );
  }
}

function monument(out, detail) {
  const cuts = [6, 10, 18][detail];
  const steps = detail === 0 ? 2 : 6;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    box(
      out,
      'sandstone',
      [-15.4 + t, 1.6 * t, -10.8 + 4.9 * t],
      [15.4 - t, (1.6 * (i + 1)) / steps, 10.8 - 4.9 * t],
      i % 2 ? red : deeper,
    );
  }
  portal(out, 0, 4.5, 7.3, 1.6, 14.1, 21.45, 4, cuts, true);
  for (const s of [-1, 1]) {
    portal(out, 10.7 * s, 2.12, 3.36, 1.6, 7, 11.55, 3.33, cuts, detail !== 0);
    for (const front of [-1, 1]) {
      const z0 = Math.min(front * 3.95, front * 4.5);
      const z1 = Math.max(front * 3.95, front * 4.5);
      const x = s * 6.38;
      box(out, 'sandstone', [x - 0.44, 2.34, z0], [x + 0.44, 20.3, z1], red);
      if (detail > 0) {
        for (const y of [2.3, 3.12, 19.68, 20.16]) {
          box(out, 'sandstone', [x - 0.61, y, z0 - 0.12], [x + 0.61, y + 0.25, z1 + 0.12], deeper);
        }
        disk(out, s * 5.92, 17.48, front, cuts);
      }
    }
  }
  box(out, 'limestone', [-7.48, 21.88, -4.19], [7.48, 23.21, 4.19], cream);
  box(out, 'sandstone', [-7.86, 23.21, -4.61], [7.86, 23.79, 4.61], red);
  box(out, 'ashlar', [-7.27, 23.79, -4.03], [7.27, 25.93, 4.03], buff);
  box(out, 'sandstone', [-7.74, 25.93, -4.43], [7.74, 26.31, 4.43], deeper);
  box(out, 'limestone', [-6.82, 26.31, -3.86], [6.82, 27.38, 3.86], cream);
  if (detail > 0) {
    for (const side of [-1, 1]) {
      const z = 4.05 * side;
      box(out, 'sandstone', [-3.79, 24.12, z - 0.08], [3.79, 25.29, z + 0.08], red);
      box(out, 'limestone', [-3.44, 24.3, z - 0.12], [3.44, 25.07, z + 0.12], cream);
    }
  }
  section(
    out,
    'sandstone',
    0,
    0,
    [
      [27.38, 2.3],
      [27.76, 2.3],
      [27.97, 1.53],
    ],
    cuts,
    red,
  );
  section(
    out,
    'limestone',
    0,
    0,
    [
      [27.97, 1.53],
      [28.56, 1.78],
      [29.33, 1.49],
      [29.65, 0.87],
    ],
    cuts,
    cream,
  );
  section(
    out,
    'crown',
    0,
    0,
    [
      [29.62, 0.87],
      [30.05, 0.92],
      [30.39, 0.37],
      [30.63, 0.54],
      [31.27, 0.81],
      [31.75, 0.43],
      [32, 0.25],
    ],
    cuts,
    capColor,
  );
}

export const buildSkyline = (out) => monument(out, 0);
export const buildDistrict = (out) => monument(out, 1);
export const buildMaster = (out) => monument(out, 2);
