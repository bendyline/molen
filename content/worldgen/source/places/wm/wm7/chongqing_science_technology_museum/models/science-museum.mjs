/** Chongqing Science and Technology Museum, its curved gallery, Annex B and stepped court. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.86, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.68, metallic: 0.12 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.13 },
};

const plan = {
  anchor: [106.573933, 29.573466],
  heading: -0.187446147207051,
  a: [
    [-69.92, 28.195],
    [-51.187, 50.532],
    [-31.723, 72.572],
    [-11.49, 56.577],
    [7.231, 38.228],
    [22.381, 12.841],
    [33.82, -8.262],
    [40.365, -23.995],
    [44.896, -39.538],
    [48.081, -58.804],
    [31.154, -59.774],
    [-12.483, -62.386],
    [-11.645, -34.015],
    [-12.193, -26.512],
    [-13.446, -19.091],
    [-16.103, -12.321],
    [-20.527, -5.873],
    [-26.282, 0.985],
    [-35.997, 8.006],
    [-46.036, 14.148],
  ],
  b: [
    [-14.168, -157.718],
    [-12.682, -109.052],
    [47.564, -105.432],
    [45.733, -154.259],
  ],
  stoneA: [
    [-11.436, -64.038],
    [15.748, -61.2],
    [19.795, -29.325],
    [15.627, -23.205],
    [-5.048, -9.291],
    [-11.102, -20.134],
    [-12.034, -42.607],
  ],
  stoneB: [
    [-18.866, -155.891],
    [9.88, -155.348],
    [13.64, -107.431],
    [-13.299, -108.983],
  ],
  court: [
    [-13.211, -105.003],
    [51.233, -105.902],
    [72.651, -91.312],
    [70.956, -75.668],
    [57.198, -60.402],
    [40.946, -65.313],
    [-3.443, -67.552],
    [-15.748, -69.215],
    [-25.837, -87.287],
  ],
  courtSteps: [
    [
      [-13.488, -102.952],
      [51.721, -103.33],
    ],
    [
      [-13.465, -92.298],
      [65.49, -93.95],
    ],
    [
      [-16.658, -81.034],
      [72.43, -81.943],
    ],
    [
      [-13.42, -70.989],
      [62.653, -66.765],
    ],
  ],
  southPedestrian: [
    [-78.038, 37.861],
    [-54.48, 18.071],
    [-24.325, 57.651],
    [-3.783, 57.086],
    [-19.469, 72.718],
    [-48.891, 75.634],
    [-60.609, 66.532],
    [-74.379, 57.152],
    [-83.525, 47.562],
  ],
  southStair: [
    [-76.475, 35.566],
    [-54.236, 19.357],
    [-24.203, 58.294],
    [-42.428, 71.077],
  ],
  parkStair: [
    [-23.451, -4.468],
    [-8.685, -17.928],
    [-1.157, -13.36],
    [-14.15, 2.428],
  ],
  busSidePath: [
    [60.469, -53.694],
    [59.605, -44.204],
    [46.689, -49.082],
    [47.432, -59.215],
  ],
  aRoofSkylights: [
    [
      [-40.889, 19.49],
      [-11.953, 52.64],
    ],
    [
      [-32.098, 13.16],
      [-0.468, 46.464],
    ],
    [
      [-21.777, 7.871],
      [9.487, 39.247],
    ],
    [
      [-11.977, 3.348],
      [18.311, 29.579],
    ],
    [
      [-4.716, -4.025],
      [27.135, 19.911],
    ],
    [
      [3.432, -10.234],
      [34.308, 8.558],
    ],
    [
      [10.295, -16.198],
      [42.888, -2.395],
    ],
    [
      [18.166, -20.356],
      [46.723, -13.782],
    ],
    [
      [20.715, -31.498],
      [49.151, -25.567],
    ],
    [
      [21.613, -44.326],
      [52.742, -38.239],
    ],
    [
      [22.632, -56.51],
      [53.152, -53.639],
    ],
  ],
  bRoofSkylights: [
    [
      [10.457, -148.796],
      [49.214, -148.153],
    ],
    [
      [11.156, -141.601],
      [50.034, -140.315],
    ],
    [
      [12.619, -133.884],
      [50.855, -132.476],
    ],
    [
      [12.797, -125.924],
      [51.155, -123.873],
    ],
    [
      [12.852, -118.607],
      [52.618, -116.157],
    ],
  ],
};
const stone = ['c3baa7', 'c7bdab', 'c0b8a7', 'c8c0b1', 'c1b9a8'].map(rgb);
const glass = ['466a78', '4a6d7b', '4d707e', '476875', '50717e', '4b707c'].map(rgb);
const metal = rgb('717d7c');
const roof = rgb('828b8e');
const seam = rgb('45555b');
const recess = rgb('2e434b');
const apron = rgb('aaa59a');
const deckEdge = rgb('8c887e');
const shade = rgb('95948b');
const aBase = -4.4;
const bBase = -9.4;
const limit = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const Y = ([x, z], y) => [x, y, z];
const tint = (color, factor) => color.map((v) => v * factor);
const flat = (h) => () => h;

function face(out, slot, points, color, direction) {
  let normal = normalFor(...points.slice(0, 3));
  if (normal.reduce((v, x, i) => v + x * direction[i], 0) < 0) {
    points = points.toReversed();
    normal = normalFor(...points.slice(0, 3));
  }
  if (points.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      normal,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, slot, points, normal, color);
}

function plane(out, slot, ring, height, color) {
  const triangles = earcut(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((j) => Y(ring[j], height(ring[j])));
    face(out, slot, points, color, [0, 1, 0]);
  }
}

function hallHeight([x, z]) {
  const station = limit((z + 58.804) / 131.376);
  return 24 + 33 * station + 4.2 * Math.sin(station * Math.PI) * limit((40 - x) / 85);
}

function panels(out, { a, b, lower, upper, outward, kind, index }, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const columns = Math.max(1, Math.ceil(length / detail.width));
  const rows = Math.ceil((Math.max(upper(a), upper(b)) - lower) / detail.height);
  const at = (u, v) => {
    const p = mix(a, b, u);
    return Y(p, lower + (upper(p) - lower) * v);
  };
  for (let j = 0; j < rows; j++) {
    const v0 = j / rows,
      v1 = (j + 1) / rows;
    for (let i = 0; i < columns; i++) {
      const u0 = i / columns,
        u1 = (i + 1) / columns;
      const strip = (j % 6 === 2 || j % 7 === 3) && (i + 3 * index + 2 * j) % 10 < 4;
      const opaque = kind === 'stone' && !strip;
      const blind = kind === 'glass' && detail.fins && j > 1 && (index + j * 3 + i * 2) % 16 === 4;
      const colors = opaque ? stone : glass;
      const pane = colors[(index + i * 2 + j * 3) % colors.length];
      const color = blind ? mix(pane, stone[1], 0.28) : pane;
      face(
        out,
        opaque ? 'stone' : 'glass',
        [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)],
        color,
        outward,
      );
    }
    if (detail.fins && j > 0) {
      const push = ([x, y, z]) => [x + outward[0] * 0.14, y, z + outward[2] * 0.14];
      if (kind === 'glass') beam(out, 'trim', push(at(0, v0)), push(at(1, v0)), 0.2, 0.3, seam);
      else if (j % 2 === 0)
        beam(out, 'trim', push(at(0, v0)), push(at(1, v0)), 0.06, 0.075, tint(deckEdge, 0.85));
    }
  }
  if (detail.fins && kind === 'glass') {
    for (let i = 1; i < columns; i++)
      beam(out, 'trim', at(i / columns, 0), at(i / columns, 1), 0.08, 0.12, seam);
  }
}

function shell(out, ring, base, height, appearance, detail, cap = roof) {
  const orientation = Math.sign(
    ring.reduce((sum, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return sum + x * v - z * u;
    }, 0),
  );
  plane(out, 'roof', ring, height, cap);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const normal = [b[1] - a[1], 0, a[0] - b[0]];
    const outward = normal.map((v) => (orientation * v) / Math.hypot(normal[0], normal[2]));
    if (detail.fins) beam(out, 'trim', Y(a, height(a)), Y(b, height(b)), 0.21, 0.23, metal);
    panels(
      out,
      { a, b, lower: base, upper: height, outward, kind: appearance(i), index: i },
      detail,
    );
  }
}

function portal(out, a, b, offset, width, low, detail) {
  const delta = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(...delta);
  const normal = [-delta[1] / length, 0, delta[0] / length];
  const view = (t) => {
    const [x, z] = mix(a, b, offset + ((t - 0.5) * width) / length);
    return [x + normal[0] * 0.185, z + normal[2] * 0.185];
  };
  face(
    out,
    'glass',
    [Y(view(0), low), Y(view(1), low), Y(view(1), low + 3.67), Y(view(0), low + 3.67)],
    recess,
    normal,
  );
  if (!detail.fins) return;
  for (const x of [0, 0.2, 0.4, 0.6, 0.8, 1])
    beam(out, 'trim', Y(view(x), low), Y(view(x), low + 3.76), 0.095, 0.14, metal);
  beam(out, 'trim', Y(view(0), low + 3.75), Y(view(1), low + 3.75), 0.22, 0.29, metal);
}

function skylights(out, rows, height, detail) {
  for (const [i, [a, b]] of rows.entries()) {
    if (!detail.fins && i % 2 === 0) continue;
    const delta = [b[1] - a[1], a[0] - b[0]],
      dim = Math.hypot(...delta);
    const n = delta.map((x) => (x / dim) * (detail.fins ? 0.77 : 0.9));
    const points = [
      [a[0] + n[0], a[1] + n[1]],
      [b[0] + n[0], b[1] + n[1]],
      [b[0] - n[0], b[1] - n[1]],
      [a[0] - n[0], a[1] - n[1]],
    ];
    const raised = (p) => height(p) + 0.21;
    plane(out, 'glass', points, raised, tint(glass[i % glass.length], 0.68));
    if (detail.fins)
      for (const edge of [
        [0, 1],
        [3, 2],
      ]) {
        const [from, to] = edge.map((j) => Y(points[j], raised(points[j])));
        beam(out, 'trim', from, to, 0.13, 0.1, metal);
      }
  }
}

function mainWing(out, detail) {
  shell(out, plan.a, aBase, hallHeight, (i) => (i >= 9 && i <= 13 ? 'stone' : 'glass'), detail);
  const wingHeight = (p) => 27.9 + (p[1] + 55) * 0.025;
  shell(out, plan.stoneA, -1.9, wingHeight, () => 'stone', detail, tint(roof, 0.86));
  skylights(out, plan.aRoofSkylights, hallHeight, detail);
  // The lower street-facing stone courses frame the tall glass at the southwest entry.
  const frontStrip = plan.a.slice(3, 8).map(([x, z]) => [x + 0.42, z + 0.4]);
  const lintel = frontStrip.map(([x, z]) => [x + 0.13, z + 0.12]);
  for (let i = 0; i < frontStrip.length - 1; i++) {
    const a = frontStrip[i],
      b = frontStrip[i + 1];
    const curve = Y(lintel[i], 16.2 + 1.3 * i),
      next = Y(lintel[i + 1], 17.5 + 1.3 * i);
    const outward = [b[1] - a[1], 0, a[0] - b[0]].map((v) => -v);
    face(out, 'stone', [Y(a, -2.2), Y(b, -2.2), next, curve], stone[i % stone.length], outward);
    const insideA = plan.a[3 + i],
      insideB = plan.a[4 + i];
    face(
      out,
      'roof',
      [curve, next, Y(insideB, next[1]), Y(insideA, curve[1])],
      tint(roof, 0.85),
      [0, 1, 0],
    );
    if (detail.fins)
      for (let stripe = 0; stripe < 5; stripe++) {
        const y = 2.4 + stripe * 2.35;
        const onFacade = (p) => [p[0] + 0.15, p[1] + 0.14];
        const p = Y(onFacade(mix(a, b, 0.1 + (stripe % 2) * 0.21)), y),
          q = Y(onFacade(mix(a, b, 0.58 + (stripe % 3) * 0.09)), y);
        beam(out, 'trim', p, q, 0.81, 0.11, tint(seam, 0.9));
      }
  }
  portal(out, plan.a[0], plan.a[1], 0.64, 11.7, 8.2, detail);
  portal(out, plan.a[8], plan.a[9], 0.49, 6.9, 0.76, detail);
}

function annex(out, detail) {
  const mass = plan.b;
  const a = mix(mass[0], mass[3], 0.44),
    b = mix(mass[1], mass[2], 0.44);
  shell(out, [mass[0], mass[1], b, a], bBase, flat(37.2), () => 'stone', detail, tint(roof, 0.87));
  shell(out, [a, b, mass[2], mass[3]], bBase, flat(24.2), () => 'glass', detail);
  skylights(out, plan.bRoofSkylights, flat(24.2), detail);
  const sill = 0.47;
  portal(out, mass[1], mass[2], 0.62, 9.1, sill, detail);
  const p = mix(mass[1], mass[2], 0.536),
    q = mix(mass[1], mass[2], 0.704);
  const intoCourt = ([x, z]) => [x - 0.14, z + 2.55];
  face(
    out,
    'paving',
    [Y(p, sill), Y(q, sill), Y(intoCourt(q), sill - 0.11), Y(intoCourt(p), sill - 0.11)],
    apron,
    [0, 1, 0],
  );
  for (const [from, to] of [
    [p, intoCourt(p)],
    [intoCourt(p), intoCourt(q)],
    [intoCourt(q), q],
  ]) {
    face(
      out,
      'paving',
      [Y(from, sill - 0.68), Y(to, sill - 0.68), Y(to, sill - 0.1), Y(from, sill - 0.1)],
      deckEdge,
      [to[1] - from[1], 0, from[0] - to[0]],
    );
  }
}

function stair(out, outline, bottom, top, steps, detail) {
  const [a, b, c, d] = outline;
  for (let i = 0; i < steps; i++) {
    const t = i / steps,
      s = (i + 1) / steps;
    const lo = mix(a, d, t),
      li = mix(b, c, t),
      hi = mix(b, c, s),
      ho = mix(a, d, s);
    const at = bottom + (top - bottom) * t,
      next = bottom + (top - bottom) * s;
    face(
      out,
      'paving',
      [Y(lo, at), Y(li, at), Y(hi, at), Y(ho, at)],
      i % 3 === 1 ? shade : apron,
      [0, 1, 0],
    );
    face(out, 'paving', [Y(ho, at), Y(hi, at), Y(hi, next), Y(ho, next)], deckEdge, [
      d[0] - a[0],
      0,
      d[1] - a[1],
    ]);
    for (const [left, right, y0, y1] of [
      [lo, ho, at, next],
      [hi, li, next, at],
    ]) {
      const dx = right[0] - left[0],
        dz = right[1] - left[1];
      face(
        out,
        'paving',
        [Y(left, y0 - 0.68), Y(right, y1 - 0.68), Y(right, y1), Y(left, y0)],
        deckEdge,
        [dz, 0, -dx],
      );
    }
  }
  face(
    out,
    'paving',
    [Y(a, bottom - 0.7), Y(b, bottom - 0.7), Y(b, bottom), Y(a, bottom)],
    deckEdge,
    [a[1] - b[1], 0, b[0] - a[0]],
  );
  if (detail.fins) {
    for (const [from, to] of [
      [a, d],
      [b, c],
    ])
      beam(out, 'trim', Y(from, bottom + 1), Y(to, top + 1), 0.105, 0.1, seam);
  }
}

function foreground(out, detail) {
  const [a, b, c, d] = plan.southStair;
  stair(out, [d, c, b, a], 5.95, 9.15, detail.steps, detail);
  stair(out, plan.busSidePath, -2.18, 1.28, detail.busSteps, detail);
  // The transverse public court follows the slope from the park to Wenxingmen Street.
  const courtY = ([x, z]) => 3.38 - (x + 13) * 0.081 + (-z - 93) * 0.013;
  plane(out, 'paving', plan.court, courtY, apron);
  for (const [i, p] of plan.court.entries()) {
    const q = plan.court[(i + 1) % plan.court.length];
    face(
      out,
      'paving',
      [Y(p, courtY(p) - 0.57), Y(q, courtY(q) - 0.57), Y(q, courtY(q)), Y(p, courtY(p))],
      deckEdge,
      [q[1] - p[1], 0, p[0] - q[0]],
    );
  }
  for (const [i, [e, f]] of plan.courtSteps.entries()) {
    const p = Y(e, courtY(e) + 0.12),
      q = Y(f, courtY(f) + 0.12);
    if (detail.fins) beam(out, 'paving', p, q, 0.29, 0.09, i % 2 === 0 ? deckEdge : stone[2]);
  }
}

function build(out, detail) {
  mainWing(out, detail);
  annex(out, detail);
  foreground(out, detail);
}

export const buildSkyline = (out) =>
  build(out, { width: 22, height: 14, fins: false, steps: 4, busSteps: 7 });
export const buildDistrict = (out) =>
  build(out, { width: 8.5, height: 6.4, fins: false, steps: 8, busSteps: 11 });
export const buildStreet = (out) =>
  build(out, { width: 4.5, height: 2.65, fins: true, steps: 14, busSteps: 19 });
export const buildCloseup = (out) =>
  build(out, { width: 3.5, height: 2.2, fins: true, steps: 18, busSteps: 21 });
