/** Connected shaft surface masses. Exact topology, dimensions and function remain estimates. */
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
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.97, metallic: 0 },
  pale: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.86, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84, metallic: 0.2 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.86, metallic: 0.25 },
  panel: { slot: 'trim', graph: 'metal_painted', roughness: 0.94, metallic: 0.05 },
};
const colors = {
  foundation: rgb('979b90'),
  pale: rgb('bdc7b9'),
  roof: rgb('aebeb2'),
  steel: rgb('60796f'),
  panel: rgb('354b46'),
};
export const componentEvidence = [];
export const rectangle = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const ring = (x, z, r, n) =>
  Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((i * 2 * Math.PI) / n),
    z + r * Math.sin((i * 2 * Math.PI) / n),
  ]);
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
    throw Error('Invalid surface assembly cap');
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
function prism(o, k, r, y0, y1, top = k) {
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
  cap(o, top, r, y1, 1);
}
function rail(o, a, b, y, spacing) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / spacing);
  for (const h of [y + 0.55, y + 1.05])
    beam(o, 'steel', [a[0], h, a[1]], [b[0], h, b[1]], 0.065, 0.065, colors.steel);
  for (let j = 0; j <= n; j++) {
    const t = j / n,
      x = a[0] + (b[0] - a[0]) * t,
      z = a[1] + (b[1] - a[1]) * t;
    beam(o, 'steel', [x, y, z], [x, y + 1.05, z], 0.065, 0.065, colors.steel);
  }
}
export function buildHouse(o, _frame, lod = 3) {
  componentEvidence.length = 0;
  let rails = 0,
    stairs = 0,
    panelDivisions = 0;
  for (const h of P.housings) {
    const r = rectangle(...h.plan);
    prism(o, 'foundation', r, P.foundationBottom, P.floor);
    prism(o, 'pale', r, P.floor, h.top, 'roof');
  }
  const n = [8, 12, 20, 32][lod];
  for (const v of P.roundedHousings) {
    prism(o, 'foundation', ring(v.x, v.z, v.radius + 0.4, n), P.foundationBottom, P.floor);
    const r = ring(v.x, v.z, v.radius, n);
    prism(o, 'pale', r, P.floor, v.top, 'roof');
    if (lod > 0)
      for (const y of [P.floor + 0.4, (P.floor + v.top) / 2, v.top - 0.2]) {
        const outer = ring(v.x, v.z, v.radius + 0.04, n);
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          const a = r[i],
            b = r[j],
            A = outer[i],
            B = outer[j],
            normal = [(A[0] + B[0]) / 2 - v.x, 0, (A[1] + B[1]) / 2 - v.z];
          face(
            o,
            'steel',
            [
              [A[0], y - 0.05, A[1]],
              [B[0], y - 0.05, B[1]],
              [B[0], y + 0.05, B[1]],
              [A[0], y + 0.05, A[1]],
            ],
            normal,
          );
          face(
            o,
            'steel',
            [
              [a[0], y - 0.05, a[1]],
              [b[0], y - 0.05, b[1]],
              [b[0], y + 0.05, b[1]],
              [a[0], y + 0.05, a[1]],
            ],
            normal.map((x) => -x),
          );
          face(
            o,
            'steel',
            [
              [a[0], y + 0.05, a[1]],
              [b[0], y + 0.05, b[1]],
              [B[0], y + 0.05, B[1]],
              [A[0], y + 0.05, A[1]],
            ],
            [0, 1, 0],
          );
          face(
            o,
            'steel',
            [
              [a[0], y - 0.05, a[1]],
              [b[0], y - 0.05, b[1]],
              [B[0], y - 0.05, B[1]],
              [A[0], y - 0.05, A[1]],
            ],
            [0, -1, 0],
          );
        }
      }
    if (lod > 1) {
      for (let i = 0; i < n; i++) {
        const a = r[i],
          b = r[(i + 1) % n];
        beam(o, 'steel', [a[0], v.top, a[1]], [a[0], v.top + 1.05, a[1]], 0.06, 0.06, colors.steel);
        beam(
          o,
          'steel',
          [a[0], v.top + 1.05, a[1]],
          [b[0], v.top + 1.05, b[1]],
          0.06,
          0.06,
          colors.steel,
        );
        rails++;
      }
    }
  }
  for (const g of P.galleries) prism(o, 'pale', rectangle(...g.plan), g.bottom, g.top, 'roof');
  for (const [x, z] of P.gallerySupports) {
    prism(
      o,
      'foundation',
      rectangle(x - 0.65, z - 0.65, x + 0.65, z + 0.65),
      P.foundationBottom,
      P.floor,
    );
    beam(
      o,
      'steel',
      [x, P.floor, z],
      [x, z === -9 || z === 9 ? 3.25 : 4.25, z],
      0.35,
      0.35,
      colors.steel,
    );
  }
  if (lod > 0) {
    for (const h of P.housings) {
      const r = rectangle(...h.plan);
      for (let i = 0; i < 4; i++) {
        const a = r[i],
          b = r[(i + 1) % 4],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          count = Math.ceil(L / (lod === 1 ? 7 : 4));
        for (let j = 1; j < count; j++) {
          const t = j / count,
            x = a[0] + (b[0] - a[0]) * t,
            z = a[1] + (b[1] - a[1]) * t;
          beam(o, 'steel', [x, P.floor + 0.2, z], [x, h.top - 0.1, z], 0.055, 0.055, colors.steel);
          panelDivisions++;
        }
      }
    }
  }
  if (lod > 1) {
    // Keep the stair mouth open on the south edge of the shorter gallery.
    const y = 8.45;
    prism(o, 'steel', rectangle(-13, 2.8, -7, 4.2), y - 0.2, y);
    rail(o, [-10.4, 4.2], [-7, 4.2], y, 1.7);
    rail(o, [-7, 2.8], [-7, 4.2], y, 1.4);
    const count = 41;
    for (let j = 1; j <= count; j++) {
      const sy = P.floor + (y - P.floor) * (j / count) - 0.06;
      const z = 16.5 - 0.3 * (j - 0.5);
      beam(o, 'steel', [-12.8, sy, z], [-10.4, sy, z], 0.29, 0.12, colors.steel);
      stairs++;
    }
    for (const x of [-12.8, -10.4]) {
      beam(o, 'steel', [x, P.floor - 0.18, 16.5], [x, y - 0.08, 4.2], 0.17, 0.24, colors.steel);
      beam(o, 'steel', [x, P.floor + 1.05, 16.5], [x, y + 1.05, 4.2], 0.065, 0.065, colors.steel);
      for (let j = 0; j <= 8; j++) {
        const t = j / 8,
          sy = P.floor + (y - P.floor) * t,
          z = 16.5 - 12.3 * t;
        beam(o, 'steel', [x, sy - 0.18, z], [x, sy + 1.05, z], 0.075, 0.075, colors.steel);
      }
    }
    for (const h of P.housings) {
      const [x0, z0, x1, z1] = h.plan;
      for (const side of [-1, 1]) {
        const z = side < 0 ? z0 - 0.04 : z1 + 0.04,
          x = (x0 + x1) / 2;
        if (h.name === 'west') {
          const edge = side < 0 ? z0 : z1;
          prism(
            o,
            'foundation',
            rectangle(
              x - 1.35,
              edge + (side < 0 ? -0.72 : 0),
              x + 1.35,
              edge + (side < 0 ? 0 : 0.72),
            ),
            P.foundationBottom,
            P.floor - 0.14,
          );
        }
        prism(
          o,
          'panel',
          rectangle(x - 1.1, z - 0.015, x + 1.1, z + 0.015),
          P.floor,
          P.floor + 3.2,
        );
      }
      if (lod === 3)
        for (const x of [x0 - 0.03, x1 + 0.03]) {
          const z = (z0 + z1) / 2;
          prism(
            o,
            'panel',
            rectangle(x - 0.015, z - 1.4, x + 0.015, z + 1.4),
            h.top - 3.4,
            h.top - 2,
          );
          for (let dz = -1; dz <= 1; dz += 0.4)
            beam(
              o,
              'steel',
              [x, h.top - 3.2, z + dz],
              [x, h.top - 2.2, z + dz],
              0.045,
              0.045,
              colors.steel,
            );
        }
    }
  }
  componentEvidence.push({
    lod,
    wholeIndependentConnectedShaftSurfaceAssembly: true,
    originalAnonymousPointRetained: true,
    estimatedFootprint: true,
    heightMeasured: false,
    topologyVerified: false,
    componentCensusMeasured: false,
    boxHousings: 3,
    roundedHousings: 2,
    connectingGalleries: 3,
    mainFoundationBodies: 5,
    gallerySupports: 6,
    gallerySupportPads: 6,
    opaqueRoofs: true,
    openGroundBetweenBodies: true,
    noExposedFunctionalMachineryClaim: true,
    notHeadframeClone: true,
    notWholeMineProxy: true,
    railSegments: rails,
    stairs,
    panelDivisions,
  });
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/r4/r49/olympic_dam_northern_west_shaft_structure',
  camera = [75, 53, 78],
  look = [-5, 9, -2];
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
  portableGroundY: -1.35,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'metal_corrugated',
    'metal_standing_seam',
    'metal_painted',
    'concrete_plain',
  ],
  qaCameras: [
    {
      name: 'whole-connected-shaft-surface-masses-and-rounded-housings',
      position: camera,
      lookAt: look,
    },
    {
      name: 'opposite-whole-surface-assembly-gallery-and-equipment-housings',
      position: [-86, 49, -84],
      lookAt: look,
    },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-connected-shaft-surface-assembly-' + reviewLod,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: root + '/models/house-model.mjs',
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 1,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.25, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.08, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.02, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense:
    'Original deterministic geometry under repository license. Original anonymous shaft coordinate © OpenStreetMap contributors, ODbL-1.0. Existing published public-domain NASA JSC ISS038-E-29810/29809 supply broad multi-part surface morphology only. No photograph texture. Exact topology, function, shaft name, footprint, height, facing, materials, access, phase continuity and vertical tie remain explicit estimates.',
};
