// Kelham Island Museum: Kelham Island Museum in Sheffield: red brick works ranges with slate roofs beside the goit, a tall tapering brick chimney, the giant black Bessemer converter on its trestles in the yard, a crimson block and a glazed stair tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kelham_island_museum',
  title: 'Kelham Island Museum',
  anchor: [-1.47273947,53.38964006],
  heading: 21.251,
  description: 'Kelham Island Museum in Sheffield: red brick works ranges with slate roofs beside the goit, a tall tapering brick chimney, the giant black Bessemer converter on its trestles in the yard, a crimson block and a glazed stair tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 7,
  tone: { wall: '94533f', wall2: 'a23e58', trim: 'c3ab8c', roof: '5b5f66', base: '76574a', glass: '2f3a41', door: '6d2c2a' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { rect: [20.2,5,33.6,29.8,0] },
      h: 8.6,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.4, h: 0.55, frame: 'd8d2c4' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.3, gableColor: '94533f' }
    },
    {
      of: { rect: [-8.6,9.4,24.4,41.4,0] },
      y: 0.02,
      h: 10.6,
      floors: 3,
      face: { style: 'arched', bay: 3.8, w: 1.25, h: 0.55, frame: 'd8d2c4' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.3, gableColor: '94533f' }
    },
    {
      of: { rect: [-10.3,-20.9,19.6,19.4,0] },
      h: 9.2,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.5, h: 0.55, frame: 'd8d2c4', surround: 'arch' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 27, over: 0.35 }
    },
    {
      of: { rect: [-25.4,-7,10.4,22,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'mill', bay: 3.4, w: 1.3 },
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.25, gableColor: '94533f' }
    },
    {
      of: { rect: [-24,8,9,15,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'mill', bay: 3.6, w: 1.3 },
      base: false,
      cornice: 'band',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [2.6,-11.6,6.2,5.4,0] },
      y: 0.02,
      h: 14.4,
      floors: 4,
      slot: 'wall2',
      face: 'blank',
      faces: { "2": { style: 'modern', n: 1, w: 1.4, h: 0.35 } },
      base: false,
      cornice: 'band',
      corniceColor: '7e3044',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [31.6,-12.6,5.4,5.4,0] },
      y: 0.02,
      h: 11.6,
      floors: 4,
      face: { style: 'curtain', bay: 1.3, frame: 'b9c0c2' },
      base: false,
      cornice: 'band',
      corniceColor: '8d9496',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-7.5,-7],
      layers: [[0,2.3],[8,2.15],[31,1.35],[31.4,1.65],[32.6,1.65],[33,1.4]],
      color: '8f5a47'
    },
    {
      t: 'turned',
      at: [19,-15.2],
      layers: [[3,0.5],[3.5,2],[4.6,2.75],[6,2.9],[8.2,2.85],[9.6,2.35],[10.6,1.35],[11.4,1.15]],
      color: '35332f'
    },
    { t: 'turned', at: [19,-15.2], layers: [[4.6,2.86],[4.949999999999999,2.86]], color: '4a453e' },
    { t: 'turned', at: [19,-15.2], layers: [[6.6,3.03],[6.949999999999999,3.03]], color: '4a453e' },
    { t: 'turned', at: [19,-15.2], layers: [[8.1,2.98],[8.45,2.98]], color: '4a453e' },
    { t: 'box', at: [19,6,-15.2], size: [8.6,0.9,0.9], color: '2b2a28' },
    {
      t: 'rods',
      color: '2b2a28',
      lines: [
        [[14.7,0,-17.6],[14.7,6.4,-15.6],0.3],
        [[14.7,0,-12.8],[14.7,6.4,-14.8],0.3],
        [[14.7,2.6,-16.8],[14.7,2.6,-13.6],0.18]
      ]
    },
    { t: 'box', at: [14.7,0.3,-15.2], size: [1.6,0.6,5.8], color: 'a9a496' },
    { t: 'box', at: [14.7,6.3,-15.2], size: [1,1.1,1.8], color: '2b2a28' },
    {
      t: 'rods',
      color: '2b2a28',
      lines: [
        [[23.3,0,-17.6],[23.3,6.4,-15.6],0.3],
        [[23.3,0,-12.8],[23.3,6.4,-14.8],0.3],
        [[23.3,2.6,-16.8],[23.3,2.6,-13.6],0.18]
      ]
    },
    { t: 'box', at: [23.3,0.3,-15.2], size: [1.6,0.6,5.8], color: 'a9a496' },
    { t: 'box', at: [23.3,6.3,-15.2], size: [1,1.1,1.8], color: '2b2a28' },
    { t: 'box', at: [-0.9,5.6,-13.4], size: [0.6,4.4,3.2], color: '8d9496' },
    { t: 'door', mass: 2, edge: 0, u: 0.5, w: 2.2, h: 2.8 },
    { t: 'door', mass: 0, edge: 2, w: 2.4, h: 3 }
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
