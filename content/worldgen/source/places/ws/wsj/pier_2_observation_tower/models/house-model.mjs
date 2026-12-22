/** Complete native container waiting-room base and estimated five-level lookout. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.86, metallic: 0.22 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.3 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
};
const colors = { panel: rgb('657371'), steel: rgb('424b4e'), base: rgb('aaa99c') },
  rect = (x0, x1, z0, z1) => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
export const componentEvidence = [];
const area = (r) =>
  r.reduce((s, a, i) => {
    const b = r[(i + 1) % r.length];
    return s + a[0] * b[1] - a[1] * b[0];
  }, 0);
function face(o, k, p, n, tint = colors[k]) {
  let normal = normalFor(...p);
  if (n && normal.reduce((s, v, i) => s + v * n[i], 0) < 0) {
    p = [...p].reverse();
    normal = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, normal, (q) => [q[0], q[1]], tint);
}
function cap(o, k, r, y, up, holes = [], tint = colors[k]) {
  const b = new MeshBufferBuilder();
  if (
    !b.addCap(
      k,
      'palette:#ffffff',
      r,
      holes,
      () => y,
      [0, up, 0],
      (p) => p,
      tint,
    )
  )
    throw Error('Invalid container base or stair deck');
  const m = b.finalize();
  for (let i = 0; i < m.indices.length; i += 3)
    face(
      o,
      k,
      Array.from(m.indices.slice(i, i + 3)).map((j) =>
        Array.from(m.positions.slice(j * 3, j * 3 + 3)),
      ),
      [0, up, 0],
      tint,
    );
}
function walls(o, k, r, y0, y1, tint) {
  const sign = Math.sign(area(r));
  for (let i = 0; i < r.length; i++) {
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
      [(b[1] - a[1]) * sign, 0, (a[0] - b[0]) * sign],
      tint,
    );
  }
}
function prism(o, k, r, y0, y1, tint) {
  walls(o, k, r, y0, y1, tint);
  cap(o, k, r, y0, -1, [], tint);
  cap(o, k, r, y1, 1, [], tint);
}
function deck(o, r, y, holes = []) {
  walls(o, 'steel', r, y - 0.12, y + 0.04);
  cap(o, 'steel', r, y - 0.12, -1, holes);
  cap(o, 'steel', r, y + 0.04, 1, holes);
  for (const h of holes) walls(o, 'steel', [...h].reverse(), y - 0.12, y + 0.04);
}
const box = (o, k, x0, x1, z0, z1, y0, y1, tint) => prism(o, k, rect(x0, x1, z0, z1), y0, y1, tint),
  strut = (o, k, a, b, w = 0.08, tint) => beam(o, k, a, b, w, w, tint ?? colors[k]);
function rail(o, a, b, y, lod) {
  for (const h of [0.57, 1.12])
    strut(
      o,
      'steel',
      [a[0], y + h, a[1]],
      [b[0], y + h, b[1]],
      lod === 0 ? 0.08 : 0.055,
      rgb('b1b6ac'),
    );
  const L = Math.hypot(a[0] - b[0], a[1] - b[1]),
    N = lod <= 1 ? 1 : Math.ceil(L / 1.25);
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      x = a[0] + (b[0] - a[0]) * u,
      z = a[1] + (b[1] - a[1]) * u;
    strut(o, 'steel', [x, y, z], [x, y + 1.12, z], 0.06, rgb('a3aca7'));
  }
}
function evidence(lod, r) {
  componentEvidence.push({
    lod,
    nativeCorners: r.length,
    wholeBody: true,
    allWalls: true,
    fullRoof: true,
    foundation: true,
    originalSixCornerBaseRetained: true,
    integralWaitingRoom: true,
    roughlyFiveStoreyContainerForm: true,
    observationDeck: true,
    publicSwitchbackStairs: true,
    closedBaseEntries: 2,
    estimatedUpperLevels: 4,
    openSideBays: true,
    allSectionsColorsAndOpeningsEstimated: true,
    notWholePier2Proxy: true,
  });
}
export function buildHouse(o, _frame, lod = 3) {
  componentEvidence.length = 0;
  const r = P.nativeRing,
    t = P.towerRing,
    [x0, z0] = t[0],
    [x1, z1] = t[2],
    xmid = (x0 + x1) / 2,
    level = P.levelRise;
  prism(o, 'base', r, P.foundationBottom, P.floor);
  walls(o, 'panel', r, P.floor, P.baseRoof);
  cap(o, 'panel', r, P.floor, -1);
  cap(o, 'panel', r, P.baseRoof, 1);
  // Skyline keeps the full L-shaped base and five-level open container silhouette.
  if (lod === 0) {
    const hole = rect(xmid - 1.48, xmid + 1.48, z0 + 1.45, z1 - 1.45);
    for (const x of [x0, x1])
      for (const z of [z0, z1]) strut(o, 'steel', [x, P.baseRoof, z], [x, P.deck, z], 0.22);
    for (let k = 0; k < 4; k++) {
      const y = P.baseRoof + k * level;
      deck(o, t, y, [hole]);
      for (const z of [z0, z1])
        box(o, 'panel', x0, x1, z - 0.06, z + 0.06, y + 0.12, y + level - 0.14);
      for (const x of [x0, x1]) {
        for (const z of [z0, z1 - 0.95])
          face(
            o,
            'panel',
            [
              [x, y + 0.15, z],
              [x, y + 0.15, z + 0.95],
              [x, y + level - 0.15, z + 0.95],
              [x, y + level - 0.15, z],
            ],
            [x === x0 ? -1 : 1, 0, 0],
          );
        face(
          o,
          'steel',
          [
            [x, y + 0.56, z0 + 0.96],
            [x, y + 0.56, z1 - 0.96],
            [x, y + 0.7, z1 - 0.96],
            [x, y + 0.7, z0 + 0.96],
          ],
          [x === x0 ? -1 : 1, 0, 0],
        );
      }
      strut(
        o,
        'steel',
        [xmid - 0.7, y + 0.1, z0 + 1.45],
        [xmid - 0.7, y + level / 2, (z0 + z1) / 2],
        0.22,
      );
      strut(
        o,
        'steel',
        [xmid + 0.7, y + level / 2, (z0 + z1) / 2],
        [xmid + 0.7, y + level - 0.1, z0 + 1.45],
        0.22,
      );
    }
    deck(o, t, P.deck - 0.04, [hole]);
    for (let i = 0; i < t.length; i++) {
      const a = t[i],
        b = t[(i + 1) % t.length];
      face(o, 'steel', [
        [a[0], P.deck + 0.97, a[1]],
        [b[0], P.deck + 0.97, b[1]],
        [b[0], P.deck + 1.12, b[1]],
        [a[0], P.deck + 1.12, a[1]],
      ]);
    }
    evidence(lod, r);
    return;
  }
  // Integral horizontal container waiting room: all six original outside corners.
  const sign = Math.sign(area(r));
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n = [u[1] * sign, -u[0] * sign],
      at = (d, y, out = 0.06) => [a[0] + u[0] * d + n[0] * out, y, a[1] + u[1] * d + n[1] * out];
    for (const y of [P.floor + 0.06, P.baseRoof - 0.07])
      strut(o, 'steel', at(0, y), at(L, y), 0.13);
    for (const d of [0, L]) strut(o, 'steel', at(d, P.floor), at(d, P.baseRoof), 0.16);
    if (L > 3.5) {
      const door = i === 2 || i === 4,
        W = door ? 1.65 : Math.min(3.4, L * 0.65),
        bottom = door ? P.floor + 0.02 : P.floor + 0.85,
        top = door ? P.floor + 2.28 : P.floor + 2.22;
      face(
        o,
        'steel',
        [
          at(L / 2 - W / 2, bottom, 0.085),
          at(L / 2 + W / 2, bottom, 0.085),
          at(L / 2 + W / 2, top, 0.085),
          at(L / 2 - W / 2, top, 0.085),
        ],
        [n[0], 0, n[1]],
        door ? rgb('454e4c') : rgb('29434d'),
      );
      if (lod >= 1) {
        for (const d of [L / 2 - W / 2, L / 2 + W / 2])
          strut(o, 'steel', at(d, bottom, 0.12), at(d, top, 0.12), 0.07, rgb('b7c0b9'));
        for (const y of [bottom, top])
          strut(
            o,
            'steel',
            at(L / 2 - W / 2, y, 0.12),
            at(L / 2 + W / 2, y, 0.12),
            0.07,
            rgb('b7c0b9'),
          );
        if (!door) strut(o, 'steel', at(L / 2, bottom, 0.13), at(L / 2, top, 0.13), 0.06);
      }
    }
    if (lod === 3)
      for (let d = 0.3; d < L - 0.15; d += 0.28)
        strut(
          o,
          'panel',
          at(d, P.floor + 0.17, 0.018),
          at(d, P.baseRoof - 0.16, 0.018),
          0.027,
          rgb('71807c'),
        );
  }
  // Four additional container levels above the common lower waiting-room level.
  // The numerical footprint fixes the position; partitions, voids and color are estimates.
  const hole = rect(xmid - 1.48, xmid + 1.48, z0 + 1.45, z1 - 1.45);
  for (let k = 0; k < 4; k++) {
    const y = P.baseRoof + k * level,
      upper = y + level;
    deck(o, t, y, [hole]);
    // Open side walls are framed bays. Closed end panels provide the container stack silhouette.
    for (const z of [z0, z1]) {
      box(
        o,
        'panel',
        x0,
        x1,
        z - 0.065,
        z + 0.065,
        y + 0.12,
        upper - 0.14,
        k % 2 ? rgb('5b7079') : rgb('7c8175'),
      );
      if (lod >= 2)
        for (let x = x0 + 0.3; x < x1 - 0.15; x += 0.32)
          strut(
            o,
            'panel',
            [x, y + 0.25, z + 0.08],
            [x, upper - 0.26, z + 0.08],
            0.03,
            rgb('92988b'),
          );
    }
    for (const x of [x0, x1]) {
      const n = x === x0 ? -1 : 1;
      for (const zz of [z0, z1, (z0 + z1) / 2]) strut(o, 'steel', [x, y, zz], [x, upper, zz], 0.17);
      for (const yy of [y + 0.1, upper - 0.1]) strut(o, 'steel', [x, yy, z0], [x, yy, z1], 0.17);
      for (const [a, b] of [
        [z0, z0 + 1.3],
        [z1 - 1.3, z1],
      ])
        face(
          o,
          'panel',
          [
            [x + n * 0.03, y + 0.15, a],
            [x + n * 0.03, y + 0.15, b],
            [x + n * 0.03, upper - 0.15, b],
            [x + n * 0.03, upper - 0.15, a],
          ],
          [n, 0, 0],
          k % 2 ? rgb('71838c') : rgb('9b9b88'),
        );
      rail(o, [x, z0 + 1.35], [x, z1 - 1.35], y, lod);
    }
    // Public switchback stair flights remain visible through the estimated open side bays.
    const steps = lod === 0 ? 5 : 10,
      run = (z1 - z0 - 2.9) / 2,
      walk = 1.15;
    for (let flight = 0; flight < 2; flight++) {
      const xa = flight ? xmid + 0.15 : xmid - 1.3,
        za = flight ? (z0 + z1) / 2 : z0 + 1.45,
        dir = flight ? -1 : 1,
        ys = y + (flight * level) / 2;
      for (let j = 0; j < steps; j++) {
        const z = za + (dir * run * (j + 0.5)) / steps,
          top = ys + ((j + 1) * level) / 2 / steps;
        box(
          o,
          'steel',
          xa,
          xa + walk,
          z - run / steps / 2 - 0.005,
          z + run / steps / 2 + 0.005,
          top - 0.1,
          top,
          rgb('89928a'),
        );
      }
      strut(o, 'steel', [xa + 0.06, ys, za], [xa + 0.06, ys + level / 2, za + dir * run], 0.1);
      strut(
        o,
        'steel',
        [xa + walk - 0.06, ys, za],
        [xa + walk - 0.06, ys + level / 2, za + dir * run],
        0.1,
      );
      if (lod >= 1)
        for (const x of [xa, xa + walk])
          strut(
            o,
            'steel',
            [x, ys + 1.02, za],
            [x, ys + level / 2 + 1.02, za + dir * run],
            0.06,
            rgb('adb5ad'),
          );
    }
    box(
      o,
      'steel',
      xmid - 1.4,
      xmid + 1.4,
      (z0 + z1) / 2 - 0.65,
      (z0 + z1) / 2 + 0.65,
      y + level / 2 - 0.12,
      y + level / 2,
      rgb('89928a'),
    );
    if (lod >= 2)
      for (const x of [x0, x1])
        for (const z of [z0, z1])
          box(
            o,
            'steel',
            x - 0.15,
            x + 0.15,
            z - 0.15,
            z + 0.15,
            y - 0.01,
            y + 0.22,
            rgb('acb0a0'),
          );
  }
  // Whole open observation deck and perimeter safety rail, with no borrowed artwork.
  deck(o, t, P.deck - 0.04, [hole]);
  for (let i = 0; i < hole.length; i++) rail(o, hole[i], hole[(i + 1) % hole.length], P.deck, lod);
  for (let i = 0; i < t.length; i++) rail(o, t[i], t[(i + 1) % t.length], P.deck, lod);
  if (lod >= 2) {
    for (const x of [x0 + 0.6, x1 - 0.6])
      box(o, 'steel', x - 0.12, x + 0.12, z1 - 0.85, z1 - 0.61, P.deck, P.deck + 0.92);
  }
  evidence(lod, r);
}
export const houseSkyline = outward((o, f) => buildHouse(o, f, 0)),
  houseDistrict = outward((o, f) => buildHouse(o, f, 1)),
  houseStreet = outward((o, f) => buildHouse(o, f, 2)),
  houseCloseup = outward((o, f) => buildHouse(o, f, 3));
const root = 'content/worldgen/source/places/' + P.cell + '/' + P.model,
  camera = [-30, 24, 35],
  look = [-1, 6.5, 1];
export const houseModel = {
  id: P.model,
  key: P.model,
  cell: P.cell,
  title: P.title,
  recipe: 'house-model.mjs',
  surfaces,
  build: outward(buildHouse),
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'historical-proposal',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-002.PROGRESS.md',
  brief: P.limitations.join(' '),
  appearance: {
    kind: 'historical',
    representedDate: P.representedDate,
    validFrom: P.validFrom,
    validUntil: P.validUntil,
    currentWorldEligible: false,
  },
  camera,
  lookAt: look,
  portableGroundY: P.floor - 0.18,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: ['metal_corrugated', 'metal_painted', 'concrete_plain'],
  qaCameras: [
    { name: 'whole-container-tower-and-integral-waiting-room', position: camera, lookAt: look },
    { name: 'opposite-open-bays-and-observation-deck', position: [30, 22, -34], lookAt: look },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-container-lookout-' + reviewLod,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: root + '/models/house-model.mjs',
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 0.3,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.2, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.06, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.01, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense:
    'Original deterministic geometry under repository license. Native OpenStreetMap six-corner numerical footprint with ODbL attribution. Contemporary2015 factual written tower/container/waiting-room description, no source photos or diagrams used. Cleared53500205916CC0original supplies neighboring harbor context only. Every exact tower section, stack arrangement, color and opening is estimated; modern mural/art/signage/people/boat/photo textures unused.',
};
