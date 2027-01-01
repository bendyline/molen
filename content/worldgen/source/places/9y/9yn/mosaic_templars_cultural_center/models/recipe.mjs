// Mosaic Templars Cultural Center: The rebuilt Mosaic Templars hall in Little Rock: a four-storey red brick block with tall shop glazing on the ground floor, pale stone strips, three upper floors of grouped windows and a heavy projecting cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mosaic_templars_cultural_center',
  title: 'Mosaic Templars Cultural Center',
  anchor: [-92.27708038,34.74070898],
  heading: 9.462,
  description: 'The rebuilt Mosaic Templars hall in Little Rock: a four-storey red brick block with tall shop glazing on the ground floor, pale stone strips, three upper floors of grouped windows and a heavy projecting cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[21.29,15.62],[21.28,-15.72],[-21.51,-15.8],[-21.52,15.54]]}], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'a65849', trim: 'd8c9b4', roof: '565350', base: 'cbbfae', glass: '33424e', door: '3b302b' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 16.6,
      floors: [5.2,3.8,3.8,3.8],
      face: {
        style: 'georgian',
        bay: 4.9,
        w: 2.7,
        h: 0.66,
        lights: [3,2],
        surround: 'lintel',
        frame: 'e2dccd',
        rows: { "0": { style: 'shop', bay: 4.9, w: 3.8, h: 0.7, frame: '2c2b2b' } }
      },
      base: { h: 0.8, out: 0.14 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.7,
      dentils: true,
      corniceColor: '8f4f42',
      pilasters: { bay: 9.8, w: 0.7, d: 0.16, color: 'a65849' },
      roof: { type: 'flat', parapet: 1.1, coping: true }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [5], h: 0.55, out: 0.22, color: 'd8c9b4' },
    { t: 'bands', mass: 0, ys: [15.6], h: 0.3, out: 0.12, color: 'd8c9b4' },
    { t: 'door', edge: 0, u: 0.5, w: 2.4, h: 3.4, lights: [2,2] },
    { t: 'relief', edge: 0, u: 0.93, w: 1, y: 6.6, h: 7.6, d: 0.35, color: 'e4dfd6' }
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
