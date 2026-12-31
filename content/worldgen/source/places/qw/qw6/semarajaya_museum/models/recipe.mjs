// Semarajaya Museum: Regency museum in Klungkung, Bali: a long low hall under a dark red tiled hip roof with an open columned porch whose white gable faces the lawn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'semarajaya_museum',
  title: 'Semarajaya Museum',
  anchor: [115.4026604,-8.53555534],
  heading: -83.089,
  description: 'Regency museum in Klungkung, Bali: a long low hall under a dark red tiled hip roof with an open columned porch whose white gable faces the lawn.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.1,
    z: -25.5,
    step: 6,
    nx: 12,
    h: [0.4,0.8,1.1,1.1,1.1,1.1,1.1,1.1,1.1,1.3,1.6,1.9,0.4,0.7,1,1,0.9,0.9,0.9,1,1.1,1.3,1.5,1.8,0.3,0.5,0.6,0.6,0.6,0.6,0.6,0.8,1,1.2,1.5,1.8,0.1,0.2,0.3,0.3,0.3,0.2,0.3,0.6,0.9,1.2,1.5,1.8,0.1,0,0,0,0,0,0.2,0.5,0.8,1.2,1.4,1.7,-0.2,-0.3,-0.3,-0.3,-0.2,-0.1,0.1,0.4,0.8,1.1,1.4,1.7,-0.6,-0.6,-0.7,-0.6,-0.4,-0.2,0.1,0.4,0.7,1.1,1.4,1.7,-0.9,-1,-1,-1,-0.6,-0.3,0,0.4,0.7,1,1.4,1.8,-1,-1,-1,-1,-0.7,-0.3,0,0.3,0.7,1,1.4,1.9,-1,-1,-1,-1,-0.7,-0.4,-0.1,0.3,0.6,1,1.4,2.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b5986f', wall2: '8d5440', trim: 'e8e0ca', roof: '8d3f37', base: '8d5440', glass: '2e2c28', door: '4c2f20' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: { rect: [0,7,49.2,9.2,0] },
      y: 1.1,
      h: 3.6,
      floors: 1,
      face: { style: 'classical', bay: 3.4, w: 1.6, h: 0.68, frame: '4c2f20' },
      cornice: 'none',
      base: false,
      roof: { type: 'hip', pitch: 36, over: 2.5 }
    },
    {
      of: { rect: [17.1,-8.9,15,22.8,0] },
      y: 1.1,
      h: 3.55,
      floors: 1,
      face: { style: 'classical', bay: 3.6, w: 1.4, h: 0.6, frame: '4c2f20' },
      cornice: 'none',
      base: false,
      roof: { type: 'hip', pitch: 33, over: 1.2 }
    },
    { of: { rect: [0,3.4,49.8,2,0] }, h: 0.05, hidden: true },
    {
      of: { rect: [0,7.7,49.6,12.4,0] },
      h: 1.1,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [17.1,-8.9,15.4,23.2,0] },
      h: 1.08,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1,15,13,11.2,0] },
      y: 5,
      h: 0.6,
      floors: 1,
      face: 'blank',
      color: 'e8e0ca',
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 1.1, gables: [0], gableColor: 'eeeae0', verge: 'board' }
    },
    {
      of: { rect: [-1,17,11.2,7.4,0] },
      h: 1.12,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [-22.6,1.1,13.3], size: [0.45,3.5,0.45], color: 'e8e0ca' },
    { t: 'box', at: [-22.6,1.1,13.3], size: [0.75,0.7,0.75], color: '8d5440' },
    { t: 'box', at: [-18,1.1,13.3], size: [0.45,3.5,0.45], color: 'e8e0ca' },
    { t: 'box', at: [-18,1.1,13.3], size: [0.75,0.7,0.75], color: '8d5440' },
    { t: 'box', at: [-13.4,1.1,13.3], size: [0.45,3.5,0.45], color: 'e8e0ca' },
    { t: 'box', at: [-13.4,1.1,13.3], size: [0.75,0.7,0.75], color: '8d5440' },
    { t: 'box', at: [-8.8,1.1,13.3], size: [0.45,3.5,0.45], color: 'e8e0ca' },
    { t: 'box', at: [-8.8,1.1,13.3], size: [0.75,0.7,0.75], color: '8d5440' },
    { t: 'box', at: [6.8,1.1,13.3], size: [0.45,3.5,0.45], color: 'e8e0ca' },
    { t: 'box', at: [6.8,1.1,13.3], size: [0.75,0.7,0.75], color: '8d5440' },
    { t: 'box', at: [11.4,1.1,13.3], size: [0.45,3.5,0.45], color: 'e8e0ca' },
    { t: 'box', at: [11.4,1.1,13.3], size: [0.75,0.7,0.75], color: '8d5440' },
    { t: 'box', at: [16,1.1,13.3], size: [0.45,3.5,0.45], color: 'e8e0ca' },
    { t: 'box', at: [16,1.1,13.3], size: [0.75,0.7,0.75], color: '8d5440' },
    { t: 'box', at: [20.4,1.1,13.3], size: [0.45,3.5,0.45], color: 'e8e0ca' },
    { t: 'box', at: [20.4,1.1,13.3], size: [0.75,0.7,0.75], color: '8d5440' },
    { t: 'box', at: [23.8,1.1,13.3], size: [0.45,3.5,0.45], color: 'e8e0ca' },
    { t: 'box', at: [23.8,1.1,13.3], size: [0.75,0.7,0.75], color: '8d5440' },
    { t: 'box', at: [-6.1,1.1,20.1], size: [0.55,3.9,0.55], color: 'e8e0ca' },
    { t: 'box', at: [-6.1,1.1,20.1], size: [0.95,1,0.95], color: '8d5440' },
    { t: 'box', at: [-3,1.1,20.1], size: [0.55,3.9,0.55], color: 'e8e0ca' },
    { t: 'box', at: [-3,1.1,20.1], size: [0.95,1,0.95], color: '8d5440' },
    { t: 'box', at: [1,1.1,20.1], size: [0.55,3.9,0.55], color: 'e8e0ca' },
    { t: 'box', at: [1,1.1,20.1], size: [0.95,1,0.95], color: '8d5440' },
    { t: 'box', at: [4.1,1.1,20.1], size: [0.55,3.9,0.55], color: 'e8e0ca' },
    { t: 'box', at: [4.1,1.1,20.1], size: [0.95,1,0.95], color: '8d5440' },
    { t: 'box', at: [-1,6.5,20.66], size: [2,0.8,0.1], color: 'b79a4c' },
    { t: 'finial', at: [-1,20.9], y: 10.2, kind: 'spire', h: 1.3, color: '6b332c' },
    { t: 'door', mass: 0, edge: 0, u: 0.48, w: 2.2, h: 2.8, steps: 0 },
    { t: 'steps', at: [-1,21.4], deg: 0, w: 3.4, h: 1.1, n: 5, out: 0.5 },
    { t: 'box', at: [-3.1,0,21.6], size: [0.5,1.6,2], color: '8d5440' },
    { t: 'box', at: [1.1,0,21.6], size: [0.5,1.6,2], color: '8d5440' }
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
