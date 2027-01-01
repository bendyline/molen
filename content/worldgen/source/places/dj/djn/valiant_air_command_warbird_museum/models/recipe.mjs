// Valiant Air Command Warbird Museum: Valiant Air Command Warbird Museum at Titusville: a broad white metal hangar with a low gable and blue trim, a rough stone lower wall, a black glass entrance wall under red and blue lettering and a line of flags.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'valiant_air_command_warbird_museum',
  title: 'Valiant Air Command Warbird Museum',
  anchor: [-80.79412384,28.51878573],
  heading: 88.854,
  description: 'Valiant Air Command Warbird Museum at Titusville: a broad white metal hangar with a low gable and blue trim, a rough stone lower wall, a black glass entrance wall under red and blue lettering and a line of flags.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[36.65,26.55],[36.88,-11.75],[24.55,-12],[24.58,-26.17],[-25.01,-26.64],[-25.03,-12.2],[-37.1,-12.18],[-36.82,26.13]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  tone: { wall: 'e2e3e0', wall2: '9c8468', trim: '3c6a9a', roof: 'c2c6c8', base: '8a7864', glass: '1e2a34', door: '1e2a34' },
  mat: { wall: 'metal_painted', wall2: 'stone_drywall', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 9.6,
      floors: 2,
      face: { style: 'modern', bay: 6, w: 2.2, h: 0.4, rows: { "0": 'blank' } },
      cornice: 'band',
      corniceColor: '3c6a9a',
      roof: { type: 'gable', pitch: 9, dir: 90, maxGable: 80, verge: 'board', over: 0.3 }
    },
    { of: 'plan', grow: 0.18, h: 4.2, floors: 1, slot: 'wall2', face: 'blank', cornice: 'none', roof: { type: 'none' } }
  ],
  parts: [
    { t: 'box', at: [0,0,-26.95], size: [19,7.4,0.4], color: '18222c', deg: 0 },
    { t: 'box', at: [-9.5,0,-27.17], size: [0.14,7.4,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [-7.125,0,-27.17], size: [0.14,7.4,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [-4.75,0,-27.17], size: [0.14,7.4,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [-2.375,0,-27.17], size: [0.14,7.4,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [0,0,-27.17], size: [0.14,7.4,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [2.375,0,-27.17], size: [0.14,7.4,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [4.75,0,-27.17], size: [0.14,7.4,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [7.125,0,-27.17], size: [0.14,7.4,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [9.5,0,-27.17], size: [0.14,7.4,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [0,2.8,-27.19], size: [19,0.14,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [0,5.1,-27.19], size: [19,0.14,0.06], color: '5a666e', deg: 0 },
    { t: 'box', at: [-4.6,0,-27.22], size: [2.4,2.6,0.06], color: 'aab6bc', deg: 0 },
    { t: 'box', at: [4.6,0,-27.22], size: [2.4,2.6,0.06], color: 'aab6bc', deg: 0 },
    { t: 'box', at: [9,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [8,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [7,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [6,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [5,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [4,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [3,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [1,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [0,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [-1,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [-3,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [-4,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [-5,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [-6,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [-7,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [-8,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [-9,8.5,-26.8], size: [0.72,1,0.14], color: '2a3f86', deg: 0 },
    { t: 'box', at: [6.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [5.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [4.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [3.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [2.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [1.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [0.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [-1.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [-2.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [-3.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [-4.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [-5.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'box', at: [-6.5,7.55,-27.02], size: [0.72,0.8,0.14], color: 'b02a30', deg: 0 },
    { t: 'rods', color: 'd8d8d8', lines: [[[-16,0,-31],[-16,8,-31],0.09]] },
    { t: 'box', at: [-15.1,6.7,-31], size: [1.7,1.1,0.06], color: 'b8323a', deg: 0 },
    { t: 'rods', color: 'd8d8d8', lines: [[[-13,0,-31],[-13,10,-31],0.09]] },
    { t: 'box', at: [-12.1,8.7,-31], size: [1.7,1.1,0.06], color: '2a3f86', deg: 0 },
    { t: 'rods', color: 'd8d8d8', lines: [[[13,0,-31],[13,8,-31],0.09]] },
    { t: 'box', at: [13.9,6.7,-31], size: [1.7,1.1,0.06], color: '2a3f86', deg: 0 },
    { t: 'rods', color: 'd8d8d8', lines: [[[16,0,-31],[16,10,-31],0.09]] },
    { t: 'box', at: [16.9,8.7,-31], size: [1.7,1.1,0.06], color: 'b8323a', deg: 0 },
    { t: 'rods', color: 'd8d8d8', lines: [[[12,0,-34],[12,12,-34],0.09]] },
    { t: 'box', at: [12.9,10.7,-34], size: [1.7,1.1,0.06], color: 'c04040', deg: 0 }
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
