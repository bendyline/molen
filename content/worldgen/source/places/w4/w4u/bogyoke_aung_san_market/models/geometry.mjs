import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  box,
  profile,
  quad,
  gable,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.74, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.07 },
  shade: {
    localRef: 'palette:#ffffff',
    name: 'Arcade shade',
    slot: 'window',
    roughness: 0.79,
    metallic: 0,
  },
  footing: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
};
const cream = [0.84, 0.76, 0.69],
  red = [0.28, 0.048, 0.038],
  tile = [0.378, 0.098, 0.076],
  dark = [0.051, 0.048, 0.047],
  stone = [0.55, 0.49, 0.43],
  pale = [0.86, 0.84, 0.78];
function front(out, x0, y0, x1, y1, z, col, slot = 'shade') {
  quad(
    out,
    slot,
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    [0, 0, 1],
    col,
  );
}
function arc(out, x, y, z, r, w, n, fill) {
  const pt = (a, b) => [
    x + b * Math.cos((a * Math.PI) / n),
    y + b * Math.sin((a * Math.PI) / n),
    z,
  ];
  for (let i = 0; i < n; i++) {
    if (fill)
      out.addTriangle(
        'shade',
        'palette:#ffffff',
        [[x, y, z], pt(i, r), pt(i + 1, r)],
        [0, 0, 1],
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        fill,
      );
    quad(out, 'trim', [pt(i, r), pt(i, r + w), pt(i + 1, r + w), pt(i + 1, r)], [0, 0, 1], red);
  }
}
function market(out, t) {
  // The long street wing and two returns follow the inner and outer edges of OSM way 186939487.
  box(out, 'footing', [-72.4, 0, 5.9], [72.4, 0.32, 22.75], stone);
  box(out, 'wall', [-72.35, 0.29, 5.98], [72.35, 10.1, 22.68], cream);
  gable(out, -72.66, 72.66, 5.68, 23.02, 10.02, 3.1, tile);
  box(out, 'wall', [-7.7, 0.16, 7.9], [7.7, 16.4, 23.06], cream);
  box(out, 'roof', [-8.3, 15.38, 7.25], [8.3, 15.75, 23.75], tile);
  box(out, 'wall', [-6.76, 16.34, 8.9], [6.76, 17.37, 22.1], cream);
  profile(
    out,
    [
      [17.24, 6.56, 6.56],
      [18.5, 6.47, 6.47, 'wall', cream],
      [18.9, 6.38, 6.38, 'trim', red],
      [20.84, 5.4, 5.4, 'wall', cream],
      [22.52, 3.53, 3.53, 'wall', cream],
      [23.43, 1.5, 1.5, 'wall', cream],
      [23.57, 0.38, 0.38, 'wall', cream],
    ],
    t > 1 ? 28 : t ? 16 : 10,
    [0, 15.5],
  );
  front(out, -3.35, 0.33, 3.35, 7.1, 23.12, dark);
  const n = t > 1 ? 16 : 8;
  arc(out, 0, 13.2, 23.14, 1.08, 0.29, n, pale);
  arc(out, 0, 13.2, 23.14, -1.08, -0.29, n, pale);
  if (t) {
    front(out, -0.08, 13.12, 0.08, 14.02, 23.2, dark);
    front(out, 0, 13.12, 0.66, 13.27, 23.21, dark);
    front(out, -5.3, 9.65, 5.3, 10.37, 23.11, red, 'trim');
    box(out, 'trim', [-4.02, 7.13, 22.96], [4.02, 7.46, 23.89], red);
    for (const s of [-1, 1])
      quad(
        out,
        'trim',
        [
          [s * 4, 7.44, 23.92],
          [s * 4, 7.67, 23.92],
          [0, 9.11, 23.92],
          [0, 8.88, 23.92],
        ],
        [0, 0, 1],
        red,
      );
  }
  for (const s of [-1, 1]) {
    const end = s * 64.4,
      left = Math.min(s * 7.77, s * 57.3),
      right = Math.max(s * 7.77, s * 57.3);
    box(out, 'footing', [end - 7.53, 0, -22.79], [end + 7.53, 0.31, 6.03], stone);
    box(out, 'wall', [end - 7.45, 0.24, -22.72], [end + 7.45, 10.22, 6.12], cream);
    box(out, 'wall', [end - 6.7, 0.19, 20], [end + 6.7, 13.7, 23.28], cream);
    gable(out, end - 7.68, end + 7.68, -23.06, 6.53, 10.18, 2.37, tile);
    front(out, end - 3.1, 0.33, end + 3.1, 7.78, 23.34, dark);
    arc(out, end, 7.78, 23.34, 3.1, 0.35, n, dark);
    if (t) {
      front(out, end - 3.1, 4.43, end + 3.1, 4.94, 23.4, cream, 'wall');
      for (let k = 1; k < 8; k++) {
        const a = (k * Math.PI) / 8;
        const v = [3.06 * Math.cos(a), 3.06 * Math.sin(a)];
        quad(
          out,
          'trim',
          [
            [end - 0.075, 7.78, 23.43],
            [end + 0.075, 7.78, 23.43],
            [end + v[0] + 0.075, 7.78 + v[1], 23.43],
            [end + v[0] - 0.075, 7.78 + v[1], 23.43],
          ],
          [0, 0, 1],
          pale,
        );
      }
      for (let k = 0; k < 6; k++) {
        let z = -21.4 + k * 4.45;
        quad(
          out,
          'shade',
          [
            [s * 72, 0.42, z],
            [s * 72, 0.42, z + 3.32],
            [s * 72, 7.74, z + 3.32],
            [s * 72, 7.74, z],
          ],
          [s, 0, 0],
          dark,
        );
      }
    }
    front(out, left, 4.91, right, 8.6, 22.77, dark);
    box(out, 'trim', [left, 2.94, 22.62], [right, 3.11, 22.85], red);
    quad(
      out,
      'roof',
      [
        [left, 8.43, 23.7],
        [right, 8.43, 23.7],
        [right, 9.03, 22.6],
        [left, 9.03, 22.6],
      ],
      [0, 0.88, 0.48],
      tile,
    );
    const count = t ? 10 : 8;
    for (let i = 0; i < count; i++) {
      const x = left + ((i + 0.5) * (right - left)) / count;
      front(out, x - 1.36, 0.34, x + 1.36, 2.94, 22.75, dark);
      front(out, x + 1.77, 4.83, x + 2.21, 8.6, 22.83, cream, 'wall');
      if (!t) continue;
      if (i % 2 === 0) arc(out, x, 3.12, 22.81, 1.45, 0.2, t > 1 ? 12 : 6, null);
      else front(out, x - 0.76, 3.57, x + 0.76, 4.35, 22.79, stone);
      front(out, x - 2.18, 5.7, x + 2.16, 5.83, 22.88, pale, 'trim');
      if (t > 1) {
        for (let j = 0; j < 10; j++)
          front(out, x - 2.21 + j * 0.44, 4.9, x - 2.15 + j * 0.44, 5.7, 22.9, pale, 'trim');
        quad(
          out,
          'shade',
          [
            [x - 1.53, 0.55, 5.92],
            [x - 1.53, 7.85, 5.92],
            [x + 1.53, 7.85, 5.92],
            [x + 1.53, 0.55, 5.92],
          ],
          [0, 0, -1],
          dark,
        );
      }
    }
  }
}
export const buildSkyline = outward((out) => market(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => market(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => market(out, 2), { maxTriangles: 16000 });
export const buildCloseup = buildStreet;
