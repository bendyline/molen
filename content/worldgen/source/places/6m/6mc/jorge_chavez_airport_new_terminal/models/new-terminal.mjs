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
  pale: { graph: 'metal_painted', slot: 'wall', roughness: 0.6, metallic: 0.08 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.78, metallic: 0.04 },
  grid: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.08 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.3, metallic: 0.08 },
};

const aluminum = [0.35, 0.375, 0.41];
const white = [0.5, 0.51, 0.515];
const roof = [0.6, 0.585, 0.54];
const foundation = [0.4, 0.39, 0.36];
const glass = [0.062, 0.165, 0.28];
const darkGlass = [0.045, 0.07, 0.085];
const frame = [0.27, 0.295, 0.32];
const lettering = [0.86, 0.87, 0.88];
const upperThreshold = 10.35;
const lowerThreshold = 0.45;
// Heights read with a camera fitted to an open photograph of the landside front.
const glassHead = 20.7;
const roofEdge = 23.8;
const fascia = 2.2;
const pane = 1.5;
const tint = (color, scale) => color.map((channel) => channel * scale);

function face(out, surface, points, color) {
  quad(out, surface, points, normalFor(points[0], points[1], points[2]), color);
}

function panelRoof(out, x0, x1, z0, z1, y0, y1, thickness, color, edge = white) {
  const a = [x0, y0, z1],
    b = [x1, y0, z1],
    c = [x1, y1, z0],
    d = [x0, y1, z0];
  const below = ([x, y, z]) => [x, y - thickness, z];
  face(out, 'roof', [a, b, c, d], color);
  face(out, 'pale', [d, c, b, a].map(below), tint(edge, 0.6));
  face(out, 'pale', [below(a), below(b), b, a], edge);
  face(out, 'pale', [below(c), below(d), d, c], edge);
  face(out, 'pale', [below(d), below(a), a, d], edge);
  face(out, 'pale', [below(b), below(c), c, b], edge);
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

// One stroke per line; [x, y] in letter boxes with the baseline at 0 and the cap height at 1.
const bowl = [[0.1, 0.68], [0.9, 0.68], [0.9, 0], [0.1, 0], [0.1, 0.36], [0.9, 0.36]];
const letters = {
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.35], [0.8, 0.35]]],
  C: [[[0.95, 1], [0.1, 1], [0.1, 0], [0.95, 0]]],
  I: [[[0.5, 0], [0.5, 1]]],
  J: [[[0.9, 1], [0.9, 0], [0.1, 0], [0.1, 0.3]]],
  a: [bowl],
  á: [bowl, [[0.4, 0.82], [0.7, 1.05]]],
  c: [[[0.9, 0.68], [0.1, 0.68], [0.1, 0], [0.9, 0]]],
  e: [[[0.1, 0.35], [0.9, 0.35], [0.9, 0.68], [0.1, 0.68], [0.1, 0], [0.9, 0]]],
  g: [[[0.9, 0], [0.1, 0], [0.1, 0.68], [0.9, 0.68], [0.9, -0.3], [0.1, -0.3]]],
  h: [[[0.1, 0], [0.1, 1]], [[0.1, 0.68], [0.9, 0.68], [0.9, 0]]],
  i: [[[0.5, 0], [0.5, 0.68]], [[0.5, 0.84], [0.5, 1]]],
  l: [[[0.5, 0], [0.5, 1]]],
  n: [[[0.1, 0], [0.1, 0.68], [0.9, 0.68], [0.9, 0]]],
  o: [[[0.1, 0], [0.9, 0], [0.9, 0.68], [0.1, 0.68], [0.1, 0]]],
  p: [[[0.1, -0.3], [0.1, 0.68], [0.9, 0.68], [0.9, 0], [0.1, 0]]],
  r: [[[0.1, 0], [0.1, 0.68]], [[0.1, 0.52], [0.8, 0.68]]],
  t: [[[0.4, 0.95], [0.4, 0], [0.8, 0]], [[0.1, 0.68], [0.8, 0.68]]],
  u: [[[0.1, 0.68], [0.1, 0], [0.9, 0], [0.9, 0.68]]],
  v: [[[0.05, 0.68], [0.5, 0], [0.95, 0.68]]],
  z: [[[0.1, 0.68], [0.9, 0.68], [0.1, 0], [0.9, 0]]],
};

function nameSign(out) {
  const text = 'Aeropuerto Internacional Jorge Chávez';
  const advance = [...text].map((c) => ('Iil '.includes(c) ? 0.6 : 1));
  const [start, end, foot, cap] = [-45.2, 24.5, 19.1, 1.42];
  const unit = (end - start) / advance.reduce((sum, n) => sum + n, 0);
  let x = start;
  for (const [i, c] of [...text].entries()) {
    const wide = unit * advance[i] * 0.8;
    for (const stroke of letters[c] ?? [])
      for (let k = 0; k < stroke.length - 1; k++) {
        const [p, q] = [stroke[k], stroke[k + 1]].map(([u, v]) => [x + u * wide, foot + v * cap]);
        const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const across = [(-(q[1] - p[1]) / long) * 0.12, ((q[0] - p[0]) / long) * 0.12];
        face(
          out,
          'grid',
          [
            [p[0] - across[0], p[1] - across[1], 95.02],
            [q[0] - across[0], q[1] - across[1], 95.02],
            [q[0] + across[0], q[1] + across[1], 95.02],
            [p[0] + across[0], p[1] + across[1], 95.02],
          ],
          lettering,
        );
      }
    x += unit * advance[i];
  }
}

function processor(out, tier) {
  const skyline = tier === 'skyline';
  const [x0, x1, z0, z1] = [-95.25, 85.55, -102.8, 94.42];
  box(out, 'base', [-95.5, -3.45, -103], [85.8, lowerThreshold, 94.5], foundation);
  box(out, 'pale', [x0, lowerThreshold, z0], [x1, 21.7, z1], aluminum);
  panelRoof(out, -96.5, 86.9, -107, 101.1, roofEdge, 22.65, fascia, roof, tint(aluminum, 1.2));
  box(
    out,
    'base',
    [-95.55, upperThreshold - 0.45, 94.12],
    [85.95, upperThreshold, 100.1],
    foundation,
  );
  lowerPorch(out);
  face(
    out,
    'glass',
    [
      [x0, upperThreshold, 94.52],
      [x1, upperThreshold, 94.52],
      [x1, glassHead, 94.52],
      [x0, glassHead, 94.52],
    ],
    tint(glass, skyline ? 1 : 0.35),
  );
  for (const x of [-86, -63.6, -38, -2.65, 25, 52.48, 77]) {
    box(out, 'base', [x - 0.63, -1.65, 98.3], [x + 0.63, upperThreshold - 0.45, 99.6], foundation);
    if (!skyline)
      box(out, 'glass', [x - 2.65, lowerThreshold, 94.3], [x + 2.65, 3.75, 94.66], darkGlass);
  }
  if (skyline) return;
  // Panes of 1.5 m with a dark joint; the district level joins four of them.
  const step = tier === 'master' ? pane : pane * 4;
  const count = Math.round((x1 - x0) / step);
  for (let i = 0; i < count; i++) {
    const x = x0 + (i * (x1 - x0)) / count;
    const next = x0 + ((i + 1) * (x1 - x0)) / count;
    face(
      out,
      'glass',
      [
        [x + 0.05, upperThreshold, 94.57],
        [next - 0.05, upperThreshold, 94.57],
        [next - 0.05, glassHead - 0.05, 94.57],
        [x + 0.05, glassHead - 0.05, 94.57],
      ],
      tint(glass, 0.88 + ((i * 5) % 7) * 0.035),
    );
  }
  for (const x of departureLinks)
    box(out, 'glass', [x - 2.65, upperThreshold, 94.4], [x + 2.65, 13.4, 94.75], darkGlass);
  if (tier !== 'master') return;
  for (const y of [13.6, 17.1])
    box(out, 'grid', [x0, y, 94.45], [x1, y + 0.1, 94.72], tint(frame, 0.7));
  for (let x = x0 + 9; x < x1; x += 18.1)
    box(out, 'grid', [x - 0.11, upperThreshold, 94.45], [x + 0.11, 21.65, 94.9], aluminum);
  nameSign(out);
  // Upright joints of the metal cladding.
  const joint = tint(aluminum, 0.62);
  for (let i = 1; i < 28; i++) {
    const x = x0 + (i * (x1 - x0)) / 28;
    face(
      out,
      'pale',
      [
        [x - 0.05, 0.5, 94.47],
        [x + 0.05, 0.5, 94.47],
        [x + 0.05, 9.85, 94.47],
        [x - 0.05, 9.85, 94.47],
      ],
      joint,
    );
  }
  for (let i = 1; i < 30; i++) {
    const z = z0 + (i * (z1 - z0)) / 30;
    for (const [x, s] of [
      [x0 - 0.05, 1],
      [x1 + 0.05, -1],
    ])
      face(
        out,
        'pale',
        [
          [x, 0.5, z - 0.05 * s],
          [x, 0.5, z + 0.05 * s],
          [x, 20.4, z + 0.05 * s],
          [x, 20.4, z - 0.05 * s],
        ],
        joint,
      );
  }
  for (const x of [-78, -53, -30, -5, 20, 46, 70]) {
    for (let i = 0; i < 9; i++) {
      const z = -89 + 19.1 * i;
      const height = 22.65 + (1.15 * (z + 107)) / 208.1;
      box(out, 'pale', [x, height - 0.15, z], [x + 2.05, height + 0.4, z + 4.5], white);
    }
  }
}

// Concourses: pale panel walls over a dark strip at the apron, one band of windows.
const apronStrip = -0.3;
const sill = 6.9;
const head = 9.5;
const eaves = 14.2;

/** A flat piece of wall on a line of the plan, seen from the side its normal points to. */
function onWall(axis, line, side) {
  return (from, to, low, high, lift) => {
    const at = line + side * lift;
    const [a, b] = (axis === 'x') === side > 0 ? [from, to] : [to, from];
    const map = (s, y) => (axis === 'x' ? [s, y, at] : [at, y, s]);
    return [map(a, low), map(b, low), map(b, high), map(a, high)];
  };
}

function ribbon(out, wall, from, to, lift, tier) {
  face(out, 'glass', wall(from, to, sill, head, lift + 0.12), tint(darkGlass, tier === 'master' ? 0.45 : 1));
  if (tier !== 'master') return;
  const count = Math.max(3, Math.round((to - from) / 2.2));
  for (let i = 0; i < count; i++) {
    const a = from + ((to - from) * i) / count;
    const b = from + ((to - from) * (i + 1)) / count;
    face(
      out,
      'glass',
      wall(a + 0.09, b - 0.09, sill + 0.1, head - 0.1, lift + 0.22),
      tint(darkGlass, 0.95 + ((i * 3) % 5) * 0.09),
    );
  }
}

/** Projecting bay around a boarding link: a window ribbon on both sides of it. */
function bay(out, axis, line, side, [from, to], depth, tier) {
  const far = line + side * depth;
  const lo = axis === 'x' ? [from, apronStrip, Math.min(line, far)] : [Math.min(line, far), apronStrip, from];
  const hi = axis === 'x' ? [to, eaves - 0.55, Math.max(line, far)] : [Math.max(line, far), eaves - 0.55, to];
  box(out, 'pale', lo, hi, white);
  const wall = onWall(axis, far, side);
  const middle = (from + to) / 2;
  const long = to - from;
  if (long < 34) ribbon(out, wall, from + 1.6, to - 1.6, 0, tier);
  else {
    ribbon(out, wall, from + 1.6, middle - 4.8, 0, tier);
    ribbon(out, wall, middle + 4.8, to - 1.6, 0, tier);
  }
}

function pier(out, bounds, axis, tier, footing, sides) {
  const [x0, x1, z0, z1] = bounds;
  box(out, 'glass', [x0 + 0.5, footing, z0 + 0.5], [x1 - 0.5, apronStrip, z1 - 0.5], darkGlass);
  box(out, 'pale', [x0, apronStrip, z0], [x1, eaves - 0.5, z1], white);
  const over = tier === 'skyline' ? 1.3 : 0.7;
  panelRoof(out, x0 - over, x1 + over, z0 - over, z1 + over, eaves, eaves, 0.5, roof);
  for (const { side, bays = [], slots = [], band } of sides) {
    const line = axis === 'x' ? (side > 0 ? z1 : z0) : side > 0 ? x1 : x0;
    const wall = onWall(axis, line, side);
    if (tier === 'skyline') {
      if (band) face(out, 'glass', wall(band[0], band[1], sill, head, 0.2), darkGlass);
      continue;
    }
    for (const range of bays) bay(out, axis, line, side, range, 3.9, tier);
    for (const center of slots) {
      if (tier === 'district') {
        face(out, 'glass', wall(center - 5.2, center + 5.2, sill, head, 0.18), tint(darkGlass, 2.2));
        continue;
      }
      for (const offset of [-4.5, -1.5, 1.5, 4.5])
        face(
          out,
          'glass',
          wall(center + offset - 0.65, center + offset + 0.65, sill - 0.1, head, 0.18),
          darkGlass,
        );
    }
  }
}

/** Fixed boarding link; the mapped length and width differ between the concourses. */
function bridge(out, x, z, vx, vz, tier, footing, half, reach) {
  const location = ([cross, y, along]) => [
    x - vz * cross + vx * along,
    y,
    z + vx * cross + vz * along,
  ];
  const ring = (along, low, high) =>
    [
      [-half, low, along],
      [half, low, along],
      [half, high, along],
      [-half, high, along],
    ].map(location);
  const near = ring(0, 3.6, 6.7);
  const far = ring(reach, 2.9, 6.2);
  const wall = tint(white, 0.72);
  face(out, 'pale', [near[3], near[2], far[2], far[3]], tint(white, 0.9));
  face(out, 'pale', [near[1], near[0], far[0], far[1]], tint(wall, 0.6));
  face(out, 'pale', [near[0], near[3], far[3], far[0]], wall);
  face(out, 'pale', [near[2], near[1], far[1], far[2]], wall);
  face(out, 'pale', [far[0], far[3], far[2], far[1]], wall);
  const center = location([0, 0, reach - 2.2]);
  box(
    out,
    'base',
    [center[0] - 0.6, footing, center[2] - 0.6],
    [center[0] + 0.6, 3.1, center[2] + 0.6],
    foundation,
  );
  if (tier !== 'master') return;
  for (const s of half > 2 ? [-1, 1] : [1]) {
    const a = location([s * (half - 1.3), 4.6, reach - 1.2]);
    const b = location([s * (half + 7.5), 4.2, reach + 10.5]);
    beam(out, 'pale', a, b, 2.9, 2.9, s > 0 ? [0.1, 0.2, 0.13] : tint(white, 0.62));
    box(
      out,
      'base',
      [b[0] - 0.44, footing, b[2] - 0.44],
      [b[0] + 0.44, 2.9, b[2] + 0.44],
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

function concourseTurn(out, tier) {
  const cap = curvedJoin.map(([x, z]) => [x, eaves + 0.12, z]);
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
      roof,
    );
  }
  for (let i = 0; i < cap.length; i++) {
    const a = cap[i];
    const b = cap[(i + 1) % cap.length];
    const level = ([x, , z], y) => [x, y, z];
    // The ground floor below the curve is open and dark, with pale columns.
    face(
      out,
      'pale',
      [level(a, 3.8), level(b, 3.8), level(b, eaves + 0.12), level(a, eaves + 0.12)],
      white,
    );
    face(out, 'glass', [level(a, -3.8), level(b, -3.8), level(b, 3.8), level(a, 3.8)], darkGlass);
    if (tier === 'skyline' || i === cap.length - 1 || i === 0 || i === 7) continue;
    const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const out2 = [((a[2] - b[2]) / long) * 0.18, ((b[0] - a[0]) / long) * 0.18];
    const lift = (p, y) => [p[0] - out2[0], y, p[2] - out2[1]];
    const sign = Math.sign(-out2[0] * (a[0] - -4) + -out2[1] * (a[2] - -120));
    const lifted = sign > 0 ? lift : (p, y) => [p[0] + out2[0], y, p[2] + out2[1]];
    face(
      out,
      'glass',
      [lifted(a, sill), lifted(b, sill), lifted(b, head), lifted(a, head)],
      tint(darkGlass, 1.2),
    );
    box(out, 'pale', [a[0] - 0.45, -3.8, a[2] - 0.45], [a[0] + 0.45, 3.8, a[2] + 0.45], white);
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
      beam(out, 'base', edge(a, 0, 6.07, 0.55), edge(b, 0, 6.07, 0.55), 0.24, 1.12, foundation);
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
        beam(out, 'base', edge(a, 0, -6.07, 0.55), edge(b, 0, -6.07, 0.55), 0.24, 1.12, foundation);
      }
    }
    levelTwoLink(out);
  }
  secondLevelSpan(out, tier);
  // Bents stand 17 m apart: two columns under a deep cross head that shows its end outside.
  for (let i = -8; i <= 8; i += tier === 'skyline' ? 2 : 1) {
    const x = i * 17;
    const [, y, z] = deckAt(x);
    const low = Math.max(y - 3.3, 2.2);
    box(out, 'base', [x - 1, -2.6, z + 3.6], [x + 1, tier === 'skyline' ? y - 1.2 : low, z + 5.7], foundation);
    if (tier === 'skyline') continue;
    box(out, 'base', [x - 0.95, low, z - 8.9], [x + 0.95, y - 1.18, z + 7.1], tint(foundation, 1.08));
    box(out, 'base', [x - 1, -2.6, z - 8.7], [x + 1, low, z - 7.1], foundation);
  }
  // Glazed lift halls on both sides of the walkway into the hall.
  if (tier !== 'skyline')
    for (const x of [-27.6, 3.4])
      liftHall(out, x, x + 11, 126.9, 130);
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

function liftHall(out, x0, x1, z0, z1) {
  const top = upperThreshold + 1.7;
  box(out, 'glass', [x0, -2.6, z0], [x1, top, z1], darkGlass);
  box(out, 'grid', [x0 - 0.1, top - 0.02, z0 - 0.1], [x1 + 0.1, top + 0.3, z1 + 0.1], frame);
  for (const x of [x0 - 0.06, (x0 + x1) / 2 - 0.12, x1 - 0.18])
    box(out, 'grid', [x, -2.6, z1 - 0.05], [x + 0.24, top, z1 + 0.12], frame);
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

// Bays between the boarding stations, from the mapped building parts.
const northWest = [
  [-677.3, -613.3],
  [-596.2, -532],
  [-508.3, -457.1],
  [-433.2, -369],
  [-351.8, -287.6],
];
const northEast = [...northWest.slice(0, 2), [-508.3, -457], ...northWest.slice(3), [-270.4, -206.4]];

function terminal(out, tier) {
  processor(out, tier);
  concourseTurn(out, tier);
  pier(out, [-228.6, -94.5, -122, -102.6], 'x', tier, -4.25, [
    {
      side: -1,
      bays: [
        [-217.8, -177.2],
        [-147.5, -103.3],
      ],
      slots: [-162],
      band: [-222, -103],
    },
    { side: 1, slots: [-160, -130] },
  ]);
  pier(out, [85.6, 219.8, -122.4, -22.65], 'x', tier, -4.15, [
    {
      side: -1,
      bays: [
        [106.3, 140],
        [159.2, 219.8],
      ],
      slots: [149.6],
      band: [97, 218],
    },
    { side: 1, slots: [105, 130, 155, 180] },
  ]);
  pier(out, [-228.6, -209.15, -104.4, 106.2], 'z', tier, -4.15, [
    {
      side: -1,
      bays: [
        [-75.8, -29],
        [4.4, 29.1],
        [43.7, 95.9],
      ],
      slots: [-84, -12],
      band: [-76, 96],
    },
    { side: 1, slots: [-70, -40, -10, 20, 50, 80], band: [-88, 98] },
  ]);
  pier(out, [200.55, 220.1, -23.2, 194.35], 'z', tier, -3.65, [
    { side: 1, slots: [-10, 33, 74, 114, 155, 185], band: [-14, 188] },
    { side: -1, slots: [70, 100, 130, 160], band: [55, 180] },
  ]);
  pier(out, [-20.6, 13.85, -703.2, -178], 'z', tier, -7.35, [
    { side: -1, bays: northWest, slots: [-690, -604.7, -520, -445, -360.6, -274, -249, -224, -199], band: [-677, -190] },
    { side: 1, bays: northEast, slots: [-690, -604.7, -520, -445, -360.5, -279, -192], band: [-677, -206] },
  ]);
  const northSites = [-645.5, -564.2, -482.9, -401.3, -319.9, -238.4];
  const westSites = [-116.5, -72.5, -32.4, 8.95, 49.15, 89.45];
  const eastSites = [-108.6, -67.5, -27.4, 13.2, 53.7, 94.6, 135.8, 176.1];
  const every = (list) => (tier === 'skyline' ? list.filter((_, i) => i % 3 === 0) : list);
  for (const z of every(northSites)) {
    if (z !== -238.4) bridge(out, -24.4, z, -1, 0, tier, -7.35, 4.3, 26);
    bridge(out, 17.7, z, 1, 0, tier, -7.35, 4.3, 26.4);
  }
  for (const z of every(westSites)) bridge(out, -228.6, z, -1, 0, tier, -4.9, 2.65, 30.9);
  for (const z of every(eastSites)) bridge(out, 220.1, z, 1, 0, tier, -4.5, 1.4, 26);
  if (tier !== 'skyline')
    for (const [x, half] of [
      [-221.9, 4],
      [-151.8, 4],
      [136, 1.4],
      [189.6, 1.4],
      [217, 1.4],
    ])
      bridge(out, x, -121.9, 0, -1, tier, -4.8, half, 29);
  outerPierTips(out, tier);
  departures(out, tier);
}

export const buildMaster = outward((out) => terminal(out, 'master'), { grade: -5 });
export const buildDistrict = outward((out) => terminal(out, 'district'), { grade: -5 });
export const buildSkyline = outward((out) => terminal(out, 'skyline'), { grade: -5, maxTriangles: 1000 });
