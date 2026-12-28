/** Diagrid, recessed lobbies, and the east gallery podium beside Jalan Binjai. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['glazing', 'concrete', 'roof'];

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.33, roughness: 0.49 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-grey Ilham glazing',
    metallic: 0.27,
    roughness: 0.29,
  },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.71 },
};

const ref = 'palette:#ffffff';
const glass = ['394c58', '3f505d', '344653', '303e4d', '415362', '334858'].map(rgb);
const silver = rgb('cbd2d1');
const louvers = rgb('778185');
const siding = rgb('646e72');
const fascia = rgb('a9ada7');
const sill = rgb('92958d');
const cap = rgb('6c7471');

// The 274 m OSM shaft (way 370519334) in the north-facing frame.
const outer = [
  [-3.56, 34.42],
  [4.21, 34.58],
  [8.68, 31.72],
  [25.57, -0.49],
  [8.83, -31.77],
  [4.07, -35.22],
  [-3.43, -35.05],
  [-7.93, -31.89],
  [-25.49, -2.14],
  [-8.92, 30.91],
];
// Pull both unmeasured lobby faces back to half the tip radius for the covered drop-offs.
const foot = [
  [-10, 17.2],
  [10, 17.2],
  [14, 14],
  outer[3],
  [14, -14],
  [10, -17.5],
  [-10, -17.5],
  [-14, -14],
  outer[8],
  [-14, 14],
];
const wideFaces = [2, 3, 7, 8];
// Seven approximately equal brace bays, rounded to whole metres. The mid-level
// notch aligns with the top of the mapped 182 m tower parts.
const nodes = [0, 39, 78, 117, 156, 196, 235, 274];
const terrace = [156, 174, 182];

const mix = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
function quad(out, slot, a, b, c, d, tint) {
  out.addQuad(
    slot,
    ref,
    [a, b, c, d],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    tint,
  );
}
function panelPoint(i, y) {
  const a = outer[i];
  if (y <= 39) {
    const support = i === 3 || i === 8;
    const base = foot[i];
    const t = support ? Math.max(0, y / 39) : Math.max(0, (y - 8) / (39 - 8));
    return [mix(base[0], a[0], t), y, mix(base[1], a[1], t)];
  }
  let x = a[0];
  if (y >= terrace[0] && y <= terrace[2] && (i === 3 || i === 8)) {
    const edge = Math.min(1, (y - terrace[0]) / 18, (terrace[2] - y) / 8);
    x *= 1 - 0.33 * edge;
  }
  return [x, y, a[1]];
}
function shell(out, detail) {
  const shape = [8, 39, 78, 117, ...terrace, 196, 235, 269.5, 274];
  for (let interval = 0; interval < shape.length - 1; interval++) {
    const lo = shape[interval];
    const hi = shape[interval + 1];
    const n = Math.max(1, Math.ceil((hi - lo) / [48, 19, 8.4, 4.4][detail]));
    for (let row = 0; row < n; row++) {
      const y0 = mix(lo, hi, row / n),
        y1 = mix(lo, hi, (row + 1) / n);
      for (let j = 0; j < outer.length; j++) {
        const k = (j + 1) % outer.length;
        const a = panelPoint(j, y0),
          b = panelPoint(k, y0),
          c = panelPoint(k, y1),
          d = panelPoint(j, y1);
        const columns = wideFaces.includes(j) ? [1, 2, 3, 5][detail] : 1;
        for (let q = 0; q < columns; q++) {
          const first = q / columns,
            last = (q + 1) / columns;
          quad(
            out,
            y0 >= 269.5 ? 'frame' : 'glazing',
            between(a, b, first),
            between(a, b, last),
            between(d, c, last),
            between(d, c, first),
            y0 >= 269.5 ? fascia : glass[(j + q + Math.floor(row / 4)) % glass.length],
          );
        }
      }
    }
  }
  const rim = outer.map((_, i) => panelPoint(i, 274));
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i],
      b = rim[(i + 1) % rim.length],
      c = [0, 274, 0];
    out.addTriangle(
      'roof',
      ref,
      [a, b, c],
      normalFor(a, b, c),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      cap,
    );
  }
}

function structuralPoint(i, y) {
  const p = outer[i];
  const raise = y === 0 ? 0.85 : 0;
  const z = y === 0 && Math.abs(p[1]) > 20 ? Math.sign(p[1]) * 29 : p[1];
  return [p[0], Math.min(y + raise, 273.2), z];
}
function braces(out, detail) {
  const pairs = [
    [2, 3],
    [4, 3],
    [7, 8],
    [9, 8],
  ];
  for (const [side, center] of pairs) {
    const sidePoint = (y) => structuralPoint(side, y);
    const centerPoint = (y) => structuralPoint(center, y);
    for (let i = 0; i < nodes.length - 1; i++) {
      const reverse = i % 2 === 0;
      const y0 = nodes[i],
        y1 = nodes[i + 1];
      const a = reverse ? centerPoint(y0) : sidePoint(y0);
      const b = reverse ? sidePoint(y1) : centerPoint(y1);
      beam(out, 'frame', a, b, i === 0 ? 2.9 : 2.11, i === 0 ? 2.0 : 1.4, silver);
    }
    beam(out, 'frame', sidePoint(0), sidePoint(39), 2.6, 2.4, silver);
    // Parallel shading fins follow a main diagonal and clip at each panel edge.
    const finCounts = [0, 9, 32, 52];
    const count = finCounts[detail];
    const slope = side === 2 || side === 7 ? 0.31 : -0.31;
    const pairIndex = wideFaces.find(
      (index) =>
        [index, (index + 1) % outer.length].includes(side) &&
        [index, (index + 1) % outer.length].includes(center),
    );
    const j = pairIndex;
    const k = (j + 1) % outer.length;
    const normal = normalFor(panelPoint(j, 50), panelPoint(k, 50), panelPoint(k, 68));
    const finPoint = (u, y) =>
      between(panelPoint(j, y), panelPoint(k, y), u).map((v, i) => v + 0.34 * normal[i]);
    if (detail >= 2) {
      const lowOffset = 4.1;
      const stripeCount = detail === 2 ? 5 : 9;
      const outerFirst = j === side;
      for (let i = 0; i < stripeCount; i++) {
        const start = (i + 1) / (stripeCount + 1);
        const y0 = mix(39, lowOffset, start);
        const y1 = Math.min(39, y0 + 0.7 * (39 - y0));
        const nearCenter = outerFirst ? 1 : 0;
        const far = outerFirst ? start : 1 - start;
        beam(out, 'frame', finPoint(nearCenter, y0), finPoint(far, y1), 0.235, 0.37, louvers);
      }
    }
    for (const [bottom, top] of [
      [40, 156],
      [183, 269],
    ]) {
      for (let i = 0; i < count; i++) {
        const a = mix(bottom - 18, top + 18, (i + 0.5) / count);
        const rise = (top - bottom) * slope;
        const u0 = Math.max(0, Math.min((bottom - a) / rise, (top - a) / rise));
        const u1 = Math.min(1, Math.max((bottom - a) / rise, (top - a) / rise));
        if (u1 - u0 < 0.045) continue;
        beam(
          out,
          'frame',
          finPoint(u0, a + rise * u0),
          finPoint(u1, a + rise * u1),
          0.255,
          0.48,
          louvers,
        );
      }
    }
  }
  for (const index of [3, 8]) {
    const [x, z] = outer[index];
    beam(out, 'frame', [x, 0, z], [x, 273.9, z], 2.3, 1.8, silver);
  }
  for (const index of [0, 5]) {
    const [x, z] = outer[index], [u, v] = outer[index + 1];
    beam(out, 'frame', [x, 273.2, z], [u, 273.2, v], 1.4, 0.9, silver);
  }
}

function lobby(out, detail, side, y, halfWidth, doorZ, nose) {
  const a = side * doorZ;
  const b = side * nose;
  const face = side > 0 ? a + 0.04 : a - 0.04;
  const span = side > 0 ? [a - 2, a] : [a, a + 2];
  box(out, 'concrete', [-halfWidth, y, span[0]], [halfWidth, y + 0.12, span[1]], sill);
  box(
    out,
    'glazing',
    [-halfWidth, y + 0.12, face - 0.12],
    [halfWidth, y + 8.26, face + 0.12],
    glass[3],
  );
  box(
    out,
    'frame',
    [-halfWidth - 0.8, y + 5.8, Math.min(a, b)],
    [halfWidth + 0.8, y + 6.18, Math.max(a, b)],
    siding,
  );
  box(
    out,
    'frame',
    [-halfWidth - 0.9, y + 5.69, b - 0.12],
    [halfWidth + 0.9, y + 6.2, b + 0.12],
    silver,
  );
  if (detail) {
    for (let i = 0; i < 11; i++) {
      const x = mix(-halfWidth, halfWidth, i / 10);
      beam(
        out,
        'frame',
        [x, y + 0.1, face + side * 0.14],
        [x, y + 5.8, face + side * 0.14],
        0.085,
        0.12,
        louvers,
      );
    }
    for (const x of [-2.2, 0, 2.2])
      beam(
        out,
        'frame',
        [x, y + 2.05, face + side * 0.17],
        [x + 0.4, y + 2.05, face + side * 0.17],
        0.07,
        0.082,
        silver,
      );
  }
}

function base(out, detail) {
  const point = (i, top) => [foot[i][0], top ? 8 : 0, foot[i][1]];
  for (let i = 0; i < foot.length; i++) {
    const j = (i + 1) % foot.length;
    if (i === 0 || i === 5) continue;
    quad(
      out,
      'glazing',
      point(i, false),
      point(j, false),
      point(j, true),
      point(i, true),
      glass[(i + 3) % glass.length],
    );
    if (detail >= 2 && wideFaces.includes(i)) {
      const a = point(i, false),
        b = point(j, false),
        c = point(j, true);
      const normal = normalFor(a, b, c);
      const shift = (p) => p.map((v, k) => v + 0.065 * normal[k]);
      for (let q = 1; q <= 7; q++) {
        const u = q / 8;
        beam(
          out,
          'frame',
          shift(between(a, b, u)),
          shift(between(point(i, true), c, u)),
          0.075,
          0.095,
          louvers,
        );
      }
    }
  }
  lobby(out, detail, 1, 0, 10, 17.2, 30);
  lobby(out, detail, -1, 0, 10, 17.5, 30);
  for (const i of [2, 4, 7, 9]) {
    const [x, , z] = structuralPoint(i, 0);
    box(out, 'concrete', [x - 1.4, 0, z - 1.3], [x + 1.4, 1, z + 1.3], sill);
  }
  gallery(out, detail);
}

// Way 1416026934 shares the shaft's east edge. The map gives no podium
// height, so use five 3.6 m levels and leave the outer face mostly solid.
function gallery(out, detail) {
  const plan = [outer[9], outer[0], [-41.39, 32.26], [-40.27, -35.02],
    outer[6], outer[7], outer[8]];
  for (let i = 0; i < plan.length; i++) {
    const [x, z] = plan[i], [u, v] = plan[(i + 1) % plan.length];
    quad(out, 'concrete', [u, 0, v], [x, 0, z], [x, 18, z], [u, 18, v], fascia);
  }
  for (const indices of [[0, 1, 2], [0, 2, 6], [2, 3, 6], [3, 5, 6], [3, 4, 5]]) {
    const points = indices.map(i => [plan[i][0], 18, plan[i][1]]);
    if (normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle('roof', ref, points, [0, 1, 0], [[0, 0], [1, 0], [1, 1]], cap);
  }
  if (!detail) return;
  // Dark glazing and a projecting metal sunshade along the long eastern edge.
  const [x, z] = plan[2], [u, v] = plan[3];
  const face = (f, y, inset) => [mix(x, u, f) - inset, y, mix(z, v, f)];
  for (const y of [1, 6, 10, 14]) {
    quad(out, 'glazing', face(0.07, y, 0.1), face(0.93, y, 0.1),
      face(0.93, y + 2.4, 0.1), face(0.07, y + 2.4, 0.1), glass[1]);
    beam(out, 'frame', face(0.06, y + 2.5, 0.22), face(0.94, y + 2.5, 0.22), 0.28, 0.56, siding);
  }
}

function tower(out, detail) {
  shell(out, detail);
  braces(out, detail);
  base(out, detail);
}
export const buildSkyline = outward(layered((out) => tower(out, 0), { over: LAYERS }));
export const buildDistrict = outward(layered((out) => tower(out, 1), { over: LAYERS }));
export const buildStreet = outward(layered((out) => tower(out, 2), { over: LAYERS }));
export const buildCloseup = outward(layered((out) => tower(out, 3), { over: LAYERS }));
