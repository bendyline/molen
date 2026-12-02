/** 'attraction_farm_barn': a small gambrel barn opens onto a city farmyard. A hay carrier
 * projects over the loft doors, with a rooster on the ventilator above and bedded stalls
 * under the low west eave. The feed store occupies the opposite cheek of the barn.
 */
import './install-deterministic-math.mjs';
import {
  box,
  circle2,
  lathe,
  linear,
  plate,
  prism,
  sweep,
  tube,
  verticalFrame,
} from './attraction-structure-kit.mjs';
import { beam } from './authored-structure-mesh.mjs';

const palette = {
  red: '#9a3a2c',
  batten: '#a74636',
  door: '#883326',
  trim: '#f2efe8',
  roof: '#4a4f55',
  fold: '#596068',
  iron: '#2b2b2b',
  apron: '#bdb7aa',
  oak: '#a67d54',
  endgrain: '#78563c',
  straw: '#d8b65a',
  hay: '#cba452',
  twine: '#886e3e',
};
const c = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const front = 2.65;
const back = front - 8;
const ridgeZ = (front + back) / 2;

// The section is in world X,Y. Its extrusion is centered at z, parallel to the ridge.
function section(out, part, profile, z, depth, tint, holes = []) {
  plate(out, part, verticalFrame([0, 0, z], [0, 0, -1]), profile, holes, depth, tint);
}

function rect(x0, y0, x1, y1) {
  return [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
}

// One continuous folded sheet, including both returns and the underside.
function roofSheet(out, silhouette, z, depth, thickness, part, tint) {
  const underside = silhouette.map(([x, y]) => [x, y - thickness]).reverse();
  section(out, part, [...silhouette, ...underside], z, depth, tint);
}

const gambrel = [
  [-5.25, 3.73],
  [-3.72, 6.27],
  [0, 7.5],
  [3.72, 6.27],
  [5.25, 3.73],
];
function roofHeight(x) {
  const a = Math.abs(x);
  return a < 3.72 ? 7.5 - (a * 1.23) / 3.72 : 6.27 - ((a - 3.72) * 2.54) / 1.53;
}

function windowFrame(out, x, y, z, width, height) {
  const l = x - width / 2,
    r = x + width / 2,
    top = y + height;
  const surround = rect(l - 0.085, y - 0.075, r + 0.085, top + 0.085);
  section(out, 'timber', surround, z, 0.13, c.trim, [rect(l, y, r, top)]);
  box(out, 'timber', [l - 0.14, y - 0.1, z - 0.095], [r + 0.14, y - 0.045, z + 0.095], c.trim);
  box(out, 'timber', [x - 0.028, y - 0.01, z - 0.024], [x + 0.028, top + 0.01, z + 0.024], c.trim);
  box(
    out,
    'timber',
    [l - 0.015, y + height / 2 - 0.028, z - 0.031],
    [r + 0.015, y + height / 2 + 0.028, z + 0.031],
    c.trim,
  );
}

function gable(out, yard) {
  const sign = yard ? 1 : -1;
  const face = yard ? front : back;
  const windows = yard ? [-3.76, 3.76] : [-2.9, 0, 2.9];
  const lower = yard
    ? [
        [-5, 0.06],
        [-1.64, 0.06],
        [-1.64, 3.4],
        [1.64, 3.4],
        [1.64, 0.06],
        [5, 0.06],
      ]
    : [
        [-5, 0.06],
        [5, 0.06],
      ];
  const contour = [...lower, [5, 4.05], [3.71, 6.19], [0, 7.42], [-3.71, 6.19], [-5, 4.05]];
  const holes = windows.map((x) => rect(x - 0.55, 1.46, x + 0.55, 2.55));
  section(out, 'siding', contour, face - sign * 0.08, 0.16, c.red, holes);
  for (const x of windows) windowFrame(out, x, 1.46, face + sign * 0.025, 1.1, 1.09);

  // Strips stop at trim and lintels. Their tops follow the break in the roof.
  for (let i = -11; i <= 11; i++) {
    const x = i * 0.42;
    const spans = [];
    const opening = windows.some((center) => Math.abs(x - center) < 0.62);
    if (opening) spans.push([0.15, 1.4]);
    let start = opening ? 2.61 : 0.15;
    if (yard && Math.abs(x) < 1.78) start = 3.45;
    if (yard && Math.abs(x) < 1.25) {
      spans.push([start, 4.13]);
      start = 6.05;
    }
    spans.push([start, roofHeight(x) - 0.085]);
    for (const [lo, hi] of spans)
      box(out, 'siding', [x - 0.027, lo, face - 0.028], [x + 0.027, hi, face + 0.028], c.batten);
  }
}

function barnShell(out) {
  box(out, 'slab', [-5.03, -0.46, back - 0.035], [5.03, 0.1, front + 0.025], c.apron);
  // A gentle wash towards the yard brings the front edge down to two centimetres.
  sweep(
    out,
    'slab',
    [
      [front + 0.014, -0.32],
      [front + 3, -0.32],
      [front + 3, 0.02],
      [front + 0.014, 0.098],
    ],
    -3,
    3,
    c.apron,
  );
  gable(out, true);
  gable(out, false);
  for (const s of [-1, 1]) {
    const x = s * 4.92;
    box(out, 'siding', [x - 0.08, 0.075, back + 0.145], [x + 0.08, 4.06, front - 0.145], c.red);
    for (let i = 1; i < 19; i++) {
      const z = back + (i * 8) / 19;
      box(
        out,
        'siding',
        [s * 5 - 0.025, 0.14, z - 0.028],
        [s * 5 + 0.025, 4.055, z + 0.028],
        c.batten,
      );
    }
    for (const z of [back + 0.055, front - 0.055])
      box(
        out,
        'timber',
        [s * 4.95 - 0.1, 0.105, z - 0.108],
        [s * 4.95 + 0.1, 4.025, z + 0.108],
        c.trim,
      );
  }
  roofSheet(out, gambrel, ridgeZ, 8.76, 0.11, 'metal', c.roof);
  for (const z of [back - 0.34, front + 0.34])
    roofSheet(
      out,
      gambrel.map(([x, y]) => [x, y - 0.055]),
      z,
      0.105,
      0.18,
      'timber',
      c.trim,
    );
  for (let i = 0; i < 13; i++) {
    const z = back - 0.08 + i * 0.67;
    const fold = gambrel.map(([x, y]) => [x * 0.998, y + 0.035]);
    roofSheet(out, fold, z, 0.036, 0.055, 'metal', c.fold);
  }
}

// A leaf in its hinge frame, including its board face, rails, diagonal and strap hinges.
// The two yard leaves stand 128 degrees open, clear of the doorway and the loft hoist.
function leaf(out, frame, width, bottom, top, depth, reverseBrace) {
  const panel = (part, outline, offset, thickness, tint) => {
    const shifted = { ...frame, point: (u, y, d) => frame.point(u, y, d + offset) };
    plate(out, part, shifted, outline, [], thickness, tint);
  };
  panel('siding', rect(0, bottom, width, top), 0, depth, c.door);
  const w = width > 1.3 ? 0.108 : 0.082;
  const boards = Math.round(width / 0.23);
  for (let i = 1; i < boards; i++) {
    const u = (width * i) / boards;
    panel(
      'siding',
      rect(u - 0.009, bottom + w, u + 0.009, top - w),
      depth / 2 + 0.002,
      0.009,
      c.red,
    );
  }
  const outer = rect(-0.015, bottom - 0.01, width + 0.015, top + 0.01);
  const inner = rect(w, bottom + w, width - w, top - w);
  const face = { ...frame, point: (u, y, d) => frame.point(u, y, d + depth / 2 + 0.017) };
  plate(out, 'timber', face, outer, [inner], 0.042, c.trim);
  const x0 = w - 0.008,
    x1 = width - w + 0.008;
  const y0 = bottom + w - 0.005,
    y1 = top - w + 0.005;
  const brace = [
    [x0, y0],
    [x0 + w, y0],
    [x1, y1],
    [x1 - w, y1],
  ];
  panel(
    'timber',
    reverseBrace ? brace.map(([x, y]) => [width - x, y]) : brace,
    depth / 2 + 0.012,
    0.032,
    c.trim,
  );
  for (const y of [bottom + 0.23, top - 0.23]) {
    panel(
      'metal',
      [
        [0, y - 0.046],
        [width * 0.27, y - 0.034],
        [width * 0.33, y],
        [width * 0.27, y + 0.034],
        [0, y + 0.046],
      ],
      depth / 2 + 0.047,
      0.027,
      c.iron,
    );
  }
  if (bottom < 1) {
    const u = width - 0.17,
      offset = depth / 2;
    for (const y of [1.06, 1.24])
      tube(
        out,
        'metal',
        frame.point(u, y, offset - 0.005),
        frame.point(u, y, offset + 0.065),
        0.023,
        c.iron,
      );
    tube(
      out,
      'metal',
      frame.point(u, 1.05, offset + 0.056),
      frame.point(u, 1.25, offset + 0.056),
      0.022,
      c.iron,
    );
  }
}

function entrance(out) {
  section(
    out,
    'timber',
    [
      [-1.72, 0.096],
      [-1.5, 0.096],
      [-1.5, 3.3],
      [1.5, 3.3],
      [1.5, 0.096],
      [1.72, 0.096],
      [1.72, 3.53],
      [-1.72, 3.53],
    ],
    front,
    0.34,
    c.trim,
  );
  const angle = (38 * Math.PI) / 180;
  for (const side of [-1, 1]) {
    const hinge = [side * 1.56, 0, front + 0.2];
    const normal = [-side * Math.cos(angle), 0, Math.sin(angle)];
    const point = (u, y, d) => [
      hinge[0] + side * u * Math.sin(angle) + normal[0] * d,
      y,
      hinge[2] + u * Math.cos(angle) + normal[2] * d,
    ];
    const frame = { normal, tangent: [side * Math.sin(angle), 0, Math.cos(angle)], point };
    leaf(out, frame, 1.48, 0.13, 3.29, 0.09, false);
    for (const y of [0.36, 3.06])
      tube(out, 'metal', point(0, y - 0.095, 0.027), point(0, y + 0.095, 0.027), 0.055, c.iron, 8);
  }
  section(out, 'timber', rect(-1.24, 4.11, 1.24, 6.11), front + 0.047, 0.16, c.trim);
  for (const x of [-1.115, 0.018]) {
    const frame = {
      normal: [0, 0, 1],
      tangent: [1, 0, 0],
      point: (u, y, d) => [x + u, y, front + 0.151 + d],
    };
    leaf(out, frame, 1.095, 4.24, 5.97, 0.078, x > 0);
  }
  box(out, 'timber', [-1.34, 4.055, front - 0.02], [1.34, 4.15, front + 0.3], c.trim);
  box(out, 'timber', [-0.115, 6.58, front - 0.15], [0.115, 6.81, front + 1.19], c.oak);
  beam(out, 'timber', [0, 6.14, front + 0.03], [0, 6.62, front + 0.71], 0.11, 0.14, c.endgrain);
  section(
    out,
    'metal',
    [
      [-0.085, 6.65],
      [0.085, 6.65],
      [0.13, 6.34],
      [0.075, 6.26],
      [-0.075, 6.26],
      [-0.13, 6.34],
    ],
    front + 1.02,
    0.115,
    c.iron,
  );
  section(out, 'metal', circle2(0, 6.34, 0.085, 10), front + 1.084, 0.04, c.fold);
  tube(out, 'timber', [0.078, 6.32, front + 1.02], [0.078, 5.63, front + 1.02], 0.021, c.twine);
}

function bale(out, x, y, z, length) {
  const crossSection = (extra) =>
    [
      [-0.32, 0],
      [0.32, 0],
      [0.38 + extra, 0.064],
      [0.36 + extra, 0.43],
      [0.28, 0.51 + extra],
      [-0.26, 0.52 + extra],
      [-0.37 - extra, 0.44],
      [-0.39 - extra, 0.08],
    ].map(([dz, dy]) => [z + dz, y + dy - extra / 2]);
  sweep(out, 'bedding', crossSection(0), x - length / 2, x + length / 2, c.straw);
  for (const s of [-1, 1]) {
    const tie = x + s * length * 0.28;
    sweep(out, 'bedding', crossSection(0.012), tie - 0.015, tie + 0.015, c.twine);
  }
}

function interior(out) {
  box(out, 'timber', [-4.87, 3.97, back + 0.135], [4.87, 4.15, front - 0.12], c.oak);
  // Replaceable kickboards below the rear windows protect the painted siding from hooves.
  for (let i = 0; i < 4; i++) {
    const y = 0.097 + i * 0.223;
    box(out, 'timber', [-4.83, y, back + 0.15], [4.83, y + 0.215, back + 0.205], c.oak);
  }
  box(out, 'timber', [-4.84, 0.966, back + 0.145], [4.84, 1.035, back + 0.23], c.endgrain);
  for (const z of [back + 0.34, ridgeZ, front - 0.33]) {
    box(out, 'timber', [-4.88, 3.7, z - 0.11], [4.88, 4.0, z + 0.11], c.endgrain);
    for (const s of [-1, 1]) {
      const x = s * 4.69;
      box(out, 'timber', [x - 0.115, 0.08, z - 0.105], [x + 0.115, 3.75, z + 0.105], c.oak);
      beam(out, 'timber', [x, 2.85, z], [x - s * 0.92, 3.81, z], 0.14, 0.15, c.oak);
    }
  }
  bale(out, -3.42, 0.098, back + 1.0, 1.22);
  bale(out, -2.11, 0.098, back + 1.01, 1.22);
  bale(out, -2.78, 0.603, back + 1.0, 1.19);
}

function shelter(out) {
  const z0 = back + 0.14,
    z1 = front - 0.12;
  const slope = [
    [-8.68, 2.4],
    [-4.96, 3.24],
  ];
  roofSheet(out, slope, ridgeZ, 8.15, 0.092, 'metal', c.roof);
  for (let i = 0; i < 12; i++)
    roofSheet(
      out,
      slope.map(([x, y]) => [x + 0.005, y + 0.025]),
      back + 0.18 + i * 0.69,
      0.035,
      0.043,
      'metal',
      c.fold,
    );
  box(out, 'timber', [-8.51, 2.23, z0 - 0.1], [-8.33, 2.425, z1 + 0.1], c.oak);
  // Three kickboard partitions leave the long west face and the yard end open.
  for (let i = 0; i <= 3; i++) {
    const z = z0 + ((z1 - z0) * i) / 3;
    box(out, 'timber', [-8.49, -0.37, z - 0.095], [-8.35, 2.3, z + 0.095], c.oak);
    beam(out, 'timber', [-8.42, 2.14, z], [-4.97, 2.99, z], 0.115, 0.15, c.oak);
    if (i === 3) continue;
    box(out, 'timber', [-7.98, -0.31, z - 0.067], [-7.83, 1.24, z + 0.067], c.endgrain);
    for (let course = 0; course < 5; course++) {
      const y = 0.06 + course * 0.226;
      box(out, 'timber', [-7.92, y, z - 0.05], [-4.99, y + 0.215, z + 0.05], c.oak);
    }
    box(out, 'timber', [-7.97, 1.17, z - 0.072], [-4.985, 1.22, z + 0.072], c.endgrain);
    const far = z + (z1 - z0) / 3;
    prism(
      out,
      'bedding',
      [
        [-8.43, z + 0.17],
        [-8.32, z + 0.065],
        [-4.995, z + 0.06],
        [-4.995, far - 0.064],
        [-8.35, far - 0.07],
        [-8.47, far - 0.24],
      ],
      -0.33,
      0.055,
      c.straw,
    );
  }
}

function feedStore(out) {
  const face = front - 0.36,
    middle = face - 1.5;
  const outline = [
    [4.985, 0.035],
    [8, 0.035],
    [8, 2.54],
    [4.985, 3.37],
  ];
  section(out, 'siding', outline, middle, 3, c.red);
  box(out, 'slab', [4.99, -0.42, face - 3.03], [8.055, 0.11, face + 0.055], c.apron);
  roofSheet(
    out,
    [
      [4.98, 3.48],
      [8.25, 2.58],
    ],
    middle,
    3.46,
    0.13,
    'metal',
    c.roof,
  );
  for (const z of [face + 0.17, face - 3.17])
    roofSheet(
      out,
      [
        [4.99, 3.42],
        [8.24, 2.52],
      ],
      z,
      0.105,
      0.15,
      'timber',
      c.trim,
    );
  for (const z of [face - 2.62, face - 1.91, face - 1.2, face - 0.49])
    roofSheet(
      out,
      [
        [4.995, 3.51],
        [8.24, 2.615],
      ],
      z,
      0.033,
      0.05,
      'metal',
      c.fold,
    );
  for (const z of [face - 0.045, face - 2.956])
    box(out, 'timber', [7.92, 0.093, z - 0.08], [8.04, 2.53, z + 0.08], c.trim);
  section(out, 'timber', rect(5.24, 0.095, 6.47, 2.32), face + 0.03, 0.1, c.trim);
  const doorFrame = {
    normal: [0, 0, 1],
    tangent: [1, 0, 0],
    point: (u, y, d) => [5.34 + u, y, face + 0.1 + d],
  };
  leaf(out, doorFrame, 1.02, 0.12, 2.205, 0.066, false);
  const wx = 7.2;
  section(out, 'metal', rect(wx - 0.41, 1.22, wx + 0.41, 2.04), face + 0.016, 0.045, c.roof);
  windowFrame(out, wx, 1.22, face + 0.071, 0.82, 0.82);
}

function ventilator(out) {
  const z = ridgeZ;
  box(out, 'siding', [-0.59, 7.19, z - 0.59], [0.59, 7.7, z + 0.59], c.red);
  box(out, 'timber', [-0.65, 7.62, z - 0.65], [0.65, 7.73, z + 0.65], c.trim);
  box(out, 'metal', [-0.51, 7.71, z - 0.51], [0.51, 8.49, z + 0.51], c.iron);
  for (const x of [-0.54, 0.54])
    for (const dz of [-0.54, 0.54])
      box(
        out,
        'timber',
        [x - 0.058, 7.68, z + dz - 0.058],
        [x + 0.058, 8.51, z + dz + 0.058],
        c.trim,
      );
  for (let i = 0; i < 5; i++) {
    const y = 7.79 + i * 0.136;
    for (const side of [-1, 1]) {
      const blade = [
        [0.495, y + 0.022],
        [0.588, y - 0.023],
        [0.588, y + 0.034],
        [0.495, y + 0.081],
      ];
      sweep(
        out,
        'timber',
        blade.map(([d, h]) => [z + side * d, h]),
        -0.5,
        0.5,
        c.trim,
      );
      section(
        out,
        'timber',
        blade.map(([d, h]) => [side * d, h]),
        z,
        1,
        c.trim,
      );
    }
  }
  box(out, 'timber', [-0.645, 8.45, z - 0.645], [0.645, 8.56, z + 0.645], c.trim);
  lathe(
    out,
    'metal',
    [
      [0, 8.53],
      [1.1, 8.53],
      [1.1, 8.6],
      [0.72, 8.71],
      [0.13, 9.05],
      [0, 9.12],
    ],
    4,
    c.roof,
    { center: [0, z] },
  );
  lathe(
    out,
    'metal',
    [
      [0, 9.0],
      [0.07, 9.0],
      [0.045, 9.14],
      [0.088, 9.2],
      [0.065, 9.27],
      [0.026, 9.29],
      [0.026, 9.53],
      [0, 9.56],
    ],
    8,
    c.iron,
    { center: [0, z] },
  );
  section(
    out,
    'metal',
    [
      [-0.86, 9.39],
      [-0.66, 9.5],
      [-0.68, 9.42],
      [0.56, 9.42],
      [0.79, 9.53],
      [0.74, 9.42],
      [0.82, 9.35],
      [0.57, 9.37],
      [-0.68, 9.37],
      [-0.66, 9.31],
    ],
    z,
    0.045,
    c.iron,
  );
  // Cut-sheet rooster, facing left. Comb, beak, breast and swept sickle feathers share one edge.
  section(
    out,
    'metal',
    [
      [-0.135, 9.39],
      [-0.109, 9.59],
      [-0.25, 9.64],
      [-0.35, 9.77],
      [-0.38, 9.91],
      [-0.46, 9.89],
      [-0.49, 9.95],
      [-0.56, 9.98],
      [-0.45, 10.04],
      [-0.48, 10.12],
      [-0.405, 10.1],
      [-0.39, 10.19],
      [-0.33, 10.115],
      [-0.265, 10.17],
      [-0.27, 10.085],
      [-0.19, 10.095],
      [-0.22, 9.996],
      [-0.16, 9.92],
      [0.03, 9.84],
      [0.17, 9.87],
      [0.29, 10.035],
      [0.46, 10.115],
      [0.57, 10.09],
      [0.43, 10.035],
      [0.34, 9.94],
      [0.51, 10.015],
      [0.66, 9.98],
      [0.5, 9.945],
      [0.39, 9.85],
      [0.54, 9.89],
      [0.65, 9.83],
      [0.47, 9.81],
      [0.32, 9.73],
      [0.18, 9.65],
      [0.045, 9.59],
      [0.073, 9.395],
      [0.022, 9.395],
      [-0.01, 9.575],
      [-0.063, 9.58],
      [-0.084, 9.395],
    ],
    z,
    0.057,
    c.iron,
  );
}

function build(out) {
  barnShell(out);
  entrance(out);
  interior(out);
  shelter(out);
  feedStore(out);
  ventilator(out);
}

export const farmBarn = {
  id: 'attraction_farm_barn',
  recipe: 'attraction-farm-barn-model.mjs',
  title: 'Petting farm barn',
  category: 'farm',
  brief:
    'Red gambrel barn with white-braced doors swung out to the yard. A hoist marks the hayloft, a rooster crowns the louvred cupola, and the two side roofs shelter straw-bedded stalls and a feed store.',
  origin:
    'Y=0 is yard level near the middle of the full footprint. The footing reaches Y=-0.46 m and the open doorway faces +Z.',
  scaleBasis:
    'The main barn is 10 × 8 m with 4 m walls and a 7.5 m ridge. The 3 × 3.2 m entrance opens onto a 6 × 3 m apron, with a 3.5 m shelter to the west and a 3 × 3 m store to the east.',
  palette,
  surfaces: {
    siding: { graph: 'wood_board_batten', slot: 'wall', roughness: 0.87, metallic: 0 },
    timber: {
      graph: 'wood_plain',
      slot: 'trim',
      projection: 'long-edge',
      roughness: 0.82,
      metallic: 0,
    },
    metal: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.64, metallic: 0.2 },
    slab: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
    bedding: { name: 'farm-straw', slot: 'foundation', roughness: 0.96, metallic: 0 },
  },
  maxRelief: 0.4,
  hostPlacement: {
    overrideSize: [18, 14],
    surface: 'grass',
    notes:
      'Place at the back of the farm with the apron facing the visitor yard and access along the open west stall fronts.',
  },
  limits:
    'Static barn with a walk-in ground floor. The loft and feed store are closed. Animals, visitors and paddock fences belong to the host.',
  qaCameras: [
    { name: 'eye-30m', position: [-8, 1.7, 30], lookAt: [-0.35, 3.25, 0] },
    { name: 'barn-doors', position: [-0.42, 1.7, front + 5], lookAt: [0, 1.72, ridgeZ] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 3.5, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
