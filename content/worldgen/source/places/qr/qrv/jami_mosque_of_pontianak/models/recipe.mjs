// Jami Mosque of Pontianak: Timber mosque on posts by the river: a broad low hip roof with a yellow gable over the entrance, two smaller roof tiers with window bands, a square lantern with a steep cap and two little turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jami_mosque_of_pontianak',
  title: 'Jami Mosque of Pontianak',
  anchor: [109.34767228,-0.02676876],
  heading: 17.8786966,
  description: 'Timber mosque on posts by the river: a broad low hip roof with a yellow gable over the entrance, two smaller roof tiers with window bands, a square lantern with a steep cap and two little turrets.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-18.87,16.41],[19.18,15.74],[18.64,-16.09],[-19.51,-15.71]]}],
  parts: [],
  ground: {
    x: -23.6,
    z: -20.2,
    step: 6,
    nx: 9,
    h: [2,1.9,1.8,1.7,1.6,1.5,1.7,2,2.3,1.7,1.6,1.5,1.3,1.2,1.2,1.4,1.7,2.2,1.3,1.1,0.9,0.8,0.7,0.8,1,1.4,1.9,0.7,0.5,0.3,0.2,0.2,0.3,0.5,1.1,1.7,0.1,-0.1,-0.3,-0.5,-0.2,0,0.4,0.9,1.5,-0.4,-0.5,-0.6,-0.8,-0.6,-0.2,0.2,0.7,1.3,-0.4,-0.5,-0.7,-1,-1,-0.6,0,0.5,1.1,-0.3,-0.5,-0.8,-1.2,-1.4,-0.8,-0.2,0.4,0.9,-0.2,-0.4,-0.7,-0.9,-1.1,-0.7,-0.2,0.3,0.7]
  }
};

const design = {
  tone: { wall: 'd2a93c', trim: '4f8a58', roof: '6e4438', base: '8d7a58', glass: '2e3a34', door: '3f6b45' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: 'plan',
      grow: -2.6,
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3.1, w: 1.3, h: 0.7, head: 'flat', sillAt: 0.12, frame: '3f6b45' },
      base: { h: 0.9, out: 0.2, color: '8d7a58' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 2.7, top: 10.2 }
    },
    {
      of: { rect: [0,0.1,23.6,22.4,0] },
      y: 8.2,
      h: 2.9,
      face: { style: 'ribbon', h: 0.55, sillAt: 0.3 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 1.7, top: 13.6 }
    },
    {
      of: { rect: [0,0.1,9.2,9.2,0] },
      y: 12.4,
      h: 2.1,
      face: { style: 'ribbon', h: 0.5, sillAt: 0.35 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 28, over: 1.3, top: 16.1 }
    },
    {
      of: { rect: [0,0.1,4.4,4.4,0] },
      y: 15.6,
      h: 1.7,
      face: { style: 'arched', bay: 1.4, w: 0.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 3.2, over: 0.9 }
    },
    {
      of: { rect: [0,15.4,9.6,5.6,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.7, gableColor: 'd9b445' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'colonnade', mass: 0, edges: [0,1,2,3], depth: 2.3, h: 4.4, bay: 3.1, r: 0.17, roof: 0, order: 'square' },
    { t: 'door', mass: 4, edge: 0, w: 2.6, h: 3.2, color: '8c3a2a' },
    { t: 'box', at: [-7.2,12.2,8], size: [1.9,2.2,1.9], color: 'd2a93c' },
    { t: 'box', at: [7.2,12.2,8], size: [1.9,2.2,1.9], color: 'd2a93c' },
    { t: 'turned', at: [-7.2,8], layers: [[14.4,1.5],[15.2,0.7],[16.2,0.08]], color: '6e4438' },
    { t: 'turned', at: [7.2,8], layers: [[14.4,1.5],[15.2,0.7],[16.2,0.08]], color: '6e4438' },
    { t: 'finial', at: [0,0.1], y: 20.3, kind: 'spire', h: 1.2 },
    { t: 'box', at: [-5.6,0,19.4], size: [0.45,4.6,0.45], color: 'c98a2c' },
    { t: 'box', at: [5.6,0,19.4], size: [0.45,4.6,0.45], color: 'c98a2c' }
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
