// Maximos Mansion: The Maximos Mansion on Irodou Attikou, the Greek prime minister’s seat: a pale neoclassical house with a four-column Ionic portico above white steps, pilasters, tall windows and a balustraded roof, with flags before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'maximos_mansion',
  title: 'Maximos Mansion',
  anchor: [23.7407039,37.97347887],
  heading: 8.13,
  description: 'The Maximos Mansion on Irodou Attikou, the Greek prime minister’s seat: a pale neoclassical house with a four-column Ionic portico above white steps, pilasters, tall windows and a balustraded roof, with flags before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.97,4.98],[-14.87,14],[12.43,13.67],[12.39,6.78],[17.62,6.75],[17.39,-9.87],[12.13,-10.07],[11.96,-14.56],[-1.59,-14.52],[-1.62,-13.09],[-15.17,-13.06],[-15.06,-4.04],[-17.23,-4.21],[-17.1,5.05]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 12,
  tone: { wall: 'dccbbb', trim: 'f2eee4', roof: 'b0a696', base: 'c6bfb2', glass: '2b343b', door: '33302c' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stone_marble', base: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 8.8,
      floors: [1.8,7],
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        lights: [2,4],
        surround: 'pediment',
        frame: 'f0ece0',
        rows: { "0": { style: 'georgian', w: 0.9, h: 0.5, surround: 'none' } }
      },
      faces: { "12": 'blank' },
      base: { h: 1.6, out: 0.14 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      pilasters: { bay: 6.8, w: 0.55, d: 0.14, y: 1.8, color: 'f2eee4' },
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 9.1, h: 0.95 },
    { t: 'portico', mass: 0, edge: 12, w: 9, depth: 2.6, h: 6.4, n: 4, r: 0.34, order: 'ionic', y: 1.8, ped: 0, rail: 0 },
    { t: 'door', mass: 0, edge: 12, x: 1.6999999999999997, y: 1.8, w: 1.4, h: 3.8, color: '33302c', hood: true },
    { t: 'door', mass: 0, edge: 12, x: 4.6, y: 1.8, w: 1.4, h: 3.8, color: '33302c', hood: true },
    { t: 'door', mass: 0, edge: 12, x: 7.5, y: 1.8, w: 1.4, h: 3.8, color: '33302c', hood: true },
    { t: 'steps', mass: 0, edge: 12, x: 4.6, w: 8.6, n: 10, h: 1.8, out: 0.35 },
    { t: 'rods', color: 'cfd2d4', lines: [[[-23,0,-2.6],[-23,11.5,-2.6],0.07]] },
    { t: 'box', at: [-23,9.75,-1.6500000000000001], size: [0.05,1.3,1.8], color: '3a6ab8' },
    { t: 'box', at: [-23,9.84,-1.6500000000000001], size: [0.07,0.22,1.8], color: 'f2f2ee' },
    { t: 'box', at: [-23,10.290000000000001,-1.6500000000000001], size: [0.07,0.22,1.8], color: 'f2f2ee' },
    { t: 'box', at: [-23,10.74,-1.6500000000000001], size: [0.07,0.22,1.8], color: 'f2f2ee' },
    { t: 'rods', color: 'cfd2d4', lines: [[[-23,0,2.6],[-23,11.5,2.6],0.07]] },
    { t: 'box', at: [-23,9.75,3.55], size: [0.05,1.3,1.8], color: '2b4b9c' }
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
