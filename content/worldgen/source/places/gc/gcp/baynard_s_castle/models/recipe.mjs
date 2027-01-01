// Baynard's Castle: Baynard’s Castle as old views show it: a stone palace rising straight from the Thames, its river front a row of tall narrow gabled bays between battlemented towers, with a slim capped turret at the west end and ranges round a court behind. The castle burned in 1666.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'baynard_s_castle',
  title: 'Baynard\'s Castle',
  anchor: [-0.1,51.51138889],
  heading: 3,
  description: 'Baynard’s Castle as old views show it: a stone palace rising straight from the Thames, its river front a row of tall narrow gabled bays between battlemented towers, with a slim capped turret at the west end and ranges round a court behind. The castle burned in 1666.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a39b89', wall2: '847b6c', base: '6e675b', trim: 'c4bba6', roof: '5c4f46', door: '3d3026', glass: '262e33' },
  mat: { wall: 'stone_ashlar', wall2: 'stone_ashlar', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [-2,17,52,11,0] },
      h: 16,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 2.3,
        w: 0.8,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, gables: [1,3] }
    },
    {
      of: { rect: [-16.5,26,5,8.6,0] },
      h: 18.5,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 2.3,
        w: 0.8,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 56, gables: [0,2], over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [-10.2,26,5,8.6,0] },
      h: 18.5,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 2.3,
        w: 0.8,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 56, gables: [0,2], over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [-3.9,26,5,8.6,0] },
      h: 18.5,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 2.3,
        w: 0.8,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 56, gables: [0,2], over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [2.4,26,5,8.6,0] },
      h: 18.5,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 2.3,
        w: 0.8,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 56, gables: [0,2], over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [8.7,26,5,8.6,0] },
      h: 18.5,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 2.3,
        w: 0.8,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 56, gables: [0,2], over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [-27,-6,9,36,0] },
      h: 11,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 2.3,
        w: 0.8,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      base: false,
      roof: { type: 'gable', pitch: 45, gables: [0,2] }
    },
    {
      of: { rect: [25,-6,9,36,0] },
      h: 11,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 2.3,
        w: 0.8,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      base: false,
      roof: { type: 'gable', pitch: 45, gables: [0,2] }
    },
    {
      of: { rect: [-1,-26,47,9,0] },
      h: 10,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 2.3,
        w: 0.8,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      base: false,
      roof: { type: 'gable', pitch: 45, gables: [1,3] }
    },
    {
      of: { circle: [-30.5,27.5,2.5,8,22.5] },
      h: 21,
      floors: 5,
      face: {
        style: 'tudor',
        bay: 2.4,
        w: 0.55,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      y: 0.02,
      base: false,
      cornice: 'simple',
      roof: { type: 'bell', rise: 4.6, color: '55606a', finial: 'vane' }
    },
    {
      of: { circle: [-23.6,27,4.2,4,45] },
      h: 23,
      floors: 5,
      face: {
        style: 'tudor',
        bay: 2.4,
        w: 0.55,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      y: 0.02,
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } }
    },
    {
      of: { circle: [17.4,26.6,5,8,22.5] },
      h: 26,
      floors: 5,
      face: {
        style: 'tudor',
        bay: 2.4,
        w: 0.55,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      y: 0.02,
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } }
    },
    {
      of: { circle: [31.5,26,3.8,4,45] },
      h: 19,
      floors: 5,
      face: {
        style: 'tudor',
        bay: 2.4,
        w: 0.55,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      y: 0.02,
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } }
    },
    {
      of: { circle: [-30,-28,4,8,22.5] },
      h: 15,
      floors: 5,
      face: {
        style: 'tudor',
        bay: 2.4,
        w: 0.55,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      y: 0.02,
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } }
    },
    {
      of: { circle: [28.5,-28,4,8,22.5] },
      h: 15,
      floors: 5,
      face: {
        style: 'tudor',
        bay: 2.4,
        w: 0.55,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      y: 0.02,
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.9 } }
    },
    {
      of: { rect: [24.5,24,10,9,0] },
      h: 13,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 2.3,
        w: 0.8,
        h: 0.5,
        head: 'flat',
        lights: [2,2],
        edge: 0.35,
        trim: 'c4bba6',
        frame: 'b4ab97'
      },
      base: false,
      roof: { type: 'gable', pitch: 45, gables: [0,2] }
    }
  ],
  parts: [
    { t: 'door', at: [24.5,28.58], deg: 0, w: 3.6, h: 3.4, head: 'pointed', surround: true },
    { t: 'steps', at: [24.5,30.6], deg: 0, w: 3.4, n: 6, h: 1.1, out: 0.8 },
    { t: 'door', at: [-1,-30.6], deg: 180, w: 3.4, h: 4.2, head: 'pointed' },
    {
      t: 'chimneys',
      at: [[-20,14,24,1.1,1.1],[-7,13.5,24,1.1,1.1],[6,13.5,24,1.1,1.1],[-28,-10,17,1,1],[26,-12,17,1,1]],
      pots: 2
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
