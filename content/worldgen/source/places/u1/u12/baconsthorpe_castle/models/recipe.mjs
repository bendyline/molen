// Baconsthorpe Castle: Baconsthorpe Castle in Norfolk: roofless flint remains of a moated manor, with a three storey inner gatehouse, broken court walls and range ends, and the outer gatehouse with its slim octagonal turret to the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'baconsthorpe_castle',
  title: 'Baconsthorpe Castle',
  anchor: [1.15215368,52.89913119],
  heading: 13,
  description: 'Baconsthorpe Castle in Norfolk: roofless flint remains of a moated manor, with a three storey inner gatehouse, broken court walls and range ends, and the outer gatehouse with its slim octagonal turret to the south.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -39.6,
    z: -36.1,
    step: 7,
    nx: 13,
    h: [-0.2,-0.2,-0.2,-0.3,-0.4,-0.4,-0.4,-0.4,-0.6,-0.7,-0.8,-0.9,-0.9,-0.1,-0.1,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.5,-0.6,-0.7,-0.8,-0.9,0,-0.1,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.4,-0.5,-0.7,-0.8,-0.9,0,0,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.5,-0.7,-0.8,-0.9,0,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.3,-0.4,-0.6,-0.7,-0.8,0,0,0,0,0,0,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,0,0,0,0,0,0,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.7,0.1,0,0,0,0,0,0,0,-0.1,-0.2,-0.3,-0.5,-0.7,0.2,0.2,0.1,0.1,0.1,0.1,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.7,0.4,0.4,0.3,0.2,0.2,0.2,0.1,0.1,0,-0.2,-0.3,-0.4,-0.6,0.6,0.6,0.4,0.4,0.3,0.2,0.2,0.2,0,-0.1,-0.2,-0.4,-0.6,0.9,0.8,0.7,0.6,0.5,0.4,0.4,0.2,0.1,0.1,-0.1,-0.3,-0.4,1.2,1.1,1,0.9,0.7,0.7,0.6,0.4,0.3,0.2,0,-0.1,-0.2,1.4,1.3,1.3,1.2,1.1,0.9,0.8,0.7,0.5,0.4,0.3,0.1,0,1.7,1.6,1.5,1.4,1.3,1.2,1,0.9,0.8,0.6,0.5,0.3,0.1,1.9,1.9,1.8,1.7,1.5,1.4,1.3,1.1,1,0.8,0.7,0.5,0.3,2.1,2.1,2,1.9,1.8,1.6,1.5,1.3,1.2,1,0.8,0.6,0.4,2.3,2.3,2.3,2.1,2,1.8,1.6,1.5,1.3,1.1,0.9,0.7,0.5,2.5,2.4,2.3,2.2,2.1,1.9,1.8,1.6,1.4,1.2,1,0.8,0.6,2.5,2.4,2.3,2.2,2.2,2,1.8,1.6,1.4,1.3,1.1,0.9,0.6,2.6,2.5,2.4,2.3,2.2,2,1.8,1.7,1.5,1.3,1.1,0.9,0.7,2.7,2.6,2.5,2.3,2.2,2.1,1.9,1.7,1.5,1.3,1.2,0.9,0.7]
  }
};

const design = {
  tone: { wall: '8f8b81', trim: 'a8977c', base: '6e6a60' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-13,36],[2,36],[2,26],[-13,26]],
      h: 7.4,
      thick: 1.1,
      ragged: 0.001,
      color: '8f8b81',
      step: 1.8,
      closed: true,
      holes: [
        { edge: 0, w: 3.6, h: 4.2, head: 'pointed' },
        { edge: 0, at: 3.2, w: 1.7, h: 2, sill: 3.6, head: 'flat' },
        { edge: 0, at: 11.8, w: 1.7, h: 2, sill: 3.6, head: 'flat' },
        { edge: 2, w: 3.6, h: 4.2, head: 'pointed' },
        { edge: 2, at: 3.4, w: 1.7, h: 2, sill: 3.8, head: 'flat' },
        { edge: 2, at: 11.6, w: 1.7, h: 2, sill: 3.8, head: 'flat' },
        { edge: 1, at: 5, w: 1.2, h: 2, sill: 3.6, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-13,36],[2,36],[2,26],[-13,26]],
      h: 5,
      thick: 1.02,
      ragged: 0.14,
      color: '8f8b81',
      step: 1.8,
      closed: true,
      y: 7.4,
      holes: [
        { edge: 0, at: 3.2, w: 1.8, h: 2.2, sill: 0.9, head: 'flat' },
        { edge: 0, at: 7.5, w: 1.4, h: 2.2, sill: 0.9, head: 'flat' },
        { edge: 0, at: 11.8, w: 1.8, h: 2.2, sill: 0.9, head: 'flat' },
        { edge: 2, at: 4, w: 1.7, h: 2, sill: 1, head: 'flat' },
        { edge: 2, at: 11, w: 1.7, h: 2, sill: 1, head: 'flat' },
        { edge: 3, at: 5, w: 1.2, h: 2, sill: 1, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-11.3,26],[-11.8,27.2],[-13,27.7],[-14.2,27.2],[-14.7,26],[-14.2,24.8],[-13,24.3],[-11.8,24.8]],
      h: 15,
      thick: 0.8,
      ragged: 0.07,
      color: '8f8b81',
      step: 1.8,
      closed: true
    },
    {
      t: 'wall',
      path: [[3.3,26],[2.65,27.13],[1.35,27.13],[0.7,26],[1.35,24.87],[2.65,24.87]],
      h: 13.4,
      thick: 0.8,
      ragged: 0.1,
      color: '8f8b81',
      step: 1.8,
      closed: true
    },
    { t: 'box', at: [-13,0,36.45], size: [0.5,11,0.5], color: 'a8977c', deg: 0, near: 1 },
    { t: 'box', at: [2,0,36.45], size: [0.5,11,0.5], color: 'a8977c', deg: 0, near: 1 },
    { t: 'wall', path: [[-13,35.6],[-34,36]], h: [3.6,2.6], thick: 1.2, ragged: 0.4, color: '847f74', step: 1.8 },
    { t: 'wall', path: [[2,35.6],[20,36.4]], h: [3,3.4], thick: 1.2, ragged: 0.4, color: '847f74', step: 1.8 },
    { t: 'wall', path: [[-34,36],[-35,4],[-33,-30]], h: [3,2,3.4], thick: 1.2, ragged: 0.4, color: '847f74', step: 1.8 },
    {
      t: 'wall',
      path: [[-33,-30],[6,-31.5],[33,-30]],
      h: [3,1.8,2.8],
      thick: 1.2,
      ragged: 0.4,
      color: '847f74',
      step: 1.8
    },
    {
      t: 'wall',
      path: [[22,36.5],[36,36],[36,24]],
      h: [6.8,8.4,6],
      thick: 1.2,
      ragged: 0.25,
      color: '8f8b81',
      step: 1.8,
      holes: [
        { edge: 0, at: 7, w: 2.6, h: 2, sill: 2.6, head: 'flat' },
        { edge: 1, at: 6, w: 1.6, h: 1.8, sill: 2.8, head: 'flat' }
      ]
    },
    { t: 'wall', path: [[36,24],[36.5,0],[35,-28]], h: [4.4,2.6,4], thick: 1.2, ragged: 0.4, color: '847f74', step: 1.8 },
    { t: 'wall', path: [[24,36],[24,24],[36,24]], h: [5,2.4,4], thick: 1.2, ragged: 0.4, color: '847f74', step: 1.8 },
    { t: 'wall', path: [[27,-30],[34,-30],[34,-23]], h: [7,8,5], thick: 1.4, ragged: 0.3, color: '8f8b81', step: 1.8 },
    {
      t: 'wall',
      path: [[-26,104],[-14,104],[-14,98],[-26,98]],
      h: 8.6,
      thick: 0.9,
      ragged: 0.06,
      color: '8f8b81',
      step: 1.8,
      closed: true,
      holes: [
        { edge: 0, w: 2.6, h: 3.4, head: 'pointed' },
        { edge: 0, at: 2.4, w: 2, h: 1.8, sill: 4.6, head: 'flat' },
        { edge: 0, at: 9.6, w: 2, h: 1.8, sill: 4.6, head: 'flat' },
        { edge: 0, at: 6, w: 1.4, h: 1.8, sill: 4.6, head: 'flat' },
        { edge: 2, w: 2.6, h: 3.4, head: 'pointed' },
        { edge: 2, at: 3, w: 1.7, h: 2, sill: 4.6, head: 'flat' },
        { edge: 2, at: 9, w: 1.7, h: 2, sill: 4.6, head: 'flat' }
      ]
    },
    {
      t: 'sheet',
      color: '8f8b81',
      faces: [[[-21.5,8,104.3],[-16.5,8,104.3],[-19,10.6,104.3]],[[-16.5,8,103.7],[-21.5,8,103.7],[-19,10.6,103.7]]]
    },
    {
      t: 'turned',
      at: [-14,103.6],
      n: 8,
      color: '8f8b81',
      layers: [[0,1.45],[9,1.4],[9.3,1.6],[9.6,1.35],[12.6,1.3],[12.9,1.55],[13.2,1.2],[14,0.6],[14.6,0.15]]
    },
    { t: 'box', at: [-14,10.4,105], size: [0.45,1.2,0.15], color: '33302a', deg: 0 },
    { t: 'box', at: [-26,0,104.45], size: [0.5,8,0.5], color: 'a8977c', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[-13,101],[-6,101.4],[-2,101.6]],
      h: [3.6,3,2],
      thick: 0.9,
      ragged: 0.4,
      color: '847f74',
      step: 1.8,
      holes: [{"edge":0,"w":1.6,"h":2.2,"head":"round"}]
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
