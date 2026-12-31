// Mykolaiv Observatory: Naval observatory of the 1820s in Mykolaiv: a low ochre classical building with a six-column Doric portico and a broad round drum with arched openings above the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mykolaiv_observatory',
  title: 'Mykolaiv Observatory',
  anchor: [31.9728517,46.9727924],
  heading: 0,
  description: 'Naval observatory of the 1820s in Mykolaiv: a low ochre classical building with a six-column Doric portico and a broad round drum with arched openings above the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'd6bd90', wall2: 'c98e7a', trim: 'ece6d6', roof: '8a8880', base: 'a89c86', glass: '37424a', door: '6e4226' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'metal_standing_seam' },
  ground: false,
  masses: [
    {
      of: { ring: [[-16.9,-11.9],[-16.9,1.8],[17.3,1.8],[17.3,-11.9],[6.3,-11.9],[6.3,-13.9],[-6.1,-13.9],[-6.1,-11.9]] },
      h: 7.6,
      floors: 1,
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.52, surround: 'pediment' },
      base: { h: 1.2, out: 0.15 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [0.15,6.3,14,9.4,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'classical', bay: 2.6, w: 1.2, h: 0.55 },
      base: { h: 1.2, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [0.2,-4.1,6.3,20,0] },
      y: 7.6,
      h: 6.2,
      floors: [1.2,5],
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.72, surround: 'arch', rows: { "0": 'blank' } },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'saucer', rise: 1.6 }
    }
  ],
  parts: [
    { t: 'portico', mass: 1, edge: 0, w: 13.4, depth: 2.8, h: 6.8, n: 6, r: 0.36, order: 'doric', ped: 0, y: 1.2 },
    { t: 'door', mass: 1, edge: 0, w: 1.7, h: 3.4, y: 1.2, steps: 0 },
    { t: 'steps', mass: 1, edge: 0, n: 6, w: 8, h: 1.2, out: 4.6 }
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
