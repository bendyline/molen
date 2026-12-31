// St Catherine's Castle: St Catherine's Castle above Fowey harbour: a roofless D-shaped gun fort of dark slate rubble, its rounded face to the sea with two storeys of gun openings, and a lower terrace wall behind on the rock.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_catherine_s_castle',
  title: 'St Catherine\'s Castle',
  anchor: [-4.6444878,50.3282449],
  heading: 52,
  description: 'St Catherine\'s Castle above Fowey harbour: a roofless D-shaped gun fort of dark slate rubble, its rounded face to the sea with two storeys of gun openings, and a lower terrace wall behind on the rock.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.5,
    z: -21,
    step: 6,
    nx: 7,
    h: [-1.5,-2.3,-3.1,-4.2,-5.5,-6.6,-7.8,0.5,-0.3,-1.5,-3,-4.3,-5.9,-7.2,2.5,1.4,-0.4,-1.9,-3.8,-5.5,-6.9,4.3,2.4,0.6,-1.4,-3.5,-5.3,-7,5.1,3.1,1,-1.4,-3.6,-5.6,-7.4,5.6,3.6,0.9,-1.6,-4,-6.2,-8,6.1,3.4,0.7,-2,-4.4,-6.7,-8.6,6.1,3.2,0.5,-2.3,-5,-7.1,-8.8]
  }
};

const design = {
  tone: { wall: '7b705e', base: '6b6254', trim: '9a9282' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-6.5,-13],[1,-13.6],[5.4,-12],[8.4,-8.4],[9.4,-3],[8.6,2],[6,4]],
      h: [8,8.6,8.2,8,8.4,7.6,6.8],
      thick: 1.6,
      ragged: 0.05,
      step: 1.3,
      holes: [
        { edge: 1, n: 1, sill: 5.2, w: 1.2, h: 1.2, head: 'flat' },
        { edge: 1, n: 1, sill: 2, w: 1.4, h: 1, head: 'round' },
        { edge: 2, n: 1, sill: 5.2, w: 1.2, h: 1.2, head: 'flat' },
        { edge: 2, n: 1, sill: 2, w: 1.4, h: 1, head: 'round' },
        { edge: 3, n: 1, sill: 5.2, w: 1.2, h: 1.2, head: 'flat' },
        { edge: 3, n: 1, sill: 2, w: 1.4, h: 1, head: 'round' },
        { edge: 4, n: 1, sill: 5.2, w: 1.2, h: 1.2, head: 'flat' },
        { edge: 4, n: 1, sill: 2, w: 1.4, h: 1, head: 'round' },
        { edge: 5, n: 1, sill: 5.2, w: 1.2, h: 1.2, head: 'flat' },
        { edge: 5, n: 1, sill: 2, w: 1.4, h: 1, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[6,4],[-4,3.4],[-8.4,-2],[-6.5,-13]],
      h: [5.6,4.4,5.2,6.8],
      thick: 1.3,
      ragged: 0.16,
      step: 1.3,
      holes: [
        { edge: 0, at: 5, n: 1, sill: 0, w: 1.3, h: 2.6, head: 'pointed' },
        { edge: 2, at: 6, n: 2, bay: 3, sill: 3, w: 0.8, h: 0.9, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[5.6,4],[2.6,7.4],[-2,13],[-5.6,14.6],[-10,14.6],[-9.4,8.6],[-5.8,7.8],[-5.8,4]],
      h: [3,2.6,2.2,1.8,1.8,2.2,2.6,3],
      thick: 1,
      ragged: 0.12
    },
    { t: 'rods', color: 'd8d8d2', lines: [[[-2,0,-4],[-2,13,-4],0.09]] },
    { t: 'box', at: [-1.25,11.4,-4], size: [1.4,1,0.08], color: 'e8e6e0', deg: 0 },
    { t: 'box', at: [-1.25,11.8,-4], size: [1.45,0.2,0.14], color: 'b9322c', deg: 0 },
    { t: 'rock', at: [9,-9], w: 5.6, d: 4.8, h: 3.2, shape: 'crag', seed: 1, rough: 0.1, color: '6d695c' },
    { t: 'rock', at: [10,2], w: 4.76, d: 4.08, h: 2.72, shape: 'crag', seed: 2, rough: 0.1, color: '6d695c' },
    {
      t: 'rock',
      at: [2,-15],
      w: 4.199999999999999,
      d: 3.5999999999999996,
      h: 2.4000000000000004,
      shape: 'crag',
      seed: 3,
      rough: 0.1,
      color: '6d695c'
    }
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
