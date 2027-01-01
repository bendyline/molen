// Lingyan Temple (Jinan): Lingyan Temple, the Thousand Buddha Hall: a long hall of seven bays with red lattice doors and painted bracket sets under one broad hipped roof of green glazed tile, on a stone terrace with steles and steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lingyan_temple_jinan',
  title: 'Lingyan Temple (Jinan)',
  anchor: [116.9780955,36.3632056],
  heading: 0.011789,
  description: 'Lingyan Temple, the Thousand Buddha Hall: a long hall of seven bays with red lattice doors and painted bracket sets under one broad hipped roof of green glazed tile, on a stone terrace with steles and steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-18.9,11.68],[18.85,11.63],[18.89,-11.69],[-18.86,-11.65]]}], parts: [] };

const design = {
  front: 0,
  eastern: 'cn',
  tone: { wall: 'a9785a', wall2: '8a3b2e', roof: '4f7560', trim: '8a3b2e', base: 'b4aa94', glass: '40261e', door: '8a3b2e' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', base: 'stone_limestone' },
  masses: [
    { of: 'plan', h: 1.7, floors: 1, face: 'blank', slot: 'base', cornice: 'none', roof: { type: 'flat' } },
    {
      of: { rect: [0,-1.5,30,16.4,0] },
      y: 1.7,
      h: 6,
      floors: 1,
      face: { style: 'shoji', bay: 4.2, w: 2.9, h: 0.68, sillAt: 0.14, frame: '8a3b2e' },
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      base: { h: 0.4, out: 0.2, color: 'b4aa94' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 33, over: 3, lift: 1, rafters: '8a3b2e', brackets: '3f6670', cap: '3c5c4a' }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 1, edges: [0], depth: 1.2, h: 5.3, bay: 4.2, r: 0.27, roof: 0, color: '8a3b2e' },
    { t: 'box', at: [0,6.5,8.4], size: [2.4,1.1,0.2], color: '1e1c1c' },
    { t: 'box', at: [0,6.75,8.52], size: [1.7,0.6,0.06], color: 'b89440' },
    { t: 'steps', at: [8,12.8], deg: 0, w: 4, h: 1.7, n: 7, out: 0.4, color: 'b4aa94' },
    {
      t: 'boxes',
      at: [[-9,1.7,9.8,1,2.4,0.3,0],[-4.5,1.7,9.8,1,2.4,0.3,0],[-1.6,1.7,9.8,1,2.4,0.3,0],[4.5,1.7,9.8,1,2.4,0.3,0],[12,1.7,9.8,1,2.4,0.3,0]],
      color: '8f9290'
    }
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
