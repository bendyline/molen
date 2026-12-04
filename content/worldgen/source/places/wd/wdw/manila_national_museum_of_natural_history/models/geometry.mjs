/** Original medium-fi geometry for Antonio Toledo's museum building and its courtyard canopy. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.82 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.25 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque museum glazing',
    roughness: 0.35,
  },
};
const stone = rgb('d9d8cf');
const white = rgb('e9e5d9');
const plinth = rgb('b7b6aa');
const roof = rgb('656a68');
const shade = rgb('4f6268');
const glint = rgb('98aeb0');
const glass = [rgb('8aabad'), rgb('b5c4bc'), rgb('759ca2'), rgb('a7b9b2')];

function face(out, slot, points, tint) {
  for (const [a, b, c] of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const triangle = [points[a], points[b], points[c]];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      triangle,
      normalFor(...triangle),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  }
}

const width = 52;
const frontZ = (x) => 18.0 + 12.6 * Math.pow(x / width, 2);
const shell = (div, inset) => {
  const front = Array.from({ length: div + 1 }, (_, k) => {
    const x = ((2 * k) / div - 1) * width;
    return [x * (1 - inset), frontZ(x) - inset * 25];
  });
  return [
    ...front,
    [47 - 32 * inset, -21 + inset * 24],
    [29 - 25 * inset, -35 + inset * 33],
    [-43 + 30 * inset, -37 + inset * 37],
  ];
};

function masonry(out, outside, inside, y0, y1, slot, tint) {
  for (let i = 0; i < outside.length; i++) {
    const j = (i + 1) % outside.length;
    const point = ([x, z], y) => [x, y, z];
    const a = outside[i],
      b = outside[j],
      c = inside[j],
      d = inside[i];
    face(out, slot, [point(a, y0), point(b, y0), point(b, y1), point(a, y1)], tint);
    face(out, slot, [point(c, y0), point(d, y0), point(d, y1), point(c, y1)], tint);
    face(out, slot, [point(a, y1), point(b, y1), point(c, y1), point(d, y1)], tint);
  }
}

function opening(out, x, y, z, w, h, arched, detail) {
  if (!arched) {
    box(out, 'glass', [x - w / 2, y, z - 0.08], [x + w / 2, y + h, z + 0.14], shade);
  } else {
    const rise = w / 2;
    box(out, 'glass', [x - w / 2, y, z - 0.08], [x + w / 2, y + h - rise, z + 0.14], shade);
    const arc = detail === 3 ? 9 : 5;
    for (let i = 0; i < arc - 1; i++) {
      const a = (Math.PI * i) / (arc - 1),
        b = (Math.PI * (i + 1)) / (arc - 1);
      const cy = y + h - rise;
      const pts = [
        [x, cy, z + 0.14],
        [x + rise * Math.cos(a), cy + rise * Math.sin(a), z + 0.14],
        [x + rise * Math.cos(b), cy + rise * Math.sin(b), z + 0.14],
      ];
      out.addTriangle(
        'glass',
        'palette:#ffffff',
        pts,
        [0, 0, 1],
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        shade,
      );
    }
  }
  if (detail >= 2) {
    box(out, 'wall', [x - w / 2 - 0.17, y - 0.19, z], [x + w / 2 + 0.17, y, z + 0.25], white);
    beam(out, 'metal', [x, y, z + 0.17], [x, y + h * 0.93, z + 0.17], 0.083, 0.062, glint);
  }
}

function column(out, x, z, detail) {
  const sides = [6, 8, 10, 14][detail];
  const rings = (rows) => rows.map(([y, r]) => radialRing(y, r, r, sides, [x, z]));
  loft(
    out,
    'wall',
    rings([
      [4.4, 0.95],
      [5.15, 0.91],
      [5.25, 0.7],
      [17.9, 0.56],
      [18.22, 0.77],
      [18.57, 0.88],
    ]),
    white,
  );
  if (detail >= 2) {
    for (let i = 0; i < sides; i += 2) {
      const theta = (i * Math.PI * 2) / sides;
      const at = (y, r) => [x + r * Math.cos(theta), y, z + r * Math.sin(theta)];
      beam(out, 'wall', at(5.45, 0.68), at(17.76, 0.56), 0.071, 0.057, stone);
    }
  }
}

function canopy(out, detail) {
  const divisions = [8, 12, 20, 24][detail];
  const rim = [
    radialRing(21.85, 21, 18, divisions, [0, -7]),
    radialRing(24.9, 17, 14.7, divisions, [0, -7], Math.PI / divisions),
    radialRing(28.25, 11.1, 9.5, divisions, [0, -7]),
    radialRing(29.4, 4.1, 3.0, divisions, [0, -7], Math.PI / divisions),
  ];
  const tri = (pts, color) =>
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      pts,
      normalFor(...pts),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  for (let j = 0; j < rim.length - 1; j++) {
    const a = rim[j],
      b = rim[j + 1];
    for (let k = 0; k < divisions; k++) {
      const next = (k + 1) % divisions;
      tri([a[k], a[next], b[k]], glass[(k + 2 * j) % 4]);
      tri([b[k], a[next], b[next]], glass[(k + 2 * j + 1) % 4]);
      if (detail >= 2) {
        beam(out, 'metal', a[k], b[k], 0.17, 0.15, white);
        beam(out, 'metal', a[next], b[k], 0.17, 0.15, white);
      }
    }
  }
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    rim.at(-1),
    [0, 1, 0],
    ([x, , z]) => [x, z],
    glint,
  );
}

function buildMuseum(out, detail) {
  const div = [6, 10, 14, 20][detail];
  const outer = shell(div, 0),
    inner = shell(div, 0.52);
  masonry(out, outer, inner, -0.55, 4.48, 'concrete', plinth);
  masonry(out, outer, inner, 4.47, 20.1, 'wall', stone);
  masonry(
    out,
    outer.map(([x, z]) => [x * 1.014, z * 1.021]),
    inner,
    18.4,
    19.35,
    'wall',
    white,
  );
  masonry(
    out,
    outer.map(([x, z]) => [x * 1.008, z * 1.012]),
    inner,
    20.1,
    21.22,
    'wall',
    white,
  );
  masonry(
    out,
    outer.map(([x, z]) => [x * 0.976, z * 0.97]),
    inner,
    21.15,
    22.06,
    'roof',
    roof,
  );
  const steps = [3, 7, 13, 16][detail];
  for (let k = 0; k < steps; k++) {
    const z = 34.1 - k * (13.3 / steps);
    const half = 42.2 - k * 0.07;
    box(
      out,
      'concrete',
      [-half, -0.31, 17.6],
      [half, (k + 1) * (4.44 / steps), z],
      k % 4 ? stone : white,
    );
  }
  for (const x of [-24, -14.4, -4.8, 4.8, 14.4, 24]) {
    column(out, x, frontZ(x) + 2.6, detail);
  }
  const bays = detail ? 7 : 5;
  for (let i = 0; i < bays; i++) {
    const x = ((2 * i) / (bays - 1) - 1) * 38;
    const z = frontZ(x) + 0.3;
    opening(out, x, 4.48, z, 3.6, 6.9, i % 2 === 0, detail);
    opening(out, x, 12.88, z, 3.21, 3.46, false, detail);
  }
  if (detail) {
    for (const side of [-1, 1]) {
      const edge = (z) => {
        if (side < 0) return -43 - ((z + 37) * 9) / 67.6;
        return z > -21 ? 47 + ((z + 21) * 5) / 51.6 : 29 + ((z + 35) * 18) / 14;
      };
      const length = side < 0 ? 7 : 6;
      for (let index = 0; index < length; index++) {
        const z = 22 - index * 7.9;
        const x = edge(z);
        box(out, 'wall', [x - 0.51, 4.48, z - 0.67], [x + 0.51, 18.66, z + 0.67], white);
        const interval = detail === 3 ? 3 : 2;
        for (let tier = 0; tier < interval; tier++) {
          const y = 6.45 + tier * 4.26;
          const a = [edge(z + 2.05) + side * 0.13, y, z + 2.05];
          const b = [edge(z + 4.1) + side * 0.13, y, z + 4.1];
          const c = [b[0], y + 2.55, b[2]];
          const d = [a[0], y + 2.55, a[2]];
          face(out, 'glass', side < 0 ? [a, b, c, d] : [d, c, b, a], shade);
        }
      }
    }
    for (const x of [26, 32, 38])
      box(out, 'glass', [x - 1.71, 1.18, -31.95], [x + 1.71, 4.6, -30.73], shade);
  }
  canopy(out, detail);
}

export const buildSkyline = (out) => buildMuseum(out, 0);
export const buildDistrict = (out) => buildMuseum(out, 1);
export const buildStreet = (out) => buildMuseum(out, 2);
export const buildCloseup = (out) => buildMuseum(out, 3);
