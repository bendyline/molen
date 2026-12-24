/** Original center Strip exteriors in meter-scale, street-facing local frames. */
import earcut from 'earcut';
import { beam, beamPath, loft, normalFor, sphere } from './authored-structure-mesh.mjs';
import { block, color, ringTower } from './las-vegas-geometry.mjs';
import { layered } from './layered-faces.mjs';
import { quad, tube } from './structure-mesh.mjs';

const west = -Math.PI / 2;
const glazing = '#547186';
const nickel = '#a2a8aa';
const iron = '#8d674c';
const wheelWhite = '#e4e2d8';

// The retained W27831699 leg pockets are metres east and south of the Paris anchor.
const parisEiffelCenter = [-2.336, -4.185];
const parisEiffelFootings = [
  {
    center: [-39.503, -4.448],
    outline: [
      [-41.27, -6.241, -1.117],
      [-37.71, -6.215, -1.134],
      [-37.736, -2.655, -1.1],
      [-41.296, -2.681, -1.073],
    ],
  },
  {
    center: [-0.125, 25.033],
    outline: [
      [-1.766, 26.942, -1.139],
      [-2.034, 23.392, -1.133],
      [1.516, 23.124, -1.149],
      [1.784, 26.674, -1.149],
    ],
  },
  {
    center: [29.777, -4.659],
    outline: [
      [31.583, -2.905, -1.596],
      [28.023, -2.853, -1.562],
      [27.971, -6.413, -1.594],
      [31.531, -6.465, -1.607],
    ],
  },
  {
    center: [0.507, -32.666],
    outline: [
      [2.455, -34.26, -1.592],
      [2.101, -30.718, -1.53],
      [-1.441, -31.072, -1.53],
      [-1.087, -34.614, -1.533],
    ],
  },
];

function parisEiffelLocal([eastMetres, southMetres], y) {
  return [southMetres, y, -eastMetres];
}

function parisEiffelPoint(i, y, radius) {
  const origin = parisEiffelCenter;
  const [e, s] = parisEiffelFootings[i].center;
  return parisEiffelLocal(
    [origin[0] + (e - origin[0]) * radius, origin[1] + (s - origin[1]) * radius],
    y,
  );
}

function parisEiffelDeck(out, y, radius, rise, slot, hex) {
  const lower = parisEiffelFootings.map((_, i) => parisEiffelPoint(i, y, radius));
  const upper = parisEiffelFootings.map((_, i) => parisEiffelPoint(i, y + rise, radius));
  for (let i = 0; i < upper.length; i++) {
    const j = (i + 1) % upper.length;
    const points = [lower[i], lower[j], upper[j], upper[i]];
    quad(out, slot, points, normalFor(...points), color(hex));
  }
  quad(out, 'roof', upper, [0, 1, 0], color(hex));
}

function paris(out, detail) {
  const bronze = color('#876b53');
  const darkBronze = color('#735d49');
  // Close the platforms viewed through the arches.
  for (const [y, radius] of [
    [29.5, 0.68],
    [58, 0.4],
    [143, 0.145],
  ]) {
    const deck = parisEiffelFootings.map((_, i) => parisEiffelPoint(i, y, radius)).reverse();
    quad(out, 'trim', deck, [0, -1, 0], darkBronze);
  }
  const stations = [
    [1.35, 1],
    [13, 0.81],
    [29.0, 0.61],
    [59, 0.37],
    [87, 0.25],
    [115, 0.157],
    [137, 0.117],
    [145, 0.103],
  ];
  const railStations = detail
    ? stations
    : [stations[0], stations[1], stations[2], stations[4], stations[7]];
  const crossStations = detail
    ? [
        [29, 0.61],
        [44, 0.49],
        [59, 0.37],
        [73, 0.31],
        [87, 0.25],
        [101, 0.2035],
        [115, 0.157],
        [137, 0.117],
        [145, 0.103],
      ]
    : [stations[2], stations[4], stations[7]];
  for (const [i, footing] of parisEiffelFootings.entries()) {
    const corners = footing.outline.toReversed();
    for (const [j, a] of corners.entries()) {
      const b = corners[(j + 1) % corners.length];
      const points = [
        parisEiffelLocal(a, a[2]),
        parisEiffelLocal(b, b[2]),
        parisEiffelLocal(b, 1.5),
        parisEiffelLocal(a, 1.5),
      ];
      quad(out, 'foundation', points, normalFor(...points), color('#a3917d'));
    }
    const top = corners.map((p) => parisEiffelLocal(p, 1.5));
    quad(out, 'foundation', top, [0, 1, 0], color('#a3917d'));
    beamPath(
      out,
      'trim',
      railStations.map(([y, radius]) => parisEiffelPoint(i, y, radius)),
      detail ? 1.7 : 2.15,
      detail ? 1.7 : 2.15,
      bronze,
    );

    const j = (i + 1) % parisEiffelFootings.length;
    const archCount = detail ? 10 : 4;
    const arch = Array.from({ length: archCount + 1 }, (_, k) => {
      const t = k / archCount;
      const middle = Math.sin(t * Math.PI);
      const height = 12.8 + middle * 12.2;
      const radius = 0.79 - middle * 0.22;
      const a = parisEiffelPoint(i, height, radius);
      const b = parisEiffelPoint(j, height, radius);
      return a.map((v, l) => v + (b[l] - v) * t);
    });
    beamPath(out, 'trim', arch, detail ? 1.0 : 1.38, detail ? 1.0 : 1.38, bronze);

    // Each leg fans out below the restaurant. Tie the arch to the fascia
    // and subdivide each lower side into a short lattice.
    const chord = (t, y, r) => {
      const a = parisEiffelPoint(i, y, r),
        b = parisEiffelPoint(j, y, r);
      return a.map((x, k) => x + t * (b[k] - x));
    };
    for (const edge of [0, 1]) {
      const inward = edge ? -1 : 1;
      const offsets = [
        [1.45, 1, 0.026],
        [7.175, 0.905, 0.07],
        [13, 0.81, 0.112],
        [21, 0.71, 0.166],
        [29.75, 0.604, 0.227],
      ];
      const points = offsets.map(([y, r, t]) => chord(edge + inward * t, y, r));
      beamPath(out, 'trim', points, 0.7, 0.7, bronze);
      if (detail) {
        for (let k = 1; k < offsets.length; k++) {
          const [y, r] = offsets[k],
            [lo, lr] = offsets[k - 1];
          beam(out, 'trim', chord(edge, lo, lr), points[k], 0.42, 0.42, bronze);
          beam(out, 'trim', points[k - 1], chord(edge, y, r), 0.42, 0.42, darkBronze);
        }
      }
    }
    if (detail)
      for (let k = 2; k < archCount - 1; k++) {
        beam(out, 'trim', arch[k], chord(k / archCount, 29.8, 0.61), 0.39, 0.39, bronze);
        beam(out, 'trim', arch[k], chord((k + 1) / archCount, 29.8, 0.61), 0.38, 0.38, darkBronze);
      }
    for (let k = 1; k < crossStations.length; k++) {
      const low = crossStations[k - 1];
      const high = crossStations[k];
      const thickness = detail ? 0.72 : 1.04;
      beam(
        out,
        'trim',
        parisEiffelPoint(i, ...low),
        parisEiffelPoint(j, ...high),
        thickness,
        thickness,
        darkBronze,
      );
      if (detail) {
        beam(
          out,
          'trim',
          parisEiffelPoint(j, ...low),
          parisEiffelPoint(i, ...high),
          0.69,
          0.69,
          bronze,
        );
        beam(
          out,
          'trim',
          parisEiffelPoint(i, ...high),
          parisEiffelPoint(j, ...high),
          0.67,
          0.67,
          bronze,
        );
      }
    }
  }

  parisEiffelDeck(out, 29.5, 0.68, 3.0, 'trim', '#8a6d53');
  parisEiffelDeck(out, 32.5, 0.615, 2.0, 'glass', '#6b645e');
  parisEiffelDeck(out, 58, 0.4, 2.6, 'trim', '#96765a');
  parisEiffelDeck(out, 143, 0.145, 3.9, 'glass', '#6e5e51');
  parisEiffelDeck(out, 146.8, 0.158, 1.6, 'trim', '#891f21');
  const [e, s] = parisEiffelCenter;
  ringTower(
    out,
    s,
    -e,
    [
      [148.4, 3.6, 3.6],
      [152, 2.45, 2.45, 'trim', iron],
      [160, 1.15, 1.15, 'trim', iron],
      [164.8968, 0.42, 0.42, 'trim', iron],
    ],
    detail ? 10 : 6,
  );
}

// Retained W27897922 Resort Tower footprint, in metres east and south of Horseshoe.
const horseshoeFooting = [
  [-113.887, -82.638, -0.442],
  [-113.669, -85.472, -0.473],
  [-108.596, -87.887, -0.5],
  [-108.358, -96.233, -0.564],
  [-69.455, -95.184, -0.943],
  [-69.484, -93.215, -0.908],
  [-65.285, -93.153, -0.956],
  [-65.256, -95.071, -0.957],
  [96.908, -90.698, -3.475],
  [97.147, -82.116, -3.479],
  [102.208, -78.983, -3.537],
  [102.208, -75.903, -3.503],
  [96.669, -73.254, -3.47],
  [96.192, -64.425, -3.461],
  [8.867, -67.078, -1.935],
  [6.696, 16.382, -1.31],
  [-2.621, 16.143, -1.126],
  [-5.517, 21.936, -0.992],
  [-8.329, 21.936, -0.936],
  [-10.739, 15.911, -0.965],
  [-18.372, 15.672, -0.814],
  [-15.96, -68.752, -1.495],
  [-109.067, -71.405, -0.383],
  [-108.829, -79.747, -0.471],
];

function horseshoeLocal([east, south], y) {
  return [south, y, -east];
}

function horseshoeWall(out, a, b, lowA, lowB, high, slot, hex) {
  const points = [
    horseshoeLocal(a, lowA),
    horseshoeLocal(b, lowB),
    horseshoeLocal(b, high),
    horseshoeLocal(a, high),
  ];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(hex));
  return normal;
}

function horseshoeWindows(out, a, b, normal, detail) {
  const width = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (width < 11) return;

  const inset = Math.min(0.24, 2.2 / width);
  const bottom = 14.2;
  const top = 76.2;
  const floors = 22;
  const bays = Math.max(2, Math.round(width / 4.1));
  const position = (fraction, y, relief) => {
    const point = a.map((v, i) => v + (b[i] - v) * fraction);
    const [x, , z] = horseshoeLocal(point, y);
    return [x + normal[0] * relief, y, z + normal[2] * relief];
  };
  function panel(slot, start, end, low, high, relief, hex) {
    const points = [
      position(start, low, relief),
      position(end, low, relief),
      position(end, high, relief),
      position(start, high, relief),
    ];
    quad(out, slot, points, normal, color(hex));
  }

  panel('glass', inset, 1 - inset, bottom, top, 0.023, '#485456');
  for (let floor = 1; floor < floors; floor += detail ? 1 : 4) {
    const y = bottom + ((top - bottom) * floor) / floors;
    panel('trim', inset, 1 - inset, y - 0.32, y + 0.37, 0.048, '#a49b89');
  }
  for (let bay = 1; bay < bays; bay += detail ? 1 : 2) {
    const x = inset + ((1 - 2 * inset) * bay) / bays;
    const half = (bay % 5 === 0 ? 0.45 : 0.14) / width;
    panel('wall', x - half, x + half, bottom, top, 0.069, '#d6c9ae');
  }
}

function horseshoe(out, detail) {
  const outline = horseshoeFooting.toReversed();
  for (const [index, a] of outline.entries()) {
    const b = outline[(index + 1) % outline.length];
    horseshoeWall(out, a, b, a[2], b[2], 3.4, 'foundation', '#998d7b');
    horseshoeWall(out, a, b, 3.4, 3.4, 12.0, 'wall', '#b9a88d');
    const normal = horseshoeWall(out, a, b, 12.0, 12.0, 77.3, 'wall', '#d9c9ad');
    horseshoeWindows(out, a, b, normal, detail);
    horseshoeWall(out, a, b, 77.3, 77.3, 82, 'trim', '#b9ac93');
  }
  const roof = outline.map((point) => horseshoeLocal(point, 82));
  const triangles = earcut(roof.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < triangles.length; i += 3) {
    const triangle = triangles.slice(i, i + 3).map((j) => roof[j]);
    if (normalFor(...triangle)[1] < 0) triangle.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      triangle,
      [0, 1, 0],
      triangle.map(([x, , z]) => [x, z]),
      color('#aaa395'),
    );
  }
}

// Retained hotel plan in metres east and south, with distinct route apertures below the podium.
const vanderpumpGround = [
  [
    // Return the west frontage under the podium. The raised approach
    // supports leave about 3 m of passage beside this wall.
    [-55.58, 3.73, -0.65],
    [-55.68, -3.422, -0.66],
    [-55.92, -27.335, -0.67],
    [-55.5, -30.207, -0.68],
    [-53.653, -32.657, -0.692],
    [-50.46, -32.391, -0.725],
    [-50.218, -35.54, -0.751],
    [-20.545, -34.092, -1.155],
    [-20.303, -37.955, -1.192],
    [-7.978, -37.472, -1.404],
    [-7.978, -43.442, -1.394],
    [7.614, -43.794, -1.559],
    [34.425, -43.045, -1.964],
    [33.943, -29.053, -1.944],
    [47.187, -28.762, -2.113],
    [47.125, -28.5, -2.112],
    [49.68, -27.891, -2.116],
    [51.866, -26.434, -2.143],
    [52.405, -27.243, -2.14],
    [53.076, -27.083, -2.155],
    [53.162, -26.177, -2.165],
    [55.791, -26.427, -2.193],
    [55.647, -23.269, -2.193],
    [98.156, -21.812, -2.46],
    [102.585, -19.521, -2.522],
    [101.085, -19.06, -2.506],
    [100.185, -19.96, -2.495],
    [98.484, -18.259, -2.504],
    [96.185, -17.552, -2.485],
    [96.56, -16.335, -2.494],
    [95.868, -15.644, -2.498],
    [94.589, -16.002, -2.493],
    [93.952, -13.728, -2.501],
    [92.282, -12.058, -2.498],
    [93.222, -11.118, -2.51],
    [92.586, -8.85, -2.54],
    [91.437, -8.658, -2.524],
    [91.846, -6.204, -2.554],
    [91.175, -3.809, -2.58],
    [91.928, -3.598, -2.584],
    [92.466, -1.806, -2.619],
    [91.716, 0.171, -2.65],
    [92.989, 0.654, -2.65],
    [93.213, 1.997, -2.65],
    [93.588, 1.934, -2.65],
    [94.473, 4.883, -2.691],
    [93.522, 6.098, -2.699],
    [95.241, 7.444, -2.757],
    [95.868, 9.535, -2.811],
    [97.346, 9.091, -2.831],
    [99.508, 10.783, -2.868],
    [98.197, 11.2, -2.876],
    [64.625, 10.962, -2.458],
    [64.625, 10.247, -2.458],
    [56.774, 10.009, -2.302],
    [56.778, 9.703, -2.302],
    [56.747, 9.703, -2.302],
    [56.747, 9.672, -2.302],
    [54.613, 9.672, -2.269],
    [40.345, 9.462, -2.116],
    [40.345, 9.43, -2.116],
    [38.211, 9.43, -2.088],
    [37.18, 9.415, -2.068],
    [32.026, 9.259, -1.966],
    [32.026, 9.974, -1.966],
    [18.577, 9.266, -1.624],
    [16.108, 10.501, -1.575],
    [13.232, 11.306, -1.518],
    [0.495, 10.91, -1.342],
    [-4.404, 8.551, -1.277],
    [-19.93, 7.904, -1.048],
    [-19.912, 7.064, -1.053],
    [-21.525, 7.03, -1.049],
    [-22.932, 6.242, -1.032],
    // Continue the arcade around the southwest corner beyond the
    // return of the second bridge stair.
    [-23.352, 4.892, -1.024],
    [-45.186, 4.437, -0.743],
    [-52.88, 4.36, -0.68],
    [-54.42, 4.19, -0.67],
  ],
  [
    [98.393, -5.851, -2.574],
    [99.663, -10.388, -2.574],
    [101.885, -12.61, -2.574],
    [106.907, -14.155, -2.587],
    [108.977, -14.115, -2.604],
    [109.97, -13.075, -2.625],
    [111.617, -6.251, -2.65],
    [110.886, -1.281, -2.706],
    [103.609, -2.163, -2.634],
    [98.697, -4.026, -2.575],
  ],
];
const vanderpumpPodium = [
  [-63.692, 2.857],
  [-63.46, -0.163],
  [-62.769, -2.235],
  [-61.53, -3.969],
  [-60.576, -27.115],
  [-59.991, -27.115],
  [-58.473, -29.899],
  [-56.169, -31.742],
  [-53.653, -32.657],
  [-50.46, -32.391],
  [-50.218, -35.54],
  [-20.545, -34.092],
  [-20.303, -37.955],
  [-7.978, -37.472],
  [-7.978, -44.23],
  [34.425, -43.045],
  [33.943, -29.053],
  [55.888, -28.571],
  [55.647, -23.269],
  [98.156, -21.812],
  [105.019, -18.262],
  [109.97, -13.075],
  [111.617, -6.251],
  [110.434, 1.792],
  [106.666, 7.444],
  [103.398, 9.545],
  [98.197, 11.2],
  [64.625, 10.962],
  [64.625, 10.247],
  [32.026, 9.259],
  [32.026, 9.974],
  [18.577, 9.266],
  [16.108, 10.501],
  [10.163, 12.165],
  [5.179, 12.165],
  [2.128, 11.696],
  [-4.404, 8.551],
  [-21.485, 7.839],
  [-21.485, 7.341],
  [-36.167, 7.341],
  [-36.648, 9.747],
  [-48.254, 9.51],
  [-50.005, 10.511],
  [-52.565, 11.442],
  [-55.346, 11.442],
  [-57.197, 10.979],
  [-59.749, 9.819],
  [-62.531, 6.805],
];
const vanderpumpHotel = [
  [-63.692, 2.857],
  [-63.46, -0.163],
  [-62.769, -2.235],
  [-61.53, -3.969],
  [-60.576, -27.115],
  [-59.991, -27.115],
  [-58.473, -29.899],
  [-56.169, -31.742],
  [-53.653, -32.657],
  [-50.46, -32.391],
  [-50.218, -35.54],
  [-20.545, -34.092],
  [-20.303, -37.955],
  [-7.978, -37.472],
  [-7.978, -44.23],
  [34.425, -43.045],
  [33.943, -29.053],
  [41, -28.898],
  [41, 9.531],
  [32.026, 9.259],
  [32.026, 9.974],
  [18.577, 9.266],
  [16.108, 10.501],
  [10.163, 12.165],
  [5.179, 12.165],
  [2.128, 11.696],
  [-4.404, 8.551],
  [-21.485, 7.839],
  [-21.485, 7.341],
  [-36.167, 7.341],
  [-36.648, 9.747],
  [-48.254, 9.51],
  [-50.005, 10.511],
  [-52.565, 11.442],
  [-55.346, 11.442],
  [-57.197, 10.979],
  [-59.749, 9.819],
  [-62.531, 6.805],
];
const vanderpumpLocal = ([east, south], y) => [south, y, -east];
const vanderpumpSoffit = 5.65;
const vanderpumpDeck = 36.9;

function vanderpumpWall(out, a, b, lowA, lowB, top, slot, tint) {
  const points = [
    vanderpumpLocal(a, lowA),
    vanderpumpLocal(b, lowB),
    vanderpumpLocal(b, top),
    vanderpumpLocal(a, top),
  ];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(tint));
  return normal;
}

function vanderpumpCap(out, ring, y, tint, down = false) {
  const indices = earcut(ring.flatMap(([e, s]) => [e, s]));
  const normal = [0, down ? -1 : 1, 0];
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((j) => vanderpumpLocal(ring[j], y));
    if (normalFor(...points)[1] * normal[1] < 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      normal,
      points.map(([x, , z]) => [x, z]),
      color(tint),
    );
  }
}

function vanderpumpBays(out, a, b, normal, low, high, detail, rows) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (length < 3.4) return;
  const span = Math.min(0.1, 0.67 / length);
  const at = (t, y, offset) => {
    const [x, , z] = vanderpumpLocal([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], y);
    return [x + normal[0] * offset, y, z + normal[2] * offset];
  };
  const panel = (start, end, bottom, top, offset, slot, tint) => {
    const p = [
      at(start, bottom, offset),
      at(end, bottom, offset),
      at(end, top, offset),
      at(start, top, offset),
    ];
    quad(out, slot, p, normal, color(tint));
  };
  panel(span, 1 - span, low, high, 0.043, 'glass', rows === 1 ? '#687b78' : '#65706b');
  for (let row = 1; row < rows; row += detail ? 1 : 3) {
    const y = low + ((high - low) * row) / rows;
    panel(span, 1 - span, y, y + 0.47, 0.092, 'trim', '#9a8976');
  }
  if (detail) {
    const bays = Math.max(1, Math.round(length / 4.6));
    for (let bay = 1; bay < bays; bay++) {
      const t = span + ((1 - 2 * span) * bay) / bays;
      panel(t - 0.11 / length, t + 0.11 / length, low, high, 0.069, 'trim', '#8d7d6c');
    }
  }
}

function vanderpump(out, detail) {
  for (const plan of vanderpumpGround) {
    const ring = plan.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      if (detail) {
        // Glaze the two long recessed faces below the west and south
        // overhangs. Divide each into fixed panes and paired doors.
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (length > 18 && a[0] < -22 && b[0] < -22) {
          const n = vanderpumpWall(
            out,
            a,
            b,
            a[2] - 0.3,
            b[2] - 0.3,
            vanderpumpSoffit,
            'glass',
            '#41484a',
          );
          const bays = Math.round(length / 3.5);
          const panel = (u, v, lo, hi, off, tint, slot = 'trim') => {
            const point = (t, y) => {
              const [x, , z] = vanderpumpLocal(
                [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
                y,
              );
              return [x + off * n[0], y, z + off * n[2]];
            };
            quad(
              out,
              slot,
              [point(u, lo), point(v, lo), point(v, hi), point(u, hi)],
              n,
              color(tint),
            );
          };
          for (let k = 0; k < bays; k++) {
            const t = (k + 0.5) / bays;
            panel(t - 0.47 / bays, t + 0.47 / bays, -0.94, 3.53, 0.045, '#546365', 'glass');
            panel(t - 0.023 / bays, t + 0.023 / bays, -0.93, 3.56, 0.073, '#b9a282');
            panel(t - 0.5 / bays, t - 0.45 / bays, -0.91, 5.6, 0.082, '#a69175');
          }
          panel(0.005, 0.995, 3.48, 3.76, 0.103, '#c2ac88');
          panel(0.005, 0.995, 5.07, 5.53, 0.12, '#b7a384');
          continue;
        }
        vanderpumpWall(out, a, b, a[2], b[2], 0.75, 'foundation', '#8f8172');
        vanderpumpWall(out, a, b, 0.75, 0.75, vanderpumpSoffit, 'wall', '#837971');
      } else vanderpumpWall(out, a, b, a[2], b[2], vanderpumpSoffit, 'foundation', '#85796d');
    }
  }
  const podium = vanderpumpPodium.toReversed();
  for (const [i, a] of podium.entries()) {
    const b = podium[(i + 1) % podium.length];
    const westRestaurant = (a[0] + b[0]) / 2 < -22 && (a[1] + b[1]) / 2 > -13;
    const n = vanderpumpWall(
      out,
      a,
      b,
      vanderpumpSoffit,
      vanderpumpSoffit,
      15.65,
      'wall',
      westRestaurant ? '#938477' : '#a29889',
    );
    if (westRestaurant) vanderpumpBays(out, a, b, n, 6.3, 14.25, detail, 1);
    vanderpumpWall(out, a, b, 15.65, 15.65, 17, 'trim', '#aa9886');
  }
  vanderpumpCap(out, podium, 17, '#a49a8c');
  if (detail) vanderpumpCap(out, podium, vanderpumpSoffit, '#8d8175', true);

  const hotel = vanderpumpHotel.toReversed();
  for (const [i, a] of hotel.entries()) {
    const b = hotel[(i + 1) % hotel.length];
    const n = vanderpumpWall(out, a, b, 17, 17, 35.4, 'wall', '#80766d');
    vanderpumpBays(out, a, b, n, 17.8, 34.4, detail, 6);
    vanderpumpWall(out, a, b, 35.4, 35.4, vanderpumpDeck, 'trim', '#b5a289');
  }
  vanderpumpCap(out, hotel, vanderpumpDeck, '#988b78');
  block(out, -15, -7, 16.4, 25, vanderpumpDeck, 42.3, '#a39480', { slot: 'roof', chamfer: 1.7 });
  if (detail) {
    block(out, -14, 25, 17.5, 20, vanderpumpDeck, 37.09, '#c3b5a5', {
      slot: 'roof',
      chamfer: 1.38,
    });
    block(out, -14, 25, 12.9, 15, 37.09, 37.18, '#629696', { slot: 'glass', chamfer: 1.12 });
  }
}

// Retained W115766962 Flamingo hotel wing in metres east and south of the Flamingo anchor.
const flamingoFooting = [
  [-121.694, -20.633, -0.416],
  [-112.292, -21.574, -0.492],
  [-100.912, -20.862, -0.636],
  [-99.762, -16.724, -0.659],
  [-99.6714, -5.5716, -0.646],
  [-99.5807, 5.5808, -0.586],
  [-99.4901, 16.7331, -0.536],
  [-99.3995, 27.8855, -0.514],
  [-99.3089, 39.0379, -0.439],
  [-99.2183, 50.1903, -0.416],
  [-99.1276, 61.3426, -0.416],
  [-99.037, 72.495, -0.416],
  [-87.1988, 72.4348, -0.526],
  [-75.3605, 72.3745, -0.684],
  [-63.5223, 72.3143, -0.797],
  [-51.684, 72.254, -0.874],
  [-39.8458, 72.1938, -0.949],
  [-28.0075, 72.1335, -1.16],
  [-16.1693, 72.0733, -1.255],
  [-4.331, 72.013, -1.401],
  [7.5072, 71.9528, -1.484],
  [19.3455, 71.8925, -1.637],
  [31.1837, 71.8323, -1.722],
  [43.022, 71.772, -1.865],
  [42.787, 81.652, -1.865],
  [42.552, 91.532, -1.865],
  [30.5733, 91.5922, -1.713],
  [18.5947, 91.6523, -1.625],
  [6.616, 91.7125, -1.484],
  [-5.3627, 91.7727, -1.381],
  [-17.3413, 91.8328, -1.255],
  [-29.32, 91.893, -1.136],
  [-41.2987, 91.9532, -0.984],
  [-53.2773, 92.0133, -0.95],
  [-65.256, 92.0735, -0.807],
  [-77.2347, 92.1337, -0.721],
  [-89.2133, 92.1938, -0.585],
  [-101.192, 92.254, -0.478],
  [-101.192, 84.533, -0.416],
  [-111.323, 84.654, -0.322],
  [-121.454, 84.775, -0.154],
  [-121.4804, 73.2102, -0.176],
  [-121.5068, 61.6454, -0.187],
  [-121.5332, 50.0806, -0.187],
  [-121.5596, 38.5158, -0.187],
  [-121.586, 26.951, -0.227],
  [-121.162, 15.8295, -0.29],
  [-120.738, 4.708, -0.34],
  [-120.738, -4.096, -0.397],
  [-120.738, -12.9, -0.416],
  [-121.691, -19.186, -0.416],
];
const flamingoExterior = [
  [-121.694, -20.633],
  [-112.292, -21.574],
  [-100.912, -20.862],
  [-99.762, -16.724],
  [-99.037, 72.495],
  [43.022, 71.772],
  [42.552, 91.532],
  [-101.192, 92.254],
  [-101.192, 84.533],
  [-121.454, 84.775],
  [-121.586, 26.951],
  [-120.738, 4.708],
  [-120.738, -12.9],
  [-121.691, -19.186],
];

function flamingoLocal([eastMetres, southMetres], y) {
  return [southMetres, y, -eastMetres];
}

function flamingoWall(out, a, b, lowA, lowB, high, slot, tint) {
  const points = [
    flamingoLocal(a, lowA),
    flamingoLocal(b, lowB),
    flamingoLocal(b, high),
    flamingoLocal(a, high),
  ];
  const n = normalFor(...points);
  quad(out, slot, points, n, color(tint));
  return n;
}

function flamingoGlass(out, a, b, n, detail) {
  const width = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (width < 5.5) return;
  const bays = Math.max(1, Math.round(width / 4.15));
  const inset = Math.min(0.16, 1.22 / width);
  const lower = 12.2;
  const upper = 77.6;
  const point = (t, y, relief) => {
    const en = a[0] + (b[0] - a[0]) * t;
    const so = a[1] + (b[1] - a[1]) * t;
    return [so + n[0] * relief, y, -en + n[2] * relief];
  };
  function panel(start, end, low, high, relief, slot, tint) {
    quad(
      out,
      slot,
      [
        point(start, low, relief),
        point(end, low, relief),
        point(end, high, relief),
        point(start, high, relief),
      ],
      n,
      color(tint),
    );
  }

  panel(inset, 1 - inset, lower, upper, 0.029, 'glass', '#78838c');
  for (let floor = 1; floor < 24; floor += detail ? 1 : 4) {
    const y = lower + ((upper - lower) * floor) / 24;
    panel(inset, 1 - inset, y - 0.55, y + 0.55, 0.047, 'wall', '#eee2dc');
  }
  for (let bay = 1; bay < bays; bay += detail ? 1 : 2) {
    const center = inset + ((1 - 2 * inset) * bay) / bays;
    const half = (bay % 5 === 0 ? 0.48 : 0.33) / width;
    panel(center - half, center + half, lower, upper, 0.062, 'wall', '#dfcad0');
  }
}

function flamingo(out, detail) {
  const footing = flamingoFooting.toReversed();
  for (const [i, a] of footing.entries()) {
    const b = footing[(i + 1) % footing.length];
    flamingoWall(out, a, b, a[2], b[2], 3.65, 'foundation', '#aaa198');
  }
  const ring = flamingoExterior.toReversed();
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    flamingoWall(out, a, b, 3.65, 3.65, 10.8, 'wall', '#cbc0b6');
    const normal = flamingoWall(out, a, b, 10.8, 10.8, 79.25, 'wall', '#e6d4d2');
    flamingoGlass(out, a, b, normal, detail);
    flamingoWall(out, a, b, 79.25, 79.25, 82.9056, 'trim', '#b38398');
  }
  const roof = ring.map((p) => flamingoLocal(p, 82.9056));
  const triangles = earcut(roof.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((j) => roof[j]);
    if (normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      [0, 1, 0],
      points.map(([x, , z]) => [x, z]),
      color('#a39a99'),
    );
  }
}

// Independently mapped LINQ hotel footprint, in metres east and south of the site anchor.
const linqFootings = [
  [
    [-85.757, 10.618, -1.305],
    [-85.53, -1.652, -1.218],
    [-82.396, -1.652, -1.218],
    [-82.327, -4.619, -1.159],
    [-60.056, -4.459, -1.238],
    [-60.223, 1.436, -1.305],
    [-68.907, 1.195, -1.274],
    [-69.148, 10.848, -1.305],
  ],
  [
    [-83.819, -44.139, -0.848],
    [-83.367, -55.427, -0.841],
    [-68.434, -54.968, -0.924],
    [-68.434, -53.76, -0.924],
    [-22.33, -52.534, -1.298],
    [-22.33, -55.188, -1.283],
    [-4.518, -54.725, -1.461],
    [-4.518, -52.313, -1.477],
    [22.496, -51.59, -1.789],
    [22.496, -49.908, -1.789],
    [27.793, -49.667, -1.862],
    [27.4, -35.163, -1.878],
    [11.94, -31.655, -1.687],
    [-3.543, -32.09, -1.534],
    [-3.647, -28.126, -1.534],
    [-3.915, -28.059, -1.534],
    [-7.001, -27.359, -1.511],
    [-6.991, -27.314, -1.511],
    [-25.191, -22.908, -1.331],
    [-24.974, -31.83, -1.308],
    [-59.258, -32.57, -1.066],
    [-59.677, -17.804, -1.155],
    [-62.341, -17.989, -1.153],
    [-62.356, -17.774, -1.153],
    [-81.983, -17.774, -1.052],
    [-82.023, -17.788, -1.051],
    [-81.413, -44.139, -0.848],
  ],
  [
    [-26.903, 47.515, -1.077],
    [-25.549, -8.183, -1.382],
    [-5.99, -11.392, -1.433],
    [-5.978, -11.328, -1.432],
    [-4.08, -11.679, -1.439],
    [-4.286, -3.832, -1.36],
    [86.162, -1.662, -2.59],
    [84.736, 50.835, -2.299],
    [83.036, 50.592, -2.27],
    [83.036, 53.043, -2.223],
    [82.09, 53.768, -2.204],
    [83.036, 55.002, -2.223],
    [83.036, 55.463, -2.223],
    [67.897, 55.004, -1.924],
    [68.139, 50.409, -1.929],
    [65.956, 50.409, -1.885],
    [66.68, 17.616, -2.131],
    [-4.509, 15.91, -1.229],
    [-5.233, 48.239, -1.077],
    [-6.671, 48.239, -1.077],
    [-6.911, 53.294, -1.075],
    [-24.742, 52.831, -1.003],
    [-24.742, 47.515, -1.077],
  ],
  [
    [-25.391, -14.695, -1.379],
    [-25.352, -16.284, -1.377],
    [-3.822, -21.496, -1.534],
    [-3.908, -18.22, -1.534],
    [-3.964, -18.209, -1.534],
  ],
];
const linqShell = [
  [-85.757, 10.618],
  [-85.53, -1.652],
  [-82.396, -1.652],
  [-81.413, -44.139],
  [-83.819, -44.139],
  [-83.367, -55.427],
  [-68.434, -54.968],
  [-68.434, -53.76],
  [-22.33, -52.534],
  [-22.33, -55.188],
  [-4.518, -54.725],
  [-4.518, -52.313],
  [22.496, -51.59],
  [22.496, -49.908],
  [27.793, -49.667],
  [27.33, -32.562],
  [22.255, -32.562],
  [22.255, -31.366],
  [-3.543, -32.09],
  [-4.286, -3.832],
  [86.162, -1.662],
  [84.736, 50.835],
  [83.036, 50.592],
  [83.036, 55.463],
  [67.897, 55.004],
  [68.139, 50.409],
  [65.956, 50.409],
  [66.68, 17.616],
  [-4.509, 15.91],
  [-5.233, 48.239],
  [-6.671, 48.239],
  [-6.911, 53.294],
  [-24.742, 52.831],
  [-24.742, 47.515],
  [-26.903, 47.515],
  [-24.974, -31.83],
  [-59.258, -32.57],
  [-60.223, 1.436],
  [-68.907, 1.195],
  [-69.148, 10.848],
];
const linqLocal = ([east, south], y) => [south, y, -east];
const linqSoffit = 5.7;

function linqWall(out, a, b, lowA, lowB, top, slot, tint) {
  const points = [linqLocal(a, lowA), linqLocal(b, lowB), linqLocal(b, top), linqLocal(a, top)];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(tint));
  return normal;
}

function linqGrid(out, a, b, n, detail) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (length < 3.65) return;
  const at = (u, y, offset) => {
    const [x, , z] = linqLocal([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], y);
    return [x + offset * n[0], y, z + offset * n[2]];
  };
  const face = (u, v, low, high, offset, slot, tint) =>
    quad(
      out,
      slot,
      [at(u, low, offset), at(v, low, offset), at(v, high, offset), at(u, high, offset)],
      n,
      color(tint),
    );
  const paneRows = 14;
  const bays = Math.max(1, Math.round(length / 3.7));
  const border = Math.min(0.52 / length, 0.1);
  const low = 18.2,
    high = 58.3;
  const glass = ['#3c5469', '#526878', '#304962', '#586e82', '#476a84'];
  if (detail) {
    // Group the reflections into tall bays between pale piers.
    const step = (1 - 2 * border) / bays;
    for (let k = 0; k < bays; k++) {
      face(
        border + k * step,
        border + (k + 1) * step,
        low,
        high,
        0.027,
        'glass',
        glass[(k * 3 + bays) % glass.length],
      );
    }
  } else face(border, 1 - border, low, high, 0.027, 'glass', '#465f74');
  for (let i = 1; i < paneRows; i += detail ? 1 : 4) {
    const y = low + ((high - low) * i) / paneRows;
    face(
      border,
      1 - border,
      y - 0.18,
      y + 0.34,
      0.061,
      'trim',
      i % 4 === 0 ? '#b6c6ca' : '#c8cbca',
    );
  }
  for (let i = 1; i < bays; i += detail ? 1 : 3) {
    const t = border + ((1 - 2 * border) * i) / bays;
    const width = (i % 4 === 0 ? 0.3 : 0.104) / length;
    face(t - width, t + width, low, high, 0.092, 'wall', '#ced4d5');
  }
}

function linqCap(out, ring, y, tint, down = false) {
  const triangles = earcut(ring.flatMap(([e, s]) => [e, s]));
  const normal = [0, down ? -1 : 1, 0];
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((j) => linqLocal(ring[j], y));
    if (normal[1] * normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      normal,
      points.map(([x, , z]) => [x, z]),
      color(tint),
    );
  }
}

function linq(out, detail) {
  for (const plan of linqFootings) {
    const ring = plan.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      if (detail) {
        linqWall(out, a, b, a[2], b[2], 1.2, 'foundation', '#a19c96');
        linqWall(out, a, b, 1.2, 1.2, linqSoffit, 'wall', '#c0c3c0');
      } else linqWall(out, a, b, a[2], b[2], linqSoffit, 'foundation', '#b0b1ab');
    }
  }
  const shaft = linqShell.toReversed();
  for (const [i, a] of shaft.entries()) {
    const b = shaft[(i + 1) % shaft.length];
    linqWall(out, a, b, linqSoffit, linqSoffit, 17.0, 'wall', '#c7cac8');
    const n = linqWall(out, a, b, 17, 17, 58.8, 'wall', '#d5d7d5');
    linqGrid(out, a, b, n, detail);
    linqWall(out, a, b, 58.8, 58.8, 60.1, 'trim', '#55748a');
  }
  linqCap(out, shaft, 60.1, '#c0c2bd');
  if (detail) linqCap(out, shaft, linqSoffit, '#a5a7a3', true);
  block(out, -18, 13.8, 13.8, 10.0, 60.1, 62, '#b9c2c2', { slot: 'roof', chamfer: 0.9 });
}

function highRoller(out, detail) {
  // Tubular rim diameter 143 m; the 28 cabins on offset brackets reach the 167 m overall height.
  const hubY = 90;
  const radius = 71.5;
  const segments = detail ? 56 : 28;
  const rimAt = (angle, offset = 0, depth = 0) => [
    Math.sin(angle) * (radius + offset),
    hubY + Math.cos(angle) * (radius + offset),
    depth,
  ];
  const rimSides = detail ? 6 : 4;
  const ringSections = Array.from({ length: segments + 1 }, (_, i) => {
    const theta = (2 * Math.PI * i) / segments;
    return Array.from({ length: rimSides }, (_, j) => {
      const phi = (2 * Math.PI * j) / rimSides;
      const r = detail ? 1.07 : 1.6;
      return rimAt(theta, Math.cos(phi) * r, Math.sin(phi) * r);
    });
  });
  loft(out, 'trim', ringSections, color(wheelWhite), { cap: false });

  const painted = color(wheelWhite);
  const supports = [
    {
      name: 'northwest',
      x: -35.909,
      z: 9.503,
      width: 5.15,
      bottom: -1.069,
      top: 1.731,
      head: [-2.05, 89, 16.8],
    },
    {
      name: 'northeast',
      x: -35.909,
      z: -10.097,
      width: 5.15,
      bottom: -1.264,
      top: 1.534,
      head: [-2.05, 89, -16.8],
    },
    {
      name: 'southwest',
      x: 40.091,
      z: 3.203,
      width: 5.35,
      bottom: -0.733,
      top: 2.032,
      head: [2.05, 89, 16.8],
    },
    {
      name: 'southeast',
      x: 40.091,
      z: -12.197,
      width: 4.6,
      bottom: -0.883,
      top: 1.913,
      head: [2.05, 89, -16.8],
    },
    {
      name: 'east brace',
      x: 0,
      z: -49.447,
      width: 6.5,
      bottom: -1.416,
      top: 1.334,
      head: [0, 89, -17.6],
    },
    {
      name: 'west platform north foot',
      x: -16.409,
      z: 7.203,
      width: 1.8,
      bottom: -0.958,
      top: 0.692,
    },
    {
      name: 'east platform north foot',
      x: -16.409,
      z: -6.897,
      width: 1.8,
      bottom: -1.132,
      top: 0.536,
    },
    {
      name: 'west platform south foot',
      x: 16.591,
      z: 7.203,
      width: 1.8,
      bottom: -0.809,
      top: 0.852,
    },
    {
      name: 'east platform south foot',
      x: 16.591,
      z: -6.897,
      width: 1.8,
      bottom: -0.96,
      top: 0.704,
    },
  ];
  const decks = [
    { x: -3.409, z: -0.047, depth: 51, width: 9.3, bottom: 10.7, top: 12.1, slot: 'trim' },
    { x: -3.409, z: 7.353, depth: 51, width: 4, bottom: 6.6, top: 13.4, slot: 'glass' },
    { x: -3.409, z: -7.197, depth: 51, width: 4.5, bottom: 6.6, top: 13.4, slot: 'glass' },
    { x: 10.591, z: 10.093, depth: 5.6, width: 1.95, bottom: 10.7, top: 12.1, slot: 'trim' },
  ];
  tube(out, 'trim', [0, hubY, -19], [0, hubY, 19], 2.1, painted, detail ? 12 : 6);
  for (const { name, x, z, width, bottom, top, head } of supports) {
    block(out, x, z, width, width, bottom, top, '#b1ac9e', { slot: 'foundation' });
    if (head) {
      const brace = name === 'east brace';
      tube(out, 'trim', [x, top - 0.18, z], head, brace ? 1.75 : 1.92, painted, detail ? 10 : 5);
    } else block(out, x, z, width * 0.8, width * 0.8, top, 6.7, '#cbc6ba', { slot: 'stone' });
  }
  for (const { x, z, depth, width, bottom, top, slot } of decks) {
    const glaze = slot === 'glass';
    block(out, x, z, depth, width, bottom, top, glaze ? '#7f939b' : '#a4aba6', {
      slot,
      floors: glaze && detail ? 2 : 0,
      mullions: glaze && detail ? 13 : 0,
      trim: '#b4c0bd',
    });
    if (glaze) block(out, x, z, depth, width, top - 0.42, top, '#aaa99e', { slot: 'roof' });
  }
  for (const x of [-19, -3.4, 12.4]) {
    block(out, x, 0.2, 0.8, 17.8, 9.85, 10.72, '#b1b4aa', { slot: 'trim' });
  }

  const cable = color(nickel);
  for (let i = 0; i < 28; i++) {
    const theta = (2 * Math.PI * i) / 28;
    const [x, y] = rimAt(theta, 2.25);
    if (detail) {
      for (const side of [-1, 1]) {
        for (const twist of [-1, 1]) {
          const target = rimAt(theta + 0.048 * twist, 0, side * 0.25);
          tube(out, 'trim', [0, hubY, side * 17], target, 0.13, cable, 3);
        }
      }
      sphere(out, 'glass', [x, y, 1.5], [3.1, 3.28, 3.1], color(glazing), 8, 4);
      beam(out, 'trim', rimAt(theta), [x, y, 0.4], 0.6, 0.6, painted);
    } else {
      if (i % 2 === 0) {
        const hub = [0, hubY, i % 4 === 0 ? 13 : -13];
        beam(out, 'trim', hub, rimAt(theta), 0.75, 0.75, cable);
      }
      sphere(out, 'glass', [x, y, 1.5], [3.1, 3.28, 3.1], color(glazing), 4, 2);
    }
  }
}

// Independently mapped Harrah’s Carnaval hotel footprint, in metres east and south of the site anchor.
const harrahsFootings = [
  [
    [109.656, 1.232, 1.599],
    [109.7148, -6.2965, 1.573],
    [109.7735, -13.825, 1.573],
    [109.8323, -21.3535, 1.573],
    [109.891, -28.882, 1.499],
    [113.3287, -28.8218, 1.464],
    [116.7665, -28.7615, 1.379],
    [120.2043, -28.7012, 1.294],
    [123.642, -28.641, 1.225],
    [123.642, -30.577, 1.217],
    [126.262, -30.577, 1.15],
    [126.503, -33.23, 1.169],
    [129.189, -33.23, 1.11],
    [129.189, -35.884, 1.132],
    [131.842, -35.884, 1.103],
    [131.842, -38.537, 1.109],
    [134.463, -38.537, 1.077],
    [134.704, -41.19, 1.051],
    [137.39, -41.19, 1.038],
    [137.39, -43.843, 1.052],
    [140.043, -43.843, 0.996],
    [140.043, -46.46, 0.989],
    [142.696, -46.219, 0.939],
    [142.696, -49.149, 0.938],
    [145.316, -49.149, 0.884],
    [145.557, -51.802, 0.878],
    [147.969, -51.802, 0.826],
    [148.211, -54.455, 0.808],
    [150.897, -54.455, 0.761],
    [150.897, -57.108, 0.752],
    [153.55, -57.108, 0.723],
    [153.55, -60.211, 0.708],
    [156.444, -59.97, 0.616],
    [156.444, -62.656, 0.664],
    [159.37, -62.656, 0.581],
    [161.129, -64.635, 0.579],
    [163.042, -62.482, 0.437],
    [164.988, -64.428, 0.397],
    [166.918, -62.498, 0.291],
    [168.812, -64.392, 0.295],
    [170.485, -62.241, 0.183],
    [171.887, -63.487, 0.185],
    [171.862, -62.064, 0.139],
    [171.887, -62.064, 0.138],
    [171.84, -57.264, 0.205],
    [171.793, -52.464, 0.437],
    [171.746, -47.664, 0.652],
    [171.699, -42.864, 0.79],
    [170.474, -44.362, 0.799],
    [166.055, -44.362, 0.793],
    [166.055, -41.5, 0.814],
    [163.161, -41.742, 0.829],
    [163.161, -39.055, 0.854],
    [160.508, -39.055, 0.881],
    [160.508, -36.402, 0.911],
    [157.855, -36.402, 0.904],
    [157.855, -33.749, 0.939],
    [155.202, -33.749, 0.956],
    [155.202, -31.096, 0.986],
    [152.307, -31.096, 1.001],
    [152.307, -28.202, 1.011],
    [149.654, -28.202, 1.02],
    [149.654, -25.585, 1.008],
    [147.001, -25.826, 1.012],
    [147.001, -22.932, 1.004],
    [144.381, -23.17, 1.001],
    [144.14, -20.276, 0.999],
    [141.454, -20.52, 1.006],
    [141.454, -17.589, 0.991],
    [138.801, -17.589, 0.997],
    [138.801, -14.936, 0.985],
    [136.164, -14.936, 1.027],
    [136.0952, -13.3592, 1.026],
    [136.0265, -11.7825, 1.034],
    [135.9578, -10.2058, 1.042],
    [135.889, -8.629, 1.05],
    [138.559, -8.629, 1.005],
    [138.559, -5.976, 1.018],
    [141.213, -5.976, 1.016],
    [141.213, -3.323, 1.03],
    [143.866, -3.323, 1.014],
    [143.866, -0.428, 1.01],
    [146.519, -0.428, 1.011],
    [146.519, 2.225, 1.002],
    [149.377, 2.225, 0.968],
    [149.136, 4.878, 0.928],
    [152.066, 4.878, 0.922],
    [152.066, 7.531, 0.859],
    [154.478, 7.531, 0.823],
    [154.478, 10.184, 0.743],
    [157.372, 10.184, 0.652],
    [157.372, 13.284, 0.537],
    [159.784, 13.525, 0.597],
    [159.784, 15.701, 0.531],
    [162.646, 15.94, 0.596],
    [162.404, 18.599, 0.271],
    [166.027, 18.841, 0.437],
    [165.802, 21.768, 0.045],
    [167.586, 23.552, 0.075],
    [164.404, 26.734, -0.879],
    [161.222, 29.916, -2.197],
    [158.04, 33.098, -3.818],
    [154.858, 36.28, -3.628],
    [152.845, 34.267, -2.624],
    [149.45, 34.267, -1.434],
    [149.45, 31.373, -1.138],
    [146.796, 31.373, -0.261],
    [146.796, 28.752, -0.043],
    [144.143, 28.511, 0.674],
    [144.143, 26.099, 0.72],
    [141.49, 25.858, 1.233],
    [141.49, 23.172, 1.196],
    [138.837, 23.172, 1.248],
    [138.837, 20.519, 1.21],
    [136.217, 20.519, 1.233],
    [136.458, 17.625, 1.167],
    [133.531, 17.625, 1.228],
    [133.531, 15.246, 1.213],
    [130.878, 15.005, 1.272],
    [130.878, 12.351, 1.241],
    [128.261, 12.114, 1.262],
    [128.506, 9.665, 1.216],
    [125.608, 9.665, 1.282],
    [125.846, 7.045, 1.255],
    [122.918, 6.801, 1.348],
    [122.918, 4.118, 1.307],
    [120.301, 4.118, 1.363],
    [120.542, 1.474, 1.321],
    [117.8205, 1.4135, 1.414],
    [115.099, 1.353, 1.507],
    [112.3775, 1.2925, 1.552],
  ],
  [
    [178.112, -44.172, 0.756],
    [178.1565, -48.7022, 0.623],
    [178.201, -53.2325, 0.474],
    [178.2455, -57.7627, 0.325],
    [178.29, -62.293, 0.278],
    [180.183, -64.187, 0.373],
    [181.706, -62.664, 0.397],
    [186.315, -62.433, 0.527],
    [186.315, -57.7998, 0.529],
    [186.315, -53.1665, 0.585],
    [186.315, -48.5332, 0.642],
    [186.315, -43.9, 0.689],
    [181.938, -44.13, 0.719],
    [180.183, -41.937, 0.723],
    [178.254, -44.349, 0.753],
  ],
];
const harrahsShell = [
  [109.656, 1.232],
  [109.891, -28.882],
  [123.642, -28.641],
  [123.642, -30.577],
  [126.262, -30.577],
  [126.503, -33.23],
  [129.189, -33.23],
  [129.189, -35.884],
  [131.842, -35.884],
  [131.842, -38.537],
  [134.463, -38.537],
  [134.704, -41.19],
  [137.39, -41.19],
  [137.39, -43.843],
  [140.043, -43.843],
  [140.043, -46.46],
  [142.696, -46.219],
  [142.696, -49.149],
  [145.316, -49.149],
  [145.557, -51.802],
  [147.969, -51.802],
  [148.211, -54.455],
  [150.897, -54.455],
  [150.897, -57.108],
  [153.55, -57.108],
  [153.55, -60.211],
  [156.444, -59.97],
  [156.444, -62.656],
  [159.37, -62.656],
  [161.129, -64.635],
  [163.042, -62.482],
  [164.988, -64.428],
  [166.918, -62.498],
  [168.812, -64.392],
  [170.485, -62.241],
  [172.691, -64.202],
  [174.377, -62.516],
  [176.307, -64.204],
  [178.254, -62.257],
  [180.183, -64.187],
  [181.706, -62.664],
  [186.315, -62.433],
  [186.315, -43.9],
  [181.938, -44.13],
  [180.183, -41.937],
  [178.254, -44.349],
  [176.339, -41.955],
  [174.395, -44.628],
  [172.447, -41.95],
  [170.474, -44.362],
  [166.055, -44.362],
  [166.055, -41.5],
  [163.161, -41.742],
  [163.161, -39.055],
  [160.508, -39.055],
  [160.508, -36.402],
  [157.855, -36.402],
  [157.855, -33.749],
  [155.202, -33.749],
  [155.202, -31.096],
  [152.307, -31.096],
  [152.307, -28.202],
  [149.654, -28.202],
  [149.654, -25.585],
  [147.001, -25.826],
  [147.001, -22.932],
  [144.381, -23.17],
  [144.14, -20.276],
  [141.454, -20.52],
  [141.454, -17.589],
  [138.801, -17.589],
  [138.801, -14.936],
  [136.164, -14.936],
  [135.889, -8.629],
  [138.559, -8.629],
  [138.559, -5.976],
  [141.213, -5.976],
  [141.213, -3.323],
  [143.866, -3.323],
  [143.866, -0.428],
  [146.519, -0.428],
  [146.519, 2.225],
  [149.377, 2.225],
  [149.136, 4.878],
  [152.066, 4.878],
  [152.066, 7.531],
  [154.478, 7.531],
  [154.478, 10.184],
  [157.372, 10.184],
  [157.372, 13.284],
  [159.784, 13.525],
  [159.784, 15.701],
  [162.646, 15.94],
  [162.404, 18.599],
  [166.027, 18.841],
  [165.802, 21.768],
  [167.586, 23.552],
  [154.858, 36.28],
  [152.845, 34.267],
  [149.45, 34.267],
  [149.45, 31.373],
  [146.796, 31.373],
  [146.796, 28.752],
  [144.143, 28.511],
  [144.143, 26.099],
  [141.49, 25.858],
  [141.49, 23.172],
  [138.837, 23.172],
  [138.837, 20.519],
  [136.217, 20.519],
  [136.458, 17.625],
  [133.531, 17.625],
  [133.531, 15.246],
  [130.878, 15.005],
  [130.878, 12.351],
  [128.261, 12.114],
  [128.506, 9.665],
  [125.608, 9.665],
  [125.846, 7.045],
  [122.918, 6.801],
  [122.918, 4.118],
  [120.301, 4.118],
  [120.542, 1.474],
];
const harrahsDatumShift = 2.12;
const harrahsLocal = ([east, south], y) => [south, y + harrahsDatumShift, -east];
const harrahsSoffit = 5.55;

function harrahsWall(out, a, b, lowA, lowB, top, slot, tint) {
  const points = [
    harrahsLocal(a, lowA),
    harrahsLocal(b, lowB),
    harrahsLocal(b, top),
    harrahsLocal(a, top),
  ];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(tint));
  return normal;
}

function harrahsGrid(out, a, b, n, detail) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (length < 1.8) return;
  const at = (u, y, offset) => {
    const [x, , z] = harrahsLocal([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], y);
    return [x + offset * n[0], y, z + offset * n[2]];
  };
  const face = (u, v, low, high, offset, slot, tint) =>
    quad(
      out,
      slot,
      [at(u, low, offset), at(v, low, offset), at(v, high, offset), at(u, high, offset)],
      n,
      color(tint),
    );
  const paneRows = length < 3.65 ? 8 : 24;
  const bays = Math.max(1, Math.round(length / 4.5));
  const border = Math.min(0.52 / length, 0.1);
  const low = 18.6,
    high = 101.4;
  face(border, 1 - border, low, high, 0.027, 'glass', '#777c79');
  for (let i = 1; i < paneRows; i += detail ? 1 : 4) {
    const y = low + ((high - low) * i) / paneRows;
    face(
      border,
      1 - border,
      y - 0.22,
      y + 0.61,
      0.061,
      'trim',
      i % 4 === 0 ? '#d3c5b6' : '#dbd0c3',
    );
  }
  for (let i = 1; i < bays; i += detail ? 1 : 3) {
    const t = border + ((1 - 2 * border) * i) / bays;
    const width = (i % 4 === 0 ? 0.34 : 0.19) / length;
    face(t - width, t + width, low, high, 0.092, 'wall', '#e1d6c6');
  }
}

function harrahsCap(out, ring, y, tint, down = false) {
  const triangles = earcut(ring.flatMap(([e, s]) => [e, s]));
  const normal = [0, down ? -1 : 1, 0];
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((j) => harrahsLocal(ring[j], y));
    if (normal[1] * normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      normal,
      points.map(([x, , z]) => [x, z]),
      color(tint),
    );
  }
}

function harrahs(out, detail) {
  for (const plan of harrahsFootings) {
    const ring = plan.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      if (detail) {
        harrahsWall(
          out,
          a,
          b,
          a[2] - harrahsDatumShift,
          b[2] - harrahsDatumShift,
          1.2,
          'foundation',
          '#a2998c',
        );
        harrahsWall(out, a, b, 1.2, 1.2, harrahsSoffit, 'wall', '#d0c4b3');
      } else
        harrahsWall(
          out,
          a,
          b,
          a[2] - harrahsDatumShift,
          b[2] - harrahsDatumShift,
          harrahsSoffit,
          'foundation',
          '#b7ac9b',
        );
    }
  }
  const shaft = harrahsShell.toReversed();
  for (const [i, a] of shaft.entries()) {
    const b = shaft[(i + 1) % shaft.length];
    if (detail) {
      harrahsWall(out, a, b, harrahsSoffit, harrahsSoffit, 18.0, 'wall', '#d2c6b7');
      const n = harrahsWall(out, a, b, 18, 18, 102.6, 'wall', '#ddd0be');
      harrahsGrid(out, a, b, n, true);
      harrahsWall(out, a, b, 102.6, 102.6, 104, 'trim', '#a89489');
    } else {
      const n = harrahsWall(out, a, b, harrahsSoffit, harrahsSoffit, 104, 'wall', '#ddcfbd');
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 9.5) harrahsGrid(out, a, b, n, false);
    }
  }
  harrahsCap(out, shaft, 104, '#bbb1a2');
  if (detail) harrahsCap(out, shaft, harrahsSoffit, '#a9a092', true);
  block(out, -13, -122, 15.0, 12.1, 104 + harrahsDatumShift, 106 + harrahsDatumShift, '#c1b4a7', {
    slot: 'roof',
    chamfer: 0.9,
  });
}

export const centerModels = [
  {
    id: 'paris_las_vegas',
    title: 'Paris Las Vegas',
    anchor: [-115.17211, 36.11243],
    heading: west,
    identity: [
      'Open half-scale Eiffel lattice',
      'Four broad arched and cross-braced legs',
      'Narrow upper viewing deck and spire',
    ],
    references: [
      {
        url: 'https://newsroom.caesars.com/Property-Fact-Sheets/Paris-Las-Vegas/',
        license: 'Caesars Entertainment press material, reference only',
        facts:
          'The half-scale Eiffel replica, two-thirds-scale triumphal arch, mansard-roof Bordeaux block and former Jubilee tower incorporated as Versailles.',
      },
      {
        url: 'https://www.skyscrapercenter.com/complex/579',
        license: 'CTBUH database, reference only',
        facts: 'Eiffel replica approximately 165 m, Bordeaux 112 m, estimated Versailles 100 m.',
      },
      {
        url: 'https://mapcarta.com/28405842',
        license: 'Mixed map sources; building reference point only',
        facts:
          'The point fixes the replica tower center. Relative hotel and podium geometry is approximated from appearance and property layout.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Category:Arc_de_Triomphe,_Paris_Las_Vegas',
        license: 'Wikimedia Commons metadata CC0; associated image licenses vary',
        facts:
          'The separate arch sits southeast of the Eiffel replica at the Paris Drive entrance.',
      },
      {
        url: 'https://www.openstreetmap.org/way/27831699',
        license: 'OpenStreetMap contributors, ODbL-1.0',
        facts: 'Retained named Eiffel Tower footprint with four leg pockets.',
      },
      {
        url: 'https://www.tutorperini.com/projects/hospitality-gaming/paris-las-vegas/',
        license: 'Tutor Perini project record, reference only',
        facts:
          'Three tower legs pass inside the casino and the fourth sits outside along the Strip.',
      },
      {
        url: 'https://newsroom.caesars.com/files/doc_downloads/2025/04/Paris-Las-Vegas-Fact-Sheet_April-2025-FINAL.pdf',
        license: 'Caesars Entertainment press material, reference only',
        facts: 'The operator gives the steel replica height as 541 feet, including the spire.',
      },
    ],
    streetCamera: { position: [34, 5, 103], lookAt: [-5, 53, 2], fov: 53 },
    mappedFootprint: 'Retained W27831699 Eiffel Tower replica only, with four individual supports.',
    terrainElevation: 643.33,
    terrainBasis: 'Standard World Explorer grade from original effective zoom-14 relief.',
    limitations:
      'Approximate exterior lattice and decks. Paris casino, Bordeaux and Versailles towers, and the freestanding arch remain in the base map.',
    build: paris,
  },
  {
    id: 'horseshoe_las_vegas',
    title: 'Horseshoe Las Vegas',
    anchor: [-115.16891, 36.11348],
    heading: west,
    identity: [
      'T-plan Resort Tower with pale concrete frames',
      'Dark paired guestroom facade grids',
      'Beige cornice above regular guestroom grids',
    ],
    references: [
      {
        url: 'https://www.caesars.com/horseshoe-las-vegas',
        license: 'Caesars Entertainment, reference only',
        facts:
          'Current Horseshoe resort identity and exterior. Its former Jubilee tower is now modeled with Paris.',
      },
      {
        url: 'https://vegasretold.com/casinos/horseshoe-las-vegas',
        license: 'Vegas Retold, reference only; underlying OSM ODbL-1.0',
        facts:
          'Representative building center from OSM way 116867081; Resort Tower retained after the Versailles transfer.',
      },
      {
        url: 'https://www.sfgate.com/travel/article/deadliest-fire-las-vegas-history-21169149.php',
        license: 'Hearst photo, reference only',
        facts: 'Daytime photograph of beige concrete fins and tower glazing.',
      },
      {
        url: 'https://www.openstreetmap.org/way/27897922',
        license: 'OpenStreetMap contributors, ODbL-1.0',
        facts:
          'Retained T-plan hotel building part. Independently mapped casino and Versailles tower remain native.',
      },
      {
        url: 'https://www.skyscrapercenter.com/building/horseshoe-las-vegas/14164',
        license: 'CTBUH building record, reference only',
        facts: 'Architectural height 82 m, 26 floors, original tower opened in 1973.',
      },
      {
        url: 'https://www.westernenergyboard.org/wp-content/uploads/2025-NTSF-Conference-Program-5.5-x-8.5-in.pdf-6.pdf',
        license: 'Operator property map, reference only',
        facts:
          'Property map lists the original Resort Tower separately from the Versailles Tower and marks arrivals.',
      },
    ],
    streetCamera: { position: [28, 8, 180], lookAt: [-28, 35, 0], fov: 52 },
    mappedFootprint:
      'Retained T-plan Resort Tower W27897922 with the separate casino and Versailles Tower preserved.',
    terrainElevation: 640.01,
    terrainBasis:
      'Standard World Explorer grade from original effective zoom-14 Mapzen elevations.',
    limitations:
      'Medium-fi exterior of the original Resort Tower. Glazing, concrete joints and roof details are approximate.',
    build: horseshoe,
  },
  {
    id: 'the_vanderpump_hotel_las_vegas',
    title: 'The Vanderpump Hotel',
    anchor: [-115.171921, 36.11496],
    heading: west,
    identity: [
      'Low hotel at the Flamingo and Strip corner',
      'Banded guest-room balconies behind a broad cornice',
      'Glazed restaurant volume below the set-back rooftop terrace',
    ],
    references: [
      {
        url: 'https://www.caesars.com/las-vegas/hotels',
        license: 'Caesars Entertainment exterior photograph, reference only',
        facts:
          'Exterior corner, stacked dark balcony levels, warm cornices and projecting glazed restaurant band.',
      },
      {
        url: 'https://www.businessinsider.com/lisa-vanderpump-hotel-las-vegas-review-2026-7',
        license: 'Business Insider photographs, reference only',
        facts:
          'Modern glass arrival and dark cladding after the June 2026 change from The Cromwell.',
      },
      {
        url: 'https://www.latlong.net/place/the-cromwell-las-vegas-nv-usa-33744.html',
        license: 'LatLong.net, reference only',
        facts: 'Former Cromwell building reference point.',
      },
      {
        url: 'https://www.openstreetmap.org/way/61239326',
        facts:
          'Named hotel envelope retained from the Cromwell site. The 17 m map extrusion corresponds to the podium scale.',
        license: 'OpenStreetMap contributors, ODbL 1.0',
      },
      {
        url: 'https://s202.q4cdn.com/508919455/files/doc_downloads/2026/10/The-Vanderpump-Hotel-Fact-Sheet.pdf',
        facts:
          'Current operator fact sheet gives the reopened property identity and 11-story rooftop pool.',
        license: 'Caesars Entertainment, fact reference only',
      },
    ],
    mappedFootprint:
      'Retained W61239326 hotel. The ground shell reserves the adjacent sidewalks, separately mapped pedestrian approaches, and the lower eastern service routes.',
    terrainElevation: 642.39,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-14 elevation.',
    limitations:
      'Room windows, restaurant glazing, the upper guestroom outline and terrace amenities are medium-fi approximations. The eastern service passage remains open beneath the podium.',
    build: vanderpump,
  },
  {
    id: 'flamingo_las_vegas',
    title: 'Flamingo Las Vegas',
    anchor: [-115.170792, 36.116441],
    heading: west,
    identity: [
      'L-shaped guest-room wing beside the hotel garden',
      'Pink parapets and warm neutral wings',
      'Closely spaced window grids and vertical pink framing',
    ],
    references: [
      {
        url: 'https://special.library.unlv.edu/skyline/survey',
        license: 'UNLV Special Collections, reference only',
        facts:
          'Flamingo hotel group reference location; property archives document its phased guest tower construction.',
      },
      {
        url: 'https://skyscraperpage.com/b2572/las-vegas/flamingo-las-vegas-hotel-and-casino',
        license: 'SkyscraperPage database, reference only',
        facts: '28 floors and original elevation drawing roof height of 272 ft.',
      },
      {
        url: 'https://www.caesars.com/las-vegas/explore/travel/midweek-las-vegas-best-values-trip-planning',
        license: 'Caesars Entertainment exterior imagery, reference only',
        facts:
          'Color treatment and curved Strip frontage. Lettered and ornamental branded signage omitted.',
      },
      {
        url: 'https://www.openstreetmap.org/way/115766962',
        license: 'OpenStreetMap contributors, ODbL-1.0',
        facts: 'Retained L-shaped guestroom wing mapped at 83 m.',
      },
      {
        url: 'https://newsroom.caesars.com/Property-Fact-Sheets/Flamingo-Las-Vegas/default.aspx',
        license: 'Caesars Entertainment, reference only',
        facts:
          'Separate guestrooms, wildlife habitat and pool areas retained as independent site features.',
      },
      {
        url: 'https://wsogr.com/wp-content/uploads/Flamingo_Hotel_Map.pdf',
        license: 'Property map, reference only',
        facts:
          'Hotel floor map distinguishes the Strip, LINQ entrance, garden, casino and monorail approaches.',
      },
    ],
    streetCamera: { position: [142, 10, 220], lookAt: [37, 34, 61], fov: 49 },
    mappedFootprint:
      'Retained W115766962 L-shaped guestroom wing only, with independent casino edges recessed.',
    terrainElevation: 641.3,
    terrainBasis: 'Standard World Explorer grade from original effective zoom-14 terrain.',
    limitations:
      'Medium-fi L-shaped hotel wing only. Glazing and roof treatment are approximate. The other hotel wings, casino, wildlife habitat and gardens use the base map.',
    build: flamingo,
  },
  {
    id: 'the_linq_las_vegas',
    title: 'The LINQ Hotel + Experience',
    anchor: [-115.1706, 36.11835],
    heading: west,
    identity: [
      'Staggered cream guest wings with blue roof trim',
      'Continuous pearl and charcoal window grid',
      'Low blue parapets across the staggered roof line',
    ],
    references: [
      {
        url: 'https://mapcarta.com/W115773426',
        license: 'OpenStreetMap ODbL-1.0 through Mapcarta',
        facts: 'Representative hotel building point, distinct from the casino entrance and wheel.',
      },
      {
        url: 'https://www.wyndhamhotels.com/content/dam/property-assets/en-us/tq/usnv/las-vegas/51492/meetings/51492_linq_sales_kit.pdf',
        license: 'Wyndham property materials, reference only',
        facts:
          'Multiple hotel wings enclosing podium/pool space, with the older streetside main entrance west of the Vero wing.',
      },
      {
        url: 'https://www.caesars.com/las-vegas/hotels/deals',
        license: 'Caesars Entertainment exterior imagery, reference only',
        facts: 'Blue-illuminated glazed entry and upper trim at the current LINQ frontage.',
      },
      {
        url: 'https://www.openstreetmap.org/way/115773426',
        facts: 'Independent hotel shell with a 20-level listing and retained 62 m extrusion.',
        license: 'OpenStreetMap contributors, ODbL 1.0',
      },
      {
        url: 'https://www.openstreetmap.org/way/115771295',
        facts: 'Separate 17 m casino and entry envelope remains native.',
        license: 'OpenStreetMap contributors, ODbL 1.0',
      },
      {
        url: 'https://www.elkus-manfredi.com/project/linq-hotel-casino/',
        facts: 'Architect documents renovation materials and floor-to-ceiling guestroom windows.',
        license: 'Elkus Manfredi, factual and visual reference only',
      },
    ],
    mappedFootprint:
      'Retained W115773426 hotel wings only. The separate W115771295 casino, the LINQ Promenade, and neighboring High Roller remain native.',
    terrainElevation: 640.74,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-14 elevation at the hotel.',
    limitations:
      'The panel grid, individual rooftop enclosures and service-passage soffit are medium-fi approximations. The separate casino, promenade storefronts and ride remain native.',
    build: linq,
  },
  {
    id: 'high_roller_las_vegas',
    title: 'High Roller',
    anchor: [-115.16816497, 36.11760124],
    heading: west,
    identity: [
      'Single circular tubular rim',
      'Spherical glazed cabins around the rim',
      'Open tension-spoke field and bifurcated supports',
    ],
    references: [
      {
        url: 'https://www.trccompanies.com/projects/las-vegas-high-roller/',
        license: 'TRC Companies project material, reference only',
        facts:
          '470-foot rim diameter, single central hub, four support legs, loading platform and distinct brace leg.',
      },
      {
        url: 'https://www.caesars.com/linq/things-to-do/high-roller',
        license: 'Caesars Entertainment, reference only',
        facts: '550-foot aggregate height and 28 enclosed observation cabins.',
      },
      {
        url: 'https://mapcarta.com/W402543930',
        license: 'OpenStreetMap ODbL-1.0 through Mapcarta',
        facts: 'Observation-wheel site reference; wheel-plane facing is a visual approximation.',
      },
      {
        url: 'https://www.openstreetmap.org/way/402543930',
        license: 'OpenStreetMap contributors, ODbL 1.0',
        facts: 'Named observation wheel used as the anchor.',
      },
      {
        url: 'https://www.openstreetmap.org/way/402543933',
        license: 'OpenStreetMap contributors, ODbL 1.0',
        facts: 'Mapped boarding and observation deck boundaries.',
      },
      {
        url: 'https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2014-issue-2.pdf#page=7',
        license: 'Arup project material, reference only',
        facts:
          'Original engineer describes inward-canted north-south A-frames and the separate east brace across the road.',
      },
    ],
    streetCamera: { position: [64, 8, 160], lookAt: [0, 74, 0], fov: 50 },
    mappedFootprint:
      'Wheel center W402543930 and boarding platform W402543933. The support pads leave the monorail, neighboring buildings, and mapped approach routes in place.',
    terrainElevation: 637.8,
    terrainBasis:
      'Standard World Explorer surface grading over retained original effective zoom-14 elevation.',
    limitations:
      'Medium-fi exterior. The support and platform dimensions approximate the above-grade structure within its mapped surroundings.',
    build: layered(highRoller),
  },
  {
    id: 'harrahs_las_vegas',
    title: "Harrah's Las Vegas",
    anchor: [-115.17177, 36.11931],
    heading: west,
    identity: [
      'White concrete Carnaval hotel tower',
      'Pale wall grid and horizontal guestroom bands',
      'Irregular mapped eastern tower above the casino',
    ],
    references: [
      {
        url: 'https://newsroom.caesars.com/Property-Fact-Sheets/Harrahs-Las-Vegas/',
        license: 'Caesars Entertainment exterior imagery, reference only',
        facts: 'Valley and Mountain guest towers and purple-lit exterior trim.',
      },
      {
        url: 'https://special.library.unlv.edu/skyline/survey',
        license: 'UNLV Special Collections, reference only',
        facts: 'Holiday/Harrah’s property reference location and architectural history.',
      },
      {
        url: 'https://www.openstreetmap.org/way/111367828',
        facts:
          'Named and independently retained eastern hotel tower. The retained map lists a 109 m extrusion.',
        license: 'OpenStreetMap contributors, ODbL 1.0',
      },
      {
        url: 'https://www.skyscrapercenter.com/building/harrahs-las-vegas-carnaval-tower/32406',
        facts:
          'CVU gives the named Carnaval Tower an architectural top of 106 m and 35 floors with white concrete cladding.',
        license: 'CVU, factual and visual reference only',
      },
      {
        url: 'https://www.caesars.com/content/dam/las/Property/Maps/harrahs-las-vegas-map.pdf',
        facts:
          'Operator map distinguishes casino, tower entries, monorail walkway, parking garage and arrival. Other masses retain their independent representations.',
        license: 'Caesars Entertainment, factual reference only',
      },
    ],
    mappedFootprint:
      'W111367828 hotel tower only. Separately mapped W128622185 casino, other hotel buildings, garage, and monorail facilities remain native.',
    terrainElevation: 637.98,
    terrainBasis:
      'Standard World Explorer grade with rendered service-ramp cuts from retained original effective zoom-14 elevation.',
    limitations:
      'The facade grid, crown and raised service recess approximate the verified tower envelope. The casino and other towers retain native geometry.',
    build: harrahs,
  },
];
