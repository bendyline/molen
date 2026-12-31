// Scarborough Castle: The great tower of Scarborough Castle on its headland: a tall roofless stone keep with thick broken walls, rows of round-headed openings and its western side fallen.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'scarborough_castle',
  title: 'Scarborough Castle',
  anchor: [-0.38952676,54.28758272],
  heading: 17.52556837,
  description: 'The great tower of Scarborough Castle on its headland: a tall roofless stone keep with thick broken walls, rows of round-headed openings and its western side fallen.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '94816a', trim: 'a8957c', roof: '6e6256', base: '7a6a56', glass: '1a1612' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-7.6,8.4],[7.9,8.1],[7.4,-8.5],[-7.9,-8.2]],
      h: [25,27,24,22],
      thick: 3,
      ragged: 0.14,
      step: 2.4,
      color: '94816a',
      holes: [
        { edge: 0, at: 4.6, sill: 7, w: 2, h: 3.4, head: 'round' },
        { edge: 0, at: 11, sill: 7, w: 2, h: 3.4, head: 'round' },
        { edge: 0, at: 7.8, sill: 13, w: 3.4, h: 5, head: 'round' },
        { edge: 0, at: 3.6, sill: 13.5, w: 1.4, h: 2.8, head: 'round' },
        { edge: 0, at: 12.2, sill: 13.5, w: 1.4, h: 2.8, head: 'round' },
        { edge: 0, at: 4.4, sill: 19.5, w: 1.7, h: 2.6, head: 'round' },
        { edge: 0, at: 11.2, sill: 19.5, w: 1.7, h: 2.6, head: 'round' },
        { edge: 1, at: 4.6, sill: 7, w: 2, h: 3.4, head: 'round' },
        { edge: 1, at: 11, sill: 7, w: 2, h: 3.4, head: 'round' },
        { edge: 1, at: 7.8, sill: 13, w: 3.4, h: 5, head: 'round' },
        { edge: 1, at: 3.6, sill: 13.5, w: 1.4, h: 2.8, head: 'round' },
        { edge: 1, at: 12.2, sill: 13.5, w: 1.4, h: 2.8, head: 'round' },
        { edge: 1, at: 4.4, sill: 19.5, w: 1.7, h: 2.6, head: 'round' },
        { edge: 1, at: 11.2, sill: 19.5, w: 1.7, h: 2.6, head: 'round' },
        { edge: 2, at: 4.6, sill: 7, w: 2, h: 3.4, head: 'round' },
        { edge: 2, at: 11, sill: 7, w: 2, h: 3.4, head: 'round' },
        { edge: 2, at: 7.8, sill: 13, w: 3.4, h: 5, head: 'round' },
        { edge: 2, at: 3.6, sill: 13.5, w: 1.4, h: 2.8, head: 'round' },
        { edge: 2, at: 12.2, sill: 13.5, w: 1.4, h: 2.8, head: 'round' },
        { edge: 2, at: 4.4, sill: 19.5, w: 1.7, h: 2.6, head: 'round' },
        { edge: 2, at: 11.2, sill: 19.5, w: 1.7, h: 2.6, head: 'round' }
      ]
    },
    { t: 'wall', path: [[-7.9,-8.2],[-7.8,-3]], h: [14], thick: 3, ragged: 0.45, color: '94816a' },
    { t: 'wall', path: [[-7.7,4.4],[-7.6,8.4]], h: [9], thick: 3, ragged: 0.45, color: '94816a' },
    { t: 'box', at: [0,0,9.9], size: [1.6,18,1.6], slot: 'wall', color: '9d8a72' },
    { t: 'box', at: [9.7,0,-0.2], size: [1.6,18,1.6], slot: 'wall', color: '9d8a72' },
    { t: 'box', at: [-0.3,0,-10], size: [1.6,18,1.6], slot: 'wall', color: '9d8a72' },
    { t: 'box', at: [9,0,9.2], size: [2.2,23,2.2], slot: 'wall', color: '9d8a72' },
    { t: 'box', at: [8.5,0,-9.6], size: [2.2,21,2.2], slot: 'wall', color: '9d8a72' },
    { t: 'box', at: [-8.9,0,9.5], size: [2.2,21,2.2], slot: 'wall', color: '9d8a72' },
    { t: 'box', at: [-9.2,0,-9.3], size: [2.2,19,2.2], slot: 'wall', color: '9d8a72' }
  ],
  bury: 1.48
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
