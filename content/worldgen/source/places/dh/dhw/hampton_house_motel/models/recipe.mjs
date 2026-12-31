// Hampton House Motel: Historic Hampton House in Miami: a low two-storey modern motel with two wings round a court, walkway galleries and flat roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hampton_house_motel',
  title: 'Hampton House Motel',
  anchor: [-80.24076843,25.81419229],
  heading: 88.386,
  description: 'Historic Hampton House in Miami: a low two-storey modern motel with two wings round a court, walkway galleries and flat roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[35.56,12.1],[35.72,-12.64],[3.45,-12.48],[3.28,3.11],[-17.15,3.08],[-17.01,-11.7],[-35.29,-11.69],[-35.16,12.25]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'eee8da', wall2: '5fb3ad', trim: 'f6f3ea', roof: 'b9b4aa', base: 'b5ab99', glass: '2f4248', door: '2f7f86' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 1.8, h: 0.5 },
      courtFace: 'modern',
      base: { h: 0.3, out: 0.05 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'canopy', edge: 7, w: 70, depth: 1.6, y: 3.2, thick: 0.22, color: 'f6f3ea' },
    { t: 'balcony', edges: [2,3,4], w: 14, depth: 1.4, y: 3.3 },
    { t: 'fins', edges: [7], y: 3.5, h: 3, bay: 3.6, w: 0.18, d: 0.5, color: '5fb3ad' },
    { t: 'boxes', slot: 'trim', color: '5fb3ad', at: [[-6,0,12.5,7,8,0.5,0]] },
    { t: 'door', edge: 7, x: 36, w: 3, h: 2.8, color: '2f4248' }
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
