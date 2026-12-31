// Sudbury Neutrino Observatory: The surface building of SNOLAB, the laboratory of the Sudbury Neutrino Observatory: a flat-roofed block of orange metal panels with long ribbon windows, a taller dark glazed stair tower with a brown brick flank at its left and a low entrance canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sudbury_neutrino_observatory',
  title: 'Sudbury Neutrino Observatory',
  anchor: [-81.2011111,46.475],
  heading: 0,
  description: 'The surface building of SNOLAB, the laboratory of the Sudbury Neutrino Observatory: a flat-roofed block of orange metal panels with long ribbon windows, a taller dark glazed stair tower with a brown brick flank at its left and a low entrance canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b4603a', wall2: '7c5044', trim: '6a625c', roof: '6e6a66', base: '6c625a', glass: '26343e' },
  mat: { wall: 'metal_painted', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [5,-4,30,16,0] },
      h: 13.6,
      floors: 4,
      face: {
        style: 'ribbon',
        h: 0.34,
        w: 2.4,
        bay: 3,
        ribbon: true,
        edge: 1.6,
        rows: { "0": { style: 'modern', bay: 3.4, w: 1.6, h: 0.5 } }
      },
      cornice: 'band',
      corniceColor: '6a4438',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-13.5,-2.5,7.4,13.6,0] },
      y: 0.02,
      h: 16.6,
      floors: 4,
      face: { style: 'curtain', bay: 1.6 },
      cornice: 'band',
      corniceColor: '7c5044',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-19.6,-5,4.8,13,0] },
      y: 0.02,
      h: 17.4,
      slot: 'wall2',
      color: '7c5044',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [21.5,-5,3.4,13,0] },
      y: 0.02,
      h: 14.6,
      slot: 'wall2',
      color: '7c5044',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    { of: { rect: [6,-6,14,8,0] }, y: 13.6, h: 2.2, color: '5c5856', face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: { rect: [-29,-5,14,11,0] },
      y: 0.02,
      h: 7,
      slot: 'wall2',
      color: '8a6450',
      face: { style: 'modern', bay: 4, w: 2, h: 0.4 },
      floors: 2,
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 0, u: 0.2, w: 10, depth: 3.2, y: 3.4, color: '8a4a34' },
    { t: 'door', mass: 0, edge: 0, u: 0.2, w: 2.6, h: 2.8, lights: [2,1] },
    { t: 'box', at: [10,0.9,11], size: [6.2,2.8,0.2], color: 'dfe2e2' },
    { t: 'box', at: [7.4,0,11], size: [0.2,3.9,0.24], color: '2a2c2e' },
    { t: 'box', at: [12.6,0,11], size: [0.2,3.9,0.24], color: '2a2c2e' },
    { t: 'sign', at: [10,11.14], y: 1.8, h: 1.1, text: 'SNOLAB', color: '26343e', w: 5.4 }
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
