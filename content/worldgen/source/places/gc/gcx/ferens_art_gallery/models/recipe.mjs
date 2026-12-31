// Ferens Art Gallery: The Ferens Art Gallery in Hull, a 1920s classical gallery of pale Portland stone: windowless top-lit walls under a deep cornice and parapet and a taller middle block with a columned entrance facing Queen Victoria Square.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ferens_art_gallery',
  title: 'Ferens Art Gallery',
  anchor: [-0.33935604,53.7432298],
  heading: 4.145,
  description: 'The Ferens Art Gallery in Hull, a 1920s classical gallery of pale Portland stone: windowless top-lit walls under a deep cornice and parapet and a taller middle block with a columned entrance facing Queen Victoria Square.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[33.87,27.38],[35.58,26.55],[34.75,-9.34],[24.11,-9.63],[24.3,-24.16],[14.39,-23.97],[14.35,-26.98],[-4.08,-27.24],[-4,-23.7],[-14.93,-22.91],[-12.96,6.51],[-21.92,7.52],[-22.06,20.28],[-23.47,20.38],[-23.06,23.54],[-32.97,23.55],[-33.71,25.72],[-35.49,27.98]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'cbc3ae', trim: 'ddd6c2', roof: '74736d', base: 'a69e8b', glass: '45606c', door: '4a3a2a' },
  mat: { wall: 'stone_limestone', roof: 'membrane', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 10,
      floors: 1,
      face: 'blank',
      base: { h: 1.3, out: 0.16 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2, coping: true }
    },
    {
      of: { rect: [5.1,-17.6,18.2,19.6,0] },
      y: 0.02,
      h: 12.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.3, out: 0.16 },
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 1.1, coping: true }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 1,
      edge: 2,
      w: 12,
      depth: 2.2,
      h: 8.4,
      n: 4,
      r: 0.46,
      order: 'ionic',
      ped: 0,
      y: 1,
      rail: false
    },
    { t: 'door', mass: 1, edge: 2, x: 5.699999999999999, y: 1, w: 1.9, h: 3.8, head: 'flat' },
    { t: 'door', mass: 1, edge: 2, x: 9.1, y: 1, w: 1.9, h: 3.8, head: 'round' },
    { t: 'door', mass: 1, edge: 2, x: 12.5, y: 1, w: 1.9, h: 3.8, head: 'flat' },
    { t: 'steps', mass: 1, edge: 2, w: 13, n: 6, h: 1, out: 3 },
    { t: 'sign', mass: 1, edge: 2, text: 'FERENS ART GALLERY', h: 0.8, y: 11, w: 12, color: '6a624e' },
    { t: 'relief', mass: 1, edge: 2, x: 1.5, w: 1.8, y: 3, h: 5, d: 0.12, color: 'b7ae98' },
    { t: 'relief', mass: 1, edge: 2, x: 16.7, w: 1.8, y: 3, h: 5, d: 0.12, color: 'b7ae98' },
    { t: 'box', at: [-3,10,6], size: [8,1.1,20], slot: 'glass', bars: false },
    { t: 'box', at: [14,10,6], size: [8,1.1,20], slot: 'glass', bars: false },
    { t: 'box', at: [27,10,10], size: [9,1.1,26], slot: 'glass', bars: false },
    { t: 'box', at: [-6,10,-13], size: [8,1.1,14], slot: 'glass', bars: false }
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
