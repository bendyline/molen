// University Museum and Art Gallery: The University Museum and Art Gallery of the University of Hong Kong in the Fung Ping Shan building of 1932: red brick over a gray granite ground storey, tall pale pilasters, stacked windows with stone hoods and a broad pediment on Bonham Road.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'university_museum_and_art_gallery',
  title: 'University Museum and Art Gallery',
  anchor: [114.13910436,22.28412352],
  heading: -45,
  description: 'The University Museum and Art Gallery of the University of Hong Kong in the Fung Ping Shan building of 1932: red brick over a gray granite ground storey, tall pale pilasters, stacked windows with stone hoods and a broad pediment on Bonham Road.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[13.15,6.62],[13.15,1.54],[12.18,0.57],[8.65,0.57],[8.85,-0.81],[3.38,-0.81],[3.38,-6.66],[-3.46,-6.47],[-3.45,-0.61],[-7.75,-0.61],[-7.56,0.76],[-12.64,0.76],[-12.45,6.82]]
    }
  ],
  parts: []
};

const design = {
  front: 12,
  ground: false,
  tone: { wall: '93533f', trim: 'd9d2c0', roof: '8a8880', base: 'aaa394', glass: '2f3b40', door: '4a3a2a' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_granite', base: 'stone_granite', wall2: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 14.6,
      floors: [4.6,3.4,3.4,3.2],
      face: { style: 'georgian', bay: 3.6, w: 1.6, h: 0.62, lights: [3,4], surround: 'hood', trim: 'd9d2c0', frame: '40483f' },
      base: { h: 0.7, out: 0.14 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.9, coping: 'd9d2c0' }
    },
    {
      of: 'plan',
      grow: 0.14,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      color: 'aaa394',
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.55, lights: [3,3], surround: 'flat', frame: '40483f' },
      base: false,
      cornice: 'band',
      roof: { type: 'none' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 12, x: 0.40000000000000036, w: 0.85, y: 4.8, h: 9.2, d: 0.45, color: 'd9d2c0' },
    { t: 'relief', mass: 0, edge: 12, x: 7.4, w: 0.85, y: 4.8, h: 9.2, d: 0.45, color: 'd9d2c0' },
    { t: 'relief', mass: 0, edge: 12, x: 11, w: 0.85, y: 4.8, h: 9.2, d: 0.45, color: 'd9d2c0' },
    { t: 'relief', mass: 0, edge: 12, x: 14.600000000000001, w: 0.85, y: 4.8, h: 9.2, d: 0.45, color: 'd9d2c0' },
    { t: 'relief', mass: 0, edge: 12, x: 18.200000000000003, w: 0.85, y: 4.8, h: 9.2, d: 0.45, color: 'd9d2c0' },
    { t: 'relief', mass: 0, edge: 12, x: 25.200000000000003, w: 0.85, y: 4.8, h: 9.2, d: 0.45, color: 'd9d2c0' },
    { t: 'front', mass: 0, edge: 12, shape: 'triangle', w: 13, h: 2.6, thick: 0.5 },
    { t: 'portal', mass: 1, edge: 12, w: 4, h: 4, d: 0.6, doorW: 2.2, doorH: 3.2, rise: 0.3, color: 'bdb6a6' }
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
