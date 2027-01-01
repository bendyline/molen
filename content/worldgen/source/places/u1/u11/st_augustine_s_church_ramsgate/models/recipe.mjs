// St Augustine's Church, Ramsgate: St Augustine’s Church in Ramsgate, built by Pugin: dark knapped flint banded and dressed with tan stone, steep slate roofs, traceried gable windows, a squat square central tower and a flint wall with an arched porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_augustine_s_church_ramsgate',
  title: 'St Augustine\'s Church, Ramsgate',
  anchor: [1.4098808,51.3284509],
  heading: 66,
  description: 'St Augustine’s Church in Ramsgate, built by Pugin: dark knapped flint banded and dressed with tan stone, steep slate roofs, traceried gable windows, a squat square central tower and a flint wall with an arched porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '55565a', trim: 'c9b48c', roof: '4a4648', base: '6a6258', glass: '2e353c', door: '4a3022', wall2: '6a625a' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [16,17.6,9.6,23,-9] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.7, h: 0.55, sillAt: 0.28 },
      base: { h: 0.8, out: 0.14 },
      quoins: true,
      roof: { type: 'gable', pitch: 49, dir: 81, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [24.2,19.3,6.6,13,-9] },
      h: 4.8,
      floors: 1,
      y: 0.02,
      face: { style: 'gothic', bay: 3.2, w: 1.4, h: 0.6 },
      base: { h: 0.8, out: 0.14 },
      quoins: true,
      roof: { type: 'gable', pitch: 45, dir: 81, verge: 'coped' }
    },
    {
      of: { rect: [21,26,12,7.4,-9] },
      h: 6.4,
      floors: 1,
      y: 0.02,
      face: 'blank',
      faces: { "1": { style: 'gothic', bay: 7, w: 3.4, h: 0.68, sillAt: 0.2, lights: [4,3] } },
      quoins: true,
      roof: { type: 'gable', pitch: 47, dir: -9, verge: 'coped' }
    },
    {
      of: { rect: [15.4,13.6,7.4,7.4,-9] },
      h: 18.5,
      floors: [8,5,5.5],
      y: 0.02,
      face: { style: 'gothic', bay: 2.6, w: 1, h: 0.55, rows: { "0": 'blank' } },
      courses: [1,2],
      quoins: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-4.5,10.4,7,14.4,0] },
      h: 5.6,
      floors: 2,
      y: 0.02,
      face: { style: 'gothic', bay: 3.4, w: 1, h: 0.5 },
      quoins: true,
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [5.2,9.8,12.6,4.4,0] },
      h: 3.6,
      floors: 1,
      y: 0.02,
      face: { style: 'gothic', bay: 3, w: 1.2, h: 0.6 },
      roof: { type: 'gable', pitch: 45 }
    },
    {
      of: { rect: [8.6,24.4,4,4,-17] },
      h: 4,
      floors: 1,
      y: 0.02,
      face: 'blank',
      quoins: true,
      roof: { type: 'gable', pitch: 52, dir: 73, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [1.6], h: 0.18, d: 0.05, color: 'b49e7a' },
    { t: 'bands', mass: 0, ys: [4.2], h: 0.18, d: 0.05, color: 'b49e7a' },
    { t: 'bands', mass: 0, ys: [6.6], h: 0.18, d: 0.05, color: 'b49e7a' },
    { t: 'door', mass: 6, edge: 3, w: 1.9, h: 3.2, head: 'pointed', surround: 'arch' },
    { t: 'finial', at: [15.4,13.6], y: 18.45, h: 1.6, kind: 'cross' },
    { t: 'wall', path: [[-8.4,18.6],[-8.6,31],[14,33.4]], thick: 0.5, h: 2.6 },
    { t: 'chimneys', at: [[-4.5,6,10.5,0.9,0.9]] }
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
