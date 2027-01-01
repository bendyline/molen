// Kuomintang Building (Vancouver): The 1920 Kuomintang Building in Vancouver’s Chinatown: a four-storey yellow corner block with white pilasters, a top floor of great round-arched windows, a chamfered corner, yellow awnings and flags on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kuomintang_building_vancouver',
  title: 'Kuomintang Building (Vancouver)',
  anchor: [-123.09756997,49.28016698],
  heading: 83.991,
  description: 'The 1920 Kuomintang Building in Vancouver’s Chinatown: a four-storey yellow corner block with white pilasters, a top floor of great round-arched windows, a chamfered corner, yellow awnings and flags on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[11,-7.16],[-7.98,-7.4],[-9.92,-5.64],[-11.13,5.79],[-0.9,7.26],[-0.24,2.82],[2.67,3.13],[2.34,6.23],[9.1,7.13],[10.74,-6.6]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'c9a85c', trim: 'e6e0cc', roof: '6c6862', base: '8f7a48', glass: '303a40', door: '3a302a' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 13.8,
      floors: [4.3,3.3,3.3,4],
      face: {
        style: 'classical',
        bay: 3.1,
        w: 1.3,
        h: 0.66,
        lights: [2,2],
        surround: 'flat',
        trim: 'e6e0cc',
        frame: '2e3532',
        head: 'flat',
        rows: { "0": { style: 'shop', bay: 3.4, w: 2.8, h: 0.72, frame: '33302a' }, "3": 'blank' }
      },
      faces: {
        "1": {
          style: 'classical',
          bay: 3.1,
          w: 1.1,
          h: 0.66,
          lights: [2,2],
          surround: 'flat',
          trim: 'e6e0cc',
          frame: '2e3532',
          head: 'flat',
          n: 1
        },
        "3": 'blank',
        "4": 'blank',
        "5": 'blank',
        "6": 'blank',
        "7": 'blank',
        "8": 'blank'
      },
      base: { h: 0.4, out: 0.06 },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: 'e6e0cc',
      dentils: true,
      roof: { type: 'flat', parapet: 0.9, coping: 'e6e0cc' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      color: 'e6e0cc',
      at: [[10.53,4.3,-7.3,0.42,7,0.28,-179.4],[7.2,4.3,-7.34,0.42,7,0.28,-179.4],[3.4,4.3,-7.38,0.42,7,0.28,-179.4],[-0.4,4.3,-7.42,0.42,7,0.28,-179.4],[-4.2,4.3,-7.46,0.42,7,0.28,-179.4],[-7.52,4.3,-7.49,0.42,7,0.28,-179.4],[-10.05,4.3,-5.15,0.42,7,0.28,96.01],[-10.43,4.3,-1.51,0.42,7,0.28,96.01],[-10.82,4.3,2.14,0.42,7,0.28,96.01],[-11.15,4.3,5.33,0.42,7,0.28,96.01],[-8.18,4.3,-7.36,0.42,7,0.28,136.55],[-9.85,4.3,-5.78,0.42,7,0.28,136.55]]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.17,
      y: 11.1,
      w: 4.3,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'e6e0cc',
      frame: '2e3532',
      lights: [3,2]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.5,
      y: 11.1,
      w: 4.3,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'e6e0cc',
      frame: '2e3532',
      lights: [3,2]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.83,
      y: 11.1,
      w: 4.3,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'e6e0cc',
      frame: '2e3532',
      lights: [3,2]
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.28,
      y: 11.1,
      w: 3.4,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'e6e0cc',
      frame: '2e3532',
      lights: [3,2]
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.72,
      y: 11.1,
      w: 3.4,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'e6e0cc',
      frame: '2e3532',
      lights: [3,2]
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.5,
      y: 11.1,
      w: 1.5,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'e6e0cc',
      frame: '2e3532',
      lights: [3,2]
    },
    { t: 'canopy', mass: 0, edge: 0, u: 0.26, y: 3.2, w: 8, depth: 1.1, color: 'd6a41e' },
    { t: 'canopy', mass: 0, edge: 0, u: 0.74, y: 3.2, w: 8, depth: 1.1, color: 'd6a41e' },
    { t: 'canopy', mass: 0, edge: 2, u: 0.5, y: 3.2, w: 9, depth: 1.1, color: 'd6a41e' },
    { t: 'canopy', mass: 0, edge: 1, u: 0.5, y: 3.2, w: 2.6, depth: 1.1, color: 'd6a41e' },
    { t: 'rods', color: 'd8dadc', lines: [[[-8.6,14.8,-4.8],[-8.6,19.2,-4.8],0.06]] },
    { t: 'box', at: [-8.15,18.2,-4.8], size: [0.85,0.9,0.05], color: 'b23a36' },
    { t: 'rods', color: 'd8dadc', lines: [[[-7.1,14.8,-5.3],[-7.1,19.2,-5.3],0.06]] },
    { t: 'box', at: [-6.6499999999999995,18.2,-5.3], size: [0.85,0.9,0.05], color: 'b23a36' },
    { t: 'rods', color: 'd8dadc', lines: [[[-5.6,14.8,-5.8],[-5.6,19.2,-5.8],0.06]] },
    { t: 'box', at: [-5.1499999999999995,18.2,-5.8], size: [0.85,0.9,0.05], color: '8a3040' },
    { t: 'rods', color: 'd8dadc', lines: [[[-4.1,14.8,-6.3],[-4.1,19.2,-6.3],0.06]] },
    { t: 'box', at: [-3.6499999999999995,18.2,-6.3], size: [0.85,0.9,0.05], color: '2f4a80' }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
