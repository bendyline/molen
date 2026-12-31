// Foam Fotografiemuseum Amsterdam: Foam, the photography museum at Keizersgracht 609, the former Museum Fodor: a grey-brown stone canal house of three bays with a rusticated ground floor, a great round-arched entrance, pedimented windows and a crested cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'foam_fotografiemuseum_amsterdam',
  title: 'Foam Fotografiemuseum Amsterdam',
  anchor: [4.8933108,52.3640889],
  heading: -0.210159,
  description: 'Foam, the photography museum at Keizersgracht 609, the former Museum Fodor: a grey-brown stone canal house of three bays with a rusticated ground floor, a great round-arched entrance, pedimented windows and a crested cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8b8172', trim: 'a89e8c', roof: '4c5058', base: '5a524a', glass: '2e3840', door: '34302a' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.1,-0.175,7.4,29.35,0] },
      h: 19.4,
      floors: [6.2,5,4.4,3.8],
      face: { style: 'georgian', bay: 2.3, w: 1.1, h: 0.6, lights: [2,3], frame: 'e4e0d4', surround: 'flat' },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      base: { h: 0.8, out: 0.08 },
      courses: [1,2,3],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'box', at: [-2.65,0.95,14.57], size: [2.1,0.12,0.1], color: '6e655a', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [2.45,0.95,14.57], size: [2.1,0.12,0.1], color: '6e655a', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-2.65,1.51,14.57], size: [2.1,0.12,0.1], color: '6e655a', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [2.45,1.51,14.57], size: [2.1,0.12,0.1], color: '6e655a', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-2.65,2.0700000000000003,14.57],
      size: [2.1,0.12,0.1],
      color: '6e655a',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [2.45,2.0700000000000003,14.57],
      size: [2.1,0.12,0.1],
      color: '6e655a',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-2.65,2.63,14.57], size: [2.1,0.12,0.1], color: '6e655a', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [2.45,2.63,14.57], size: [2.1,0.12,0.1], color: '6e655a', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-2.65,3.1900000000000004,14.57],
      size: [2.1,0.12,0.1],
      color: '6e655a',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [2.45,3.1900000000000004,14.57],
      size: [2.1,0.12,0.1],
      color: '6e655a',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-2.65,3.75,14.57], size: [2.1,0.12,0.1], color: '6e655a', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [2.45,3.75,14.57], size: [2.1,0.12,0.1], color: '6e655a', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-2.65,4.3100000000000005,14.57],
      size: [2.1,0.12,0.1],
      color: '6e655a',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [2.45,4.3100000000000005,14.57],
      size: [2.1,0.12,0.1],
      color: '6e655a',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-2.65,4.87,14.57], size: [2.1,0.12,0.1], color: '6e655a', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [2.45,4.87,14.57], size: [2.1,0.12,0.1], color: '6e655a', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-2.65,5.430000000000001,14.57],
      size: [2.1,0.12,0.1],
      color: '6e655a',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [2.45,5.430000000000001,14.57],
      size: [2.1,0.12,0.1],
      color: '6e655a',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    {
      t: 'door',
      at: [-0.1,14.55],
      w: 2.7,
      h: 4.9,
      head: 'round',
      surround: 'arch',
      trim: 'a89e8c',
      color: '3a3430',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-2.65,14.55],
      deg: 0,
      y: 1.1,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    { t: 'box', at: [-2.65,3.7,14.64], size: [1.25,0.75,0.14], color: '2e2a26', deg: 0 },
    { t: 'sign', at: [-2.65,14.72], y: 3.9, h: 0.3, w: 1.1, text: 'ANNO', color: 'c8b47a' },
    {
      t: 'window',
      at: [2.45,14.55],
      deg: 0,
      y: 1.1,
      w: 1.2,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    { t: 'box', at: [2.45,3.7,14.64], size: [1.25,0.75,0.14], color: '2e2a26', deg: 0 },
    { t: 'sign', at: [2.45,14.72], y: 3.9, h: 0.3, w: 1.1, text: 'ANNO', color: 'c8b47a' },
    {
      t: 'window',
      at: [-2.35,14.55],
      deg: 0,
      y: 7.1,
      w: 1.15,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    { t: 'box', at: [-2.35,10.15,14.63], size: [1.55,0.16,0.22], color: 'a89e8c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a89e8c',
      near: 1,
      faces: [[[-3.125,10.31,14.72],[-1.5750000000000002,10.31,14.72],[-2.35,10.81,14.72]]]
    },
    {
      t: 'window',
      at: [-0.1,14.55],
      deg: 0,
      y: 7.1,
      w: 1.15,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    { t: 'box', at: [-0.1,10.45,14.63], size: [1.55,0.16,0.22], color: 'a89e8c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a89e8c',
      near: 1,
      faces: [[[-0.875,10.61,14.72],[0.675,10.61,14.72],[-0.1,11.11,14.72]]]
    },
    {
      t: 'window',
      at: [2.15,14.55],
      deg: 0,
      y: 7.1,
      w: 1.15,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    { t: 'box', at: [2.15,10.15,14.63], size: [1.55,0.16,0.22], color: 'a89e8c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a89e8c',
      near: 1,
      faces: [[[1.375,10.31,14.72],[2.925,10.31,14.72],[2.15,10.81,14.72]]]
    },
    { t: 'box', at: [-0.1,6.3,15], size: [6.9,0.22,0.95], color: 'a89e8c', deg: 0, slot: 'trim' },
    {
      t: 'rods',
      color: '24282a',
      near: 1,
      lines: [
        [[-3.5,7.45,15.4],[3.3,7.45,15.4],0.05],
        [[-3.5,6.5,15.4],[-3.5,7.45,15.4],0.03],
        [[-3.1,6.5,15.4],[-3.1,7.45,15.4],0.03],
        [[-2.7,6.5,15.4],[-2.7,7.45,15.4],0.03],
        [[-2.3,6.5,15.4],[-2.3,7.45,15.4],0.03],
        [[-1.9,6.5,15.4],[-1.9,7.45,15.4],0.03],
        [[-1.5,6.5,15.4],[-1.5,7.45,15.4],0.03],
        [[-1.1,6.5,15.4],[-1.1,7.45,15.4],0.03],
        [[-0.7,6.5,15.4],[-0.7,7.45,15.4],0.03],
        [[-0.3,6.5,15.4],[-0.3,7.45,15.4],0.03],
        [[0.1,6.5,15.4],[0.1,7.45,15.4],0.03],
        [[0.5,6.5,15.4],[0.5,7.45,15.4],0.03],
        [[0.9,6.5,15.4],[0.9,7.45,15.4],0.03],
        [[1.3,6.5,15.4],[1.3,7.45,15.4],0.03],
        [[1.7,6.5,15.4],[1.7,7.45,15.4],0.03],
        [[2.1,6.5,15.4],[2.1,7.45,15.4],0.03],
        [[2.5,6.5,15.4],[2.5,7.45,15.4],0.03],
        [[2.9,6.5,15.4],[2.9,7.45,15.4],0.03],
        [[3.3,6.5,15.4],[3.3,7.45,15.4],0.03]
      ]
    },
    {
      t: 'window',
      at: [-2.35,14.55],
      deg: 0,
      y: 11.8,
      w: 1.15,
      h: 2.4,
      head: 'flat',
      surround: 'flat',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    { t: 'box', at: [-2.35,14.35,14.63], size: [1.55,0.16,0.22], color: 'a89e8c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a89e8c',
      near: 1,
      faces: [[[-3.125,14.51,14.72],[-1.5750000000000002,14.51,14.72],[-2.35,15.01,14.72]]]
    },
    {
      t: 'window',
      at: [-2.35,14.55],
      deg: 0,
      y: 16.2,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-0.1,14.55],
      deg: 0,
      y: 11.8,
      w: 1.15,
      h: 2.4,
      head: 'flat',
      surround: 'flat',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    { t: 'box', at: [-0.1,14.35,14.63], size: [1.55,0.16,0.22], color: 'a89e8c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a89e8c',
      near: 1,
      faces: [[[-0.875,14.51,14.72],[0.675,14.51,14.72],[-0.1,15.01,14.72]]]
    },
    {
      t: 'window',
      at: [-0.1,14.55],
      deg: 0,
      y: 16.2,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [2.15,14.55],
      deg: 0,
      y: 11.8,
      w: 1.15,
      h: 2.4,
      head: 'flat',
      surround: 'flat',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    { t: 'box', at: [2.15,14.35,14.63], size: [1.55,0.16,0.22], color: 'a89e8c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a89e8c',
      near: 1,
      faces: [[[1.375,14.51,14.72],[2.925,14.51,14.72],[2.15,15.01,14.72]]]
    },
    {
      t: 'window',
      at: [2.15,14.55],
      deg: 0,
      y: 16.2,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      trim: 'a89e8c',
      frame: '4a3c30',
      glass: '2e3840',
      lights: [2,3]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a89e8c',
      faces: [
        [[-1.7,20,14.55],[1.5,20,14.55],[0.9,20.9,14.55],[0.35,21,14.55],[-0.1,21.8,14.55],[-0.55,21,14.55],[-1.1,20.9,14.55]]
      ]
    },
    {
      t: 'turned',
      at: [-3.45,14.350000000000001],
      n: 8,
      slot: 'trim',
      color: 'a89e8c',
      near: 1,
      layers: [[20,0.22],[20.35,0.12],[20.55,0.25],[20.85,0.22],[21,0.04]]
    },
    {
      t: 'turned',
      at: [-1.9,14.350000000000001],
      n: 8,
      slot: 'trim',
      color: 'a89e8c',
      near: 1,
      layers: [[20,0.22],[20.35,0.12],[20.55,0.25],[20.85,0.22],[21,0.04]]
    },
    {
      t: 'turned',
      at: [1.7,14.350000000000001],
      n: 8,
      slot: 'trim',
      color: 'a89e8c',
      near: 1,
      layers: [[20,0.22],[20.35,0.12],[20.55,0.25],[20.85,0.22],[21,0.04]]
    },
    {
      t: 'turned',
      at: [3.25,14.350000000000001],
      n: 8,
      slot: 'trim',
      color: 'a89e8c',
      near: 1,
      layers: [[20,0.22],[20.35,0.12],[20.55,0.25],[20.85,0.22],[21,0.04]]
    },
    { t: 'chimneys', at: [[-2.6,-3,21.6,0.8,1.4],[2.4,-9,21.6,0.8,1.4]] }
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
