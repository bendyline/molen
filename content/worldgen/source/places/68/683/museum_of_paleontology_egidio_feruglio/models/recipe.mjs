// Museum of Paleontology Egidio Feruglio: The Egidio Feruglio Paleontology Museum in Trelew: a tall pale windowless hall with a row of small square windows near the top, a faceted dark red brick block carrying a large poster, and a low red entrance wing with a round ochre canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_paleontology_egidio_feruglio',
  title: 'Museum of Paleontology Egidio Feruglio',
  anchor: [-65.3069752,-43.24927743],
  heading: 64.592,
  description: 'The Egidio Feruglio Paleontology Museum in Trelew: a tall pale windowless hall with a row of small square windows near the top, a faceted dark red brick block carrying a large poster, and a low red entrance wing with a round ochre canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'dcd8d0', wall2: '8e453a', trim: 'e8e4dc', roof: '8b8985', base: '77706a', glass: '3a4650', door: '2c3033' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-11.7,24.3],[-4.3,25.9],[-3.9,22.2],[10.9,22.3],[10.9,4],[32.3,-0.8],[33,-26.2],[-11.5,-25.7],[-11.1,-14.4],[-10.8,2.1]]
      },
      h: 12.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[11,22.45],[21.9,22.5],[27.2,17.75],[28.8,11.2],[32.7,0],[11,4.1]] },
      h: 11.2,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      base: false,
      y: 0.02,
      roof: { type: 'flat', parapet: 0.5, coping: '8e453a' }
    },
    {
      of: { ring: [[-32.4,1.9],[-10.7,2.15],[-11,-14.35],[-26.3,-14.9],[-27.3,-7.7],[-32.2,-7.6]] },
      h: 6.6,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      y: 0.02,
      roof: { type: 'flat', parapet: 0.5, coping: 'a05a4a' }
    }
  ],
  parts: [
    { t: 'box', at: [-2.6,10.2,22.38], size: [1.1,0.9,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [-0.4,10.2,22.38], size: [1.1,0.9,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [1.8,10.2,22.38], size: [1.1,0.9,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [4,10.2,22.38], size: [1.1,0.9,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [6.2,10.2,22.38], size: [1.1,0.9,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.4,10.2,22.38], size: [1.1,0.9,0.16], deg: 0, slot: 'glass' },
    { t: 'box', at: [1,2.9,22.42], size: [5,1.3,0.12], deg: 0, color: '6e6a66' },
    { t: 'box', at: [2,2.1,22.42], size: [7,0.45,0.12], deg: 0, color: '6e6a66' },
    { t: 'relief', mass: 1, edge: 0, w: 4.6, y: 2.8, h: 7.6, d: 0.18, color: '26292c' },
    { t: 'relief', mass: 1, edge: 0, w: 3.8, y: 4.6, h: 5.4, d: 0.22, color: '9fb0bc' },
    { t: 'relief', mass: 1, edge: 0, w: 2.2, y: 6, h: 2, d: 0.26, color: 'e6e2d8' },
    { t: 'turned', at: [-20,2], color: 'c9a04a', layers: [[3.3,5.6],[5,5.6]] },
    { t: 'column', at: [-24.5,5.8], h: 3.35, r: 0.22, color: '55585c' },
    { t: 'column', at: [-22,7.2], h: 3.35, r: 0.22, color: '55585c' },
    { t: 'column', at: [-18,7.2], h: 3.35, r: 0.22, color: '55585c' },
    { t: 'column', at: [-15.5,5.8], h: 3.35, r: 0.22, color: '55585c' },
    { t: 'door', mass: 2, edge: 0, u: 0.57, w: 4, h: 2.9 },
    { t: 'rock', at: [-11,28], w: 2.4, d: 1.8, h: 2.4, shape: 'crag', rough: 0.1, color: 'ece8e0' }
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
