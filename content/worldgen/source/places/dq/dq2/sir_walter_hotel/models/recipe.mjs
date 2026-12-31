// Sir Walter Hotel: The 1924 Sir Walter Hotel on Fayetteville Street in Raleigh: a ten-storey red brick block on a white stone base with tall round-arched windows, a white band above, regular sash windows and a pale top cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sir_walter_hotel',
  title: 'Sir Walter Hotel',
  anchor: [-78.63988225,35.77538953],
  heading: 2.726,
  description: 'The 1924 Sir Walter Hotel on Fayetteville Street in Raleigh: a ten-storey red brick block on a white stone base with tall round-arched windows, a white band above, regular sash windows and a pale top cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[32.08,16.1],[31.72,-16.87],[-31.78,-16.03],[-31.42,16.94]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '93503e', trim: 'ded8ca', roof: '6e6a64', base: 'b6ae9c', glass: '303a42', door: '2c2a28' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: [4,6.6],
      color: 'ded8ca',
      face: {
        style: 'arched',
        bay: 5.2,
        w: 3.1,
        h: 0.84,
        head: 'round',
        surround: 'arch',
        trim: 'c9c1ae',
        frame: '3a3834',
        lights: [3,5],
        rows: {
          "0": { style: 'shop', bay: 5.2, w: 3.8, h: 0.74, frame: '2c2a28' },
          "1": {
            style: 'arched',
            bay: 5.2,
            w: 3.1,
            h: 0.84,
            head: 'round',
            surround: 'arch',
            trim: 'c9c1ae',
            frame: '3a3834',
            lights: [3,5]
          }
        }
      },
      faces: {
        "2": { style: 'georgian', bay: 4, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bc', frame: 'e2ded0' },
        "3": 'blank'
      },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.12,
      y: 10.6,
      h: 3.4,
      floors: 1,
      color: 'ded8ca',
      face: { style: 'georgian', bay: 3.3, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bc', frame: 'e2ded0' },
      faces: { "3": 'blank' },
      base: false,
      cornice: 'band',
      corniceColor: 'cfc8b6',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.12,
      y: 14,
      h: 22.4,
      floors: 7,
      face: { style: 'georgian', bay: 3.3, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bc', frame: 'e2ded0' },
      base: false,
      cornice: 'simple',
      corniceColor: 'ded8ca',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.12,
      y: 36.4,
      h: 3.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.3,
        w: 1.3,
        h: 0.66,
        lights: [1,2],
        surround: 'arch',
        trim: 'd8d0bc',
        frame: 'e2ded0',
        head: 'round'
      },
      base: false,
      cornice: 'classical',
      corniceScale: 2.2,
      corniceColor: 'ded8ca',
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 0, u: 0.5, y: 3.6, w: 9, depth: 2.4, color: '9a2e28' },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 3, h: 3.4 }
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
