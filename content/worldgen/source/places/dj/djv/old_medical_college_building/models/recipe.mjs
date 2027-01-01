// Old Medical College Building: The Old Medical College in Augusta: a white Greek Revival temple front of six giant Doric columns under a pediment, before a two-storey block with small square windows and a small roof knob.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_medical_college_building',
  title: 'Old Medical College Building',
  anchor: [-81.96323375,33.47021709],
  heading: -70.017,
  description: 'The Old Medical College in Augusta: a white Greek Revival temple front of six giant Doric columns under a pediment, before a two-storey block with small square windows and a small roof knob.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'ddd8c8', trim: 'e8e4d6', base: 'bfb8a6', roof: '7a766c', glass: '30363a', door: '4a3a2c' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: {
        ring: [[-19.1,10.5],[-8.2,10.8],[15.5,11],[18.3,11],[18.6,-2.4],[15.9,-2.5],[16,-8.7],[-5.9,-9.2],[-5.8,-16.1],[-10.6,-16.2],[-10.8,-5.3],[-18.9,-5.5]]
      },
      h: 11.2,
      floors: [1.4,4.9,4.9],
      face: { bay: 4, w: 1.2, h: 0.42, lights: [2,3], surround: 'flat', rows: { "0": 'blank' } },
      base: { h: 1.4, out: 0.15 },
      pilasters: { bay: 11, w: 0.9, d: 0.15, y: 1.4 },
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.1 }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 1, x: 12, w: 22, depth: 5.2, y: 1.4, h: 9.8, n: 6, r: 0.72, order: 'doric', ped: 3.2 },
    { t: 'door', mass: 0, edge: 1, x: 12, w: 2, h: 3.4, y: 1.4, surround: 'flat' },
    { t: 'steps', mass: 0, edge: 1, x: 12, n: 8, w: 12, h: 1.4, out: 7.4 },
    { t: 'cupola', at: [2,3], r: 1.3, y: 12.2, drum: 1.2, rise: 1, wins: 0, lantern: false, dome: '8a867a' }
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
