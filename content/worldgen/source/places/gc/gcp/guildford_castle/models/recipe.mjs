// Guildford Castle: The keep of Guildford Castle on its mound: a tall roofless square tower of tawny Bargate stone and flint with flat corner and middle buttresses, round-headed upper openings, a square Tudor window, a broken top and a metal stair to the first-floor door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'guildford_castle',
  title: 'Guildford Castle',
  anchor: [-0.572417,51.2342722],
  heading: 0.151158,
  description: 'The keep of Guildford Castle on its mound: a tall roofless square tower of tawny Bargate stone and flint with flat corner and middle buttresses, round-headed upper openings, a square Tudor window, a broken top and a metal stair to the first-floor door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a68c5c', base: '8d774f', trim: 'c0a873' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', trim: 'stone_sandstone' },
  masses: [{"of":{"rect":[0.5,0.5,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-6.9,-5.15],[-6.9,5.15],[6.9,5.15],[6.9,-5.15],[-6.9,-5.15]],
      h: [18.2,17,18.6,16,18.2],
      thick: 2.2,
      ragged: 0.08,
      step: 1.3,
      holes: [
        { edge: 0, n: 1, at: 2.3000000000000007, sill: 12.6, w: 1.1, h: 2.2, head: 'round' },
        { edge: 0, n: 1, at: 6.9, sill: 12.6, w: 1.1, h: 2.2, head: 'round' },
        { edge: 2, n: 1, at: 2.3000000000000007, sill: 12.6, w: 1.1, h: 2.2, head: 'round' },
        { edge: 2, n: 1, at: 6.9, sill: 12.6, w: 1.1, h: 2.2, head: 'round' },
        { edge: 1, n: 1, at: 2.95, sill: 12.8, w: 1.1, h: 2.2, head: 'round' },
        { edge: 1, n: 1, at: 9.75, sill: 12.8, w: 1.1, h: 2.2, head: 'round' },
        { edge: 3, n: 1, at: 2.95, sill: 12.8, w: 1.1, h: 2.2, head: 'round' },
        { edge: 3, n: 1, at: 9.75, sill: 12.8, w: 1.1, h: 2.2, head: 'round' },
        { edge: 2, n: 1, at: 2.2, sill: 6.4, w: 2.2, h: 1.5, head: 'flat' },
        { edge: 0, n: 1, at: 2.4, sill: 6, w: 1.4, h: 2.4, head: 'round' },
        { edge: 1, n: 1, at: 2.6, sill: 7, w: 1, h: 1.8, head: 'round' }
      ]
    },
    { t: 'box', at: [-6.85,0,-5.1], size: [2.5,17.6,2.5], color: 'b39a68', deg: 0 },
    { t: 'box', at: [-6.85,0,5.1], size: [2.5,16.6,2.5], color: 'b39a68', deg: 0 },
    { t: 'box', at: [6.85,0,5.1], size: [2.5,18,2.5], color: 'b39a68', deg: 0 },
    { t: 'box', at: [6.85,0,-5.1], size: [2.5,15.6,2.5], color: 'b39a68', deg: 0 },
    { t: 'box', at: [-8,0,0], size: [0.45,15.6,1.9], color: 'b39a68', deg: 0 },
    { t: 'box', at: [0,0,6.25], size: [1.9,15.6,0.45], color: 'b39a68', deg: 0 },
    { t: 'box', at: [8,0,0], size: [0.45,15.6,1.9], color: 'b39a68', deg: 0 },
    { t: 'box', at: [0,0,-6.25], size: [1.9,15.6,0.45], color: 'b39a68', deg: 0 },
    { t: 'box', at: [8.02,6.25,1.85], size: [0.16,0.28,2.7], color: 'd0b886', deg: 0 },
    { t: 'box', at: [8.02,7.85,1.85], size: [0.16,0.28,2.7], color: 'd0b886', deg: 0 },
    { t: 'box', at: [8.02,6.5,0.68], size: [0.14,1.36,0.17], color: 'd0b886', deg: 0 },
    { t: 'box', at: [8.02,6.5,1.45], size: [0.14,1.36,0.17], color: 'd0b886', deg: 0 },
    { t: 'box', at: [8.02,6.5,2.25], size: [0.14,1.36,0.17], color: 'd0b886', deg: 0 },
    { t: 'box', at: [8.02,6.5,3.02], size: [0.14,1.36,0.17], color: 'd0b886', deg: 0 },
    { t: 'prism', of: { rect: [0,0,16.6,13.1,0] }, y: 0, h: 1.8, inset: 0.45, slot: 'base' },
    { t: 'box', at: [-3.6,5.2,-7.35], size: [2.6,0.28,2], color: 'b9bcbc', deg: 0 },
    { t: 'box', at: [-3.6,5.45,-6.33], size: [1.3,2.3,0.18], color: '2c2620', deg: 0 },
    { t: 'box', at: [-3.6,7.75,-6.34], size: [1.7,0.4,0.2], color: 'c0a873', deg: 0 },
    { t: 'box', at: [1.6,0.1,-6.34], size: [1.3,2.3,0.3], color: '6a5238', deg: 0 },
    {
      t: 'rods',
      color: 'b9bcbc',
      lines: [
        [[6.8,0.2,-7.3],[-2.4,5.3,-7.3],0.3],
        [[6.8,1.3,-8.1],[-2.4,6.4,-8.1],0.07],
        [[-2.4,6.4,-8.1],[-4.8,6.4,-8.1],0.07],
        [[-4.8,6.4,-8.1],[-4.8,6.4,-6.5],0.07],
        [[6.8,0.2,-8.1],[6.8,1.3,-8.1],0.04],
        [[5.3,1.03,-8.1],[5.3,2.13,-8.1],0.04],
        [[3.8,1.86,-8.1],[3.8,2.96,-8.1],0.04],
        [[2.3,2.69,-8.1],[2.3,3.79,-8.1],0.04],
        [[0.8,3.52,-8.1],[0.8,4.62,-8.1],0.04],
        [[-0.7,4.35,-8.1],[-0.7,5.45,-8.1],0.04],
        [[-2.2,5.18,-8.1],[-2.2,6.28,-8.1],0.04],
        [[-2.4,0,-8],[-2.4,5.3,-8],0.1],
        [[-4.8,0,-8],[-4.8,5.3,-8],0.1],
        [[2.2,0,-8],[2.2,2.75,-8],0.1]
      ]
    },
    { t: 'wall', path: [[8.5,5.4],[12,5.8]], h: [7,2.4], thick: 1.5, color: 'bab4a2', ragged: 0.3, step: 0.9 }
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
