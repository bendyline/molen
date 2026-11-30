/**
 * 'attraction_pavilion': a square park pavilion (gazebo) as a reusable type. A concrete plinth
 * with a front step, twelve timber posts with knee braces under a continuous wall plate, sage
 * boarded half walls with a cream cap rail and benches inside on three sides, and a pyramidal
 * hipped roof of green painted shingles over a boarded soffit, exposed hip rafters and a finial.
 * Original type study; not a replica of a named pavilion.
 */
import './install-deterministic-math.mjs';
import { lathe, linear, postSides } from './attraction-structure-kit.mjs';
import { beam, beamPath } from './authored-structure-mesh.mjs';
import { box } from './structure-mesh.mjs';

const palette = {
  concrete: '#ccc6b9',
  timber: '#946a48',
  cream: '#ede4cc',
  panel: '#a3b78f',
  seat: '#b38d61',
  shingle: '#486a56',
  hip: '#3e5a4a',
  soffit: '#e6dcc4',
};
const color = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));

const HALF = 3.05; // post line, meters from the center
const PLINTH = 3.45;
const FLOOR_Y = 0.32;
const PLATE_Y = [3.06, 3.42];
const EAVES = 3.75;
const FASCIA_Y = [3.18, 3.4];
const APEX_Y = 5.62;
const SOFFIT_APEX_Y = 5.36;
const STATIONS = [-HALF, -HALF / 3, HALF / 3, HALF];
const SEAT_Y = FLOOR_Y + 0.45;
const RAIL_Y = FLOOR_Y + 0.85;

/** Soffit height above a point: the underside of the pyramid roof. */
const soffit = (x, z) =>
  SOFFIT_APEX_Y - (SOFFIT_APEX_Y - FASCIA_Y[0]) * (Math.max(Math.abs(x), Math.abs(z)) / EAVES);

/** The twelve bays: four sides of three, each [start, end] along the side, plus its frame. */
function bays() {
  const result = [];
  for (const [side, fixed, axis] of [
    ['front', HALF, 'x'],
    ['back', -HALF, 'x'],
    ['left', -HALF, 'z'],
    ['right', HALF, 'z'],
  ])
    for (let i = 0; i < 3; i++) {
      const a = STATIONS[i],
        b = STATIONS[i + 1];
      const at = (t, y) => (axis === 'x' ? [t, y, fixed] : [fixed, y, t]);
      result.push({ side, index: i, a, b, at, axis, fixed, entrance: side === 'front' && i === 1 });
    }
  return result;
}

function posts(out) {
  const seen = new Set();
  for (const bay of bays())
    for (const t of [bay.a, bay.b]) {
      const [x, , z] = bay.at(t, 0);
      const key = `${x.toFixed(3)},${z.toFixed(3)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      box(
        out,
        'plinth',
        [x - 0.15, FLOOR_Y - 0.02, z - 0.15],
        [x + 0.15, FLOOR_Y + 0.08, z + 0.15],
        color.concrete,
      );
      postSides(out, 'timber', x, z, FLOOR_Y + 0.08, PLATE_Y[0] + 0.01, 0.2, 0.2, color.timber);
    }
}

function plates(out) {
  const outer = HALF + 0.12,
    inner = HALF - 0.12;
  for (const sign of [-1, 1]) {
    box(
      out,
      'timber',
      [-outer, PLATE_Y[0], sign * HALF - 0.12],
      [outer, PLATE_Y[1], sign * HALF + 0.12],
      color.timber,
    );
    box(
      out,
      'timber',
      [sign * HALF - 0.12, PLATE_Y[0], -inner],
      [sign * HALF + 0.12, PLATE_Y[1], inner],
      color.timber,
    );
  }
}

function bayDetail(out, bay) {
  const length = bay.b - bay.a;
  const dir = Math.sign(length);
  // Knee braces from each post up to the plate, in the plane of the side.
  for (const [t, toward] of [
    [bay.a, dir],
    [bay.b, -dir],
  ])
    beam(
      out,
      'timber',
      bay.at(t + toward * 0.1, PLATE_Y[0] - 0.62),
      bay.at(t + toward * 0.72, PLATE_Y[0] + 0.02),
      0.1,
      0.1,
      color.timber,
    );
  if (bay.entrance) return;
  // Boarded half wall between the posts, its cap rail lapping into them.
  const a = Math.min(bay.a, bay.b) + 0.1,
    b = Math.max(bay.a, bay.b) - 0.1;
  const lo = bay.axis === 'x' ? [a, FLOOR_Y, bay.fixed - 0.03] : [bay.fixed - 0.03, FLOOR_Y, a];
  const hi = bay.axis === 'x' ? [b, RAIL_Y, bay.fixed + 0.03] : [bay.fixed + 0.03, RAIL_Y, b];
  box(out, 'panel', lo, hi, color.panel);
  const capLo =
    bay.axis === 'x' ? [a - 0.06, RAIL_Y, bay.fixed - 0.08] : [bay.fixed - 0.08, RAIL_Y, a - 0.06];
  const capHi =
    bay.axis === 'x'
      ? [b + 0.06, RAIL_Y + 0.05, bay.fixed + 0.08]
      : [bay.fixed + 0.08, RAIL_Y + 0.05, b + 0.06];
  box(out, 'timber', capLo, capHi, color.cream);
}

function benches(out) {
  // Two-plank seats inside the half walls, on slab legs; the front keeps its entrance open.
  const runs = [
    ['x', -HALF, 1, -2.92, 2.92],
    ['z', -HALF, 1, -2.5, 2.5],
    ['z', HALF, -1, -2.5, 2.5],
    ['x', HALF, -1, -2.92, -1.12],
    ['x', HALF, -1, 1.12, 2.92],
  ];
  for (const [axis, fixed, inward, from, to] of runs) {
    const span = (t0, t1, d0, d1, y0, y1, tint) => {
      const n0 = fixed + inward * d0,
        n1 = fixed + inward * d1;
      const [m0, m1] = [Math.min(n0, n1), Math.max(n0, n1)];
      if (axis === 'x') box(out, 'timber', [t0, y0, m0], [t1, y1, m1], tint);
      else box(out, 'timber', [m0, y0, t0], [m1, y1, t1], tint);
    };
    span(from, to, 0.13, 0.31, SEAT_Y - 0.045, SEAT_Y, color.seat);
    span(from, to, 0.34, 0.52, SEAT_Y - 0.045, SEAT_Y, color.seat);
    const legs = Math.max(2, Math.round((to - from) / 1.2) + 1);
    for (let i = 0; i < legs; i++) {
      const t = from + 0.1 + (i / (legs - 1)) * (to - from - 0.2);
      span(t - 0.025, t + 0.025, 0.06, 0.48, FLOOR_Y, SEAT_Y - 0.045, color.timber);
    }
  }
}

function roof(out) {
  const corner = EAVES * Math.SQRT2;
  const square = { offset: Math.PI / 4 };
  // Cream fascia, the shingled pyramid and its boarded soffit.
  lathe(
    out,
    'timber',
    [
      [corner, FASCIA_Y[0]],
      [corner, FASCIA_Y[1]],
    ],
    4,
    color.cream,
    square,
  );
  lathe(
    out,
    'roof',
    [
      [corner, FASCIA_Y[1]],
      [0, APEX_Y],
    ],
    4,
    color.shingle,
    square,
  );
  lathe(
    out,
    'timber',
    [
      [0, SOFFIT_APEX_Y],
      [corner, FASCIA_Y[0]],
    ],
    4,
    color.soffit,
    square,
  );
  // Hip caps on the four corners.
  for (const [sx, sz] of [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ]) {
    const e = EAVES - 0.02;
    const lift = 0.05;
    beamPath(
      out,
      'roof',
      [
        [sx * e, FASCIA_Y[1] + lift, sz * e],
        [sx * 0.05, APEX_Y + lift - 0.04, sz * 0.05],
      ],
      0.13,
      0.08,
      color.hip,
    );
    // Exposed hip rafter under the soffit, bearing on the plate corner.
    // Its top stays clear of the soffit, whose hip crease falls away to either side.
    const start = [sx * HALF, 0, sz * HALF],
      end = [sx * 0.1, 0, sz * 0.1];
    beam(
      out,
      'timber',
      [start[0], soffit(start[0], start[2]) - 0.12, start[2]],
      [end[0], soffit(end[0], end[2]) - 0.12, end[2]],
      0.1,
      0.16,
      color.timber,
    );
  }
  // Turned pendant where the rafters meet, and the finial above the apex.
  lathe(
    out,
    'timber',
    [
      [0, 4.98],
      [0.08, 5.0],
      [0.15, 5.1],
      [0.15, SOFFIT_APEX_Y - 0.02],
      [0, SOFFIT_APEX_Y - 0.02],
    ],
    8,
    color.timber,
  );
  lathe(
    out,
    'timber',
    [
      [0, APEX_Y - 0.12],
      [0.17, APEX_Y - 0.12],
      [0.17, APEX_Y + 0.08],
      [0.09, APEX_Y + 0.12],
      [0.11, APEX_Y + 0.2],
      [0.12, APEX_Y + 0.28],
      [0.08, APEX_Y + 0.36],
      [0.025, APEX_Y + 0.4],
      [0.018, APEX_Y + 0.6],
      [0, APEX_Y + 0.64],
    ],
    8,
    color.cream,
  );
}

function build(out) {
  // Concrete plinth buried to Y=-0.7, its floor 0.32 m up, and a front step.
  box(out, 'plinth', [-PLINTH, -0.7, -PLINTH], [PLINTH, FLOOR_Y, PLINTH], color.concrete);
  box(out, 'plinth', [-1.3, -0.7, PLINTH - 0.1], [1.3, 0.16, PLINTH + 0.43], color.concrete);
  posts(out);
  plates(out);
  for (const bay of bays()) bayDetail(out, bay);
  benches(out);
  roof(out);
}

export const pavilion = {
  id: 'attraction_pavilion',
  recipe: 'attraction-pavilion-model.mjs',
  title: 'Square park pavilion',
  category: 'pavilion',
  brief:
    'Square park pavilion about 7.5 m across the eaves: a concrete plinth with a front step, twelve stained timber posts with knee braces under a continuous wall plate, sage boarded half walls with a cream cap rail on every bay but the open front entrance, two-plank benches inside on three sides, and a pyramidal hipped roof of green painted shingles with hip caps, a cream fascia, a boarded soffit over exposed hip rafters and a turned finial.',
  origin:
    'Ground attachment plane Y=0 at the center of the plinth; the concrete plinth reaches Y=-0.7 m so the pavilion stays seated on gentle slopes. The open entrance and its step face +Z.',
  scaleBasis:
    'Authored type values for a municipal park shelter: 6.9 m square plinth with its floor 0.32 m up, posts on a 6.1 m square, 2.7 m clear under the plate, eaves 7.5 m square at 3.2–3.4 m, apex 5.6 m and finial tip near 6.3 m.',
  palette,
  surfaces: {
    plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
    timber: {
      graph: 'wood_plain',
      slot: 'trim',
      roughness: 0.84,
      metallic: 0,
      projection: 'long-edge',
    },
    panel: { graph: 'wood_board_batten', slot: 'wall', roughness: 0.86, metallic: 0 },
    roof: { graph: 'wood_painted_shingle', slot: 'roof', roughness: 0.76, metallic: 0 },
  },
  maxRelief: 0.6,
  hostPlacement: {
    overrideSize: [18, 18],
    surface: 'grass',
    notes:
      'Its footprint is 7.6 m square at the eaves and hip caps, 7.7 m deep with the front step; an override rectangle of 14–24 m leaves room to walk round it. Place it at scale 1; 0.8–1.25 still reads as a pavilion, but the benches and the 2.7 m clearance under the plate are authored for people of ordinary size. A walker meets the importer’s convex hull of the whole pavilion and cannot sit inside it.',
  },
  limits:
    'Exterior type study only: no lighting, signage or bins, the benches are not seats an actor can use, and collision is the whole convex hull rather than posts and walls.',
  qaCameras: [
    { name: 'eye-30m', position: [15, 1.7, 24], lookAt: [0, 2.4, 0] },
    { name: 'benches-and-rafters', position: [1.6, 1.6, 6.2], lookAt: [-0.6, 2.4, -2] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 2.5, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
