// Purbeck Mineral and Mining Museum: Small museum of clay mining beside the Swanage Railway at Norden: low timber-boarded sheds with gray-green metal roofs, a gabled entrance wing and a long narrow wagon shed.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'purbeck_mineral_and_mining_museum',
  title: 'Purbeck Mineral and Mining Museum',
  anchor: [-2.0616022,50.6450529],
  heading: -0.171989,
  description: 'Small museum of clay mining beside the Swanage Railway at Norden: low timber-boarded sheds with gray-green metal roofs, a gabled entrance wing and a long narrow wagon shed.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.4,
    z: -12.6,
    step: 6,
    nx: 10,
    h: [-1,-1.1,-1.1,-1.2,-1.2,-1.3,-1.4,-1.4,-1.5,-1.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-1,0.1,0.1,0.1,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.4,0.3,0.1,0.1,0.8,0.9,0.9,0.9,1,0.9,0.9,0.8,0.7,0.6,1.1,1.1,1.2,1.3,1.3,1.3,1.3,1.2,1.1,1]
  }
};

const design = {
  front: 3,
  tone: {
    wall: '5f7257',
    wall2: '7b6a55',
    roof: '7f8a80',
    roof2: '8b8f8b',
    trim: 'd8d6c8',
    base: '9a958a',
    glass: '333c40',
    door: '3a332b'
  },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'wood_vertical',
    roof: 'metal_standing_seam',
    roof2: 'metal_standing_seam',
    trim: 'wood_painted_lap',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { rect: [9.700000000000001,-1.625,19.8,6.75,0] },
      h: 3.5,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.4, h: 0.36, sillAt: 0.36, surround: 'flat', lights: [2,2] },
      base: { h: 0.3, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 28, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-3.624999999999999,-5.825,35.05,4.950000000000001,0] },
      h: 2.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 5, w: 1.5, h: 0.3, sillAt: 0.45, surround: 'none' },
      faces: { "3": 'blank' },
      base: { h: 0.25, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 26, over: 0.3, slot: 'roof2' }
    },
    {
      of: { rect: [2.725,5.275,5.8500000000000005,11.55,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1.2, h: 0.4, sillAt: 0.34, surround: 'flat', lights: [2,2] },
      faces: { "0": 'blank' },
      base: { h: 0.25, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.4, verge: 'board' }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 0, u: 0.5, w: 1.9, h: 2.3, lights: [2,2], surround: 'flat', color: '3a332b' },
    { t: 'window', head: 'flat', mass: 2, edge: 0, x: 1.1, y: 0.95, w: 1, h: 1.2, lights: [2,2] },
    { t: 'window', head: 'flat', mass: 2, edge: 0, x: 4.75, y: 0.95, w: 1, h: 1.2, lights: [2,2] },
    { t: 'relief', mass: 2, edge: 0, y: 2.85, w: 3, h: 0.5, d: 0.07, color: 'e4e2d4' },
    { t: 'door', mass: 1, edge: 3, u: 0.5, w: 3, h: 2.6, surround: 'flat', color: '4d4136' },
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 2.8, h: 2.7, surround: 'flat', color: '4d4136' },
    { t: 'door', mass: 1, edge: 0, u: 0.12, w: 1.2, h: 2.1, surround: 'flat', color: '4d4136' },
    { t: 'wall', path: [[7.4,11],[13,11]], h: 1.1, thick: 0.08, slot: 'wall2', color: '8a7659' },
    { t: 'wall', path: [[7.4,11],[7.4,6]], h: 1.1, thick: 0.08, slot: 'wall2', color: '8a7659' }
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
