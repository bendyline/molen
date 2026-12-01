/** Train sheds, bowed glass concourse and the clock arch of the east entrance. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.73, metallic: 0.15 },
  canopy: { slot: 'roof', graph: 'metal_painted', roughness: 0.73, metallic: 0.13 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.73, metallic: 0.14 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.2 },
  clock: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.71, metallic: 0 },
};

const silver = ['cacbc4', 'c5c7c2', 'd3d4cd', 'c8cac6'].map(rgb);
const skylight = ['7d96a0', '8a9da5', '829aa3', '899da6'].map(rgb);
const glass = ['4e6f75', '587578', '55797c', '628586'].map(rgb);
const foundation = rgb('aaa89f');
const support = rgb('a1a39b');
const dark = rgb('59666a');
const clock = rgb('e7e1cd');
const ink = rgb('464a4a');
const halfLength = 298.3;
const shedEdges = [-122, -93, -64, -35, -6, 23, 52, 81, 106];

const detail = {
  skyline: { axis: 2, crown: 4, arch: 10, flank: 6, levels: 2, clock: 12 },
  district: { axis: 5, crown: 8, arch: 16, flank: 14, levels: 3, clock: 24 },
  street: { axis: 15, crown: 12, arch: 32, flank: 27, levels: 5, clock: 36 },
  closeup: { axis: 23, crown: 16, arch: 44, flank: 42, levels: 6, clock: 48 },
};

const tone = (colors, i) => colors[i % colors.length];
const mix = (a, b, t) => a + (b - a) * t;
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function endFace(out, side, a, b, c, d, color) {
  if (side > 0) quad(out, 'glass', a, b, c, d, color);
  else quad(out, 'glass', b, a, d, c, color);
}

function sheds(out, options, fine) {
  const baseY = 29;
  for (let bay = 0; bay < shedEdges.length - 1; bay++) {
    const left = shedEdges[bay];
    const right = shedEdges[bay + 1];
    const point = (u, v) => {
      const x = mix(-halfLength, halfLength, u);
      const z = mix(left, right, v);
      const height = 8.8 + (bay === 3 || bay === 4 ? 1.1 : 0);
      const y = baseY + Math.sin(Math.PI * v) * height * (0.88 + 0.12 * Math.sin(Math.PI * u));
      return [x, y, z];
    };
    for (let i = 0; i < options.axis; i++) {
      const leftU = i / options.axis;
      const rightU = (i + 1) / options.axis;
      for (let j = 0; j < options.crown; j++) {
        const lowV = j / options.crown;
        const highV = (j + 1) / options.crown;
        const band = Math.abs((lowV + highV) * 0.5 - 0.51) < 0.17;
        const a = point(leftU, highV);
        const b = point(rightU, highV);
        const c = point(rightU, lowV);
        const d = point(leftU, lowV);
        quad(out, 'roof', a, b, c, d, tone(band ? skylight : silver, bay + (i % 2)));
        if (fine && j === 0 && i > 0 && i % 2 === 0) {
          const shift = ([x, y, z]) => [x, y + 0.065, z];
          for (let k = 0; k < options.crown; k++) {
            beam(
              out,
              'trim',
              shift(point(leftU, k / options.crown)),
              shift(point(leftU, (k + 1) / options.crown)),
              0.12,
              0.13,
              support,
            );
          }
        }
      }
    }
    for (const side of [-1, 1]) {
      const u = side < 0 ? 0 : 1;
      for (let j = 0; j < options.crown; j++) {
        const a = point(u, j / options.crown);
        const b = point(u, (j + 1) / options.crown);
        const footing = ([x, , z]) => [x, 25.9, z];
        endFace(out, side, footing(b), footing(a), a, b, tone(glass, bay + j));
      }
    }
  }
}

function straightFacade(out, front, start, end, options, fine) {
  const z = front ? 106.02 : -122.02;
  const count = Math.max(1, Math.round(((end - start) / (2 * halfLength)) * options.flank));
  for (let i = 0; i < count; i++) {
    const x0 = mix(start, end, i / count);
    const x1 = mix(start, end, (i + 1) / count);
    const a = [x0, 0.62, z];
    const b = [x1, 0.62, z];
    const c = [x1, 27.9, z];
    const d = [x0, 27.9, z];
    if (front) quad(out, 'glass', a, b, c, d, tone(glass, i));
    else quad(out, 'glass', b, a, d, c, tone(glass, i));
    if (fine) beam(out, 'trim', a, d, 0.16, 0.21, support);
  }
  for (const y of [7.7, 13.35, 22.5, 27.91]) {
    abox(out, 'concrete', [start, y, z - 0.41], [end, y + 0.5, z + 0.41], support);
  }
}

function body(out, options, fine) {
  const t = halfLength;
  abox(out, 'paving', [-t, 0, -122], [t, 0.64, 106], foundation);
  abox(out, 'roof', [-t, 27.9, -122], [t, 29, 106], silver[1]);
  straightFacade(out, true, -t, -112, options, fine);
  straightFacade(out, true, 112, t, options, fine);
  straightFacade(out, false, -t, t, options, fine);
  for (const side of [-1, 1]) {
    const x = side * t;
    for (let bay = 0; bay < shedEdges.length - 1; bay++) {
      const z0 = shedEdges[bay];
      const z1 = shedEdges[bay + 1];
      endFace(
        out,
        side,
        [x, 0.64, z1],
        [x, 0.64, z0],
        [x, 25.9, z0],
        [x, 25.9, z1],
        tone(glass, bay),
      );
      if (fine && bay > 0) beam(out, 'trim', [x, 0.64, z0], [x, 25.9, z0], 0.57, 0.53, support);
    }
    for (const y of [8.7, 17.5, 25.7]) {
      const inner = side > 0 ? x - 0.64 : x;
      abox(out, 'concrete', [inner, y, -121.75], [inner + 0.64, y + 0.55, 105.8], support);
    }
  }
}

function passengerArch(out, options, fine) {
  const n = options.arch;
  const edge = (u) => {
    const bow = Math.sin(Math.PI * u);
    return [mix(-112, 112, u), 21.9 + 21.1 * bow, 111 + 11 * bow];
  };
  const wall = (u, k) => {
    const [x, top, z] = edge(u);
    return [x, mix(0.64, top - 2.8, k), z - 7.0 - k * 1.9];
  };
  const down = ([x, y, z], amt) => [x, y - amt, z];
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const v = (i + 1) / n;
    const a = edge(u);
    const b = edge(v);
    const back = ([x, y]) => [x, mix(29, y, 0.54), 69.5];
    quad(out, 'canopy', a, b, back(b), back(a), tone(silver, i));
    quad(out, 'canopy', down(a, 2.25), down(b, 2.25), b, a, silver[2]);
    quad(out, 'trim', down(b, 2.25), down(a, 2.25), down(back(a), 2), down(back(b), 2), support);
    for (let k = 0; k < options.levels; k++) {
      const lo = k / options.levels;
      const hi = (k + 1) / options.levels;
      const p = wall(u, lo);
      const q = wall(v, lo);
      const r = wall(v, hi);
      const s = wall(u, hi);
      quad(out, 'glass', p, q, r, s, tone(glass, i + k));
      if (fine && k > 0) {
        const offset = ([x, y, z]) => [x, y, z + 0.093];
        beam(out, 'trim', offset(p), offset(q), 0.12, 0.13, support);
      }
    }
    if (fine) beam(out, 'trim', wall(u, 0), wall(u, 1), 0.17, 0.26, support);
  }
  abox(out, 'paving', [-115, 0, 102.6], [115, 0.42, 150], foundation);
  abox(out, 'paving', [-64, 0.42, 117], [65, 0.68, 132], foundation);
  for (const x of [-69, -38, -10, 20, 51, 79]) {
    abox(out, 'concrete', [x - 0.83, 0.64, 115.8], [x + 0.83, 8.9, 117.5], support);
  }
  abox(out, 'canopy', [-82, 8.85, 112.4], [87, 9.57, 121.5], silver[0]);
  for (const centre of [-63, -41, -18, 9, 33, 57]) {
    const u0 = (centre + 112 - 6.6) / 224;
    const u1 = (centre + 112 + 6.6) / 224;
    const raised = (u, y) => {
      const [x, , z] = wall(u, 0);
      return [x, y, z + 0.13];
    };
    quad(out, 'glass', raised(u0, 0.69), raised(u1, 0.69), raised(u1, 6.1), raised(u0, 6.1), dark);
    if (fine) {
      for (const u of [u0, (u0 + u1) * 0.5, u1]) {
        beam(out, 'trim', raised(u, 0.69), raised(u, 6.1), 0.135, 0.18, support);
      }
    }
  }
  stationClock(out, options.clock, fine);
}

function stationClock(out, n, fine) {
  const [x, y, z] = [-2.6, 30.4, 114.85];
  const at = (angle, r, depth) => [x + r * Math.cos(angle), y + r * Math.sin(angle), z + depth];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n;
    const b = ((i + 1) * Math.PI * 2) / n;
    tri(out, 'clock', [x, y, z + 0.38], at(a, 4.45, 0.38), at(b, 4.45, 0.38), clock);
    quad(out, 'trim', at(a, 4.45, 0.4), at(a, 4.85, 0.4), at(b, 4.85, 0.4), at(b, 4.45, 0.4), dark);
  }
  beam(out, 'trim', [x, y, z - 2.5], [x, y, z + 0.36], 1.65, 1.65, dark);
  const hub = [x, y, z + 0.49];
  beam(out, 'clock', hub, at(2.21, 2.42, 0.49), 0.22, 0.063, ink);
  beam(out, 'clock', hub, at(0.82, 3.24, 0.49), 0.16, 0.063, ink);
  if (fine) {
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6;
      beam(out, 'clock', at(angle, 3.92, 0.45), at(angle, 4.29, 0.45), 0.15, 0.045, ink);
    }
  }
}

function build(out, tier) {
  const options = detail[tier];
  const fine = tier === 'street' || tier === 'closeup';
  body(out, options, fine);
  sheds(out, options, fine);
  passengerArch(out, options, fine);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
