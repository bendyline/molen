// Roseisle Distillery: Roseisle Distillery, a modern still house: a long red-brown timber box on slender white columns with two long ribbon windows, a grey frame and a fully glazed end showing the stills.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'roseisle_distillery',
  title: 'Roseisle Distillery',
  anchor: [-3.47302481,57.66825],
  heading: -10,
  description: 'Roseisle Distillery, a modern still house: a long red-brown timber box on slender white columns with two long ribbon windows, a grey frame and a fully glazed end showing the stills.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a2593a', trim: 'c8ccd0', roof: '7b8085', base: '6e706c', glass: '4a6272', wall2: '3b4248' },
  mat: { wall: 'wood_vertical', wall2: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [-6,-0.3,82,24,0] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 3, glass: '343f46', frame: '8d9296' },
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [-9.2,0,80.4,31,0] },
      y: 4.6,
      h: 11.4,
      floors: 3,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [40.1,0,17.6,29.4,0] },
      h: 17,
      floors: 4,
      face: { style: 'curtain', bay: 2.2, glass: '4a6272', frame: '6c767c' },
      color: '3b4248',
      slot: 'wall2',
      roof: { type: 'none' },
      y: 0.02
    },
    {
      of: { rect: [40.3,0,19.4,31.6,0] },
      y: 17,
      h: 1.1,
      slot: 'trim',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-10,-3,70,12,0] },
      y: 16.4,
      h: 2.2,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.6, sillAt: 0.2 },
      roof: { type: 'shed', pitch: 8, down: 90, over: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [-9,8.2,15.55], size: [76,1.25,0.16], color: '46545e', deg: 0, slot: 'glass' },
    { t: 'box', at: [-9,11.7,15.55], size: [76,1.25,0.16], color: '46545e', deg: 0, slot: 'glass' },
    { t: 'box', at: [-9,8.2,-15.55], size: [76,1.25,0.16], color: '46545e', deg: 0, slot: 'glass' },
    { t: 'box', at: [-9,11.7,-15.55], size: [76,1.25,0.16], color: '46545e', deg: 0, slot: 'glass' },
    { t: 'box', at: [-9.2,16,15.6], size: [80.4,0.7,0.3], color: 'c8ccd0', deg: 0 },
    { t: 'box', at: [-9.2,4.4,15.6], size: [80.4,0.45,0.3], color: 'c8ccd0', deg: 0 },
    { t: 'box', at: [-9.2,16,-15.6], size: [80.4,0.7,0.3], color: 'c8ccd0', deg: 0 },
    { t: 'box', at: [-9.2,4.4,-15.6], size: [80.4,0.45,0.3], color: 'c8ccd0', deg: 0 },
    { t: 'box', at: [-47.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-47.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-39.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-39.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-31.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-31.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-23.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-23.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-15.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-15.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-7.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [-7.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [0.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [0.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [8.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [8.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [16.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [16.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [24.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [24.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [32.5,0,14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    { t: 'box', at: [32.5,0,-14.4], size: [0.5,4.6,0.5], color: 'e6e4de', deg: 0, near: 1 },
    {
      t: 'rods',
      near: 2,
      color: 'e6e4de',
      lines: [
        [[-47.5,0,14.4],[-44.1,4.5,14.4],0.14],
        [[-31.5,0,14.4],[-28.1,4.5,14.4],0.14],
        [[-15.5,0,14.4],[-12.1,4.5,14.4],0.14],
        [[0.5,0,14.4],[3.9,4.5,14.4],0.14],
        [[16.5,0,14.4],[19.9,4.5,14.4],0.14]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'c8ccd0',
      lines: [
        [[31.2,4.6,15.2],[32.8,17,15.2],0.55],
        [[32.8,17.6,15.2],[50,18,15.2],0.4],
        [[49.2,0,14.895999999999999],[49.2,17,14.895999999999999],0.3]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'c8ccd0',
      lines: [
        [[31.2,4.6,-15.2],[32.8,17,-15.2],0.55],
        [[32.8,17.6,-15.2],[50,18,-15.2],0.4],
        [[49.2,0,-14.895999999999999],[49.2,17,-14.895999999999999],0.3]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: 'c8ccd0',
      lines: [
        [[-47,16.4,15.2],[-47,17.8,15.2],0.07],
        [[-42.6,16.4,15.2],[-42.6,17.8,15.2],0.07],
        [[-38.2,16.4,15.2],[-38.2,17.8,15.2],0.07],
        [[-33.8,16.4,15.2],[-33.8,17.8,15.2],0.07],
        [[-29.4,16.4,15.2],[-29.4,17.8,15.2],0.07],
        [[-25,16.4,15.2],[-25,17.8,15.2],0.07],
        [[-20.599999999999998,16.4,15.2],[-20.599999999999998,17.8,15.2],0.07],
        [[-16.199999999999996,16.4,15.2],[-16.199999999999996,17.8,15.2],0.07],
        [[-11.799999999999997,16.4,15.2],[-11.799999999999997,17.8,15.2],0.07],
        [[-7.399999999999999,16.4,15.2],[-7.399999999999999,17.8,15.2],0.07],
        [[-3,16.4,15.2],[-3,17.8,15.2],0.07],
        [[1.4000000000000057,16.4,15.2],[1.4000000000000057,17.8,15.2],0.07],
        [[5.800000000000004,16.4,15.2],[5.800000000000004,17.8,15.2],0.07],
        [[10.200000000000003,16.4,15.2],[10.200000000000003,17.8,15.2],0.07],
        [[14.600000000000009,16.4,15.2],[14.600000000000009,17.8,15.2],0.07],
        [[19,16.4,15.2],[19,17.8,15.2],0.07],
        [[23.400000000000006,16.4,15.2],[23.400000000000006,17.8,15.2],0.07],
        [[27.80000000000001,16.4,15.2],[27.80000000000001,17.8,15.2],0.07],
        [[-47,17.8,15.2],[27.8,17.8,15.2],0.08]
      ]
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
