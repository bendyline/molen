// Tampere Market Hall: Market hall of 1901 with a cream rendered front over rough granite: a high stepped middle gable with orange fields, a great arched window over the door and a row of arched windows on each side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tampere_market_hall',
  title: 'Tampere Market Hall',
  anchor: [23.75873729,61.49695389],
  heading: 79.695,
  description: 'Market hall of 1901 with a cream rendered front over rough granite: a high stepped middle gable with orange fields, a great arched window over the door and a row of arched windows on each side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'd8ccb0', wall2: 'c0704a', trim: 'e6e0d0', roof: '57534f', base: '8d8880', glass: '3a474e', door: '6a3f26' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'metal_standing_seam', base: 'stone_granite' },
  ground: false,
  masses: [
    {
      of: { ring: [[35,-19.8],[35,17.5],[41.2,17.5],[41.2,-19.8]] },
      h: 8.4,
      floors: [3.6,4.8],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 3,
        h: 0.72,
        surround: 'arch',
        frame: 'e6e0d0',
        lights: [4,3],
        rows: { "0": { head: 'flat', w: 1.3, h: 0.4, surround: 'flat', lights: [2,2] } }
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 14, dir: 0, maxGable: 45, over: 0.3 }
    },
    {
      of: { ring: [[-38.4,-16.6],[-38.4,14],[35,14],[35,-16.6]] },
      h: 8.1,
      floors: [3.6,4.5],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 3,
        h: 0.72,
        surround: 'arch',
        frame: 'e6e0d0',
        lights: [4,3],
        rows: { "0": { head: 'flat', w: 1.3, h: 0.4, surround: 'flat', lights: [2,2] } }
      },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 17, dir: 0, maxGable: 34, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'front',
      edge: 2,
      shape: [[0,1],[0.07,0.97],[0.12,0.86],[0.2,0.84],[0.22,0.66],[0.3,0.6],[1,0.14]],
      w: 37.2,
      h: 7.6,
      thick: 0.6
    },
    { t: 'relief', edge: 2, y: 0.02, w: 37, h: 3.3, d: 0.14, slot: 'base', color: '8d8880' },
    { t: 'relief', edge: 2, y: 3.32, w: 37.2, h: 0.3, d: 0.3, color: 'e6e0d0' },
    { t: 'relief', edge: 2, x: 3.0000000000000018, y: 1.2, w: 1.3, h: 1.4, d: 0.22, slot: 'glass', color: '3a474e' },
    { t: 'relief', edge: 2, x: 6.600000000000001, y: 1.2, w: 1.3, h: 1.4, d: 0.22, slot: 'glass', color: '3a474e' },
    { t: 'relief', edge: 2, x: 10.200000000000001, y: 1.2, w: 1.3, h: 1.4, d: 0.22, slot: 'glass', color: '3a474e' },
    { t: 'relief', edge: 2, x: 13.600000000000001, y: 1.2, w: 1.3, h: 1.4, d: 0.22, slot: 'glass', color: '3a474e' },
    { t: 'relief', edge: 2, x: 23.6, y: 1.2, w: 1.3, h: 1.4, d: 0.22, slot: 'glass', color: '3a474e' },
    { t: 'relief', edge: 2, x: 27, y: 1.2, w: 1.3, h: 1.4, d: 0.22, slot: 'glass', color: '3a474e' },
    { t: 'relief', edge: 2, x: 30.6, y: 1.2, w: 1.3, h: 1.4, d: 0.22, slot: 'glass', color: '3a474e' },
    { t: 'relief', edge: 2, x: 34.2, y: 1.2, w: 1.3, h: 1.4, d: 0.22, slot: 'glass', color: '3a474e' },
    { t: 'relief', edge: 2, x: 3.6000000000000014, y: 3.65, w: 3.4, h: 0.8, d: 0.12, color: 'c0704a' },
    { t: 'window', edge: 2, x: 3.6000000000000014, y: 4.6, w: 3.1, h: 2.8, head: 'round' },
    { t: 'relief', edge: 2, x: 7.700000000000001, y: 3.65, w: 3.4, h: 0.8, d: 0.12, color: 'c0704a' },
    { t: 'window', edge: 2, x: 7.700000000000001, y: 4.6, w: 3.1, h: 3.2, head: 'round' },
    { t: 'relief', edge: 2, x: 11.8, y: 3.65, w: 3.4, h: 0.8, d: 0.12, color: 'c0704a' },
    { t: 'window', edge: 2, x: 11.8, y: 4.6, w: 3.1, h: 3.2, head: 'round' },
    { t: 'relief', edge: 2, x: 25.400000000000002, y: 3.65, w: 3.4, h: 0.8, d: 0.12, color: 'c0704a' },
    { t: 'window', edge: 2, x: 25.400000000000002, y: 4.6, w: 3.1, h: 3.2, head: 'round' },
    { t: 'relief', edge: 2, x: 29.5, y: 3.65, w: 3.4, h: 0.8, d: 0.12, color: 'c0704a' },
    { t: 'window', edge: 2, x: 29.5, y: 4.6, w: 3.1, h: 3.2, head: 'round' },
    { t: 'relief', edge: 2, x: 33.6, y: 3.65, w: 3.4, h: 0.8, d: 0.12, color: 'c0704a' },
    { t: 'window', edge: 2, x: 33.6, y: 4.6, w: 3.1, h: 2.8, head: 'round' },
    { t: 'window', edge: 2, y: 6.4, w: 4.8, h: 5.4, head: 'segment' },
    { t: 'window', edge: 2, x: 15.000000000000002, y: 4.4, w: 1.7, h: 6, head: 'round' },
    { t: 'window', edge: 2, x: 22.200000000000003, y: 4.4, w: 1.7, h: 6, head: 'round' },
    { t: 'window', edge: 2, y: 3.75, w: 4.2, h: 2.2, head: 'round' },
    { t: 'door', edge: 2, w: 3.4, h: 3.2, surround: 'flat', color: '6a3f26' },
    { t: 'relief', edge: 2, y: 11.95, w: 6, h: 1.5, d: 0.16, color: 'c0704a' },
    { t: 'relief', edge: 2, y: 13.6, w: 8.4, h: 0.5, d: 0.16, color: 'c0704a' },
    { t: 'relief', edge: 2, x: 16, y: 14.1, w: 0.7, h: 1.2, d: 0.16, color: 'c0704a' },
    { t: 'relief', edge: 2, x: 17.3, y: 14.1, w: 0.7, h: 1.2, d: 0.16, color: 'c0704a' },
    { t: 'relief', edge: 2, x: 18.6, y: 14.1, w: 0.7, h: 1.2, d: 0.16, color: 'c0704a' },
    { t: 'relief', edge: 2, x: 19.900000000000002, y: 14.1, w: 0.7, h: 1.2, d: 0.16, color: 'c0704a' },
    { t: 'relief', edge: 2, x: 21.200000000000003, y: 14.1, w: 0.7, h: 1.2, d: 0.16, color: 'c0704a' },
    { t: 'rose', edge: 2, x: 7.600000000000001, y: 9, r: 0.8, petals: 8 },
    { t: 'rose', edge: 2, x: 29.6, y: 9, r: 0.8, petals: 8 },
    { t: 'relief', edge: 2, x: 12.600000000000001, y: 3.6, w: 0.6, h: 9.2, d: 0.35, color: 'e6e0d0' },
    { t: 'relief', edge: 2, x: 24.6, y: 3.6, w: 0.6, h: 9.2, d: 0.35, color: 'e6e0d0' }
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
