import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  soffit: { graph: 'concrete_plain', slot: 'roof', roughness: 0.91, metallic: 0 },
  edge: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.05 },
  track: {
    localRef: 'palette:#ffffff',
    name: 'running lanes',
    slot: 'foundation',
    roughness: 0.93,
    metallic: 0,
  },
  turf: {
    localRef: 'palette:#ffffff',
    name: 'grass field',
    slot: 'foundation',
    roughness: 0.95,
    metallic: 0,
  },
  seats: {
    localRef: 'palette:#ffffff',
    name: 'graded stand rows',
    slot: 'trim',
    roughness: 0.86,
    metallic: 0,
  },
};
const offwhite = [0.82, 0.79, 0.73],
  roof = [0.77, 0.76, 0.71],
  concrete = [0.6, 0.56, 0.5],
  shade = [0.45, 0.43, 0.39];
const blue = [0.27, 0.37, 0.48],
  red = [0.4, 0.27, 0.23],
  green = [0.33, 0.43, 0.24],
  chalk = [0.82, 0.81, 0.72];

function loop(n, rx, rz, y) {
  return Array.from({ length: n }, (_, i) => {
    const t = (-2 * Math.PI * i) / n;
    return [rx * Math.cos(t), y, rz * Math.sin(t)];
  });
}
function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function annulus(out, slot, outer, inner, color, underside = false) {
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const points = [outer[i], outer[j], inner[j], inner[i]];
    face(out, slot, underside ? points.reverse() : points, color);
  }
}
function verticalShell(out, slot, levels, color) {
  loft(out, slot, levels, color, { cap: false });
}
function pier(out, theta, width, depth, height, color) {
  const ux = Math.cos(theta),
    uz = Math.sin(theta);
  const dx = Math.sin(theta),
    dz = -Math.cos(theta);
  const x = 104.8 * ux,
    z = 133.9 * uz;
  const rings = [
    [0, 1],
    [height, 0.68],
  ].map(([y, taper]) =>
    [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ]
      .map(([u, v]) => [
        x + (ux * width * u + dx * depth * v) * taper + (ux * 3 * y) / height,
        y,
        z + (uz * width * u + dz * depth * v) * taper + (uz * 3 * y) / height,
      ])
      .reverse(),
  );
  loft(out, 'concrete', rings, color);
}
function bowl(out, detail, n) {
  const tierBreaks = [
    [0.0, 2.57],
    [0.36, 11.05],
    [0.67, 18.0],
    [1, 25.0],
  ];
  const rows = [1, 2, 4][detail];
  for (let tier = 0; tier < 3; tier++) {
    const [start, base] = tierBreaks[tier],
      [end, top] = tierBreaks[tier + 1];
    for (let row = 0; row < rows; row++) {
      const near = start + ((end - start) * row) / rows;
      const far = start + ((end - start) * (row + 1)) / rows;
      const y = base + ((top - base) * row) / rows;
      const riser = base + ((top - base) * (row + 1)) / rows;
      const inner = loop(n, 55 + 48 * near, 98 + 36 * near, y);
      const outer = loop(n, 55 + 48 * far, 98 + 36 * far, y);
      const upper = loop(n, 55 + 48 * far, 98 + 36 * far, riser);
      annulus(out, 'seats', outer, inner, row === rows - 1 && detail ? concrete : blue);
      verticalShell(out, 'seats', [upper, outer], shade);
    }
  }
  annulus(out, 'track', loop(n, 55, 98, 2.55), loop(n, 42, 86.5, 2.55), red);
  annulus(out, 'turf', loop(n, 42, 86.5, 2.55), loop(n, 0.07, 0.07, 2.55), green);
  box(out, 'turf', [-34, 2.53, -52.5], [34, 2.58, 52.5], green);
  if (detail) {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.13;
      annulus(
        out,
        'track',
        loop(n, 44 + a, 88 + a, 2.6),
        loop(n, 43.91 + a, 87.91 + a, 2.6),
        chalk,
      );
    }
    for (const z of [-52.5, 0, 52.5])
      box(out, 'track', [-34, 2.583, z - 0.1], [34, 2.613, z + 0.1], chalk);
    for (const x of [-34, 34])
      box(out, 'track', [x - 0.1, 2.583, -52.5], [x + 0.1, 2.613, 52.5], chalk);
  }
}
function stadium(out, detail) {
  const n = [20, 40, 72][detail];
  const base = loop(n, 107.2, 137.5, 0);
  const wallBottom = loop(n, 102.3, 132.1, 3.7);
  const wallTop = loop(n, 102.3, 132.1, 22.7);
  const girdle = loop(n, 108.2, 138.7, 25.4);
  verticalShell(out, 'concrete', [base, wallBottom, wallTop, girdle], concrete);
  annulus(out, 'concrete', girdle, loop(n, 103, 134, 25), offwhite);
  bowl(out, detail, n);

  const outer = loop(n, 112.6, 142.4, 31.85);
  const shoulder = loop(n, 106.3, 135.6, 33.85);
  const overhang = loop(n, 80.4, 112.0, 31.3);
  const bottom = loop(n, 111.8, 141.6, 27.35);
  const lip = loop(n, 80.4, 112.0, 30.54);
  annulus(out, 'soffit', outer, shoulder, offwhite);
  annulus(out, 'soffit', shoulder, overhang, roof);
  annulus(out, 'soffit', bottom, lip, shade, true);
  verticalShell(out, 'edge', [bottom, outer], roof);
  verticalShell(out, 'edge', [overhang, lip], offwhite);
  const count = [12, 24, 36][detail];
  for (let i = 0; i < count; i++) {
    const theta = (-2 * Math.PI * i) / count;
    pier(out, theta, 1.9, 1.48, 28.46, offwhite);
    if (detail === 2) {
      const j = i * 2;
      const a = shoulder[j],
        b = overhang[j],
        c = outer[j];
      const fragment = [
        [c[0], c[1] + 0.026, c[2]],
        [a[0], a[1] + 0.028, a[2]],
        [b[0], b[1] + 0.026, b[2]],
      ];
      for (let k = 1; k < fragment.length; k++) {
        const p = fragment[k - 1],
          q = fragment[k];
        const extend = 0.13;
        face(
          out,
          'edge',
          [
            [p[0] - extend, p[1], p[2] + extend],
            [q[0] - extend, q[1], q[2] + extend],
            [q[0] + extend, q[1], q[2] - extend],
            [p[0] + extend, p[1], p[2] - extend],
          ],
          offwhite,
        );
      }
    }
  }
}
export function buildMaster(out) {
  stadium(out, 2);
}
export const buildDistrict = outward(function buildDistrict(out) {
  stadium(out, 1);
}, { maxTriangles: 4000 });
export const buildSkyline = outward(function buildSkyline(out) {
  stadium(out, 0);
}, { maxTriangles: 1000 });
