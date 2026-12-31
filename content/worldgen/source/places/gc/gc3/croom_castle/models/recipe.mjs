// Croom Castle: A grey castle house beside the road: a tall battlemented gable block with chimneys, a narrow rendered wing with sash windows, a high stone curtain wall and a low rubble wall before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'croom_castle',
  title: 'Croom Castle',
  anchor: [-8.7197599,52.5171254],
  heading: 159,
  description: 'A grey castle house beside the road: a tall battlemented gable block with chimneys, a narrow rendered wing with sash windows, a high stone curtain wall and a low rubble wall before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[2.51,4.04],[3.08,-3.52],[-3.27,-4.21],[-3.9,3.53]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8b887d', wall2: 'aaa89c', trim: 'c4c0b2', roof: '56585a', base: '75736a', glass: '2e353a', door: '3a2e24' },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', base: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: 3,
      face: 'blank',
      faces: { "3": { style: 'cottage', bay: 4, w: 0.7 } },
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.8, h: 0.8 } }
    },
    {
      of: { rect: [-8,0,8.6,6.8,0] },
      h: 8.6,
      floors: 3,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.8, w: 0.8 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    { of: { rect: [24,-0.5,8,7,0] }, h: 8, floors: 2, face: 'cottage', roof: { type: 'gable', pitch: 32, dir: 0 } }
  ],
  parts: [
    { t: 'chimneys', at: [[-2.4,0,14.2,1.4,0.8],[1.8,0,13.2,1.2,0.8],[-11.6,0,11,1,0.8]] },
    { t: 'wall', path: [[3.4,3.3],[20.2,3]], thick: 0.9, h: 8.4 },
    { t: 'wall', path: [[-1,6.6],[11,7.2],[23,6]], thick: 0.6, h: 2 }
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
