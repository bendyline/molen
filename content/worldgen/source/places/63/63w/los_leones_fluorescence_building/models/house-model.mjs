/** Whole six-telescope building on the native outline, with an estimated radial roof. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82, metallic: 0.2 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.2 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.97, metallic: 0 },
};
const colors = {
  wall: rgb('e0e4e4'),
  roof: rgb('78899d'),
  trim: rgb('aab9c7'),
  foundation: rgb('a8a79a'),
};
export const componentEvidence = [];
function face(o, k, p, n, tint = colors[k]) {
  let v = normalFor(...p);
  if (n && v.reduce((s, a, i) => s + a * n[i], 0) < 0) {
    p = [...p].reverse();
    v = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, v, (q) => [q[0], q[1]], tint);
}
function cap(o, k, r, y, up) {
  const b = new MeshBufferBuilder();
  if (
    !b.addCap(
      k,
      'palette:#ffffff',
      r,
      [],
      (p) => (typeof y === 'function' ? y(p) : y),
      [0, up, 0],
      (p) => p,
      colors[k],
    )
  )
    throw Error('Invalid FD roof cap');
  const m = b.finalize();
  for (let i = 0; i < m.indices.length; i += 3)
    face(
      o,
      k,
      Array.from(m.indices.slice(i, i + 3)).map((j) =>
        Array.from(m.positions.slice(j * 3, j * 3 + 3)),
      ),
      [0, up, 0],
    );
}
const eaveHeight = P.roofCrown.eaveHeight;
const strut = (o, k, a, b, w = 0.06, tint = colors[k]) => beam(o, k, a, b, w, w, tint);

function buildRoof(o, ring, lod) {
  const { center, scale, height, railHeight } = P.roofCrown;
  const crown = ring.map(([x, z]) => [
    center[0] + (x - center[0]) * scale,
    center[1] + (z - center[1]) * scale,
  ]);
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % ring.length;
    const [a, b] = [ring[i], ring[next]].map((p) => [p[0], eaveHeight, p[1]]);
    const [c, d] = [crown[i], crown[next]].map((p) => [p[0], height, p[1]]);
    face(o, 'roof', [a, b, d, c], [0, 1, 0]);
  }
  cap(o, 'roof', crown, height, 1);

  const rail = crown.slice(1, 9);
  const railTint = rgb('e8ebea');
  for (const [i, [x, z]] of rail.entries()) {
    strut(o, 'trim', [x, height, z], [x, height + railHeight, z], 0.065, railTint);
    const next = rail[i + 1];
    if (!next) continue;
    strut(
      o, 'trim', [x, height + railHeight, z], [next[0], height + railHeight, next[1]], 0.065, railTint,
    );
    if (lod >= 2) {
      const midRail = height + railHeight * 0.48;
      strut(o, 'trim', [x, midRail, z], [next[0], midRail, next[1]], 0.04, railTint);
    }
  }
}

function wallPatch(o, k, c, u, n, width, y0, y1, depth = 0.06, tint = colors[k]) {
  const p = (s, y, d) => [c[0] + s * u[0] + d * n[0], y, c[1] + s * u[1] + d * n[1]],
    w = width / 2,
    a = [p(-w, y0, 0), p(w, y0, 0), p(w, y1, 0), p(-w, y1, 0)],
    b = [p(-w, y0, depth), p(w, y0, depth), p(w, y1, depth), p(-w, y1, depth)];
  face(o, k, a, [-n[0], 0, -n[1]], tint);
  face(o, k, b, [n[0], 0, n[1]], tint);
  for (let j = 0; j < 4; j++) face(o, k, [a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j]], null, tint);
}
export function buildHouse(o, f, lod = 3) {
  componentEvidence.length = 0;
  const r = P.nativeRing,
    sign = Math.sign(
      r.reduce((s, p, i) => {
        const q = r[(i + 1) % r.length];
        return s + p[0] * q[1] - p[1] * q[0];
      }, 0),
    );
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length],
      n = [(b[1] - a[1]) * sign, 0, -(b[0] - a[0]) * sign];
    face(
      o,
      'foundation',
      [
        [a[0], P.foundationBottom, a[1]],
        [b[0], P.foundationBottom, b[1]],
        [b[0], P.floor, b[1]],
        [a[0], P.floor, a[1]],
      ],
      n,
    );
    face(
      o,
      'wall',
      [
        [a[0], P.floor, a[1]],
        [b[0], P.floor, b[1]],
        [b[0], eaveHeight, b[1]],
        [a[0], eaveHeight, a[1]],
      ],
      n,
    );
    if (lod >= 1)
      strut(o, 'trim', [a[0], eaveHeight + 0.035, a[1]], [b[0], eaveHeight + 0.035, b[1]], 0.1);
  }
  cap(o, 'foundation', r, P.foundationBottom, -1);
  cap(o, 'foundation', r, P.floor, 1);
  buildRoof(o, r, lod);
  const edges = r.slice(0, -1).map((a, i) => {
      const b = r[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
        n = [u[1] * sign, -u[0] * sign];
      return { a, b, L, u, n };
    }),
    total = edges.reduce((s, e) => s + e.L, 0),
    bays = [];
  for (let i = 0; i < 6; i++) {
    let t = ((i + 0.5) * total) / 6,
      e;
    for (const q of edges) {
      e = q;
      if (t <= q.L) break;
      t -= q.L;
    }
    const shutterClearance = (P.shutterWidth + 0.24) * 0.5 + 0.26;
    t = Math.max(shutterClearance, Math.min(t, e.L - shutterClearance));
    const c = [e.a[0] + t * e.u[0] + 0.045 * e.n[0], e.a[1] + t * e.u[1] + 0.045 * e.n[1]],
      u = e.u,
      n = e.n;
    wallPatch(
      o,
      'trim',
      c,
      u,
      n,
      P.shutterWidth + 0.24,
      P.shutterBottom - 0.12,
      P.shutterTop + 0.12,
      0.08,
      rgb('8796a0'),
    );
    for (const s of [-1, 1]) {
      const p = [
        c[0] + ((s * P.shutterWidth) / 4) * u[0] + 0.09 * n[0],
        c[1] + ((s * P.shutterWidth) / 4) * u[1] + 0.09 * n[1],
      ];
      wallPatch(
        o,
        'trim',
        p,
        u,
        n,
        P.shutterWidth / 2 - 0.02,
        P.shutterBottom,
        P.shutterTop,
        0.04,
        rgb('cfcac0'),
      );
      const postOffset = s * (P.shutterWidth * 0.5 + 0.2);
      const post = [c[0] + postOffset * u[0], c[1] + postOffset * u[1]];
      wallPatch(o, 'trim', post, u, n, 0.16, P.floor, eaveHeight - 0.04, 0.07);
    }
    if (lod >= 2) {
      for (const s of [-1, 1]) {
        const a = [c[0] + s * 0.11 * u[0] + 0.15 * n[0], 2.5, c[1] + s * 0.11 * u[1] + 0.15 * n[1]];
        strut(o, 'trim', a, [a[0], 2.8, a[2]], 0.035, rgb('68756f'));
      }
      for (let j = 1; j < 5; j++) {
        const y = P.shutterBottom + ((P.shutterTop - P.shutterBottom) * j) / 5,
          a = [
            c[0] - 0.5 * P.shutterWidth * u[0] + 0.145 * n[0],
            y,
            c[1] - 0.5 * P.shutterWidth * u[1] + 0.145 * n[1],
          ],
          b = [
            c[0] + 0.5 * P.shutterWidth * u[0] + 0.145 * n[0],
            y,
            c[1] + 0.5 * P.shutterWidth * u[1] + 0.145 * n[1],
          ];
        strut(o, 'trim', a, b, 0.018, rgb('a7afa7'));
      }
    }
    bays.push({ center: c, edgeDirection: u, outward: n });
  }
  const a = r.at(-1),
    b = r[0],
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [u[1] * sign, -u[0] * sign],
    c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  wallPatch(o, 'trim', c, u, n, 1.8, P.floor, 2.7, 0.11, rgb('929f99'));
  if (lod >= 1) {
    for (const s of [-1, 1])
      wallPatch(
        o,
        'trim',
        [c[0] + s * 8 * u[0], c[1] + s * 8 * u[1]],
        u,
        n,
        1.4,
        1.5,
        2.4,
        0.08,
        rgb('78867d'),
      );
  }
  if (lod >= 2) {
    for (const i of [1, 3, 5, 7, 9]) {
      const p = r[i];
      strut(o, 'trim', [p[0], P.floor, p[1]], [p[0], eaveHeight, p[1]], 0.055, rgb('d0d2c6'));
    }
  }
  componentEvidence.push({
    lod,
    nativeCorners: 11,
    wholeBuilding: true,
    completeRoof: true,
    raisedRoofCrown: true,
    allOuterWalls: true,
    telescopeBays: 6,
    closedDaylightShutters: true,
    rearEntry: true,
    bays,
    notWholeObservatoryProxy: true,
  });
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/' + P.cell + '/' + P.model,
  camera = [42, 24, 47],
  look = [0, 2.8, 3];
export const houseModel = {
  id: P.model,
  key: P.model,
  cell: P.cell,
  title: P.title,
  recipe: 'house-model.mjs',
  surfaces,
  build: buildHouse,
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-002.PROGRESS.md',
  brief:
    'Los Leones fluorescence building on its named eleven-corner footprint, with six closed telescope bays and a raised, railed roof crown. Open 2024 exterior photographs corroborate the roof profile and relative palette of this approximate 2018 phase.',
  camera,
  lookAt: look,
  portableGroundY: -0.63,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'plaster_lime',
    'metal_standing_seam',
    'metal_painted',
    'concrete_plain',
  ],
  qaCameras: [
    { name: 'whole-six-telescope-curved-facade', position: [7, 12, 53], lookAt: [0, 3.0, 4] },
    { name: 'whole-backwall-roof-service-entry', position: [-34, 20, -38], lookAt: [0, 2.7, 2] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-six-bay-building-' + reviewLod,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: root + '/models/house-model.mjs',
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 0.25,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.15, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.07, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.001, surfaces },
    },
  },
  limitations: [
    'The named 2011 OpenStreetMap footprint and terrain datum retain their original fit for the approximate 2018 phase. Local ground and vertical registration remain unsurveyed.',
    'Tobias Schulz’s 2024 photos support the blue-gray radial roof, pale raised railing, light gray walls, light blue-gray posts and beige-gray closed shutters. Roof crown dimensions and rear shape, exact finish and reflectance, shutter size and bay detail are estimates.',
    'The six closed bays represent the daylight state. The interior, adjacent tower, LIDAR and other atmospheric equipment are separate from the building.',
  ],
  sourceLicense:
    'Original procedural geometry under the repository license. OpenStreetMap contributors provide the native numerical footprint under ODbL 1.0. Exterior review references two Tobias Schulz photographs (CC BY-SA 4.0); see qa.json for attribution.',
};
