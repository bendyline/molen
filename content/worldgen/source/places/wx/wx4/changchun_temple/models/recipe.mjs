// Changchun Temple: A hall of Changchun Temple in Beijing: a stone terrace with a central stair and wooden ramp, red columns and lattice doors, a blue-green painted lintel, grey brick ends, a tall grey tiled gable roof with ridge ornaments, and two white carved tablets in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'changchun_temple',
  title: 'Changchun Temple',
  anchor: [116.35805556,39.89152813],
  heading: -75.96375653,
  description: 'A hall of Changchun Temple in Beijing: a stone terrace with a central stair and wooden ramp, red columns and lattice doors, a blue-green painted lintel, grey brick ends, a tall grey tiled gable roof with ridge ornaments, and two white carved tablets in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8c8a82', trim: 'b8b2a4', roof: '6a6b6a', base: 'a7a398', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0.1,0.1,14.2,16,90] },
      h: 1,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: 'a7a398' }
    },
    {
      of: { rect: [1,0.1,13.6,12.4,90] },
      y: 1,
      h: 4.5,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 2.6, w: 2.2, h: 0.78, sillAt: 0.03, frame: 'a3241f', trim: 'a3241f', glass: '331c1a' }
      },
      cornice: 'none',
      roof: { type: 'gable', rise: 4.4, over: 1.1, dir: 90, verge: 'coped', gableColor: '8c8a82' }
    }
  ],
  parts: [
    { t: 'box', at: [-5.5,1,-6.1], size: [0.36,3.9,0.36], color: 'a3241f', deg: 90 },
    { t: 'box', at: [-5.5,1,-3.62], size: [0.36,3.9,0.36], color: 'a3241f', deg: 90 },
    { t: 'box', at: [-5.5,1,-1.14], size: [0.36,3.9,0.36], color: 'a3241f', deg: 90 },
    { t: 'box', at: [-5.5,1,1.34], size: [0.36,3.9,0.36], color: 'a3241f', deg: 90 },
    { t: 'box', at: [-5.5,1,3.82], size: [0.36,3.9,0.36], color: 'a3241f', deg: 90 },
    { t: 'box', at: [-5.5,1,6.3], size: [0.36,3.9,0.36], color: 'a3241f', deg: 90 },
    { t: 'box', at: [-5.32,4.88,0.1], size: [13.6,0.62,0.22], color: '2c5a70', deg: 90 },
    { t: 'box', at: [-5.34,4.7,0.1], size: [13.6,0.18,0.24], color: '6f9a86', deg: 90 },
    { t: 'box', at: [-5.54,5,-6.4], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,-5.471], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,-4.543], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,-3.614], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,-2.686], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,-1.757], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,-0.829], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,0.1], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,1.029], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,1.957], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,2.886], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,3.814], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,4.743], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,5.671], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.54,5,6.6], size: [0.34,0.42,0.3], color: '6f9a86', deg: 90, near: 2 },
    { t: 'box', at: [-5.26,1,0.1], size: [2.2,3,0.1], color: '1a1312', deg: 90 },
    { t: 'box', at: [-5.2,1,-6.45], size: [0.55,4.5,0.35], color: '8c8a82', deg: 90 },
    { t: 'box', at: [-5.2,1,6.65], size: [0.55,4.5,0.35], color: '8c8a82', deg: 90 },
    { t: 'box', at: [1,9.95,0.1], size: [13.4,0.5225,0.45], color: '525455', deg: 90 },
    { t: 'box', at: [1,10,-6.6], size: [0.5225,0.9974999999999999,0.55], color: '525455', deg: 90, near: 1 },
    { t: 'box', at: [1,10.955,-6.277], size: [0.323,0.4275,0.4], color: '525455', deg: 90, near: 1 },
    { t: 'box', at: [1,10,6.8], size: [0.5225,0.9974999999999999,0.55], color: '525455', deg: 90, near: 1 },
    { t: 'box', at: [1,10.955,6.477], size: [0.323,0.4275,0.4], color: '525455', deg: 90, near: 1 },
    { t: 'steps', mass: 0, edge: 0, w: 4.4, h: 1, n: 6, out: 0.34, color: 'a7a398' },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8a5e3c',
      faces: [[[-7.85,1.22,-0.7],[-7.85,1.22,0.9],[-10.1,0.12,0.9],[-10.1,0.12,-0.7]]],
      near: 2
    },
    { t: 'box', at: [-9.9,0,-4.5], size: [1.3,0.7,1], color: 'b6b2a8', deg: 90, near: 1 },
    { t: 'box', at: [-9.9,0.7,-4.5], size: [0.95,2.9,0.4], color: 'dedbd2', deg: 90, near: 1 },
    { t: 'box', at: [-9.9,3.6,-4.5], size: [1.15,0.75,0.5], color: 'd2cfc6', deg: 90, near: 1 },
    { t: 'box', at: [-9.9,0,4.7], size: [1.3,0.7,1], color: 'b6b2a8', deg: 90, near: 1 },
    { t: 'box', at: [-9.9,0.7,4.7], size: [0.95,2.9,0.4], color: 'dedbd2', deg: 90, near: 1 },
    { t: 'box', at: [-9.9,3.6,4.7], size: [1.15,0.75,0.5], color: 'd2cfc6', deg: 90, near: 1 }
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
