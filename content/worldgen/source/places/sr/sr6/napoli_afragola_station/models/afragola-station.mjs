/** Napoli Afragola's meandering enclosed bridge and paired station entrances. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cladding: { graph: 'metal_painted', slot: 'trim', roughness: 0.72, metallic: 0.08 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.76, metallic: 0.11 },
  concrete: { graph: 'concrete_boardformed', slot: 'foundation', roughness: 0.88, metallic: 0 },
  platform: { graph: 'concrete_plain', slot: 'trim', roughness: 0.82, metallic: 0 },
  frame: { graph: 'metal_stainless_beadblasted', slot: 'trim', roughness: 0.58, metallic: 0.24 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue-gray concourse glazing',
    slot: 'window',
    roughness: 0.31,
    metallic: 0.05,
  },
};
const white = [0.81, 0.82, 0.77];
const light = [0.85, 0.853, 0.798];
const cream = [0.69, 0.71, 0.66];
const concrete = [0.58, 0.57, 0.52];
const gray = [0.34, 0.38, 0.37];
const glass = [0.21, 0.34, 0.36];

const centerline = [
  [-200, -26, 1.2, 12.8, 15],
  [-174, -24, 2.3, 14.2, 18.3],
  [-147, -16, 3.7, 16.1, 20.2],
  [-114, -1, 5.1, 18.5, 19.4],
  [-79, 9, 6.3, 21.2, 18.7],
  [-40, 15, 7.7, 23.9, 18.4],
  [0, 16, 8.4, 26.45, 19.9],
  [40, 12, 8.2, 24.2, 19.5],
  [85, 0, 6.8, 22.05, 19],
  [128, -10, 5.5, 19.2, 18],
  [160, -13, 3.2, 16.3, 18.4],
  [184, -14, 1.8, 14.1, 17.2],
  [200, -14, 1.1, 12.2, 15.5],
];
const point = ([x, z, base, top, w], shape) => {
  const [vertical, horizontal] = shape;
  return [x, base + (top - base) * vertical, z + w * horizontal];
};
const profile = [
  [0.08, -0.61],
  [0.14, -0.89],
  [0.32, -1],
  [0.64, -1],
  [0.78, -0.83],
  [0.93, -0.53],
  [1, -0.13],
  [1, 0.13],
  [0.93, 0.53],
  [0.78, 0.83],
  [0.64, 1],
  [0.32, 1],
  [0.14, 0.89],
  [0.08, 0.61],
  [0, 0],
];
const panels = [
  'cladding',
  'cladding',
  'glass',
  'cladding',
  'roof',
  'roof',
  'glass',
  'roof',
  'roof',
  'cladding',
  'glass',
  'cladding',
  'cladding',
  'concrete',
  'concrete',
];
const color = { cladding: white, roof: light, glass, concrete: cream };
function face(out, slot, pts, tint) {
  quad(out, slot, pts, normalFor(...pts.slice(0, 3)), tint);
}

function shape(out, level) {
  const divisions = level === 'master' ? 3 : level === 'district' ? 2 : 1;
  const controls = [];
  for (let j = 0; j < centerline.length - 1; j++) {
    const a = centerline[j],
      b = centerline[j + 1];
    for (let i = 0; i < divisions; i++)
      controls.push(a.map((x, k) => x + ((b[k] - x) * i) / divisions));
  }
  controls.push(centerline.at(-1));
  const rings = controls.map((c) => profile.map((s) => point(c, s)));
  for (let i = 0; i < rings.length - 1; i++) {
    const a = rings[i],
      b = rings[i + 1];
    for (let j = 0; j < a.length; j++) {
      const n = (j + 1) % a.length;
      const slot = panels[j];
      face(out, slot, [a[j], a[n], b[n], b[j]], color[slot]);
    }
    if (level === 'skyline') continue;
    for (const j of [2, 6, 10]) {
      const adj = (j + 1) % profile.length;
      const end = a[j].map((v, l) => v + (b[j][l] - v) * 0.065);
      const endAdj = a[adj].map((v, l) => v + (b[adj][l] - v) * 0.065);
      const [dy, dz] = j === 6 ? [0.025, 0] : [0, j === 2 ? -0.035 : 0.035];
      const raised = (p) => [p[0], p[1] + dy, p[2] + dz];
      face(out, 'frame', [raised(a[j]), raised(a[adj]), raised(endAdj), raised(end)], gray);
    }
  }
  for (const i of [0, rings.length - 1]) {
    const end = rings[i],
      middle = [end[0][0], (end[0][1] + end[6][1]) * 0.5, (end[2][2] + end[10][2]) * 0.5];
    for (let j = 0; j < end.length; j++) {
      const prior = end[j],
        next = end[(j + 1) % end.length];
      const points = i === 0 ? [middle, next, prior] : [middle, prior, next];
      out.addTriangle(
        'glass',
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0.5, 0.5],
          [1, 0],
          [0, 0],
        ],
        glass,
      );
    }
  }
}

function approaches(out, level) {
  const block = (slot, a, b, tint) => box(out, slot, a, b, tint);
  block('concrete', [-183, 0, -35], [-107, 5, 9], concrete);
  block('concrete', [112, 0, -29], [188, 4.9, 7], concrete);
  block('glass', [-182, 1.2, 9], [-122, 4.8, 9.12], glass);
  block('glass', [125, 1.2, 7], [185, 4.7, 7.14], glass);
  block('platform', [-207, 0, -39], [-176, 0.8, -14], cream);
  block('platform', [176, 0, -27], [207, 0.65, 0], cream);
  for (const x of [-92, -61, 65, 96]) {
    const z = x < 0 ? 10 : 9;
    block('concrete', [x - 2.25, 0, z - 11], [x + 2.25, 9.05, z - 7], concrete);
    block('concrete', [x - 2.25, 0, z + 7], [x + 2.25, 9.05, z + 11], concrete);
  }
  if (level === 'skyline') return;
  for (const x of [-181, -163, -146, -129, 129, 146, 163, 180]) {
    const z = x < 0 ? 9 : 7;
    block('frame', [x - 0.16, 1, z], [x + 0.16, 4.89, z + 0.25], gray);
  }
}
function build(out, level) {
  shape(out, level);
  approaches(out, level);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
