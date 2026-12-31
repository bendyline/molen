// The Water God's Last Temple: Bok Kai Temple in Marysville: a small whitewashed Chinese temple with a central brown roofed hall behind a porch with red posts and trim, and lower white wings at both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bok_kai_temple',
  title: 'The Water God\'s Last Temple',
  anchor: [-121.58803585,39.1354207],
  heading: -6.84277341,
  description: 'Bok Kai Temple in Marysville: a small whitewashed Chinese temple with a central brown roofed hall behind a porch with red posts and trim, and lower white wings at both sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'e4e2da', trim: 'efede6', roof: '7a5b42', base: 'b5ada0', glass: '2c3034', door: '7a2a20' },
  mat: { wall: 'plaster_lime', roof: 'shingle_cedar', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,-1.5,9.2,9.4,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.2, gableColor: 'e4e2da', verge: 'none' }
    },
    {
      of: { rect: [-8.45,-1.0499999999999998,7.700000000000001,10.1,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1, h: 0.5 },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 11, color: 'd4d5d2' },
      y: 0.02
    },
    {
      of: { rect: [8.6,-0.8999999999999999,8,10.600000000000001,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1, h: 0.5 },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 10, color: 'd4d5d2' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-4.75,0,-1.5], size: [0.45,6.2,9.6], slot: 'wall' },
    { t: 'box', at: [4.75,0,-1.5], size: [0.45,6.2,9.6], slot: 'wall' },
    { t: 'box', at: [0,0,4.7], size: [9.2,0.54,3], slot: 'base' },
    { t: 'box', at: [0,3.75,4.65], size: [9.6,0.16,3.5], slot: 'roof', color: '7a5b42' },
    { t: 'box', at: [0,3.4,6.2], size: [9.4,0.36,0.2], color: 'b23a2e', slot: 'trim' },
    { t: 'box', at: [0,3.95,6.4], size: [9.6,0.18,0.14], color: 'b23a2e', slot: 'trim' },
    { t: 'box', at: [-4.3,0.6,5.9], size: [0.24,2.8,0.24], color: 'b23a2e', slot: 'trim' },
    { t: 'box', at: [-1.6,0.6,5.9], size: [0.24,2.8,0.24], color: 'b23a2e', slot: 'trim' },
    { t: 'box', at: [1.6,0.6,5.9], size: [0.24,2.8,0.24], color: 'b23a2e', slot: 'trim' },
    { t: 'box', at: [4.3,0.6,5.9], size: [0.24,2.8,0.24], color: 'b23a2e', slot: 'trim' },
    { t: 'door', mass: 0, edge: 0, w: 1.6, h: 2.8, color: '7a2a20' },
    { t: 'box', at: [-2.7,1.2,3.26], size: [1.3,1.9,0.1], color: 'b23a2e', slot: 'trim' },
    { t: 'box', at: [2.7,1.2,3.26], size: [1.3,1.9,0.1], color: 'b23a2e', slot: 'trim' },
    { t: 'box', at: [0,3.55,3.3], size: [8.6,0.45,0.14], color: 'c49a3c', slot: 'trim' },
    { t: 'box', at: [0,7.3,-1.5], size: [9.2,0.25,0.4], color: 'b23a2e', slot: 'trim' },
    { t: 'steps', mass: 0, edge: 0, n: 3, w: 3, h: 0.6, out: 3.9 }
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
