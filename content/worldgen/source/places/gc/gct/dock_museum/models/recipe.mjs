// Dock Museum: The Dock Museum in Barrow-in-Furness, built over a Victorian graving dock: a steep grey hall roof with a glazed gable towards the dock water, a glazed half cone at the other end and low brick wings under pale metal roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dock_museum',
  title: 'Dock Museum',
  anchor: [-3.24013601,54.11201956],
  heading: -53.973,
  description: 'The Dock Museum in Barrow-in-Furness, built over a Victorian graving dock: a steep grey hall roof with a glazed gable towards the dock water, a glazed half cone at the other end and low brick wings under pale metal roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 7,
  tone: { wall: 'a06a55', wall2: 'a9aea8', trim: '35507a', roof: '9ea3a2', base: '7a7672', glass: '48626e', door: '35507a' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-28.8,22.5],[4.6,17.6],[4.6,-15.4],[3.7,-26],[-1.9,-25.4],[-15.8,-25.7],[-15.5,-6.2],[-29,-5.5]] },
      h: 4.2,
      floors: 1,
      face: { style: 'modern', bay: 4.4, w: 1.8, h: 0.5, frame: '35507a' },
      base: { h: 0.4, out: 0.08 },
      cornice: 'eaves',
      corniceColor: '35507a',
      roof: { type: 'hip', pitch: 25, over: 0.8 }
    },
    {
      of: { rect: [16.3,1,23.6,33.2,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'eaves',
      corniceColor: '8a8f8c',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.9, gableColor: 'a9aea8' }
    },
    {
      of: { ring: [[4.6,17.6],[9.2,26],[19.2,27.5],[25,23.6],[28.1,17.6]] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.4, out: 0.08 },
      cornice: 'band',
      roof: { type: 'none' }
    }
  ],
  parts: [
    { t: 'sheet', slot: 'glass', faces: [[[25.8,4.7,-15.75],[6.8,4.7,-15.75],[16.3,11.3,-15.75]]] },
    { t: 'box', at: [16.3,0.4,-15.65], size: [19,4.2,0.2], slot: 'glass' },
    {
      t: 'rods',
      near: 1,
      color: 'd8dcd8',
      lines: [
        [[9.4,0.4,-15.9],[9.4,6.539000000000001,-15.9],0.1],
        [[12.6,0.4,-15.9],[12.6,8.747,-15.9],0.1],
        [[16.3,0.4,-15.9],[16.3,11.3,-15.9],0.1],
        [[20,0.4,-15.9],[20,8.747000000000002,-15.9],0.1],
        [[23.2,0.4,-15.9],[23.2,6.539000000000002,-15.9],0.1],
        [[6.8,4.7,-15.9],[25.8,4.7,-15.9],0.14],
        [[8.9,7,-15.9],[23.7,7,-15.9],0.1]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      faces: [
        [[4.6,4,17.6],[9.2,4,26],[16.3,12.4,17.6]],
        [[9.2,4,26],[19.2,4,27.5],[16.3,12.4,17.6]],
        [[19.2,4,27.5],[25,4,23.6],[16.3,12.4,17.6]],
        [[25,4,23.6],[28.1,4,17.6],[16.3,12.4,17.6]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'd8dcd8',
      lines: [
        [[4.6,4.05,17.6],[16.3,12.5,17.6],0.11],
        [[6.9,4.05,21.8],[16.3,12.5,17.6],0.11],
        [[9.2,4.05,26],[16.3,12.5,17.6],0.11],
        [[14.2,4.05,26.8],[16.3,12.5,17.6],0.11],
        [[19.2,4.05,27.5],[16.3,12.5,17.6],0.11],
        [[22.1,4.05,25.5],[16.3,12.5,17.6],0.11],
        [[25,4.05,23.6],[16.3,12.5,17.6],0.11],
        [[28.1,4.05,17.6],[16.3,12.5,17.6],0.11]
      ]
    },
    { t: 'door', mass: 0, edge: 0, u: 0.45, w: 3, h: 3 },
    { t: 'box', at: [16.3,0.7,-22], size: [25,0.35,2.4], color: '8a7358' },
    {
      t: 'rods',
      near: 1,
      color: '8a7358',
      lines: [
        [[3.8,2.1,-23.1],[28.8,2.1,-23.1],0.08],
        [[3.8,0.9,-23.1],[3.8,2.1,-23.1],0.08],
        [[6.3,0.9,-23.1],[6.3,2.1,-23.1],0.08],
        [[8.8,0.9,-23.1],[8.8,2.1,-23.1],0.08],
        [[11.3,0.9,-23.1],[11.3,2.1,-23.1],0.08],
        [[13.8,0.9,-23.1],[13.8,2.1,-23.1],0.08],
        [[16.3,0.9,-23.1],[16.3,2.1,-23.1],0.08],
        [[18.8,0.9,-23.1],[18.8,2.1,-23.1],0.08],
        [[21.3,0.9,-23.1],[21.3,2.1,-23.1],0.08],
        [[23.8,0.9,-23.1],[23.8,2.1,-23.1],0.08],
        [[26.3,0.9,-23.1],[26.3,2.1,-23.1],0.08],
        [[28.8,0.9,-23.1],[28.8,2.1,-23.1],0.08],
        [[3.8,2.1,-20.9],[28.8,2.1,-20.9],0.08],
        [[3.8,0.9,-20.9],[3.8,2.1,-20.9],0.08],
        [[6.3,0.9,-20.9],[6.3,2.1,-20.9],0.08],
        [[8.8,0.9,-20.9],[8.8,2.1,-20.9],0.08],
        [[11.3,0.9,-20.9],[11.3,2.1,-20.9],0.08],
        [[13.8,0.9,-20.9],[13.8,2.1,-20.9],0.08],
        [[16.3,0.9,-20.9],[16.3,2.1,-20.9],0.08],
        [[18.8,0.9,-20.9],[18.8,2.1,-20.9],0.08],
        [[21.3,0.9,-20.9],[21.3,2.1,-20.9],0.08],
        [[23.8,0.9,-20.9],[23.8,2.1,-20.9],0.08],
        [[26.3,0.9,-20.9],[26.3,2.1,-20.9],0.08],
        [[28.8,0.9,-20.9],[28.8,2.1,-20.9],0.08]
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
