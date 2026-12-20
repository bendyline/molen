/** Train sheds, bowed glass concourse and the clock arch of the east entrance. */
import { pointInPolygon } from '../../../../../../../../packages/terrain/dist/kernel.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import design from '../design-and-placement.json' with { type: 'json' };
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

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
const skylight = ['5c767e', '708790', '657e86', '779099'].map(rgb);
const glass = ['4e6f75', '587578', '55797c', '628586'].map(rgb);
const foundation = rgb('aaa89f');
const support = rgb('a1a39b');
const dark = rgb('59666a');
const clock = rgb('e7e1cd');
const ink = rgb('464a4a');
const halfLength = 272.74;
const shedWest = -73.74;
const shedEast = 73.74;
const southConcourseEnd = -113.97;
const concourseFront = 121.86;
const archStart = -113.97;
const archEnd = 57.5;
const shedEdges = Array.from({ length: 8 }, (_, i) => shedWest + (shedEast - shedWest) * i / 7);

const detail = {
  skyline: { axis: 2, crown: 4, arch: 9, flank: 5, levels: 2, clock: 12 },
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
        const band = bay > 0 && Math.abs((lowV + highV) * 0.5 - 0.51) < 0.28;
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

function straightFacade(out, front, start, end, z, top, options, fine) {
  const count = Math.max(1, Math.round(((end - start) / (2 * halfLength)) * options.flank));
  for (let i = 0; i < count; i++) {
    const x0 = mix(start, end, i / count);
    const x1 = mix(start, end, (i + 1) / count);
    const a = [x0, 0.62, z];
    const b = [x1, 0.62, z];
    const c = [x1, top, z];
    const d = [x0, top, z];
    if (front) quad(out, 'glass', a, b, c, d, tone(glass, i));
    else quad(out, 'glass', b, a, d, c, tone(glass, i));
    if (fine) beam(out, 'trim', a, d, 0.16, 0.21, support);
  }
  for (const y of [7.7, 13.35, 22.5, top]) {
    abox(out, 'concrete', [start, y, z - 0.41], [end, y + 0.5, z + 0.41], support);
  }
}

function body(out, options, fine) {
  const t = halfLength;
  const portals = options.axis === 2 ? [[10.35, 24.3]] : [[10.35, 16.25], [17.35, 24.3]];
  abox(out, 'paving', [-t, -2.6, shedWest], [t, 0.64, shedEast], foundation);
  abox(out, 'paving', [southConcourseEnd, -2.6, shedEast], [t, 0.64, concourseFront], foundation);
  abox(out, 'roof', [-t, 27.9, shedWest], [t, 29, shedEast], silver[1]);
  straightFacade(out, true, -t, southConcourseEnd, shedEast + 0.035, 27.9, options, fine);
  straightFacade(out, true, archEnd, t, concourseFront, 23.5, options, fine);
  straightFacade(out, false, -t, t, shedWest - 0.025, 27.9, options, fine);
  const [l, r] = [shedEast, concourseFront];
  endFace(out, -1, [southConcourseEnd, 0.64, r], [southConcourseEnd, 0.64, l],
    [southConcourseEnd, 20.5, l], [southConcourseEnd, 20.5, r], glass[0]);
  endFace(out, 1, [t, 0.64, r], [t, 0.64, l], [t, 23.5, l], [t, 23.5, r], glass[1]);
  abox(out, 'canopy', [archEnd, 23.5, shedEast], [t, 24.15, concourseFront], silver[2]);
  for (const x of [76, 110, 146, 181, 216, 248]) {
    tri(out, 'glass', [x, 24.13, concourseFront - 4], [x + 10, 26.95, shedEast + 4],
      [x + 9.5, 24.13, concourseFront - 4], skylight[0]);
    tri(out, 'canopy', [x, 24.13, concourseFront - 4], [x + 15, 24.13, shedEast + 4],
      [x + 10, 26.95, shedEast + 4], silver[3]);
  }
  for (const side of [-1, 1]) {
    const x = side * t;
    for (let bay = 0; bay < shedEdges.length - 1; bay++) {
      const z0 = shedEdges[bay];
      const z1 = shedEdges[bay + 1];
      const panel = (depth, lo, hi, left, right, color) =>
        endFace(out, side, [depth, lo, right], [depth, lo, left], [depth, hi, left], [depth, hi, right], color);
      panel(x, 0.64, 10.35, z0, z1, tone(glass, bay));
      for (const [lo, hi] of portals) {
        panel(x, lo, hi, z0, z0 + 2.2, glass[0]);
        panel(x, lo, hi, z1 - 2.2, z1, glass[0]);
        panel(x - side * 4.6, lo, hi, z0 + 2.17, z1 - 2.17, dark);
      }
      panel(x, 24.3, 25.9, z0, z1, tone(glass, bay));
      if (fine && bay > 0) beam(out, 'trim', [x, 0.64, z0], [x, 25.9, z0], 0.57, 0.53, support);
    }
    for (const y of [9.8, 16.25, 24.3]) {
      const inner = side > 0 ? x - 0.64 : x;
      abox(out, 'concrete', [inner, y, shedWest], [inner + 0.64, y + 1.1, shedEast], support);
    }
  }
}

function passengerArch(out, options, fine) {
  const n = options.arch;
  const edge = (u) => {
    const bow = Math.sin(Math.PI * u);
    return [mix(archStart, archEnd, u), 20.9 + 22.1 * bow, concourseFront + 10.6 * bow];
  };
  const wall = (u, k) => {
    const [x, top] = edge(u);
    return [x, mix(0.64, top - 2.8, k), concourseFront - 1.4 * k];
  };
  const down = ([x, y, z], amt) => [x, y - amt, z];
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const v = (i + 1) / n;
    const a = edge(u);
    const b = edge(v);
    const back = ([x, y]) => [x, mix(29, y, 0.54), shedEast - 5];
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
  abox(out, 'paving', [-89, -0.8, 121.8], [31, 0.42, 136], foundation);
  abox(out, 'paving', [-70, 0.42, 121.8], [10, 0.68, 133], foundation);
  if (fine) {
    for (const x of [-73, -47, -10, 16]) {
      const u = (x - archStart) / (archEnd - archStart);
      const [, top, z] = edge(u);
      beam(out, 'trim', [x, 0.66, 124.95], [x - 4.4, top - 2.2, z - 1.4], 0.29, 0.27, support);
      beam(out, 'trim', [x, 0.66, 124.95], [x + 4.4, top - 2.2, z - 1.4], 0.29, 0.27, support);
    }
  }
  for (const centre of [-83, -60, -37, -14, 9, 34]) {
    const u0 = (centre - archStart - 6.4) / (archEnd - archStart);
    const u1 = (centre - archStart + 6.4) / (archEnd - archStart);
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

function eastShelters(out, options) {
  for (const { outline } of design.shelters) {
    const y = 5.22;
    prism(out, 'canopy', outline, y, y + 0.32, silver[0], { bottom: options.axis > 2 });
    if (options.axis === 2) continue;
    const start = Math.min(...outline.map(([x]) => x));
    const end = Math.max(...outline.map(([x]) => x));
    const polygon = { outer: outline };
    for (let x = start + 4; x < end - 2; x += 15) {
      for (const z of [123.7, 132.8, 146.7, 158.1]) {
        if (!pointInPolygon([x, z], polygon)) continue;
        abox(out, 'concrete', [x - 0.19, -2.6, z - 0.19], [x + 0.19, y + 0.016, z + 0.19], support);
      }
    }
  }
}

function stationClock(out, n, fine) {
  const [x, y, z] = [-29, 30.4, concourseFront - 0.22];
  const at = (angle, r, depth) => [x + 0.78 * r * Math.cos(angle), y + 0.78 * r * Math.sin(angle), z + depth];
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
  eastShelters(out, options);
}

export const buildSkyline = layered(outward((out) => build(out, 'skyline'), { grade: -2, maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 'district'), { grade: -2 }));
export const buildStreet = layered(outward((out) => build(out, 'street'), { grade: -2 }));
export const buildCloseup = layered(outward((out) => build(out, 'closeup'), { grade: -2 }));
