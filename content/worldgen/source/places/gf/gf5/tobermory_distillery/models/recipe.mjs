// Tobermory Distillery: Low whitewashed visitor building with a gray roof in front of the long dark stone, slate-roofed distillery ranges.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tobermory_distillery',
  title: 'Tobermory Distillery',
  anchor: [-6.07018447,56.62066737],
  heading: 22,
  description: 'Low whitewashed visitor building with a gray roof in front of the long dark stone, slate-roofed distillery ranges.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'e8e8e2',
    trim: 'd9d6cc',
    roof: '474c55',
    base: '55524c',
    glass: '2c343c',
    door: '3a3c40',
    wall2: '6f685c',
    roof2: '8e959c'
  },
  mat: { wall: 'plaster_lime', wall2: 'stone_drywall', roof: 'slate', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[35.9,0],[28.4,-9.3],[19.7,-2.4],[27.2,7]] },
      h: 3.6,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 0.8, h: 0.45 },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.3, slot: 'roof2', color: '8e959c' }
    },
    {
      of: { ring: [[11,21.8],[27.2,7.6],[19.7,-2.4],[4,11.4]] },
      h: 9.2,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.2, w: 0.9, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [-8.05,15.45,38.1,12.899999999999999,0] },
      h: 9,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.4, w: 0.9, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [-22,-1.2999999999999998,8,21.4,0] },
      h: 7,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.4, w: 0.9, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [-7.999999999999999,-15.65,20.799999999999997,7.300000000000001,0] },
      h: 6.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.4, w: 0.9, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.25 },
      y: 0.02
    },
    {
      of: { ring: [[23.5,-14.6],[16.6,-23.9],[12.5,-20.8],[17.8,-10.3]] },
      h: 3.6,
      floors: 1,
      face: { style: 'modern', bay: 3, w: 0.9, h: 0.45 },
      roof: { type: 'hip', pitch: 30 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', at: [29.65,-7.75], deg: -129, w: 1.7, h: 2.7, color: '2c3036' },
    { t: 'sign', at: [33.4,-3.15], deg: -129, y: 1.85, h: 0.55, text: 'TOBERMORY\nEST. 1798', color: '2a2c30', w: 4.4 },
    {
      t: 'sign',
      at: [29.7,-7.75],
      deg: -129,
      y: 2.85,
      h: 0.3,
      text: 'VISITOR CENTRE',
      color: 'e8e8e2',
      board: '2c3036',
      w: 2.6
    },
    { t: 'chimneys', at: [[-25,8,11.6,1.2,0.7,90],[9,16,13.5,1.2,0.7,0]] }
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
