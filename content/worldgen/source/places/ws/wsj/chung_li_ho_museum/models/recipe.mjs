// Chung Li-ho Museum: A two-storey cream museum with a deep balcony behind a glass railing over the wide glazed entrance, grey louvred windows and a thin projecting roof edge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chung_li_ho_museum',
  title: 'Chung Li-ho Museum',
  anchor: [120.5861265,22.93320418],
  heading: -63.435,
  description: 'A two-storey cream museum with a deep balcony behind a glass railing over the wide glazed entrance, grey louvred windows and a thin projecting roof edge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-11.22,5.16],[11.41,5.53],[11.66,-4.43],[-11.21,-5.3]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'c6c4b8', wall2: 'f2e6c2', trim: 'f4ecd4', roof: '908c84', base: '8d8a80', glass: '5a6062', door: '2e3436' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    { of: 'plan', h: 3.5, floors: 1, face: 'blank', base: { h: 0.45, out: 0.1 }, roof: { type: 'flat' } },
    {
      of: { rect: [0,-0.9,22.2,8.6,0] },
      y: 3.5,
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3.7, w: 1.6, h: 0.62, lights: [2,2], surround: 'flat' },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [-0.6,3.2,5.9], size: [19,0.55,2.2], color: 'f0e9d2' },
    { t: 'box', at: [-8,3.75,6.9], size: [4.2,1.05,0.22], color: 'ebe3c9' },
    { t: 'box', at: [6.9,3.75,6.9], size: [3.9,1.05,0.22], color: 'ebe3c9' },
    { t: 'box', at: [-0.5,3.8,6.92], size: [10.6,0.95,0.05], color: '8fa3a6', slot: 'glass', bars: false },
    { t: 'box', at: [-0.5,4.75,6.92], size: [10.8,0.08,0.12], color: 'd9dcda' },
    { t: 'box', at: [-5.2,3.75,3.9], size: [0.34,2.95,0.34], color: '9c6a58' },
    { t: 'box', at: [0,3.75,3.9], size: [0.34,2.95,0.34], color: '9c6a58' },
    { t: 'box', at: [5,3.75,3.9], size: [0.34,2.95,0.34], color: '9c6a58' },
    { t: 'box', at: [0,6.8,0.55], size: [23.6,0.3,12.2], color: 'f0e9d2' },
    { t: 'box', at: [0,7.1,0.3], size: [22.6,0.22,11.2], color: '908c84' },
    { t: 'box', at: [-0.2,0.45,5.42], size: [4.6,2.55,0.1], color: '2e3436', slot: 'glass' },
    { t: 'box', at: [-0.2,3,5.48], size: [4.8,0.18,0.14], color: '8d8a80' },
    { t: 'box', at: [-0.4,2.55,6.98], size: [3.4,0.62,0.1], color: '7a2a24' },
    { t: 'box', at: [-0.4,2.6,7.04], size: [3,0.5,0.04], color: '8a342a' },
    { t: 'box', at: [-9.2,0.95,5.36], size: [1.85,2,0.08], color: '6e7068' },
    { t: 'box', at: [-9.2,1.1,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-9.2,1.3,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-9.2,1.5,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-9.2,1.7000000000000002,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-9.2,1.9000000000000001,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-9.2,2.1,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-9.2,2.3000000000000003,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-9.2,2.5,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-9.2,2.7,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-9.2,0.95,5.44], size: [0.09,2,0.06], color: '6e7068', near: 2 },
    { t: 'box', at: [-6.6,0.95,5.36], size: [1.85,2,0.08], color: '6e7068' },
    { t: 'box', at: [-6.6,1.1,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-6.6,1.3,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-6.6,1.5,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-6.6,1.7000000000000002,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-6.6,1.9000000000000001,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-6.6,2.1,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-6.6,2.3000000000000003,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-6.6,2.5,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-6.6,2.7,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [-6.6,0.95,5.44], size: [0.09,2,0.06], color: '6e7068', near: 2 },
    { t: 'box', at: [6,0.95,5.36], size: [1.85,2,0.08], color: '6e7068' },
    { t: 'box', at: [6,1.1,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [6,1.3,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [6,1.5,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [6,1.7000000000000002,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [6,1.9000000000000001,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [6,2.1,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [6,2.3000000000000003,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [6,2.5,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [6,2.7,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [6,0.95,5.44], size: [0.09,2,0.06], color: '6e7068', near: 2 },
    { t: 'box', at: [8.9,0.95,5.36], size: [1.85,2,0.08], color: '6e7068' },
    { t: 'box', at: [8.9,1.1,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [8.9,1.3,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [8.9,1.5,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [8.9,1.7000000000000002,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [8.9,1.9000000000000001,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [8.9,2.1,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [8.9,2.3000000000000003,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [8.9,2.5,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [8.9,2.7,5.43], size: [1.6,0.09,0.06], color: 'a29c8c', near: 2 },
    { t: 'box', at: [8.9,0.95,5.44], size: [0.09,2,0.06], color: '6e7068', near: 2 },
    { t: 'steps', at: [-0.2,6.4], n: 3, w: 5, h: 0.45, out: 0.8 }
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
