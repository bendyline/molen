// Musiktheater im Revier: Glass-fronted 1950s opera house with a metal-clad fly tower, a dark relief wall on the small house and a white relief in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'musiktheater_im_revier',
  title: 'Musiktheater im Revier',
  anchor: [7.0908094,51.5138912],
  heading: -24.775,
  description: 'Glass-fronted 1950s opera house with a metal-clad fly tower, a dark relief wall on the small house and a white relief in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'd9d9d4', trim: 'eeeeea', base: '3c3a36', roof: '77797a', glass: '5d7480', metal: '8c9296', door: '2a2c2e' },
  mat: { wall: 'concrete_panel', roof: 'membrane' },
  ground: false,
  masses: [
    {
      of: { ring: [[59.7,-46.6],[-10,-46.6],[-10,27],[59.7,27]] },
      h: 16,
      floors: [4,4,4,4],
      base: { h: 0.3 },
      face: { style: 'curtain', bay: 3, glass: '5d7480', frame: 'eceeec' },
      faces: {
        "0": { style: 'ribbon', bay: 4, w: 2, h: 0.4 },
        "1": 'blank',
        "3": { style: 'curtain', bay: 3, glass: '4a5e6a', frame: 'b9bfc2' }
      },
      rows: 0,
      cornice: 'band',
      corniceColor: 'f4f4f0',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[48,-42],[-4,-42],[-4,-8],[48,-8]] },
      y: 16,
      h: 9,
      color: '8c9296',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 5, down: 180 }
    },
    {
      of: { ring: [[-10,-16],[-49,-16],[-49,2.4],[-10,2.4]] },
      y: 4.5,
      h: 9.5,
      color: '4e4a40',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-12,-13],[-45,-13],[-45,0],[-12,0]] },
      h: 4.5,
      face: { style: 'curtain', bay: 3, glass: '29343a', frame: '55585a' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-49,-16.8],[-59.6,-16.8],[-59.6,3.1],[-49,3.1]] },
      h: 7,
      floors: 2,
      face: { style: 'ribbon', bay: 3, w: 2, h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[34.8,29],[13.5,29],[13.5,46.4],[34.8,46.4]] },
      h: 4,
      face: { style: 'ribbon', bay: 4, w: 3, h: 0.4 },
      color: 'ecebe6',
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f2f2ee',
      at: [[-9,0,27.5,0.35,16.6,0.6],[59.2,0,27.5,1.2,16.6,0.6],[25,16,27.4,70,0.7,0.8]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '26282a',
      at: [[-47.5,0,2.9,0.45,4.5,0.45],[-42.9,0,2.9,0.45,4.5,0.45],[-38.3,0,2.9,0.45,4.5,0.45],[-33.7,0,2.9,0.45,4.5,0.45],[-29.1,0,2.9,0.45,4.5,0.45],[-24.5,0,2.9,0.45,4.5,0.45],[-19.900000000000002,0,2.9,0.45,4.5,0.45],[-15.300000000000004,0,2.9,0.45,4.5,0.45]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b4bcc0',
      near: 1,
      at: [[-36,7,2.55,14,0.16,0.14],[-25,7.42,2.55,12,0.16,0.14],[-27,7.84,2.55,10,0.16,0.14],[-28,8.26,2.55,8,0.16,0.14],[-30,8.68,2.55,14,0.16,0.14],[-19,9.1,2.55,12,0.16,0.14],[-33,9.52,2.55,10,0.16,0.14],[-22,9.94,2.55,8,0.16,0.14],[-24,10.36,2.55,14,0.16,0.14],[-25,10.78,2.55,12,0.16,0.14],[-27,11.2,2.55,10,0.16,0.14],[-16,11.620000000000001,2.55,8,0.16,0.14],[-30,12.04,2.55,14,0.16,0.14],[-32,12.46,2.55,12,0.16,0.14]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4f4f2',
      at: [[-4,0,31.5,3.4,3.2,0.5],[-0.6,0.3,31.9,3,2.6,0.5],[2.4,0,31.4,2.6,3.5,0.6],[5.1,0.2,31.8,3.2,3,0.45],[8,0,31.5,2.2,2.4,0.7]],
      deg: 0
    },
    { t: 'door', mass: 0, edge: 2, u: 0.3, w: 8, h: 3, steps: 1, lights: 6 }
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
