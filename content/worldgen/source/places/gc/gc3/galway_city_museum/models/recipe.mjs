// Galway City Museum: Galway City Museum behind the Spanish Arch: a modern building of pale cream blocks and large glazing over grey limestone, with a taller tower block carrying a blue museum sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'galway_city_museum',
  title: 'Galway City Museum',
  anchor: [-9.05355056,53.26975376],
  heading: -53.13,
  description: 'Galway City Museum behind the Spanish Arch: a modern building of pale cream blocks and large glazing over grey limestone, with a taller tower block carrying a blue museum sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[4.4,-0.78],[-17.64,-1],[-17.7,1.29],[-19.99,1.22],[-20.03,12.18],[-10.56,13.79],[-0.66,14.18],[9.22,13.68],[18.65,11.97],[19.83,-14.14],[4.55,-14.29]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ddd6c4', trim: 'ece8dc', roof: '74767a', base: '8b8d8e', glass: '4a6470', door: '2c3438', wall2: '8b8d8e' },
  mat: { wall: 'stucco', wall2: 'stone_ashlar', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10.8,
      floors: [4,3.5,3.3],
      face: {
        style: 'modern',
        bay: 3.6,
        w: 2.6,
        h: 0.55,
        rows: { "0": { style: 'curtain', h: 0.85 }, "2": { bay: 2.4, w: 1.2, h: 0.5 } }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, coping: 'ece8dc' }
    },
    {
      of: { rect: [-14.2,2.4,7.4,7.6,0] },
      h: 16,
      floors: 1,
      face: 'blank',
      y: 0.02,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    { of: { rect: [-14.2,4,5,4.6,0] }, y: 16.4, h: 2, floors: 1, face: 'blank', color: '6d7074', roof: { type: 'flat' } },
    {
      of: { rect: [12.2,-12.4,14.4,5.6,0] },
      h: 12.6,
      floors: 1,
      face: 'blank',
      y: 0.02,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 0, u: 0.42, w: 11, y: 0, h: 4.2, d: 0.45, slot: 'wall2', color: '8b8d8e' },
    { t: 'relief', mass: 1, edge: 2, w: 5.6, y: 11.4, h: 2.8, d: 0.2, color: '1f5a96' },
    { t: 'relief', mass: 1, edge: 2, w: 4.2, y: 12.3, h: 0.5, d: 0.24, color: 'f0f2f4' },
    { t: 'relief', mass: 1, edge: 2, w: 4.2, y: 13.1, h: 0.5, d: 0.24, color: 'f0f2f4' },
    { t: 'window', mass: 3, edge: 2, y: 5.2, w: 8, h: 3, head: 'flat', lights: [4,1] },
    { t: 'relief', mass: 0, edge: 0, x: 14.399999999999999, w: 0.14, y: 4, h: 6.4, d: 0.35, color: '55595e' },
    { t: 'relief', mass: 0, edge: 0, x: 14.899999999999999, w: 0.14, y: 4, h: 6.4, d: 0.35, color: '55595e' },
    { t: 'relief', mass: 0, edge: 0, x: 15.399999999999999, w: 0.14, y: 4, h: 6.4, d: 0.35, color: '55595e' },
    { t: 'relief', mass: 0, edge: 0, x: 15.899999999999999, w: 0.14, y: 4, h: 6.4, d: 0.35, color: '55595e' },
    { t: 'relief', mass: 0, edge: 0, x: 16.4, w: 0.14, y: 4, h: 6.4, d: 0.35, color: '55595e' },
    { t: 'relief', mass: 0, edge: 0, x: 16.9, w: 0.14, y: 4, h: 6.4, d: 0.35, color: '55595e' },
    { t: 'relief', mass: 0, edge: 0, x: 17.4, w: 0.14, y: 4, h: 6.4, d: 0.35, color: '55595e' },
    { t: 'relief', mass: 0, edge: 0, x: 17.9, w: 0.14, y: 4, h: 6.4, d: 0.35, color: '55595e' },
    { t: 'relief', mass: 0, edge: 0, x: 18.4, w: 0.14, y: 4, h: 6.4, d: 0.35, color: '55595e' },
    { t: 'canopy', mass: 0, edge: 0, u: 0.55, w: 7, depth: 1.8, y: 3.8, color: 'ece8dc' }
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
