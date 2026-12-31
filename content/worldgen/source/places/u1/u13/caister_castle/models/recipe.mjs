// Caister Castle: A ruined brick castle in a moat: one very tall slender great tower with a stair turret rising above it at a corner, broken walls with window openings round a grass court and a rounded corner bastion.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'caister_castle',
  title: 'Caister Castle',
  anchor: [1.70160383,52.65040119],
  heading: -21,
  description: 'A ruined brick castle in a moat: one very tall slender great tower with a stair turret rising above it at a corner, broken walls with window openings round a grass court and a rounded corner bastion.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a68272', wall2: '98786a', trim: 'c4b49c', base: '8c7a6a', glass: '1c1a18' },
  mat: { wall: 'brick', wall2: 'brick', base: 'stone_drywall', trim: 'stone_limestone' },
  masses: [
    {
      of: { circle: [-16,-15,4.1,16,0] },
      h: 26,
      floors: 6,
      face: { style: 'arched', bay: 5.2, w: 0.9, h: 0.45, rows: { "0": 'blank' }, glass: '1c1a18' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.9, gap: 0.8, h: 0.8 } }
    },
    {
      of: { circle: [-19.5,-17.5,1.9,8,22.5] },
      h: 30,
      floors: 7,
      face: { style: 'slits', bay: 3, w: 0.35, h: 0.9, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.6, gap: 0.5, h: 0.6 } },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-16.6,-11],[-17,6],[-17.4,20]],
      thick: 1.4,
      h: [11,8,7],
      ragged: 0.3,
      step: 1.4,
      holes: [
        { edge: 0, n: 3, bay: 4.6, w: 1.3, h: 1.9, sill: 1.4, head: 'pointed' },
        { edge: 0, n: 3, bay: 4.6, w: 1.2, h: 1.6, sill: 5.4, head: 'pointed' },
        { edge: 1, n: 3, bay: 4, w: 1.2, h: 1.7, sill: 1.4, head: 'pointed' },
        { edge: 1, n: 3, bay: 4, w: 1, h: 1.3, sill: 4.4, head: 'pointed' }
      ]
    },
    { t: 'wall', path: [[-12,-15.4],[-2,-16],[20,-17]], thick: 1.2, h: [14,5,4], ragged: 0.4, step: 1.3 },
    { t: 'wall', path: [[21,-16],[22,14]], thick: 1.2, h: [4,3], ragged: 0.45, step: 1.3 },
    { t: 'wall', path: [[18,19],[-15,21]], thick: 1.2, h: [3.5,5], ragged: 0.45, step: 1.3 },
    { t: 'wall', path: [[22,14],[23.4,17.4],[21.8,20.4],[18,19]], thick: 1.2, h: [4.6,5.2,5,4], ragged: 0.25, step: 1 },
    {
      t: 'wall',
      closed: true,
      path: [[-19.6,19],[-17.4,17.6],[-15.2,19],[-15.2,22],[-17.4,23.4],[-19.6,22]],
      thick: 0.8,
      h: 8.5,
      ragged: 0.4,
      step: 1
    },
    { t: 'flag', at: [-19.5,-17.5], y: 30.6, h: 3 }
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
