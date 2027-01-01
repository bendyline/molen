// Glenfiddich: Glenfiddich Distillery in Dufftown: a steep slate kiln with a red louvred pagoda at the corner toward the pond, a two-storey rubble range with white windows beside it, a dark metal-clad gable over a blank stone wall, halls with light metal roofs and the double warehouse whose long side over the water is white.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glenfiddich',
  title: 'Glenfiddich',
  anchor: [-3.1273847,57.4542671],
  heading: 0.635864,
  description: 'Glenfiddich Distillery in Dufftown: a steep slate kiln with a red louvred pagoda at the corner toward the pond, a two-storey rubble range with white windows beside it, a dark metal-clad gable over a blank stone wall, halls with light metal roofs and the double warehouse whose long side over the water is white.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[33.33,-26.61],[44.69,-19.02],[57.81,-38.68],[46.66,-46.31]]}],
  parts: [],
  ground: {
    x: -46.6,
    z: -52.8,
    step: 6,
    nx: 20,
    h: [-1.1,-1.2,-1.3,-1.4,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.6,-1.7,-1.8,-2,-2.1,-2.3,-2.5,-1.2,-1.3,-1.3,-1.4,-1.5,-1.5,-1.4,-1.4,-1.4,-1.4,-1.4,-1.4,-1.5,-1.5,-1.7,-1.8,-1.9,-2,-2.2,-2.4,-1.2,-1.3,-1.3,-1.4,-1.4,-1.5,-1.3,-1.3,-1.3,-1.2,-1.3,-1.3,-1.4,-1.4,-1.5,-1.6,-1.7,-1.9,-2,-2.2,-1.3,-1.3,-1.3,-1.3,-1.4,-1.3,-1.2,-1.2,-1.1,-1.1,-1.1,-1.2,-1.2,-1.3,-1.4,-1.5,-1.6,-1.7,-1.8,-2,-1.2,-1.3,-1.3,-1.2,-1.2,-1.1,-1.1,-1,-1,-1,-1,-1,-1,-1.1,-1.2,-1.3,-1.5,-1.6,-1.7,-1.8,-1.1,-1.2,-1.2,-1.1,-1,-0.9,-0.9,-0.9,-0.9,-0.9,-0.8,-0.8,-0.9,-1,-1.1,-1.1,-1.2,-1.4,-1.5,-1.6,-1,-1,-1,-0.9,-0.9,-0.8,-0.8,-0.7,-0.7,-0.7,-0.6,-0.6,-0.7,-0.8,-0.9,-0.9,-1,-1.2,-1.2,-1.4,-0.8,-0.8,-0.8,-0.8,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5,-0.4,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-0.9,-0.9,-1,-0.6,-0.6,-0.6,-0.5,-0.5,-0.4,-0.3,-0.2,-0.2,-0.3,-0.3,-0.2,-0.2,-0.3,-0.4,-0.5,-0.5,-0.5,-0.6,-0.7,-0.4,-0.4,-0.3,-0.3,-0.2,-0.1,0,0,0.1,0.1,0,0,0,0,-0.1,-0.2,-0.2,-0.2,-0.3,-0.3,-0.1,-0.1,0,0,0.1,0.2,0.2,0.3,0.3,0.3,0.4,0.4,0.3,0.3,0.2,0.2,0.1,0.1,0.1,0,0.1,0.2,0.3,0.3,0.4,0.4,0.5,0.5,0.6,0.6,0.6,0.7,0.7,0.6,0.6,0.5,0.5,0.4,0.4,0.4,0.4,0.5,0.6,0.6,0.7,0.7,0.8,0.8,0.9,0.9,0.9,0.9,1,1,0.9,0.8,0.8,0.8,0.7,0.7,0.8,0.8,0.9,1,1,1.1,1.1,1.2,1.2,1.3,1.2,1.3,1.3,1.3,1.3,1.2,1.2,1.2,1.1,1.2,1.2,1.2,1.3,1.3,1.4,1.4,1.5,1.6,1.6,1.7,1.6,1.6,1.6,1.6,1.6,1.6,1.6,1.6,1.6,1.7,1.5,1.6,1.7,1.7,1.8,1.8,1.9,1.9,2,2,2,2,2,2,2,2,2,2,2.1,2.2,1.9,2,2,2.1,2.1,2.2,2.3,2.3,2.3,2.3,2.3,2.4,2.4,2.4,2.4,2.5,2.5,2.5,2.5,2.6,2.3,2.4,2.4,2.5,2.5,2.6,2.6,2.7,2.7,2.7,2.7,2.8,2.8,2.7,2.8,2.8,2.9,2.9,3,3]
  }
};

const design = {
  front: 3,
  tone: { wall: '8f887b', trim: 'a59b89', roof: '4f5358', base: '736c60', glass: '252d34', door: '9a3b22' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      cornice: 'eaves',
      of: { rect: [-37.75,13.825,9.5,39.75,0] },
      h: 6.1,
      floors: 2,
      face: { style: 'mill', bay: 5, w: 1.3, h: 0.44, sillAt: 0.36, frame: '3b3a38', surround: 'none' },
      faces: { "3": 'blank' },
      skip: [1],
      roof: { type: 'hip', pitch: 40, over: 0.15 }
    },
    {
      cornice: 'eaves',
      of: { rect: [-28.25,13.75,9.5,39.7,0] },
      h: 6.1,
      floors: 2,
      face: { style: 'mill', bay: 5, w: 1.3, h: 0.44, sillAt: 0.36, frame: '3b3a38', surround: 'none' },
      skip: [3],
      roof: { type: 'hip', pitch: 40, over: 0.15 }
    },
    {
      cornice: 'eaves',
      of: { rect: [-27.225,-25.925,10.45,9.25,0] },
      h: 7.4,
      floors: 2,
      face: 'blank',
      faces: {
        "2": { style: 'cottage', bay: 3.4, w: 1.05, h: 0.46, frame: 'e9e6dd', surround: 'lintel' },
        "3": { style: 'cottage', bay: 4.6, w: 1.05, h: 0.46, frame: 'e9e6dd', surround: 'lintel' }
      },
      roof: { type: 'flat' }
    },
    {
      cornice: 'eaves',
      of: { rect: [-8.975,-26.05,26.05,8.9,0] },
      h: 5.3,
      floors: 2,
      y: 0.02,
      face: { style: 'cottage', bay: 3.4, w: 1.05, h: 0.46, frame: 'e9e6dd', surround: 'lintel' },
      faces: { "0": 'blank' },
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.25 }
    },
    {
      cornice: 'none',
      of: { rect: [-19.85,-15.725,17.3,11.15,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: false,
      y: 0.03,
      roof: { type: 'flat' }
    },
    {
      cornice: 'none',
      of: { rect: [-19.75,-15.725,17.1,10.85,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      base: false,
      y: 3.9,
      color: '46586e',
      roof: { type: 'gable', pitch: 33, dir: 0, over: 0.25, color: '5b6670', gableColor: '46586e' }
    },
    {
      cornice: 'eaves',
      of: { rect: [7.545,-35.1,6.99,27,0] },
      h: 4.4,
      floors: 1,
      y: 0.04,
      face: { style: 'cottage', bay: 4, w: 1.05, h: 0.4, frame: 'e9e6dd', surround: 'lintel' },
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.25 }
    },
    {
      cornice: 'eaves',
      of: { rect: [18.95,-31.65,10,9.3,0] },
      h: 4.2,
      floors: 1,
      y: 0.05,
      face: { style: 'cottage', bay: 4, w: 1.05, h: 0.36, frame: 'e9e6dd', surround: 'lintel' },
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.25 }
    },
    {
      cornice: 'eaves',
      of: { rect: [-0.075,-12.55,22.15,18.1,0] },
      h: 6.8,
      floors: 1,
      y: 0.06,
      color: 'a8a49a',
      face: { style: 'mill', bay: 5, w: 1.5, h: 0.32, sillAt: 0.42, frame: '4a4d50', surround: 'none' },
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.25, color: 'a9b2b6' }
    },
    {
      cornice: 'eaves',
      of: { rect: [4.55,3.15,20.1,13.3,0] },
      h: 6.2,
      floors: 1,
      y: 0.07,
      color: 'a8a49a',
      face: { style: 'mill', bay: 5, w: 1.5, h: 0.32, sillAt: 0.42, frame: '4a4d50', surround: 'none' },
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.25, color: 'a9b2b6' }
    },
    {
      cornice: 'none',
      of: { rect: [12.8,-13.15,3.6,19.5,0] },
      h: 6,
      floors: 1,
      y: 0.08,
      face: 'blank',
      base: false,
      color: 'a8a49a',
      roof: { type: 'flat' }
    },
    {
      cornice: 'eaves',
      of: { rect: [20.375,-8.55,11.55,37.9,0] },
      h: 5.8,
      floors: 1,
      y: 0.09,
      color: 'a8a49a',
      face: { style: 'mill', bay: 5, w: 1.5, h: 0.32, sillAt: 0.42, frame: '4a4d50', surround: 'none' },
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.25, color: 'a9b2b6' }
    },
    {
      cornice: 'eaves',
      of: { rect: [-0.225,15.15,29.65,10.7,0] },
      h: 5.4,
      floors: 1,
      y: 0.1,
      face: { style: 'mill', bay: 5, w: 1.5, h: 0.32, sillAt: 0.42, frame: '4a4d50', surround: 'none' },
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.25 }
    },
    {
      cornice: 'eaves',
      of: { rect: [-7.3,32.335,19.8,23.67,0] },
      h: 5.2,
      floors: 1,
      y: 0.11,
      face: { style: 'mill', bay: 5, w: 1.5, h: 0.32, sillAt: 0.42, frame: '4a4d50', surround: 'none' },
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.25 }
    },
    {
      cornice: 'eaves',
      of: { rect: [12.475,32.095,19.75,24.19,0] },
      h: 5.2,
      floors: 1,
      y: 0.12,
      face: { style: 'mill', bay: 5, w: 1.5, h: 0.32, sillAt: 0.42, frame: '4a4d50', surround: 'none' },
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.25 }
    },
    {
      cornice: 'eaves',
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 4, w: 1.05, h: 0.36, frame: 'e9e6dd', surround: 'lintel' },
      roof: { type: 'gable', pitch: 34, over: 0.25 }
    },
    {
      of: { rect: [-8.975,-26.05,26.05,8.9,0] },
      y: -2,
      h: 2.015,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '736c60',
      slot: 'wall',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-19.85,-15.725,17.3,11.15,0] },
      y: -2,
      h: 2.025,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '736c60',
      slot: 'wall',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.545,-35.1,6.99,27,0] },
      y: -2,
      h: 2.035,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '736c60',
      slot: 'wall',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [18.95,-31.65,10,9.3,0] },
      y: -2,
      h: 2.045,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '736c60',
      slot: 'wall',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.075,-12.55,22.15,18.1,0] },
      y: -2,
      h: 2.055,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '736c60',
      slot: 'wall',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [4.55,3.15,20.1,13.3,0] },
      y: -2,
      h: 2.065,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '736c60',
      slot: 'wall',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [20.375,-8.55,11.55,37.9,0] },
      y: -2,
      h: 2.085,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '736c60',
      slot: 'wall',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-27.2,-25.9],
      layers: [[7.4,7.212],[9.5,5.507],[11.74,3.647],[14.4,1.909]],
      color: '565a5e',
      n: 4,
      deg: 45,
      slot: 'roof'
    },
    {
      t: 'rods',
      color: 'c9ccca',
      lines: [
        [[-32.3,7.45,-31],[-31.094,9.55,-29.794],0.09],
        [[-31.094,9.55,-29.794],[-29.779,11.79,-28.478],0.09],
        [[-29.779,11.79,-28.478],[-28.55,14.45,-27.25],0.09],
        [[-22.1,7.45,-31],[-23.306,9.55,-29.794],0.09],
        [[-23.306,9.55,-29.794],[-24.621,11.79,-28.478],0.09],
        [[-24.621,11.79,-28.478],[-25.85,14.45,-27.25],0.09],
        [[-22.1,7.45,-20.8],[-23.306,9.55,-22.006],0.09],
        [[-23.306,9.55,-22.006],[-24.621,11.79,-23.322],0.09],
        [[-24.621,11.79,-23.322],[-25.85,14.45,-24.55],0.09],
        [[-32.3,7.45,-20.8],[-31.094,9.55,-22.006],0.09],
        [[-31.094,9.55,-22.006],[-29.779,11.79,-23.322],0.09],
        [[-29.779,11.79,-23.322],[-28.55,14.45,-24.55],0.09]
      ],
      near: 2
    },
    {
      t: 'turned',
      at: [-27.2,-25.9],
      layers: [[14.4,1.7946370106514575],[15.93,1.7946370106514575]],
      color: '8e2f28',
      n: 4,
      deg: 45,
      slot: 'trim'
    },
    {
      t: 'boxes',
      color: 'b04a3e',
      at: [[-27.2,14.706,-25.9,2.7270000000000003,0.09,2.7270000000000003,0],[-27.2,15.063,-25.9,2.7270000000000003,0.09,2.7270000000000003,0],[-27.2,15.42,-25.9,2.7270000000000003,0.09,2.7270000000000003,0],[-27.2,15.726,-25.9,2.7270000000000003,0.09,2.7270000000000003,0]],
      near: 2
    },
    {
      t: 'turned',
      at: [-27.2,-25.9],
      layers: [[15.93,3.0928850609099596],[16.0932,3.0928850609099596],[16.44,1.7564532444673844],[17.052,0.7636753236814714],[17.562,0.12]],
      color: '6d4a45',
      n: 4,
      deg: 45,
      slot: 'roof'
    },
    { t: 'rods', color: '8e2f28', lines: [[[-27.2,17.46,-25.9],[-27.2,18.786,-25.9],0.06]], near: 1 },
    {
      t: 'turned',
      at: [-27.2,-25.9],
      layers: [[17.766,0.06],[17.97,0.22],[18.174,0.06]],
      color: '8e2f28',
      n: 6,
      near: 2
    },
    { t: 'box', at: [-42.56,-1.4,13.9], size: [39.7,7.25,0.12], color: 'e2e0d8', deg: 90, slot: 'wall' },
    {
      t: 'boxes',
      color: '3d4850',
      at: [[-42.62,3.7,-3.6,1.5,1.5,0.06,90],[-42.62,3.7,1.4,1.5,1.5,0.06,90],[-42.62,3.7,6.4,1.5,1.5,0.06,90],[-42.62,3.7,11.4,1.5,1.5,0.06,90],[-42.62,3.7,16.4,1.5,1.5,0.06,90],[-42.62,3.7,21.4,1.5,1.5,0.06,90],[-42.62,3.7,26.4,1.5,1.5,0.06,90],[-42.62,3.7,31.4,1.5,1.5,0.06,90]],
      slot: 'glass',
      near: 1
    },
    {
      t: 'boxes',
      color: '3d4850',
      at: [[-42.62,0.3,1.4,1.2,0.9,0.06,90],[-42.62,0.3,11.4,1.2,0.9,0.06,90],[-42.62,0.3,21.4,1.2,0.9,0.06,90],[-42.62,0.3,31.4,1.2,0.9,0.06,90]],
      slot: 'glass',
      near: 2
    },
    {
      t: 'boxes',
      color: 'c6d0d4',
      at: [[-40.15,8.05,-2.1,0.95,0.12,1.2,90],[-40.15,8.05,1.9,0.95,0.12,1.2,90],[-40.15,8.05,5.9,0.95,0.12,1.2,90],[-40.15,8.05,9.9,0.95,0.12,1.2,90],[-40.15,8.05,13.9,0.95,0.12,1.2,90],[-40.15,8.05,17.9,0.95,0.12,1.2,90],[-40.15,8.05,21.9,0.95,0.12,1.2,90],[-40.15,8.05,25.9,0.95,0.12,1.2,90],[-40.15,8.05,29.9,0.95,0.12,1.2,90]],
      near: 2
    },
    { t: 'box', at: [0.35,-1.1,-30.58], size: [1.15,2.3,0.1], color: '9a3b22', deg: 180, slot: 'door' },
    { t: 'box', at: [0.35,1.2,-30.59], size: [1.6,0.28,0.12], color: 'a59b89', deg: 180, near: 1 },
    { t: 'door', mass: 6, edge: 3, x: 3, w: 2.2, h: 2.5, surround: 'lintel', color: '3a2a22' },
    { t: 'chimneys', at: [[3.5,-26,9.9,0.7,1.2,0],[7.5,-48.1,8.2,1.1,0.7,0]], pots: 1 },
    {
      t: 'boxes',
      color: 'a59b89',
      at: [[-7.05,0,-30.57,0.4,5.2,0.08,180],[-22,0,-30.57,0.35,5.3,0.08,180],[4,0,-30.57,0.35,5.2,0.08,180]],
      near: 2
    },
    { t: 'rods', color: '26221f', lines: [[[-15,0.5,-31.75],[-15,0.5,-32.8],0.46]], near: 1 },
    { t: 'rods', color: '302a26', lines: [[[-15,0.5,-32.05],[-15,0.5,-32.5],0.52]] },
    { t: 'rods', color: 'd9d5ca', lines: [[[-15,0.5,-32.8],[-15,0.5,-32.82],0.3]], near: 2 },
    { t: 'rods', color: '26221f', lines: [[[-16.12,0.5,-31.75],[-16.12,0.5,-32.8],0.46]], near: 1 },
    { t: 'rods', color: '302a26', lines: [[[-16.12,0.5,-32.05],[-16.12,0.5,-32.5],0.52]] },
    { t: 'rods', color: 'd9d5ca', lines: [[[-16.12,0.5,-32.8],[-16.12,0.5,-32.82],0.3]], near: 2 },
    { t: 'rods', color: '26221f', lines: [[[-17.24,0.5,-31.75],[-17.24,0.5,-32.8],0.46]], near: 1 },
    { t: 'rods', color: '302a26', lines: [[[-17.24,0.5,-32.05],[-17.24,0.5,-32.5],0.52]] },
    { t: 'rods', color: 'd9d5ca', lines: [[[-17.24,0.5,-32.8],[-17.24,0.5,-32.82],0.3]], near: 2 },
    { t: 'rods', color: '26221f', lines: [[[-15.56,1.4,-31.75],[-15.56,1.4,-32.8],0.46]], near: 1 },
    { t: 'rods', color: '302a26', lines: [[[-15.56,1.4,-32.05],[-15.56,1.4,-32.5],0.52]] },
    { t: 'rods', color: 'd9d5ca', lines: [[[-15.56,1.4,-32.8],[-15.56,1.4,-32.82],0.3]], near: 2 },
    { t: 'rods', color: '26221f', lines: [[[-16.68,1.4,-31.75],[-16.68,1.4,-32.8],0.46]], near: 1 },
    { t: 'rods', color: '302a26', lines: [[[-16.68,1.4,-32.05],[-16.68,1.4,-32.5],0.52]] },
    { t: 'rods', color: 'd9d5ca', lines: [[[-16.68,1.4,-32.8],[-16.68,1.4,-32.82],0.3]], near: 2 }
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
