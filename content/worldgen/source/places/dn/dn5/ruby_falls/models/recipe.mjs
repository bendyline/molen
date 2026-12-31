// Ruby Falls: The Ruby Falls building on Lookout Mountain: a round crenelled limestone tower grown over with ivy and lettered Ruby Falls in red, a stone wing with a white framed glazed upper floor beside it, and timber wings behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ruby_falls',
  title: 'Ruby Falls',
  anchor: [-85.33935357,35.01892871],
  heading: 237.5288,
  description: 'The Ruby Falls building on Lookout Mountain: a round crenelled limestone tower grown over with ivy and lettered Ruby Falls in red, a stone wing with a white framed glazed upper floor beside it, and timber wings behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 6,
  tone: { wall: '8c8779', wall2: '7d4a3a', trim: 'ecebe4', roof: '56606a', base: '726d62', glass: '33424c', door: '4a3226' },
  mat: { wall: 'stone_drywall', wall2: 'wood_vertical', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [19.5,8,15,18,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'victorian', bay: 2.6, w: 1.1, h: 0.55, head: 'flat', frame: 'e8e6de' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [19.5,8,15.4,18.4,0] },
      y: 6.4,
      h: 3.8,
      slot: 'trim',
      face: { style: 'modern', bay: 2.5, w: 2, h: 0.7, head: 'flat', frame: 'f2f1ea' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [7.5,6,9,20,0] },
      h: 8.2,
      floors: 2,
      face: { style: 'victorian', bay: 2.3, w: 1.1, h: 0.55, head: 'flat', frame: 'e8e6de' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    },
    {
      of: { circle: [11.5,17.5,4.6,16] },
      y: 0.02,
      h: 18.5,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.9, gap: 0.7, h: 0.8 } }
    },
    {
      of: { rect: [-10,-11,25,15,0] },
      h: 6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'shop', bay: 3.2 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.6 }
    },
    {
      of: { rect: [-19,-8,8,17,0] },
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'chalet', bay: 2.8 },
      roof: { type: 'gable', pitch: 45, over: 0.5 }
    }
  ],
  parts: [
    { t: 'ivy', mass: 3, edge: 0, u: 0.5, w: 2.4, h: 13.5, thick: 0.35, color: '425636', seed: 3, over: true },
    { t: 'ivy', mass: 3, edge: 1, u: 0.5, w: 2.4, h: 17, thick: 0.35, color: '425636', seed: 4, over: true },
    { t: 'ivy', mass: 3, edge: 2, u: 0.5, w: 2.4, h: 17, thick: 0.35, color: '425636', seed: 5, over: true },
    { t: 'ivy', mass: 3, edge: 3, u: 0.5, w: 2.4, h: 13.5, thick: 0.35, color: '425636', seed: 6, over: true },
    { t: 'ivy', mass: 3, edge: 4, u: 0.5, w: 2.4, h: 17, thick: 0.35, color: '425636', seed: 7, over: true },
    { t: 'ivy', mass: 3, edge: 5, u: 0.5, w: 2.4, h: 17, thick: 0.35, color: '425636', seed: 8, over: true },
    { t: 'ivy', mass: 3, edge: 6, u: 0.5, w: 2.4, h: 13.5, thick: 0.35, color: '425636', seed: 9, over: true },
    { t: 'ivy', mass: 3, edge: 7, u: 0.5, w: 2.4, h: 17, thick: 0.35, color: '425636', seed: 10, over: true },
    { t: 'ivy', mass: 3, edge: 8, u: 0.5, w: 2.4, h: 17, thick: 0.35, color: '425636', seed: 11, over: true },
    { t: 'ivy', mass: 3, edge: 9, u: 0.5, w: 2.4, h: 13.5, thick: 0.35, color: '425636', seed: 12, over: true },
    { t: 'ivy', mass: 3, edge: 10, u: 0.5, w: 2.4, h: 17, thick: 0.35, color: '425636', seed: 13, over: true },
    { t: 'ivy', mass: 3, edge: 11, u: 0.5, w: 2.4, h: 17, thick: 0.35, color: '425636', seed: 14, over: true },
    { t: 'ivy', mass: 3, edge: 12, u: 0.5, w: 2.4, h: 13.5, thick: 0.35, color: '425636', seed: 15, over: true },
    { t: 'ivy', mass: 3, edge: 13, u: 0.5, w: 2.4, h: 17, thick: 0.35, color: '425636', seed: 16, over: true },
    { t: 'ivy', mass: 3, edge: 14, u: 0.5, w: 2.4, h: 17, thick: 0.35, color: '425636', seed: 17, over: true },
    { t: 'ivy', mass: 3, edge: 15, u: 0.5, w: 2.4, h: 13.5, thick: 0.35, color: '425636', seed: 18, over: true },
    { t: 'sign', text: 'RUBY\nFALLS', at: [13.8,22.5], deg: -27, y: 10.2, h: 1.55, color: 'd8453c', w: 6.5, d: 0.1 },
    { t: 'ivy', mass: 0, edge: 0, u: 0.1, w: 3.5, h: 4.5, color: '425636', seed: 21, over: true },
    { t: 'balustrade', mass: 1, edges: 'all', y: 4.1, h: 1, color: '3c3a36' },
    { t: 'door', mass: 0, edge: 0, u: 0.7, w: 2.4, h: 2.9, head: 'round' },
    { t: 'sign', text: 'RUBY FALLS', mass: 0, edge: 0, u: 0.7, y: 3.3, h: 0.6, color: 'd0342c', board: 'ecebe4' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
