// Luar Batang Mosque: Luar Batang Mosque in north Jakarta: two slender pale minarets with dark pointed spires, a gate front with a curved gable and green name boards, and low halls under corrugated metal roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'luar_batang_mosque',
  title: 'Luar Batang Mosque',
  anchor: [106.8064781,-6.123782],
  heading: 4,
  description: 'Luar Batang Mosque in north Jakarta: two slender pale minarets with dark pointed spires, a gate front with a curved gable and green name boards, and low halls under corrugated metal roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: {
    wall: 'e8e6de',
    wall2: '4c8a5c',
    trim: 'f2f0e8',
    roof: '8f9496',
    base: '8c867a',
    glass: '2e3a36',
    door: '3a4a3e',
    gold: 'c9a548'
  },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-6,5.4,25,24,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.6, h: 0.65 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 24, over: 0.8 }
    },
    {
      of: { rect: [9.4,-9.2,18,18.6,0] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.6, h: 0.65 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 26, over: 0.6 }
    },
    {
      of: { rect: [10.5,9.8,8.6,18,0] },
      h: 4.2,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.65 },
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.5 }
    },
    {
      of: { rect: [-3,-6,9,9,0] },
      y: 4.6,
      h: 3,
      face: { style: 'arched', bay: 2.2, w: 1, h: 0.6 },
      cornice: 'band',
      roof: { type: 'pyramid', rise: 2.6, over: 0.8, finial: 'crescent' }
    }
  ],
  parts: [
    { t: 'box', at: [19,0,-8], size: [1,7,12], color: 'e8e6de', deg: 0 },
    { t: 'front', mass: 1, edge: 1, shape: 'arch', w: 6, h: 2.2, thick: 0.6 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e8e6de',
      faces: [
        [[19.6,7,-11.2],[19.6,7.569,-11.091],[19.6,8.1,-10.771],[19.6,8.556,-10.263],[19.6,8.905,-9.6],[19.6,9.125,-8.828],[19.6,9.2,-8],[19.6,9.125,-7.172],[19.6,8.905,-6.4],[19.6,8.556,-5.737],[19.6,8.1,-5.229],[19.6,7.569,-4.909],[19.6,7,-4.8]]
      ]
    },
    {
      t: 'sheet',
      slot: 'door',
      color: '2c3430',
      faces: [
        [[19.67,0.2,-6.2],[19.67,0.2,-9.8],[19.67,3,-9.8],[19.67,3.556,-9.712],[19.67,4.058,-9.456],[19.67,4.456,-9.058],[19.67,4.712,-8.556],[19.67,4.8,-8],[19.67,4.712,-7.444],[19.67,4.456,-6.942],[19.67,4.058,-6.544],[19.67,3.556,-6.288],[19.67,3,-6.2]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '4c8a5c',
      faces: [
        [[19.72,3,-9.8],[19.72,3,-10.2],[19.72,3.569,-10.125],[19.72,3.466,-9.739]],
        [[19.72,3.466,-9.739],[19.72,3.569,-10.125],[19.72,4.1,-9.905],[19.72,3.9,-9.559]],
        [[19.72,3.9,-9.559],[19.72,4.1,-9.905],[19.72,4.556,-9.556],[19.72,4.273,-9.273]],
        [[19.72,4.273,-9.273],[19.72,4.556,-9.556],[19.72,4.905,-9.1],[19.72,4.559,-8.9]],
        [[19.72,4.559,-8.9],[19.72,4.905,-9.1],[19.72,5.125,-8.569],[19.72,4.739,-8.466]],
        [[19.72,4.739,-8.466],[19.72,5.125,-8.569],[19.72,5.2,-8],[19.72,4.8,-8]],
        [[19.72,4.8,-8],[19.72,5.2,-8],[19.72,5.125,-7.431],[19.72,4.739,-7.534]],
        [[19.72,4.739,-7.534],[19.72,5.125,-7.431],[19.72,4.905,-6.9],[19.72,4.559,-7.1]],
        [[19.72,4.559,-7.1],[19.72,4.905,-6.9],[19.72,4.556,-6.444],[19.72,4.273,-6.727]],
        [[19.72,4.273,-6.727],[19.72,4.556,-6.444],[19.72,4.1,-6.095],[19.72,3.9,-6.441]],
        [[19.72,3.9,-6.441],[19.72,4.1,-6.095],[19.72,3.569,-5.875],[19.72,3.466,-6.261]],
        [[19.72,3.466,-6.261],[19.72,3.569,-5.875],[19.72,3,-5.8],[19.72,3,-6.2]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '24503a',
      faces: [
        [[19.67,5.2,-2.6],[19.67,5.2,-7.4],[19.67,6.5,-7.4],[19.67,6.5,-2.6]],
        [[19.67,5.2,-8.6],[19.67,5.2,-13.4],[19.67,6.5,-13.4],[19.67,6.5,-8.6]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c9a548',
      faces: [
        [[19.72,5.7,-3.2],[19.72,5.7,-6.8],[19.72,6,-6.8],[19.72,6,-3.2]],
        [[19.72,5.7,-9.2],[19.72,5.7,-12.8],[19.72,6,-12.8],[19.72,6,-9.2]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '4c8a5c',
      faces: [
        [[19.7,0,-2],[19.7,0,-2.4],[19.7,7.2,-2.4],[19.7,7.2,-2]],
        [[19.7,0,-13.6],[19.7,0,-14],[19.7,7.2,-14],[19.7,7.2,-13.6]],
        [[19.7,7,-2],[19.7,7,-14],[19.7,7.3,-14],[19.7,7.3,-2]]
      ]
    },
    { t: 'finial', at: [19,9.2,-8], h: 1.4, kind: 'crescent', color: 'c9a548' },
    { t: 'minaret', at: [16.6,-17], r: 1.05, h: 25, balconies: 2, color: 'd8d8d2', top: 'spire', topColor: '3d4248' },
    { t: 'minaret', at: [16.6,4], r: 1.05, h: 25, balconies: 2, color: 'd8d8d2', top: 'spire', topColor: '3d4248' }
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
