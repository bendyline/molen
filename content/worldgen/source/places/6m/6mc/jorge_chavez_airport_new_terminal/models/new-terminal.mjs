/** Public exterior: southwest terminal precinct, southern processor and three passenger piers. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  pale: { graph: 'metal_painted', slot: 'wall', roughness: 0.72, metallic: 0.08 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.78, metallic: 0.12 },
  grid: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.14 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.17 },
};

const aluminum = [0.75, 0.779, 0.765];
const white = [0.88, 0.887, 0.835];
const roof = [0.635, 0.613, 0.558];
const foundation = [0.525, 0.548, 0.536];
const glass = [0.225, 0.351, 0.392];
const darkGlass = [0.178, 0.275, 0.31];
const frame = [0.565, 0.621, 0.62];
const upperThreshold = 10.35;
const lowerThreshold = 0.45;
const tint = (color, scale) => color.map((channel) => channel * scale);

function face(out, surface, points, color) {
  quad(out, surface, points, normalFor(points[0], points[1], points[2]), color);
}

function panelRoof(out, x0, x1, z0, z1, y0, y1, thickness, color) {
  const a = [x0, y0, z1],
    b = [x1, y0, z1],
    c = [x1, y1, z0],
    d = [x0, y1, z0];
  const below = ([x, y, z]) => [x, y - thickness, z];
  face(out, 'roof', [a, b, c, d], color);
  face(out, 'roof', [d, c, b, a].map(below), tint(color, 0.78));
  face(out, 'pale', [below(a), below(b), b, a], white);
  face(out, 'pale', [below(c), below(d), d, c], white);
  face(out, 'pale', [below(d), below(a), a, d], white);
  face(out, 'pale', [below(b), below(c), c, b], white);
}

function lowerPorch(out) {
  // The nearest paved curb row falls east with the native service forecourt.
  const curb = [
    [-95.45, 0.18],
    [-69, 0.17],
    [-46, -0.02],
    [-15, -0.39],
    [12, -0.64],
    [39, -0.95],
    [62, -0.92],
    [85.75, -0.73],
  ];
  for (let i = 0; i < curb.length - 1; i++) {
    const [x, y] = curb[i];
    const [nextX, nextY] = curb[i + 1];
    const a = [x, y, 108.4];
    const b = [nextX, nextY, 108.4];
    const c = [nextX, lowerThreshold, 94.42];
    const d = [x, lowerThreshold, 94.42];
    face(out, 'roof', [a, b, c, d], aluminum);
    face(out, 'base', [[x, -2.5, 108.4], [nextX, -2.5, 108.4], b, a], foundation);
  }
  for (const [x, y] of [curb[0], curb.at(-1)]) {
    const side = [
      [x, -2.5, 94.42],
      [x, -2.5, 108.4],
      [x, y, 108.4],
      [x, lowerThreshold, 94.42],
    ];
    if (x < 0) side.reverse();
    face(out, 'base', side, foundation);
  }
}

function processor(out, tier) {
  const skyline = tier === 'skyline';
  const bays = tier === 'master' ? 44 : 22;
  box(out, 'base', [-95.5, -3.45, -103], [85.8, lowerThreshold, 94.5], foundation);
  box(out, 'glass', [-95.25, lowerThreshold, -102.8], [85.55, 21.7, 94.42], glass);
  box(out, 'pale', [-96, 21.5, -104], [86.3, 22.15, 97.8], aluminum);
  panelRoof(out, -96.5, 86.9, -107, 101.1, 23.8, 22.65, 0.78, roof);
  box(out, 'pale', [-95.5, 4.78, 93.7], [85.8, 5.19, 96.15], aluminum);
  box(out, 'pale', [-95.5, 9.48, 94], [85.8, 10.1, 96.45], white);
  box(
    out,
    'base',
    [-95.55, upperThreshold - 0.45, 94.12],
    [85.95, upperThreshold, 100.1],
    foundation,
  );
  lowerPorch(out);
  for (const x of [-86, -63.6, -38, -2.65, 25, 52.48, 77]) {
    box(out, 'base', [x - 0.63, -1.65, 98.3], [x + 0.63, upperThreshold, 99.6], foundation);
    if (!skyline) {
      box(out, 'glass', [x - 2.65, lowerThreshold, 94.44], [x + 2.65, 3.75, 94.66], darkGlass);
      box(out, 'glass', [x - 2.65, upperThreshold, 94.44], [x + 2.65, 14.1, 94.66], darkGlass);
    }
  }
  if (skyline) return;
  for (let i = 0; i < bays; i++) {
    const x = -95.1 + (i * 180.5) / bays;
    const edge = x + 180.5 / bays;
    const color = tint(i % 11 >= 7 ? darkGlass : glass, 0.89 + (i % 6) * 0.039);
    face(
      out,
      'glass',
      [
        [x, 10.72, 94.52],
        [edge, 10.72, 94.52],
        [edge, 21.6, 94.52],
        [x, 21.6, 94.52],
      ],
      color,
    );
    box(out, 'grid', [x - 0.085, 10.65, 94.45], [x + 0.085, 21.72, 94.79], frame);
    if (i % 3 === 1) box(out, 'pale', [x + 1.2, 5.18, 94.5], [edge - 1.2, 7.5, 94.67], aluminum);
  }
  for (const y of [12.9, 15.4, 17.9, 20.4]) {
    box(out, 'grid', [-95.25, y, 94.49], [85.55, y + 0.095, 94.72], frame);
  }
  if (tier === 'master')
    for (const x of [-78, -53, -30, -5, 20, 46, 70]) {
      for (let i = 0; i < 9; i++) {
        const z = -89 + 19.1 * i;
        const height = 22.65 + (1.15 * (z + 107)) / 208.1;
        box(out, 'pale', [x, height - 0.15, z], [x + 2.05, height + 0.4, z + 4.5], aluminum);
      }
    }
}

function pier(out, bounds, height, axis, tier, footing) {
  const [x0, x1, z0, z1] = bounds;
  box(out, 'base', [x0, footing, z0], [x1, 3.75, z1], foundation);
  const corners = [
    [x0, 3.75, z1],
    [x1, 3.75, z1],
    [x1, 3.75, z0],
    [x0, 3.75, z0],
  ];
  const ceiling = corners.map(([x, y, z], i) => [x, height - (i < 2 ? 0.89 : 2.19), z]);
  for (let i = 0; i < corners.length; i++) {
    const next = (i + 1) % corners.length;
    face(out, 'glass', [corners[i], corners[next], ceiling[next], ceiling[i]], glass);
  }
  box(out, 'pale', [x0 - 0.2, 7.3, z0 - 0.2], [x1 + 0.2, 7.85, z1 + 0.2], aluminum);
  panelRoof(out, x0 - 1.3, x1 + 1.3, z0 - 1.3, z1 + 1.3, height, height - 1.4, 0.76, white);
  if (tier === 'skyline') return;
  const lo = axis === 'x' ? x0 : z0;
  const hi = axis === 'x' ? x1 : z1;
  const stride = tier === 'master' ? 13 : 26;
  for (let station = lo + stride; station < hi; station += stride) {
    const y = height - 2.24;
    if (axis === 'x') {
      for (const z of [z0, z1])
        box(out, 'grid', [station - 0.09, 3.75, z - 0.18], [station + 0.09, y, z + 0.18], frame);
    } else {
      for (const x of [x0, x1])
        box(out, 'grid', [x - 0.18, 3.75, station - 0.09], [x + 0.18, y, station + 0.09], frame);
    }
  }
}

function bridge(out, x, z, vx, vz, tier, footing) {
  const offset = tier === 'master' ? 14 : 12;
  const width = 2.12;
  const step = 4.4;
  const location = ([cross, y, along]) => [
    x - vz * cross + vx * along,
    y,
    z + vx * cross + vz * along,
  ];
  const sizes = [
    [-width, 4.1, 0],
    [-width, 4.1, offset],
    [width, 4.1, offset],
    [width, 4.1, 0],
  ];
  const top = sizes.map(([cross, y, along]) => [cross, y + 3.1, along]);
  face(out, 'pale', [...top].reverse().map(location), aluminum);
  face(out, 'pale', sizes.map(location), foundation);
  for (const [a, b] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
  ]) {
    face(out, 'glass', [sizes[b], sizes[a], top[a], top[b]].map(location), tint(glass, 1.12));
  }
  const center = location([0, 0, offset - step]);
  box(
    out,
    'base',
    [center[0] - 0.45, footing, center[2] - 0.45],
    [center[0] + 0.45, 4.11, center[2] + 0.45],
    foundation,
  );
  if (tier === 'master') {
    const a = location([0, 5.53, offset]);
    const b = [a[0] + vx * 12 + vz * 8, a[1] - 1.08, a[2] + vz * 12 - vx * 8];
    tube(out, 'pale', a, b, 1.44, aluminum, 4);
    box(
      out,
      'base',
      [b[0] - 0.44, footing, b[2] - 0.44],
      [b[0] + 0.44, 4.65, b[2] + 0.44],
      foundation,
    );
  }
}

const curvedJoin = [
  [-101, -102],
  [-101, -122],
  [-77, -122],
  [-64, -125],
  [-49, -131],
  [-38, -141],
  [-28, -154],
  [-21, -180],
  [14, -180],
  [17, -161],
  [25, -147],
  [39, -134],
  [54, -126],
  [90, -126],
  [90, -102],
];

function concourseTurn(out) {
  const cap = curvedJoin.map(([x, z]) => [x, 14.65, z]);
  const triangles = earcut(curvedJoin.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const p = triangles.slice(i, i + 3).map((index) => cap[index]);
    if (normalFor(...p)[1] < 0) p.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      white,
    );
  }
  for (let i = 0; i < cap.length; i++) {
    const a = cap[i];
    const b = cap[(i + 1) % cap.length];
    const level = ([x, , z], y) => [x, y, z];
    face(out, 'pale', [level(a, 13.5), level(b, 13.5), b, a], white);
    face(out, 'glass', [level(a, 3.75), level(b, 3.75), level(b, 13.5), level(a, 13.5)], glass);
    face(out, 'base', [level(a, -3.8), level(b, -3.8), level(b, 3.75), level(a, 3.75)], foundation);
  }
}

export const frontDeck = [
  [-155, 6.3, 120.05],
  [-120, 9.1, 119.28],
  [-94, upperThreshold, 119.24],
  [85, upperThreshold, 118.53],
  [116, 8.35, 118.14],
  [151, 5.59, 120.38],
];
export const departureLinks = [-63.6, -2.65, 52.48];
export const secondLevelBoardwalk = [
  [-6.693, 5.857, 155.75],
  [-6.66, 6.1, 141],
  [-6.619, 6.24, 128],
  [-6.585, 6.28, 117.43],
  [-6.562, 6.15, 108],
  [-6.529, 5.83, 95.55],
];
const road = [0.355, 0.359, 0.354];

function deckAt(x) {
  const i = frontDeck.findIndex(([station]) => x <= station);
  if (i === 0) return frontDeck[0];
  const [ax, ay, az] = frontDeck[i - 1];
  const [bx, by, bz] = frontDeck[i];
  const u = (x - ax) / (bx - ax);
  return [x, ay + (by - ay) * u, az + (bz - az) * u];
}

function levelTwoLink(out) {
  // Match the retained pedestrian span from the hotel-side boulevard below the curb deck.
  const y = 5.83;
  box(out, 'base', [-9.84, y - 0.47, 94.42], [-3.21, y, 95.58], foundation);
  box(out, 'glass', [-9.59, y, 94.66], [-3.46, 9.23, 94.82], darkGlass);
  for (const x of [-9.6, -6.52, -3.45]) {
    box(out, 'grid', [x - 0.06, y, 94.77], [x + 0.06, 9.23, 94.86], frame);
  }
}

function secondLevelSpan(out, tier) {
  const points =
    tier === 'skyline'
      ? [secondLevelBoardwalk[0], secondLevelBoardwalk.at(-1)]
      : secondLevelBoardwalk;
  for (let i = 0; i < points.length - 1; i++) {
    const [x, y, z] = points[i];
    const [xx, yy, zz] = points[i + 1];
    const left = [x - 1.65, y, z],
      right = [x + 1.65, y, z];
    const nextLeft = [xx - 1.65, yy, zz],
      nextRight = [xx + 1.65, yy, zz];
    const below = ([a, b, c]) => [a, b - 0.55, c];
    face(out, 'pale', [left, right, nextRight, nextLeft], aluminum);
    face(out, 'base', [below(right), below(left), below(nextLeft), below(nextRight)], foundation);
    face(out, 'base', [below(left), left, nextLeft, below(nextLeft)], foundation);
    face(out, 'base', [right, below(right), below(nextRight), nextRight], foundation);
    if (tier !== 'skyline')
      for (const dx of [-1.55, 1.55]) {
        beam(out, 'grid', [x + dx, y + 0.84, z], [xx + dx, yy + 0.84, zz], 0.1, 0.11, frame);
      }
    if (i > 0 && tier !== 'skyline' && (z < 111.5 || z > 123)) {
      box(out, 'base', [x - 0.45, -2.1, z - 0.63], [x + 0.45, y - 0.54, z + 0.63], foundation);
    }
  }
}

function departures(out, tier) {
  const edge = ([x, y, z], dx, dz, dy = 0) => [x + dx, y + dy, z + dz];
  for (let i = 0; i < frontDeck.length - 1; i++) {
    const a = frontDeck[i];
    const b = frontDeck[i + 1];
    const backA = edge(a, 0, -6.2);
    const backB = edge(b, 0, -6.2);
    const foreA = edge(a, 0, 6.2);
    const foreB = edge(b, 0, 6.2);
    face(out, 'base', [foreA, foreB, backB, backA], road);
    for (const [left, right] of [
      [foreA, foreB],
      [backB, backA],
    ]) {
      face(
        out,
        'base',
        [edge(left, 0, 0, -1.22), edge(right, 0, 0, -1.22), right, left],
        foundation,
      );
    }
    if (tier !== 'skyline') {
      face(
        out,
        'base',
        [backA, backB, foreB, foreA].map((p) => edge(p, 0, 0, -1.22)),
        foundation,
      );
      beam(out, 'pale', edge(a, 0, 6.02, 0.6), edge(b, 0, 6.02, 0.6), 0.22, 0.16, aluminum);
    }
  }
  if (tier !== 'skyline') {
    const stops = [
      frontDeck[0][0],
      ...departureLinks.flatMap((x) => [x - 1.76, x + 1.76]),
      frontDeck.at(-1)[0],
    ];
    for (let i = 0; i < stops.length - 1; i += 2) {
      const stations = [
        stops[i],
        ...frontDeck.map((p) => p[0]).filter((x) => x > stops[i] && x < stops[i + 1]),
        stops[i + 1],
      ];
      for (let j = 0; j < stations.length - 1; j++) {
        const a = deckAt(stations[j]);
        const b = deckAt(stations[j + 1]);
        beam(out, 'pale', edge(a, 0, -6.02, 0.65), edge(b, 0, -6.02, 0.65), 0.22, 0.16, aluminum);
      }
    }
    levelTwoLink(out);
  }
  secondLevelSpan(out, tier);
  for (const x of [-137, -105, -77, -45, -18, 14, 45, 76, 107, 137]) {
    const [, y, z] = deckAt(x);
    box(out, 'base', [x - 0.85, -2, z + 3.25], [x + 0.85, y - 1.18, z + 4.95], foundation);
  }
  for (const x of departureLinks) {
    const seam = deckAt(x)[2] - 6.2;
    box(
      out,
      'base',
      [x - 1.34, upperThreshold - 0.65, 94.9],
      [x + 1.34, upperThreshold, seam],
      foundation,
    );
    if (tier === 'skyline') continue;
    for (const offset of [-1.24, 1.24]) {
      beam(
        out,
        'grid',
        [x + offset, upperThreshold + 0.78, 97.8],
        [x + offset, upperThreshold + 0.78, seam - 0.1],
        0.13,
        0.15,
        frame,
      );
    }
  }
}

function outerPierTips(out, tier) {
  // The eastern folded tip and the western end bridge remain distinct from the glazing line.
  box(out, 'pale', [211.8, 3.85, 192.6], [217.1, 7.2, 233.25], aluminum);
  box(out, 'pale', [211.8, 3.85, 230.55], [246.4, 7.2, 234.9], aluminum);
  box(out, 'pale', [-234.2, 3.85, 101.8], [-228, 7.2, 130.7], aluminum);
  if (tier === 'skyline') return;
  box(out, 'pale', [-259.2, 3.85, 126.3], [-228, 7.2, 131.4], aluminum);
  for (const [x, z] of [
    [213, 218.5],
    [238.1, 232.6],
    [-231.6, 117],
    [-250.3, 128.7],
  ]) {
    box(out, 'base', [x - 0.62, -4.25, z - 0.62], [x + 0.62, 3.85, z + 0.62], foundation);
  }
}

function terminal(out, tier) {
  processor(out, tier);
  concourseTurn(out);
  pier(out, [-227.9, -94.5, -122, -102.6], 14.1, 'x', tier, -4.25);
  pier(out, [85.6, 219.8, -125.4, -22.65], 13.8, 'x', tier, -4.15);
  pier(out, [-228.65, -209.15, -104.4, 106.2], 13.5, 'z', tier, -4.15);
  pier(out, [200.55, 220.26, -23.2, 194.35], 13.25, 'z', tier, -3.65);
  pier(out, [-20.55, 13.8, -702.5, -178], 14.5, 'z', tier, -7.35);
  const step = tier === 'master' ? 1 : tier === 'district' ? 2 : 3;
  const northSites = [-645.55, -564.2, -482.75, -401.35, -320, -238.5];
  const westSites = [-116.4, -72.5, -32.45, 8.9, 49.2, 89.4, 127.7];
  const eastSites = [-109, -69, -27.5, 13.3, 53.7, 94.6, 135.7, 176.2];
  for (let i = 0; i < northSites.length; i += step) {
    const z = northSites[i];
    if (i !== 5) bridge(out, -20.4, z, -1, 0, tier, -7.35);
    bridge(out, 13.75, z, 1, 0, tier, -7.35);
  }
  for (let i = 0; i < westSites.length; i += step)
    bridge(out, -228.6, westSites[i], -1, 0, tier, -4.9);
  for (let i = 0; i < eastSites.length; i += step)
    bridge(out, 220.1, eastSites[i], 1, 0, tier, -4.5);
  if (tier !== 'skyline')
    for (const x of [-222, -151, 135.8, 189.5, 218.2]) {
      bridge(out, x, x < 0 ? -122 : -125.6, 0, -1, tier, -4.8);
    }
  outerPierTips(out, tier);
  departures(out, tier);
}

export const buildMaster = outward((out) => terminal(out, 'master'), { grade: -5 });
export const buildDistrict = outward((out) => terminal(out, 'district'), { grade: -5 });
export const buildSkyline = outward((out) => terminal(out, 'skyline'), { grade: -5, maxTriangles: 1000 });
