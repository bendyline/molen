/** Viñoly's long glazed lens, rear conference wing and exposed atrium structure. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.83, metallic: 0 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.53, metallic: 0.23 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.57, metallic: 0.28 },
  glass: {
    slot: 'window',
    localRef: 'palette:#c2e1e9',
    name: 'translucent gray-blue glazing',
    roughness: 0.24,
    metallic: 0.06,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.23],
    doubleSided: true,
  },
  recessed: {
    slot: 'window',
    localRef: 'palette:#ecebe7',
    name: 'recessed wing windows',
    roughness: 0.31,
    metallic: 0.15,
  },
};

const glass = [0.17, 0.31, 0.36];
const roofGlass = [0.24, 0.39, 0.44];
const steel = [0.875, 0.894, 0.85];
const dark = [0.125, 0.165, 0.185];
const granite = [0.477, 0.452, 0.435];
const paving = [0.47, 0.51, 0.5];
const graphite = [0.2, 0.29, 0.3];
const floor = 0.2;
const footing = -0.7;
// Longitudinal cross sections in the surveyed Glass Building frame, from the
// rail-side base of W144508541 to the two edges of the skylit W287732855 part.
const sections = [
  [-114, -0.983, 5.511, 5.511], [-110, -3.312, 8.786, 8.786],
  [-100, -7.675, 4.753, 5.971], [-90, -10.409, 1.616, 8.676],
  [-80, -12.758, -0.859, 11.676], [-70, -14.897, -3.334, 13.914],
  [-60, -16.777, -5.177, 16.131], [-50, -18.657, -6.541, 18.243],
  [-40, -19.52, -7.82, 19.466], [-30, -19.939, -8.196, 20.689],
  [-20, -20.151, -8.571, 21.912], [-10, -20.336, -8.946, 22.403],
  [0, -20.338, -9.322, 22.592], [10, -19.978, -9.697, 22.781],
  [20, -19.618, -8.855, 22.396], [30, -19.256, -7.751, 21.725],
  [40, -18.082, -6.646, 21.054], [50, -16.908, -5.542, 20.383],
  [60, -14.62, -3.718, 19.552], [70, -12.136, -1.384, 17.067],
  [80, -9.653, 0.949, 14.582], [90, -7.189, 3.283, 12.098],
  [100, -4.726, 5.616, 9.615], [106, -3.065, 7.016, 8.126],
  [110, -1.799, 5.818, 5.818], [114, -0.534, 1.728, 1.728],
];
const uvTri = [
  [0, 0],
  [1, 0],
  [1, 1],
];

function strip(out, slot, corners, color, reverse = false) {
  const [a, b, c, d] = reverse ? [...corners].reverse() : corners;
  out.addTriangle(slot, '', [a, b, c], normalFor(a, b, c), uvTri, color);
  out.addTriangle(slot, '', [a, c, d], normalFor(a, c, d), uvTri, color);
}

function station(t) {
  const arch = 1 - t * t;
  const x = 3 + 103 * t;
  const [, rail, plaza] = section(x);
  return { x, z: (plaza + rail) / 2, halfSpan: (plaza - rail) / 2, eave: 43 + 6 * arch };
}

function section(x) {
  const high = sections.findIndex((row) => row[0] >= x);
  if (high < 0) return sections.at(-1).slice(1);
  if (high === 0) return sections[0].slice(1);
  const left = sections[high - 1];
  const right = sections[high];
  const weight = (x - left[0]) / (right[0] - left[0]);
  return left.slice(1).map((v, i) => v + weight * (right[i + 1] - v));
}

function roofPoint(t, across) {
  const s = station(t);
  return [s.x, s.eave + (11 - 8 * t * t) * (1 - across * across), s.z + s.halfSpan * across];
}

function wallPoint(t, side, fraction, offset = 0) {
  const s = station(t);
  return [s.x, floor + fraction * (s.eave - floor), s.z + side * (s.halfSpan + offset)];
}

function plinth(out, stations) {
  for (let i = 0; i < stations.length - 1; i++) {
    const t = stations[i];
    const next = stations[i + 1];
    const a = station(t);
    const b = station(next);
    const edge = (p, side, y) => [p.x, y, p.z + side * p.halfSpan];
    strip(out, 'footing', [edge(a, -1, floor), edge(a, 1, floor), edge(b, 1, floor), edge(b, -1, floor)], paving);
    for (const side of [-1, 1]) {
      strip(
        out,
        'footing',
        [edge(a, side, footing), edge(b, side, footing), edge(b, side, floor), edge(a, side, floor)],
        paving,
        side < 0,
      );
    }
  }
  for (const t of [-1, 1]) {
    const s = station(t);
    strip(
      out,
      'footing',
      [
        [s.x, footing, s.z - s.halfSpan],
        [s.x, footing, s.z + s.halfSpan],
        [s.x, floor, s.z + s.halfSpan],
        [s.x, floor, s.z - s.halfSpan],
      ],
      paving,
      t > 0,
    );
  }
}

function envelope(out, stations, detail) {
  const transverse = detail === 'skyline' ? 2 : 6;
  for (let i = 0; i < stations.length - 1; i++) {
    const t = stations[i];
    const next = stations[i + 1];
    for (const side of [-1, 1]) {
      strip(
        out,
        'glass',
        [
          wallPoint(t, side, 0),
          wallPoint(next, side, 0),
          wallPoint(next, side, 1),
          wallPoint(t, side, 1),
        ],
        glass,
        side < 0,
      );
    }
    for (let cross = 0; cross < transverse; cross++) {
      const a = (2 * cross) / transverse - 1;
      const b = (2 * (cross + 1)) / transverse - 1;
      strip(
        out,
        'glass',
        [roofPoint(t, a), roofPoint(t, b), roofPoint(next, b), roofPoint(next, a)],
        roofGlass,
      );
    }
  }
  if (detail !== 'skyline') {
    for (const t of [-1, 1]) {
      const s = station(t);
      strip(
        out,
        'glass',
        [
          wallPoint(t, -1, 0),
          wallPoint(t, 1, 0),
          wallPoint(t, 1, 1),
          wallPoint(t, -1, 1),
        ],
        glass,
        t > 0,
      );
      const tip = (v) => roofPoint(t, v);
      for (let i = 0; i < transverse; i++) {
        const a = (2 * i) / transverse - 1;
        const b = (2 * (i + 1)) / transverse - 1;
        const lower = (v) => [s.x, s.eave, s.z + v * s.halfSpan];
        if (i === 0 || i === transverse - 1) {
          const points = i === 0 ? [lower(a), lower(b), tip(b)] : [lower(a), lower(b), tip(a)];
          if (t > 0) points.reverse();
          out.addTriangle('glass', '', points, normalFor(...points), uvTri, roofGlass);
        } else {
          strip(out, 'glass', [lower(a), lower(b), tip(b), tip(a)], roofGlass, t > 0);
        }
      }
    }
  }
  const sill = floor + 0.03;
  for (const side of [-1, 1]) {
    beamPath(
      out,
      'frame',
      stations.map((t) => {
        const [x,,z] = wallPoint(t, side, 0);
        return [x, sill, z];
      }),
      0.5,
      0.28,
      dark,
    );
    beamPath(
      out,
      'frame',
      stations.map((t) => roofPoint(t, side)),
      0.44,
      0.28,
      dark,
    );
    if (detail === 'skyline') continue;
    for (let i = 1; i < stations.length - 1; i++) {
      const t = stations[i];
      const width = i % 4 === 0 ? 0.36 : 0.19;
      const point = (h, direction) => {
        const here = wallPoint(t, side, h, 0.065);
        const end = wallPoint(stations[i + direction], side, h, 0.065);
        const fraction = width / (2 * Math.abs(end[0] - here[0]));
        return here.map((value, axis) => value + (end[axis] - value) * fraction);
      };
      strip(out, 'frame', [point(0, -1), point(0, 1), point(1, 1), point(1, -1)], dark, side < 0);
    }
    const floorLines =
      detail === 'district'
        ? [0.17, 0.39, 0.61, 0.82]
        : Array.from({ length: 16 }, (_, i) => (i + 1) / 17);
    for (const f of floorLines) {
      for (let i = 0; i < stations.length - 1; i++) {
        const a = wallPoint(stations[i], side, f, 0.037);
        const b = wallPoint(stations[i + 1], side, f, 0.037);
        const q = [a, b, [b[0], b[1] + 0.075, b[2]], [a[0], a[1] + 0.075, a[2]]];
        const oriented = side > 0 ? q : [...q].reverse();
        quad(out, 'frame', oriented, normalFor(...oriented.slice(0, 3)), dark);
      }
    }
  }
  if (detail !== 'skyline') plazaDoors(out);
}

function plazaDoors(out) {
  const edge = (x, y) => {
    const p = wallPoint((x - 3) / 103, 1, 0, 0.12);
    return [p[0], y, p[2]];
  };
  for (const x of [-79.725, 86.485]) {
    const low = floor + 0.02;
    const high = 3.48;
    const left = x - 2.3;
    const right = x + 2.3;
    strip(out, 'glass', [edge(left, low), edge(right, low), edge(right, high), edge(left, high)], graphite);
    for (const offset of [-2.3, 0, 2.3]) {
      beam(out, 'frame', edge(x + offset, low), edge(x + offset, high), 0.085, 0.09, dark);
    }
    beam(out, 'frame', edge(left, high), edge(right, high), 0.11, 0.14, dark);
  }
}

function backWing(out, detail) {
  const segments = detail === 'skyline' ? 5 : detail === 'district' ? 9 : 25;
  const wingRoof = 34.5;
  const point = (x, face, level) => {
    const [outer,inner,plaza] = section(x);
    const inside = Math.min(inner + 0.6, plaza - 0.16);
    return [x, level, face === 0 ? outer + 0.16 : inside];
  };
  for (let i = 0; i < segments; i++) {
    const a = -114 + (228 * i) / segments;
    const b = -114 + (228 * (i + 1)) / segments;
    for (const side of [0, 1]) {
      strip(
        out,
        'granite',
        [
          point(a, side, footing),
          point(b, side, footing),
          point(b, side, wingRoof),
          point(a, side, wingRoof),
        ],
        granite,
        side === 0,
      );
      if (detail === 'skyline') continue;
      const windows = side === 0 ? [5.2, 8.9, 27] : [3.1, 8.4, 12.5, 16.6, 20.7, 24.8];
      for (const height of windows) {
        const from = point(a + 0.07 * (b - a), side, height);
        const to = point(b - 0.07 * (b - a), side, height);
        const offset = side === 0 ? -0.045 : 0.045;
        const f = (p, y) => [p[0], p[1] + y, p[2] + offset];
        strip(
          out,
          'recessed',
          [f(from, 0), f(to, 0), f(to, 1.9), f(from, 1.9)],
          graphite,
          side === 0,
        );
      }
    }
    strip(
      out,
      'roof',
      [point(a, 0, wingRoof), point(a, 1, wingRoof), point(b, 1, wingRoof), point(b, 0, wingRoof)],
      granite,
    );
  }
  for (const x of [-114, 114]) {
    strip(
      out,
      'granite',
      [point(x, 0, footing), point(x, 1, footing), point(x, 1, wingRoof), point(x, 0, wingRoof)],
      granite,
      x > 0,
    );
  }
}

function shipStructure(out, detail) {
  const ribCount = detail === 'skyline' ? 5 : detail === 'district' ? 12 : 38;
  const subdivisions = detail === 'skyline' ? 2 : 5;
  const memberSides = detail === 'master' ? 6 : 4;
  const keel = (t) => {
    const [x,y,z] = roofPoint(t, 0);
    return [x,y - 2.1 - 10.8 * (1 - t * t),z];
  };
  const chordStations = Array.from(
    { length: ribCount + 1 },
    (_, i) => -0.986 + (1.972 * i) / ribCount,
  );
  tubePath(out, 'frame', chordStations.map(keel), 0.78, steel, memberSides);
  for (const side of [-1, 1]) {
    tubePath(
      out,
      'frame',
      chordStations.map((t) => {
        const p = roofPoint(t, side * 0.82);
        return [p[0], p[1] - 1.2, p[2]];
      }),
      0.53,
      steel,
      memberSides,
    );
  }
  for (const t of chordStations.slice(1, -1)) {
    const center = keel(t);
    for (const side of [-1, 1]) {
      const rib = Array.from({ length: subdivisions + 1 }, (_, j) => {
        const f = j / subdivisions;
        const edge = roofPoint(t, side * 0.9);
        const y = center[1] + Math.sin((f * Math.PI) / 2) * (edge[1] - 1.4 - center[1]);
        return [center[0], y, center[2] + (edge[2] - center[2]) * f];
      });
      tubePath(out, 'frame', rib, detail === 'skyline' ? 0.4 : 0.41, steel, memberSides);
      if (detail === 'master' && t > -0.88 && t < 0.88) {
        const edge = roofPoint(t, side * 0.9);
        const s = station(t);
        tube(
          out,
          'frame',
          [edge[0], edge[1] - 1.1, edge[2]],
          [s.x, side < 0 ? 34.5 : floor + 0.1, edge[2] + 0.02],
          0.087,
          steel,
          5,
        );
      }
    }
  }
  for (const t of [-0.37, 0.37]) {
    const top = keel(t);
    tube(
      out,
      'frame',
      [top[0], floor, top[2]],
      [top[0], top[1] + 0.4, top[2]],
      1.21,
      steel,
      detail === 'skyline' ? 6 : 12,
    );
  }
  if (detail === 'skyline') return;
  const inclineEndpoints = [
    [-88, 7, 2.7],
    [-27, 13, -2.3],
    [38, 20, -2.4],
    [84, 27, 5.3],
  ];
  for (let i = 0; i < inclineEndpoints.length - 1; i++) {
    const a = inclineEndpoints[i];
    const b = inclineEndpoints[i + 1];
    beam(out, 'frame', a, b, 2.2, 0.53, concreteWalkway);
  }
  if (detail === 'master') {
    for (const [x, y] of [
      [-48, 12],
      [7, 16],
      [58, 23],
    ]) {
      const [,rail,plaza]=section(x);
      box(out, 'frame', [x - 1.38, y, rail + 0.3], [x + 1.38, y + 0.47, (rail + plaza)/2], steel);
    }
  }
}
const concreteWalkway = [0.5, 0.54, 0.52];

export function buildModel(out, detail = 'master') {
  const length = detail === 'skyline' ? 12 : detail === 'district' ? 22 : 44;
  const stations = Array.from({ length: length + 1 }, (_, i) => (2 * i) / length - 1);
  plinth(out, stations);
  backWing(out, detail);
  shipStructure(out, detail);
  envelope(out, stations, detail);
}
export const buildSkyline = (out) => buildModel(out, 'skyline');
export const buildDistrict = (out) => buildModel(out, 'district');
