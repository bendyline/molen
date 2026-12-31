// Highland Village Museum/An Clachan Gàidhealach: Two of the village houses: a pale yellow clapboard farmhouse with white trim, and the low round-cornered dry stone black house with a turf roof that stands for Gaelic Scotland.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'highland_village_museum_an_clachan_gaidhealach',
  title: 'Highland Village Museum/An Clachan Gàidhealach',
  anchor: [-60.81770804,45.9488534],
  heading: 23,
  description: 'Two of the village houses: a pale yellow clapboard farmhouse with white trim, and the low round-cornered dry stone black house with a turf roof that stands for Gaelic Scotland.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -9.4,
    z: -8.6,
    step: 6,
    nx: 9,
    h: [1,0.1,-0.7,-1.5,-2.1,-2.7,-3.6,-4.6,-5.5,1.3,0.4,-0.5,-1.6,-2.4,-3,-3.6,-4.6,-5.4,1.5,0.7,-0.3,-1.5,-2.6,-3.2,-3.8,-4.5,-5.2,1.9,1.1,0.2,-1.3,-2.7,-3.4,-4,-4.7,-5.2,2.2,1.2,0.2,-1.1,-2.5,-3.7,-4.2,-4.6,-5.2]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'e6d27c',
    wall2: '8a8780',
    roof: '55585c',
    roof2: '6c7040',
    trim: 'f4f2ea',
    base: '8a857a',
    glass: '2e343a',
    door: 'f4f2ea'
  },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'stone_drywall',
    roof: 'shingle_cedar',
    roof2: 'thatch',
    trim: 'wood_painted_lap'
  },
  masses: [
    {
      of: { rect: [0,0,10.4,7.2,0] },
      h: 4.6,
      floors: [3,2],
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.56, frame: 'f4f2ea', trim: 'f4f2ea', rows: { "1": 'blank' } },
      quoins: 'f4f2ea',
      base: { h: 0.4, out: 0.1 },
      cornice: 'eaves',
      corniceColor: 'f4f2ea',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.3, verge: 'board' }
    },
    {
      of: { ring: [[17,-3],[19,-4.6],[26,-4.6],[28,-3],[28,2],[26,3.6],[19,3.6],[17,2]] },
      y: 0.02,
      h: 2.1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', rise: 2.8, over: 0.05, slot: 'roof2', color: '6c7040' }
    }
  ],
  parts: [
    { t: 'door', edge: 0, w: 1.1, h: 2.3 },
    { t: 'chimneys', at: [[-4,0,8.6,0.6,0.8,0],[4,0,8.6,0.6,0.8,0]] },
    { t: 'box', at: [21,0,3.66], size: [1.1,1.8,0.12], color: '33261c', deg: 0 },
    { t: 'wall', path: [[13,9],[22,8],[33,10]], h: 0.9, thick: 0.8, color: '8a8780', slot: 'wall2' }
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
