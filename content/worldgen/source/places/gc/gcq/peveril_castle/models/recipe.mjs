// Peveril Castle: Peveril Castle: the roofless square keep standing high above Castleton and Cave Dale, pale gritstone and rubble with flat pilaster strips at the corners, a few round headed openings and an uneven broken top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'peveril_castle',
  title: 'Peveril Castle',
  anchor: [-1.77738433,53.33992351],
  heading: 138.36646066,
  description: 'Peveril Castle: the roofless square keep standing high above Castleton and Cave Dale, pale gritstone and rubble with flat pilaster strips at the corners, a few round headed openings and an uneven broken top.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -11.7,
    z: -12,
    step: 6,
    nx: 8,
    h: [-6.2,-6.3,-6.9,-7.4,-7.8,-8.2,-8.3,-8.2,-2.4,-2.8,-3.1,-3.6,-4.1,-4.3,-4.5,-4.3,0.7,0.2,0,-0.4,-1,-1.2,-1.1,-0.9,2.6,2.8,2,1.7,1.6,1.2,1.4,2,4.1,3.6,3.5,3,2.6,2.9,3,3.6]
  }
};

const design = {
  front: 0,
  tone: { wall: '9c9483', base: '8a8273' },
  mat: { wall: 'stone_ashlar' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[5.4,-5.3],[-4.9,-5.6],[-5.4,5.6],[5,6]],
      h: [19,16,17.5,14.5],
      thick: 2.2,
      ragged: 0.14,
      step: 1.2,
      closed: true,
      color: '9c9483',
      holes: [
        { edge: 0, w: 1, h: 2, sill: 10.5, head: 'round' },
        { edge: 0, at: 3.4, w: 0.45, h: 0.9, sill: 5.5 },
        { edge: 1, w: 1, h: 2, sill: 10.5, head: 'round' },
        { edge: 1, at: 3.4, w: 0.45, h: 0.9, sill: 5.5 },
        { edge: 2, w: 1, h: 2, sill: 10.5, head: 'round' },
        { edge: 2, at: 3.4, w: 0.45, h: 0.9, sill: 5.5 },
        { edge: 3, w: 1, h: 2, sill: 10.5, head: 'round' },
        { edge: 3, at: 3.4, w: 0.45, h: 0.9, sill: 5.5 },
        { edge: 1, at: 7.6, w: 1.3, h: 2.6, sill: 5, head: 'round' }
      ]
    },
    { t: 'box', at: [6.45,-2,-4.85], size: [0.5,17.4,2.2], color: '8a8273', deg: 0 },
    { t: 'box', at: [4.95,-2,-6.35], size: [2.2,17.4,0.5], color: '8a8273', deg: 0 },
    { t: 'box', at: [-5.95,-2,-5.15], size: [0.5,17.4,2.2], color: '8a8273', deg: 0 },
    { t: 'box', at: [-4.45,-2,-6.65], size: [2.2,17.4,0.5], color: '8a8273', deg: 0 },
    { t: 'box', at: [-6.45,-2,5.15], size: [0.5,17.4,2.2], color: '8a8273', deg: 0 },
    { t: 'box', at: [-4.95,-2,6.65], size: [2.2,17.4,0.5], color: '8a8273', deg: 0 },
    { t: 'box', at: [6.05,-2,5.55], size: [0.5,17.4,2.2], color: '8a8273', deg: 0 },
    { t: 'box', at: [4.55,-2,7.05], size: [2.2,17.4,0.5], color: '8a8273', deg: 0 },
    { t: 'wall', path: [[5.6,-5.6],[15,-7],[22,-6]], h: [7,4,2.5], thick: 1.8, ragged: 0.35, step: 1.6, color: '8a8273' },
    { t: 'prism', of: { rect: [-6.6,1.5,2.2,2.8,0] }, y: -3, h: 11.5, inset: 0.3, slot: 'wall', color: '9c9483' }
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
