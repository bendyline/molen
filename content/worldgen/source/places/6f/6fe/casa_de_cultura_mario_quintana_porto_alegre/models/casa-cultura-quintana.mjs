/** Former Hotel Majestic. The two narrow wings preserve the mapped Cataventos passage. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { graph: 'stucco', slot: 'wall', roughness: 0.84, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.82, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.81, metallic: 0.1 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.18 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Majestic Hotel glazed window bays',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.035,
  },
};
const pink = [0.74, 0.49, 0.47];
const warmPink = [0.77, 0.55, 0.48];
const bright = [0.83, 0.7, 0.63];
const stone = [0.5, 0.443, 0.4];
const roof = [0.35, 0.39, 0.36];
const iron = [0.28, 0.3, 0.29];
const glass = [0.17, 0.23, 0.24];
const local = 'palette:#ffffff';

function face(out, surface, points, tint) {
  quad(out, surface, points, normalFor(...points.slice(0, 3)), tint);
}
function signedArea(ring) {
  return (
    ring.reduce((sum, [x, z], i) => {
      const [a, b] = ring[(i + 1) % ring.length];
      return sum + x * b - z * a;
    }, 0) * 0.5
  );
}
function shellCap(out, polygon, y, tint) {
  const verts = polygon.flat();
  const cuts = [];
  for (const ring of polygon.slice(0, -1)) cuts.push((cuts.at(-1) ?? 0) + ring.length);
  const triangles = earcut(
    verts.flatMap(([x, z]) => [x, z]),
    cuts,
    2,
  );
  for (let i = 0; i < triangles.length; i += 3) {
    const p = triangles.slice(i, i + 3).map((j) => [verts[j][0], y, verts[j][1]]);
    const [a, b, c] = p.map((point) => point.map(Math.fround));
    const twiceArea = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
    if (Math.abs(twiceArea) < 1e-10) continue;
    if (twiceArea > 0) p.reverse();
    out.addTriangle(
      'roof',
      local,
      p,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      tint,
    );
  }
}

function edge(out, surface, a, b, loA, loB, hiA, hiB, tint) {
  face(
    out,
    surface,
    [
      [a[0], loA, a[1]],
      [b[0], loB, b[1]],
      [b[0], hiB, b[1]],
      [a[0], hiA, a[1]],
    ],
    tint,
  );
}
function groundWall(out, level, shape, top, tint, raisedBottom = undefined) {
  const lower = (grade) => Math.max(0, grade - 0.4);
  const baseLine = (grade) => grade + 0.85;
  const bottom = raisedBottom ?? baseLine;
  const visibleY = (grade) => (typeof bottom === 'function' ? bottom(grade) : bottom);
  for (const [index, outline] of shape.entries()) {
    const flip = index === 0 ? signedArea(outline) > 0 : signedArea(outline) < 0;
    const ring = flip ? [...outline].reverse() : outline;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
      const length = Math.hypot(dx, dz);
      if (length < 0.002) continue;
      if (raisedBottom === undefined)
        edge(out, 'base', a, b, lower(a[2]), lower(b[2]), baseLine(a[2]), baseLine(b[2]), stone);
      edge(out, 'wall', a, b, visibleY(a[2]), visibleY(b[2]), top, top, tint);
      const point = (u, y, push = 0) => [
        a[0] + dx * u - (dz * push) / length,
        y,
        a[1] + dz * u + (dx * push) / length,
      ];
      const parallelBand = (y, width, projection, material, color) => {
        if (Math.min(y, top - y) < 0.07 || y < Math.max(visibleY(a[2]), visibleY(b[2])) + 0.2)
          return;
        face(
          out,
          material,
          [
            point(0, y, projection),
            point(1, y, projection),
            point(1, y + width, projection),
            point(0, y + width, projection),
          ],
          color,
        );
      };
      if (level !== 'skyline')
        for (const y of [top - 0.4, top - 1.18]) parallelBand(y, 0.22, 0.08, 'trim', bright);
      const first = Math.max(visibleY(a[2]), visibleY(b[2])) + 0.45;
      if (length < (level === 'skyline' ? 7 : 1.7) || top - first < 2.15) continue;
      const rows = Math.max(1, Math.round((top - first) / (level === 'skyline' ? 5.2 : 3.2)));
      const columns = Math.max(
        1,
        Math.round(length / (level === 'skyline' ? 7.8 : level === 'district' ? 4.7 : 3.05)),
      );
      const windowWidth = Math.min(0.31, 0.62 / (length / columns));
      const isStreetFacade = Math.abs(dz) < 0.22 * Math.abs(dx) && Math.abs((a[1] + b[1]) / 2) > 31;
      if (isStreetFacade && level !== 'skyline') {
        parallelBand(first + 2.13, 0.28, 0.13, 'trim', bright);
        for (let j = 0; j < columns; j++) {
          const u = (j + 0.5) / columns,
            width = 0.33 / columns;
          const y = first - 0.27,
            spring = first + 1.43,
            crown = first + 1.78;
          face(
            out,
            'trim',
            [
              point(u - width - 0.025, y, 0.061),
              point(u + width + 0.025, y, 0.061),
              point(u + width + 0.025, crown + 0.11, 0.061),
              point(u - width - 0.025, crown + 0.11, 0.061),
            ],
            bright,
          );
          face(
            out,
            'glass',
            [
              point(u - width, y, 0.079),
              point(u + width, y, 0.079),
              point(u + width, spring, 0.079),
              point(u - width, spring, 0.079),
            ],
            glass,
          );
          const peak = [
            point(u - width, spring, 0.079),
            point(u + width, spring, 0.079),
            point(u, crown, 0.079),
          ];
          out.addTriangle(
            'glass',
            local,
            peak,
            normalFor(...peak),
            [
              [0, 0],
              [1, 0],
              [0.5, 1],
            ],
            glass,
          );
        }
      }
      for (let i = 0; i < rows; i++) {
        const y = first + ((top - first - 0.9) * (i + 0.2)) / rows;
        const end = y + Math.min(1.6, ((top - first - 0.9) * 0.57) / rows);
        if (end > top - 0.5 || (i === 0 && isStreetFacade && level !== 'skyline')) continue;
        if (level !== 'skyline' && i % 2 === 0) parallelBand(y - 0.22, 0.13, 0.04, 'trim', bright);
        for (let j = 0; j < columns; j++) {
          const u = (j + 0.5) / columns,
            w = Math.min(0.38 / columns, windowWidth / columns);
          face(
            out,
            'glass',
            [
              point(u - w, y, 0.036),
              point(u + w, y, 0.036),
              point(u + w, end, 0.036),
              point(u - w, end, 0.036),
            ],
            glass,
          );
          if (level === 'master' && i % 2 === 0) {
            face(
              out,
              'iron',
              [
                point(u - w - 0.025 / columns, y - 0.17, 0.16),
                point(u + w + 0.025 / columns, y - 0.17, 0.16),
                point(u + w + 0.025 / columns, y + 0.21, 0.16),
                point(u - w - 0.025 / columns, y + 0.21, 0.16),
              ],
              iron,
            );
          }
        }
      }
    }
  }
  shellCap(out, shape, top, roof);
}

const part = (id) => site.parts.find((record) => record.osmWay === id);
function wing(out, level, section) {
  const top = section.osmWay === 418289844 ? 18.3 : 26.0;
  for (const shape of section.outlines) groundWall(out, level, shape, top, pink);
}
function roofShoulder(out, level, number, bottom, top) {
  for (const side of part(number).outlines) groundWall(out, level, side, top, warmPink, bottom);
}
function range(shape) {
  const a = shape.flat(2);
  return [
    Math.min(...a.map((p) => p[0])),
    Math.min(...a.map((p) => p[1])),
    Math.max(...a.map((p) => p[0])),
    Math.max(...a.map((p) => p[1])),
  ];
}
function bridge(out, level, number, roofNumber, base, top, height) {
  const [left, near, right, far] = range(part(number).outlines);
  const radiusX = (right - left) / 2;
  const center = (right + left) / 2;
  const count = level === 'skyline' ? 8 : level === 'district' ? 14 : 22;
  const at = (i, z) => {
    const a = (Math.PI * i) / count;
    return [center - Math.cos(a) * radiusX, base + Math.sin(a) * height, z];
  };
  for (let i = 0; i < count; i++) {
    const [a, b] = [at(i, near), at(i + 1, near)];
    const c = at(i, far),
      d = at(i + 1, far);
    face(out, 'trim', [a, b, d, c], bright);
    face(out, 'wall', [b, a, [a[0], top, near], [b[0], top, near]], pink);
    face(out, 'wall', [c, d, [d[0], top, far], [c[0], top, far]], pink);
    if (level !== 'skyline') {
      const band = (p, z) => [p[0], p[1] + 0.33, z];
      face(
        out,
        'trim',
        [
          [b[0], b[1], near - 0.055],
          [a[0], a[1], near - 0.055],
          band(a, near - 0.055),
          band(b, near - 0.055),
        ],
        bright,
      );
      face(
        out,
        'trim',
        [
          [c[0], c[1], far + 0.055],
          [d[0], d[1], far + 0.055],
          band(d, far + 0.055),
          band(c, far + 0.055),
        ],
        bright,
      );
    }
  }
  if (level !== 'skyline') {
    const height = top - base >= 12 ? 2.2 : 1.55;
    for (const [z, sign] of [
      [near - 0.07, -1],
      [far + 0.07, 1],
    ]) {
      for (let i = 0; i < 3; i++) {
        const x = center + (i - 1) * (right - left) * 0.26;
        const west = x - 0.49,
          east = x + 0.49;
        const y = top - height - 0.66;
        const corners = [
          [west, y, z],
          [east, y, z],
          [east, y + height, z],
          [west, y + height, z],
        ];
        face(out, 'glass', sign > 0 ? corners : corners.reverse(), glass);
      }
      const y = top - 0.34;
      const band = [
        [left, y, z],
        [right, y, z],
        [right, top - 0.12, z],
        [left, top - 0.12, z],
      ];
      face(out, 'trim', sign > 0 ? band : band.reverse(), bright);
    }
  }
  box(out, 'roof', [left, top - 0.16, near], [right, top, far], roof);
  if (roofNumber !== undefined) roofShoulder(out, level, roofNumber, top, top + 5.25);
}
function turret(out, level, x, z, top) {
  const count = level === 'skyline' ? 8 : level === 'district' ? 12 : 18;
  const ring = (y, r) => radialRing(y, r, r, count, [x, z]);
  loft(out, 'wall', [ring(top - 6.0, 1.41), ring(top - 3.1, 1.44)], warmPink);
  loft(out, 'trim', [ring(top - 3.2, 1.49), ring(top - 2.98, 1.42)], bright, { cap: false });
  loft(
    out,
    'roof',
    [ring(top - 3.1, 1.42), ring(top - 2.2, 1.28), ring(top - 0.6, 0.7), ring(top, 0.24)],
    roof,
  );
}
function build(out, level) {
  for (const section of site.sections) wing(out, level, section);
  roofShoulder(out, level, 430610177, 17.62, 21.5);
  roofShoulder(out, level, 430667995, 17.62, 24.8);
  bridge(out, level, 431047154, 431387363, 6.1, 14.68, 3.7);
  bridge(out, level, 418289852, undefined, 7.8, 26, 3.45);
  bridge(out, level, 431047153, 431387364, 9.1, 20.18, 4.15);
  turret(out, level, -6.04, 31.0, 22.4);
  turret(out, level, 6.07, 31.05, 28.8);
}

export const buildMaster = (out) => build(out, 'master');
export const buildStreet = (out) => build(out, 'street');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
