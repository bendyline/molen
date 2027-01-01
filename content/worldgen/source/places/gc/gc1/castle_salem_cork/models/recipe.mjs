// Castle Salem, Cork: Castle Salem near Ross Carbery: a tall roofless tower house of dark rubble, hung with ivy and topped by a slender chimney, with a yellow two storey farmhouse with white sash windows and slate roofs built in an angle against it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_salem_cork',
  title: 'Castle Salem, Cork',
  anchor: [-9.0556231,51.5958361],
  heading: 342,
  description: 'Castle Salem near Ross Carbery: a tall roofless tower house of dark rubble, hung with ivy and topped by a slender chimney, with a yellow two storey farmhouse with white sash windows and slate roofs built in an angle against it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '827d70', roof: '4f545a', glass: '232a2e' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [5.9,-4.5,24.6,6.5,0] },
      h: 5.6,
      floors: 2,
      color: 'd8a843',
      face: { style: 'georgian', bay: 3.1, w: 1.25, h: 0.66, lights: [3,4], frame: 'f0eee6', surround: 'flat', trim: 'e8e4d8' },
      base: { h: 0.35, out: 0.06, color: '2c2a28' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 34, over: 0.25, color: '4f545a' }
    },
    {
      of: { rect: [-6.2,2.9,11.5,8.4,0] },
      h: 5.6,
      floors: 2,
      color: 'd8a843',
      face: { style: 'georgian', bay: 3.1, w: 1.25, h: 0.66, lights: [3,4], frame: 'f0eee6', surround: 'flat', trim: 'e8e4d8' },
      base: { h: 0.35, out: 0.06, color: '2c2a28' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.25, color: '4f545a', dir: 90, gableColor: 'd8a843' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-17.1,-7.4],[-17.1,3.2],[-6.6,3.2],[-6.6,-7.4]],
      h: [14.6,15.8,13.8,14.8],
      thick: 1.5,
      closed: true,
      color: '827d70',
      ragged: 0.06,
      step: 1.3,
      holes: [
        { edge: 0, at: 0.3, sill: 4.5, w: 0.6, h: 1, head: 'flat' },
        { edge: 0, at: 0.65, sill: 8, w: 0.6, h: 1, head: 'flat' },
        { edge: 0, at: 0.4, sill: 11.3, w: 0.8, h: 1.1, head: 'flat' },
        { edge: 1, at: 0.55, sill: 9.5, w: 0.6, h: 1, head: 'flat' },
        { edge: 3, at: 0.4, sill: 7, w: 0.6, h: 1, head: 'flat' },
        { edge: 3, at: 0.6, sill: 11, w: 0.6, h: 1, head: 'flat' }
      ]
    },
    { t: 'ivy', path: [[-17.9,-7.4],[-17.9,3.2]], w: 10, y: 2, h: 12.6, thick: 0.3, over: true, seed: 3 },
    { t: 'ivy', path: [[-17.1,-8.2],[-6.6,-8.2]], w: 8.5, y: 4, h: 10.6, thick: 0.3, over: true, seed: 8 },
    { t: 'ivy', path: [[-17.1,4],[-12.2,4]], w: 4.2, y: 0, h: 12, thick: 0.25, seed: 5 },
    { t: 'ivy', path: [[-12.4,4],[-6.6,4]], w: 6, y: 7.6, h: 6.6, thick: 0.25, over: true, seed: 11 },
    { t: 'ivy', path: [[-5.8,3.2],[-5.8,-7.4]], w: 7, y: 8.4, h: 5.8, thick: 0.25, over: true, seed: 13 },
    { t: 'box', at: [-7.6,10,-5.4], size: [1.25,9.6,1], color: '827d70', deg: 0 },
    { t: 'box', at: [-7.6,19.6,-5.4], size: [1.5,0.3,1.25], color: '6d685c', deg: 0 },
    { t: 'box', at: [3.6,6.6,-4.5], size: [1.6,2.6,0.9], color: '8a8478', deg: 0 },
    { t: 'door', at: [2,-1.2], deg: 0, w: 1.2, h: 2.4, hood: 'pediment', color: '4e2f1f', trim: '5a3a26' }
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
