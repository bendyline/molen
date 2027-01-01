// Ona Lighthouse: Ona lighthouse: a dark red round iron tower with a bracketed gallery, a second smaller gallery, and a red domed lantern, on the rock above the village.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ona_lighthouse',
  title: 'Ona Lighthouse',
  anchor: [6.54362875,62.86339908],
  heading: 0,
  description: 'Ona lighthouse: a dark red round iron tower with a bracketed gallery, a second smaller gallery, and a red domed lantern, on the rock above the village.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'dddcd5', roof: '575b60', trim: 'ece9e0', base: '77736c', glass: '36444e', door: '6d2a22' },
  mat: { wall: 'wood_painted_lap', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-7.3,-4.6],[-4.7,1.3],[-8.8,3.1],[-11.4,-2.8]] },
      h: 2.6,
      floors: 1,
      face: 'cottage',
      roof: { type: 'gable', pitch: 36, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 8.6,
      r: 2.75,
      top: 1.95,
      n: 'round',
      flare: 0.35,
      color: '9a3228',
      door: { deg: 0, w: 1.1, h: 2.2, color: '6d2a22' },
      windows: { n: 3, deg: 0, from: 3.2, to: 7, w: 0.5, h: 0.75 },
      gallery: { out: 0.85, style: 'brackets', rail: 'iron', color: '8c2e25' },
      watch: { r: 1.55, h: 2.3, out: 0.45, color: '9a3228' },
      lantern: {
        r: 1.3,
        h: 2.1,
        sill: 0.35,
        n: 12,
        top: 'dome',
        rise: 1.15,
        color: '8c2e25',
        roof: '8c2e25',
        sillColor: '9a3228',
        vane: true
      }
    }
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
