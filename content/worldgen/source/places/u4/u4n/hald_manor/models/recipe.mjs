// Hald Manor: Hald Manor by Hald Sø near Viborg: a long low range of red brick under a steep red tile roof with gabled dormers, and a tall square brick tower with a pointed pyramid roof standing in the middle of the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hald_manor',
  title: 'Hald Manor',
  anchor: [9.34392513,56.39289258],
  heading: -4.236,
  description: 'Hald Manor by Hald Sø near Viborg: a long low range of red brick under a steep red tile roof with gabled dormers, and a tall square brick tower with a pointed pyramid roof standing in the middle of the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-26.86,5.11],[27.35,4.98],[27.29,-5.46],[-26.75,-5.32]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '9a5443', trim: 'd8c9b0', roof: 'a84a34', base: '8a8580', glass: '2b343b', door: 'eeeae0' },
  mat: { wall: 'brick', roof: 'tile_flat', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 2.7, w: 1.05, h: 0.55, lights: [2,3], surround: 'flat', frame: 'eeeae0' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4, verge: 'coped', gableColor: '9a5443' }
    },
    {
      of: { rect: [0.7999999999999998,1.8,8,8.4,0] },
      y: 0.02,
      h: 12.4,
      floors: [4.4,4.6,3.4],
      face: {
        style: 'georgian',
        n: 4,
        w: 0.95,
        h: 0.52,
        lights: [2,3],
        frame: 'eeeae0',
        rows: { "1": { style: 'arched', n: 3, w: 1.1, h: 0.68, head: 'round' }, "2": { style: 'georgian', n: 3, w: 0.9, h: 0.5 } }
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 5, over: 0.45, finial: 'ball' }
    }
  ],
  parts: [
    { t: 'box', at: [-20,4.6,3.9], size: [2.6,2,2], color: '9a5443' },
    { t: 'sheet', color: '9a5443', faces: [[[-21.3,6.6,4.9],[-18.7,6.6,4.9],[-20,7.9,4.9]]] },
    {
      t: 'sheet',
      color: 'a84a34',
      faces: [
        [[-21.55,6.55,5.1],[-20,8.05,5.1],[-20,8.05,1.6],[-21.55,6.55,1.6]],
        [[-20,8.05,5.1],[-18.45,6.55,5.1],[-18.45,6.55,1.6],[-20,8.05,1.6]]
      ]
    },
    { t: 'box', at: [-20.55,4.949999999999999,4.93], size: [0.86,1.3,0.06], color: 'eeeae0' },
    { t: 'box', at: [-20.55,5.05,4.98], size: [0.66,1.1,0.05], slot: 'glass' },
    { t: 'box', at: [-19.45,4.949999999999999,4.93], size: [0.86,1.3,0.06], color: 'eeeae0' },
    { t: 'box', at: [-19.45,5.05,4.98], size: [0.66,1.1,0.05], slot: 'glass' },
    { t: 'box', at: [-11,4.6,3.9], size: [2.6,2,2], color: '9a5443' },
    { t: 'sheet', color: '9a5443', faces: [[[-12.3,6.6,4.9],[-9.7,6.6,4.9],[-11,7.9,4.9]]] },
    {
      t: 'sheet',
      color: 'a84a34',
      faces: [
        [[-12.55,6.55,5.1],[-11,8.05,5.1],[-11,8.05,1.6],[-12.55,6.55,1.6]],
        [[-11,8.05,5.1],[-9.45,6.55,5.1],[-9.45,6.55,1.6],[-11,8.05,1.6]]
      ]
    },
    { t: 'box', at: [-11.55,4.949999999999999,4.93], size: [0.86,1.3,0.06], color: 'eeeae0' },
    { t: 'box', at: [-11.55,5.05,4.98], size: [0.66,1.1,0.05], slot: 'glass' },
    { t: 'box', at: [-10.45,4.949999999999999,4.93], size: [0.86,1.3,0.06], color: 'eeeae0' },
    { t: 'box', at: [-10.45,5.05,4.98], size: [0.66,1.1,0.05], slot: 'glass' },
    { t: 'box', at: [12.5,4.6,3.9], size: [2.6,2,2], color: '9a5443' },
    { t: 'sheet', color: '9a5443', faces: [[[11.2,6.6,4.9],[13.8,6.6,4.9],[12.5,7.9,4.9]]] },
    {
      t: 'sheet',
      color: 'a84a34',
      faces: [
        [[10.95,6.55,5.1],[12.5,8.05,5.1],[12.5,8.05,1.6],[10.95,6.55,1.6]],
        [[12.5,8.05,5.1],[14.05,6.55,5.1],[14.05,6.55,1.6],[12.5,8.05,1.6]]
      ]
    },
    { t: 'box', at: [11.95,4.949999999999999,4.93], size: [0.86,1.3,0.06], color: 'eeeae0' },
    { t: 'box', at: [11.95,5.05,4.98], size: [0.66,1.1,0.05], slot: 'glass' },
    { t: 'box', at: [13.05,4.949999999999999,4.93], size: [0.86,1.3,0.06], color: 'eeeae0' },
    { t: 'box', at: [13.05,5.05,4.98], size: [0.66,1.1,0.05], slot: 'glass' },
    { t: 'box', at: [21,4.6,3.9], size: [2.6,2,2], color: '9a5443' },
    { t: 'sheet', color: '9a5443', faces: [[[19.7,6.6,4.9],[22.3,6.6,4.9],[21,7.9,4.9]]] },
    {
      t: 'sheet',
      color: 'a84a34',
      faces: [
        [[19.45,6.55,5.1],[21,8.05,5.1],[21,8.05,1.6],[19.45,6.55,1.6]],
        [[21,8.05,5.1],[22.55,6.55,5.1],[22.55,6.55,1.6],[21,8.05,1.6]]
      ]
    },
    { t: 'box', at: [20.45,4.949999999999999,4.93], size: [0.86,1.3,0.06], color: 'eeeae0' },
    { t: 'box', at: [20.45,5.05,4.98], size: [0.66,1.1,0.05], slot: 'glass' },
    { t: 'box', at: [21.55,4.949999999999999,4.93], size: [0.86,1.3,0.06], color: 'eeeae0' },
    { t: 'box', at: [21.55,5.05,4.98], size: [0.66,1.1,0.05], slot: 'glass' },
    { t: 'door', mass: 0, edge: 0, x: 19.6, w: 1.4, h: 2.8, color: 'eeeae0', steps: 2 },
    {
      t: 'chimneys',
      at: [[-16,0,11.4,0.9,0.8],[-6,0,11.4,0.9,0.8],[9,0,11.4,0.9,0.8],[18,0,11.4,0.9,0.8]],
      color: '8e4a3a'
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
