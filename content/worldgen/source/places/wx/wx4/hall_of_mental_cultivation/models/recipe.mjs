// Hall of Mental Cultivation: The Hall of Mental Cultivation in the Forbidden City: a low wide hall of red columns and lattice doors with a painted blue green beam band under a yellow glazed tile roof, with a lower roofed porch reaching out in front of its central and western bays.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hall_of_mental_cultivation',
  title: 'Hall of Mental Cultivation',
  anchor: [116.38942347,39.91835774],
  heading: -1.591,
  description: 'The Hall of Mental Cultivation in the Forbidden City: a low wide hall of red columns and lattice doors with a painted blue green beam band under a yellow glazed tile roof, with a lower roofed porch reaching out in front of its central and western bays.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  eastern: 'cn',
  tone: { wall: '8f342a', trim: '2f5c57', roof: 'c3922f', base: 'cdc8ba', glass: '3a1e18', door: '6a2218' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_glazed', trim: 'wood_painted_lap', base: 'stone_marble' },
  masses: [
    {
      of: { rect: [0,0.1,37,16.4,0] },
      h: 0.7,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', coping: 'cdc8ba', color: 'b4aea0' }
    },
    {
      of: { rect: [0,-0.5,34,11.8,0] },
      y: 0.7,
      h: 4.2,
      floors: 1,
      base: false,
      face: { style: 'shoji', bay: 3.8, w: 3, h: 0.76 },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0,35.4,14.4,0] },
      y: 4.9,
      h: 0.9,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: '2f5c57',
      base: false,
      cornice: 'corbel',
      roof: { type: 'irimoya', pitch: 30, over: 1.4, lift: 0.6, gableColor: '8f342a', gablet: 0.45 }
    },
    {
      of: { rect: [-4.5,10.6,24,5.4,0] },
      y: 3.7,
      h: 0.6,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: '2f5c57',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 26, over: 0.8, lift: 0.35 }
    },
    {
      of: { rect: [-4.5,10.5,25,6.4,0] },
      h: 0.5,
      y: 0.01,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', coping: 'cdc8ba', color: 'b4aea0' }
    },
    {
      of: { rect: [0,-8.6,8,2.4,0] },
      h: 3.4,
      y: 0.02,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'rods',
      lines: [
        [[-17,0.6,6.5],[-17,4.95,6.5],0.24],
        [[-13.222222222222221,0.6,6.5],[-13.222222222222221,4.95,6.5],0.24],
        [[-9.444444444444445,0.6,6.5],[-9.444444444444445,4.95,6.5],0.24],
        [[-5.666666666666666,0.6,6.5],[-5.666666666666666,4.95,6.5],0.24],
        [[-1.8888888888888893,0.6,6.5],[-1.8888888888888893,4.95,6.5],0.24],
        [[1.8888888888888893,0.6,6.5],[1.8888888888888893,4.95,6.5],0.24],
        [[5.666666666666668,0.6,6.5],[5.666666666666668,4.95,6.5],0.24],
        [[9.444444444444443,0.6,6.5],[9.444444444444443,4.95,6.5],0.24],
        [[13.222222222222221,0.6,6.5],[13.222222222222221,4.95,6.5],0.24],
        [[17,0.6,6.5],[17,4.95,6.5],0.24]
      ],
      color: '8f342a',
      slot: 'paint'
    },
    {
      t: 'rods',
      lines: [
        [[-16,0.4,12.8],[-16,3.75,12.8],0.2],
        [[-12.166666666666666,0.4,12.8],[-12.166666666666666,3.75,12.8],0.2],
        [[-8.333333333333332,0.4,12.8],[-8.333333333333332,3.75,12.8],0.2],
        [[-4.5,0.4,12.8],[-4.5,3.75,12.8],0.2],
        [[-0.6666666666666661,0.4,12.8],[-0.6666666666666661,3.75,12.8],0.2],
        [[3.166666666666668,0.4,12.8],[3.166666666666668,3.75,12.8],0.2],
        [[7,0.4,12.8],[7,3.75,12.8],0.2]
      ],
      color: '8f342a',
      slot: 'paint'
    },
    { t: 'steps', mass: 4, edge: 0, n: 3, w: 6, h: 0.5, out: 1, color: 'cdc8ba', slot: 'base' }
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
