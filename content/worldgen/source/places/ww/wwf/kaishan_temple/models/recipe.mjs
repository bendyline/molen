// Kaishan Temple: The great hall of Kaishan Temple near Gaobeidian, a Liao timber hall: a stone terrace with a central stair, five bays of salmon-red wall with a brown double door and lattice windows in the end bays, heavy brackets and a grey hipped roof with curled ridge ends, a stone tablet before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaishan_temple',
  title: 'Kaishan Temple',
  anchor: [115.98285304,39.24591966],
  heading: -6.34019175,
  description: 'The great hall of Kaishan Temple near Gaobeidian, a Liao timber hall: a stone terrace with a central stair, five bays of salmon-red wall with a brown double door and lattice windows in the end bays, heavy brackets and a grey hipped roof with curled ridge ends, a stone tablet before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b9604e', trim: '6c655a', roof: '7c786c', base: '93908a', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'wood_vertical', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0.2,1.3,17.6,12,0] },
      h: 1.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: '93908a' }
    },
    {
      of: { rect: [0.2,-0.5,15.6,7.8,0] },
      y: 1.2,
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flared', rise: 3.8, over: 2.3, lift: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [-7.45,1.2,3.45], size: [0.42,3.5,0.42], color: '544b3e', deg: 0 },
    { t: 'box', at: [-4.39,1.2,3.45], size: [0.42,3.5,0.42], color: '544b3e', deg: 0 },
    { t: 'box', at: [-1.33,1.2,3.45], size: [0.42,3.5,0.42], color: '544b3e', deg: 0 },
    { t: 'box', at: [1.73,1.2,3.45], size: [0.42,3.5,0.42], color: '544b3e', deg: 0 },
    { t: 'box', at: [4.79,1.2,3.45], size: [0.42,3.5,0.42], color: '544b3e', deg: 0 },
    { t: 'box', at: [7.85,1.2,3.45], size: [0.42,3.5,0.42], color: '544b3e', deg: 0 },
    { t: 'box', at: [0.2,1.2,3.46], size: [2.6,3.3,0.12], color: '5e4032', deg: 0 },
    { t: 'box', at: [0.2,1.2,3.54], size: [0.12,3.3,0.06], color: '2a1b14', deg: 0 },
    { t: 'box', at: [-5.92,2.9,3.44], size: [2.3,1.7,0.1], color: '5e4032', deg: 0, near: 1 },
    { t: 'box', at: [-6.62,3,3.52], size: [0.1,1.5,0.05], color: '2a1b14', deg: 0, near: 1 },
    { t: 'box', at: [-6.15,3,3.52], size: [0.1,1.5,0.05], color: '2a1b14', deg: 0, near: 1 },
    { t: 'box', at: [-5.69,3,3.52], size: [0.1,1.5,0.05], color: '2a1b14', deg: 0, near: 1 },
    { t: 'box', at: [-5.22,3,3.52], size: [0.1,1.5,0.05], color: '2a1b14', deg: 0, near: 1 },
    { t: 'box', at: [6.32,2.9,3.44], size: [2.3,1.7,0.1], color: '5e4032', deg: 0, near: 1 },
    { t: 'box', at: [5.62,3,3.52], size: [0.1,1.5,0.05], color: '2a1b14', deg: 0, near: 1 },
    { t: 'box', at: [6.09,3,3.52], size: [0.1,1.5,0.05], color: '2a1b14', deg: 0, near: 1 },
    { t: 'box', at: [6.55,3,3.52], size: [0.1,1.5,0.05], color: '2a1b14', deg: 0, near: 1 },
    { t: 'box', at: [7.02,3,3.52], size: [0.1,1.5,0.05], color: '2a1b14', deg: 0, near: 1 },
    { t: 'box', at: [0.2,4.6,3.48], size: [15.8,0.3,0.24], color: '544b3e', deg: 0 },
    { t: 'box', at: [0.2,4.9799999999999995,3.52], size: [15.8,0.62,0.22], color: '544b3e', deg: 0 },
    { t: 'box', at: [0.2,4.8,3.54], size: [15.8,0.18,0.24], color: '7b7258', deg: 0 },
    { t: 'box', at: [-7.4,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [-5.88,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [-4.36,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [-2.84,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [-1.32,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [0.2,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [1.72,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [3.24,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [4.76,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [6.28,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [7.8,5.1,3.74], size: [0.34,0.42,0.3], color: '7b7258', deg: 0, near: 2 },
    { t: 'box', at: [0.2,9.2,-0.5], size: [8.6,0.55,0.45], color: '67645c', deg: 0 },
    { t: 'box', at: [-4.1,9.25,-0.5], size: [0.55,1.05,0.55], color: '67645c', deg: 0, near: 1 },
    { t: 'box', at: [-3.76,10.25,-0.5], size: [0.34,0.45,0.4], color: '67645c', deg: 0, near: 1 },
    { t: 'box', at: [4.5,9.25,-0.5], size: [0.55,1.05,0.55], color: '67645c', deg: 0, near: 1 },
    { t: 'box', at: [4.16,10.25,-0.5], size: [0.34,0.45,0.4], color: '67645c', deg: 0, near: 1 },
    { t: 'steps', mass: 0, edge: 0, w: 4.4, h: 1.2, n: 7, out: 0.36, color: '93908a' },
    { t: 'box', at: [-3.4,0,10.3], size: [1.5,0.7,1.1], color: 'a8a296', deg: 0, near: 1 },
    { t: 'box', at: [-3.4,0.7,10.3], size: [0.85,3.2,0.4], color: 'd2cab8', deg: 0 },
    {
      t: 'turned',
      at: [0.2,10.7],
      layers: [[0,0.7],[0.5,0.4],[1,0.8],[1.6,0.75],[1.8,0.3],[2.3,0.6],[2.8,0.05]],
      color: '3a302a',
      n: 8
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
