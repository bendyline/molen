// Kraton Kacirebonan: The palace of Kacirebon: low white halls with red tiled hip roofs, green-blue posts and shutters, behind a white gate with its own tiled roof and white garden walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kraton_kacirebonan',
  title: 'Kraton Kacirebonan',
  anchor: [108.5653871,-6.7252],
  heading: 0,
  description: 'The palace of Kacirebon: low white halls with red tiled hip roofs, green-blue posts and shutters, behind a white gate with its own tiled roof and white garden walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.7,
    z: -33.8,
    step: 6,
    nx: 9,
    h: [1.9,1.2,0.6,0,-0.6,-1.3,-1.8,-1.8,-1.8,1.9,1.2,0.6,0,-0.6,-1.3,-1.8,-1.8,-1.8,1.4,1,0.5,0,-0.5,-1.1,-1.6,-1.6,-1.6,0.9,0.6,0.3,0,-0.4,-0.9,-1.3,-1.3,-1.3,0.3,0.3,0.2,0,-0.3,-0.7,-1,-1,-1,0.1,0.1,0.1,0.1,-0.2,-0.5,-0.7,-0.8,-0.9,0.1,0.1,0.1,0.1,-0.1,-0.2,-0.4,-0.6,-0.7,0.1,0.1,0.1,0.1,0.1,0,-0.1,-0.3,-0.6,0.1,0.1,0.1,0.1,0.1,0,0,-0.4,-0.7,0.1,0.1,0.1,0.1,-0.1,-0.2,-0.4,-0.7,-1,0.1,0.1,0.1,0.1,-0.2,-0.5,-0.7,-1,-1.3,0.1,0.1,0.1,0,-0.4,-0.7,-1,-1.3,-1.6,0.1,-0.1,-0.2,-0.4,-0.7,-1,-1.3,-1.5,-1.7]
  }
};

const design = {
  front: 2,
  tone: { wall: 'efece4', trim: '2f7466', roof: 'b4593c', base: 'b9b2a6', door: '2f6b58', glass: '3a3a34' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-0.5,11.2,25.6,16,0] },
      h: 4.6,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        sillAt: 0.2,
        surround: 'flat',
        frame: '2f6b58',
        trim: '2f6b58',
        glass: '3a3a34'
      },
      base: { h: 0.5, out: 0.15, color: 'b9b2a6' },
      roof: { type: 'hip', pitch: 36, over: 1 }
    },
    {
      of: { rect: [0.2,0.2,25.2,7.4,0] },
      h: 4,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        sillAt: 0.2,
        surround: 'flat',
        frame: '2f6b58',
        trim: '2f6b58',
        glass: '3a3a34'
      },
      base: { h: 0.5, out: 0.15, color: 'b9b2a6' },
      roof: { type: 'hip', pitch: 33, over: 1 }
    },
    {
      of: { rect: [1,-7,22.6,6.6,0] },
      h: 3.5,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        sillAt: 0.2,
        surround: 'flat',
        frame: '2f6b58',
        trim: '2f6b58',
        glass: '3a3a34'
      },
      base: { h: 0.5, out: 0.15, color: 'b9b2a6' },
      roof: { type: 'hip', pitch: 30, over: 1 },
      faces: { "2": 'blank' }
    },
    {
      of: { rect: [-1,22.6,27.4,6.4,0] },
      h: 3.8,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        sillAt: 0.2,
        surround: 'flat',
        frame: '2f6b58',
        trim: '2f6b58',
        glass: '3a3a34'
      },
      base: { h: 0.5, out: 0.15, color: 'b9b2a6' },
      roof: { type: 'hip', pitch: 32, over: 1 }
    },
    {
      of: { rect: [-2,28,27,5.4,0] },
      h: 3.2,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        sillAt: 0.2,
        surround: 'flat',
        frame: '2f6b58',
        trim: '2f6b58',
        glass: '3a3a34'
      },
      base: { h: 0.5, out: 0.15, color: 'b9b2a6' },
      roof: { type: 'hip', pitch: 28, over: 1 }
    },
    {
      of: { rect: [14,12,4.4,11,0] },
      h: 3.1,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        sillAt: 0.2,
        surround: 'flat',
        frame: '2f6b58',
        trim: '2f6b58',
        glass: '3a3a34'
      },
      base: { h: 0.5, out: 0.15, color: 'b9b2a6' },
      roof: { type: 'hip', pitch: 30, over: 1 }
    },
    { of: { rect: [0,-27,6.4,3.8,0] }, y: 3.5, h: 0.35, face: 'blank', roof: { type: 'hip', pitch: 38, over: 0.9 } }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 2,
      edge: 2,
      depth: 2.4,
      h: 3,
      bay: 3.2,
      r: 0.12,
      order: 'square',
      color: '2f7466',
      roofColor: 'b4593c'
    },
    { t: 'door', mass: 2, edge: 2, x: 8.540000000000001, w: 1.5, h: 2.6, color: '2f6b58' },
    { t: 'door', mass: 2, edge: 2, x: 10.700000000000001, w: 1.5, h: 2.6, color: '2f6b58' },
    { t: 'door', mass: 2, edge: 2, x: 12.860000000000001, w: 1.5, h: 2.6, color: '2f6b58' },
    { t: 'box', at: [-2.6,0,-28.3], size: [0.55,3.5,0.55], color: 'efece4', deg: 0 },
    { t: 'box', at: [-2.6,0,-25.7], size: [0.55,3.5,0.55], color: 'efece4', deg: 0 },
    { t: 'box', at: [2.6,0,-28.3], size: [0.55,3.5,0.55], color: 'efece4', deg: 0 },
    { t: 'box', at: [2.6,0,-25.7], size: [0.55,3.5,0.55], color: 'efece4', deg: 0 },
    { t: 'box', at: [-2.6,0,-27], size: [0.3,3.4,2], color: '6a4a36', deg: 0 },
    { t: 'box', at: [2.6,0,-27], size: [0.3,3.4,2], color: '6a4a36', deg: 0 },
    { t: 'wall', path: [[-16,-27],[-3.2,-27]], h: 2.2, thick: 0.4 },
    { t: 'wall', path: [[3.2,-27],[16,-27]], h: 2.2, thick: 0.4 },
    { t: 'box', at: [-13.6,0,-27], size: [0.55,2.55,0.55], color: 'e4ded2', deg: 0 },
    { t: 'box', at: [4,0,-27], size: [0.55,2.55,0.55], color: 'e4ded2', deg: 0 },
    { t: 'box', at: [-11.2,0,-27], size: [0.55,2.55,0.55], color: 'e4ded2', deg: 0 },
    { t: 'box', at: [6.6,0,-27], size: [0.55,2.55,0.55], color: 'e4ded2', deg: 0 },
    { t: 'box', at: [-8.8,0,-27], size: [0.55,2.55,0.55], color: 'e4ded2', deg: 0 },
    { t: 'box', at: [9.2,0,-27], size: [0.55,2.55,0.55], color: 'e4ded2', deg: 0 },
    { t: 'box', at: [-6.4,0,-27], size: [0.55,2.55,0.55], color: 'e4ded2', deg: 0 },
    { t: 'box', at: [11.8,0,-27], size: [0.55,2.55,0.55], color: 'e4ded2', deg: 0 },
    { t: 'box', at: [-4,0,-27], size: [0.55,2.55,0.55], color: 'e4ded2', deg: 0 },
    { t: 'box', at: [14.4,0,-27], size: [0.55,2.55,0.55], color: 'e4ded2', deg: 0 }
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
