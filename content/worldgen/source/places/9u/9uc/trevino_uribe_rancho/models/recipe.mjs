// Trevino–Uribe Rancho: The Treviño–Uribe Rancho at San Ygnacio, a fortified ranch house begun in 1830: a long, low L of whitewashed sandstone with thick blind walls, plank doors under wooden lintels, rows of projecting stone rain spouts and a flat roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trevino_uribe_rancho',
  title: 'Trevino–Uribe Rancho',
  anchor: [-99.44372802,27.04511551],
  heading: 4.399,
  description: 'The Treviño–Uribe Rancho at San Ygnacio, a fortified ranch house begun in 1830: a long, low L of whitewashed sandstone with thick blind walls, plank doors under wooden lintels, rows of projecting stone rain spouts and a flat roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[19.6,-12.2],[-19.38,-12.67],[-19.3,12.67],[-9.42,12.7],[-9.3,7.36],[-13.83,7.44],[-13.61,-6.98],[-6.41,-7],[-6.63,-6.45],[7.79,-6.23],[7.61,-5.14],[19.61,-5]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: { wall: 'd9d3c3', trim: '59685a', base: 'a8957a', roof: '8a8272', door: '6e4e38' },
  mat: { wall: 'plaster_lime', roof: 'gravel', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '59685a',
      base: { h: 0.45, out: 0.12, color: 'a8957a' },
      roof: { type: 'flat', parapet: 0.15, coping: '59685a' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, x: 9, w: 1.25, h: 2.45, steps: 0, color: '6e4e38', surround: '8a6a4a' },
    { t: 'door', mass: 0, edge: 0, x: 24, w: 1.25, h: 2.45, steps: 0, color: '6e4e38', surround: '8a6a4a' },
    { t: 'door', mass: 0, edge: 1, x: 8, w: 1.25, h: 2.45, steps: 0, color: '6e4e38', surround: '8a6a4a' },
    { t: 'door', mass: 0, edge: 5, x: 10, w: 1.25, h: 2.45, steps: 0, color: '6e4e38', surround: '8a6a4a' },
    { t: 'door', mass: 0, edge: 8, x: 7, w: 1.25, h: 2.45, steps: 0, color: '6e4e38', surround: '8a6a4a' },
    { t: 'relief', mass: 0, edge: 0, x: 2, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 0, x: 6, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 0, x: 11.5, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 0, x: 15, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 0, x: 18.5, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 0, x: 27, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 0, x: 31, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 0, x: 35, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 1, x: 3, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 1, x: 12, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 1, x: 16, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 1, x: 21, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 5, x: 4, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 5, x: 16, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 8, x: 3, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 8, x: 11, y: 3.55, w: 0.2, h: 0.28, d: 0.55, color: 'a89a82' },
    { t: 'relief', mass: 0, edge: 0, x: 9, y: 2.5, w: 1.9, h: 0.2, d: 0.12, color: '7a6248' },
    { t: 'relief', mass: 0, edge: 0, x: 24, y: 2.5, w: 1.9, h: 0.2, d: 0.12, color: '7a6248' },
    { t: 'relief', mass: 0, edge: 1, x: 8, y: 2.5, w: 1.9, h: 0.2, d: 0.12, color: '7a6248' }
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
