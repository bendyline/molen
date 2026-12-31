// Juan B. Castagnino Fine Arts Museum: The Juan B. Castagnino Fine Arts Museum in Rosario: a white stripped-classical building with a taller central block whose tall square piers frame the recessed entrance, plain two-storey wings and a flagpole.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'juan_b_castagnino_fine_arts_museum',
  title: 'Juan B. Castagnino Fine Arts Museum',
  anchor: [-60.65658496,-32.95387976],
  heading: -32.005,
  description: 'The Juan B. Castagnino Fine Arts Museum in Rosario: a white stripped-classical building with a taller central block whose tall square piers frame the recessed entrance, plain two-storey wings and a flagpole.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-18.99,-8.41],[-19.89,-8.39],[-19.78,7.05],[-18.88,7.02],[-18.99,17.59],[-10.99,17.57],[-10.99,19.92],[9.72,19.87],[9.77,16.95],[18.67,16.9],[18.65,6.54],[19.76,6.64],[19.79,-9],[18.67,-9.11],[18.7,-20.02],[-18.91,-19.88]],
      holes: [
        [[-13.79,-6.34],[14.8,-6.21],[14.96,-12.61],[-13.62,-12.74]],
        [[6.41,11],[14.4,10.97],[14.56,4.57],[6.35,4.46]],
        [[-13.76,11.11],[-5.76,11.08],[-5.74,4.89],[-13.73,4.92]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'e4e0d4', trim: 'eeebe2', roof: 'a6a49c', base: 'b4afa2', glass: '333d46', door: '2a2622' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: [4.8,4.2],
      face: { style: 'modern', bay: 4.6, w: 2.6, h: 0.32, sillAt: 0.45, lights: [4,1], frame: '55585c' },
      courtFace: 'modern',
      base: { h: 1.2, out: 0.12 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, coping: 'eeebe2' }
    },
    {
      of: { rect: [-0.7,17.2,19,6,0] },
      h: 12.4,
      floors: 1,
      face: 'blank',
      y: 0.02,
      base: { h: 1.2, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, coping: 'eeebe2' }
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 0, w: 10.6, y: 1.2, h: 8.6, d: 0.08, color: 'c9c3b2' },
    { t: 'relief', mass: 1, edge: 0, u: 0.23, w: 0.75, y: 1.2, h: 8.6, d: 0.6, color: 'eeebe2' },
    { t: 'relief', mass: 1, edge: 0, u: 0.41, w: 0.75, y: 1.2, h: 8.6, d: 0.6, color: 'eeebe2' },
    { t: 'relief', mass: 1, edge: 0, u: 0.59, w: 0.75, y: 1.2, h: 8.6, d: 0.6, color: 'eeebe2' },
    { t: 'relief', mass: 1, edge: 0, u: 0.77, w: 0.75, y: 1.2, h: 8.6, d: 0.6, color: 'eeebe2' },
    { t: 'relief', mass: 1, edge: 0, w: 11.8, y: 9.8, h: 0.8, d: 0.75, color: 'eeebe2' },
    { t: 'relief', mass: 1, edge: 0, u: 0.32, w: 2.4, y: 6.6, h: 2.2, d: 0.14, color: '39434c' },
    { t: 'relief', mass: 1, edge: 0, u: 0.5, w: 2.4, y: 6.6, h: 2.2, d: 0.14, color: '39434c' },
    { t: 'relief', mass: 1, edge: 0, u: 0.68, w: 2.4, y: 6.6, h: 2.2, d: 0.14, color: '39434c' },
    { t: 'relief', mass: 1, edge: 0, u: 0.32, w: 1.6, y: 2.4, h: 1.8, d: 0.14, color: '2e363e' },
    { t: 'relief', mass: 1, edge: 0, u: 0.68, w: 1.6, y: 2.4, h: 1.8, d: 0.14, color: '2e363e' },
    { t: 'door', mass: 1, edge: 0, y: 1.2, w: 2.2, h: 3.4, color: '2a2622', surround: true },
    { t: 'relief', mass: 1, edge: 0, w: 7, y: 5.3, h: 0.45, d: 0.16, color: '55524a' },
    { t: 'steps', mass: 1, edge: 0, n: 7, w: 13, h: 1.2, out: 2.6 },
    { t: 'flag', at: [-0.7,18], y: 13, h: 6, color: '75aadb' }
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
