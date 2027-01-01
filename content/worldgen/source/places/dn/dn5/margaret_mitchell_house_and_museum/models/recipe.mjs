// Margaret Mitchell House and Museum: The Margaret Mitchell House in Atlanta: a three-storey red brick house with a dark hipped roof, white porches stacked three high on the Crescent Avenue side and a half-timbered gable over a porch on the Peachtree side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'margaret_mitchell_house_and_museum',
  title: 'Margaret Mitchell House and Museum',
  anchor: [-84.38459242,33.78138847],
  heading: -3.814,
  description: 'The Margaret Mitchell House in Atlanta: a three-storey red brick house with a dark hipped roof, white porches stacked three high on the Crescent Avenue side and a half-timbered gable over a porch on the Peachtree side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9c4a38', trim: 'efece3', roof: '55504e', base: '7e3e32', glass: '37424a', door: 'e8e4d8' },
  mat: { wall: 'brick', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-0.2999999999999998,-1,19.4,14,0] },
      h: 11,
      floors: [3.8,3.6,3.6],
      face: { style: 'georgian', bay: 2.8, w: 1.1, h: 0.6, frame: 'efece3', trim: 'd9cfc0' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'efece3',
      roof: { type: 'hip', pitch: 33, over: 0.7 }
    },
    {
      of: { rect: [-9.3,0,6.6,8,0] },
      h: 11,
      floors: [3.8,3.6,3.6],
      face: { style: 'georgian', bay: 2.2, w: 1.1, h: 0.6, frame: 'efece3', trim: 'd9cfc0' },
      base: { h: 0.9 },
      cornice: 'eaves',
      corniceColor: 'efece3',
      roof: { type: 'gable', pitch: 45, dir: 0, gableColor: 'd9d2c0', over: 0.5, verge: 'board' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [11.2,0.5,-4], size: [3.6,0.35,6], slot: 'trim' },
    { t: 'box', near: 1, at: [12.9,1.8,-4], size: [0.12,0.14,6], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-6.75], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-6.3], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-5.85], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-5.4], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-4.95], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-4.5], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-4.05], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-3.6], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-3.15], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-2.7], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-2.25], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-1.7999999999999998], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-1.3499999999999996], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', at: [11.2,4,-4], size: [3.6,0.35,6], slot: 'trim' },
    { t: 'box', near: 1, at: [12.9,5.3,-4], size: [0.12,0.14,6], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-6.75], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-6.3], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-5.85], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-5.4], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-4.95], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-4.5], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-4.05], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-3.6], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-3.15], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-2.7], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-2.25], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-1.7999999999999998], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-1.3499999999999996], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', at: [11.2,7.5,-4], size: [3.6,0.35,6], slot: 'trim' },
    { t: 'box', near: 1, at: [12.9,8.8,-4], size: [0.12,0.14,6], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-6.75], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-6.3], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-5.85], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-5.4], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-4.95], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-4.5], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-4.05], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-3.6], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-3.15], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-2.7], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-2.25], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-1.7999999999999998], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-1.3499999999999996], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', at: [11.2,11,-4], size: [4,0.45,6.4], slot: 'trim' },
    { t: 'box', at: [12.8,0.85,-6.8], size: [0.32,10.15,0.32], slot: 'trim' },
    { t: 'box', at: [12.8,0.85,-4], size: [0.32,10.15,0.32], slot: 'trim' },
    { t: 'box', at: [12.8,0.85,-1.2], size: [0.32,10.15,0.32], slot: 'trim' },
    { t: 'box', at: [11.2,0.5,2.2], size: [3.6,0.35,6.4], slot: 'trim' },
    { t: 'box', near: 1, at: [12.9,1.8,2.2], size: [0.12,0.14,6.4], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-0.75], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,-0.3], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,0.15000000000000002], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,0.6000000000000001], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,1.05], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,1.5], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,1.9500000000000002], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,2.4], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,2.85], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,3.3], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,3.75], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,4.2], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,4.65], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,0.85,5.1000000000000005], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', at: [11.2,4,2.2], size: [3.6,0.35,6.4], slot: 'trim' },
    { t: 'box', near: 1, at: [12.9,5.3,2.2], size: [0.12,0.14,6.4], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-0.75], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,-0.3], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,0.15000000000000002], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,0.6000000000000001], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,1.05], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,1.5], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,1.9500000000000002], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,2.4], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,2.85], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,3.3], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,3.75], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,4.2], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,4.65], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,4.35,5.1000000000000005], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', at: [11.2,7.5,2.2], size: [3.6,0.35,6.4], slot: 'trim' },
    { t: 'box', near: 1, at: [12.9,8.8,2.2], size: [0.12,0.14,6.4], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-0.75], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,-0.3], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,0.15000000000000002], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,0.6000000000000001], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,1.05], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,1.5], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,1.9500000000000002], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,2.4], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,2.85], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,3.3], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,3.75], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,4.2], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,4.65], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', near: 2, at: [12.9,7.85,5.1000000000000005], size: [0.08,0.95,0.08], slot: 'trim' },
    { t: 'box', at: [11.2,11,2.2], size: [4,0.45,6.800000000000001], slot: 'trim' },
    { t: 'box', at: [12.8,0.85,-0.8], size: [0.32,10.15,0.32], slot: 'trim' },
    { t: 'box', at: [12.8,0.85,2.2], size: [0.32,10.15,0.32], slot: 'trim' },
    { t: 'box', at: [12.8,0.85,5.2], size: [0.32,10.15,0.32], slot: 'trim' },
    {
      t: 'rods',
      slot: 'trim',
      color: '3c3432',
      lines: [
        [[-12.68,11.2,-2],[-12.68,12.9,-2],0.12],
        [[-12.68,11.2,2],[-12.68,12.9,2],0.12],
        [[-12.68,11.2,0],[-12.68,14.3,0],0.12],
        [[-12.68,13,-1.7],[-12.68,13,1.7],0.12]
      ]
    },
    { t: 'veranda', mass: 1, edges: [2], depth: 2.6, h: 3.6, bay: 2.6, r: 0.18, order: 'doric' },
    { t: 'door', mass: 0, edge: 1, w: 1.6, h: 2.8 },
    { t: 'chimneys', at: [[-4,-3,16,1,1,0],[4,2,15.5,1,1,0]] }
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
