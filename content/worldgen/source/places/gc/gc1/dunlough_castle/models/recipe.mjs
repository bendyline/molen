// Dunlough Castle: Dunlough Castle at Three Castle Head: three broken square towers of drystone rubble, the largest at the west end, joined by a low ragged wall that runs across the neck of land down to the lake.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dunlough_castle',
  title: 'Dunlough Castle',
  anchor: [-9.82927376,51.48268142],
  heading: -21.80140949,
  description: 'Dunlough Castle at Three Castle Head: three broken square towers of drystone rubble, the largest at the west end, joined by a low ragged wall that runs across the neck of land down to the lake.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -49.7,
    z: -12.6,
    step: 6,
    nx: 18,
    h: [5.3,5.3,5.1,4.9,4.7,4.4,4,3.5,3.1,2.9,2.8,2.9,3,3.1,3.2,3.1,2.7,2.2,3.3,3.5,3.4,3.3,3,2.7,2.3,1.9,1.5,1.5,1.4,1.7,2,2.4,2.7,2.9,2.8,2.6,1.5,1.8,1.8,1.7,1.5,1.1,0.8,0.4,0.1,0.1,0.2,0.7,1.2,1.8,2.3,2.8,3,3.1,-0.3,0.1,0.3,0.3,0,-0.3,-0.6,-0.9,-1,-1.1,-0.7,-0.2,0.6,1.4,2.2,3,3.5,3.9,-1.8,-1.4,-1.2,-1.2,-1.3,-1.6,-1.8,-2.1,-2,-2,-1.4,-0.9,0.1,1.1,2.2,3.1,4,4.7,-3.2,-2.8,-2.4,-2.4,-2.5,-2.7,-2.9,-2.9,-2.9,-2.6,-2,-1.2,0,1.1,2.3,3.5,4.6,5.6]
  }
};

const design = {
  tone: { wall: '8d8574', base: '7f7868' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-29.4,-1.4],[-23.4,-6.1],[-18.6,-0.6],[-23.8,5.3]],
      h: [11.5,13,9,10.5],
      thick: 1.3,
      ragged: 0.14,
      step: 1.2,
      closed: true,
      color: '8d8574',
      holes: [
        { edge: 2, n: 1, bay: 2, sill: 2.2, w: 0.7, h: 1.2, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 5.6, w: 0.8, h: 1.1, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 8.4, w: 0.6, h: 0.9, head: 'flat' },
        { edge: 3, n: 1, bay: 2, sill: 2.2, w: 0.7, h: 1.2, head: 'flat' },
        { edge: 3, n: 1, bay: 2, sill: 5.6, w: 0.8, h: 1.1, head: 'flat' },
        { edge: 3, n: 1, bay: 2, sill: 8.4, w: 0.6, h: 0.9, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[6.8,-1.2],[11.4,-0.8],[11.2,3.1],[6.7,2.9]],
      h: [9.5,7,10,8.5],
      thick: 1.1,
      ragged: 0.14,
      step: 1.2,
      closed: true,
      color: '8d8574',
      holes: [
        { edge: 2, n: 1, bay: 2, sill: 2.5, w: 0.6, h: 1.1, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 6, w: 0.6, h: 0.9, head: 'flat' },
        { edge: 3, n: 1, bay: 2, sill: 2.5, w: 0.6, h: 1.1, head: 'flat' },
        { edge: 3, n: 1, bay: 2, sill: 6, w: 0.6, h: 0.9, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[26.9,-3.3],[31.4,-5.6],[33.5,-0.8],[29,0.8]],
      h: [11,12.5,7.5,9],
      thick: 1.1,
      ragged: 0.14,
      step: 1.2,
      closed: true,
      color: '8d8574',
      holes: [
        { edge: 2, n: 1, bay: 2, sill: 2.5, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 6, w: 0.7, h: 1, head: 'flat' },
        { edge: 3, n: 1, bay: 2, sill: 2.5, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 3, n: 1, bay: 2, sill: 6, w: 0.7, h: 1, head: 'flat' }
      ]
    },
    { t: 'wall', path: [[-45.4,7.9],[-28.6,0.6]], h: [2.4,4], thick: 1.3, ragged: 0.35, step: 1.6, color: '7f7868' },
    {
      t: 'wall',
      path: [[-19.4,-1],[-6,-0.3],[6.9,1]],
      h: [4.6,3,3.6],
      thick: 1.3,
      ragged: 0.4,
      step: 1.6,
      color: '7f7868'
    },
    {
      t: 'wall',
      path: [[11.4,1.2],[18.5,0.8],[27,-2.2]],
      h: [3.8,2.6,3.8],
      thick: 1.3,
      ragged: 0.4,
      step: 1.6,
      color: '7f7868'
    },
    { t: 'wall', path: [[32.8,-2.6],[45.6,-8]], h: [3.6,2], thick: 1.3, ragged: 0.35, step: 1.6, color: '7f7868' }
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
