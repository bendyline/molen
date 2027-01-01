// Pirates' House: The Pirates' House in Savannah: an old gabled house of weathered boards with a street porch, and a long dark board range whose upper floor overhangs a brick ground floor on posts, with light blue shutters, a hanging sign and three pirate flags.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pirates_house',
  title: 'Pirates\' House',
  anchor: [-81.08389762,32.07810788],
  heading: 14.931,
  description: 'The Pirates\' House in Savannah: an old gabled house of weathered boards with a street porch, and a long dark board range whose upper floor overhangs a brick ground floor on posts, with light blue shutters, a hanging sign and three pirate flags.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[20.09,17.32],[20.21,8.9],[18.91,8.99],[18.88,2.97],[22.08,3.17],[22.1,-7.57],[14.73,-7.71],[14.71,-16.6],[-8.43,-16.97],[-8.4,-10.96],[-22.27,-10.93],[-22.35,-4.36],[-10.49,-4.11],[-10.6,17.12]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '5d564f', wall2: '9c5a48', trim: 'cfc8b8', roof: '56514b', base: '7a5a4a', glass: '30383a', door: '5a7a7a' },
  mat: { wall: 'wood_painted_lap', wall2: 'brick', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'brick' },
  masses: [
    {
      of: { rect: [3.15,-12.3,23.1,9.4,180] },
      y: 3,
      h: 3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '5d564f',
      roof: { type: 'gable', dir: 0, rise: 2.75, over: 0.35, verge: 'board', trim: '7d6152', gableColor: '5d564f' }
    },
    {
      of: { rect: [3.15,-11.4,22.860000000000003,7.6,180] },
      slot: 'wall2',
      h: 3.02,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-14.6,-8.35,5.5,12,90] },
      h: 5.95,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a2937f',
      slot: 'trim',
      roof: { type: 'gable', dir: 0, rise: 2.7, over: 0.3, verge: 'board', trim: '8a7d6d', gableColor: 'a2937f' },
      grow: -0.09
    },
    {
      of: { rect: [-15.6,-3.9,3.5,10,90] },
      h: 5.55,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a2937f',
      slot: 'trim',
      roof: { type: 'shed', down: 0, pitch: 6, over: 0.15 },
      grow: -0.135
    },
    {
      of: { rect: [-16.4,0.7,5.4,8,90] },
      slot: 'wall2',
      color: 'd3c9ba',
      h: 1.95,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' },
      grow: -0.18
    },
    {
      of: { rect: [-3.5,4.9,14,24.6,0] },
      y: 0.02,
      h: 5.3,
      floors: 2,
      face: { style: 'cottage', bay: 4.6, w: 0.95, h: 0.42, frame: 'a39a8a', shutters: { color: '6fa3a3', kind: 'board' } },
      base: false,
      cornice: 'none',
      color: '5a463c',
      roof: { type: 'gable', dir: 90, rise: 3.2, over: 0.35, verge: 'board', trim: '6a5a4e', gableColor: '5a463c' }
    },
    {
      of: { rect: [12.6,-2.3,18.8,10.8,0] },
      y: 0.02,
      h: 4.5,
      floors: 2,
      face: { style: 'cottage', bay: 4.6, w: 0.95, h: 0.42, frame: 'a39a8a', shutters: { color: '6fa3a3', kind: 'board' } },
      base: false,
      cornice: 'none',
      color: '665c54',
      roof: { type: 'gable', dir: 0, rise: 2.8, over: 0.35, verge: 'board', trim: '6a5a4e', gableColor: '665c54' }
    },
    {
      of: { rect: [11.4,10.1,17.2,14,0] },
      y: 0.02,
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 4.6, w: 0.95, h: 0.42, frame: 'a39a8a', shutters: { color: '6fa3a3', kind: 'board' } },
      base: false,
      cornice: 'none',
      color: '5d564f',
      roof: { type: 'gable', dir: 0, rise: 3, over: 0.35, verge: 'board', trim: '6a5a4e', gableColor: '5d564f' }
    },
    { of: 'plan', hidden: true, h: 1 }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: '6a625a',
      faces: [[[14.7,2.99,-17],[-8.4,2.99,-17],[-8.4,2.99,-15],[14.7,2.99,-15]]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8f8577',
      at: [[14.58,0,-16.82,0.2,3,0.2,180],[11.4,0,-16.82,0.2,3,0.2,180],[8.22,0,-16.82,0.2,3,0.2,180],[5.04,0,-16.82,0.2,3,0.2,180],[1.86,0,-16.82,0.2,3,0.2,180],[-1.32,0,-16.82,0.2,3,0.2,180],[-4.5,0,-16.82,0.2,3,0.2,180],[-7.68,0,-16.82,0.2,3,0.2,180]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: '6a5f55', at: [[3.15,2.78,-16.82,23.1,0.24,0.16,180]], near: 1 },
    { t: 'boxes', slot: 'wall2', color: '9c5a48', at: [[-8.05,0,-16.6,0.75,1.55,0.75,180]] },
    { t: 'boxes', slot: 'wall2', color: 'a0634f', at: [[0.55,0,-16.05,17.6,0.3,2.3,180]], near: 1 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7b7469',
      at: [[-6.25,3.85,-17.03,1.05,1.7,0.06,180],[0.05,3.85,-17.03,1.05,1.7,0.06,180],[4.05,3.85,-17.03,1.05,1.7,0.06,180],[8.35,3.85,-17.03,1.05,1.7,0.06,180],[10.75,3.85,-17.03,1.05,1.7,0.06,180],[13.15,3.85,-17.03,1.05,1.7,0.06,180]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '30383a',
      at: [[-6.25,3.95,-17.075,0.85,1.5,0.05,180],[0.05,3.95,-17.075,0.85,1.5,0.05,180],[4.05,3.95,-17.075,0.85,1.5,0.05,180],[8.35,3.95,-17.075,0.85,1.5,0.05,180],[10.75,3.95,-17.075,0.85,1.5,0.05,180],[13.15,3.95,-17.075,0.85,1.5,0.05,180]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '77a3aa',
      at: [[-5.52,3.91,-17.05,0.45,1.58,0.09,180],[-6.98,3.91,-17.05,0.45,1.58,0.09,180],[0.78,3.91,-17.05,0.45,1.58,0.09,180],[-0.68,3.91,-17.05,0.45,1.58,0.09,180],[4.78,3.91,-17.05,0.45,1.58,0.09,180],[3.32,3.91,-17.05,0.45,1.58,0.09,180],[9.08,3.91,-17.05,0.45,1.58,0.09,180],[7.62,3.91,-17.05,0.45,1.58,0.09,180],[11.48,3.91,-17.05,0.45,1.58,0.09,180],[10.02,3.91,-17.05,0.45,1.58,0.09,180],[13.88,3.91,-17.05,0.45,1.58,0.09,180],[12.42,3.91,-17.05,0.45,1.58,0.09,180]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '77a3aa',
      at: [[-2.95,3.9,-17.05,0.62,1.6,0.1,180],[-3.65,3.9,-17.05,0.62,1.6,0.1,180],[6.55,3.9,-17.05,0.6,1.6,0.1,180]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cbc3b2',
      at: [[2.75,0.85,-15.23,1.05,1.65,0.06,180],[6.35,0.85,-15.23,1.05,1.65,0.06,180],[9.95,0.85,-15.23,1.05,1.65,0.06,180]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '30383a',
      at: [[2.75,0.95,-15.275,0.85,1.45,0.05,180],[6.35,0.95,-15.275,0.85,1.45,0.05,180],[9.95,0.95,-15.275,0.85,1.45,0.05,180]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '77a3aa',
      at: [[3.465,0.91,-15.25,0.42,1.53,0.09,180],[2.035,0.91,-15.25,0.42,1.53,0.09,180],[7.065,0.91,-15.25,0.42,1.53,0.09,180],[5.635,0.91,-15.25,0.42,1.53,0.09,180],[10.665,0.91,-15.25,0.42,1.53,0.09,180],[9.235,0.91,-15.25,0.42,1.53,0.09,180]],
      near: 1
    },
    {
      t: 'prism',
      of: { ring: [[-5.75,-15.1],[-5.25,-16.25],[-1.75,-16.25],[-1.15,-15.1]] },
      y: 0.02,
      h: 2.9,
      color: 'b9b4a4',
      slot: 'trim',
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: '6f6a60', at: [[-4.45,0.85,-16.28,1.5,1.65,0.08,180]], near: 1 },
    { t: 'boxes', slot: 'glass', color: '39444a', at: [[-4.45,0.95,-16.34,1.3,1.45,0.06,180]] },
    { t: 'boxes', slot: 'trim', color: '77a3aa', at: [[-2.55,0.75,-16.29,0.75,1.9,0.09,180]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '2b2522', at: [[-6.85,0.3,-15.24,1.15,2.4,0.08,180]], near: 1 },
    { t: 'rods', color: 'c9c2b2', lines: [[[-1.85,3.05,-17.02],[-2.45,5,-18.65],0.035]], near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1b1c1f',
      faces: [[[-2.45,5,-18.65],[-2.162,4.064,-17.868],[-2.712,3.314,-17.868],[-2.95,4.05,-18.65]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e8e6dc',
      faces: [
        [[-2.576,4.4270000000000005,-18.472],[-2.48,4.115,-18.211],[-2.64,3.865,-18.211],[-2.736,4.127000000000001,-18.472]]
      ],
      near: 2
    },
    { t: 'rods', color: 'c9c2b2', lines: [[[1.45,3.05,-17.02],[0.85,5,-18.65],0.035]], near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1b1c1f',
      faces: [[[0.85,5,-18.65],[1.138,4.064,-17.868],[0.588,3.314,-17.868],[0.35,4.05,-18.65]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e8e6dc',
      faces: [
        [[0.724,4.4270000000000005,-18.472],[0.82,4.115,-18.211],[0.66,3.865,-18.211],[0.564,4.127000000000001,-18.472]]
      ],
      near: 2
    },
    { t: 'rods', color: 'c9c2b2', lines: [[[4.75,3.05,-17.02],[4.15,5,-18.65],0.035]], near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1b1c1f',
      faces: [[[4.15,5,-18.65],[4.438,4.064,-17.868],[3.888,3.314,-17.868],[3.65,4.05,-18.65]]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e8e6dc',
      faces: [
        [[4.024,4.4270000000000005,-18.472],[4.12,4.115,-18.211],[3.96,3.865,-18.211],[3.864,4.127000000000001,-18.472]]
      ],
      near: 2
    },
    { t: 'boxes', slot: 'trim', color: '4d6a70', at: [[-7.65,5.9,-17.95,0.08,0.08,2,180]], near: 1 },
    { t: 'rods', color: '4d6a70', lines: [[[-7.65,7,-17.02],[-7.65,5.95,-18.9],0.03]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'cfd0c4', at: [[-7.65,4.35,-18.05,0.08,1.35,1.65,180]] },
    { t: 'boxes', slot: 'trim', color: '9c3b34', at: [[-7.65,3.98,-18.05,0.08,0.3,1.65,180]] },
    {
      t: 'sign',
      at: [-7.73,-18.05],
      deg: 90,
      y: 4.62,
      text: 'THE\nPIRATES\nHOUSE',
      h: 0.24,
      color: '7d4632',
      w: 1.4,
      near: 2
    },
    { t: 'sign', at: [-7.73,-18.05], deg: 90, y: 4.05, text: 'ENTRANCE', h: 0.15, color: 'efe9dc', w: 1.4, near: 3 },
    {
      t: 'sign',
      at: [-7.57,-18.05],
      deg: 270,
      y: 4.62,
      text: 'THE\nPIRATES\nHOUSE',
      h: 0.24,
      color: '7d4632',
      w: 1.4,
      near: 2
    },
    { t: 'sign', at: [-7.57,-18.05], deg: 270, y: 4.05, text: 'ENTRANCE', h: 0.15, color: 'efe9dc', w: 1.4, near: 3 },
    {
      t: 'sign',
      at: [-8.47,-15.75],
      deg: 90,
      y: 1.95,
      text: 'PIRATES\nHOUSE',
      h: 0.24,
      color: 'a04a3c',
      board: 'dcdad0',
      near: 2
    },
    { t: 'boxes', slot: 'trim', color: '6f665b', at: [[-8.52,2.86,-16,2.1,0.3,0.26,90]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '6f8f94', at: [[-8.46,0,-12.4,1,2.15,0.09,90]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '6b8288', at: [[-8.48,6.75,-12.9,0.6,0.95,0.08,90]], near: 1 },
    { t: 'gable', mass: 0, edge: 0, x: 3.3500000000000014, w: 2.3, h: 0.35, rise: 1.5, out: 0.02, color: '5d564f' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b7ad9c',
      at: [[-20.63,3.75,-9.7,1.1,1.7,0.06,90],[-20.63,3.75,-7.15,1.1,1.7,0.06,90],[-20.63,3.75,-3.65,1.1,1.7,0.06,90]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '4a4446',
      at: [[-20.675,3.85,-9.7,0.9,1.5,0.05,90],[-20.675,3.85,-7.15,0.9,1.5,0.05,90],[-20.675,3.85,-3.65,0.9,1.5,0.05,90]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5f8d88',
      at: [[-20.65,3.81,-10.46,0.46,1.58,0.09,90],[-20.65,3.81,-8.94,0.46,1.58,0.09,90],[-20.65,3.81,-7.91,0.46,1.58,0.09,90],[-20.65,3.81,-6.39,0.46,1.58,0.09,90],[-20.65,3.81,-4.41,0.46,1.58,0.09,90],[-20.65,3.81,-2.89,0.46,1.58,0.09,90]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8d866b',
      faces: [[[-22.55,3.05,-11.35],[-22.55,3.05,-1.95],[-20.58,3.62,-2.05],[-20.58,3.62,-11.25]]]
    },
    { t: 'boxes', slot: 'trim', color: '5b4b41', at: [[-22.45,2.86,-6.65,9.2,0.2,0.14,90]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '5d4c42', at: [[-21.55,0,-6.65,9.2,0.42,1.9,90]], near: 1 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4b41',
      at: [[-22.42,0.4,-11.1,0.14,2.5,0.14,90],[-22.42,0.4,-8.85,0.14,2.5,0.14,90],[-22.42,0.4,-6.6,0.14,2.5,0.14,90],[-22.42,0.4,-4.35,0.14,2.5,0.14,90],[-22.42,0.4,-2.2,0.14,2.5,0.14,90]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4b41',
      at: [[-22.42,0.85,-6.65,8.9,0.07,0.06,90],[-22.42,1.2,-6.65,8.9,0.09,0.07,90]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: '594840', at: [[-20.63,0.42,-6.65,8.9,2.75,0.06,90]], near: 1 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3f5552',
      at: [[-20.68,0.45,-10,1,2.2,0.08,90],[-20.68,0.45,-5.9,1.05,2.2,0.08,90],[-20.68,0.45,-2.7,0.8,2.2,0.08,90]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: 'a89f8f', at: [[-20.68,0.95,-7.95,1.75,1.55,0.06,90]], near: 1 },
    { t: 'boxes', slot: 'glass', color: '39444a', at: [[-20.72,1.02,-7.95,1.6,1.4,0.06,90]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b7ad9c',
      at: [[-10.9,3.85,-11.13,1.05,1.7,0.06,180],[-14.7,3.85,-11.13,1.05,1.7,0.06,180],[-18.4,3.85,-11.13,1.05,1.7,0.06,180],[-18.4,0.8,-11.13,1.05,1.7,0.06,180]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '30383a',
      at: [[-10.9,3.95,-11.175,0.85,1.5,0.05,180],[-14.7,3.95,-11.175,0.85,1.5,0.05,180],[-18.4,3.95,-11.175,0.85,1.5,0.05,180],[-18.4,0.9,-11.175,0.85,1.5,0.05,180]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '77a3aa',
      at: [[-10.185,3.91,-11.15,0.42,1.58,0.09,180],[-11.615,3.91,-11.15,0.42,1.58,0.09,180],[-13.985,3.91,-11.15,0.42,1.58,0.09,180],[-15.415,3.91,-11.15,0.42,1.58,0.09,180],[-17.685,3.91,-11.15,0.42,1.58,0.09,180],[-19.115,3.91,-11.15,0.42,1.58,0.09,180],[-17.685,0.86,-11.15,0.42,1.58,0.09,180],[-19.115,0.86,-11.15,0.42,1.58,0.09,180]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '5b4037',
      faces: [
        [[-20.43,1.94,-2],[-20.43,1.94,3.4],[-20.43,2.45,3.4],[-20.43,3.95,-2]],
        [[-20.43,1.94,3.4],[-12.4,1.94,3.4],[-12.4,2.45,3.4],[-20.43,2.45,3.4]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56514b',
      faces: [[[-20.75,4,-2],[-20.75,2.42,3.7],[-12.2,2.42,3.7],[-12.2,4,-2]]]
    },
    { t: 'boxes', slot: 'trim', color: '8f8779', at: [[-20.43,0.85,0.35,1.1,1.7,0.06,90]], near: 1 },
    { t: 'boxes', slot: 'glass', color: '3b2f2f', at: [[-20.475,0.95,0.35,0.9,1.5,0.05,90]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5c7a72',
      at: [[-20.45,0.91,-0.4,0.44,1.58,0.09,90],[-20.45,0.91,1.1,0.44,1.58,0.09,90]],
      near: 1
    },
    {
      t: 'chimneys',
      at: [[-3.5,-3,9.9,0.9,0.7],[10.5,-2.3,8.6,0.8,0.7]],
      slot: 'wall2',
      color: '80503f',
      trim: '74493b',
      pots: 0,
      from: 5
    }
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
