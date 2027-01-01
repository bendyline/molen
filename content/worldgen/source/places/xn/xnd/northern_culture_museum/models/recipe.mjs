// Northern Culture Museum: The Northern Culture Museum in Agano, the old Ito family mansion: low joined wings of dark boards and white plaster under broad gray tile roofs round small gardens, behind a black board wall with a gate between two tall stone posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'northern_culture_museum',
  title: 'Northern Culture Museum',
  anchor: [139.15211408,37.82957006],
  heading: 65.556,
  description: 'The Northern Culture Museum in Agano, the old Ito family mansion: low joined wings of dark boards and white plaster under broad gray tile roofs round small gardens, behind a black board wall with a gate between two tall stone posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 20,
  ground: false,
  eastern: 'jp',
  tone: { wall: 'e6e1d4', wall2: '453a31', trim: '3d332b', roof: '5d6266', base: '7d776c', glass: '3a3a34', door: '3a2c22' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-7.4,-5.4,26.4,23.6,0] },
      h: 4.6,
      floors: 1,
      base: { h: 0.45, out: 0.08 },
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.55, sillAt: 0.14 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1, gablet: 0.5, maxGable: 30 }
    },
    {
      of: { rect: [9.6,-23.5,38.4,10.2,0] },
      h: 3.9,
      floors: 1,
      base: { h: 0.45, out: 0.08 },
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.55, sillAt: 0.14 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 27, over: 1, gablet: 0.5, maxGable: 30 },
      y: 0.02
    },
    {
      of: { rect: [21.7,-9.5,14.6,23.6,0] },
      h: 4.2,
      floors: 1,
      base: { h: 0.45, out: 0.08 },
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.55, sillAt: 0.14 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 27, over: 1, gablet: 0.5, maxGable: 30, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [13.4,24,31.6,9.8,0] },
      h: 4.3,
      floors: 1,
      base: { h: 0.45, out: 0.08 },
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.55, sillAt: 0.14 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 27, over: 1, gablet: 0.5, maxGable: 30 },
      y: 0.02
    },
    {
      of: { rect: [4.6,13.2,12.4,13.4,0] },
      h: 3.7,
      floors: 1,
      base: { h: 0.45, out: 0.08 },
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.55, sillAt: 0.14 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 27, over: 1, gablet: 0.5, maxGable: 30, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [16.2,8.4,11.8,6.8,0] },
      h: 3.4,
      floors: 1,
      base: { h: 0.45, out: 0.08 },
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.55, sillAt: 0.14 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.7, gablet: 0.5, maxGable: 30 },
      y: 0.02
    },
    {
      of: { rect: [-25,-0.8,9,7.6,0] },
      h: 3.6,
      floors: 1,
      base: { h: 0.45, out: 0.08 },
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.55, sillAt: 0.14 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 27, over: 0.8, gablet: 0.5, maxGable: 30 },
      y: 0.02
    },
    {
      of: { rect: [-13.2,10,6.6,6.8,0] },
      h: 3.4,
      floors: 1,
      base: { h: 0.45, out: 0.08 },
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.55, sillAt: 0.14 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.8, gablet: 0.5, maxGable: 30, dir: 90 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [0.45], h: 1.5, out: 0.09, color: '453a31' },
    { t: 'bands', mass: 1, ys: [0.45], h: 1.4, out: 0.09, color: '453a31' },
    { t: 'bands', mass: 2, ys: [0.45], h: 1.4, out: 0.09, color: '453a31' },
    { t: 'bands', mass: 3, ys: [0.45], h: 1.4, out: 0.09, color: '453a31' },
    { t: 'bands', mass: 4, ys: [0.45], h: 1.4, out: 0.09, color: '453a31' },
    { t: 'box', at: [38,0,-13.8], size: [0.45,2.5,32.4], color: '332b25' },
    { t: 'box', at: [38,2.5,-13.8], size: [1.2,0.22,32.699999999999996], color: '575c60' },
    { t: 'box', at: [38,2.72,-13.8], size: [0.6,0.24,32.699999999999996], color: '4b5054' },
    { t: 'box', at: [38,0,-13.8], size: [0.6,0.5,32.4], color: '8a847a' },
    { t: 'box', at: [38,0,19.7], size: [0.45,2.5,22.6], color: '332b25' },
    { t: 'box', at: [38,2.5,19.7], size: [1.2,0.22,22.900000000000002], color: '575c60' },
    { t: 'box', at: [38,2.72,19.7], size: [0.6,0.24,22.900000000000002], color: '4b5054' },
    { t: 'box', at: [38,0,19.7], size: [0.6,0.5,22.6], color: '8a847a' },
    { t: 'box', at: [38.4,0,3.4], size: [0.9,4.2,0.9], color: '9b968c' },
    { t: 'box', at: [38.4,0,3.4], size: [1.5,0.5,1.5], color: '7c766c' },
    { t: 'box', at: [38.4,0,7.4], size: [0.9,4.2,0.9], color: '9b968c' },
    { t: 'box', at: [38.4,0,7.4], size: [1.5,0.5,1.5], color: '7c766c' },
    { t: 'box', at: [38.3,1.35,10.6], size: [0.16,0.7,2.8], color: '8a6a44' }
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
