// Saint Vladimir Cathedral, Chersonesus: Saint Vladimir Cathedral at Chersonesus: a stepped Byzantine-revival cross of cream stone banded with darker courses, gabled arms with groups of round-headed windows, and a gold dome on a tall arcaded drum.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chersonesus_cathedral',
  title: 'Saint Vladimir Cathedral, Chersonesus',
  anchor: [33.49331124,44.61210754],
  heading: 46.84761027,
  description: 'Saint Vladimir Cathedral at Chersonesus: a stepped Byzantine-revival cross of cream stone banded with darker courses, gabled arms with groups of round-headed windows, and a gold dome on a tall arcaded drum.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'e6dcc2', trim: 'f0e8d4', roof: '55575c', base: 'b6a488', glass: '3a3a40', door: '5a3a28', gold: 'd9a93c' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,0.2,14,33,0] },
      h: 19.5,
      floors: [7,6,6.5],
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.1,
        h: 0.45,
        surround: 'arch',
        rows: {
          "1": { style: 'arched', bay: 2.1, w: 1, h: 0.66, surround: 'arch' },
          "2": { style: 'arched', bay: 2.1, w: 1, h: 0.5, surround: 'arch' }
        }
      },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4, color: '55575c', gableColor: 'e6dcc2', maxGable: 24, verge: 'coped' }
    },
    {
      of: { rect: [0,0.2,33.4,14.4,0] },
      h: 19.5,
      floors: [7,6,6.5],
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.1,
        h: 0.45,
        surround: 'arch',
        rows: {
          "1": { style: 'arched', bay: 2.1, w: 1, h: 0.66, surround: 'arch' },
          "2": { style: 'arched', bay: 2.1, w: 1, h: 0.5, surround: 'arch' }
        }
      },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.4, color: '55575c', gableColor: 'e6dcc2', maxGable: 24, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [0,0.2,27,23,0] },
      h: 13.5,
      floors: [7,6.5],
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.1,
        h: 0.45,
        surround: 'arch',
        rows: {
          "1": { style: 'arched', bay: 2.1, w: 1, h: 0.66, surround: 'arch' },
          "2": { style: 'arched', bay: 2.1, w: 1, h: 0.5, surround: 'arch' }
        }
      },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 16, color: '55575c' },
      y: 0.02
    },
    {
      of: { rect: [0,18.7,7.4,4.4,0] },
      h: 10,
      floors: [6,4],
      face: { style: 'arched', bay: 3.2, w: 1.1, h: 0.45, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.4, color: '55575c', gableColor: 'e6dcc2', maxGable: 24, verge: 'coped' },
      y: 0.02
    },
    {
      of: { apse: [0,-16.4,3.8,270,6,1] },
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 3.2, w: 1.1, h: 0.45, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'cone', rise: 2.6, color: '55575c' },
      y: 0.02
    },
    { of: { circle: [0,0,7.6,4,45] }, h: 24.6, floors: 1, face: 'blank', roof: { type: 'flat' }, y: 0.02 }
  ],
  parts: [
    { t: 'bands', mass: 0, edges: 'all', ys: [1.8,3.4,5,8.6,10.2,11.8,15.4,17.2], h: 0.45, d: 0.07, color: 'c2a478' },
    { t: 'bands', mass: 1, edges: 'all', ys: [1.8,3.4,5,8.6,10.2,11.8,15.4,17.2], h: 0.45, d: 0.07, color: 'c2a478' },
    { t: 'bands', mass: 2, edges: 'all', ys: [1.8,3.4,5,8.6,10.2,11.8], h: 0.45, d: 0.07, color: 'c2a478' },
    { t: 'portal', mass: 3, edge: 0, w: 4.6, h: 4.6, d: 0.6, rise: 1.6, doorW: 2.2, doorH: 3.4 },
    {
      t: 'dome',
      at: [0,0],
      y: 24.66,
      r: 6.6,
      n: 16,
      drum: 6.6,
      rise: 6.4,
      wins: 16,
      columns: 16,
      ribs: 16,
      dome: 'd9a93c',
      lantern: 1.6,
      lanternR: 0.9,
      finial: 'cross',
      finialH: 2.2
    },
    { t: 'finial', at: [0,12,19], h: 1.8, kind: 'cross' },
    { t: 'finial', at: [-16.6,23.2,0.2], h: 1.8, kind: 'cross' },
    { t: 'finial', at: [16.6,23.2,0.2], h: 1.8, kind: 'cross' },
    { t: 'finial', at: [0,22.8,-15.8], h: 1.8, kind: 'cross' }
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
