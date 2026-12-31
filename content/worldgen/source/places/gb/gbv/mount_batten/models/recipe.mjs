// Mount Batten: Mount Batten Tower on its headland at Plymouth, a round gun tower of the 1650s: about nine meters high, of grey local limestone with granite trim, a slightly sloping foot and wide gun openings in the parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_batten',
  title: 'Mount Batten',
  anchor: [-4.1292608,50.35966],
  heading: 0.462597,
  description: 'Mount Batten Tower on its headland at Plymouth, a round gun tower of the 1650s: about nine meters high, of grey local limestone with granite trim, a slightly sloping foot and wide gun openings in the parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  bury: 5,
  tone: { wall: 'a9a397', trim: 'bcb5a6', roof: '8e8a80', base: '9d978a', glass: '353a3d', door: '4d3a2c' },
  mat: { wall: 'stone_limestone_raw', trim: 'stone_granite', roof: 'gravel', base: 'stone_limestone_raw' },
  masses: [
    {
      of: { circle: [0,0,6.35,28] },
      h: 7.9,
      floors: [4.2,3.7],
      face: 'blank',
      base: false,
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.55 }
    }
  ],
  parts: [
    { t: 'turned', at: [0,0], n: 28, slot: 'base', color: '9d978a', layers: [[-5,7.7],[-1,7.15],[1.9,6.62],[2.05,6.4]] },
    { t: 'window', mass: 0, edge: 2, y: 5.1, w: 0.62, h: 1.05, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 0, edge: 7, y: 5.1, w: 0.62, h: 1.05, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 0, edge: 12, y: 5.1, w: 0.62, h: 1.05, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 0, edge: 17, y: 5.1, w: 0.62, h: 1.05, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 0, edge: 22, y: 5.1, w: 0.62, h: 1.05, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 0, edge: 4, y: 2.5, w: 0.5, h: 0.9, head: 'flat', lights: [1,2], surround: 'flat' },
    { t: 'window', mass: 0, edge: 10, y: 2.5, w: 0.5, h: 0.9, head: 'flat', lights: [1,2], surround: 'flat' },
    { t: 'window', mass: 0, edge: 20, y: 2.5, w: 0.5, h: 0.9, head: 'flat', lights: [1,2], surround: 'flat' },
    { t: 'door', mass: 0, edge: 25, y: 2.1, w: 1.1, h: 2.1, surround: 'flat' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b3ac9d',
      at: [[6.45,-3,0,0.36,5.05,1.3],[6.78,-3,0,0.36,4.86,1.3],[7.11,-3,0,0.36,4.67,1.3],[7.44,-3,0,0.36,4.48,1.3],[7.77,-3,0,0.36,4.29,1.3],[8.1,-3,0,0.36,4.1,1.3],[8.43,-3,0,0.36,3.91,1.3],[8.76,-3,0,0.36,3.72,1.3],[9.09,-3,0,0.36,3.53,1.3],[9.42,-3,0,0.36,3.34,1.3],[9.75,-3,0,0.36,3.15,1.3]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a9a397',
      at: [[5.75,8.3,1.54,2.15,0.95,0.78,105],[4.21,8.3,4.21,2.15,0.95,0.78,135],[1.54,8.3,5.75,2.15,0.95,0.78,165],[-1.54,8.3,5.75,2.15,0.95,0.78,195],[-4.21,8.3,4.21,2.15,0.95,0.78,225],[-5.75,8.3,1.54,2.15,0.95,0.78,255],[-5.75,8.3,-1.54,2.15,0.95,0.78,285],[-4.21,8.3,-4.21,2.15,0.95,0.78,315],[-1.54,8.3,-5.75,2.15,0.95,0.78,345],[1.54,8.3,-5.75,2.15,0.95,0.78,375],[4.21,8.3,-4.21,2.15,0.95,0.78,405],[5.75,8.3,-1.54,2.15,0.95,0.78,435]]
    },
    { t: 'flag', at: [0,8,0], h: 6.5, color: 'c03a34' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
