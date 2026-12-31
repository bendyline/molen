// Morton Castle: Morton Castle: a long roofless hall of red-grey stone on a spur above its loch, the south wall with rows of openings, a tall D-shaped gate tower at the west end and a slim round tower at the south-east corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'morton_castle',
  title: 'Morton Castle',
  anchor: [-3.7475239,55.2744758],
  heading: 5,
  description: 'Morton Castle: a long roofless hall of red-grey stone on a spur above its loch, the south wall with rows of openings, a tall D-shaped gate tower at the west end and a slim round tower at the south-east corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.6,
    z: -12.5,
    step: 6,
    nx: 12,
    h: [0.8,0.6,0.4,0.1,-0.1,-0.4,-0.5,-0.6,-0.7,-0.9,-1,-1.1,1.3,0.9,0.6,0.3,0.1,-0.2,-0.3,-0.5,-0.6,-0.8,-1,-1.1,1.7,1.3,0.9,0.6,0.3,0.1,-0.1,-0.4,-0.6,-0.8,-1,-1.1,2.1,1.8,1.4,1,0.7,0.4,0.1,-0.3,-0.5,-0.8,-0.9,-1.1,2.6,2.2,1.8,1.4,1,0.7,0.3,0,-0.4,-0.6,-0.8,-1,3.2,2.7,2.3,1.8,1.4,1,0.6,0.2,-0.2,-0.5,-0.7,-0.9]
  }
};

const design = {
  tone: { wall: '8c7b6c', base: '6e6258' },
  mat: { wall: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-23.2,7.6],[22.4,8]],
      h: [9.6,9.2],
      thick: 2.2,
      ragged: 0.14,
      step: 2.4,
      color: '8c7b6c',
      holes: [
        { edge: 0, n: 6, bay: 7.4336257253696045, sill: 5, w: 1.2, h: 2.2, head: 'flat' },
        { edge: 0, at: 8, n: 6, bay: 6.4, w: 0.6, h: 0.9, sill: 1.6 },
        { edge: 0, at: 20, n: 5, bay: 5.4, w: 0.5, h: 0.8, sill: 8 }
      ]
    },
    {
      t: 'wall',
      path: [[22.4,8],[14.4,-7.6],[-11.8,-6.8],[-23.2,7.6]],
      h: [8.6,6,7,10],
      thick: 1.8,
      ragged: 0.25,
      step: 1.8,
      color: '86766a',
      holes: [
        { edge: 1, n: 4, bay: 6.303052723731132, sill: 2, w: 0.9, h: 1.3, head: 'flat' },
        { edge: 1, n: 4, bay: 6.303052723731132, sill: 5, w: 0.9, h: 1.3, head: 'flat' },
        { edge: 2, n: 2, bay: 8.68313671900838, sill: 2, w: 0.9, h: 1.3, head: 'flat' },
        { edge: 2, n: 2, bay: 8.68313671900838, sill: 5, w: 0.9, h: 1.3, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-19.68,10.96],[-21.48,12.27],[-23.68,12.57],[-25.77,11.81],[-27.26,10.16],[-27.8,8],[-27.26,5.84],[-25.77,4.19],[-23.68,3.43],[-21.48,3.73],[-19.68,5.04]],
      h: [13,14,15,15,14.5,14,14,13.5,13,9,9],
      thick: 1.5,
      ragged: 0.07,
      step: 1.8,
      color: '8c7b6c',
      holes: [
        { edge: 3, w: 0.6, h: 1.2, sill: 4 },
        { edge: 3, w: 0.7, h: 1.2, sill: 9 },
        { edge: 4, w: 0.6, h: 1.2, sill: 4 },
        { edge: 4, w: 0.7, h: 1.2, sill: 9 },
        { edge: 5, w: 0.6, h: 1.2, sill: 4 },
        { edge: 5, w: 0.7, h: 1.2, sill: 9 }
      ]
    },
    { t: 'wall', path: [[-19.7,5],[-20.3,11]], h: 11, thick: 1.3, ragged: 0.2, step: 1.8, color: '86766a' },
    {
      t: 'wall',
      path: [[25.4,8.4],[24.87,10.05],[23.47,11.06],[21.73,11.06],[20.33,10.05],[19.8,8.4],[20.33,6.75],[21.73,5.74],[23.47,5.74],[24.87,6.75]],
      h: 13,
      thick: 1,
      ragged: 0.05,
      step: 1.8,
      closed: true,
      color: '8c7b6c',
      holes: [{"edge":1,"w":0.6,"h":1.1,"sill":4},{"edge":2,"w":0.7,"h":1.2,"sill":9},{"edge":0,"w":0.6,"h":1,"sill":7}]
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
