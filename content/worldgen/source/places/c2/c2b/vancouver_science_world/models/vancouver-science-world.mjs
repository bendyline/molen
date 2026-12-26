/**
 * Science World, Vancouver. Plan in metres from the centre of the mapped dome (x east, z south,
 * heading 0): every outline below is an OpenStreetMap ring, read from the building parts of way
 * 37084312. y 0 is the deck of the pier.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'roof', graph: 'metal_painted', roughness: 0.52 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  cladding: { slot: 'wall', graph: 'metal_painted', roughness: 0.72 },
  ribbed: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.74 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};

const C = {
  sphere: ['7f898e', '8f999d', 'a5adb0', '747e84', '99a3a6', 'b9c0c1'].map(rgb),
  far: ['a9b1b4', 'b2babc', 'bcc3c4', 'a3acaf'].map(rgb),
  tube: rgb('eceeeb'),
  strut: rgb('b4b9bb'),
  red: rgb('b52a30'),
  darkRed: rgb('9a2329'),
  silver: rgb('b9bec1'),
  pale: rgb('d3d5d3'),
  white: rgb('dfe1dd'),
  post: rgb('a2a8ab'),
  glass: ['9fb7b2', 'a9bfb8', '8ea9a6', 'b3c6bf'].map(rgb),
  dark: rgb('39434a'),
  solar: rgb('2f3f58'),
  deck: rgb('b3b0a7'),
  pile: rgb('8f8d86'),
  roof: rgb('a29b95'),
  wedgeRoof: rgb('cfcfcb'),
  blue: rgb('3f77a8'),
  yellow: rgb('d9c65a'),
  slate: rgb('6d757a'),
};

/** Way 363224098: the low ring round the dome, 10 m high. */
const RING = [
  [34.72, -47.78],
  [28.66, -51.42],
  [18.75, -34.98],
  [24.42, -30.65],
  [21.79, -26.38],
  [11.1, -33.27],
  [0.39, -34.81],
  [-10.93, -33.38],
  [-10.32, -30.54],
  [-16.03, -27.8],
  [-16.74, -28.52],
  [-22.92, -23.77],
  [-27.8, -17.12],
  [-31.01, -8.91],
  [-31.84, -0.36],
  [-30.65, 9.14],
  [-27.08, 17.82],
  [-22.56, 23.88],
  [-16.74, 28.99],
  [-16.03, 27.56],
  [-8.89, 30.42],
  [-9.48, 33.03],
  [0.15, 34.45],
  [11.33, 32.55],
  [20.97, 27.09],
  [27.65, 20.74],
  [32.03, 11.88],
  [36.9, 13.42],
  [35.71, 16.75],
  [54.62, 25.66],
  [57.58, 18.49],
  [41.59, 13.27],
  [42.75, 9.93],
  [37.99, 8.52],
  [39.14, 5.3],
  [39.54, -0.47],
  [38.89, -7.27],
  [37.35, -13.31],
  [34.39, -19.86],
  [30.92, -24.61],
  [28.35, -27.69],
  [25.4, -30.26],
  [28.61, -33.99],
  [25.91, -36.03],
];
/** Way 363224097: the exhibition wing on the land side, 14 m high. */
const WEDGE = [
  [64.81, 21.11],
  [57.58, 18.49],
  [41.59, 13.27],
  [42.75, 9.93],
  [37.99, 8.52],
  [39.14, 5.3],
  [39.54, -0.47],
  [38.89, -7.27],
  [37.35, -13.31],
  [34.39, -19.86],
  [30.92, -24.61],
  [28.35, -27.69],
  [25.4, -30.26],
  [28.61, -33.99],
  [25.91, -36.03],
  [34.72, -47.78],
  [40.99, -57.27],
  [49.69, -49.59],
  [48.48, -48.18],
  [54.95, -40.29],
  [60.81, -30.81],
  [64.45, -21.51],
  [62.63, -20.5],
  [64.65, -11.2],
  [66.68, -11.61],
  [68.1, -0.7],
  [67.69, 9.81],
  [66.18, 15.76],
];
/** The sea wall and railing of the pier, way 452729914, closed along the wing on the shore. */
const DECK = [
  [71.5, 29.9],
  [36.22, 29.87],
  [23.02, 39.5],
  [11.82, 43.86],
  [3.4, 44.95],
  [-4.75, 44.84],
  [-11.09, 43.24],
  [-18.76, 41.05],
  [-25.1, 37.05],
  [-31.03, 32.11],
  [-35.64, 26.62],
  [-28.01, 21.36],
  [-32.05, 15.5],
  [-34.34, 8.14],
  [-35.14, -2.28],
  [-33.22, -12.66],
  [-29.11, -21.45],
  [-24.48, -26.47],
  [-20.01, -29.77],
  [-25.26, -37.36],
  [-17.34, -42.21],
  [-11.65, -44.65],
  [-6.07, -45.68],
  [1.84, -46.1],
  [8.53, -45.52],
  [15.42, -44.1],
  [16.23, -52.46],
  [28.66, -52.6],
  [40.99, -58.6],
  [50.9, -49.9],
  [62.1, -31.2],
  [69.4, -1.0],
  [71.5, 14.0],
];
const RING_TOP = 10;
const WEDGE_TOP = 14;
const CENTRE = 25;
const RADIUS = 20;
const INNER = 18.1;
const CUT = 15.1;

const PHI = (1 + Math.sqrt(5)) / 2;
const VERTICES = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
];
const FACES = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];

/** Triangles of a geodesic sphere with n divisions of each icosahedron edge. */
function geodesic(n, radius) {
  const triangles = [];
  for (const face of FACES) {
    const [a, b, c] = face.map((i) => VERTICES[i]);
    const at = (u, v) =>
      normalize(a.map((x, i) => x + ((b[i] - x) * u) / n + ((c[i] - x) * v) / n)).map(
        (x, i) => x * radius + (i === 1 ? CENTRE : 0),
      );
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n - i; j++) {
        triangles.push([at(i, j), at(i + 1, j), at(i, j + 1)]);
        if (i + j < n - 1) triangles.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
      }
  }
  return triangles;
}
/** The part of a convex polygon above the cut. */
function above(points, y) {
  const kept = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    if (p[1] >= y) kept.push(p);
    if (p[1] >= y !== q[1] >= y) {
      const t = (y - p[1]) / (q[1] - p[1]);
      kept.push([p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t]);
    }
  });
  return kept;
}
/** An open tube between two points; its ends meet other members. */
function tube(out, slot, a, b, radius, sides, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const u = normalize(cross(axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const v = cross(axis, u);
  const at = (p, k) => {
    const t = (k / sides) * Math.PI * 2;
    return p.map((x, i) => x + radius * (u[i] * Math.cos(t) + v[i] * Math.sin(t)));
  };
  for (let k = 0; k < sides; k++)
    quad4(out, slot, at(a, k), at(a, k + 1), at(b, k + 1), at(b, k), color);
}

function dome(out, level) {
  const n = level > 1 ? 4 : 3;
  geodesic(n, level ? INNER : RADIUS - 0.4).forEach((points, i) => {
    const p = above(points, CUT);
    if (p.length < 3) return;
    // Neighbouring panels differ in tone, as the metal does when it mirrors the sky and the shore.
    const color = level ? C.sphere[(i * 7 + (i >> 2)) % 6] : C.far[(i * 3 + (i >> 1)) % 4];
    fan(out, 'panel', p, color);
  });
  if (!level) return;
  const edges = new Map();
  const key = (p) => p.map((v) => Math.round(v * 100)).join();
  for (const [a, b, c] of geodesic(n, RADIUS - 0.12))
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const k = [key(p), key(q)].sort().join('/');
      if (!edges.has(k)) edges.set(k, [p, q]);
    }
  for (const [p, q] of edges.values()) {
    if (p[1] < CUT && q[1] < CUT) continue;
    const [lo, hi] = p[1] < q[1] ? [p, q] : [q, p];
    const t = Math.max(0, (CUT - lo[1]) / (hi[1] - lo[1] || 1));
    tube(
      out,
      'frame',
      lo.map((v, i) => v + (hi[i] - v) * t),
      hi,
      level > 1 ? 0.13 : 0.16,
      level > 1 ? 4 : 3,
      C.tube,
    );
  }
  if (level < 2) return;
  // Short struts hold the open frame off the panelled sphere.
  const seen = new Set();
  for (const face of geodesic(n, RADIUS - 0.12))
    for (const p of face) {
      if (seen.has(key(p)) || p[1] < CUT + 0.6) continue;
      seen.add(key(p));
      const d = normalize([p[0], p[1] - CENTRE, p[2]]);
      tube(
        out,
        'frame',
        d.map((v, i) => v * (INNER - 0.3) + (i === 1 ? CENTRE : 0)),
        p,
        0.09,
        3,
        C.tube,
      );
    }
}

/** Compass bearing of a plan point from the dome, degrees. */
const bearing = ([x, z]) => ((Math.atan2(x, -z) * 180) / Math.PI + 360) % 360;
const polar = (degrees, r, y) => {
  const a = (degrees * Math.PI) / 180;
  return [Math.sin(a) * r, y, -Math.cos(a) * r];
};

/** One bay of the ring wall, by the part of the ring it stands on. */
function ringBay(out, F, u0, u1, side, i, level) {
  const w = u1 - u0;
  const box = (slot, a, b, y0, y1, d, color) => fbox(out, slot, F, a, b, y0, y1, 0.0, d, color);
  // The ground floor: a red wall with dark openings behind the walkway.
  const open = side === 'glass' ? 0.2 : 0.8;
  box('glass', u0 + open, u1 - open, 0.35, 2.7, 0.06, C.dark);
  if (side === 'glass') {
    box('glass', u0, u1, 3.7, level > 1 ? 7.4 : 9.9, 0.08, C.glass[i % 4]);
    if (level > 1) {
      box('cladding', u0, u1, 7.4, 9.9, 0.16, C.white);
      const strip = [C.red, C.blue, C.yellow, C.silver];
      for (let k = 0; k < 4; k++)
        box(
          'cladding',
          u0 + (w * k) / 4,
          u0 + (w * (k + 1)) / 4,
          3.0,
          3.6,
          0.14,
          strip[(k + i) % 4],
        );
      box('frame', u0 + w / 2 - 0.05, u0 + w / 2 + 0.05, 3.7, 7.4, 0.18, C.post);
      box('frame', u0, u1, 5.4, 5.52, 0.18, C.post);
    }
    box('frame', u0 - 0.22, u0 + 0.22, 0, 10.6, 0.5, C.post);
    return;
  }
  if (side === 'red') {
    // Red ribbed wall with a white window panel and two dark solar screens in it.
    if (i % 2) {
      box('cladding', u0 + 0.35, u1 - 0.35, 3.2, 9.6, 0.16, C.white);
      if (level > 1)
        for (const k of [0, 1])
          box(
            'glass',
            u0 + 0.7 + (k * (w - 1.1)) / 2,
            u0 + 0.35 + ((k + 1) * (w - 1.1)) / 2,
            3.7,
            9.2,
            0.24,
            C.solar,
          );
    }
    return;
  }
  // Silver panels with a red bay between every few, some of them coloured.
  if (i % 5 === 4) return;
  box('cladding', u0 + 0.12, u1 - 0.12, 3.1, 9.7, 0.18, i % 3 ? C.silver : C.pale);
  if (level > 1) {
    const accents = [C.yellow, C.red, C.blue, C.pale];
    const y = 4.2 + ((i * 5) % 4);
    box('cladding', u0 + w * 0.22, u0 + w * 0.46, y, y + 1.7, 0.24, accents[i % 4]);
    if (i % 4 === 2) box('glass', u0 + w * 0.55, u1 - 0.4, 3.6, 9.2, 0.26, C.solar);
  }
}

/** Pale panelled wall with a red panel and a low window strip. */
function pale(out, F, i, level) {
  fbox(out, 'cladding', F, 0, F.length, 1.3, RING_TOP + 0.3, -0.3, 0.12, C.pale);
  if (level < 2) return;
  const n = Math.max(1, Math.round(F.length / 6.5));
  const w = F.length / n;
  for (let k = 0; k < n; k++) {
    if (F.length > 6) {
      const color = [C.red, C.yellow, C.silver][(i + k) % 3];
      fbox(out, 'cladding', F, k * w + w * 0.14, k * w + w * 0.38, 4.2, 7.6, 0, 0.22, color);
      fbox(out, 'glass', F, k * w + w * 0.5, k * w + w * 0.9, 3.2, 4, 0, 0.2, C.dark);
    }
    for (const u of [0, w / 2])
      fbox(out, 'frame', F, k * w + u, k * w + u + 0.06, 1.3, RING_TOP, 0, 0.17, C.silver);
  }
}

function podium(out, level) {
  const ring = outwardRing(RING);
  extrude(out, 'ribbed', ring, 0, RING_TOP, C.red, { topSlot: 'roof', topColor: C.roof });
  extrude(out, 'cladding', outwardRing(WEDGE), -3.6, WEDGE_TOP, C.silver, {
    topSlot: 'roof',
    topColor: C.wedgeRoof,
  });
  let bay = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const r = Math.hypot(...middle);
    const at = bearing(middle);
    // The two pale boxes that join the ring to the wing.
    if (
      F.length > 2.2 &&
      (middle[0] > 33.4 || middle[1] < -35.2) &&
      (middle[1] > 14.9 || (middle[1] < -36.2 && middle[0] < 25))
    ) {
      pale(out, F, i, level);
      continue;
    }
    if (F.length < 2.2 || r < 27 || middle[0] > 33 || middle[1] < -40) continue;
    const side = at > 250 || at < 20 ? 'glass' : at > 190 ? 'red' : 'silver';
    if (!level) {
      // From far away: one plain band of glass or of silver panels a wall.
      if (side !== 'red') {
        const [y0, y1, l] = [3.4, 9.7, F.length - 0.5];
        const color = side === 'glass' ? C.glass[0] : C.silver;
        const at = (u, y) => F.P(u, y, 0.2);
        quad4(out, 'cladding', at(0.5, y0), at(l, y0), at(l, y1), at(0.5, y1), color);
      }
      continue;
    }
    const n = Math.max(1, Math.round(F.length / (level > 1 ? 4.6 : 9)));
    for (let k = 0; k < n; k++)
      ringBay(out, F, (F.length * k) / n, (F.length * (k + 1)) / n, side, bay++, level);
  }
  if (!level) return;
  // Roof edge.
  if (level > 1)
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      const x = (ring[i][0] + ring[(i + 1) % ring.length][0]) / 2;
      const z = (ring[i][1] + ring[(i + 1) % ring.length][1]) / 2;
      if (F.length > 1 && Math.hypot(x, z) > 27 && x < 33)
        fbox(out, 'frame', F, 0, F.length, RING_TOP, RING_TOP + 0.45, -0.3, 0.12, C.post);
    }
  // The wing: a red base line, panel accents and the tall green-glass entrance window.
  const wedge = outwardRing(WEDGE);
  let accent = 0;
  for (let i = 0; i < wedge.length; i++) {
    const a = wedge[i];
    const b = wedge[(i + 1) % wedge.length];
    const F = wallFace(a, b);
    const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // Only the walls that look out; the others are joined to the ring.
    if (F.length < 4 || Math.hypot(...middle) < 43) continue;
    fbox(out, 'cladding', F, 0.1, F.length - 0.1, 0.1, 1.1, 0, 0.12, C.darkRed);
    fbox(out, 'frame', F, 0, F.length, WEDGE_TOP - 0.05, WEDGE_TOP + 0.55, -0.35, 0.14, C.pale);
    const at = bearing(middle);
    if (at > 96 && at < 112) continue;
    const n = Math.max(1, Math.round(F.length / 7));
    for (let k = 0; k < n && level > 1; k++, accent++) {
      const w = F.length / n;
      const y = 2.6 + ((accent * 7) % 5) * 1.6;
      const color = [C.red, C.pale, C.yellow, C.slate, C.pale, C.red, C.blue][accent % 7];
      fbox(out, 'cladding', F, k * w + w * 0.2, k * w + w * 0.44, y, y + 2, 0, 0.1, color);
      if (accent % 3 === 1)
        fbox(out, 'glass', F, k * w + w * 0.5, (k + 1) * w - 0.5, 1.7, 3.3, 0, 0.09, C.dark);
      fbox(out, 'frame', F, k * w - 0.05, k * w + 0.05, 1.1, WEDGE_TOP - 0.05, 0, 0.07, C.slate);
    }
  }
  // The tall green-glass entrance window at the southeast end.
  const E = wallFace([64.81, 21.11], [67.69, 9.81]);
  const w = E.length;
  fbox(out, 'glass', E, 1, w - 1, 0.3, 12.2, 0, 0.14, C.glass[0]);
  fbox(out, 'cladding', E, 1.4, w - 1.4, 9.3, 10.6, 0, 0.3, C.white);
  const n = level > 1 ? 6 : 3;
  for (let k = 0; k <= n; k++) {
    const u = 1 + ((w - 2) * k) / n;
    fbox(out, 'frame', E, u - 0.09, u + 0.09, 0.3, 12.2, 0, 0.26, C.slate);
  }
  if (level > 1)
    for (const y of [5.4, 7.6])
      fbox(out, 'frame', E, 1, w - 1, y - 0.07, y + 0.07, 0, 0.24, C.slate);
  fbox(out, 'frame', E, 0.4, w - 0.4, 3.1, 3.45, 0, 2.4, C.white, { bottom: true });
  if (level > 1) stairs(out);
}

/** The open red escape stair on the southwest wall: three flights that fold back on each other. */
function stairs(out) {
  // In front of the wall that stands back between two steps of the mapped ring.
  const F = wallFace([-15.8, 27.66], [-9.2, 30.3]);
  const [u0, u1] = [1.1, F.length - 1.1];
  for (let k = 0; k < 3; k++) {
    const y = 0.1 + k * 3.2;
    const d = 0.75 + (k % 2) * 0.05;
    const [from, to] = k % 2 ? [u1, u0] : [u0, u1];
    // The flight: a sloping plate with its two stringers.
    const at = (u, dy, z) => F.P(u, (u === from ? y : y + 3.2) + dy, z);
    const [l, r] = [u0, u1];
    quad4(out, 'frame', at(l, 0, d + 0.9), at(r, 0, d + 0.9), at(r, 0, d), at(l, 0, d), C.red);
    quad4(
      out,
      'frame',
      at(l, -0.35, d),
      at(r, -0.35, d),
      at(r, -0.35, d + 0.9),
      at(l, -0.35, d + 0.9),
      C.red,
    );
    quad4(
      out,
      'frame',
      at(l, -0.35, d + 0.9),
      at(r, -0.35, d + 0.9),
      at(r, 0, d + 0.9),
      at(l, 0, d + 0.9),
      C.red,
    );
    quad4(out, 'frame', at(r, -0.35, d), at(l, -0.35, d), at(l, 0, d), at(r, 0, d), C.red);
    tube(out, 'frame', at(from, 1, d + 0.85), at(to, 1, d + 0.85), 0.05, 3, C.tube);
    const end = to === u1 ? [u1, F.length] : [0, u0];
    fbox(out, 'frame', F, ...end, y + 3.05, y + 3.2, 0.3, 1.8, C.red, { bottom: true });
  }
  for (const u of [0.1, F.length - 0.1])
    tube(out, 'frame', F.P(u, 0, 1.7), F.P(u, 10, 1.7), 0.09, 4, C.red);
}

/** The guyed masts that stand round the ring from north to southwest. */
function masts(out, level) {
  for (const at of [340, 20, 60, 100, 140, 180, 220]) {
    const top = polar(at, 29, 18.6);
    const sides = level > 1 ? 6 : 3;
    tube(out, 'frame', polar(at, 29, 9.4), [top[0], 19, top[2]], 0.34, sides, C.strut);
    for (const turn of [-17, 17])
      tube(out, 'frame', polar(at + turn, 30.4, 10), top, 0.22, sides, C.strut);
    for (const turn of [-24, 24])
      tube(out, 'frame', polar(at + turn, 14.9, 13.6), top, 0.3, sides, C.strut);
    if (level > 1) {
      tube(out, 'frame', [top[0], 19, top[2]], [top[0], 25, top[2]], 0.07, 3, C.tube);
      const f = [top[0], 0, top[2]];
      const flag = (x0, x1, color) => {
        for (const d of [0.02, -0.02]) {
          const p = [
            [x0, 22.8, d],
            [x1, 22.8, d],
            [x1, 24.7, d],
            [x0, 24.7, d],
          ].map(([x, y, z]) => [f[0] + x, y, f[2] + z]);
          quad4(out, 'cladding', ...(d > 0 ? p : p.reverse()), color);
        }
      };
      flag(0.06, 0.95, C.red);
      flag(0.95, 2.75, C.white);
      flag(2.75, 3.6, C.red);
    }
  }
}

function pier(out, level) {
  extrude(out, 'deck', DECK, -1.1, 0, C.deck, { bottom: level > 0 });
  // The shore end stands on fill; the rest on piles in False Creek.
  if (!level) {
    lathe(
      out,
      'deck',
      [3, 0],
      [
        [-8, 25, 28],
        [-1.1, 25, 28],
      ],
      10,
      C.pile,
      { capTop: false },
    );
    return;
  }
  const deck = outwardRing(DECK);
  const inset = (p, r) => {
    const d = Math.hypot(p[0], p[1]);
    return [(p[0] * (d - r)) / d, (p[1] * (d - r)) / d];
  };
  for (const [step, back] of level > 1
    ? [
        [6.5, 1.4],
        [9, 9],
      ]
    : [[13, 1.4]])
    for (let i = 0; i < deck.length; i++) {
      const a = deck[i];
      const b = deck[(i + 1) % deck.length];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.round(length / step));
      for (let k = 0; k < n; k++) {
        const p = inset([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], back);
        if (p[0] > 40) continue;
        tube(out, 'deck', [p[0], -8, p[1]], [p[0], -1.05, p[1]], 0.48, level > 1 ? 6 : 3, C.pile);
      }
    }
  // The shore side has a wall to the ground.
  const shore = [
    [40, 29.7],
    [71.3, 29.7],
    [71.3, 14],
    [69.1, -1],
    [61.8, -31],
    [50.9, -49],
    [41, -57.8],
    [30, -51],
    [44, -20],
  ];
  extrude(out, 'deck', shore, -8, -1.05, C.pile, { top: false });
  if (level < 2) return;
  // Railing along the water.
  const water = DECK.slice(1, 27);
  for (let i = 0; i + 1 < water.length; i++) {
    const F = wallFace(water[i], water[i + 1]);
    for (const y of [0.55, 1.08])
      fbox(out, 'frame', F, 0, F.length, y, y + 0.07, -0.33, -0.26, C.tube, { bottom: true });
    const n = Math.max(1, Math.round(F.length / 3));
    for (let k = 0; k < n; k++)
      fbox(
        out,
        'frame',
        F,
        (F.length * k) / n,
        (F.length * k) / n + 0.08,
        0,
        1.08,
        -0.34,
        -0.25,
        C.tube,
      );
  }
}

function build(out, level) {
  pier(out, level);
  podium(out, level);
  const sides = level > 1 ? 40 : level ? 24 : 12;
  // The red drum under the sphere and its pale collar.
  lathe(
    out,
    'ribbed',
    [0, 0],
    [
      [RING_TOP - 0.1, 14.5, 14.5],
      [13.1, 14.5, 14.5],
      [14.7, 16.9, 16.9],
    ],
    sides,
    C.red,
    { capTop: false },
  );
  lathe(
    out,
    'cladding',
    [0, 0],
    [
      [14.7, 17.1, 17.1],
      [15.15, 17.1, 17.1],
    ],
    sides,
    C.silver,
  );
  dome(out, level);
  if (level) masts(out, level);
}
/** Every face looks out and no two looks share a plane; the ground below is the water. */
const level = (n, maxTriangles) =>
  layered(
    outward((out) => build(out, n), { grade: -5.4, maxTriangles }),
    { over: ['deck', 'roof', 'ribbed', 'cladding', 'glass', 'frame'], grade: -5.4 },
  );
export const buildMaster = level(2, 16000);
export const buildDistrict = level(1, 4000);
export const buildSkyline = level(0, 1000);
