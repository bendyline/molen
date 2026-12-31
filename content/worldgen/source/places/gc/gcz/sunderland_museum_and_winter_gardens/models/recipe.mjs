// Sunderland Museum and Winter Gardens: Sunderland Museum and Winter Gardens: a Victorian sandstone front with round-arched windows, slate pavilion roofs and a domed centre, joined to the round glass Winter Gardens beside the park lake.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sunderland_museum_and_winter_gardens',
  title: 'Sunderland Museum and Winter Gardens',
  anchor: [-1.38031887,54.90415592],
  heading: 11.31,
  description: 'Sunderland Museum and Winter Gardens: a Victorian sandstone front with round-arched windows, slate pavilion roofs and a domed centre, joined to the round glass Winter Gardens beside the park lake.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ac9572', trim: 'c4b08c', base: '8a7a62', roof: '5a626c', glass: '47606c', door: '3a2c20' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[18,-15.6],[-44,-15.6],[-44,3],[18,3]] },
      h: 10.6,
      floors: [5,5.6],
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      face: { style: 'arched', bay: 4.2, w: 1.7, h: 0.62, surround: 'arch' },
      pilasters: { bay: 8.4, w: 0.7, d: 0.2 },
      roof: { type: 'hip', pitch: 28 }
    },
    {
      of: { ring: [[-33,-17.4],[-44,-17.4],[-44,3],[-33,3]] },
      h: 11.8,
      floors: [5,6.8],
      y: 0.02,
      cornice: 'classical',
      courses: [1],
      face: { style: 'arched', bay: 4.2, w: 1.7, h: 0.62, surround: 'arch' },
      roof: { type: 'pyramid', rise: 7, finial: 'spire' }
    },
    {
      of: { ring: [[-9,-18.6],[-21,-18.6],[-21,0],[-9,0]] },
      h: 12.6,
      floors: [5,7.6],
      y: 0.02,
      cornice: 'classical',
      courses: [1],
      face: { style: 'arched', bay: 4, w: 2, h: 0.66, surround: 'arch' },
      roof: { type: 'dome', rise: 6, ribs: true, finial: 'ball' }
    },
    {
      of: { ring: [[18,-19],[5,-19],[5,3],[18,3]] },
      h: 11.8,
      floors: [5,6.8],
      y: 0.02,
      cornice: 'classical',
      courses: [1],
      face: { style: 'arched', bay: 4.2, w: 1.7, h: 0.62, surround: 'arch' },
      roof: { type: 'pyramid', rise: 6.5, finial: 'spire' }
    },
    {
      of: { ring: [[19,3],[-38,3],[-38,19],[19,19]] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 4, w: 1.6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { circle: [31.8,4,16,28] },
      h: 15,
      floors: 4,
      color: 'c8d4d6',
      face: { style: 'curtain', bay: 3.6, frame: 'e2e6e4', glass: '86a8b0' },
      courses: [1,2,3],
      cornice: 'modern',
      corniceScale: 1.5,
      base: { h: 0.6, out: 0.15 },
      roof: { type: 'saucer', rise: 3.6, color: '9fb6bc', ribs: true }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0], y: 11 },
    { t: 'portal', mass: 2, edge: 0, w: 5, h: 5.6, d: 0.8, doorW: 2.6, doorH: 4, head: 'round', rise: 1.4 },
    { t: 'front', mass: 2, edge: 0, shape: 'triangle', w: 8, h: 2.6, thick: 0.5 }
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
