// Dundonald Castle: Dundonald Castle in Ayrshire: the tall roofless oblong tower house of Robert II on its grassy hill, grey rubble walls with ragged tops, a few small and pointed windows, a projecting stair wing, and the broken stumps of the courtyard wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dundonald_castle',
  title: 'Dundonald Castle',
  anchor: [-4.59729,55.5767878],
  heading: 155,
  description: 'Dundonald Castle in Ayrshire: the tall roofless oblong tower house of Robert II on its grassy hill, grey rubble walls with ragged tops, a few small and pointed windows, a projecting stair wing, and the broken stumps of the courtyard wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -29.9,
    z: -24.7,
    step: 6,
    nx: 8,
    h: [0.9,1,0.9,0.8,0.6,0.3,-0.1,-0.5,0.8,0.9,0.9,0.7,0.5,0.2,-0.1,-0.6,0.7,0.7,0.7,0.6,0.5,0.2,-0.1,-0.6,0.4,0.5,0.5,0.5,0.3,0.1,-0.2,-0.6,0.1,0.3,0.3,0.3,0.2,0,-0.3,-0.7,-0.1,0,0.1,0.1,0,-0.2,-0.5,-0.9,-0.4,-0.3,-0.2,-0.2,-0.2,-0.4,-0.7,-1.1,-0.8,-0.6,-0.5,-0.4,-0.5,-0.7,-1,-1.3,-1.2,-1,-0.9,-0.8,-0.9,-1,-1.3,-1.6,-1.6,-1.4,-1.2,-1.2,-1.2,-1.4,-1.7,-2]
  }
};

const design = {
  front: 3,
  tone: { wall: '78766e', roof: '5a564e', base: '6a675f', trim: '8a867c', glass: '1c1a18', door: '2a241e' },
  mat: { wall: 'stone_drywall', roof: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[5.3,10.4],[5.3,-10.4]],
      h: [18.5,19],
      thick: 2.3,
      color: '78766e',
      ragged: 0.1,
      step: 1.4,
      holes: [
        { edge: 0, at: 4.5, sill: 4.5, w: 1.595, h: 2.43, head: 'pointed' },
        { edge: 0, at: 6, sill: 11, w: 1.74, h: 1.7550000000000001, head: 'round' },
        { edge: 0, at: 9.5, sill: 14.8, w: 1.16, h: 1.7550000000000001, head: 'flat' },
        { edge: 0, at: 14, sill: 8.5, w: 2.175, h: 3.375, head: 'pointed' },
        { edge: 0, at: 16.5, sill: 3, w: 1.015, h: 1.215, head: 'flat' },
        { edge: 0, at: 17, sill: 14, w: 1.015, h: 1.215, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-5.6,-10.9],[-5.6,10.4]],
      h: [19,17],
      thick: 2.3,
      color: '78766e',
      ragged: 0.14,
      step: 1.4,
      holes: [
        { edge: 0, at: 5, sill: 9, w: 1.885, h: 3.24, head: 'pointed' },
        { edge: 0, at: 11, sill: 9, w: 1.885, h: 3.24, head: 'pointed' },
        { edge: 0, at: 16, sill: 13.5, w: 1.16, h: 1.62, head: 'flat' },
        { edge: 0, at: 8, sill: 3, w: 1.015, h: 1.35, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[5.3,-10.4],[-5.6,-10.4]],
      h: [20,19.5],
      thick: 2.3,
      color: '78766e',
      ragged: 0.1,
      step: 1.4,
      holes: [
        { edge: 0, at: 5.4, sill: 12, w: 1.45, h: 2.16, head: 'round' },
        { edge: 0, at: 5.4, sill: 5, w: 1.015, h: 1.35, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-5.6,10.4],[5.3,10.4]],
      h: [17.5,18.5],
      thick: 2.3,
      color: '78766e',
      ragged: 0.1,
      step: 1.4,
      holes: [
        { edge: 0, at: 5.4, sill: 10, w: 2.03, h: 3.5100000000000002, head: 'pointed' },
        { edge: 0, at: 5.4, sill: 2.6, w: 2.32, h: 3.5100000000000002, head: 'round' }
      ]
    },
    { t: 'wall', path: [[6.2,-11.2],[6.2,-7.2]], h: [20.5,19], thick: 1.6, color: '6a675f', ragged: 0.08, step: 1.4 },
    { t: 'wall', path: [[-6.8,3],[-6.8,8]], h: [15,14], thick: 2, color: '6a675f', ragged: 0.2, step: 1.4 },
    {
      t: 'wall',
      path: [[5.8,10.8],[5.62,11.72],[5.1,12.5],[4.32,13.02],[3.4,13.2],[2.48,13.02],[1.7,12.5],[1.18,11.72],[1,10.8]],
      h: 11,
      thick: 1,
      color: '78766e',
      ragged: 0.15,
      step: 1.3
    },
    { t: 'box', at: [0,0,0], size: [8.2,13.5,18.2], color: '2a2824' },
    {
      t: 'wall',
      path: [[-7,-11],[-21,-13],[-24,-15]],
      h: [6,2.5,1.2],
      thick: 1.8,
      color: '78766e',
      ragged: 0.3,
      step: 1.4
    },
    { t: 'wall', path: [[-25,-8],[-25,2]], h: [7.5,5], thick: 1.8, color: '78766e', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[-25,7],[-25,16],[-10,19]], h: [2,1,1.4], thick: 1.6, color: '78766e', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[-21,-15],[-6,-20]], h: [1.4,0.7], thick: 1.4, color: '78766e', ragged: 0.3, step: 1.4 },
    { t: 'flag', at: [0,-10.4], y: 19.5, h: 5, color: '2a5aa0' }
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
