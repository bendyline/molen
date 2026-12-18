/**
 * 'attraction_splash_pad': a park water playground caught at the moment a yellow tipping pail
 * empties. Two blue spray hoops and a spotted mushroom flank a shallow wading puddle, with
 * twelve bubbling ground jets set into bands of poured rubber.
 */
import './install-deterministic-math.mjs';
import { box, lathe, linear, ring, sweep, triangle, tube } from './attraction-structure-kit.mjs';
import { tubePath } from './structure-mesh.mjs';

const palette = {
  teal: '#3fb2a8',
  yellow: '#f2c64a',
  coral: '#ef7a5f',
  blue: '#2f6db5',
  red: '#d64933',
  cream: '#fff0cb',
  navy: '#254963',
  steel: '#b3cbd0',
  puddle: '#6fbfd9',
  spray: '#dff3fb',
};
const c = Object.fromEntries(Object.entries(palette).map(([name, hex]) => [name, linear(hex)]));
const tau = 2 * Math.PI;
const whiteRef = 'palette:#ffffff';
const padY = 0.05;

function pad(out, detail = true) {
  // One continuous cross section changes colour at the pour joints and slopes into the basin.
  lathe(
    out,
    'rubber',
    [
      [0, -0.3],
      [7.5, -0.3],
      [7.5, 0.018],
      [7.45, padY],
      [5.83, padY],
      [4.28, padY, 'rubber', c.yellow],
      [2.1, padY, 'rubber', c.coral],
      [1.5, -0.07, 'rubber', c.puddle],
      [0, -0.07, 'rubber', c.puddle],
    ],
    24,
    c.teal,
    { offset: 0 },
  );
  out.addConvexPolygon('puddle', whiteRef, ring(0.03, 2, 24, 0), [0, 1, 0], () => [0, 0], c.puddle);
  if (!detail) return;

  // Raised, bevelled drain casting. Narrow bars span its recessed dark throat.
  lathe(
    out,
    'metal',
    [
      [0, -0.08],
      [0.38, -0.08],
      [0.28, 0.012],
      [0.22, 0.012],
      [0.22, -0.025],
      [0, -0.025, 'metal', c.navy],
    ],
    20,
    c.steel,
  );
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.058;
    const reach = Math.sqrt(0.23 * 0.23 - x * x);
    box(out, 'metal', [x - 0.014, -0.015, -reach], [x + 0.014, 0.008, reach], c.steel);
  }
}

// Solid tapered streams built from horizontal sections, with independent centres for the bend.
// Stations run from bottom to top. Elliptical sections also give the droplets a readable glint.
function stream(out, stations, sides = 5) {
  const rings = stations.map(([x, y, z, rx, rz]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (-tau * i) / sides;
      return [x + rx * Math.cos(a), y, z + rz * Math.sin(a)];
    }),
  );
  waterSheet(out, rings.reverse(), false);
}

function drop(out, x, y, z, radius, height) {
  lathe(
    out,
    'spray',
    [
      [0, y],
      [radius, y + 0.25 * height],
      [0.8 * radius, y + 0.53 * height],
      [0, y + height],
    ],
    4,
    c.spray,
    { center: [x, z] },
  );
}

function jets(out) {
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    const dx = Math.cos(a),
      dz = Math.sin(a);
    const x = 5 * dx,
      z = 5 * dz;
    lathe(
      out,
      'metal',
      [
        [0, 0.04],
        [0.06, 0.04],
        [0.06, 0.062],
        [0.048, 0.078],
        [0.026, 0.078],
        [0.026, 0.068],
        [0, 0.068, 'metal', c.navy],
      ],
      6,
      c.steel,
      { center: [x, z] },
    );
    const height = 1.2 + ((i * 5) % 7) * 0.1;
    const bend = 0.17 + 0.04 * (i % 3);
    const section = (t, r) => [
      x - dx * bend * t * t,
      0.07 + height * t,
      z - dz * bend * t * t,
      r,
      r,
    ];
    stream(out, [
      section(0, 0.024),
      section(0.22, 0.064),
      section(0.68, 0.045),
      section(0.91, 0.015),
    ]);
    drop(out, x - dx * bend, 0.05 + height - 0.065, z - dz * bend, 0.026, 0.065);
  }
}

function arch(out, cx, cz, heading, collar, detail = true) {
  const at = (along, y, across = 0) => [
    cx + along * Math.cos(heading) - across * Math.sin(heading),
    y,
    cz + along * Math.sin(heading) + across * Math.cos(heading),
  ];
  const radius = 1.425,
    spring = 1.15,
    gauge = 0.075;
  const segments = detail ? 16 : 10;
  const crown = Array.from({ length: segments + 1 }, (_, i) => {
    const a = (Math.PI * i) / segments;
    return at(-radius * Math.cos(a), spring + radius * Math.sin(a));
  });
  tubePath(
    out,
    'metal',
    [at(-radius, 0.035), ...crown, at(radius, 0.035)],
    gauge,
    c.blue,
    detail ? 8 : 4,
  );
  if (!detail) return;
  for (const side of [-radius, radius]) {
    const [x, , z] = at(side, 0);
    lathe(
      out,
      'metal',
      [
        [0, 0.032],
        [0.15, 0.032],
        [0.15, 0.097],
        [0.104, 0.127],
        [0.09, 0.43],
        [0.078, 0.47],
        [0, 0.47],
      ],
      8,
      collar,
      { center: [x, z] },
    );
  }

  // Split each falling filament into a streak and a bead. Open lanes remain between the fans.
  for (let i = -3; i <= 3; i++) {
    const s = i * 0.24;
    const top = spring + Math.sqrt(radius * radius - s * s) - gauge * 0.8;
    const station = (t, r) => [...at(s * (1 + 0.37 * t), top - 1.85 * t, 0.23 * t), r, r];
    stream(out, [
      station(0.72 + (Math.abs(i) % 3) * 0.08, 0.009),
      station(0.38, 0.023),
      station(0, 0.015),
    ]);
    const [x, y, z] = at(s * 1.36, top - 1.78 + 0.08 * (i % 2), 0.23);
    drop(out, x, y, z, 0.026, 0.11);
  }
}

function mushroom(out) {
  const x = -4.55,
    z = 1.45;
  lathe(
    out,
    'metal',
    [
      [0, 0.03],
      [0.26, 0.03],
      [0.26, 0.11],
      [0.17, 0.19],
      [0.12, 0.29],
      [0.115, 2.26],
      [0.24, 2.38],
      [0.26, 2.45],
      [0, 2.45],
    ],
    12,
    c.yellow,
    { center: [x, z] },
  );
  lathe(
    out,
    'metal',
    [
      [0, 2.43],
      [0.55, 2.42, 'metal', c.cream],
      [0.95, 2.37, 'metal', c.cream],
      [1, 2.41],
      [1, 2.49],
      [0.88, 2.63],
      [0.57, 2.8],
      [0.23, 2.88],
      [0, 2.9],
    ],
    24,
    c.red,
    { center: [x, z] },
  );
  // Cream spots follow the faceted dome. Each little lens seats partly inside the shell.
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6;
    const dx = Math.cos(a),
      dz = Math.sin(a);
    tube(
      out,
      'metal',
      [x + 0.68 * dx, 2.69, z + 0.68 * dz],
      [x + 0.7 * dx, 2.745, z + 0.7 * dz],
      0.124,
      c.cream,
      8,
    );
  }
  for (let i = 0; i < 10; i++) {
    const a = (tau * (i + 0.25)) / 10;
    const station = (t, crossSection) => {
      const r = 0.974 + 0.33 * t;
      const y = 2.41 - (2.26 - (i % 3) * 0.14) * t * t;
      return Array.from({ length: 4 }, (_, j) => {
        const b = (-tau * j) / 4;
        const radial = r + Math.cos(b) * 0.019;
        const lateral = Math.sin(b) * crossSection;
        return [
          x + radial * Math.cos(a) - lateral * Math.sin(a),
          y,
          z + radial * Math.sin(a) + lateral * Math.cos(a),
        ];
      });
    };
    const rows = [
      [0, 0.14],
      [0.28, 0.15],
      [0.54, 0.115],
      [0.79, 0.069],
      [0.94, 0.022],
    ];
    waterSheet(
      out,
      rows.map(([t, width]) => station(t, width)),
    );
    const end = station(1, 0)[0];
    drop(out, end[0], end[1], end[2], 0.035, 0.12);
  }
}

// Horizontal rings run clockwise in plan. Close the wide sheets at the lip and foot.
function waterSheet(out, rows, caps = true) {
  if (caps) out.addConvexPolygon('spray', whiteRef, rows[0], [0, 1, 0], () => [0, 0], c.spray);
  for (let j = 1; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = (i + 1) % rows[j].length;
      triangle(out, 'spray', [rows[j][i], rows[j][k], rows[j - 1][k]], c.spray);
      triangle(out, 'spray', [rows[j][i], rows[j - 1][k], rows[j - 1][i]], c.spray);
    }
  }
  if (caps)
    out.addConvexPolygon(
      'spray',
      whiteRef,
      rows.at(-1).toReversed(),
      [0, -1, 0],
      () => [0, 0],
      c.spray,
    );
}

const towerX = 2.94,
  towerZ = -2.77,
  halfDeck = 0.85;

function towerFrame(out) {
  const left = towerX - halfDeck,
    right = towerX + halfDeck;
  const back = towerZ - halfDeck,
    front = towerZ + halfDeck,
    toe = front + 3.9;
  const rampY = (z) => 1.6 - ((z - front) * 1.55) / (toe - front);
  // A filled wedge continues into the platform. Integral stripes keep the ramp tread flush.
  const profile = [
    [back, -0.015],
    [toe, -0.015],
    [toe, padY],
  ];
  for (let i = 0; i < 6; i++) {
    const z = toe - 0.28 - 0.6 * i;
    profile.push([z, rampY(z), 'rubber', c.teal], [z - 0.065, rampY(z - 0.065), 'rubber', c.cream]);
  }
  profile.push([front, 1.6, 'rubber', c.teal], [back, 1.6, 'rubber', c.teal]);
  sweep(out, 'metal', profile, left, right, c.blue);
  for (const x of [left, right]) {
    for (const z of [front, back]) {
      box(out, 'metal', [x - 0.077, 0.035, z - 0.077], [x + 0.077, 4.2, z + 0.077], c.red);
    }
    for (const z of [toe - 0.16, toe - 1.46, toe - 2.76]) {
      tube(out, 'metal', [x, rampY(z) - 0.04, z], [x, rampY(z) + 0.76, z], 0.027, c.blue, 8);
    }
    for (const height of [0.42, 0.78]) {
      const rail = [
        [x, padY + height, toe],
        [x, 1.6 + height, front],
        [x, 1.6 + height, back],
      ];
      if (x === left) rail.push([right, 1.6 + height, back]);
      tubePath(out, 'metal', rail, 0.034, c.yellow, 6);
    }
  }
  for (const z of [back, front]) {
    box(out, 'metal', [left - 0.065, 3.98, z - 0.098], [right + 0.066, 4.16, z + 0.098], c.blue);
    // A bearing block and an exposed boss on each end explain how the pail tips.
    const face = z === front ? 1 : -1;
    box(out, 'metal', [towerX - 0.16, 4.06, z - 0.083], [towerX + 0.16, 4.5, z + 0.083], c.yellow);
    tube(
      out,
      'metal',
      [towerX, 4.38, z + face * 0.06],
      [towerX, 4.38, z + face * 0.12],
      0.085,
      c.navy,
      8,
    );
    tube(out, 'metal', [towerX, 4.38, z], [towerX, 4.38, towerZ + face * 0.48], 0.064, c.steel, 8);
  }
}

function bucket(out, detail = true) {
  // Rotate the entire pail section (including the inside and rolled rim) about its trunnions.
  const tilt = 1.35,
    sn = Math.sin(tilt),
    cs = Math.cos(tilt);
  const at = (x, y, z) => [towerX + cs * x + sn * y, 4.38 - sn * x + cs * y, towerZ + z];
  const profile = [
    [-0.68, 0.42, c.yellow],
    [-0.62, 0.48, c.yellow],
    [-0.49, 0.5, c.yellow],
    [-0.44, 0.51, c.coral],
    [0.3, 0.68, c.yellow],
    [0.48, 0.72, c.yellow],
    [0.49, 0.76, c.yellow],
    [0.57, 0.76, c.yellow],
    [0.59, 0.68, c.cream],
    [0.39, 0.65, c.yellow],
    [-0.54, 0.41, c.yellow],
  ];
  const sides = detail ? 24 : 8;
  const rings = profile.map(([y, r]) => ring(y, r, sides, 0).map((p) => at(...p)));
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      triangle(out, 'metal', [rings[j - 1][i], rings[j - 1][k], rings[j][k]], profile[j][2]);
      triangle(out, 'metal', [rings[j - 1][i], rings[j][k], rings[j][i]], profile[j][2]);
    }
  }
  out.addConvexPolygon(
    'metal',
    whiteRef,
    rings[0].toReversed(),
    [-sn, -cs, 0],
    () => [0, 0],
    c.yellow,
  );
  out.addConvexPolygon('metal', whiteRef, rings.at(-1), [sn, cs, 0], () => [0, 0], c.yellow);
  if (!detail) return;

  const bail = Array.from({ length: 13 }, (_, i) => {
    const a = (Math.PI * i) / 12;
    return [towerX - 0.22 * Math.sin(a), 4.4 + 0.99 * Math.sin(a), towerZ + 0.63 * Math.cos(a)];
  });
  tubePath(out, 'metal', bail, 0.032, c.red, 6);

  const [lipX, lipY] = at(0.73, 0.55, 0);
  // A single fan spreads off the low lip. At the impact point, three low arcs kick back up.
  const rows = [0, 0.16, 0.33, 0.55, 0.78, 1].map((t) => {
    const x = lipX + t * 1.67,
      y = lipY - (lipY - 0.067) * t * t;
    return Array.from({ length: 8 }, (_, i) => {
      const a = (-tau * i) / 8;
      const lateral = Math.sin(a);
      return [
        x + Math.cos(a) * (0.034 + t * 0.021) - lateral * 0.045,
        y,
        towerZ + lateral * (0.24 + t * 0.33),
      ];
    });
  });
  waterSheet(out, rows);
  for (let i = -1; i <= 1; i++) {
    const x = lipX + 1.66,
      z = towerZ + i * 0.27;
    stream(out, [
      [x, 0.052, z, 0.08, 0.064],
      [x + 0.15, 0.18, z + i * 0.09, 0.048, 0.043],
      [x + 0.28, 0.25 + 0.07 * (i + 1), z + i * 0.16, 0.015, 0.02],
    ]);
  }
}

function build(out) {
  pad(out);
  jets(out);
  arch(out, -0.42, 4.14, 0.3, c.coral);
  arch(out, -1.8, -4.1, -0.38, c.yellow);
  mushroom(out);
  towerFrame(out);
  bucket(out);
}

/** Preserve the color bands at skyline distance without the thin spray or rail details. */
export function buildSplashPadSkyline(out) {
  pad(out, false);
  arch(out, -0.42, 4.14, 0.3, c.coral, false);
  arch(out, -1.8, -4.1, -0.38, c.yellow, false);
  const mushroomCenter = { center: [-4.55, 1.45] };
  lathe(
    out,
    'metal',
    [
      [0.14, 0.035],
      [0.12, 2.43],
    ],
    8,
    c.yellow,
    mushroomCenter,
  );
  lathe(
    out,
    'metal',
    [
      [0, 2.43],
      [1, 2.4],
      [1, 2.49],
      [0.57, 2.8],
      [0, 2.9],
    ],
    10,
    c.red,
    mushroomCenter,
  );
  for (const x of [towerX - halfDeck, towerX + halfDeck]) {
    for (const z of [towerZ - halfDeck, towerZ + halfDeck]) {
      box(out, 'metal', [x - 0.065, 0.035, z - 0.065], [x + 0.065, 4.2, z + 0.065], c.coral);
    }
  }
  const front = towerZ + halfDeck;
  const back = towerZ - halfDeck;
  const toe = front + 3.9;
  for (const z of [back, front]) {
    box(
      out,
      'metal',
      [towerX - halfDeck, 3.98, z - 0.1],
      [towerX + halfDeck, 4.16, z + 0.1],
      c.blue,
    );
    box(out, 'metal', [towerX - 0.16, 4.06, z - 0.085], [towerX + 0.16, 4.5, z + 0.085], c.yellow);
  }
  tube(out, 'metal', [towerX, 4.38, back], [towerX, 4.38, front], 0.064, c.steel, 6);
  sweep(
    out,
    'metal',
    [
      [back, -0.015],
      [toe, -0.015],
      [toe, padY],
      [front, 1.6, 'rubber', c.teal],
      [back, 1.6, 'rubber', c.teal],
    ],
    towerX - halfDeck,
    towerX + halfDeck,
    c.blue,
  );
  bucket(out, false);
}

const skylineSurface = { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.85, metallic: 0 };

export const splashPad = {
  id: 'attraction_splash_pad',
  recipe: 'attraction-splash-pad-model.mjs',
  title: 'Tipping pail splash pad',
  category: 'splash-pad',
  brief:
    'Twelve jets rise from a brightly banded rubber disc around a shallow puddle. Twin blue spray hoops, a spotted mushroom shower and a yellow tipping pail each cast a different shape of water.',
  origin:
    'Y=0 is the center of the disc at surrounding grade. The footing reaches -0.30 m and the ramp opens toward +Z.',
  scaleBasis:
    'A 15 m pad surrounds a 4 m puddle. A 3.9 m ramp run rises 1.55 m to the deck of a 4.2 m frame. Each spray hoop spans 3 m and the mushroom cap spans 2 m.',
  palette,
  surfaces: {
    rubber: { name: 'rubber', slot: 'foundation', roughness: 0.9, metallic: 0 },
    metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.16 },
    // Walk collision skips this water material. Only the horizontal puddle defines a water level.
    spray: {
      name: 'spray',
      slot: 'window',
      roughness: 0.3,
      metallic: 0,
      alphaMode: 'BLEND',
      baseColorFactor: [1, 1, 1, 0.45],
      doubleSided: true,
      extras: { terrainWaterMaterial: true },
    },
    puddle: {
      name: 'puddle',
      slot: 'foundation',
      roughness: 0.24,
      metallic: 0,
      alphaMode: 'BLEND',
      baseColorFactor: [1, 1, 1, 0.64],
      extras: { molenWater: true },
    },
  },
  maxRelief: 0.4,
  hostPlacement: {
    overrideSize: [20, 20],
    surface: 'grass',
    notes:
      'Center on level ground with 2.5 m of grass around the pad. Preserve the shallow depression beneath the central puddle.',
  },
  limits: 'Static water and pail. Benches, shade trees and visitors belong to the host.',
  qaCameras: [
    { name: 'eye-30m', position: [16, 1.7, 25.38], lookAt: [0, 1.75, 0] },
    { name: 'in-the-jets', position: [5.44, 1.1, 0.56], lookAt: [2.85, 2.35, -2.53], fov: 77 },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 2, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  runtimeLodOverlay: {
    level: 'skyline',
    module: 'packages/worldgen/scripts/attraction-splash-pad-model.mjs',
    export: 'buildSplashPadSkyline',
    errorMeters: 1.6,
    surfaces: { rubber: skylineSurface, metal: skylineSurface, puddle: skylineSurface },
  },
  build,
};
