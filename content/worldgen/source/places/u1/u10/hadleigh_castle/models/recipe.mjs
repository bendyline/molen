// Hadleigh Castle: Hadleigh Castle above the Thames estuary: a tall broken round tower of grey ragstone, open on the courtyard side with window openings and thick jagged shoulders, a second tower reduced to a pointed fragment, and low broken curtain walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hadleigh_castle',
  title: 'Hadleigh Castle',
  anchor: [0.609,51.5444],
  heading: 12,
  description: 'Hadleigh Castle above the Thames estuary: a tall broken round tower of grey ragstone, open on the courtyard side with window openings and thick jagged shoulders, a second tower reduced to a pointed fragment, and low broken curtain walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -65.6,
    z: -41.6,
    step: 6,
    nx: 22,
    h: [2.7,3,3.3,3.3,3.3,2.9,2.6,1.9,1.3,0.6,0,-0.8,-1.5,-2.3,-3,-3.7,-4.5,-5.3,-6,-6.8,-7.6,-8.3,2.2,2.7,3.1,3.2,3.2,3,2.7,2.2,1.7,1.1,0.5,-0.2,-0.9,-1.6,-2.3,-3,-3.7,-4.4,-5.1,-5.9,-6.6,-7.4,1.7,2.3,2.7,3,3.1,3,2.8,2.4,1.9,1.4,0.8,0.2,-0.3,-0.9,-1.6,-2.3,-3,-3.6,-4.3,-5,-5.8,-6.5,1.2,1.9,2.4,2.7,2.8,2.8,2.7,2.4,2,1.6,1.1,0.6,0,-0.5,-1.1,-1.6,-2.3,-2.9,-3.5,-4.1,-4.9,-5.7,0.8,1.5,2,2.5,2.6,2.6,2.5,2.3,2,1.6,1.1,0.7,0.3,-0.1,-0.6,-1.1,-1.7,-2.3,-2.9,-3.5,-4.3,-5,0.3,1,1.6,2.1,2.2,2.3,2.2,2.1,1.8,1.5,1.1,0.6,0.3,-0.1,-0.5,-0.9,-1.4,-1.9,-2.4,-3,-3.7,-4.5,-0.2,0.6,1.1,1.6,1.8,1.8,1.7,1.6,1.4,1,0.7,0.4,0.1,-0.1,-0.4,-0.8,-1.2,-1.7,-2.3,-2.8,-3.4,-4.1,-0.6,0.1,0.6,1,1.2,1.2,1.1,1,0.8,0.5,0.2,-0.1,-0.3,-0.6,-0.8,-1.1,-1.5,-1.8,-2.2,-2.7,-3.3,-4,-1.2,-0.6,-0.1,0.3,0.5,0.5,0.4,0.2,0,-0.3,-0.6,-0.8,-1,-1.1,-1.3,-1.6,-1.9,-2.2,-2.6,-3.1,-3.6,-4.2,-1.8,-1.3,-0.8,-0.6,-0.4,-0.5,-0.5,-0.8,-1,-1.2,-1.4,-1.6,-1.8,-2,-2.1,-2.4,-2.6,-2.9,-3.1,-3.5,-4,-4.6,-2.7,-2.2,-1.8,-1.6,-1.5,-1.5,-1.6,-1.8,-2.1,-2.3,-2.5,-2.7,-2.9,-3,-3.1,-3.3,-3.5,-3.8,-4.1,-4.5,-4.9,-5.4,-3.6,-3.2,-2.8,-2.7,-2.7,-2.7,-2.8,-3,-3.3,-3.5,-3.7,-3.9,-4.1,-4.2,-4.3,-4.5,-4.7,-4.9,-5.1,-5.4,-5.9,-6.3,-4.7,-4.3,-4,-3.9,-3.9,-4,-4.1,-4.3,-4.6,-4.8,-5,-5.2,-5.3,-5.4,-5.5,-5.7,-5.9,-6.1,-6.4,-6.7,-7.1,-7.5,-5.8,-5.5,-5.3,-5.2,-5.2,-5.3,-5.4,-5.6,-5.8,-6.1,-6.3,-6.5,-6.6,-6.7,-6.9,-7.1,-7.3,-7.5,-7.8,-8.1,-8.5,-8.9,-7,-6.7,-6.6,-6.5,-6.6,-6.6,-6.7,-6.8,-7.1,-7.3,-7.5,-7.8,-7.9,-8,-8.2,-8.4,-8.7,-8.9,-9.2,-9.6,-9.9,-10.3,-8.2,-8,-7.9,-7.9,-7.9,-7.9,-8,-8.2,-8.4,-8.5,-8.8,-9,-9.2,-9.3,-9.5,-9.8,-10,-10.3,-10.7,-11,-11.4,-11.8]
  }
};

const design = {
  tone: { wall: '8d8574', base: '746d5e' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[44.7,13.21],[47.39,12.83],[49.93,13.76],[51.74,15.77],[52.4,18.4],[51.74,21.03],[49.93,23.04],[47.39,23.97],[44.7,23.59]],
      h: 8.4,
      thick: 2.2,
      ragged: 0.001,
      color: '8d8574',
      step: 1.8,
      holes: [
        { edge: 3, w: 1, h: 2, sill: 4.6, head: 'round' },
        { edge: 4, w: 1, h: 2, sill: 4.6, head: 'round' },
        { edge: 1, w: 0.7, h: 1.6, sill: 3, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[44.7,13.21],[47.39,12.83],[49.93,13.76],[51.74,15.77],[52.4,18.4],[51.74,21.03],[49.93,23.04],[47.39,23.97],[44.7,23.59]],
      h: [6.6,8.4,7.2,6.2,6.6,6.2,7,8.2,6.4],
      thick: 2.12,
      ragged: 0.14,
      color: '8d8574',
      step: 1.8,
      y: 8.4,
      holes: [{"edge":3,"w":1.2,"h":2.4,"sill":1.6,"head":"round"},{"edge":4,"w":1.2,"h":2.4,"sill":1.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[46.65,12.9],[45.77,14.42],[44.02,14.42],[43.15,12.9],[44.02,11.38],[45.77,11.38]],
      h: 18,
      thick: 2.275,
      ragged: 0.14,
      color: '8d8574',
      step: 1.2,
      closed: true
    },
    {
      t: 'wall',
      path: [[46.65,23.9],[45.77,25.42],[44.02,25.42],[43.15,23.9],[44.02,22.38],[45.77,22.38]],
      h: 17.2,
      thick: 2.275,
      ragged: 0.16,
      color: '8d8574',
      step: 1.2,
      closed: true
    },
    {
      t: 'wall',
      path: [[44.99,11.64],[48.17,11.53],[51.06,12.85],[53.08,15.3],[53.8,18.4],[53.08,21.5],[51.06,23.95],[48.17,25.27],[44.99,25.16]],
      h: 2.4,
      thick: 1.4,
      ragged: 0.45,
      color: '7c7565',
      step: 1.8
    },
    {
      t: 'wall',
      path: [[48.29,-17.63],[50.35,-16.52],[51.67,-14.59],[51.97,-12.28],[51.19,-10.08],[49.5,-8.47]],
      h: [2,5,12.5,8,4,2],
      thick: 2.4,
      ragged: 0.2,
      color: '8d8574',
      step: 1.8,
      holes: [{"edge":2,"w":0.8,"h":1.6,"sill":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[51.8,-13.2],[51.2,-12.16],[50,-12.16],[49.4,-13.2],[50,-14.24],[51.2,-14.24]],
      h: 12,
      thick: 1.56,
      ragged: 0.25,
      color: '8d8574',
      step: 1.2,
      closed: true
    },
    { t: 'wall', path: [[-50.5,-13.5],[-39.5,-21.8]], h: 2.2, thick: 2, ragged: 0.6, color: '857d6c', step: 1.8 },
    {
      t: 'wall',
      path: [[-39.5,-21.8],[-39.5,-28.5],[-34,-31],[-28,-28],[-2,-29.8],[2.2,-33.6],[6.5,-30]],
      h: [2,3.4,2.4,1.8,1.6,2.6,2.2],
      thick: 2,
      ragged: 0.6,
      color: '857d6c',
      step: 1.8
    },
    {
      t: 'wall',
      path: [[6.5,-30],[19,-25],[35,-15.6],[41.5,-12]],
      h: [1.6,2.2,3.4,4],
      thick: 2.2,
      ragged: 0.55,
      color: '857d6c',
      step: 1.8
    },
    { t: 'wall', path: [[-22.4,-30],[-21.6,-37.5]], h: 2, thick: 2, ragged: 0.4, color: '857d6c', step: 1.8 },
    {
      t: 'wall',
      path: [[44.6,-8],[45.4,-1],[45.6,11]],
      h: [4.4,1.8,3.6],
      thick: 1.8,
      ragged: 0.55,
      color: '857d6c',
      step: 1.8
    },
    {
      t: 'wall',
      path: [[-52.5,23],[-56,9],[-58,-3],[-60.5,-6],[-59,-10],[-53,-11]],
      h: 1.8,
      thick: 2,
      ragged: 0.55,
      color: '857d6c',
      step: 1.8
    },
    {
      t: 'wall',
      path: [[-46.2,38.6],[-47.4,40.68],[-49.8,40.68],[-51,38.6],[-49.8,36.52],[-47.4,36.52]],
      h: 3.4,
      thick: 3.12,
      ragged: 0.5,
      color: '8d8574',
      step: 1.2,
      closed: true
    },
    { t: 'wall', path: [[-20,-20],[-4,-20.5],[-4,-13]], h: 0.9, thick: 1, ragged: 0.5, color: '857d6c', step: 1.8 },
    { t: 'wall', path: [[10,-12],[28,-6],[27,2]], h: 0.9, thick: 1, ragged: 0.5, color: '857d6c', step: 1.8 }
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
