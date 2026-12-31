// Yamato Museum: The Kure Maritime Museum: a tall glass wall with close upright fins under a deep grey-green upper roof that juts out, and a red brick block at one end of the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yamato_museum',
  title: 'Yamato Museum',
  anchor: [132.55583696,34.24119834],
  heading: 42.397,
  description: 'The Kure Maritime Museum: a tall glass wall with close upright fins under a deep grey-green upper roof that juts out, and a red brick block at one end of the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-37.67,-16.01],[-41,-15.63],[-40.67,15.48],[-39.33,16.94],[-33.52,19.65],[-26.89,23.62],[-12.1,28.84],[4.34,32.21],[5.62,35.06],[37.76,35.13],[37.54,16.94],[40.87,16.57],[40.57,-15.24],[37.6,-15.21],[37.45,-27.44],[2.01,-27.83],[-0.1,-35.26],[-39.64,-26.23]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'c9cbc4', trim: 'e3e3dc', roof: '5d8078', base: '8a867e', glass: '4a5c60', door: '3a4446' },
  mat: { wall: 'concrete_panel', roof: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 15.5,
      floors: [5.5,5,5],
      face: { style: 'curtain', bay: 2.4 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [31.5,27.5,20,17.4,0] },
      h: 10.6,
      floors: 2,
      color: 'a05845',
      face: 'blank',
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { ring: [[-42,-28],[38,-28],[38,17.5],[-42,30]] },
      y: 15.6,
      h: 5.4,
      slot: 'wall2',
      color: '5d8078',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 0, pitch: 3, color: '56736c' }
    }
  ],
  parts: [
    { t: 'fins', mass: 0, edges: [5,6,7], bay: 1.6, d: 0.45, w: 0.14, y: 0.3, h: 15, color: 'dfe2dd' },
    { t: 'balcony', mass: 0, edge: 7, w: 18, depth: 1.6, y: 10.4, x: 12, color: 'e3e3dc' },
    { t: 'door', mass: 0, edge: 6, w: 4.5, h: 3.4, color: '2e383a' },
    { t: 'canopy', mass: 0, edge: 6, w: 9, depth: 3, y: 4, color: 'e3e3dc' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8c7a2',
      faces: [[[26.5,6.3,36.36],[36.5,6.3,36.36],[36.5,7.8,36.36],[26.5,7.8,36.36]]]
    },
    { t: 'statue', at: [6,46], h: 2.6, pedestal: [1.4,1.6], color: '4a3a30' },
    { t: 'flag', at: [18,45], h: 10, color: 'e8e8e8' },
    { t: 'flag', at: [22,45], h: 10, color: 'e8e8e8' },
    { t: 'flag', at: [26,45], h: 10, color: 'e8e8e8' }
  ],
  bury: 1.18
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
