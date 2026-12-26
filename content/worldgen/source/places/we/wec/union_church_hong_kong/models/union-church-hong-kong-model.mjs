import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  cap,
  pairs,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  opening,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const read = (file) => JSON.parse(readFileSync(new URL('../' + file + '.json', import.meta.url)));
const plan = read('plan-controls');
const frame = read('map-frame');
const granite = rgb('c4bbaa');
const lightGranite = rgb('c6bda9');
const terraceGranite = rgb('b3aa9a');
const terraceTop = rgb('c1b8a5');
const roof = rgb('765b50');
const fascia = rgb('8b6f61');
const concrete = rgb('cfc9b9');
const white = rgb('dad6ca');
const dark = rgb('514d45');
const crossColor = rgb('d9cbae');
const earth = rgb('858467');
const hedge = rgb('66744f');
const door = rgb('7b4c35');
const bronze = rgb('655849');
const glass = rgb('5e6770');
const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.85, metallic: 0.24 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.54 },
  planting: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
};
// Model zero lies 4.21 m under the terrace. The street in front climbs from about 0.6 m at the east
// end of the wall to about 2 m at the foot of the stair, so every wall is founded well below that.
const podium = 4.21;
const lawnTop = podium - 0.072;
const footing = -1.2;
const nave = { left: -1.7, right: 14.9, north: -2.05, south: 21.05, eave: 13.88, ridge: 16.7 };
const xMid = (nave.left + nave.right) / 2;
const t = { left: -11.52, right: -6.52, north: -2.7, south: 2.85 };
const towerTop = 16.46;
const landing = 4.25;

function box(out, slot, x0, x1, z0, z1, y0, y1, color) {
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
}
/** Upright slab along x whose top runs from ya to yb; the bottom is level or parallel. */
function ramp(out, slot, [xa, ya], [xb, yb], [ba, bb], z0, z1, color, bottom = false) {
  const p = (x, y, z) => [x, y, z];
  quad4(out, slot, p(xb, bb, z0), p(xa, ba, z0), p(xa, ya, z0), p(xb, yb, z0), color);
  quad4(out, slot, p(xa, ba, z1), p(xb, bb, z1), p(xb, yb, z1), p(xa, ya, z1), color);
  quad4(out, slot, p(xa, ya, z1), p(xb, yb, z1), p(xb, yb, z0), p(xa, ya, z0), color);
  quad4(out, slot, p(xa, ba, z0), p(xa, ba, z1), p(xa, ya, z1), p(xa, ya, z0), color);
  quad4(out, slot, p(xb, bb, z1), p(xb, bb, z0), p(xb, yb, z0), p(xb, yb, z1), color);
  if (bottom) quad4(out, slot, p(xa, ba, z0), p(xb, bb, z0), p(xb, bb, z1), p(xa, ba, z1), color);
}
function roofBand(out, x, z0, z1, width, low, high, overhang, level) {
  gableRoof(out, 'roof', [x, z0], [x, z1], width, low, high, roof, {
    overhang,
    endSlot: 'stone',
    endColor: granite,
  });
  const edgeX = width * 0.5 + overhang;
  const drop = (overhang * (high - low)) / (width * 0.5);
  for (const [z, inner] of [
    [z0 - overhang, z0 + 0.02],
    [z1 + overhang, z1 - 0.02],
  ])
    for (const side of [-1, 1]) {
      beam(
        out,
        'concrete',
        [x + side * edgeX, low - 0.17, z],
        [x, high - 0.042, z],
        0.24,
        level === 0 ? 0.19 : 0.25,
        fascia,
      );
      // Soffit of the gable overhang, seen from the street.
      const [za, zb] = side * (inner - z) > 0 ? [inner, z] : [z, inner];
      quad4(
        out,
        'concrete',
        [x + side * edgeX, low - drop - 0.06, za],
        [x, high - 0.06, za],
        [x, high - 0.06, zb],
        [x + side * edgeX, low - drop - 0.06, zb],
        concrete,
      );
    }
  for (const side of [-1, 1])
    beam(
      out,
      'roof',
      [x + side * edgeX, low - 0.21, z0 - overhang],
      [x + side * edgeX, low - 0.21, z1 + overhang],
      0.19,
      0.26,
      fascia,
    );
}

function sanctuary(out, level) {
  const { left, right, north, south, eave, ridge } = nave;
  box(
    out,
    'base',
    left - 0.08,
    right + 0.08,
    north - 0.47,
    south + 0.47,
    footing,
    podium + 0.48,
    terraceGranite,
  );
  const y0 = podium + 0.29;
  for (const [z, sign] of [
    [north, -1],
    [south, 1],
  ]) {
    box(out, 'stone', left, right, z - 0.39, z + 0.39, y0, eave, granite);
    const F = facade([xMid, z + sign * 0.39], [sign, 0]);
    if (sign === -1) {
      // The middle of the street gable stands forward and runs up to the soffit.
      const half = 3.9;
      const d = 0.36;
      const top = (u) => ridge - 0.1 - ((ridge - eave) * Math.abs(u)) / ((right - left) / 2);
      const P = F.P;
      fan(
        out,
        'stone',
        [
          P(-half, y0, d),
          P(half, y0, d),
          P(half, top(half), d),
          P(0, top(0), d),
          P(-half, top(half), d),
        ],
        granite,
      );
      quad4(
        out,
        'stone',
        P(-half, y0, 0),
        P(-half, y0, d),
        P(-half, top(half), d),
        P(-half, top(half), 0),
        granite,
      );
      quad4(
        out,
        'stone',
        P(half, y0, d),
        P(half, y0, 0),
        P(half, top(half), 0),
        P(half, top(half), d),
        granite,
      );
      if (level >= 1) {
        fbox(out, 'concrete', F, -0.085, 0.085, 10.18, 13.42, d, d + 0.07, crossColor);
        fbox(out, 'concrete', F, -0.72, 0.72, 12.42, 12.58, d, d + 0.072, crossColor);
      }
    } else if (level >= 1)
      for (const x of [-2.3, 2.3])
        opening(out, F, x, 8.4, 2.23, 3.11, {
          glassSlot: 'glass',
          frameSlot: 'concrete',
          glass,
          frame: concrete,
          frameWidth: 0.078,
          frameDepth: 0.074,
          mullions: 1,
          transoms: 2,
          d: 0.03,
        });
  }
  for (const [x, sign] of [
    [left, -1],
    [right, 1],
  ]) {
    // v counts from the street end of the side wall on both sides.
    const F = facade([x, 0], [0, -sign]);
    const U = (v) => (sign === 1 ? -(north + v) : north + v);
    const part = (slot, v0, v1, lo, hi, d0, d1, color) =>
      fbox(out, slot, F, Math.min(U(v0), U(v1)), Math.max(U(v0), U(v1)), lo, hi, d0, d1, color);
    const length = south - north;
    part('stone', 0, length, y0, 8.62, -0.46, 0, granite);
    part('stone', 0, length, 12.99, eave, -0.46, 0, granite);
    part('stone', 0, 0.62, 8.62, 12.99, -0.43, 0, granite);
    // One tall window beside the street gable, a white pier, then the pierced granite wall.
    const [w0, w1, pier] = [0.62, 3.32, 4.36];
    if (level === 0) part('glass', w0, w1, 8.62, 12.99, -0.17, -0.12, glass);
    else
      opening(out, F, (U(w0) + U(w1)) / 2, 8.62, w1 - w0, 4.37, {
        glassSlot: 'glass',
        frameSlot: 'concrete',
        glass,
        frame: white,
        frameDepth: 0.05,
        frameWidth: 0.1,
        sill: false,
        mullions: level === 1 ? 1 : 2,
        transoms: level === 1 ? 2 : 3,
        d: -0.12,
      });
    part('concrete', w1, pier, 8.62, 12.99, -0.43, 0.06, white);
    part('stone', pier, length, 8.62, 12.99, -0.43, 0, granite);
    if (level >= 2) {
      const cols = level === 2 ? 12 : 20;
      const step = (length - pier - 0.9) / cols;
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < cols; i++) {
          const v = pier + 0.6 + step * (i + (row % 2 ? 0.75 : 0.25));
          const y = 9.32 + row * 0.86;
          part('iron', v - 0.13, v + 0.13, y, y + 0.26, 0, 0.03, dark);
        }
    }
    if (level >= 1) part('concrete', -0.32, length + 0.32, 8.45, 8.64, -0.34, 0.25, terraceTop);
  }
  roofBand(out, xMid, north - 0.39, south + 0.39, right - left, eave, ridge, 0.7, level);
}

function bellTower(out, level) {
  const { left, right, north, south } = t,
    mid = (left + right) / 2;
  box(
    out,
    'base',
    left - 0.12,
    right + 0.12,
    north - 0.1,
    south + 0.1,
    footing,
    4.86,
    terraceGranite,
  );
  box(out, 'stone', left, right, north, south, 4.66, 11.72, granite);
  // The bell opening looks to the street and to the rear; both side walls are closed.
  for (const x of [left, right - 0.62])
    box(out, 'stone', x, x + 0.62, north + 0.65, south - 0.65, 11.68, towerTop, granite);
  const slotWidth = level === 0 ? 1.1 : 1.35;
  for (const z of [north, south - 0.65]) {
    for (const [lo, hi] of [
      [left, mid - slotWidth / 2],
      [mid + slotWidth / 2, right],
    ])
      box(out, 'stone', lo, hi, z, z + 0.65, 11.68, towerTop, granite);
    box(
      out,
      'stone',
      mid - slotWidth / 2,
      mid + slotWidth / 2,
      z,
      z + 0.65,
      15.75,
      towerTop,
      granite,
    );
    if (level >= 2) {
      box(
        out,
        'concrete',
        mid - slotWidth * 0.56,
        mid + slotWidth * 0.56,
        z - 0.04,
        z + 0.69,
        11.56,
        11.76,
        terraceTop,
      );
      abox(
        out,
        'concrete',
        [mid - slotWidth * 0.57, 15.65, z - 0.04],
        [mid + slotWidth * 0.57, 15.82, z + 0.69],
        lightGranite,
      );
    }
  }
  if (level >= 1) {
    const center = [mid, (north + south) * 0.5];
    const circle = level === 1 ? 8 : level === 2 ? 12 : 20;
    const profile = [
      [12.86, 0.51],
      [12.99, 0.5],
      [13.24, 0.39],
      [13.5, 0.31],
      [13.75, 0.23],
      [13.88, 0.13],
    ];
    loft(
      out,
      'iron',
      profile.map(([y, r]) => radialRing(y, r, r, circle, center)),
      bronze,
    );
    beam(out, 'iron', [mid, 13.88, center[1]], [mid, 14.62, center[1]], 0.088, 0.095, bronze);
    beam(out, 'iron', [mid, 14.66, north + 0.6], [mid, 14.66, south - 0.6], 0.11, 0.11, dark);
  }
  roofBand(out, mid, north, south, right - left, towerTop, 17.29, 0.22, level);
}

// Street wall from the entrance landing to the east end, then the plain wall behind the stair.
const front = [
  [-8.4, -6.8],
  [-0.5, -6.88],
  [9.5, -7.97],
  [15.3, -8.77],
];
const stairWall = -4.9;
const westEnd = -18.2;
const terrace = [[westEnd, stairWall], [-8.4, stairWall], ...front, [15.4, 9], [westEnd, 9]];
function coping(out, a, b) {
  const F = facade(b, [a[0] - b[0], a[1] - b[1]]);
  const l = Math.hypot(a[0] - b[0], a[1] - b[1]);
  fbox(out, 'concrete', F, -0.02, l + 0.02, podium - 0.14, podium + 0.06, -0.45, 0.09, terraceTop, {
    bottom: true,
  });
  return { F, l };
}
function site(out, level) {
  // Closed terrace: street wall, end walls and rear wall all reach below the street.
  extrude(out, 'base', terrace, footing, lawnTop, terraceGranite, { top: false });
  cap(out, 'planting', terrace, lawnTop, earth);
  for (const [a, b] of pairs(front)) {
    const { F, l } = coping(out, a, b);
    if (level >= 1 && a[0] > -9)
      fbox(
        out,
        'planting',
        F,
        0.05,
        a[0] < -8 ? l - 3.9 : l - 0.05,
        lawnTop - 0.05,
        5.02,
        -1.75,
        -0.62,
        hedge,
      );
  }
  coping(out, [westEnd, stairWall], [-12.35, stairWall]);

  // The stair climbs eastward behind its own parapet, along the street wall.
  const flights = [
    [-14.5, 1.9, -12.4, 2.95, [2, 3, 6, 6][level]],
    [-11.2, 2.95, -8.4, landing, [2, 4, 8, 8][level]],
  ];
  for (const [xa, ya, xb, yb, n] of flights)
    for (let i = 0; i < n; i++)
      box(
        out,
        'base',
        xa + ((xb - xa) * i) / n,
        xa + ((xb - xa) * (i + 1)) / n,
        -6.62,
        stairWall,
        footing,
        ya + ((yb - ya) * (i + 1)) / n,
        i % 2 ? lightGranite : terraceTop,
      );
  box(out, 'base', -12.4, -11.2, -6.62, stairWall, footing, 2.95, lightGranite);
  const parapet = [
    [-14.5, 2.78],
    [-12.4, 3.85],
    [-11.2, 3.85],
    [-8.4, 5.15],
    [-4.6, 5.15],
  ];
  for (const [a, b] of pairs(parapet)) {
    ramp(out, 'base', a, b, [footing, footing], -6.92, -6.62, terraceGranite);
    ramp(
      out,
      'concrete',
      [a[0], a[1] + 0.13],
      [b[0], b[1] + 0.13],
      [a[1], b[1]],
      -6.99,
      -6.55,
      terraceTop,
      true,
    );
  }
  box(out, 'concrete', -8.4, -4.6, -6.62, stairWall, 4.0, landing, terraceTop);
  box(out, 'concrete', -12.3, -4.6, stairWall, 1.12, 4.0, landing, terraceTop);
  if (level >= 2)
    for (const [xa, ya, xb, yb] of flights)
      beam(
        out,
        'iron',
        [xa, ya + 0.95, stairWall - 0.1],
        [xb, yb + 0.95, stairWall - 0.1],
        0.06,
        0.06,
        dark,
      );

  // Entrance: granite block, low canopy and the stone pier at its west end.
  box(out, 'stone', -5.6, 0.05, -4.22, 0.97, 4.07, 8.17, granite);
  abox(out, 'concrete', [-14.3, 8.1, -4.61], [0.16, 8.49, 1.56], concrete);
  box(out, 'stone', -13.9, -12.3, -4.25, 1.5, 4.07, 8.15, granite);
  box(out, 'glass', -12.3, -5.6, 1.12, 1.27, landing, 8.12, dark);
  if (level >= 1) {
    box(out, 'planting', -6.4, -5.75, 0.98, 1.1, landing, 6.5, door);
    box(out, 'base', -12.3, -9.1, -4.2, -3.5, landing, 4.95, lightGranite);
    box(out, 'planting', -12.2, -9.2, -4.1, -3.6, 4.9, 5.35, hedge);
    // Notice board and the 1890 foundation stone on the wall at the stair.
    abox(out, 'concrete', [-17.2, 2.95, -4.98], [-15.4, 3.85, -4.88], lightGranite);
    abox(out, 'iron', [-17.1, 3.05, -5.02], [-15.5, 3.75, -4.96], dark);
    abox(out, 'stone', [-13.9, 3.2, -4.97], [-12.7, 3.75, -4.88], lightGranite);
  }
  if (level >= 2) {
    const F = facade([-10.5, -4.72], [-1, 0]);
    for (const u of [-1.77, -0.87, 0.05, 0.95, 1.7])
      fbox(out, 'iron', F, u - 0.027, u + 0.027, landing, 5.22, -0.02, 0.041, dark);
    fbox(out, 'iron', F, -1.82, 1.78, 5.2, 5.28, -0.042, 0.062, dark, { bottom: true });
  }
}
function build(out, level) {
  site(out, level);
  sanctuary(out, level);
  bellTower(out, level);
}
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
const recipe = 'union-church-hong-kong-model.mjs';
const date = '2007-10-01';
const camera = [37.2, 23, -37.5],
  lookAt = [1.2, 8.9, 6.9];
export const model = {
  id: plan.model,
  key: plan.model,
  cell: plan.cell,
  recipe,
  title: plan.title,
  wikidataId: plan.wikidataId,
  category: 'church',
  surfaces,
  build: closeup,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  appearance: {
    kind: 'historical',
    currentWorldEligible: false,
    representedDate: date,
    validFrom: date,
    validUntil: '2017-09-01',
  },
  geographicStatus: 'historical-proposal',
  orientationPolicy: 'mapped-footprint',
  groundContactBasis: frame.terrainContact.basis,
  brief:
    'The 1955 granite Union Church sanctuary, detached bell tower and Kennedy Road entrance as photographed in 2007.',
  camera,
  lookAt,
  sunDirection: [34, 67, -49],
  portableGroundY: 0.85,
  mediumFiContext: {
    scale: 1.43,
    groundY: 1,
  },
  embeddedCanonicalGraphs: [...new Set(Object.values(surfaces).flatMap((s) => s.graph ?? []))],
  recipeDependencies: [
    'place-recipe-kit.mjs',
    'montreal-museum-pavilion-geometry.mjs',
    'authored-structure-mesh.mjs',
    'polygon-triangulation.mjs',
  ],
  sourceDocuments: plan.requiredSourceDocuments,
  progressLedger: 'qualla-004.PROGRESS.md',
  qaCameras: [
    { name: 'former-granite-sanctuary-and-detached-tower', position: camera, lookAt },
    {
      name: 'kennedy-road-granite-front-and-service-stair',
      position: [18.2, 7, -24.5],
      lookAt: [1.2, 8.6, -1.7],
    },
    {
      name: 'entrance-stair-along-the-street-wall',
      position: [-26, 5, -22],
      lookAt: [-4.5, 7.2, -1],
    },
    { name: 'gable-and-side-window-wall', position: [36, 15, 34], lookAt: [8.2, 9, 9] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'union-church-hong-kong-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: 'content/worldgen/source/places/' + plan.cell + '/' + plan.model + '/models/' + recipe,
    level: 'skyline',
    export: 'skyline',
    errorMeters: 0.52,
    surfaces,
    authoredLevels: {
      district: { export: 'district', errorMeters: 0.24, surfaces },
      street: { export: 'street', errorMeters: 0.12, surfaces },
      closeup: { export: 'closeup', errorMeters: 0.048, surfaces },
    },
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original reconstruction from open photographs of 2007 (public domain) and 2017 (CC BY-SA 4.0) and ODbL site records; see reference-rights/open-review.md.',
};
