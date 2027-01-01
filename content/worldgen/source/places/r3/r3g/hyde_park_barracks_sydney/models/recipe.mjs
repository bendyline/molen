// Hyde Park Barracks, Sydney: Hyde Park Barracks on Macquarie Street, Sydney: a three-storey convict barracks of orange brick with a full-width pediment holding a clock, a small lantern on the ridge and a sandstone gate wall with lodges.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hyde_park_barracks_sydney',
  title: 'Hyde Park Barracks, Sydney',
  anchor: [151.2128037,-33.86959991],
  heading: 96.34,
  description: 'Hyde Park Barracks on Macquarie Street, Sydney: a three-storey convict barracks of orange brick with a full-width pediment holding a clock, a small lantern on the ridge and a sandstone gate wall with lodges.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[9.29,20.25],[9.35,-19.66],[-9.38,-19.83],[-9.43,20.08]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'a96f4a', trim: 'd8c49c', roof: '6c7074', base: 'b0946c', glass: '2a3238', door: '33261c', wall2: 'c2a276' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [4.4,3.7,3.5],
      faces: {
        "1": {
          style: 'georgian',
          bay: 9,
          n: 3,
          w: 1.25,
          h: 0.55,
          lights: [3,3],
          surround: 'flat',
          rows: { "0": { style: 'arched', bay: 9, n: 3, w: 1.5, h: 0.68, head: 'round', surround: 'arch' }, "2": { h: 0.45 } }
        },
        "3": {
          style: 'georgian',
          bay: 9,
          n: 3,
          w: 1.25,
          h: 0.55,
          lights: [3,3],
          surround: 'flat',
          rows: { "0": { style: 'arched', bay: 9, n: 3, w: 1.5, h: 0.68, head: 'round', surround: 'arch' }, "2": { h: 0.45 } }
        }
      },
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.25,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.6, w: 1.5, h: 0.68, head: 'round', surround: 'arch' }, "2": { h: 0.45 } }
      },
      courses: [1],
      base: { h: 0.6, out: 0.1 },
      pilasters: { bay: 5.4, w: 0.7, d: 0.16, edges: [3], color: 'b47a52', slot: 'wall' },
      cornice: 'classical',
      corniceColor: 'd8c49c',
      roof: { type: 'gable', pitch: 27, gables: [1,3], verge: 'coped', over: 0.35 }
    },
    {
      of: { rect: [-13.4,31,6.4,5.4,0] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', n: 1, w: 1.2, h: 0.4 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [13.4,31,6.4,5.4,0] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', n: 1, w: 1.2, h: 0.4 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'clock', mass: 0, edge: 3, y: 13.5, r: 0.85 },
    { t: 'door', mass: 0, edge: 3, w: 1.9, h: 3.7, head: 'round', surround: true, steps: 2 },
    {
      t: 'tower',
      at: [0,15.5],
      y: 15.4,
      w: 3,
      d: 3,
      h: 2.6,
      stages: [1],
      belfry: { n: 2, w: 0.55, h: 0.6 },
      cornice: 'classical',
      top: 'pyramid',
      topH: 0.9,
      topColor: '6c7074'
    },
    { t: 'wall', path: [[-10.25,31],[-3.95,31]], h: 3.4, thick: 0.6, slot: 'wall2' },
    { t: 'wall', path: [[3.6500000000000004,31],[10.55,31]], h: 3.4, thick: 0.6, slot: 'wall2' },
    { t: 'box', at: [-2.9,0,31], size: [1.2,4.3,1.2], color: 'c2a276', slot: 'wall2', deg: 0 },
    { t: 'box', at: [2.9,0,31], size: [1.2,4.3,1.2], color: 'c2a276', slot: 'wall2', deg: 0 },
    {
      t: 'rods',
      color: '26272a',
      lines: [
        [[-2.2,0.1,31],[-2.2,3,31],0.035],
        [[-1.95,0.1,31],[-1.95,3,31],0.035],
        [[-1.71,0.1,31],[-1.71,3,31],0.035],
        [[-1.47,0.1,31],[-1.47,3,31],0.035],
        [[-1.22,0.1,31],[-1.22,3,31],0.035],
        [[-0.98,0.1,31],[-0.98,3,31],0.035],
        [[-0.73,0.1,31],[-0.73,3,31],0.035],
        [[-0.49,0.1,31],[-0.49,3,31],0.035],
        [[-0.24,0.1,31],[-0.24,3,31],0.035],
        [[0,0.1,31],[0,3,31],0.035],
        [[0.25,0.1,31],[0.25,3,31],0.035],
        [[0.49,0.1,31],[0.49,3,31],0.035],
        [[0.74,0.1,31],[0.74,3,31],0.035],
        [[0.98,0.1,31],[0.98,3,31],0.035],
        [[1.23,0.1,31],[1.23,3,31],0.035],
        [[1.47,0.1,31],[1.47,3,31],0.035],
        [[1.72,0.1,31],[1.72,3,31],0.035],
        [[1.97,0.1,31],[1.97,3,31],0.035],
        [[2.21,0.1,31],[2.21,3,31],0.035],
        [[-2.3,2.6,31],[2.3,2.6,31],0.05]
      ]
    }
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
