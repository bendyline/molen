// Duffus Castle: Duffus Castle: the broken square stone tower on top of a grassed motte, one corner slumped away down the slope, with low remnants and a stretch of bailey wall below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'duffus_castle',
  title: 'Duffus Castle',
  anchor: [-3.36206843,57.68782736],
  heading: 97.12501635,
  description: 'Duffus Castle: the broken square stone tower on top of a grassed motte, one corner slumped away down the slope, with low remnants and a stretch of bailey wall below.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38.3,
    z: -54.6,
    step: 6,
    nx: 14,
    h: [-0.4,-0.2,0,0.1,0.2,0.2,0.2,0.3,0.4,0.4,0.4,0.3,0.3,0.2,-0.3,-0.1,0.1,0.2,0.3,0.3,0.4,0.4,0.4,0.5,0.5,0.4,0.4,0.3,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.5,0.5,0.5,0.6,0.5,0.5,0.4,-0.1,0.1,0.2,0.3,0.3,0.4,0.5,0.6,0.6,0.6,0.6,0.6,0.5,0.4,-0.1,0,0.2,0.3,0.3,0.4,0.5,0.6,0.6,0.6,0.6,0.5,0.4,0.3,-0.1,0,0.2,0.3,0.3,0.4,0.5,0.5,0.6,0.5,0.5,0.4,0.3,0.2,-0.1,0,0.1,0.3,0.3,0.3,0.4,0.4,0.4,0.4,0.3,0.3,0.2,0.1,-0.1,0,0.1,0.2,0.2,0.3,0.3,0.3,0.3,0.2,0.2,0.1,0,-0.1,-0.2,-0.1,0,0.1,0.1,0.1,0.2,0.2,0.2,0.1,0,-0.1,-0.2,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,0,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.4,-0.3,-0.3,-0.2,-0.2,-0.3,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.5,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.3,-0.4,-0.5,-0.6,-0.6,-0.8,-0.9,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.7,-0.7,-0.8,-0.9,-1,-0.8,-0.8,-0.7,-0.8,-0.8,-0.7,-0.7,-0.8,-0.9,-0.9,-0.9,-1,-1.1,-1.2,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-1,-1,-1.1,-1.1,-1.2,-1.3,-1.4,-1.1,-1,-1,-1,-1,-1,-1.1,-1.2,-1.2,-1.2,-1.4,-1.4,-1.5,-1.5]
  }
};

const design = {
  tone: { wall: 'a89a80', base: '817661' },
  mat: { wall: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'turned',
      at: [0.5,0.5],
      slot: 'roof2',
      color: '6a7a46',
      n: 24,
      layers: [[-1,25],[2.6,19.5],[5,15],[5.3,14],[5.35,0.4]]
    },
    {
      t: 'wall',
      path: [[-7.9,-3.4],[-9.4,-3.4],[-9.4,-8],[-0.4,-9.6],[9.4,-7.7],[9.4,9.5],[-5.2,9.4],[-5.2,4.8]],
      h: [8,9,11,11.5,11,10.5,9.5,6],
      thick: 2,
      ragged: 0.2,
      step: 1.8,
      y: 5.2,
      color: 'a89a80',
      holes: [
        { edge: 2, n: 1, bay: 8.14111590562115, sill: 2.2, w: 0.8, h: 1.5, head: 'flat' },
        { edge: 2, n: 1, bay: 8.14111590562115, sill: 6, w: 1.3, h: 1.8, head: 'flat' },
        { edge: 3, n: 1, bay: 8.982484660644364, sill: 2.2, w: 0.8, h: 1.5, head: 'flat' },
        { edge: 3, n: 1, bay: 8.982484660644364, sill: 6, w: 1.3, h: 1.8, head: 'flat' },
        { edge: 4, n: 2, bay: 8.1, sill: 2.2, w: 0.8, h: 1.5, head: 'flat' },
        { edge: 4, n: 2, bay: 8.1, sill: 6, w: 1.3, h: 1.8, head: 'flat' },
        { edge: 5, n: 2, bay: 6.800171230868492, sill: 2.2, w: 0.8, h: 1.5, head: 'flat' },
        { edge: 5, n: 2, bay: 6.800171230868492, sill: 6, w: 1.3, h: 1.8, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-14.4,1],[-15.8,10.4]],
      h: [6,5],
      thick: 2.2,
      ragged: 0.25,
      step: 1.8,
      y: 3,
      color: '9b8e76',
      holes: [{"edge":0,"w":1.2,"h":1.6,"sill":2}]
    },
    {
      t: 'wall',
      path: [[-14.6,11.4],[-8.6,11.8]],
      h: [5,2.5],
      thick: 2.2,
      ragged: 0.3,
      step: 1.8,
      y: 3.6,
      color: '9b8e76'
    },
    {
      t: 'wall',
      path: [[-33.8,-45.2],[-27.6,-49.6],[-11.8,-25.6]],
      h: [3.4,4.6,4],
      thick: 1.8,
      ragged: 0.2,
      step: 1.8,
      color: '9b8e76'
    },
    {
      t: 'wall',
      path: [[-19.2,-22.6],[-12.8,-13.2],[-4.6,-18.2]],
      h: [1.8,2.6,1.4],
      thick: 1,
      ragged: 0.4,
      step: 1.8,
      color: '9b8e76'
    },
    { t: 'wall', path: [[-8.2,-24],[-4.6,-18.6]], h: [2.4,1.6], thick: 0.9, ragged: 0.4, step: 1.8, color: '9b8e76' },
    { t: 'wall', path: [[24,-18],[30,0],[26,18]], h: [4,5.5,3], thick: 1.8, ragged: 0.2, step: 1.8, color: '9b8e76' }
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
