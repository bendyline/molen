// Penrith and Eden Museum: Robinson’s School on Middlegate: a long low cream-rendered house with red sandstone mullioned windows of small leaded panes, a red doorcase with an inscription panel and a dark slate roof with brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'penrith_and_eden_museum',
  title: 'Penrith and Eden Museum',
  anchor: [-2.7541657,54.66575282],
  heading: 53.973,
  description: 'Robinson’s School on Middlegate: a long low cream-rendered house with red sandstone mullioned windows of small leaded panes, a red doorcase with an inscription panel and a dark slate roof with brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6dccb', trim: 'a5654e', roof: '56545a', base: '8a6a5c', glass: '333a40', door: '24282a' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [2.85,2.6999999999999997,16.3,7.2,0] },
      h: 5,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 2.1,
        h: 0.48,
        sillAt: 0.3,
        head: 'flat',
        surround: 'flat',
        lights: [4,3],
        trim: 'a5654e',
        frame: '8a5a48',
        glass: '333a40'
      },
      base: { h: 0.25, out: 0.04, color: '8a6a5c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [0.04999999999999982,-3.85,21.700000000000003,6.3,0] },
      h: 4.5,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.3,
        h: 0.48,
        sillAt: 0.3,
        head: 'flat',
        surround: 'flat',
        lights: [4,3],
        trim: 'a5654e',
        frame: '8a5a48',
        glass: '333a40'
      },
      base: { h: 0.25, out: 0.04, color: '8a6a5c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.25, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'box', at: [8.3,0,6.4], size: [2.1,3.35,0.14], color: 'a5654e', deg: 0 },
    { t: 'box', at: [8.3,0,6.5], size: [1.15,2.35,0.08], color: '24282a', deg: 0 },
    { t: 'box', at: [8.3,2.6,6.5], size: [1.7,0.55,0.08], color: 'c08a72', deg: 0 },
    { t: 'box', at: [10.15,1.1,6.4], size: [0.9,1.3,0.12], deg: 0, slot: 'glass' },
    { t: 'box', at: [-0.5,2.45,6.36], size: [3,0.14,0.1], color: 'a5654e', deg: 0, near: 1 },
    { t: 'box', at: [2.4,2.45,6.36], size: [3,0.14,0.1], color: 'a5654e', deg: 0, near: 1 },
    { t: 'box', at: [-5.38,2.9,2.7], size: [0.14,2.2,2.9], color: 'a5654e', deg: 0 },
    { t: 'box', at: [-5.48,3.05,1.85], size: [0.08,1.9,0.68], deg: 0, slot: 'glass' },
    { t: 'box', at: [-5.48,3.05,2.7], size: [0.08,1.9,0.68], deg: 0, slot: 'glass' },
    { t: 'box', at: [-5.48,3.05,3.5500000000000003], size: [0.08,1.9,0.68], deg: 0, slot: 'glass' },
    { t: 'box', at: [-5.4,0.9,1.7], size: [0.14,1.4,1.7], deg: 0, slot: 'glass' },
    { t: 'box', at: [-5.4,0.9,3.8], size: [0.14,1.4,1.7], deg: 0, slot: 'glass' },
    { t: 'chimneys', at: [[2.6,2.7,9.2,1.6,0.8],[-5,2.7,8.6,0.8,1.2],[9.8,-3.8,8,0.8,1.1]], color: '8d5b47', pots: true }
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
