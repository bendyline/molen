// Taymouth Castle: Taymouth Castle: a grey castellated mansion with a tall central block, round battlemented towers at its corners, a higher square turreted lantern tower rising from the middle, and long lower battlemented wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taymouth_castle',
  title: 'Taymouth Castle',
  anchor: [-3.9813093,56.5947636],
  heading: -29,
  description: 'Taymouth Castle: a grey castellated mansion with a tall central block, round battlemented towers at its corners, a higher square turreted lantern tower rising from the middle, and long lower battlemented wings.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -63,
    z: -38.5,
    step: 6,
    nx: 25,
    h: [0.1,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.8,-0.9,-1,-1.1,-1.2,-1.2,-1.2,-1.3,-1.3,-1.4,-1.5,-1.6,-1.6,-1.7,-1.7,-1.7,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.3,-0.5,-0.7,-0.8,-0.8,-0.9,-1,-1.1,-1.2,-1.2,-1.2,-1.3,-1.5,-1.5,-1.6,-1.6,-1.7,-1.7,0.5,0.4,0.2,0.1,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-0.9,-1,-1.1,-1.2,-1.3,-1.4,-1.4,-1.5,-1.5,-1.6,-1.6,0.7,0.6,0.5,0.3,0.2,0.1,0,-0.1,-0.3,-0.4,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1.1,-1.1,-1.1,-1.3,-1.4,-1.4,-1.5,-1.5,-1.5,0.9,0.8,0.7,0.6,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-0.8,-1,-1,-1.1,-1.2,-1.3,-1.3,-1.4,-1.4,-1.5,1.2,1,0.9,0.8,0.7,0.5,0.4,0.3,0.1,-0.1,-0.1,-0.2,-0.4,-0.6,-0.6,-0.7,-0.9,-0.9,-1.1,-1.2,-1.3,-1.3,-1.4,-1.5,-1.5,1.3,1.2,1.1,1,0.8,0.7,0.5,0.4,0.2,0.1,0,-0.1,-0.3,-0.4,-0.6,-0.7,-0.8,-0.9,-1,-1.2,-1.3,-1.3,-1.4,-1.4,-1.5,1.5,1.4,1.3,1.1,1,0.9,0.7,0.6,0.4,0.3,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.8,-0.9,-1,-1.1,-1.2,-1.3,-1.3,-1.4,-1.5,1.7,1.6,1.4,1.3,1.2,1.1,0.9,0.7,0.6,0.4,0.2,0,-0.1,-0.2,-0.4,-0.6,-0.7,-0.8,-1,-1.1,-1.2,-1.3,-1.4,-1.4,-1.5,1.9,1.8,1.7,1.5,1.4,1.3,1,0.8,0.7,0.5,0.3,0.1,-0.1,-0.2,-0.4,-0.6,-0.7,-0.8,-1,-1.2,-1.2,-1.3,-1.4,-1.5,-1.6,2.1,2,1.9,1.7,1.6,1.4,1.1,1,0.8,0.6,0.3,0.1,0,-0.2,-0.4,-0.6,-0.7,-0.8,-1,-1.2,-1.3,-1.4,-1.5,-1.6,-1.6,2.2,2.1,2,1.9,1.7,1.5,1.3,1.1,0.9,0.6,0.4,0.2,0,-0.2,-0.4,-0.6,-0.8,-0.9,-1.1,-1.2,-1.4,-1.5,-1.6,-1.7,-1.7,2.4,2.3,2.1,2,1.8,1.7,1.4,1.2,0.9,0.7,0.5,0.2,0,-0.2,-0.4,-0.6,-0.8,-1,-1.2,-1.3,-1.5,-1.6,-1.7,-1.8,-1.8,2.5,2.4,2.2,2.1,1.9,1.7,1.4,1.2,0.9,0.7,0.5,0.3,0,-0.3,-0.5,-0.7,-0.9,-1.1,-1.3,-1.5,-1.6,-1.7,-1.8,-1.9,-1.9,2.6,2.5,2.3,2.1,2,1.7,1.4,1.2,0.9,0.7,0.5,0.2,-0.1,-0.3,-0.6,-0.8,-1,-1.2,-1.5,-1.6,-1.8,-1.9,-2,-2,-2.1,2.6,2.5,2.3,2.1,1.9,1.7,1.4,1.2,1,0.7,0.4,0.2,-0.1,-0.4,-0.7,-0.9,-1.1,-1.4,-1.6,-1.8,-1.9,-2,-2.1,-2.1,-2.1]
  }
};

const design = {
  tone: { wall: '8d887d', trim: 'aaa497', roof: '5d5c58', base: '75706a', glass: '2a3036', door: '3e3026' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-16.4,13.6,29,29.6,0] },
      h: 21,
      floors: [6,5.5,5,4.5],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.3,
        h: 0.62,
        lights: [2,3],
        surround: 'hood',
        trim: 'c2bcae',
        rows: {
          "0": { style: 'arched', bay: 3.6, w: 1.7, h: 0.68 },
          "1": { head: 'flat', h: 0.62 },
          "2": { head: 'flat', h: 0.55 },
          "3": { head: 'flat', h: 0.5 }
        }
      },
      courses: [1,2],
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [-31.4,-1.4,3.5,10,0] },
      h: 27,
      floors: [6,5.5,5,4.5,6],
      face: { style: 'arched', bay: 4.4, w: 0.9, h: 0.55, surround: 'hood', trim: 'c2bcae' },
      courses: [1,2,4],
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [-3.6,-2.4,3.5,10,0] },
      h: 27,
      floors: [6,5.5,5,4.5,6],
      face: { style: 'arched', bay: 4.4, w: 0.9, h: 0.55, surround: 'hood', trim: 'c2bcae' },
      courses: [1,2,4],
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [-29.4,30.4,3.5,10,0] },
      h: 27,
      floors: [6,5.5,5,4.5,6],
      face: { style: 'arched', bay: 4.4, w: 0.9, h: 0.55, surround: 'hood', trim: 'c2bcae' },
      courses: [1,2,4],
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [-2.4,30,3.5,10,0] },
      h: 27,
      floors: [6,5.5,5,4.5,6],
      face: { style: 'arched', bay: 4.4, w: 0.9, h: 0.55, surround: 'hood', trim: 'c2bcae' },
      courses: [1,2,4],
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [-16.4,13.6,13,13,0] },
      h: 32,
      floors: [21,5.5,5.5],
      face: { style: 'gothic', bay: 4, w: 1.8, h: 0.66, rows: { "0": 'blank' } },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [-48,31,22,26,0] },
      h: 15,
      floors: 3,
      face: { style: 'arched', bay: 3.6, w: 1.3, h: 0.62, lights: [2,3], surround: 'hood', trim: 'c2bcae' },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [40,-28.8,67,10.6,0] },
      h: 10.5,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.3, h: 0.62, lights: [2,3], surround: 'hood', trim: 'c2bcae' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.8 } }
    },
    {
      of: { rect: [45,-1,54.4,10,0] },
      h: 10,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.3, h: 0.62, lights: [2,3], surround: 'hood', trim: 'c2bcae' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.8 } }
    },
    {
      of: { rect: [69.5,-14,9,19,0] },
      h: 11.5,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.3, h: 0.62, lights: [2,3], surround: 'hood', trim: 'c2bcae' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.8 } }
    },
    {
      of: { rect: [10,-13,11,34,0] },
      h: 10.5,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.3, h: 0.62, lights: [2,3], surround: 'hood', trim: 'c2bcae' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.8 } }
    },
    {
      of: { rect: [7,-25,4,4,0] },
      h: 10,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.3, h: 0.62, lights: [2,3], surround: 'hood', trim: 'c2bcae' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.8 } }
    }
  ],
  parts: [
    {
      t: 'turned',
      near: 1,
      at: [-22.9,7.1],
      n: 6,
      slot: 'wall',
      layers: [[24,0.8],[25,1.4],[36,1.4],[36.3,1.8],[37.4,1.8],[37.5,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.899999999999999,7.1],
      n: 6,
      slot: 'wall',
      layers: [[24,0.8],[25,1.4],[36,1.4],[36.3,1.8],[37.4,1.8],[37.5,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-22.9,20.1],
      n: 6,
      slot: 'wall',
      layers: [[24,0.8],[25,1.4],[36,1.4],[36.3,1.8],[37.4,1.8],[37.5,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.899999999999999,20.1],
      n: 6,
      slot: 'wall',
      layers: [[24,0.8],[25,1.4],[36,1.4],[36.3,1.8],[37.4,1.8],[37.5,0.2]]
    },
    { t: 'portal', mass: 1, edge: 2, w: 8, h: 9, d: 3, rise: 2.6, doorW: 3, doorH: 5 },
    { t: 'arcade', mass: 1, edge: 2, depth: 1.8, h: 5, bay: 3.8, head: 'pointed', roofColor: '6c6a64' }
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
