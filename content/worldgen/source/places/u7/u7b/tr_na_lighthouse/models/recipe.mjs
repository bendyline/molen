// Træna Lighthouse: Træna Lighthouse: a slim red cast-iron column over a dark footing, with a gallery and small lantern, rising behind the large gabled stone keeper’s house on bare rock.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tr_na_lighthouse',
  title: 'Træna Lighthouse',
  anchor: [11.9681,66.4306],
  heading: 0,
  description: 'Træna Lighthouse: a slim red cast-iron column over a dark footing, with a gallery and small lantern, rising behind the large gabled stone keeper’s house on bare rock.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9a352c', trim: 'e8e6de', roof: '55585c', base: '45423e', glass: '303c45', door: '3a3430' },
  mat: { wall: 'metal_painted', trim: 'stone_granite', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[5,-19],[17,-16],[20.6,-30.5],[8.6,-33.5]] },
      h: 6,
      floors: 2,
      color: '8d877b',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.3, color: '55585c', maxGable: 20 }
    },
    {
      of: { ring: [[-11.5,-24],[-6.5,-24],[-6.5,-20],[-11.5,-20]] },
      h: 2.8,
      floors: 1,
      color: 'b7b3a8',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: '55585c', maxGable: 20 }
    },
    {
      of: { ring: [[-18.5,-23.25],[-13.5,-23.25],[-13.5,-18.75],[-18.5,-18.75]] },
      h: 2.8,
      floors: 1,
      color: 'a8a498',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: '55585c', maxGable: 20 }
    },
    {
      of: { ring: [[-25.5,-22],[-20.5,-22],[-20.5,-18],[-25.5,-18]] },
      h: 2.6,
      floors: 1,
      color: 'b7b3a8',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: '55585c', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [4.6,-26],
      h: 17.4,
      r: 2.3,
      top: 1.65,
      color: '9a352c',
      marks: [[0,4.2,"45423e"]],
      door: { deg: 0, w: 1, h: 2.1 },
      windows: { n: 2, deg: 0, from: 7, to: 14, w: 0.45, h: 0.8 },
      gallery: { out: 0.8, style: 'brackets', color: '2b2d30' },
      lantern: { r: 1.3, h: 2.1, sill: 0.8, n: 10, color: '2b2d30', roof: '7a2a25', top: 'dome', rise: 0.9, vane: true }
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
