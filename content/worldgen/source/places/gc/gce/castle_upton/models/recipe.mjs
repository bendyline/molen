// Castle Upton: Castle Upton, Templepatrick: a grey castellated house with broad round towers at its corners, a lower slate roof between them, clustered tall square chimneys and service wings round a small yard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_upton',
  title: 'Castle Upton',
  anchor: [-6.0968302,54.7050959],
  heading: 24,
  description: 'Castle Upton, Templepatrick: a grey castellated house with broad round towers at its corners, a lower slate roof between them, clustered tall square chimneys and service wings round a small yard.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -13.9,
    z: -28.5,
    step: 6,
    nx: 10,
    h: [-1.9,-1.6,-1.2,-0.8,-0.4,-0.2,0,0.2,0.4,0.6,-1.7,-1.3,-0.9,-0.5,-0.2,0.1,0.4,0.5,0.7,0.8,-1.5,-1.1,-0.7,-0.3,0.1,0.4,0.7,0.8,1,1.1,-1.3,-0.9,-0.5,-0.1,0.3,0.6,0.9,1.1,1.2,1.3,-1.1,-0.6,-0.3,0.1,0.5,0.8,1.1,1.3,1.5,1.6,-0.8,-0.4,-0.1,0.3,0.7,1,1.2,1.5,1.7,1.8,-0.6,-0.3,0.1,0.4,0.9,1.1,1.4,1.6,1.8,1.9,-0.4,-0.1,0.2,0.6,0.9,1.2,1.5,1.8,1.9,2,-0.3,0,0.3,0.7,1,1.3,1.6,1.8,1.9,2]
  }
};

const design = {
  front: 11,
  tone: { wall: 'a49e90', trim: 'c6c0b0', base: '827c70', roof: '5a5e66', glass: '363e46', door: '4a3426' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-6.6,-0.2],[-1.4,-6.1],[8.6,2.6],[13.9,-1.8],[23.4,2.6],[15.7,5.2],[8.9,13.3]] },
      h: 10,
      floors: 3,
      face: { style: 'georgian', bay: 3.8, w: 1.2, h: 0.58, lights: [3,4], surround: 'hood', trim: 'c6c0b0', frame: 'e8e6de' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, dir: 41, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[13.9,-1.8],[21.7,-10.7],[31,-7.1],[23.4,2.6]] },
      h: 10,
      floors: 3,
      face: { style: 'georgian', bay: 3.8, w: 1.2, h: 0.58, lights: [3,4], surround: 'hood', trim: 'c6c0b0', frame: 'e8e6de' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, dir: -49, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[21.7,-10.7],[20.8,-13.1],[13,-19.4],[21.1,-14.2],[27.4,-12],[31,-7.1]] },
      h: 6.5,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.2, h: 0.58, lights: [3,4], surround: 'hood', trim: 'c6c0b0', frame: 'e8e6de' },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.6, h: 0.6 } }
    },
    {
      of: { ring: [[-1.4,-6.1],[10.7,-19.6],[12,-19.4],[2.9,-8.4],[2,-3.1]] },
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.2, h: 0.58, lights: [3,4], surround: 'hood', trim: 'c6c0b0', frame: 'e8e6de' },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.6, h: 0.6 } }
    },
    {
      of: { circle: [-5.8,-1.2,3.8,18,0] },
      y: 0.02,
      h: 14.5,
      floors: 4,
      face: { style: 'slits', bay: 4.2, w: 0.8, h: 0.42 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.6, h: 0.6 } }
    },
    {
      of: { circle: [21,4.8,4.2,18,0] },
      y: 0.02,
      h: 15.5,
      floors: 4,
      face: { style: 'slits', bay: 4.2, w: 0.8, h: 0.42 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.6, h: 0.6 } }
    },
    {
      of: { circle: [25,-12.6,3.2,18,0] },
      y: 0.02,
      h: 12.5,
      floors: 4,
      face: { style: 'slits', bay: 4.2, w: 0.8, h: 0.42 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.6, h: 0.6 } }
    },
    {
      of: { circle: [11.8,-21.8,2.4,18,0] },
      y: 0.02,
      h: 11,
      floors: 4,
      face: { style: 'slits', bay: 4.2, w: 0.8, h: 0.42 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.6, h: 0.6 } }
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[2,1.6,17.5,3,0.9,41],[9,7.6,17.5,3,0.9,41],[18.4,-5,17.5,3,0.9,-49],[24.6,-4,16.5,2.2,0.9,-49]],
      pots: 4
    },
    { t: 'door', mass: 0, edge: 6, w: 1.8, h: 3, head: 'pointed', surround: 'arch', steps: 2 }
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
