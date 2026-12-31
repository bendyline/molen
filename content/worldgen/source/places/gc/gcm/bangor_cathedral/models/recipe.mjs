// Bangor Cathedral: Bangor Cathedral: a long low church of brown-grey stone with battlemented aisles and clerestory, a red sandstone west tower with corner pinnacles, gabled transepts and a squat central tower under a low pyramid cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bangor_cathedral',
  title: 'Bangor Cathedral',
  anchor: [-4.12752223,53.22648801],
  heading: 57.99461679,
  description: 'Bangor Cathedral: a long low church of brown-grey stone with battlemented aisles and clerestory, a red sandstone west tower with corner pinnacles, gabled transepts and a squat central tower under a low pyramid cap.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.3,
    z: -38.3,
    step: 6,
    nx: 8,
    h: [-1.2,-0.9,-0.7,-0.4,0,0.3,0.8,1.4,-1.1,-0.9,-0.6,-0.3,0,0.4,0.9,1.4,-1,-0.8,-0.6,-0.3,0.1,0.5,0.9,1.4,-0.8,-0.7,-0.5,-0.3,0.1,0.5,0.9,1.4,-0.8,-0.6,-0.4,-0.2,0.1,0.5,0.9,1.4,-0.7,-0.5,-0.3,-0.1,0.2,0.5,0.9,1.3,-0.6,-0.4,-0.3,-0.1,0.2,0.5,0.9,1.3,-0.6,-0.4,-0.2,0,0.3,0.6,0.9,1.3,-0.5,-0.3,-0.1,0.1,0.3,0.6,0.9,1.3,-0.4,-0.2,0,0.1,0.3,0.6,0.9,1.2,-0.3,-0.2,0,0.2,0.4,0.7,0.9,1.2,-0.3,-0.1,0,0.2,0.5,0.7,1,1.3,-0.2,0,0.1,0.3,0.5,0.8,1,1.3,-0.1,0,0.2,0.4,0.6,0.8,1.1,1.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '8d7e66', trim: 'ab9c7e', roof: '8a8e90', base: '6f6455', glass: '313844', door: '4a3728' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.3,8.5,10.6,35.4,0] },
      h: 11.4,
      floors: [7,4.4],
      face: {
        style: 'gothic',
        bay: 3.9,
        w: 1.1,
        h: 0.6,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'hood',
        trim: 'ab9c7e',
        frame: 'c2b9a4',
        rows: { "0": 'blank' }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '8a8e90' }
    },
    {
      of: { rect: [-7.9,9.5,5.9,33.4,0] },
      h: 7,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.7,
        w: 1.9,
        h: 0.62,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'hood',
        trim: 'ab9c7e',
        frame: 'c2b9a4'
      },
      base: { h: 0.8, out: 0.2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '8a8e90' }
    },
    {
      of: { rect: [8.4,9,6,33.6,0] },
      y: 0.02,
      h: 7,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.7,
        w: 1.9,
        h: 0.62,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'hood',
        trim: 'ab9c7e',
        frame: 'c2b9a4'
      },
      base: { h: 0.8, out: 0.2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '8a8e90' }
    },
    {
      of: { rect: [0,-14.2,30,9.8,0] },
      y: 0.03,
      h: 11,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 1.5,
        h: 0.55,
        sillAt: 0.3,
        head: 'pointed',
        surround: 'hood',
        trim: 'ab9c7e',
        frame: 'c2b9a4'
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.3, gableColor: '8d7e66', verge: 'coped', color: '8a8e90' }
    },
    {
      of: { rect: [-0.6,-26,10.6,16,0] },
      y: 0.04,
      h: 10.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 1.5,
        h: 0.55,
        sillAt: 0.3,
        head: 'pointed',
        surround: 'hood',
        trim: 'ab9c7e',
        frame: 'c2b9a4'
      },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 37, dir: 90, over: 0.3, gableColor: '8d7e66', verge: 'coped', color: '8a8e90' }
    },
    {
      of: { rect: [7.4,-23,5.6,7,0] },
      y: 0.05,
      h: 6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 2.8,
        w: 0.9,
        h: 0.5,
        sillAt: 0.3,
        head: 'pointed',
        surround: 'hood',
        trim: 'ab9c7e',
        frame: 'c2b9a4'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.3, gableColor: '8d7e66', verge: 'coped', color: '8a8e90' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.2,-13.8],
      w: 9.6,
      h: 19,
      y: 0.02,
      stages: [2.4,1],
      belfry: { n: 2, w: 1.1, h: 2.2 },
      buttress: true,
      top: 'pyramid',
      topH: 5.6,
      topColor: '6c7078',
      color: '8d7e66',
      quoins: 'ab9c7e'
    },
    { t: 'rods', lines: [[[0.2,24.4,-13.8],[0.2,27,-13.8],0.08]], color: '4a4a46' },
    {
      t: 'tower',
      at: [1.9,29.9],
      w: 8.2,
      d: 7.8,
      h: 19.5,
      y: 0.03,
      stages: [1.4,1,1],
      belfry: { n: 1, w: 2.2, h: 3.6 },
      buttress: true,
      top: 'crenel',
      color: '8a6a5a',
      quoins: 'ab9c7e'
    },
    {
      t: 'turned',
      at: [-1.9,26.299999999999997],
      layers: [[19.4,0.45],[21.6,0.4],[21.8,0.55],[23.6,0.05]],
      color: 'ab9c7e',
      n: 6
    },
    { t: 'turned', at: [-1.9,33.5], layers: [[19.4,0.45],[21.6,0.4],[21.8,0.55],[23.6,0.05]], color: 'ab9c7e', n: 6 },
    {
      t: 'turned',
      at: [5.699999999999999,26.299999999999997],
      layers: [[19.4,0.45],[21.6,0.4],[21.8,0.55],[23.6,0.05]],
      color: 'ab9c7e',
      n: 6
    },
    {
      t: 'turned',
      at: [5.699999999999999,33.5],
      layers: [[19.4,0.45],[21.6,0.4],[21.8,0.55],[23.6,0.05]],
      color: 'ab9c7e',
      n: 6
    },
    { t: 'window', at: [1.9,33.9], y: 5.6, w: 2.8, h: 5, head: 'pointed', lights: [4,3] },
    { t: 'door', at: [1.9,33.92], w: 1.8, h: 3, head: 'pointed' },
    { t: 'window', mass: 4, edge: 2, y: 3, w: 4.6, h: 8, head: 'pointed', lights: [5,4] },
    { t: 'window', mass: 3, edge: 1, y: 3, w: 4, h: 7.6, head: 'pointed', lights: [4,4] },
    { t: 'window', mass: 3, edge: 3, y: 3, w: 4, h: 7.6, head: 'pointed', lights: [4,4] },
    { t: 'portal', mass: 2, edge: 1, u: 0.22, w: 3, h: 4, d: 0.5, rise: 1.2, doorW: 1.8, doorH: 3 }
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
