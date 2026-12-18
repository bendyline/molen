/** 'attraction_agility_course': A club's portable dog agility gear laid out in a grass circuit.
 * Yellow contact patches mark the climbing equipment, and a weighted blue tunnel turns the
 * running line through a quarter circle toward the A-frame. */
import './install-deterministic-math.mjs';
import {
  box,
  lathe,
  linear,
  plate,
  prism,
  sweep,
  tube,
  verticalFrame,
} from './attraction-structure-kit.mjs';
import { normalFor } from './authored-structure-mesh.mjs';

const palette = {
  blue: '#2f6db5',
  yellow: '#f2c230',
  white: '#f2f2ee',
  grey: '#c9cbc8',
  tunnel: '#2449a8',
  liner: '#142855',
  hoop: '#1b336f',
  red: '#d23b2f',
  sandbag: '#8b7a52',
};
const c = Object.fromEntries(Object.entries(palette).map(([name, hex]) => [name, linear(hex)]));
const ref = 'palette:#ffffff';
const turn = 2 * Math.PI;

// Build a piece of portable equipment in its own axes, then set it down on the running line.
function placed(out, x, z, yaw) {
  const cs = Math.cos(yaw),
    sn = Math.sin(yaw);
  const rotate = ([u, y, v]) => [cs * u + sn * v, y, cs * v - sn * u];
  const point = (p) => {
    const [u, y, v] = rotate(p);
    return [x + u, y, z + v];
  };
  const transform = (method) => (part, material, points, normal, uv, tint) =>
    out[method](part, material, points.map(point), rotate(normal), uv, tint);
  return {
    addTriangle: transform('addTriangle'),
    addQuad: transform('addQuad'),
    addConvexPolygon: transform('addConvexPolygon'),
  };
}

// Rings face along the path. Reverse their order for the tunnel lining.
function join(out, part, a, b, tint, firstFaceTint = tint) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const face = [a[i], a[j], b[j], b[i]];
    out.addQuad(part, ref, face, normalFor(...face), [], i === 0 ? firstFaceTint : tint);
  }
}

function endCap(out, part, ring, normal, tint) {
  out.addConvexPolygon(part, ref, ring, normal, (p) => [p[2], p[1]], tint);
}

function steel(out, a, b, radius, tint = c.white) {
  tube(out, 'steel', a, b, radius, tint, 6);
}

// Each slice has a walking edge and a plain underside. Color boundaries, molded slats and
// plank joints all share vertices along the run, including at the crest.
function climbingDeck(out, length, height, flat, width, contact, slatted) {
  const toe = 0.026;
  const rise = height - toe;
  const run = Math.sqrt(length * length - rise * rise);
  const stops = [
    { s: 0, grip: 0 },
    { s: contact, grip: 0 },
    { s: length, grip: 0 },
  ];
  if (slatted) {
    for (let i = 1; i < 9; i++) {
      const s = i * 0.3;
      for (const [offset, grip] of [
        [-0.055, 0],
        [-0.018, 0.009],
        [0.018, 0.009],
        [0.055, 0],
      ])
        stops.push({ s: s + offset, grip });
    }
  }
  stops.sort((a, b) => a.s - b.s);
  const slice = (x, y, depth, grip) => [
    [x, y + grip, -width / 2],
    [x, y + grip, width / 2],
    [x, y - depth, width / 2],
    [x, y - depth, -width / 2],
  ];
  const rings = stops.map(({ s, grip }) => {
    const t = s / length;
    return slice(-flat / 2 - run * (1 - t), toe + rise * t, 0.058, grip);
  });
  const mirror = (ring) => ring.map(([x, y, z]) => [-x, y, z]);
  for (let i = 1; i < rings.length; i++) {
    const tint = stops[i].s <= contact ? c.yellow : c.blue;
    const onSlat = stops[i - 1].grip > 0 && stops[i].grip > 0;
    const walkingTint = onSlat ? tint.map((v) => v + (1 - v) * 0.08) : tint;
    join(out, 'deck', rings[i - 1], rings[i], tint, walkingTint);
    join(out, 'deck', mirror(rings[i]), mirror(rings[i - 1]), tint, walkingTint);
  }
  if (flat) join(out, 'deck', rings.at(-1), mirror(rings.at(-1)), c.blue);
  endCap(out, 'deck', rings[0], [-1, 0, 0], c.yellow);
  endCap(out, 'deck', mirror(rings[0]), [1, 0, 0], c.yellow);
  return run;
}

function aFrame(out) {
  const run = climbingDeck(out, 2.7, 1.7, 0, 0.9, 1, true);
  for (const z of [-0.37, 0.37]) {
    for (const sign of [-1, 1])
      steel(out, [sign * (run - 0.08), 0.025, z], [0, 1.617, z], 0.033, c.grey);
    steel(out, [-1.34, 0.57, z], [1.34, 0.57, z], 0.023);
  }
  steel(out, [0, 1.621, -0.45], [0, 1.621, 0.45], 0.038);
}

function dogWalk(out) {
  climbingDeck(out, 3.6, 1.2, 3.6, 0.3, 0.9, false);
  for (const x of [-1.55, 1.55]) {
    for (const side of [-1, 1]) {
      steel(out, [x, 0.015, side * 0.47], [x, 1.157, side * 0.105], 0.032);
      steel(out, [x - 0.22, 0.023, side * 0.47], [x + 0.22, 0.023, side * 0.47], 0.028, c.grey);
      steel(out, [x, 0.56, side * 0.29], [x * 0.64, 1.15, side * 0.105], 0.024, c.grey);
    }
    steel(out, [x, 0.39, -0.35], [x, 0.39, 0.35], 0.021);
    steel(out, [x, 1.13, -0.165], [x, 1.13, 0.165], 0.033);
  }
}

const bend = 10 / Math.PI;
function tunnelSection(s, r) {
  const theta = s / bend;
  return Array.from({ length: 16 }, (_, i) => {
    const phi = (i * turn) / 16;
    const radial = r * Math.cos(phi);
    return [
      -9 + bend - (bend - radial) * Math.cos(theta),
      0.3 + r * Math.sin(phi),
      -2 + (bend - radial) * Math.sin(theta),
    ];
  });
}

function tunnel(out) {
  // Sew the raised hoop sleeves into the skin. Slim annular hems close the two mouths.
  const hoops = [0, ...Array.from({ length: 12 }, (_, i) => 0.3 + i * 0.4), 5];
  let skin = tunnelSection(0, 0.313);
  let lining = tunnelSection(0, 0.282);
  join(out, 'cloth', lining, skin, c.hoop);
  for (let i = 1; i < hoops.length; i++) {
    const from = hoops[i - 1],
      to = hoops[i];
    for (const [s, r, tint] of [
      [from + 0.022, 0.311, c.hoop],
      [from + 0.04, 0.3, c.hoop],
      [(from + to) / 2, 0.293, c.tunnel],
      [to - 0.04, 0.3, c.tunnel],
      [to - 0.022, 0.311, c.hoop],
      [to, 0.313, c.hoop],
    ]) {
      const next = tunnelSection(s, r);
      join(out, 'cloth', skin, next, tint);
      skin = next;
    }
    const nextLining = tunnelSection(to, 0.282);
    join(out, 'cloth', nextLining, lining, c.liner);
    lining = nextLining;
  }
  join(out, 'cloth', skin, lining, c.hoop);

  // A saddlebag is one thick canvas silhouette, with weighted pockets on both flanks.
  const saddle = [
    [-0.55, 0.012],
    [-0.56, 0.13],
    [-0.48, 0.28],
    [-0.36, 0.3],
    [-0.29, 0.47],
    [-0.18, 0.578],
    [-0.08, 0.625],
    [0.08, 0.625],
    [0.18, 0.578],
    [0.29, 0.47],
    [0.36, 0.3],
    [0.48, 0.28],
    [0.56, 0.13],
    [0.55, 0.012],
    [0.34, 0.004],
    [0.3, 0.19],
    [0.3, 0.33],
    [0.265, 0.448],
    [0.165, 0.556],
    [0.066, 0.596],
    [-0.066, 0.596],
    [-0.165, 0.556],
    [-0.265, 0.448],
    [-0.3, 0.33],
    [-0.3, 0.19],
    [-0.34, 0.004],
  ];
  for (const s of [0.7, 3.9]) {
    const theta = s / bend;
    const x = -9 + bend * (1 - Math.cos(theta)),
      z = -2 + bend * Math.sin(theta);
    sweep(placed(out, x, z, theta - Math.PI / 2), 'cloth', saddle, -0.16, 0.16, c.sandbag);
  }
}

function weave(out) {
  box(out, 'steel', [-3.44, 0.004, -0.041], [3.44, 0.03, 0.041], c.grey);
  for (let i = 0; i < 12; i++) {
    const x = -3.3 + 0.6 * i;
    if (i % 3 === 1) box(out, 'steel', [x - 0.046, -0.015, -0.23], [x + 0.046, 0.02, 0.23], c.grey);
    lathe(
      out,
      'steel',
      [
        [0, 0.022],
        [0.038, 0.022],
        [0.038, 0.095],
        [0.025, 0.105],
        [0.025, 0.99, 'steel', c.white],
        [0.019, 1, 'steel', c.white],
        [0, 1, 'steel', c.white],
      ],
      8,
      c.blue,
      { center: [x, 0] },
    );
  }
}

function barJump(out, tint) {
  const frame = verticalFrame([0, 0, 0], [0, 0, -1]);
  const outline = [
    [0.64, 0.12],
    [1.1, 0.12],
    [1.1, 0.65],
    [0.76, 0.98],
    [0.64, 0.98],
  ];
  const openings = [
    [
      [0.7, 0.22],
      [1.04, 0.22],
      [1.04, 0.55],
    ],
    [
      [0.7, 0.33],
      [1.015, 0.64],
      [0.7, 0.885],
    ],
  ];
  for (const side of [-1, 1]) {
    const reflect = (polygon) => polygon.map(([x, y]) => [side * x, y]);
    plate(out, 'steel', frame, reflect(outline), openings.map(reflect), 0.065, tint);
    const x = side * 0.626;
    box(out, 'steel', [x - 0.026, 0.025, -0.044], [x + 0.026, 1, 0.044], c.white);
    const foot = side * 0.86;
    box(out, 'steel', [foot - 0.241, -0.018, -0.042], [foot + 0.241, 0.133, 0.042], c.white);
    box(out, 'steel', [foot - 0.05, -0.026, -0.31], [foot + 0.05, 0.068, 0.31], c.grey);
    box(out, 'steel', [x - 0.054, 0.45, -0.048], [x + 0.054, 0.485, 0.048], tint);
  }
  const section = (x) =>
    Array.from({ length: 8 }, (_, i) => {
      const angle = (turn * i) / 8;
      return [x, 0.5 + 0.026 * Math.cos(angle), 0.026 * Math.sin(angle)];
    });
  for (let i = 0; i < 7; i++)
    join(
      out,
      'steel',
      section(-0.601 + (1.202 * i) / 7),
      section(-0.601 + (1.202 * (i + 1)) / 7),
      i % 2 ? c.white : c.red,
    );
  endCap(out, 'steel', section(-0.601), [-1, 0, 0], c.red);
  endCap(out, 'steel', section(0.601), [1, 0, 0], c.red);
}

function tyreJump(out) {
  for (const side of [-1, 1]) {
    const x = side * 0.69;
    steel(out, [x, 0.025, 0], [x, 1.475, 0], 0.036);
    steel(out, [x, 0.03, -0.36], [x, 0.03, 0.36], 0.036, c.grey);
    for (const up of [-1, 1])
      steel(out, [side * 0.24, 0.76 + up * 0.24, 0], [x, 0.76 + up * 0.6, 0], 0.014, c.grey);
  }
  steel(out, [-0.718, 1.469, 0], [0.718, 1.469, 0], 0.031);
  steel(out, [-0.69, 0.043, 0], [0.69, 0.043, 0], 0.022, c.grey);
  const section = (i) =>
    Array.from({ length: 8 }, (_, k) => {
      const theta = (i * turn) / 24,
        phi = (k * turn) / 8;
      const r = 0.31 + 0.06 * Math.cos(phi);
      return [r * Math.cos(theta), 0.76 + r * Math.sin(theta), -0.06 * Math.sin(phi)];
    });
  for (let i = 0; i < 24; i++)
    join(out, 'tyre', section(i), section((i + 1) % 24), Math.floor(i / 3) % 2 ? c.yellow : c.red);
}

function pauseTable(out) {
  const octagon = (r) => [
    [-r + 0.05, -r],
    [r - 0.05, -r],
    [r, -r + 0.05],
    [r, r - 0.05],
    [r - 0.05, r],
    [-r + 0.05, r],
    [-r, r - 0.05],
    [-r, -r + 0.05],
  ];
  prism(out, 'deck', octagon(0.45), 0.546, 0.6, c.blue);
  prism(out, 'steel', octagon(0.438), 0.495, 0.55, c.grey);
  for (const x of [-0.35, 0.35]) {
    for (const z of [-0.35, 0.35]) steel(out, [x * 1.09, -0.025, z * 1.09], [x, 0.51, z], 0.031);
    steel(out, [x * 1.06, 0.18, -0.37], [x * 1.06, 0.18, 0.37], 0.021, c.grey);
  }
}

function build(out) {
  dogWalk(placed(out, 0, -5.6, 0));
  tunnel(out);
  aFrame(placed(out, -0.65, 1.18, 0));
  barJump(placed(out, 4.4, 1.2, Math.PI / 2), c.blue);
  tyreJump(placed(out, 8.65, 0.9, Math.PI / 2.7));
  barJump(placed(out, 7.3, 5.41, -Math.PI / 2.8), c.red);
  weave(placed(out, 0, 5.68, 0));
  barJump(placed(out, -7.1, 5.3, Math.PI / 2.8), c.blue);
  pauseTable(placed(out, -4.55, -1.8, 0));
}

export const agilityCourse = {
  id: 'attraction_agility_course',
  recipe: 'attraction-agility-course-model.mjs',
  title: 'Dog club agility course',
  category: 'dog-agility',
  brief:
    'A royal-blue ribbed tunnel turns onto a slatted blue and yellow A-frame. A trestle dog walk, twelve weave poles, three winged bar jumps, a suspended striped tyre and a pause table complete the grass circuit.',
  origin:
    'The origin is at grass height near the center of the loop. The weave lane faces the +Z frontage and the ramp toes bed 0.032 m into the turf.',
  scaleBasis:
    'Club equipment at full scale, with 2.7 m A-frame panels, three 3.6 m dog-walk planks, a 5 m tunnel, 0.6 m pole spacing and 0.5 m jump bars.',
  palette,
  surfaces: {
    steel: {
      graph: 'metal_painted',
      slot: 'trim',
      roughness: 0.57,
      metallic: 0.18,
      projection: 'long-edge',
    },
    deck: { name: 'agility-paint', slot: 'wall', roughness: 0.94, metallic: 0 },
    cloth: { name: 'tunnel-fabric', slot: 'wall', roughness: 0.86, metallic: 0 },
    tyre: { name: 'agility-rubber', slot: 'trim', roughness: 0.91, metallic: 0 },
  },
  maxRelief: 0.5,
  hostPlacement: {
    overrideSize: [26, 20],
    surface: 'grass',
    notes:
      'Place at scale 1 on level grass. The host lays the fence, benches and trees around the equipment, leaving both ends of each obstacle open.',
  },
  limits: 'Static equipment. Dogs, handlers and course logic belong to the host scene.',
  qaCameras: [
    { name: 'eye-30m', position: [18, 1.7, 24], lookAt: [0, 0.68, 0] },
    { name: 'a-frame', position: [2.75, 1.68, 3.6], lookAt: [-0.39, 0.59, 1.12] },
    { name: 'tunnel-mouth', position: [-9.85, 0.65, -3.65], lookAt: [-8.88, 0.3, -1.15] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 0.6, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
