// Banff Hot Springs: The bathhouse of the Banff Upper Hot Springs on the slope of Sulphur Mountain, a long building of local stone and pale render under a shingled roof with gables, which opens on the terrace of the outdoor pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'banff_hot_springs_discovery',
  title: 'Banff Hot Springs',
  anchor: [-115.5608994,51.1507875],
  heading: 0.483815,
  description: 'The bathhouse of the Banff Upper Hot Springs on the slope of Sulphur Mountain, a long building of local stone and pale render under a shingled roof with gables, which opens on the terrace of the outdoor pool.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[6.89,13.88],[6.86,-13.86],[-6.88,-13.88],[-6.85,13.84]]}],
  parts: [],
  ground: {
    x: -11.8,
    z: -18.8,
    step: 6,
    nx: 9,
    h: [2.5,1.2,-0.3,-2.1,-3.9,-5.8,-7.5,-8.9,-10.2,2.6,1.1,-0.3,-2,-3.8,-5.6,-7.1,-8.5,-10,2.5,1.1,-0.2,-1.8,-3.6,-5.4,-6.7,-8,-9.8,2.8,1.3,0,-1.6,-3.4,-4.9,-6.3,-7.8,-9.6,2.9,1.3,-0.1,-1.6,-3.2,-4.5,-5.9,-7.6,-9.4,2.9,1.4,0,-1.4,-2.9,-4.4,-5.7,-7.4,-9.2,3.2,1.8,0.4,-1.1,-2.8,-4.4,-5.7,-7.2,-9,3.6,2.2,0.9,-0.8,-2.6,-4.2,-5.5,-7,-8.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd9cdb3', trim: '6a4a34', roof: '6b5c4c', base: '8a8478', glass: '39444c', door: '5a3e2c' },
  mat: { wall: 'stucco', trim: 'wood_plain', roof: 'shingle_cedar', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      y: -2.4,
      h: 5.4,
      floors: [5.4],
      slot: 'base',
      color: '9a9386',
      face: { style: 'arched', bay: 3.4, w: 1.8, h: 0.62, sillAt: 0.14, lights: [3,4], surround: 'arch' },
      faces: { "1": 'blank', "2": 'blank' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.02,
      y: 3,
      h: 3.1,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.4, h: 0.48, lights: [3,2], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 0.9 }
    }
  ],
  parts: [
    { t: 'gable', mass: 1, edge: 0, x: 5.25, w: 4.6, h: 0.6, rise: 2.9, out: 0.35, window: true },
    { t: 'gable', mass: 1, edge: 0, x: 13.85, w: 4.6, h: 0.6, rise: 2.9, out: 0.35, window: true },
    { t: 'gable', mass: 1, edge: 0, x: 22.45, w: 4.6, h: 0.6, rise: 2.9, out: 0.35, window: true },
    { t: 'gable', mass: 1, edge: 2, w: 5.4, h: 0.6, rise: 3.2, out: 0.35, window: true },
    { t: 'door', mass: 0, edge: 2, y: 2.5, w: 2, h: 2.5, hood: 'pediment' },
    { t: 'chimneys', at: [[0,-6,12.4,1.3,1],[0,7,12.4,1.3,1]], color: '8a8478', pots: 0 },
    {
      t: 'wall',
      path: [[23.32,-14.3],[28.35,-8.83],[30.44,-0.96],[31.63,6.44],[30.61,12.68],[25.38,17.28],[18.88,17.82],[13.34,15.47]],
      h: 1.05,
      thick: 0.45,
      slot: 'base',
      color: '8a8478'
    },
    { t: 'wall', path: [[23.32,-14.3],[14.19,-7.23]], h: 1.05, thick: 0.45, slot: 'base', color: '8a8478' }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
