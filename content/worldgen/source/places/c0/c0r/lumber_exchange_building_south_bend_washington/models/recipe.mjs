// Lumber Exchange Building (South Bend, Washington): A two-storey corner block of 1907 with a deep parapet cornice, a row of tall upper windows and dark shopfronts. It collapsed in 2006.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lumber_exchange_building_south_bend_washington',
  title: 'Lumber Exchange Building (South Bend, Washington)',
  anchor: [-123.81062817,46.66608335],
  heading: -38.157,
  description: 'A two-storey corner block of 1907 with a deep parapet cornice, a row of tall upper windows and dark shopfronts. It collapsed in 2006.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[8.71,6.77],[8.72,-6.52],[-3.09,-6.41],[-2.98,-0.58],[-8.96,-0.59],[-8.96,6.69]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8c7b68', trim: 'c9bda6', roof: '55514c', base: '4a4038', glass: '333c44', door: '2e2a28' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: [4.4,4],
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 1.15,
        h: 0.58,
        surround: 'lintel',
        rows: { "0": { style: 'cottage', bay: 3, w: 1 } }
      },
      faces: {
        "0": {
          style: 'georgian',
          bay: 1.9,
          w: 1.2,
          h: 0.58,
          surround: 'lintel',
          rows: { "0": { style: 'shop', bay: 3.1, w: 2.5, frame: '2e2a28' } }
        },
        "5": 'blank'
      },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'door', edge: 0, u: 0.93, w: 1.2, h: 2.8 },
    { t: 'front', edge: 0, u: 0.04, w: 1.2, h: 0.6, shape: 'raised', thick: 0.4 },
    { t: 'front', edge: 0, u: 0.5, w: 1.2, h: 0.6, shape: 'raised', thick: 0.4 },
    { t: 'front', edge: 0, u: 0.96, w: 1.2, h: 0.6, shape: 'raised', thick: 0.4 }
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
