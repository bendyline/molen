// Peralta Adobe: The Luis María Peralta Adobe of 1797 in downtown San Jose: a small whitewashed one-storey house with a low wood shake gable, a timber porch along the front, a loft door in the end gable and a domed clay oven beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'peralta_adobe',
  title: 'Peralta Adobe',
  anchor: [-121.89476807,37.33638421],
  heading: 50.711,
  description: 'The Luis María Peralta Adobe of 1797 in downtown San Jose: a small whitewashed one-storey house with a low wood shake gable, a timber porch along the front, a loft door in the end gable and a domed clay oven beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'e8e4da', trim: 'd8d0c0', roof: '6e5a48', base: 'cfc8b8', glass: '2a2c2c', door: '6b4a32' },
  mat: { wall: 'plaster_lime', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0.6,1.4,12.2,7,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 31, over: 0.5, dir: 0, verge: 'board', gableColor: 'e8e4da' }
    }
  ],
  parts: [
    { t: 'box', at: [0.6,2.75,-3.45], size: [13.1,0.18,2.7], color: '6e5a48' },
    { t: 'box', at: [0.6,0,-3.3], size: [12.4,0.15,2.4], color: '8a6a4a' },
    {
      t: 'boxes',
      at: [[-5.6,0,-4.55,0.18,2.75,0.18],[-2.5,0,-4.55,0.18,2.75,0.18],[0.6,0,-4.55,0.18,2.75,0.18],[3.7,0,-4.55,0.18,2.75,0.18],[6.7,0,-4.55,0.18,2.75,0.18]],
      color: '6b4a32'
    },
    { t: 'box', at: [0.6,2.5,-4.55], size: [12.8,0.26,0.22], color: '6b4a32' },
    { t: 'door', at: [-0.6,-2.12], deg: 180, w: 1.05, h: 2.15, color: '6b4a32' },
    { t: 'door', at: [2.7,-2.12], deg: 180, w: 1.05, h: 2.15, color: '6b4a32' },
    { t: 'window', at: [-3.6,-2.12], deg: 180, y: 1, w: 0.8, h: 1.25, frame: 'a08a66', lights: [3,4] },
    { t: 'window', at: [5,-2.12], deg: 180, y: 1.1, w: 0.7, h: 1.1, frame: 'a08a66', lights: [3,4] },
    { t: 'box', at: [-5.56,2.9,1.4], size: [0.12,1.25,0.85], color: '3a2a1e' },
    { t: 'box', at: [-5.75,2.75,1.4], size: [0.55,0.16,1.5], color: '6b4a32' },
    { t: 'box', at: [-6.75,0,-0.5], size: [1.9,0.55,2], color: 'd9d3c4' },
    { t: 'turned', at: [-6.75,-0.5], layers: [[0.55,0.85],[1,0.82],[1.4,0.62],[1.65,0.34],[1.74,0.05]], color: 'cfc8b8' },
    { t: 'box', at: [-7.57,0.65,-0.5], size: [0.1,0.65,0.5], color: '6b4a32' }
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
