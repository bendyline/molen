// Castle Oliver: Victorian Scottish Baronial house in red-pink sandstone with crow-stepped gables, a tall battlemented tower, slim turrets and lower service wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_oliver',
  title: 'Castle Oliver',
  anchor: [-8.48425699,52.32669284],
  heading: -51.34019175,
  description: 'Victorian Scottish Baronial house in red-pink sandstone with crow-stepped gables, a tall battlemented tower, slim turrets and lower service wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b06e5e', roof: '565b64', trim: 'c58d7b', base: '8d5548', glass: '303840', door: '4a2f26' },
  mat: { wall: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-29.5,5.6,13,18.6,-3] },
      h: 12.4,
      floors: 3,
      face: { style: 'tudor', bay: 3.6, w: 1.5, h: 0.55, head: 'flat', surround: 'hood', lights: [2,2] },
      base: { h: 0.9, out: 0.15 },
      courses: true,
      roof: { type: 'gable', pitch: 50, dir: 90, verge: 'stepped' }
    },
    {
      of: { rect: [-8.5,2.6,29.4,12.6,-3] },
      h: 11.6,
      floors: 3,
      face: { style: 'tudor', bay: 3.6, w: 1.5, h: 0.55, head: 'flat', surround: 'hood', lights: [2,2] },
      base: { h: 0.9, out: 0.15 },
      courses: true,
      roof: { type: 'gable', pitch: 50, verge: 'stepped' }
    },
    {
      of: { rect: [3.8,4.6,9,16,-3] },
      h: 11.8,
      floors: 3,
      face: { style: 'tudor', bay: 3.6, w: 1.5, h: 0.55, head: 'flat', surround: 'hood', lights: [2,2] },
      base: { h: 0.9, out: 0.15 },
      courses: true,
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'stepped' },
      y: 0.03
    },
    {
      of: { rect: [-23,-15,12.6,22,-3] },
      h: 10.8,
      floors: 3,
      face: { style: 'tudor', bay: 3.6, w: 1.5, h: 0.55, head: 'flat', surround: 'hood', lights: [2,2] },
      base: { h: 0.9, out: 0.15 },
      courses: true,
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'stepped' }
    },
    {
      of: { rect: [4.5,19,6,17,-3] },
      h: 5.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.5, h: 0.55, head: 'flat', surround: 'hood', lights: [2,2] },
      base: { h: 0.9, out: 0.15 },
      courses: true,
      roof: { type: 'gable', pitch: 40, dir: 90 }
    },
    {
      of: { rect: [22.5,-7.5,28.6,9.4,-3] },
      h: 5.8,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.5, h: 0.55, head: 'flat', surround: 'hood', lights: [2,2] },
      base: { h: 0.9, out: 0.15 },
      courses: true,
      roof: { type: 'gable', pitch: 36, verge: 'stepped' }
    },
    {
      of: { rect: [23,21.5,28,6.2,-3] },
      h: 4.4,
      floors: 1,
      face: { style: 'tudor', bay: 3.6, w: 1.5, h: 0.55, head: 'flat', surround: 'hood', lights: [2,2] },
      base: { h: 0.9, out: 0.15 },
      courses: true,
      roof: { type: 'gable', pitch: 36, verge: 'stepped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-20.5,1],
      w: 6.4,
      h: 20,
      stages: [3,1,1],
      shrink: 1,
      top: 'crenel',
      belfry: { n: 2, w: 0.8, h: 0.5 },
      y: 0.02
    },
    { t: 'turret', at: [-17.6,4], w: 2.4, y: 0, h: 22.5, top: 'cone', topH: 4, topColor: '565b64', finial: 'spire' },
    { t: 'turret', at: [-35.5,15], w: 2.6, h: 15, top: 'crenel', topH: 1 },
    { t: 'turret', at: [8,12.4], w: 2.4, h: 15.5, top: 'cone', topH: 4.4, topColor: '565b64' },
    { t: 'bay', mass: 0, edge: 0, u: 0.5, w: 5, depth: 1.4, shape: 'cant', floors: 2, h: 8, roof: 'flat' },
    { t: 'gable', mass: 1, edge: 0, u: 0.35, w: 4, h: 2.8, rise: 2.8, window: true },
    { t: 'gable', mass: 1, edge: 0, u: 0.75, w: 3.4, h: 2.2, rise: 2.4, window: true },
    { t: 'door', mass: 3, edge: 2, w: 2.4, h: 3.6, head: 'pointed' },
    { t: 'turret', at: [-29,-26.4], w: 2.2, h: 14, top: 'crenel', topH: 1 },
    { t: 'turret', at: [-17,-26.8], w: 2.2, h: 14, top: 'crenel', topH: 1 },
    { t: 'turret', at: [36.5,-12], w: 3, h: 9.5, top: 'crenel', topH: 1 },
    {
      t: 'chimneys',
      at: [[-30,12,21,1.6,0.8],[-30,-1,21,1.6,0.8],[-12,2.6,20,1.8,0.8],[-2,2.6,20,1.8,0.8],[3.8,-1,20,0.8,1.6],[-23,-10,18.5,1.4,0.8]]
    },
    { t: 'flag', at: [-20.5,1], h: 26 }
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
