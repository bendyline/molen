// Castle of Lindoso: The Castle of Lindoso: a square granite keep with pointed merlons inside a crenellated inner ward, ringed by low battered star-shaped bastions with round sentry turrets on their points.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_lindoso',
  title: 'Castle of Lindoso',
  anchor: [-8.19924487,41.86708105],
  heading: -66.80140949,
  description: 'The Castle of Lindoso: a square granite keep with pointed merlons inside a crenellated inner ward, ringed by low battered star-shaped bastions with round sentry turrets on their points.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.2,
    z: -45.4,
    step: 6,
    nx: 14,
    h: [-3.2,-3.4,-3.6,-3.7,-4,-4.4,-4.8,-5.3,-5.7,-6.1,-6.4,-6.8,-7.3,-7.9,-2.6,-2.7,-2.9,-3.1,-3.5,-3.9,-4.3,-4.8,-5.2,-5.6,-6,-6.4,-6.9,-7.5,-2,-2.2,-2.4,-2.7,-3.1,-3.5,-3.9,-4.3,-4.8,-5.3,-5.7,-6,-6.5,-7.1,-1.5,-1.7,-2,-2.3,-2.7,-3.1,-3.5,-4,-4.5,-4.9,-5.3,-5.8,-6.3,-6.9,-0.8,-1.1,-1.5,-1.8,-2.2,-2.7,-3.1,-3.6,-4.1,-4.6,-5.1,-5.6,-6.2,-6.8,-0.1,-0.4,-0.7,-1.2,-1.6,-2.2,-2.6,-3.1,-3.6,-4.2,-4.8,-5.4,-6,-6.7,0.8,0.5,0,-0.4,-0.9,-1.4,-1.9,-2.4,-3,-3.7,-4.5,-5.3,-6,-6.7,1.7,1.4,0.9,0.5,0,-0.5,-1.1,-1.7,-2.4,-3.2,-4.1,-5.1,-5.8,-6.6,2.5,2.2,1.8,1.4,1,0.4,-0.3,-1,-1.7,-2.6,-3.6,-4.8,-5.7,-6.5,3.2,3,2.7,2.2,1.7,1.1,0.5,-0.2,-1,-2.1,-3.2,-4.4,-5.6,-6.4,3.7,3.4,3.1,2.6,2.3,1.8,1.1,0.3,-0.7,-1.8,-2.9,-4.1,-5.3,-6.3,3.8,3.5,3.3,3,2.6,2.1,1.2,0.5,-0.4,-1.4,-2.5,-3.8,-5.1,-6.2,3.7,3.5,3.2,2.8,2.3,1.9,1.3,0.6,-0.2,-1.3,-2.4,-3.6,-4.9,-6.1,3.4,3.2,2.8,2.5,2.1,1.7,1.1,0.4,-0.4,-1.3,-2.4,-3.4,-4.6,-5.8]
  }
};

const design = {
  tone: { wall: '9a907c', trim: 'aaa08c', base: '776f60' },
  mat: { wall: 'stone_drywall', trim: 'stone_ashlar', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [7.5,-8,10.6,10.8,40] },
      h: 15,
      floors: [5,5,5],
      face: { style: 'slits', bay: 5, n: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.8, h: 1.1, style: 'pointed' } }
    }
  ],
  parts: [
    {
      t: 'rampart',
      path: [[23.57,-27.15],[25.96,-16],[40.79,-8.78],[26.68,0.26],[25.12,6.78],[17.68,10.98],[12.51,24.92],[2.82,11.57],[-6.64,8.85],[-10.96,0],[-25.79,-7.22],[-11.68,-16.26],[-10.12,-22.78],[-2.68,-26.98],[2.49,-40.92],[12.18,-27.57]],
      closed: true,
      h: 4.6,
      batter: 0.22,
      walk: 1.2,
      slope: 0.3,
      parapet: { t: 0.7, h: 1 },
      color: '857c6a',
      top: '8a8270'
    },
    {
      t: 'wall',
      path: [[4.49,-26.19],[25.94,-8.19],[10.51,10.19],[-10.94,-7.81]],
      closed: true,
      h: 8.2,
      thick: 1.6,
      crenel: true,
      color: '9a907c'
    },
    { t: 'tower', at: [4.49,-26.19], w: 5, h: 10, deg: 40, stages: [1], belfry: false, cornice: 'corbel', top: 'crenel' },
    { t: 'tower', at: [25.94,-8.19], w: 5, h: 10, deg: 40, stages: [1], belfry: false, cornice: 'corbel', top: 'crenel' },
    { t: 'tower', at: [10.51,10.19], w: 5, h: 10, deg: 40, stages: [1], belfry: false, cornice: 'corbel', top: 'crenel' },
    { t: 'box', at: [-0.76,0,1.84], size: [2.2,3.6,0.3], deg: 40, color: '23211d' },
    {
      t: 'turned',
      at: [39.46,-8.75],
      slot: 'wall',
      color: '9a907c',
      layers: [[4.2,0.15],[5.4,1],[7.300000000000001,1],[7.45,1.2],[7.7,1.15],[8.2,0.8],[8.600000000000001,0.2]]
    },
    { t: 'box', at: [39.46,6,-7.77], size: [0.3,0.8,0.12], color: '23211d', deg: 0 },
    {
      t: 'turned',
      at: [12.31,23.61],
      slot: 'wall',
      color: '9a907c',
      layers: [[4.2,0.15],[5.4,1],[7.300000000000001,1],[7.45,1.2],[7.7,1.15],[8.2,0.8],[8.600000000000001,0.2]]
    },
    { t: 'box', at: [12.31,6,24.59], size: [0.3,0.8,0.12], color: '23211d', deg: 0 },
    {
      t: 'turned',
      at: [-24.46,-7.25],
      slot: 'wall',
      color: '9a907c',
      layers: [[4.2,0.15],[5.4,1],[7.300000000000001,1],[7.45,1.2],[7.7,1.15],[8.2,0.8],[8.600000000000001,0.2]]
    },
    { t: 'box', at: [-24.46,6,-6.27], size: [0.3,0.8,0.12], color: '23211d', deg: 0 },
    {
      t: 'turned',
      at: [2.69,-39.61],
      slot: 'wall',
      color: '9a907c',
      layers: [[4.2,0.15],[5.4,1],[7.300000000000001,1],[7.45,1.2],[7.7,1.15],[8.2,0.8],[8.600000000000001,0.2]]
    },
    { t: 'box', at: [2.69,6,-38.63], size: [0.3,0.8,0.12], color: '23211d', deg: 0 }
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
