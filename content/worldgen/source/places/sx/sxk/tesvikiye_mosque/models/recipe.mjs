// Teşvikiye Mosque: Teşvikiye Mosque in Istanbul: an ochre yellow neo-baroque front with white stone trim, a tall white portico of four columns with the sultan's arms above it, two storeys of windows and slender white minarets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tesvikiye_mosque',
  title: 'Teşvikiye Mosque',
  anchor: [28.99432464,41.04936244],
  heading: 133.26429541,
  description: 'Teşvikiye Mosque in Istanbul: an ochre yellow neo-baroque front with white stone trim, a tall white portico of four columns with the sultan\'s arms above it, two storeys of windows and slender white minarets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd8b974', trim: 'ece8dc', roof: '737a7e', base: 'b0a794', glass: '3a3230', door: '54301f', gold: 'c9a548' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [0.1,7,24,11.4,0] },
      h: 9.4,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.3, h: 0.6, rows: { "0": { head: 'segment' }, "1": { head: 'round' } } },
      base: { h: 0.9, out: 0.2 },
      courses: [1],
      quoins: 'ece8dc',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.2 }
    },
    {
      of: { rect: [-0.4,-5.4,13.2,14,0] },
      h: 11.6,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.62 },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      quoins: 'ece8dc',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: '93a89a',
      faces: [[[-5.6,0.9,12.75],[-1.6,0.9,12.75],[-1.6,8.6,12.75],[-5.6,8.6,12.75]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '93a89a',
      faces: [[[1.6,0.9,12.75],[5.6,0.9,12.75],[5.6,8.6,12.75],[1.6,8.6,12.75]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '93a89a',
      faces: [[[-1.6,5.3,12.75],[1.6,5.3,12.75],[1.6,8.6,12.75],[-1.6,8.6,12.75]]]
    },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 4, color: '54301f' },
    { t: 'portico', mass: 0, edge: 0, w: 11.6, depth: 3, h: 8.4, n: 4, order: 'corinthian', ped: 0 },
    { t: 'box', at: [0.1,10,14.6], size: [11.8,1.5,2.2], color: 'ece8dc', deg: 0 },
    { t: 'box', at: [0.1,11.5,14.8], size: [4,1.3,1], color: 'ece8dc', deg: 0 },
    { t: 'sheet', slot: 'trim', color: 'ece8dc', faces: [[[-2.2,12.8,15.3],[2.2,12.8,15.3],[0,14.2,15.3]]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c9a548',
      faces: [
        [[0.75,12.3,15.55],[0.65,12.675,15.55],[0.375,12.95,15.55],[0,13.05,15.55],[-0.375,12.95,15.55],[-0.65,12.675,15.55],[-0.75,12.3,15.55],[-0.65,11.925,15.55],[-0.375,11.65,15.55],[0,11.55,15.55],[0.375,11.65,15.55],[0.65,11.925,15.55]]
      ]
    },
    { t: 'minaret', at: [-10.6,-0.4], r: 1.1, h: 27, balconies: 1, color: 'ece8dc', top: 'cone', topColor: '6a7074' },
    { t: 'minaret', at: [10.8,-0.4], r: 1.1, h: 27, balconies: 1, color: 'ece8dc', top: 'cone', topColor: '6a7074' }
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
