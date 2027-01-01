// Martin Murphy House: Long pale two-storey house with a green-gray hip roof and a two-storey gallery of thin white posts and rails, dark shutters beside the windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'martin_murphy_house',
  title: 'Martin Murphy House',
  anchor: [-122.02586214,37.38220642],
  heading: 14.534,
  description: 'Long pale two-storey house with a green-gray hip roof and a two-storey gallery of thin white posts and rails, dark shutters beside the windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-13.93,-2.5],[-11.98,-2.53],[-12.05,1.9],[-14,1.93],[-14.14,12.75],[14.12,13.01],[14.25,2.19],[6.88,2.14],[7.07,-2.8],[14.21,-2.69],[14.41,-13.28],[-13.8,-13.32]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  tone: { wall: 'e8e4d8', trim: 'f4f2ea', roof: '6c7d6e', base: '9a6b58', glass: '34404a', door: '3a3f38' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 2,
      face: {
        bay: 2.6,
        w: 1,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: 'f4f2ea',
        shutters: { color: '26402f', kind: 'louvre' }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.6, top: 3.6 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edge: 4,
      y: 0.5,
      depth: 2.6,
      h: 2.8,
      bay: 2.8,
      r: 0.09,
      order: 'square',
      color: 'f4f2ea',
      roof: 0,
      rail: 1
    },
    {
      t: 'veranda',
      mass: 0,
      edge: 4,
      y: 3.5,
      depth: 2.6,
      h: 2.6,
      bay: 2.8,
      r: 0.09,
      order: 'square',
      color: 'f4f2ea',
      roof: 0.5,
      roofColor: '6c7d6e',
      rail: 1,
      open: 0.2
    },
    { t: 'door', edge: 4, w: 1.4, h: 2.5, y: 0.6, lights: [2,1] },
    { t: 'door', edge: 4, w: 1.1, h: 2.3, y: 3.6 },
    { t: 'steps', edge: 4, n: 4, w: 2.4, h: 0.6, out: 3.8 },
    { t: 'box', at: [-11.92,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-10.479999999999999,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-11.92,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-10.479999999999999,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-9.12,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-7.679999999999999,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-9.12,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-7.679999999999999,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-6.319999999999999,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.88,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-6.319999999999999,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.88,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.5200000000000005,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.080000000000001,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.5200000000000005,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.080000000000001,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.080000000000001,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [3.5200000000000005,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.080000000000001,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [3.5200000000000005,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [4.879999999999998,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [6.319999999999998,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [4.879999999999998,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [6.319999999999998,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [7.679999999999999,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [9.12,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [7.679999999999999,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [9.12,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [10.479999999999999,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [11.92,2,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [10.479999999999999,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'box', at: [11.92,4.6,12.98], size: [0.34,1.6,0.08], color: '30382f', deg: 0, slot: 'trim' },
    { t: 'chimneys', at: [[-7,-3,11.4,1,0.8],[7,4,11.4,1,0.8]], color: '9a6b58' }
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
