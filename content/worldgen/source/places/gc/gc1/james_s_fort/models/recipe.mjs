// James's Fort: James's Fort, Kinsale: the ruined inner citadel on the headland, a low bastioned wall of grey slate round a square two-storey blockhouse, with the broken gable of a second building; the grass ramparts around it are the terrain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'james_s_fort',
  title: 'James\'s Fort',
  anchor: [-8.5124436,51.698562],
  heading: 21,
  description: 'James\'s Fort, Kinsale: the ruined inner citadel on the headland, a low bastioned wall of grey slate round a square two-storey blockhouse, with the broken gable of a second building; the grass ramparts around it are the terrain.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.7,
    z: -42.7,
    step: 6,
    nx: 13,
    h: [-2.9,-2.4,-1.9,-1.5,-1,-0.5,0,0.5,0.8,1,0.9,0.6,0,-2.7,-2.2,-1.7,-1.2,-0.7,-0.2,0.2,0.6,0.9,1.2,1.1,0.8,0,-2.3,-1.9,-1.4,-1,-0.5,-0.1,0.4,0.8,1.1,1.3,1.1,0.7,0,-2,-1.6,-1.2,-0.7,-0.3,0.1,0.5,0.8,1,1.2,1.1,0.7,0,-1.8,-1.3,-0.9,-0.5,-0.1,0.2,0.5,0.8,1,1.1,1,0.5,-0.1,-1.5,-1.1,-0.7,-0.4,0,0.3,0.5,0.7,0.9,0.9,0.8,0.4,-0.3,-1.3,-0.9,-0.5,-0.2,0.1,0.3,0.5,0.6,0.8,0.8,0.5,0.1,-0.6,-1.2,-0.8,-0.4,-0.1,0.1,0.3,0.4,0.5,0.5,0.4,0.1,-0.2,-1,-1,-0.7,-0.4,-0.1,0.1,0.1,0.2,0.2,0.2,0.1,-0.2,-0.7,-1.3,-0.9,-0.6,-0.4,-0.2,-0.1,0,0,0,-0.1,-0.3,-0.6,-1.1,-1.7,-1,-0.7,-0.5,-0.3,-0.2,-0.2,-0.2,-0.3,-0.5,-0.7,-1,-1.5,-2.1,-1,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5,-0.6,-0.9,-1.2,-1.5,-2,-2.5,-1.2,-1,-0.8,-0.7,-0.7,-0.8,-0.9,-1,-1.3,-1.7,-2,-2.4,-3]
  }
};

const design = {
  tone: { wall: '8d8677', base: '736d60' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-9.1,7.2],[-5.7,4.3],[8.5,16.4],[11.2,20.4],[15.5,23.9],[21.8,16.1],[18.7,14.1],[35,-7.4],[43.5,-13.7],[44.4,-16.2],[36.1,-20.1],[33.7,-16.6],[21.2,-26.3],[11.2,-37.9],[6.2,-28.3],[10,-26.6],[-5.9,-5.6],[-12.7,-1.6],[-16.9,2.4]],
      h: [4,4.5,4.2,4,4.5,4.5,4,4,3.5,4,4,4,4.5,4.5,4,4,4,3.5,4],
      thick: 1.5,
      ragged: 0.16,
      step: 1.8,
      closed: true,
      color: '8d8677',
      holes: [{"edge":6,"at":8,"w":2.2,"h":2.8,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-6.4,-2],[1,-8.2],[7.2,-0.8],[-0.2,5.4]],
      h: 11.5,
      thick: 1.2,
      ragged: 0.07,
      step: 1.8,
      color: '968e7c',
      holes: [
        { edge: 2, n: 1, bay: 9.054014708917736, sill: 5.6, w: 1, h: 1.6, head: 'flat' },
        { edge: 3, n: 1, bay: 9.054014708917736, sill: 5.6, w: 1, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, bay: 9.054014708917736, sill: 6, w: 0.8, h: 1.2, head: 'flat' },
        { edge: 1, n: 1, bay: 9.054014708917737, sill: 6, w: 0.8, h: 1.2, head: 'flat' },
        { edge: 1, at: 4.8, w: 1.2, h: 2.2, sill: 3, head: 'flat' }
      ],
      closed: true
    },
    { t: 'box', at: [3.5,7.1499999999999995,2.3], size: [1.5,0.36,1.38], color: 'bab2a0', deg: 140.04, near: 2 },
    { t: 'box', at: [3.5,5.42,2.3], size: [1.3,0.23,1.3599999999999999], color: 'bab2a0', deg: 140.04, near: 2 },
    {
      t: 'box',
      at: [-3.3000000000000003,7.1499999999999995,1.7000000000000002],
      size: [1.5,0.36,1.38],
      color: 'bab2a0',
      deg: -129.96,
      near: 2
    },
    {
      t: 'box',
      at: [-3.3000000000000003,5.42,1.7000000000000002],
      size: [1.3,0.23,1.3599999999999999],
      color: 'bab2a0',
      deg: -129.96,
      near: 2
    },
    { t: 'box', at: [-2.7,7.15,-5.1], size: [1.3,0.36,1.38], color: 'bab2a0', deg: -39.96, near: 2 },
    { t: 'box', at: [-2.7,5.82,-5.1], size: [1.1,0.23,1.3599999999999999], color: 'bab2a0', deg: -39.96, near: 2 },
    { t: 'box', at: [4.1,7.15,-4.5], size: [1.3,0.36,1.38], color: 'bab2a0', deg: 50.04, near: 2 },
    { t: 'box', at: [4.1,5.82,-4.5], size: [1.1,0.23,1.3599999999999999], color: 'bab2a0', deg: 50.04, near: 2 },
    {
      t: 'box',
      at: [4.082655340529955,5.15,-4.520701690335215],
      size: [1.7,0.36,1.38],
      color: 'bab2a0',
      deg: 50.04,
      near: 1
    },
    {
      t: 'box',
      at: [4.082655340529955,2.82,-4.520701690335215],
      size: [1.5,0.23,1.3599999999999999],
      color: 'bab2a0',
      deg: 50.04,
      near: 2
    },
    {
      t: 'wall',
      path: [[24,-18],[31,-12.4],[27,-6.6],[20,-12]],
      h: [6,4,6,4],
      thick: 0.9,
      ragged: 0.25,
      step: 1.8,
      closed: true,
      color: '968e7c',
      holes: [
        { edge: 1, n: 1, bay: 6.445565981523416, sill: 2, w: 0.9, h: 1.4, head: 'flat' },
        { edge: 2, n: 1, bay: 8.240814442120138, sill: 2, w: 0.9, h: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'sheet',
      faces: [[[31,4,-12.4],[27,4,-6.6],[29,9,-9.5]],[[27,4,-6.6],[31,4,-12.4],[29,9,-9.5]]],
      color: '8d8677'
    },
    { t: 'wall', path: [[9,-20],[15,-26]], h: [8,7], thick: 1.1, ragged: 0.3, step: 1.8, color: '968e7c' }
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
