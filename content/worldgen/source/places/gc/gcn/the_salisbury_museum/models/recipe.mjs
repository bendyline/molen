// The Salisbury Museum: The Salisbury Museum in the King's House opposite the cathedral: a medieval range of flint and stone with small gables, mullioned windows and a gabled porch, a taller stair hall of red brick with great windows beside it, and a long brick wing on the left side of the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_salisbury_museum',
  title: 'The Salisbury Museum',
  anchor: [-1.80012571,51.06450661],
  heading: -90,
  description: 'The Salisbury Museum in the King\'s House opposite the cathedral: a medieval range of flint and stone with small gables, mullioned windows and a gabled porch, a taller stair hall of red brick with great windows beside it, and a long brick wing on the left side of the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 38,
  bury: 1,
  tone: { wall: 'aaa28e', wall2: '94604a', trim: 'd6cdb4', roof: '7a5142', base: '98907d', glass: '474f52', door: '4a3a2c' },
  mat: { wall: 'stone_drywall', wall2: 'brick', trim: 'stone_limestone', roof: 'tile_flat', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [4.1945519002548455,3.5222965135459665,20.8,13.4,12.2] },
      h: 7,
      floors: 2,
      face: { style: 'tudor', bay: 5, w: 1.6, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd6cdb4', glass: '474f52' },
      cornice: 'none',
      roof: { type: 'gable', dir: 12.2, pitch: 34, over: 0.2, verge: 'none' },
      faces: { "0": 'blank' }
    },
    {
      of: { rect: [9.810748372272323,6.885083629570177,7.4,10.2,12.2] },
      h: 9.2,
      floors: [4.2,5],
      face: { style: 'tudor', bay: 5, w: 1.6, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd6cdb4', glass: '474f52' },
      cornice: 'none',
      roof: { type: 'gable', dir: 102.2, pitch: 47, over: 0.1, verge: 'coped' },
      slot: 'wall2',
      faces: { "0": 'blank' }
    },
    {
      of: { rect: [-9.230328064868786,7.883786846221506,4.1,5.8,12.2] },
      h: 5,
      floors: 2,
      face: { style: 'tudor', bay: 5, w: 1.6, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd6cdb4', glass: '474f52' },
      cornice: 'none',
      roof: { type: 'gable', dir: 102.2, pitch: 50, over: 0.1, verge: 'coped' },
      faces: { "0": 'blank' }
    },
    {
      of: { rect: [15.371499182696207,13.816753733114496,5.7,28,12.2] },
      h: 6.1,
      floors: 2,
      face: { style: 'tudor', bay: 5, w: 1.6, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd6cdb4', glass: '474f52' },
      cornice: 'none',
      roof: { type: 'gable', dir: 102.2, pitch: 46, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-17.931897533678878,15.005773140751428,10.6,25.4,12.2] },
      h: 5.9,
      floors: 2,
      face: { bay: 3.6, w: 1.2, h: 0.5, lights: [3,3], surround: 'none', frame: 'eeeade' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 45, over: 0.3 },
      slot: 'wall2',
      color: '85503f'
    },
    {
      of: { rect: [21.53973910370547,9.420981187034842,7,23,12.2] },
      h: 6,
      floors: 2,
      face: { style: 'tudor', bay: 5, w: 1.6, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd6cdb4', glass: '474f52' },
      cornice: 'none',
      roof: { type: 'gable', dir: 102.2, pitch: 46, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [28.7354258443713,-14.39628339834956,9.6,26,12.2] },
      h: 6,
      floors: 2,
      face: { style: 'tudor', bay: 5, w: 1.6, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd6cdb4', glass: '474f52' },
      cornice: 'none',
      roof: { type: 'gable', dir: 102.2, pitch: 46, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-27.648197648002096,-18.606628024419777,17.6,17.2,12.2] },
      h: 5.8,
      floors: 2,
      face: { style: 'tudor', bay: 5, w: 1.6, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd6cdb4', glass: '474f52' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 32, over: 0.3 },
      slot: 'wall2'
    },
    {
      of: { rect: [-16.415742766879266,-4.310056500325623,10.4,17,12.2] },
      h: 6.3,
      floors: 2,
      face: { style: 'tudor', bay: 5, w: 1.6, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd6cdb4', glass: '474f52' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 40, over: 0.3 }
    },
    {
      of: { rect: [-29.621377126748424,-1.4358224887247664,6,17,12.2] },
      h: 4.6,
      floors: 2,
      face: { style: 'tudor', bay: 5, w: 1.6, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd6cdb4', glass: '474f52' },
      cornice: 'none',
      roof: { type: 'gable', dir: 102.2, pitch: 46, over: 0.25, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'gable',
      mass: 0,
      edge: 0,
      x: 3.2,
      w: 5.2,
      h: 0.1,
      rise: 2.9,
      out: 0.12,
      window: { w: 1.1, h: 0.95, y: 0.75, head: 'flat', lights: [3,1] }
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.2,
      y: 0.9,
      w: 2.4,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [5,2],
      trim: 'd6cdb4'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.2,
      y: 4.2,
      w: 2.1,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      trim: 'd6cdb4'
    },
    {
      t: 'gable',
      mass: 0,
      edge: 0,
      x: 8.799999999999999,
      w: 5.2,
      h: 0.1,
      rise: 2.9,
      out: 0.12,
      window: { w: 1.1, h: 0.95, y: 0.75, head: 'flat', lights: [3,1] }
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8.799999999999999,
      y: 0.9,
      w: 2.4,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [5,2],
      trim: 'd6cdb4'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8.799999999999999,
      y: 4.2,
      w: 2.1,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      trim: 'd6cdb4'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 0.9,
      w: 5,
      h: 2.5,
      head: 'flat',
      surround: 'flat',
      lights: [7,2],
      trim: 'd6cdb4',
      glass: '8b8f86'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 4.9,
      w: 5,
      h: 3.7,
      head: 'flat',
      surround: 'flat',
      lights: [6,2],
      trim: 'd6cdb4'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 10.3,
      w: 1.6,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [3,1],
      trim: 'd6cdb4'
    },
    { t: 'relief', near: 1, mass: 1, edge: 0, y: 4.1, w: 7.4, h: 0.25, d: 0.1, color: 'd6cdb4' },
    { t: 'relief', near: 1, mass: 1, edge: 0, y: 9, w: 7.4, h: 0.22, d: 0.1, color: 'd6cdb4' },
    { t: 'relief', near: 1, mass: 1, edge: 0, x: 0.35, y: 0, w: 0.55, h: 9, d: 0.08, color: 'd6cdb4' },
    { t: 'relief', near: 1, mass: 1, edge: 0, x: 7.05, y: 0, w: 0.55, h: 9, d: 0.08, color: 'd6cdb4' },
    { t: 'door', mass: 2, edge: 0, w: 1.7, h: 2.7, head: 'pointed', surround: 'arch', color: '3d3127' },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      y: 3.7,
      w: 0.8,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,1],
      trim: 'd6cdb4'
    },
    {
      t: 'chimneys',
      at: [[4.79,9.28,14,0.8,0.8,12.2],[14.01,7.79,13,0.8,0.8,12.2],[17.58,4.06,11.6,0.8,0.8,12.2],[-18.63,18.23,12.2,0.8,0.8,12.2],[28.02,-11.07,11.4,0.8,0.8,12.2]],
      color: '94604a'
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
