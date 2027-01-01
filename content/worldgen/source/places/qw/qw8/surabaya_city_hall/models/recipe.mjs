// Surabaya City Hall: Surabaya City Hall (Balai Kota): a long white 1920s building with deep red tiled roofs and a taller central entrance block with narrow upright windows and a second roof behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'surabaya_city_hall',
  title: 'Surabaya City Hall',
  anchor: [112.74707867,-7.25931364],
  heading: 15.255,
  description: 'Surabaya City Hall (Balai Kota): a long white 1920s building with deep red tiled roofs and a taller central entrance block with narrow upright windows and a second roof behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-52.32,12.59],[-46.5,12.54],[-46.58,19.01],[-38.88,19.06],[-38.86,13.52],[-30.24,13.63],[-30.19,19.45],[-6.46,19.74],[-6.29,21.52],[7.22,21.53],[7.4,19.95],[31.69,20.07],[31.85,13.89],[42.05,14.18],[41.83,20.07],[49.43,19.84],[49.59,13.65],[51.74,13.69],[51.87,-20.74],[41.75,-20.73],[41.56,-9.02],[10.72,-9.52],[10.98,-17.57],[7.89,-17.65],[7.81,-11.18],[-7.27,-11.36],[-7.19,-17.83],[-16.1,-17.85],[-16.24,-10.45],[-32.84,-10.53],[-32.63,-17.65],[-39.38,-17.65],[-39.46,-21.31],[-48.66,-21.26],[-48.63,-9.9],[-52.01,-9.9]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e8e5dc', trim: 'f1efe8', roof: '854638', base: '8f8c84', glass: '2a343a', door: '4a3426', wall2: 'c3c2bc' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 9.2,
      floors: [4.6,4.6],
      face: {
        style: 'modern',
        bay: 3.6,
        w: 2,
        h: 0.6,
        lights: [3,2],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2.4, h: 0.72, head: 'round' } }
      },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 31, over: 1.3 }
    },
    {
      of: { rect: [0.4,11.6,27,17,0] },
      h: 13,
      floors: [4.6,4.6,3.8],
      face: { style: 'modern', bay: 3.2, w: 1.7, h: 0.6, lights: [3,2], surround: 'flat' },
      courses: [1,2],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 1 }
    },
    {
      of: { rect: [0.4,-1,22,15,0] },
      h: 15,
      floors: 3,
      face: { style: 'modern', bay: 3.2, w: 1.6, h: 0.6, lights: [3,2], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 34, over: 1.2 }
    },
    {
      of: { rect: [0.45,20.1,13,4.6,0] },
      y: 0.02,
      h: 14.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 0, x: 3.4, y: 8.6, w: 1.1, h: 4.4, lights: [2,5] },
    { t: 'window', mass: 3, edge: 0, x: 6.5, y: 8.6, w: 1.1, h: 4.4, lights: [2,5] },
    { t: 'window', mass: 3, edge: 0, x: 9.6, y: 8.6, w: 1.1, h: 4.4, lights: [2,5] },
    { t: 'box', at: [-6.35,0,22.2], size: [1.3,16.4,1.3], color: 'c3c2bc', deg: 0 },
    { t: 'box', at: [7.25,0,22.2], size: [1.3,16.4,1.3], color: 'c3c2bc', deg: 0 },
    { t: 'canopy', mass: 3, edge: 0, w: 15, depth: 2.6, y: 4.3, color: 'f1efe8' },
    {
      t: 'boxes',
      color: 'f1efe8',
      at: [[-5.75,0,24.6,0.45,4.3,0.45,0],[-1.65,0,24.6,0.45,4.3,0.45,0],[2.55,0,24.6,0.45,4.3,0.45,0],[6.65,0,24.6,0.45,4.3,0.45,0]]
    },
    { t: 'sign', text: 'PEMERINTAH KOTA\nSURABAYA', mass: 3, edge: 0, h: 0.55, y: 5.7, color: '2a2a2a', w: 9.5 },
    { t: 'sign', text: 'BALAI KOTA', mass: 3, edge: 0, h: 0.8, y: 13.3, color: '8a2a20', w: 8 },
    { t: 'door', mass: 3, edge: 0, x: 3.6, w: 1.8, h: 3.2 },
    { t: 'door', mass: 3, edge: 0, x: 6.5, w: 1.8, h: 3.2 },
    { t: 'door', mass: 3, edge: 0, x: 9.4, w: 1.8, h: 3.2 },
    { t: 'rods', color: 'd8d8d4', lines: [[[0.45,14.5,20],[0.45,21.5,20],0.08]] }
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
