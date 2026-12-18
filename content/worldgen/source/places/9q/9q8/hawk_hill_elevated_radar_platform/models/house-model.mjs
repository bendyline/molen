/** Historic FA772 raised deck with a six-edge open-data outline and estimated support section. */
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
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98, metallic: 0 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.86, metallic: 0.25 },
};
const colors = {
  foundation: rgb('90998d'),
  deck: rgb('c9cbbb'),
  steel: rgb('b0bdb6'),
};
export const componentEvidence = [];
function face(o, k, p, n) {
  let normal = normalFor(...p);
  if (n && normal.reduce((s, v, i) => s + v * n[i], 0) < 0) {
    p = [...p].reverse();
    normal = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, normal, (q) => [q[0], q[1]], colors[k]);
}
function cap(o, k, r, y, up) {
  const b = new MeshBufferBuilder();
  if (
    !b.addCap(
      k,
      'palette:#ffffff',
      r,
      [],
      () => y,
      [0, up, 0],
      (p) => p,
      colors[k],
    )
  )
    throw Error('Invalid deck cap');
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
function prism(o, k, r, y0, y1) {
  const sg = Math.sign(
    r.reduce((s, a, i) => {
      const b = r[(i + 1) % r.length];
      return s + a[0] * b[1] - a[1] * b[0];
    }, 0),
  );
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
      [(b[1] - a[1]) * sg, 0, -(b[0] - a[0]) * sg],
    );
  }
  cap(o, k, r, y0, -1);
  cap(o, k, r, y1, 1);
}
export function buildHouse(o, _frame, lod = 3) {
  componentEvidence.length = 0;
  const half = P.columnSpacing / 2,
    legs = [
      [-half, -half],
      [half, -half],
      [half, half],
      [-half, half],
    ],
    size = 0.65;
  prism(o, 'deck', P.nativeRing, P.deckBottom, P.deckTop);
  for (const [x, z] of legs) {
    prism(
      o,
      'foundation',
      [
        [x - size, z - size],
        [x + size, z - size],
        [x + size, z + size],
        [x - size, z + size],
      ],
      P.foundationBottom,
      P.floor,
    );
    beam(
      o,
      'steel',
      [x, P.floor, z],
      [x, P.deckBottom, z],
      P.columnWidth,
      P.columnWidth,
      colors.steel,
    );
  }
  let braces = 0,
    girders = 0,
    plates = 0;
  for (let i = 0; i < 4; i++) {
    const a = legs[i],
      b = legs[(i + 1) % 4],
      A = (y) => [a[0], y, a[1]],
      B = (y) => [b[0], y, b[1]];
    beam(o, 'steel', A(P.deckBottom - 0.15), B(P.deckBottom - 0.15), 0.24, 0.3, colors.steel);
    girders++;
    beam(o, 'steel', A(P.floor + 0.15), B(P.deckBottom - 0.35), 0.13, 0.13, colors.steel);
    beam(o, 'steel', B(P.floor + 0.15), A(P.deckBottom - 0.35), 0.13, 0.13, colors.steel);
    braces += 2;
    if (lod >= 1) {
      beam(o, 'steel', A(P.deckBottom - 0.31), B(P.deckBottom - 0.31), 0.42, 0.055, colors.steel);
    }
    if (lod > 1) {
      const plateHeights = [P.floor + 0.2, P.deckBottom - 0.4];
      if (lod === 3) plateHeights.push(P.deckBottom - 0.87);
      for (const y of plateHeights) {
        const w = 0.2;
        prism(
          o,
          'steel',
          [
            [a[0] - w, a[1] - w],
            [a[0] + w, a[1] - w],
            [a[0] + w, a[1] + w],
            [a[0] - w, a[1] + w],
          ],
          y,
          y + 0.09,
        );
        plates++;
      }
      beam(o, 'steel', A(P.deckBottom - 0.015), B(P.deckBottom - 0.015), 0.42, 0.055, colors.steel);
    }
  }
  componentEvidence.push({
    lod,
    wholeIndependentElevatedPlatform: true,
    estimatedPlanControls: P.nativeRing.length,
    bodyCoordinateSurveyed: false,
    footprintMeasured: false,
    heightMeasured: false,
    wholeClosedDeck: true,
    mainColumns: 4,
    separateColumnPads: 4,
    girders,
    crossBraces: braces,
    jointPlates: plates,
    noAntennaOrRadome: true,
    no2025BridgeAssignedTo2013: true,
    noNaturalHillOrStationProxy: true,
  });
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/9q/9q8/hawk_hill_elevated_radar_platform',
  camera = [14, 10, 14],
  look = [0, 2.4, 0];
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
  portableGroundY: 0,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: ['concrete_plain', 'metal_painted'],
  qaCameras: [
    { name: 'whole-elevated-deck-four-legs-and-cross-bracing', position: camera, lookAt: look },
    { name: 'opposite-six-edge-deck-and-supports', position: [-14, 10, -14], lookAt: look },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-elevated-platform-' + reviewLod,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: root + '/models/house-model.mjs',
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 0.2,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.12, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.04, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.02, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense:
    "Original geometry under the repository license. USDA public-domain orthophotography and National Park Service credited public-domain imagery. OpenStreetMap contributors under ODbL 1.0. Explicit generic vertical sections and unknown rear access. No photographic texture.",
};
