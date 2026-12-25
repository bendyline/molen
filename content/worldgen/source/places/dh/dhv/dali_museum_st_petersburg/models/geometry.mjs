/**
 * The Dalí Museum, St. Petersburg. Plan in metres from the anchor (x east, z south, heading 0) on
 * the OpenStreetMap ring of way 89139858. A concrete box, and a free form of glass triangles that
 * bulges out of its east wall, ends on the roof and sinks round the northeast corner. Its plan
 * follows the mapped glass parts and the public domain orthophoto, its outline the open
 * photographs of 2026.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Enigma triangular glazing',
    roughness: 0.16,
  },
};
const C = {
  wall: rgb('aaa9a3'),
  wall2: rgb('9d9c96'),
  joint: rgb('86857f'),
  roof: rgb('dcdcd7'),
  well: rgb('8d8f8c'),
  frame: rgb('2a3743'),
  dark: rgb('41535a'),
  base: rgb('aaa69a'),
  // Deep blue panes; the ones that face the sky mirror it.
  glass: ['2e4b6e', '3a5a7e', '274264', '45658a', '34547a', '2b4869'].map(rgb),
  sky: ['a3b6c4', 'b1c1cc', '93a9ba', 'bccad2', '9bb0bf', 'a9bbc8'].map(rgb),
};
/** Published height of the concrete box, 58 ft, and of the glass, 75.5 ft. */
const BOX = 17.7;
const TOP = 23;
const NW = [-26.74, -21.04];
const NE = [13.79, -34.22];
const SE = [27.31, 9.96];
const S = [-8.76, 34.69];
/** Where the main roof ends and the lower south strip begins, from the orthophoto. */
const SW = [-12.6, 22.8];
const FOOT = -1.6;

/**
 * Smooth union of ellipsoids; negative inside. The plan follows the mapped glass parts, the heights
 * follow the photographs of the east side.
 */
const LOBES = [
  // the crest on the roof, along the mapped dome part
  { at: [3.4, 16.6, -11], r: [17, 6.6, 6.6], turn: 0.29 },
  // the bulge over the east wall, widest near the ground and drawn in below
  { at: [17.6, 15.4, -16.4], r: [6.6, 7.4, 5.6], turn: -0.3 },
  { at: [18.4, 7, -17.4], r: [7.6, 8.8, 6.6], turn: -0.3 },
  // the tail that sinks along the east wall to the northeast corner
  { at: [16.8, 4.4, -24.6], r: [6, 6.4, 6.4], turn: -0.3 },
  { at: [13.6, 2.6, -31.4], r: [6.2, 6, 5.6], turn: 0.1 },
  // and on along the north wall
  { at: [2.6, 1.6, -30.6], r: [13, 5.8, 5.8], turn: 0.31 },
  { at: [-7, 0.6, -27], r: [8.4, 4.8, 4], turn: 0.42 },
];
const IGLOO = [{ at: [23.2, 4.2, -2.2], r: [5, 6.9, 5.4], turn: -0.3 }];
/** How softly the ellipsoids run into each other: smaller is softer. */
const SOFT = 4.5;
function field(lobes, p) {
  let sum = 0;
  for (const { at, r, turn } of lobes) {
    const x = p[0] - at[0];
    const z = p[2] - at[2];
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    const u = (x * c - z * s) / r[0];
    const w = (x * s + z * c) / r[2];
    const v = (p[1] - at[1]) / r[1];
    sum += Math.exp(-SOFT * (Math.sqrt(u * u + v * v + w * w) - 1));
  }
  return -Math.log(sum + 1e-12) / SOFT;
}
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
/** The box as a test: how far a point lies inside its walls and roof. */
const RING = outwardRing([NW, NE, SE, S]);
const EDGES = RING.map((a, i) => wallFace(a, RING[(i + 1) % RING.length]));
const inBox = (p, margin) =>
  p[1] < BOX - margin &&
  EDGES.every(
    ({ origin, normal }) =>
      (p[0] - origin[0]) * normal[0] + (p[2] - origin[1]) * normal[1] < -margin,
  );

/** Triangles of the glass skin: rays from a centre inside the form meet its surface. */
function skin(lobes, centre, n, top) {
  const hit = (d) => {
    let lo = 0;
    let hi = 40;
    // The last crossing along the ray, so that the crest on the roof is reached.
    for (let t = 40; t > 0; t -= 0.5)
      if (
        field(
          lobes,
          centre.map((v, i) => v + d[i] * t),
        ) < 0
      ) {
        lo = t;
        hi = t + 0.5;
        break;
      }
    for (let k = 0; k < 20; k++) {
      const mid = (lo + hi) / 2;
      if (
        field(
          lobes,
          centre.map((v, i) => v + d[i] * mid),
        ) < 0
      )
        lo = mid;
      else hi = mid;
    }
    const p = centre.map((v, i) => v + d[i] * lo);
    return [p[0], Math.min(top, p[1]), p[2]];
  };
  // One shared point a corner, so that the skin can be evened out below.
  const points = [];
  const ids = new Map();
  const list = [];
  for (const face of FACES) {
    const [a, b, c] = face.map((i) => VERTICES[i]);
    const at = (u, v) => {
      const d = normalize(a.map((x, i) => x + ((b[i] - x) * u) / n + ((c[i] - x) * v) / n));
      const key = d.map((x) => Math.round(x * 1e4)).join();
      if (!ids.has(key)) {
        ids.set(key, points.length);
        points.push(hit(d));
      }
      return ids.get(key);
    };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n - i; j++) {
        list.push([at(i, j), at(i + 1, j), at(i, j + 1)]);
        if (i + j < n - 1) list.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
      }
  }
  const near = points.map(() => new Set());
  for (const [a, b, c] of list) {
    near[a].add(b).add(c);
    near[b].add(a).add(c);
    near[c].add(a).add(b);
  }
  // Move every point to the middle of its neighbours and back to the surface, some times over.
  for (let step = 0; step < 9; step++) {
    const next = points.map((p, i) => {
      // Far neighbours pull a little more, so that the points reach into the long ends.
      const m = [0, 0, 0];
      let sum = 0;
      for (const k of near[i]) {
        const w = 0.2 + Math.hypot(...points[k].map((v, a) => v - p[a]));
        sum += w;
        for (let a = 0; a < 3; a++) m[a] += points[k][a] * w;
      }
      for (let a = 0; a < 3; a++) m[a] /= sum;
      let q = p.map((v, a) => v + (m[a] - v) * 0.4);
      for (let k = 0; k < 6; k++) {
        const f = field(lobes, q);
        const e = 0.02;
        const g = [0, 1, 2].map(
          (a) =>
            (field(
              lobes,
              q.map((v, b) => v + (a === b ? e : 0)),
            ) -
              f) /
            e,
        );
        const gg = g[0] ** 2 + g[1] ** 2 + g[2] ** 2 || 1;
        // Short steps: far from the surface the field is not linear.
        const d = Math.max(-0.6, Math.min(0.6, f / Math.sqrt(gg))) / Math.sqrt(gg);
        q = q.map((v, a) => v - g[a] * d);
      }
      return q;
    });
    points.splice(0, points.length, ...next);
  }
  const high = points.map(([x, y, z]) => [x, Math.min(top, y), z]);
  return list
    .map((t) => t.map((i) => high[i]))
    .filter((t) => t.some((p) => p[1] > FOOT) && !t.every((p) => inBox(p, 0.05)));
}
function rod(out, a, b, radius, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const u = normalize(cross(axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const v = cross(axis, u);
  const at = (p, k) => {
    const t = (k / 3) * Math.PI * 2;
    return p.map((x, i) => x + radius * (u[i] * Math.cos(t) + v[i] * Math.sin(t)));
  };
  for (let k = 0; k < 3; k++)
    quad4(out, 'frame', at(a, k), at(a, k + 1), at(b, k + 1), at(b, k), color);
}
function glass(out, triangles, bars) {
  const edges = new Map();
  const key = (p) => p.map((v) => Math.round(v * 200)).join();
  triangles.forEach(([a, b, c], i) => {
    const n = normalize(
      cross(
        b.map((v, k) => v - a[k]),
        c.map((v, k) => v - a[k]),
      ),
    );
    const tones = Math.abs(n[1]) > 0.42 && a[1] > 9 ? C.sky : C.glass;
    tri(out, 'glass', a, b, c, tones[(i * 5 + (i >> 2)) % 6]);
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const k = [key(p), key(q)].sort().join('/');
      if (!edges.has(k)) edges.set(k, [p, q]);
    }
  });
  if (bars)
    for (const [p, q] of edges.values())
      if (Math.max(p[1], q[1]) > 0 && !(inBox(p, 0.3) && inBox(q, 0.3)))
        rod(out, p, q, bars, C.frame);
}

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function box(out, level) {
  extrude(out, 'concrete', [NW, NE, SE, SW], FOOT, BOX, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  // The south strip under its own lower roof.
  const strip = [SW, SE, S];
  extrude(out, 'concrete', strip, FOOT, BOX - 2.2, C.wall2, { topSlot: 'roof', topColor: C.roof });
  if (!level) return;
  // Parapet of the main roof.
  const main = outwardRing([NW, NE, SE, SW]);
  for (let i = 0; i < 4; i++) {
    const F = wallFace(main[i], main[(i + 1) % 4]);
    fbox(out, 'concrete', F, 0, F.length, BOX - 0.02, BOX + 0.35, -0.45, 0, C.wall2);
  }
  // Equipment well on the strip, plant and the long rooflight along the north side.
  const at = (u, v) => lerp(lerp(NW, NE, u), lerp(SW, SE, u), v);
  const flat = (corners, y0, y1, slot, color) => extrude(out, slot, corners, y0, y1, color);
  flat(
    [at(0.12, 0.13), at(0.84, 0.13), at(0.84, 0.18), at(0.12, 0.18)],
    BOX,
    BOX + 0.75,
    'roof',
    C.wall2,
  );
  const wells = [
    lerp(SW, S, 0.3),
    lerp(SW, S, 0.85),
    lerp(lerp(SW, S, 0.85), SE, 0.09),
    lerp(lerp(SW, S, 0.3), SE, 0.24),
  ];
  flat(wells, BOX - 2.2, BOX - 1.7, 'roof', C.well);
  if (level < 2) return;
  for (const [u, v] of [
    [0.2, 0.62],
    [0.32, 0.86],
    [0.2, 0.9],
    [0.9, 0.85],
    [0.78, 0.94],
    [0.33, 0.45],
  ])
    flat(
      [at(u, v), at(u + 0.035, v), at(u + 0.035, v + 0.03), at(u, v + 0.03)],
      BOX,
      BOX + 0.9,
      'roof',
      C.well,
    );
  // Formwork: three lifts and the panel joints of the exposed concrete.
  const ring = outwardRing([NW, NE, SE, S]);
  for (let i = 0; i < 4; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 4]);
    const low = Math.abs(F.normal[1]) > 0 && F.normal[1] > 0.3;
    const top = low ? BOX - 2.2 : BOX;
    for (const y of [5.9, 11.8])
      fbox(out, 'concrete', F, 0.05, F.length - 0.05, y - 0.05, y + 0.05, 0, 0.035, C.joint);
    const n = Math.round(F.length / 6);
    for (let k = 1; k < n; k++) {
      const u = (F.length * k) / n;
      fbox(out, 'concrete', F, u - 0.05, u + 0.05, 0, top - 0.05, 0, 0.035, C.joint);
    }
  }
  // The tall slot in the west wall with its stair windows.
  const W = wallFace(NW, S);
  const F = W.normal[0] < 0 ? W : wallFace(S, NW);
  const u = F.normal === W.normal ? 23.2 : F.length - 23.2;
  fbox(out, 'glass', F, u - 0.9, u + 0.9, 0.3, BOX - 1, 0, 0.06, C.dark);
  // Service doors on the south side.
  const south = wallFace(S, SE);
  fbox(out, 'glass', south, 12, 17, 0.1, 4, 0, 0.06, C.dark);
  fbox(out, 'glass', south, 24, 26, 0.1, 2.8, 0, 0.06, C.dark);
}

function build(out, level) {
  box(out, level);
  const n = [4, 6, 11][level];
  const bars = [0, 0.09, 0.075][level];
  glass(out, skin(LOBES, [10.5, 10, -23], n, TOP), bars);
  glass(out, skin(IGLOO, [22.4, 4, -2], [2, 3, 5][level], TOP), bars);
}
const level = (n, maxTriangles) =>
  layered(
    outward((out) => build(out, n), { grade: -0.5, maxTriangles }),
    {
      over: ['base', 'roof', 'concrete', 'glass', 'frame'],
      grade: -0.5,
    },
  );
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(2, 16000);
