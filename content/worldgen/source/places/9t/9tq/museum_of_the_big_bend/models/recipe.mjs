// Museum of the Big Bend: The 1930s stone museum on the Sul Ross campus in Alpine: long, low, flat-topped wings of rough brown-red stone and a gabled centre with a porch of three round arches above a flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_the_big_bend',
  title: 'Museum of the Big Bend',
  anchor: [-103.65147255,30.36406502],
  heading: 27.553,
  description: 'The 1930s stone museum on the Sul Ross campus in Alpine: long, low, flat-topped wings of rough brown-red stone and a gabled centre with a porch of three round arches above a flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[25.63,11.9],[25.49,-3.43],[9.24,-3.38],[9.21,-11.79],[-8.76,-11.71],[-8.84,-2.94],[-25.9,-2.76],[-25.86,12.32]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 7,
  tone: { wall: '8d6455', trim: 'a98a72', roof: '6f655c', base: '6f5146', glass: '2f373d', door: '4a3426' },
  mat: { wall: 'stone_drywall', roof: 'gravel', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 1,
      face: { style: 'georgian', bay: 6.5, w: 2.2, h: 0.34, sillAt: 0.36, lights: [4,2], surround: 'lintel' },
      faces: { "7": 'blank' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, coping: true }
    },
    {
      of: { rect: [-4,13.4,14.4,3.6,0] },
      y: 0.02,
      h: 6.8,
      floors: 1,
      face: 'blank',
      faces: {
        "0": {
          style: 'arched',
          n: 3,
          w: 2.9,
          h: 0.74,
          sillAt: 0.14,
          head: 'round',
          surround: 'arch',
          frame: '5a3c2a',
          glass: '241d1a',
          edge: 0.5
        }
      },
      base: { h: 1, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.25, verge: 'coped', gableColor: '8d6455', color: '8a5a48' }
    },
    {
      of: { rect: [-16.5,10,8,6.4,0] },
      y: 0.02,
      h: 8,
      floors: 1,
      face: { style: 'georgian', n: 1, w: 2.2, h: 0.26, sillAt: 0.5, lights: [3,2] },
      base: { h: 0.8, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: true }
    }
  ],
  parts: [
    { t: 'steps', mass: 1, edge: 0, w: 9, n: 6, h: 1, out: 0.42 },
    {
      t: 'rods',
      color: '57504a',
      lines: [
        [[-8.6,1.9,15.3],[-8.6,0.9,17.8],0.05],
        [[-4,1.9,15.3],[-4,0.9,17.8],0.05],
        [[0.6,1.9,15.3],[0.6,0.9,17.8],0.05]
      ]
    },
    { t: 'box', at: [14,0.55,19], size: [11,1.1,0.8], color: '8d6c5c' },
    { t: 'box', at: [13,1.25,19.45], size: [7.4,1.5,0.14], color: '6b4535' },
    { t: 'box', at: [13,1.45,19.54], size: [5.8,0.35,0.04], color: 'd8cfc0' },
    { t: 'box', at: [6.4,3.2,12.55], size: [0.18,5.8,0.18], color: '5d6b66' }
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
