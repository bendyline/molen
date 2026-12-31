// Mellifont Abbey: Old Mellifont Abbey: low grey wall lines and pier stumps of the Cistercian church and cloister, the octagonal two-tier lavabo with round arches and a broken top, a standing piece of the cloister arcade on paired shafts and the tall chapter house with pointed windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mellifont_abbey',
  title: 'Mellifont Abbey',
  anchor: [-6.46657213,53.7422631],
  heading: 80,
  description: 'Old Mellifont Abbey: low grey wall lines and pier stumps of the Cistercian church and cloister, the octagonal two-tier lavabo with round arches and a broken top, a standing piece of the cloister arcade on paired shafts and the tall chapter house with pointed windows.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -49.5,
    z: -44.1,
    step: 6,
    nx: 17,
    h: [3.6,3.3,3,2.8,2.6,2.4,2.2,2,1.8,1.6,1.3,1.1,0.8,0.5,0.3,0.1,-0.1,3.7,3.4,3.1,2.8,2.5,2.2,2,1.7,1.5,1.2,1,0.7,0.3,0.1,-0.2,-0.4,-0.6,3.9,3.5,3.1,2.8,2.4,2.1,1.8,1.5,1.2,0.9,0.6,0.3,-0.1,-0.3,-0.6,-0.9,-1.1,4.1,3.7,3.2,2.8,2.4,2,1.6,1.3,1,0.6,0.2,-0.1,-0.5,-0.7,-1,-1.2,-1.5,4.4,3.8,3.3,2.8,2.3,1.9,1.5,1.1,0.7,0.3,-0.1,-0.4,-0.8,-1,-1.3,-1.6,-1.8,4.6,4,3.4,2.9,2.4,1.9,1.4,0.9,0.5,0,-0.4,-0.7,-1.1,-1.3,-1.6,-1.9,-2.1,5,4.3,3.6,3,2.4,1.9,1.3,0.7,0.3,-0.2,-0.6,-1,-1.3,-1.6,-1.9,-2.2,-2.4,5.4,4.6,3.9,3.2,2.5,1.9,1.3,0.7,0.1,-0.4,-0.8,-1.2,-1.6,-1.9,-2.2,-2.4,-2.6,5.8,4.9,4.1,3.3,2.6,1.9,1.3,0.7,0.1,-0.4,-0.9,-1.3,-1.7,-2.1,-2.4,-2.6,-2.8,6.2,5.3,4.4,3.5,2.8,2,1.3,0.7,0.1,-0.5,-1,-1.5,-1.9,-2.2,-2.5,-2.8,-2.9,6.6,5.7,4.7,3.8,3,2.2,1.4,0.6,0.1,-0.5,-1.1,-1.5,-1.9,-2.3,-2.6,-2.9,-3,7.1,6.1,5.1,4.1,3.2,2.3,1.5,0.8,0.1,-0.5,-1.1,-1.6,-2,-2.4,-2.7,-2.9,-3.1,7.6,6.6,5.5,4.5,3.5,2.6,1.7,0.9,0.2,-0.4,-1,-1.5,-2,-2.3,-2.7,-2.9,-3.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '85807a', trim: 'a19a8c', base: '6b665e', roof: '6f6e6a' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[18.49,-13.81],[19.7,-10.5],[18.21,-7.31],[14.9,-6.1],[11.71,-7.59],[10.5,-10.9],[11.99,-14.09],[15.3,-15.3],[18.49,-13.81]],
      h: 8,
      thick: 0.75,
      color: '85807a',
      ragged: 0.16,
      step: 1.1,
      holes: [
        { edge: 0, n: 1, sill: 0, w: 2.2, h: 3.3, head: 'round' },
        { edge: 1, n: 1, sill: 0, w: 2.2, h: 3.3, head: 'round' },
        { edge: 2, n: 1, sill: 0, w: 2.2, h: 3.3, head: 'round' },
        { edge: 3, n: 1, sill: 0, w: 2.2, h: 3.3, head: 'round' },
        { edge: 4, n: 1, sill: 0, w: 2.2, h: 3.3, head: 'round' },
        { edge: 5, n: 1, sill: 0, w: 2.2, h: 3.3, head: 'round' },
        { edge: 6, n: 1, sill: 0, w: 2.2, h: 3.3, head: 'round' },
        { edge: 7, n: 1, sill: 0, w: 2.2, h: 3.3, head: 'round' },
        { edge: 0, n: 1, sill: 5, w: 0.6, h: 1.1, head: 'round' },
        { edge: 1, n: 1, sill: 5, w: 0.6, h: 1.1, head: 'round' },
        { edge: 2, n: 1, sill: 5, w: 0.6, h: 1.1, head: 'round' },
        { edge: 3, n: 1, sill: 5, w: 0.6, h: 1.1, head: 'round' },
        { edge: 4, n: 1, sill: 5, w: 0.6, h: 1.1, head: 'round' },
        { edge: 5, n: 1, sill: 5, w: 0.6, h: 1.1, head: 'round' },
        { edge: 6, n: 1, sill: 5, w: 0.6, h: 1.1, head: 'round' },
        { edge: 7, n: 1, sill: 5, w: 0.6, h: 1.1, head: 'round' }
      ]
    },
    { t: 'box', at: [18.49,3.5,-13.81], size: [1.05,0.35,1.05], color: 'a19a8c', deg: 0 },
    { t: 'box', at: [19.7,3.5,-10.5], size: [1.05,0.35,1.05], color: 'a19a8c', deg: 0 },
    { t: 'box', at: [18.21,3.5,-7.31], size: [1.05,0.35,1.05], color: 'a19a8c', deg: 0 },
    { t: 'box', at: [14.9,3.5,-6.1], size: [1.05,0.35,1.05], color: 'a19a8c', deg: 0 },
    { t: 'box', at: [11.71,3.5,-7.59], size: [1.05,0.35,1.05], color: 'a19a8c', deg: 0 },
    { t: 'box', at: [10.5,3.5,-10.9], size: [1.05,0.35,1.05], color: 'a19a8c', deg: 0 },
    { t: 'box', at: [11.99,3.5,-14.09], size: [1.05,0.35,1.05], color: 'a19a8c', deg: 0 },
    { t: 'box', at: [15.3,3.5,-15.3], size: [1.05,0.35,1.05], color: 'a19a8c', deg: 0 },
    { t: 'turned', at: [15.1,-10.7], layers: [[0,1.3],[0.5,1.2],[0.6,0.4],[1.4,0.45],[1.6,1]], color: '8f8a80' },
    { t: 'wall', path: [[11.5,1.4],[8.4,8.1]], h: 1.7, thick: 0.6, y: 3.1, color: 'a19a8c', ragged: 0.001, holes: [] },
    { t: 'column', at: [11.32,1.4], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [11.68,1.4], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [10.7,2.74], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [11.06,2.74], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [10.08,4.08], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [10.44,4.08], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [9.46,5.42], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [9.82,5.42], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [8.84,6.76], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [9.2,6.76], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [8.22,8.1], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'column', at: [8.58,8.1], y: 0.5, h: 2.6, r: 0.13, color: 'a19a8c', order: 'doric' },
    { t: 'wall', path: [[11.8,0.8],[8.1,8.8]], h: 0.6, thick: 0.9, color: '6f6a62', ragged: 0.1, step: 1.4 },
    {
      t: 'wall',
      path: [[1.2,-37.2],[16.1,-30.2]],
      h: [10.5,10],
      thick: 1.3,
      color: '85807a',
      ragged: 0.07,
      holes: [
        { edge: 0, n: 3, bay: 4.4, sill: 2.4, w: 1.1, h: 3, head: 'pointed' },
        { edge: 0, n: 2, bay: 4.4, sill: 7, w: 0.7, h: 1.6, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[16.1,-30.2],[13.2,-23.8]],
      h: [10,12],
      thick: 1.4,
      color: '85807a',
      ragged: 0.08,
      holes: [{"edge":0,"n":1,"sill":4.5,"w":1.2,"h":2.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[13.2,-23.8],[-2,-31]],
      h: [8.6,9],
      thick: 1.3,
      color: '85807a',
      ragged: 0.1,
      holes: [
        { edge: 0, at: 8, n: 1, sill: 0, w: 2.8, h: 4.6, head: 'pointed' },
        { edge: 0, at: 3, n: 1, sill: 2, w: 1, h: 2, head: 'pointed' },
        { edge: 0, at: 13, n: 1, sill: 2, w: 1, h: 2, head: 'pointed' }
      ]
    },
    { t: 'wall', path: [[-2,-31],[1.2,-37.2]], h: [11,11], thick: 1.3, color: '85807a', ragged: 0.2 },
    {
      t: 'wall',
      path: [[9,-8],[-3,17.5],[-27,6.5],[-13,-24],[0,-18]],
      h: 1,
      thick: 1.1,
      color: '6f6a62',
      ragged: 0.3,
      step: 1.4
    },
    {
      t: 'wall',
      path: [[5,-4],[-3.8,14.6],[-23,5.4],[-12,-19]],
      h: 0.6,
      thick: 1.1,
      color: '6f6a62',
      ragged: 0.3,
      step: 1.4,
      closed: false
    },
    {
      t: 'wall',
      path: [[-11.4,-34],[-27.4,0.2],[-32.5,11]],
      h: 1.4,
      thick: 1.1,
      color: '6f6a62',
      ragged: 0.3,
      step: 1.4
    },
    { t: 'wall', path: [[-24.6,-39.6],[-43.8,1],[-45,6]], h: 1.2, thick: 1.1, color: '6f6a62', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[-32.5,11],[-45,6]], h: 1.6, thick: 1.1, color: '6f6a62', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[-11.4,-34],[-24.6,-39.6]], h: 1.8, thick: 1.1, color: '6f6a62', ragged: 0.3, step: 1.4 },
    { t: 'box', at: [-20,0,-30], size: [1.5,1.7,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-25,0,-33], size: [1.5,1.7,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-22.07,0,-25.29], size: [1.5,0.9,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-27.07,0,-28.29], size: [1.5,0.9,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-24.14,0,-20.57], size: [1.5,0.9,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-29.14,0,-23.57], size: [1.5,0.9,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-26.21,0,-15.86], size: [1.5,1.7,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-31.21,0,-18.86], size: [1.5,1.7,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-28.29,0,-11.14], size: [1.5,0.9,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-33.29,0,-14.14], size: [1.5,0.9,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-30.36,0,-6.43], size: [1.5,0.9,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-35.36,0,-9.43], size: [1.5,0.9,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-32.43,0,-1.71], size: [1.5,1.7,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-37.43,0,-4.71], size: [1.5,1.7,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-34.5,0,3], size: [1.5,0.9,1.5], color: '85807a', deg: 25 },
    { t: 'box', at: [-39.5,0,0], size: [1.5,0.9,1.5], color: '85807a', deg: 25 },
    {
      t: 'wall',
      path: [[41.8,-1.9],[23.7,-10.3],[15.9,6.6],[34,15],[41.8,-1.9]],
      h: [2.2,1.4,1,1.6,2.2],
      thick: 1.1,
      color: '6f6a62',
      ragged: 0.3,
      step: 1.4
    },
    { t: 'wall', path: [[32.8,-6.1],[25,10.8]], h: 0.9, thick: 1.1, color: '6f6a62', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[18.8,0],[37,8.6]], h: 0.7, thick: 1.1, color: '6f6a62', ragged: 0.3, step: 1.4 }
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
