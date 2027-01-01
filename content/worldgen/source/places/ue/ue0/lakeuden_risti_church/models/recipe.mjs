// Lakeuden Risti Church: Aalto's white church with a tapering plan and shallow green copper roof, rows of narrow slit windows, and a free-standing white cross-shaped bell tower with black slots.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lakeuden_risti_church',
  title: 'Lakeuden Risti Church',
  anchor: [22.8453365,62.786794],
  heading: 88,
  description: 'Aalto\'s white church with a tapering plan and shallow green copper roof, rows of narrow slit windows, and a free-standing white cross-shaped bell tower with black slots.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  gutter: false,
  tone: { wall: 'ecebe4', trim: 'd8d6cf', roof: '6f9484', base: '6b6a66', glass: '2b343a', door: '5b3f28', wall2: '6f9484' },
  mat: { wall: 'plaster_lime', wall2: 'metal_copper', roof: 'metal_copper', trim: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-9.2,-30.9],[1.1,-30.9],[17.3,29.8],[-8.6,30.6]] },
      h: 15.6,
      face: 'blank',
      base: { h: 0.5, out: 0.1 },
      cornice: 'band',
      corniceColor: '6f9484',
      roof: { type: 'gable', rise: 3.6, dir: 90, over: 0.4, verge: 'board', gableColor: '6f9484' }
    },
    {
      of: { rect: [-15.3,-23.7,12,14.4,0] },
      h: 6,
      face: { style: 'modern', bay: 3, w: 1.6, h: 0.5 },
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-3.4,12,30.4788], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [-2.1799999999999997,12,30.44098], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [-0.96,12,30.40316], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [0.26000000000000023,12,30.36534], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [1.48,12,30.32752], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [2.6999999999999997,12,30.2897], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [3.9200000000000004,12,30.25188], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [5.139999999999999,12,30.21406], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [6.359999999999999,12,30.17624], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [7.58,12,30.13842], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [8.799999999999999,12,30.1006], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [10.02,12,30.06278], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [11.24,12,30.02496], size: [0.55,2.3,0.14], deg: -1.8, slot: 'glass' },
    { t: 'box', at: [3.9,0,30.35], size: [12.6,4.8,0.5], deg: -1.8, color: '3b332c', slot: 'door' },
    {
      t: 'box',
      at: [-0.10000000000000009,0.1,30.784],
      size: [3.2,3.7,0.16],
      deg: -1.8,
      color: '6a4a30',
      slot: 'door',
      near: 1
    },
    { t: 'box', at: [3.9,0.1,30.66], size: [3.2,3.7,0.16], deg: -1.8, color: '6a4a30', slot: 'door', near: 1 },
    { t: 'box', at: [7.9,0.1,30.536], size: [3.2,3.7,0.16], deg: -1.8, color: '6a4a30', slot: 'door', near: 1 },
    { t: 'box', at: [3.9,4.8,31.1], size: [14,0.45,2.2], deg: -1.8, color: 'ecebe4', slot: 'trim' },
    { t: 'box', at: [-2.3000000000000003,0,32.0922], size: [0.35,4.8,0.35], color: '3b332c', slot: 'trim', near: 1 },
    { t: 'box', at: [1.9,0,31.962], size: [0.35,4.8,0.35], color: '3b332c', slot: 'trim', near: 1 },
    { t: 'box', at: [5.9,0,31.837999999999997], size: [0.35,4.8,0.35], color: '3b332c', slot: 'trim', near: 1 },
    { t: 'box', at: [10.1,0,31.7078], size: [0.35,4.8,0.35], color: '3b332c', slot: 'trim', near: 1 },
    { t: 'box', at: [2.304,3,-26.670999999999996], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [3.2436,3,-23.150399999999998], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [4.1832,3,-19.6298], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [5.122800000000001,3,-16.109199999999998], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [6.0624,3,-12.588599999999996], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [7.002000000000001,3,-9.067999999999994], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [7.941600000000001,3,-5.547399999999996], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [8.8812,3,-2.026799999999995], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [9.8208,3,1.4938000000000033], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [10.7604,3,5.0144000000000055], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [11.700000000000001,3,8.535000000000014], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [12.639599999999998,3,12.055600000000002], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [13.5792,3,15.576200000000004], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [14.5188,3,19.096800000000005], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [15.458400000000001,3,22.617400000000014], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [16.398,3,26.138], size: [0.75,9,0.2], deg: -105, slot: 'glass' },
    { t: 'box', at: [-9.09478,3,-12], size: [0.2,8.5,0.8], slot: 'glass' },
    { t: 'box', at: [-9.035979999999999,3,-6], size: [0.2,8.5,0.8], slot: 'glass' },
    { t: 'box', at: [-8.977179999999999,3,0], size: [0.2,8.5,0.8], slot: 'glass' },
    { t: 'box', at: [-8.918379999999999,3,6], size: [0.2,8.5,0.8], slot: 'glass' },
    { t: 'box', at: [-8.85958,3,12], size: [0.2,8.5,0.8], slot: 'glass' },
    { t: 'box', at: [-8.80078,3,18], size: [0.2,8.5,0.8], slot: 'glass' },
    { t: 'box', at: [-30.3,0,-12.9], size: [5.2,60,6.4], color: 'ecebe4', slot: 'wall' },
    { t: 'box', at: [-32,59.8,-15.2], size: [1.8,5.4,1.8], color: 'ecebe4', slot: 'wall' },
    { t: 'box', at: [-28.6,59.8,-15.2], size: [1.8,5.4,1.8], color: 'ecebe4', slot: 'wall' },
    { t: 'box', at: [-32,59.8,-10.600000000000001], size: [1.8,5.4,1.8], color: 'ecebe4', slot: 'wall' },
    { t: 'box', at: [-28.6,59.8,-10.600000000000001], size: [1.8,5.4,1.8], color: 'ecebe4', slot: 'wall' },
    { t: 'box', at: [-30.3,59.8,-12.9], size: [3.4,4.6,4.4], color: '23282a', slot: 'trim' },
    { t: 'box', at: [-30.3,46,-12.9], size: [7.8,2.2,3], color: 'ecebe4', slot: 'wall' },
    { t: 'box', at: [-30.3,46.3,-12.9], size: [2.6,1.6,9], color: 'ecebe4', slot: 'wall' },
    { t: 'box', at: [-31.400000000000002,49.5,-16.12], size: [0.7,9,0.06], color: '23282a', slot: 'trim' },
    { t: 'box', at: [-31.400000000000002,49.5,-9.68], size: [0.7,9,0.06], color: '23282a', slot: 'trim' },
    { t: 'box', at: [-29.2,49.5,-16.12], size: [0.7,9,0.06], color: '23282a', slot: 'trim' },
    { t: 'box', at: [-29.2,49.5,-9.68], size: [0.7,9,0.06], color: '23282a', slot: 'trim' },
    { t: 'box', at: [-32.92,49.5,-14.3], size: [0.06,9,0.7], color: '23282a', slot: 'trim' },
    { t: 'box', at: [-27.68,49.5,-14.3], size: [0.06,9,0.7], color: '23282a', slot: 'trim' },
    { t: 'box', at: [-32.92,49.5,-11.5], size: [0.06,9,0.7], color: '23282a', slot: 'trim' },
    { t: 'box', at: [-27.68,49.5,-11.5], size: [0.06,9,0.7], color: '23282a', slot: 'trim' },
    { t: 'clock', at: [-30.3,-9.600000000000001], deg: 0, y: 36, r: 1.3, near: 1 },
    { t: 'clock', at: [-27.6,-12.9], deg: -90, y: 36, r: 1.3, near: 1 },
    { t: 'clock', at: [-33,-12.9], deg: 90, y: 36, r: 1.3, near: 1 },
    { t: 'clock', at: [-30.3,-16.2], deg: 180, y: 36, r: 1.3, near: 1 }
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
