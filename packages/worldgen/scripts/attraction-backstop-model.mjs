/**
 * 'attraction_backstop': a community diamond's curved wire backstop, with a timber kick plate
 * behind the catcher, green cantilever dugout roofs along the foul lines and three ranks of
 * aluminium spectator seating on braced steel trestles behind each bench.
 */
import './install-deterministic-math.mjs';
import {
  linear,
  plate,
  prism,
  triangle,
  tube,
  verticalFrame,
} from './attraction-structure-kit.mjs';
import { tubePath } from './structure-mesh.mjs';

const palette = {
  steel: '#2f4a35',
  wire: '#9aa3a8',
  timber: '#8a6a46',
  concrete: '#b7b2a8',
  aluminium: '#c8ccd0',
};
const color = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));

// Coordinates on either foul line: distance up the line, height, distance into foul territory.
function baseline(side) {
  return (along, y, away) => [
    side * (along + away) * Math.SQRT1_2,
    y,
    (along - away) * Math.SQRT1_2,
  ];
}

function block(out, at, material, a, b) {
  const outline = [
    [a[0], a[2]],
    [b[0], a[2]],
    [b[0], b[2]],
    [a[0], b[2]],
  ].map(([s, d]) => {
    const [x, , z] = at(s, 0, d);
    return [x, z];
  });
  prism(out, material, outline, a[1], b[1], color[material]);
}

function bayFrame(a, b) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2];
  return verticalFrame(a, [dz, 0, -dx]);
}

// Two layers of double-sided ribbons form an open grid. The ribbons stop at the bay rails;
// their pitch divides the bay evenly so the diamond pattern carries across the posts.
function net(out, a, b, bottom, top) {
  const frame = bayFrame(a, b);
  const width = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const height = top - bottom;
  const pitch = width / Math.round(width / 0.405);
  const slope = 0.75;
  const halfWire = 0.012;
  for (const reversed of [false, true]) {
    const offset = reversed ? 0.004 : -0.004;
    for (let i = -Math.ceil((height * slope) / pitch); i * pitch < width; i++) {
      const intercept = (i + 0.5) * pitch;
      const lo = Math.max(0, (halfWire - intercept) / slope);
      const hi = Math.min(height, (width - halfWire - intercept) / slope);
      if (hi - lo < 0.02) continue;
      const x = (y) => (reversed ? width - (intercept + slope * y) : intercept + slope * y);
      const point = (y, edge) => frame.point(x(y) + edge, bottom + y, offset);
      const lowLeft = point(lo, -halfWire);
      const lowRight = point(lo, halfWire);
      const highRight = point(hi, halfWire);
      const highLeft = point(hi, -halfWire);
      triangle(out, 'wire', [lowLeft, lowRight, highRight], color.wire);
      triangle(out, 'wire', [lowLeft, highRight, highLeft], color.wire);
    }
  }
}

function catcherScreen(out) {
  const stations = Array.from({ length: 9 }, (_, i) => {
    const angle = ((-75 + (150 * i) / 8) * Math.PI) / 180;
    return [9 * Math.sin(angle), 0, 0.5 - 9 * Math.cos(angle)];
  });
  for (const [x, , z] of stations)
    tube(out, 'steel', [x, -0.5, z], [x, 4.5, z], 0.05, color.steel, 8);
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1],
      b = stations[i];
    const frame = bayFrame(a, b);
    const span = Math.hypot(b[0] - a[0], b[2] - a[2]);
    // Board ends disappear into the uprights. A shallow reveal separates the three courses.
    for (let row = 0; row < 3; row++) {
      const low = row === 0 ? -0.32 : row * 0.2 + 0.003;
      const high = (row + 1) * 0.2;
      plate(
        out,
        'timber',
        frame,
        [
          [0.018, low],
          [span - 0.018, low],
          [span - 0.018, high],
          [0.018, high],
        ],
        [],
        0.065,
        color.timber,
      );
    }
    net(out, a, b, 0.59, 4.465);
    for (const [y, radius] of [
      [0.61, 0.025],
      [4.465, 0.035],
    ])
      tube(
        out,
        'steel',
        frame.point(0.014, y),
        frame.point(span - 0.014, y),
        radius,
        color.steel,
        6,
      );
  }
}

function dugout(out, at) {
  const part = (mat, a, b) => block(out, at, mat, a, b);
  part('concrete', [6, -0.48, 5], [14, 0.045, 7.2]);
  part('concrete', [6.03, 0.03, 7.0], [13.97, 1.245, 7.18]);
  part('steel', [5.94, 2.3, 4.94], [14.06, 2.39, 7.26]);
  // Three rear standards leave the front and the ends of the shelter open.
  for (const s of [6.23, 10, 13.77]) {
    part('steel', [s - 0.055, 1.22, 7.03], [s + 0.055, 2.32, 7.14]);
    part('steel', [s - 0.045, 2.2, 5.0], [s + 0.045, 2.315, 7.19]);
    // Two planks on one steel seat bracket at each standard.
    part('steel', [s - 0.044, 0.035, 6.62], [s + 0.044, 0.455, 6.7]);
    part('steel', [s - 0.04, 0.405, 6.46], [s + 0.04, 0.458, 7.02]);
  }
  for (const d of [6.46, 6.714]) part('timber', [6.3, 0.45, d], [13.7, 0.5, d + 0.245]);
  part('steel', [6.04, 2.225, 5.03], [13.96, 2.31, 5.09]);
  for (let s = 6.8; s < 14; s += 0.91)
    part('steel', [s - 0.017, 2.385, 4.96], [s + 0.017, 2.412, 7.24]);

  const stations = [7.2, 10, 12.8];
  for (const s of stations)
    tube(out, 'steel', at(s, 0.025, 5.07), at(s, 1.045, 5.07), 0.038, color.steel, 8);
  for (const y of [0.105, 1.016])
    tube(out, 'steel', at(7.2, y, 5.07), at(12.8, y, 5.07), 0.029, color.steel, 8);
  for (let i = 1; i < stations.length; i++)
    net(out, at(stations[i - 1], 0, 5.07), at(stations[i], 0, 5.07), 0.105, 1.016);
}

function bleacher(out, at) {
  const part = (mat, a, b) => block(out, at, mat, a, b);
  const brace = (a, b, r) => tube(out, 'steel', at(...a), at(...b), r, color.steel, 6);
  for (let row = 0; row < 3; row++) {
    const y = (row + 1) * 0.35,
      d = 9.45 + row * 0.6;
    // The top row includes a walking deck up to the rear guardrail.
    part('aluminium', [7, y - 0.067, d], [13, y, row === 2 ? 11.4 : d + 0.355]);
    part('aluminium', [7, y - 0.34, d - 0.24], [13, y - 0.292, d - 0.005]);
    for (const s of [7.22, 10, 12.78]) {
      part('steel', [s - 0.034, -0.3, d + 0.145], [s + 0.034, y - 0.058, d + 0.21]);
      part('steel', [s - 0.04, y - 0.375, d - 0.235], [s + 0.04, y - 0.327, d + 0.185]);
    }
  }
  for (const s of [7.22, 10, 12.78]) brace([s, 0.11, 9.59], [s, 0.83, 10.83], 0.03);
  // Back rail and longitudinal sway braces tie the three trestles together.
  for (const s of [7.22, 10, 12.78]) brace([s, -0.3, 11.36], [s, 2.02, 11.36], 0.032);
  for (const y of [1.51, 2.005]) brace([7.19, y, 11.36], [12.81, y, 11.36], 0.031);
  for (const [start, end] of [
    [7.22, 9.97],
    [12.78, 10.03],
  ])
    brace([start, 0.1, 10.83], [end, 0.9, 10.83], 0.034);

  // The inclined end aisle meets a level landing and the top seat across a flush seam.
  const frame = bayFrame(at(6.4, 0, 7.95), at(6.4, 0, 11.4));
  plate(
    out,
    'aluminium',
    frame,
    [
      [0, -0.042],
      [2.7, 0.977],
      [3.45, 0.977],
      [3.45, 1.05],
      [2.7, 1.05],
      [0, 0.03],
    ],
    [],
    1.2,
    color.aluminium,
  );
  for (const d of [8.6, 9.95, 11.24]) {
    const y = 0.03 + 1.02 * Math.min((d - 7.95) / 2.7, 1);
    brace([5.84, -0.3, d], [5.84, y + 0.89, d], 0.029);
    brace([6.93, -0.3, d], [6.93, y - 0.05, d], 0.032);
  }
  tubePath(
    out,
    'steel',
    [at(5.84, 0.92, 7.95), at(5.84, 1.94, 10.65), at(5.84, 1.94, 11.4)],
    0.03,
    color.steel,
    6,
  );
}

function build(out) {
  catcherScreen(out);
  for (const side of [-1, 1]) {
    const at = baseline(side);
    dugout(out, at);
    bleacher(out, at);
  }
}

export const backstop = {
  id: 'attraction_backstop',
  recipe: 'attraction-backstop-model.mjs',
  title: 'Community diamond backstop and stands',
  category: 'ballpark',
  brief:
    'A curved galvanized diamond-mesh screen rises above three kick boards behind the catcher. Green-roofed dugouts face the field on both foul lines, with timber benches inside and three bright rows of bleachers behind each roof.',
  origin:
    'Home plate at Y=0. The field opens toward +Z and the backstop post footings reach Y=-0.5 m.',
  scaleBasis:
    'The backstop spans 150 degrees on a 9 m radius centered 0.5 m toward center field, with posts at 2.93 m intervals and a 4.5 m crown. Each 8 by 2.2 m dugout begins 6 m up its baseline, with its front edge 5 m into foul territory. Each 6 m stand rises in three 0.35 m tiers.',
  palette,
  surfaces: {
    steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.24 },
    wire: {
      name: 'chain-link',
      slot: 'wall',
      roughness: 0.54,
      metallic: 0.3,
      alphaMode: 'BLEND',
      baseColorFactor: [1, 1, 1, 0.52],
      doubleSided: true,
    },
    timber: {
      graph: 'wood_plain',
      slot: 'trim',
      projection: 'long-edge',
      roughness: 0.83,
      metallic: 0,
    },
    concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
    aluminium: {
      name: 'brushed-bleacher-aluminium',
      slot: 'trim',
      roughness: 0.46,
      metallic: 0.38,
    },
  },
  maxRelief: 0.5,
  hostPlacement: {
    overrideSize: [40, 24],
    surface: 'grass',
    notes:
      'Anchor the origin at home plate. The host lays the diamond, base paths and dirt toward +Z. Keep the dugout entrances and the foot of each bleacher ramp clear.',
  },
  limits: 'Static field furniture. The host supplies the playing surface, bases and markings.',
  qaCameras: [
    { name: 'eye-30m', position: [0, 1.7, 30], lookAt: [0, 1.6, -4.3] },
    { name: 'dugout', position: baseline(1)(2, 1.65, 5.97), lookAt: baseline(1)(10, 1.24, 6.1) },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 1.8, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
