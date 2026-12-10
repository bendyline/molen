/** Low glazed Luzhniki arena below a twisting gold and silver roof. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.78, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.48, metallic: 0.17 },
  silver: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55, metallic: 0.28 },
  gold: {
    slot: 'roof',
    localRef: 'palette:#cfaa59',
    name: 'warm standing-seam ribbon',
    roughness: 0.43,
    metallic: 0.4,
  },
  mirrored: {
    slot: 'window',
    localRef: 'palette:#688492',
    name: 'mirrored upper curtain wall',
    roughness: 0.29,
    metallic: 0.23,
  },
  glazing: {
    slot: 'window',
    localRef: 'palette:#809da8',
    name: 'glazed arena exterior',
    roughness: 0.24,
    metallic: 0.21,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.62],
    doubleSided: true,
  },
};
const gold = [0.75, 0.57, 0.28];
const silver = [0.68, 0.71, 0.72];
const shadow = [0.40, 0.42, 0.40];
const concrete = [0.62, 0.61, 0.57];
const glass = [
  [0.29, 0.42, 0.48],
  [0.32, 0.45, 0.50],
  [0.36, 0.48, 0.54],
];

const halfLength = 69.25;
const halfWidth = 45.56;
const wallLength = 65.46;
const wallWidth = 43.73;
const roofStations = [
  [0.000, 26.2], [0.040, 24.7], [0.126, 28.2], [0.218, 25.1],
  [0.320, 28.5], [0.410, 24.8], [0.515, 30.2], [0.614, 25.1],
  [0.709, 33.5], [0.805, 25.5], [0.902, 37.0], [0.945, 34.9],
];

const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

function crestAt(t) {
  const end = roofStations.findIndex(([station]) => station >= t);
  if (end === 0) return roofStations[0][1];
  if (end < 0) return roofStations.at(-1)[1];
  const [a, y0] = roofStations[end - 1];
  const [b, y1] = roofStations[end];
  return mix(y0, y1, ease((t - a) / (b - a)));
}

function endArch(v) {
  return 0.28 + 10.8 * Math.pow(Math.sin(Math.PI * v), 0.87);
}

function roofPoint(t, v) {
  const across = 2 * v - 1;
  const edge = Math.abs(across);
  const roll = ease(Math.max(0, (t - 0.945) / 0.055));
  const outerY = crestAt(t);
  const bodyY = 23.2 + (outerY - 23.2) * (0.72 + 0.28 * edge) + 1.25 * (1 - edge);
  const z = across * (halfWidth + (1.6 + (outerY - 24) * 0.13) * (1 - roll));
  return [(t * 2 - 1) * halfLength, mix(bodyY, endArch(v), roll), z];
}

function surface(out, slot, points, color, reverse = false) {
  const ordered = reverse ? [...points].reverse() : points;
  quad(out, slot, ordered, normalFor(...ordered.slice(0, 3)), color);
}

function eave(t, front) {
  const [x, y] = roofPoint(t, front ? 1 : 0);
  const drop = Math.min(y - 0.14, 5.4 + Math.max(0, (y - 25) * 0.16));
  return [x, y - drop, front ? wallWidth - 0.14 : -wallWidth + 0.14];
}

function ribbon(out, detail) {
  const divisions = { master: 68, district: 33, skyline: 17 }[detail];
  const bands = { master: 9, district: 5, skyline: 4 }[detail];
  const stations = [...new Set([
    ...roofStations.map(([station]) => station),
    ...Array.from({ length: divisions + 1 }, (_, i) => i / divisions),
  ])].sort((a, b) => a - b);
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1];
    const b = stations[i];
    for (let j = 0; j < bands; j++) {
      const v = j / bands;
      const w = (j + 1) / bands;
      surface(out, 'silver', [roofPoint(a, v), roofPoint(a, w), roofPoint(b, w), roofPoint(b, v)], silver);
    }
    for (const front of [false, true]) {
      const v = front ? 1 : 0;
      const p = roofPoint(a, v);
      const q = roofPoint(b, v);
      surface(out, 'gold', [p, q, eave(b, front), eave(a, front)], gold, front);
    }
  }
}

function longFacade(out, detail, front) {
  const count = { master: 56, district: 32, skyline: 18 }[detail];
  const rows = detail === 'master' ? 5 : detail === 'district' ? 3 : 2;
  const typicalHeight = { master: 3.85, district: 6.1, skyline: 8.1 }[detail];
  const z = front ? wallWidth : -wallWidth;
  const outward = front ? 1 : -1;
  const facade = (t, row, depth = 0) => {
    const x = (2 * t - 1) * wallLength;
    const top = eave((x / halfLength + 1) / 2, front)[1] + 0.18;
    const rowHeight = Math.min(typicalHeight, (top - 0.48) / (rows - 0.44));
    const y = row === rows ? top : 0.48 + row * rowHeight;
    return [x, y, z + outward * depth];
  };
  for (let i = 0; i < count; i++) {
    const a = i / count;
    const b = (i + 1) / count;
    for (let j = 0; j < rows; j++) {
      const opaque = !front && j > 0 && i % 7 >= 4 && i < count * 0.56;
      const slot = opaque ? 'panel' : j > 0 ? 'mirrored' : 'glazing';
      surface(out, slot, [facade(a,j),facade(b,j),facade(b,j+1),facade(a,j+1)],
        opaque ? shadow : glass[(i + 2*j) % glass.length], !front);
      if (detail !== 'skyline' && j > 0) {
        const p = facade(a,j,0.055);
        const q = facade(b,j,0.055);
        const raised = ([x,y,z]) => [x,y+0.054,z];
        surface(out, 'trim', [p,q,raised(q),raised(p)], silver, !front);
      }
    }
    if (detail !== 'skyline') {
      const p = facade(a,0,0.096);
      const q = facade(a,rows,0.096);
      const widened = ([x,y,z]) => [x+0.068,y,z];
      surface(out, 'trim', [p,widened(p),widened(q),q], silver, !front);
    }
  }
}

function shortFacade(out, detail, tallEnd) {
  const count = detail === 'master' ? 29 : detail === 'district' ? 14 : 8;
  const x = tallEnd ? halfLength - 0.21 : -wallLength;
  const top = (v) => tallEnd ? endArch(v) : roofPoint(0,v)[1] - 2.35;
  const point = (v, y) => [x,y,-halfWidth + v * 2 * halfWidth];
  for (let i = 0; i < count; i++) {
    const a = i / count;
    const b = (i + 1) / count;
    const p = roofPoint(0,a);
    const q = roofPoint(0,b);
    const low = 0.12;
    surface(out, 'glazing', [point(a,low),point(b,low),point(b,top(b)),point(a,top(a))], glass[i%glass.length], tallEnd);
    if (!tallEnd) surface(out, 'silver', [p,point(a,top(a)),point(b,top(b)),q], silver);
    if (detail !== 'skyline' && i > 0) {
      const z = -halfWidth + a * 2 * halfWidth;
      box(out, 'trim', [x-0.09,low,z],[x+0.09,top(a),z+0.061], silver);
    }
  }
}

function concourse(out, detail) {
  box(out, 'base', [-69.3,0,-45.8],[69.3,0.47,45.8], concrete);
  box(out, 'panel', [-60.1,0.47,-38.4],[61.5,18.05,33.2], shadow);
  box(out, 'panel', [-63,0.47,34.9],[65.9,16.0,39.1], shadow);
  for (const x of [11.5,27.0,42.5]) {
    box(out, 'base',[x-5.2,0.22,45.75],[x+5.2,0.48,46.6],concrete);
    box(out, 'glazing',[x-5,0.48,43.81],[x+5,4.02,43.88],glass[0]);
    if (detail !== 'skyline') {
      for (let bay = 0; bay <= 5; bay++) {
        const jamb = x-5+bay*2;
        box(out, 'trim',[jamb,0.48,43.88],[jamb+0.075,4.04,43.95],silver);
      }
      box(out, 'trim',[x-5,4.01,43.88],[x+5,4.09,43.95],silver);
    }
  }
}

function palace(out, detail) {
  concourse(out, detail);
  ribbon(out, detail);
  for (const front of [false,true]) longFacade(out, detail, front);
  for (const tallEnd of [false,true]) shortFacade(out, detail, tallEnd);
}
export const buildModel = (out) => palace(out, 'master');
export const buildDistrict = (out) => palace(out, 'district');
export const buildSkyline = (out) => palace(out, 'skyline');
