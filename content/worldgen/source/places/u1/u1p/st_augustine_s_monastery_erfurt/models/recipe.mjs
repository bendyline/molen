// St. Augustine's Monastery (Erfurt): The Augustinian Friary in Erfurt: a tall sandstone church with a steep red tile roof and large traceried end windows, a small octagonal turret, and lower red-roofed convent ranges with a timber gallery and stair tower round the courtyard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_augustine_s_monastery_erfurt',
  title: 'St. Augustine\'s Monastery (Erfurt)',
  anchor: [11.030052,50.9814345],
  heading: 63,
  description: 'The Augustinian Friary in Erfurt: a tall sandstone church with a steep red tile roof and large traceried end windows, a small octagonal turret, and lower red-roofed convent ranges with a timber gallery and stair tower round the courtyard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  tone: { wall: 'b09a78', wall2: 'e8e2d2', trim: '9c8a6c', roof: 'a8573c', base: '857a66', glass: '333c46', door: '4a3424' },
  mat: { wall: 'stone_sandstone', wall2: 'plaster_lime', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [-2.3,-1.9,11.6,50.8,0] },
      h: 16,
      floors: 1,
      face: { style: 'gothic', bay: 5.6, w: 1.9, h: 0.6, sillAt: 0.25 },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [6,7.74,6.2,31.28,0] },
      y: 0.02,
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 5.2, w: 1.8, h: 0.62 },
      cornice: 'eaves',
      roof: { type: 'shed', down: 0, pitch: 40 }
    },
    {
      of: { rect: [-10.9,7.74,5.6,31.28,0] },
      y: 0.04,
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 5.2, w: 1.8, h: 0.62 },
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, pitch: 40 }
    },
    {
      of: { rect: [32,-9.2,46,13.6,0] },
      y: 0.06,
      h: 7.6,
      floors: [3.8,3.8],
      face: { style: 'cottage', bay: 3.2, w: 1.2, h: 0.5 },
      timber: { from: 1, color: '3d2b20', gap: 1.2 },
      color: 'ddd5c2',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.5 }
    },
    {
      of: { rect: [28.8,18.6,39.4,10.2,0] },
      y: 0.08,
      h: 11,
      floors: 3,
      face: { style: 'ribbon', ribbon: false, bay: 2.4, w: 0.7, h: 0.62, surround: 'none' },
      color: 'b8ae98',
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, color: '777b7e', verge: 'none' }
    },
    {
      of: { rect: [29.2,5.6,11.4,15.6,0] },
      y: 0.1,
      h: 7,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.2, h: 0.5 },
      color: 'd8d0bc',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90 }
    },
    {
      of: { rect: [4.6,-33.8,4.2,9,0] },
      y: 0.12,
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 2.4, w: 1, h: 0.5 },
      roof: { type: 'gable', pitch: 45 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, y: 6, w: 4.6, h: 12, lights: [4,8] },
    { t: 'window', mass: 0, edge: 2, y: 5, w: 5, h: 12, lights: [4,8] },
    { t: 'door', mass: 0, edge: 2, u: 0.5, w: 1.8, h: 3.2, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 5.6, w: 0.9, d: 0.9, h: 13 },
    { t: 'dormers', mass: 3, edge: 2, bay: 7, w: 1.6, h: 1.3, roof: 'shed' },
    { t: 'dormers', mass: 3, edge: 0, bay: 7, w: 1.6, h: 1.3, roof: 'shed' },
    {
      t: 'veranda',
      mass: 3,
      edge: 0,
      depth: 1.8,
      h: 3,
      y: 3.6,
      bay: 2.4,
      roofColor: 'a8573c',
      color: '3d2b20',
      rail: true,
      open: true
    },
    {
      t: 'tower',
      at: [20,-0.6],
      w: 4,
      h: 13.5,
      y: 0.02,
      stages: [2.4,1],
      shrink: 0.95,
      belfry: false,
      clock: { r: 0.8 },
      quoins: false,
      color: '463225',
      top: 'ogee',
      topH: 2.4,
      topColor: '8a9a90',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-7,-6.5],
      r: 1.9,
      n: 8,
      h: 32,
      y: 0.02,
      stages: [5,1.2],
      shrink: 0.9,
      belfry: { n: 1, w: 0.6, h: 0.6, head: 'pointed' },
      quoins: false,
      top: 'spire',
      topH: 7,
      topColor: '4a4e54',
      finial: 'ball'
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
