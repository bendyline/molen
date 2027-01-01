// Law Library of Congress: The Law Library of Congress is in the James Madison Memorial Building on Independence Avenue: a very large square block of white marble with tall narrow window strips between plain piers, a solid top storey and a tall entrance screen in the middle of the north front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'law_library_of_congress',
  title: 'Law Library of Congress',
  anchor: [-77.0046884,38.88673853],
  heading: 0,
  description: 'The Law Library of Congress is in the James Madison Memorial Building on Independence Avenue: a very large square block of white marble with tall narrow window strips between plain piers, a solid top storey and a tall entrance screen in the middle of the north front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-74.68,-65.29],[-74.68,-61.34],[-78.4,-61.34],[-78.4,57.43],[-74.91,57.43],[-74.91,61.14],[-65.85,61.14],[-65.85,62.07],[-60.04,62.07],[-60.04,61.14],[-19.13,61.14],[-19.13,65.33],[17.59,65.33],[17.59,61.61],[35.95,61.61],[35.95,64.4],[40.83,64.4],[40.83,61.61],[74.06,61.61],[74.06,57.43],[78.01,57.43],[78.01,33.95],[74.06,33.95],[74.06,30.93],[75.46,30.93],[75.46,-34.84],[74.06,-34.84],[74.06,-38.1],[78.01,-38.1],[78.01,-61.34],[74.3,-61.34],[74.3,-65.06],[50.82,-65.29],[50.82,-61.57],[47.8,-61.57],[47.8,-62.03],[-47.95,-62.03],[-47.95,-61.57],[-51.21,-61.57],[-51.21,-65.29]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 35,
  tone: { wall: 'd6d2c8', trim: 'e2ded4', roof: '8e8c86', base: 'bcb6aa', glass: '30383e', door: '4a3c28' },
  mat: { wall: 'stone_marble', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 30.4,
      floors: [5.6,19.4,5.4],
      face: {
        bay: 3.3,
        w: 1.25,
        h: 0.96,
        sillAt: 0.02,
        lights: [1,6],
        surround: 'none',
        sill: false,
        frame: '5a564e',
        rows: { "0": { h: 0.6, w: 1.8, lights: [2,2], sillAt: 0.2 }, "2": 'blank' }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1.2 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 35, w: 34, y: 0, h: 25, d: 0.5, color: 'e2ded4', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 35, w: 30, y: 0.2, h: 22.4, d: 0.62, slot: 'glass', color: '30383e' },
    { t: 'relief', mass: 0, edge: 35, x: 35, w: 1.3, y: 0, h: 23, d: 1.5, color: 'e2ded4', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 35, x: 39.3, w: 1.3, y: 0, h: 23, d: 1.5, color: 'e2ded4', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 35, x: 43.6, w: 1.3, y: 0, h: 23, d: 1.5, color: 'e2ded4', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 35, x: 47.9, w: 1.3, y: 0, h: 23, d: 1.5, color: 'e2ded4', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 35, x: 52.2, w: 1.3, y: 0, h: 23, d: 1.5, color: 'e2ded4', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 35, x: 56.5, w: 1.3, y: 0, h: 23, d: 1.5, color: 'e2ded4', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 35, x: 60.8, w: 1.3, y: 0, h: 23, d: 1.5, color: 'e2ded4', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 35, w: 31, y: 5.6, h: 0.9, d: 1.7, color: 'e2ded4', slot: 'trim' },
    {
      t: 'sign',
      mass: 0,
      edge: 35,
      text: 'THE JAMES MADISON MEMORIAL BUILDING\nLIBRARY OF CONGRESS',
      h: 1,
      y: 26.2,
      w: 32,
      color: '6a5a3a'
    },
    { t: 'steps', mass: 0, edge: 35, n: 5, w: 34, h: 0.8, out: 3 },
    { t: 'turned', at: [0,0], color: '7a9094', layers: [[30.4,13],[31.4,13],[32.4,8],[32.7,0.2]] },
    { t: 'box', at: [-20,30.4,18], size: [30,3,18], color: 'b4b0a6' }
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
