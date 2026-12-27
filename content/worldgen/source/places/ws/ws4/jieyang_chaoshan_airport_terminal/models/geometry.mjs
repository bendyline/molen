/**
 * Exterior of the joined 2011 and 2022 passenger terminal. The plan comes from the mapped outlines;
 * the wave of the front eave, its deep soffit and the leaning glass wall come from two openly
 * licensed photographs of the front, whose cameras were fitted to the mapped roof edge.
 */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  cleanRing,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { courtOutline, eaveWave, terminalOutline } from './terminal-plan.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.12, roughness: 0.62 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.12, roughness: 0.56 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Green-gray terminal curtain wall',
    metallic: 0.13,
    roughness: 0.27,
  },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.83 },
  asphalt: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Terminal drop-off carriageway',
    roughness: 0.94,
  },
};

const roofMetal = rgb('c9cccb');
const noseMetal = rgb('d3d6d5');
const fasciaMetal = rgb('b8bdbb');
const soffitSlats = rgb('cbc7ba');
const palePanel = rgb('d6d7d4');
const plinth = rgb('b9bbb5');
const paver = rgb('aeb2ab');
const roadway = rgb('575d5e');
const marking = rgb('c5c6bd');
const glazing = rgb('41605f');
const mullion = rgb('6f7d7d');
const doors = rgb('2f4648');
const concrete = rgb('a3a49f');
export const terminalDatum = 4.35;

const mix = (a, b, t) => a + (b - a) * t;
const lerp = (a, b, t) => a.map((value, axis) => mix(value, b[axis], t));
const clamp = (t) => Math.min(1, Math.max(0, t));
const smooth = (t) => t * t * (3 - 2 * t);
const tint = (value, factor) => value.map((c) => c * factor);
const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [nx, nz] = ring[(i + 1) % ring.length];
    return sum + x * nz - nx * z;
  }, 0) / 2;

// Sampled center of the mapped landside service road. The passenger pavement
// meets its building-side edge alongside the existing elevated drop-off.
export const curb = [
  [-137, 88.66, 9.99],
  [-120, 84.74, 10.26],
  [-100, 81.1, 10.24],
  [-80, 77.57, 9.99],
  [-60, 75.46, 10.02],
  [-42, 73.81, 10.25],
  [-23, 72.07, 10.88],
  [-3, 72.75, 11.89],
  [17, 73.42, 12.6],
  [37, 74.27, 12.38],
  [57, 76.33, 11.37],
  [77, 78.38, 10.15],
  [97, 80.87, 9.58],
  [117, 85.19, 9.81],
  [129, 87.79, 9.98],
];

const [waveEast, waveWest] = [eaveWave[0][0], eaveWave.at(-1)[0]];
/** Plan and height of the front eave between its mapped crests and dips. */
function eaveAt(x) {
  const at = Math.min(waveEast, Math.max(waveWest, x));
  let i = 1;
  while (i < eaveWave.length - 1 && eaveWave[i][0] > at) i++;
  const [a, b] = [eaveWave[i - 1], eaveWave[i]];
  const t = smooth((a[0] - at) / (a[0] - b[0]));
  return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

const glassTop = 14.2; // where the soffit meets the glass
const glassLean = 3.2; // the glass leans out by this much
// foot of the leaning glass wall, about 22 m behind the eave
const glassLine = [
  [-141, 64.5],
  [-104, 60.5],
  [-63, 54.5],
  [-20, 51],
  [20, 50.8],
  [63, 54],
  [105, 59],
  [129.2, 62.5],
];
function glassFoot(x) {
  let i = 1;
  while (i < glassLine.length - 1 && glassLine[i][0] < x) i++;
  const [a, b] = [glassLine[i - 1], glassLine[i]];
  return mix(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0])));
}
// ends of the glass at its foot and at its head: it stays in the plane of the flank walls
const glassEnds = [
  [-141, -140.05],
  [129.2, 128.45],
];

function roofHeight(x, z) {
  const spine = 18.3 + 5.6 * Math.exp(-(((z + 10) / 101) ** 2));
  if (z < 22) return Math.min(23.9, spine);
  const [front, height] = eaveAt(x);
  return Math.min(23.9, mix(spine, height, smooth(clamp((z - 22) / (front - 22)))));
}

function deckHeight(x) {
  const at = Math.min(129, Math.max(-137, x));
  let i = 1;
  while (i < curb.length - 1 && curb[i][0] < at) i++;
  const [a, b] = [curb[i - 1], curb[i]];
  return mix(a[2], b[2], (at - a[0]) / (b[0] - a[0])) - terminalDatum + 0.17;
}

function triangle(out, slot, points, toward, color) {
  const [a, b, c] = points;
  const [ab, ac] = [b, c].map((p) => p.map((v, axis) => v - a[axis]));
  const size = Math.hypot(
    ab[1] * ac[2] - ab[2] * ac[1],
    ab[2] * ac[0] - ab[0] * ac[2],
    ab[0] * ac[1] - ab[1] * ac[0],
  );
  if (size < 1e-3) return;
  const normal = normalFor(a, b, c);
  const front = normal.reduce((sum, v, axis) => sum + v * toward[axis], 0) >= 0;
  out.addTriangle(
    slot,
    'palette:#ffffff',
    front ? [a, b, c] : [a, c, b],
    front ? normal : normal.map((v) => -v),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

/** Four points around a face; split into two triangles, so it may be warped. */
function panel(out, slot, [a, b, c, d], toward, color) {
  triangle(out, slot, [a, b, c], toward, color);
  triangle(out, slot, [a, c, d], toward, color);
}

/** Drops outline points that lie closer than `limit` to the line between their neighbors. */
function simplify(points, limit) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)];
  const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let [worst, at] = [limit, 0];
  for (let i = 1; i < points.length - 1; i++) {
    const [x, z] = points[i];
    const off = Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / size;
    if (off > worst) [worst, at] = [off, i];
  }
  if (!at) return [a, b];
  return [
    ...simplify(points.slice(0, at + 1), limit).slice(0, -1),
    ...simplify(points.slice(at), limit),
  ];
}

const levels = [
  { limit: 6, step: 12, row: 34, nose: 0, soffit: 1, bay: 60 },
  { limit: 2, step: 8, rows: 40, nose: 1, soffit: 2, bay: 22 },
  { limit: 0.3, step: 4.4, rows: 18, nose: 2, soffit: 3, bay: 7 },
  { limit: 0.15, step: 3.3, rows: 11, nose: 3, soffit: 5, bay: 3.6 },
];

/** Eave points around the terminal, with what the wall below each of them does. */
function terminalRing({ limit, step }) {
  const ring = cleanRing(terminalOutline);
  // the front runs from the east corner to the west corner of the outline
  const east = ring.findIndex(([x, z]) => x > 120 && x < 130 && z > 80);
  const west = ring.findIndex(([x, z]) => x < -130 && z > 80);
  const [first, second] = [
    ring.findIndex(([x, z]) => x > 140 && x < 150 && z > 5 && z < 20),
    ring.findIndex(([x, z]) => x < -160 && x > -165 && z > 0),
  ];
  const back = simplify([...ring.slice(second), ...ring.slice(0, first + 1)], limit);
  const [eastFoot, westFoot] = [ring[first], ring[second]];
  const [eastTop, westTop] = [ring[east], ring[west]];
  const flank = (from, to) =>
    (step > 7 ? [0.45] : [0.2, 0.4, 0.55, 0.68, 0.78, 0.86, 0.94]).map((t) => ({
      at: lerp(from, to, t),
      side: 'flank',
    }));
  const count = Math.round((waveEast - waveWest) / step);
  const front = Array.from({ length: count + 1 }, (_, i) => {
    const x = mix(waveEast, waveWest, i / count);
    return { at: [x, eaveAt(x)[0]], side: 'front' };
  });
  return [
    ...back.map((at) => ({ at, side: 'back' })),
    ...flank(eastFoot, eastTop),
    ...front,
    ...flank(westFoot, westTop).reverse(),
  ];
}

/** Adds the outward direction and the wall line to every eave point. */
function withWalls(ring) {
  const turn = area(ring.map(({ at }) => at)) > 0 ? 1 : -1;
  const directed = ring.map((point, i) => {
    const before = ring[(i + ring.length - 1) % ring.length].at;
    const after = ring[(i + 1) % ring.length].at;
    const [a, b] = [
      [before, point.at],
      [point.at, after],
    ].map(([p, q]) => {
      const size = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [(turn * (q[1] - p[1])) / size, (-turn * (q[0] - p[0])) / size];
    });
    const miter = Math.max(0.65, 1 + a[0] * b[0] + a[1] * b[1]);
    return { ...point, normal: [(a[0] + b[0]) / miter, (a[1] + b[1]) / miter] };
  });
  return directed.map((point) => {
    const [x, z] = point.at;
    const inset = (depth) => [x - point.normal[0] * depth, z - point.normal[1] * depth];
    const eave = roofHeight(x, z);
    if (point.side === 'court' || point.side === 'back')
      return { ...point, foot: inset(1.23), head: [...inset(1.23), eave - 1.15] };
    const share = (x - waveWest) / (waveEast - waveWest);
    const [footX, headX] = [0, 1].map((k) => mix(glassEnds[0][k], glassEnds[1][k], share));
    if (point.side === 'front') {
      const foot = [footX, glassFoot(footX)];
      return { ...point, foot, head: [headX, foot[1] + glassLean, glassTop] };
    }
    // the flank walls end at the corner of the glass
    const corner = glassEnds[x > 0 ? 1 : 0];
    const plan = inset(2.6);
    const low = glassFoot(corner[0]);
    const foot = plan[1] > low ? [corner[0], low] : plan;
    const top = plan[1] > low + glassLean ? [corner[1], low + glassLean] : plan;
    const rise = smooth(clamp((low + glassLean - plan[1]) / 30));
    return { ...point, foot, head: [...top, mix(glassTop, eave - 4.2, rise)] };
  });
}

/** Splits the ring where the strips of the roof begin, so roof and eave share every point. */
function split(ring, cuts) {
  return ring.flatMap((point, i) => {
    const after = ring[(i + 1) % ring.length];
    const [from, to] = [point.at[0], after.at[0]];
    const inside = cuts.filter((x) => x > Math.min(from, to) && x < Math.max(from, to));
    if (from > to) inside.reverse();
    return [
      { ...point, next: after.side },
      ...inside.map((x) => {
        const t = (x - from) / (to - from);
        return {
          at: [x, mix(point.at[1], after.at[1], t)],
          normal: lerp(point.normal, after.normal, t),
          foot: lerp(point.foot, after.foot, t),
          head: lerp(point.head, after.head, t),
          side: point.side === after.side ? point.side : 'joint',
          next: after.side,
        };
      }),
    ];
  });
}

/** The roof in strips from cut to cut; both strips at a cut pass through every edge point on it. */
function roof(out, rings, cuts, { rows, row }) {
  const corners = new Map(cuts.map((x) => [x, []]));
  for (const { at } of rings.flat()) corners.get(at[0])?.push(at[1]);
  const edges = rings.flatMap((ring) =>
    ring.map(({ at }, i) => [at, ring[(i + 1) % ring.length].at]),
  );
  for (let i = 1; i < cuts.length; i++) {
    const [left, right] = [cuts[i - 1], cuts[i]];
    const middle = (left + right) / 2;
    const crossings = edges
      .filter(([a, b]) => middle > Math.min(a[0], b[0]) && middle < Math.max(a[0], b[0]))
      .map(([a, b]) => (a[0] < b[0] ? [a[1], b[1]] : [b[1], a[1]]))
      .sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    for (let k = 0; k + 1 < crossings.length; k += 2) {
      const side = (x, which) => {
        const [low, high] = [crossings[k][which], crossings[k + 1][which]];
        const fixed = corners.get(x).filter((z) => z > low + 0.05 && z < high - 0.05);
        const points = [low, ...fixed, high];
        if (rows)
          for (let z = Math.ceil(low / rows) * rows; z < high; z += rows)
            if (points.every((other) => Math.abs(other - z) > 0.05)) points.push(z);
        // far away one row keeps the wave to the front half of the roof
        if (row > low + 2 && row < high - 2 && !fixed.some((z) => Math.abs(z - row) < 2))
          points.push(row);
        points.sort((p, q) => p - q);
        return points.map((z) => [x, roofHeight(x, z), z]);
      };
      const [a, b] = [side(left, 0), side(right, 1)];
      let [m, n] = [0, 0];
      while (m < a.length - 1 || n < b.length - 1) {
        const stepLeft =
          n === b.length - 1 ||
          (m < a.length - 1 && a[m + 1][2] - b[n][2] <= b[n + 1][2] - a[m][2]);
        const tone = tint(roofMetal, 0.97 + ((i + Math.max(m, n)) % 4) * 0.012);
        triangle(out, 'roof', [a[m], b[n], stepLeft ? a[m + 1] : b[n + 1]], [0, 1, 0], tone);
        if (stepLeft) m++;
        else n++;
      }
    }
  }
}

/** Rounded nose, dark fascia and soffit below one eave point, from the roof edge to the wall. */
function eaveProfile({ at: [x, z], normal, head, side }, { nose, soffit }) {
  const top = roofHeight(x, z);
  const wide = side === 'front' || side === 'flank' || side === 'joint';
  const out = (distance, y) => [x + normal[0] * distance, y, z + normal[1] * distance];
  const points = [[out(0, top), 'metal', noseMetal]];
  const size = wide ? 0.55 : 0.3;
  if (nose > 1) points.push([out(size * 0.8, top - size * 0.45), 'metal', noseMetal]);
  if (nose > 0) points.push([out(size, top - size), 'metal', noseMetal]);
  if (nose > 2) points.push([out(size * 0.7, top - size * 1.7), 'metal', noseMetal]);
  const wall = [head[0], head[2], head[1]];
  if (!nose && side === 'back') return [...points, [wall, 'metal', fasciaMetal]];
  const band = lerp(points.at(-1)[0], wall, side === 'front' ? 0.1 : 0.35);
  if (side === 'front') band[1] = top - 2.9;
  points.push([band, 'metal', fasciaMetal]);
  for (let k = 1; k <= soffit; k++) {
    const t = k / soffit;
    const plan = lerp(band, wall, t);
    // the soffit falls quickly behind the edge and then runs out flat to the glass
    if (side === 'front') plan[1] = mix(band[1], wall[1], 1 - (1 - t) ** 1.7);
    points.push([
      plan,
      side === 'front' ? 'wall' : 'metal',
      side === 'front' ? soffitSlats : fasciaMetal,
    ]);
  }
  return points;
}

function eaves(out, ring, level) {
  const pick = (profile, k) => profile[Math.min(k, profile.length - 1)][0];
  const profiles = ring.map((point) => eaveProfile(point, level));
  ring.forEach((point, i) => {
    const j = (i + 1) % ring.length;
    const [a, b] = [profiles[i], profiles[j]];
    const { normal } = point;
    for (let k = 1; k < Math.max(a.length, b.length); k++) {
      const [, slot, color] =
        (point.side === 'front' && point.next !== 'front') || !a[k] ? b[k] : a[k];
      const down = k <= level.nose ? 0.1 : 0.9;
      const toward = [normal[0] * (1 - down), -down, normal[1] * (1 - down)];
      const tone = k > level.nose + 1 ? 0.97 + ((i * 3 + k) % 4) * 0.02 : 1;
      panel(
        out,
        slot,
        [pick(a, k - 1), pick(b, k - 1), pick(b, k), pick(a, k)],
        toward,
        tint(color, tone),
      );
    }
  });
}

// Continue walls and deck supports past the 3 m low point on the regional terrain grid.
const base = -3.5;
function walls(out, ring, level, detail) {
  const at = ({ foot, head }, y, lift = 0) => {
    // the wall stands upright up to the deck and leans from there to its head
    const start = 6;
    const t = clamp((y - start) / (head[2] - start));
    return [mix(foot[0], head[0], t) + lift[0], y, mix(foot[1], head[1], t) + lift[1]];
  };
  ring.forEach((point, i) => {
    const after = ring[(i + 1) % ring.length];
    const width = Math.hypot(after.foot[0] - point.foot[0], after.foot[1] - point.foot[1]);
    if (width < 0.02) {
      // both feet are the corner of the glass: only the sliver above it is left
      triangle(
        out,
        'wall',
        [at(point, 6, [0, 0]), at(point, point.head[2], [0, 0]), at(after, after.head[2], [0, 0])],
        [point.normal[0], 0, point.normal[1]],
        palePanel,
      );
      return;
    }
    const front = point.side === 'front' && after.side === 'front';
    const flank = !front && [point, after].some(({ side }) => side === 'flank' || side === 'front');
    const wing = !front && !flank;
    const across = [after.foot[0] - point.foot[0], after.foot[1] - point.foot[1]].map(
      (v) => v / width,
    );
    let normal = [across[1], -across[0]];
    if (normal[0] * point.normal[0] + normal[1] * point.normal[1] < 0)
      normal = normal.map((v) => -v);
    const toward = [normal[0], 0, normal[1]];
    const count = Math.max(1, Math.round(width / level.bay));
    const cell = (slot, from, to, low, high, color, lift = 0) => {
      const [p, q] = [from, to].map((t) => ({
        foot: lerp(point.foot, after.foot, t),
        head: lerp(point.head, after.head, t),
      }));
      const shift = normal.map((v) => v * lift);
      const [lowP, lowQ, highP, highQ] = [
        low === 'head' ? p.head[2] : low,
        low === 'head' ? q.head[2] : low,
        high === 'head' ? p.head[2] : high,
        high === 'head' ? q.head[2] : high,
      ];
      panel(
        out,
        slot,
        [at(p, lowP, shift), at(q, lowQ, shift), at(q, highQ, shift), at(p, highP, shift)],
        toward,
        color,
      );
    };
    if (!detail) {
      cell(flank ? 'wall' : 'glass', 0, 1, base, 6, flank ? palePanel : glazing);
      cell(flank ? 'wall' : 'glass', 0, 1, 6, 'head', flank ? palePanel : glazing);
      return;
    }
    cell('wall', 0, 1, base, 0.9, plinth);
    if (flank) {
      const middle = (point.foot[1] + after.foot[1]) / 2;
      const windows = middle < 46 && detail > 1;
      cell('wall', 0, 1, 0.9, 6, palePanel);
      if (windows) {
        cell('wall', 0, 1, 6, 6.9, palePanel);
        cell('glass', 0, 1, 6.9, 10, tint(glazing, 1.1));
        cell('wall', 0, 1, 10, 'head', palePanel);
      } else cell('wall', 0, 1, 6, 'head', palePanel);
      return;
    }
    const rows = front
      ? detail > 1
        ? [0.9, 3.4, 6, 8, 10, 12, 'head']
        : [0.9, 6, 'head']
      : detail > 1
        ? [0.9, 4.4, 8.2, 'head']
        : [0.9, 'head'];
    for (let j = 0; j < count; j++)
      for (let row = 1; row < rows.length; row++) {
        const tone = 0.86 + ((i * 5 + j * 3 + row * 7) % 5) * 0.075;
        cell('glass', j / count, (j + 1) / count, rows[row - 1], rows[row], tint(glazing, tone));
      }
    if (detail < 2 || (wing && detail < 3)) return;
    const lift = 0.09;
    const half = 0.07 / width;
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count;
      cell('metal', t - half, t + half, 0.9, 6, mullion, lift);
      cell('metal', t - half, t + half, 6, 'head', mullion, lift);
    }
    for (const y of wing ? [4.4, 8.2] : [6, 8, 10, 12])
      cell('metal', 0, 1, y - 0.07, y + 0.07, mullion, lift);
  });
}

function departureWalk(out, detail) {
  const stops = detail ? curb : curb.filter((_, i) => i % 2 === 0 || i === curb.length - 1);
  for (let i = 1; i < stops.length; i++) {
    const [a, az, ay] = stops[i - 1];
    const [b, bz, by] = stops[i];
    const u = ay - terminalDatum + 0.17;
    const v = by - terminalDatum + 0.17;
    const [outerA, outerB] = [az - 3.75, bz - 3.75];
    const [lowA, lowB] = [u - 0.17, v - 0.17];
    const up = [0, 1, 0];
    const walk = [
      [a, u, glassFoot(a) - 0.2],
      [b, v, glassFoot(b) - 0.2],
      [b, v, outerB],
      [a, u, outerA],
    ];
    panel(out, 'deck', walk, up, paver);
    // the deck is a slab: its underside covers the arrivals road
    panel(
      out,
      'deck',
      [
        [a, u - 0.9, glassFoot(a) - 0.2],
        [b, v - 0.9, glassFoot(b) - 0.2],
        [b, v - 0.9, bz + 3.75],
        [a, u - 0.9, az + 3.75],
      ],
      [0, -1, 0],
      concrete,
    );
    panel(
      out,
      'asphalt',
      [
        [a, lowA, outerA],
        [b, lowB, outerB],
        [b, lowB, bz + 3.75],
        [a, lowA, az + 3.75],
      ],
      up,
      roadway,
    );
    const riser = (z, w, low, high) =>
      panel(
        out,
        'deck',
        [
          [a, low, z],
          [b, low - u + v, w],
          [b, high - u + v, w],
          [a, high, z],
        ],
        [0, 0, 1],
        concrete,
      );
    riser(az + 3.75, bz + 3.75, u - 0.9, u - 0.17);
    riser(outerA, outerB, u - 0.17, u);
    if (!detail) continue;
    const strip = (t, side) => [
      mix(a, b, t),
      mix(lowA, lowB, t) + 0.019,
      mix(az, bz, t) + side * 0.075,
    ];
    for (const [from, to] of [
      [0.08, 0.35],
      [0.6, 0.87],
    ])
      panel(
        out,
        'asphalt',
        [strip(from, -1), strip(to, -1), strip(to, 1), strip(from, 1)],
        up,
        marking,
      );
    if (detail < 2) continue;
    const x = (a + b) / 2;
    const top = (u + v) / 2 - 0.86;
    for (const z of [(outerA + outerB) / 2 - 0.75, glassFoot(x) + 8])
      box(out, 'deck', [x - 0.55, base, z - 0.55], [x + 0.55, top, z + 0.55], concrete);
  }
  // both ends of the deck
  for (const [[x, z, y], side] of [
    [curb[0], -1],
    [curb.at(-1), 1],
  ]) {
    const top = y - terminalDatum;
    const ends = [glassFoot(x) - 0.2, z + 3.75];
    panel(
      out,
      'deck',
      [
        [x, top - 0.73, ends[0]],
        [x, top - 0.73, ends[1]],
        [x, top, ends[1]],
        [x, top, ends[0]],
      ],
      [side, 0, 0],
      concrete,
    );
  }
}

/** Curved concrete porches in front of the departure doors. */
function porches(out, detail) {
  if (!detail) return;
  const arc = detail > 1 ? 5 : 2;
  for (const x of [97, 52, 7, -36, -81, -119]) {
    const floor = deckHeight(x) - 0.05;
    const back = glassFoot(x) + 0.6;
    const [west, east] = [x - 3.4, x + 3.4];
    const outer = [[back + 1.2, floor]];
    const inner = [[back + 2, floor]];
    for (let k = 0; k <= arc; k++) {
      const turn = (Math.PI / 2) * (k / arc);
      outer.push([back + 1.2 + 2.2 * (1 - Math.cos(turn)), floor + 2 + 2 * Math.sin(turn)]);
      inner.push([back + 2 + 1.4 * (1 - Math.cos(turn)), floor + 1.9 + 1.4 * Math.sin(turn)]);
    }
    outer.push([back + 6.4, floor + 4]);
    inner.push([back + 6.4, floor + 3.45]);
    for (let k = 1; k < outer.length; k++) {
      const [a, b, c, d] = [outer[k - 1], outer[k], inner[k - 1], inner[k]];
      const strip = (p, q, toward) =>
        panel(
          out,
          'deck',
          [
            [west, p[1], p[0]],
            [east, p[1], p[0]],
            [east, q[1], q[0]],
            [west, q[1], q[0]],
          ],
          toward,
          concrete,
        );
      strip(a, b, [0, 0.7, -0.7]);
      strip(c, d, [0, -0.7, 0.7]);
      for (const [side, way] of [
        [west, -1],
        [east, 1],
      ])
        panel(
          out,
          'deck',
          [
            [side, a[1], a[0]],
            [side, b[1], b[0]],
            [side, d[1], d[0]],
            [side, c[1], c[0]],
          ],
          [way, 0, 0],
          concrete,
        );
    }
    const [tip, under] = [outer.at(-1), inner.at(-1)];
    quad(
      out,
      'deck',
      [
        [west, under[1], under[0]],
        [east, under[1], under[0]],
        [east, tip[1], tip[0]],
        [west, tip[1], tip[0]],
      ],
      [0, 0, 1],
      concrete,
    );
    if (detail < 2) continue;
    for (const side of [-4.9, 4.9]) {
      const low = floor + 0.05;
      const z = glassFoot(x + side);
      box(
        out,
        'glass',
        [x + side - 1.3, low, z - 0.4],
        [x + side + 1.3, low + 2.7, z + 0.75],
        doors,
      );
      if (detail > 2)
        beam(
          out,
          'metal',
          [x + side, low, z + 0.78],
          [x + side, low + 2.7, z + 0.78],
          0.1,
          0.1,
          mullion,
        );
    }
  }
}

function forecourt(out, detail) {
  const stations = [-137, -108, -79, -50, -24, 1, 26, 51, 76, 101, 126];
  for (let i = 1; i < stations.length; i++) {
    const [a, b] = [stations[i - 1], stations[i]];
    const [z, w] = [eaveAt(a)[0] + 6.5, eaveAt(b)[0] + 6.5];
    panel(
      out,
      'deck',
      [
        [a, 0.27, glassFoot(a) - 0.5],
        [b, 0.27, glassFoot(b) - 0.5],
        [b, 0.27, w],
        [a, 0.27, z],
      ],
      [0, 1, 0],
      paver,
    );
    panel(
      out,
      'deck',
      [
        [a, 0.27, z],
        [b, 0.27, w],
        [b, base + 0.02, w],
        [a, base + 0.02, z],
      ],
      [0, 0, 1],
      concrete,
    );
    if (detail < 2) continue;
    const x = (a + b) / 2;
    for (const offset of [-4.5, 4.5]) {
      const at = x + offset;
      const wall = glassFoot(at);
      box(out, 'glass', [at - 1.86, 0.2, wall - 0.4], [at + 1.86, 3.3, wall + 0.5], doors);
      if (detail > 2)
        beam(out, 'metal', [at, 0.2, wall + 0.53], [at, 3.3, wall + 0.53], 0.1, 0.1, mullion);
    }
  }
  for (const [x, side] of [
    [stations[0], -1],
    [stations.at(-1), 1],
  ])
    panel(
      out,
      'deck',
      [
        [x, base + 0.02, glassFoot(x) - 0.5],
        [x, base + 0.02, eaveAt(x)[0] + 6.5],
        [x, 0.27, eaveAt(x)[0] + 6.5],
        [x, 0.27, glassFoot(x) - 0.5],
      ],
      [side, 0, 0],
      concrete,
    );
}

function terminal(out, detail) {
  const level = levels[detail];
  const yard = cleanRing(courtOutline);
  const half = yard.length >> 1;
  const court = [
    ...simplify(yard.slice(0, half + 1), level.limit).slice(0, -1),
    ...simplify([...yard.slice(half), yard[0]], level.limit).slice(0, -1),
  ];
  const outer = withWalls(terminalRing(level));
  // walked the other way round, so that outward means into the open court
  const inner = withWalls(court.map((at) => ({ at, side: 'court' }))).map((point) => {
    const normal = point.normal.map((v) => -v);
    const wall = [point.at[0] - normal[0] * 1.23, point.at[1] - normal[1] * 1.23];
    return { ...point, normal, foot: wall, head: [...wall, point.head[2]] };
  });
  const cuts = [...new Set([...outer, ...inner].map(({ at }) => at[0]))].sort((a, b) => a - b);
  const rings = [outer, inner].map((ring) => split(ring, cuts));
  roof(out, rings, cuts, level);
  for (const ring of rings) eaves(out, ring, level);
  for (const ring of [outer, inner]) walls(out, ring, level, detail);
  forecourt(out, detail);
  departureWalk(out, detail);
  porches(out, detail);
}

// Afar the soffits must stay, though nobody sees them: without them light falls through the roof.
export const buildSkyline = (out) => terminal(out, 0);
export const buildDistrict = (out) => terminal(out, 1);
export const buildStreet = outward((out) => terminal(out, 2), { grade: -4 });
export const buildCloseup = outward((out) => terminal(out, 3), { grade: -4 });
