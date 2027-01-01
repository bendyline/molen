// Ravenscraig Castle: Ravenscraig Castle at Kirkcaldy: two rounded artillery towers of brown sandstone on a headland, the western one tall with a broken gable, joined by a lower wall with an arched gate reached by a timber bridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ravenscraig_castle',
  title: 'Ravenscraig Castle',
  anchor: [-3.1423035,56.1199012],
  heading: 59,
  description: 'Ravenscraig Castle at Kirkcaldy: two rounded artillery towers of brown sandstone on a headland, the western one tall with a broken gable, joined by a lower wall with an arched gate reached by a timber bridge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20,
    z: -24.7,
    step: 6,
    nx: 10,
    h: [4.5,3.5,2.5,1.4,0.4,-0.7,-1.7,-2.8,-3.8,-4.7,4.3,3.3,2.3,1.2,0.1,-1,-2.1,-3.1,-4.1,-5.1,4.1,3.1,2,0.9,-0.2,-1.3,-2.4,-3.4,-4.5,-5.4,3.8,2.8,1.8,0.6,-0.5,-1.6,-2.6,-3.7,-4.8,-5.7,3.6,2.6,1.5,0.4,-0.7,-1.8,-2.9,-4,-5.1,-6.1,3.4,2.4,1.3,0.2,-0.9,-2,-3.2,-4.3,-5.4,-6.4,3.2,2.1,1.1,0,-1.1,-2.2,-3.4,-4.5,-5.6,-6.6,2.9,1.9,0.8,-0.2,-1.3,-2.5,-3.6,-4.7,-5.8,-6.9,2.6,1.5,0.5,-0.5,-1.6,-2.7,-3.9,-5,-6.1,-7.2,2.2,1.2,0.2,-0.9,-1.9,-3.1,-4.3,-5.4,-6.5,-7.5]
  }
};

const design = {
  tone: { wall: '8d785a', base: '6c5c47' },
  mat: { wall: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-5.6,7.6],[-8.2,7],[-10.9,8.1],[-12.7,11.3],[-12.9,12.9],[-12.4,14.8],[-10,18],[-7,19],[-0.9,20.8],[2.4,11.8]],
      h: 15.5,
      thick: 2,
      ragged: 0.04,
      step: 1.8,
      closed: true,
      color: '8d785a',
      holes: [
        { edge: 8, n: 1, bay: 8.585927185202275, sill: 2, w: 0.9, h: 1.1, head: 'flat' },
        { edge: 8, n: 1, bay: 8.585927185202275, sill: 6.2, w: 1.2, h: 1.5, head: 'flat' },
        { edge: 8, n: 1, bay: 8.585927185202275, sill: 10.4, w: 1.2, h: 1.6, head: 'flat' },
        { edge: 9, n: 1, bay: 8.035485598461214, sill: 2, w: 0.9, h: 1.1, head: 'flat' },
        { edge: 9, n: 1, bay: 8.035485598461214, sill: 6.2, w: 1.2, h: 1.5, head: 'flat' },
        { edge: 9, n: 1, bay: 8.035485598461214, sill: 10.4, w: 1.2, h: 1.6, head: 'flat' },
        { edge: 1, w: 1, h: 1.4, sill: 6 },
        { edge: 1, w: 1, h: 1.4, sill: 10.4 },
        { edge: 2, w: 1, h: 1.4, sill: 6 },
        { edge: 2, w: 1, h: 1.4, sill: 10.4 },
        { edge: 4, w: 1, h: 1.4, sill: 6 },
        { edge: 4, w: 1, h: 1.4, sill: 10.4 },
        { edge: 6, w: 1, h: 1.4, sill: 6 },
        { edge: 6, w: 1, h: 1.4, sill: 10.4 }
      ]
    },
    { t: 'box', at: [2,15,14.6], size: [0.9,1.15,6.4], color: '8d785a', deg: 15 },
    { t: 'box', at: [1.98,16.15,14.6], size: [0.9,1.15,5.1000000000000005], color: '8d785a', deg: 15 },
    { t: 'box', at: [1.96,17.3,14.6], size: [0.9,1.15,3.8000000000000003], color: '8d785a', deg: 15 },
    { t: 'box', at: [1.94,18.45,14.6], size: [0.9,1.15,2.5], color: '8d785a', deg: 15 },
    { t: 'box', at: [1.92,19.6,14.6], size: [0.9,1.15,1.2000000000000002], color: '8d785a', deg: 15 },
    { t: 'box', at: [-9,15,10], size: [1.4,3.4,1.4], color: '85715a', deg: 0 },
    {
      t: 'wall',
      path: [[0.2,-7.6],[-2.6,-10.8],[-3.5,-13.3],[-2.8,-15.8],[-0.6,-18.8],[4.6,-19.7],[13.2,-13.5],[9.5,-6.8]],
      h: 9,
      thick: 1.8,
      ragged: 0.22,
      step: 1.8,
      closed: true,
      color: '85715a',
      holes: [
        { edge: 5, n: 2, bay: 4.800943312279428, sill: 2.4, w: 1, h: 1, head: 'flat' },
        { edge: 5, n: 2, bay: 4.800943312279428, sill: 5.6, w: 1, h: 1.3, head: 'flat' },
        { edge: 1, w: 0.9, h: 1.1, sill: 4.4 },
        { edge: 2, w: 0.9, h: 1.1, sill: 4.4 },
        { edge: 3, w: 0.9, h: 1.1, sill: 4.4 },
        { edge: 4, w: 0.9, h: 1.1, sill: 4.4 }
      ]
    },
    { t: 'wall', path: [[-3,-13],[-1.2,-9]], h: [13,10], thick: 1.6, ragged: 0.15, step: 1.8, color: '85715a' },
    {
      t: 'wall',
      path: [[-5.6,7.8],[0.1,-7.8]],
      h: 8,
      thick: 1.6,
      ragged: 0.04,
      step: 1.8,
      color: '8d785a',
      holes: [
        { edge: 0, at: 8.4, w: 2.4, h: 3.4, head: 'round' },
        { edge: 0, at: 3.4, w: 0.7, h: 1, sill: 4.6 },
        { edge: 0, at: 13, w: 0.7, h: 1, sill: 4.6 }
      ]
    },
    {
      t: 'wall',
      path: [[5.3,13],[10.9,-2.1],[13,-3.6],[9.5,-6.8]],
      h: [8,7,6,7],
      thick: 1.4,
      ragged: 0.2,
      step: 1.8,
      color: '85715a'
    },
    { t: 'box', at: [-9.4,-0.6,-0.6], size: [13,0.55,2.6], color: '5c4432', deg: 20 },
    { t: 'box', at: [-9,-0.05,-1.8], size: [13,0.95,0.14], color: '46352a', deg: 20 },
    { t: 'box', at: [-9.8,-0.05,0.6], size: [13,0.95,0.14], color: '46352a', deg: 20 },
    { t: 'wall', path: [[13,2],[24,6],[27,15]], h: [2.2,1.6,3], thick: 1.1, ragged: 0.4, step: 1.8, color: '85715a' }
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
