/** 'attraction_swimming_pool': a municipal open-air lido with a six-lane tank, a learner
 * pool and a white clock-fronted changing house. Both tiled basins belong to the deck casting. */
import './install-deterministic-math.mjs';
import earcut from 'earcut';
import { box, linear, plate, prism, tube, verticalFrame } from './attraction-structure-kit.mjs';
import { normalFor } from './authored-structure-mesh.mjs';
import { quad, tubePath } from './structure-mesh.mjs';

const palette = {
  concrete: '#e8e4da',
  coping: '#f6f1e4',
  tile: '#a7d8ea',
  lane: '#1f4e8c',
  water: '#3fa5d1',
  white: '#f4f2ec',
  blue: '#2f6db5',
  red: '#d23b2f',
  frame: '#9aa3a8',
  steel: '#c9d4d8',
  roof: '#c3c8c6',
  shadowBlue: '#30556b',
};
const c = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const ref = 'palette:#ffffff';
const waterY = -0.15;
const site = [-25, 25, -17, 17];
const main = { rect: [-18, 7, -4.75, 7.75], deep: 2, shallow: 1.2, lanes: 6, run: 3.5 };
const learner = { rect: [11, 19, -2, 4], deep: 0.6, shallow: 0.6, lanes: 0, run: 2 };

function corners([x0, x1, z0, z1], margin = 0) {
  return [
    [x0 - margin, z0 - margin],
    [x1 + margin, z0 - margin],
    [x1 + margin, z1 + margin],
    [x0 - margin, z1 + margin],
  ];
}

// A horizontal face with any number of through openings.
function perforatedFace(out, rings, y, up) {
  const points = rings.flat();
  const starts = [];
  let count = rings[0].length;
  for (const hole of rings.slice(1)) {
    starts.push(count);
    count += hole.length;
  }
  const indices = earcut(points.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const face = indices.slice(i, i + 3).map((k) => [points[k][0], y, points[k][1]]);
    out.addTriangle('concrete', ref, face, [0, up, 0], [], c.concrete);
  }
}

function joinRings(out, component, a, b, normals, color) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    quad(out, component, [a[i], a[j], b[j], b[i]], normals[i], color);
  }
}
const outward = [
  [0, 0, -1],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
];
const upward = outward.map(() => [0, 1, 0]);
const level = (ring, y) => ring.map(([x, z]) => [x, y, z]);

function deck(out) {
  const edge = corners(site);
  const pools = [main, learner];
  perforatedFace(out, [edge, ...pools.map((p) => corners(p.rect, 0.48))], 0, 1);
  perforatedFace(out, [edge, ...pools.map((p) => corners(p.rect, 0.2))], -0.3, -1);
  joinRings(out, 'concrete', level(edge, -0.3), level(edge, 0), outward, c.concrete);
  for (const p of pools) {
    const rim = (margin) => level(corners(p.rect, margin), 0);
    joinRings(out, 'tile', rim(0.48), rim(0.39), upward, c.lane);
    joinRings(out, 'tile', rim(0.39), rim(0), upward, c.coping);
    basin(out, p);
  }
}

function basin(out, { rect, deep, shallow, lanes, run }) {
  const [x0, x1, z0, z1] = rect;
  const floor = (x) => waterY - deep + ((deep - shallow) * (x - x0)) / (x1 - x0);
  const start = x1 - run,
    rampZ = z1 - 1.36;
  const lip = -0.012;
  const rampSlope = (lip - floor(start)) / run;
  const ramp = (x) => floor(start) + (x - start) * rampSlope;
  const rows = [z0, rampZ, z1];
  const centers = Array.from({ length: lanes }, (_, i) => z0 + ((i + 0.5) * (z1 - z0)) / lanes);
  // Inlay the turning Ts and centerlines directly into the sloping floor.
  for (const z of centers) rows.push(z - 0.37, z - 0.115, z + 0.115, z + 0.37);
  rows.sort((a, b) => a - b);
  const baseStations = [x0, x1, start];
  if (lanes) baseStations.push(x0 + 0.85, x0 + 1.1, x1 - 1.1, x1 - 0.85);
  baseStations.sort((a, b) => a - b);
  const rampStations = [...baseStations];
  const tread = run / (lanes ? 8 : 5);
  for (let i = 1; i < (lanes ? 8 : 5); i++)
    rampStations.push(start + i * tread - 0.055, start + i * tread);
  rampStations.sort((a, b) => a - b);
  const strip = (a, b, za, zb, height, color) => {
    const face = [
      [a, height(a), zb],
      [b, height(b), zb],
      [b, height(b), za],
      [a, height(a), za],
    ];
    quad(out, 'tile', face, normalFor(...face), color);
  };
  for (let i = 1; i < rows.length; i++) {
    const za = rows[i - 1],
      zb = rows[i],
      midZ = (za + zb) / 2;
    const stations = midZ > rampZ ? rampStations : baseStations;
    for (let j = 1; j < stations.length; j++) {
      const a = stations[j - 1],
        b = stations[j],
        x = (a + b) / 2;
      const onRamp = midZ > rampZ && x > start;
      const height = onRamp ? ramp : floor;
      const turning = x < x0 + 1.1 || x > x1 - 1.1;
      const marking =
        x > x0 + 0.85 &&
        x < x1 - 0.85 &&
        centers.some((z) => Math.abs(midZ - z) < (turning ? 0.37 : 0.115));
      const stripe = onRamp ? (x - start) % tread > tread - 0.055 : marking;
      strip(a, b, za, zb, height, stripe ? c.lane : c.tile);
      if (za === z0 || zb === z1) {
        const z = za === z0 ? z0 : z1;
        quad(
          out,
          'tile',
          [
            [a, height(a), z],
            [b, height(b), z],
            [b, 0, z],
            [a, 0, z],
          ],
          [0, 0, za === z0 ? 1 : -1],
          c.tile,
        );
      }
    }
    for (const x of [x0, x1]) {
      const y = x === x1 && midZ > rampZ ? lip : floor(x);
      quad(
        out,
        'tile',
        [
          [x, y, za],
          [x, y, zb],
          [x, 0, zb],
          [x, 0, za],
        ],
        [x === x0 ? 1 : -1, 0, 0],
        c.tile,
      );
    }
  }
  out.addTriangle(
    'tile',
    ref,
    [
      [start, floor(start), rampZ],
      [x1, lip, rampZ],
      [x1, floor(x1), rampZ],
    ],
    [0, 0, -1],
    [],
    c.tile,
  );

  // The underside of the slab turns down around each basin, then across its base.
  const outside = corners(rect, 0.2);
  const bottom = outside.map(([x, z]) => [x, floor(x) - 0.2, z]);
  joinRings(out, 'concrete', bottom, level(outside, -0.3), outward, c.concrete);
  quad(out, 'concrete', bottom, normalFor(...bottom), c.concrete);

  // Stop the water at the intersection with the ramp, leaving its entry dry.
  const wetX = start + (waterY - floor(start)) / rampSlope;
  const embed = 0.003;
  prism(
    out,
    'water',
    [
      [x0 - embed, z0 - embed],
      [x1 + embed, z0 - embed],
      [x1 + embed, rampZ + embed],
      [wetX + embed, rampZ + embed],
      [wetX + embed, z1 + embed],
      [x0 - embed, z1 + embed],
    ],
    waterY - 0.012,
    waterY,
    c.water,
  );
}

// The line is one closed spindle profile. Each float narrows to the cord between floats.
function laneRope(out, z) {
  const [x0, x1] = main.rect;
  const pitch = (x1 - x0) / 25;
  const ring = (x, r) =>
    Array.from({ length: 6 }, (_, i) => {
      const angle = (2 * Math.PI * i) / 6;
      return [x, waterY + 0.032 + r * Math.cos(angle), z + r * Math.sin(angle)];
    });
  let last = ring(x0 - 0.008, 0.028);
  out.addConvexPolygon('metal', ref, last, [-1, 0, 0], () => [0, 0], c.white);
  for (let i = 0; i < 25; i++) {
    const x = x0 + i * pitch;
    const tint = i % 2 ? c.white : c.red;
    for (const [t, r] of [
      [0.09, 0.082],
      [0.87, 0.082],
      [1, 0.028],
    ]) {
      const next = ring(x + t * pitch + (i === 24 && t === 1 ? 0.008 : 0), r);
      for (let j = 0; j < 6; j++) {
        const k = (j + 1) % 6;
        const face = [last[j], last[k], next[k], next[j]];
        quad(out, 'metal', face, normalFor(...face), tint);
      }
      last = next;
    }
  }
  out.addConvexPolygon('metal', ref, last, [1, 0, 0], () => [0, 0], c.white);
}

function ladder(out, x, edge, side, bottom) {
  const z = edge - side * 0.24;
  for (const dx of [-0.285, 0.285]) {
    const px = x + dx;
    const path = [[px, -0.04, edge + side * 0.48]];
    for (let i = 0; i <= 6; i++) {
      const a = (Math.PI * i) / 6;
      path.push([px, 0.48 + 0.36 * Math.sin(a), edge + side * (0.12 + 0.36 * Math.cos(a))]);
    }
    path.push([px, bottom, z], [px, bottom - 0.07, edge + side * 0.018]);
    tubePath(out, 'metal', path, 0.036, c.steel, 6);
  }
  for (let y = -0.26; y > bottom; y -= 0.27)
    box(out, 'metal', [x - 0.29, y - 0.025, z - 0.062], [x + 0.29, y + 0.025, z + 0.062], c.steel);
}

function poolHouse(out) {
  // The recess is cut into the wall footprint. The clipped projecting canopy shades the doors.
  const plan = [
    [-12, -14.5],
    [12, -14.5],
    [12, -9.5],
    [1.65, -9.5],
    [1.65, -10.32],
    [-1.65, -10.32],
    [-1.65, -9.5],
    [-12, -9.5],
  ];
  prism(out, 'render', plan, -0.07, 3.02, c.white);
  prism(out, 'metal', corners([-12.28, 12.28, -14.75, -9.18]), 3.005, 3.2, c.frame);
  box(out, 'metal', [-12.11, 3.19, -14.58], [12.11, 3.235, -9.36], c.roof);
  for (const x of [-10.25, -7.5, -4.75, 4.75, 7.5, 10.25]) {
    box(out, 'metal', [x - 0.59, 0.015, -9.51], [x + 0.59, 2.28, -9.455], c.shadowBlue);
    box(out, 'metal', [x - 0.525, 0.032, -9.47], [x + 0.525, 2.22, -9.425], c.blue);
    box(out, 'metal', [x + 0.34, 1, -9.44], [x + 0.39, 1.21, -9.385], c.steel);
    tube(out, 'metal', [x, 1.76, -9.433], [x, 1.76, -9.405], 0.167, c.steel, 12);
    tube(out, 'metal', [x, 1.76, -9.411], [x, 1.76, -9.396], 0.125, c.shadowBlue, 12);
  }
  for (const x of [-0.59, 0.59]) {
    box(out, 'metal', [x - 0.578, 0.02, -10.34], [x + 0.578, 2.33, -10.27], c.blue);
    box(out, 'metal', [x - 0.44, 1.03, -10.28], [x + 0.44, 2.17, -10.25], c.shadowBlue);
    box(out, 'metal', [x - 0.38, 0.94, -10.28], [x + 0.38, 0.99, -10.21], c.steel);
  }
  const canopy = [
    [-2.43, -9.6],
    [2.43, -9.6],
    [2.43, -8.58],
    [2.11, -8.26],
    [-2.11, -8.26],
    [-2.43, -8.58],
  ];
  prism(out, 'metal', canopy, 2.41, 2.54, c.blue);
  // Low stepped clock crown, with the dial just proud of its white surround.
  const crown = [
    [-1.14, -9.68],
    [1.14, -9.68],
    [1.14, -9.09],
    [0.91, -8.93],
    [-0.91, -8.93],
    [-1.14, -9.09],
  ];
  prism(out, 'render', crown, 2.52, 3.67, c.white);
  const cy = 3.105;
  tube(out, 'metal', [0, cy, -8.951], [0, cy, -8.865], 0.465, c.lane, 24);
  tube(out, 'metal', [0, cy, -8.879], [0, cy, -8.843], 0.405, c.coping, 24);
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    const hand = (r) => [r * Math.sin(angle), cy + r * Math.cos(angle), -8.84];
    tube(out, 'metal', hand(i % 3 ? 0.31 : 0.28), hand(0.36), 0.013, c.lane, 6);
  }
  for (const [x, y] of [
    [-0.18, 0.12],
    [0.21, 0.19],
  ])
    tube(out, 'metal', [0, cy, -8.831], [x, cy + y, -8.831], 0.021, c.shadowBlue, 6);
}

function furniture(out) {
  // Low competition board, bolted tail and cylindrical fulcrum on a cast pedestal.
  const z = 1.5 - 12.5 / 6 / 2;
  box(out, 'concrete', [-20.84, -0.035, z - 0.53], [-18.53, 0.18, z + 0.53], c.coping);
  for (const x of [-20.59, -18.88]) {
    box(out, 'metal', [x - 0.14, 0.17, z - 0.29], [x + 0.14, 0.69, z + 0.29], c.blue);
    tube(out, 'metal', [x, 0.66, z - 0.34], [x, 0.66, z + 0.34], 0.087, c.frame, 8);
  }
  const board = [
    [-20.8, z - 0.28],
    [-16.45, z - 0.28],
    [-16.34, z - 0.2],
    [-16.34, z + 0.2],
    [-16.45, z + 0.28],
    [-20.8, z + 0.28],
  ];
  prism(out, 'metal', board, 0.735, 0.85, c.coping);
  const side = verticalFrame([0, 0, z], [0, 0, 1]);
  plate(
    out,
    'concrete',
    side,
    [
      [22.55, -0.03],
      [20.795, -0.03],
      [20.795, 0.84],
      [22.55, 0.012],
    ],
    [],
    0.58,
    c.concrete,
  );

  // White guard chair looking across the front long side of the pool.
  const cx = -3.5,
    cz = 9.75;
  const at = (x, y, z) => [cx + x, y, cz + z];
  for (const s of [-1, 1]) {
    tubePath(
      out,
      'metal',
      [
        at(s * 0.56, -0.026, 0.61),
        at(s * 0.38, 1.49, 0.29),
        at(s * 0.38, 1.49, -0.29),
        at(s * 0.55, -0.026, -0.7),
      ],
      0.053,
      c.white,
      8,
    );
    tubePath(
      out,
      'metal',
      [
        at(s * 0.36, 1.48, -0.24),
        at(s * 0.36, 1.82, -0.26),
        at(s * 0.36, 1.85, 0.28),
        at(s * 0.36, 2.16, 0.38),
      ],
      0.032,
      c.white,
      8,
    );
  }
  for (let i = 1; i <= 4; i++) {
    const t = i / 5,
      y = 1.49 * t,
      z = -0.7 + 0.41 * t,
      w = 0.55 - 0.17 * t;
    box(out, 'metal', at(-w, y - 0.025, z - 0.065), at(w, y + 0.025, z + 0.065), c.white);
  }
  box(out, 'metal', at(-0.43, 1.46, -0.36), at(0.43, 1.54, 0.33), c.white);
  box(out, 'metal', at(-0.37, 1.72, 0.29), at(0.37, 2.2, 0.37), c.white);
  // A striped rescue buoy hangs behind the seat on the approach from the gate.
  const parts = 16,
    sides = 6;
  const point = (i, j) => {
    const a = (2 * Math.PI * i) / parts,
      b = (2 * Math.PI * j) / sides;
    const r = 0.259 + 0.074 * Math.cos(b);
    return at(r * Math.cos(a), 1.41 + r * Math.sin(a), 0.42 + 0.074 * Math.sin(b));
  };
  for (let i = 0; i < parts; i++)
    for (let j = 0; j < sides; j++) {
      const face = [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)];
      quad(out, 'metal', face, normalFor(...face), i % 4 === 0 ? c.white : c.red);
    }
}

function boundary(out) {
  const outline = [
    [-2.4, 16.8],
    [-24.8, 16.8],
    [-24.8, -16.8],
    [24.8, -16.8],
    [24.8, 16.8],
    [2.4, 16.8],
    [2.4, 16.52],
    [24.52, 16.52],
    [24.52, -16.52],
    [-24.52, -16.52],
    [-24.52, 16.52],
    [-2.4, 16.52],
  ];
  prism(out, 'concrete', outline, -0.05, 0.9, c.concrete);
  for (const x of [-2.4, 2.4]) {
    box(out, 'render', [x - 0.21, -0.03, 16.44], [x + 0.21, 0.99, 16.88], c.white);
    box(out, 'tile', [x - 0.236, 0.975, 16.42], [x + 0.236, 1.035, 16.9], c.lane);
  }
  // Enamel nameplate on the street side of the entrance, in raised block lettering.
  box(out, 'metal', [-4.68, 0.25, 16.79], [-2.84, 0.77, 16.842], c.lane);
  const frame = verticalFrame([-3.76, 0.36, 16.85], [0, 0, 1]);
  const letters = [
    [
      [0, 0],
      [0.24, 0],
      [0.24, 0.057],
      [0.06, 0.057],
      [0.06, 0.3],
      [0, 0.3],
    ],
    [
      [0, 0],
      [0.06, 0],
      [0.06, 0.3],
      [0, 0.3],
    ],
    [
      [0, 0],
      [0.17, 0],
      [0.25, 0.07],
      [0.25, 0.23],
      [0.17, 0.3],
      [0, 0.3],
    ],
    [
      [0.06, 0],
      [0.2, 0],
      [0.26, 0.06],
      [0.26, 0.24],
      [0.2, 0.3],
      [0.06, 0.3],
      [0, 0.24],
      [0, 0.06],
    ],
  ];
  const openings = [
    [],
    [],
    [
      [
        [0.06, 0.055],
        [0.15, 0.055],
        [0.19, 0.09],
        [0.19, 0.21],
        [0.15, 0.245],
        [0.06, 0.245],
      ],
    ],
    [
      [
        [0.06, 0.075],
        [0.08, 0.055],
        [0.18, 0.055],
        [0.2, 0.075],
        [0.2, 0.225],
        [0.18, 0.245],
        [0.08, 0.245],
        [0.06, 0.225],
      ],
    ],
  ];
  for (let i = 0; i < letters.length; i++) {
    const offset = [-0.63, -0.24, -0.03, 0.38][i];
    const project = ([x, y]) => [-x - offset, y];
    plate(
      out,
      'metal',
      frame,
      letters[i].map(project),
      openings[i].map((h) => h.map(project)),
      0.023,
      c.white,
    );
  }
}

function build(out) {
  deck(out);
  for (let i = 1; i < 6; i++) laneRope(out, main.rect[2] + (i * 12.5) / 6);
  ladder(out, -15, main.rect[3], 1, -1.64);
  ladder(out, 4.8, main.rect[2], -1, -1.18);
  ladder(out, 12.45, learner.rect[3], 1, -0.61);
  ladder(out, 17.55, learner.rect[2], -1, -0.61);
  poolHouse(out);
  furniture(out);
  boundary(out);
}

export const swimmingPool = {
  id: 'attraction_swimming_pool',
  recipe: 'attraction-swimming-pool-model.mjs',
  title: 'Municipal open-air lido',
  category: 'swimming-pool',
  brief:
    'Red and white floats divide the blue race tank into six lanes. A smaller teaching pool, a springboard, a high white guard chair and a clock over the changing-house entrance complete the lido.',
  origin:
    'Y=0 is the deck at the center of the site. The front gate faces +Z. The slab is 0.30 m thick and the shell below the deep end reaches Y=-2.36 m.',
  scaleBasis:
    '50 × 34 m enclosure. The 25 × 12.5 m racing basin has 1.2 to 2.0 m of water depth and the 8 × 6 m learner basin has 0.6 m. Both waterlines are 0.15 m below deck. The changing house measures 24 × 5 m with a 3.2 m roof edge.',
  palette,
  surfaces: {
    concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
    tile: { graph: 'tile_ceramic', slot: 'wall', roughness: 0.43, metallic: 0 },
    render: { graph: 'stucco', slot: 'wall', roughness: 0.85, metallic: 0 },
    metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.46, metallic: 0.18 },
    water: {
      name: 'pool-water',
      slot: 'trim',
      roughness: 0.08,
      metallic: 0,
      alphaMode: 'BLEND',
      baseColorFactor: [1, 1, 1, 0.52],
      extras: { molenWater: true },
    },
  },
  maxRelief: 0.4,
  hostPlacement: {
    overrideSize: [50, 34],
    surface: 'paved',
    notes:
      'Set the model override groundCutout to two rings in model coordinates: [[[-18, -4.75], [7, -4.75], [7, 7.75], [-18, 7.75]], [[11, -2], [19, -2], [19, 4], [11, 4]]]. Keep the paved ground beneath the deck surface and leave the central +Z gateway clear.',
  },
  limits:
    'Static water, equipment and changing-room doors. TourCo supplies the swimmers, loungers and umbrellas.',
  qaCameras: [
    { name: 'eye-30m', position: [43, 1.7, 41], lookAt: [0, 1, 0] },
    { name: 'poolside', position: [8.8, 1.65, 4.95], lookAt: [-14, -0.1, 1.65] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 1, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: {
    scale: 0.62,
    neighborStyle: 'molen.worldgen.generic.house',
    groundY: -0.025,
    groundOpening: JSON.stringify(corners(main.rect)),
    additionalGroundOpenings: JSON.stringify([corners(learner.rect)]),
  },
  build,
};
