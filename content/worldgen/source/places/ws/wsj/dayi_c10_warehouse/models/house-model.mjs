/** Dayi C10 warehouse on its mapped footprint, with an approximate flat roof and venue exterior. */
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
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.96, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.85, metallic: 0.2 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.28 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.98, metallic: 0 },
};
const colors = {
    wall: rgb('aaa99a'),
    roof: rgb('454b50'),
    foundation: rgb('98998c'),
    steel: rgb('657271'),
    brick: rgb('99694f'),
  },
  rect = (x0, x1, z0, z1) => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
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
    throw Error('Invalid Dayi C10 warehouse cap');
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
function prism(o, k, r, y0, y1, tint) {
  const sign = Math.sign(
      r.reduce((s, a, i) => {
        const b = r[(i + 1) % r.length];
        return s + a[0] * b[1] - a[1] * b[0];
      }, 0),
    ),
    top = (p) => (typeof y1 === 'function' ? y1(p) : y1);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    face(
      o,
      k,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], top(b), b[1]],
        [a[0], top(a), a[1]],
      ],
      [(b[1] - a[1]) * sign, 0, (a[0] - b[0]) * sign],
      tint,
    );
  }
  cap(o, k, r, y0, -1);
  cap(o, k, r, y1, 1);
}
const box = (o, k, x, z, w, d, y0, y1, tint) =>
    prism(o, k, rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), y0, y1, tint),
  strut = (o, k, a, b, w = 0.08, tint) => beam(o, k, a, b, w, w, tint ?? colors[k]);
function sidePanel(o, x, n, z, w, y0, y1, tint) {
  face(
    o,
    'steel',
    [
      [x, y0, z - w / 2],
      [x, y0, z + w / 2],
      [x, y1, z + w / 2],
      [x, y1, z - w / 2],
    ],
    [n, 0, 0],
    tint,
  );
}
function panelFrame(o, x, z, w, y0, y1, lod, window) {
  for (const zz of [z - w / 2, z + w / 2])
    box(o, 'foundation', x, zz, 0.14, 0.16, y0 - 0.09, y1 + 0.09);
  for (const y of [y0, y1]) box(o, 'foundation', x, z, 0.14, w + 0.2, y - 0.08, y + 0.08);
  if (lod >= 1 && window) {
    strut(o, 'steel', [x + 0.025, y0, z], [x + 0.025, y1, z], 0.065);
    strut(
      o,
      'steel',
      [x + 0.025, (y0 + y1) / 2, z - w / 2],
      [x + 0.025, (y0 + y1) / 2, z + w / 2],
      0.065,
    );
  }
  if (lod === 3 && !window)
    for (let i = 1; i < 12; i++) {
      const y = y0 + ((y1 - y0) * i) / 12;
      strut(o, 'steel', [x + 0.025, y, z - w / 2], [x + 0.025, y, z + w / 2], 0.035, rgb('818b86'));
    }
}
function venueFront(o, z, half, lod) {
  const height = P.eave - P.floor;
  const x = (fraction) => half * fraction;
  const front = (material, left, right, bottom, top, offset, tint) => {
    face(
      o,
      material,
      [
        [x(left), bottom, z + offset],
        [x(right), bottom, z + offset],
        [x(right), top, z + offset],
        [x(left), top, z + offset],
      ],
      [0, 0, 1],
      tint,
    );
  };
  front('wall', -0.98, 0.98, P.floor + 0.03, P.eave - 0.19, 0.025, rgb('8e8878'));
  for (const position of [-0.98, -0.44, 0.1, 0.5, 0.96]) {
    box(
      o,
      'foundation',
      x(position),
      z + 0.02,
      0.32,
      lod === 0 ? 0.22 : 0.38,
      P.floor,
      P.eave,
      rgb('b5b0a0'),
    );
  }
  box(
    o,
    'foundation',
    0,
    z + 0.01,
    half * 2 + 0.12,
    0.55,
    P.eave - 0.23,
    P.eave + 0.16,
    rgb('c1bbab'),
  );
  for (const [left, right, bottom, top] of [
    [-0.37, -0.09, 0.12, 0.84],
    [0.07, 0.4, 0.02, 0.53],
    [0.57, 0.78, 0.12, 0.8],
  ]) {
    const low = P.floor + bottom * height;
    const high = P.floor + top * height;
    front('steel', left - 0.024, right + 0.024, low - 0.07, high + 0.11, 0.067, rgb('634b41'));
    front('steel', left, right, low, high, 0.085, rgb('354044'));
    if (lod >= 2 && bottom > 0.02) {
      for (let i = 1; i < 12; i++) {
        const slat = low + ((high - low) * i) / 12;
        front('steel', left, right, slat, slat + 0.027, 0.098, rgb('554a40'));
      }
    }
  }
  box(
    o,
    'foundation',
    x(0.235),
    z + 0.15,
    half * 0.5,
    0.67,
    P.floor + height * 0.54,
    P.floor + height * 0.62,
    rgb('aaa798'),
  );
  if (lod >= 2) {
    const chippedPanels = [
      {
        tint: '986d5d',
        outline: [
          [-0.91, 0.12],
          [-0.57, 0.04],
          [-0.55, 0.26],
          [-0.7, 0.43],
        ],
      },
      {
        tint: '9a6f60',
        outline: [
          [-0.89, 0.38],
          [-0.75, 0.36],
          [-0.64, 0.56],
          [-0.88, 0.53],
        ],
      },
      {
        tint: '956a5a',
        outline: [
          [-0.47, 0.12],
          [-0.41, 0.07],
          [-0.41, 0.3],
          [-0.45, 0.34],
        ],
      },
      {
        tint: '987365',
        outline: [
          [0.84, 0.05],
          [0.93, 0.05],
          [0.93, 0.16],
          [0.87, 0.21],
        ],
      },
    ];
    for (const { tint, outline } of chippedPanels) {
      face(
        o,
        'brick',
        outline.map(([v, h]) => [x(v), P.floor + height * h, z + 0.045]),
        [0, 0, 1],
        rgb(tint),
      );
    }
  }
}

function buildCanonical(o, _frame, lod = 3) {
  componentEvidence.length = 0;
  const r = canonicalRing,
    x0 = Math.min(...r.map((p) => p[0])),
    x1 = Math.max(...r.map((p) => p[0])),
    z0 = Math.min(...r.map((p) => p[1])),
    z1 = Math.max(...r.map((p) => p[1])),
    half = (x1 - x0) / 2,
    roof = ([x]) => P.eave + (P.venueFront.drainageRise * (x - x0)) / (x1 - x0),
    body = [];
  prism(o, 'foundation', r, P.foundationBottom, P.floor);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    body.push(a);
    if (a[0] * b[0] < 0) {
      const t = -a[0] / (b[0] - a[0]);
      body.push([0, a[1] + t * (b[1] - a[1])]);
    }
  }
  const sign = Math.sign(
    r.reduce((s, a, i) => {
      const b = r[(i + 1) % r.length];
      return s + a[0] * b[1] - a[1] * b[0];
    }, 0),
  );
  for (let i = 0; i < body.length; i++) {
    const a = body[i],
      b = body[(i + 1) % body.length];
    face(
      o,
      'wall',
      [
        [a[0], P.floor, a[1]],
        [b[0], P.floor, b[1]],
        [b[0], roof(b), b[1]],
        [a[0], roof(a), a[1]],
      ],
      [(b[1] - a[1]) * sign, 0, (a[0] - b[0]) * sign],
    );
  }
  cap(o, 'wall', r, P.floor, -1);
  const over = P.roofOverhang;
  const roofRing = rect(x0 - over, x1 + over, z0 - over, z1);
  prism(o, 'roof', roofRing, P.eave - 0.09, (point) => roof(point) + 0.12);
  venueFront(o, z1, half, lod);
  let windows = 0,
    rollers = 0,
    pilasters = 0;
  for (const side of [-1, 1]) {
    const x = side < 0 ? x0 - 0.05 : x1 + 0.05,
      n = side,
      at = x + n * 0.12;
    box(o, 'foundation', x, 0, 0.24, z1 - z0, P.eave - 0.48, P.eave - 0.27);
    box(o, 'foundation', x, 0, 0.25, z1 - z0, P.eave - 0.12, P.eave + 0.03);
    for (let i = 0; i <= P.longwallBays; i++) {
      const z = z0 + ((z1 - z0) * i) / P.longwallBays;
      box(o, 'foundation', x, z, 0.3, 0.3, P.floor, P.eave);
      pilasters++;
    }
    for (let i = 0; i < P.longwallBays; i++) {
      const z = z0 + ((z1 - z0) * (i + 0.5)) / P.longwallBays,
        isDoor = i === 2 || i === 5,
        w = isDoor ? 2.45 : 2.1,
        y0 = isDoor ? P.floor + 0.03 : 1.05,
        y1 = isDoor ? 3.5 : 3.45;
      sidePanel(o, at, n, z, w, y0, y1, isDoor ? rgb('838c86') : rgb('294959'));
      if (side < 0) {
        if (isDoor) rollers++;
        else windows++;
      }
      if (lod >= 1) panelFrame(o, at + n * 0.04, z, w, y0, y1, lod, !isDoor);
      if (lod >= 2 && i % 2 === 0) {
        face(
          o,
          'brick',
          [
            [at + n * 0.005, 0.3, z - 1.3],
            [at + n * 0.005, 0.3, z - 0.55],
            [at + n * 0.005, 0.58, z - 0.55],
            [at + n * 0.005, 0.58, z - 1.3],
          ],
          [n, 0, 0],
        );
      }
    }
  }
  for (const z of [z0 - 0.07]) {
    const n = z > 0 ? 1 : -1,
      front = z < 0,
      hw = front ? 2.35 : 1.35,
      top = P.floor + (front ? 4 : 3.05);
    for (const x of [x0 + 0.15, x1 - 0.15]) box(o, 'foundation', x, z, 0.3, 0.22, P.floor, P.eave);
    box(o, 'foundation', 0, z, x1 - x0, 0.2, P.eave - 0.47, P.eave - 0.28);
    face(
      o,
      'steel',
      [
        [-hw, P.floor + 0.02, z + n * 0.05],
        [hw, P.floor + 0.02, z + n * 0.05],
        [hw, top, z + n * 0.05],
        [-hw, top, z + n * 0.05],
      ],
      [0, 0, n],
      rgb('737f77'),
    );
    if (lod >= 1) {
      for (const x of [-hw - 0.08, hw + 0.08])
        box(o, 'foundation', x, z + n * 0.1, 0.16, 0.18, P.floor, top + 0.13);
      box(o, 'foundation', 0, z + n * 0.1, 2 * hw + 0.32, 0.18, top - 0.03, top + 0.13);
    }
    if (lod === 3)
      for (let i = 1; i < 14; i++) {
        const y = P.floor + ((top - P.floor) * i) / 14;
        strut(o, 'steel', [-hw, y, z + n * 0.08], [hw, y, z + n * 0.08], 0.035);
      }
  }
  if (lod >= 2) {
    for (const x of [x0 - over, x1 + over]) {
      strut(o, 'steel', [x, roof([x, z0]) + 0.12, z0 - over], [x, roof([x, z1]) + 0.12, z1], 0.13);
      for (const z of [z0 + 0.4, z1 - 0.4])
        strut(o, 'steel', [x, roof([x, z]) + 0.08, z], [x, P.floor + 0.05, z], 0.075);
    }
  }
  componentEvidence.push({
    lod,
    nativeCorners: P.nativeRing.length,
    wholeBody: true,
    allWalls: true,
    completeFlatRoof: true,
    venueParapetFront: true,
    foundation: true,
    longwallPilasters: pilasters,
    estimatedSideWindowPanels: windows,
    estimatedSideRollerDoors: rollers,
    allElevationsEstimated: true,
    closedRearServiceEntry: true,
    closedVenueEntry: true,
    broadNorthernEntry: true,
    notWholePier2Proxy: true,
  });
}

// Preserve the four native tapered corners and place every facade/roof component along them.
const sortedEnds = [...P.nativeRing].sort((a, b) => a[1] - b[1]),
  nearEnd = sortedEnds.slice(0, 2).sort((a, b) => a[0] - b[0]),
  farEnd = sortedEnds.slice(2).sort((a, b) => a[0] - b[0]),
  dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  canonicalWidth = (dist(...nearEnd) + dist(...farEnd)) / 2,
  canonicalLength = (dist(nearEnd[0], farEnd[0]) + dist(nearEnd[1], farEnd[1])) / 2,
  canonicalRing = rect(
    -canonicalWidth / 2,
    canonicalWidth / 2,
    -canonicalLength / 2,
    canonicalLength / 2,
  );
function nativePosition([x, y, z]) {
  const u = x / canonicalWidth + 0.5,
    v = z / canonicalLength + 0.5;
  return [0, 1]
    .map(
      (k) =>
        (nearEnd[0][k] * (1 - u) + nearEnd[1][k] * u) * (1 - v) +
        (farEnd[0][k] * (1 - u) + farEnd[1][k] * u) * v,
    )
    .toSpliced(1, 0, y);
}
export function buildHouse(out, frame, lod = 3) {
  const b = new MeshBufferBuilder();
  buildCanonical(b, frame, lod);
  const m = b.finalize();
  for (const g of m.groups)
    for (let i = g.start; i < g.start + g.count; i += 3) {
      const ids = Array.from(m.indices.slice(i, i + 3)),
        p = ids.map((j) => nativePosition(Array.from(m.positions.slice(j * 3, j * 3 + 3)))),
        uv = ids.map((j) => Array.from(m.uvs.slice(j * 2, j * 2 + 2))),
        color = Array.from(m.colors.slice(ids[0] * 3, ids[0] * 3 + 3), (n) => n / 255);
      out.addTriangle(g.slot, g.materialRef, p, normalFor(...p), uv, color);
    }
  Object.assign(componentEvidence[0], {
    nativeTaperRetained: true,
    facadePanelsFollowNativeEdges: true,
  });
}

export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/' + P.cell + '/' + P.model,
  camera = [-85, 42, 88],
  look = [0, 4, 0];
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
  portableGroundY: P.floor - 0.18,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'stucco',
    'metal_corrugated',
    'concrete_plain',
    'metal_painted',
    'brick',
  ],
  qaCameras: [
    { name: 'whole-dayi-c10-side-front-and-roof', position: [-85, 32, 72], lookAt: look },
    { name: 'whole-estimated-opposite-side-and-rear', position: [80, 35, -78], lookAt: look },
    {
      name: 'venue-front-concrete-cornice-and-entrance',
      position: [-10, 4, 65],
      lookAt: [1, 3, 42],
    },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-dayi-c10-warehouse-' + reviewLod,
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
    'Original Molen geometry. OpenStreetMap contributors supply the numerical footprint under ODbL. The original 2015 CC0 C5 image gives adjacent construction context. ABOVE THE SKY’s CC BY-SA 4.0 photograph records the 2020 venue exterior. The flat roof uses a published text fact. No photo pixels are incorporated.',
};
