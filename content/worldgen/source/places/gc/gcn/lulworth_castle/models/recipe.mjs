// Lulworth Castle: Lulworth Castle: a square pale stone block of three tall storeys over a basement, with a great round battlemented tower at each corner rising above it and a balustraded terrace before the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lulworth_castle',
  title: 'Lulworth Castle',
  anchor: [-2.20881345,50.63907226],
  heading: -23.629,
  description: 'Lulworth Castle: a square pale stone block of three tall storeys over a basement, with a great round battlemented tower at each corner rising above it and a balustraded terrace before the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'c9c4b6', trim: 'd9d5c8', roof: '77746c', base: 'b4aea0', glass: '2c3238', door: '4a3a2a' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.5,-0.2,24,23,0] },
      h: 17,
      floors: [3.4,5,4.6,4],
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.3,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        head: 'flat',
        sill: true,
        rows: { "0": { style: 'slits', bay: 3.4, w: 0.8, h: 0.3 } }
      },
      base: { h: 1, out: 0.25 },
      courses: [1,2,3],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 } }
    },
    {
      of: { circle: [-12.4,-12.3,4.6,20,0] },
      h: 21.6,
      floors: [3.4,5,4.6,4,4.6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        head: 'flat',
        sill: true,
        rows: { "0": { style: 'slits', bay: 4.6, w: 0.6, h: 0.3 } }
      },
      courses: [1,2,3,4],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [11.4,-12.2,4.6,20,0] },
      h: 21.6,
      floors: [3.4,5,4.6,4,4.6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        head: 'flat',
        sill: true,
        rows: { "0": { style: 'slits', bay: 4.6, w: 0.6, h: 0.3 } }
      },
      courses: [1,2,3,4],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [-12.6,11.8,4.6,20,0] },
      h: 21.6,
      floors: [3.4,5,4.6,4,4.6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        head: 'flat',
        sill: true,
        rows: { "0": { style: 'slits', bay: 4.6, w: 0.6, h: 0.3 } }
      },
      courses: [1,2,3,4],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [11.8,11.9,4.6,20,0] },
      h: 21.6,
      floors: [3.4,5,4.6,4,4.6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        head: 'flat',
        sill: true,
        rows: { "0": { style: 'slits', bay: 4.6, w: 0.6, h: 0.3 } }
      },
      courses: [1,2,3,4],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [13.6,-0.2,4.4,15,0] },
      h: 2.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.5, h: 0.7 },
      cornice: 'simple',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'balustrade', mass: 5, edges: 'all', kind: 'stone', y: 2.6, d: -0.1 },
    { t: 'portal', mass: 0, edge: 1, y: 2.6, w: 4, h: 5.6, d: 0.5, rise: 1, doorW: 2, doorH: 3.8 },
    { t: 'steps', mass: 5, edge: 1, n: 8, w: 4, h: 2.6, out: 3.4 }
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
