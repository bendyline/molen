// Diocese of Raleigh: Sacred Heart Cathedral on Hillsborough Street in Raleigh: a small rough granite church with a steep front gable holding three round-headed windows, and an eight-sided corner turret with a pointed roof and cross beside the arched door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'diocese_of_raleigh',
  title: 'Diocese of Raleigh',
  anchor: [-78.64195095,35.78081341],
  heading: 3,
  description: 'Sacred Heart Cathedral on Hillsborough Street in Raleigh: a small rough granite church with a steep front gable holding three round-headed windows, and an eight-sided corner turret with a pointed roof and cross beside the arched door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8b7d68', trim: 'a2947c', roof: '5d5c5c', base: '75695a', glass: '33393f', door: '4a241e' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-0.4,-0.3,13.4,27.6,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.9, h: 0.72, sillAt: 0.18, lights: [2,3], surround: 'arch', frame: 'b9ad96' },
      faces: { "0": 'blank' },
      base: { h: 1, out: 0.2 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 43, dir: 90, over: 0.35, verge: 'coped' }
    },
    {
      of: { rect: [0,-6.3,19,8.6,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.9, h: 0.72, sillAt: 0.18, lights: [2,3], surround: 'arch', frame: 'b9ad96' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.3, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [6.6,12.6],
      r: 2.5,
      n: 8,
      h: 11.6,
      y: 0.02,
      stages: [2.2,1],
      shrink: 0.92,
      belfry: { n: 1, w: 0.7, h: 0.55, head: 'round' },
      top: 'cone',
      topH: 5,
      topColor: '5d5c5c',
      finial: 'cross',
      finialH: 1.8,
      quoins: false
    },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      x: 8.6,
      w: 4.4,
      h: 5.4,
      d: 1,
      doorW: 2.4,
      doorH: 3.8,
      rise: 1.4,
      roofColor: 'a2947c'
    },
    { t: 'window', mass: 0, edge: 0, x: 3.3, y: 6.6, w: 1.2, h: 2.2, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 5.6, y: 7.1, w: 1.2, h: 2.7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 7.8999999999999995, y: 6.6, w: 1.2, h: 2.2, head: 'round' },
    { t: 'box', at: [1.8,6,13.9], size: [0.55,1.7,0.4], color: 'e6e2d8', deg: 0 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4, w: 0.7, d: 0.6, h: 5.6 },
    { t: 'window', mass: 0, edge: 0, x: 2.6, y: 1.6, w: 0.8, h: 2 },
    { t: 'buttresses', mass: 0, edges: [0], n: 2, w: 1, d: 0.7, h: 6 }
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
