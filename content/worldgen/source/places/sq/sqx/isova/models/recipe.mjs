// Isova: The ruined Frankish church of Notre Dame at Isova: a tall standing west gable with a round-headed window and doorways, and long broken side walls of pale rubble.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'isova',
  title: 'Isova',
  anchor: [21.780469,37.574805],
  heading: 91,
  description: 'The ruined Frankish church of Notre Dame at Isova: a tall standing west gable with a round-headed window and doorways, and long broken side walls of pale rubble.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -12.9,
    z: -29.9,
    step: 6,
    nx: 6,
    h: [-4.1,-3.8,-3.4,-2.9,-2.5,-2,-3.5,-3.1,-2.7,-2.3,-1.8,-1.3,-2.8,-2.4,-2.1,-1.6,-1.2,-0.7,-2,-1.7,-1.4,-1,-0.5,-0.1,-1.3,-1,-0.7,-0.4,0.1,0.5,-0.6,-0.3,0,0.3,0.6,1,0.1,0.4,0.6,0.9,1.2,1.5,0.7,0.9,1.2,1.5,1.8,2.1,1.2,1.5,1.7,2,2.3,2.6,1.8,2,2.3,2.6,2.9,3.2,2.3,2.6,2.9,3.2,3.5,3.9]
  }
};

const design = {
  front: 3,
  bury: 1.5,
  tone: { wall: 'a89c84', trim: 'bfb49a', base: '8d826e', glass: '2e2a26' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-8.4,24.9],[-2.6,24.9],[2.3,24.9],[8,24.9]],
      h: [6.2,13.6,13.6,6.2],
      thick: 1.3,
      ragged: 0.06,
      step: 1.1,
      holes: [
        { edge: 1, at: 2.45, w: 2, h: 5.4, sill: 6.6, head: 'round' },
        { edge: 0, at: 4.6, w: 2.2, h: 3.6, head: 'round' },
        { edge: 2, at: 2, w: 1.6, h: 3, head: 'round' }
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a89c84',
      faces: [
        [[-2.6,12.9,25.55],[2.3,12.9,25.55],[-0.15,15.8,25.55]],
        [[-2.6,12.9,24.25],[-0.15,15.8,24.25],[2.3,12.9,24.25]],
        [[-2.6,12.9,24.25],[-2.6,12.9,25.55],[-0.15,15.8,25.55],[-0.15,15.8,24.25]],
        [[2.3,12.9,24.25],[-0.15,15.8,24.25],[-0.15,15.8,25.55],[2.3,12.9,25.55]]
      ]
    },
    {
      t: 'wall',
      path: [[8,24.9],[7.9,13],[7.8,2],[7.7,-9],[7.6,-25.4]],
      h: [6,4,5.5,2.5,4],
      thick: 1.1,
      ragged: 0.3,
      holes: [
        { edge: 0, at: 6, w: 1.2, h: 2.4, sill: 1.6, head: 'pointed' },
        { edge: 1, at: 5.5, w: 1.2, h: 2.4, sill: 1.6, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[-8.4,24.9],[-8.3,12],[-8.2,-6],[-8.1,-25.4]],
      h: [5,6.5,3,4.5],
      thick: 1.1,
      ragged: 0.35,
      holes: [
        { edge: 0, at: 7, w: 1.2, h: 2.6, sill: 2, head: 'pointed' },
        { edge: 1, at: 5, n: 2, bay: 6, w: 1.2, h: 2.4, sill: 1.6, head: 'pointed' }
      ]
    },
    { t: 'wall', path: [[-8.1,-25.4],[7.6,-25.4]], h: [4,3], thick: 1.1, ragged: 0.45 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
