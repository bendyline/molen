/** Whole Malek Timcheh; exact native outline, explicitly estimated roof/facade. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url))),
  R = P.nativeRing;
export const surfaces = {
  wall: { slot: 'wall', graph: 'brick', roughness: 0.95, metallic: 0 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.98, metallic: 0 },
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.96, metallic: 0 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.9, metallic: 0 },
  tile: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.6, metallic: 0 },
  glass: { slot: 'window', graph: 'metal_painted', roughness: 0.3, metallic: 0 },
};
const colors = {
  wall: rgb('bf9b73'),
  roof: rgb('c4ae8a'),
  base: rgb('ad9974'),
  door: rgb('544635'),
  tile: rgb('5b8f98'),
  glass: rgb('b9ccd2'),
};
export const componentEvidence = [];
function face(o, k, p, n, tint = colors[k]) {
  let no = normalFor(...p);
  if (n && no.reduce((s, v, i) => s + v * n[i], 0) < 0) {
    p = [...p].reverse();
    no = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, no, (q) => [q[0], q[1]], tint);
}
function cap(o, k, outer, holes, y, up) {
  const b = new MeshBufferBuilder();
  if (
    !b.addCap(
      k,
      'palette:#ffffff',
      outer,
      holes,
      () => y,
      [0, up, 0],
      (p) => p,
      colors[k],
    )
  )
    throw Error('Invalid whole Malek Timcheh cap');
  const m = b.finalize();
  for (let i = 0; i < m.indices.length; i += 3) {
    const pts = Array.from(m.indices.slice(i, i + 3)).map((j) =>
      Array.from(m.positions.slice(j * 3, j * 3 + 3)),
    );
    const a = pts[1].map((v, k) => v - pts[0][k]),
      b = pts[2].map((v, k) => v - pts[0][k]);
    // Aligned polygon-hole bridges can collapse only after Float32 encoding.
    // Discard those zero-area faces without changing any roof or native control.
    if (
      Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]) <
      1e-10
    )
      continue;
    face(o, k, pts, [0, up, 0]);
  }
}
const area = (r) =>
  r.reduce((s, a, i) => {
    const b = r[(i + 1) % r.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0);
function walls(o, k, r, y0, y1, inside = false, skip = []) {
  const sign = Math.sign(area(r)) * (inside ? -1 : 1);
  for (let i = 0; i < r.length; i++) {
    if (skip.includes(i)) continue;
    const a = r[i],
      b = r[(i + 1) % r.length];
    face(
      o,
      k,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      [(b[1] - a[1]) * sign, 0, -(b[0] - a[0]) * sign],
    );
  }
}
function local(a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  return {
    L,
    t,
    point: (u, y, n = 0) => [a[0] + t[0] * u - t[1] * n, y, a[1] + t[1] * u + t[0] * n],
  };
}
function blockOn(o, k, a, b, u0, u1, y0, y1, n0, n1) {
  const p = local(a, b).point;
  const r = [
    [u0, n0],
    [u1, n0],
    [u1, n1],
    [u0, n1],
  ].map(([u, n]) => p(u, 0, n));
  const rr = r.map((p) => [p[0], p[2]]);
  walls(o, k, rr, y0, y1);
  cap(o, k, rr, [], y0, -1);
  cap(o, k, rr, [], y1, 1);
}
/** A dome of its own size: `light` is the share of its radius that the roof light takes. */
function dome(o, c, lod, { radius, rise, base, light, glazed = false }) {
  const N = [6, 8, 10, 16][lod],
    K = [1, 2, 3, 4][lod],
    // From a block away a small roof light cannot be seen: the dome ends in a flat, closed top.
    tmax = Math.acos(glazed ? light : ([0.55, 0.3][lod] ?? light)),
    point = (j, i, inner = false) => {
      const t = (tmax * j) / K,
        a = (2 * Math.PI * i) / N,
        r = radius * Math.cos(t);
      return [
        c[0] + r * Math.cos(a),
        base + rise * Math.sin(t) - (inner ? 0.12 : 0),
        c[1] + r * Math.sin(a),
      ];
    };
  for (let j = 0; j < K; j++)
    for (let i = 0; i < N; i++) {
      const pts = [point(j, i), point(j, i + 1), point(j + 1, i + 1), point(j + 1, i)],
        mid = pts.reduce((a, p) => a.map((v, k) => v + p[k] / 4), [0, 0, 0]);
      face(o, 'roof', pts, [mid[0] - c[0], Math.max(0.3, mid[1] - base), mid[2] - c[1]]);
      if (lod > 1)
        face(
          o,
          'wall',
          [
            point(j, i, true),
            point(j + 1, i, true),
            point(j + 1, i + 1, true),
            point(j, i + 1, true),
          ],
          [-(mid[0] - c[0]), -0.4, -(mid[2] - c[1])],
        );
    }
  const top = Array.from({ length: N }, (_, i) => point(K, i));
  if (glazed) {
    // The glazed roof light: a low pyramid over the opening, with the sky's brightness from below.
    const tip = [c[0], base + rise + 0.45, c[1]];
    for (let i = 0; i < N; i++) {
      face(o, 'glass', [top[i], top[(i + 1) % N], tip], [0, 1, 0]);
      if (lod > 1)
        face(
          o,
          'tile',
          [point(K, i), point(K, i + 1), point(K, i + 1, true), point(K, i, true)],
          [c[0] - top[i][0], 0, c[1] - top[i][2]],
        );
    }
    if (lod > 1) face(o, 'glass', top, [0, -1, 0], rgb('e6eff2'));
    return;
  }
  if (lod < 2) {
    face(o, 'roof', top, [0, 1, 0]);
    return;
  }
  for (let i = 0; i < N; i++)
    face(
      o,
      'base',
      [point(K, i), point(K, i + 1), point(K, i + 1, true), point(K, i, true)],
      [0, 1, 0],
    );
}

const HALL = P.estimatedHall,
  CEILING = P.hallTop - 0.15,
  FRONT_TOP = P.roofTop - 0.05;
/** Two floors of arches with wooden fronts on each side of the hall, after open photographs. */
function hallFronts(o, lod) {
  for (let e = 0; e < HALL.length; e++) {
    const a = HALL[e],
      b = HALL[(e + 1) % HALL.length],
      { L, t, point: pt } = local(a, b),
      n = [-t[1], 0, t[0]],
      bays = Math.round(L / 3.3),
      back = -P.galleryDepth;
    // The recesses of the upper floor stand on the lower ones.
    face(
      o,
      'base',
      [
        pt(0, P.secondFloor, 0),
        pt(L, P.secondFloor, 0),
        pt(L, P.secondFloor, back),
        pt(0, P.secondFloor, back),
      ],
      [0, 1, 0],
    );
    for (const y of [P.floor, P.secondFloor]) {
      // The upper fronts end just under the roof surface.
      const top = Math.min(y + 3, FRONT_TOP);
      for (let bay = 0; bay < bays; bay++) {
        const lo = (L * bay) / bays,
          hi = (L * (bay + 1)) / bays,
          left = lo + 0.28,
          right = hi - 0.28,
          w = right - left;
        // One pillar on each side of every arch; two bays share the pillar between them.
        if (bay === 0) blockOn(o, 'wall', a, b, lo, left, y, top, back, 0);
        blockOn(o, 'wall', a, b, right, bay === bays - 1 ? hi : hi + 0.28, y, top, back, 0);
        const parts = lod === 2 ? 5 : 7,
          arch = (t) =>
            y + 1.55 + 0.95 * (0.5 * (1 - Math.abs(2 * t - 1)) + 0.5 * Math.sin(Math.PI * t)),
          curve = Array.from({ length: parts + 1 }, (_, i) => [
            left + (w * i) / parts,
            arch(i / parts),
          ]);
        face(
          o,
          'door',
          [pt(left, y, back), pt(right, y, back), pt(right, y + 2.6, back), pt(left, y + 2.6, back)],
          n,
          rgb('6d4a35'),
        );
        for (let i = 0; i < parts; i++) {
          const [ua, ya] = curve[i],
            [ub, yb] = curve[i + 1];
          face(o, 'wall', [pt(ua, ya), pt(ub, yb), pt(ub, top), pt(ua, top)], n);
          face(o, 'wall', [pt(ua, ya), pt(ua, ya, back), pt(ub, yb, back), pt(ub, yb)], [0, -1, 0]);
          beam(
            o,
            'tile',
            pt(ua, ya + 0.06, 0.025),
            pt(ub, yb + 0.06, 0.025),
            0.12,
            0.09,
            colors.tile,
          );
        }
        // The door or window in the wooden front.
        const mid = (left + right) / 2;
        for (const x of [-0.72, 0, 0.72])
          face(
            o,
            'door',
            [
              pt(mid + x - 0.28, y + 0.1, back + 0.03),
              pt(mid + x + 0.28, y + 0.1, back + 0.03),
              pt(mid + x + 0.28, y + 1.5, back + 0.03),
              pt(mid + x, y + 1.72, back + 0.03),
              pt(mid + x - 0.28, y + 1.5, back + 0.03),
            ],
            n,
            rgb('3b2a20'),
          );
      }
    }
    blockOn(o, 'tile', a, b, 0, L, P.secondFloor - 0.35, P.secondFloor + 0.05, -0.05, 0.05);
  }
}
/** The part of the hall that rises over the roof, with lattice windows and three large domes. */
function raisedHall(o, lod) {
  const inside = lod > 1;
  walls(o, 'wall', HALL, P.roofTop, P.hallTop);
  if (inside) walls(o, 'wall', HALL, FRONT_TOP, CEILING, true);
  const N = [6, 8, 10, 16][lod],
    holes = P.hallDomes.map(({ center: c, radius: r }) =>
      Array.from({ length: N }, (_, i) => [
        c[0] + r * Math.cos((i * 2 * Math.PI) / N),
        c[1] + r * Math.sin((i * 2 * Math.PI) / N),
      ]),
    );
  cap(o, 'roof', HALL, inside ? holes : [], P.hallTop, 1);
  if (inside) cap(o, 'wall', HALL, holes, CEILING, -1);
  for (const { center, radius, rise } of P.hallDomes) {
    dome(o, center, lod, { radius, rise, base: P.hallTop, light: P.roofLightShare, glazed: true });
    // The edge between the ceiling and the dome.
    if (inside)
      for (let i = 0; i < N; i++) {
        const q = (j, y) => {
          const a = (2 * Math.PI * j) / N;
          return [center[0] + radius * Math.cos(a), y, center[1] + radius * Math.sin(a)];
        };
        const m = q(i + 0.5, 0);
        face(
          o,
          'tile',
          [q(i, CEILING), q(i + 1, CEILING), q(i + 1, P.hallTop), q(i, P.hallTop)],
          [center[0] - m[0], 0, center[1] - m[2]],
        );
      }
  }
  if (lod === 0) return;
  for (let e = 0; e < HALL.length; e++) {
    const a = HALL[e],
      b = HALL[(e + 1) % HALL.length],
      { L, t, point: pt } = local(a, b),
      n = [-t[1], 0, t[0]],
      bays = Math.round(L / 3.3);
    for (let bay = 0; bay < bays; bay++) {
      const u = (L * (bay + 0.5)) / bays,
        [low, high] = [P.roofTop + 0.35, P.hallTop - 0.3],
        shape = (d) => [
          pt(u - 0.75, low, d),
          pt(u + 0.75, low, d),
          pt(u + 0.75, low + 0.6, d),
          pt(u, high, d),
          pt(u - 0.75, low + 0.6, d),
        ];
      // `local` puts positive offsets inside the hall.
      face(
        o,
        'glass',
        shape(-0.04),
        n.map((v) => -v),
        rgb('5c6b6e'),
      );
      if (inside) face(o, 'glass', shape(0.04), n, rgb('dfe9ea'));
    }
  }
}

/** The eight-sided pool in the middle of the hall. */
function pool(o) {
  const ring = (r) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI * (2 * i + 1)) / 8;
      return [r * Math.cos(a), r * Math.sin(a)];
    });
  walls(o, 'base', ring(1.7), P.floor, P.floor + 0.4);
  walls(o, 'tile', ring(1.45), P.floor + 0.25, P.floor + 0.4, true);
  cap(o, 'base', ring(1.7), [ring(1.45)], P.floor + 0.4, 1);
  cap(o, 'glass', ring(1.45), [], P.floor + 0.25, 1);
}

export function buildHouse(o, _f, lod = 3) {
  componentEvidence.length = 0;
  const N = [6, 8, 10, 16][lod],
    small = {
      radius: P.vaultRadius,
      rise: P.vaultRise,
      base: P.vaultBase,
      light: P.oculusRadius / P.vaultRadius,
    },
    holes =
      lod < 2
        ? []
        : P.vaultCentres.map((c) =>
            Array.from({ length: N }, (_, i) => [
              c[0] + P.vaultRadius * Math.cos((i * 2 * Math.PI) / N),
              c[1] + P.vaultRadius * Math.sin((i * 2 * Math.PI) / N),
            ]),
          );
  walls(o, 'base', R, P.foundationBottom, P.floor);
  cap(o, 'base', R, [], P.foundationBottom, -1);
  cap(o, 'base', R, [], P.floor, 1);
  walls(o, 'wall', R, P.floor, P.roofTop);
  cap(o, 'roof', R, [HALL, ...holes], P.roofTop, 1);
  raisedHall(o, lod);
  // Nobody can look into the hall from a block away.
  if (lod > 1) {
    hallFronts(o, lod);
    pool(o);
  }
  for (const c of P.vaultCentres) dome(o, c, lod, small);
  let entries = 0;
  const sg = Math.sign(area(R));
  for (let i = 0; i < R.length; i++) {
    const a = R[i],
      b = R[(i + 1) % R.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n = [u[1] * sg, -u[0] * sg],
      pt = (t, y, depth = 0.04) => [
        a[0] + u[0] * t + n[0] * depth,
        y,
        a[1] + u[1] * t + n[1] * depth,
      ];
    if (lod > 0)
      beam(
        o,
        'roof',
        pt(0, P.parapetTop - 0.11, 0),
        pt(L, P.parapetTop - 0.11, 0),
        0.22,
        0.22,
        colors.roof,
      );
    if (L < 12) continue;
    const t = L * 0.5,
      w = Math.min(3.4, L * 0.3),
      count = [2, 4, 6, 10][lod],
      curve = Array.from({ length: count + 1 }, (_, j) => {
        const s = j / count;
        return [
          -w / 2 + w * s,
          1.7 + 0.8 * (1 - Math.abs(2 * s - 1)) * 0.5 + 0.8 * Math.sin(Math.PI * s) * 0.5,
        ];
      }),
      poly = [
        pt(t - w / 2, P.floor + 0.08),
        ...curve.map(([x, y]) => pt(t + x, y)),
        pt(t + w / 2, P.floor + 0.08),
      ];
    face(o, 'door', poly, [n[0], 0, n[1]]);
    entries++;
    if (lod >= 1) {
      for (const x of [-w / 2, w / 2])
        beam(
          o,
          'base',
          pt(t + x, P.floor + 0.05, 0.09),
          pt(t + x, 1.7, 0.09),
          0.18,
          0.14,
          colors.base,
        );
      for (let j = 1; j < curve.length; j++)
        beam(
          o,
          'base',
          pt(t + curve[j - 1][0], curve[j - 1][1] + 0.1, 0.09),
          pt(t + curve[j][0], curve[j][1] + 0.1, 0.09),
          0.18,
          0.14,
          colors.base,
        );
    }
    if (lod >= 2) {
      const bays = Math.floor(L / 7);
      for (let j = 1; j < bays; j++) {
        const v = (L * j) / bays;
        if (Math.abs(v - t) < w / 2 + 0.3) continue;
        beam(
          o,
          'wall',
          pt(v, P.floor + 0.1, 0.05),
          pt(v, P.roofTop - 0.2, 0.05),
          0.22,
          0.16,
          rgb('a17e56'),
        );
      }
      if (lod === 3)
        for (const x of [-0.65, 0, 0.65])
          beam(o, 'door', pt(t + x, 0.5, 0.1), pt(t + x, 2.5, 0.1), 0.05, 0.045, rgb('837050'));
    }
  }
  componentEvidence.push({
    lod,
    originalOuterControls: R.length,
    wholeBody: true,
    allOuterWalls: true,
    completeRoof: true,
    estimatedVaultBays: P.vaultCentres.length,
    openOculi: lod < 2 ? 0 : P.vaultCentres.length,
    fullFoundation: true,
    closedArchedEntries: entries,
    vaultedHall: true,
    hallDomesWithGlazedRoofLights: P.hallDomes.length,
    twoStoreys: true,
    notWholeGrandBazaarProxy: true,
  });
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/' + P.cell + '/' + P.model,
  camera = [48, 42, 55],
  look = [0, 3, 0];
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
  brief: P.limitations.join(' '),
  camera,
  lookAt: look,
  portableGroundY: -0.53,
  // The site grade makes the ground under the whole building level.
  mediumFiContext: { scale: 1, groundY: 0 },
  embeddedCanonicalGraphs: [
    'brick',
    'plaster_lime',
    'stone_sandstone',
    'wood_plain',
    'tile_ceramic',
    'metal_painted',
  ],
  qaCameras: [
    { name: 'inside-the-vaulted-hall', position: [7.2, 1.9, 3.6], lookAt: [-4, 4.6, -1.6] },
    { name: 'entry-side-at-street-level', position: [30, 1.9, 12], lookAt: [17, 3, -2] },
    { name: 'whole-four-corner-market-and-vaulted-roof', position: [45, 39, 52], lookAt: look },
    {
      name: 'raised-hall-with-three-domes',
      position: [-20, 17, 22],
      lookAt: [0, 7, 0],
    },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-malek-timcheh-building-' + reviewLod,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: root + '/models/house-model.mjs',
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 1.2,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.9, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.2, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.01, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense:
    'Originalproceduralgeometry/repositorylicense. OriginalcompleteOSM4cornernumericplanODbL; the photographs listed in reference-rights/open-review.md (CC BY 2.0, CC BY-SA 4.0) were read for facts only; no photograph is used as a texture.',
};
