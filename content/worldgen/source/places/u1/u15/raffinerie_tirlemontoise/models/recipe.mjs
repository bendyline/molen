// Raffinerie Tirlemontoise: The Tienen sugar factory: tall white process blocks, three high dark brick chimneys and a long steel conveyor gantry.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'raffinerie_tirlemontoise',
  title: 'Raffinerie Tirlemontoise',
  anchor: [4.9476603,50.80094637],
  heading: -26,
  description: 'The Tienen sugar factory: tall white process blocks, three high dark brick chimneys and a long steel conveyor gantry.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-15.83,-12.93],[-13.14,-12.87],[-15.83,13.74],[-4.41,14.89],[-5.65,27.73],[4.66,28.99],[6.22,15.46],[17.03,16.54],[20.89,-20.21],[9.91,-21.37],[10.14,-23.15],[8.03,-23.12],[8.05,-21.43],[-12.23,-23.34],[-12.38,-21.32],[-14.99,-21.54]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'dcdad3', wall2: '8f6a56', trim: '9a9c9c', roof: '8a8c8e', base: '74706a', glass: '3a4850' },
  mat: { wall: 'concrete_panel', wall2: 'brick', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 16,
      floors: 4,
      face: { style: 'modern', bay: 4.4, w: 1.2, h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[14,-18],[-9,-18],[-9,8],[14,8]] },
      h: 26,
      floors: 6,
      face: { style: 'slits', bay: 3.6, w: 0.8, h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[9,-14],[-4,-14],[-4,0],[9,0]] },
      y: 26,
      h: 6,
      floors: 1,
      face: { style: 'ribbon', h: 0.25 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-18,-16],[-26,-16],[-26,12],[-18,12]] },
      h: 9,
      floors: 2,
      slot: 'wall2',
      face: { style: 'mill', bay: 3.6 },
      roof: { type: 'gable', pitch: 28, dir: 90 }
    }
  ],
  parts: [
    { t: 'turned', at: [-24,-26], layers: [[0,2.5],[54,1.55]], color: '7c4c3c', near: 0, n: 12 },
    { t: 'turned', at: [-24,-26], layers: [[52.8,1.9],[53.88,1.9]], color: '4c342c', near: 1, n: 12 },
    { t: 'turned', at: [-31,-12], layers: [[0,2.5],[48,1.55]], color: '7c4c3c', near: 0, n: 12 },
    { t: 'turned', at: [-31,-12], layers: [[46.8,1.9],[47.88,1.9]], color: '4c342c', near: 1, n: 12 },
    { t: 'turned', at: [-36,4], layers: [[0,2.5],[44,1.55]], color: '7c4c3c', near: 0, n: 12 },
    { t: 'turned', at: [-36,4], layers: [[42.8,1.9],[43.88,1.9]], color: '4c342c', near: 1, n: 12 },
    { t: 'truss', from: [-42,9,17], to: [-6,9,17], h: 2.8, w: 3, bays: 9, type: 'warren', color: '9a9c9c' },
    { t: 'rods', lines: [[[-42,0,15.5],[-42,9,15.5],0.25],[[-42,0,18.5],[-42,9,18.5],0.25]], color: '7a7e80', near: 1 },
    { t: 'rods', lines: [[[-30,0,15.5],[-30,9,15.5],0.25],[[-30,0,18.5],[-30,9,18.5],0.25]], color: '7a7e80', near: 1 },
    { t: 'rods', lines: [[[-18,0,15.5],[-18,9,15.5],0.25],[[-18,0,18.5],[-18,9,18.5],0.25]], color: '7a7e80', near: 1 },
    { t: 'rods', lines: [[[-40,12.6,17],[-6,12.6,17],0.5],[[-6,12.6,17],[-6,18,9],0.5]], color: 'b0b4b4', near: 1 }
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
