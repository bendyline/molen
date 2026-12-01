/** An east-facing rounded shell closes around the west terraces of this U-plan museum. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_stainless_beadblasted', roughness: 0.43, metallic: 0.41 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.54, metallic: 0.32 },
  soffit: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.83, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.22 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26, metallic: 0.2 },
};

const steel = ['69777b', '72868d', '778a88', '899b9c', '8c929a', '929c9d'].map(rgb);
const seam = rgb('606c70');
const shadow = rgb('465c66');
const atrium = ['547482', '5d7d8a', '668994', '729298'].map(rgb);
const floor = rgb('aeb2a9');
const bright = rgb('9faeb0');
const structures = [
  { y: 0, cross: 38, length: 76, bias: -12, opening: 0.4 },
  { y: 4, cross: 47, length: 88, bias: -8, opening: 0.44 },
  { y: 12, cross: 54, length: 97, bias: -3, opening: 0.5 },
  { y: 20, cross: 56, length: 100, bias: 0, opening: 0.59 },
  { y: 29, cross: 55, length: 98, bias: -1, opening: 0.73 },
  { y: 38, cross: 49, length: 92, bias: -6, opening: 0.9 },
  { y: 46, cross: 41, length: 77, bias: -15, opening: 1.16 },
  { y: 53, cross: 30, length: 57, bias: -27, opening: 1.35 },
  { y: 57, cross: 16, length: 33, bias: -43, opening: 1.51 },
];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const mixStructure = (a, b, t) =>
  Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] - a[k]) * t]));

function vertex(layer, u, inner = false) {
  const angle = layer.opening + u * (2 * Math.PI - 2 * layer.opening);
  const northSouth = 1 + 0.055 * Math.sin(angle * 2.0);
  const x = layer.cross * Math.sin(angle) * northSouth;
  const z = layer.bias + layer.length * Math.cos(angle);
  return inner ? [x * 0.77, layer.y, (z - layer.bias) * 0.81 + layer.bias + 5] : [x, layer.y, z];
}

function face(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function shell(out, detail) {
  const fine = detail === 'street' || detail === 'closeup';
  const columns = detail === 'skyline' ? 16 : detail === 'district' ? 34 : 47;
  for (let course = 0; course < structures.length - 1; course++) {
    const a = structures[course];
    const b = structures[course + 1];
    const slot = course >= 6 ? 'roof' : 'panel';
    const sub = fine ? 3 : 1;
    for (let i = 0; i < columns; i++) {
      for (let j = 0; j < sub; j++) {
        const rowA = mixStructure(a, b, j / sub);
        const rowB = mixStructure(a, b, (j + 1) / sub);
        const params = [i / columns, (i + 1) / columns];
        const points = [
          vertex(rowA, params[0]),
          vertex(rowA, params[1]),
          vertex(rowB, params[1]),
          vertex(rowB, params[0]),
        ];
        const wave = Math.round(
          (0.55 + 0.45 * Math.sin((i / columns) * Math.PI * 2 + course * 0.5)) * 4,
        );
        const variation = j === 1 && (i + course * 2) % 11 < 3 ? 1 : 0;
        const color = steel[Math.min(wave + variation, steel.length - 1)];
        face(out, slot, ...points, color);
        if (fine && j === 0 && course > 0 && course < 6) {
          const [p0, p1, p2, p3] = points;
          const n = normalFor(p0, p1, p2);
          const offset = (p) => p.map((v, axis) => v + 0.055 * n[axis]);
          face(
            out,
            'trim',
            offset(p0),
            offset(p1),
            offset(mix(p1, p2, 0.055)),
            offset(mix(p0, p3, 0.055)),
            seam,
          );
        }
      }
    }
    for (const [u, reverse] of [
      [0, false],
      [1, true],
    ]) {
      const edge = [vertex(a, u, true), vertex(a, u), vertex(b, u), vertex(b, u, true)];
      if (reverse) edge.reverse();
      face(out, 'panel', ...edge, steel[2]);
    }
  }

  const crown = structures.at(-1);
  const summit = [0, 57, -51];
  for (let i = 0; i < columns; i++) {
    tri(
      out,
      'roof',
      vertex(crown, i / columns),
      vertex(crown, (i + 1) / columns),
      summit,
      steel[3],
    );
  }
}

const terraceRows = [
  { elevation: 0.35, reach: 97, glassDepth: 68 },
  { elevation: 9, reach: 94, glassDepth: 53 },
  { elevation: 18, reach: 92, glassDepth: 42 },
  { elevation: 27, reach: 83, glassDepth: 30 },
  { elevation: 36, reach: 68, glassDepth: 16 },
  { elevation: 44, reach: 45, glassDepth: -2 },
  { elevation: 50, reach: 22, glassDepth: -15 },
  { elevation: 55, reach: -13, glassDepth: -26 },
];

function sectionAt(elevation) {
  const after = structures.findIndex(({ y }) => y > elevation);
  if (after < 1) return structures.at(-1);
  const a = structures[after - 1];
  const b = structures[after];
  return mixStructure(a, b, (elevation - a.y) / (b.y - a.y));
}

function terraces(out, detail) {
  const fine = detail === 'street' || detail === 'closeup';
  const columns = detail === 'skyline' ? 5 : detail === 'district' ? 10 : 19;
  for (let i = 0; i < terraceRows.length; i++) {
    const { elevation, reach, glassDepth } = terraceRows[i];
    const upper = terraceRows[i + 1]?.elevation ?? 57;
    const height = upper - elevation - 0.45;
    const layer = sectionAt(elevation);
    const upperLayer = sectionAt(upper - 0.45);
    const point = (u, z, setback, level = layer) => {
      const left = vertex(level, 1);
      const right = vertex(level, 0);
      const x = left[0] + (right[0] - left[0]) * ((u + 1) / 2) + 0.9 * u;
      const edge = right[2] + setback;
      return [x, level.y, z + (edge - z) * u ** 2];
    };
    for (let j = 0; j < columns; j++) {
      const u0 = -1 + (2 * j) / columns;
      const u1 = -1 + (2 * (j + 1)) / columns;
      const a = point(u0, reach, 1.8);
      const b = point(u1, reach, 1.8);
      const c = point(u1, glassDepth - 2, -16);
      const d = point(u0, glassDepth - 2, -16);
      const lower = (p) => [p[0], Math.max(0, p[1] - 0.9), p[2]];
      face(out, 'soffit', a, b, c, d, floor);
      face(out, 'soffit', lower(a), lower(b), b, a, bright);
      face(out, 'soffit', lower(d), lower(c), lower(b), lower(a), shadow);
      const sillL = point(u0, glassDepth, -15);
      const sillR = point(u1, glassDepth, -15);
      const header = (u) => point(u, glassDepth - 3, -15, upperLayer);
      const glass = atrium[(j + i * 2) % atrium.length];
      face(out, 'glass', sillL, sillR, header(u1), header(u0), glass);
      if (fine) {
        beam(out, 'trim', sillL, header(u0), Math.min(0.17, height), 0.24, seam);
        const rail = (p) => [p[0], p[1] + 1.05, p[2] - 0.4];
        beam(out, 'trim', rail(a), rail(b), 0.09, 0.17, seam);
      }
      if (j === 0) face(out, 'soffit', lower(d), lower(a), a, d, floor);
      if (j === columns - 1) face(out, 'soffit', lower(b), lower(c), c, b, floor);
    }
  }
  abox(out, 'soffit', [-17, 0, 52], [17, 0.35, 100], floor);
}

function build(out, detail) {
  shell(out, detail);
  terraces(out, detail);
}
export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
