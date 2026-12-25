/** Zorlu Center: four towers with projecting slabs on a planted shell that climbs round an open court. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  tile: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  planted: { slot: 'roof', localRef: 'palette:#ffffff', name: 'Planted shell', roughness: 0.96 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Tower and terrace glazing',
    roughness: 0.42,
    metallic: 0.12,
  },
  water: {
    slot: 'roof',
    localRef: 'palette:#edf5fa',
    name: 'Terrace pool',
    roughness: 0.38,
    metallic: 0.15,
  },
  pavilion: {
    slot: 'window',
    localRef: 'palette:#c0d1d8',
    name: 'Clear glass',
    roughness: 0.37,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [0.93, 0.97, 1, 0.42],
    doubleSided: true,
  },
};
const white = rgb('dedacd');
const ivory = rgb('cfcabb');
const underside = rgb('b3b1a9');
const stone = rgb('b9b5a6');
const gold = rgb('b48e4a');
const shop = rgb('5e6e72');
const shopLite = rgb('6f8083');
const lobby = rgb('4a565a');
const grayRoof = rgb('a3a49d');
const metal = rgb('b4b6b1');
const lawns = ['68794b', '6f8150', '637548'].map(rgb);
const beds = ['5f6e3f', '677645'].map(rgb);
const shrub = ['3f5630', '4b6237', '556b3c'].map(rgb);
const glazing = ['879895', '93a29e', '788b89', 'a3aea9'].map(rgb);
const artsGlass = ['6d8796', '7a95a3', '627b8a'].map(rgb);
const pool = rgb('759db1');
const poolStone = rgb('778984');
const pavilionGlass = rgb('99adb5');

// Edge of the planted shell: x, z, height of its white edge beam, first level that needs the corner.
// Plan from OSM relation 4840435; heights read from the solved cameras of five open photographs.
// The east side (z -50 to 114 at x above 128) is on no open photograph and its height is a guess.
const shell = [
  [-85, -135.8, 1.7, 0],
  [-74.5, -147.3, 1.1, 0],
  [-58.8, -128.1, 2.3, 1],
  [-48.8, -115.8, 5.1, 1],
  [-32.6, -96, 8.3, 2],
  [-23.1, -84.35, 11, 0],
  [-4.5, -57.3, 13.8, 0],
  [-2.8, -40.2, 15.4, 2],
  [0, -10, 18.7, 2],
  [2.1, 10.9, 20.8, 1],
  [-1.4, 18.8, 22, 1],
  [-0.8, 37.1, 24.5, 2],
  [2.4, 80.3, 29.1, 0],
  [17.2, 94.2, 29.6, 2],
  [41, 116.2, 29, 0],
  [52.8, 110.9, 28.4, 1],
  [67.4, 95.3, 26, 0],
  [65.2, 56.5, 22.1, 2],
  [64, 37.1, 21, 1],
  [51.8, 18.7, 19.8, 0],
  [26, -20.6, 17.8, 1],
  [5.15, -64.1, 11.4, 0],
  [-3.7, -86.8, 0.9, 0],
  [2.4, -92.9, 0.7, 0],
  [15, -66, 7, 0],
  [38.5, -28.8, 15.4, 2],
  [62.1, 8.4, 20.6, 0],
  [120.5, -50.2, 20.4, 0],
  [128.4, -46.3, 20.4, 1],
  [151.4, 9, 23, 0],
  [135, 42.3, 23.6, 0],
  [139.9, 72.6, 23.8, 1],
  [143.5, 113.5, 25.6, 0],
  [91.1, 166.9, 30.2, 0],
  [83.4, 167.7, 30.5, 2],
  [65.4, 186.7, 31.7, 1],
  [64.5, 196.9, 32, 0],
  [17, 195.4, 32, 0],
  [-11, 171.2, 31.6, 1],
  [-11.1, 161, 31.2, 1],
  [-41.7, 131.2, 31, 2],
  [-75.1, 99.2, 32.3, 0],
  [-74.7, 81.2, 33, 1],
  [-68.7, 56.5, 32.9, 0],
  [-66.6, 35.9, 28.2, 2],
  [-66, 10.1, 22, 2],
  [-65.6, -5.7, 18.8, 0],
  [-62.4, -25.9, 18.5, 2],
  [-57, -53, 17.7, 1],
  [-53.2, -72.4, 16, 0],
  [-69.1, -104.1, 8.6, 2],
];
// Edges of the shell that stand against the arts centre, by the corner they start from.
const joined = new Set(['15,-66', '38.5,-28.8', '62.1,8.4']);
// The ramp beside the arts center has a plain wall without terraces.
const flush = new Set(['2.4,-92.9']);
// Sunken garden between the two western towers, the inner ring of the mapped outline.
const garden = [
  [-42.5, 3.3, 20.7, 1],
  [-40.3, 36.7, 27.2, 1],
  [-36.6, 61.9, 32, 1],
  [-22.9, 62.3, 31, 1],
  [-26.6, 13.3, 21.9, 1],
  [-28, 13.9, 22, 2],
  [-40.5, 1.1, 20.3, 1],
];
const gardenDepth = 3.4;
// Slab edges of the four towers, from their mapped outlines.
const towerRings = [
  [
    [-29.82, -40.29],
    [-19.72, -29.4],
    [-13.42, -24.36],
    [-7.55, -19.11],
    [-2.43, -12.75],
    [-5.06, -9.58],
    [-9.45, -5.34],
    [-13.65, -2.1],
    [-20.6, 5.47],
    [-27.15, 12.98],
    [-27.97, 13.92],
    [-40.43, 1.06],
    [-55.79, -14.8],
    [-43.07, -27.3],
    [-36.22, -33.7],
    [-34.46, -35.52],
  ],
  [
    [-58.47, 62.07],
    [-58.35, 70.21],
    [-58.41, 78.69],
    [-59.13, 90.37],
    [-57.95, 98.64],
    [-17.78, 100.23],
    [-18.98, 84.76],
    [-19.61, 78.32],
    [-19.51, 70.45],
    [-19.05, 62.41],
    [-22.86, 62.27],
    [-36.67, 61.9],
    [-40.85, 62.02],
  ],
  [
    [7.69, 133.76],
    [8.09, 142.83],
    [7.98, 153.07],
    [7.68, 161.81],
    [8.31, 170.44],
    [33.87, 171.34],
    [49.2, 171.68],
    [48.58, 160.34],
    [47.4, 151.96],
    [48.07, 144.25],
    [48.41, 139.28],
    [47.91, 134.14],
    [32.3, 133.55],
    [24.77, 134.44],
    [20.61, 134.33],
    [18.39, 134.03],
  ],
  [
    [81.37, 34.89],
    [82.02, 44.51],
    [81.69, 51.88],
    [80.86, 63.66],
    [80.42, 68.74],
    [81.74, 77.34],
    [109.44, 77.9],
    [128.4, 77.77],
    [126.63, 58.6],
    [125.93, 53.98],
    [127.04, 46.73],
    [127.53, 41.74],
    [126.97, 34.56],
    [103.48, 35.56],
    [95.42, 34.83],
  ],
];
// Upper face of the lowest slab, upper face of the roof slab, number of slabs, height of the roof box.
const towers = [
  { low: 23.6, roof: 97.5, slabs: 22, box: 1.4, turned: [0.71, 0.71] },
  { low: 37.8, roof: 99.5, slabs: 19, box: 2.4 },
  { low: 37.3, roof: 101.3, slabs: 19, box: 3.2 },
  { low: 27.5, roof: 100.2, slabs: 22, crown: { x: 104, z: 55.7, radius: 17.6, height: 3.7 } },
];
// Tilted roof of the arts centre: low northwest edge B-C, high southeast edge A-D.
const artsRoof = [
  [34, -93.5],
  [120.5, -50.2],
  [62.1, 8.4],
  [15, -66],
];
const artsY = (x, z) => 9.3 + 0.2 * (0.663 * x + 0.749 * z + 47.5);
const rimUp = 0.35;
const rimDown = 1.1;
const terrace = [0.4, 0.8, 1.7, 1.7];
const storey = 3.5;

const corner = [
  [0, 0],
  [1, 0],
  [1, 1],
];
const up = [0, 1, 0];
const down = [0, -1, 0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function doubleArea(a, b, c) {
  const u = b.map((n, i) => n - a[i]),
    v = c.map((n, i) => n - a[i]);
  return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
}
/** A face of three or four corners, turned towards `toward`; a twisted one becomes two triangles. */
function face(out, key, points, color, toward) {
  const p = points.filter((q, i) => {
    const last = points[(i + points.length - 1) % points.length];
    return Math.hypot(q[0] - last[0], q[1] - last[1], q[2] - last[2]) > 0.004;
  });
  const triangle = (a, b, c) => {
    if (doubleArea(a, b, c) < 2e-3) return;
    const n = normalFor(a, b, c);
    const t = dot(n, toward) < 0 ? [a, c, b] : [a, b, c];
    out.addTriangle(key, 'palette:#ffffff', t, normalFor(...t), corner, color);
  };
  if (p.length === 3) triangle(...p);
  if (p.length !== 4) return;
  const whole = doubleArea(p[0], p[1], p[2]) > 2e-3 && doubleArea(p[0], p[2], p[3]) > 2e-3;
  if (whole && dot(normalFor(p[0], p[1], p[2]), normalFor(p[0], p[2], p[3])) > 0.9995) {
    const q = dot(normalFor(p[0], p[1], p[2]), toward) < 0 ? p.toReversed() : p;
    quad(out, key, q, normalFor(q[0], q[1], q[2]), color);
  } else {
    triangle(p[0], p[1], p[2]);
    triangle(p[0], p[2], p[3]);
  }
}
const turn = (ring) =>
  Math.sign(
    ring.reduce((sum, [x, z], i) => {
      const [a, b] = ring[(i + 1) % ring.length];
      return sum + x * b - z * a;
    }, 0),
  );
/** Outward direction of the edge that starts at corner i. */
function outside(ring, i, sign = turn(ring)) {
  const [x, z] = ring[i],
    [a, b] = ring[(i + 1) % ring.length];
  const length = Math.hypot(a - x, b - z);
  return [(sign * (b - z)) / length, 0, (-sign * (a - x)) / length];
}
/** The ring moved inwards; `distance` may differ from edge to edge. */
function inset(ring, distance) {
  const sign = turn(ring);
  const far = typeof distance === 'function' ? distance : () => distance;
  return ring.map((point, i) => {
    const before = (i + ring.length - 1) % ring.length;
    const m = outside(ring, before, sign),
      n = outside(ring, i, sign);
    const d = -far(before),
      e = -far(i);
    const determinant = m[0] * n[2] - m[2] * n[0];
    if (Math.abs(determinant) < 0.12) {
      const k = (d + e) / 2;
      return [point[0] + n[0] * k, point[1] + n[2] * k, ...point.slice(2)];
    }
    return [
      point[0] + (d * n[2] - e * m[2]) / determinant,
      point[1] + (m[0] * e - n[0] * d) / determinant,
      ...point.slice(2),
    ];
  });
}

/** Corners whose z nearly agree share one z, so that no needle-thin strips arise between them. */
function level(rings) {
  const all = [...new Set(rings.flat().map((p) => p[1]))].sort((a, b) => a - b);
  const shared = new Map();
  let first = -Infinity;
  for (const z of all) {
    if (z - first > 0.45) first = z;
    shared.set(z, first);
  }
  return rings.map((ring) => ring.map(([x, z, ...rest]) => [x, shared.get(z), ...rest]));
}
const crossing = (rings, z0, z1) => {
  const at = ([p, q], z) => {
    const t = (z - p[1]) / (q[1] - p[1]);
    return [p[0] + (q[0] - p[0]) * t, p[2] + (q[2] - p[2]) * t];
  };
  const edges = rings
    .flatMap((ring) => ring.map((p, i) => [p, ring[(i + 1) % ring.length]]))
    .filter(([p, q]) => Math.min(p[1], q[1]) <= z0 + 1e-6 && Math.max(p[1], q[1]) >= z1 - 1e-6 && Math.abs(p[1] - q[1]) > 1e-6)
    .sort((a, b) => at(a, (z0 + z1) / 2)[0] - at(b, (z0 + z1) / 2)[0]);
  const pairs = [];
  for (let i = 1; i < edges.length; i += 2) pairs.push([edges[i - 1], edges[i]]);
  return { pairs, at };
};
/** The surface between the edges, in strips of equal z, straight from the west edge to the east edge. */
function ruled(out, key, rings, { lines = [], lift = 0, color }) {
  const corners = rings.flat();
  const low = Math.min(...corners.map((p) => p[1])),
    high = Math.max(...corners.map((p) => p[1]));
  const cuts = [...new Set(corners.map((p) => p[1]))].sort((a, b) => a - b);
  for (const z of lines) if (z > low && z < high && cuts.every((c) => Math.abs(c - z) > 0.4)) cuts.push(z);
  cuts.sort((a, b) => a - b);
  for (let k = 1; k < cuts.length; k++) {
    const [z0, z1] = [cuts[k - 1], cuts[k]];
    const { pairs, at } = crossing(rings, z0, z1);
    for (const [left, right] of pairs) {
      const row = (z) => {
        const a = at(left, z),
          b = at(right, z);
        const between = corners
          .filter((p) => p[1] === z && p[0] > a[0] + 0.01 && p[0] < b[0] - 0.01)
          .sort((p, q) => p[0] - q[0]);
        return [a, ...between.map((p) => [p[0], p[2]]), b].map(([x, h]) => [x, h + lift, z]);
      };
      const p = row(z0),
        q = row(z1);
      const tint = color((z0 + z1) / 2, k);
      if (p.length === 2 && q.length === 2) {
        face(out, key, [p[0], p[1], q[1], q[0]], tint, up);
        continue;
      }
      let i = 0,
        j = 0;
      while (i < p.length - 1 || j < q.length - 1) {
        const step = j === q.length - 1 || (i < p.length - 1 && (i + 1) / (p.length - 1) <= (j + 1) / (q.length - 1));
        face(out, key, [p[i], step ? p[i + 1] : q[j + 1], q[j]], tint, up);
        if (step) i++;
        else j++;
      }
    }
  }
}
/** Height of the planted shell at a point, or undefined beside it. */
function deckAt(rings, x, z) {
  const { pairs, at } = crossing(rings, z, z);
  for (const [left, right] of pairs) {
    const a = at(left, z),
      b = at(right, z);
    if (x >= a[0] - 0.01 && x <= b[0] + 0.01) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1);
  }
  return undefined;
}
/** A flat outline as triangles, looking up or down. */
function sheet(out, key, ring, y, color, toward = up) {
  const rest = ring.map(([x, z]) => [x, z]);
  const sign = turn(rest);
  const cross = (a, b, c) => sign * ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  while (rest.length > 2) {
    const i = rest.findIndex((b, n) => {
      const a = rest[(n + rest.length - 1) % rest.length],
        c = rest[(n + 1) % rest.length];
      if (cross(a, b, c) <= 1e-6) return false;
      return !rest.some((p) => p !== a && p !== b && p !== c && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0);
    });
    if (i < 0) break;
    const corners = [rest[(i + rest.length - 1) % rest.length], rest[i], rest[(i + 1) % rest.length]];
    face(out, key, corners.map(([x, z]) => [x, y, z]), color, toward);
    rest.splice(i, 1);
  }
}
/** Upright faces round an outline between two heights. */
function band(out, key, ring, y0, y1, color, inwards = false) {
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [a, b] = ring[(i + 1) % ring.length];
    const n = outside(ring, i);
    face(out, key, [[x, y0, z], [a, y0, b], [a, y1, b], [x, y1, z]], typeof color === 'function' ? color(i) : color, inwards ? n.map((v) => -v) : n);
  }
}
/** Flat ring between two outlines with the same corners. */
function ledge(out, key, a, b, y, color, toward) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    face(out, key, [[a[i][0], y, a[i][1]], [a[j][0], y, a[j][1]], [b[j][0], y, b[j][1]], [b[i][0], y, b[i][1]]], color, toward);
  }
}
/** Below the lowest open terrain along the edge. */
const footing = (x, z) => Math.max(-12.5, -5.6 - 0.017 * x - 0.02 * z);

function shellEdge(out, detail, ring) {
  const plain = (i) => joined.has(ring[i].slice(0, 2).join());
  const bare = (i) => flush.has(ring[i].slice(0, 2).join());
  const wall = inset(ring, (i) => (plain(i) || bare(i) ? 0 : terrace[detail]));
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const n = outside(ring, i),
      back = n.map((v) => -v);
    const [a, b] = [ring[i], ring[j]],
      [c, d] = [wall[i], wall[j]];
    const at = (p, y) => [p[0], y, p[1]];
    if (plain(i) || bare(i))
      // Where terraces begin beside a plain wall, its end shows from the other side too.
      for (const [p, q] of [
        [a, c],
        [b, d],
      ])
        face(out, 'wall', [at(p, footing(...p)), at(q, footing(...q)), at(q, p[2] - rimDown), at(p, p[2] - rimDown)], stone, back);
    if (plain(i)) {
      face(out, 'wall', [at(a, footing(...a)), at(b, footing(...b)), at(b, b[2]), at(a, a[2])], stone, n);
      continue;
    }
    const court = a[0] > -30 && a[0] < 68 && a[1] < 117 && a[1] > -90;
    // White edge beam with its walkway, and the shadowed glass below it.
    face(out, 'wall', [at(a, a[2] - rimDown), at(b, b[2] - rimDown), at(b, b[2] + rimUp), at(a, a[2] + rimUp)], white, n);
    if (detail) {
      face(out, 'wall', [at(a, a[2] + rimUp), at(b, b[2] + rimUp), at(d, b[2] + rimUp), at(c, a[2] + rimUp)], white, up);
      face(out, 'wall', [at(a, a[2] - rimDown), at(b, b[2] - rimDown), at(d, b[2] - rimDown), at(c, a[2] - rimDown)], underside, down);
      if (detail > 1) face(out, 'wall', [at(c, a[2] - 0.9), at(d, b[2] - 0.9), at(d, b[2] + rimUp), at(c, a[2] + rimUp)], white, back);
    }
    const length = Math.hypot(d[0] - c[0], d[1] - c[1]);
    const bays = detail < 2 ? 1 : Math.max(1, Math.round(length / (detail === 3 ? 4.2 : 8.4)));
    const wallAt = (t) => [c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t];
    const top = (t) => a[2] + (b[2] - a[2]) * t - rimDown;
    for (let k = 0; k < bays; k++) {
      const [t, u] = [k / bays, (k + 1) / bays];
      const [p, q] = [wallAt(t), wallAt(u)];
      face(out, 'glass', [at(p, footing(...p)), at(q, footing(...q)), at(q, top(u)), at(p, top(t))], (k * 5 + i * 3) % 4 === 0 ? shopLite : shop, n);
      if (detail > 1 && k && top(t) - footing(...p) > 7 && k % (detail === 3 ? 2 : 1) === 0)
        beam(out, 'wall', [p[0] + n[0] * 0.12, footing(...p), p[1] + n[2] * 0.12], [p[0] + n[0] * 0.12, top(t) + 0.05, p[1] + n[2] * 0.12], 0.3, 0.3, underside);
    }
    if (bare(i)) continue;
    // Terrace slabs: only where the edge beam stands well above them, and clear of the ground.
    for (let y = -7; y < 31; y += storey) {
      if (detail === 0 && (court || Math.round(y / storey) % 3 !== 1)) continue;
      const ha = a[2] - rimDown - 1.1 - y,
        hb = b[2] - rimDown - 1.1 - y;
      const ground = Math.max(footing(...a), footing(...b)) + 3.4;
      if ((ha <= 0 && hb <= 0) || y < ground) continue;
      const cut = ha / (ha - hb);
      const from = ha < 0 ? cut : 0,
        to = hb < 0 ? cut : 1;
      const edge = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const [p, q, r, s] = [edge(from), edge(to), wallAt(to), wallAt(from)];
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 4) continue;
      const tint = court || y < 8 ? ivory : gold;
      face(out, 'wall', [at(p, y - 0.55), at(q, y - 0.55), at(q, y), at(p, y)], tint, n);
      if (detail > 1) {
        face(out, 'wall', [at(p, y), at(q, y), at(r, y), at(s, y)], stone, up);
        face(out, 'wall', [at(p, y - 0.55), at(q, y - 0.55), at(r, y - 0.55), at(s, y - 0.55)], underside, down);
        // Ends of a slab that stops under the falling beam.
        const along = [b[0] - a[0], 0, b[1] - a[1]];
        if (from) face(out, 'wall', [at(p, y - 0.55), at(s, y - 0.55), at(s, y), at(p, y)], tint, along.map((v) => -v));
        if (to < 1) face(out, 'wall', [at(q, y - 0.55), at(r, y - 0.55), at(r, y), at(q, y)], tint, along);
      }
      if (detail === 3) {
        const o = (m) => [m[0] - n[0] * 0.12, m[1] - n[2] * 0.12];
        face(out, 'pavilion', [at(o(p), y), at(o(q), y), at(o(q), y + 1.05), at(o(p), y + 1.05)], pavilionGlass, n);
      }
    }
  }
}
function planting(out, detail, rings) {
  const lines = [];
  if (detail > 1) for (let z = -138; z < 196; z += z < -56 ? 3.1 : 6.4) lines.push(z, z + (z < -56 ? 0.7 : 1.1));
  if (detail === 1) for (let z = -130; z < 190; z += 26) lines.push(z);
  ruled(out, 'planted', rings, {
    lines,
    color: (z, k) => (detail > 1 && z < -56 && lines.some((m, n) => n % 2 === 0 && z > m && z < m + 0.7) ? stone : lawns[k % 3]),
  });
  if (!detail) return;
  // Floor and walls of the sunken garden.
  const [, hole] = rings;
  const floor = hole.map(([x, z, h, ...rest]) => [x, z, h - gardenDepth, ...rest]);
  ruled(out, 'planted', [floor], { color: (_z, k) => lawns[(k + 1) % 3] });
  for (let i = 0; i < hole.length; i++) {
    const [x, z, h] = hole[i],
      [a, b, g] = hole[(i + 1) % hole.length];
    face(out, 'wall', [[x, h - gardenDepth, z], [a, g - gardenDepth, b], [a, g, b], [x, h, z]], ivory, outside(hole, i).map((v) => -v));
  }
  if (detail < 2) return;
  // Stepped top of the beam that climbs between the western towers.
  const [p, q] = [
    [-65.6, -5.7, 18.8],
    [-68.7, 56.5, 32.9],
  ];
  const middle = [
    [-66, 10.1, 22],
    [-66.6, 35.9, 28.2],
  ];
  const route = [p, ...middle, q];
  for (let i = 1; i < route.length; i++) {
    const [a, b] = [route[i - 1], route[i]];
    const n = Math.round(Math.abs(b[1] - a[1]) / 2.9);
    const m = (t) => a.map((v, k) => v + (b[k] - v) * t);
    for (let k = 0; k < n; k++) {
      const [c, d] = [m(k / n), m((k + 1) / n)];
      const y0 = c[2] + rimUp,
        y1 = d[2] + rimUp;
      const x0 = c[0] + 0.02,
        x1 = d[0] + 0.02;
      const w = 1.5;
      face(out, 'wall', [[x0, y0, c[1]], [x1, y1, d[1]], [x0, y1, c[1]]], white, [-1, 0, 0]);
      face(out, 'wall', [[x0 + w, y0, c[1]], [x1 + w, y1, d[1]], [x0 + w, y1, c[1]]], white, [1, 0, 0]);
      face(out, 'wall', [[x0, y1, c[1]], [x1, y1, d[1]], [x1 + w, y1, d[1]], [x0 + w, y1, c[1]]], white, up);
      face(out, 'wall', [[x0, y0, c[1]], [x0 + w, y0, c[1]], [x0 + w, y1, c[1]], [x0, y1, c[1]]], white, [0, 0, -1]);
    }
  }
  // Clipped shrubs behind that beam and on the finger that falls to the square.
  const bushes = [];
  for (let k = 0; k < (detail === 3 ? 26 : 13); k++) {
    const t = k / (detail === 3 ? 25 : 12);
    bushes.push([-60.6 - (k % 3) * 1.1, 10 + t * 45, 1.5 + ((k * 7) % 5) * 0.16]);
  }
  for (let k = 0; k < (detail === 3 ? 14 : 7); k++) {
    const t = k / (detail === 3 ? 13 : 6);
    bushes.push([-60 + t * 32 + ((k * 5) % 7) * 1.6, -118 + t * 48, 0.75 + ((k * 3) % 4) * 0.15]);
  }
  bushes.forEach(([x, z, r], k) => {
    const y = deckAt(rings, x, z);
    if (y === undefined) return;
    const sides = 6;
    const ringAt = (h, s) => Array.from({ length: sides }, (_, i) => [x + r * s * Math.cos((i / sides) * 2 * Math.PI + k), y + h, z + r * s * Math.sin((i / sides) * 2 * Math.PI + k)]);
    const rows = [ringAt(-0.3, 0.72), ringAt(r * 0.85, 1), ringAt(r * 1.65, 0.6)];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const away = [Math.cos(((i + 0.5) / sides) * 2 * Math.PI + k), 0, Math.sin(((i + 0.5) / sides) * 2 * Math.PI + k)];
      for (let m = 1; m < 3; m++) face(out, 'planted', [rows[m - 1][i], rows[m - 1][j], rows[m][j], rows[m][i]], shrub[(k + m) % 3], away);
      face(out, 'planted', [rows[2][i], rows[2][j], [x, y + r * 1.95, z]], shrub[(k + 1) % 3], up);
    }
  });
}

function artsCentre(out, detail) {
  const at = ([x, z], lift = 0) => [x, artsY(x, z) + lift, z];
  const deep = 1.4;
  // Plate with a white border, and the planted rows raised inside it.
  face(out, 'wall', artsRoof.map((p) => at(p)), white, up);
  face(out, 'wall', artsRoof.map((p) => at(p, -deep)), underside, down);
  for (let i = 0; i < 4; i++) {
    const [p, q] = [artsRoof[i], artsRoof[(i + 1) % 4]];
    face(out, 'wall', [at(p, -deep), at(q, -deep), at(q), at(p)], white, outside(artsRoof, i));
  }
  const [b, a, d, c] = inset(artsRoof, 2.1);
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const rows = [1, 6, 22, 44][detail];
  const soil = 0.3;
  for (let k = 0; k < rows; k++) {
    const [t, u] = [k / rows, (k + 1) / rows];
    const strip = [mix(b, a, t), mix(b, a, u), mix(c, d, u), mix(c, d, t)];
    face(out, 'planted', strip.map((p) => at(p, soil)), beds[k % 2], up);
  }
  [b, a, d, c].forEach((p, i, ring) => {
    const q = ring[(i + 1) % 4];
    face(out, 'planted', [at(p, -0.05), at(q, -0.05), at(q, soil), at(p, soil)], beds[0], outside(ring, i));
  });
  // Walls: glass along the road under the high half, a deep dark arrival under the low edge.
  const walls = inset(artsRoof, (i) => [3.2, 0.4, 0.4, 13][i]);
  const foot = -7.5;
  for (let i = 0; i < 4; i++) {
    const [p, q] = [walls[i], walls[(i + 1) % 4]];
    const n = outside(walls, i);
    const bays = i === 0 ? [2, 8, 12, 24][detail] : detail > 1 && i === 3 ? 6 : 1;
    for (let k = 0; k < bays; k++) {
      const [s, e] = [mix(p, q, k / bays), mix(p, q, (k + 1) / bays)];
      const [key, tint] = i === 0 && (k + 0.5) / bays > 0.33 ? ['glass', artsGlass[(k * 2) % 3]] : i === 3 || i === 0 ? ['glass', lobby] : ['wall', stone];
      face(out, key, [[s[0], foot, s[1]], [e[0], foot, e[1]], at(e, -deep), at(s, -deep)], tint, n);
      if (detail > 1 && i === 0 && k) beam(out, 'wall', [s[0] + n[0] * 0.08, foot, s[1] + n[2] * 0.08], at([s[0] + n[0] * 0.08, s[1] + n[2] * 0.08], -deep), 0.16, 0.16, metal);
    }
    if (detail === 3 && i === 0)
      for (let y = 1; y < 25; y += 3.2) {
        const t = Math.max(0.334, (y + 4 - artsY(...p)) / (artsY(...q) - artsY(...p)));
        const s = mix(p, q, t);
        if (t < 0.97) beam(out, 'wall', [s[0] + n[0] * 0.08, y, s[1] + n[2] * 0.08], [q[0] + n[0] * 0.08, y, q[1] + n[2] * 0.08], 0.12, 0.12, metal);
      }
  }
  if (!detail) return;
  const [cb, , , cc] = inset(artsRoof, (i) => [5, 3, 5, 5][i]);
  for (const t of [0, 0.36, 0.68, 1]) {
    const p = mix(cb, cc, t);
    beam(out, 'wall', [p[0], foot + 2, p[1]], at(p, -deep), 1.3, 1.3, ivory);
  }
}
function tower(out, detail, outline, spec, rings) {
  const ring = detail > 1 ? outline : outline.filter((_p, i) => i % 2 === 0);
  const glass = inset(ring, [0.5, 0.7, 1.8, 1.8][detail]);
  const thick = [1.25, 0.8, 0.6, 0.6][detail];
  const count = detail ? spec.slabs : 6;
  const heights = Array.from({ length: count }, (_, i) => spec.low + ((spec.roof - spec.low) * i) / (count - 1));
  const tone = (i, floor = 0) => glazing[(i * 5 + floor * 3 + ((i * floor) % 3)) % 4];
  // Glass behind the balconies: whole-height bays, or one bay per storey close by.
  for (let i = 0; i < glass.length; i++) {
    const [p, q] = [glass[i], glass[(i + 1) % glass.length]];
    const n = outside(glass, i);
    const bays = detail < 2 ? 1 : Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3.6));
    const m = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let k = 0; k < bays; k++) {
      const [s, e] = [m(k / bays), m((k + 1) / bays)];
      const pane = (y0, y1, tint) => face(out, 'glass', [[s[0], y0, s[1]], [e[0], y0, e[1]], [e[0], y1, e[1]], [s[0], y1, s[1]]], tint, n);
      if (detail === 3) for (let f = 1; f < count; f++) pane(heights[f - 1], heights[f] - thick, tone(i + k * 3, f));
      else pane(spec.low, spec.roof - thick, tone(i + k * 3));
    }
  }
  heights.forEach((y, floor) => {
    const last = floor === count - 1;
    band(out, 'wall', ring, y - thick, y, white);
    if (detail > 1 || last) ledge(out, 'wall', ring, glass, y - thick, underside, down);
    if (!floor || (detail > 1 && !last)) ledge(out, 'wall', ring, glass, y, stone, up);
    if (detail === 3 && !last) band(out, 'pavilion', inset(ring, 0.14), y, y + 1.05, pavilionGlass);
  });
  sheet(out, 'wall', detail > 1 ? glass : ring, spec.low - thick, underside, down);
  // Roof with the round crown of the hotel, or a plant box.
  sheet(out, 'tile', ring, spec.roof, grayRoof);
  if (spec.crown) {
    const { x, z, radius, height } = spec.crown;
    const sides = [8, 12, 24, 40][detail];
    const circle = (r) => Array.from({ length: sides }, (_, i) => [x + r * Math.cos((i / sides) * 2 * Math.PI), z + r * Math.sin((i / sides) * 2 * Math.PI)]);
    band(out, 'wall', circle(radius), spec.roof - 0.1, spec.roof + height, metal);
    if (detail > 1) {
      ledge(out, 'wall', circle(radius), circle(radius - 1.2), spec.roof + height, metal, up);
      band(out, 'wall', circle(radius - 1.2), spec.roof + height - 0.9, spec.roof + height, metal, true);
      sheet(out, 'tile', circle(radius - 1.2), spec.roof + height - 0.9, grayRoof);
    } else sheet(out, 'tile', circle(radius), spec.roof + height, grayRoof);
  }
  const [x, z] = [0, 1].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / ring.length);
  const [e, f] = spec.turned ?? [1, 0];
  const block = (long, wide) =>
    [
      [-long, -wide],
      [long, -wide],
      [long, wide],
      [-long, wide],
    ].map(([u, v]) => [x + u * e - v * f, z + u * f + v * e]);
  if (spec.box) {
    band(out, 'wall', block(10.5, 6.5), spec.roof - 0.1, spec.roof + spec.box, white);
    sheet(out, 'tile', block(10.5, 6.5), spec.roof + spec.box, grayRoof);
  }
  // Set-back lobby and columns between the shell and the lowest slab.
  band(out, 'glass', block(11, 9), spec.low - 24, spec.low - thick, lobby);
  if (!detail) return;
  const line = inset(ring, 3);
  for (let i = 0; i < line.length; i++) {
    const [p, q] = [line[i], line[(i + 1) % line.length]];
    const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / (detail === 1 ? 20 : 8.5)));
    for (let k = 0; k < n; k++) {
      const [x, z] = [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n];
      const y = deckAt(rings, x, z);
      if (y === undefined || spec.low - y < 1) continue;
      const sides = detail === 1 ? 3 : detail === 2 ? 6 : 10;
      band(out, 'wall', Array.from({ length: sides }, (_, s) => [x + 0.6 * Math.cos((s / sides) * 2 * Math.PI), z + 0.6 * Math.sin((s / sides) * 2 * Math.PI)]), y - 1, spec.low - thick, ivory);
    }
  }
}

// Paved open court: the notch of the mapped outline, closed across its northern mouth.
const courtHeight = (x, z) => Math.max(-2.4, Math.min(2.8, 0.39 - 0.0174 * x - 0.0128 * z - 0.008 * Math.max(0, z - 44)));
function court(out, detail, rings) {
  const [edge] = rings;
  const first = edge.findIndex((p) => p[0] === -23.1),
    last = edge.findIndex((p) => p[0] === -3.7);
  const ring = edge.slice(first, last + 1).map(([x, z]) => [x, z, courtHeight(x, z)]);
  ruled(out, 'wall', [ring], { color: () => ivory });
  if (!detail) return;
  // Glass pavilion and shallow pool on the mapped shop node 5832837190.
  const [x, z] = [19.5, 72.8];
  const square = (w, d) => [
    [x - w, z - d],
    [x + w, z - d],
    [x + w, z + d],
    [x - w, z + d],
  ];
  // The paving falls towards the northeast: the pool lies level with its highest corner.
  const y = Math.max(...square(9, 8).map(([a, b]) => deckAt([ring], a, b)));
  sheet(out, 'wall', square(8.8, 7.84), y + 0.11, poolStone);
  sheet(out, 'water', square(8.26, 7.3), y + 0.15, pool);
  band(out, detail > 1 ? 'pavilion' : 'glass', square(5, 5), y + 0.17, y + 3.16, pavilionGlass);
  band(out, 'wall', square(5.12, 5.12), y + 3.16, y + 3.38, white);
  sheet(out, 'wall', square(5.12, 5.12), y + 3.38, white);
  if (detail > 1) sheet(out, 'wall', square(5.12, 5.12), y + 3.16, underside, down);
}
function hotelCanopy(out, detail) {
  const ring = [
    [141.05, 87.1],
    [142.6, 104.8],
    [148.2, 104.5],
    [146.8, 86.8],
  ];
  band(out, 'wall', ring, -0.44, 0.06, white);
  sheet(out, 'tile', ring, 0.06, grayRoof);
  sheet(out, 'wall', ring, -0.44, underside, down);
  if (detail > 1) for (const [x, z] of [[147.4, 103.9], [146.2, 87.4]]) beam(out, 'wall', [x, -10.5, z], [x, -0.44, z], 0.37, 0.37, underside);
}

function build(out, detail) {
  const rings = level(
    (detail ? [shell, garden] : [shell]).map((ring) => ring.filter((p) => p[3] <= detail)),
  );
  planting(out, detail, rings);
  shellEdge(out, detail, rings[0]);
  court(out, detail, rings);
  artsCentre(out, detail);
  if (detail) hotelCanopy(out, detail);
  towerRings.forEach((ring, i) => tower(out, detail, ring, towers[i], rings));
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
