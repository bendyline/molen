// Ghent City Museum: STAM, the Ghent City Museum on the Bijloke site: the red brick Gothic abbey and convent ranges with steep roofs and stepped gables round their cloisters, and the white glazed entrance wing added in 2010.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ghent_city_museum',
  title: 'Ghent City Museum',
  anchor: [3.71684699,51.04416268],
  heading: -77.32,
  description: 'STAM, the Ghent City Museum on the Bijloke site: the red brick Gothic abbey and convent ranges with steep roofs and stepped gables round their cloisters, and the white glazed entrance wing added in 2010.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8f5a46', trim: 'c9bda2', roof: '5a5453', base: '8d8578', glass: '33424c', door: '4a3426' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [29,40.5,48,13,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.56, lights: [2,4], trim: 'c9bda2', frame: 'ddd6c4' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 0, verge: 'stepped', over: 0.2, gableColor: '8f5a46', maxGable: 20 }
    },
    {
      of: { rect: [46,20,13,30,0] },
      h: 9.4,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.56, lights: [2,4], trim: 'c9bda2', frame: 'ddd6c4' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 90, verge: 'stepped', over: 0.2, gableColor: '8f5a46', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [19,24,12.6,22,0] },
      h: 9.2,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.56, lights: [2,4], trim: 'c9bda2', frame: 'ddd6c4' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 90, verge: 'stepped', over: 0.2, gableColor: '8f5a46', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [32,-2.5,40,12,0] },
      h: 7.2,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.56, lights: [2,4], trim: 'c9bda2', frame: 'ddd6c4' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 0, verge: 'stepped', over: 0.2, gableColor: '8f5a46', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [-9,-36,30,12,0] },
      h: 8,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.56, lights: [2,4], trim: 'c9bda2', frame: 'ddd6c4' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 0, verge: 'stepped', over: 0.2, gableColor: '8f5a46', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [15,-26,17,31,0] },
      h: 8,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.56, lights: [2,4], trim: 'c9bda2', frame: 'ddd6c4' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 90, verge: 'stepped', over: 0.2, gableColor: '8f5a46', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [-26,-8,16,34,0] },
      h: 7,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.56, lights: [2,4], trim: 'c9bda2', frame: 'ddd6c4' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 90, verge: 'stepped', over: 0.2, gableColor: '8f5a46', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [-47,-27,7.6,39,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.56, lights: [2,4], trim: 'c9bda2', frame: 'ddd6c4' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 90, verge: 'stepped', over: 0.2, gableColor: '8f5a46', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [-29,12,26,11.6,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.56, lights: [2,4], trim: 'c9bda2', frame: 'ddd6c4' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 0, verge: 'stepped', over: 0.2, gableColor: '8f5a46', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [-22.6,39.5,45,12.6,0] },
      y: 0.02,
      h: 10.6,
      floors: 2,
      face: { style: 'curtain', bay: 5.6, h: 0.5, frame: 'f2f2ee', rows: { "0": { style: 'curtain', h: 0.82, bay: 2.8 } } },
      slot: 'wall2',
      color: 'edece7',
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5, color: '8c8e8c' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edges: [1], y: 9.9, w: 3, h: 5, head: 'pointed', lights: [3,5], color: 'c9bda2' },
    { t: 'window', mass: 1, edges: [0], y: 9.6, w: 2.6, h: 4.4, head: 'pointed', lights: [3,5], color: 'c9bda2' },
    { t: 'sign', mass: 9, edge: 0, text: 'STAM\nSTADSMUSEUM GENT', h: 1, y: 6.7, color: '23282c', w: 20 },
    { t: 'turret', mass: 0, corner: 1, w: 2.6, h: 14 }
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
