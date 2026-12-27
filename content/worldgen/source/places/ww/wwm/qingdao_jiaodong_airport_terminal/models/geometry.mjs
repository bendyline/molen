/** The Jiaodong T1 central hall and five tapered silver concourses. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.58, metallic: 0.18 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.16 },
  glass: {
    slot: 'window',
    localRef: 'palette:#607985',
    name: 'Gate and terminal glazing',
    roughness: 0.31,
    metallic: 0.16,
  },
  skylight: {
    slot: 'roof',
    localRef: 'palette:#71838b',
    name: 'Terminal daylight strip',
    roughness: 0.36,
    metallic: 0.14,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#485c63',
    name: 'Terminal entry doors',
    roughness: 0.59,
    metallic: 0.12,
  },
};
const base = [0.59, 0.58, 0.54],
  concrete = [0.63, 0.64, 0.6],
  trim = [0.51, 0.56, 0.57];
const silver = [
  [0.76, 0.77, 0.74],
  [0.7, 0.74, 0.73],
  [0.72, 0.75, 0.75],
  [0.79, 0.78, 0.73],
];
const blue = [
  [0.26, 0.39, 0.43],
  [0.29, 0.43, 0.48],
  [0.31, 0.45, 0.49],
  [0.32, 0.47, 0.5],
];
// Approximate radial bearings and lengths taken from T1's OSM outline (way 472034975).
const piers = [
  { angle: -2.074, length: 636, width: 56 },
  { angle: -1.052, length: 630, width: 65 },
  { angle: 0, length: 619, width: 68 },
  { angle: 1.052, length: 630, width: 65 },
  { angle: 2.074, length: 636, width: 56 },
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function pier(out, { angle, length, width }, tier) {
  const h = Math.sin(angle),
    k = Math.cos(angle);
  const position = (along, x, y) => [h * along + k * x, y, -k * along + h * x + 70];
  const edge = (t) => width * (0.53 - 0.107 * t + 0.03 * Math.sin(t * 6.28));
  const yAt = (t, u) => 26.25 - 7.1 * t + 1.4 * (1 - u * u) + 1.03 * Math.cos(t * 6.0);
  const ns = tier === 2 ? 24 : tier === 1 ? 14 : 6,
    nx = tier === 2 ? 8 : tier === 1 ? 5 : 3;
  const start = 70,
    sweep = length - start;
  const roof = (i, j, dy = 0) => {
    const t = i / ns,
      u = (j * 2) / nx - 1;
    return position(start + t * sweep - 6.5 * t * t * u * u, edge(t) * u, yAt(t, u) + dy);
  };
  const shell = (i, u, y) => {
    const t = i / ns;
    return position(start + t * sweep - 6.5 * t * t * u * u, (edge(t) - 2.65) * u, y);
  };
  for (let i = 0; i < ns; i++) {
    for (let j = 0; j < nx; j++) {
      const material = tier !== 0 && i > 2 && ixIsHood(j, nx) ? 'skylight' : 'roof';
      const color = material === 'roof' ? silver[(i + j * 3) % silver.length] : [0.43, 0.52, 0.56];
      face(out, material, [roof(i, j), roof(i, j + 1), roof(i + 1, j + 1), roof(i + 1, j)], color);
    }
    face(
      out,
      'roof',
      [roof(i, 0, -1.73), roof(i + 1, 0, -1.73), roof(i + 1, nx, -1.73), roof(i, nx, -1.73)],
      silver[1],
    );
    for (const sign of [-1, 1]) {
      const j = sign < 0 ? 0 : nx;
      const wall = (n, y) => shell(n, sign, y);
      const p = [
        wall(i, 0),
        wall(i + 1, 0),
        wall(i + 1, yAt((i + 1) / ns, sign) - 1.5),
        wall(i, yAt(i / ns, sign) - 1.5),
      ];
      face(out, 'glass', sign > 0 ? p : p.reverse(), blue[(i + 6 + sign) % blue.length]);
      const lip = [roof(i, j, -1.72), roof(i + 1, j, -1.72), roof(i + 1, j), roof(i, j)];
      face(out, 'roof', sign > 0 ? lip : lip.reverse(), silver[3]);
      if (tier !== 0) {
        const fascia = [wall(i, 2.0), wall(i + 1, 2.0), wall(i + 1, 5.0), wall(i, 5.0)];
        face(out, 'wall', sign > 0 ? fascia : fascia.reverse(), concrete);
      }
      if (tier === 2 && i % 2 === 0) {
        const dist = start + (i * sweep) / ns,
          offset = sign * (edge(i / ns) - 2.68);
        beam(
          out,
          'trim',
          position(dist, offset, 4.97),
          position(dist, offset, yAt(i / ns, sign) - 1.77),
          0.36,
          0.31,
          trim,
        );
      }
    }
  }
  function ixIsHood(j, n) {
    return j === Math.floor(n / 2) - 1 || j === Math.floor(n / 2);
  }
  for (let j = 0; j < nx; j++) {
    const a = (j * 2) / nx - 1,
      b = ((j + 1) * 2) / nx - 1;
    face(
      out,
      'glass',
      [
        shell(ns, b, 0),
        shell(ns, a, 0),
        shell(ns, a, yAt(1, a) - 1.62),
        shell(ns, b, yAt(1, b) - 1.62),
      ],
      blue[j % blue.length],
    );
    face(
      out,
      'roof',
      [roof(ns, j + 1, -1.7), roof(ns, j, -1.7), roof(ns, j), roof(ns, j + 1)],
      silver[2],
    );
  }
  if (tier === 0) return;
  for (let j = 0; j < (tier === 2 ? 7 : 3); j++) {
    const t = 0.27 + j * (tier === 2 ? 0.105 : 0.28);
    const dist = start + t * sweep;
    for (const s of [-1, 1]) {
      const edgeX = edge(t) - 3.1;
      const inner = position(dist, s * edgeX, 8.48),
        outer = position(dist + 18.8, s * (edgeX + 36), 6.42);
      beam(out, 'glass', inner, outer, 3.8, 3.1, blue[j % blue.length]);
      beam(
        out,
        'roof',
        position(dist, s * edgeX, 10.16),
        position(dist + 18.8, s * (edgeX + 36), 8.02),
        4.1,
        0.52,
        silver[3],
      );
    }
  }
}
function headhouse(out, tier) {
  const roofY = (s, t) => 36.1 + 4.02 * (1 - s * s) - 4.7 * t * t + 2.18 * Math.cos(2.9 * s + t);
  const d = 167,
    w = 155;
  const nx = tier === 2 ? 39 : tier === 1 ? 15 : 8,
    nz = tier === 2 ? 24 : tier === 1 ? 8 : 4;
  const p = (i, j, under = 0) => {
    const s = (i * 2) / nx - 1,
      t = (j * 2) / nz - 1;
    return [s * w * (1 + 0.1 * t), roofY(s, t) - under, 43 + t * d + 12.7 * (1 - s * s)];
  };
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const useGlass = tier !== 0 && i % 8 === 2 && j >= 2 && j < nz - 2;
      face(
        out,
        useGlass ? 'skylight' : 'roof',
        [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)],
        useGlass ? [0.45, 0.53, 0.55] : silver[i % silver.length],
      );
    }
  // Close the eave and carry the upper spandrel from the solid core into
  // the underside of the silver canopy, including the glazed plaza face.
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++)
      face(
        out,
        'roof',
        [p(i, j, 2.2), p(i + 1, j, 2.2), p(i + 1, j + 1, 2.2), p(i, j + 1, 2.2)],
        silver[2],
      );
  for (let i = 0; i < nx; i++)
    for (const j of [0, nz]) {
      const q = [p(i, j, 2.24), p(i + 1, j, 2.24), p(i + 1, j), p(i, j)];
      face(out, 'roof', j === 0 ? q.reverse() : q, silver[3]);
    }
  for (const i of [0, nx])
    for (let j = 0; j < nz; j++) {
      const q = [p(i, j, 2.2), p(i, j + 1, 2.2), p(i, j + 1), p(i, j)];
      face(out, 'roof', i === nx ? q.reverse() : q, silver[3]);
    }
  loft(
    out,
    'wall',
    [chamferedRectangle(0, 0, 27, 296, 301, 16), chamferedRectangle(0, 27.3, 33, 296, 312, 16)],
    concrete,
  );

  const inset = (i, j, base) => {
    const [x, y, z] = p(i, j);
    return [x * 0.9, base ? 24 : y - 1.98, 43 + (z - 43) * 0.91];
  };
  for (let j of [0, nz])
    for (let i = 0; i < nx; i++) {
      const q = [inset(i, j, true), inset(i + 1, j, true), inset(i + 1, j), inset(i, j)];
      face(out, 'wall', j === 0 ? q.reverse() : q, concrete);
    }
  for (let i of [0, nx])
    for (let j = 0; j < nz; j++) {
      const q = [inset(i, j, true), inset(i, j + 1, true), inset(i, j + 1), inset(i, j)];
      face(out, 'wall', i === nx ? q.reverse() : q, concrete);
    }
  const glassY = (t) => roofY(t, 0.94) - 1.88,
    front = (t) => 202.5 + 12.5 * (1 - t * t);
  const bays = tier === 2 ? 54 : tier === 1 ? 28 : 14;
  for (let i = 0; i < bays; i++) {
    const a = (i * 2) / bays - 1,
      b = ((i + 1) * 2) / bays - 1,
      r = (q, y) => [q * 159.4, y, front(q)];
    face(
      out,
      'glass',
      [r(a, 1.95), r(b, 1.95), r(b, glassY(b)), r(a, glassY(a))],
      blue[(i * 3) % blue.length],
    );
    if (tier !== 0) beam(out, 'trim', r(a, 1.95), r(a, glassY(a)), 0.65, 0.51, trim);
    if (tier === 2) {
      const z = front(a);
      box(
        out,
        'trim',
        [a * 159.4 - 0.065, 1.94, z + 1.82],
        [a * 159.4 + 0.22, glassY(a), z + 2.14],
        silver[0],
      );
    }
  }
  for (const x of [-109, -71, -35, 0, 35, 71, 109]) {
    const z = front(x / 159.4);
    box(out, 'door', [x - 4.7, 1.98, z - 0.18], [x + 4.7, 7.4, z + 0.58], blue[0]);
  }
  box(out, 'base', [-169, 0, 178], [169, 1.97, 232], base);
  box(out, 'roof', [-175, 11.1, 199], [175, 12.6, 234], silver[0]);
  if (tier !== 0)
    for (const x of [-154, -112, -70, -30, 30, 70, 112, 154])
      box(out, 'trim', [x - 0.67, 1.92, 230], [x + 0.67, 11.34, 231.2], trim);
}
function terminal(out, tier) {
  headhouse(out, tier);
  for (const data of piers) pier(out, data, tier);
}
export const buildModel = layered((out) => terminal(out, 2));
export const buildDistrict = layered((out) => terminal(out, 1));
export const buildSkyline = layered((out) => terminal(out, 0));
