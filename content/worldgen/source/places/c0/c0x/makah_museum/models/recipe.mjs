// Makah Museum: The Makah Cultural and Research Center at Neah Bay: a long low cedar building under broad dark roofs, with a painted mask mural beside plank doors bearing two whales, carved welcome figures and a welcome arch on the lawn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'makah_museum',
  title: 'Makah Museum',
  anchor: [-124.59862477,48.36832021],
  heading: -45,
  description: 'The Makah Cultural and Research Center at Neah Bay: a long low cedar building under broad dark roofs, with a painted mask mural beside plank doors bearing two whales, carved welcome figures and a welcome arch on the lawn.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-28.23,0.25],[-31.46,3.75],[-34.83,4.04],[-34.27,16.94],[-29.63,21.01],[-1.44,21.99],[3.75,17.08],[33.62,14.7],[34.05,-20.23],[0.52,-19.25],[-1.86,-21.63],[-12.52,-21.63],[-12.95,-16.72],[-17.43,-12.79],[-20.94,-15.74],[-28.65,-8.87]]
    }
  ],
  parts: []
};

const design = {
  front: 14,
  ground: false,
  tone: { wall: '82705f', wall2: 'a9a69e', roof: '54463c', trim: '6a4c38', base: '8a867e', glass: '2c3236', door: 'a87c52' },
  mat: { wall: 'wood_vertical', wall2: 'concrete_plain', roof: 'shingle_cedar', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'modern', bay: 6, w: 1.1, h: 0.5, sillAt: 0.3 },
      faces: { "12": 'blank', "13": 'blank', "14": 'blank', "15": 'blank' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'eaves',
      corniceColor: '4a382c',
      roof: { type: 'hip', pitch: 17, over: 1.4, top: 2.8 }
    }
  ],
  parts: [
    {
      t: 'box',
      at: [-23.152800000000003,0.3,-13.812000000000001],
      size: [5,3.5,0.16],
      color: 'c2bfb6',
      deg: 138.7,
      near: 0
    },
    { t: 'box', at: [-23.2254,2.85,-13.8945], size: [4.4,0.22,0.04], color: '22201e', deg: 138.7, near: 1 },
    { t: 'box', at: [-23.2254,0.85,-13.8945], size: [4.4,0.18,0.04], color: '22201e', deg: 138.7, near: 1 },
    { t: 'box', at: [-22.332,2.2,-14.694], size: [1.5,0.4,0.04], color: '22201e', deg: 138.7, near: 1 },
    { t: 'box', at: [-22.3518,2.28,-14.7165], size: [0.35,0.24,0.03], color: 'c2bfb6', deg: 138.7, near: 1 },
    { t: 'box', at: [-24.132,2.2,-13.110000000000001], size: [1.5,0.4,0.04], color: '22201e', deg: 138.7, near: 1 },
    { t: 'box', at: [-24.1518,2.28,-13.1325], size: [0.35,0.24,0.03], color: 'c2bfb6', deg: 138.7, near: 1 },
    {
      t: 'box',
      at: [-23.232000000000003,1.45,-13.902000000000001],
      size: [1.9,0.18,0.04],
      color: '22201e',
      deg: 138.7,
      near: 1
    },
    {
      t: 'box',
      at: [-23.232000000000003,1.75,-13.902000000000001],
      size: [0.4,0.6,0.04],
      color: '22201e',
      deg: 138.7,
      near: 1
    },
    { t: 'box', at: [-21.582,1.1,-15.354000000000001], size: [0.18,1.7,0.04], color: '22201e', deg: 138.7, near: 1 },
    { t: 'box', at: [-24.882,1.1,-12.450000000000001], size: [0.18,1.7,0.04], color: '22201e', deg: 138.7, near: 1 },
    { t: 'box', at: [-26.991,0.1,-10.461], size: [3,3.3,0.2], color: 'a87c52', deg: 138.7, near: 0 },
    { t: 'box', at: [-27.0702,0.1,-10.551], size: [0.1,3.3,0.04], color: '5a3e2a', deg: 138.7, near: 1 },
    { t: 'box', at: [-26.514300000000002,2.2,-11.0535], size: [1.1,0.4,0.04], color: '1e1c1a', deg: 138.7, near: 1 },
    { t: 'box', at: [-26.8518,2,-10.756499999999999], size: [0.25,0.7,0.04], color: '1e1c1a', deg: 138.7, near: 1 },
    { t: 'box', at: [-26.3643,2.5,-11.185500000000001], size: [0.25,0.35,0.04], color: '1e1c1a', deg: 138.7, near: 1 },
    { t: 'box', at: [-27.639300000000002,1.2,-10.0635], size: [1.1,0.4,0.04], color: '1e1c1a', deg: 138.7, near: 1 },
    { t: 'box', at: [-27.9768,1,-9.7665], size: [0.25,0.7,0.04], color: '1e1c1a', deg: 138.7, near: 1 },
    { t: 'box', at: [-27.4893,1.5,-10.1955], size: [0.25,0.35,0.04], color: '1e1c1a', deg: 138.7, near: 1 },
    { t: 'box', at: [-26.1705,0,-12.780000000000001], size: [0.45,4.7,0.45], color: '8a5638', deg: 138.7, near: 0 },
    { t: 'box', at: [-29.358,0,-9.975], size: [0.45,4.7,0.45], color: '8a5638', deg: 138.7, near: 0 },
    { t: 'turned', at: [-26.19,-23.01], n: 10, color: '9a3d32', layers: [[0,0.75],[0.6,0.75],[0.6,0.05]], near: 1 },
    { t: 'box', at: [-26.19,0.6,-23.23], size: [0.3,1.3,0.3], color: '6c6660', deg: 0, near: 1 },
    { t: 'box', at: [-26.19,0.6,-22.790000000000003], size: [0.3,1.3,0.3], color: '6c6660', deg: 0, near: 1 },
    { t: 'box', at: [-26.19,1.75,-23.01], size: [0.55,0.55,0.9], color: '2a2624', deg: 0, near: 1 },
    { t: 'box', at: [-26.19,2.3,-23.01], size: [0.55,1.05,0.95], color: 'd8d4cc', deg: 0, near: 1 },
    { t: 'box', at: [-26.19,2.2,-23.630000000000003], size: [0.26,1.1,0.26], color: '7a6a5c', deg: 0, near: 1 },
    { t: 'box', at: [-26.19,2.2,-22.39], size: [0.26,1.1,0.26], color: '7a6a5c', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-26.19,-23.01],
      n: 8,
      color: '8a7462',
      layers: [[3.35,0.2],[3.55,0.34],[3.95,0.32],[4,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [-26.19,-23.01],
      n: 8,
      color: 'e8e4da',
      layers: [[3.9,0.45],[4.25,0.24],[4.5,0.2],[4.65,0.05]],
      near: 1
    },
    { t: 'turned', at: [-32.19,-17.73], n: 10, color: '2a2624', layers: [[0,0.75],[0.6,0.75],[0.6,0.05]], near: 1 },
    { t: 'box', at: [-32.19,0.6,-17.95], size: [0.3,1.3,0.3], color: '6c6660', deg: 0, near: 1 },
    { t: 'box', at: [-32.19,0.6,-17.51], size: [0.3,1.3,0.3], color: '6c6660', deg: 0, near: 1 },
    { t: 'box', at: [-32.19,1.75,-17.73], size: [0.55,0.55,0.9], color: '2a2624', deg: 0, near: 1 },
    { t: 'box', at: [-32.19,2.3,-17.73], size: [0.55,1.05,0.95], color: '9a9a98', deg: 0, near: 1 },
    { t: 'box', at: [-32.19,2.2,-18.35], size: [0.26,1.1,0.26], color: '7a6a5c', deg: 0, near: 1 },
    { t: 'box', at: [-32.19,2.2,-17.11], size: [0.26,1.1,0.26], color: '7a6a5c', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-32.19,-17.73],
      n: 8,
      color: '8a7462',
      layers: [[3.35,0.2],[3.55,0.34],[3.95,0.32],[4,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [-32.19,-17.73],
      n: 8,
      color: 'e8e4da',
      layers: [[3.9,0.45],[4.25,0.24],[4.5,0.2],[4.65,0.05]],
      near: 1
    },
    { t: 'box', at: [-32.97,0,-27.69], size: [0.75,5.6,0.75], color: '2e2824', deg: 138.7, near: 1 },
    { t: 'box', at: [-32.97,0.3,-27.69], size: [0.8,0.7,0.8], color: 'd8d2c4', deg: 138.7, near: 1 },
    { t: 'box', at: [-32.97,1.3,-27.69], size: [0.8,0.9,0.8], color: '9a3d32', deg: 138.7, near: 1 },
    { t: 'box', at: [-32.97,2.5,-27.69], size: [0.8,0.8,0.8], color: '3f6a4a', deg: 138.7, near: 1 },
    { t: 'box', at: [-32.97,3.6,-27.69], size: [0.8,0.5,0.8], color: '9a3d32', deg: 138.7, near: 1 },
    { t: 'box', at: [-32.97,4.4,-27.69], size: [0.8,0.4,0.8], color: 'd8d2c4', deg: 138.7, near: 1 },
    { t: 'box', at: [-38.97,0,-22.41], size: [0.75,5.6,0.75], color: '2e2824', deg: 138.7, near: 1 },
    { t: 'box', at: [-38.97,0.3,-22.41], size: [0.8,0.7,0.8], color: 'd8d2c4', deg: 138.7, near: 1 },
    { t: 'box', at: [-38.97,1.3,-22.41], size: [0.8,0.9,0.8], color: '9a3d32', deg: 138.7, near: 1 },
    { t: 'box', at: [-38.97,2.5,-22.41], size: [0.8,0.8,0.8], color: '3f6a4a', deg: 138.7, near: 1 },
    { t: 'box', at: [-38.97,3.6,-22.41], size: [0.8,0.5,0.8], color: '9a3d32', deg: 138.7, near: 1 },
    { t: 'box', at: [-38.97,4.4,-22.41], size: [0.8,0.4,0.8], color: 'd8d2c4', deg: 138.7, near: 1 },
    { t: 'box', at: [-35.97,3.9,-25.05], size: [8.6,1.5,0.3], color: '5e544a', deg: 138.7, near: 0 },
    { t: 'box', at: [-36.0822,4.75,-25.177500000000002], size: [6.4,0.22,0.03], color: 'd8d2c4', deg: 138.7, near: 1 },
    { t: 'box', at: [-36.0822,4.25,-25.177500000000002], size: [4.6,0.2,0.03], color: 'd8d2c4', deg: 138.7, near: 1 }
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
