// Hanstholm Fortress: A gun position of the German coastal battery at Hanstholm: a low open concrete ring with shell niches round the pivot of a 38 cm gun.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hanstholm_fortress',
  title: 'Hanstholm Fortress',
  anchor: [8.6164054,57.120465],
  heading: 0,
  description: 'A gun position of the German coastal battery at Hanstholm: a low open concrete ring with shell niches round the pivot of a 38 cm gun.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.6,
    z: -19.6,
    step: 6,
    nx: 8,
    h: [-0.3,-0.5,-0.6,-0.6,-0.7,-0.8,-0.9,-1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.6,-0.7,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,0.4,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,0.6,0.4,0.3,0.2,0.1,0,-0.1,-0.2,0.7,0.7,0.5,0.3,0.2,0.2,0.1,0,0.9,0.8,0.7,0.5,0.4,0.3,0.2,0.2,1.1,1,0.9,0.7,0.6,0.5,0.4,0.4]
  }
};

const design = {
  front: 0,
  tone: { wall: '98958b', trim: 'a9a59a', base: '7f7d74', roof: '87847b' },
  mat: { wall: 'concrete_plain', roof: 'concrete_plain', base: 'concrete_plain', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-4.02,12.36],[-7.64,10.52],[-10.52,7.64],[-12.36,4.02],[-13,0],[-12.36,-4.02],[-10.52,-7.64],[-7.64,-10.52],[-4.02,-12.36],[0,-13],[4.02,-12.36],[7.64,-10.52],[10.52,-7.64],[12.36,-4.02],[13,0],[12.36,4.02],[10.52,7.64],[7.64,10.52],[4.02,12.36]],
      closed: false,
      h: 1.9,
      thick: 1.4,
      color: '98958b'
    },
    {
      t: 'wall',
      path: [[-3.78,14.1],[-8.02,12.2],[-11.45,9.06],[-13.72,4.99],[-14.59,0.42],[-13.99,-4.19],[-11.96,-8.37],[-8.72,-11.71],[-4.59,-13.86],[0,-14.6],[4.59,-13.86],[8.72,-11.71],[11.96,-8.37],[13.99,-4.19],[14.59,0.42],[13.72,4.99],[11.45,9.06],[8.02,12.2],[3.78,14.1]],
      closed: false,
      h: 0.7,
      thick: 1.8,
      color: '8a877e'
    },
    { t: 'box', at: [-7.9,0,8.32], size: [1.9,1.3,0.35], deg: 140, color: 'a5a196', near: 1 },
    { t: 'box', at: [-9.57,0,6.33], size: [1.9,1.3,0.35], deg: 140, color: 'a5a196', near: 1 },
    { t: 'box', at: [-8.73,1.3,7.33], size: [2.1,0.35,3.1], deg: 140, color: 'a9a59a', near: 1 },
    { t: 'box', at: [-11,0,3.26], size: [1.9,1.3,0.35], deg: 170, color: 'a5a196', near: 1 },
    { t: 'box', at: [-11.45,0,0.7], size: [1.9,1.3,0.35], deg: 170, color: 'a5a196', near: 1 },
    { t: 'box', at: [-11.23,1.3,1.98], size: [2.1,0.35,3.1], deg: 170, color: 'a9a59a', near: 1 },
    { t: 'box', at: [-11.16,0,-2.68], size: [1.9,1.3,0.35], deg: 200, color: 'a5a196', near: 1 },
    { t: 'box', at: [-10.27,0,-5.12], size: [1.9,1.3,0.35], deg: 200, color: 'a5a196', near: 1 },
    { t: 'box', at: [-10.71,1.3,-3.9], size: [2.1,0.35,3.1], deg: 200, color: 'a9a59a', near: 1 },
    { t: 'box', at: [-8.32,0,-7.9], size: [1.9,1.3,0.35], deg: 230, color: 'a5a196', near: 1 },
    { t: 'box', at: [-6.33,0,-9.57], size: [1.9,1.3,0.35], deg: 230, color: 'a5a196', near: 1 },
    { t: 'box', at: [-7.33,1.3,-8.73], size: [2.1,0.35,3.1], deg: 230, color: 'a9a59a', near: 1 },
    { t: 'box', at: [6.33,0,-9.57], size: [1.9,1.3,0.35], deg: 310, color: 'a5a196', near: 1 },
    { t: 'box', at: [8.32,0,-7.9], size: [1.9,1.3,0.35], deg: 310, color: 'a5a196', near: 1 },
    { t: 'box', at: [7.33,1.3,-8.73], size: [2.1,0.35,3.1], deg: 310, color: 'a9a59a', near: 1 },
    { t: 'box', at: [10.27,0,-5.12], size: [1.9,1.3,0.35], deg: 340, color: 'a5a196', near: 1 },
    { t: 'box', at: [11.16,0,-2.68], size: [1.9,1.3,0.35], deg: 340, color: 'a5a196', near: 1 },
    { t: 'box', at: [10.71,1.3,-3.9], size: [2.1,0.35,3.1], deg: 340, color: 'a9a59a', near: 1 },
    { t: 'box', at: [11.45,0,0.7], size: [1.9,1.3,0.35], deg: 10, color: 'a5a196', near: 1 },
    { t: 'box', at: [11,0,3.26], size: [1.9,1.3,0.35], deg: 10, color: 'a5a196', near: 1 },
    { t: 'box', at: [11.23,1.3,1.98], size: [2.1,0.35,3.1], deg: 10, color: 'a9a59a', near: 1 },
    { t: 'box', at: [9.57,0,6.33], size: [1.9,1.3,0.35], deg: 40, color: 'a5a196', near: 1 },
    { t: 'box', at: [7.9,0,8.32], size: [1.9,1.3,0.35], deg: 40, color: 'a5a196', near: 1 },
    { t: 'box', at: [8.73,1.3,7.33], size: [2.1,0.35,3.1], deg: 40, color: 'a9a59a', near: 1 },
    {
      t: 'turned',
      at: [0,0],
      n: 14,
      layers: [[0,5.6],[0.35,5.6],[0.4,4.4],[0.45,3.4],[1.15,3.1],[1.2,2.2]],
      color: '8b887f'
    },
    { t: 'turned', at: [0,0], n: 10, near: 1, layers: [[1.2,1.9],[1.5,1.8],[1.55,1.2]], color: '6e5443' },
    {
      t: 'boxes',
      at: [[4.9,0.3,0,0.28,0.45,0.28,0],[4.66,0.3,1.51,0.28,0.45,0.28,18],[3.96,0.3,2.88,0.28,0.45,0.28,36],[2.88,0.3,3.96,0.28,0.45,0.28,54],[1.51,0.3,4.66,0.28,0.45,0.28,72],[0,0.3,4.9,0.28,0.45,0.28,90],[-1.51,0.3,4.66,0.28,0.45,0.28,108],[-2.88,0.3,3.96,0.28,0.45,0.28,126],[-3.96,0.3,2.88,0.28,0.45,0.28,144],[-4.66,0.3,1.51,0.28,0.45,0.28,162],[-4.9,0.3,0,0.28,0.45,0.28,180],[-4.66,0.3,-1.51,0.28,0.45,0.28,198],[-3.96,0.3,-2.88,0.28,0.45,0.28,216],[-2.88,0.3,-3.96,0.28,0.45,0.28,234],[-1.51,0.3,-4.66,0.28,0.45,0.28,252],[0,0.3,-4.9,0.28,0.45,0.28,270],[1.51,0.3,-4.66,0.28,0.45,0.28,288],[2.88,0.3,-3.96,0.28,0.45,0.28,306],[3.96,0.3,-2.88,0.28,0.45,0.28,324],[4.66,0.3,-1.51,0.28,0.45,0.28,342]],
      color: '4d443c',
      near: 2
    },
    { t: 'box', at: [-7.4,0,14.8], size: [3.4,2.4,3], deg: -28, color: '98958b' },
    { t: 'box', at: [7.4,0,14.8], size: [3.4,2.4,3], deg: 28, color: '98958b' }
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
