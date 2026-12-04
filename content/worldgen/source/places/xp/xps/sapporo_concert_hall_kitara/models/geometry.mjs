/** Kitara's mapped double-wing envelope and open inner court. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  apron: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  mullion: { slot: 'trim', graph: 'metal_painted', roughness: 0.63 },
  glass: {
    slot: 'window',
    localRef: 'palette:#769b9f',
    name: 'Blue-green park curtain wall',
    roughness: 0.68,
  },
};
const baseColor = rgb('c5c5bb');
const stone = rgb('d5d7ce');
const wallShade = rgb('d0d0c7');
const mainRoof = rgb('899b9d');
const lowRoof = rgb('adafaa');
const glazing = rgb('789399');
const frame = rgb('e0e1d6');
const trim = rgb('606b6a');

// Rounded local polygon vertices from R8385417, including the inside ring.
const outer = [
  [23.575901, -26.984513],
  [21.60505, -26.100125],
  [20.090827, -24.575031],
  [19.237178, -22.331628],
  [-4.174966, -24.002569],
  [-11.603614, -24.728004],
  [-16.391838, -27.483898],
  [-19.120737, -28.28881],
  [-48.757724, -31.394497],
  [-60.45836, -30.710309],
  [-60.5937, -29.12748],
  [-61.981582, -27.320837],
  [-62.883967, -25.56293],
  [-62.864098, -24.387992],
  [-62.048315, -24.077575],
  [-59.74156, -9.891724],
  [-62.091435, -9.851985],
  [-64.964672, -7.20969],
  [-67.536489, -3.518798],
  [-68.21506, -0.508349],
  [-68.339528, 4.113796],
  [-69.463857, 9.522856],
  [-66.327067, 10.482977],
  [-72.067923, 30.478653],
  [-73.504541, 31.799801],
  [-80.177014, 27.859971],
  [-80.691377, 28.59815],
  [-78.009343, 33.821261],
  [-75.823676, 36.053793],
  [-77.677184, 39.084111],
  [-74.695603, 40.452123],
  [-71.878229, 44.092405],
  [-53.822664, 54.931904],
  [-50.375456, 55.076242],
  [-46.733301, 57.162563],
  [-45.569235, 54.103378],
  [-38.149585, 56.693192],
  [-24.728908, 59.46521],
  [-18.601539, 59.928965],
  [-12.037411, 59.858486],
  [0.45914, 58.309779],
  [8.721567, 55.616874],
  [17.287286, 58.87626],
  [15.948142, 61.1684],
  [21.026915, 61.933574],
  [26.697656, 61.756623],
  [27.096549, 63.776211],
  [31.747561, 63.211238],
  [39.504624, 59.392133],
  [40.748167, 61.032697],
  [45.029154, 57.758695],
  [48.90225, 54.329484],
  [52.114772, 50.181964],
  [35.078935, 39.730488],
  [41.231427, 29.697411],
  [49.647191, 21.69292],
  [51.482703, 22.39136],
  [54.110383, 12.41789],
  [52.478817, 11.797054],
  [50.182933, 0.650519],
  [50.966104, -8.157011],
  [50.778282, -16.867069],
  [42.097093, -17.368689],
  [42.163826, -20.611951],
  [31.695862, -21.326515],
  [31.966542, -24.492173],
  [28.927225, -24.481302],
  [28.013969, -25.762712],
  [25.925775, -27.024252],
];
const courtyard = [
  [10.966479, 34.991364],
  [4.258012, 38.50905],
  [-4.849065, 41.580978],
  [-14.024749, 42.992474],
  [-27.075401, 42.929485],
  [-38.427754, 40.244069],
  [-36.272827, 38.262347],
  [-35.855937, 36.553177],
  [-36.895535, 34.990218],
  [-39.702038, 34.389252],
  [-32.02107, 9.294933],
];
const auditorium = [
  [15.077689, -19.941497],
  [-3.879367, -20.735248],
  [-20.834883, -23.977232],
  [-38.146038, -26.284592],
  [-47.533511, -21.297072],
  [-50.510911, -10.660574],
  [-45.167753, -2.207725],
  [-27.186559, 6.774292],
  [-6.624839, 14.598339],
  [12.869964, 25.226257],
  [27.600595, 28.691587],
  [39.212954, 23.480721],
  [45.482155, 9.817006],
  [43.56309, -4.822571],
  [38.443279, -11.050534],
  [28.873696, -16.831805],
];
const auditoriumCenter = [-3.6062, -4.58206];
const chamber = [
  [23.109586, 37.682184],
  [13.498767, 40.444818],
  [4.690279, 46.722599],
  [6.071596, 51.528009],
  [14.127569, 55.663379],
  [28.146923, 60.997957],
  [37.046466, 60.10457],
  [43.27443, 54.984759],
  [46.698523, 48.798032],
  [31.876837, 39.948307],
];
const chamberCenter = [27.38583, 48.9389];

// The park portico and service entry recess retain the upper shell.
const lowerOuter = [
  [23.575901, -26.984513],
  [21.60505, -26.100125],
  [20.090827, -24.575031],
  [19.237178, -22.331628],
  [-4.174966, -24.002569],
  [-11.603614, -24.728004],
  [-16.391838, -27.483898],
  [-19.120737, -28.28881],
  [-48.757724, -31.394497],
  [-60.45836, -30.710309],
  [-60.5937, -29.12748],
  [-61.981582, -27.320837],
  [-62.883967, -25.56293],
  [-62.864098, -24.387992],
  [-62.048315, -24.077575],
  [-59.74156, -9.891724],
  [-62.091435, -9.851985],
  [-64.964672, -7.20969],
  [-67.536489, -3.518798],
  [-68.21506, -0.508349],
  [-68.339528, 4.113796],
  [-69.463857, 9.522856],
  [-66.327067, 10.482977],
  [-72.067923, 30.478653],
  [-73.504541, 31.799801],
  [-76.44236, 30.065136],
  [-78.380798, 33.097874],
  [-78.009343, 33.821261],
  [-75.823676, 36.053793],
  [-77.677184, 39.084111],
  [-74.695603, 40.452123],
  [-71.878229, 44.092405],
  [-53.822664, 54.931904],
  [-50.375456, 55.076242],
  [-46.733301, 57.162563],
  [-45.569235, 54.103378],
  [-38.149585, 56.693192],
  [-24.728908, 59.46521],
  [-18.601539, 59.928965],
  [-12.037411, 59.858486],
  [0.45914, 58.309779],
  [1.233129, 58.057519],
  [3.624221, 51.77369],
  [17.550113, 57.072704],
  [16.91739, 58.735509],
  [17.287286, 58.87626],
  [16.072883, 60.954886],
  [15.98928, 61.174598],
  [21.026915, 61.933574],
  [26.697656, 61.756623],
  [27.096549, 63.776211],
  [31.747561, 63.211238],
  [39.504624, 59.392133],
  [40.748167, 61.032697],
  [45.029154, 57.758695],
  [48.90225, 54.329484],
  [52.114772, 50.181964],
  [35.078935, 39.730488],
  [41.231427, 29.697411],
  [49.647191, 21.69292],
  [51.482703, 22.39136],
  [54.110383, 12.41789],
  [52.478817, 11.797054],
  [50.182933, 0.650519],
  [50.966104, -8.157011],
  [50.778282, -16.867069],
  [42.097093, -17.368689],
  [42.163826, -20.611951],
  [31.695862, -21.326515],
  [31.966542, -24.492173],
  [28.927225, -24.481302],
  [28.013969, -25.762712],
  [25.925775, -27.024252],
];
const soffits = [
  [
    [3.624221, 51.77369],
    [1.233129, 58.057519],
    [8.721567, 55.616874],
    [16.91739, 58.735509],
    [17.550113, 57.072704],
  ],
  [
    [15.948142, 61.1684],
    [15.98928, 61.174598],
    [16.072883, 60.954886],
  ],
  [
    [-80.691377, 28.59815],
    [-78.380798, 33.097874],
    [-76.44236, 30.065136],
    [-80.177014, 27.859971],
  ],
];

function panel(out, slot, a, b, low, high, color) {
  const points = [
    [a[0], low, a[1]],
    [b[0], low, b[1]],
    [b[0], high, b[1]],
    [a[0], high, a[1]],
  ];
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function surface(out, slot, rings, y, facing, color) {
  const coordinates = rings.flat();
  const holes = rings.length > 1 ? [rings[0].length] : [];
  const triangles = earcut(coordinates.flat(), holes);
  const vertices = coordinates.map(([x, z]) => [x, y, z]);
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((index) => vertices[index]);
    if (normalFor(...points)[1] * facing < 0) points.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      [0, facing, 0],
      points.map(([x, , z]) => [x, z]),
      color,
    );
  }
}

function belowGrade(out) {
  for (const ring of [lowerOuter, courtyard]) {
    for (let i = 0; i < ring.length; i++)
      panel(out, 'apron', ring[i], ring[(i + 1) % ring.length], -2.55, 0.2, baseColor);
  }
  surface(out, 'apron', [lowerOuter, courtyard], -2.55, -1, baseColor);
}

function facade(out, ring, inner, tier, floor, eave) {
  const portion = (slot, a, b, low, high, color) => {
    const start = Math.max(low, floor);
    const top = Math.min(high, eave);
    if (top > start) panel(out, slot, a, b, start, top, color);
  };
  const height = 11.45;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const easting = ((a[0] + b[0]) * -0.35565 + (a[1] + b[1]) * 0.93462) / 2;
    const park = inner || easting > 42;
    if (!park || !tier || d < 0.28) {
      portion(
        park ? 'glass' : 'wall',
        a,
        b,
        0.2,
        height,
        park ? glazing : i % 3 ? stone : wallShade,
      );
      continue;
    }

    const bays = Math.max(1, Math.round(d / (tier === 1 ? 5.4 : 3.1)));
    const along = (t) => a.map((value, axis) => value + (b[axis] - value) * t);
    portion('wall', a, b, 9.88, height, stone);
    portion('apron', a, b, 0.2, 0.64, baseColor);
    for (let bay = 0; bay < bays; bay++) {
      const a0 = along(bay / bays),
        a1 = along((bay + 0.065) / bays),
        a2 = along((bay + 1) / bays);
      portion('wall', a0, a1, 0.64, 9.88, frame);
      for (const [bottom, top, slot, color] of [
        [0.64, 3.72, 'glass', glazing],
        [3.72, 3.88, 'mullion', trim],
        [3.88, 6.84, 'glass', glazing],
        [6.84, 7.0, 'mullion', trim],
        [7.0, 9.88, 'glass', glazing],
      ])
        portion(slot, a1, a2, bottom, top, color);
    }
  }
}

function hallRoof(out, ring, origin, profile, color) {
  const sections = profile.map(([height, factor]) =>
    ring.map(([x, z]) => [
      origin[0] + (x - origin[0]) * factor,
      height,
      origin[1] + (z - origin[1]) * factor,
    ]),
  );
  loft(out, 'roof', sections, color, { cap: false });
  const top = sections.at(-1);
  surface(out, 'roof', [top.map(([x, , z]) => [x, z])], top[0][1], 1, color);
}

function build(out, tier) {
  belowGrade(out);
  facade(out, lowerOuter, false, tier, 0.2, 4.65);
  facade(out, outer, false, tier, 4.65, 11.45);
  facade(out, courtyard, true, tier, 0.2, 11.45);
  for (const ring of soffits) surface(out, 'wall', [ring], 4.65, -1, stone);
  surface(out, 'roof', [outer, courtyard], 11.45, 1, lowRoof);
  hallRoof(
    out,
    auditorium,
    auditoriumCenter,
    tier > 0
      ? [
          [11.41, 1],
          [15.12, 0.995],
          [20.94, 0.92],
          [25.34, 0.73],
          [27.6, 0.44],
        ]
      : [
          [11.41, 1],
          [17.6, 0.96],
          [24.62, 0.76],
          [27.6, 0.44],
        ],
    mainRoof,
  );
  hallRoof(
    out,
    chamber,
    chamberCenter,
    [
      [11.4, 1],
      [13.77, 0.98],
      [16, 0.79],
    ],
    lowRoof,
  );
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 2);
