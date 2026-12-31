// St John's House, Warwick: St John’s House in Warwick: a Jacobean house of buff-grey stone with a row of five gables, three of them curved, above wide mullioned windows, two-storey bay windows, an arched doorway and tall chimneys at both ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_john_s_house_museum_warwick',
  title: 'St John\'s House, Warwick',
  anchor: [-1.58035811,52.28314461],
  heading: 152.103,
  description: 'St John’s House in Warwick: a Jacobean house of buff-grey stone with a row of five gables, three of them curved, above wide mullioned windows, two-storey bay windows, an arched doorway and tall chimneys at both ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'a89474', trim: 'bcaa8a', roof: '7d5446', base: '8d7b60', glass: '2f3a40', door: '33271f' },
  mat: { wall: 'stone_sandstone', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [0,9.8,30,8.6,0] },
      h: 8,
      floors: 2,
      face: {
        style: 'tudor',
        n: 7,
        w: 2.5,
        h: 0.6,
        sillAt: 0.2,
        head: 'flat',
        lights: [5,2],
        surround: 'hood',
        frame: 'c3b293',
        edge: 0.9
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 44, dir: 0, over: 0.2, verge: 'coped', gableColor: 'a89474' }
    },
    {
      of: { rect: [8.4,0.2,13,10.6,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.8, h: 0.5, head: 'flat', lights: [4,2], surround: 'hood', frame: 'c3b293' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.2, gableColor: 'a89474' }
    },
    {
      of: { rect: [-8.4,-4.4,6,19.6,0] },
      h: 7,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.4, h: 0.5, head: 'flat', lights: [3,2], surround: 'hood', frame: 'c3b293' },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.2, gableColor: 'a89474' }
    }
  ],
  parts: [
    {
      t: 'bay',
      mass: 0,
      edge: 0,
      x: 3.6999999999999993,
      w: 4.8,
      depth: 1.2,
      h: 7.9,
      y: 0,
      floors: 2,
      shape: 'cant',
      roof: 'flat'
    },
    { t: 'bay', mass: 0, edge: 0, x: 26.3, w: 4.8, depth: 1.2, h: 7.9, y: 0, floors: 2, shape: 'cant', roof: 'flat' },
    { t: 'bay', mass: 0, edge: 0, x: 15, w: 3.6, depth: 0.9, h: 3.6, y: 4.2, shape: 'box', roof: 'flat' },
    { t: 'portal', mass: 0, edge: 0, x: 15, w: 3.6, h: 4.1, d: 0.95, rise: 0.1, doorW: 1.7, doorH: 2.9 },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      x: 3.6999999999999993,
      y: 8,
      shape: 'dutch',
      w: 4.8,
      h: 4.2,
      thick: 0.5,
      finial: 'ball'
    },
    { t: 'front', mass: 0, edge: 0, x: 15, y: 8, shape: 'dutch', w: 4.8, h: 4.2, thick: 0.5, finial: 'ball' },
    { t: 'front', mass: 0, edge: 0, x: 26.3, y: 8, shape: 'dutch', w: 4.8, h: 4.2, thick: 0.5, finial: 'ball' },
    { t: 'front', mass: 0, edge: 0, x: 9.4, y: 8, shape: 'triangle', w: 4.6, h: 3.6, thick: 0.4, finial: 'ball' },
    { t: 'front', mass: 0, edge: 0, x: 20.6, y: 8, shape: 'triangle', w: 4.6, h: 3.6, thick: 0.4, finial: 'ball' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.6999999999999993,
      y: 8.6,
      w: 1.6,
      h: 1.1,
      lights: [3,1],
      head: 'flat',
      color: 'c3b293'
    },
    { t: 'window', mass: 0, edge: 0, x: 9.4, y: 8.6, w: 1.6, h: 1.1, lights: [3,1], head: 'flat', color: 'c3b293' },
    { t: 'window', mass: 0, edge: 0, x: 15, y: 8.6, w: 1.6, h: 1.1, lights: [3,1], head: 'flat', color: 'c3b293' },
    { t: 'window', mass: 0, edge: 0, x: 20.6, y: 8.6, w: 1.6, h: 1.1, lights: [3,1], head: 'flat', color: 'c3b293' },
    { t: 'window', mass: 0, edge: 0, x: 26.3, y: 8.6, w: 1.6, h: 1.1, lights: [3,1], head: 'flat', color: 'c3b293' },
    {
      t: 'chimneys',
      at: [[-14,9.8,15.4,1.4,1.2],[14,9.8,15.4,1.4,1.2],[8.4,-4,13,1.2,0.9],[-8.4,-13,12,1.2,0.9]],
      pots: true,
      color: '9c8666'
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
