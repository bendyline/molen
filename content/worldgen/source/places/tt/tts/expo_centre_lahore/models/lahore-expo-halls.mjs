/** Exhibition halls, sloping roofs and the white trusses of the Johar Town expo complex. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  facade: { graph: 'metal_painted', slot: 'trim', roughness: 0.52, metallic: 0.12 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.74, metallic: 0.09 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.14 },
};

const light = [0.827, 0.834, 0.78];
const roof = [0.669, 0.672, 0.613];
const trim = [0.598, 0.626, 0.61];
const glass = [0.206, 0.326, 0.355];
const dark = [0.135, 0.249, 0.284];
const stone = [0.597, 0.58, 0.524];
const tint = (color, k) => color.map((v) => v * k);

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function hall(out, tier, xc, zc, height, half) {
  const master = tier === 'master';
  const detail = tier !== 'skyline';
  const back = zc - 25.8;
  const front = zc + 25.8;
  const eye = zc + 31.1;
  const ridge = zc - 4.2;
  const left = xc - half;
  const right = xc + half;
  box(out, 'concrete', [left - 0.58, 0, back - 0.33], [right + 0.58, 0.53, front + 0.64], stone);
  box(out, 'facade', [left, 0.53, back], [right, height - 4.6, front - 0.15], trim);
  box(
    out,
    'glass',
    [left + 0.28, 0.56, front - 0.16],
    [right - 0.28, height - 4.68, front + 0.005],
    glass,
  );
  box(
    out,
    'facade',
    [left - 0.16, height - 4.69, front - 0.3],
    [right + 0.16, height - 4.17, front + 0.21],
    light,
  );
  for (const side of [-1, 1]) {
    const x = side < 0 ? left : right;
    const wall = [
      [x, height - 4.6, back],
      [x, height - 4.6, front],
      [x, height - 3.85, front],
      [x, height, ridge],
      [x, height - 2.25, back],
    ];
    for (const [a, b] of [
      [1, 2],
      [2, 3],
      [3, 4],
    ]) {
      const points = [wall[0], wall[a], wall[b]];
      out.addTriangle(
        'facade',
        'palette:#ffffff',
        side === 1 ? points.reverse() : points,
        normalFor(...points),
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        trim,
      );
    }
  }

  const row = [
    [back - 0.71, height - 2.37],
    [back, height - 2.25],
    [ridge, height],
    [front + 0.15, height - 3.9],
    [eye + 0.6, height - 5.64],
  ];
  for (let i = 1; i < row.length; i++) {
    const [a, y0] = row[i - 1];
    const [b, y1] = row[i];
    panel(
      out,
      'roof',
      [
        [left - 0.42, y0, a],
        [left - 0.42, y1, b],
        [right + 0.42, y1, b],
        [right + 0.42, y0, a],
      ],
      roof,
    );
  }

  const bays = master ? 18 : detail ? 11 : 6;
  for (let i = 0; i < bays; i++) {
    const a = left + ((right - left) * i) / bays;
    const b = left + ((right - left) * (i + 1)) / bays;
    const color = tint(i % 5 === 1 ? dark : glass, 0.91 + ((i * 11) % 7) * 0.028);
    panel(
      out,
      'glass',
      [
        [a + 0.06, 0.66, front + 0.02],
        [b - 0.06, 0.66, front + 0.02],
        [b - 0.06, height - 4.62, front + 0.02],
        [a + 0.06, height - 4.62, front + 0.02],
      ],
      color,
    );
    if (!detail) continue;
    box(
      out,
      'facade',
      [a - 0.035, 0.54, front + 0.015],
      [a + 0.035, height - 4.45, front + 0.079],
      trim,
    );
    const seam = height > 15 ? 5.2 : 4.6;
    box(out, 'facade', [a, seam - 0.06, front + 0.031], [b, seam + 0.06, front + 0.086], trim);
    if (i % 3 !== 0) continue;
    const next = left + 0.44 + (i * (right - left)) / bays;
    const fins = [
      [next, height - 3.85, front],
      [next, height + 1.18, ridge + 4.4],
      [next, height - 0.31, ridge - 4.2],
    ];
    tube(out, 'facade', fins[0], fins[1], 0.09, light, 4);
    tube(out, 'facade', fins[1], fins[2], 0.09, light, 4);
  }

  const trusses = detail ? 7 : 5;
  for (let i = 0; i < trusses; i++) {
    const a = left + 5 + ((right - left - 10) * (i + 0.5)) / trusses;
    tube(
      out,
      'facade',
      [a - 2.85, 0.19, eye - 0.35],
      [a + 0.36, height - 5.48, eye + 0.36],
      detail ? 0.23 : 0.19,
      light,
      4,
    );
    tube(
      out,
      'facade',
      [a + 0.36, height - 5.49, eye + 0.36],
      [a + 3.42, 0.19, eye - 0.35],
      detail ? 0.23 : 0.19,
      light,
      4,
    );
  }
  box(out, 'concrete', [left - 1.04, 0, front - 0.31], [right + 1.04, 0.22, eye + 1.15], stone);
}

function centre(out, tier) {
  hall(out, tier, 52, -2.7, 17.45, 47.8);
  hall(out, tier, -54, 6.6, 15.9, 47.3);
  box(out, 'concrete', [-7.25, 0, 3.5], [5.99, 0.56, 21.3], stone);
  box(out, 'glass', [-7.24, 0.56, 3.51], [5.98, 6.9, 21.3], glass);
  box(out, 'roof', [-7.42, 6.85, 3.35], [6.1, 7.2, 21.48], roof);
}

export const buildMaster = (out) => centre(out, 'master');
export const buildDistrict = (out) => centre(out, 'district');
export const buildSkyline = (out) => centre(out, 'skyline');
