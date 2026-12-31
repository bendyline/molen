// Bishop's Palace, Kirkwall: Ruined twelfth-century palace beside St Magnus Cathedral in Kirkwall: a long roofless hall range with broken walls and window openings, and a large round tower at its northwest corner with a square cap house inside the parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bishop_s_palace_kirkwall',
  title: 'Bishop\'s Palace, Kirkwall',
  anchor: [-2.959831,58.9808695],
  heading: -0.21551,
  description: 'Ruined twelfth-century palace beside St Magnus Cathedral in Kirkwall: a long roofless hall range with broken walls and window openings, and a large round tower at its northwest corner with a square cap house inside the parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  tone: { wall: '9c8468', wall2: 'a68a6c', roof: '77756f', trim: 'b39a78', base: '857158', glass: '2e3136', door: '3f342b' },
  mat: {
    wall: 'stone_ashlar',
    wall2: 'stone_sandstone',
    roof: 'stone_ashlar',
    trim: 'stone_sandstone',
    base: 'stone_ashlar'
  },
  masses: [
    {
      of: { circle: [-4.2,-14.15,4.75,20,9] },
      h: 14.6,
      floors: [4,3.6,3.6,3.4],
      face: { style: 'slits', bay: 6, w: 0.55, h: 0.3 },
      base: { h: 1.2, out: 0.3 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-4.2,-14.15,5.6,5.2,5] },
      y: 14.6,
      h: 2.9,
      floors: 1,
      face: { style: 'slits', n: 1, w: 0.6, h: 0.4 },
      cornice: 'none',
      roof: { type: 'gable', dir: 5, pitch: 46, over: 0, verge: 'stepped' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-2.9,-9.6],[-2.9,18.1],[5.1,18.1],[3.95,-13.5],[0.4,-13.5]],
      h: [9.4,7.6,10.4,8.6,9.6],
      thick: 1.35,
      ragged: 0.2,
      step: 1.7,
      holes: [
        { edge: 0, n: 4, bay: 5.6, w: 1, h: 2.2, sill: 4.9, head: 'pointed' },
        { edge: 0, at: 7, n: 2, bay: 12, w: 0.7, h: 1, sill: 1.8, head: 'flat' },
        { edge: 0, at: 16.5, w: 1.3, h: 2.3, sill: 0, head: 'round' },
        { edge: 1, w: 1.5, h: 3.2, sill: 3.2, head: 'pointed' },
        { edge: 2, n: 4, bay: 6.6, w: 1, h: 2.2, sill: 4.9, head: 'flat' },
        { edge: 2, at: 10, n: 2, bay: 13, w: 0.6, h: 1, sill: 1.6, head: 'flat' },
        { edge: 3, w: 1.1, h: 2, sill: 5, head: 'flat' }
      ]
    },
    { t: 'box', at: [-3.95,0,2.5], size: [0.9,4.6,1.3], slot: 'wall2', color: '9a8064' },
    { t: 'box', at: [-3.95,0,8.5], size: [0.9,4.6,1.3], slot: 'wall2', color: '9a8064' },
    { t: 'box', at: [-3.95,0,14.5], size: [0.9,4.6,1.3], slot: 'wall2', color: '9a8064' },
    { t: 'wall', path: [[-2.4,6.2],[4.3,6.2]], h: [5.6,6.6], thick: 1, ragged: 0.45, step: 1.4 }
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
