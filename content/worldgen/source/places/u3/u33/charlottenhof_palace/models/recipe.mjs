// Charlottenhof Palace: Charlottenhof Palace in Sanssouci park: a low ivory villa by Schinkel over a basement, with a four-column Doric portico and pediment on its east front up a stair, a rounded two-storey north end and a flat roof behind a projecting cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'charlottenhof_palace',
  title: 'Charlottenhof Palace',
  anchor: [13.025532,52.3955629],
  heading: 86,
  description: 'Charlottenhof Palace in Sanssouci park: a low ivory villa by Schinkel over a basement, with a four-column Doric portico and pediment on its east front up a stair, a rounded two-storey north end and a flat roof behind a projecting cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e4d9bc', trim: 'efe8d4', base: 'cfc4a8', roof: '8f9290', glass: '33424a', door: '3d4a40' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-12.1,8.5],[-12.4,4.7],[-13.3,4.6],[-14.2,4],[-14.9,3.2],[-15.2,1.9],[-14.5,0.3],[-13.7,-0.2],[-12.6,-0.5],[-12.9,-4.3],[-3.9,-4.8],[5.5,-5.4],[10.4,-5.6],[10.2,-10],[13.5,-10.1],[13.5,-5.8],[14.4,-5.9],[15,7],[6.2,7.4],[6.2,9.6],[-3,10.3],[-3.2,8.1]]
      },
      h: 7.4,
      floors: [2.4,5],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.15,
        h: 0.62,
        surround: 'flat',
        lights: [2,4],
        trim: 'efe8d4',
        frame: 'ddd8c8',
        rows: { "0": { h: 0.4, w: 0.9, surround: 'none', lights: [2,2] }, "1": { shutters: { color: 'a9bccb', kind: 'louvre' } } }
      },
      base: { h: 0.5, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 0.55 }
    },
    {
      of: { rect: [0.65,-7.1,9.6,4.6,-3] },
      h: 2.3,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-12.3,1.9,2.1,14] },
      y: 7.4,
      h: 0.9,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'column', at: [-2.65,-8.58], y: 2.3, h: 5.1, r: 0.34, order: 'doric' },
    { t: 'column', at: [-0.45,-8.69], y: 2.3, h: 5.1, r: 0.34, order: 'doric' },
    { t: 'column', at: [1.75,-8.81], y: 2.3, h: 5.1, r: 0.34, order: 'doric' },
    { t: 'column', at: [3.95,-8.92], y: 2.3, h: 5.1, r: 0.34, order: 'doric' },
    { t: 'box', at: [0.65,7.4,-7.1], size: [9.6,0.85,4.6], color: 'efe8d4', deg: -3 },
    {
      t: 'sheet',
      color: 'efe8d4',
      faces: [
        [[-4.15,8.25,-9.2],[0.65,10,-9.45],[5.45,8.25,-9.7]],
        [[-4.15,8.25,-9.2],[-3.9,8.25,-4.8],[0.9,10,-5.05],[0.65,10,-9.45]],
        [[0.65,10,-9.45],[0.9,10,-5.05],[5.7,8.25,-5.3],[5.45,8.25,-9.7]]
      ]
    },
    { t: 'steps', at: [0.55,-9.55], deg: 177, w: 5, h: 2.3, out: 0.4, n: 7 },
    { t: 'door', mass: 0, edge: 10, u: 0.5, y: 2.3, w: 1.8, h: 3.9 }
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
