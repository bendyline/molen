/** Contemporary Gezira theater with a recessed entry and low stone arcades. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  body: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.84 },
  plinth: { graph: 'stone_travertine', slot: 'foundation', metallic: 0, roughness: 0.82 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.88 },
  trim: { graph: 'stone_limestone', slot: 'trim', metallic: 0, roughness: 0.74 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'theatre entrance glazing',
    slot: 'window',
    metallic: 0.12,
    roughness: 0.25,
  },
};
const cream = [0.73, 0.66, 0.54],
  pale = [0.8, 0.73, 0.61],
  shaded = [0.55, 0.47, 0.34];
const ground = [0.61, 0.56, 0.47],
  roof = [0.6, 0.57, 0.51];
const closed = [0.14, 0.2, 0.2],
  glass = [0.19, 0.27, 0.28];
const scale = (c, f) => c.map((x) => x * f);
function face(out, name, points, color, direction = [0, 0, 1]) {
  const n = normalFor(...points.slice(0, 3));
  const oriented =
    n.reduce((sum, x, i) => sum + x * direction[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, name, oriented, normalFor(...oriented.slice(0, 3)), color);
}
function arcade(out, cx, base, h, r, top, z, depth, segments, finish) {
  const profile = (i) => {
    const u = (i * 2) / segments - 1;
    return [cx + r * u, base + h + r * 0.94 * Math.pow(Math.max(0, 1 - u * u), 0.56)];
  };
  for (let i = 0; i < segments; i++) {
    const [x0, y0] = profile(i),
      [x1, y1] = profile(i + 1);
    const [a, b, c, d] = [
      [x0, y0, z],
      [x1, y1, z],
      [x1, top, z],
      [x0, top, z],
    ];
    face(out, 'body', [a, b, c, d], scale(finish, 0.98 + 0.018 * (i % 3)));
    face(out, 'trim', [a, [x0, y0, z - depth], [x1, y1, z - depth], b], shaded, [0, -1, 0]);
    face(
      out,
      'trim',
      [
        [x0, y0 + 0.03, z + 0.06],
        [x1, y1 + 0.03, z + 0.06],
        [x1, y1 + 0.27, z + 0.06],
        [x0, y0 + 0.27, z + 0.06],
      ],
      pale,
    );
  }
  for (const side of [-1, 1]) {
    const edge = cx + side * r,
      pier = cx + side * (r + 0.61);
    box(
      out,
      'body',
      [Math.min(edge, pier), base, z - depth],
      [Math.max(edge, pier), top, z],
      finish,
    );
    box(
      out,
      'trim',
      [Math.min(edge, pier) - 0.08, base, z - depth - 0.03],
      [Math.max(edge, pier) + 0.08, base + 0.45, z + 0.15],
      shaded,
    );
  }
  box(
    out,
    'glass',
    [cx - r + 0.06, base, z - depth - 0.19],
    [cx + r - 0.06, base + h + r * 0.97, z - depth - 0.11],
    closed,
  );
}
function screen(out, x, z, detailed) {
  const width = 3.35,
    y0 = 6.6,
    y1 = 20.8;
  box(
    out,
    'trim',
    [x - width / 2 - 0.24, y0 - 0.28, z - 0.08],
    [x + width / 2 + 0.24, y1 + 0.28, z + 0.09],
    pale,
  );
  box(out, 'glass', [x - width / 2, y0, z + 0.09], [x + width / 2, y1, z + 0.12], closed);
  for (let i = 0; i < (detailed ? 8 : 4); i++) {
    const y = y0 + ((i + 0.5) * (y1 - y0)) / (detailed ? 8 : 4);
    const l = width * 0.42,
      h = detailed ? 0.81 : 1.51;
    for (const side of [-1, 1]) {
      const u = x + side * l;
      face(
        out,
        'trim',
        [
          [x, y - h, z + 0.16],
          [u, y, z + 0.16],
          [u, y + 0.19, z + 0.16],
          [x, y - h + 0.19, z + 0.16],
        ],
        pale,
      );
      face(
        out,
        'trim',
        [
          [u, y, z + 0.16],
          [x, y + h, z + 0.16],
          [x, y + h + 0.19, z + 0.16],
          [u, y + 0.19, z + 0.16],
        ],
        pale,
      );
    }
  }
}
function build(out, segments, mode) {
  const lite = mode === 'skyline';
  box(out, 'plinth', [-54, 0, -41], [54, 0.92, 40], ground);
  for (let i = 0; i < 4; i++) {
    box(
      out,
      'plinth',
      [-22 + i * 0.45, 0, 39 + i * 0.3],
      [22 - i * 0.45, 0.23 + i * 0.24, 46 - i * 1.4],
      ground,
    );
  }
  box(out, 'body', [-29, 0.92, -39], [29, 20, 9], cream);
  box(out, 'body', [-20, 20, -36], [22, 27.5, -4], cream);
  box(out, 'roof', [-20.5, 27.5, -36.5], [22.5, 28.3, -3.5], roof);
  box(out, 'body', [-34, 0.92, -15], [34, 21.3, 16.7], cream);
  box(out, 'roof', [-35, 21.28, -15.6], [35, 22.4, 17.3], pale);
  box(out, 'body', [-14, 22.92, 15], [14, 23.5, 34], cream);
  box(out, 'body', [-19, 22.1, 9], [19, 25.35, 30], cream);
  box(out, 'roof', [-19.5, 25.35, 8.5], [19.5, 26.3, 30.5], pale);
  box(out, 'roof', [-14.8, 23.45, 14.8], [14.8, 24.25, 35.1], pale);
  for (const side of [-1, 1]) {
    const left = side < 0 ? -51 : 15,
      right = side < 0 ? -15 : 51;
    box(out, 'body', [left, 0.92, -20], [right, 11.2, 27], cream);
    box(out, 'roof', [left - 0.4, 11.17, -20.4], [right + 0.4, 11.84, 27.4], pale);
    const x = side * 21;
    box(out, 'body', [x - 4.2, 0.92, 17], [x + 4.2, 22.8, 34], pale);
    box(out, 'roof', [x - 4.65, 22.8, 16.6], [x + 4.65, 23.5, 34.4], pale);
    if (lite) {
      for (let j = 0; j < 4; j++) {
        const center = side * (26 + j * 6.2);
        box(out, 'glass', [center - 1.35, 1.1, 27.06], [center + 1.35, 6.5, 27.15], closed);
      }
    } else {
      screen(out, x, 34.02, mode === 'master');
      for (let j = 0; j < 4; j++)
        arcade(out, side * (27.6 + j * 5.85), 0.92, 4.66, 2.55, 9.7, 30.43, 3.22, segments, cream);
      box(out, 'trim', [left - 0.2, 9.66, 27.32], [right + 0.2, 10.35, 30.74], pale);
    }
  }
  arcade(out, 0, 0.92, 10.8, 10.5, 23.45, 35.06, 6.3, segments * 2, pale);
  box(out, 'trim', [-11.35, 23.43, 29], [11.35, 24.18, 35.44], pale);
  for (let j = 0; j < (lite ? 3 : 10); j++) {
    const x = -9.6 + (j + 0.5) * (19.2 / (lite ? 3 : 10));
    box(out, 'trim', [x - 0.06, 0.94, 28.82], [x + 0.06, 10.9, 28.95], shaded);
  }
  if (!lite) {
    for (let j = 0; j < 9; j++) {
      const x = -17.6 + j * 4.4;
      box(out, 'glass', [x - 1.2, 3.7, -39.08], [x + 1.2, 8.5, -39.02], glass);
    }
  }
}
export const buildSkyline = (out) => build(out, 3, 'skyline');
export const buildDistrict = (out) => build(out, 5, 'district');
export const buildMaster = (out) => build(out, 10, 'master');
