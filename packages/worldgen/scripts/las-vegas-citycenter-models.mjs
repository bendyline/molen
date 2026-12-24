/** CityCenter and Harmon Avenue landmarks. Original schematic geometry, meters, +Y up. */
import earcut from 'earcut';
import { loft, normalFor } from './authored-structure-mesh.mjs';
import { block, color, curvedSlab, pavilion, ringTower } from './las-vegas-geometry.mjs';
import { outward } from './outward-faces.mjs';
import { quad } from './structure-mesh.mjs';

const blue = '#698897';
const paleBlue = '#89a3ad';
const darkBlue = '#4c687b';
const silver = '#aebcc2';
const ivory = '#e6dfcd';
const east = Math.PI / 2;
const west = -east;
const copyrighted = 'Copyrighted project material; factual and visual reference only';
const wiki = 'CC BY-SA 4.0 article text; linked photographs have individual licenses';
const towersUrl = 'https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Las_Vegas';
const mapSource = 'https://build.protomaps.com/20261031.pmtiles';
const terrainSource = 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md';
const terrainBasis =
  'Bilinear reading of the unmodified standard viewer z14 Terrarium field retained in the Bellagio terrain-grid.json; endpoint grades and urban surface returns are approximate.';

const ref = (url, facts, license = copyrighted) => ({ url, facts, license });
const towerList = (facts) => ref(towersUrl, facts, wiki);

/** Extrude a folded plan as a continuous curtain wall with graded balcony bands. */
function ribbon(out, sections, bottom, top, palette, bands = 0) {
  const tint = color(palette[0]);
  const edgeTint = color(palette[1]);
  for (let i = 0; i < sections.length - 1; i++) {
    const [a, d] = sections[i];
    const [b, c] = sections[i + 1];
    const point = ([x, z], y) => [x, y, z];
    const topPoints = [a, b, c, d].map((p) => point(p, top));
    const basePoints = [a, b, c, d].map((p) => point(p, bottom));
    quad(out, 'roof', topPoints, [0, 1, 0], edgeTint);
    quad(out, 'foundation', basePoints, [0, -1, 0], edgeTint);

    function cladding(p, q, interior, count) {
      const dx = q[0] - p[0];
      const dz = q[1] - p[1];
      const length = Math.hypot(dx, dz);
      const sign = Math.sign(dz * (p[0] - interior[0]) - dx * (p[1] - interior[1]));
      const normal = [(sign * dz) / length, 0, (-sign * dx) / length];
      const surface = (lo, hi, inset) =>
        [point(p, lo), point(q, lo), point(q, hi), point(p, hi)].map(([x, y, z]) => [
          x + inset * normal[0],
          y,
          z + inset * normal[2],
        ]);
      quad(out, 'glass', surface(bottom, top, 0), normal, tint);
      for (let floor = 1; floor < count; floor++) {
        const y = bottom + ((top - bottom) * floor) / count;
        const width = count > 10 ? 0.65 : 1.15;
        quad(out, 'trim', surface(y - width / 2, y + width / 2, 0.16), normal, edgeTint);
      }
    }

    cladding(a, b, d, bands);
    cladding(c, d, a, bands);
    if (i === 0) cladding(d, a, b, 0);
    if (i === sections.length - 2) cladding(b, c, a, 0);
  }
}

const vdaraFootprint = [
  [-62, -14],
  [-63, -15],
  [-63, -30],
  [47, -30],
  [47, -23],
  [49, -16],
  [51, -8],
  [57, 3],
  [61, 10],
  [67, 17],
  [72, 22],
  [72, 37],
  [64, 31],
  [65, 42],
  [48, 32],
  [43, 30],
  [46, 25],
  [41, 21],
  [30, 15],
  [22, 12],
  [16, 9],
  [9, 8],
  [2, 7],
  [-11, 6],
  [-16, 6],
  [-17, -3],
  [-27, -3],
  [-38, 0],
  [-49, 5],
  [-54, -6],
  [-57, -4],
];
const cosmoFootprint = [
  [51, 11],
  [50, 76],
  [50, 129],
  [49, 166],
  [-62, 165],
  [-58, 107],
  [-56, 0],
  [-53, -162],
  [-12, -162],
  [12, -163],
  [20, -161],
  [60, -161],
  [60, -89],
  [53, -89],
];

// Retained site rings in metres east and south of the scene anchor.
const ariaBase = [
  [-245.26, 32.536, 1.783],
  [-233.345, 43.585, 1.553],
  [-218.389, 52.269, 1.387],
  [-201.262, 59.506, 1.42],
  [-187.03, 64.089, 1.468],
  [-168.938, 68.672, 1.787],
  [-145.78, 70.843, 1.713],
  [-144.333, 69.637, 1.68],
  [-136.613, 55.164, 1.525],
  [-140.955, 55.405, 1.573],
  [-157.6, 54.922, 1.649],
  [-187.03, 49.374, 1.344],
  [-202.71, 44.067, 1.267],
  [-218.631, 35.624, 1.344],
  [-235.516, 24.045, 1.496],
  [-231.898, 25.975, 1.425],
  [-231.543, 25.606, 1.418],
  [-230.682, 26.065, 1.401],
  [-224.897, 20.048, 1.344],
  [-215.012, 23.563, 1.246],
  [-214.192, 23.554, 1.232],
  [-213.88, 23.665, 1.228],
  [-103.95, 22.464, 1.021],
  [-68.667, 21.504, 0.685],
  [-60.747, 1.823, 0.292],
  [-54.266, 3.983, 0.206],
  [-50.666, 4.463, 0.144],
  [-39.625, 4.943, -0.141],
  [-35.304, 4.703, -0.231],
  [-37.465, -7.058, -0.421],
  [-30.264, -7.538, -0.65],
  [-21.143, -10.898, -0.98],
  [-12.742, -15.459, -1.283],
  [-6.742, -20.019, -1.483],
  [3.819, -32.26, -1.556],
  [7.179, -37.541, -1.575],
  [10.06, -42.821, -1.6],
  [10.78, -46.902, -1.556],
  [17.98, -48.342, -1.632],
  [31.422, -96.106, -1.479],
  [38.382, -102.827, -1.479],
  [42.703, -110.987, -1.486],
  [57.104, -118.188, -1.58],
  [57.344, -114.348, -1.626],
  [71.265, -117.228, -1.669],
  [81.826, -119.148, -1.708],
  [87.106, -119.628, -1.708],
  [94.787, -119.868, -1.708],
  [99.588, -119.628, -1.71],
  [117.109, -115.788, -1.784],
  [129.35, -111.707, -1.784],
  [129.83, -105.467, -1.784],
  [136.551, -104.747, -1.784],
  [138.711, -86.265, -1.784],
  [138.711, -59.419, -1.633],
  [128.496, -59.419, -1.708],
  [128.467, -58.903, -1.708],
  [127.91, -58.903, -1.708],
  [125.997, 4.227, -1.013],
  [119.329, 3.782, -1.022],
  [116.86, 4.029, -1.017],
  [116.675, 4.023, -1.017],
  [116.456, 4.069, -1.016],
  [112.092, 4.506, -1.007],
  [105.579, 5.953, -0.979],
  [102.671, 6.96, -0.959],
  [101.719, 7.159, -0.955],
  [101.034, 7.526, -0.948],
  [99.307, 8.124, -0.945],
  [99.133, 8.211, -0.945],
  [98.867, 8.303, -0.945],
  [94.067, 10.703, -0.945],
  [90.227, 12.864, -0.918],
  [88.289, 14.354, -0.889],
  [88.211, 14.396, -0.888],
  [88.123, 14.482, -0.886],
  [83.986, 17.664, -0.859],
  [78.226, 23.425, -0.786],
  [74.625, 28.225, -0.691],
  [70.785, 34.946, -0.564],
  [68.865, 39.746, -0.54],
  [67.185, 45.026, -0.435],
  [65.985, 52.227, -0.335],
  [65.505, 57.028, -0.274],
  [65.745, 62.788, -0.182],
  [66.465, 68.549, -0.123],
  [68.385, 75.989, -0.046],
  [70.545, 81.03, -0.029],
  [75.345, 89.43, 0.089],
  [79.186, 94.471, 0.161],
  [83.986, 99.271, 0.256],
  [86.866, 101.671, 0.303],
  [86.993, 101.751, 0.305],
  [87.246, 101.962, 0.309],
  [93.759, 106.063, 0.352],
  [96.895, 107.751, 0.352],
  [103.649, 110.405, 0.358],
  [109.197, 111.852, 0.352],
  [116.434, 112.817, 0.295],
  [123.093, 113.032, 0.299],
  [85.906, 159.277, 0.886],
  [55.904, 158.076, 0.96],
  [8.62, 159.277, 1.06],
  [8.623, 159.856, 1.072],
  [8.612, 160.839, 1.091],
  [6.29, 160.228, 1.079],
  [4.636, 166.514, 1.127],
  [8.658, 167.573, 1.148],
  [9.083, 230.69, 1.801],
  [8.139, 237.763, 1.874],
  [5.019, 243.044, 1.878],
  [-0.741, 247.124, 1.954],
  [-6.502, 249.284, 1.954],
  [-50.186, 248.804, 2.143],
  [-54.986, 246.404, 2.121],
  [-59.066, 231.523, 2.03],
  [-62.667, 230.803, 2.019],
  [-62.663, 231.817, 2.03],
  [-63.039, 231.742, 2.03],
  [-62.802, 297.53, 2.564],
  [-236.922, 298.009, 3.868],
  [-237.639, 193.576, 3.751],
  [-227.556, 191.216, 3.596],
  [-227.54, 190.755, 3.588],
  [-226.361, 190.479, 3.574],
  [-225.881, 176.558, 3.442],
  [-237.642, 177.278, 3.671],
];
const ariaTowers = [
  {
    height: 100,
    ring: [
      [51.983, -43.157],
      [56.781, -63.308],
      [57.741, -73.148],
      [65.181, -76.029],
      [76.462, -79.869],
      [85.823, -82.029],
      [95.424, -83.949],
      [105.505, -85.39],
      [129.507, -86.83],
      [125.921, -77.029],
      [122.947, -77.029],
      [122.931, -76.989],
      [122.786, -76.989],
      [121.602, -74.145],
      [118.605, -74.376],
      [118.592, -74.339],
      [118.466, -74.349],
      [114.866, -64.028],
      [106.705, -64.028],
      [98.544, -62.828],
      [89.904, -60.907],
      [71.422, -54.427],
      [63.501, -50.586],
      [57.021, -46.746],
      [56.928, -46.68],
      [56.851, -46.634],
    ],
  },
  {
    height: 65,
    ring: [
      [-15.143, -1.802],
      [-8.662, -14.763],
      [-2.661, -23.163],
      [5.979, -33.244],
      [13.18, -41.165],
      [22.541, -50.286],
      [33.582, -59.167],
      [32.862, -55.806],
      [27.581, -39.965],
      [22.303, -27.969],
      [13.43, -12.621],
      [18.22, -1.562],
      [18.255, -1.525],
      [23.553, -9.713],
      [36.702, -7.322],
      [29.741, 2.279],
      [22.301, 11.4],
      [12.94, 21.961],
      [1.419, 32.761],
      [-7.702, 39.482],
      [-6.262, 33.722],
      [-3.149, 23.664],
      [4.505, 7.401],
      [4.539, 7.319],
      [-0.501, -6.602],
      [-0.535, -6.519],
      [-0.561, -6.591],
      [-3.194, -0.129],
    ],
  },
  {
    height: 163,
    ring: [
      [13.566, -12.854],
      [22.447, -28.215],
      [27.727, -40.216],
      [33.008, -56.058],
      [35.888, -71.179],
      [36.848, -84.86],
      [36.848, -99.742],
      [46.929, -105.022],
      [46.903, -105.222],
      [46.961, -105.253],
      [46.027, -112.492],
      [56.53, -117.743],
      [57.97, -99.982],
      [58.45, -87.741],
      [57.97, -76.94],
      [56.53, -63.258],
      [53.17, -48.857],
      [49.569, -35.656],
      [44.289, -22.695],
      [36.848, -7.573],
      [23.647, -9.974],
      [18.367, -1.813],
    ],
  },
  {
    height: 65,
    ring: [
      [-132.959, 61.85],
      [-124.816, 48.678],
      [-119.245, 49.374],
      [-119.037, 49.369],
      [-114.237, 40.728],
      [-103.196, 40.728],
      [-85.434, 39.528],
      [-73.673, 37.848],
      [-60.712, 34.967],
      [-47.991, 30.647],
      [-24.229, 20.566],
      [-28.069, 34.247],
      [-30.469, 47.208],
      [-30.95, 50.809],
      [-52.311, 58.489],
      [-61.912, 61.37],
      [-73.913, 64.25],
      [-91.675, 65.69],
      [-105.836, 65.69],
      [-115.437, 64.73],
    ],
  },
  {
    height: 183,
    ring: [
      [-31.105, 60.496],
      [-30.625, 50.895],
      [-27.744, 34.333],
      [-24.864, 23.533],
      [-20.544, 11.051],
      [-15.263, -1.43],
      [-3.262, 0.25],
      [-0.622, -6.23],
      [4.39, 7.614],
      [0.886, 14.155],
      [-3.215, 23.804],
      [-6.35, 33.936],
      [-8.28, 43.102],
      [-8.303, 43.214],
      [-9.503, 56.175],
      [-9.743, 70.337],
      [-9.263, 81.618],
      [-7.343, 93.379],
      [-7.331, 93.425],
      [-7.315, 93.519],
      [-1.526, 115.953],
      [3.414, 126.069],
      [-3.502, 133.462],
      [-3.359, 133.701],
      [-3.456, 133.804],
      [0.721, 140.765],
      [-8.303, 150.264],
      [-19.104, 127.702],
      [-24.144, 114.981],
      [-27.984, 100.339],
      [-30.385, 87.618],
      [-31.105, 74.417],
    ],
  },
];
const ariaLocal = ([e, s], y) => [-s, y, e];

function ariaCap(out, plan, y, slot, tint) {
  const local = plan.map((p) => ariaLocal(p, y));
  const indices = earcut(plan.flatMap(([x, z]) => [x, z]));
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices.slice(i, i + 3).map((j) => local[j]);
    if (normalFor(...triangle)[1] < 0) triangle.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      triangle,
      [0, 1, 0],
      triangle.map(([x, , z]) => [x, z]),
      color(tint),
    );
  }
}
function ariaFace(out, a, b, low, high, tint, slot) {
  const p = [
    ariaLocal(a, low[0]),
    ariaLocal(b, low[1]),
    ariaLocal(b, high[1]),
    ariaLocal(a, high[0]),
  ];
  const normal = normalFor(...p);
  quad(out, slot, p, normal, color(tint));
  return normal;
}
function ariaFloors(out, a, b, normal, bottom, height, tint) {
  const width = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (width < 5.6) return;
  const at = (t, y, offset) => {
    const [x, , z] = ariaLocal(
      a.map((v, i) => v + (b[i] - v) * t),
      y,
    );
    return [x + normal[0] * offset, y, z + normal[2] * offset];
  };
  const bands = Math.max(4, Math.round((height - bottom) / 8.1));
  for (let i = 1; i < bands; i++) {
    const y = bottom + ((height - bottom) * i) / bands;
    quad(
      out,
      'trim',
      [at(0, y, 0.055), at(1, y, 0.055), at(1, y + 0.42, 0.055), at(0, y + 0.42, 0.055)],
      normal,
      color(tint),
    );
  }
  const bays = Math.round(width / 6.3);
  for (let i = 1; i < bays; i++) {
    const t = i / bays,
      w = 0.05 / width;
    quad(
      out,
      'trim',
      [
        at(t - w, bottom, 0.064),
        at(t + w, bottom, 0.064),
        at(t + w, height, 0.064),
        at(t - w, height, 0.064),
      ],
      normal,
      color('#738c99'),
    );
  }
}
function aria(out, detail) {
  const roofY = 19.8;
  const shell = ariaBase.toReversed();
  for (const [i, a] of shell.entries()) {
    const b = shell[(i + 1) % shell.length];
    const low = [a[2], b[2]];
    const { 0: e0, 1: s0 } = a;
    const { 0: e1, 1: s1 } = b;
    const doorE = 109.12;
    if ((e0 - doorE) * (e1 - doorE) < 0 && s0 > 4 && s0 < 7 && s1 > 4 && s1 < 7) {
      // N13207409699 and surveyed apron define a generic exterior entry, without an interior.
      const t = (doorE - e0) / (e1 - e0);
      const width = Math.hypot(e1 - e0, s1 - s0);
      const normal = [(e0 - e1) / width, 0, (s0 - s1) / width];
      const at = (u, y, d) => [
        -s0 - (s1 - s0) * u + normal[0] * d,
        y,
        e0 + (e1 - e0) * u + normal[2] * d,
      ];
      const face = (points, slot, tint, upward = false) => {
        const n = normalFor(...points);
        if (upward ? n[1] < 0 : n[0] * normal[0] + n[2] * normal[2] < 0) points.reverse();
        quad(out, slot, points, normalFor(...points), color(tint));
      };
      const panel = (u, v, bottom, top, offset, slot, tint) =>
        face(
          [at(u, bottom, offset), at(v, bottom, offset), at(v, top, offset), at(u, top, offset)],
          slot,
          tint,
        );
      const left = t - 2.05 / width;
      const right = t + 2.05 / width;
      panel(left - 0.025, right + 0.025, 0.55, 4.58, 0.1, 'trim', '#b2babb');
      panel(left, right, 0.59, 4.42, 0.23, 'glass', '#304a55');
      if (detail) panel(t - 0.014, t + 0.014, 0.59, 4.42, 0.34, 'trim', '#a8b3b5');
      face(
        [at(left, 0.55, 0.23), at(right, 0.55, 0.23), at(right, 0.34, 0.92), at(left, 0.34, 0.92)],
        'foundation',
        '#a2a6a2',
        true,
      );
    }
    if (!detail) {
      ariaFace(out, a, b, low, [roofY, roofY], '#acb2ae', 'stone');
      continue;
    }
    const e = (a[0] + b[0]) / 2,
      s = (a[1] + b[1]) / 2;
    const neutral = e < -95 || s > 159;
    const face = ariaFace(out, a, b, low, [6.1, 6.1], '#a9aea8', 'stone');
    const entry = e > -80 && s > -128 && s < 160 && (face[2] > 0.58 || face[0] > 0.6);
    ariaFace(
      out,
      a,
      b,
      [6.1, 6.1],
      [17.4, 17.4],
      entry ? '#456473' : neutral ? '#b5bbb7' : '#8da2a8',
      entry ? 'glass' : 'wall',
    );
    ariaFace(out, a, b, [17.4, 17.4], [roofY, roofY], '#c8cbc7', 'trim');
  }
  ariaCap(out, shell, roofY, 'roof', '#b5b5aa');

  // ODbL W1436983791 is the distinct roadway canopy at the mapped main door.
  const canopyOutline = [
    [-6.167, 136.217],
    [-4.564, 132.413],
    [-4.219, 126.513],
    [-4.119, 116.674],
    [-5.688, 109.236],
    [-7.269, 101.799],
    [-14.371, 88.308],
    [-25.069, 77.363],
    [-26.895, 75.996],
    [-28.253, 74.98],
    [-30.168, 77.777],
    [-39.418, 72.56],
    [-53.233, 69.368],
    [-67.582, 70.303],
    [-80.974, 75.483],
    [-92.284, 83.901],
    [-100.544, 95.449],
    [-105.375, 108.958],
    [-106.032, 123.158],
    [-105.164, 126.684],
    [-102.492, 126.216],
    [-91.616, 124.301],
    [-92.25, 121.504],
    [-91.738, 111.431],
    [-88.276, 101.808],
    [-82.276, 93.668],
    [-74.161, 87.517],
    [-64.621, 83.928],
    [-54.446, 83.389],
    [-44.661, 85.799],
    [-38.283, 89.657],
    [-39.763, 91.843],
    [-47.912, 103.858],
    [-50.717, 107.995],
    [-49.849, 108.589],
    [-47.444, 111.026],
    [-45.752, 114.138],
    [-45.162, 117.762],
    [-45.418, 121.387],
    [-45.886, 122.475],
    [-40.142, 124.454],
    [-27.095, 128.977],
    [-15.195, 133.087],
  ];
  const wing = detail ? canopyOutline : canopyOutline.filter((_, i) => i % 2 === 0);
  const canopyHeight = (x, z) => 8.65 + 1.65 * (1 - Math.abs(x + 51) / 57) + 0.014 * (z - 72);
  const deck = wing.map(([x, z]) => [x, canopyHeight(x, z), z]);
  const soffit = deck.map(([x, y, z]) => [x, y - 0.43, z]);
  const roofTriangles = earcut(wing.flat());
  for (const [surface, up, kind, tone] of [
    [deck, 1, 'roof', '#a9b7b8'],
    [soffit, -1, 'trim', '#707d81'],
  ]) {
    for (let i = 0; i < roofTriangles.length; i += 3) {
      const triangle = roofTriangles.slice(i, i + 3).map((point) => surface[point]);
      if (normalFor(...triangle)[1] * up < 0) triangle.reverse();
      out.addTriangle(
        kind,
        'palette:#ffffff',
        triangle,
        normalFor(...triangle),
        triangle.map(([x, , z]) => [x, z]),
        color(tone),
      );
    }
  }
  const winding = wing.reduce((sum, p, i) => {
    const q = wing[(i + 1) % wing.length];
    return sum + p[0] * q[1] - p[1] * q[0];
  }, 0);
  for (let i = 0; i < wing.length; i++) {
    const j = (i + 1) % wing.length;
    const frame = [soffit[i], soffit[j], deck[j], deck[i]];
    if (winding > 0) frame.reverse();
    quad(out, 'trim', frame, normalFor(...frame), color('#b7c0bd'));
  }
  for (const [x, z] of [
    [-98, 119],
    [-33, 121],
    [-7, 133],
  ])
    block(out, x, z, 0.65, 0.65, -2.1, canopyHeight(x, z) - 0.43, '#b0b5ad', { slot: 'trim' });

  for (const { height, ring } of ariaTowers) {
    const plan = ring.toReversed();
    const topDetail = height > 160 ? height - 7.4 : detail ? height - 3.15 : height;
    const tint = height > 160 ? '#617f8f' : height > 75 ? '#7796a5' : '#8ba4ac';
    for (const [i, a] of plan.entries()) {
      const b = plan[(i + 1) % plan.length];
      const n = ariaFace(out, a, b, [roofY, roofY], [topDetail, topDetail], tint, 'glass');
      if (detail) ariaFloors(out, a, b, n, roofY, topDetail, '#b0bac0');
      if (topDetail < height) {
        ariaFace(
          out,
          a,
          b,
          [topDetail, topDetail],
          [height, height],
          height > 160 ? '#a4babf' : '#718994',
          'trim',
        );
      }
    }
    ariaCap(out, plan, height, 'roof', '#a8afa9');
  }
}

// Retained Vdara shell, inset slightly from the map ring. The west/north
// podium and the curved porte cochere share the registered tower frame.
const vdaraPodium = [
  [-62.6, -14.8],
  [-62.6, -29.3],
  [46.55, -29.77],
  [47, -23.1],
  [48.45, -15.7],
  [50.86, -7.6],
  [56.45, 3.3],
  [60.58, 9.9],
  [66.42, 17.4],
  [71.1, 22.5],
  [71.1, 36],
  [63.86, 30.45],
  [64.12, 41.45],
  [48.6, 31.7],
  [43.9, 30.2],
  [46.5, 25.24],
  [41.15, 20.82],
  [30, 14.5],
  [22.28, 11.15],
  [15.77, 8.99],
  [9.15, 7.3],
  [2.15, 6.09],
  [-10.93, 5.38],
  [-16, 5.81],
  [-16.32, -3.8],
  [-27.16, -3.12],
  [-38.11, -0.2],
  [-48.83, 4.26],
  [-53.94, -6.1],
  [-57.03, -4.66],
  [-61.27, -14.79],
];

function vdaraPodiumSlab(out, plan, bottom, top) {
  const lower = plan.map(([x, z]) => [x, bottom, z]).reverse();
  const upper = lower.map(([x, , z]) => [x, top, z]);
  loft(out, 'stone', [lower, upper], color('#aeb8b9'), { cap: false });
  const triangles = earcut(lower.flatMap(([x, , z]) => [x, z]));
  for (const [ring, slot, ny, tint] of [
    [lower, 'foundation', -1, color('#a0a4a2')],
    [upper, 'roof', 1, color('#a8ada8')],
  ]) {
    for (let i = 0; i < triangles.length; i += 3) {
      const points = triangles.slice(i, i + 3).map((index) => ring[index]);
      if (normalFor(...points)[1] * ny < 0) points.reverse();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        points,
        [0, ny, 0],
        points.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }
}

function vdara(out, detail) {
  // At the north edge, leave a recessed glazed entrance centered on the
  // mapped covered link at x≈43. The bridge itself remains native map geometry.
  const lower = [
    ...vdaraPodium.slice(0, 2),
    [39.4, -29.74],
    [39.4, -25.1],
    [46.0, -25.1],
    [46.0, -29.77],
    ...vdaraPodium.slice(2, 13),
    [61.6, 39.87],
    [63.46, 36.92],
    [52.46, 30.0],
    [50.6, 32.96],
    ...vdaraPodium.slice(13),
  ];
  vdaraPodiumSlab(out, lower, -2, 6.0);
  // The indoor bridge arrives one level above the ground apron.
  const bridge = [...lower.slice(0, 6), ...vdaraPodium.slice(2)];
  vdaraPodiumSlab(out, bridge, 6.0, 13.4);
  vdaraPodiumSlab(out, vdaraPodium, 13.4, 14);
  block(out, 42.7, -25.2, 6.35, 0.17, 7.98, 12.68, darkBlue, { slot: 'glass' });
  block(out, 42.7, -27.3, 6.49, 4.32, 5.95, 8.22, '#a5acad', { slot: 'foundation' });
  if (detail) {
    for (const x of [39.6, 41.4, 42.7, 44, 45.8])
      block(out, x, -25.35, 0.13, 0.13, 8.2, 12.75, silver, { slot: 'trim' });
    block(out, 42.7, -25.37, 6.32, 0.14, 11.35, 11.6, silver, { slot: 'trim' });
  }
  block(out, 42.7, -25.19, 6.35, 0.16, -0.55, 5.3, darkBlue, { slot: 'glass' });
  block(out, 42.7, -27.25, 6.55, 4.32, 5.45, 6.04, silver, { slot: 'trim' });
  block(out, 42.7, -27.25, 6.5, 4.3, -0.4, -0.02, '#9a9c93', { slot: 'foundation' });
  if (detail) {
    for (const x of [39.58, 42.7, 45.82])
      block(out, x, -25.31, 0.13, 0.13, -0.52, 5.35, silver, { slot: 'trim' });
  }
  const wings = [
    {
      top: 174,
      tone: '#7a96a1',
      edges: [
        [
          [-54, -6],
          [-49, 5],
        ],
        [
          [-34, -12],
          [-34, -1],
        ],
        [
          [-15, -15],
          [-15, -3],
        ],
        [
          [5, -15],
          [5, -2],
        ],
        [
          [25, -12],
          [25, 2],
        ],
        [
          [40, -6],
          [40, 9],
        ],
        [
          [53, 0],
          [45, 12],
        ],
      ],
    },
    {
      top: 165,
      tone: '#839ea7',
      edges: [
        [
          [-62, -14],
          [-57, -4],
        ],
        [
          [-46, -21],
          [-42, -10],
        ],
        [
          [-27, -25],
          [-24, -14],
        ],
        [
          [-9, -27],
          [-5, -15],
        ],
        [
          [9, -26],
          [12, -14],
        ],
        [
          [30, -22],
          [26, -11],
        ],
      ],
    },
    {
      top: 140,
      tone: '#618595',
      edges: [
        [
          [-17, -3],
          [-16, 6],
        ],
        [
          [-3, -3],
          [2, 7],
        ],
        [
          [13, -1],
          [16, 9],
        ],
        [
          [27, 3],
          [30, 15],
        ],
        [
          [40, 9],
          [41, 21],
        ],
        [
          [52, 17],
          [46, 25],
        ],
      ],
    },
  ];
  for (const { top, tone, edges } of wings) {
    ribbon(out, edges, 13.8, top, [tone, '#adbdc0'], detail ? 28 : 6);
  }
  // Carry the southern glazing down to the forecourt. The higher canopy
  // spans the elevated drop-off, cantilevered clear of the approach.
  const slant = { slot: 'glass', angle: -0.56 };
  block(out, 57.88, 33.59, 12.8, 0.18, -1.55, 5.44, '#536871', slant);
  block(out, 55.64, 37.1, 13.4, 3.3, 11.43, 12.13, '#d6dbd8', {
    slot: 'trim',
    angle: -0.56,
  });
  block(out, 56.27, 36.72, 12.8, 0.22, 5.9, 11.5, '#526d78', slant);
  if (detail) {
    for (const u of [-5.4, -3, -1.3, 0, 1.3, 3, 5.4]) {
      const x = u * Math.cos(0.56);
      const z = u * Math.sin(0.56);
      block(out, 57.78 + x, 33.75 + z, 0.16, 0.16, -1.55, 5.52, silver, { slot: 'trim' });
      block(out, 56.15 + x, 36.89 + z, 0.16, 0.16, 5.92, 11.49, silver, { slot: 'trim' });
    }
    for (let k = 16; k <= 21; k++) {
      const [x, z] = vdaraPodium[k],
        [u, v] = vdaraPodium[k + 1];
      const a = Math.atan2(z - v, x - u);
      const w = Math.hypot(x - u, z - v);
      const panel = (t, width, lo, hi, d, slot, tint) => {
        block(
          out,
          x * (1 - t) + u * t - d * Math.sin(a),
          z * (1 - t) + v * t + d * Math.cos(a),
          width,
          0.09,
          lo,
          hi,
          tint,
          { slot, angle: -a },
        );
      };
      panel(0.5, w - 0.12, -1.58, 11.9, 0.07, 'glass', '#526871');
      panel(0.5, w - 0.15, 5.44, 6.34, 0.15, 'trim', '#abb7ba');
      panel(0.5, w - 0.15, 11.87, 12.34, 0.16, 'trim', '#d4dada');
      const count = Math.ceil(w / 2.7);
      for (let j = 1; j < count; j++) panel(j / count, 0.14, -1.56, 11.89, 0.18, 'trim', '#94a3a4');
    }
  }
}

// Projected viewer footprints in meters east and south of the registered center.
const veerFootprints = [
  [
    [17.167, 13.178],
    [18.615, -24.936],
    [44.909, -15.769],
    [47.08, 24.757],
  ],
  [
    [-40.728, 14.384],
    [-40.004, -26.142],
    [-10.333, -14.804],
    [-10.333, 25.722],
  ],
];
// Four solid ground volumes flank the mapped four-meter pedestrian passages.
// The higher curtain walls still follow the complete leaning tower outlines.
const veerGroundPlans = [
  [
    [
      [17.463, 12.901],
      [18.61, -17.305],
      [45.138, -6.334],
      [46.777, 24.248],
    ],
    [
      [18.788, -21.993],
      [18.881, -24.451],
      [44.649, -15.468],
      [44.878, -11.204],
    ],
  ],
  [
    [
      [-40.256, 4.883],
      [-39.711, -25.623],
      [-10.633, -14.512],
      [-10.633, 15.553],
    ],
    [
      [-40.42, 14.093],
      [-40.339, 9.53],
      [-10.633, 20.23],
      [-10.633, 25.204],
    ],
  ],
];
const veerLocal = ([east, south]) => [-south, east];

function veerCurtainWall(out, a, b, lean, height, detail) {
  const normal = normalFor([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0] + lean, height, b[1]]);
  const point = (u, y, lift) => [
    a[0] + (b[0] - a[0]) * u + (lean * y) / height + normal[0] * lift,
    y,
    a[1] + (b[1] - a[1]) * u + normal[2] * lift,
  ];
  const face = (slot, x0, x1, y0, y1, depth, tint) =>
    quad(
      out,
      slot,
      [point(x0, y0, depth), point(x1, y0, depth), point(x1, y1, depth), point(x0, y1, depth)],
      normal,
      tint,
    );

  const rows = detail ? 16 : 4;
  const bays = detail ? 7 : 4;
  const gap = 0.004;
  const tints = [color('#bfaa72'), color('#a4926b')];
  for (let row = 0; row < rows; row++) {
    const bottom = 8 + ((height - 11) * row) / rows;
    const top = 8 + ((height - 11) * (row + 1)) / rows - (detail ? 0.45 : 0.8);
    for (let bay = 0; bay < bays; bay++) {
      if ((bay * 5 + row * 7) % 11 > 4) continue;
      face(
        'glass',
        bay / bays + gap,
        (bay + 1) / bays - gap,
        bottom,
        top,
        0.05,
        tints[(bay + row) % 3 ? 0 : 1],
      );
    }
  }
  const trim = color('#b1b3ad');
  for (const column of [0.11, 0.89])
    face('trim', column - 0.011, column + 0.011, 6.2, height - 2, 0.09, trim);
}

function veer(out, detail) {
  const height = 144;
  const foundation = color('#aab2af');
  const glazing = color('#849399');
  const roof = color('#b4b4a5');
  for (const [index, footprint] of veerFootprints.entries()) {
    const points = footprint.map(veerLocal).reverse();
    const center = [0, 1].map(
      (axis) => points.reduce((sum, p) => sum + p[axis], 0) / points.length,
    );
    const plan = points.map(([x, z]) => [
      center[0] + (x - center[0]) * 0.98,
      center[1] + (z - center[1]) * 0.98,
    ]);
    const lean = index === 0 ? -12.6 : 12.6;
    const ring = (y) =>
      plan.map(([x, z]) => [x + (lean * Math.max(0, Math.min(y, height))) / height, y, z]);
    for (const groundPlan of veerGroundPlans[index]) {
      const points = groundPlan.map(veerLocal).reverse();
      const groundRing = (y) => points.map(([x, z]) => [x, y, z]);
      loft(out, 'foundation', [groundRing(-0.65), groundRing(0)], foundation);
      loft(out, 'glass', [groundRing(0), groundRing(5.5)], glazing);
    }
    loft(out, 'glass', [ring(5.45), ring(143.7)], glazing);
    loft(out, 'roof', [ring(143.7), ring(144.35)], roof);
    for (let edge = 0; edge < plan.length; edge++)
      veerCurtainWall(out, plan[edge], plan[(edge + 1) % plan.length], lean, height, detail);
  }
}

function crystal(out, base, ridge, hex, detail) {
  const [a, b, c, d] = base;
  const [high, low] = ridge;
  const faces = [
    [a, b, high],
    [b, c, low],
    [b, low, high],
    [c, d, low],
    [d, a, high],
    [d, high, low],
  ];
  for (const [i, points] of faces.entries()) {
    let normal = normalFor(...points);
    if (normal[1] < 0) normal = normal.map((value) => -value);
    const glazing = (i === 1 || i === 2) && detail;
    out.addTriangle(
      glazing ? 'glass' : 'trim',
      'palette:#ffffff',
      points,
      normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color(glazing ? '#849da6' : i % 2 === 0 ? hex : '#a8adb0'),
    );
  }
}

// Occupied mall polygons in meters east and south of the reference anchor.
// The existing station and guideways stay native west of these outlines.
const crystalsPlan = [
  [-48.789, 44.203],
  [-46.588, -22.033],
  [10.496, -28.042],
  [10.443, -28.288],
  [10.494, -28.294],
  [8.618, -36.924],
  [6.953, -44.581],
  [16.251, -41.028],
  [19.857, -39.563],
  [19.883, -39.64],
  [44.564, -30.209],
  [56.58, -26.602],
  [56.659, -26.891],
  [56.809, -26.846],
  [57.452, -29.204],
  [59.181, -28.772],
  [60.181, -28.522],
  [61.702, -28.701],
  [64.261, -29.002],
  [66.842, -30.217],
  [68.341, -30.922],
  [70.742, -32.603],
  [75.542, -28.282],
  [86.583, -33.803],
  [91.383, -30.922],
  [93.543, -6.2],
  [81.782, 19.002],
  [96.184, 41.324],
  [88.263, 52.125],
  [94.743, 79.727],
  [93.783, 93.648],
  [86.583, 92.208],
  [89.463, 129.411],
  [49.185, 110.345],
  [49.674, 108.756],
  [51.719, 108.564],
  [48.889, 78.458],
  [66.35, 58.275],
  [68.687, 56.382],
  [68.349, 55.964],
  [68.701, 55.557],
  [66.427, 53.59],
  [60.181, 45.875],
  [60.504, 45.515],
  [58.244, 43.483],
  [56.332, 41.122],
  [55.956, 41.426],
  [55.596, 41.103],
  [53.564, 43.363],
  [51.203, 45.275],
  [51.507, 45.651],
  [31.886, 67.48],
  [36.794, 71.892],
  [55.713, 50.845],
  [59.743, 55.824],
  [43.844, 74.203],
  [41.878, 74.387],
  [42.055, 76.27],
  [40.817, 77.701],
  [42.311, 78.992],
  [44.48, 102.068],
  [31.858, 90.288],
  [32.818, 101.809],
  [22.054, 97.264],
  [19.902, 57.1],
  [19.857, 56.925],
  [-6.305, 47.804],
  [-6.311, 47.962],
  [-6.392, 47.934],
  [-6.815, 59.075],
];
const crystalsGround = [
  [-48.789, 44.203],
  [-46.588, -22.033],
  [10.496, -28.042],
  [10.443, -28.288],
  [10.494, -28.294],
  [8.618, -36.924],
  [6.953, -44.581],
  [16.251, -41.028],
  [19.857, -39.563],
  [19.883, -39.64],
  [44.564, -30.209],
  [56.58, -26.602],
  [56.659, -26.891],
  [56.809, -26.846],
  [57.452, -29.204],
  [59.181, -28.772],
  [60.181, -28.522],
  [61.702, -28.701],
  [64.261, -29.002],
  [66.842, -30.217],
  [68.341, -30.922],
  [70.742, -32.603],
  [75.542, -28.282],
  [86.583, -33.803],
  [91.383, -30.922],
  [93.543, -6.2],
  [81.782, 19.002],
  [96.184, 41.324],
  [88.263, 52.125],
  [94.743, 79.727],
  [93.783, 93.648],
  [86.583, 92.208],
  [89.463, 129.411],
  [49.185, 110.345],
  [49.674, 108.756],
  [51.719, 108.564],
  [48.889, 78.458],
  [66.35, 58.275],
  [68.687, 56.382],
  [68.349, 55.964],
  [68.701, 55.557],
  [66.427, 53.59],
  [60.181, 45.875],
  [60.504, 45.515],
  [58.244, 43.483],
  [56.332, 41.122],
  [55.956, 41.426],
  [55.596, 41.103],
  [53.564, 43.363],
  [51.203, 45.275],
  [51.507, 45.651],
  [31.886, 67.48],
  [36.794, 71.892],
  [55.713, 50.845],
  [59.743, 55.824],
  [43.844, 74.203],
  [41.878, 74.387],
  [42.055, 76.27],
  [40.817, 77.701],
  [42.311, 78.992],
  [44.48, 102.068],
  [31.858, 90.288],
  [32.818, 101.809],
  [22.054, 97.264],
  [19.902, 57.1],
  [19.857, 56.925],
  [-6.305, 47.804],
  [-6.311, 47.962],
  [-6.392, 47.934],
  [-6.815, 59.075],
];
const crystalsCutout = [
  [-49.089, 44.315],
  [-46.877, -22.255],
  [10.494, -28.294],
  [8.618, -36.924],
  [6.875, -44.938],
  [16.277, -41.345],
  [19.902, -39.873],
  [19.927, -39.95],
  [44.732, -30.471],
  [56.809, -26.846],
  [57.533, -29.5],
  [59.423, -29.027],
  [60.428, -28.776],
  [61.957, -28.956],
  [64.528, -29.259],
  [67.122, -30.479],
  [68.629, -31.188],
  [71.042, -32.877],
  [75.866, -28.535],
  [86.963, -34.083],
  [91.787, -31.188],
  [93.958, -6.342],
  [82.138, 18.987],
  [96.612, 41.421],
  [88.651, 52.276],
  [95.164, 80.017],
  [94.199, 94.008],
  [86.963, 92.561],
  [89.857, 129.951],
  [49.09, 110.653],
  [50.055, 107.517],
  [31.963, 90.631],
  [32.928, 102.21],
  [22.073, 97.627],
  [19.902, 57.1],
  [-6.392, 47.934],
  [-7.84, 86.048],
  [-6.875, 59.272],
];
const crystalsRoofPieces = [
  {
    ring: [
      [-44, -17],
      [-12, -18],
      [6, 17],
      [-45, 25],
    ],
    ridge: [
      [-33, 27, -7],
      [-16, 34, 15],
    ],
    tint: '#c7ced0',
  },
  {
    ring: [
      [14, -21],
      [69, -22],
      [77, 4],
      [28, 27],
    ],
    ridge: [
      [51, 45, -14],
      [43, 29, 13],
    ],
    tint: '#b9c2c4',
  },
  {
    ring: [
      [-44, 23],
      [-13, 17],
      [-12, 43],
      [-43, 38],
    ],
    ridge: [
      [-37, 28, 29],
      [-19, 32, 33],
    ],
    tint: '#d0d5d3',
  },
  {
    ring: [
      [29, 36],
      [72, 25],
      [76, 37],
      [55, 40],
    ],
    ridge: [
      [64, 37, 31],
      [48, 29, 37],
    ],
    tint: '#ced4d2',
  },
  {
    ring: [
      [56, 77],
      [86, 82],
      [84, 111],
      [54, 103],
    ],
    ridge: [
      [75, 39, 89],
      [65, 27, 98],
    ],
    tint: '#bcc6cb',
  },
];
const crystalsLocal = ([east, south], y) => [-south, y, east];

function crystalsShell(out, plan, bottom, top, slot, hex, glazed = false) {
  const clockwise = plan.toReversed();
  const lower = clockwise.map((p) => crystalsLocal(p, bottom));
  const upper = clockwise.map((p) => crystalsLocal(p, top));
  const tint = color(hex);
  for (const [i, a] of lower.entries()) {
    const j = (i + 1) % lower.length;
    const b = lower[j];
    const normal = normalFor(a, b, upper[j]);
    const front = glazed && normal[2] > 0.45 && Math.hypot(b[0] - a[0], b[2] - a[2]) > 12;
    quad(
      out,
      front ? 'glass' : slot,
      [a, b, upper[j], upper[i]],
      normal,
      front ? color('#718b95') : tint,
    );
  }
  const tri = earcut(clockwise.flat());
  for (const [ring, sign, surface] of [
    [lower, -1, slot],
    [upper, 1, 'roof'],
  ]) {
    for (let i = 0; i < tri.length; i += 3) {
      const points = tri.slice(i, i + 3).map((index) => ring[index]);
      if (normalFor(...points)[1] * sign < 0) points.reverse();
      out.addTriangle(
        surface,
        'palette:#ffffff',
        points,
        [0, sign, 0],
        points.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }
}

function crystals(out, detail) {
  // The prescribed podium boundary leaves the retained station and skybridge open.
  crystalsShell(out, crystalsGround, -1.55, 0.25, 'foundation', '#aeb3ae');
  crystalsShell(out, crystalsGround, 0.25, 6.4, 'stone', '#c2c6c2', true);
  crystalsShell(out, crystalsPlan, 6.35, 13.1, 'trim', '#c3c8c7', true);
  for (const { ring, ridge, tint } of crystalsRoofPieces) {
    const base = ring.map((p) => crystalsLocal(p, 12.8));
    const peaks = ridge.map(([east, height, south]) => crystalsLocal([east, south], height));
    crystal(out, base, peaks, tint, detail);
  }

  // The glass bays turn in with the plan. Each folded metal hood peaks
  // above the parapet and returns to the roof behind the display window.
  for (const i of [24, 25, 26, 27, 28, 29, 31]) {
    const [east, south] = crystalsGround[i],
      [ex, sz] = crystalsGround[i + 1];
    const length = Math.hypot(ex - east, sz - south);
    const dx = (south - sz) / length,
      dz = (ex - east) / length;
    const point = (u, h, d) => [-south + u * dx + d * dz, h, east + u * dz - d * dx];
    const material = i % 2 === 0 ? '#b8bab6' : '#d3d4cb';
    const left = 0.34,
      right = length - 0.34;
    const crown =
      i === 25
        ? 24.9
        : i === 26
          ? 21.8
          : i === 31
            ? 23
            : i === 24
              ? 27
              : i === 27
                ? 16.3
                : i === 28
                  ? 21
                  : 16;
    const crest =
      length *
      (i === 24
        ? 0.86
        : i === 26
          ? 0.22
          : i === 27
            ? 0.13
            : i === 28
              ? 0.76
              : i === 31
                ? 0.91
                : 0.61);
    const triangle = (a, b, c, tint, slot = 'trim') => {
      const pts = [a, b, c];
      out.addTriangle(
        slot,
        'palette:#ffffff',
        pts,
        normalFor(...pts),
        [
          [0, 0],
          [1, 0],
          [0.5, 1],
        ],
        color(tint),
      );
    };
    const glass = (a, b, c, d, tint, slot = 'glass') =>
      quad(out, slot, [a, b, c, d], normalFor(a, b, c), color(tint));
    const a = point(left, 12.95, 0.09),
      b = point(right, 12.95, 0.09);
    const tip = point(crest, crown, 0.5);
    const back = point(length * 0.44, 12.95, -8);
    triangle(a, tip, b, material);
    triangle(a, back, tip, '#b7b9ba');
    triangle(tip, back, b, '#d0d2d0');
    glass(
      point(left, -1.53, 0.09),
      point(left, 12.95, 0.09),
      point(right, 12.95, 0.09),
      point(right, -1.53, 0.09),
      '#354953',
    );

    const frame = (x, y, u, v, d, w, tint) => {
      const m = w / Math.hypot(u - x, v - y),
        mx = (y - v) * m,
        my = (u - x) * m;
      glass(
        point(x, y, d),
        point(x + mx, y + my, d),
        point(u + mx, v + my, d),
        point(u, v, d),
        tint,
        'trim',
      );
    };
    if (i === 24 || i === 27 || i === 28) {
      const h = i === 24 ? 5.8 : 4.1;
      glass(
        point(left, h, 0.6),
        point(left, 13.3, 0.65),
        point(right, 13.3, 0.65),
        point(right, h + 4, 0.6),
        material,
        'trim',
      );
    }
    const peak = crown - 2;
    triangle(
      point(left + 0.7, 4, 0.18),
      point(crest, peak, 0.59),
      point(right - 0.7, 4, 0.18),
      '#2e414e',
      'glass',
    );
    for (const [u, v] of [
      [left, crest],
      [right, crest],
    ]) {
      const lo = point(u, i === 24 || i === 27 ? 6.1 : 3.84, 0.7),
        hi = point(v, crown - 0.2, 0.71);

      const reach = i === 24 || i === 28 ? 0.84 : i === 26 ? 0.58 : 0.33;
      const inner = u + (v - u) * reach;
      triangle(lo, point(inner, 3.83, 0.69), hi, material);
    }
    if (!detail) continue;
    const bays = Math.ceil(length / 3.1);
    for (let j = 1; j < bays; j++)
      frame((j * length) / bays, -1.45, (j * length) / bays, 12.9, 0.51, 0.14, '#52616a');
    for (const h of [3.65, 6.2, 9.5, 12.7]) frame(left, h, right, h, 0.54, 0.17, '#56616a');
    if (i === 25 || i === 26) {
      const u = i === 25 ? length - 4.2 : 4.2;
      glass(
        point(u - 2, -1.41, 0.55),
        point(u - 2, 3.55, 0.55),
        point(u + 2, 3.55, 0.55),
        point(u + 2, -1.41, 0.55),
        '#425965',
      );
      for (const x of [u - 2, u, u + 2]) frame(x, -1.39, x, 3.59, 0.61, 0.15, '#a6aea8');
      frame(u - 2.2, 3.48, u + 2.2, 3.48, 0.63, 0.21, '#bfc3bc');
    }
  }
}

// Occupied Waldorf plan in meters east and south of the registered anchor.
const waldorfPodium = [
  [-29.214, -40.583],
  [-4.092, -31.134],
  [6.294, -6.013],
  [39.023, 1.929],
  [39.741, 6.954],
  [47.468, 9.852],
  [51.628, 34.582],
  [12.381, 20.463],
  [10.211, 26.732],
  [-15.417, 17.327],
  [-22.819, -2.564],
  [-15.345, -2.564],
];
const waldorfTower = [
  [-28.405, -39.766],
  [-4.456, -30.758],
  [5.944, -5.604],
  [38.594, 2.319],
  [39.306, 7.304],
  [47.04, 10.204],
  [51.019, 33.853],
  [12.086, 19.847],
  [9.917, 26.113],
  [-15.044, 16.953],
  [-22.128, -2.084],
  [-14.659, -2.084],
];
const waldorfLocal = ([east, south]) => [-south, east];

function waldorfVolume(out, outline, bottom, top, slot, hex, finish) {
  const clockwise = outline.map(waldorfLocal).reverse();
  const lower = clockwise.map(([x, z]) => [x, bottom, z]);
  const upper = clockwise.map(([x, z]) => [x, top, z]);
  const tint = color(hex);
  for (const [i, a] of lower.entries()) {
    const next = (i + 1) % lower.length;
    const b = lower[next];
    const normal = normalFor(a, b, upper[next]);
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const point = (u, y, lift) => [
      a[0] + (b[0] - a[0]) * u + normal[0] * lift,
      y,
      a[2] + (b[2] - a[2]) * u + normal[2] * lift,
    ];
    const face = (surface, from, to, lo, hi, lift, shade) =>
      quad(
        out,
        surface,
        [point(from, lo, lift), point(to, lo, lift), point(to, hi, lift), point(from, hi, lift)],
        normal,
        shade,
      );
    face(slot, 0, 1, bottom, top, 0, tint);
    finish?.(face, normal, length);
  }
  const indices = earcut(clockwise.flat());
  for (const [ring, y, surface] of [
    [lower, -1, slot],
    [upper, 1, 'roof'],
  ]) {
    for (let i = 0; i < indices.length; i += 3) {
      const points = indices.slice(i, i + 3).map((index) => ring[index]);
      if (normalFor(...points)[1] * y < 0) points.reverse();
      out.addTriangle(
        surface,
        'palette:#ffffff',
        points,
        [0, y, 0],
        points.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }
}

function waldorf(out, detail) {
  // Leave the OSM building passage W1425416616 open under the garage end.
  // It crosses the hotel between local eastings 44.6 and 46.1 m.
  const deckEdge = 38.6;
  // Pull the southern end back from the descending garage ramp.
  const limit = ([east, south]) => east + 0.85 * Math.max(0, south - 10) - deckEdge;
  const support = [];
  for (const [i, a] of waldorfPodium.entries()) {
    const b = waldorfPodium[(i + 1) % waldorfPodium.length];
    if (limit(a) < 0) support.push(a);
    if (limit(a) < 0 !== limit(b) < 0) {
      const t = limit(a) / (limit(a) - limit(b));
      if (limit(b) < 0) support.push([deckEdge, 10]);
      support.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  }
  waldorfVolume(out, support, -3.85, 0.85, 'foundation', '#adafa9');
  waldorfVolume(out, support, 0.85, 5.8, 'stone', '#b4b8b4', (face, normal, span) => {
    // Face the mapped Harmon Place motor court on the east of the hotel.
    if (normal[0] < 0.9 || span < 29) return;
    face('glass', 0.12, 0.88, 0.8, 5.4, 0.04, color('#677d83'));
    face('trim', 0.1, 0.9, 5.4, 5.74, 0.09, color('#c1c0b5'));
    if (!detail) return;
    for (const u of [0.18, 0.32, 0.46, 0.54, 0.68, 0.82])
      face('trim', u - 0.005, u + 0.005, 0.85, 5.4, 0.08, color('#bec4bf'));
    face('glass', 0.46, 0.54, -0.75, 2.95, 0.14, color('#4f666c'));
    face('trim', 0.498, 0.502, -0.75, 2.95, 0.18, color('#c1c0b5'));
    face('trim', 0.448, 0.552, 2.95, 3.17, 0.18, color('#c1c0b5'));
  });
  waldorfVolume(out, waldorfPodium, 5.8, 15.3, 'stone', '#b4b8b4');
  waldorfVolume(out, waldorfTower, 15.1, 168.2, 'glass', '#81949a', (face, normal, span) => {
    if (span < 12) return;
    const tint = color(normal[2] < 0 ? '#a2a7a2' : '#aeb5b3');
    face('glass', 0.1, 0.9, 77, 83, 0.045, color('#657b84'));
    if (!detail) return;
    for (let floor = 1; floor < 34; floor++) {
      const y = 15.1 + (153.1 * floor) / 34;
      face('trim', 0.01, 0.99, y - 0.1, y + 0.1, 0.06, tint);
    }
    const bays = Math.round(span / 3.45);
    for (let bay = 1; bay < bays; bay++) {
      const u = bay / bays;
      face('trim', u - 0.055 / span, u + 0.055 / span, 15.2, 168.1, 0.08, tint);
    }
  });
  const crown = [...waldorfTower.slice(0, 3), ...waldorfTower.slice(7)];
  waldorfVolume(out, crown, 168.17, 171, 'trim', '#aeb3ae');
}

function cosmopolitan(out, detail) {
  ribbon(
    out,
    [
      [
        [-53, -162],
        [60, -162],
      ],
      [
        [-53, -89],
        [60, -89],
      ],
      [
        [-56, 0],
        [51, 0],
      ],
      [
        [-58, 107],
        [50, 107],
      ],
      [
        [-62, 165],
        [49, 166],
      ],
    ],
    -2.5,
    23,
    [darkBlue, '#9ba9ac'],
    detail ? 4 : 0,
  );
  function balconyTower(sections, top, glass, floors) {
    const edge = [
      ...sections.map(([left]) => left),
      ...sections.toReversed().map(([, right]) => right),
    ];
    const ring = (amount) =>
      edge.map((b, i) => {
        const a = edge[(i + edge.length - 1) % edge.length];
        const c = edge[(i + 1) % edge.length];
        const al = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const bl = Math.hypot(c[0] - b[0], c[1] - b[1]);
        const an = [(b[1] - a[1]) / al, (a[0] - b[0]) / al];
        const bn = [(c[1] - b[1]) / bl, (b[0] - c[0]) / bl];
        const miter = amount / (1 + an[0] * bn[0] + an[1] * bn[1]);
        return [b[0] + miter * (an[0] + bn[0]), b[1] + miter * (an[1] + bn[1])];
      });
    const pane = ring(1.25);
    const crown = ring(2.35);
    const plainEnd = sections.length === 4 ? 2 : -1;
    const draw = (from, to, low, high, slot, paint, balcony = false) => {
      for (let i = 0; i < edge.length; i++) {
        if (balcony && i === plainEnd) continue;
        const j = (i + 1) % edge.length;
        const points = [
          [from[i][0], low, from[i][1]],
          [from[j][0], low, from[j][1]],
          [to[j][0], high, to[j][1]],
          [to[i][0], high, to[i][1]],
        ];
        quad(out, slot, points, normalFor(...points), color(paint));
      }
    };
    const spring = top - 8.4;
    draw(pane, pane, 22.8, spring, 'glass', glass);
    if (plainEnd >= 0) {
      const [x, z] = pane[plainEnd];
      const [endX, endZ] = pane[plainEnd + 1];
      const length = Math.hypot(endX - x, endZ - z);
      const dx = (endX - x) / length;
      const dz = (endZ - z) / length;
      const at = (t, y) => [x + dx * t - dz * 0.19, y, z + dz * t + dx * 0.19];
      const panes = detail ? 17 : 7;
      for (let i = 0; i < panes; i++) {
        const start = (i * length) / panes;
        const end = ((i + 1) * length) / panes;
        const points = [
          at(start, 22.9),
          at(end, 22.9),
          at(end, spring - 0.04),
          at(start, spring - 0.04),
        ];
        quad(
          out,
          'glass',
          points,
          normalFor(...points),
          color(i % 3 === 0 ? '#4c637a' : '#40546b'),
        );
      }
    }
    for (let floor = 1; floor < floors; floor += detail ? 1 : 7) {
      const y = 22.8 + ((spring - 22.8) * floor) / floors;
      draw(pane, edge, y - 0.42, y, 'trim', '#a3ada9', true);
      draw(edge, edge, y, y + 0.97, 'glass', '#92aaab', true);
      if (detail) draw(edge, pane, y + 0.97, y + 0.97, 'trim', '#737d7c', true);
      if (plainEnd >= 0) {
        for (const i of [plainEnd, plainEnd + 1]) {
          const [x, z] = pane[i];
          const [ex, ez] = edge[i];
          const cap = [
            [x, y - 0.42, z],
            [ex, y, ez],
            [ex, y + 0.97, ez],
            [x, y + 0.97, z],
          ];
          if (i !== plainEnd) cap.reverse();
          quad(out, 'trim', cap, normalFor(...cap), color('#869593'));
        }
      }
    }
    draw(pane, edge, spring - 0.42, spring, 'trim', '#9aa7a5');
    draw(edge, edge, spring, spring + 0.38, 'trim', '#b0b5a9');
    draw(edge, crown, spring + 0.38, top, 'glass', '#3a5268');
    elaraCap(out, crown, top, '#536670');
  }

  balconyTower(
    [
      [
        [-12, -162],
        [12, -163],
      ],
      [
        [-12, -119],
        [13, -109],
      ],
      [
        [-36, -60],
        [-8, -56],
      ],
      [
        [-36, 1],
        [-8, 1],
      ],
    ],
    184,
    '#566e80',
    31,
  );
  balconyTower(
    [
      [
        [-56, 1],
        [-1, 1],
      ],
      [
        [-57, 76],
        [-3, 76],
      ],
      [
        [-58, 106],
        [0, 101],
      ],
    ],
    179,
    '#657f8e',
    30,
  );
  balconyTower(
    [
      [
        [4, 77],
        [50, 78],
      ],
      [
        [3, 129],
        [49, 130],
      ],
      [
        [44, 134],
        [48, 133],
      ],
    ],
    184,
    '#526d85',
    31,
  );
  block(out, -3, 80, 10, 45, 23, 175, darkBlue, { slot: 'glass' });
  for (const [x, z, w, d, y] of [
    [31, -64, 21, 56, 35],
    [24, 46, 21, 58, 35],
    [32, 144, 29, 28, 28],
  ]) {
    block(out, x, z, w, d, 23, y, '#abb6b4', { slot: 'wall', chamfer: 3 });
  }
  // The Strip shopfront is a dark curtain wall framed by tall silvery projecting piers.
  const point = (x, y, forward) => [x, y, 165 + (x + 62) / 111 + forward];
  const frontPanel = (slot, left, right, low, high, depth, paint) => {
    const positions = [
      point(left, low, depth),
      point(right, low, depth),
      point(right, high, depth),
      point(left, high, depth),
    ];
    quad(out, slot, positions, normalFor(...positions), color(paint));
  };
  const length = 103;
  const bays = detail ? 25 : 8;
  const width = length / bays;
  for (let bay = 0; bay < bays; bay++) {
    const x = -58 + bay * width;
    const right = x + width;
    const metal = '#b2b7ae';
    frontPanel('glass', x, right - 0.12, 0.22, 21.65, 0.105, bay % 3 === 0 ? '#47616e' : '#536e78');
    const positions = [
      point(x - 0.11, 0.18, 0.19),
      point(x + 0.27, 0.18, 0.46),
      point(x + 0.27, 22.05, 0.46),
      point(x - 0.11, 22.05, 0.19),
    ];
    quad(out, 'trim', positions, normalFor(...positions), color(metal));
    if (!detail) continue;
    for (let floor = 0; floor < 4; floor++) {
      const y = 3.58 + floor * 4.65 + (bay % 3) * 0.33;
      const edge = (bay + floor) % 3 === 0 ? right - 0.27 : x + width * 0.72;
      frontPanel('trim', x + 0.38, edge, y, y + 0.29, 0.27, '#a0a9a5');
    }
  }
  frontPanel('trim', -58, 45, 21.65, 22.05, 0.25, '#8c9c9e');
  frontPanel('foundation', -58, 45, -0.12, 0.22, 0.16, '#93988f');
  if (detail) {
    block(out, 21, -61, 11, 29, 23.1, 23.5, '#547f8b', { slot: 'glass' });
  }
}

// Retained R1606512 podium, W134921373 main hotel and separate W134921371/W134921379 wings.
const phPodium = [
  [
    [
      [-132.4355, -114.9123],
      [-124.7165, -114.9123],
      [-124.4752, -169.4281],
      [-124.32676915681093, -169.4281],
      [-124.234, -188.7257],
      [-123.9928, -188.7257],
      [-123.9928, -188.72056851512917],
      [-101.5593, -188.2433],
      [-100.8357, -254.5789],
      [-97.21732818738371, -254.58735342324348],
      [-97.2173, -254.5789],
      [85.8689, -254.8201],
      [85.8689, -255.01508872991556],
      [105.649, -255.0613],
      [105.4077, -207.7821],
      [107.8199, -205.3699],
      [108.0612, -201.2692],
      [113.8479351931633, -197.301139302145],
      [113.6092, -186.7959],
      [116.5039, -186.7959],
      [116.5039, -195.4799],
      [129.2885, -183.9013],
      [129.40160922846724, -169.4281],
      [129.2885, -169.4281],
      [129.5298, -153.0251],
      [138.4549, -153.0251],
      [138.4549, -153.23025809226107],
      [150.5159, -153.5075],
      [150.5159, -138.5519],
      [150.4187938184931, -138.5519],
      [150.2747, -116.3596],
      [190.7997, -116.842],
      [191.041, 37.539],
      [161.3708, 37.7802],
      [157.9938, 34.4031],
      [157.9938, 21.136],
      [152.4457, 21.3772],
      [152.2045, -65.9445],
      [106.3726, -66.427],
      [107.5787, 30.3024],
      [107.0963, 91.8136],
      [75.4964, 91.8136],
      [61.2644, 92.5372],
      [55.9576, 94.2258],
      [51.8568, 97.3616],
      [48.2385, 101.4624],
      [44.6202, 103.8746],
      [42.208, 104.357],
      [40.037, 103.8746],
      [38.1073, 102.9097],
      [35.4538, 100.015],
      [33.5241, 98.8089],
      [31.5943, 97.8441],
      [29.4233, 97.6028],
      [27.2523, 97.8441],
      [25.0814, 98.8089],
      [23.1516, 100.2563],
      [21.7043, 101.9448],
      [19.7745, 105.8043],
      [18.086, 107.4929],
      [15.915, 108.4578],
      [13.744, 108.699],
      [11.3318, 108.4578],
      [9.1608, 107.4929],
      [3.6128, 103.6333],
      [-0.488, 101.7036],
      [-4.83, 100.7387],
      [-9.1719, 100.4975],
      [-13.0315, 100.9799],
      [-16.6498, 102.186],
      [-23.8864, 105.3219],
      [-26.0574, 105.5631],
      [-30.6405, 105.5631],
      [-34.9825, 104.1158],
      [-37.3947, 102.4272],
      [-38.1184, 101.4624],
      [-38.6008, 99.0502],
      [-40.2894, 96.8792],
      [-41.2542, 96.3967],
      [-44.8725, 95.9143],
      [-50.4206, 96.3967],
      [-55.0038, 98.3265],
      [-56.2099, 99.2914],
      [-58.1397, 101.4624],
      [-59.1045, 105.0807],
      [-60.3106, 106.7692],
      [-62.2404, 108.2165],
      [-64.1702, 108.699],
      [-66.3411, 108.699],
      [-68.5121, 107.9753],
      [-69.9595, 106.528],
      [-71.1656, 104.357],
      [-71.4068, 102.186],
      [-70.9243, 100.015],
      [-69.7182, 98.0853],
      [-68.0297, 96.638],
      [-74.7839, 90.125],
      [-76.9548, 91.0899],
      [-79.1258, 90.6074],
      [-80.5731, 92.5372],
      [-82.5029, 93.7433],
      [-84.9151, 94.2258],
      [-87.3273, 94.2258],
      [-89.7395, 93.0197],
      [-91.6693, 91.3311],
      [-92.6342, 88.9189],
      [-105.6601, 87.7128],
      [-106.6249, 94.9494],
      [-123.9928, 95.11965899652503],
      [-123.9928, 95.1906],
      [-131.2294, 95.1906],
      [-131.2294, 40.4336],
      [-124.234, 40.4336],
      [-123.9928, -40.3752],
      [-131.9531, -40.3752],
    ],
    [
      [-59.3458, -116.6008],
      [-57.416, -102.3688],
      [-51.6267, -85.001],
      [-45.355, -74.146],
      [-42.7016, -78.9704],
      [10.8494, -53.4011],
      [22.4279, -52.9187],
      [34.0065, -54.8484],
      [46.0675, -59.1904],
      [44.379, -62.3262],
      [55.2339, -68.1155],
      [56.9224, -65.4621],
      [64.8827, -72.2163],
      [69.7071, -78.0056],
      [75.7376, -85.9658],
      [79.1147, -91.9963],
      [81.5269, -97.5444],
      [84.1803, -105.9871],
      [85.6277, -115.3947],
      [85.8689, -121.9077],
      [96.0001, -122.3901],
      [94.3116, -135.8984],
      [93.62927322452268, -138.5519],
      [93.5879, -138.5519],
      [92.1406, -144.3412],
      [88.5223, -152.5426],
      [79.3559, -167.9808],
      [68.0186, -158.0907],
      [61.9881, -164.3624],
      [55.7163, -169.4281],
      [47.0324, -174.7349],
      [53.5454, -188.4845],
      [46.3088, -191.6203],
      [36.6599, -194.515],
      [29.6645, -195.9623],
      [27.7348, -185.5898],
      [20.9806, -186.0723],
      [12.7791, -185.3486],
      [2.6479, -183.9013],
      [-0.488, -194.9974],
      [-10.6192, -191.3791],
      [-18.3383, -187.5196],
      [-24.61, -183.6601],
      [-17.3734, -170.8754],
      [-21.9566, -167.7395],
      [-24.8512, -164.8449],
      [-29.1932, -159.538],
      [-33.294, -153.0251],
      [-46.8023, -161.709],
      [-53.074, -149.1656],
      [-56.2099, -138.5519],
      [-56.213298293891995, -138.5519],
      [-58.1397, -132.0389],
    ],
  ],
];
const phLower = [
  [
    [
      [-131.91236098252907, -114.9123],
      [-124.7165, -114.9123],
      [-124.66318957433242, -126.95647945962847],
      [-119.87524686763062, -126.95647945962847],
      [-119.87524686763062, -136.15647945962846],
      [-124.62246816879494, -136.15647945962846],
      [-124.4752, -169.4281],
      [-124.32676915681093, -169.4281],
      [-124.234, -188.7257],
      [-123.9928, -188.7257],
      [-123.9928, -188.72056851512917],
      [-101.5593, -188.2433],
      [-100.8357, -254.5789],
      [-97.21732818738371, -254.58735342324348],
      [-97.2173, -254.5789],
      [-93.21007716139471, -254.58417916439728],
      [-95.3319213003152, -174.14699681473826],
      [-95.42102618732304, -174.14937929834747],
      [-96.87302928164178, -119.84446355669944],
      [-87.67631614643332, -119.59856213603591],
      [-87.2956654592938, -133.8348978387575],
      [-87.19218167533245, -133.83216805069114],
      [-84.00655698586665, -254.59630399448463],
      [85.8689, -254.8201],
      [85.8689, -255.01508872991556],
      [94.0530003675174, -255.03420883914055],
      [94.15866527275773, -250.35853678864277],
      [103.35631691114196, -250.5663933231275],
      [103.25486350141941, -255.05570669721817],
      [105.649, -255.0613],
      [105.4077, -207.7821],
      [107.8199, -205.3699],
      [108.0612, -201.2692],
      [113.8479351931633, -197.301139302145],
      [113.6092, -186.7959],
      [116.5039, -186.7959],
      [116.5039, -195.4799],
      [129.2885, -183.9013],
      [129.40160922846724, -169.4281],
      [129.2885, -169.4281],
      [129.5298, -153.0251],
      [138.4549, -153.0251],
      [138.4549, -153.23025809226107],
      [150.5159, -153.5075],
      [150.5159, -147.73509498422968],
      [94.67974339798393, -147.503409687369],
      [85.92265883480498, -159.22244932334036],
      [87.27834293437478, -167.69547491948092],
      [78.54727710943045, -169.09244545578684],
      [76.91018793713255, -171.28325596576485],
      [74.78412522044748, -169.69454975988384],
      [72.16338075316541, -170.11386887594412],
      [71.7312915587639, -167.41331141927586],
      [69.54048104878589, -165.77622224697797],
      [71.12918725466689, -163.65015953029288],
      [70.70986813860661, -161.02941506301082],
      [71.2823343326711, -160.93782047167758],
      [68.0186, -158.0907],
      [66.8457682802025, -159.3104410989228],
      [63.55487343523453, -164.01171944813905],
      [64.33477987352475, -165.99344892227387],
      [64.32394756589237, -165.9977119594716],
      [64.32818314196732, -166.00855503422486],
      [61.34153451035014, -167.1752146557997],
      [59.50448298508835, -169.80321892042477],
      [59.502026038202814, -169.80150144298977],
      [59.50030695947292, -169.80395726974638],
      [57.755611112694154, -168.58267017680953],
      [55.81979535008705, -169.34450734798048],
      [55.7163, -169.4281],
      [47.0324, -174.7349],
      [49.580000388271564, -180.1131414092705],
      [54.52568008965945, -178.69257383541787],
      [57.065536147173255, -187.53503566497136],
      [53.12348077792192, -188.66732816468956],
      [46.3088, -191.6203],
      [36.6599, -194.515],
      [29.6645, -195.9623],
      [29.56617565004518, -195.43378814846537],
      [25.548362845264933, -196.58784076264476],
      [23.00850678775113, -187.74537893309127],
      [27.87573379866631, -186.3473456426731],
      [27.7348, -185.5898],
      [20.9806, -186.0723],
      [12.7791, -185.3486],
      [2.6479, -183.9013],
      [2.345507484309242, -184.9712887092561],
      [7.190353473930225, -187.58005193430222],
      [2.8286351021822678, -195.68038605368002],
      [-0.21747531741442824, -194.04017275090476],
      [-0.488, -194.9974],
      [-10.6192, -191.3791],
      [-18.3383, -187.5196],
      [-24.61, -183.6601],
      [-23.41511764802991, -181.54913457352458],
      [-27.22274948265641, -179.4988712780621],
      [-22.861031110908456, -171.3985371586843],
      [-18.882212872718455, -173.54097774836853],
      [-17.3734, -170.8754],
      [-21.9566, -167.7395],
      [-24.8512, -164.8449],
      [-26.87595747509812, -162.37019123800133],
      [-28.706788708420305, -160.95628196881665],
      [-29.25192342358022, -161.45331656203794],
      [-29.25192342365936, -161.45331656195114],
      [-29.251923423746142, -161.45331656203027],
      [-32.078024796255775, -158.3537215080716],
      [-35.40273413657341, -155.7962527851681],
      [-35.397379163781345, -155.78929132053727],
      [-35.40433038165584, -155.7839230532683],
      [-34.953424320980446, -155.20005751311606],
      [-35.59044776752281, -154.50138663624523],
      [-37.63592103347965, -155.8163326541929],
      [-36.361218042761045, -159.472717549052],
      [-36.368796026805505, -159.47535941504884],
      [-36.366167397135925, -159.48294200063577],
      [-40.70861930744006, -160.9883253292208],
      [-45.04843597193797, -162.50128893684973],
      [-45.05107783793482, -162.49371095280526],
      [-45.05866042352177, -162.49633958247483],
      [-45.59962852111721, -160.93585468523275],
      [-46.8023, -161.709],
      [-53.074, -149.1656],
      [-56.2099, -138.5519],
      [-56.213298293891995, -138.5519],
      [-58.1397, -132.0389],
      [-58.982674922442726, -121.24880701420851],
      [-64.32179630792673, -120.79116803883994],
      [-63.53610580844292, -111.62477886757839],
      [-58.726966457835466, -112.03699081143871],
      [-57.416, -102.3688],
      [-51.6267, -85.001],
      [-45.355, -74.146],
      [-42.7016, -78.9704],
      [10.8494, -53.4011],
      [22.4279, -52.9187],
      [34.0065, -54.8484],
      [46.0675, -59.1904],
      [44.379, -62.3262],
      [52.746098655737775, -66.78866803265463],
      [57.87058119198043, -62.350500122457746],
      [82.9288879446681, -91.28380276901379],
      [85.46417709357303, -91.31760662416545],
      [85.4271932376327, -94.09139583339842],
      [104.49380327278394, -114.87185845404593],
      [119.93535970102664, -116.57896519424999],
      [125.01421698819851, -116.63539694193122],
      [125.00861220665873, -117.13982728010043],
      [150.29791903651795, -119.93563004421686],
      [150.2747, -116.3596],
      [190.7997, -116.842],
      [191.0390299638931, 36.278593268892436],
      [190.19638575498925, 37.05382594114646],
      [161.98008520993014, 37.27600153573615],
      [160.43837681510834, 36.84774920411678],
      [160.4202722219288, 36.82964407482254],
      [159.94034149954095, 35.664098036250394],
      [159.94034149954095, 16.535992471128715],
      [152.43232761654932, 16.535992471128715],
      [152.2045, -65.9445],
      [106.3726, -66.427],
      [107.5787, 30.3024],
      [107.0963, 91.8136],
      [75.4964, 91.8136],
      [61.2644, 92.5372],
      [55.9576, 94.2258],
      [51.8568, 97.3616],
      [48.2385, 101.4624],
      [44.6202, 103.8746],
      [42.208, 104.357],
      [40.037, 103.8746],
      [38.1073, 102.9097],
      [35.4538, 100.015],
      [33.5241, 98.8089],
      [31.5943, 97.8441],
      [29.4233, 97.6028],
      [27.2523, 97.8441],
      [25.0814, 98.8089],
      [23.1516, 100.2563],
      [21.7043, 101.9448],
      [19.7745, 105.8043],
      [18.086, 107.4929],
      [15.915, 108.4578],
      [13.744, 108.699],
      [11.3318, 108.4578],
      [9.1608, 107.4929],
      [3.6128, 103.6333],
      [-0.488, 101.7036],
      [-4.83, 100.7387],
      [-9.1719, 100.4975],
      [-13.0315, 100.9799],
      [-16.6498, 102.186],
      [-23.8864, 105.3219],
      [-26.0574, 105.5631],
      [-30.6405, 105.5631],
      [-34.9825, 104.1158],
      [-37.3947, 102.4272],
      [-38.1184, 101.4624],
      [-38.6008, 99.0502],
      [-40.2894, 96.8792],
      [-41.2542, 96.3967],
      [-44.8725, 95.9143],
      [-50.4206, 96.3967],
      [-55.0038, 98.3265],
      [-56.2099, 99.2914],
      [-58.1397, 101.4624],
      [-59.1045, 105.0807],
      [-60.3106, 106.7692],
      [-62.2404, 108.2165],
      [-64.1702, 108.699],
      [-66.3411, 108.699],
      [-68.5121, 107.9753],
      [-69.9595, 106.528],
      [-71.1656, 104.357],
      [-71.4068, 102.186],
      [-70.9243, 100.015],
      [-69.7182, 98.0853],
      [-68.0297, 96.638],
      [-74.7839, 90.125],
      [-76.9548, 91.0899],
      [-79.1258, 90.6074],
      [-80.5731, 92.5372],
      [-82.5029, 93.7433],
      [-84.9151, 94.2258],
      [-87.3273, 94.2258],
      [-89.7395, 93.0197],
      [-91.6693, 91.3311],
      [-92.6342, 88.9189],
      [-105.6601, 87.7128],
      [-106.6249, 94.9494],
      [-123.9928, 95.11965899652503],
      [-123.9928, 95.1906],
      [-130.89079096739556, 95.1906],
      [-131.15703245820157, 40.4336],
      [-124.234, 40.4336],
      [-123.9928, -40.3752],
      [-131.54994396508187, -40.3752],
    ],
  ],
  [
    [
      [85.18179245042182, -112.49645496517087],
      [85.6277, -115.3947],
      [85.8689, -121.9077],
      [96.0001, -122.3901],
      [94.3116, -135.8984],
      [93.78046385388619, -137.96393489378613],
      [94.15515148085473, -138.30115375802743],
      [115.52217262107881, -138.38981359669052],
      [115.52217262107881, -133.9518691688776],
      [115.62124385736686, -133.9518691688776],
      [115.71661327953785, -125.36862118048427],
      [103.84262391210179, -124.0559188388222],
      [101.9923248993061, -125.75361587133904],
      [100.04993241669968, -123.63662631184133],
      [97.19425994026784, -123.32092382712186],
      [97.47019138886326, -120.82499845030362],
      [85.2483509744245, -107.50456564030048],
    ],
  ],
  [
    [
      [124.77207478809547, -138.42819493344285],
      [150.4186815706458, -138.5346123888604],
      [150.35806141310633, -129.19832901298503],
      [124.90589338198771, -126.38452149295686],
    ],
  ],
];
const phMain = [
  [-106.8662, -30.9676],
  [-105.9013, -33.3798],
  [-104.2127, -35.792],
  [-101.8005, -37.2393],
  [-98.6647, -37.7218],
  [-96.7349, -41.5813],
  [-58.3809, -23.4898],
  [-56.9336, -26.6256],
  [-27.0222, -12.6349],
  [-28.4696, -9.2578],
  [-13.0315, -2.0212],
  [-4.83, -1.7799],
  [11.573, -9.499],
  [9.8845, -13.1173],
  [38.5897, -26.3844],
  [40.037, -23.0073],
  [79.3559, -41.8225],
  [80.8033, -38.4454],
  [83.4567, -38.2042],
  [85.8689, -37.2393],
  [88.0399, -35.3096],
  [89.246, -32.8974],
  [89.4872, -30.2439],
  [89.246, -27.5905],
  [87.7986, -24.9371],
  [89.0047, -22.0424],
  [45.1026, -1.0563],
  [25.3226, 8.5925],
  [-9.1719, 24.9955],
  [-62.4816, -1.0563],
  [-106.3837, -21.3188],
  [-104.9364, -24.4547],
  [-106.8662, -27.8317],
];
const phWings = [
  [
    [
      [
        [25.3226, 8.5925],
        [45.1026, -1.0563],
        [61.9881, 34.6443],
        [58.8522, 36.0917],
        [58.1285, 38.9863],
        [56.6812, 41.1573],
        [54.7515, 42.8458],
        [52.5805, 43.8107],
        [50.4095, 44.2931],
        [48.4797, 43.8107],
        [46.7912, 43.5695],
        [45.3439, 42.6046],
        [42.4492, 44.0519],
      ],
    ],
  ],
  [
    [
      [
        [-79.6083, 34.8856],
        [-62.4816, -1.0563],
        [-43.184, 8.5925],
        [-60.0694, 44.2931],
        [-62.9641, 42.8458],
        [-66.8236, 44.0519],
        [-69.7182, 44.0519],
        [-72.1304, 43.087],
        [-74.5426, 41.1573],
        [-75.99, 38.9863],
        [-76.4724, 36.5741],
      ],
    ],
  ],
];
const phGround = -3.5;
const phClearance = 13.338;
const phDatumCorrection = 4.6;
const phPoolDecks = [
  [-50, 65, 18, 9],
  [21, 59, 18, 10],
];

function planetHollywood(out, detail) {
  const plaster = color('#d8d3c7');
  const silvery = color('#bfc0b8');
  const paleStone = color('#e5decc');
  const cornice = color('#d3c3a4');
  const concrete = color('#bbb7ab');
  const roofDeck = color('#b3ada0');
  const shade = color('#7c7a6c');
  const westMetal = color('#49565a');
  const portalGlass = color('#2c434e');
  const portalTrim = color('#a7afa9');
  const blueGlass = color('#586e7d');
  const lightGlass = color('#8498a0');
  const pool = color('#4d9098');

  function face(slot, points, direction, tint) {
    if (normalFor(...points.slice(0, 3)).reduce((sum, n, i) => sum + n * direction[i], 0) < 0)
      points.reverse();
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }
  function cap(rings, y, tint, sign = 1) {
    const points = rings.flat();
    const holes = [];
    let before = 0;
    for (const ring of rings.slice(0, -1)) {
      before += ring.length;
      holes.push(before);
    }
    const indices = earcut(points.flat(), holes, 2);
    for (let i = 0; i < indices.length; i += 3) {
      const triangle = indices.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
      if (normalFor(...triangle)[1] * sign < 0) triangle.reverse();
      out.addTriangle(
        'roof',
        'palette:#ffffff',
        triangle,
        [0, sign, 0],
        triangle.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }
  function hotelElevation(point, n, span, low, high, kind, i) {
    if (span < (kind === 'tower' ? 4.4 : 1.65)) return;
    const main = kind === 'tower';
    const streetSide = n[2] > 0.3;
    const upper = high - (main ? 18.8 : 15.5);
    const groups = Math.max(1, Math.round(span / (detail ? 9.3 : 17.6)));
    const sootGlass = color('#405361');
    const panel = (a, b, bottom, top, depth, slot, tint) => {
      face(
        slot,
        [
          point(a, bottom, depth),
          point(b, bottom, depth),
          point(b, top, depth),
          point(a, top, depth),
        ],
        n,
        tint,
      );
    };
    const arch = (left, right, bottom, top) => {
      const spring = top - 0.94;
      panel(left, right, bottom, spring, 0.13, 'glass', sootGlass);
      const p = [
        point(left, spring, 0.13),
        point(right, spring, 0.13),
        point((left + right) / 2, top, 0.13),
      ];
      if (normalFor(...p).reduce((sum, v, j) => sum + v * n[j], 0) < 0) p.reverse();
      out.addTriangle(
        'glass',
        'palette:#ffffff',
        p,
        normalFor(...p),
        [
          [0, 0],
          [1, 0],
          [0.5, 1],
        ],
        sootGlass,
      );
    };
    if (!main && span < 4.4) {
      // The smaller wing's curved ends carry the same tall heads as their flat faces.
      arch(0.22, 0.78, upper + 0.65, high - 2.7);
      if (detail) {
        for (let y = low + 2.05; y < upper - 1.2; y += 3.1) {
          panel(0.23, 0.77, y, y + 1.48, 0.1, 'glass', blueGlass);
        }
        panel(0.006, 0.994, upper - 0.55, upper + 0.33, 0.23, 'trim', paleStone);
      } else if (i % 2 === 0) {
        panel(0.25, 0.75, low + 10.25, upper - 0.88, 0.1, 'glass', blueGlass);
      }
      return;
    }
    for (let j = 0; j < groups; j++) {
      const a = (j + 0.2) / groups;
      const b = (j + 0.8) / groups;
      const center = (a + b) / 2;
      const gap = 0.085 / groups;
      const darkBend = main && ((i === 27 && j === groups - 1) || (i === 28 && j === 0));
      if (main || !detail) {
        panel(a, b, low + 10.25, upper - 0.88, 0.1, 'glass', darkBend ? sootGlass : blueGlass);
        if (!darkBend)
          panel(center - gap, center + gap, low + 10.17, upper - 0.73, 0.24, 'trim', paleStone);
        if (detail) {
          for (let y = low + 13.1; y < upper - 2.1; y += 4.8)
            panel(a, b, y, y + 0.21, 0.19, 'trim', darkBend ? blueGlass : silvery);
        }
      } else {
        for (let y = low + 2.05; y < upper - 1.2; y += 3.1) {
          panel(a, center - gap, y, y + 1.48, 0.1, 'glass', blueGlass);
          panel(
            center + gap,
            b,
            y,
            y + 1.48,
            0.1,
            'glass',
            (j + i) % 4 === 0 ? lightGlass : blueGlass,
          );
        }
      }
      if (streetSide || detail) {
        if (detail && !darkBend) {
          arch(a, center - gap, upper + 0.65, high - 2.7);
          arch(center + gap, b, upper + 0.65, high - 2.7);
        } else arch(a, b, upper + 0.65, high - 2.7);
      }
    }
    panel(0.002, 0.998, upper - 0.55, upper + 0.33, 0.23, 'trim', paleStone);
    panel(0.002, 0.998, high - 1.83, high - 0.96, 0.26, 'trim', cornice);
  }
  // The mall's three mapped exterior entrances lie on these existing lower ring edges.
  // The southernmost bay wraps the shared corner without intruding into the approach.
  const westPortals = new Map([
    [217, { left: 0.278, right: 0.718, bottom: 6.3, divider: true }],
    [227, { left: 0.39, right: 0.632, bottom: 6.5, divider: true }],
    [162, { left: 0.948, right: 1, bottom: 6.55, divider: false }],
    [163, { left: 0, right: 0.115, bottom: 6.55, divider: false }],
  ]);
  function walls(rings, low, high, tint, kind) {
    for (const ring of rings)
      for (let i = 0; i < ring.length; i++) {
        const [x0, z0] = ring[i],
          [x1, z1] = ring[(i + 1) % ring.length];
        const dx = x1 - x0,
          dz = z1 - z0,
          span = Math.hypot(dx, dz);
        if (span < 0.0001) continue;
        const n = [dz / span, 0, -dx / span];
        const point = (t, y, offset = 0.022) => [
          x0 + t * dx + n[0] * offset,
          y,
          z0 + t * dz + n[2] * offset,
        ];
        const wall = (a, b, bottom, top, slot, coat) => {
          if (b <= a) return;
          face(
            slot,
            [point(a, bottom, 0), point(b, bottom, 0), point(b, top, 0), point(a, top, 0)],
            n,
            coat,
          );
        };
        const west = ring === phPodium[0][0] && i >= 40 && i <= 109;
        const portal = ring === phLower[0][0] ? westPortals.get(i) : undefined;
        if (portal) {
          const { left, right, bottom, divider } = portal;
          const head = bottom + 3.9;
          wall(0, left, low, high, 'wall', tint);
          wall(right, 1, low, high, 'wall', tint);
          wall(left, right, low, bottom, 'wall', tint);
          wall(left, right, head, head + 0.28, 'trim', portalTrim);
          wall(left, right, head + 0.28, high, 'wall', tint);
          if (divider) {
            const mid = (left + right) / 2;
            const half = 0.055 / span;
            wall(left, mid - half, bottom, head, 'glass', portalGlass);
            wall(mid - half, mid + half, bottom, head, 'trim', portalTrim);
            wall(mid + half, right, bottom, head, 'glass', portalGlass);
          } else wall(left, right, bottom, head, 'glass', portalGlass);
        } else wall(0, 1, low, high, 'wall', west ? westMetal : tint);
        if (kind === 'tower' || kind === 'wing') {
          hotelElevation(point, n, span, low, high, kind, i);
          continue;
        }
        // The documented charcoal cladding is continuous across the short curved faces.
        if (west) continue;
        if (!detail || kind !== 'gallery' || span < 3.05 || (z0 + z1) / 2 < 48) continue;
        const windows = Math.floor(span / 5.5);
        if (windows === 0) continue;
        {
          const windowBottom = low + 1.98;
          const windowTop = high - 2.1;
          for (let j = 0; j < windows; j++) {
            const a = (j + 0.19) / windows,
              b = (j + 0.81) / windows;
            if (portal && a < portal.right && b > portal.left) continue;
            face(
              'glass',
              [
                point(a, windowBottom),
                point(b, windowBottom),
                point(b, windowTop),
                point(a, windowTop),
              ],
              n,
              (i + j) % 4 === 0 ? lightGlass : blueGlass,
            );
          }
        }
        if (kind === 'gallery') {
          face(
            'trim',
            [
              point(0.002, high - 1.2, 0.038),
              point(0.998, high - 1.2, 0.038),
              point(0.998, high - 0.73, 0.038),
              point(0.002, high - 0.73, 0.038),
            ],
            n,
            silvery,
          );
        }
      }
  }
  function shell(rings, low, high, tint, cover, kind) {
    walls(rings, low, high, tint, kind);
    cap(rings, high, cover);
  }
  for (const rings of phPodium) {
    if (detail) {
      shell(rings, phClearance, 20 + phDatumCorrection, concrete, roofDeck, 'gallery');
      cap(rings, phClearance, shade, -1);
    } else shell(rings, phGround, 20 + phDatumCorrection, concrete, roofDeck);
  }
  if (detail) for (const rings of phLower) walls(rings, phGround, phClearance, concrete, 'gallery');

  shell([phMain], 19.92 + phDatumCorrection, 118.9 + phDatumCorrection, plaster, silvery, 'tower');
  for (const wing of phWings)
    for (const rings of wing)
      shell(rings, 19.91 + phDatumCorrection, 80 + phDatumCorrection, plaster, silvery, 'wing');

  if (detail)
    for (const [x, z, w, d] of phPoolDecks) {
      block(
        out,
        x,
        z,
        w + 1.9,
        d + 1.5,
        19.99 + phDatumCorrection,
        20.31 + phDatumCorrection,
        '#c8bca4',
        { slot: 'stone', chamfer: 1.9 },
      );
      const waterRects = [
        [x - w / 2, z - d / 2],
        [x + w / 2, z - d / 2],
        [x + w / 2, z + d / 2],
        [x - w / 2, z + d / 2],
      ];
      face(
        'glass',
        waterRects.map(([x, z]) => [x, 20.325 + phDatumCorrection, z]),
        [0, 1, 0],
        pool,
      );
    }
}

// Named Elara layer-2 ring and its separate occupied ground below the mall roof.
const elaraGround = [
  [-77.69, -35.806],
  [-63.319, -36.017],
  [-61.756, -36.029],
  [-61.386, -36.032],
  [-61.386, -35.933],
  [-46.999, -36.045],
  [-35.49, -48.754],
  [-35.861, -48.754],
  [-35.704, -48.927],
  [-34.007, -51.401],
  [-33.571, -51.391],
  [-12.711, -53.549],
  [71.212, -52.59],
  [71.212, -47.795],
  [89.674, -48.034],
  [89.665, -48.196],
  [90.216, -48.204],
  [89.987, -52.329],
  [95.669, -52.111],
  [95.429, 9.992],
  [87.08, 9.992],
  [87.08, 8.243],
  [86.557, 8.248],
  [86.557, 8.074],
  [62.716, 8.31],
  [62.716, 6.313],
  [62.34, 6.323],
  [62.34, 6.155],
  [44.143, 6.628],
  [44.383, -20.221],
  [19.537, -20.463],
  [19.42, -20.46],
  [18.026, -19.067],
  [12.782, -23.357],
  [8.44, -25.528],
  [2.892, -27.217],
  [-2.173, -28.182],
  [-7.48, -28.423],
  [-12.546, -27.941],
  [-17.853, -26.735],
  [-22.678, -24.805],
  [-21.954, -22.392],
  [-31.844, -20.704],
  [-40.683, -19.987],
  [-46.04, -20.22],
  [-57.549, -22.378],
  [-67.14, -25.975],
  [-73.614, -29.092],
  [-73.614, -28.933],
  [-74.059, -29.147],
  [-74.059, -26.976],
  [-77.69, -26.976],
];
const elaraBlade = [
  [-77.69, -35.806],
  [-61.756, -36.04],
  [-61.386, -36.032],
  [-61.386, -35.933],
  [-46.999, -36.045],
  [-35.49, -48.754],
  [-35.861, -48.754],
  [-35.704, -48.927],
  [-44.122, -48.927],
  [-44.122, -51.631],
  [-33.571, -51.391],
  [-12.711, -53.549],
  [71.212, -52.59],
  [71.212, -47.795],
  [89.674, -48.034],
  [89.665, -48.196],
  [90.216, -48.204],
  [89.987, -52.329],
  [95.669, -52.111],
  [95.429, 9.992],
  [87.08, 9.992],
  [87.08, 8.243],
  [86.557, 8.248],
  [86.557, 8.074],
  [62.716, 8.31],
  [62.716, 6.313],
  [62.34, 6.323],
  [62.34, 6.155],
  [44.143, 6.628],
  [44.383, -20.221],
  [19.537, -20.463],
  [19.42, -20.46],
  [18.026, -19.067],
  [12.782, -23.357],
  [8.44, -25.528],
  [2.892, -27.217],
  [-2.173, -28.182],
  [-7.48, -28.423],
  [-12.546, -27.941],
  [-17.853, -26.735],
  [-22.678, -24.805],
  [-21.954, -22.392],
  [-31.844, -20.704],
  [-40.683, -19.987],
  [-46.04, -20.22],
  [-57.549, -22.378],
  [-67.14, -25.975],
  [-73.614, -29.092],
  [-73.614, -28.933],
  [-74.059, -29.147],
  [-74.059, -26.976],
  [-77.69, -26.976],
];
const elaraCrown = [
  {
    ring: [
      [-62, -35.809],
      [-60.583, -35.83],
      [-60.22, -35.822],
      [-60.22, -35.725],
      [-46.106, -35.835],
      [-34.816, -48.303],
      [-35.18, -48.303],
      [-35.026, -48.472],
      [-35.745, -48.472],
      [-35.49, -48.754],
      [-35.861, -48.754],
      [-35.704, -48.927],
      [-43.284, -48.927],
      [-43.284, -51],
      [-37.788, -51],
      [-32.933, -50.89],
      [-31.866, -51],
      [-27, -51],
      [-27, -26],
      [-62, -26],
    ],
    top: 181.2,
  },
  {
    ring: [
      [-12, -50],
      [63, -50],
      [63, -28],
      [-1.218, -28],
      [-2.173, -28.182],
      [-7.48, -28.423],
      [-11.926, -28],
      [-12, -28],
    ],
    top: 183,
  },
];

function elaraCap(out, ring, y, tint) {
  const idx = earcut(ring.flat());
  for (let i = 0; i < idx.length; i += 3) {
    const p = idx.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]);
    if (normalFor(...p)[1] < 0) p.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      p,
      [0, 1, 0],
      p.map(([x, , z]) => [x, z]),
      color(tint),
    );
  }
}

function elaraShell(out, ring, bottom, top, tint, slot, tower, detail) {
  const outline = ring.toReversed();
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const p = [
      [a[0], bottom, a[1]],
      [b[0], bottom, b[1]],
      [b[0], top, b[1]],
      [a[0], top, a[1]],
    ];
    const normal = normalFor(...p);
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const broad = tower && Math.abs(normal[2]) > 0.62 && width > 3;
    const plaza = !tower && bottom > -1 && normal[2] > 0.58 && (a[0] + b[0]) / 2 > -57;
    const shade = broad ? (normal[2] > 0 ? '#53798f' : '#6c8a9b') : plaza ? '#627a85' : tint;
    quad(out, plaza ? 'glass' : slot, p, normal, color(shade));
    if (!detail || !tower || width < 3.7) continue;
    const at = (t, y, depth) => [
      a[0] + t * (b[0] - a[0]) + normal[0] * depth,
      y,
      a[1] + t * (b[1] - a[1]) + normal[2] * depth,
    ];
    const floors = 30;
    for (let floor = 1; floor < floors; floor++) {
      const y = bottom + ((top - bottom) * floor) / floors;
      quad(
        out,
        'trim',
        [at(0, y, 0.044), at(1, y, 0.044), at(1, y + 0.29, 0.044), at(0, y + 0.29, 0.044)],
        normal,
        color('#96a9af'),
      );
    }
    const bays = Math.max(1, Math.round(width / 3.7));
    for (let k = 1; k < bays; k++) {
      const u = k / bays,
        w = 0.054 / width;
      quad(
        out,
        'trim',
        [
          at(u - w, bottom, 0.051),
          at(u + w, bottom, 0.051),
          at(u + w, top, 0.051),
          at(u - w, top, 0.051),
        ],
        normal,
        color('#748f9e'),
      );
    }
  }
  elaraCap(out, outline, top, tower ? '#919b9b' : '#a7a6a0');
}

function elara(out, detail) {
  if (detail) {
    elaraShell(out, elaraGround, -2, 3.7, '#92998f', 'stone', false, false);
    elaraShell(out, elaraGround, 3.7, 17.8, '#a1a9a8', 'stone', false, false);
    elaraShell(out, elaraGround, 17.8, 20.1, '#aeb9b8', 'trim', false, false);
  } else elaraShell(out, elaraGround, -2, 20.1, '#a0a9a8', 'stone', false, false);
  elaraShell(out, elaraBlade, 20.1, 176.7, '#7491a0', 'glass', true, detail);
  for (const { ring, top } of elaraCrown)
    elaraShell(out, ring, 176.66, top, '#698b9e', 'glass', false, false);

  // The west crest is a long red cladding blade, tapered in plan toward its lower tip.
  // Its proportions, the three fin groups, and their continued dark face seams are approximate.
  const westBlade = [
    [
      83,
      [
        [-77.79, -33.32],
        [-76.8, -33.66],
        [-76.78, -30.18],
        [-77.79, -30.29],
      ],
    ],
    [
      151.9,
      [
        [-77.95, -36.26],
        [-70.67, -36.27],
        [-70.65, -26.64],
        [-77.95, -26.76],
      ],
    ],
    [
      183,
      [
        [-77.92, -36.34],
        [-66.84, -36.38],
        [-66.79, -26.54],
        [-77.92, -26.63],
      ],
    ],
  ];
  const bladeColor = ['#a13f32', '#73312e', '#a54235', '#c85b46'];
  for (let layer = 1; layer < westBlade.length; layer++) {
    const [lowY, low] = westBlade[layer - 1];
    const [highY, high] = westBlade[layer];
    for (let j = 0; j < low.length; j++) {
      const k = (j + 1) % low.length;
      const pos = ([x, z], y) => [x, y, z];
      const points = [
        pos(low[k], lowY),
        pos(low[j], lowY),
        pos(high[j], highY),
        pos(high[k], highY),
      ];
      quad(out, 'trim', points, normalFor(...points), color(bladeColor[j]));
    }
  }
  for (const [index, tint] of [
    [0, '#73312e'],
    [2, '#b75d47'],
  ]) {
    const [y, ring] = westBlade[index];
    const points = ring.map(([x, z]) => [x, y, z]);
    if (index === 2) points.reverse();
    quad(out, 'trim', points, normalFor(...points), color(tint));
  }

  const trim = { slot: 'trim' };
  for (const y of [154.8, 159.8, 164.8, 169.8]) {
    block(out, -70.25, -36.7, 16.75, 2.15, y, y + 0.63, '#c3c2b6', trim);
    block(out, -71.75, -26.51, 13.35, 1.78, y + 0.025, y + 0.64, '#d2cbbd', trim);
  }
  for (const { x, z, seam, first } of [
    { x: 27.28, z: -19.73, seam: -20.4, first: 146.25 },
    { x: 70.63, z: 8.86, seam: 8.3, first: 149.83 },
  ]) {
    for (let i = 0; i < 3; i++) {
      const y = first + 4.8 * i;
      block(out, x, z, 12.6, 2.04, y, y + 0.62, '#c4c9c8', trim);
    }
    block(out, x, seam + 0.12, 0.68, 0.24, 26.0, first - 0.2, '#365268', { slot: 'glass' });
  }
}

// Retained W27897911 plan in metres east and south of the hotel anchor.
const poloFooting = [
  [-45.18, 31.414, -0.721],
  [-43.749, -31.069, -0.914],
  [-25.171, -30.604, -1.117],
  [-25.654, -11.545, -1.031],
  [22.589, -10.566, -1.601],
  [23.072, -30.104, -1.613],
  [41.651, -29.64, -1.869],
  [40.22, 33.085, -1.647],
  [21.642, 32.62, -1.449],
  [22.124, 13.08, -1.518],
  [-26.118, 11.856, -0.946],
  [-26.601, 31.878, -0.914],
];
const poloShaft = [
  [-44.321, 30.595],
  [-42.928, -30.208],
  [-26.032, -29.786],
  [-26.515, -10.723],
  [23.408, -9.709],
  [23.891, -29.243],
  [40.792, -28.821],
  [39.399, 32.224],
  [22.502, 31.801],
  [22.985, 12.262],
  [-26.938, 10.995],
  [-27.42, 31.018],
];
const poloLocal = ([east, south], y) => [south, y, -east];
const poloDeck = 63.1;

function poloWall(out, a, b, baseA, baseB, top, slot, tint) {
  const points = [poloLocal(a, baseA), poloLocal(b, baseB), poloLocal(b, top), poloLocal(a, top)];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(tint));
  return normal;
}

function poloBalconyBays(out, a, b, normal, detail) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const bays = Math.max(1, Math.round(length / 10.8));
  const [ax, , az] = poloLocal(a, 0);
  const [bx, , bz] = poloLocal(b, 0);
  const full = detail === true;
  const skip = detail ? 1 : 7;
  const at = (u, y, depth) => [
    ax + (bx - ax) * u + normal[0] * depth,
    y,
    az + (bz - az) * u + normal[2] * depth,
  ];
  const panel = (a, b, low, high, depth, material, tint) =>
    quad(
      out,
      material,
      [at(a, low, depth), at(b, low, depth), at(b, high, depth), at(a, high, depth)],
      normal,
      color(tint),
    );
  const face = (points, material, tint) =>
    quad(out, material, points, normalFor(...points), color(tint));

  for (let bay = 0; bay < bays; bay++) {
    const u = (part) => (bay + part) / bays;
    if (!detail) panel(u(0.31), u(0.69), 6.75, 60.86, 0.029, 'glass', '#8d9288');
    for (let floor = 0; floor <= 20; floor += skip) {
      const y = 6.48 + floor * 2.56;
      const start = u(0.323),
        end = u(0.677);
      const balcony = full ? 0.96 : detail ? 0.7 : 0.37;
      if (full) {
        const paneTop = Math.min(60.86, y + 2.16);
        panel(start, end, y + 0.27, paneTop, 0.031, 'glass', '#52605d');
        for (const [left, right] of [
          [0.11, 0.27],
          [0.73, 0.89],
        ]) {
          panel(
            u(left),
            u(right),
            y + 0.64,
            Math.min(paneTop - 0.1, y + 1.95),
            0.033,
            'glass',
            '#566562',
          );
        }
      } else if (detail) {
        panel(u(0.157), u(0.843), y + 0.53, y + 1.96, 0.035, 'glass', '#56635f');
      }
      const f = [
        at(start, y, -0.013),
        at(end, y, -0.013),
        at(u(0.622), y, balcony),
        at(u(0.378), y, balcony),
      ];
      const t = [
        at(start, y + 0.27, -0.013),
        at(end, y + 0.27, -0.013),
        at(u(0.622), y + 0.27, balcony),
        at(u(0.378), y + 0.27, balcony),
      ];
      if (full || !detail || floor % 7 === 0) face(t.toReversed(), 'trim', '#e4d5ba');
      face([f[3], f[2], t[2], t[3]], 'trim', '#ddc3a5');
      if (full) {
        face(f, 'trim', '#ba9d82');
        face([f[2], f[1], t[1], t[2]], 'trim', '#e2c3a2');
        face([f[0], f[3], t[3], t[0]], 'trim', '#e2c3a2');
        panel(u(0.384), u(0.616), y + 0.27, y + 0.93, balcony - 0.074, 'glass', '#7a7b6d');
      }
    }
  }
}

function poloLobbyWindows(out, a, b, normal, detail) {
  const [ax, , az] = poloLocal(a, 0);
  const [bx, , bz] = poloLocal(b, 0);
  const panes = detail ? 11 : 7;
  const at = (u, y, d = 0.053) => [
    ax + (bx - ax) * u + normal[0] * d,
    y,
    az + (bz - az) * u + normal[2] * d,
  ];
  for (let i = 0; i < panes; i++) {
    const left = (i + 0.16) / panes,
      right = (i + 0.84) / panes;
    quad(
      out,
      'glass',
      [at(left, 2.14), at(right, 2.14), at(right, 4.81), at(left, 4.81)],
      normal,
      color('#677773'),
    );
    if (detail) {
      const edge = (left + right) / 2;
      quad(
        out,
        'trim',
        [
          at(edge - 0.0016, 2.14, 0.086),
          at(edge + 0.0016, 2.14, 0.086),
          at(edge + 0.0016, 4.81, 0.086),
          at(edge - 0.0016, 4.81, 0.086),
        ],
        normal,
        color('#dbccb7'),
      );
    }
  }
}

function polo(out, detail) {
  const footing = poloFooting.toReversed();
  for (const [i, a] of footing.entries()) {
    const b = footing[(i + 1) % footing.length];
    const westFront = a[0] < -40 && b[0] < -40;
    poloWall(out, a, b, a[2], b[2], 1.8, 'foundation', '#b4a393');
    const normal = poloWall(out, a, b, 1.8, 1.8, 5.6, 'wall', westFront ? '#cdbca4' : '#c7b19d');
    if (westFront) poloLobbyWindows(out, a, b, normal, detail);
  }
  elaraCap(
    out,
    footing.map(([e, s]) => [s, -e]),
    5.6,
    '#cbb8a4',
  );

  const shaft = poloShaft.toReversed();
  for (const [i, a] of shaft.entries()) {
    const b = shaft[(i + 1) % shaft.length];
    const n = poloWall(out, a, b, 5.6, 5.6, 61.6, 'wall', '#decbb0');
    poloBalconyBays(out, a, b, n, detail);
    poloWall(out, a, b, 61.6, 61.6, poloDeck, 'trim', '#d9c5af');
  }
  elaraCap(
    out,
    shaft.map(([e, s]) => [s, -e]),
    poloDeck,
    '#cbc0b1',
  );
  block(out, -9.5, 33.5, 15, 8.4, poloDeck, 65.2, '#cebdab', { slot: 'roof', chamfer: 0.7 });
  block(out, -9.5, 33.5, 10, 6.2, 65.2, 67.06, '#cbb9a9', { slot: 'roof', chamfer: 0.7 });
  block(out, 9.5, -33, 15, 7.5, poloDeck, 64.5, '#ccbba8', { slot: 'roof', chamfer: 0.7 });
  if (detail) {
    block(out, 1, -0.5, 8.8, 16, poloDeck, 63.24, '#e2ddd0', { slot: 'roof', chamfer: 0.9 });
    block(out, 1, -0.5, 6.9, 14.2, 63.24, 63.29, '#5696aa', { slot: 'glass', chamfer: 0.8 });
    for (const east of detail === true ? [-6, -2, 2, 6] : [-4, 4]) {
      for (const [south, post] of [
        [7.55, east - 0.86],
        [7.55, east + 0.86],
        [9.2, east - 0.86],
        [9.2, east + 0.86],
      ]) {
        block(out, south, post, 0.15, 0.15, poloDeck, poloDeck + 1.9, '#e0cfb1', { slot: 'trim' });
      }
      block(out, 8.38, east, 2.2, 2.25, poloDeck + 1.88, poloDeck + 2.12, '#42738b', {
        slot: 'roof',
        chamfer: 0.16,
      });
    }
  }
}

// Retained Grand Chateau podium and three-wing plan, metres east and south of the placement anchor.
const chateauFooting = [
  [-27.602, 2.29, -1.287],
  [-27.37, -9.307, -1.465],
  [-18.397, -18.28, -1.618],
  [45.953, -18.83, -1.697],
  [60.536, -18.874, -1.697],
  [60.69, -18.405, -1.696],
  [62.133, -18.878, -1.697],
  [62.331, -18.879, -1.697],
  [71.161, -10.746, -1.545],
  [70.921, 64.048, -1.24],
  [58.215, 76.754, -1.216],
  [-7.167, 76.993, -0.706],
  [-11.508, 72.17, -0.669],
  [-18.276, 72.17, -0.629],
  [-27.366, 62.847, -0.621],
  [-27.366, 51.722, -0.685],
  [-10.721, 35.318, -0.935],
  [-10.721, 28.795, -0.992],
  [-9.121, 28.795, -0.992],
  [-9.121, 24.495, -1.011],
  [-10.721, 24.495, -1.011],
  [-10.721, 18.902, -1.087],
  [-10.645, 18.82, -1.087],
  [-10.721, 18.748, -1.087],
  [-10.721, 18.206, -1.087],
  [-11.58, 17.396, -1.087],
  [-11.601, 16.71, -1.087],
  [-12.285, 16.731, -1.087],
];
const chateauTower = [
  [-24.466, -5.134],
  [-24.035, -8.803],
  [-16.372, -16.001],
  [-3.048, -15.767],
  [70.94, 56.539],
  [70.94, 61.64],
  [63.05, 69.299],
  [50.216, 69.532],
  [23.219, 42.535],
  [-3.052, 69.536],
  [-16.59, 69.536],
  [-24.04, 61.621],
  [-24.457, 58.906],
  [5.375, 27.618],
];
const chateauLocal = ([east, south], y) => [-east, y, -south];
const chateauPodium = 17;
const chateauDeck = 116;

function chateauWall(out, a, b, baseA, baseB, top, slot, tint) {
  const points = [
    chateauLocal(a, baseA),
    chateauLocal(b, baseB),
    chateauLocal(b, top),
    chateauLocal(a, top),
  ];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(tint));
  return normal;
}

function chateauWindows(out, a, b, n, detail) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (length < 3.5) return;
  const bays = Math.max(1, Math.round(length / 5.7));
  const [ax, , az] = chateauLocal(a, 0);
  const [bx, , bz] = chateauLocal(b, 0);
  const at = (u, y, offset) => [
    ax + (bx - ax) * u + n[0] * offset,
    y,
    az + (bz - az) * u + n[2] * offset,
  ];
  const panel = (left, right, low, high, offset, slot, tint) => {
    const points = [
      at(left, low, offset),
      at(right, low, offset),
      at(right, high, offset),
      at(left, high, offset),
    ];
    quad(out, slot, points, n, color(tint));
  };
  for (let i = 0; i < bays; i++) {
    const left = (i + 0.19) / bays;
    const right = (i + 0.81) / bays;
    panel(left, right, 18.8, 112, 0.044, 'glass', i % 3 === 0 ? '#6f9290' : '#748886');
    if (detail)
      panel(
        (left + right) / 2 - 0.012 / bays,
        (left + right) / 2 + 0.012 / bays,
        18.8,
        112,
        0.06,
        'trim',
        '#c0baab',
      );
  }
  for (let floor = 1; floor <= 31; floor += detail ? 1 : 5) {
    const y = 18.8 + floor * 2.94;
    panel(0.035, 0.965, y, y + 0.23, 0.08, 'trim', '#d9cfb8');
  }
}

function chateau(out, detail) {
  const draw = (points, slot, tint) => {
    quad(out, slot, points, normalFor(...points), color(tint));
  };
  const facade = (a, b) => {
    const d = [b[0] - a[0], b[1] - a[1]];
    const size = Math.hypot(...d);
    const at = (u, y, offset = 0) =>
      chateauLocal(
        [a[0] + d[0] * u - (d[1] / size) * offset, a[1] + d[1] * u + (d[0] / size) * offset],
        y,
      );
    const panel = (u, v, low, high, offset, slot, tint) => {
      draw(
        [at(u, low, offset), at(v, low, offset), at(v, high, offset), at(u, high, offset)],
        slot,
        tint,
      );
    };
    const ledge = (u, v, low, high, depth, slot, tint) => {
      panel(u, v, low, high, depth, slot, tint);
      draw([at(u, high), at(u, high, depth), at(v, high, depth), at(v, high)], slot, tint);
      draw([at(u, low), at(v, low), at(v, low, depth), at(u, low, depth)], slot, tint);
      draw([at(u, low), at(u, low, depth), at(u, high, depth), at(u, high)], slot, tint);
      draw([at(v, low, depth), at(v, low), at(v, high), at(v, high, depth)], slot, tint);
    };
    return { at, panel, ledge, size };
  };

  const footing = chateauFooting.toReversed();
  for (const [i, a] of footing.entries()) {
    const b = footing[(i + 1) % footing.length];
    chateauWall(out, a, b, a[2], b[2], 1.4, 'foundation', '#bdb2a0');
    chateauWall(out, a, b, 1.4, 1.4, 5.8, 'wall', '#d2c4ad');
    chateauWall(out, a, b, 5.8, 5.8, 15.6, 'wall', '#d0c2a9');
    chateauWall(out, a, b, 15.6, 15.6, chateauPodium, 'trim', '#e2d6c0');
    const { panel, ledge } = facade(a, b);
    // The west photo shows individual dark parking openings in a buff podium.
    if (i === 23 || i === 24) {
      const openings = i === 24 ? 6 : 1;
      for (let j = 0; j < openings; j++) {
        const center = (j + 0.5) / openings;
        const half = 0.34 / openings;
        panel(center - half, center + half, 2.9, 4.7, 0.11, 'glass', '#58615a');
        panel(center - half, center + half, 9.3, 11.8, 0.11, 'glass', '#606960');
      }
      panel(0.015, 0.985, 12.07, 12.43, 0.16, 'trim', '#e6d8be');
    }
    if (i !== 8 && i !== 14) continue;
    // OSM entrance nodes anchor these generic, exterior-only threshold bays.
    const mid = i === 8 ? 0.51 : 0.795;
    const half = i === 8 ? 0.37 : 0.17;
    // Native apron controls at each door set the landing tops independently.
    const sill = i === 8 ? 0.585 : 0.92;
    const crown = i === 8 ? 3.28 : 3.4;
    ledge(
      mid - half - 0.025,
      mid + half + 0.025,
      i === 8 ? -0.76 : -0.61,
      sill,
      i === 8 ? 2.18 : 0.66,
      'foundation',
      '#c6b9a3',
    );
    panel(mid - half - 0.04, mid + half + 0.04, sill, crown + 0.28, 0.11, 'trim', '#f1e3c7');
    panel(mid - half, mid + half, sill + 0.07, crown, 0.19, 'glass', '#454f4b');
    panel(mid - 0.012, mid + 0.012, sill + 0.07, crown, 0.26, 'trim', '#b9b39c');
    ledge(
      mid - half - 0.035,
      mid + half + 0.035,
      crown + 0.33,
      crown + 0.64,
      i === 8 ? 1.12 : 0.56,
      'trim',
      '#e6d7b4',
    );
  }
  elaraCap(
    out,
    footing.map(([e, s]) => [-e, -s]),
    chateauPodium,
    '#bead96',
  );

  const shaft = chateauTower.toReversed();
  const offsetRing = (meters) =>
    shaft.map((b, i) => {
      const a = shaft[(i + shaft.length - 1) % shaft.length];
      const c = shaft[(i + 1) % shaft.length];
      const av = [b[0] - a[0], b[1] - a[1]];
      const bv = [c[0] - b[0], c[1] - b[1]];
      const as = Math.hypot(...av);
      const bs = Math.hypot(...bv);
      const an = [-av[1] / as, av[0] / as];
      const bn = [-bv[1] / bs, bv[0] / bs];
      const scale = meters / (1 + an[0] * bn[0] + an[1] * bn[1]);
      return [b[0] + (an[0] + bn[0]) * scale, b[1] + (an[1] + bn[1]) * scale];
    });
  const cornice = offsetRing(0.55);
  const upper = offsetRing(-1.5);
  const ringBand = (from, to, low, high, i, slot, tint) => {
    const j = (i + 1) % shaft.length;
    draw(
      [
        chateauLocal(from[i], low),
        chateauLocal(from[j], low),
        chateauLocal(to[j], high),
        chateauLocal(to[i], high),
      ],
      slot,
      tint,
    );
  };
  for (const [i, a] of shaft.entries()) {
    const b = shaft[(i + 1) % shaft.length];
    const normal = chateauWall(out, a, b, chateauPodium, chateauPodium, 114.35, 'wall', '#e8ddc6');
    const { panel, size } = facade(a, b);
    if (size < 13) {
      if (detail) chateauWindows(out, a, b, normal, detail);
      else if (size >= 3.5) panel(0.29, 0.71, 20, 112, 0.1, 'glass', '#596661');
    } else {
      // Broad cream masonry fields, punched bays and isolated darker corner stacks.
      const bays = Math.round(size / (detail ? 4 : 8.5));
      for (let j = 0; j < bays; j++) {
        const mid = (j + 0.5) / bays;
        const isStack = j === 0 || j === bays - 1;
        const half = (isStack ? 0.29 : 0.24) / bays;
        if (isStack) {
          for (const [low, high] of [
            [18.5, 48.5],
            [50.2, 94.9],
            [96.7, 112.1],
          ]) {
            panel(mid - half, mid + half, low, high, 0.1, 'glass', '#596661');
          }
          continue;
        }
        const stride = detail ? 1 : 10;
        for (let floor = 0; floor < 31; floor += stride) {
          const y = 19.1 + floor * 2.99;
          if (Math.abs(y - 49) < 1.05 || Math.abs(y - 95.8) < 1.05) continue;
          panel(mid - half, mid + half, y, y + (detail ? 1.49 : 2.3), 0.09, 'glass', '#626d65');
        }
      }
    }
    for (const y of detail ? [49, 95.8] : [95.8]) {
      ringBand(shaft, cornice, y, y + 0.18, i, 'trim', '#f1e6ce');
      ringBand(cornice, shaft, y + 0.18, y + 0.43, i, 'trim', '#efe2c7');
    }
    ringBand(shaft, cornice, 114.35, 114.64, i, 'trim', '#eadcc1');
    ringBand(cornice, cornice, 114.64, chateauDeck, i, 'trim', '#f1e6ce');
    ringBand(cornice, upper, chateauDeck, 121.6, i, 'roof', '#8bb1a1');

    // Pale dormer surrounds sit conformally on the sloping green crown.
    if (size >= 7) {
      const rim = facade(cornice[i], cornice[(i + 1) % shaft.length]);
      const crest = facade(upper[i], upper[(i + 1) % shaft.length]);
      const at = (u, y, offset) => {
        const base = rim.at(u, y, offset);
        const top = crest.at(u, y, offset);
        const t = (y - chateauDeck) / (121.6 - chateauDeck);
        return [base[0] + (top[0] - base[0]) * t, y, base[2] + (top[2] - base[2]) * t];
      };
      const dormers = Math.max(1, Math.round(size / (detail ? 6.5 : 14.5)));
      for (let j = 0; j < dormers; j++) {
        const mid = (j + 0.5) / dormers;
        const w = 1.18 / size;
        const frame = [
          at(mid - w, 116.35, 0.24),
          at(mid + w, 116.35, 0.24),
          at(mid + w, 119.23, 0.24),
          at(mid - w, 119.23, 0.24),
        ];
        draw(frame, 'trim', '#eee0c3');
        out.addTriangle(
          'trim',
          'palette:#ffffff',
          [frame[3], frame[2], at(mid, 120.05, 0.24)],
          normalFor(...frame),
          [
            [0, 0],
            [1, 0],
            [0.5, 1],
          ],
          color('#eee0c3'),
        );
        draw(
          [
            at(mid - w * 0.54, 116.56, 0.34),
            at(mid + w * 0.54, 116.56, 0.34),
            at(mid + w * 0.54, 119.02, 0.34),
            at(mid - w * 0.54, 119.02, 0.34),
          ],
          'glass',
          '#475a53',
        );
      }
    }
  }
  elaraCap(
    out,
    upper.map(([e, s]) => [-e, -s]),
    121.6,
    '#b4b4a0',
  );

  // The crest tapers to the retained approximate mapped peak.
  block(out, -12.1, -29.2, 10.2, 10.2, 121.6, 124.1, '#e4d7bb', { slot: 'wall', chamfer: 2.8 });
  block(out, -12.1, -29.2, 7.8, 7.8, 124.1, 124.95, '#f0e4c9', { slot: 'trim', chamfer: 2.0 });
  block(out, -12.1, -29.2, 5.8, 5.8, 124.95, 127.1, '#dfd1b8', { slot: 'wall', chamfer: 1.55 });
  block(out, -12.1, -29.2, 6.9, 6.9, 127.1, 128, '#b4c0ae', { slot: 'roof', chamfer: 2.6 });
}

export const cityCenterModels = [
  {
    id: 'aria_resort_casino',
    title: 'ARIA Resort & Casino',
    anchor: [-115.1770583, 36.1078194],
    heading: east,
    identity: [
      'Two counterpoised curved wings',
      'Unequal glass tower crests',
      'Sweeping low lobby and porte-cochère',
    ],
    references: [
      ref(
        'https://www.archdaily.com/910977/aria-resort-and-casino-pelli-clarke-pelli-architects',
        'Design photographs and architect’s description of the two opposed curves enclosing an open center.',
      ),
      towerList('Published location and 183-meter maximum height.'),
      ref(
        'https://www.openstreetmap.org/way/52175576',
        'Named mapped podium and separate five occupied tower and connector ways.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      ref(
        'https://aria.mgmresorts.com/content/dam/MGM/aria/property-maps/aria-property-map.pdf',
        'Separate hotel, casino, convention and ground arrival positions.',
      ),
    ],
    streetCamera: { position: [47, 5, 138], lookAt: [-12, 26, 28], fov: 52 },
    mappedFootprint:
      'Retained W52175576 podium and its five W134930088–W134930092 hotel and connector ways.',
    terrainElevation: 647.3,
    terrainBasis:
      'Standard World Explorer at the retained site, using original effective zoom-14 relief.',
    limitations:
      'Mapped podium shells and hotel volumes preserve the native tram station edge, nearby buildings and subgrade deliveries tunnel. Curtain-wall panels and entrances are approximate.',
    build: aria,
  },
  {
    id: 'vdara_hotel_spa',
    title: 'Vdara Hotel & Spa',
    anchor: [-115.17804, 36.10948],
    heading: 0,
    identity: [
      'Three nested curved bands',
      'Roofline stepping from the 174-meter central crescent',
      'Low glazed drop-off in front of the southern bend',
    ],
    references: [
      ref(
        'https://www.rvapc.com/works/vdara-hotel-spa-at-citycenter/',
        'Architect’s project photographs identify the slender profile and three offset volumes.',
      ),
      ref(
        'https://assets.contentstack.io/v3/assets/bltc6ce635bc4868eb2/blt63688ff3e9c84ef2/vdara-property-map.pdf#page=1',
        'Operator level plan distinguishes the covered north-side pedestrian link from the south drop-off.',
      ),
      ref(
        mapSource,
        'Bellagio z15 extract identifies the three mapped tower bands at heights of 174, 165 and 140 meters and the low Vdara polygon.',
        'ODbL-1.0, © OpenStreetMap contributors; Protomaps basemap',
      ),
      ref(
        terrainSource,
        terrainBasis,
        'Mixed open elevation sources, Mapzen / Terrain Tiles and contributors',
      ),
    ],
    limitations:
      'The northern covered-link entry and exterior guest thresholds are approximate. The separate mapped pedestrian connections and tram retain their native geometry.',
    mappedFootprint: {
      outline: vdaraFootprint,
      source: mapSource,
      basis:
        'Projected, rounded outer ring of Protomaps feature 52776578347826 from the checked-in Bellagio extract. The outline follows the occupied hotel and mapped crescent edges, including small internal building-part seams.',
    },
    terrainElevation: 648.61,
    terrainBasis,
    build: vdara,
  },
  {
    id: 'veer_towers',
    title: 'Veer Towers',
    anchor: [-115.17471805, 36.1074054],
    heading: east,
    identity: [
      'Twin towers leaning five degrees in opposite directions',
      'Rectangular shafts with flat outward-shifted crowns',
      'Checkerboards of yellow-tinted glazing',
    ],
    references: [
      ref(
        'https://jahn.studio/work/veer-towers/',
        'Architect’s photographs and published figures describe two 473-foot towers with opposing tilts.',
      ),
      towerList('Published east and west tower points determine the center and offsets.'),
      ref(
        'https://www.openstreetmap.org/way/52134834',
        'East leaning tower ground envelope in the retained viewer map.',
        'ODbL-1.0, © OpenStreetMap contributors',
      ),
      ref(
        'https://www.openstreetmap.org/way/52134835',
        'West leaning tower ground envelope in the retained viewer map.',
        'ODbL-1.0, © OpenStreetMap contributors',
      ),
    ],
    mappedFootprint: {
      outlines: veerFootprints.map((footprint) => footprint.map(veerLocal)),
      source: 'https://www.openstreetmap.org/way/52134834',
      basis:
        'Separate retained zoom-15 building ways 52134834 and 52134835. The exact plan shapes leave the intervening circulation and Crystals shell distinct.',
    },
    terrainElevation: 648.09,
    terrainBasis,
    limitations:
      'Foundation and curtain-wall fit from ordinary World Explorer terrain and map. Approximate exterior passages follow the mapped pedestrian axes beneath the towers. The inclined envelope extends beyond the mapped ground outlines.',
    build: veer,
  },
  {
    id: 'the_shops_at_crystals',
    title: 'The Shops at Crystals',
    anchor: [-115.17444, 36.10806],
    heading: east,
    identity: [
      'Overlapping tilted crystal volumes',
      'Jagged stainless steel roof peaks',
      'Recessed glass retail entry',
    ],
    references: [
      ref(
        'https://libeskind.com/work/crystals-at-citycenter/',
        'Architect’s photographs and description of stainless steel-clad volumes and a spiraling roof.',
      ),
      ref(
        'https://www.openstreetmap.org/way/52134608',
        'Named mall occupied plan and Aria Express station, Skybridge and adjacent Veer ways retained in the standard viewer.',
        'ODbL-1.0, © OpenStreetMap contributors',
      ),
      ref(
        'https://en.wikipedia.org/wiki/The_Shops_at_Crystals',
        'Published Strip-side location and three retail floors.',
        wiki,
      ),
    ],
    streetCamera: { position: [-20, 7, 110], lookAt: [10, 15, 14], fov: 60 },
    mappedFootprint: {
      outline: crystalsCutout.map((point) => {
        const [x, , z] = crystalsLocal(point, 0);
        return [x, z];
      }),
      source: 'https://www.openstreetmap.org/way/52134608',
      basis:
        'Authored mall east of the retained mapped tram station polygon and guideway. The pedestrian bridge and both Veer footprints stay native.',
    },
    terrainElevation: 647.7,
    terrainBasis,
    limitations:
      'Approximate roof facets and storefronts fit the retained mall outline. The podium yields to the mapped skybridge stair and deck route and stays outside the tram station and guideway.',
    build: outward(crystals, { grade: -2 }),
  },
  {
    id: 'waldorf_astoria_las_vegas',
    title: 'Waldorf Astoria Las Vegas',
    anchor: [-115.1743972, 36.1062],
    heading: east,
    identity: [
      'Angular paired glass planes',
      'Muted vertical metal shadow-box pattern',
      'Horizontal sky lobby above a quiet low podium',
    ],
    references: [
      ref(
        'https://www.kpf.com/project/mandarin-oriental-las-vegas',
        'Angular tower, shadow-box curtain wall and 23rd-floor sky lobby in the former Mandarin Oriental.',
      ),
      towerList('Published coordinate and 171-meter skyline reference height.'),
      ref(
        'https://www.openstreetmap.org/way/52194829',
        'Named hotel envelope and neighboring CityCenter outlines.',
        'ODbL-1.0, © OpenStreetMap contributors',
      ),
      ref(
        'https://www.clarkcountynv.gov/adobe/assets/urn%3Aaaid%3Aaem%3A59dfc227-66bc-49f1-8a43-ba828a3ca18b/original/as/paradise-agenda-061323.pdf#page=94',
        'County record places the Waldorf site beside Aria Place and Las Vegas Boulevard.',
      ),
    ],
    mappedFootprint: {
      outline: waldorfPodium.map(waldorfLocal),
      source: 'https://www.openstreetmap.org/way/52194829',
      basis:
        'Inset from the named building way in standard World Explorer zoom-15 map. Attached CityCenter properties are separate ways.',
    },
    terrainElevation: 648.7,
    terrainBasis,
    limitations:
      'The east entrance and sky-lobby bands are approximate. A shallow embedded skirt seats the podium at retained grade, and the southeast podium spans the mapped Harmon Place service tunnel.',
    build: waldorf,
  },
  {
    id: 'cosmopolitan_of_las_vegas',
    title: 'The Cosmopolitan of Las Vegas',
    anchor: [-115.17525, 36.10994],
    heading: east,
    identity: [
      'Two tall balcony-striped hotel towers',
      'Bent Chelsea slab and wider stepped Boulevard tower',
      'Long low glazed podium spanning the site',
    ],
    references: [
      ref(
        'https://arquitectonica.com/architecture/project/cosmopolitan/',
        'Architect’s photographs and description of two blue glass towers over a five-story podium.',
      ),
      ref(
        mapSource,
        'Checked-in Bellagio z15 extract includes the podium and bent tower plans, with mapped tower heights of 184 meters.',
        'ODbL-1.0, © OpenStreetMap contributors; Protomaps basemap',
      ),
      ref(
        terrainSource,
        terrainBasis,
        'Mixed open elevation sources, Mapzen / Terrain Tiles and contributors',
      ),
    ],
    mappedFootprint: {
      outline: cosmoFootprint,
      source: mapSource,
      basis:
        'Projected, rounded outer ring of Protomaps feature 35185584898543 from the checked-in Bellagio extract. Normalized part outlines 35184399986737, 35184844758576 and 35184506884105 informed the tower plans.',
    },
    terrainElevation: 647.08,
    terrainBasis,
    build: cosmopolitan,
  },
  {
    id: 'planet_hollywood_las_vegas',
    title: 'Planet Hollywood Resort & Casino and Miracle Mile Shops',
    anchor: [-115.17139, 36.11],
    heading: west,
    identity: [
      'Pale hotel wings with a symmetrical gold roof trim',
      'Low shopping frontage articulated into glazed bays',
      'Retained round roof and an elevated pool terrace',
    ],
    references: [
      ref(
        'https://www.openstreetmap.org/relation/1606512',
        'Compound casino/mall footprint, two outer seams and central court.',
        'ODbL-1.0 map data',
      ),
      ref(
        'https://www.openstreetmap.org/way/134921373',
        'Retained main hotel and adjacent lower wing outlines.',
        'ODbL-1.0 map data',
      ),
      ref(
        'https://www.skyscrapercenter.com/building/planet-hollywood-las-vegas/10646',
        'Published 118.9 m architectural height.',
      ),
      ref(
        'https://www.miraclemileshopslv.com/wp-content/uploads/2025/03/MMS-25133_A1_Update_to_Ring_Road_Map_Flyer.pdf',
        'Operator confirms the open ring-road court and covered arrivals.',
      ),
      ref(
        'https://www.miraclemileshopslv.com/wp-content/uploads/2026/01/MMS-Lease-Plan-Jan-2026.pdf',
        'Operator diagram distinguishes the hotel, mall and parking.',
      ),

      ref(
        'https://newsroom.caesars.com/Property-Fact-Sheets/Planet-Hollywood-Resort--Casino/default.aspx',
        'Operator exterior imagery and text identify the flanking Miracle Mile complex.',
      ),
      ref(
        'https://www.skyscrapercenter.com/building/wd/10646',
        'The main hotel reaches 118.9 meters.',
      ),
      ref(
        'https://en.wikipedia.org/wiki/Planet_Hollywood_Las_Vegas',
        'Published resort coordinate.',
        wiki,
      ),
    ],
    mappedFootprint:
      'Retained R1606512 casino and mall, the main hotel, and two separately mapped wings. Central courtyard and named driveway approaches are kept open.',
    terrainElevation: 637.8,
    terrainBasis:
      'Normally settled World Explorer grade over retained Protomaps and original effective zoom 13 relief.',
    limitations:
      'Facade detail, recessed vehicle openings and rooftop pools use representative dimensions. Published tower height is 118.9 m. Neighboring structures retain their own basemap geometry.',
    build: planetHollywood,
  },
  {
    id: 'elara_las_vegas',
    title: 'Elara, Las Vegas',
    anchor: [-115.1688194, 36.1085139],
    heading: 0,
    identity: [
      'Broad blue curtain-wall blade',
      'Narrow contrasting end pilasters',
      'Stepped cap above the dark blue envelope',
    ],
    references: [
      ref(
        'https://www.hiltongrandvacations.com/en/resorts-and-destinations/las-vegas/elara-a-hilton-club',
        'Operator’s 2025 aerial shows the broad glass slab behind the shops.',
      ),
      towerList('Published Harmon Avenue coordinate and 183-meter height.'),
      ref(
        'https://www.openstreetmap.org/relation/5342155',
        'Retained named 183 m hotel relation and the separate lower mall context.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
    ],
    mappedFootprint:
      'Retained R5342155 hotel layer above the separate Miracle Mile layer; the hotel ground shape preserves the mapped mall sliver.',
    terrainElevation: 642.95,
    terrainBasis: 'Standard World Explorer site using original effective zoom-14 Mapzen relief.',
    limitations:
      'The glass panel rhythm, crest setbacks and hotel entrance are medium-fi exterior approximations. The separate Miracle Mile relation and its circulation remain native.',
    build: elara,
  },
  {
    id: 'polo_towers',
    title: 'Polo Towers',
    anchor: [-115.1708289, 36.1065322],
    heading: west,
    identity: [
      'Three connected tan hotel volumes',
      'Rounded stacked balcony bays',
      'Flat deck and stepped mechanical crowns',
    ],
    references: [
      ref(
        'https://www.hiltongrandvacations.com/en/resorts-and-destinations/las-vegas',
        'Operator aerial photograph shows rounded stacked bays and the covered drop-off.',
      ),
      ref(
        'https://skyscraperpage.com/b1536/las-vegas/polo-towers',
        'Three connected structures and 220-foot elevator penthouse height.',
      ),
      ref(
        'https://www.coordinatesfinder.com/coordinates/4759-polo-towers-by-diamond-resorts',
        'Published coordinate for the Strip property at 3745 South Las Vegas Boulevard.',
      ),
      ref(
        'https://www.openstreetmap.org/way/27897911',
        'Named retained H-plan of the joined hotel wings. The retained coarse extrusion height is 56 m.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      ref(
        'https://www.hilton.com/en/hotels/lasptgv-hilton-vacation-club-polo-towers-las-vegas/gallery/',
        'Operator exterior photography shows tan massing and rounded stacked balconies.',
      ),
      ref(
        'https://www.hilton.com/en/hotels/lasptgv-hilton-vacation-club-polo-towers-las-vegas/',
        'Operator confirms rooftop pool and observation deck.',
      ),
    ],
    mappedFootprint:
      'Named retained H-shaped hotel W27897911, independently mapped from neighboring retail, garage and roads.',
    terrainElevation: 646.3,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-14 elevation.',
    limitations:
      'Rounded balcony profiles, terrace layout and mechanical crown placements approximate the exterior. The main deck and elevator penthouse use published height dimensions.',
    runtimeDetailLevels: { district: { detail: 2, errorMeters: 1.15 } },
    build: polo,
  },
  {
    id: 'marriott_grand_chateau',
    title: 'Marriott’s Grand Chateau',
    anchor: [-115.1694639, 36.1076889],
    heading: Math.PI,
    identity: [
      'Three spreading cream-colored hotel wings',
      'Stepped flat crowns with broad cornices',
      'Vertical banks of recessed green-blue glazing',
    ],
    references: [
      ref(
        'https://cmdintl.com/projects/marriott-grand-chateau-las-vegas-nv/',
        'Project photographs show the broad hotel wings and pale colors.',
      ),
      ref(
        'https://en.wikipedia.org/wiki/Marriott%27s_Grand_Chateau',
        'Published Harmon Avenue coordinate and three existing wings.',
        wiki,
      ),
      towerList('Published tower location and 128-meter approximate skyline height.'),
      ref(
        'https://www.openstreetmap.org/way/276427203',
        'Named hotel perimeter and 128 m building envelope.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      ref(
        'https://www.openstreetmap.org/way/358923855',
        'Retained three-wing upper outline with 116 m main roof height.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      ref(
        'https://www.openstreetmap.org/way/1421481074',
        'Retained hotel podium with a 17 m mapped extrusion.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      ref(
        'https://ownerservices.marriottvacationclub.com/webcopy/images/resort-map/VG_sitemap.pdf',
        'Operator property plan identifies three built wings, the valley-facing entrance and elevated terraces.',
      ),
      ref(
        'https://www.marriottvacationclubs.com/s/location/1314x000000I9TKAA0/marriotts-grand-chateau',
        'Operator exterior shows a cream envelope, vertical dark glazing and a central octagonal crown with green accents.',
      ),
    ],
    mappedFootprint:
      'Retained W276427203 hotel envelope, W1421481074 podium and W358923855 three-wing upper outline. The East Harmon sidewalks and Planet Hollywood access roads are reserved.',
    terrainElevation: 644.26,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-14 elevation.',
    limitations:
      'Glazing, rooftop terraces and green mechanical crowns are simplified. The 116 m main roof and approximately 128 m central roof peak use mapped envelope heights.',
    build: chateau,
  },
];
