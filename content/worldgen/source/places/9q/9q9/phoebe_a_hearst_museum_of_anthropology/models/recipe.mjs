// Phoebe A. Hearst Museum of Anthropology: The Hearst Museum of Anthropology in Kroeber Hall, Berkeley: a long, low, angular block of pale concrete with bands of dark windows divided by thin upright fins under flat roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'phoebe_a_hearst_museum_of_anthropology',
  title: 'Phoebe A. Hearst Museum of Anthropology',
  anchor: [-122.25543184,37.86979889],
  heading: 81.027,
  description: 'The Hearst Museum of Anthropology in Kroeber Hall, Berkeley: a long, low, angular block of pale concrete with bands of dark windows divided by thin upright fins under flat roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-24.78,34.12],[-24.76,-3.82],[18.46,-3.91],[18.48,-5.58],[21.34,-5.6],[21.28,5.37],[42.32,5.1],[42.47,4.17],[42.42,-24.23],[18.32,-24.22],[18.35,-34.95],[-22,-34.88],[-21.91,-29.38],[-25.24,-29.43],[-25.35,-31.82],[-42.78,-31.72],[-42.72,34.39]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'cdc8ba', trim: 'ddd9cc', base: '9c978b', roof: '8e8b84', glass: '34424c', door: '3a3a38' },
  mat: { wall: 'concrete_plain', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: [4,3.5,3.5],
      face: { style: 'ribbon', h: 0.5, sillAt: 0.26, rows: { "0": { style: 'curtain', bay: 3 } } },
      base: { h: 0.4, out: 0.1 },
      courses: [1,2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'fins', edges: [0,1,15,10,16,7], bay: 2.4, w: 0.2, depth: 0.45, y: 4.2, h: 6.8, color: 'ddd9cc' },
    { t: 'canopy', edge: 1, u: 0.3, depth: 2.4, y: 3.4, w: 8, color: 'ddd9cc' },
    { t: 'door', edge: 1, u: 0.3, w: 3.6, h: 3 }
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
