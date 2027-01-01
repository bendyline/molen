// The Stone Chapel That Survived Everything: Small squared-stone chapel of 1856 with a low gable roof, two wooden doors under heavy stone lintels and tall lattice windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rockville_stone_chapel',
  title: 'The Stone Chapel That Survived Everything',
  anchor: [-122.1217829,38.247469],
  heading: 104,
  description: 'Small squared-stone chapel of 1856 with a low gable roof, two wooden doors under heavy stone lintels and tall lattice windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a5957c', trim: 'b9a98d', roof: '8a8078', base: '857763', glass: '3a444a', door: '8a5a30', wall2: 'e8e4da' },
  mat: { wall: 'stone_sandstone', roof: 'shingle_asphalt', base: 'stone_sandstone', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.2999999999999998,-2.375,13.6,16.45,180] },
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 3.7, w: 1.05, h: 0.68, sillAt: 0.2, lights: [4,7], frame: 'e8e6de', surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      corniceColor: 'e4e0d4',
      roof: { type: 'gable', pitch: 25, dir: 90, over: 0.45 }
    },
    {
      of: { rect: [-3.7,8.475,3.9000000000000004,5.25,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'modern', bay: 3, w: 0.8, h: 0.5 },
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.25 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', at: [-2.55,-10.62], deg: 180, y: 0.5, w: 1.5, h: 3.15, color: '8a5a30' },
    { t: 'box', at: [-2.55,3.75,-10.78], size: [2.45,0.34,0.34], color: 'a8987c', slot: 'trim' },
    { t: 'box', at: [-3.55,3.35,-10.73], size: [0.32,0.42,0.24], color: 'a8987c', slot: 'trim' },
    { t: 'box', at: [-1.5499999999999998,3.35,-10.73], size: [0.32,0.42,0.24], color: 'a8987c', slot: 'trim' },
    { t: 'box', at: [-2.55,0,-10.95], size: [2.3,0.5,0.32], color: '9d978c', slot: 'base' },
    { t: 'box', at: [-2.55,0,-11.27], size: [2.3,0.33999999999999997,0.32], color: '9d978c', slot: 'base' },
    { t: 'box', at: [-2.55,0,-11.59], size: [2.3,0.18,0.32], color: '9d978c', slot: 'base' },
    {
      t: 'rods',
      lines: [
        [[-3.5999999999999996,0.5,-10.8],[-3.5999999999999996,1.4,-10.8],0.035],
        [[-3.5999999999999996,0,-12],[-3.5999999999999996,0.9,-12],0.035],
        [[-3.5999999999999996,1.4,-10.8],[-3.5999999999999996,0.9,-12],0.035],
        [[-1.4999999999999998,0.5,-10.8],[-1.4999999999999998,1.4,-10.8],0.035],
        [[-1.4999999999999998,0,-12],[-1.4999999999999998,0.9,-12],0.035],
        [[-1.4999999999999998,1.4,-10.8],[-1.4999999999999998,0.9,-12],0.035]
      ],
      color: '2a2a2c'
    },
    { t: 'door', at: [3.15,-10.62], deg: 180, y: 0.5, w: 1.5, h: 3.15, color: '8a5a30' },
    { t: 'box', at: [3.15,3.75,-10.78], size: [2.45,0.34,0.34], color: 'a8987c', slot: 'trim' },
    { t: 'box', at: [2.15,3.35,-10.73], size: [0.32,0.42,0.24], color: 'a8987c', slot: 'trim' },
    { t: 'box', at: [4.15,3.35,-10.73], size: [0.32,0.42,0.24], color: 'a8987c', slot: 'trim' },
    { t: 'box', at: [3.15,0,-10.95], size: [2.3,0.5,0.32], color: '9d978c', slot: 'base' },
    { t: 'box', at: [3.15,0,-11.27], size: [2.3,0.33999999999999997,0.32], color: '9d978c', slot: 'base' },
    { t: 'box', at: [3.15,0,-11.59], size: [2.3,0.18,0.32], color: '9d978c', slot: 'base' },
    {
      t: 'rods',
      lines: [
        [[2.0999999999999996,0.5,-10.8],[2.0999999999999996,1.4,-10.8],0.035],
        [[2.0999999999999996,0,-12],[2.0999999999999996,0.9,-12],0.035],
        [[2.0999999999999996,1.4,-10.8],[2.0999999999999996,0.9,-12],0.035],
        [[4.2,0.5,-10.8],[4.2,1.4,-10.8],0.035],
        [[4.2,0,-12],[4.2,0.9,-12],0.035],
        [[4.2,1.4,-10.8],[4.2,0.9,-12],0.035]
      ],
      color: '2a2a2c'
    },
    { t: 'box', at: [0.3,4.55,-10.68], size: [1.5,0.5,0.12], color: 'b9a98d', slot: 'trim' },
    { t: 'box', at: [0.3,2.4,-10.68], size: [0.22,0.55,0.22], color: '2c2c2e', slot: 'paint' },
    { t: 'box', at: [0.3,1.7,-10.66], size: [0.5,0.35,0.08], color: '6f6a60', slot: 'paint' }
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
