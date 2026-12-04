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
    baseColorFactor: [1, 1, 1, 0.29],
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

const glass = [0.4, 0.61, 0.68];
const roofGlass = [0.39, 0.58, 0.62];
const steel = [0.64, 0.68, 0.65];
const dark = [0.32, 0.42, 0.42];
const granite = [0.51, 0.54, 0.51];
const paving = [0.47, 0.51, 0.5];
const graphite = [0.2, 0.29, 0.3];
const halfLength = 103.5;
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
  const halfSpan = 1.3 + 14.7 * Math.sqrt(Math.max(0, arch));
  return { x: t * halfLength, z: 2.1 * arch, halfSpan, eave: 43 + 6 * arch };
}

function roofPoint(t, across) {
  const s = station(t);
  return [s.x, s.eave + (11 - 8 * t * t) * (1 - across * across), s.z + s.halfSpan * across];
}

function wallPoint(t, side, fraction, offset = 0) {
  const s = station(t);
  return [s.x, 1 + fraction * (s.eave - 1), s.z + side * (s.halfSpan + offset)];
}

function plinth(out, stations) {
  for (let i = 0; i < stations.length - 1; i++) {
    const t = stations[i];
    const next = stations[i + 1];
    const a = station(t);
    const b = station(next);
    const edge = (p, side, y) => [p.x, y, p.z + side * p.halfSpan];
    strip(out, 'footing', [edge(a, -1, 1), edge(a, 1, 1), edge(b, 1, 1), edge(b, -1, 1)], paving);
    for (const side of [-1, 1]) {
      strip(
        out,
        'footing',
        [edge(a, side, 0), edge(b, side, 0), edge(b, side, 1), edge(a, side, 1)],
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
        [s.x, 0, -s.halfSpan],
        [s.x, 0, s.halfSpan],
        [s.x, 1, s.halfSpan],
        [s.x, 1, -s.halfSpan],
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
          [s.x, 1, -s.halfSpan],
          [s.x, 1, s.halfSpan],
          [s.x, s.eave, s.halfSpan],
          [s.x, s.eave, -s.halfSpan],
        ],
        glass,
        t > 0,
      );
      const tip = (v) => roofPoint(t, v);
      for (let i = 0; i < transverse; i++) {
        const a = (2 * i) / transverse - 1;
        const b = (2 * (i + 1)) / transverse - 1;
        const lower = (v) => [s.x, s.eave, v * s.halfSpan];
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
  const sill = 1.03;
  for (const side of [-1, 1]) {
    beamPath(
      out,
      'frame',
      stations.map((t) => [halfLength * t, sill, wallPoint(t, side, 0)[2]]),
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
      const width = i % 4 === 0 ? 0.22 : 0.13;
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
}

function backWing(out, detail) {
  const segments = detail === 'skyline' ? 5 : detail === 'district' ? 9 : 25;
  const ground = 1;
  const section = (t, face, level) => {
    const stationValue = station(t);
    const back = stationValue.z - stationValue.halfSpan + 0.28;
    const depth = Math.min(7.8, 1.03 * stationValue.halfSpan);
    return [stationValue.x, level, back + depth * face];
  };
  for (let i = 0; i < segments; i++) {
    const a = -0.94 + (1.88 * i) / segments;
    const b = -0.94 + (1.88 * (i + 1)) / segments;
    for (const side of [0, 1]) {
      strip(
        out,
        'granite',
        [
          section(a, side, ground),
          section(b, side, ground),
          section(b, side, 30),
          section(a, side, 30),
        ],
        granite,
        side === 0,
      );
      if (detail === 'skyline') continue;
      for (const height of [3.1, 8.4, 12.5, 16.6, 20.7, 24.8]) {
        const from = section(a + 0.07 * (b - a), side, height);
        const to = section(b - 0.07 * (b - a), side, height);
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
      [section(a, 0, 30), section(a, 1, 30), section(b, 1, 30), section(b, 0, 30)],
      dark,
    );
  }
  for (const t of [-0.94, 0.94]) {
    strip(
      out,
      'granite',
      [section(t, 0, ground), section(t, 1, ground), section(t, 1, 30), section(t, 0, 30)],
      granite,
      t > 0,
    );
  }
}

function shipStructure(out, detail) {
  const ribCount = detail === 'skyline' ? 5 : detail === 'district' ? 13 : 38;
  const subdivisions = detail === 'skyline' ? 2 : 5;
  const memberSides = detail === 'master' ? 7 : 4;
  const keel = (t) => [t * halfLength, roofPoint(t, 0)[1] - 2.1 - 10.8 * (1 - t * t), station(t).z];
  const chordStations = Array.from(
    { length: ribCount + 1 },
    (_, i) => -0.986 + (1.972 * i) / ribCount,
  );
  tubePath(out, 'frame', chordStations.map(keel), 0.49, steel, memberSides);
  for (const side of [-1, 1]) {
    tubePath(
      out,
      'frame',
      chordStations.map((t) => {
        const p = roofPoint(t, side * 0.82);
        return [p[0], p[1] - 1.2, p[2]];
      }),
      0.33,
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
      tubePath(out, 'frame', rib, detail === 'skyline' ? 0.29 : 0.24, steel, memberSides);
      if (detail === 'master' && t > -0.88 && t < 0.88) {
        const edge = roofPoint(t, side * 0.9);
        const s = station(t);
        tube(
          out,
          'frame',
          [edge[0], edge[1] - 1.1, edge[2]],
          [s.x, side < 0 ? 30 : 1.1, edge[2] + 0.02],
          0.045,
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
      [top[0], 1, top[2]],
      [top[0], top[1] + 0.4, top[2]],
      1.05,
      steel,
      detail === 'skyline' ? 6 : 12,
    );
  }
  if (detail === 'skyline') return;
  const inclineEndpoints = [
    [-88, 7, -1.7],
    [-27, 13, -3.1],
    [38, 20, -4.8],
    [84, 27, -4.9],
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
      box(out, 'frame', [x - 1.38, y, -4.6], [x + 1.38, y + 0.47, 8.5], steel);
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
