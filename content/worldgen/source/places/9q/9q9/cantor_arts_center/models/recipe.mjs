// Cantor Arts Center: The Cantor Arts Center at Stanford, the old Leland Stanford Junior Museum: a long buff sandstone-colored building with a tall entrance block of four Ionic columns in a deep porch under an inscribed attic, a broad stair with two statues, red banners and mosaic panels.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cantor_arts_center',
  title: 'Cantor Arts Center',
  anchor: [-122.17088982,37.43303455],
  heading: -71.565,
  description: 'The Cantor Arts Center at Stanford, the old Leland Stanford Junior Museum: a long buff sandstone-colored building with a tall entrance block of four Ionic columns in a deep porch under an inscribed attic, a broad stair with two statues, red banners and mosaic panels.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-46.62,-27.68],[-53.45,-27.15],[-52.25,-9.32],[-51.27,-9.39],[-50.82,-2.79],[-43.7,-3.16],[-43.78,-1.89],[-48.72,3.51],[-48.2,11.08],[-43.02,15.35],[-42.95,16.33],[-45.65,16.48],[-44.3,34.77],[-31.33,33.95],[-31.55,32.53],[-9.51,31.18],[-9.36,34.63],[16.36,33.05],[16.28,29.82],[38.55,28.4],[38.55,29.9],[51.98,28.93],[51,10.26],[48.15,10.7],[48.22,9.44],[52.87,4.63],[52.42,-2.72],[46.79,-7.59],[39.45,-7.14],[34.13,-1.36],[34.73,5.68],[36.22,7.18],[8.56,8.91],[7.74,-5.56],[6.31,-5.34],[6.16,-10.29],[8.04,-12.17],[9.38,-14.11],[9.69,-17.71],[8.93,-21.46],[7.51,-24.23],[5.71,-25.88],[3.61,-26.93],[0.39,-27.61],[-2.83,-26.78],[-5.53,-25.13],[-5.69,-30.09],[-37.25,-28.06],[-37.85,-35.1],[-47.15,-34.5]],
      holes: [
        [[-36.73,-3.24],[-30.66,2.24],[-30.35,9.89],[-35.22,14.76],[-35.08,15.95],[-32.6,15.87],[-32.45,17.08],[-10.64,15.81],[-11.08,9.95],[-8.47,9.58],[-9.21,-4.67]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 16,
  tone: { wall: 'c6a476', trim: 'd6ba8c', roof: 'ab9f8c', base: 'ab9068', glass: '2b3238', door: '3a3430' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 2,
      face: { style: 'georgian', bay: 4.2, w: 1.5, h: 0.58, lights: [4,6], frame: '3e4244', surround: 'flat' },
      faces: { "16": 'blank' },
      base: { h: 1.6, out: 0.14 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-7.3,28.5,4.4,14,0] },
      y: 0.02,
      h: 16.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.6, out: 0.14 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [14.1,28.5,4.4,14,0] },
      y: 0.02,
      h: 16.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.6, out: 0.14 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.4,28,17.2,14,0] },
      y: 12.2,
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 9, dir: 90, over: 0.2, gableColor: 'c6a476', color: '9a5c48' }
    }
  ],
  parts: [
    { t: 'column', at: [-2.6,36], y: 1.8, h: 10.4, r: 0.62, order: 'ionic' },
    { t: 'column', at: [1.4,36], y: 1.8, h: 10.4, r: 0.62, order: 'ionic' },
    { t: 'column', at: [5.4,36], y: 1.8, h: 10.4, r: 0.62, order: 'ionic' },
    { t: 'column', at: [9.4,36], y: 1.8, h: 10.4, r: 0.62, order: 'ionic' },
    { t: 'box', at: [3.4,0.9,35.6], size: [17,1.8,3], color: 'ab9068' },
    { t: 'box', at: [3.4,12.9,35.6], size: [17.2,1.4,2.6], color: 'd6ba8c' },
    { t: 'sign', at: [3.4,37], deg: 0, y: 12.55, text: 'LELAND STANFORD JUNIOR MUSEUM', h: 0.72, w: 16, color: '6e5838' },
    { t: 'box', at: [-0.6,7.8,34.75], size: [1.8,5,0.1], color: 'b02a34' },
    { t: 'box', at: [7.4,7.8,34.75], size: [1.8,5,0.1], color: 'b02a34' },
    { t: 'box', at: [3.4,7.6,34.75], size: [1.7,5.4,0.1], color: '2e2c30' },
    { t: 'box', at: [3.4,3.9,34.75], size: [2.8,4.2,0.12], slot: 'glass' },
    { t: 'box', at: [3.4,0.9,37.4], size: [15,1.8,0.55], color: 'bfa47c' },
    { t: 'box', at: [3.4,0.79,37.949999999999996], size: [15,1.58,0.55], color: 'b59a72' },
    { t: 'box', at: [3.4,0.68,38.5], size: [15,1.36,0.55], color: 'bfa47c' },
    { t: 'box', at: [3.4,0.5700000000000001,39.05], size: [15,1.1400000000000001,0.55], color: 'b59a72' },
    { t: 'box', at: [3.4,0.46,39.6], size: [15,0.92,0.55], color: 'bfa47c' },
    { t: 'box', at: [3.4,0.35,40.15], size: [15,0.7,0.55], color: 'b59a72' },
    { t: 'box', at: [3.4,0.24,40.699999999999996], size: [15,0.48,0.55], color: 'bfa47c' },
    { t: 'box', at: [3.4,0.13,41.25], size: [15,0.26,0.55], color: 'b59a72' },
    { t: 'box', at: [-7.2,1,39.5], size: [2.6,2,3], color: 'ab9068' },
    {
      t: 'statue',
      at: [-7.2,39.5],
      y: 2,
      h: 2.4,
      pedestal: [0,0],
      pose: 'sit',
      wear: 'robe',
      color: 'e8e4da',
      seat: 'throne'
    },
    { t: 'box', at: [14,1,39.5], size: [2.6,2,3], color: 'ab9068' },
    {
      t: 'statue',
      at: [14,39.5],
      y: 2,
      h: 2.4,
      pedestal: [0,0],
      pose: 'sit',
      wear: 'robe',
      color: 'e8e4da',
      seat: 'throne'
    },
    { t: 'box', at: [-15.2,8.3,31.6], deg: -2.7, size: [4.6,2.6,0.12], color: 'c2a04c' },
    { t: 'box', at: [-15.2,8.3,31.68], deg: -2.7, size: [4.1,2.1,0.08], color: '8a98a8' },
    { t: 'box', at: [-15.2,7.8,31.73], deg: -2.7, size: [3.6,0.9,0.06], color: '9a6450' },
    { t: 'box', at: [22.4,8.3,29.5], deg: -3.6, size: [4.6,2.6,0.12], color: 'c2a04c' },
    { t: 'box', at: [22.4,8.3,29.58], deg: -3.6, size: [4.1,2.1,0.08], color: '8a98a8' },
    { t: 'box', at: [22.4,7.8,29.63], deg: -3.6, size: [3.6,0.9,0.06], color: '9a6450' }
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
