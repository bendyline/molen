// Fukiage Palace: The low, spread-out residence of the Emperor in the Fukiage gardens: light grey walls under broad shallow roofs, in wings round small courts, with a covered entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fukiage_palace',
  title: 'Fukiage Palace',
  anchor: [139.7482751,35.6843476],
  heading: 1,
  description: 'The low, spread-out residence of the Emperor in the Fukiage gardens: light grey walls under broad shallow roofs, in wings round small courts, with a covered entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'cfccc2', trim: 'e2e0d8', roof: '7d9488', base: '8f8b82', glass: '38424a', door: '6a5a48' },
  mat: { wall: 'plaster_lime', roof: 'metal_copper' },
  masses: [
    {
      of: { rect: [-37.45,-22.8,11.100000000000001,14.4,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [-11.95,-21.55,39.9,11.9,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [-3,-34.7,10,14.600000000000001,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [25.3,-8,34.6,20,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [49.3,-13.1,13.399999999999999,10.2,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [36,-26,8,16,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [-43.5,-5.6,21,23.2,0] },
      h: 5,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [-40,17,14,22,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [-44,35.5,22,15,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [-24.2,29,17.6,16,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [-9.5,14,47,14,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    },
    {
      of: { rect: [-12.5,-4.25,41,5.5,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.2 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.1 }
    }
  ],
  parts: [
    { t: 'box', at: [37,3.3,6], size: [10,0.3,8], slot: 'trim' },
    {
      t: 'sheet',
      color: '7d9488',
      faces: [
        [[31.6,3.65,2],[31.6,3.65,10.4],[33.4,4.3,10.4],[33.4,4.3,2]],
        [[33.4,4.3,2],[33.4,4.3,10.4],[35.2,4.77583302491977,10.4],[35.2,4.77583302491977,2]],
        [[35.2,4.77583302491977,2],[35.2,4.77583302491977,10.4],[37,4.95,10.4],[37,4.95,2]],
        [[37,4.95,2],[37,4.95,10.4],[38.800000000000004,4.77583302491977,10.4],[38.800000000000004,4.77583302491977,2]],
        [[38.800000000000004,4.77583302491977,2],[38.800000000000004,4.77583302491977,10.4],[40.6,4.3,10.4],[40.6,4.3,2]],
        [[40.6,4.3,2],[40.6,4.3,10.4],[42.400000000000006,3.65,10.4],[42.400000000000006,3.65,2]]
      ]
    },
    {
      t: 'boxes',
      color: 'e2e0d8',
      at: [[32.6,0,9.4,0.5,3.3,0.5,0],[41.4,0,9.4,0.5,3.3,0.5,0],[32.6,0,4,0.5,3.3,0.5,0],[41.4,0,4,0.5,3.3,0.5,0]]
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
