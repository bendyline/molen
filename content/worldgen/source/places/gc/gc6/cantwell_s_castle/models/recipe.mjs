// Cantwell's Castle: Cantwell’s Castle: the roofless shell of a square limestone tower house in a field, broken at the top with one corner standing higher, holes torn in the walls and ivy over the north west side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cantwell_s_castle',
  title: 'Cantwell\'s Castle',
  anchor: [-7.1950948,52.68247],
  heading: 32,
  description: 'Cantwell’s Castle: the roofless shell of a square limestone tower house in a field, broken at the top with one corner standing higher, holes torn in the walls and ivy over the north west side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8a887e', base: '7b796f' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-4,-4.4],[3.4,-4.5],[3.4,3.5],[-3.9,3.5]],
      h: [15,11.5,14.5,12.5],
      thick: 1.4,
      ragged: 0.14,
      step: 1.1,
      closed: true,
      color: '8a887e',
      holes: [
        { edge: 2, at: 4, sill: 11, w: 0.8, h: 1.7, head: 'flat' },
        { edge: 2, at: 4.8, sill: 7.6, w: 1.5, h: 1.6, head: 'round' },
        { edge: 2, at: 2.6, sill: 6, w: 0.35, h: 0.8 },
        { edge: 2, at: 2.2, sill: 3, w: 0.35, h: 0.8 },
        { edge: 1, at: 4.4, sill: 9, w: 1, h: 1.6, head: 'round' },
        { edge: 1, at: 3.6, sill: 0, w: 1.3, h: 2.4, head: 'pointed' },
        { edge: 0, sill: 5, w: 0.8, h: 1.3 }
      ]
    },
    {
      t: 'wall',
      path: [[3.7,-4.6],[3.7,-2],[1.4,-4.5]],
      h: [18,16.5,16],
      thick: 0.8,
      ragged: 0.05,
      step: 0.8,
      closed: true,
      color: '8a887e'
    },
    { t: 'box', at: [3.9,-0.2,3.6], size: [1.8,2.6,1.6], color: '8a887e', deg: 30 },
    { t: 'ivy', path: [[-4.75,-4.6],[-4.65,3.8]], w: 8.2, h: 14, over: true, seed: 3 },
    { t: 'ivy', path: [[-4.4,-5.25],[1,-5.3]], w: 5, h: 10, seed: 5 }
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
