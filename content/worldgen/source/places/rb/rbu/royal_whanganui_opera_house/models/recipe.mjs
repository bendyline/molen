// Royal Whanganui Opera House: Wooden Victorian theatre of about 1900 in Whanganui, New Zealand: a white weatherboard front with a wide triangular gable and a columned entrance porch, the hall behind it and a tall stage house at the rear.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_whanganui_opera_house',
  title: 'Royal Whanganui Opera House',
  anchor: [175.051787,-39.9346479],
  heading: -0.634355,
  description: 'Wooden Victorian theatre of about 1900 in Whanganui, New Zealand: a white weatherboard front with a wide triangular gable and a columned entrance porch, the hall behind it and a tall stage house at the rear.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 19,
  tone: {
    wall: 'ece6d6',
    wall2: 'd8d2c2',
    roof: '8f9492',
    trim: 'f7f4ea',
    base: 'b5ad9c',
    glass: '36414a',
    door: '6b2a26',
    metal: '8d9294'
  },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'stucco',
    roof: 'metal_standing_seam',
    trim: 'wood_painted_lap',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { rect: [-3.775,-22.05,19.45,12.100000000000001,0] },
      h: 8.4,
      floors: [4.4,4],
      face: {
        style: 'classical',
        bay: 3.2,
        w: 1.15,
        h: 0.56,
        head: 'round',
        surround: 'arch',
        lights: [2,2],
        rows: { "0": { head: 'flat', surround: 'lintel' } }
      },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 6.2, w: 0.6, d: 0.22 },
      roof: { type: 'gable', dir: 90, pitch: 24, maxGable: 24, over: 0.5, verge: 'board', gables: [0,2] }
    },
    {
      of: { rect: [-4,-21.35,24.6,10.5,0] },
      h: 6.8,
      floors: [4.4,2.4],
      face: { style: 'classical', bay: 2.6, w: 1.1, h: 0.5, surround: 'flat', head: 'flat', lights: [2,2] },
      base: { h: 0.5 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-4.5,-9,20.6,16,0] },
      h: 9.4,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 24, maxGable: 24, over: 0.4 }
    },
    {
      of: { rect: [-7.249999999999999,5.75,21.299999999999997,16.3,0] },
      h: 13.6,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [-18.45,1.5999999999999999,2.8999999999999986,8,0] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[3.4,5.9],[3.4,18.4],[27.1,18.5],[27.4,6.1],[19.4,6.1],[19.4,3.8],[14,3.8],[13.8,5.9]] },
      h: 6.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.6, w: 1.8, h: 0.42, surround: 'none' },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      x: 9.65,
      w: 8.2,
      depth: 4.4,
      y: 0.3,
      h: 4.1,
      n: 4,
      r: 0.17,
      order: 'corinthian',
      ped: 0,
      rail: 1,
      steps: 2
    },
    { t: 'door', mass: 0, edge: 2, x: 6.95, y: 0.3, w: 1.7, h: 2.9, lights: [2,2], surround: 'flat' },
    { t: 'door', mass: 0, edge: 2, x: 9.65, y: 0.3, w: 1.7, h: 2.9, lights: [2,2], surround: 'flat' },
    { t: 'door', mass: 0, edge: 2, x: 12.350000000000001, y: 0.3, w: 1.7, h: 2.9, lights: [2,2], surround: 'flat' },
    { t: 'rose', mass: 0, edge: 2, y: 10.2, r: 0.7, petals: 8 },
    { t: 'relief', mass: 0, edge: 2, y: 8.55, w: 9, h: 0.7, d: 0.1, color: 'd8c79a' },
    { t: 'door', mass: 5, edge: 2, u: 0.3, w: 2.6, h: 2.6, lights: [3,1], surround: 'none', color: '46525a' },
    { t: 'door', mass: 4, edge: 3, u: 0.5, w: 1.8, h: 2.4, surround: 'none' }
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
