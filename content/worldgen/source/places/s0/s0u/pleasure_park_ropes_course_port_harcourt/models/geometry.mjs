/** The named Pleasure Park structure's two linked hexagonal steel bays and timber decks. */
import {
  beam,
  beamPath,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  pole: { slot: 'wall', graph: 'metal_painted', roughness: 0.72 },
  board: { slot: 'wall', graph: 'wood_plain', roughness: 0.8 },
  cable: {
    slot: 'trim',
    localRef: 'palette:#59574d',
    name: 'Ropes and rail wires',
    roughness: 0.77,
  },
};
const steel = rgb('8c9793'),
  timber = rgb('a68a69'),
  light = rgb('baa083');
const concrete = rgb('a5a69b'),
  dark = rgb('68695d');
const r = 9.03,
  a = r * Math.cos(Math.PI / 6);

function layout() {
  const nodes = [],
    byKey = new Map(),
    edges = new Map();
  function node(x, z) {
    const key = [Math.round(x * 1e5), Math.round(z * 1e5)].join(',');
    if (!byKey.has(key)) {
      byKey.set(key, nodes.length);
      nodes.push([x, z]);
    }
    return byKey.get(key);
  }
  function link(a, b) {
    const p = Math.min(a, b),
      q = Math.max(a, b);
    edges.set(p + ':' + q, [p, q]);
  }
  for (const cx of [-a, a]) {
    const mid = node(cx, 0);
    const ring = [];
    for (let j = 0; j < 6; j++) {
      const t = Math.PI / 6 + (2 * Math.PI * j) / 6;
      ring.push(node(cx + r * Math.cos(t), r * Math.sin(t)));
    }
    for (let j = 0; j < 6; j++) {
      link(mid, ring[j]);
      link(ring[j], ring[(j + 1) % 6]);
    }
  }
  return { nodes, edges: [...edges.values()] };
}

function post(out, x, z, detail) {
  box(out, 'footing', [x - 0.39, -0.37, z - 0.39], [x + 0.39, 0.2, z + 0.39], concrete);
  beam(out, 'pole', [x, 0.12, z], [x, 12.57, z], 0.245, 0.245, steel);
  if (detail === 0) {
    box(out, 'board', [x - 0.82, 7.0, z - 0.82], [x + 0.82, 7.22, z + 0.82], timber);
    return;
  }
  for (const y of [3.67, 7.11, 10.58]) {
    loft(
      out,
      'board',
      [
        radialRing(y - 0.13, 1.08, 1.08, [5, 6, 8, 10][detail], [x, z]),
        radialRing(y + 0.11, 1.08, 1.08, [5, 6, 8, 10][detail], [x, z]),
      ],
      timber,
    );
  }
}

function tasks(out, [x, z], [b, d], length, y, kind, detail) {
  beam(out, 'pole', [x, y - 0.49, z], [b, y - 0.49, d], 0.15, 0.16, steel);
  if (detail === 0) return;
  beam(out, 'cable', [x, y + 1.16, z], [b, y + 1.16, d], 0.044, 0.038, dark);
  const position = (t) => [x + t * (b - x), z + t * (d - z)];
  const count = [0, 2, 6, 9][detail];
  if (kind === 0) {
    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1),
        [p, q] = position(t);
      const w = 0.27 + (i % 2) * 0.08;
      const px = (-(d - z) * w) / length,
        pz = ((b - x) * w) / length;
      beam(
        out,
        'board',
        [p - px, y - 0.16, q - pz],
        [p + px, y - 0.16, q + pz],
        0.37,
        0.13,
        i % 2 ? light : timber,
      );
      if (detail > 1) beam(out, 'cable', [p, y - 0.11, q], [p, y + 1.12, q], 0.026, 0.024, dark);
    }
  } else if (detail > 1) {
    const from = position(0.16),
      to = position(0.84);
    for (const side of [-1, 1]) {
      const dx = (side * 0.33 * (d - z)) / length,
        dz = (-side * 0.33 * (b - x)) / length;
      const path = [from, position(0.49), to].map(([p, q], i) => [
        p + dx,
        y - (i === 1 ? 0.5 : 0.08),
        q + dz,
      ]);
      beamPath(out, 'cable', path, 0.048, 0.045, dark);
    }
  }
}

function lookout(out, detail) {
  const center = [-a, 0],
    n = 6,
    offset = Math.PI / 6;
  const deck = radialRing(13.73, 4.09, 4.09, n, center, offset);
  loft(out, 'board', [radialRing(13.26, 3.66, 3.66, n, center, offset), deck], timber);
  beam(out, 'pole', [-a, 10.24, 0], [-a, 13.4, 0], 0.45, 0.43, steel);
  const rails = radialRing(14.92, 3.92, 3.92, n, center, offset);
  beamPath(out, 'pole', rails, 0.092, 0.085, steel, true);
  for (const [i, [x, _, z]] of rails.entries()) {
    const [b, , d] = rails[(i + 1) % n];
    beam(out, 'pole', [x, 13.68, z], [x, 15, z], 0.068, 0.065, steel);
    if (detail > 0) {
      for (const t of [0.33, 0.67]) {
        const p = x + (b - x) * t,
          q = z + (d - z) * t;
        beam(out, 'cable', [p, 13.71, q], [p, 14.88, q], 0.048, 0.045, steel);
      }
    }
  }
  const count = [5, 8, 12, 15][detail];
  for (let i = 0; i < count; i++) {
    const z = 10.86 - 5.17 * (i / count),
      y = 0.12 + 3.57 * (i / count);
    box(out, 'board', [a - 0.68, y, z - 0.25], [a + 0.68, y + 0.15, z + 0.22], light);
  }
  for (const x of [a - 0.74, a + 0.74]) {
    beam(out, 'pole', [x, 0.12, 10.97], [x, 3.82, 5.64], 0.12, 0.116, steel);
    if (detail) beam(out, 'pole', [x, 1.07, 10.97], [x, 4.73, 5.64], 0.075, 0.072, steel);
  }
}

function build(out, detail) {
  const { nodes, edges } = layout();
  for (const [x, z] of nodes) post(out, x, z, detail);
  for (const [num, [i, j]] of edges.entries()) {
    const p = nodes[i],
      q = nodes[j],
      span = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const levels = detail === 0 ? [7.49] : [4.07, 7.49, 10.94];
    for (const [k, y] of levels.entries()) tasks(out, p, q, span, y, (num + k) % 3, detail);
  }
  for (const [i, j] of edges.filter((_, i) => detail > 0 && i % 3 === 0)) {
    const [x, z] = nodes[i],
      [b, d] = nodes[j];
    beam(out, 'pole', [x, 0.38, z], [b, 3.72, d], 0.15, 0.14, steel);
  }
  lookout(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
