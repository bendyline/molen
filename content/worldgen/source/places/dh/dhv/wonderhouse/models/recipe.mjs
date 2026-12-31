// The Wonder House: A blocky concrete house wrapped in two tiers of porches on stout pillars, under a flat roof with a parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wonderhouse',
  title: 'The Wonder House',
  anchor: [-81.83387247,27.87444008],
  heading: -6.71,
  description: 'A blocky concrete house wrapped in two tiers of porches on stout pillars, under a flat roof with a parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-8.59,7.43],[8.38,7.83],[8.59,-7.56],[-8.11,-7.93]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b9ac94', trim: 'cfc4ae', roof: '7a7268', base: '8e8270', glass: '333c44', door: '5a4030' },
  mat: { wall: 'stone_drywall', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      grow: -2.4,
      h: 9.8,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.56 },
      base: { h: 0.8, out: 0.1 },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-1.5,-1,6,5.4,0] },
      y: 9.8,
      h: 2.8,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 1 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: 'all',
      depth: 2.2,
      h: 3.1,
      bay: 2.9,
      r: 0.3,
      order: 'square',
      rise: 0.15,
      y: 0.8,
      color: 'c4b8a0',
      roofColor: 'a89c86'
    },
    {
      t: 'colonnade',
      mass: 0,
      edges: 'all',
      depth: 2.1,
      h: 2.6,
      bay: 2.9,
      r: 0.24,
      order: 'square',
      rise: 0.15,
      y: 4.35,
      open: true,
      color: 'c4b8a0',
      roofColor: 'a89c86'
    },
    { t: 'door', mass: 0, edge: 0, y: 0.8, w: 1.6, h: 2.3 },
    { t: 'steps', mass: 0, edge: 0, n: 4, w: 3, h: 0.74, out: 3.4 }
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
