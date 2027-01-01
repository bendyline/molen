// Takada Castle: The three-tier turret of Takada Castle: black weatherboards with white plaster bands, three grey tiled roofs with white gables, a railed top floor, and a white wall running from it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'takada_castle',
  title: 'Takada Castle',
  anchor: [138.2562839,37.1101168],
  heading: 7,
  description: 'The three-tier turret of Takada Castle: black weatherboards with white plaster bands, three grey tiled roofs with white gables, a railed top floor, and a white wall running from it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e8e5dc', wall2: '2b2825', trim: 'e8e5dc', roof: '4d545d', base: '827a6c', glass: '1c1a18', gold: 'c9a44a' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_drywall', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [8,-4.3,11.6,9.8,-3] },
      y: 1.4,
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 1.1,
        h: 0.38,
        sillAt: 0.26,
        lights: [3,1],
        surround: 'flat',
        frame: 'e8e5dc',
        trim: 'e8e5dc'
      },
      cornice: 'band',
      corniceColor: 'e8e5dc',
      roof: { type: 'hip', pitch: 27, over: 1.4, top: 1.3 }
    },
    {
      of: { rect: [8,-4.3,8.8,7.4,-3] },
      y: 6.6,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 1.1,
        h: 0.3,
        sillAt: 0.56,
        lights: [3,1],
        surround: 'flat',
        frame: 'e8e5dc',
        trim: 'e8e5dc'
      },
      cornice: 'band',
      corniceColor: 'e8e5dc',
      roof: { type: 'hip', pitch: 27, over: 1.4, top: 1.2 }
    },
    {
      of: { rect: [8,-4.3,6.4,5.6,-3] },
      y: 10.6,
      h: 2.8,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 1.1,
        h: 0.26,
        sillAt: 0.62,
        lights: [3,1],
        surround: 'flat',
        frame: 'e8e5dc',
        trim: 'e8e5dc'
      },
      cornice: 'band',
      corniceColor: 'e8e5dc',
      roof: { type: 'irimoya', rise: 2.7, over: 1.4, lift: 0.45, gablet: 0.55, gableColor: 'e8e5dc' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [8,-4.3,12.4,10.6,-3] }, h: 1.4, inset: 0.3, slot: 'base' },
    { t: 'gable', mass: 0, edge: 0, w: 7, h: 0.2, rise: 2.3800000000000003, out: 0.6 },
    { t: 'gable', mass: 0, edge: 2, w: 6, h: 0.2, rise: 2.04, out: 0.6 },
    { t: 'gable', mass: 1, edge: 1, w: 4.6, h: 0.2, rise: 1.564, out: 0.6 },
    { t: 'gable', mass: 1, edge: 3, w: 4.6, h: 0.2, rise: 1.564, out: 0.6 },
    { t: 'relief', mass: 0, edge: 0, w: 11.4, y: 2.9, h: 1.1, d: 0.08, color: 'e8e5dc' },
    { t: 'relief', mass: 0, edge: 1, w: 9.6, y: 2.9, h: 1.1, d: 0.08, color: 'e8e5dc' },
    { t: 'relief', mass: 0, edge: 2, w: 11.4, y: 2.9, h: 1.1, d: 0.08, color: 'e8e5dc' },
    { t: 'relief', mass: 0, edge: 3, w: 9.6, y: 2.9, h: 1.1, d: 0.08, color: 'e8e5dc' },
    { t: 'relief', mass: 0, edge: 0, w: 11.4, y: 0.5, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 0, edge: 1, w: 9.600000000000001, y: 0.5, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 0, edge: 2, w: 11.4, y: 0.5, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 0, edge: 3, w: 9.600000000000001, y: 0.5, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 1, edge: 0, w: 8.600000000000001, y: 1.2, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 1, edge: 1, w: 7.2, y: 1.2, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 1, edge: 2, w: 8.600000000000001, y: 1.2, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 1, edge: 3, w: 7.2, y: 1.2, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 2, edge: 0, w: 6.2, y: 1.5, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 2, edge: 1, w: 5.3999999999999995, y: 1.5, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 2, edge: 2, w: 6.2, y: 1.5, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'relief', mass: 2, edge: 3, w: 5.3999999999999995, y: 1.5, h: 0.28, d: 0.1, color: 'e8e5dc' },
    { t: 'balcony', mass: 2, edge: 0, w: 7, depth: 0.6, y: 0.2, rail: 'iron', color: '3a2f2a' },
    { t: 'balcony', mass: 2, edge: 1, w: 6.2, depth: 0.6, y: 0.2, rail: 'iron', color: '3a2f2a' },
    { t: 'balcony', mass: 2, edge: 2, w: 7, depth: 0.6, y: 0.2, rail: 'iron', color: '3a2f2a' },
    { t: 'balcony', mass: 2, edge: 3, w: 6.2, depth: 0.6, y: 0.2, rail: 'iron', color: '3a2f2a' },
    { t: 'box', at: [18,0,-5], size: [8,2.2,0.6], color: 'e8e5dc', deg: -3 },
    { t: 'box', at: [18,2.2,-5], size: [8.2,0.3,1.2], color: '4d545d', deg: -3, slot: 'trim' }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
