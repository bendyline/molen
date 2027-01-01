// Belle Tout Lighthouse: Belle Tout on the Sussex cliffs near Beachy Head: a stout round granite tower with a corbelled gallery, red railing and tall white glazed lantern, joined to a square flat-roofed two-storey house with brown upper walls, inside flint walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'belle_tout_lighthouse',
  title: 'Belle Tout Lighthouse',
  anchor: [0.21463706,50.73838723],
  heading: 18,
  description: 'Belle Tout on the Sussex cliffs near Beachy Head: a stout round granite tower with a corbelled gallery, red railing and tall white glazed lantern, joined to a square flat-roofed two-storey house with brown upper walls, inside flint walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.7,
    z: -14,
    step: 6,
    nx: 7,
    h: [-1.7,-2.3,-2.7,-2.8,-3,-3.1,-3.1,-0.5,-1,-1.3,-1.4,-1.4,-1.4,-1.4,0.2,0,0,-0.1,-0.3,-0.4,-0.4,0.3,0.1,0.1,0.2,0.2,0.4,0.5,-1.2,-0.8,-0.3,0.3,-0.3,-0.7,-1.1,-3,-3.1,-3.1,-2.6,-2.8,-2.9,-2.9]
  }
};

const design = {
  bury: 2,
  tone: { wall: 'd8d2c4', wall2: '8f6e52', trim: 'eeede6', roof: '77787a', base: '9a8a74', glass: '344048', door: '2e4a7a' },
  mat: { wall: 'stone_ashlar', wall2: 'brick', trim: 'stucco', roof: 'membrane', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-7.7,-0.7],[5.1,-0.6],[5.5,-7.7],[-7.3,-8.1]] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.2, h: 0.5, lights: [2,2], surround: 'flat', trim: 'eeede6' },
      base: { h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-7.6,-0.8],[5,-0.7],[5.4,-7.6],[-7.2,-8]] },
      y: 3.4,
      h: 3.1,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3, w: 1.2, h: 0.46, lights: [3,1], surround: 'flat', trim: 'eeede6' },
      base: false,
      cornice: 'modern',
      corniceColor: 'd8d2c4',
      roof: { type: 'flat', parapet: 0.35 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,-0.3],
      h: 10.6,
      r: 3.2,
      top: 2.85,
      curve: 0,
      color: 'd8d2c4',
      marks: [[0,2.6,"a8907a"]],
      door: { deg: 270, w: 1, h: 2.1, color: '2e4a7a' },
      windows: { n: 2, deg: [270,0], from: 4.6, to: 7.6, w: 0.7, h: 1.2 },
      gallery: { out: 0.8, style: 'corbel', color: 'd8d2c4' },
      lantern: { r: 2.3, h: 2.5, sill: 0.6, n: 14, color: 'eeede6', roof: 'e4e6e4', top: 'saucer', rise: 0.8, rod: 0.3, ball: 0.35 }
    },
    {
      t: 'turned',
      at: [0,-0.3],
      n: 24,
      slot: 'trim',
      color: 'b0785c',
      layers: [[2.6,3.17],[2.62,3.32],[2.8200000000000003,3.32],[2.8400000000000003,3.17]]
    },
    {
      t: 'turned',
      at: [0,-0.3],
      n: 24,
      slot: 'trim',
      color: 'b0785c',
      layers: [[1.25,3.18],[1.27,3.33],[1.45,3.33],[1.47,3.18]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'a8403a',
      near: 1,
      lines: [
        [[0,11.72,3.2800000000000002],[0.9265721814670242,11.72,3.158014458114865],0.07],
        [[0.9265721814670242,11.72,3.158014458114865],[1.7899999999999998,11.72,2.800370945548291],0.07],
        [[1.7899999999999998,11.72,2.800370945548291],[2.53144227664784,11.72,2.2314422766478406],0.07],
        [[2.53144227664784,11.72,2.2314422766478406],[3.10037094554829,11.72,1.4900000000000004],0.07],
        [[3.10037094554829,11.72,1.4900000000000004],[3.4580144581148646,11.72,0.6265721814670242],0.07],
        [[3.4580144581148646,11.72,0.6265721814670242],[3.58,11.72,-0.29999999999999977],0.07],
        [[3.58,11.72,-0.29999999999999977],[3.4580144581148646,11.72,-1.2265721814670247],0.07],
        [[3.4580144581148646,11.72,-1.2265721814670247],[3.1003709455482906,11.72,-2.089999999999999],0.07],
        [[3.1003709455482906,11.72,-2.089999999999999],[2.5314422766478404,11.72,-2.8314422766478398],0.07],
        [[2.5314422766478404,11.72,-2.8314422766478398],[1.7899999999999998,11.72,-3.4003709455482904],0.07],
        [[1.7899999999999998,11.72,-3.4003709455482904],[0.9265721814670252,11.72,-3.758014458114864],0.07],
        [[0.9265721814670252,11.72,-3.758014458114864],[4.3842355409475246e-16,11.72,-3.88],0.07],
        [[4.3842355409475246e-16,11.72,-3.88],[-0.9265721814670229,11.72,-3.758014458114865],0.07],
        [[-0.9265721814670229,11.72,-3.758014458114865],[-1.7900000000000005,11.72,-3.40037094554829],0.07],
        [[-1.7900000000000005,11.72,-3.40037094554829],[-2.53144227664784,11.72,-2.8314422766478407],0.07],
        [[-2.53144227664784,11.72,-2.8314422766478407],[-3.1003709455482897,11.72,-2.0900000000000016],0.07],
        [[-3.1003709455482897,11.72,-2.0900000000000016],[-3.4580144581148646,11.72,-1.2265721814670238],0.07],
        [[-3.4580144581148646,11.72,-1.2265721814670238],[-3.58,11.72,-0.30000000000000066],0.07],
        [[-3.58,11.72,-0.30000000000000066],[-3.458014458114864,11.72,0.6265721814670258],0.07],
        [[-3.458014458114864,11.72,0.6265721814670258],[-3.10037094554829,11.72,1.4900000000000004],0.07],
        [[-3.10037094554829,11.72,1.4900000000000004],[-2.531442276647841,11.72,2.2314422766478397],0.07],
        [[-2.531442276647841,11.72,2.2314422766478397],[-1.7900000000000016,11.72,2.8003709455482895],0.07],
        [[-1.7900000000000016,11.72,2.8003709455482895],[-0.926572181467024,11.72,3.158014458114865],0.07],
        [[-0.926572181467024,11.72,3.158014458114865],[-8.768471081895049e-16,11.72,3.2800000000000002],0.07]
      ]
    },
    {
      t: 'wall',
      path: [[-13,-10],[-13.5,2],[-7,8.5],[3,9],[9,4],[9.5,-9]],
      h: 1.5,
      thick: 0.45,
      color: '9a8a74',
      slot: 'base'
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
