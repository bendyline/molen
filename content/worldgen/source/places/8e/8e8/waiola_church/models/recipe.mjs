// Waiola Church: Waiola Church in Lahaina as it stood before the 2023 fire: a low cream church with a steep dark roof whose front gable flares out at the feet, a large cross on it, small cross gables along the side and a slim lantern steeple.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'waiola_church',
  title: 'Waiola Church',
  anchor: [-156.6733244,20.8694537],
  heading: 0.415531,
  description: 'Waiola Church in Lahaina as it stood before the 2023 fire: a low cream church with a steep dark roof whose front gable flares out at the feet, a large cross on it, small cross gables along the side and a slim lantern steeple.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'ded3a6', trim: 'ece4c4', roof: '473d39', base: '8a857c', glass: '2e353c', door: '3c2c22' },
  mat: { wall: 'stucco', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0,-0.9,9.6,18,90] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 3, w: 1.8, h: 0.6, frame: '5a4638' },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', rise: 6.6, dir: 180, over: 0.4, gables: [0,2] }
    },
    {
      of: { rect: [-0.6,4.35,3.5,2.9,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 1.7, w: 1.1, h: 0.65, frame: '5a4638' },
      base: false,
      cornice: 'none',
      y: 0.02,
      roof: { type: 'gable', rise: 3, dir: 90, over: 0.3, gables: [0] }
    },
    {
      of: { rect: [3.6,4.35,3.5,2.9,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 1.7, w: 1.1, h: 0.65, frame: '5a4638' },
      base: false,
      cornice: 'none',
      y: 0.02,
      roof: { type: 'gable', rise: 3, dir: 90, over: 0.3, gables: [0] }
    },
    {
      of: { rect: [-6.6,0,1.6,1.6,0] },
      y: 8.4,
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      color: '6a5548',
      corniceColor: 'ece4c4',
      roof: { type: 'none' }
    },
    {
      of: { circle: [-6.6,0,0.75,8] },
      y: 11.3,
      h: 1.7,
      floors: 1,
      face: { style: 'slits', bay: 0.6, w: 0.3, h: 0.7 },
      color: 'ece4c4',
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 1.7, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.1,0.9],[0.42,0.55],[0.7,0.27],[0.86,0.12],[1,0.09]],
      w: 12.6,
      h: 7,
      thick: 0.4,
      out: 0.2
    },
    { t: 'box', at: [-9.56,4.3,0], size: [0.12,3.9,0.26], color: '4a3a30', deg: 0 },
    { t: 'box', at: [-9.57,6.7,0], size: [0.14,0.26,1.7], color: '4a3a30', deg: 0 },
    { t: 'door', mass: 0, edge: 0, w: 2.4, h: 2.45, color: '3c2c22' },
    { t: 'canopy', mass: 0, edge: 0, w: 3.6, depth: 1.3, y: 2.7, color: '5a463a' },
    { t: 'window', mass: 0, edge: 0, x: 1.0999999999999996, y: 0.9, w: 0.65, h: 0.65 },
    { t: 'window', mass: 0, edge: 0, x: 1.0999999999999996, y: 1.85, w: 0.65, h: 0.5 },
    { t: 'window', mass: 0, edge: 0, x: 2.5, y: 0.9, w: 0.65, h: 0.65 },
    { t: 'window', mass: 0, edge: 0, x: 2.5, y: 1.85, w: 0.65, h: 0.5 },
    { t: 'window', mass: 0, edge: 0, x: 7.1, y: 0.9, w: 0.65, h: 0.65 },
    { t: 'window', mass: 0, edge: 0, x: 7.1, y: 1.85, w: 0.65, h: 0.5 },
    { t: 'window', mass: 0, edge: 0, x: 8.5, y: 0.9, w: 0.65, h: 0.65 },
    { t: 'window', mass: 0, edge: 0, x: 8.5, y: 1.85, w: 0.65, h: 0.5 },
    { t: 'finial', at: [-6.6,0], y: 14.5, kind: 'spire', h: 2.2, color: '3c3532' },
    { t: 'box', at: [-2.4,0,5.95], size: [0.24,3.2,0.24], color: 'ece4c4', deg: 0 },
    { t: 'box', at: [1.5,0,5.95], size: [0.24,3.2,0.24], color: 'ece4c4', deg: 0 },
    { t: 'box', at: [5.4,0,5.95], size: [0.24,3.2,0.24], color: 'ece4c4', deg: 0 }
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
