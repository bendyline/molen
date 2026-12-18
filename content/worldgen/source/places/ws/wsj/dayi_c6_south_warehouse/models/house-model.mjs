/** Whole native southern Dayi C6 warehouse; local C5family exterior, all C6elevations estimated. */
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
    throw Error('Invalid C6 warehouse cap');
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
function courtyardFront(o, x0, x1, z0, z1, lod) {
  const width = x1 - x0;
  const at = z1 + 0.035;
  const clay = rgb('855746');
  const steel = rgb('45403a');
  const glass = rgb('313b3d');
  const render = rgb('9e9281');
  const front = (slot, u0, u1, y0, y1, d, tint) => {
    const a = x0 + width * u0,
      b = x0 + width * u1,
      z = at + d;
    face(
      o,
      slot,
      [
        [a, y0, z],
        [b, y0, z],
        [b, y1, z],
        [a, y1, z],
      ],
      [0, 0, 1],
      tint,
    );
  };
  front('wall', 0.001, 0.999, P.floor, P.eave - 0.14, 0, render);
  for (const [a, b] of [
    [0.22, 0.35],
    [0.66, 0.77],
  ]) {
    front('brick', a - 0.012, b + 0.012, P.floor + 0.09, P.eave - 0.84, 0.015, clay);
    front('steel', a, b, P.floor + 0.18, P.eave - 0.99, 0.03, glass);
    if (lod >= 1)
      for (const u of [a, b]) {
        const x = x0 + width * u;
        strut(
          o,
          'steel',
          [x, P.floor + 0.12, at + 0.055],
          [x, P.eave - 0.9, at + 0.055],
          0.07,
          steel,
        );
      }
  }
  front('steel', 0.434, 0.602, P.floor + 0.02, P.floor + 2.52, 0.035, rgb('59605c'));
  if (lod >= 1) {
    const left = x0 + width * 0.43,
      right = x0 + width * 0.61;
    beam(
      o,
      'foundation',
      [left, P.floor + 2.81, at + 0.15],
      [right, P.floor + 2.81, at + 0.15],
      0.26,
      0.18,
      rgb('a19685'),
    );
    for (const ratio of [0.017, 0.39, 0.623, 0.973]) {
      const x = x0 + width * ratio;
      beam(o, 'foundation', [x, P.floor + 0.012, at], [x, P.eave, at], 0.245, 0.16, render);
    }
  }
  if (lod >= 2) {
    front('brick', 0.035, 0.13, P.eave - 1.37, P.eave - 0.94, 0.022, clay);
    front('brick', 0.49, 0.58, P.eave - 0.51, P.eave - 0.32, 0.022, clay);
  }
  function rail(a, b, count) {
    const y = P.eave + 0.13;
    const point = (t, h) => [a[0] + (b[0] - a[0]) * t, y + h, a[1] + (b[1] - a[1]) * t];
    strut(o, 'steel', point(0, 1.03), point(1, 1.03), 0.12, steel);
    for (let i = 0; i <= count; i++) {
      strut(o, 'steel', point(i / count, 0), point(i / count, 1.03), 0.085, steel);
    }
    if (lod >= 1) {
      for (const h of lod === 3 ? [0.2, 0.39, 0.59, 0.79] : [0.43, 0.73]) {
        strut(o, 'steel', point(0, h), point(1, h), 0.024, steel);
      }
    }
  }
  const corner = [x0 + 0.16, z1 - 0.15];
  rail([x1 - 0.16, z1 - 0.15], corner, 7);
  rail(corner, [x0 + 0.16, z0 + 0.21], 14);
}

export function buildHouse(o, _frame, lod = 3) {
  componentEvidence.length = 0;
  const r = P.nativeRing,
    x0 = Math.min(...r.map((p) => p[0])),
    x1 = Math.max(...r.map((p) => p[0])),
    z0 = Math.min(...r.map((p) => p[1])),
    z1 = Math.max(...r.map((p) => p[1])),
    roof = () => P.eave;
  prism(o, 'foundation', r, P.foundationBottom, P.floor);
  const sign = Math.sign(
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
  const roofRing = rect(x0 - over, x1 + over, z0 - over, z1 + over);
  prism(o, 'roof', roofRing, P.eave - 0.06, P.eave + 0.13);
  courtyardFront(o, x0, x1, z0, z1, lod);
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
      if (side < 0 && i >= P.longwallBays - 2) {
        const entrance = i === P.longwallBays - 1;
        const width = entrance ? 2.15 : 1.96;
        const bottom = P.floor + (entrance ? 0.04 : 0.28);
        const top = P.eave - 0.77;
        sidePanel(o, at, n, z, width, bottom, top, rgb('30373a'));
        if (entrance) {
          sidePanel(
            o,
            at + n * 0.024,
            n,
            z,
            width - 0.11,
            bottom + 0.03,
            bottom + 2.45,
            rgb('9e9686'),
          );
        } else {
          windows++;
        }
        if (lod >= 1) panelFrame(o, at + n * 0.045, z, width, bottom, top, lod, false);
        continue;
      }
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
  if (lod >= 2)
    for (const x of [x0 - over, x1 + over]) {
      strut(
        o,
        'steel',
        [x, roof([x, z0]) + 0.12, z0 - over],
        [x, roof([x, z1]) + 0.12, z1 + over],
        0.15,
      );
      for (const z of [z0 + 0.4, z1 - 0.4])
        strut(o, 'steel', [x, roof([x, z]) + 0.08, z], [x, P.floor + 0.05, z], 0.075);
    }
  componentEvidence.push({
    lod,
    nativeCorners: P.nativeRing.length,
    wholeBody: true,
    allWalls: true,
    completeFlatRoof: true,
    southAndWestRooftopRail: true,
    foundation: true,
    longwallPilasters: pilasters,
    estimatedSideWindowPanels: windows,
    estimatedSideRollerDoors: rollers,
    allC6ElevationsEstimated: true,
    closedNorthernServiceEntry: true,
    southCourtyardEntrance: true,
    westernTallBays: 2,
    notWholePier2Proxy: true,
  });
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/' + P.cell + '/' + P.model,
  camera = [-45, 30, 52],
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
    { name: 'whole-c6-south-side-front-and-roof', position: [-45, 23, 38], lookAt: look },
    { name: 'c6-south-roof-deck-and-entrance', position: [-17, 7, 38], lookAt: [0, 3.6, 17] },
    { name: 'whole-estimated-opposite-side-and-rear', position: [42, 26, -43], lookAt: look },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-c6south-warehouse-' + reviewLod,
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
    'Original Molen geometry. Footprint from OpenStreetMap contributors under ODbL. Exterior observations draw on SSR2000’s 2013 CC BY-SA 3.0 and Ralff Nestor Nacor’s 2025 CC BY-SA 4.0 photographs. Fine detail and elevations are estimates. The rooftop sculpture and commercial signs are excluded.',
};
