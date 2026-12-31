// Hubert H. Bancroft Ranch House: Low whitewashed adobe ranch house under a brown wood-shingle gable roof that sweeps down over a porch on thin white posts, with a white clapboard wing behind, a brick well ring with a bell post and a white rail fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hubert_h_bancroft_ranch_house',
  title: 'Hubert H. Bancroft Ranch House',
  anchor: [-117.0015769,32.7457161],
  heading: -0.215713,
  description: 'Low whitewashed adobe ranch house under a brown wood-shingle gable roof that sweeps down over a porch on thin white posts, with a white clapboard wing behind, a brick well ring with a bell post and a white rail fence.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e4e1d6', wall2: 'e6e4dc', roof: '6e5342', trim: 'e4e2da', base: 'b5ab9a', glass: '2e363c', door: '6b5a48' },
  mat: { wall: 'plaster_lime', wall2: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { ring: [[2.3,4.05],[10.3,3.9],[10.1,-7.3],[2.3,-7.42]] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 1.2, lights: [2,3], frame: 'e8e6dd', surround: 'flat', trim: 'd8d4c6' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, over: 0.35, dir: 90, verge: 'board', trim: 'e4e2da' }
    },
    {
      of: { ring: [[-9.7,9.3],[2.3,9],[2.3,-7.42],[-9,-7.5]] },
      h: 2.7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.2, w: 0.85, h: 1.1, lights: [2,3], frame: 'e8e6dd', surround: 'flat', trim: 'd8d4c6' },
      base: { h: 0.45, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 23, over: 0.35, dir: 90, verge: 'board', trim: 'e4e2da', gableColor: 'e6e4dc' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: '6e5342',
      faces: [[[10.3,3.2,4.25],[10.3,3.2,-7.65],[13.4,2.5,-7.65],[13.4,2.5,4.25]]]
    },
    {
      t: 'boxes',
      at: [[13,0,-7,0.18,2.5,0.18],[13,0,-4.25,0.18,2.5,0.18],[13,0,-1.5,0.18,2.5,0.18],[13,0,1.25,0.18,2.5,0.18],[13,0,3.7,0.18,2.5,0.18]],
      color: 'eae8e0'
    },
    { t: 'boxes', at: [[13,2.38,-1.65,0.2,0.15,11.1]], color: 'eae8e0' },
    { t: 'door', mass: 0, edge: 1, u: 0.55, w: 1.1, h: 2.2, surround: 'flat' },
    { t: 'chimneys', at: [[6.3,1.8,6.6,0.9,0.7,0]], color: '8f5c48', pots: false },
    { t: 'turned', at: [13.2,6.2], layers: [[0,0.95],[1.15,0.95],[1.15,1.08],[1.35,1.08]], color: '8f5c48' },
    { t: 'boxes', at: [[13.2,1.35,6.2,0.28,2,0.28]], color: 'eae8e0' },
    { t: 'turned', at: [13.2,6.2], layers: [[3.35,0.08],[3.45,0.3],[3.85,0.16],[3.95,0.02]], color: '5a4a38' },
    {
      t: 'boxes',
      at: [[16,0,-9,0.14,0.9,0.14],[16,0,-6,0.14,0.9,0.14],[16,0,-3,0.14,0.9,0.14],[16,0,1,0.14,0.9,0.14],[16,0,4,0.14,0.9,0.14],[16,0,7.5,0.14,0.9,0.14],[16,0,10.5,0.14,0.9,0.14]],
      color: 'eae8e0'
    },
    {
      t: 'boxes',
      at: [[16,0.65,-4,0.08,0.12,10],[16,0.35,-4,0.08,0.1,10],[16,0.65,6.5,0.08,0.12,8],[16,0.35,6.5,0.08,0.1,8]],
      color: 'eae8e0'
    },
    { t: 'door', mass: 1, edge: 0, u: 0.35, y: 0.5, w: 0.95, h: 2.1, surround: 'flat' },
    { t: 'steps', mass: 1, edge: 0, u: 0.35, n: 3, w: 1.6, h: 0.5, out: 1.4, color: 'd8d5cb' }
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
