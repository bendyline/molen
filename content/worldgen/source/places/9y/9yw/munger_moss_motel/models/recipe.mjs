// Munger-Moss Motel: Munger-Moss Motel on Route 66 in Lebanon, Missouri: low motel rooms and the tall neon sign with a bulb-lit arrow, red name panel and green MOTEL panel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'munger_moss_motel',
  title: 'Munger-Moss Motel',
  anchor: [-92.63985631,37.6856556],
  heading: -58.392,
  description: 'Munger-Moss Motel on Route 66 in Lebanon, Missouri: low motel rooms and the tall neon sign with a bulb-lit arrow, red name panel and green MOTEL panel.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[10.7,-11.65],[-3.12,-15.62],[-12.72,17.48],[1.11,21.45]] },
    { ring: [[10.75,-18.33],[0.42,-21.13],[-1.18,-15.15],[9.15,-12.36]] },
    { ring: [[20.52,-3.81],[17.85,4.49],[25.46,6.47],[27.19,-1.54]] },
    { ring: [[15.9,14.84],[20.04,25.62],[26.85,22.26],[23.2,12.29]] }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'b9674e', trim: 'ece4d0', roof: '56483f', base: '8a7a66', glass: '2c343a', door: 'e3d9c4' },
  mat: { wall: 'brick', roof: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 3.1,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.6, h: 0.45 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, over: 0.7 }
    },
    {
      of: 'plan:1',
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.2 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: 'plan:2',
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.2 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: 'plan:3',
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.2 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: '6a645c', at: [[21,0,-9,0.3,4,0.3,0],[24,0,-9,0.3,4,0.3,0]] },
    { t: 'boxes', slot: 'trim', color: 'b8332c', at: [[22.6,7,-9,5,2.6,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: '1d2b28', at: [[22.6,5.6,-9,4.4,1.35,0.48,0]] },
    { t: 'boxes', slot: 'trim', color: '7a2a24', at: [[22.8,4.3,-9,3.6,1.2,0.46,0]] },
    { t: 'boxes', slot: 'trim', color: 'f4e26a', at: [[22.3,3.3,-9,2.2,0.9,0.44,0]] },
    { t: 'boxes', slot: 'trim', color: 'f3a531', at: [[19.6,5.6,-9,0.55,4.6,0.6,0],[23,10.2,-9,7.4,0.55,0.6,0]] },
    { t: 'sheet', slot: 'trim', color: 'f3a531', faces: [[[26.7,11.3,-9],[26.7,9.6,-9],[28.3,10.45,-9]]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3f7ae0',
      near: 1,
      at: [[22.6,9.65,-9,1.3,0.55,0.4,0],[23.1,10.75,-9,0.3,1,0.3,0],[22.1,10.75,-9,0.3,1,0.3,0]]
    },
    { t: 'sign', at: [22.6,-8.7], deg: 0, y: 7.9, h: 0.8, text: 'MUNGER MOSS', color: 'ffd24a', w: 4.7, weight: 0.17 },
    { t: 'sign', at: [22.6,-8.7], deg: 0, y: 5.85, h: 0.85, text: 'MOTEL', color: '4fe0a0', w: 4, weight: 0.19 },
    { t: 'sign', at: [22.6,-8.7], deg: 0, y: 4.7, h: 0.38, text: 'RED CARPET INN', color: 'f4eee0', w: 3.1 },
    { t: 'sign', at: [22.6,-9.3], deg: 180, y: 7.9, h: 0.8, text: 'MUNGER MOSS', color: 'ffd24a', w: 4.7, weight: 0.17 },
    { t: 'sign', at: [22.6,-9.3], deg: 180, y: 5.85, h: 0.85, text: 'MOTEL', color: '4fe0a0', w: 4, weight: 0.19 },
    { t: 'sign', at: [22.6,-9.3], deg: 180, y: 4.7, h: 0.38, text: 'RED CARPET INN', color: 'f4eee0', w: 3.1 }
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
