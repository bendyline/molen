// Khedive's Palace: Khedive's Palace (Hidiv Kasri): a cream Art Nouveau hilltop villa with arched ground-floor windows, wide-eaved red tile roofs, an arched entrance under a tiled canopy and a slim white observation tower with tall openings and a capped lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'khedive_s_palace',
  title: 'Khedive\'s Palace',
  anchor: [29.0738519,41.10507619],
  heading: -21.03751103,
  description: 'Khedive\'s Palace (Hidiv Kasri): a cream Art Nouveau hilltop villa with arched ground-floor windows, wide-eaved red tile roofs, an arched entrance under a tiled canopy and a slim white observation tower with tall openings and a capped lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[12.17,-13.88],[4.1,-17.95],[-4.72,-18.21],[-4.98,-15.65],[-16.51,-15.75],[-16.51,-18.89],[-20.36,-18.92],[-20.54,-7.17],[-23.38,-7.3],[-23.88,5.28],[-16.27,5.56],[-16.67,19.14],[-2.51,19.28],[-3.8,16.38],[7.65,16.69],[8.26,18.85],[19.75,18.45],[20.59,15.63],[23.81,15.43],[23.4,3.94],[18.34,3.93],[18.17,-3.14]]
    }
  ],
  parts: []
};

const design = {
  front: 11,
  ground: false,
  tone: { wall: 'ded0ac', trim: 'eee7d2', roof: '9c5640', base: 'b3a68a', glass: '3c4650', door: '5a3a26' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: [4.4,4,3],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.25,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: 'eee7d2',
        frame: '5a4434',
        rows: {
          "0": { style: 'arched', w: 1.7, h: 0.7, head: 'round', surround: 'arch' },
          "2": { h: 0.45, w: 1, surround: 'none' }
        }
      },
      base: { h: 0.8, out: 0.2 },
      courses: [1,2],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 1.2, top: 3.4 }
    },
    {
      of: { rect: [-9.6,20.6,8.6,3,0] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.4 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.8 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 2.8, h: 3.9, head: 'round', surround: 'arch', color: '8a5a34' },
    { t: 'column', at: [-12,22.5], h: 3.6, r: 0.24, color: 'eee7d2' },
    { t: 'column', at: [-7.199999999999999,22.5], h: 3.6, r: 0.24, color: 'eee7d2' },
    { t: 'steps', mass: 1, edge: 0, w: 5, n: 4, h: 0.6, out: 1.8 },
    { t: 'prism', of: { rect: [14.5,-7,5.6,5.6,0] }, y: 0, h: 24, inset: 0.35, slot: 'wall', color: 'ece7da' },
    { t: 'box', at: [14.5,17.2,-4.48], size: [1.5,4.8,0.3], deg: 0, slot: 'glass' },
    { t: 'box', at: [14.5,22,-4.45], size: [0.9,0.5,0.3], deg: 0, slot: 'glass' },
    { t: 'box', at: [14.5,13.2,-4.32], size: [0.8,1.6,0.3], deg: 0, slot: 'glass' },
    { t: 'box', at: [17.02,17.2,-7], size: [1.5,4.8,0.3], deg: -90, slot: 'glass' },
    { t: 'box', at: [17.05,22,-7], size: [0.9,0.5,0.3], deg: -90, slot: 'glass' },
    { t: 'box', at: [17.18,13.2,-7], size: [0.8,1.6,0.3], deg: -90, slot: 'glass' },
    { t: 'box', at: [14.5,17.2,-9.52], size: [1.5,4.8,0.3], deg: -180, slot: 'glass' },
    { t: 'box', at: [14.5,22,-9.55], size: [0.9,0.5,0.3], deg: -180, slot: 'glass' },
    { t: 'box', at: [14.5,13.2,-9.68], size: [0.8,1.6,0.3], deg: -180, slot: 'glass' },
    { t: 'box', at: [11.98,17.2,-7], size: [1.5,4.8,0.3], deg: -270, slot: 'glass' },
    { t: 'box', at: [11.95,22,-7], size: [0.9,0.5,0.3], deg: -270, slot: 'glass' },
    { t: 'box', at: [11.82,13.2,-7], size: [0.8,1.6,0.3], deg: -270, slot: 'glass' },
    { t: 'box', at: [14.5,16.4,-7], size: [5.7,0.45,5.7], color: 'eee7d2', deg: 0 },
    { t: 'box', at: [14.5,23.7,-7], size: [6.6,0.55,6.6], color: 'eee7d2', deg: 0 },
    { t: 'box', at: [11.6,24.25,-7], size: [0.2,0.9,5.9], color: '8d8a80', deg: 0 },
    { t: 'box', at: [14.5,24.25,-9.9], size: [5.5,0.9,0.2], color: '8d8a80', deg: 0 },
    { t: 'box', at: [17.4,24.25,-7], size: [0.2,0.9,5.9], color: '8d8a80', deg: 0 },
    { t: 'box', at: [14.5,24.25,-4.1], size: [5.5,0.9,0.2], color: '8d8a80', deg: 0 },
    { t: 'turned', at: [14.5,-7], slot: 'trim', color: 'ece7da', layers: [[24.2,2],[27.6,2]] },
    { t: 'box', at: [14.5,24.9,-5.01], size: [0.9,2.1,0.3], deg: 0, slot: 'glass' },
    { t: 'box', at: [15.91,24.9,-5.59], size: [0.9,2.1,0.3], deg: -45, slot: 'glass' },
    { t: 'box', at: [16.49,24.9,-7], size: [0.9,2.1,0.3], deg: -90, slot: 'glass' },
    { t: 'box', at: [15.91,24.9,-8.41], size: [0.9,2.1,0.3], deg: -135, slot: 'glass' },
    { t: 'box', at: [14.5,24.9,-8.99], size: [0.9,2.1,0.3], deg: -180, slot: 'glass' },
    { t: 'box', at: [13.09,24.9,-8.41], size: [0.9,2.1,0.3], deg: -225, slot: 'glass' },
    { t: 'box', at: [12.51,24.9,-7], size: [0.9,2.1,0.3], deg: -270, slot: 'glass' },
    { t: 'box', at: [13.09,24.9,-5.59], size: [0.9,2.1,0.3], deg: -315, slot: 'glass' },
    { t: 'turned', at: [14.5,-7], slot: 'trim', color: 'eee7d2', layers: [[27.6,2.6],[28.1,2.6]] },
    { t: 'turned', at: [14.5,-7], slot: 'roof', color: '8a4c3a', layers: [[28.1,2.3],[29,1.6],[29.8,0.1]] },
    { t: 'finial', at: [14.5,-7], y: 29.6, h: 1.8, kind: 'spire' },
    { t: 'chimneys', at: [[-12,-6,16.4,0.9,0.9],[4,8,16.4,0.9,0.9]], color: 'ded0ac' }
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
