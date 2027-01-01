// Swan House (Atlanta): Swan House in Atlanta: a cream stucco mansion with a slate hip roof; the garden front has a raised middle gable with scrolls, a round window and a pedimented door, the entrance front a tall portico on four Doric columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'swan_house_atlanta',
  title: 'Swan House (Atlanta)',
  anchor: [-84.38753024,33.84043233],
  heading: -57.995,
  description: 'Swan House in Atlanta: a cream stucco mansion with a slate hip roof; the garden front has a raised middle gable with scrolls, a round window and a pedimented door, the entrance front a tall portico on four Doric columns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e4ddc8', trim: 'f0ead8', roof: '5c5e60', base: 'bab2a0', glass: '2e3a44', door: 'e8e2d0' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.1,-3.4,28.2,17.2,0] },
      h: 9.8,
      floors: [5,4.6],
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.2,
        h: 0.6,
        lights: [3,5],
        surround: 'flat',
        rows: { "1": { style: 'georgian', h: 0.52, w: 1.1 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      quoins: true,
      roof: { type: 'hip', pitch: 28, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [18,-2.8,8.4,10.4,0] },
      h: 6.8,
      floors: [4,2.8],
      face: {
        style: 'georgian',
        bay: 2.8,
        w: 1.2,
        h: 0.6,
        lights: [3,5],
        surround: 'flat',
        rows: { "1": { style: 'georgian', h: 0.52, w: 1.1 } }
      },
      base: { h: 0.9 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 25, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [-18.4,-2.2,8.8,9.4,0] },
      h: 6.8,
      floors: [4,2.8],
      face: {
        style: 'georgian',
        bay: 2.8,
        w: 1.2,
        h: 0.6,
        lights: [3,5],
        surround: 'flat',
        rows: { "1": { style: 'georgian', h: 0.52, w: 1.1 } }
      },
      base: { h: 0.9 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 25, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [-0.1,-11.8,10.4,0.8,0] },
      h: 11.6,
      floors: [5,4.6,2],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.2,
        h: 0.6,
        lights: [3,5],
        surround: 'flat',
        rows: { "1": { style: 'georgian', h: 0.52, w: 1.1 }, "2": 'blank' }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 3,
      edge: 2,
      shape: [[0,1],[0.22,0.82],[0.46,0.62],[0.52,0.44],[0.66,0.34],[0.84,0.14],[1,0.1]],
      h: 4,
      w: 10.6,
      thick: 0.6,
      out: 0.05,
      color: 'e4ddc8',
      finial: 'ball',
      finialH: 0.9
    },
    { t: 'rose', mass: 3, edge: 2, y: 12.9, r: 0.85, petals: 8 },
    { t: 'portal', mass: 3, edge: 2, w: 3.4, h: 5, d: 0.55, rise: 1, doorW: 1.7, doorH: 3.4, roofColor: 'f0ead8' },
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 9.4,
      depth: 5.6,
      h: 9.6,
      n: 4,
      r: 0.55,
      order: 'doric',
      ped: 2.6,
      steps: 4,
      back: 1,
      color: 'f0ead8'
    },
    { t: 'door', mass: 0, edge: 0, w: 2, h: 3.8, hood: 'pediment' },
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.2, h: 1.2, roof: 'gable' },
    { t: 'chimneys', at: [[-9,-3.4,15.6,1.8,1,0],[9,-3.4,15.6,1.8,1,0]] },
    { t: 'steps', mass: 3, edge: 2, w: 8, n: 6, h: 0.9, out: 3.4 }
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
