// Carrollton Viaduct: Carrollton Viaduct: one large round arch of rough granite between broad stone buttresses, a small side opening and two tracks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carrollton_viaduct',
  title: 'Carrollton Viaduct',
  anchor: [-76.6549817,39.2753628],
  heading: -68,
  description: 'Carrollton Viaduct: one large round arch of rough granite between broad stone buttresses, a small side opening and two tracks.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  tone: { base: '7d7266', wall: '7d7266', trim: '8d8375' },
  mat: { base: 'stone_granite', wall: 'stone_granite', trim: 'stone_granite' },
  profile: [[-47.5,0,0],[47.5,0,0]],
  masses: [],
  parts: [
    {
      t: 'archbridge',
      path: [[-47.5,0,0],[47.5,0,0]],
      w: 8,
      drop: 19,
      spans: [[2,24.4,12.2,2.6],[-30,5.5,2.75,8]],
      ring: 0.9,
      course: { h: 0.45, out: 0.35, down: 0.1 },
      pilasters: false,
      parapet: { style: 'rail', h: 1.1, bars: [0.5,1], every: 2.6, color: '4a4a48' },
      deck: '6f675d',
      tracks: 2
    },
    { t: 'box', at: [-12.6,-18.6,-4.5], size: [5.2,17.6,1.3], deg: 0 },
    { t: 'box', at: [-12.6,-18.6,4.5], size: [5.2,17.6,1.3], deg: 0 },
    { t: 'box', at: [16.6,-18.6,-4.5], size: [5.2,17.6,1.3], deg: 0 },
    { t: 'box', at: [16.6,-18.6,4.5], size: [5.2,17.6,1.3], deg: 0 }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
