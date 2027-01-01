// Sunderland Minster: Sunderland Minster, the old Bishopwearmouth church: buff stone with slate roofs, a square battlemented west tower with clock, a tall transept gable with a large traceried window and low flat-roofed aisles with square-headed windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sunderland_minster',
  title: 'Sunderland Minster',
  anchor: [-1.38885412,54.9057732],
  heading: 70.906508,
  description: 'Sunderland Minster, the old Bishopwearmouth church: buff stone with slate roofs, a square battlemented west tower with clock, a tall transept gable with a large traceried window and low flat-roofed aisles with square-headed windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'a89274', roof: '596068', trim: 'bca98a', base: '857257', glass: '232a30', door: '3f342a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [0.8,4.5,14.4,25,0] },
      h: 9.5,
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 3.4, w: 1.1, h: 0.2, sillAt: 0.68, trim: 'bca98a', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-10.7,3.1,8.6,27.8,0] },
      h: 5.8,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2,
        h: 0.45,
        sillAt: 0.3,
        lights: [3,2],
        head: 'flat',
        trim: 'bca98a',
        frame: '4a4336'
      },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [11.35,3,6.7,27.6,0] },
      h: 5.8,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2,
        h: 0.45,
        sillAt: 0.3,
        lights: [3,2],
        head: 'flat',
        trim: 'bca98a',
        frame: '4a4336'
      },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-10.55,-4,9.1,13.2,0] },
      h: 9,
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 3.4, w: 1.1, h: 0.45, sillAt: 0.3, trim: 'bca98a', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [10.4,-4,8.8,13.2,0] },
      h: 9,
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 3.4, w: 1.1, h: 0.45, sillAt: 0.3, trim: 'bca98a', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [0.8,-13.9,14.4,11.8,0] },
      h: 8.5,
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 3.4, w: 1.1, h: 0.45, sillAt: 0.3, trim: 'bca98a', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-9.25,-15.35,5.7,9.5,0] },
      h: 5,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2,
        h: 0.45,
        sillAt: 0.3,
        lights: [3,2],
        head: 'flat',
        trim: 'bca98a',
        frame: '4a4336'
      },
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 3, y: 3, w: 4.4, h: 8, head: 'pointed', lights: [4,3], trim: 'bca98a', rows: 3 },
    { t: 'window', mass: 3, edge: 3, y: 12.4, w: 1.5, h: 1.5, head: 'round', lights: [2,2], trim: 'bca98a' },
    { t: 'buttresses', mass: 3, edges: [3], bay: 6, w: 1, d: 1, h: 9, pinnacle: 2, n: 2 },
    { t: 'window', mass: 4, edge: 1, y: 3, w: 4.4, h: 8, head: 'pointed', lights: [4,3], trim: 'bca98a', rows: 3 },
    { t: 'window', mass: 4, edge: 1, y: 12.4, w: 1.5, h: 1.5, head: 'round', lights: [2,2], trim: 'bca98a' },
    { t: 'buttresses', mass: 4, edges: [1], bay: 6, w: 1, d: 1, h: 9, pinnacle: 2, n: 2 },
    { t: 'window', mass: 5, edge: 2, y: 2.4, w: 6, h: 7.4, head: 'pointed', lights: [5,3], trim: 'bca98a', rows: 3 },
    { t: 'door', mass: 1, edge: 3, w: 2, h: 3.2, head: 'pointed', surround: 'arch', hood: true, x: 23.5 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.8, w: 0.7, d: 0.8, h: 5.6, pinnacle: 0 },
    {
      t: 'tower',
      at: [1.5,17.4],
      w: 8.6,
      d: 8.6,
      h: 24,
      stages: [1.5,1,1],
      belfry: { n: 2, w: 1.2, h: 0.62, head: 'pointed' },
      buttress: { w: 1.1, d: 0.6 },
      pinnacles: 1.6,
      top: 'crenel',
      quoins: true
    },
    { t: 'clock', at: [1.5,21.8], y: 14, r: 1.2, deg: 0 },
    { t: 'clock', at: [-2.9,17.4], y: 14, r: 1.2, deg: 90 },
    { t: 'clock', at: [5.9,17.4], y: 14, r: 1.2, deg: -90 },
    { t: 'door', at: [1.5,21.75], w: 2.2, h: 3.4, head: 'pointed' }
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
