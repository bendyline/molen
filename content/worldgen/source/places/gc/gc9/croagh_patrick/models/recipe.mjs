// Croagh Patrick: Saint Patrick's Oratory on the bare summit of Croagh Patrick, the small white chapel of 1905 where the pilgrims' path ends: whitewashed walls, a gray slate roof and a porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'croagh_patrick',
  title: 'Croagh Patrick',
  anchor: [-9.65991,53.7599925],
  heading: 0.28328,
  description: 'Saint Patrick\'s Oratory on the bare summit of Croagh Patrick, the small white chapel of 1905 where the pilgrims\' path ends: whitewashed walls, a gray slate roof and a porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.73,6.15],[4.64,-6.19],[-4.74,-6.16],[-4.82,6.13]]}], parts: [] };

const design = {
  front: 0,
  bury: 2.5,
  tone: { wall: 'eeece5', trim: 'dcdad2', roof: '5c6066', base: 'bdbab1', glass: '3b454c', door: '4d5a52' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'slate', base: 'stone_drywall', door: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 3.7,
      floors: 1,
      face: { style: 'lancet', bay: 3.1, w: 0.75, h: 0.5, surround: 'flat', lights: [1,3] },
      base: { h: 0.5, out: 0.1 },
      cornice: 'simple',
      corniceScale: 0.6,
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.22, verge: 'coped' }
    },
    {
      of: { rect: [0,7.3,3.6,2.6,0] },
      h: 2.6,
      floors: 1,
      face: { style: 'cottage', n: 0, bay: 9 },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      base: { h: 0.4, out: 0.06 },
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [6.2,-2.8,3.2,5.2,0] },
      h: 2.5,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 0.7 },
      roof: { type: 'shed', down: 90, pitch: 12, over: 0.15 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.2, h: 2.1, head: 'pointed' },
    { t: 'finial', at: [0,6.9,6], h: 1, kind: 'cross', color: 'cfccc3' },
    { t: 'box', at: [0,5.2,6.12], size: [0.7,1.1,0.16], slot: 'glass', color: '46525a', near: 2 },
    {
      t: 'wall',
      path: [[-7.6,10],[-8.2,1],[-7.4,-8.6],[2.5,-9.4]],
      h: 0.8,
      thick: 0.7,
      color: '8f8a80',
      slot: 'base',
      ragged: 0.35,
      step: 1.1
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
