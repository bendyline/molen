// Auchindoun Castle: Roofless tower house with tall broken walls and vaulted cellars inside a ruined courtyard wall on a hill.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'auchindoun_castle',
  title: 'Auchindoun Castle',
  anchor: [-3.0856285,57.4227946],
  heading: -62.7,
  description: 'Roofless tower house with tall broken walls and vaulted cellars inside a ruined courtyard wall on a hill.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.3,
    z: -19.1,
    step: 6,
    nx: 9,
    h: [0.7,0.5,0.2,-0.3,-0.7,-1.1,-1.5,-1.8,-2.1,0.9,0.7,0.4,-0.1,-0.5,-0.9,-1.3,-1.6,-1.9,0.9,0.8,0.5,0.2,-0.3,-0.7,-1.1,-1.5,-1.8,0.8,0.8,0.5,0.2,-0.2,-0.5,-0.9,-1.3,-1.6,0.6,0.5,0.4,0.2,-0.1,-0.5,-0.8,-1.1,-1.4,0.2,0.3,0.3,0.1,0,-0.4,-0.7,-1,-1.3,-0.3,0,0,0.1,-0.1,-0.3,-0.5,-0.8,-1.1,-0.8,-0.4,-0.2,0,-0.1,-0.2,-0.4,-0.6,-1]
  }
};

const design = {
  tone: { wall: '9a8a6c', base: '9a8a6c', trim: 'ad9d80' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-0.3,-10],[14.6,-10.6],[14.8,6.4],[-0.1,7]],
      closed: true,
      thick: 1.9,
      h: [16,13,17,11],
      ragged: 0.22,
      step: 1.7,
      color: '9a8a6c',
      holes: [
        { edge: 0, n: 2, w: 1.5, h: 2, sill: 6, head: 'round' },
        { edge: 0, n: 2, w: 1.1, h: 1.7, sill: 10 },
        { edge: 0, n: 1, w: 2.6, h: 2.6, sill: 0, head: 'round' },
        { edge: 1, n: 2, w: 1.5, h: 2, sill: 6, head: 'round' },
        { edge: 1, n: 3, w: 1.1, h: 1.7, sill: 10 },
        { edge: 1, n: 1, w: 2.6, h: 2.6, sill: 0, head: 'round' },
        { edge: 2, n: 2, w: 1.5, h: 2, sill: 6, head: 'round' },
        { edge: 2, n: 2, w: 1.1, h: 1.7, sill: 10 },
        { edge: 2, n: 1, w: 2.6, h: 2.6, sill: 0, head: 'round' },
        { edge: 3, n: 2, w: 1.5, h: 2, sill: 6, head: 'round' },
        { edge: 3, n: 3, w: 1.1, h: 1.7, sill: 10 },
        { edge: 3, n: 1, w: 2.6, h: 2.6, sill: 0, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[7,-10.3],[7.2,6.6]],
      thick: 1.2,
      h: [12,9],
      ragged: 0.35,
      step: 1.5,
      color: '9a8a6c',
      holes: [
        { edge: 0, n: 2, w: 2.6, h: 2.6, sill: 0, head: 'round' },
        { edge: 0, n: 2, w: 1.6, h: 2, sill: 5.6, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[14,-14.4],[-16.6,-14],[-16.4,8],[-10.5,8.2],[-10.4,14],[12.8,13.6],[12.7,7.5],[16.2,7.4],[16.3,-9]],
      thick: 1.4,
      h: [3.2,4.6,4,3,3.6,4.2,2.6,2.8,3],
      ragged: 0.45,
      step: 1.6,
      color: '9a8a6c',
      holes: [{"edge":1,"n":4,"w":1.3,"h":1.9,"sill":1,"head":"round"}]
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
