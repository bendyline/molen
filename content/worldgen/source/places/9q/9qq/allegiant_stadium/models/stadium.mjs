/** Allegiant Stadium: a dark shell that leans outward, white lines, and a pale ribbed roof.
 *
 * Plan and heights are smooth curves through the public-domain USGS lidar survey of 2022: the foot
 * of the wall, its top edge and the clear roof. The white lines were traced from one photograph
 * whose camera was fitted to that surveyed edge; no open photograph shows the west side. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  color,
  vegasSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/las-vegas-geometry.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = vegasSurfaces;

const radians = Math.PI / 180;
/** Mean, then a cosine and a sine term for each harmonic of the compass angle (0 east, 90 north). */
const curve = (terms) => (degrees) =>
  terms.reduce((sum, term, i) => {
    const angle = Math.ceil(i / 2) * degrees * radians;
    return sum + term * (i % 2 ? Math.cos(angle) : i ? Math.sin(angle) : 1);
  }, 0);
const footRadius = curve([
  129.389, 0.159, -0.171, -11.149, 7.806, -0.193, 0.025, 0.618, -1.179, 0.152, -0.019, -0.153,
  -0.035,
]);
const edgeRadius = curve([
  136.627, 1.173, -0.229, -7.623, 9.103, -0.057, -0.136, -0.202, -1.103, -0.084, -0.043, -0.128,
  -0.141,
]);
const edgeHeight = curve([49.051, -0.011, 0.01, 2.408, -2.942, 0.021, 0.004, 0.057, 0.356]);
const roofRadius = curve([
  95.089, -0.185, 0.007, -6.88, 8.099, 0.009, -0.028, -0.12, -0.948, -0.018, 0.017, 0.031, -0.006,
]);
const roofHeight = curve([54.047, 0.146, -0.007, 1.291, -1.569]);
const roofCrown = 60.06;
const base = -3.1;
const footLevel = 1.2;

// The placement turns the model by half a circle, so +X is west and +Z is north.
const polar = (degrees, radius, y) => [
  -radius * Math.cos(degrees * radians),
  y,
  radius * Math.sin(degrees * radians),
];
/** The wall is a straight line from the foot to the top edge at every angle. */
function wallPoint(degrees, y) {
  const foot = footRadius(degrees);
  const share = Math.max(0, (y - footLevel) / (edgeHeight(degrees) - footLevel));
  return polar(degrees, foot + (edgeRadius(degrees) - foot) * share, y);
}

/** White lines: [compass angle, height of the center]. Angles past 360 carry on around. */
const lines = [
  {
    id: 'foot',
    width: 1,
    tint: '#c3c8c9',
    path: [
      [221, 12.2],
      [246, 10.8],
      [257, 10.2],
      [274, 9.7],
      [295, 9.8],
      [302, 8],
      [309, 6.4],
      [325, 6],
      [352, 6.8],
      [362, 8],
      [370, 10],
      [380, 10.8],
      [422, 12.2],
      [581, 12.2],
    ],
  },
  {
    id: 'screen',
    width: 0.9,
    tint: '#b7bdbf',
    path: [
      [293, 10.8],
      [298.1, 11.4],
      [301.9, 15],
      [307.6, 21.2],
      [313.8, 27.8],
      [316.5, 30.7],
      [318.7, 32],
      [322.5, 32.5],
      [341, 33],
      [347.7, 32.9],
      [351.9, 31.3],
      [357.6, 25],
      [366.3, 17],
      [371, 12],
      [373, 11.4],
    ],
  },
  {
    id: 'sill',
    width: 0.4,
    tint: '#8b9396',
    path: [
      [378, 13],
      [422, 15],
      [581, 15.5],
      [598.8, 14.3],
      [621.9, 13.3],
      [640, 13.3],
    ],
  },
  {
    id: 'frame',
    width: 1,
    tint: '#c3c8c9',
    path: [
      [240, 38],
      [253.2, 38.1],
      [261.8, 38.8],
      [264.4, 37.3],
      [266.4, 34.2],
      [269.7, 28.8],
      [273.8, 22.3],
      [277.6, 16.8],
      [279.7, 14.8],
      [282.3, 14.4],
      [285.2, 14.4],
      [286.7, 15.4],
      [291.3, 20.7],
      [296.2, 25.8],
      [301.4, 31.6],
      [306.9, 37.3],
      [311.7, 42.4],
      [313.6, 43.9],
      [315.6, 44.8],
      [321.3, 45.4],
      [338.3, 45.7],
      [347.2, 45.5],
      [353, 44.8],
      [357.7, 42.3],
      [363.1, 36.5],
      [382, 15.9],
      [384, 15],
      [389, 15],
      [391.5, 16.8],
      [407, 35.5],
      [409.5, 38],
      [412, 38.6],
      [464, 38.6],
      [466.5, 36.5],
      [481, 17.4],
      [483.5, 16.3],
      [488, 16.3],
      [490.5, 17.8],
      [505, 37],
      [508, 39.4],
      [512, 40],
      [579, 40],
      [593.8, 38.5],
      [595.9, 37.1],
      [598, 34],
      [600.7, 28.7],
      [603.4, 23.4],
      [606, 17.8],
      [607.6, 14.8],
      [610, 14.4],
    ],
  },
  {
    id: 'short',
    width: 0.9,
    tint: '#b7bdbf',
    path: [
      [269, 39.8],
      [278, 40.8],
      [286.5, 41.8],
      [296, 43.1],
      [305, 44.1],
    ],
  },
];
function heightAt(path, degrees) {
  const next = path.findIndex(([at]) => at >= degrees);
  if (next < 0) return path.at(-1)[1];
  if (next === 0) return path[0][1];
  const [a, low] = path[next - 1];
  const [b, high] = path[next];
  return low + ((high - low) * (degrees - a)) / (b - a);
}

// North entrance: the tall glazed wall and the row of doors under it.
const north = (degrees) => degrees > 66 && degrees < 101;
// Ground along the foot of the wall, from the terrain the viewer draws.
const ground = (degrees) =>
  heightAt(
    [
      [0, -0.8],
      [30, -1.4],
      [60, -1.8],
      [70, -1.7],
      [80, -1.3],
      [90, -0.8],
      [100, -0.3],
      [110, 0.1],
      [140, 1.1],
      [165, 1.8],
      [190, 1.3],
      [220, 2],
      [235, 2.2],
      [250, 2.1],
      [280, 1.3],
      [300, 0.5],
      [330, -0.3],
      [360, -0.8],
    ],
    degrees,
  );

const panel = ['trim', '#242c36'];
const windows = ['glass', '#3a4754'];
const northGlass = ['glass', '#4f6872'];
const screen = ['glass', '#171d24'];
/** What fills the wall between two lines, named from below and above. */
function filling(below, above, middle) {
  if (!below) return north(middle) ? ['glass', '#586e77'] : ['glass', '#303b45'];
  if (above === 'screen') return screen;
  if (above === 'sill') return panel;
  if (above === 'frame' && below !== 'frame') return north(middle) ? northGlass : windows;
  return panel;
}

function face(out, slot, tint, [a, b, c, d]) {
  const flat = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < 1e-6);
  const points = flat(a, d) ? [a, b, c] : flat(b, c) ? [a, b, d] : [a, b, c, d];
  const normal = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, normal, color(tint));
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      normal,
      points.map(([x, y, z]) => [x + z, y]),
      color(tint),
    );
}

/** One upright strip of wall, stacked from the footing to the top edge. */
function bay(out, from, to, detail) {
  const middle = (from + to) / 2;
  const present = [];
  for (const line of lines) {
    if (!detail && line.id !== 'foot' && line.id !== 'frame') continue;
    const [first, last] = [line.path[0][0], line.path.at(-1)[0]];
    for (const turn of [0, 360]) {
      if (middle + turn < first || middle + turn > last) continue;
      const half = (detail ? line.width : 1.5) / 2;
      const heights = [from, to].map((degrees) => heightAt(line.path, degrees + turn));
      if (line.id === 'foot' && present.some(({ id }) => id === 'foot')) continue;
      present.push({ ...line, half, heights });
    }
  }
  present.sort((a, b) => a.heights[0] + a.heights[1] - b.heights[0] - b.heights[1]);
  const strip = (slot, tint, low, high) => {
    if (high[0] - low[0] < 1e-6 && high[1] - low[1] < 1e-6) return;
    face(out, slot, tint, [
      wallPoint(from, low[0]),
      wallPoint(to, low[1]),
      wallPoint(to, high[1]),
      wallPoint(from, high[0]),
    ]);
  };
  let level = [ground(from) + 0.3, ground(to) + 0.3];
  let below;
  strip('foundation', '#767978', [base, base], level);
  const raise = (heights) => heights.map((y, i) => Math.max(level[i], y));
  for (const line of present) {
    const under = raise(line.heights.map((y) => y - line.half));
    const over = under.map((y, i) => Math.max(y, line.heights[i] + line.half));
    strip(...filling(below, line.id, middle), level, under);
    strip('trim', line.tint, under, over);
    level = over;
    below = line.id;
  }
  strip(...panel, level, [edgeHeight(from), edgeHeight(to)]);
  if (detail && north(middle)) northDetail(out, from, to, present);
}

/** Glazing bars, floor lines and doors, drawn a hand's width in front of the glass. */
function northDetail(out, from, to, present) {
  const middle = (from + to) / 2;
  const heightOf = (id) => {
    const line = present.find((entry) => entry.id === id);
    return (line.heights[0] + line.heights[1]) / 2;
  };
  const [a, b, c] = [wallPoint(from, 15), wallPoint(to, 15), wallPoint(to, 38)];
  const normal = normalFor(a, b, c);
  const patch = (slot, tint, left, right, low, high, offset) => {
    const at = (share, y) => {
      const p = wallPoint(from, y);
      const q = wallPoint(to, y);
      return p.map((v, i) => v + (q[i] - v) * share + normal[i] * offset);
    };
    quad(
      out,
      slot,
      [at(left, low), at(right, low), at(right, high), at(left, high)],
      normal,
      color(tint),
    );
  };
  const sill = heightOf('sill') + 0.2;
  const head = heightOf('frame') - 0.5;
  const column = Math.round(from / (10 / 3)) % 2 === 0;
  for (const share of [0.25, 0.5, 0.75])
    patch('trim', '#2a343a', share - 0.013, share + 0.013, sill, head, 0.2);
  patch('trim', '#232c32', 0, column ? 0.13 : 0.026, sill, head, 0.26);
  for (let step = 1; step < 6; step++) {
    const y = sill + ((head - sill) * step) / 6;
    patch('trim', '#2a343a', 0, 1, y - 0.14, y + 0.14, 0.32);
  }
  const lintel = ground(middle) + 3.4;
  for (const share of [0.25, 0.75]) {
    patch('glass', '#7a939a', share - 0.13, share + 0.13, base + 0.1, lintel, 0.2);
    patch('trim', '#313e44', share - 0.009, share + 0.009, base + 0.1, lintel, 0.27);
  }
  patch('trim', '#313e44', 0, 1, lintel, lintel + 0.3, 0.3);
  patch('trim', '#344149', 0, 1, 7.2, 7.5, 0.2);
}

/** The clear roof: a shallow dome with ribs along the field and two joints across them. */
function clearRoof(out, angles, detail) {
  const ring = angles.map((at) => polar(at, roofRadius(at), roofHeight(at)));
  const edges = ring.map((p, i) => [p, ring[(i + 1) % ring.length]]);
  if (!detail) {
    const crown = [0, roofCrown, 0];
    for (const [p, q] of edges) {
      const mid = [p, q].map(([x, y, z]) => [x * 0.55, y + (roofCrown - y) * 0.7, z * 0.55]);
      face(out, 'roof', '#c9d1d5', [p, q, mid[1], mid[0]]);
      face(out, 'roof', '#c9d1d5', [crown, mid[0], mid[1], crown]);
    }
    return;
  }
  const along = [-Math.cos(64.8 * radians), Math.sin(64.8 * radians)];
  const over = [along[1], -along[0]];
  // Height on the dome over the ring polygon.
  const lift = (x, z) => {
    if (Math.hypot(x, z) < 1e-9) return [x, roofCrown, z];
    for (const [p, q] of edges) {
      const area = p[0] * q[2] - p[2] * q[0];
      const s = (x * q[2] - z * q[0]) / area;
      const t = (p[0] * z - p[2] * x) / area;
      if (s < -1e-9 || t < -1e-9) continue;
      const share = Math.min(1, s + t);
      const rim = (s * p[1] + t * q[1]) / (s + t);
      return [x, rim + (roofCrown - rim) * (1 - share * share), z];
    }
    throw new Error('Roof point outside its ring');
  };
  // Where a rib line crosses the ring, as distances along the rib.
  const reach = (offset) => {
    const hits = [];
    for (const [p, q] of edges) {
      const [u, v] = [p, q].map((r) => r[0] * over[0] + r[2] * over[1] - offset);
      if (u < 0 === v < 0) continue;
      const share = u / (u - v);
      const x = p[0] + (q[0] - p[0]) * share;
      const z = p[2] + (q[2] - p[2]) * share;
      hits.push(x * along[0] + z * along[1]);
    }
    return [Math.min(...hits), Math.max(...hits)];
  };
  const across = ring.map((p) => p[0] * over[0] + p[2] * over[1]);
  const [least, most] = [Math.min(...across), Math.max(...across)];
  // Strip borders: each 4.7 m cushion has a narrow shaded valley. Ring corners are borders too,
  // which keeps the outline of the ribbed roof on the ring.
  const pitch = 4.7;
  const borders = new Set([least, most]);
  for (let k = Math.ceil(least / pitch); k * pitch < most; k++)
    for (const at of [k * pitch - 0.55, k * pitch + 0.55])
      if (at > least + 0.05 && at < most - 0.05) borders.add(at);
  const sorted = [...borders].sort((a, b) => a - b);
  const joints = [-39.5, 38.9];
  for (let i = 1; i < sorted.length; i++) {
    const [o0, o1] = [sorted[i - 1], sorted[i]];
    const inner = (at) => Math.min(most - 1e-4, Math.max(least + 1e-4, at));
    const [r0, r1] = [reach(inner(o0)), reach(inner(o1))];
    const centre = (o0 + o1) / 2;
    const valley = Math.abs(centre - Math.round(centre / pitch) * pitch) < 0.5;
    const stops = [0, 0.12, 0.3, 0.5, 0.7, 0.88, 1];
    const cuts = (r) => {
      const at = stops.map((s) => r[0] + (r[1] - r[0]) * s);
      return at;
    };
    const [c0, c1] = [cuts(r0), cuts(r1)];
    const point = (o, l) =>
      lift(along[0] * l + over[0] * inner(o), along[1] * l + over[1] * inner(o));
    for (let k = 1; k < stops.length; k++) {
      const points = [
        point(o1, c1[k - 1]),
        point(o0, c0[k - 1]),
        point(o0, c0[k]),
        point(o1, c1[k]),
      ];
      face(out, 'roof', valley ? '#8d9aa3' : '#d3dadd', points);
    }
    for (const joint of joints) {
      const [low, high] = [Math.max(r0[0], r1[0]), Math.min(r0[1], r1[1])];
      if (joint - 0.45 < low || joint + 0.45 > high) continue;
      const raised = (o, l) => point(o, l).map((v, axis) => v + (axis === 1 ? 0.22 : 0));
      face(out, 'trim', '#7f8d97', [
        raised(o1, joint - 0.45),
        raised(o0, joint - 0.45),
        raised(o0, joint + 0.45),
        raised(o1, joint + 0.45),
      ]);
    }
  }
}

function build(out, detail) {
  const count = detail ? 108 : 36;
  const angles = Array.from({ length: count }, (_, i) => (i * 360) / count);
  for (const [i, from] of angles.entries()) {
    const to = ((i + 1) * 360) / count;
    bay(out, from, to, detail);
    // Dark roof ring, with a low curb around the clear roof.
    const at = (degrees, share, drop) =>
      polar(degrees, roofRadius(degrees) * share, roofHeight(degrees) - drop);
    const curb = detail ? 0.7 : 0;
    const share = detail ? 1.012 : 1;
    face(out, 'roof', '#59656f', [
      wallPoint(from, edgeHeight(from)),
      wallPoint(to, edgeHeight(to)),
      at(to, share, curb),
      at(from, share, curb),
    ]);
    if (detail)
      face(out, 'trim', '#a9b2b7', [
        at(from, share, curb),
        at(to, share, curb),
        at(to, 1, 0),
        at(from, 1, 0),
      ]);
  }
  clearRoof(out, angles, detail);
}

export const buildMaster = (out) => build(out, true);
export const buildSkyline = (out) => build(out, false);
