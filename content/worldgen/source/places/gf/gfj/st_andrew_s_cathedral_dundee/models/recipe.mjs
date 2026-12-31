// St Andrew's Cathedral, Dundee: St Andrew’s Catholic Cathedral on Nethergate, Dundee: a grey-buff Gothic front with a high pointed middle holding three tall lancets over a red door, four slender pinnacled buttresses and battlemented side bays.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_andrew_s_cathedral_dundee',
  title: 'St Andrew\'s Cathedral, Dundee',
  anchor: [-2.97463989,56.45744979],
  heading: 130.23635831,
  description: 'St Andrew’s Catholic Cathedral on Nethergate, Dundee: a grey-buff Gothic front with a high pointed middle holding three tall lancets over a red door, four slender pinnacled buttresses and battlemented side bays.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[8.74,-18.45],[-8.58,-18.48],[-8.64,18.74],[8.68,18.77]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a9a08c', trim: 'bdb49e', roof: '555a62', base: '7f786a', glass: '2b323c', door: '6c2430' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      grow: -0.2,
      h: 12.8,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.6, h: 0.66, sillAt: 0.18, lights: [2,4], surround: 'hood', frame: 'bdb49e' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.2, gables: [0,2] }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.52,0.56],[0.54,0.1],[0.64,0.1],[0.64,0.04],[0.74,0.04],[0.74,0.1],[0.84,0.1],[0.84,0.04],[0.94,0.04],[0.94,0.08],[1,0.08]],
      w: 16.8,
      h: 7,
      thick: 0.7,
      out: 0.15
    },
    {
      t: 'tower',
      at: [-4.4,-18.7],
      r: 0.72,
      n: 8,
      h: 17.6,
      y: 0.02,
      stages: [1.6,1.2,0.6],
      shrink: 0.9,
      belfry: false,
      top: 'spire',
      topH: 3.4,
      topColor: 'bdb49e',
      color: 'bdb49e',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [4.4,-18.7],
      r: 0.72,
      n: 8,
      h: 17.6,
      y: 0.02,
      stages: [1.6,1.2,0.6],
      shrink: 0.9,
      belfry: false,
      top: 'spire',
      topH: 3.4,
      topColor: 'bdb49e',
      color: 'bdb49e',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-8.5,-18.7],
      r: 0.72,
      n: 8,
      h: 15,
      y: 0.02,
      stages: [1.6,1.2,0.6],
      shrink: 0.9,
      belfry: false,
      top: 'spire',
      topH: 3.4,
      topColor: 'bdb49e',
      color: 'bdb49e',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [8.5,-18.7],
      r: 0.72,
      n: 8,
      h: 15,
      y: 0.02,
      stages: [1.6,1.2,0.6],
      shrink: 0.9,
      belfry: false,
      top: 'spire',
      topH: 3.4,
      topColor: 'bdb49e',
      color: 'bdb49e',
      finial: 'ball'
    },
    { t: 'window', mass: 0, edge: 0, x: 6.75, y: 6.2, w: 1.45, h: 5.6, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 8.5, y: 6.2, w: 1.45, h: 6.4, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 10.25, y: 6.2, w: 1.45, h: 5.6, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 2.0999999999999996, y: 3.8, w: 1.9, h: 7, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 14.9, y: 3.8, w: 1.9, h: 7, head: 'pointed' },
    { t: 'portal', mass: 0, edge: 0, w: 4.4, h: 4.6, d: 0.6, doorW: 2.4, doorH: 3.6, rise: 2.4, roofColor: 'bdb49e' },
    { t: 'finial', at: [0,-18.7], y: 19.8, kind: 'cross', h: 1.8, color: 'bdb49e' },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 5.2, w: 0.8, d: 0.7, h: 8 }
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
