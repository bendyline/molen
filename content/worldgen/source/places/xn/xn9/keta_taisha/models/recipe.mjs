// Keta Taisha: The worship hall of Keta Taisha in Hakui: an unpainted timber hall raised on a railed veranda, open at the front between two hung doors, under a very deep bark roof whose great gable faces the approach, with a stone stair and offering box.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'keta_taisha',
  title: 'Keta Taisha',
  anchor: [136.76748314,36.92595059],
  heading: 6.70983681,
  description: 'The worship hall of Keta Taisha in Hakui: an unpainted timber hall raised on a railed veranda, open at the front between two hung doors, under a very deep bark roof whose great gable faces the approach, with a stone stair and offering box.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '847564', trim: '5a4a3a', roof: '715a49', base: 'a8a59a', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-0.7,13.6,14.6,0] },
      h: 0.7,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: 'a8a59a' }
    },
    {
      of: { rect: [0,-1.3,10,11,0] },
      y: 1.9,
      h: 4.3,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.6, h: 0.66, frame: '4a3c30', trim: '4a3c30', glass: '6c6254' },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.4, over: 2.7, lift: 1, dir: 90, gablet: 0.62, gableColor: '6a5a49' }
    }
  ],
  parts: [
    { t: 'box', at: [0,1.65,-0.7], size: [13,0.3,14], color: '4a3c30', deg: 0 },
    { t: 'box', at: [-6.2,0.7,6], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-6.2,0.7,-7.4], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-4.65,0.7,6], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-4.65,0.7,-7.4], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-3.1,0.7,6], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-3.1,0.7,-7.4], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-1.55,0.7,6], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-1.55,0.7,-7.4], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [0,0.7,6], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [0,0.7,-7.4], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [1.55,0.7,6], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [1.55,0.7,-7.4], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [3.1,0.7,6], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [3.1,0.7,-7.4], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [4.65,0.7,6], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [4.65,0.7,-7.4], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [6.2,0.7,6], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [6.2,0.7,-7.4], size: [0.26,0.95,0.26], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-6.4,1.95,6.1], size: [0.16,0.85,0.16], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-5.12,1.95,6.1], size: [0.16,0.85,0.16], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-3.84,1.95,6.1], size: [0.16,0.85,0.16], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-2.56,1.95,6.1], size: [0.16,0.85,0.16], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [2.56,1.95,6.1], size: [0.16,0.85,0.16], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [3.84,1.95,6.1], size: [0.16,0.85,0.16], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [5.12,1.95,6.1], size: [0.16,0.85,0.16], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [6.4,1.95,6.1], size: [0.16,0.85,0.16], color: '847564', deg: 0, near: 1 },
    { t: 'box', at: [-4.2,2.75,6.1], size: [4.6,0.14,0.18], color: '847564', deg: 0 },
    { t: 'box', at: [-4.2,2.35,6.1], size: [4.6,0.1,0.12], color: '847564', deg: 0 },
    { t: 'box', at: [4.2,2.75,6.1], size: [4.6,0.14,0.18], color: '847564', deg: 0 },
    { t: 'box', at: [4.2,2.35,6.1], size: [4.6,0.1,0.12], color: '847564', deg: 0 },
    { t: 'box', at: [0,1.95,4.22], size: [6.4,3.3,0.08], color: '1c1714', deg: 0 },
    { t: 'box', at: [-2.3,1.95,4.35], size: [1.5,3.2,0.14], color: '735c48', deg: 0 },
    { t: 'box', at: [2.3,1.95,4.35], size: [1.5,3.2,0.14], color: '735c48', deg: 0 },
    { t: 'box', at: [-4.1,2.3,4.26], size: [1.6,2.6,0.08], color: '6e6152', deg: 0, near: 1 },
    { t: 'box', at: [4.1,2.3,4.26], size: [1.6,2.6,0.08], color: '6e6152', deg: 0, near: 1 },
    { t: 'box', at: [-5,1.9,4.4], size: [0.36,4.2,0.36], color: '847564', deg: 0 },
    { t: 'box', at: [-3.2,1.9,4.4], size: [0.36,4.2,0.36], color: '847564', deg: 0 },
    { t: 'box', at: [3.2,1.9,4.4], size: [0.36,4.2,0.36], color: '847564', deg: 0 },
    { t: 'box', at: [5,1.9,4.4], size: [0.36,4.2,0.36], color: '847564', deg: 0 },
    { t: 'box', at: [0,5.2,4.35], size: [10.2,0.3,0.3], color: '4a3c30', deg: 0 },
    { t: 'box', at: [0,5.58,4.37], size: [10.2,0.62,0.22], color: '4a3c30', deg: 0 },
    { t: 'box', at: [0,5.4,4.39], size: [10.2,0.18,0.24], color: '8f826c', deg: 0 },
    { t: 'box', at: [-4.8,5.7,4.59], size: [0.34,0.42,0.3], color: '8f826c', deg: 0, near: 2 },
    { t: 'box', at: [-3.429,5.7,4.59], size: [0.34,0.42,0.3], color: '8f826c', deg: 0, near: 2 },
    { t: 'box', at: [-2.057,5.7,4.59], size: [0.34,0.42,0.3], color: '8f826c', deg: 0, near: 2 },
    { t: 'box', at: [-0.686,5.7,4.59], size: [0.34,0.42,0.3], color: '8f826c', deg: 0, near: 2 },
    { t: 'box', at: [0.686,5.7,4.59], size: [0.34,0.42,0.3], color: '8f826c', deg: 0, near: 2 },
    { t: 'box', at: [2.057,5.7,4.59], size: [0.34,0.42,0.3], color: '8f826c', deg: 0, near: 2 },
    { t: 'box', at: [3.429,5.7,4.59], size: [0.34,0.42,0.3], color: '8f826c', deg: 0, near: 2 },
    { t: 'box', at: [4.8,5.7,4.59], size: [0.34,0.42,0.3], color: '8f826c', deg: 0, near: 2 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'bdb6a6',
      faces: [[[-0.5,9.2,2.34],[0,8.6,2.34],[0.5,9.2,2.34],[0,9.8,2.34]]],
      near: 1
    },
    { t: 'box', at: [0,11.45,-1.3], size: [0.55,0.55,9.6], color: '3f342b', deg: 0 },
    { t: 'turned', at: [0,3.5], layers: [[11.7,0.35],[12.4,0.3],[12.8,0.05]], color: '77887a', n: 8, near: 1 },
    { t: 'steps', mass: 0, edge: 0, w: 3.4, h: 0.7, n: 4, out: 0.34, color: 'a8a59a' },
    { t: 'box', at: [0,0,6.5], size: [3,1.95,0.36], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,6.86], size: [3,1.5899999999999999,0.36], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,7.22], size: [3,1.23,0.36], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,7.58], size: [3,0.8699999999999999,0.36], color: '9a948a', deg: 0 },
    { t: 'box', at: [0,0,7.94], size: [3,0.51,0.36], color: '9a948a', deg: 0 },
    { t: 'box', at: [-1.75,0,7.2], size: [0.25,1.5,2], color: 'bdb6a6', deg: 0, near: 1 },
    { t: 'box', at: [1.75,0,7.2], size: [0.25,1.5,2], color: 'bdb6a6', deg: 0, near: 1 },
    { t: 'box', at: [0,0,9.5], size: [1.6,0.9,0.8], color: '8a7458', deg: 0, near: 1 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
