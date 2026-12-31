// Temple Newsam: Temple Newsam near Leeds: a three-storey Tudor-Jacobean house of dull red brick with pale stone mullioned windows, three ranges round a court open to the park, canted bays on the wing ends, an open stone parapet and a small white cupola on the middle range.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_newsam',
  title: 'Temple Newsam',
  anchor: [-1.45940224,53.78428553],
  heading: -72.897,
  description: 'Temple Newsam near Leeds: a three-storey Tudor-Jacobean house of dull red brick with pale stone mullioned windows, three ranges round a court open to the park, canted bays on the wing ends, an open stone parapet and a small white cupola on the middle range.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  tone: { wall: '8f5c4b', trim: 'cbbd9d', roof: '6a6660', base: 'a8987c', glass: '2f3b44', door: '4a3426' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[29,-27],[-29,-27],[-29,27],[-19.5,27],[-19.5,-13],[17.5,-13],[17.5,26],[29,26]] },
      h: 13.2,
      floors: [4.6,4.5,4.1],
      face: {
        style: 'georgian',
        bay: 3.5,
        w: 2.3,
        h: 0.62,
        sillAt: 0.2,
        lights: [4,3],
        head: 'flat',
        surround: 'flat',
        trim: 'cbbd9d',
        frame: 'e4ddca',
        edge: 0.5
      },
      base: { h: 0.8, out: 0.12 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-28.2,26],[-26.4,29],[-21.6,29],[-19.8,26]] },
      y: 0.02,
      h: 13.8,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.1,
        w: 1.6,
        h: 0.7,
        sillAt: 0.2,
        lights: [3,4],
        head: 'flat',
        surround: 'flat',
        trim: 'cbbd9d',
        frame: 'e4ddca',
        edge: 0.25
      },
      base: { h: 0.7, out: 0.12 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1, coping: 'cbbd9d' }
    },
    {
      of: { ring: [[19.400000000000002,24.8],[21.200000000000003,27.8],[26,27.8],[27.8,24.8]] },
      y: 0.02,
      h: 13.8,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.1,
        w: 1.6,
        h: 0.7,
        sillAt: 0.2,
        lights: [3,4],
        head: 'flat',
        surround: 'flat',
        trim: 'cbbd9d',
        frame: 'e4ddca',
        edge: 0.25
      },
      base: { h: 0.7, out: 0.12 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1, coping: 'cbbd9d' }
    }
  ],
  parts: [
    { t: 'balustrade', near: 1, mass: 0, edges: 'all', kind: 'stone', y: 13.7, d: -0.15 },
    {
      t: 'chimneys',
      near: 1,
      at: [[-24,-20,17.5,1.6,1],[-12,-20,17.5,1.6,1],[12,-19,17.5,1.6,1],[24,-20,17.5,1.6,1],[-24,2,17.5,1,1.6],[-24,16,17.5,1,1.6],[23.5,2,17.5,1,1.6],[23.5,15,17.5,1,1.6]],
      color: '87584a'
    },
    { t: 'box', at: [0,13.2,-19.6], size: [5.4,2.2,5.4], color: '8f5c4b' },
    {
      t: 'dome',
      at: [0,-19.6],
      y: 15.4,
      r: 2.1,
      n: 8,
      drum: 3.2,
      columns: 8,
      rise: 2.2,
      lantern: 1.4,
      lanternR: 0.6,
      finial: 'vane',
      finialH: 1.8,
      dome: '8d969a',
      color: 'ece8dc'
    },
    { t: 'portal', mass: 0, edge: 4, w: 4.6, h: 4.8, d: 0.9, doorW: 2, doorH: 3.2, rise: 1.3, color: 'cbbd9d' },
    { t: 'window', mass: 0, edge: 4, y: 5.2, w: 2.6, h: 3.2, lights: [4,3] }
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
