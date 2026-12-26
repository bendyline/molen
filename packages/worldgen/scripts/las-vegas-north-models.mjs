/** North Strip exterior studies. Plans are visual estimates in metres; anchors are approximate. */
import earcut from 'earcut';
import { beam, beamPath, loft, normalFor, radialRing } from './authored-structure-mesh.mjs';
import { block, color, curvedSlab, pavilion, ringTower } from './las-vegas-geometry.mjs';
import { layered } from './layered-faces.mjs';
import { outward } from './outward-faces.mjs';
import { quad } from './structure-mesh.mjs';

const east = Math.PI / 2;
const west = -east;
const ivory = '#dedbd2';
const limestone = '#d3c5aa';
const silver = '#bbc6c8';
const darkGlass = '#536271';
const rose = '#b96f87';
const darkRed = '#aa3938';
const coordinateTable = 'https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Las_Vegas';

const commercial = (url, facts) => ({
  url,
  license: 'Copyright retained; factual reference only',
  facts,
});
const encyclopedia = (url, facts) => ({
  url,
  license: 'CC BY-SA 4.0 text; factual reference only',
  facts,
});
const osm = (url, facts) => ({ url, license: 'ODbL-1.0 map data', facts });

// Retained plan coordinates in metres east and south of the hotel reference point.
const trumpGround = [
  [
    [-49.612, 55.074, -0.696],
    [-49.156, -2.594, -0.908],
    [-42.478, -2.594, -0.924],
    [-42.239, -11.657, -1.001],
    [-31.506, -11.657, -1.013],
    [-31.268, -20.721, -1.102],
    [-20.296, -20.482, -1.973],
    [-20.296, -28.83, -3.824],
    [36.23, -28.591, -1.535],
    [35.514, 58.464, -1.84],
    [35.509, 58.464, -1.84],
    [35.509, 55.556, -1.84],
    [29.209, 55.556, -1.768],
    [29.209, 58.33, -1.768],
    [24.304, 58.225, -1.747],
    [24.304, 61, -1.747],
    [-37.23, 61, -0.836],
    [-37.23, 57.748, -0.836],
    [-43.351, 57.748, -0.772],
    [-43.351, 55.074, -0.772],
  ],
];
const trumpPodium = [
  [
    [-49.633, 57.748],
    [-49.156, -2.594],
    [-42.478, -2.594],
    [-42.239, -11.657],
    [-31.506, -11.657],
    [-31.268, -20.721],
    [-20.296, -20.482],
    [-20.296, -28.83],
    [36.23, -28.591],
    [35.514, 58.464],
    [24.304, 58.225],
    [24.304, 59.3],
    [-37.23, 59.3],
    [-37.23, 57.748],
  ],
];
const trumpCanopy = [
  [
    [-49.633, 57.748],
    [-49.63, 57.4],
    [35.523, 57.4],
    [35.514, 58.464],
    [24.304, 58.225],
    [24.304, 63.711],
    [12.618, 63.472],
    [12.379, 75.875],
    [-26.736, 75.636],
    [-26.736, 63.234],
    [-37.23, 63.234],
    [-37.23, 57.748],
  ],
];
const trumpTower = [
  [-47.669, 8.676],
  [-45.55, 8.676],
  [-45.55, -0.504],
  [-35.665, -0.268],
  [-35.665, -2.151],
  [-26.485, -1.916],
  [-26.485, -3.564],
  [12.822, -3.093],
  [12.822, -1.681],
  [22.472, -1.681],
  [22.472, 0.202],
  [32.358, 0.202],
  [32.358, 9.146],
  [34.241, 9.146],
  [34.241, 19.267],
  [32.358, 19.267],
  [32.358, 28.682],
  [22.472, 28.682],
  [22.237, 30.095],
  [12.587, 30.095],
  [12.587, 31.507],
  [-26.721, 31.271],
  [-26.721, 29.859],
  [-35.9, 29.624],
  [-35.9, 28.212],
  [-45.786, 28.212],
  [-45.786, 18.797],
  [-47.669, 18.797],
];
const trumpCanopyPosts = [
  { e: -22, s: 74.4, halfWidth: 0.74, bottom: -1.075 },
  { e: 8.4, s: 74.4, halfWidth: 0.74, bottom: -1.6 },
];

function trumpCap(out, plan, y, hex, below = false) {
  const idx = earcut(plan.flatMap(([e, s]) => [e, s]));
  const up = below ? -1 : 1;
  for (let i = 0; i < idx.length; i += 3) {
    const points = idx.slice(i, i + 3).map((j) => [plan[j][0], y, plan[j][1]]);
    if (normalFor(...points)[1] * up < 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      [0, up, 0],
      points.map(([x, , z]) => [x, z]),
      color(hex),
    );
  }
}
function trumpWall(out, a, b, low, high, slot, hex) {
  const points = [
    [a[0], low[0], a[1]],
    [b[0], low[1], b[1]],
    [b[0], high, b[1]],
    [a[0], high, a[1]],
  ];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(hex));
  return normal;
}
function trumpBays(out, a, b, n, low, high) {
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (width < 6.8) return;
  const point = (t, y, offset) => [
    a[0] + (b[0] - a[0]) * t + n[0] * offset,
    y,
    a[1] + (b[1] - a[1]) * t + n[2] * offset,
  ];
  const strip = (left, right, bottom, top, offset, hex) =>
    quad(
      out,
      'trim',
      [
        point(left, bottom, offset),
        point(right, bottom, offset),
        point(right, top, offset),
        point(left, top, offset),
      ],
      n,
      color(hex),
    );
  const floors = 54;
  for (let i = 1; i < floors; i++) {
    const y = low + ((high - low) * i) / floors;
    strip(0, 1, y, y + 0.2, 0.04, '#d5b982');
  }
  const bays = Math.max(1, Math.round(width / 3.9));
  for (let i = 1; i < bays; i++) {
    const t = i / bays,
      dt = 0.08 / width;
    strip(t - dt, t + dt, low, high, 0.052, '#c5a770');
  }
}
function trumpInternational(out, detail) {
  const openingY = 7.3,
    podiumTop = 14.75;
  for (const plan of trumpGround) {
    const ring = plan.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const frontage = (a[1] + b[1]) / 2 > 51;
      trumpWall(
        out,
        a,
        b,
        [a[2], b[2]],
        openingY,
        frontage ? 'glass' : 'stone',
        frontage ? '#627479' : '#d0c2ac',
      );

      // Group the arrival doors under the porte-cochere, with a transom
      // above each pair. Keep the drive and the canopy posts clear.
      if (detail && a[1] === 61 && b[1] === 61) {
        const pane = (left, right, bottom, top, d, tint, slot = 'trim') => {
          const z = 61 + d;
          quad(
            out,
            slot,
            [
              [left, bottom, z],
              [right, bottom, z],
              [right, top, z],
              [left, top, z],
            ],
            [0, 0, 1],
            color(tint),
          );
        };
        for (let j = 0; j < 15; j++) {
          const x = -34.6 + j * 4;
          pane(x - 1.84, x + 1.84, -0.75, 4.38, 0.05, '#42555b', 'glass');
          pane(x - 0.067, x + 0.067, -0.74, 4.39, 0.082, '#cbba96');
          pane(x - 1.98, x - 1.79, -0.74, 7.22, 0.084, '#d6caae');
        }
        pane(-36.62, 23.6, 4.33, 4.61, 0.113, '#d8c6a4');
        pane(-36.62, 23.6, 6.78, 7.23, 0.119, '#d2c7af');
      }
    }
  }
  for (const plan of trumpPodium) {
    const ring = plan.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      trumpWall(out, a, b, [openingY, openingY], 13.4, 'stone', '#d7c8b3');
      trumpWall(out, a, b, [13.4, 13.4], podiumTop, 'trim', '#b6a68d');
    }
    trumpCap(out, ring, podiumTop, '#c8bfad');
  }
  for (const plan of trumpCanopy) {
    const ring = plan.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      trumpWall(out, a, b, [openingY, openingY], 10.25, 'trim', '#b6a48a');
    }
    trumpCap(out, ring, 10.25, '#c7b59b');
    trumpCap(out, ring, openingY, '#b4a48e', true);
  }
  for (const { e, s, halfWidth, bottom } of trumpCanopyPosts)
    block(out, e, s, 2 * halfWidth, 2 * halfWidth, bottom, openingY + 0.08, '#d2c0a5', {
      slot: 'stone',
    });
  const tower = trumpTower.toReversed();
  const scaled = (xScale, zScale) =>
    tower.map(([e, s]) => [-6.9 + (e + 6.9) * xScale, 14 + (s - 14) * zScale]);
  const penthouse = scaled(0.97, 0.95),
    crown = scaled(0.925, 0.88);
  for (const [i, a] of tower.entries()) {
    const next = (i + 1) % tower.length,
      b = tower[next];
    const face = (a[1] + b[1]) * 0.5;
    const n = trumpWall(
      out,
      a,
      b,
      [podiumTop, podiumTop],
      173.4,
      'glass',
      face > 12 ? '#b89154' : '#b28e57',
    );
    if (detail) trumpBays(out, a, b, n, podiumTop, 173.4);
    trumpWall(out, a, b, [173.4, 173.4], 175, 'trim', '#c9ac72');
    trumpWall(out, penthouse[i], penthouse[next], [175, 175], 183.2, 'glass', '#8b744d');
    trumpWall(out, crown[i], crown[next], [183.2, 183.2], 189.6, 'trim', '#dddcd4');
  }
  trumpCap(out, tower, 175, '#a59066');
  trumpCap(out, penthouse, 183.2, '#a78d5d');
  trumpCap(out, crown, 189.6, '#cbc9c0');
}

// Retained W180584255 mall, W1421449927 attached retail and R19447588 Cloud in the signed model frame.
const fashionShowMall = [
  [0.039489, -301.056235],
  [117.970486, -284.174497],
  [105.912102, -205.795],
  [104.465096, -169.619848],
  [144.016596, -169.37868],
  [143.775428, -139.232719],
  [156.798483, -139.232719],
  [159.692496, -130.550683],
  [159.692496, -121.627478],
  [156.798483, -112.945442],
  [143.775428, -112.945442],
  [143.775428, -83.040649],
  [78.660154, -83.281817],
  [78.660154, -58.682713],
  [82.518837, -58.441545],
  [85.895184, -57.235707],
  [90.236203, -56.753372],
  [93.61255, -57.235707],
  [96.265395, -58.200378],
  [135.575727, -57.95921],
  [134.852224, 41.160708],
  [70.70162, 41.643044],
  [70.460452, 52.254422],
  [65.878267, 52.254422],
  [65.637099, 95.423437],
  [129.787703, 95.905772],
  [129.094119, 157.403532],
  [129.305367, 157.403532],
  [129.0642, 160.056376],
  [68.048776, 159.815209],
  [68.048776, 168.256078],
  [65.637099, 168.256078],
  [65.637099, 170.667754],
  [63.46659, 170.667754],
  [63.46659, 172.838264],
  [61.054913, 172.838264],
  [61.054913, 175.008773],
  [58.884404, 175.008773],
  [58.884404, 177.42045],
  [56.231559, 177.42045],
  [56.231559, 187.067157],
  [58.884404, 187.067157],
  [58.884404, 195.266858],
  [57.19623, 195.508026],
  [57.19623, 195.990361],
  [69.254614, 195.990361],
  [68.772279, 243.98273],
  [69.978117, 243.98273],
  [69.978117, 247.841413],
  [68.772279, 247.841413],
  [68.772279, 248.082581],
  [63.46659, 248.323749],
  [63.46659, 249.288419],
  [57.19623, 249.529587],
  [56.472727, 250.976593],
  [56.472727, 251.700096],
  [66.119434, 267.375996],
  [68.772279, 275.093361],
  [53.819882, 298.727795],
  [51.167038, 300.898304],
  [48.031858, 301.380639],
  [44.414343, 300.657136],
  [41.52033, 298.968962],
  [39.590989, 296.557285],
  [34.044132, 299.451298],
  [33.561797, 298.486627],
  [30.185449, 299.692465],
  [19.574071, 272.922852],
  [28.738443, 268.340666],
  [28.256108, 267.617163],
  [27.773772, 267.858331],
  [22.709251, 258.693959],
  [19.815239, 254.111773],
  [12.097873, 244.706233],
  [-2.854523, 256.041114],
  [-11.53656, 259.176294],
  [-19.253926, 258.693959],
  [-28.17713, 253.147102],
  [-40.476682, 244.465066],
  [-37.341502, 239.400544],
  [-41.682521, 234.818358],
  [-46.023539, 239.159377],
  [-50.364557, 230.47734],
  [-56.393749, 222.036471],
  [-60.011264, 218.660123],
  [-53.499737, 211.183925],
  [-62.422941, 208.289913],
  [-69.416804, 206.842907],
  [-70.381475, 209.495751],
  [-73.99899, 209.254584],
  [-72.310816, 204.913565],
  [-86.53971, 204.43123],
  [-85.575039, 193.337517],
  [-86.057374, 191.167008],
  [-100.768603, 190.443504],
  [-104.144951, 187.549492],
  [-132.843905, 187.067157],
  [-135.737917, 190.684672],
  [-156.478338, 190.684672],
  [-156.428613, 188.272995],
  [-156.478338, 188.272995],
  [-155.996003, 167.291407],
  [-160.337021, 167.050239],
  [-160.337021, 161.503382],
  [-148.278637, 149.927334],
  [-147.796301, 118.816702],
  [-155.513667, 111.581672],
  [-155.513667, 102.658468],
  [-152.13732, 102.658468],
  [-151.896152, 94.941102],
  [-106.31546, 95.182269],
  [-106.556627, 102.658468],
  [-91.121896, 102.899635],
  [-91.121896, 94.941102],
  [-96.90992, 94.699934],
  [-97.151088, 80.712208],
  [-96.427585, 63.589303],
  [-89.67489, 59.73062],
  [-89.67489, 46.466397],
  [-96.186417, 42.607714],
  [-96.186417, 27.655318],
  [-111.138813, 12.944089],
  [-110.897646, -22.50756],
  [-25.524286, -22.50756],
  [-25.765453, -25.401573],
  [-108.968304, -36.977621],
  [-103.802127, -74.130128],
  [-103.662615, -74.117445],
  [-103.100836, -79.173454],
  [-97.633423, -118.492299],
  [-51.570396, -111.980771],
  [-50.123389, -124.280323],
  [-46.505874, -124.039155],
  [-45.782371, -128.139006],
  [-39.512011, -127.174335],
  [-39.753179, -124.762658],
  [-36.859167, -124.280323],
  [-35.412161, -133.92703],
  [-70.381475, -138.750384],
  [-70.381475, -138.026881],
  [-78.098841, -139.232719],
  [-69.657972, -200.006976],
  [-15.154075, -192.28961],
  [-10.571889, -222.194403],
  [-11.295392, -222.194403],
];
const fashionShowRetail = [
  [-85.816207, 192.372846],
  [-69.416804, 195.266858],
  [-63.146444, 196.713864],
  [-63.146444, 198.402038],
  [-32.276981, 197.919703],
  [-32.276981, 196.955032],
  [-26.971292, 196.955032],
  [-26.971292, 197.919703],
  [69.254614, 195.990361],
  [68.772279, 243.98273],
  [69.978117, 243.98273],
  [69.978117, 247.841413],
  [68.772279, 247.841413],
  [68.772279, 263.276145],
  [65.637099, 266.411325],
  [67.325273, 270.993511],
  [60.090242, 277.987374],
  [61.537248, 280.881386],
  [47.549523, 293.180938],
  [46.584852, 290.769261],
  [43.932007, 293.180938],
  [39.590989, 296.557285],
  [34.044132, 299.451298],
  [33.561797, 298.486627],
  [30.185449, 299.692465],
  [19.574071, 272.922852],
  [23.432754, 270.993511],
  [17.162394, 262.070307],
  [2.692333, 245.429736],
  [-2.854523, 241.571053],
  [-6.230871, 237.953538],
  [-13.224734, 231.683178],
  [-25.765453, 223.483477],
  [-31.794645, 220.10713],
  [-48.194048, 212.872099],
  [-62.422941, 208.289913],
  [-72.069649, 206.842907],
  [-72.310816, 204.43123],
  [-86.53971, 204.43123],
  [-85.575039, 193.337517],
];
const fashionShowCanopy = [
  [-77.13417, 203.707727],
  [-76.893002, 204.672398],
  [-74.481326, 204.672398],
  [-73.99899, 205.637069],
  [-73.275487, 205.637069],
  [-72.551984, 204.672398],
  [-67.969798, 204.913565],
  [-55.187911, 207.56641],
  [-48.435216, 209.736919],
  [-26.971292, 218.418956],
  [-15.636411, 224.20698],
  [3.174669, 236.024197],
  [12.097873, 243.01806],
  [24.87976, 254.111773],
  [29.461946, 259.417462],
  [31.873623, 263.034977],
  [35.249971, 270.270008],
  [35.973474, 273.16402],
  [35.249971, 277.263871],
  [33.802965, 279.916715],
  [31.632455, 281.846057],
  [27.291437, 283.53423],
  [15.233053, 284.740069],
  [5.586346, 283.051895],
  [-20.9421, 274.128691],
  [-40.71785, 264.964319],
  [-59.528929, 253.38827],
  [-74.722493, 241.571053],
  [-82.681027, 234.577191],
  [-84.851536, 232.165514],
  [-89.67489, 226.618657],
  [-94.015908, 217.93662],
  [-94.739411, 214.560273],
  [-94.739411, 211.425093],
  [-94.015908, 209.254584],
  [-92.568902, 207.56641],
  [-90.398393, 205.395901],
  [-87.022045, 204.43123],
];
const fashionShowColumns = [
  [-65.678705, 228.7288745],
  [2.81291725, 265.38636225],
];
const fashionShowCloudCenter = [-37.93807492105263, 236.3478691842106];
const fashionShowLong = [0.881664509520667, 0.47187677697856856];
const fashionShowShort = [-0.47187677697856856, 0.881664509520667];

function fashionShow(out, detail) {
  const wall = color('#c9c7be');
  const base = color('#a8a69c');
  const roof = color('#adafa9');
  const entranceMetal = color('#aab6ba');
  const entranceGlass = color('#566f7a');
  const steel = color('#acb9bc');
  const silverRoof = color('#c1cacc');
  const soffit = color('#ece6d9');
  const metalRim = color('#929898');

  function facing(slot, points, aim, tint) {
    if (normalFor(...points.slice(0, 3)).reduce((sum, n, i) => sum + n * aim[i], 0) < 0)
      points.reverse();
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }

  function cap(slot, ring, elevation, tint, sign = 1) {
    const mesh = earcut(ring.flat());
    for (let i = 0; i < mesh.length; i += 3) {
      const points = mesh.slice(i, i + 3).map((j) => [ring[j][0], elevation(ring[j]), ring[j][1]]);
      if (normalFor(...points)[1] * sign < 0) points.reverse();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        points,
        normalFor(...points),
        points.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }

  function shell(plan, bottom, top, exterior, topTint, glazing) {
    for (let i = 0; i < plan.length; i++) {
      const [x0, z0] = plan[i];
      const [x1, z1] = plan[(i + 1) % plan.length];
      const dx = x1 - x0,
        dz = z1 - z0;
      const span = Math.hypot(dx, dz);
      if (span < 0.0001) continue;
      const aim = [dz / span, 0, -dx / span];
      facing(
        'wall',
        [
          [x0, bottom, z0],
          [x1, bottom, z1],
          [x1, top, z1],
          [x0, top, z0],
        ],
        aim,
        exterior,
      );
      if (!detail || span < 3.5 || !glazing || (z0 + z1) / 2 < 188) continue;
      const low = bottom + Math.min(2.7, (top - bottom) * 0.27);
      const high = top - 1.22;
      const move = (t, y, protrusion = 0.021) => [
        x0 + t * dx + aim[0] * protrusion,
        y,
        z0 + t * dz + aim[2] * protrusion,
      ];
      const count = Math.max(1, Math.floor(span / 4.4));
      for (let j = 0; j < count; j++) {
        const a = (j + 0.045) / count,
          b = (j + 0.955) / count;
        facing(
          'glass',
          [move(a, low), move(b, low), move(b, high), move(a, high)],
          aim,
          entranceGlass,
        );
      }
      const fasciaY = high + 0.38;
      facing(
        'trim',
        [
          move(0.003, fasciaY, 0.035),
          move(0.997, fasciaY, 0.035),
          move(0.997, fasciaY + 0.42, 0.035),
          move(0.003, fasciaY + 0.42, 0.035),
        ],
        aim,
        entranceMetal,
      );
    }
    cap('roof', plan, () => top, topTint);
  }

  // The warehouse-like west retail body carries a shallow roof. The narrower, higher east
  // gallery wraps its retained frontage. The ground plaza remains outside both low structures.
  shell(fashionShowMall, -2.8, 13.8, wall, roof, true);
  shell(fashionShowRetail, 11.6, 21.0, entranceMetal, silverRoof, true);
  // The open plaza's stair centerlines follow current ODbL mapping. The July–August
  // 2022 USGS returns measure approximately 5.6 m of relief to the connecting walk.
  if (detail) {
    const stairSeat = -0.04;
    const plazaDeck = 5.54;
    const flights = [
      {
        points: [
          [-104.69061, 226.09605],
          [-93.08064, 232.3268],
        ],
        width: 1.32,
        metal: true,
        count: 27,
      },
      {
        points: [
          [-104.21196, 224.6575],
          [-92.47955, 230.95118],
        ],
        width: 1.39,
        metal: false,
        count: 33,
      },
      {
        points: [
          [-103.31032, 223.3628],
          [-91.72262, 229.6385],
        ],
        width: 1.32,
        metal: true,
        count: 27,
      },
      {
        points: [
          [-100.70003, 288.51365],
          [-111.19997, 283.74951],
        ],
        width: 2.65,
        metal: false,
        count: 32,
      },
    ];
    const decks = [
      [
        [-117.11837, 281.16136],
        [-115.8455, 278.79493],
        [-111.57788, 271.15157],
        [-88.5998, 235.35371],
        [-93.50814, 232.91844],
        [-92.86813, 231.62849],
        [-90.80279, 232.65321],
        [-92.92931, 231.56936],
        [-92.24362, 230.22402],
        [-90.10801, 231.3125],
        [-92.1666, 230.21788],
        [-91.49054, 228.94645],
        [-86.31244, 231.69982],
        [-85.99286, 231.18872],
        [-83.70356, 232.62018],
        [-84.35383, 233.66015],
        [-85.08819, 234.84646],
        [-85.8554, 236.07654],
        [-109.29084, 272.58665],
        [-113.483, 280.10207],
        [-113.98299, 281.03177],
        [-110.52501, 282.60075],
        [-111.61995, 285.01396],
        [-116.51913, 282.79106],
        [-116.04229, 281.74012],
      ],
    ];
    const publicWalk = [
      [-84.94364, 232.05707],
      [-85.5002, 232.94717],
      [-86.23487, 234.13398],
      [-86.9918, 235.34777],
      [-110.43436, 271.86911],
      [-114.66425, 279.4485],
      [-115.84417, 281.6423],
    ];
    const concrete = color('#c7c3b8');
    for (const {
      points: [a, b],
      metal,
      width,
      count,
    } of flights) {
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const length = Math.hypot(dx, dz);
      const ux = dx / length;
      const uz = dz / length;
      const point = (station, height, side) => [
        a[0] + ux * station - uz * side,
        height,
        a[1] + uz * station + ux * side,
      ];
      const rise = (plazaDeck - stairSeat) / count;
      const run = length / count;
      const half = width / 2;
      const body = metal ? color('#a3a69f') : concrete;
      const profile = [
        [0, stairSeat - 0.35],
        [length, plazaDeck - 0.35],
        [length, plazaDeck],
      ];
      for (let i = count - 1; i >= 0; i--) {
        const lower = stairSeat + i * rise;
        const toe = 0.045;
        const easing = Math.min(run * 0.74, (rise - toe) / 0.64);
        profile.push([i * run + easing, lower + rise], [i * run, lower + toe], [i * run, lower]);
      }
      for (let i = 0; i < profile.length; i++) {
        const [x0, y0] = profile[i];
        const [x1, y1] = profile[(i + 1) % profile.length];
        const d = Math.hypot(x1 - x0, y1 - y0);
        if (d < 1e-7) continue;
        const normal = [(ux * (y1 - y0)) / d, (x0 - x1) / d, (uz * (y1 - y0)) / d];
        facing(
          'wall',
          [point(x0, y0, -half), point(x1, y1, -half), point(x1, y1, half), point(x0, y0, half)],
          normal,
          body,
        );
      }
      const sideTriangles = earcut(profile.flat());
      for (const side of [-half, half]) {
        const normal = side < 0 ? [uz, 0, -ux] : [-uz, 0, ux];
        for (let i = 0; i < sideTriangles.length; i += 3) {
          const triangle = sideTriangles.slice(i, i + 3).map((j) => point(...profile[j], side));
          if (normalFor(...triangle).reduce((sum, n, axis) => sum + n * normal[axis], 0) < 0)
            triangle.reverse();
          out.addTriangle(
            'wall',
            'palette:#ffffff',
            triangle,
            normal,
            triangle.map(([x, y, z]) => [x + z, y]),
            body,
          );
        }
        const rail = side * 0.93;
        beam(
          out,
          'trim',
          point(0.24, stairSeat + 1.02, rail),
          point(length - 0.24, plazaDeck + 0.94, rail),
          0.085,
          0.1,
          steel,
        );
        for (const t of [0.03, 0.27, 0.51, 0.75, 0.97]) {
          const y = stairSeat + (plazaDeck - stairSeat) * t;
          beam(
            out,
            'trim',
            point(length * t, y - 0.08, rail),
            point(length * t, y + 0.98, rail),
            0.065,
            0.065,
            steel,
          );
        }
      }
    }
    for (const ring of decks) {
      cap('wall', ring, () => plazaDeck, concrete);
      cap('wall', ring, () => plazaDeck - 0.24, concrete, -1);
      for (let i = 0; i < ring.length; i++) {
        const [x0, z0] = ring[i];
        const [x1, z1] = ring[(i + 1) % ring.length];
        const d = Math.hypot(x1 - x0, z1 - z0);
        if (d < 1e-7) continue;
        facing(
          'wall',
          [
            [x0, plazaDeck - 0.24, z0],
            [x1, plazaDeck - 0.24, z1],
            [x1, plazaDeck, z1],
            [x0, plazaDeck, z0],
          ],
          [(z1 - z0) / d, 0, (x0 - x1) / d],
          concrete,
        );
      }
    }
    // The east-side descent is the mapped 32-step public stair. The entrance
    // level and far landing follow the USGS surface returns where the deck is visible.
    const streetLanding = [
      [-101.2475, 289.72026],
      [-96.19945, 292.01071],
      [-95.10451, 289.59749],
      [-100.15256, 287.30704],
    ];
    cap('wall', streetLanding, () => stairSeat, concrete);
    cap('wall', streetLanding, () => stairSeat - 0.14, concrete, -1);
    for (let i = 0; i < streetLanding.length; i++) {
      const [x0, z0] = streetLanding[i];
      const [x1, z1] = streetLanding[(i + 1) % streetLanding.length];
      const d = Math.hypot(x1 - x0, z1 - z0);
      facing(
        'wall',
        [
          [x0, stairSeat - 0.14, z0],
          [x1, stairSeat - 0.14, z1],
          [x1, stairSeat, z1],
          [x0, stairSeat, z0],
        ],
        [(z1 - z0) / d, 0, (x0 - x1) / d],
        concrete,
      );
    }
    // The covered branch is visible in lidar at both joints. Its intermediate
    // grade is a straight interpolation because the Cloud masks those returns.
    const [start, end] = [
      [-84.94364, 232.05707],
      [-70.07216, 205.15607],
    ];
    const branchWide = 2.45;
    const branchElev = 6.1;
    const dxBranch = end[0] - start[0];
    const dzBranch = end[1] - start[1];
    const lenBranch = Math.hypot(dxBranch, dzBranch);
    const deckPoint = (t, delta, side) => [
      start[0] + t * dxBranch - (side * dzBranch) / lenBranch,
      plazaDeck + t * (branchElev - plazaDeck) + delta,
      start[1] + t * dzBranch + (side * dxBranch) / lenBranch,
    ];
    const halfBranch = branchWide / 2;
    facing(
      'wall',
      [
        deckPoint(0, 0, -halfBranch),
        deckPoint(1, 0, -halfBranch),
        deckPoint(1, 0, halfBranch),
        deckPoint(0, 0, halfBranch),
      ],
      [0, 1, 0],
      concrete,
    );
    facing(
      'wall',
      [
        deckPoint(0, -0.24, -halfBranch),
        deckPoint(1, -0.24, -halfBranch),
        deckPoint(1, -0.24, halfBranch),
        deckPoint(0, -0.24, halfBranch),
      ],
      [0, -1, 0],
      concrete,
    );
    for (const dir of [-1, 1]) {
      const side = dir * halfBranch;
      facing(
        'wall',
        [
          deckPoint(0, -0.24, side),
          deckPoint(1, -0.24, side),
          deckPoint(1, 0, side),
          deckPoint(0, 0, side),
        ],
        [(-dir * dzBranch) / lenBranch, 0, (dir * dxBranch) / lenBranch],
        concrete,
      );
      beam(
        out,
        'trim',
        deckPoint(0.06, 0.94, side),
        deckPoint(0.94, 0.94, side),
        0.075,
        0.075,
        steel,
      );
      for (const t of [0.06, 0.2, 0.35, 0.5, 0.65, 0.8, 0.94])
        beam(out, 'trim', deckPoint(t, -0.03, side), deckPoint(t, 0.96, side), 0.065, 0.065, steel);
    }

    // Continuous parapets start beyond the three stair junctions.
    const [a, b] = publicWalk.slice(3, 5);
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const d = Math.hypot(dx, dz);
    for (const side of [-1.23, 1.23]) {
      const track = (t, y) => [a[0] + dx * t - (side * dz) / d, y, a[1] + dz * t + (side * dx) / d];
      beam(
        out,
        'trim',
        track(0.06, plazaDeck + 0.94),
        track(1, plazaDeck + 0.94),
        0.1,
        0.08,
        steel,
      );
      for (let i = 1; i <= 9; i++) {
        const t = i / 9;
        beam(
          out,
          'trim',
          track(t, plazaDeck - 0.04),
          track(t, plazaDeck + 0.94),
          0.065,
          0.065,
          steel,
        );
      }
    }
  }

  if (detail) {
    for (const [x, z, w, d] of [
      [86, -165, 12, 2.1],
      [-63, 62, 12, 2.1],
      [57, 82, 12, 2.1],
      [2, -3, 12, 2.1],
      [31, -82, 12, 2.1],
    ]) {
      block(out, x, z, w, d, 13.72, 14.37, '#b9b7ae', { slot: 'roof' });
      block(out, x, z, w - 0.46, d - 0.34, 14.37, 14.54, '#687a7f', { slot: 'glass' });
    }
  }

  const roofPoints = detail ? fashionShowCanopy : fashionShowCanopy.filter((_, i) => i % 2 === 0);
  const tilted = ([x, z]) => {
    const dx = x - fashionShowCloudCenter[0],
      dz = z - fashionShowCloudCenter[1];
    const along = dx * fashionShowLong[0] + dz * fashionShowLong[1];
    const across = dx * fashionShowShort[0] + dz * fashionShowShort[1];
    return 33.25 + along * Math.tan((4 * Math.PI) / 180) + across * Math.tan((12 * Math.PI) / 180);
  };
  const scaled = (factor) =>
    roofPoints.map(([x, z]) => [
      fashionShowCloudCenter[0] + (x - fashionShowCloudCenter[0]) * factor,
      fashionShowCloudCenter[1] + (z - fashionShowCloudCenter[1]) * factor,
    ]);
  const sections = [
    [0.68, -2.65],
    [0.96, -1.28],
    [1, 0],
    [0.96, 1.4],
    [0.68, 2.61],
  ];
  const cloudRings = sections.map(([factor, lift]) =>
    scaled(factor).map(([x, z]) => [x, tilted([x, z]) + lift, z]),
  );
  for (let j = 1; j < cloudRings.length; j++) {
    const lower = cloudRings[j - 1],
      upper = cloudRings[j];
    for (let i = 0; i < lower.length; i++) {
      const next = (i + 1) % lower.length;
      const [x, , z] = lower[i];
      facing(
        'roof',
        [lower[i], lower[next], upper[next], upper[i]],
        [x - fashionShowCloudCenter[0], 0, z - fashionShowCloudCenter[1]],
        j === 1 ? soffit : j === 2 ? metalRim : silverRoof,
      );
    }
  }
  cap('trim', scaled(0.68), (p) => tilted(p) - 2.65, soffit, -1);
  cap('roof', scaled(0.68), (p) => tilted(p) + 2.61, silverRoof);

  for (const [x, z] of fashionShowColumns) {
    const slices = detail ? 16 : 8;
    const top = tilted([x, z]) + 1.8;
    const pier = [
      [-0.95, 3.42],
      [0.41, 3.55],
      [1.13, 3.45],
      [top - 1.38, 3.36],
      [top, 3.45],
    ];
    loft(
      out,
      'trim',
      pier.map(([y, r]) => radialRing(y, r, r, slices, [x, z])),
      steel,
    );
    const mastTop = top + 5.1;
    const mastRadius = 1.62;
    const mastPoints = [
      [x - mastRadius, z - mastRadius],
      [x + mastRadius, z - mastRadius],
      [x + mastRadius, z + mastRadius],
      [x - mastRadius, z + mastRadius],
    ];
    if (!detail) block(out, x, z, 2.8, 2.8, top - 0.22, mastTop, '#a4aead', { slot: 'trim' });
    if (detail)
      for (let i = 0; i < mastPoints.length; i++) {
        const [ax, az] = mastPoints[i];
        const [bx, bz] = mastPoints[(i + 1) % mastPoints.length];
        beam(out, 'trim', [ax, top - 0.25, az], [ax, mastTop, az], 0.31, 0.31, steel);
        beam(out, 'trim', [ax, mastTop, az], [bx, mastTop, bz], 0.29, 0.29, steel);
        beam(out, 'trim', [ax, top + 0.27, az], [bx, mastTop - 0.3, bz], 0.12, 0.12, steel);
      }
    if (detail) {
      for (const y of [4.25, 8.4, 12.55, 16.7, 20.85, 25]) {
        if (y > top - 2) continue;
        loft(
          out,
          'trim',
          [
            [y - 0.12, 3.61],
            [y + 0.12, 3.61],
          ].map(([h, r]) => radialRing(h, r, r, slices, [x, z])),
          base,
        );
      }
    }
  }
}

// Retained W316303708 hotel building part in metres east and south of the complex anchor.
const resortsWorldFootings = [
  [
    [-139.536, -186.131, 0.413],
    [-91.62, -203.859, -0.188],
    [-58.876, -207.712, -0.512],
    [-28.574, -205.788, -0.805],
    [-1.68, -189.94, -0.951],
    [10.354, -165.871, -1.042],
    [27.252, -143.18, -1.224],
    [47.536, -118.549, -1.409],
    [78.35, -98.418, -1.714],
    [72.23, -92.587, -1.655],
    [71.414, -92.957, -1.639],
    [70.5, -90.939, -1.638],
    [68.897, -89.411, -1.638],
    [69.514, -88.763, -1.638],
    [65.556, -80.025, -1.6],
    [53.151, -87.113, -1.485],
    [26.661, -108.305, -1.305],
    [7.397, -131.904, -1.048],
    [-12.842, -165.153, -0.812],
    [-20.589, -183.069, -0.735],
    [-29.885, -187.472, -0.722],
    [-64.69, -188.439, -0.474],
    [-95.604, -182.643, -0.168],
    [-129.675, -170.166, 0.277],
  ],
  [
    [70.352, -77.284, -1.638],
    [75.069, -87.695, -1.711],
    [83.08, -95.328, -1.79],
    [83.549, -95.021, -1.79],
    [73.168, -75.675, -1.674],
  ],
];
const resortsWorldUpper = [
  [-139.536, -186.131],
  [-91.62, -203.859],
  [-58.876, -207.712],
  [-28.574, -205.788],
  [-1.68, -189.94],
  [10.354, -165.871],
  [27.252, -143.18],
  [47.536, -118.549],
  [83.549, -95.021],
  [73.168, -75.675],
  [53.151, -87.113],
  [26.661, -108.305],
  [7.397, -131.904],
  [-12.842, -165.153],
  [-20.589, -183.069],
  [-29.885, -187.472],
  [-64.69, -188.439],
  [-95.604, -182.643],
  [-129.675, -170.166],
];
const resortsWorldWings = [
  [
    [-139.536, -186.131],
    [-91.62, -203.859],
    [-58.876, -207.712],
    [-28.574, -205.788],
    [-5.694, -192.306],
    [-18.881, -179.119],
    [-20.589, -183.069],
    [-29.885, -187.472],
    [-64.69, -188.439],
    [-95.604, -182.643],
    [-129.675, -170.166],
  ],
  [
    [-18.277, -177.723],
    [-4.436, -191.564],
    [-1.68, -189.94],
    [10.354, -165.871],
    [27.252, -143.18],
    [47.536, -118.549],
    [83.549, -95.021],
    [73.168, -75.675],
    [53.151, -87.113],
    [26.661, -108.305],
    [7.397, -131.904],
    [-12.842, -165.153],
  ],
];
const resortsWorldHeading = east - 0.3;
const resortsWorldSoffit = 17.4;

function resortsWorldLocal([eastMetres, southMetres], y) {
  const c = Math.cos(resortsWorldHeading);
  const s = Math.sin(resortsWorldHeading);
  return [c * eastMetres - s * southMetres, y, s * eastMetres + c * southMetres];
}

function resortsWorldWall(out, a, b, lowA, lowB, top, slot, tint) {
  const points = [
    resortsWorldLocal(a, lowA),
    resortsWorldLocal(b, lowB),
    resortsWorldLocal(b, top),
    resortsWorldLocal(a, top),
  ];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(tint));
  return normal;
}

function resortsWorldCap(out, ring, y, normal, tint) {
  const triangles = earcut(ring.flatMap(([e, s]) => [e, s]));
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((j) => resortsWorldLocal(ring[j], y));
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

function resortsWorldGlazing(out, a, b, normal, top, westWing, detail, isEnd) {
  const width = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const bottom = 25.4;
  const high = top - 5.4;
  const at = (fraction, y, relief) => {
    const p = a.map((value, i) => value + (b[i] - value) * fraction);
    const [x, , z] = resortsWorldLocal(p, y);
    return [x + normal[0] * relief, y, z + normal[2] * relief];
  };
  function panel(slot, start, end, low, upper, relief, tint) {
    quad(
      out,
      slot,
      [
        at(start, low, relief),
        at(end, low, relief),
        at(end, upper, relief),
        at(start, upper, relief),
      ],
      normal,
      color(tint),
    );
  }

  if (isEnd) {
    if (!westWing && Math.min(a[0], b[0]) > 68 && width > 9) {
      panel('glass', 0.15, 0.85, 67, high - 8, 0.058, '#36363d');
    }
    return;
  }

  const inset = Math.min(0.19 / width, 0.04);
  const horizontalColor = westWing ? '#55545e' : '#645259';
  const mullionColor = westWing ? '#51535e' : '#624d56';
  const runs = Math.max(2, Math.round(width / 4.6));
  for (let floor = 1; floor < 50; floor += detail ? 2 : 10) {
    const y = bottom + ((high - bottom) * floor) / 50;
    panel('trim', inset, 1 - inset, y - 0.18, y + 0.18, 0.036, horizontalColor);
  }
  for (let bay = 1; bay < runs; bay += detail ? 1 : 3) {
    const x = inset + ((1 - 2 * inset) * bay) / runs;
    const half = 0.1 / width;
    panel('trim', x - half, x + half, bottom, high, 0.052, mullionColor);
  }

  // The inactive display reads as a dark rectangular field across the south face.
  if (westWing && b[0] > a[0] + width * 0.8 && Math.max(a[1], b[1]) > -190) {
    panel('glass', inset, 1 - inset, 48, top - 37, 0.08, '#555862');
    if (detail) {
      for (let band = 1; band < 11; band++) {
        const y = 48 + ((top - 85) * band) / 11;
        panel('trim', inset, 1 - inset, y - 0.1, y + 0.1, 0.098, '#454752');
      }
    }
  }
}

function resortsWorld(out, detail) {
  for (const outline of resortsWorldFootings) {
    const ring = outline.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const east = (a[0] + b[0]) / 2;
      const south = (a[1] + b[1]) / 2;
      const eastReturn = east > 66 && south > -107;
      const darkerArrival = east > 32 && south > -138;
      resortsWorldWall(out, a, b, a[2], b[2], 3.5, 'foundation', '#ada69c');
      resortsWorldWall(
        out,
        a,
        b,
        3.5,
        3.5,
        resortsWorldSoffit,
        'wall',
        eastReturn ? '#514243' : darkerArrival ? '#3c3c41' : '#b0a59d',
      );
    }
  }

  const upper = resortsWorldUpper.toReversed();
  for (const [i, a] of upper.entries()) {
    const b = upper[(i + 1) % upper.length];
    const east = (a[0] + b[0]) / 2;
    const south = (a[1] + b[1]) / 2;
    const streetEnd = east > 32 && south > -138;
    resortsWorldWall(
      out,
      a,
      b,
      resortsWorldSoffit,
      resortsWorldSoffit,
      21.8,
      'wall',
      streetEnd ? '#39383e' : '#a79e97',
    );
    resortsWorldWall(out, a, b, 21.8, 21.8, 24.2, 'trim', streetEnd ? '#a39686' : '#af9c8f');
  }
  resortsWorldCap(out, upper, resortsWorldSoffit, [0, -1, 0], '#a1978e');
  resortsWorldCap(out, upper, 24.2, [0, 1, 0], '#827475');

  for (const [wing, outline] of resortsWorldWings.entries()) {
    const westWing = wing === 0;
    const ring = outline.toReversed();
    const top = westWing ? 205.4 : 201.8;
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
      const longAxisAlignment =
        Math.abs(westWing ? dx : dx * 0.765 + dz * 0.644) / Math.hypot(dx, dz);
      const isEnd = longAxisAlignment < (westWing ? 0.8 : 0.7);
      const tint = isEnd ? '#b92f3e' : westWing ? '#777682' : '#a48a98';
      if (detail) {
        const n = resortsWorldWall(
          out,
          a,
          b,
          24.2,
          24.2,
          top - 4.4,
          isEnd ? 'trim' : 'glass',
          tint,
        );
        resortsWorldGlazing(out, a, b, n, top, westWing, detail, isEnd);
      } else {
        const topOfGlass = top - 4.4;
        const showsWideScreen =
          !isEnd && westWing && dx > Math.hypot(dx, dz) * 0.8 && Math.max(a[1], b[1]) > -190;
        const bands = showsWideScreen
          ? [
              [24.2, 48, tint],
              [48, top - 37, '#555862'],
              [top - 37, topOfGlass, tint],
            ]
          : [[24.2, topOfGlass, tint]];
        for (const [low, high, finish] of bands)
          resortsWorldWall(out, a, b, low, low, high, isEnd ? 'trim' : 'glass', finish);
      }
      resortsWorldWall(out, a, b, top - 4.4, top - 4.4, top, 'trim', isEnd ? '#b63844' : '#322b35');
    }
    resortsWorldCap(out, ring, top, [0, 1, 0], '#83767c');
  }
}

// Retained W135448016 shell, its nested roof part and mapped service clearances.
const adventuredomeFooting = [
  [
    [-231.6169, -41.9471, 4.455],
    [-231.3761, -52.0577, 4.429],
    [-231.1354, -62.1684, 4.316],
    [-229.4523, -73.2287, 4.226],
    [-226.8071, -82.3669, 4.151],
    [-223.197, -91.9937, 4.122],
    [-219.1069, -100.6552, 4.074],
    [-215.0191, -107.6285, 4.016],
    [-209.4852, -115.3278, 3.961],
    [-203.2299, -122.786, 3.902],
    [-195.2891, -130.4862, 3.785],
    [-188.7403, -135.8656, 3.701],
    [-181.2682, -126.5857, 3.692],
    [-173.7961, -117.3058, 3.679],
    [-166.324, -108.026, 3.684],
    [-158.8519, -98.7461, 3.612],
    [-149.2774, -105.3746, 3.499],
    [-139.6718, -109.457, 3.387],
    [-136.3088, -110.3538, 3.387],
    [-133.5349, -100.7054, 3.353],
    [-130.7609, -91.0569, 3.387],
    [-126.4431, -92.3268, 3.353],
    [-119.008, -93.0464, 3.282],
    [-112.293, -92.8065, 3.226],
    [-106.3082, -91.6096, 3.158],
    [-98.1487, -88.2498, 3.082],
    [-91.6734, -84.4126, 3.064],
    [-85.9231, -79.3811, 3.067],
    [-80.8854, -72.6642, 3.006],
    [-77.0467, -65.7065, 3.025],
    [-75.1311, -59.9596, 3.072],
    [-73.6921, -51.3258, 3.086],
    [-74.1719, -43.1699, 3.158],
    [-75.3706, -36.457, 3.158],
    [-78.0089, -29.7414, 3.234],
    [-80.1649, -25.6689, 3.235],
    [-84.2426, -19.9121, 3.281],
    [-88.5574, -15.5974, 3.311],
    [-89.5271, -14.8385, 3.311],
    [-97.1242, -19.0046, 3.387],
    [-104.7212, -23.1707, 3.46],
    [-110.0541, -13.4458, 3.358],
    [-116.2938, -16.5109, 3.274],
    [-122.5335, -19.576, 3.128],
    [-125.9, -12.7228, 2.927],
    [-129.2665, -5.8695, 2.913],
    [-129.7553, -6.0161, 2.666],
    [-138.9228, -10.3431, 2.202],
    [-148.0903, -14.6702, 1.695],
    [-152.3135, -5.7227, -0.653],
    [-156.5367, 3.2248, -1.748],
    [-160.2461, 9.8322, -1.817],
    [-163.9555, 16.4396, -1.088],
    [-163.7416, 16.5596, 0.985],
    [-168.1742, 23.9473, 1.621],
    [-161.5445, 27.9251, 2.984],
    [-165.1465, 34.8952, 3.669],
    [-168.7484, 41.8652, 4.084],
    [-174.6678, 38.9055, 4.115],
    [-180.5873, 35.9457, 4.151],
    [-180.3232, 35.4377, 4.107],
    [-188.7373, 31.0623, 4.156],
    [-188.7131, 31.0168, 4.075],
    [-196.2615, 26.991, 4.127],
    [-203.81, 22.9652, 4.188],
    [-205.3944, 21.3198, 4.447],
    [-211.4097, 13.6203, 4.499],
    [-215.9793, 6.8861, 4.525],
    [-219.4667, 0.3922, 4.518],
    [-222.9542, -6.1016, 4.498],
    [-225.3611, -14.1246, 4.532],
    [-227.768, -22.1476, 4.532],
    [-230.1749, -30.1706, 4.565],
  ],
];
const adventuredomeOutline = [
  [-231.6169, -41.9471],
  [-231.1354, -62.1684],
  [-229.4523, -73.2287],
  [-226.8071, -82.3669],
  [-223.197, -91.9937],
  [-219.1069, -100.6552],
  [-215.0191, -107.6285],
  [-209.4852, -115.3278],
  [-203.2299, -122.786],
  [-195.2891, -130.4862],
  [-188.7403, -135.8656],
  [-158.8519, -98.7461],
  [-149.2774, -105.3746],
  [-139.6718, -109.457],
  [-136.3088, -110.3538],
  [-130.7609, -91.0569],
  [-126.4431, -92.3268],
  [-119.008, -93.0464],
  [-112.293, -92.8065],
  [-106.3082, -91.6096],
  [-98.1487, -88.2498],
  [-91.6734, -84.4126],
  [-85.9231, -79.3811],
  [-80.8854, -72.6642],
  [-77.0467, -65.7065],
  [-75.1311, -59.9596],
  [-73.6921, -51.3258],
  [-74.1719, -43.1699],
  [-75.3706, -36.457],
  [-78.0089, -29.7414],
  [-80.1649, -25.6689],
  [-84.2426, -19.9121],
  [-88.5574, -15.5974],
  [-94.0748, -11.2794],
  [-100.3054, -7.9244],
  [-107.74, -5.5262],
  [-113.9747, -4.567],
  [-121.649, -4.3272],
  [-128.1199, -5.5255],
  [-135.3111, -7.6828],
  [-137.9256, -9.2516],
  [-167.8275, 49.5877],
  [-183.9845, 40.0836],
  [-192.1631, 34.0699],
  [-199.1402, 27.8146],
  [-205.3944, 21.3198],
  [-211.4097, 13.6203],
  [-215.9793, 6.8861],
  [-222.9542, -6.1016],
  [-230.1749, -30.1706],
];
const adventuredomeLobes = [
  {
    outline: [
      [-231.6169, -41.9471],
      [-231.1354, -62.1684],
      [-229.4523, -73.2287],
      [-226.8071, -82.3669],
      [-223.197, -91.9937],
      [-219.1069, -100.6552],
      [-215.0191, -107.6285],
      [-209.4852, -115.3278],
      [-203.2299, -122.786],
      [-195.2891, -130.4862],
      [-188.7403, -135.8656],
      [-158.8519, -98.7461],
      [-158.5126, -98.981],
      [-137.5536, -9.0284],
      [-137.9256, -9.2516],
      [-167.8275, 49.5877],
      [-183.9845, 40.0836],
      [-192.1631, 34.0699],
      [-199.1402, 27.8146],
      [-205.3944, 21.3198],
      [-211.4097, 13.6203],
      [-215.9793, 6.8861],
      [-222.9542, -6.1016],
      [-230.1749, -30.1706],
    ],
    center: [-171.4, -53.6],
    height: 39.4,
  },
  {
    outline: [
      [-158.5126, -98.981],
      [-149.2774, -105.3746],
      [-139.6718, -109.457],
      [-136.3088, -110.3538],
      [-130.7609, -91.0569],
      [-126.4431, -92.3268],
      [-119.008, -93.0464],
      [-112.293, -92.8065],
      [-106.3082, -91.6096],
      [-98.1487, -88.2498],
      [-91.6734, -84.4126],
      [-85.9231, -79.3811],
      [-80.8854, -72.6642],
      [-77.0467, -65.7065],
      [-75.1311, -59.9596],
      [-73.6921, -51.3258],
      [-74.1719, -43.1699],
      [-75.3706, -36.457],
      [-78.0089, -29.7414],
      [-80.1649, -25.6689],
      [-84.2426, -19.9121],
      [-88.5574, -15.5974],
      [-94.0748, -11.2794],
      [-100.3054, -7.9244],
      [-107.74, -5.5262],
      [-113.9747, -4.567],
      [-121.649, -4.3272],
      [-128.1199, -5.5255],
      [-135.3111, -7.6828],
      [-137.5536, -9.0284],
    ],
    center: [-130, -50],
    height: 50.2,
  },
];
const adventuredomeDeck = 10.5;
const adventuredomeEave = 21.4;

function adventuredomeLocal([eastMetres, southMetres], y) {
  return [-southMetres, y, eastMetres];
}

function adventuredomeWall(out, a, b, lowA, lowB, high, slot, tint) {
  const points = [
    adventuredomeLocal(a, lowA),
    adventuredomeLocal(b, lowB),
    adventuredomeLocal(b, high),
    adventuredomeLocal(a, high),
  ];
  quad(out, slot, points, normalFor(...points), color(tint));
}

function adventuredomeDeckCap(out, outline) {
  const cuts = earcut(outline.flatMap(([e, s]) => [e, s]));
  for (let i = 0; i < cuts.length; i += 3) {
    const points = cuts
      .slice(i, i + 3)
      .map((j) => adventuredomeLocal(outline[j], adventuredomeDeck));
    if (normalFor(...points)[1] > 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      [0, -1, 0],
      points.map(([x, , z]) => [x, z]),
      color('#aea2a2'),
    );
  }
}

function adventuredomeRoof(out, { outline, center, height }, detail) {
  // The saddle rises along the shared edge and meets the two low outer eaves.
  const boundary = outline.flatMap((a, i) => {
    const b = outline[(i + 1) % outline.length];
    const onSaddle = ([e, s]) => Math.abs(e - (-147.1 + 0.233 * (s + 50))) < 0.002;
    const n =
      onSaddle(a) && onSaddle(b)
        ? 5
        : detail
          ? Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 12))
          : 1;
    return Array.from({ length: n }, (_, j) => a.map((v, k) => v + ((b[k] - v) * j) / n));
  });
  const edgeHeight = ([e, s]) => {
    const u = Math.max(0, Math.min(1, (s + 100) / 95));
    const join = Math.abs(e - (-147.1 + 0.233 * (s + 50))) < 0.002;
    return adventuredomeEave + (join ? 9.4 * Math.sin(Math.PI * u) : 0);
  };
  const at = (p, t) => {
    const [east, south] = p.map((v, k) => v + (center[k] - v) * t);
    // The survey locates the small roof crest east of its geometric center. A broad
    // height correction leaves both original plan edges and the shared saddle seated.
    const lift =
      center[0] > -140
        ? 9.5 *
          t *
          (1 - t) *
          Math.exp(-Math.pow((east + 116.5) / 16, 2) - Math.pow((south + 49.5) / 18, 2))
        : 0;
    return adventuredomeLocal(
      [east, south],
      edgeHeight(p) + (height - edgeHeight(p)) * Math.pow(Math.sin((t * Math.PI) / 2), 0.82) + lift,
    );
  };
  const stations = detail
    ? [0, 0.16, 0.32, 0.49, 0.66, 0.81, 0.92, 0.98]
    : [0, 0.33, 0.63, 0.86, 0.98];
  const crest = adventuredomeLocal(center, height);
  const roofTint = ['#a7455f', '#aa4860', '#af4d65', '#af4d65'];
  for (const [i, a] of boundary.entries()) {
    const b = boundary[(i + 1) % boundary.length];
    for (let s = 1; s < stations.length; s++) {
      const low = stations[s - 1],
        high = stations[s];
      const points = [at(a, low), at(b, low), at(b, high), at(a, high)];
      if (normalFor(...points)[1] < 0) points.reverse();
      quad(
        out,
        'glass',
        points,
        normalFor(...points),
        color(
          roofTint[
            Math.min(roofTint.length - 1, Math.floor((s * roofTint.length) / stations.length))
          ],
        ),
      );
    }
    const peak = [at(a, 0.98), at(b, 0.98), crest];
    if (normalFor(...peak)[1] < 0) peak.reverse();
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      peak,
      normalFor(...peak),
      peak.map(([x, , z]) => [x, z]),
      color('#af4d65'),
    );
    if (detail && i % 2 === 0) {
      const rib = [0.04, ...stations.slice(1, -2), 0.87].map((t) =>
        at(a, t).map((v, k) => (k === 1 ? v + 0.185 : v)),
      );
      beamPath(out, 'trim', rib, 0.23, 0.13, color('#865160'));
    }
  }
}

function circusCircus(out, detail) {
  for (const outline of adventuredomeFooting) {
    const ring = outline.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      adventuredomeWall(out, a, b, a[2], b[2], adventuredomeDeck, 'foundation', '#a69a93');
    }
  }

  const outer = adventuredomeOutline.toReversed();
  for (const [i, a] of outer.entries()) {
    adventuredomeWall(
      out,
      a,
      outer[(i + 1) % outer.length],
      adventuredomeDeck,
      adventuredomeDeck,
      adventuredomeEave,
      'glass',
      '#8d4357',
    );
  }
  adventuredomeDeckCap(out, outer);
  for (const lobe of adventuredomeLobes) adventuredomeRoof(out, lobe, detail);
}

// Retained Fontainebleau tower, podium and operator-owned parking garage.
// Two recorded lower volumes share this boundary. Keep the exterior sliver and the continuing wall.
const fontainebleauLowerWall = {
  corner: [-72.00666105229325, -122.00916554530326],
  join: [-67.92681430025274, -135.19820096287629],
  end: [-58.42246041111166, -165.9231932686128],
};

const fontainebleauSite = {
  podium: [
    [
      [
        [81.00999930953412, 231.9373388534352],
        [60.433884529315975, 180.13881795786588],
        [48.26934909244655, 181.92887963116425],
        [43.49982799675597, 194.0835686781702],
        [-32.651691252383834, 117.95296980418156],
        [-32.672341523228724, 118.01972651591824],
        [-37.66419631804443, 112.94184177587302],
        [-49.184280003870015, 98.77709299174795],
        [-56.88584327981779, 91.85136201945818],
        [-56.87396655296645, 91.81296779031005],
        [-95.32239930530238, 56.992341776913634],
        [-96.72791377758699, 48.48048383163682],
        [-92.51007658417262, 49.53280497868494],
        [-96.31875060093533, 35.73420439837911],
        [-116.66708756050426, 32.973449256734284],
        [-129.17626371560888, 39.95748571259752],
        [-129.15164773949405, 23.558528789357034],
        [-87.18628402190261, -24.79539965402827],
        [-92.9311698532552, -71.50126622580055],
        [-89.9997402931087, -80.43841171990371],
        [-90.15201571403506, -80.48551602752079],
        [-84.06171631143565, -98.5418602875144],
        [-65.10982028896386, -51.28430981973552],
        [-62.48214017905502, -71.926220502365],
        [-62.5081701654554, -71.93427252073548],
        [-59.63806288331526, -94.2680532436386],
        [-78.91749440565414, -100.48428907524138],
        [-76.4233817154813, -108.54707736248663],
        [-76.36998576647377, -108.5305600598763],
        [-67.92681430025274, -135.19820096287629],
        [-76.19301633597283, -108.47581699994959],
        [-2.117345606385822, -85.20030180121852],
        [-2.157884834850524, -85.06924949643413],
        [132.00261073454925, -43.06372736757422],
        [129.38256161058513, -33.77785182141449],
        [167.21715993163073, -23.083874240552],
        [168.9888226067713, -22.28342596122402],
        [158.70400820355576, 2.8048929249220436],
        [157.25055556458238, 2.6076961303731707],
        [152.47974068523595, 39.24563787176554],
        [125.8498725749679, 122.88485495193103],
      ],
    ],
  ],
  podiumRoof: [
    [
      [
        [81.00999930953412, 231.9373388534352],
        [60.433884529315975, 180.13881795786588],
        [48.26934909244655, 181.92887963116425],
        [43.49982799675597, 194.0835686781702],
        [-32.651691252383834, 117.95296980418156],
        [-32.672341523228724, 118.01972651591824],
        [-37.66419631804443, 112.94184177587302],
        [-49.184280003870015, 98.77709299174795],
        [-56.88584327981779, 91.85136201945818],
        [-56.87396655296645, 91.81296779031005],
        [-95.32239930530238, 56.992341776913634],
        [-96.72791377758699, 48.48048383163682],
        [-92.51007658417262, 49.53280497868494],
        [-96.31875060093533, 35.73420439837911],
        [-116.66708756050426, 32.973449256734284],
        [-129.17626371560888, 39.95748571259752],
        [-129.15164773949405, 23.558528789357034],
        [-87.18628402190261, -24.79539965402827],
        [-92.9311698532552, -71.50126622580055],
        [-89.9997402931087, -80.43841171990371],
        [-90.15201571403506, -80.48551602752079],
        [-84.06171631143565, -98.5418602875144],
        [-65.10982028896386, -51.28430981973552],
        [-62.48214017905502, -71.926220502365],
        [-62.5081701654554, -71.93427252073548],
        [-59.63806288331526, -94.2680532436386],
        [-78.91749440565414, -100.48428907524138],
        [-76.4233817154813, -108.54707736248663],
        [-76.36998576647377, -108.5305600598763],
        [-67.92681430025274, -135.19820096287629],
        [-76.19301633597283, -108.47581699994959],
        [-26.954254353702527, -93.00437352063621],
        [-28.633319196934888, -92.50183468940766],
        [-14.340556418716416, -45.68598420101466],
        [-14.343406832814308, -45.67676958713902],
        [-9.827052385248045, -30.902031420966345],
        [-13.195982205422748, -6.95569304061417],
        [-44.22352715895629, 18.27877598717221],
        [-79.83065524250752, 11.807558796864118],
        [-103.92080812782903, 33.3826124336932],
        [-57.11362109779783, 42.81359626635938],
        [-47.93217450070304, 44.139297763936945],
        [-42.14650396432377, 44.20308499374656],
        [-42.20620859278206, 44.39609382647674],
        [-38.62479146803753, 44.24191200315049],
        [-30.041673156018227, 42.60603215509545],
        [-22.69822639976827, 40.081859367728526],
        [-6.284499891643032, 30.26710118770677],
        [-5.3083623007450935, 29.559420757972077],
        [-5.210848119385231, 29.244183919473766],
        [0.5152946489421559, 23.788625171806395],
        [7.336596673258368, 14.792714272246831],
        [12.545341042455432, 5.297980833423698],
        [16.141527753313717, -4.69557514370923],
        [17.538489615588595, -14.107387122568836],
        [17.163788804607954, -24.31964738212304],
        [16.038392589239194, -30.473175464069342],
        [14.634059750397157, -34.90900826161169],
        [14.644539215683624, -34.94288552397487],
        [10.031328250455886, -49.49517613219427],
        [10.05692440329194, -49.48725831427153],
        [5.519506570786753, -63.7276360716821],
        [-1.1454978693237265, -84.75227211122905],
        [132.00261073454925, -43.06372736757422],
        [129.38256161058513, -33.77785182141449],
        [167.21715993163073, -23.083874240552],
        [168.9888226067713, -22.28342596122402],
        [158.70400820355576, 2.8048929249220436],
        [157.25055556458238, 2.6076961303731707],
        [152.47974068523595, 39.24563787176554],
        [125.8498725749679, 122.88485495193103],
      ],
    ],
  ],
  garage: [
    [
      [
        [129.38256161058513, -33.77785182141449],
        [132.00261073454925, -43.06372736757422],
        [-2.157884834850524, -85.06924949643413],
        [-2.117345606385822, -85.20030180121852],
        [-76.19301633597283, -108.47581699994959],
        [-48.90029747630146, -196.70575737749752],
        [-42.072257547589444, -198.37972900676246],
        [21.555679106946275, -178.03923121815575],
        [21.525171506716706, -177.94951244085965],
        [33.05832949559068, -174.29632629882278],
        [128.28877119911226, -143.6616169541582],
        [128.30682382401721, -143.7199761827574],
        [198.33643088355387, -121.23611023406244],
        [183.25074150714562, -74.9160846450842],
        [170.78017805958407, -34.602143219534646],
        [169.51407582598415, -29.693209886292294],
        [167.21715993163073, -23.083874240552],
      ],
    ],
  ],
  garageRoof: [
    [
      [
        [129.38256161058513, -33.77785182141449],
        [132.00261073454925, -43.06372736757422],
        [-1.1454978693237265, -84.75227211122905],
        [-1.3242679716958676, -85.31619916797753],
        [-1.3630935972639833, -85.32820934137952],
        [-5.824038128763444, -99.32858083644497],
        [-26.954254353702527, -93.00437352063621],
        [-76.19301633597283, -108.47581699994959],
        [-48.90029747630146, -196.70575737749752],
        [-42.072257547589444, -198.37972900676246],
        [21.555679106946275, -178.03923121815575],
        [21.525171506716706, -177.94951244085965],
        [33.05832949559068, -174.29632629882278],
        [128.28877119911226, -143.6616169541582],
        [128.30682382401721, -143.7199761827574],
        [198.33643088355387, -121.23611023406244],
        [183.25074150714562, -74.9160846450842],
        [170.78017805958407, -34.602143219534646],
        [169.51407582598415, -29.693209886292294],
        [167.21715993163073, -23.083874240552],
      ],
    ],
  ],
  tower: [
    [
      [
        [-103.92080812782903, 33.3826124336932],
        [-79.83065524250752, 11.807558796864118],
        [-44.22352715895629, 18.27877598717221],
        [-13.195982205422748, -6.95569304061417],
        [-9.827052385248045, -30.902031420966345],
        [-14.343406832814308, -45.67676958713902],
        [-14.340556418716416, -45.68598420101466],
        [-28.633319196934888, -92.50183468940766],
        [-5.824038128763444, -99.32858083644497],
        [-1.3630935972639833, -85.32820934137952],
        [-1.3242679716958676, -85.31619916797753],
        [5.519506570786753, -63.7276360716821],
        [10.05692440329194, -49.48725831427153],
        [10.031328250455886, -49.49517613219427],
        [14.644539215683624, -34.94288552397487],
        [14.634059750397157, -34.90900826161169],
        [16.038392589239194, -30.473175464069342],
        [17.163788804607954, -24.31964738212304],
        [17.538489615588595, -14.107387122568836],
        [16.141527753313717, -4.69557514370923],
        [12.545341042455432, 5.297980833423698],
        [7.336596673258368, 14.792714272246831],
        [0.5152946489421559, 23.788625171806395],
        [-5.210848119385231, 29.244183919473766],
        [-5.3083623007450935, 29.559420757972077],
        [-6.284499891643032, 30.26710118770677],
        [-22.69822639976827, 40.081859367728526],
        [-30.041673156018227, 42.60603215509545],
        [-38.62479146803753, 44.24191200315049],
        [-42.20620859278206, 44.39609382647674],
        [-42.14650396432377, 44.20308499374656],
        [-47.93217450070304, 44.139297763936945],
        [-57.11362109779783, 42.81359626635938],
      ],
    ],
  ],
  lower: [
    [
      [
        [
          [81.00999930953412, 231.9373388534352],
          [60.433884529315975, 180.13881795786588],
          [48.26934909244655, 181.92887963116425],
          [43.49982799675597, 194.0835686781702],
          [-32.651691252383834, 117.95296980418156],
          [-32.672341523228724, 118.01972651591824],
          [-37.66419631804443, 112.94184177587302],
          [-49.184280003870015, 98.77709299174795],
          [-56.88584327981779, 91.85136201945818],
          [-56.87396655296645, 91.81296779031005],
          [-95.32239930530238, 56.992341776913634],
          [-96.72791377758699, 48.48048383163682],
          [-92.51007658417262, 49.53280497868494],
          [-96.31875060093533, 35.73420439837911],
          [-116.66708756050426, 32.973449256734284],
          [-117.3165949620575, 33.336077723593746],
          [-117.40766792933752, 24.379617837611722],
          [-102.69052849136885, 6.088018518801398],
          [-101.54458262154112, 6.6195790643687324],
          [-99.40223254485925, 2.0010699545956214],
          [-96.21071033743156, -1.9656007208715636],
          [-96.62611415571763, -2.2998282430376484],
          [-95.14503184596552, -7.176664545465986],
          [-92.87490100047249, -12.070645274575005],
          [-93.5619550352821, -12.389343414856743],
          [-91.19813884372158, -20.17280321271193],
          [-87.18628402190261, -24.79539965402827],
          [-87.93806895231869, -30.907403909892626],
          [-81.72044957912968, -51.380480709334336],
          [-81.54981031694328, -51.441515127937876],
          [-81.63206950743164, -51.67149434121029],
          [-81.45222032070042, -52.26369305767447],
          [-75.6759103277034, -69.84336755109808],
          [-75.61172055764624, -69.82240705318011],
          [-74.23501307981496, -74.03845844584299],
          [-65.10982028896386, -51.28430981973552],
          [-62.48214017905502, -71.926220502365],
          [-62.5081701654554, -71.93427252073548],
          [-59.63806288331526, -94.2680532436386],
          [-66.86803813912258, -96.59920243725854],
          [-64.23094649747104, -104.67507481203424],
          [-64.21840543724656, -104.71324238905414],
          [-2.117345606385822, -85.20030180121852],
          [-2.157884834850524, -85.06924949643413],
          [74.1184586011739, -61.187199728266464],
          [72.73371472068436, -56.17803189116495],
          [70.76254607604722, -55.41430683920775],
          [71.77522263207355, -52.800596225312425],
          [70.98264456776198, -50.11195028501341],
          [71.05120823263556, -50.09173860300163],
          [71.03216232524086, -50.022842001908714],
          [73.0696907188741, -49.459583778954084],
          [74.36258719317404, -46.122627652700444],
          [73.4096953977719, -43.721328291906865],
          [75.63512104492422, -42.83822730288727],
          [76.50010928183214, -40.6056991355797],
          [78.90907246960222, -41.539046741705675],
          [92.9089831788234, -35.98355446573612],
          [94.90281285429967, -30.589900716459564],
          [84.13859912114891, 2.802973048313941],
          [84.09083395925222, 2.7881975522708196],
          [82.84230454191783, 6.824353738007275],
          [81.54610072690599, 10.845452857844059],
          [81.59368769867396, 10.860792547941772],
          [81.57891220263083, 10.90855770983847],
          [85.61506838836706, 12.157087127172803],
          [89.63616750820407, 13.45329094218469],
          [89.65150719830179, 13.405703970416736],
          [107.59721117078891, 18.956960733870424],
          [110.56727780405674, 20.997411451584153],
          [111.20282802752696, 20.07230872986301],
          [112.27507956137114, 20.403994997980533],
          [113.33996705388243, 16.96150323099509],
          [129.594903110327, -6.699074693299259],
          [146.45863625404834, -14.733256971961957],
          [148.978706197508, -13.994130173076108],
          [149.63459886178663, -16.23041140638521],
          [151.7460271589783, -17.21682890791469],
          [151.73248639358724, -17.2458129386805],
          [151.76136728798895, -17.259572310227497],
          [150.63182543075965, -19.630478495112825],
          [152.83682800165403, -27.14848584180666],
          [167.21715993163073, -23.083874240552],
          [168.9888226067713, -22.28342596122402],
          [158.70400820355576, 2.8048929249220436],
          [157.25055556458238, 2.6076961303731707],
          [152.47974068523595, 39.24563787176554],
          [125.8498725749679, 122.88485495193103],
        ],
      ],
      [
        [
          [92.259527891569, 5.315070697502577],
          [99.56570892740356, -17.350252295930087],
          [99.70889170203786, -17.30596067341601],
          [102.83926930232931, -27.42562044249233],
          [104.85873923620152, -28.17214205289911],
          [103.89475752917546, -30.779879119052012],
          [104.74773762455692, -33.42600426623451],
          [104.70015065278896, -33.44134395633222],
          [104.71492614883209, -33.48910911822892],
          [102.65805466700104, -34.12537402834752],
          [100.78920023560497, -39.18094815021615],
          [101.75611722881818, -41.61759118665189],
          [99.56740150058576, -42.486124820547104],
          [98.75094020456126, -44.694793687605554],
          [96.29208383263003, -43.78584753904199],
          [82.22011952884678, -49.36993236794704],
          [80.74663091969575, -53.17299544299633],
          [82.34941741323726, -58.610094440644644],
          [132.00261073454925, -43.06372736757422],
          [129.38256161058513, -33.77785182141449],
          [144.65689288772865, -29.46055063443243],
          [142.55864129987054, -22.306513237400814],
          [127.32172726666144, -15.188128638857542],
          [125.82209157410836, -16.218385903426835],
          [124.0709440295611, -13.66942706465801],
          [121.26910193911742, -12.360461906707044],
          [122.03920887113824, -10.712046742123057],
          [107.73889269426905, 10.103399351909022],
        ],
      ],
      [
        [
          [-88.7394097638676, -67.24626174376152],
          [-89.49425642428032, -67.51395310933863],
          [-91.48707568291036, -69.88251166912136],
          [-92.61530192795048, -68.93326303014575],
          [-92.9311698532552, -71.50126622580055],
          [-89.9997402931087, -80.43841171990371],
          [-90.15201571403506, -80.48551602752079],
          [-84.06171631143565, -98.5418602875144],
          [-80.9807010583498, -90.85918655175425],
        ],
      ],
      [
        [
          [-77.92341177613493, -100.16376862555742],
          [-78.91749440565414, -100.48428907524138],
          [-76.4233817154813, -108.54707736248663],
          [-76.36998576647377, -108.5305600598763],
          [-74.67004189560504, -113.89980938579025],
          [-74.52546479922106, -113.86655778398699],
          [-76.19301633597283, -108.47581699994959],
          [-75.28590192624002, -108.19079014804568],
        ],
      ],
      [
        [
          [-72.0960509051418, -122.02972451257067],
          fontainebleauLowerWall.join,
          fontainebleauLowerWall.corner,
        ],
      ],
    ],
    [
      [
        [
          [129.38256161058513, -33.77785182141449],
          [132.00261073454925, -43.06372736757422],
          [82.34941741323726, -58.610094440644644],
          [90.46922271152987, -86.15473961100423],
          [93.8105972171404, -93.12382396410432],
          [93.80546748587176, -93.07812332100852],
          [92.66805622937278, -89.40118194108814],
          [93.01243854618765, -89.29465200677276],
          [91.53000109728927, -88.33173636554189],
          [93.01592521957701, -86.04411170686983],
          [92.7116441696889, -83.33327970933843],
          [94.93914953057354, -83.08325031966817],
          [95.79703752909352, -81.76250607010877],
          [95.09133336567771, -79.69626242229609],
          [97.72298774808661, -78.79744806596239],
          [99.23781283694477, -76.46532950427445],
          [101.06887591127708, -77.6546945433627],
          [120.40905282524646, -71.04925699787552],
          [120.85049722129183, -69.19490258322372],
          [123.78974795511628, -69.89461551553427],
          [126.64897256913429, -68.9180768985181],
          [127.26506451212607, -70.72194334804234],
          [129.58954075217608, -71.27530413053512],
          [130.49558977293788, -70.87624264677365],
          [128.80238796018565, -68.04262569972818],
          [129.8885914463464, -67.39357477077223],
          [129.07434577574656, -63.21187597596952],
          [127.00190030758118, -61.77664926420637],
          [128.40139178590223, -59.75580492776039],
          [127.93157748528893, -57.34299271936574],
          [130.4059995061437, -56.861181972924115],
          [141.88954225489513, -40.279121499079636],
          [141.79579114779486, -40.21248150102654],
          [146.0535615946307, -34.22252494593092],
          [144.65689288772865, -29.46055063443243],
        ],
      ],
      [
        [
          [152.83682800165403, -27.14848584180666],
          [154.36718518806916, -32.3662741212407],
          [156.62557868938214, -33.93027507014191],
          [156.5961034221616, -33.97283690617344],
          [156.63830082013976, -34.00283158683466],
          [155.3703571143603, -35.78661204347485],
          [155.98629150331243, -37.8866546113823],
          [153.35025372795766, -38.659794328276575],
          [137.4296474990334, -61.648906751530376],
          [138.66027393636017, -67.96900064411528],
          [142.14839351341192, -73.80645880912215],
          [146.837799640298, -75.23755564679948],
          [155.1197432378707, -71.42608838710878],
          [157.69813933361235, -58.7351953214812],
          [156.36250500650874, -57.57862463506406],
          [158.4145867180398, -55.20883365892145],
          [159.0387288796744, -52.136799286802905],
          [160.7701535507745, -52.48857111160274],
          [172.22212646503763, -39.26357041170258],
          [170.78017805958407, -34.602143219534646],
          [169.51407582598415, -29.693209886292294],
          [167.21715993163073, -23.083874240552],
        ],
      ],
      [
        [
          [74.1184586011739, -61.187199728266464],
          [-2.157884834850524, -85.06924949643413],
          [-2.117345606385822, -85.20030180121852],
          [-64.21840543724656, -104.71324238905416],
          [-62.422087559976866, -110.1801725931817],
          [-62.43222655315694, -110.18350405234193],
          [-62.428913773067876, -110.19364916401814],
          [-67.93733367101476, -111.99236605768206],
          [-71.57852494967555, -113.18878465901682],
          [-62.04483035953599, -110.99610944175143],
          [-58.75132671670143, -109.9178495651922],
          [-58.65366062457626, -110.2161669163136],
          [-57.19112272156079, -109.8797946333615],
          [-56.019484681755664, -107.80999533025565],
          [-53.75791990020214, -109.0901848266844],
          [-51.22527924981951, -108.50769727835488],
          [-50.69218272681292, -110.82558704031813],
          [-38.95242305460025, -117.47103763521139],
          [-36.685267760471625, -116.73775011779051],
          [-35.88682074192004, -119.20636350910702],
          [-33.62894097387462, -120.48446705353221],
          [-34.80274130542142, -122.55808623085514],
          [-30.32335392261075, -136.40731532330022],
          [-28.51156549539496, -136.83994253329726],
          [-29.221628241957596, -139.8135961479834],
          [-28.28078012751068, -142.72248077095037],
          [-30.053106087053834, -143.2957209483214],
          [-32.395057438957515, -153.1035191136532],
          [-31.392997635486587, -155.92157046992673],
          [-33.223379728290055, -156.57242884271975],
          [-33.674571539435, -158.4619634882465],
          [-36.58369400708161, -157.76730978706811],
          [-42.407872566315255, -159.83830654497058],
          [-42.37489716470046, -159.93902865074793],
          [-42.440568363537835, -159.9605287389309],
          [-39.64099345641892, -169.01079333175483],
          [-55.910538654490274, -174.04355342618047],
          [-48.90029747630146, -196.70575737749752],
          [-42.072257547589444, -198.37972900676246],
          [21.555679106946275, -178.03923121815575],
          [21.525171506716706, -177.94951244085965],
          [33.05832949559068, -174.29632629882278],
          [128.28877119911226, -143.6616169541582],
          [128.30682382401721, -143.7199761827574],
          [198.33643088355387, -121.23611023406244],
          [184.56736120110398, -78.95871447746536],
          [175.0674562690071, -82.346221295432],
          [164.175050556146, -95.171909162293],
          [164.17505055614595, -95.17190916229302],
          [160.84276511357433, -106.42055478490788],
          [161.84112575026683, -107.13780187105453],
          [159.78067048676633, -110.00581969709575],
          [158.77761118983298, -113.3918017097786],
          [157.59894656393087, -113.04263549845524],
          [154.18401592548918, -117.79599370973993],
          [154.89200860572925, -119.59660181966512],
          [152.10239981745482, -120.69346603567362],
          [150.35347058300422, -123.12786017649434],
          [148.78214278566543, -121.99897924649663],
          [128.3621167092262, -130.02806059559182],
          [127.17114003245878, -132.37690213398994],
          [125.08220444191124, -131.31771038906356],
          [122.90252196117272, -132.17475375852524],
          [121.93884501703458, -129.72387457658968],
          [106.11846091652194, -121.70217188903317],
          [103.79142530642099, -122.49550672414348],
          [102.978109090065, -120.10986107495206],
          [100.73010244990749, -118.97001258629167],
          [101.84194738133372, -116.77723449908378],
          [98.26606708879888, -106.2883458105776],
          [98.03795492203959, -106.35179026934784],
          [97.29546167613037, -103.68218371250458],
          [97.10400777421927, -103.74140734449489],
          [97.07445989129755, -103.64588707178518],
          [96.97826336029249, -103.67315293517296],
          [96.83538449310689, -103.16906285074354],
          [93.4343869735149, -103.66570424622793],
          [90.18536301022536, -105.22347070291089],
          [89.69994526438492, -104.21103788175495],
          [88.58894144398063, -104.37327572067586],
          [88.06829986125854, -100.80792505209685],
          [84.22098068166076, -92.78359498945468],
          [83.61440485281582, -92.96240570196919],
          [82.50927809238371, -89.21350737668885],
          [80.8195507920801, -85.68925348961963],
          [81.38977890634862, -85.41585377355052],
          [75.61725741900773, -65.83385023209662],
          [75.41819952956853, -65.88887817350884],
        ],
      ],
      [
        [
          [-75.28590192624002, -108.19079014804569],
          [-76.19301633597283, -108.47581699994959],
          [-74.52546479922106, -113.86655778398699],
          [-73.50870544969001, -113.63271108305055],
          [-75.25462491666205, -108.28597888413756],
        ],
      ],
      [
        [
          fontainebleauLowerWall.corner,
          fontainebleauLowerWall.end,
          [-50.27327537060796, -163.40235493080854],
          [-51.7703141273005, -158.56283560974038],
          [-53.16456197752446, -154.64185002415383],
          [-53.06470454025281, -154.60634211059337],
          [-64.31579171116813, -120.24032572732206],
        ],
      ],
      [
        [
          [-55.998146836927816, -118.32733243712121],
          [-45.053402973012396, -151.7576348802785],
          [-40.419162391163994, -150.10976348987748],
          [-38.04323739272816, -140.1596879591952],
          [-42.95539221374537, -124.97244210613839],
          [-55.071177955128206, -118.11413684174308],
        ],
      ],
      [
        [
          [175.1815793849208, -48.8306771559589],
          [166.30033037622553, -59.08694699132469],
          [163.29679350829304, -73.87038746912947],
          [164.49288504915066, -76.4693767832133],
          [162.59092369240713, -77.34468622658473],
          [162.17406313259718, -79.39647834516688],
          [159.3703333028562, -78.8268473500009],
          [150.65329005835522, -82.83855360425036],
          [150.07254874550645, -84.74152187230189],
          [152.4535248835702, -84.5049221451282],
          [153.98675288702842, -82.58397558689035],
          [155.95725094767334, -84.15675375418739],
          [158.46610324354424, -83.90744685890499],
          [158.70914089580205, -86.3532098257069],
          [159.78410067204896, -87.2112026857711],
          [167.73941640362096, -77.84390595213972],
          [167.13553448885853, -76.15038293101139],
          [170.0647225154076, -75.1058835931795],
          [172.07779534177234, -72.73551249198846],
          [173.44823588437336, -73.89937945571934],
          [181.9936440124235, -70.85223019443848],
        ],
      ],
      [
        [
          [124.21168303208943, -78.7325965172632],
          [103.25073721903009, -85.89159092969267],
          [103.0589103813791, -86.18691408746592],
          [125.87592734586696, -79.1287836323921],
        ],
      ],
      [
        [
          [139.90273611586917, -82.00814080135882],
          [139.51619111760087, -82.23911721913494],
          [142.59957987117608, -85.13530227360738],
          [144.38935634800978, -84.63751470924522],
          [144.57035262480628, -85.28828001918212],
          [144.98477528634066, -85.24709846885659],
          [144.08098146017446, -83.28324334899122],
        ],
      ],
      [
        [
          [147.45178213349084, -84.31193270826131],
          [145.5395469468967, -85.19197031304145],
          [149.1574339071383, -84.83245765180389],
        ],
      ],
      [
        [
          [106.46868661736198, -104.00696483962177],
          [109.90723659774002, -114.09303177797668],
          [125.5229433033517, -122.0109530909264],
          [146.6607733569431, -113.69963378073925],
          [152.0389604771915, -106.21355203662384],
          [155.46715753539007, -94.64114190047229],
          [153.35712715112015, -92.95699422887955],
          [143.4400506770983, -93.94246298289335],
          [141.62167143640755, -95.87837867716924],
          [140.2676092583197, -94.60652651825569],
        ],
      ],
    ],
  ],
  skylineLower: [
    [
      [
        [
          [81.00999930953412, 231.9373388534352],
          [60.433884529315975, 180.13881795786588],
          [48.26934909244655, 181.92887963116425],
          [43.49982799675597, 194.0835686781702],
          [-32.651691252383834, 117.95296980418156],
          [-32.672341523228724, 118.01972651591824],
          [-37.66419631804443, 112.94184177587302],
          [-49.184280003870015, 98.77709299174795],
          [-56.88584327981779, 91.85136201945818],
          [-56.87396655296645, 91.81296779031005],
          [-95.32239930530238, 56.992341776913634],
          [-96.72791377758699, 48.48048383163682],
          [-92.51007658417262, 49.53280497868494],
          [-96.31875060093533, 35.73420439837911],
          [-116.66708756050426, 32.973449256734284],
          [-117.3165949620575, 33.336077723593746],
          [-117.40766792933752, 24.379617837611722],
          [-102.69052849136885, 6.088018518801398],
          [-101.54458262154112, 6.6195790643687324],
          [-99.40223254485925, 2.0010699545956214],
          [-96.21071033743156, -1.9656007208715636],
          [-96.62611415571763, -2.2998282430376484],
          [-95.14503184596552, -7.176664545465986],
          [-92.87490100047249, -12.070645274575005],
          [-93.5619550352821, -12.389343414856743],
          [-91.19813884372158, -20.17280321271193],
          [-87.18628402190261, -24.79539965402827],
          [-87.93806895231869, -30.907403909892626],
          [-81.72044957912968, -51.380480709334336],
          [-81.54981031694328, -51.441515127937876],
          [-81.63206950743164, -51.67149434121029],
          [-81.45222032070042, -52.26369305767447],
          [-75.6759103277034, -69.84336755109808],
          [-75.61172055764624, -69.82240705318011],
          [-74.23501307981496, -74.03845844584299],
          [-65.10982028896386, -51.28430981973552],
          [-62.48214017905502, -71.926220502365],
          [-62.5081701654554, -71.93427252073548],
          [-59.63806288331526, -94.2680532436386],
          [-66.86803813912258, -96.59920243725854],
          [-64.23094649747104, -104.67507481203424],
          [-64.21840543724656, -104.71324238905414],
          [-2.117345606385822, -85.20030180121852],
          [-2.157884834850524, -85.06924949643413],
          [74.1184586011739, -61.187199728266464],
          [72.73371472068436, -56.17803189116495],
          [70.76254607604722, -55.41430683920775],
          [71.77522263207355, -52.800596225312425],
          [70.98264456776198, -50.11195028501341],
          [71.05120823263556, -50.09173860300163],
          [71.03216232524086, -50.022842001908714],
          [73.0696907188741, -49.459583778954084],
          [74.36258719317404, -46.122627652700444],
          [73.4096953977719, -43.721328291906865],
          [75.63512104492422, -42.83822730288727],
          [76.50010928183214, -40.6056991355797],
          [78.90907246960222, -41.539046741705675],
          [92.9089831788234, -35.98355446573612],
          [94.90281285429967, -30.589900716459564],
          [84.13859912114891, 2.802973048313941],
          [84.09083395925222, 2.7881975522708196],
          [82.84230454191783, 6.824353738007275],
          [81.54610072690599, 10.845452857844059],
          [81.59368769867396, 10.860792547941772],
          [81.57891220263083, 10.90855770983847],
          [85.61506838836706, 12.157087127172803],
          [89.63616750820407, 13.45329094218469],
          [89.65150719830179, 13.405703970416736],
          [107.59721117078891, 18.956960733870424],
          [110.56727780405674, 20.997411451584153],
          [111.20282802752696, 20.07230872986301],
          [112.27507956137114, 20.403994997980533],
          [113.33996705388243, 16.96150323099509],
          [129.594903110327, -6.699074693299259],
          [146.45863625404834, -14.733256971961957],
          [148.978706197508, -13.994130173076108],
          [149.63459886178663, -16.23041140638521],
          [151.7460271589783, -17.21682890791469],
          [151.73248639358724, -17.2458129386805],
          [151.76136728798895, -17.259572310227497],
          [150.63182543075965, -19.630478495112825],
          [152.83682800165403, -27.14848584180666],
          [167.21715993163073, -23.083874240552],
          [168.9888226067713, -22.28342596122402],
          [158.70400820355576, 2.8048929249220436],
          [157.25055556458238, 2.6076961303731707],
          [152.47974068523595, 39.24563787176554],
          [125.8498725749679, 122.88485495193103],
        ],
      ],
      [
        [
          [92.259527891569, 5.315070697502577],
          [99.56570892740356, -17.350252295930087],
          [99.70889170203786, -17.30596067341601],
          [102.83926930232931, -27.42562044249233],
          [104.85873923620152, -28.17214205289911],
          [103.89475752917546, -30.779879119052012],
          [104.74773762455692, -33.42600426623451],
          [104.70015065278896, -33.44134395633222],
          [104.71492614883209, -33.48910911822892],
          [102.65805466700104, -34.12537402834752],
          [100.78920023560497, -39.18094815021615],
          [101.75611722881818, -41.61759118665189],
          [99.56740150058576, -42.486124820547104],
          [98.75094020456126, -44.694793687605554],
          [96.29208383263003, -43.78584753904199],
          [82.22011952884678, -49.36993236794704],
          [80.74663091969575, -53.17299544299633],
          [82.34941741323726, -58.610094440644644],
          [132.00261073454925, -43.06372736757422],
          [129.38256161058513, -33.77785182141449],
          [144.65689288772865, -29.46055063443243],
          [142.55864129987054, -22.306513237400814],
          [127.32172726666144, -15.188128638857542],
          [125.82209157410836, -16.218385903426835],
          [124.0709440295611, -13.66942706465801],
          [121.26910193911742, -12.360461906707044],
          [122.03920887113824, -10.712046742123057],
          [107.73889269426905, 10.103399351909022],
        ],
      ],
      [
        [
          [-88.7394097638676, -67.24626174376152],
          [-89.49425642428032, -67.51395310933863],
          [-91.48707568291036, -69.88251166912136],
          [-92.61530192795048, -68.93326303014575],
          [-92.9311698532552, -71.50126622580055],
          [-89.9997402931087, -80.43841171990371],
          [-90.15201571403506, -80.48551602752079],
          [-84.06171631143565, -98.5418602875144],
          [-80.9807010583498, -90.85918655175425],
        ],
      ],
    ],
    [
      [
        [
          [74.1184586011739, -61.187199728266464],
          [-2.157884834850524, -85.06924949643413],
          [-2.117345606385822, -85.20030180121852],
          [-64.21840543724656, -104.71324238905416],
          [-62.422087559976866, -110.1801725931817],
          [-62.43222655315694, -110.18350405234193],
          [-62.428913773067876, -110.19364916401814],
          [-67.93733367101476, -111.99236605768206],
          [-71.57852494967555, -113.18878465901682],
          [-62.04483035953599, -110.99610944175143],
          [-58.75132671670143, -109.9178495651922],
          [-58.65366062457626, -110.2161669163136],
          [-57.19112272156079, -109.8797946333615],
          [-56.019484681755664, -107.80999533025565],
          [-53.75791990020214, -109.0901848266844],
          [-51.22527924981951, -108.50769727835488],
          [-50.69218272681292, -110.82558704031813],
          [-38.95242305460025, -117.47103763521139],
          [-36.685267760471625, -116.73775011779051],
          [-35.88682074192004, -119.20636350910702],
          [-33.62894097387462, -120.48446705353221],
          [-34.80274130542142, -122.55808623085514],
          [-30.32335392261075, -136.40731532330022],
          [-28.51156549539496, -136.83994253329726],
          [-29.221628241957596, -139.8135961479834],
          [-28.28078012751068, -142.72248077095037],
          [-30.053106087053834, -143.2957209483214],
          [-32.395057438957515, -153.1035191136532],
          [-31.392997635486587, -155.92157046992673],
          [-33.223379728290055, -156.57242884271975],
          [-33.674571539435, -158.4619634882465],
          [-36.58369400708161, -157.76730978706811],
          [-42.407872566315255, -159.83830654497058],
          [-42.37489716470046, -159.93902865074793],
          [-42.440568363537835, -159.9605287389309],
          [-39.64099345641892, -169.01079333175483],
          [-55.910538654490274, -174.04355342618047],
          [-48.90029747630146, -196.70575737749752],
          [-42.072257547589444, -198.37972900676246],
          [21.555679106946275, -178.03923121815575],
          [21.525171506716706, -177.94951244085965],
          [33.05832949559068, -174.29632629882278],
          [128.28877119911226, -143.6616169541582],
          [128.30682382401721, -143.7199761827574],
          [198.33643088355387, -121.23611023406244],
          [184.56736120110398, -78.95871447746536],
          [175.0674562690071, -82.346221295432],
          [164.175050556146, -95.171909162293],
          [164.17505055614595, -95.17190916229302],
          [160.84276511357433, -106.42055478490788],
          [161.84112575026683, -107.13780187105453],
          [159.78067048676633, -110.00581969709575],
          [158.77761118983298, -113.3918017097786],
          [157.59894656393087, -113.04263549845524],
          [154.18401592548918, -117.79599370973993],
          [154.89200860572925, -119.59660181966512],
          [152.10239981745482, -120.69346603567362],
          [150.35347058300422, -123.12786017649434],
          [148.78214278566543, -121.99897924649663],
          [128.3621167092262, -130.02806059559182],
          [127.17114003245878, -132.37690213398994],
          [125.08220444191124, -131.31771038906356],
          [122.90252196117272, -132.17475375852524],
          [121.93884501703458, -129.72387457658968],
          [106.11846091652194, -121.70217188903317],
          [103.79142530642099, -122.49550672414348],
          [102.978109090065, -120.10986107495206],
          [100.73010244990749, -118.97001258629167],
          [101.84194738133372, -116.77723449908378],
          [98.26606708879888, -106.2883458105776],
          [98.03795492203959, -106.35179026934784],
          [97.29546167613037, -103.68218371250458],
          [97.10400777421927, -103.74140734449489],
          [97.07445989129755, -103.64588707178518],
          [96.97826336029249, -103.67315293517296],
          [96.83538449310689, -103.16906285074354],
          [93.4343869735149, -103.66570424622793],
          [90.18536301022536, -105.22347070291089],
          [89.69994526438492, -104.21103788175495],
          [88.58894144398063, -104.37327572067586],
          [88.06829986125854, -100.80792505209685],
          [84.22098068166076, -92.78359498945468],
          [83.61440485281582, -92.96240570196919],
          [82.50927809238371, -89.21350737668885],
          [80.8195507920801, -85.68925348961963],
          [81.38977890634862, -85.41585377355052],
          [75.61725741900773, -65.83385023209662],
          [75.41819952956853, -65.88887817350884],
        ],
      ],
      [
        [
          [129.38256161058513, -33.77785182141449],
          [132.00261073454925, -43.06372736757422],
          [82.34941741323726, -58.610094440644644],
          [90.46922271152987, -86.15473961100423],
          [93.8105972171404, -93.12382396410432],
          [93.80546748587176, -93.07812332100852],
          [92.66805622937278, -89.40118194108814],
          [93.01243854618765, -89.29465200677276],
          [91.53000109728927, -88.33173636554189],
          [93.01592521957701, -86.04411170686983],
          [92.7116441696889, -83.33327970933843],
          [94.93914953057354, -83.08325031966817],
          [95.79703752909352, -81.76250607010877],
          [95.09133336567771, -79.69626242229609],
          [97.72298774808661, -78.79744806596239],
          [99.23781283694477, -76.46532950427445],
          [101.06887591127708, -77.6546945433627],
          [120.40905282524646, -71.04925699787552],
          [120.85049722129183, -69.19490258322372],
          [123.78974795511628, -69.89461551553427],
          [126.64897256913429, -68.9180768985181],
          [127.26506451212607, -70.72194334804234],
          [129.58954075217608, -71.27530413053512],
          [130.49558977293788, -70.87624264677365],
          [128.80238796018565, -68.04262569972818],
          [129.8885914463464, -67.39357477077223],
          [129.07434577574656, -63.21187597596952],
          [127.00190030758118, -61.77664926420637],
          [128.40139178590223, -59.75580492776039],
          [127.93157748528893, -57.34299271936574],
          [130.4059995061437, -56.861181972924115],
          [141.88954225489513, -40.279121499079636],
          [141.79579114779486, -40.21248150102654],
          [146.0535615946307, -34.22252494593092],
          [144.65689288772865, -29.46055063443243],
        ],
      ],
      [
        [
          [106.46868661736198, -104.00696483962177],
          [109.90723659774002, -114.09303177797668],
          [125.5229433033517, -122.0109530909264],
          [146.6607733569431, -113.69963378073925],
          [152.0389604771915, -106.21355203662384],
          [155.46715753539007, -94.64114190047229],
          [153.35712715112015, -92.95699422887955],
          [143.4400506770983, -93.94246298289335],
          [141.62167143640755, -95.87837867716924],
          [140.2676092583197, -94.60652651825569],
        ],
      ],
    ],
  ],
  ground: -3.4,
  clearanceY: 9.6,
};

function fontainebleau(out, detail) {
  const pale = color('#d2d0c6');
  const wall = color('#a6a9a8');
  const deck = color('#a9aaa3');
  const shadow = color('#747e79');
  const stone = color('#b0b4b1');
  const curtain = color('#234664');
  const blueGlass = color('#285473');
  const mullion = color('#49677e');
  const lobbyGlass = color('#233e47');
  const silver = color('#c2c8c7');
  const cladding = color('#c4c5be');

  function face(slot, points, direction, tint) {
    if (normalFor(...points.slice(0, 3)).reduce((sum, v, i) => sum + v * direction[i], 0) < 0)
      points.reverse();
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }

  function cap(rings, y, slot, tint, sign = 1) {
    const points = rings.flat(1).map(([x, z]) => [Math.fround(x), Math.fround(z)]);
    const holes = [];
    let index = 0;
    for (const ring of rings.slice(0, -1)) {
      index += ring.length;
      holes.push(index);
    }
    const faces = earcut(points.flat(), holes, 2);
    for (let i = 0; i < faces.length; i += 3) {
      const triangle = faces.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
      const [a, b, c] = triangle;
      const signed = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      if (Math.abs(signed) < 0.00001) continue;
      if (signed * sign < 0) triangle.reverse();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        triangle,
        [0, sign, 0],
        triangle.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }

  function envelope(rings, bottom, top, slot, tint, type) {
    const { corner, join, end } = fontainebleauLowerWall;
    for (const ring of rings)
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length],
          dx = b[0] - a[0],
          dz = b[1] - a[1],
          length = Math.hypot(dx, dz);
        if (length < 0.001 || (a === join && b === corner)) continue;
        const wallStart =
          a === corner && b === end ? Math.hypot(join[0] - a[0], join[1] - a[1]) / length : 0;
        const n = [dz / length, 0, -dx / length];
        const point = (t, y, s) => [a[0] + dx * t + n[0] * s, y, a[1] + dz * t + n[2] * s];
        const panel = (ref, left, right, from, to, offset, tone) => {
          const visibleLeft = Math.max(left, wallStart);
          if (visibleLeft >= right || from >= to) return;
          face(
            ref,
            [
              point(visibleLeft, from, offset),
              point(right, from, offset),
              point(right, to, offset),
              point(visibleLeft, to, offset),
            ],
            n,
            tone,
          );
        };
        panel(slot, 0, 1, bottom, top, 0, tint);
        if (!detail || !type || length < 3.6) continue;
        if (type === 'tower') {
          const beltBottom = 114.5;
          const beltTop = 115.9;
          const parts = Math.max(1, Math.round(length / 9.6));
          const belowAndAboveBelt = (surface, left, right, from, to, offset, tone) => {
            if (from < beltBottom) {
              panel(surface, left, right, from, Math.min(to, beltBottom - 0.03), offset, tone);
            }
            if (to > beltTop) {
              panel(surface, left, right, Math.max(from, beltTop + 0.03), to, offset, tone);
            }
          };
          panel('trim', 0.001, 0.999, beltBottom, beltTop, 0.074, silver);
          // A separate district shell keeps the broad glazing and belt continuous under reduction.
          if (detail === 'district') {
            for (let at = bottom + 1.15; at + 9.48 < top; at += 9.9)
              belowAndAboveBelt('glass', 0.01, 0.99, at, at + 9.48, 0.034, blueGlass);
            continue;
          }
          for (let col = 1; col < parts; col++) {
            const u = col / parts;
            belowAndAboveBelt(
              'trim',
              u - 0.009 / parts,
              u + 0.009 / parts,
              bottom + 0.4,
              top - 0.5,
              0.059,
              mullion,
            );
          }
          const rows = Math.floor((top - bottom - 3) / 3.3);
          for (let row = 0; row < rows; row++) {
            const at = bottom + 1.15 + row * 3.3;
            for (let col = 0; col < parts; col++) {
              belowAndAboveBelt(
                'glass',
                (col + 0.02) / parts,
                (col + 0.98) / parts,
                at,
                at + 2.98,
                0.034,
                blueGlass,
              );
            }
          }
        } else if (type === 'garage') {
          for (let row = 0; row < 5; row++) {
            const at = bottom + 2.78 + 4.15 * row;
            if (at > top - 1.8) continue;
            panel('trim', 0.018, 0.982, at, at + 1.55, 0.026, shadow);
            panel('stone', 0.02, 0.98, at + 1.66, at + 2.03, 0.044, pale);
          }
        } else if (type === 'arrival') {
          const stripFront = n[2] > 0.35 && (a[1] + b[1]) / 2 > 20;
          const southReturn = n[0] > 0.4 && (a[0] + b[0]) / 2 > 20 && (a[1] + b[1]) / 2 > 28;
          if (stripFront || southReturn) {
            panel('glass', 0.025, 0.975, 0.45, 4.35, 0.034, lobbyGlass);
            panel('trim', 0.008, 0.992, top - 1.55, top - 0.55, 0.082, pale);
            const bays = Math.max(1, Math.round(length / 5.5));
            for (let bay = 1; bay < bays; bay++) {
              const u = bay / bays;
              panel('trim', u - 0.011 / bays, u + 0.011 / bays, 0.45, 4.35, 0.072, mullion);
            }
          }
        } else {
          // Broad horizontal cladding reads as a continuous podium above the lower storefront.
          if (length < 6.4) continue;
          panel('stone', 0.006, 0.994, bottom + 3.1, bottom + 10.65, 0.038, cladding);
          panel('stone', 0.006, 0.994, bottom + 10.92, bottom + 17.9, 0.038, pale);
          panel('stone', 0.006, 0.994, bottom + 18.17, top - 1.5, 0.038, cladding);
          panel('trim', 0.004, 0.996, top - 1.34, top - 0.42, 0.078, pale);
        }
      }
  }
  const { podium, podiumRoof, garage, garageRoof, tower, lower, skylineLower, ground, clearanceY } =
    fontainebleauSite;
  const podiumTop = 37.8,
    garageTop = 35.2;
  for (const [index, plan] of (detail ? lower : skylineLower).entries())
    for (const rings of plan)
      envelope(
        rings,
        ground,
        clearanceY,
        'wall',
        index === 0 ? wall : stone,
        detail && index === 0 ? 'arrival' : undefined,
      );
  for (const rings of podium) {
    envelope(rings, clearanceY, podiumTop, 'wall', pale, 'gallery');
    cap(rings, clearanceY, 'roof', shadow, -1);
  }
  for (const rings of garage) {
    envelope(rings, clearanceY, garageTop, 'wall', stone, 'garage');
    cap(rings, clearanceY, 'roof', shadow, -1);
  }
  for (const rings of podiumRoof) cap(rings, podiumTop, 'roof', deck);
  for (const rings of garageRoof) cap(rings, garageTop, 'roof', deck);

  for (const rings of tower) {
    envelope(rings, 34.95, 216.1, 'glass', curtain, 'tower');
    envelope(rings, 216.1, 221.65, 'glass', color('#7998aa'));
    envelope(rings, 221.65, 225.25, 'glass', silver);
    cap(rings, 225.25, 'roof', silver);
  }
}

// Retained W276426484 Alexandria footprint in metres east and south of the SAHARA reference.
const alexandriaFooting = [
  [28.69, 17.473, -1.47],
  [31.317, -36.036, -1.575],
  [49.867, -34.862, -1.627],
  [47.239, 18.412, -1.575],
];
const saharaHeading = west + 0.22;

function alexandriaLocal([east, south], y) {
  const c = Math.cos(saharaHeading);
  const s = Math.sin(saharaHeading);
  return [c * east - s * south, y, s * east + c * south];
}

function alexandriaWall(out, a, b, lowA, lowB, top, slot, tint) {
  const p = [
    alexandriaLocal(a, lowA),
    alexandriaLocal(b, lowB),
    alexandriaLocal(b, top),
    alexandriaLocal(a, top),
  ];
  const n = normalFor(...p);
  quad(out, slot, p, n, color(tint));
  return n;
}

function alexandriaPanels(out, a, b, normal, detail) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const frontsStrip = length > 40 && (a[0] + b[0]) / 2 < 40;
  const at = (u, y, relief) => {
    const [x, , z] = alexandriaLocal([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], y);
    return [x + normal[0] * relief, y, z + normal[2] * relief];
  };
  const panel = (u, v, y, h, relief, slot, tint) =>
    quad(
      out,
      slot,
      [at(u, y, relief), at(v, y, relief), at(v, h, relief), at(u, h, relief)],
      normal,
      color(tint),
    );
  const floors = detail ? 19 : 7;
  const columns = Math.max(1, Math.round(length / (detail ? 4.3 : 7.3)));
  const base = 12.5;
  const pitch = (67.9 - base) / floors;
  for (let floor = 0; floor < floors; floor++) {
    const sill = base + floor * pitch;
    for (let bay = 0; bay < columns; bay++) {
      const edge = frontsStrip ? 0.11 : length > 40 ? 0.2 : 0.31;
      const lo = (bay + edge) / columns;
      const hi = (bay + 1 - edge) / columns;
      panel(
        lo,
        hi,
        sill + pitch * 0.18,
        sill + pitch * 0.74,
        0.033,
        'glass',
        frontsStrip ? '#718baf' : '#697b8a',
      );
      if (detail && length > 40)
        panel(
          lo - 0.004,
          hi + 0.004,
          sill + pitch * 0.105,
          sill + pitch * 0.165,
          0.12,
          'trim',
          '#dbd5ca',
        );
    }
  }
  if (length > 40) {
    for (const t of [0.058, 0.5, 0.942]) {
      const half = (t === 0.5 && frontsStrip ? 1.24 : 0.72) / length;
      panel(t - half, t + half, 8.6, 69.0, 0.162, 'stone', '#e0ddd5');
    }
  }
}

function sahara(out, detail) {
  const ring = alexandriaFooting.toReversed();
  const center = ring.reduce(
    ([e, s], [x, z]) => [e + x / ring.length, s + z / ring.length],
    [0, 0],
  );
  const penthouse = ring.map(([x, z]) => [
    center[0] + (x - center[0]) * 0.66,
    center[1] + (z - center[1]) * 0.42,
  ]);
  for (const [i, a] of ring.entries()) {
    const j = (i + 1) % ring.length,
      b = ring[j];
    alexandriaWall(out, a, b, a[2], b[2], 3.8, 'foundation', '#a8a5a0');
    alexandriaWall(out, a, b, 3.8, 3.8, 11.9, 'wall', '#d3cec6');
    const n = alexandriaWall(out, a, b, 11.9, 11.9, 70.95, 'wall', '#dcd6c9');
    alexandriaPanels(out, a, b, n, detail);
    alexandriaWall(out, a, b, 70.95, 70.95, 74, 'trim', '#b6b2ae');
    alexandriaWall(out, penthouse[i], penthouse[j], 74, 74, 77.42, 'wall', '#b5b1a7');
  }
  for (const [outline, y] of [
    [ring, 74],
    [penthouse, 77.42],
  ]) {
    const points = outline.map((p) => alexandriaLocal(p, y));
    if (normalFor(...points.slice(0, 3))[1] < 0) points.reverse();
    quad(out, 'roof', points, [0, 1, 0], color('#b6aba0'));
  }
}

// Retained footprints in metres east and south of the Westgate reference point.
const westgateGround = [
  [
    [-132.159, 151.688, -0.318],
    [-131.924, 113.921, -0.181],
    [-119.706, 114.147, -0.256],
    [-119.706, 113.323, -0.257],
    [-118.975, 113.336, -0.702],
    [-118.975, 75.565, -2.537],
    [-109.819, 75.565, -2.566],
    [-109.819, 74.985, -2.623],
    [-109.148, 74.985, -2.566],
    [-109.148, 63.348, -3.016],
    [-52.427, 29.506, -1.109],
    [-52.514, 29.45, -0.562],
    [-52.1, 29.203, -0.562],
    [-68.639, 18.417, -0.561],
    [-60.01, 5.713, -0.56],
    [-54.648, -4.614, -0.533],
    [-52.107, -4.191, -0.562],
    [-51.4, -8.432, -0.562],
    [-52.865, -8.676, -0.562],
    [-50.183, -16.339, -0.562],
    [-48.505, -24.488, -0.562],
    [-47.546, -33.597, -0.939],
    [-48.026, -44.143, -0.995],
    [-51.381, -65.716, -0.838],
    [-48.265, -66.914, -0.631],
    [-50.902, -78.18, -0.715],
    [-51.174, -78.323, -0.715],
    [-51.221, -78.525, -0.715],
    [-60.715, -83.509, -0.791],
    [-64.325, -88.247, -0.821],
    [-105.313, -166.148, -1.904],
    [-55.216, -195.391, -2.711],
    [-51.493, -188.942, -2.584],
    [-51.41, -188.991, -2.585],
    [-8.458, -114.683, -1.02],
    [26.52, -91.603, -1.02],
    [34.909, -106.224, -1.668],
    [34.837, -106.267, -1.669],
    [35.108, -106.739, -1.715],
    [28.216, -110.779, -1.711],
    [34.669, -122.763, -1.849],
    [39.463, -119.887, -1.95],
    [43.059, -126.359, -2.293],
    [83.088, -103.348, -3.151],
    [74.739, -88.738, -2.456],
    [71.761, -90.341, -2.369],
    [71.453, -89.865, -2.348],
    [71.343, -89.925, -2.345],
    [66.069, -81.775, -1.975],
    [81.41, -71.468, -2.454],
    [100.106, -70.989, -3.108],
    [100.106, -62.6, -2.961],
    [129.828, -62.6, -3.494],
    [129.828, -36.815, -3.265],
    [106.727, -37.049, -2.808],
    [106.725, -36.946, -2.808],
    [106.098, -36.952, -2.796],
    [105.619, 3.077, -2.557],
    [106.246, 3.086, -2.57],
    [106.244, 3.222, -2.57],
    [136.299, 3.692, -3.164],
    [136.06, 64.199, -3.159],
    [104.9, 63.959, -2.543],
    [112.57, 77.382, -2.695],
    [95.791, 86.97, -2.363],
    [101.304, 96.558, -2.472],
    [101.544, 105.426, -2.477],
    [96.75, 105.426, -2.382],
    [96.51, 128.197, -2.377],
    [16.692, 174.459, -1.257],
    [16.213, 194.593, -1.247],
    [-108.429, 195.072, -0.486],
    [-108.429, 189.32, -0.486],
    [-118.736, 189.32, -0.41],
    [-119.455, 151.688, -0.318],
  ],
];
const westgatePodium = [
  [
    [-132.159, 151.688],
    [-131.924, 113.921],
    [-119.706, 114.147],
    [-119.706, 113.323],
    [-118.975, 113.336],
    [-118.975, 75.565],
    [-109.819, 75.565],
    [-109.819, 74.985],
    [-109.148, 74.985],
    [-109.148, 63.348],
    [-52.427, 29.506],
    [-52.514, 29.45],
    [-52.1, 29.203],
    [-68.639, 18.417],
    [-60.01, 5.713],
    [-53.539, -6.751],
    [-50.183, -16.339],
    [-48.505, -24.488],
    [-47.546, -33.597],
    [-48.026, -44.143],
    [-51.381, -65.716],
    [-48.265, -66.914],
    [-50.902, -78.18],
    [-51.174, -78.323],
    [-51.221, -78.525],
    [-60.715, -83.509],
    [-64.325, -88.247],
    [-105.313, -166.148],
    [-55.216, -195.391],
    [-51.493, -188.942],
    [-51.41, -188.991],
    [-8.458, -114.683],
    [26.52, -91.603],
    [34.909, -106.224],
    [34.837, -106.267],
    [35.108, -106.739],
    [28.216, -110.779],
    [34.669, -122.763],
    [39.463, -119.887],
    [43.059, -126.359],
    [83.088, -103.348],
    [74.739, -88.738],
    [71.761, -90.341],
    [71.453, -89.865],
    [71.343, -89.925],
    [66.069, -81.775],
    [81.41, -71.468],
    [100.106, -70.989],
    [100.106, -62.6],
    [129.828, -62.6],
    [129.828, -36.815],
    [106.727, -37.049],
    [106.725, -36.946],
    [106.098, -36.952],
    [105.619, 3.077],
    [106.246, 3.086],
    [106.244, 3.222],
    [136.299, 3.692],
    [136.06, 64.199],
    [104.9, 63.959],
    [112.57, 77.382],
    [95.791, 86.97],
    [101.304, 96.558],
    [101.544, 105.426],
    [96.75, 105.426],
    [96.51, 128.197],
    [16.692, 174.459],
    [16.213, 194.593],
    [-108.429, 195.072],
    [-108.429, 189.32],
    [-118.736, 189.32],
    [-119.455, 151.688],
  ],
];
const westgateTower = [
  [-72.689, -176.319],
  [-51.41, -188.991],
  [11.472, -80.204],
  [15.536, -74.705],
  [19.601, -70.401],
  [24.622, -66.576],
  [29.882, -63.707],
  [35.62, -62.272],
  [129.344, -62.511],
  [129.344, -37.167],
  [40.402, -37.645],
  [33.229, -36.689],
  [28.447, -34.537],
  [22.948, -31.19],
  [18.405, -27.365],
  [15.058, -23.061],
  [-0.244, 2.761],
  [-21.284, -9.433],
  [-6.221, -35.494],
  [-4.548, -40.036],
  [-3.113, -46.492],
  [-2.635, -52.947],
  [-4.069, -58.925],
  [-7.895, -65.858],
];
const westgateLocal = ([e, s], y) => [s, y, -e];

function westgateCap(out, plan, y, hex, below = false) {
  const indices = earcut(plan.flatMap(([e, s]) => [e, s]));
  const up = below ? -1 : 1;
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((j) => westgateLocal(plan[j], y));
    if (normalFor(...points)[1] * up < 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      [0, up, 0],
      points.map(([x, , z]) => [x, z]),
      color(hex),
    );
  }
}
function westgateWall(out, a, b, low, high, slot, hex) {
  const points = [
    westgateLocal(a, low[0]),
    westgateLocal(b, low[1]),
    westgateLocal(b, high),
    westgateLocal(a, high),
  ];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(hex));
  return normal;
}
function westgateGlazing(out, a, b, normal, low, high, detail) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (length < 13) return;
  const width = Math.min(4.4, length * 0.12) / length;
  const left = width,
    right = 1 - width;
  const at = (t, y, offset) => {
    const [x, , z] = westgateLocal(
      a.slice(0, 2).map((v, i) => v + (b[i] - v) * t),
      y,
    );
    return [x + normal[0] * offset, y, z + normal[2] * offset];
  };
  const panel = (l, r, low, top, offset, slot, hex) =>
    quad(
      out,
      slot,
      [at(l, low, offset), at(r, low, offset), at(r, top, offset), at(l, top, offset)],
      normal,
      color(hex),
    );
  const bays = Math.max(1, Math.round(length / (detail ? 4.38 : 6.1)));
  for (let i = 0; i < bays; i++) {
    const l = left + ((right - left) * (i + 0.14)) / bays;
    const r = left + ((right - left) * (i + 0.86)) / bays;
    panel(l, r, low, high, 0.032, 'glass', '#657f91');
  }
  const floors = 30;
  for (let i = 1; i < floors; i += detail ? 1 : 6) {
    const y = low + ((high - low) * i) / floors;
    panel(left, right, y, y + 0.24, 0.062, 'trim', '#c7c9c8');
  }
  for (let i = 1; i < bays; i++) {
    const t = left + ((right - left) * i) / bays;
    const w = 0.58 / length;
    panel(t - w, t + w, low - 1.15, high + 0.8, 0.101, 'stone', '#f1eee8');
  }
}
function westgate(out, detail) {
  const lintel = 8.1,
    podiumTop = 14.3;
  for (const plan of westgateGround) {
    const ring = plan.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const facade = (a[0] + b[0]) / 2 < -74 && (a[1] + b[1]) / 2 < 67;
      if (a[0] === -51.4 && b[0] === -52.107) {
        // The mapped door is on the projecting canopy edge. The glazed terminal sits
        // directly behind it at the existing inner ground wall, inside the covered route.
        const at = (t) => a.map((v, k) => v + (b[k] - v) * t);
        const l = 0.13,
          r = 0.55,
          y = 0.94,
          top = 4.1;
        const left = at(l),
          right = at(r);
        westgateWall(out, a, left, [a[2], left[2]], lintel, 'stone', '#e1dfd8');
        westgateWall(out, right, b, [right[2], b[2]], lintel, 'stone', '#e1dfd8');
        westgateWall(out, left, right, [left[2], right[2]], y, 'stone', '#b5b2aa');
        const normal = westgateWall(out, left, right, [top, top], lintel, 'stone', '#e1dfd8');
        const put = (t, height, depth = 0) =>
          westgateLocal(at(t), height).map((v, k) => (k === 1 ? v : v + normal[k] * depth));
        const door = (u, v, low, high, depth, slot, paint) =>
          quad(
            out,
            slot,
            [put(u, low, depth), put(v, low, depth), put(v, high, depth), put(u, high, depth)],
            normal,
            color(paint),
          );
        door(l, r, y, top, -0.18, 'glass', '#5f746f');
        for (const [t, side] of [
          [l, 1],
          [r, -1],
        ]) {
          const jamb = [put(t, y), put(t, y, -0.18), put(t, top, -0.18), put(t, top)];
          const n = normalFor(...jamb.slice(0, 3));
          if (side < 0) jamb.reverse();
          quad(out, 'stone', jamb, side < 0 ? n.map((v) => -v) : n, color('#e1dfd8'));
        }
        const sill = [put(l, y), put(r, y), put(r, y, -0.18), put(l, y, -0.18)];
        if (normalFor(...sill.slice(0, 3))[1] < 0) sill.reverse();
        quad(out, 'stone', sill, [0, 1, 0], color('#d4d0c7'));
        const head = [put(l, top), put(r, top), put(r, top, -0.18), put(l, top, -0.18)];
        if (normalFor(...head.slice(0, 3))[1] > 0) head.reverse();
        quad(out, 'stone', head, [0, -1, 0], color('#d4d0c7'));
        if (detail) {
          door(0.325, 0.355, y, top, -0.14, 'trim', '#b3b9ac');
          door(l, r, 2.26, 2.32, -0.14, 'trim', '#b3b9ac');
        }
        continue;
      }
      westgateWall(
        out,
        a,
        b,
        [a[2], b[2]],
        lintel,
        facade ? 'glass' : 'stone',
        facade ? '#8a9a98' : '#e1dfd8',
      );
    }
  }
  for (const plan of westgatePodium) {
    const ring = plan.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      westgateWall(out, a, b, [lintel, lintel], podiumTop, 'trim', '#dedbd2');
    }
    westgateCap(out, ring, podiumTop, '#b7b6aa');
    if (detail) westgateCap(out, ring, lintel, '#b7b4a9', true);
  }
  const tower = westgateTower.toReversed();
  for (const [i, a] of tower.entries()) {
    const b = tower[(i + 1) % tower.length];
    const n = westgateWall(out, a, b, [podiumTop, podiumTop], 109.5, 'stone', '#ebe8e1');
    westgateGlazing(out, a, b, n, podiumTop + 2.2, 107.1, detail);
    westgateWall(out, a, b, [109.5, 109.5], 114.3, 'trim', '#eeeae2');
  }
  westgateCap(out, tower, 114.3, '#c3c1b6');
}

// Retained exhibition hall and arrival canopy plans, in metres east and south.
const westHallGround = [
  [
    [
      [-201.269, 146.716, -0.249],
      [-189.477, 124.816, -0.251],
      [-193.713, 122.422, -0.244],
      [-192.933, 121.535, -0.25],
      [-193.266, 121.243, -0.25],
      [-191.29, 117.614, -0.25],
      [-182.257, 107.729, -0.326],
      [-185.06, 106.171, -0.326],
      [-183.165, 102.69, -0.326],
      [-182.813, 102.805, -0.326],
      [-182.193, 100.906, -0.326],
      [-181.794, 100.172, -0.327],
      [-173.593, 91.364, -0.413],
      [-177.684, 89.438, -0.403],
      [-164.207, 75.72, -0.522],
      [-168.971, 73.225, -0.479],
      [-163.509, 65.912, -0.536],
      [-157.598, 58.553, -0.576],
      [-156.249, 58.553, -0.603],
      [-154.802, 59.036, -0.632],
      [-154.696, 58.835, -0.632],
      [-154.58, 58.874, -0.632],
      [-112.223, -21.268, -0.708],
      [-112.223, -21.138, -0.708],
      [-92.97, -57.608, -0.784],
      [-89.601, -65.309, -0.784],
      [-87.916, -72.048, -0.81],
      [-87.675, -79.509, -0.815],
      [-88.637, -86.477, -0.787],
      [-88.562, -86.504, -0.788],
      [-88.768, -87.072, -0.785],
      [-89.18, -88.927, -0.784],
      [-89.18, -90.023, -0.784],
      [-89.424, -90.023, -0.784],
      [-90.082, -92.986, -0.754],
      [-91.834, -97.44, -0.708],
      [-91.757, -97.575, -0.708],
      [-91.924, -97.669, -0.708],
      [-115.833, -158.447, -0.555],
      [-115.898, -158.519, -0.555],
      [-115.977, -158.72, -0.555],
      [-118.147, -161.132, -0.517],
      [-129.24, -166.437, -0.403],
      [-132.134, -168.125, -0.393],
      [-134.002, -170.459, -0.356],
      [-135.568, -173.368, -0.326],
      [-149.286, -209.709, -0.338],
      [-148.323, -210.912, -0.328],
      [-143.028, -210.83, -0.334],
      [-143.028, -210.912, -0.333],
      [-117.036, -210.431, -0.539],
      [-127.626, -239.31, -0.406],
      [35.786, -238.829, -1.395],
      [167.67, 124.094, -2.615],
      [167.992, 124.104, -2.615],
      [168.095, 124.387, -2.615],
      [175.73, 124.618, -2.692],
      [178.019, 130.111, -2.711],
      [-5.609, 129.148, -1.852],
      [-11.625, 111.82, -1.776],
      [-25.584, 112.061, -1.7],
      [-62.489, 111.586, -1.547],
      [-62.395, 109.612, -1.547],
      [-67.089, 109.388, -1.527],
      [-67.191, 111.526, -1.525],
      [-100.431, 111.098, -1.245],
      [-118.24, 110.376, -1.089],
      [-127.385, 126.26, -1.089],
      [-132.68, 123.372, -0.993],
      [-132.837, 123.674, -0.99],
      [-135.751, 129.21, -0.937],
      [-132.375, 129.21, -0.999],
      [-142.079, 147.198, -0.883],
      [-143.028, 147.198, -0.864],
    ],
    [
      [-171.2, 128.969, -0.46],
      [-149.014, 128.969, -0.822],
      [-149.582, 128.667, -0.811],
      [-148.804, 128.667, -0.826],
      [-160.116, 122.65, -0.578],
      [-154.34, 111.82, -0.641],
      [-163.244, 107.007, -0.541],
      [-163.209, 107.414, -0.542],
      [-163.483, 107.265, -0.536],
      [-163.001, 112.812, -0.546],
      [-163.483, 114.741, -0.536],
    ],
    [
      [-147.085, 128.969, -0.86],
      [-143.95, 128.969, -0.86],
      [-144.554, 128.667, -0.86],
      [-143.75, 128.667, -0.86],
      [-146.157, 127.463, -0.86],
      [-146.342, 127.772, -0.86],
    ],
  ],
];
const westHallExhibits = [
  [
    [
      [-201.269, 146.716],
      [-189.477, 124.816],
      [-195.012, 121.687],
      [-182.257, 107.729],
      [-186.589, 105.322],
      [-173.593, 91.364],
      [-177.684, 89.438],
      [-164.207, 75.72],
      [-169.261, 73.073],
      [-157.598, 58.553],
      [-156.249, 58.553],
      [-154.802, 59.036],
      [-154.696, 58.835],
      [-154.58, 58.874],
      [-112.223, -21.268],
      [-112.223, -21.138],
      [-92.97, -57.608],
      [-89.601, -65.309],
      [-87.916, -72.048],
      [-87.675, -79.509],
      [-88.638, -86.488],
      [-90.082, -92.986],
      [-115.833, -158.447],
      [-115.898, -158.519],
      [-115.977, -158.72],
      [-118.147, -161.132],
      [-129.24, -166.437],
      [-132.134, -168.125],
      [-134.002, -170.459],
      [-135.568, -173.368],
      [-149.286, -209.709],
      [-148.323, -210.912],
      [-143.028, -210.83],
      [-143.028, -210.912],
      [-117.036, -210.431],
      [-127.626, -239.31],
      [35.786, -238.829],
      [167.67, 124.094],
      [167.992, 124.104],
      [168.095, 124.387],
      [175.73, 124.618],
      [178.019, 130.111],
      [-5.609, 129.148],
      [-11.625, 111.82],
      [-25.584, 112.061],
      [-100.431, 111.098],
      [-118.24, 110.376],
      [-127.385, 126.26],
      [-132.68, 123.372],
      [-132.837, 123.674],
      [-135.751, 129.21],
      [-132.375, 129.21],
      [-142.079, 147.198],
      [-143.028, 147.198],
    ],
    [
      [-171.2, 128.969],
      [-149.014, 128.969],
      [-149.582, 128.667],
      [-148.804, 128.667],
      [-160.116, 122.65],
      [-154.34, 111.82],
      [-163.244, 107.007],
      [-163.209, 107.414],
      [-163.483, 107.265],
      [-163.001, 112.812],
      [-163.483, 114.741],
    ],
    [
      [-147.085, 128.969],
      [-143.95, 128.969],
      [-144.554, 128.667],
      [-143.75, 128.667],
      [-146.157, 127.463],
      [-146.342, 127.772],
    ],
  ],
];
const westHallWave = [
  [
    [
      [-142.112, 147.464],
      [-135, 134.281],
      [-132.257, 129.197],
      [-130.205, 128.969],
      [-128.999, 128.727],
      [-128.875, 128.692],
      [-127.912, 127.489],
      [-126, 124.165],
      [-117, 108.518],
      [-112.269, 100.293],
      [-108, 92.889],
      [-99, 77.279],
      [-96.867, 73.58],
      [-90, 73.787],
      [-81, 74.059],
      [-72, 74.331],
      [-63, 74.603],
      [-54, 74.875],
      [-45, 75.146],
      [-36, 75.418],
      [-27, 75.69],
      [-25.148, 75.746],
      [-18, 95.426],
      [-9, 120.205],
      [-5.655, 129.414],
      [0, 143.197],
      [2.047, 148.186],
      [0, 148.257],
      [-9, 148.568],
      [-18, 148.879],
      [-27, 149.191],
      [-36, 149.502],
      [-45, 149.813],
      [-54, 150.124],
      [-63, 150.436],
      [-72, 150.747],
      [-74.485, 150.833],
      [-81, 150.752],
      [-90, 150.641],
      [-93.979, 150.592],
      [-99, 150.266],
      [-108, 149.681],
      [-117, 149.096],
      [-126, 148.511],
      [-135, 147.926],
    ],
  ],
];
const westHallWavePanels = [
  [
    [
      [-142.112, 147.464],
      [-135, 134.281],
      [-135, 147.926],
    ],
  ],
  [
    [
      [-135, 134.281],
      [-132.257, 129.197],
      [-130.205, 128.969],
      [-128.999, 128.727],
      [-128.875, 128.692],
      [-127.912, 127.489],
      [-126, 124.165],
      [-126, 148.511],
      [-135, 147.926],
    ],
  ],
  [
    [
      [-126, 124.165],
      [-117, 108.518],
      [-117, 149.096],
      [-126, 148.511],
    ],
  ],
  [
    [
      [-117, 108.518],
      [-112.269, 100.293],
      [-108, 92.889],
      [-108, 149.681],
      [-117, 149.096],
    ],
  ],
  [
    [
      [-108, 92.889],
      [-99, 77.279],
      [-99, 150.266],
      [-108, 149.681],
    ],
  ],
  [
    [
      [-99, 77.279],
      [-96.867, 73.58],
      [-90, 73.787],
      [-90, 150.641],
      [-93.979, 150.592],
      [-99, 150.266],
    ],
  ],
  [
    [
      [-90, 73.787],
      [-81, 74.059],
      [-81, 150.752],
      [-90, 150.641],
    ],
  ],
  [
    [
      [-81, 74.059],
      [-72, 74.331],
      [-72, 150.747],
      [-74.485, 150.833],
      [-81, 150.752],
    ],
  ],
  [
    [
      [-72, 74.331],
      [-63, 74.603],
      [-63, 150.436],
      [-72, 150.747],
    ],
  ],
  [
    [
      [-63, 74.603],
      [-54, 74.875],
      [-54, 150.124],
      [-63, 150.436],
    ],
  ],
  [
    [
      [-54, 74.875],
      [-45, 75.146],
      [-45, 149.813],
      [-54, 150.124],
    ],
  ],
  [
    [
      [-45, 75.146],
      [-36, 75.418],
      [-36, 149.502],
      [-45, 149.813],
    ],
  ],
  [
    [
      [-36, 75.418],
      [-27, 75.69],
      [-27, 149.191],
      [-36, 149.502],
    ],
  ],
  [
    [
      [-27, 75.69],
      [-25.148, 75.746],
      [-18, 95.426],
      [-18, 148.879],
      [-27, 149.191],
    ],
  ],
  [
    [
      [-18, 95.426],
      [-9, 120.205],
      [-9, 148.568],
      [-18, 148.879],
    ],
  ],
  [
    [
      [-9, 120.205],
      [-5.655, 129.414],
      [0, 143.197],
      [0, 148.257],
      [-9, 148.568],
    ],
  ],
  [
    [
      [0, 143.197],
      [2.047, 148.186],
      [0, 148.257],
    ],
  ],
];
const westHallAtrium = [
  [
    [
      [-118.073, 110.383],
      [-117, 108.518],
      [-112.269, 100.293],
      [-108, 92.889],
      [-99, 77.279],
      [-96.867, 73.58],
      [-90, 73.787],
      [-81, 74.059],
      [-72, 74.331],
      [-63, 74.603],
      [-54, 74.875],
      [-45, 75.146],
      [-36, 75.418],
      [-27, 75.69],
      [-25.148, 75.746],
      [-18, 95.426],
      [-12.043, 111.827],
      [-18, 111.93],
      [-25.584, 112.061],
      [-27, 112.043],
      [-36, 111.927],
      [-45, 111.811],
      [-54, 111.695],
      [-63, 111.58],
      [-72, 111.464],
      [-81, 111.348],
      [-90, 111.232],
      [-99, 111.116],
      [-100.431, 111.098],
      [-108, 110.791],
      [-117, 110.426],
    ],
  ],
];

const westHallMainHeight = ([east]) => 24.65 + 0.95 * Math.max(0, Math.min(1, (east + 58) / 165));
const westHallWaveHeight = ([east, south]) =>
  27 + 15.4 * Math.exp(-((east + 75) / 50) * ((east + 75) / 50)) + (south - 128) * 0.024;
const westHallWaveSoffit = (point) => westHallWaveHeight(point) - 1.8;
const westHallLocal = ([east, south], y) => [east, y, south];

function westHallCap(out, rings, grade, hex, down = false) {
  const points = [],
    holes = [];
  for (const ring of rings) {
    if (points.length) holes.push(points.length);
    points.push(...ring);
  }
  const indices = earcut(
    points.flatMap(([e, s]) => [e, s]),
    holes,
  );
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices.slice(i, i + 3).map((j) => westHallLocal(points[j], grade(points[j])));
    let normal = normalFor(...triangle);
    if (normal[1] < 0 !== down) {
      triangle.reverse();
      normal = normalFor(...triangle);
    }
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      triangle,
      normal,
      triangle.map(([x, , z]) => [x, z]),
      color(hex),
    );
  }
}
function westHallWall(out, a, b, bottom, top, slot, hex) {
  const points = [
    westHallLocal(a, bottom(a)),
    westHallLocal(b, bottom(b)),
    westHallLocal(b, top(b)),
    westHallLocal(a, top(a)),
  ];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(hex));
  return normal;
}
function westHallWindows(out, a, b, normal, y0, y1) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 11) return;
  const _at = (f, y) => [
    a[0] + f * (b[0] - a[0]) + normal[0] * 0.06,
    y,
    a[1] + f * (b[1] - a[1]) + normal[2] * 0.06,
  ];
  const bayCount = Math.round(length / 3.8);
  for (let i = 1; i < bayCount; i++) {
    const t = i / bayCount,
      w = 0.06 / length;
    quad(
      out,
      'trim',
      [_at(t - w, y0), _at(t + w, y0), _at(t + w, y1), _at(t - w, y1)],
      normal,
      color('#d7dbd7'),
    );
  }
  for (const y of [y0 + (y1 - y0) * 0.38, y0 + (y1 - y0) * 0.72])
    quad(
      out,
      'trim',
      [_at(0, y), _at(1, y), _at(1, y + 0.11), _at(0, y + 0.11)],
      normal,
      color('#dce1df'),
    );
}
function conventionCenterWestHall(out, detail) {
  const opening = 8.8,
    level = () => opening;
  const frontage = (a, b) => (a[1] + b[1]) / 2 > 35 && (a[0] + b[0]) / 2 < 90;
  for (const plan of westHallGround)
    for (const ring of plan.map((r) => r.toReversed()))
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length],
          glazed = frontage(a, b);
        const n = westHallWall(
          out,
          a,
          b,
          (p) => p[2],
          level,
          glazed ? 'glass' : 'stone',
          glazed ? '#536e79' : '#d1d3cc',
        );

        // Group the entrance pairs along the long panes under the wave.
        const span = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (detail && glazed && a[1] > 109 && b[1] > 109 && a[1] < 113 && b[1] < 113 && span > 10) {
          const panes = Math.round(span / 3.4);
          function pane(u, v, bottom, top, d, tint, slot = 'trim') {
            const p = (f, y) => [
              a[0] + f * (b[0] - a[0]) + d * n[0],
              y,
              a[1] + f * (b[1] - a[1]) + d * n[2],
            ];
            quad(out, slot, [p(u, bottom), p(v, bottom), p(v, top), p(u, top)], n, color(tint));
          }
          for (let k = 0; k < panes; k++) {
            const f = (k + 0.5) / panes;
            pane(f - 0.46 / panes, f + 0.46 / panes, -0.97, 3.1, 0.057, '#405762', 'glass');
            pane(f - 0.019 / panes, f + 0.019 / panes, -0.96, 3.1, 0.084, '#adbec0');
            pane(k / panes, (k + 0.058) / panes, -0.98, 8.77, 0.093, '#d3ddda');
          }
          pane(0.001, 0.999, 3.05, 3.36, 0.121, '#dee3df');
          pane(0.001, 0.999, 6.35, 6.53, 0.12, '#c8d4d2');
        }
      }
  for (const plan of westHallExhibits) {
    const rings = plan.map((r) => r.toReversed());
    for (const ring of rings)
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length],
          glazed = frontage(a, b);
        const n = westHallWall(
          out,
          a,
          b,
          level,
          westHallMainHeight,
          glazed ? 'glass' : 'stone',
          glazed ? '#5c818c' : '#d9dad3',
        );
        if (detail && glazed) westHallWindows(out, a, b, n, opening + 0.2, 24.4);
      }
    westHallCap(out, rings, westHallMainHeight, '#e2e1d8');
  }
  for (const plan of westHallAtrium) {
    const rings = plan.map((r) => r.toReversed());
    for (const ring of rings)
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length];
        westHallWall(out, a, b, westHallMainHeight, westHallWaveSoffit, 'glass', '#7d9aa6');
      }
  }
  for (const plan of westHallWave) {
    const rings = plan.map((r) => r.toReversed());
    for (const ring of rings)
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length];
        westHallWall(out, a, b, westHallWaveSoffit, westHallWaveHeight, 'trim', '#e3e8e4');
      }
  }
  for (const plan of westHallWavePanels) {
    const rings = plan.map((r) => r.toReversed());
    westHallCap(out, rings, westHallWaveHeight, '#e8eae6');
    westHallCap(out, rings, westHallWaveSoffit, '#b6c4c3', true);
  }
}

// R6138877 separates the lobby, Tower I and Tower II in the retained map.
const hiltonSite = {
  wings: [
    [
      [
        [-32.12644785691053, -4.540654502426308],
        [-30.520230596416948, 14.237359157094982],
        [-118.21483398408296, 22.048134981676135],
        [-118.81197791298166, 15.284217685608837],
        [-117.29823968583669, 15.099003152918279],
        [-118.17320541139685, 6.064478516139708],
        [-110.41609754205297, 5.422632051433528],
        [-110.5981098751595, 2.679381786115048],
      ],
    ],
    [
      [
        [0.7221069605961716, 20.324462282368327],
        [1.5491679587144676, 29.595308382329364],
        [-2.7078205363885606, 29.962535244740586],
        [3.7809642249778115, 98.69070824181954],
        [-8.753679793078495, 99.84029357157414],
        [-9.30932338611765, 95.29907888640804],
        [-15.55269302959936, 95.75571082006414],
        [-22.36079992092111, 22.53422786809174],
      ],
    ],
  ],
  hub: [
    [
      [-8.605993993700356, -11.336337306927717],
      [-0.06332546164136665, -4.930040282481546],
      [0.6551172793717648, 9.731496880546633],
      [-5.03581096818791, 15.958855537092147],
      [-19.039490677846892, 18.286845969434204],
      [-27.67796867006875, 12.35319186458125],
      [-29.15007832946146, -3.4452500673642197],
      [-23.88709047061519, -8.77522761227004],
    ],
  ],
  links: [
    [
      [-28.396003940898357, -0.7169040818790249],
      [-34.469294663424954, -2.952080034167062],
      [-32.88052224547363, -7.2690004879115016],
      [-26.80723152294703, -5.033824535623465],
    ],
    [
      [-16.21127368896378, 18.403844532643113],
      [-21.565364286075337, 25.25080331354094],
      [-25.189016909804224, 22.41722930488283],
      [-19.834926312692666, 15.57027052398501],
    ],
  ],
  heights: [91.3, 124.113],
  residentialFloors: [26, 38],
  under: -3.4,
};

function hiltonGrandVacations(out, detail) {
  const cream = color('#ded2c1');
  const stucco = color('#d2c4b0');
  const light = color('#e6daca');
  const bronze = color('#b4a38f');
  const glass = color('#8295a0');
  const roof = color('#a7a39d');
  const cement = color('#a89c8c');

  function face(slot, points, direction, tint) {
    if (normalFor(...points.slice(0, 3)).reduce((sum, v, i) => sum + v * direction[i], 0) < 0)
      points.reverse();
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }

  function cap(rings, y, slot, tint, sign = 1) {
    const points = rings.flat(1);
    const holes = [];
    let index = 0;
    for (const ring of rings.slice(0, -1)) {
      index += ring.length;
      holes.push(index);
    }
    const faces = earcut(points.flat(), holes, 2);
    for (let i = 0; i < faces.length; i += 3) {
      const triangle = faces.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
      if (normalFor(...triangle)[1] * sign < 0) triangle.reverse();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        triangle,
        [0, sign, 0],
        triangle.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }

  function shell(rings, low, high, tint, residential, storeys = 0, opening) {
    for (const ring of rings)
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length],
          dx = b[0] - a[0],
          dz = b[1] - a[1],
          length = Math.hypot(dx, dz);
        if (length < 0.001) continue;
        const normal = [dz / length, 0, -dx / length];
        const point = (t, y, s = 0) => [
          a[0] + dx * t + s * normal[0],
          y,
          a[1] + dz * t + s * normal[2],
        ];
        const band = (surface, lo, hi, bottom, top, offset, tone) =>
          face(
            surface,
            [
              point(lo, bottom, offset),
              point(hi, bottom, offset),
              point(hi, top, offset),
              point(lo, top, offset),
            ],
            normal,
            tone,
          );
        const bayPoint = opening
          ? ((opening[0] - a[0]) * dx + (opening[1] - a[1]) * dz) / (length * length)
          : 0;
        const aligns =
          opening &&
          low < 4.1 &&
          high > 6.55 &&
          bayPoint > 0.09 &&
          bayPoint < 0.91 &&
          Math.hypot(...[0, 1].map((i) => a[i] + (b[i] - a[i]) * bayPoint - opening[i])) < 0.15;
        if (aligns) {
          const half = 1.22 / length;
          const l = bayPoint - half;
          const r = bayPoint + half;
          // Neighboring public USGS ground returns place the east walkway at 629.4 m.
          const floor = 4.1;
          const top = 6.55;
          band('wall', 0, l, low, high, 0, tint);
          band('wall', r, 1, low, high, 0, tint);
          band('wall', l, r, low, floor, 0, tint);
          band('wall', l, r, top, high, 0, tint);
          band('glass', l, r, floor, top, -0.22, glass);
          for (const [t, factor] of [
            [l, 1],
            [r, -1],
          ]) {
            face(
              'stone',
              [point(t, floor), point(t, floor, -0.22), point(t, top, -0.22), point(t, top)],
              [(factor * dx) / length, 0, (factor * dz) / length],
              cream,
            );
          }
          face(
            'stone',
            [point(l, top), point(r, top), point(r, top, -0.22), point(l, top, -0.22)],
            [0, -1, 0],
            cream,
          );
          face(
            'stone',
            [point(l, floor), point(r, floor), point(r, floor, -0.22), point(l, floor, -0.22)],
            [0, 1, 0],
            cement,
          );
        } else band('wall', 0, 1, low, high, 0, tint);
        if (!residential || length < 4.3) continue;
        const head = storeys > 10 ? 11.6 : 2.6;
        band('stone', 0.017, 0.983, high - 1.65, high - 0.54, 0.047, light);
        const bays = Math.max(1, Math.round(length / (detail === 2 ? 6.7 : detail ? 4.9 : 11.8)));
        if (storeys > 10) {
          for (let bay = 0; bay <= bays; bay++) {
            const t = 0.028 + (0.944 * bay) / bays;
            const half = Math.min(0.39 / length, 0.022);
            band(
              'stone',
              t - half,
              t + half,
              low + 0.54,
              high - 0.49,
              0.132,
              bay % 3 === 0 ? light : cream,
            );
            if (bay !== bays) {
              const a = t + 0.23 / bays,
                b = t + 0.7 / bays;
              band('glass', a, b, high - head, high - 2.0, 0.05, glass);
            }
          }
        }
        const steps = detail === 2 ? Math.min(storeys, 13) : detail ? storeys : 5;
        const pitch = (high - low - head - 1.8) / steps;
        for (let floor = 0; floor < steps; floor++) {
          const y = low + 0.85 + floor * pitch;
          for (let bay = 0; bay < bays; bay++) {
            const l = (bay + 0.24) / bays;
            const r = (bay + 0.76) / bays;
            band('glass', l, r, y + pitch * 0.1, y + pitch * 0.65, 0.029, glass);
            if (detail === true && storeys > 10 && floor % 2 === 0)
              band(
                'trim',
                l - 0.041 / bays,
                r + 0.041 / bays,
                y + pitch * 0.05,
                y + pitch * 0.095,
                0.062,
                bronze,
              );
          }
        }
      }
    cap(rings, high, 'roof', roof);
  }
  const { wings, hub, links, heights, residentialFloors, under } = hiltonSite;
  for (const [index, wing] of wings.entries()) {
    shell(wing, under, 6.8, cement, false, 0, index === 0 ? [-55.9955, 16.4476] : undefined);
    shell(wing, 6.8, heights[index], stucco, true, residentialFloors[index]);
  }
  shell(hub, under, 12.4, cream, true, 3, [-23.8915, 15.0445]);
  for (const outline of links) {
    const rings = [outline];
    shell(rings, 3.0, 8.6, cream, true, 2);
    cap(rings, 3.0, 'roof', cement, -1);
  }
}

// Retained condominium shell and building part in metres east and south of the site anchor.
const skyGround = [
  [
    [-32.256, -43.24, -1.326],
    [-31.82, -44.298, -1.334],
    [-29.794, -45.593, -1.367],
    [-30.702, -47.014, -1.349],
    [-30.612, -47.233, -1.351],
    [-20.043, -45.119, -1.478],
    [3.361, -50.799, -1.718],
    [6.112, -45.537, -1.644],
    [5.314, -44.132, -1.642],
    [7.492, -42.896, -1.644],
    [8.652, -40.677, -1.631],
    [9.745, -41.248, -1.64],
    [10.49, -39.952, -1.637],
    [13.771, -38.162, -1.648],
    [15.168, -38.54, -1.661],
    [30.978, -29.571, -1.711],
    [31.277, -28.613, -1.697],
    [41.048, -23.284, -1.781],
    [41.254, -22.078, -1.777],
    [42.78, -22.339, -1.795],
    [44.075, -21.633, -1.789],
    [37.331, -9.223, -1.636],
    [39.643, -1.818, -1.628],
    [37.999, 1.377, -1.566],
    [34.029, -0.608, -1.566],
    [32.106, 3.238, -1.539],
    [25.032, 16.228, -1.46],
    [23.159, 16.852, -1.423],
    [20.589, 21.582, -1.413],
    [18.945, 18.059, -1.413],
    [-1.958, 15.006, -1.261],
    [-9.474, -0.495, -1.261],
    [-18.164, -31.732, -1.351],
  ],
  [
    [24.907, -41.178, -1.758],
    [27.163, -41.789, -1.807],
    [27.88, -39.491, -1.779],
  ],
  [
    [30.744, 14.324, -1.496],
    [35.794, 5.082, -1.566],
    [39.183, 6.777, -1.587],
    [36.232, 12.495, -1.566],
  ],
];
const skyPodium = [
  [
    [-32.256, -43.24],
    [-30.612, -47.233],
    [-20.043, -45.119],
    [4.148, -50.99],
    [10.49, -39.952],
    [13.771, -38.162],
    [27.163, -41.789],
    [31.277, -28.613],
    [44.075, -21.633],
    [37.331, -9.223],
    [43.369, 10.116],
    [23.159, 16.852],
    [20.589, 21.582],
    [18.945, 18.059],
    [-1.958, 15.006],
    [-9.474, -0.495],
    [-18.164, -31.732],
  ],
];
const skyTower = [
  [4.88, -35.348],
  [27.103, -41.367],
  [43.076, 9.792],
  [19.464, 17.663],
];
const skyLocal = ([east, south], y) => [-south, y, east];

function skyCap(out, plan, y, hex, below = false) {
  const indices = earcut(plan.flatMap(([east, south]) => [east, south]));
  const up = below ? -1 : 1;
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((j) => skyLocal(plan[j], y));
    if (normalFor(...points)[1] * up < 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      [0, up, 0],
      points.map(([x, , z]) => [x, z]),
      color(hex),
    );
  }
}
function skyWall(out, a, b, low, high, slot, hex) {
  const points = [skyLocal(a, low[0]), skyLocal(b, low[1]), skyLocal(b, high), skyLocal(a, high)];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(hex));
  return normal;
}
function skyBandPoint(a, b, normal, t, y, depth) {
  const [x, , z] = skyLocal(
    a.slice(0, 2).map((v, i) => v + (b[i] - v) * t),
    y,
  );
  return [x + normal[0] * depth, y, z + normal[2] * depth];
}
function skyBands(out, a, b, normal, detail) {
  const base = 12.6,
    top = 148.9;
  const floorCount = 44;
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const long = width > 32;
  const face = (lo, hi, minY, maxY, depth, hex) =>
    quad(
      out,
      'trim',
      [
        skyBandPoint(a, b, normal, lo, minY, depth),
        skyBandPoint(a, b, normal, hi, minY, depth),
        skyBandPoint(a, b, normal, hi, maxY, depth),
        skyBandPoint(a, b, normal, lo, maxY, depth),
      ],
      normal,
      color(hex),
    );
  for (let row = 1; row < floorCount; row += detail ? 1 : 5) {
    const y = base + ((top - base) * row) / floorCount;
    face(0, 1, y, y + 0.27, 0.05, '#dce3e1');
    if (detail && long)
      for (const [left, right] of [
        [0.13, 0.33],
        [0.57, 0.77],
      ]) {
        face(left, right, y + 0.22, y + 0.46, 0.27, '#d6dddd');
      }
  }
  const bays = long ? 13 : 5;
  if (detail) {
    for (let floor = 1; width >= 9 && floor < floorCount; floor++) {
      const y = base + ((top - base) * floor) / floorCount + 0.15;
      if (y > top - 0.3) break;
      const ledge = (from, to) => {
        const mid = (from + to) * 0.5;
        const start = skyBandPoint(a, b, normal, mid, y, 0.13);
        const end = skyBandPoint(a, b, normal, mid, y, 1.2);
        beam(out, 'trim', start, end, width * (to - from), 0.19, color('#e7e8dd'));
      };
      ledge(0.06, 0.3);
      if (width > 25) ledge(0.69, 0.93);
    }
    for (let bay = 1; bay < bays; bay++) {
      const t = bay / bays;
      face(t - 0.042 / width, t + 0.042 / width, base, top, 0.063, '#adc8cf');
    }
  }
  const bladeWidth = 0.53 / width;
  for (const t of [0.033, 0.945]) face(t - bladeWidth, t + bladeWidth, base, top, 0.08, '#eff0e7');
}
function skyLasVegas(out, detail) {
  const clearance = 6.8,
    podiumTop = 12.6;
  for (const plan of skyGround) {
    const ring = plan.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const frontage = (a[0] + b[0]) / 2 > 2 && Math.hypot(a[0] - b[0], a[1] - b[1]) > 3;
      if (frontage) {
        skyWall(out, a, b, [a[2], b[2]], 1.6, 'stone', '#d2d1c9');
        skyWall(out, a, b, [1.6, 1.6], clearance, 'glass', '#6e96a5');
      } else skyWall(out, a, b, [a[2], b[2]], clearance, 'stone', '#d5d6ce');
    }
  }
  for (const plan of skyPodium) {
    const ring = plan.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      skyWall(out, a, b, [clearance, clearance], 8.25, 'trim', '#e2e5df');
      skyWall(out, a, b, [8.25, 8.25], 11.7, 'glass', '#83a6b4');
      skyWall(out, a, b, [11.7, 11.7], podiumTop, 'trim', '#e2e5df');
    }
    skyCap(out, ring, podiumTop, '#a8b4b5');
    skyCap(out, ring, clearance, '#929d9c', true);
  }
  const tower = skyTower.toReversed();
  const center = tower.reduce(
    ([e, s], [a, b]) => [e + a / tower.length, s + b / tower.length],
    [0, 0],
  );
  const crown = tower.map(([e, s]) => [
    center[0] + (e - center[0]) * 0.89,
    center[1] + (s - center[1]) * 0.93,
  ]);
  for (const [i, a] of tower.entries()) {
    const b = tower[(i + 1) % tower.length];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) > 32;
    const normal = skyWall(
      out,
      a,
      b,
      [podiumTop, podiumTop],
      148.9,
      'glass',
      long ? '#6193ac' : '#527b92',
    );
    skyBands(out, a, b, normal, detail);
    skyWall(out, a, b, [148.9, 148.9], 150.4, 'trim', '#e1e8e4');
    skyWall(out, crown[i], crown[(i + 1) % crown.length], [150.4, 150.4], 152.4, 'roof', '#c6d4d4');
  }
  skyCap(out, tower, 150.4, '#94a7af');
  skyCap(out, crown, 152.4, '#c0cdce');
}

export const northModels = [
  {
    id: 'trump_international_hotel_las_vegas',
    title: 'Trump International Hotel Las Vegas',
    anchor: [-115.172575, 36.129711],
    heading: 0,
    identity: [
      'Rectilinear gold-glass slab',
      'Recessed darker penthouse band and stacked roofline',
      'Low stone arrival podium',
    ],
    references: [
      encyclopedia(
        coordinateTable,
        'Published point and approximately 190 m architectural height.',
      ),
      commercial(
        'https://www.trumphotels.com/las-vegas/las-vegas-luxury-hotel',
        'Gold curtain wall and 64 marketed floors.',
      ),
      {
        url: 'https://unsplash.com/photos/gold-colored-trump-high-rise-building-between-of-two-gold-colored-buildings-d51z3ydr7Yw',
        license: 'Unsplash License; exterior reference only',
        facts: 'Exterior profile and shoulder proportions.',
      },
      osm(
        'https://www.openstreetmap.org/way/111380666',
        'Retained podium and canopy outline with the southern vehicle approach.',
      ),
      osm(
        'https://www.openstreetmap.org/way/111380664',
        'Retained stepped tower outline above the podium.',
      ),
      commercial(
        'https://www.skyscrapercenter.com/building/trump-international-hotel-tower-1/2003',
        'Architectural height of 189.6 metres.',
      ),
      commercial(
        'https://enclos.com/project/trump-international-hotel-tower/',
        'Gold-coated curtainwall and banded glazing confirmed by the facade contractor.',
      ),
    ],
    mappedFootprint: 'Retained W111380666 podium and canopy, and W111380664 stepped tower.',
    terrainElevation: 638,
    terrainBasis:
      'Standard World Explorer surface grading over retained original effective zoom-13 relief.',
    limitations:
      'Glazing, roof steps and entry treatment approximate the exterior. The valet driveway and nearby sidewalk retain their native routes.',
    build: layered(trumpInternational),
  },
  {
    id: 'fashion_show_las_vegas',
    title: 'Fashion Show Las Vegas',
    anchor: [-115.1716, 36.12724],
    heading: east,
    identity: [
      'Tilting silver ellipsoid canopy',
      'Two slender supports over an open Strip plaza',
      'Mapped mall and lifted Strip gallery',
    ],
    references: [
      osm(
        'https://www.openstreetmap.org/way/180584255',
        'Independent main mall shell in retained Protomaps.',
      ),
      osm(
        'https://www.openstreetmap.org/way/1421449927',
        'Layered retail gallery along the Strip plaza.',
      ),
      osm(
        'https://www.openstreetmap.org/relation/19447588',
        'Retained Cloud roof and its two column openings.',
      ),
      commercial(
        'https://www.bharathgowda.in/pdf/IASS%20Cloud%20paper.pdf',
        'Engineers report a 478 by 160 foot canopy, 4 and 12 degree slopes, and supports about 250 feet apart.',
      ),
      {
        url: 'https://www.sciencebase.gov/catalog/item/648f0e9dd34ef77fcaffbe52',
        license: 'USGS public domain',
        facts:
          'July–August 2022 USGS QL1 lidar gives roughly 5.6 m of stair rise from the open south plaza to the upper pedestrian bridge.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Cloud_and_plaza_at_Fashion_Show_Mall_(2014).jpg',
        license: 'CC BY 2.0',
        facts:
          'Daniel Ramirez, 2014-06-19. A light warm gray aluminum soffit, dark edge seam, rounded clad column above the open plaza and two glazed levels behind it.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Fashion_show_mall.jpg',
        license: 'CC0 1.0',
        facts:
          'Ypsilon from Finland, 2013-04-08. The broad elliptical Cloud rises distinctly beyond the main retail mass.',
      },
    ],
    mappedFootprint:
      'Retained main mall, Strip gallery and the Cloud with its two column openings.',
    terrainElevation: 634.4,
    terrainBasis:
      'Retained Protomaps and original effective zoom 13 elevation under standard World Explorer fitting.',
    streetCamera: { position: [-96.8, 1.7, 205.2], lookAt: [-37.9, 17.2, 236.4], fov: 68 },
    limitations:
      'Representative façade, roof details and column casing. The Cloud uses the inventoried outline and published slopes. Public footways and bridges remain native.',
    build: layered(outward(fashionShow)),
  },
  {
    id: 'resorts_world_las_vegas',
    title: 'Resorts World Las Vegas',
    anchor: [-115.166008, 36.133353],
    heading: east - 0.3,
    identity: [
      'Swept charcoal and smoked plum-glass tower wings',
      'Bright red end fins and dark parapet ribbons',
      'Dark west-wing LED field and layered hotel frontage',
    ],
    references: [
      encyclopedia(
        coordinateTable,
        'Published anchor and approximately 205 m maximum tower height.',
      ),
      osm(
        'https://www.openstreetmap.org/way/316303708',
        'Joined hotel footprint of both 57-storey wings, independently mapped over the casino podium.',
      ),
      {
        url: 'https://commons.wikimedia.org/wiki/File:Resorts_World_Las_Vegas_May_2022.jpg',
        license: 'CC BY-SA 4.0',
        facts:
          'Logan Frick, May 2022: daylight tower glass, end fins, dark parapet and layered street frontage.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Resorts_World_Las_Vegas_exterior_and_LED_screen.jpg',
        license: 'CC BY-SA 2.0',
        facts:
          'Ken Lund, September 2021: the south face of the western tower carries a broad LED field. Graphics are omitted.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Resorts_World_Las_Vegas_2025a.jpg',
        license: 'CC BY-SA 4.0',
        facts:
          'Antony-22, October 2025: the same faces shift toward bronze in reflected late-day light.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Resorts_World_Las_Vegas_(Sep_2021).jpg',
        license: 'CC BY-SA 2.0',
        facts:
          'Tomás Del Coro, September 2021: southwest view corroborates the red end fins and continuous reflective glazing.',
      },
    ],
    streetCamera: { position: [50, 12, 230], lookAt: [137, 75, 18], fov: 51 },
    mappedFootprint:
      'Retained W316303708 hotel part with the District corridor crossing below a recessed soffit.',
    terrainElevation: 631.23,
    terrainBasis: 'Standard World Explorer grade supported by native effective zoom-13 relief.',
    limitations:
      'Medium-fi hotel exteriors. Façade divisions, reflective color and the inactive display field are approximate. The separate casino, theatre and approach network use native Earth geometry.',
    build: resortsWorld,
  },
  {
    id: 'circus_circus_las_vegas',
    title: 'Circus Circus and Adventuredome',
    anchor: [-115.16469, 36.13755],
    heading: east,
    identity: [
      'Broad faceted pink Adventuredome',
      'Broad tapered west shell and smaller tapered east shell',
      'Rose glazing with low deck band and structural ribs',
    ],
    references: [
      {
        url: 'https://www.openstreetmap.org/way/135448016/history/12',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 12,
        facts: 'Owned upper Adventuredome exterior plan.',
      },
      {
        url: 'https://www.openstreetmap.org/way/135448011/history/3',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 3,
        facts: 'Nested dome roof part.',
      },
      {
        url: 'https://www.openstreetmap.org/way/135332959/history/36',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 36,
        facts: 'Separately mapped casino podium and exterior service site.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Circus_Circus_Las_Vegas_20080322.jpg',
        license: 'Public domain',
        licenseUrl: 'https://commons.wikimedia.org/wiki/File:Circus_Circus_Las_Vegas_20080322.jpg',
        attribution: 'ZooFari',
        capturedOn: '2008-03-22',
        facts:
          'Public west approach establishes exposed ruby-pink upper skin and relative tower/dome height.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Circus_Circus_Hotel_%26_Casino_LAS_09_2017_4915.jpg',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        attribution: 'Mariordo (Mario Roberto Durán Ortiz)',
        capturedOn: '2017-09-22 18:38:17',
        facts:
          '2017 daytime view establishes tinted radial glass, low wider west shell and higher compact east crown.',
      },
      {
        url: 'https://www.sciencebase.gov/catalog/item/648f0e9dd34ef77fcaffbe52',
        license: 'USGS public domain',
        licenseUrl: 'https://www.usgs.gov/3d-elevation-program',
        attribution: 'U.S. Geological Survey 3D Elevation Program, NV Clark County 2022, Block 2',
        capturedOn: 'July 8–August 1 2022',
        facts:
          'The east crest reaches 679.85 m at the measured sample section and the west shell slopes east toward the saddle. The medium-fi model approximates these broad profiles with generically spaced facets.',
      },
    ],
    streetCamera: { position: [-5, 12, -360], lookAt: [46, 18, -144], fov: 50 },
    mappedFootprint: 'Adventuredome W135448016 shell and nested roof W135448011 only.',
    terrainElevation: 625.9,
    terrainBasis:
      'The 625.90 m datum accommodates the observed below-grade ramps. The modeled roof stays 45.72 m above the 630.90 m general site grade.',
    limitations:
      'Medium-fi dome exterior. Glazing subdivisions, lobe join, roof curvature and support details are approximate. Other parts of Circus Circus stay in the base map.',
    build: circusCircus,
  },
  {
    id: 'fontainebleau_las_vegas',
    title: 'Fontainebleau Las Vegas',
    anchor: [-115.159422, 36.137769],
    heading: west + 0.3,
    identity: [
      'Sweeping blue-glass tower face',
      'Layered silver-blue shoulders and shallow crown',
      'Expansive pale resort podium',
    ],
    references: [
      {
        url: 'https://commons.wikimedia.org/wiki/File:Fontainebleau_Las_Vegas_exterior.jpg',
        license: 'CC BY 4.0 (Dialh, January 2024)',
        facts:
          'Street approach shows the layered pale canopy fascia and continuous lower glazing. The night sky and lighting do not supply a daylight tint.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:South_end_of_Fontainebleau_Las_Vegas_(2024).png',
        license: 'CC BY-SA 2.0 (Ron Mader, July 2024)',
        facts:
          'Daylight south exterior supports the continuous dark blue curtain wall, a narrow metallic intermediate belt, pale crown and broad horizontal podium cladding.',
      },
      osm('https://www.openstreetmap.org/way/134068317', 'Retained resort podium outline.'),
      osm('https://www.openstreetmap.org/way/134068318', 'Retained tower plan.'),
      osm(
        'https://www.openstreetmap.org/way/543641007',
        'Separately mapped Fontainebleau garage, with retained 35 m height.',
      ),
      commercial(
        'https://www.clarkcountynv.gov/adobe/assets/urn%3Aaaid%3Aaem%3A7343aae3-aea0-4589-99ff-f67a36c479d1/original/as/winchester-agenda-011122.pdf#page=12',
        'County submission distinguishes the east garage and convention volume, podium and 9th floor pool deck.',
      ),
      commercial(
        'https://www.fontainebleaulasvegas.com/uploads/2025/01/SalesBrochure_01032025.pdf#page=6',
        'Operator shows connected hotel podium, parking, guest arrival and convention entrances.',
      ),

      encyclopedia(coordinateTable, 'Published geographic point.'),
      commercial(
        'https://www.skyscrapercenter.com/building/wd/1199',
        'CTBUH reports 224 m architectural height and 67 floors.',
      ),
      commercial(
        'https://www.fontainebleaulasvegas.com/information/parking-travel/',
        'Operator ground-level exterior view shows tall blue curtain glass and light entrance canopy.',
      ),
    ],
    streetCamera: { position: [77.3, 2.6, 306.1], lookAt: [18, 92, 23], fov: 57 },
    mappedFootprint:
      'Retained W134068317 resort podium, W134068318 tower and W543641007 independently reconstructed resort garage.',
    terrainElevation: 625.25,
    terrainBasis:
      'Standard World Explorer grade over the retained effective level-13 elevation and Protomaps vector data.',
    limitations:
      'Podium and garage façades, covered arrivals, and tower cladding use representative architectural detail on the mapped envelopes.',
    runtimeDetailLevels: { district: { detail: "'district'", errorMeters: 1.5 } },
    build: fontainebleau,
  },
  {
    id: 'sahara_las_vegas',
    title: 'Sahara Las Vegas',
    anchor: [-115.15654, 36.14234],
    heading: west + 0.22,
    identity: [
      'Tall rectangular Alexandria hotel slab',
      'Pale walls with inset dark window bands',
      'Low stepped rooftop enclosure',
    ],
    references: [
      {
        url: 'https://www.openstreetmap.org/way/276426484/history/4',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 4,
        facts: 'Alexandria independently mapped tower.',
      },
      {
        url: 'https://www.openstreetmap.org/way/135453935/history/21',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 21,
        facts: 'The adjoining resort/casino and separate circulation.',
      },
      {
        url: 'https://www.openstreetmap.org/node/14090810895/history/1',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 1,
        facts: 'Separate podium entrance reached by mapped sidewalk W1549239358.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:SLS_Las_Vegas_hotel_towers.jpg',
        license: 'CC BY 2.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
        attribution: 'Jeff Hitchcock',
        capturedOn: '2018-04-08',
        facts:
          'Rear hotel tower forms and gray-white wall and balcony palette. Flickr CC BY 2.0 grant independently confirmed by Wikimedia on 2020-01-10; EXIF records an earlier noncommercial grant.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Sahara_Las_Vegas_2026-09-26_1.jpg',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        attribution: 'Yelderberry (talk)',
        capturedOn: '2026-09-26 22:08:59',
        facts:
          '2026 resort approach and identity of the independently mapped portico. Night image establishes the canopy form.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:SLS_Las_Vegas_2018.jpg',
        license: 'CC BY 2.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
        attribution: 'Jeff Hitchcock',
        capturedOn: '2018-04-08',
        facts:
          '2018 daylight western frontage, pale wall bands and blue glazing. Flickr CC BY 2.0 grant independently confirmed 2019-07-05.',
      },
      {
        url: 'https://www.sciencebase.gov/catalog/item/648f0e9dd34ef77fcaffbe52',
        license: 'USGS public domain',
        licenseUrl: 'https://www.usgs.gov/3d-elevation-program',
        attribution: 'U.S. Geological Survey 3D Elevation Program, NV Clark County 2022, Block 2',
        capturedOn: 'July 8–August 1 2022',
        facts:
          'Public 2022 survey retains a broad roof field near 692.25 m and smaller upper enclosure near 699 m NAVD88. Generic window bay spacing within the mapped tower envelope.',
      },
    ],
    mappedFootprint:
      'Retained Alexandria Tower W276426484 only. The larger casino, all other towers, two arrival areas and the monorail remain native.',
    terrainElevation: 623.28,
    terrainBasis:
      'Standard World Explorer grade using original effective zoom-14 elevation under the tower and approaches.',
    limitations:
      'An exterior-only approximation of the Alexandria wing. Glazing, lower joins and mechanical rooftop layout use medium-fi forms; the resort’s other buildings retain native models.',
    build: sahara,
  },
  {
    id: 'westgate_las_vegas',
    title: 'Westgate Las Vegas Resort & Casino',
    anchor: [-115.15162, 36.13564],
    heading: west,
    identity: [
      'Three wings around one core',
      'White slab edges and dense dark window grid',
      'Sprawling low convention and casino base',
    ],
    references: [
      {
        url: 'https://www.openstreetmap.org/way/134691921/history/12',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 12,
        facts:
          'Named casino base footprint independently mapped from the monorail and convention halls.',
      },
      {
        url: 'https://www.openstreetmap.org/way/85402000/history/11',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 11,
        facts: 'Distinct three-wing, 30-level, approximately 114 m hotel tower.',
      },
      {
        url: 'https://www.openstreetmap.org/node/1480485105/history/5',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 5,
        facts: 'Recorded main door at the end of the covered sidewalk.',
      },
      {
        url: 'https://www.openstreetmap.org/way/1183910831/history/3',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 3,
        facts: 'Independent map canopy along the main pedestrian route.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Westgate_Las_Vegas.jpg',
        license: 'CC BY 2.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
        attribution: 'Jeff Hitchcock',
        capturedOn: '2018-04-08 17:09:15',
        facts:
          'Pale tower concrete, dark blue window recesses and independent monorail alignment in daylight.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:West_gate_hotel_Las_Vegas_Nevada_2022_-_52074015973.jpg',
        license: 'CC BY 2.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
        attribution: 'jasonwoodhead23',
        capturedOn: '2022-05-11 10:08:23',
        facts:
          'Street-level Westgate façade shows white vertical fins, dark narrow glazed strips, and the covered drive and main entrance below the wing.',
      },
      {
        url: 'https://www.sciencebase.gov/catalog/item/648f0e9dd34ef77fcaffbe52',
        license: 'USGS public domain',
        licenseUrl: 'https://www.usgs.gov/3d-elevation-program',
        attribution: 'U.S. Geological Survey 3D Elevation Program, NV Clark County 2022, Block 2',
        capturedOn: 'July 8–August 1 2022',
        facts:
          'The survey establishes distinct podium roof planes and central tower roof mass. Pale fin spacing is a generic architectural approximation.',
      },
    ],
    mappedFootprint:
      'Retained W134691921 podium and W85402000 three-wing tower. Separate monorail and station geometry stays native.',
    terrainElevation: 622.2,
    terrainBasis: 'Standard World Explorer surface grades over retained effective zoom-13 relief.',
    limitations:
      'Exterior windows, podium elevations and roof treatment approximate the visible building. The adjacent station and connector remain separate native geometry.',
    build: westgate,
  },
  {
    id: 'las_vegas_convention_center_west_hall',
    title: 'Las Vegas Convention Center West Hall',
    anchor: [-115.15727, 36.13383],
    heading: 0,
    identity: [
      'Sweeping white cantilevered roof',
      'Long glazed south atrium',
      'Large flat-roofed exhibition wings',
    ],
    references: [
      osm(
        'https://www.openstreetmap.org/relation/19515850',
        'West Hall reference site identity; OSM-derived center about 36.13383° N, 115.15727° W.',
      ),
      commercial(
        'https://www.mka.com/projects/las-vegas-convention-center-expansion-phase-2/',
        'Structural engineer describes the 2021 expansion and its 500-foot expressive roof span with 150-foot cantilever.',
      ),
      commercial(
        'https://pathways.nccer.org/wp-content/uploads/2022/11/122946_01_LVCVA_21_LVCC_FloorPlanMap_Updates_2021_VMBcom_12d38285-05ee-4c04-9ec8-169441741e90.pdf#page=2',
        'LVCVA plan places the atrium and drop-off on Convention Center Drive south of the long exhibition halls.',
      ),
      osm(
        'https://www.openstreetmap.org/way/948545269',
        'Separate elevated arrival canopy plan at the southwest atrium.',
      ),
      osm(
        'https://www.openstreetmap.org/way/948545266',
        'Independently mapped east connector remains in the native surroundings.',
      ),
      commercial(
        'https://www.tvsdesign.com/projects/project-detail/las-vegas-convention-center-west-hall-expansion/',
        'Architect source for the hall, atrium and sweeping roof.',
      ),
    ],
    streetCamera: { position: [-178, 8, 279], lookAt: [-10, 21, 87], fov: 55 },
    mappedFootprint:
      'Retained West Hall relation R19515850 and elevated arrival canopy W948545269. Native east connector W948545266 and approach routes remain separate.',
    terrainElevation: 625.45,
    terrainBasis:
      'Standard World Explorer road, terrain, and sidewalk grading over original effective zoom-13 relief.',
    limitations:
      'Roof section and window groups approximate the exterior. The separately mapped east pedestrian bridge remains native.',
    build: conventionCenterWestHall,
  },
  {
    id: 'hilton_grand_vacations_las_vegas_strip',
    title: 'Hilton Grand Vacations Club on the Las Vegas Strip',
    anchor: [-115.161261, 36.140165],
    heading: east + 0.2,
    identity: [
      'Two tan towers and a low common lobby',
      'Recessed green-grey balcony bands',
      'Vertical pale corner piers',
    ],
    references: [
      {
        url: 'https://www.openstreetmap.org/relation/6138877/history/5',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 5,
        facts: 'Two separately mapped tower wings and lobby.',
      },
      {
        url: 'https://www.openstreetmap.org/node/13205118386/history/1',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 1,
        facts: 'Southern east-side entrance on mapped exterior sidewalk W1436725265.',
      },
      {
        url: 'https://www.openstreetmap.org/node/13205118396/history/1',
        license: 'ODbL-1.0',
        licenseUrl: 'https://www.openstreetmap.org/copyright',
        attribution: '© OpenStreetMap contributors',
        verifiedVersion: 1,
        facts: 'East lobby entrance on mapped exterior sidewalk W1436725266.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Hilton_Vacations_1.jpg',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        attribution: 'AJFU',
        capturedOn: '2011-03-22 14:10:01',
        facts:
          'Beige piers and recessed gray-blue hotel glazing along the two residential façades.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Hilton_Vacations_3.jpg',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        attribution: 'AJFU',
        capturedOn: '2011-05-31 11:41:45',
        facts: 'Both towers’ stepped side piers and grouped vertical roof-level openings.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/File:Hilton_Vacations_4.jpg',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        attribution: 'AJFU',
        capturedOn: '2011-05-31 11:42:07',
        facts: 'West-facing tower facade and pale vertical corner proportions.',
      },
      {
        url: 'https://www.sciencebase.gov/catalog/item/648f0e9dd34ef77fcaffbe52',
        license: 'USGS public domain',
        licenseUrl: 'https://www.usgs.gov/3d-elevation-program',
        attribution: 'U.S. Geological Survey 3D Elevation Program, NV Clark County 2022, Block 2',
        capturedOn: 'July 8–August 1 2022',
        facts:
          'The survey shows robust crown elevations near 713 m and 746 m NAVD88, and a common lobby below the stepped towers. Pale vertical panels use a repeated generic bay spacing.',
      },
    ],
    mappedFootprint:
      'The two high-rise components and low connecting lobby in retained R6138877. Independently mapped surrounding buildings remain native.',
    terrainElevation: 625.25,
    terrainBasis:
      'Standard World Explorer grade over the retained effective level-13 elevation and Protomaps.',
    limitations:
      'Balcony rhythm, the lower lobby levels and interpolated link widths are medium-fi approximations.',
    runtimeDetailLevels: { district: { detail: 2, errorMeters: 2.1 } },
    build: hiltonGrandVacations,
  },
  {
    id: 'sky_las_vegas',
    title: 'Sky Las Vegas',
    anchor: [-115.16139, 36.13861],
    heading: east,
    identity: [
      'Blue glass tower with light horizontal bands',
      'Projected residential balcony stacks',
      'Integrated low glazed podium and separate street approaches',
    ],
    references: [
      {
        url: 'https://commons.wikimedia.org/wiki/File:Sky_Las_Vegas_condo_tower_(2020).jpg',
        license: 'CC BY-SA 4.0',
        facts:
          'AJFU, 2020-04-26. Deep pale balcony stacks project from the blue-glazed residential tower, with continuous narrow banding and a straight skyline.',
      },
      commercial(
        'https://www.skyscrapercenter.com/las-vegas/sky-las-vegas/3825',
        'CTBUH reports 152.4 m architectural height.',
      ),
      osm(
        'https://www.openstreetmap.org/way/543641002',
        'Retained geographic outline around the integrated podium.',
      ),
      osm(
        'https://www.openstreetmap.org/way/134068316',
        'Retained building part gives the tower axis and blade plan.',
      ),
      commercial(
        'https://www.lochsa.com/projects/sky-las-vegas',
        'Structural project account confirms 45-story blue glazing, white horizontal bands, and an integrated podium.',
      ),
      commercial(
        'https://www.clarkcountynv.gov/assets/documents/government/departments/administrative_services/town___liaison_services/winchester-agenda-101023.pdf',
        'County planning packet documents the separate Sky Las Vegas and Hilton entry drives.',
      ),
    ],
    mappedFootprint:
      'Fitted to retained W543641002 and W134068316 with native private driveway, sidewalk and steps preserved at grade.',
    terrainElevation: 627.4,
    terrainBasis:
      'Standard World Explorer rendered grade from original effective zoom-14 relief under the model.',
    limitations:
      'The exterior balcony bands, retail glazing, and route openings are medium-fi approximations. The adjacent buildings and separately mapped access routes remain native.',
    build: skyLasVegas,
  },
];
