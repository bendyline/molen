/**
 * 'attraction_balloon_base': a park balloon station with a segmented landing ring, a blue
 * winch and a glazed ticket cabin. Two white rails follow the landing circle and turn down
 * the boarding ramp. A lower fence encloses the grass and four tie-downs.
 */
import './install-deterministic-math.mjs';
import {
  box,
  circle2,
  lathe,
  linear,
  plate,
  prism,
  triangle,
  tube,
  verticalFrame,
} from './attraction-structure-kit.mjs';
import { tubePath } from './structure-mesh.mjs';

const palette = {
  concrete: '#c9c4ba',
  yellow: '#f2c230',
  white: '#f2f2ee',
  rubber: '#3a3f44',
  navy: '#1f3f6b',
  cable: '#2b2b2b',
  steel: '#adb9be',
  glass: '#b7e2eb',
};
const c = Object.fromEntries(Object.entries(palette).map(([name, hex]) => [name, linear(hex)]));
const turn = 2 * Math.PI;
const deckY = 0.6;
const halfRamp = 1;
const gateAngle = Math.asin(halfRamp / 7);
const heelZ = Math.cos(gateAngle) * 7;
const toeZ = heelZ + 4.8;
const ref = 'palette:#ffffff';

function polar(radius, angle, y) {
  return [radius * Math.sin(angle), y, radius * Math.cos(angle)];
}

function face(out, part, points, normal, tint) {
  out.addQuad(
    part,
    ref,
    points,
    normal,
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    tint,
  );
}

function landing(out) {
  // One continuous solid. The missing front side of the disc is the ramp-to-pad joint.
  // Each colour change on the floor is an edge in the mesh, including the gondola outline.
  const angles = [-gateAngle];
  for (let i = 0; i < 23; i++) angles.push(gateAngle + (i * (turn - 2 * gateAngle)) / 23);
  const bottom = -0.45;
  for (let i = 0; i < angles.length; i++) {
    const a = angles[i],
      b = angles[(i + 1) % angles.length];
    const arc = (radius, y) => [polar(radius, a, y), polar(radius, b, y)];
    const [loA, loB] = arc(7, bottom);
    triangle(out, 'slab', [[0, bottom, 0], loB, loA], c.concrete);
    if (i !== 0) {
      const [hiA, hiB] = arc(7, deckY);
      const normal = polar(1, (a + (i === angles.length - 1 ? b + turn : b)) / 2, 0);
      face(out, 'slab', [loA, loB, hiB, hiA], normal, c.concrete);
    }
    const [innerA, innerB] = arc(2.94, deckY);
    triangle(out, 'mat', [[0, deckY, 0], innerA, innerB], c.rubber);
    for (const [inner, outer, part, tint] of [
      [2.94, 3.06, 'guide', c.white],
      [3.06, 6, 'mat', c.rubber],
      [6, 7, 'slab', i % 6 < 4 ? c.yellow : c.white],
    ]) {
      const [p, q] = arc(inner, deckY),
        [r, s] = arc(outer, deckY);
      face(out, part, [p, r, s, q], [0, 1, 0], tint);
    }
  }

  const rise = deckY - 0.02;
  const run = toeZ - heelZ;
  const len = Math.hypot(run, rise);
  const heel = (x, y) => [x, y, heelZ],
    toe = (x, y) => [x, y, toeZ];
  face(
    out,
    'slab',
    [heel(-1, deckY), toe(-1, 0.02), toe(1, 0.02), heel(1, deckY)],
    [0, run / len, rise / len],
    c.concrete,
  );
  face(
    out,
    'slab',
    [heel(-1, bottom), heel(1, bottom), toe(1, bottom), toe(-1, bottom)],
    [0, -1, 0],
    c.concrete,
  );
  face(
    out,
    'slab',
    [toe(-1, bottom), toe(1, bottom), toe(1, 0.02), toe(-1, 0.02)],
    [0, 0, 1],
    c.concrete,
  );
  for (const x of [-1, 1])
    face(
      out,
      'slab',
      [heel(x, bottom), toe(x, bottom), toe(x, 0.02), heel(x, deckY)],
      [x, 0, 0],
      c.concrete,
    );
}

function railings(out) {
  // The inner rails use square-section tubing, returning down both sides of the ramp.
  const inner = [],
    r = 6.8,
    start = Math.asin(0.94 / r);
  const railSpans = 18;
  for (let i = 0; i <= railSpans; i++)
    inner.push(polar(r, start + ((turn - 2 * start) * i) / railSpans, deckY));
  const stations = [
    [0.94, 0.02, toeZ - 0.04],
    [0.94, 0.31, (heelZ + toeZ) / 2],
    ...inner,
    [-0.94, 0.31, (heelZ + toeZ) / 2],
    [-0.94, 0.02, toeZ - 0.04],
  ];
  for (const [x, y, z] of stations) {
    box(
      out,
      'hardware',
      [x - 0.045, y - 0.09, z - 0.045],
      [x + 0.045, y + 1.055, z + 0.045],
      c.white,
    );
  }
  for (const [height, radius] of [
    [1.052, 0.048],
    [0.53, 0.032],
  ])
    tubePath(
      out,
      'hardware',
      stations.map(([x, y, z]) => [x, y + height, z]),
      radius,
      c.white,
      4,
    );

  const fence = [];
  const fenceSpans = 18;
  for (let i = 0; i <= fenceSpans; i++) {
    const angle = 0.27 + (i * (turn - 0.54)) / fenceSpans;
    const [x, , z] = polar(12.91, angle, 0);
    fence.push([x, z]);
    box(out, 'hardware', [x - 0.079, -0.38, z - 0.079], [x + 0.079, 0.9, z + 0.079], c.white);
  }
  for (const height of [0.35, 0.74])
    tubePath(
      out,
      'hardware',
      fence.map(([x, z]) => [x, height, z]),
      0.038,
      c.white,
      4,
    );
}

function winch(out) {
  lathe(
    out,
    'hardware',
    [
      [0, 0.57],
      [1.5, 0.57],
      [1.5, 0.73],
      [1.39, 0.77],
      [1.39, 1.37],
      [1.48, 1.4],
      [1.48, 1.47, 'hardware', c.white],
      [1.45, 1.52],
      [1.23, 1.6],
      [0, 1.6],
    ],
    24,
    c.navy,
  );
  // The wheel is offset so its outgoing tangent lies on the balloon's vertical axis.
  const wheelX = -0.39,
    axleY = 2.02;
  const frame = (z) => verticalFrame([wheelX, axleY, z], [0, 0, 1]);
  const annulus = (z, radius, bore, depth, tint) =>
    plate(
      out,
      'hardware',
      frame(z),
      circle2(0, 0, radius, 16),
      [circle2(0, 0, bore, 16)],
      depth,
      tint,
    );
  annulus(0, 0.391, 0.285, 0.12, c.steel);
  for (const z of [-0.079, 0.079]) annulus(z, 0.426, 0.289, 0.04, c.yellow);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    const dx = 0.31 * Math.cos(a),
      dy = 0.31 * Math.sin(a);
    tube(
      out,
      'hardware',
      [wheelX - dx, axleY - dy, 0],
      [wheelX + dx, axleY + dy, 0],
      0.047,
      c.navy,
      6,
    );
  }
  for (const z of [-0.17, 0.17])
    plate(
      out,
      'hardware',
      frame(z),
      [
        [-0.31, -0.45],
        [0.31, -0.45],
        [0.15, 0.055],
        [0.09, 0.12],
        [-0.09, 0.12],
        [-0.15, 0.055],
      ],
      [],
      0.085,
      c.navy,
    );
  tube(out, 'hardware', [wheelX, axleY, -0.24], [wheelX, axleY, 0.24], 0.083, c.steel, 12);
  tube(out, 'hardware', [0, axleY - 0.06, 0], [0, axleY + 6, 0], 0.02, c.cable, 8);
  const blockY = axleY + 6;
  plate(
    out,
    'hardware',
    verticalFrame([0, blockY, 0], [0, 0, 1]),
    [
      [-0.07, -0.05],
      [0.07, -0.05],
      [0.16, 0.13],
      [0.14, 0.3],
      [0.08, 0.37],
      [-0.08, 0.37],
      [-0.14, 0.3],
      [-0.16, 0.13],
    ],
    [circle2(0, 0.23, 0.074, 10)],
    0.105,
    c.yellow,
  );
}

function bollards(out) {
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) * turn) / 4;
    const [x, , z] = polar(8.55, a, 0);
    lathe(
      out,
      'hardware',
      [
        [0, -0.32],
        [0.26, -0.32],
        [0.26, 0.08],
        [0.16, 0.13],
        [0.14, 0.47],
        [0.22, 0.51],
        [0.22, 0.59],
        [0.18, 0.62],
        [0, 0.62],
      ],
      12,
      c.navy,
      { center: [x, z] },
    );
    const frame = verticalFrame([x, 0.71, z], polar(1, a, 0));
    plate(
      out,
      'hardware',
      frame,
      circle2(0, 0, 0.167, 12),
      [circle2(0, 0, 0.101, 12)],
      0.065,
      c.steel,
    );
  }
}

function booth(out) {
  const x = -3.18,
    z = 9.8;
  const outline = [
    [-1.25, -0.78],
    [-1.03, -1],
    [1.03, -1],
    [1.25, -0.78],
    [1.25, 0.78],
    [1.03, 1],
    [-1.03, 1],
    [-1.25, 0.78],
  ];
  const footprint = (scale) => outline.map(([u, v]) => [x + u * scale, z + v * scale]);
  prism(out, 'booth', footprint(1), -0.35, 1.02, c.navy);
  prism(out, 'hardware', footprint(1.045), 0.958, 1.048, c.white);
  // Recessed glazing on all sides, with an open service slot below the front sash.
  for (const [u, v] of outline)
    box(
      out,
      'hardware',
      [x + u * 0.97 - 0.041, 1.035, z + v * 0.97 - 0.041],
      [x + u * 0.97 + 0.041, 2.27, z + v * 0.97 + 0.041],
      c.white,
    );
  for (let i = 0; i < outline.length; i++) {
    const [ax, az] = outline[i],
      [bx, bz] = outline[(i + 1) % outline.length];
    const front = az === 1 && bz === 1;
    // End each pane inside its mullions, leaving the adjacent pane on its own plane.
    const span = Math.hypot(bx - ax, bz - az);
    const east = (bx - ax) / span,
      south = (bz - az) / span;
    const dx = east * 0.023,
      dz = south * 0.023;
    const u = ax + dx,
      v = az + dz,
      s = bx - dx,
      t = bz - dz;
    const low = front ? 1.38 : 1.046;
    const pane = (u, v, y) => [x + u * 0.97, y, z + v * 0.97];
    face(
      out,
      'glazing',
      [pane(u, v, low), pane(u, v, 2.26), pane(s, t, 2.26), pane(s, t, low)],
      [south, 0, -east],
      c.glass,
    );
  }
  box(out, 'hardware', [x - 1.06, 0.989, z + 0.86], [x + 1.06, 1.06, z + 1.29], c.steel);
  lathe(
    out,
    'hardware',
    [
      [0, 2.245],
      [1.55, 2.245],
      [1.68, 2.3],
      [1.7, 2.34],
      [1.7, 2.405, 'hardware', c.yellow],
      [1.66, 2.45],
      [1.42, 2.52],
      [0.58, 2.64],
      [0, 2.65],
    ],
    24,
    c.white,
    { center: [x, z] },
  );
  // A single balloon badge on the approach side identifies the ticket hatch at eye level.
  const badge = verticalFrame([x, 0.56, z + 1.012], [0, 0, 1]);
  plate(
    out,
    'hardware',
    badge,
    [
      [0, 0.27],
      [0.14, 0.22],
      [0.2, 0.11],
      [0.2, 0.02],
      [0.14, -0.09],
      [0.06, -0.17],
      [-0.06, -0.17],
      [-0.14, -0.09],
      [-0.2, 0.02],
      [-0.2, 0.11],
      [-0.14, 0.22],
    ],
    [],
    0.03,
    c.yellow,
  );
  box(out, 'hardware', [x - 0.056, 0.285, z + 0.998], [x + 0.056, 0.363, z + 1.028], c.white);
}

function build(out) {
  landing(out);
  railings(out);
  winch(out);
  bollards(out);
  booth(out);
}

export function buildBalloonBaseSkyline(out) {
  // The pad is already inexpensive. Keep its material boundaries at skyline distance,
  // where simplifying the coplanar painted surfaces can blur the grey rubber and markings.
  landing(out);
  lathe(
    out,
    'hardware',
    [
      [0, 0.57],
      [1.5, 0.57],
      [1.5, 0.75],
      [1.38, 0.75],
      [1.38, 1.52],
      [0, 1.6],
    ],
    12,
    c.navy,
  );
  box(out, 'hardware', [-0.76, 1.54, -0.12], [0, 2.4, 0.12], c.yellow);
  box(out, 'hardware', [-0.02, 2.02, -0.02], [0.02, 8.02, 0.02], c.cable);
  box(out, 'hardware', [-0.1, 8.02, -0.05], [0.1, 8.39, 0.05], c.yellow);

  const cabin = { center: [-3.18, 9.8] };
  lathe(
    out,
    'booth',
    [
      [0, -0.35],
      [1.22, -0.35],
      [1.22, 1.02],
      [1.22, 2.27, 'glazing', c.glass],
      [1.68, 2.3, 'hardware', c.white],
      [1.68, 2.405, 'hardware', c.yellow],
      [1.42, 2.52, 'hardware', c.white],
      [0, 2.65, 'hardware', c.white],
    ],
    10,
    c.navy,
    cabin,
  );
  for (let i = 0; i < 4; i++) {
    const [x, , z] = polar(8.55, ((i + 0.5) * turn) / 4, 0);
    box(out, 'hardware', [x - 0.21, 0, z - 0.21], [x + 0.21, 0.62, z + 0.21], c.navy);
  }

  const fence = Array.from({ length: 19 }, (_, i) =>
    polar(12.91, 0.27 + (i * (turn - 0.54)) / 18, 0.74),
  );
  for (const [x, , z] of fence.filter((_, i) => i % 2 === 0))
    box(out, 'hardware', [x - 0.079, -0.38, z - 0.079], [x + 0.079, 0.9, z + 0.079], c.white);
  tubePath(out, 'hardware', fence, 0.038, c.white, 4);
  const start = Math.asin(0.94 / 6.8);
  const rail = Array.from({ length: 13 }, (_, i) =>
    polar(6.8, start + (i * (turn - 2 * start)) / 12, deckY + 1.052),
  );
  for (const i of [0, 4, 8, 12]) {
    const [x, , z] = rail[i];
    box(
      out,
      'hardware',
      [x - 0.045, deckY, z - 0.045],
      [x + 0.045, deckY + 1.055, z + 0.045],
      c.white,
    );
  }
  tubePath(
    out,
    'hardware',
    [[0.94, 1.072, toeZ - 0.04], ...rail, [-0.94, 1.072, toeZ - 0.04]],
    0.048,
    c.white,
    4,
  );
}

export const balloonBase = {
  id: 'attraction_balloon_base',
  recipe: 'attraction-balloon-base-model.mjs',
  title: 'Tethered balloon ground station',
  category: 'tethered-balloon',
  brief:
    'A yellow and white landing ring surrounds a rubber deck, a navy winch and a vertical tether. A matching ticket cabin marks the ramp through the white perimeter fence.',
  origin:
    'Y=0 is grade at the centre of the pad. The concrete footing reaches Y=-0.45 m. The gate and ticket window face +Z.',
  scaleBasis:
    'The 14 m pad stands 0.6 m above grade, with a 6 m gondola outline and a 3 m winch. A 2 m wide ramp rises over 4.8 m. The outer fence spans about 26 m.',
  palette,
  surfaces: {
    slab: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
    mat: { name: 'landing-rubber', slot: 'foundation', roughness: 0.94, metallic: 0 },
    guide: { name: 'landing-guide-paint', slot: 'foundation', roughness: 0.94, metallic: 0 },
    hardware: { graph: 'metal_painted', slot: 'trim', roughness: 0.53, metallic: 0.22 },
    booth: { graph: 'wood_board_batten', slot: 'wall', roughness: 0.82, metallic: 0 },
    glazing: {
      name: 'ticket-glass',
      slot: 'window',
      roughness: 0.38,
      metallic: 0,
      alphaMode: 'BLEND',
      baseColorFactor: [0.77, 0.89, 0.95, 0.35],
      doubleSided: true,
    },
  },
  maxRelief: 0.4,
  hostPlacement: {
    overrideSize: [30, 30],
    surface: 'grass',
    notes: 'Centre the ride above the winch at X=Z=0. Keep the grass approach from +Z clear.',
  },
  limits:
    'Static ground equipment. The host supplies the gondola, balloon and moving tether above the hook block.',
  qaCameras: [
    { name: 'eye-30m', position: [0, 1.7, 30], lookAt: [0, 1.35, 0] },
    { name: 'gate', position: [0, 2.3, 6.92], lookAt: [0, 1.48, 0] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 2, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  runtimeLodOverlay: {
    level: 'skyline',
    module: 'packages/worldgen/scripts/attraction-balloon-base-model.mjs',
    export: 'buildBalloonBaseSkyline',
    errorMeters: 1.2,
  },
  build,
};
