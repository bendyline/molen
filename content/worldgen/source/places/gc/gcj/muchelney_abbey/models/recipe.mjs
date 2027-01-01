// Muchelney Abbey: Muchelney Abbey: the surviving abbot's house, honey-grey Somerset stone with slate gable roofs, a taller battlemented block with tall grid windows, and the old cloister wall with a row of blind arches and buttresses on the north.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'muchelney_abbey',
  title: 'Muchelney Abbey',
  anchor: [-2.81616179,51.02011159],
  heading: 0,
  description: 'Muchelney Abbey: the surviving abbot\'s house, honey-grey Somerset stone with slate gable roofs, a taller battlemented block with tall grid windows, and the old cloister wall with a row of blind arches and buttresses on the north.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b9a57e', trim: 'cdbb92', roof: '74787a', base: '9d8c6b', glass: '343a40', door: '4f3a28' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [8.7,-5.05,18.6,6.9,0] },
      h: 8,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.1, h: 0.4, head: 'flat', surround: 'hood', lights: [2,2], trim: 'cdbb92' },
      faces: {
        "0": { style: 'tudor', bay: 2.6, w: 1.8, h: 0.66, lights: [4,3], trim: 'cdbb92' },
        "2": {
          style: 'tudor',
          bay: 3.6,
          w: 1.1,
          h: 0.4,
          head: 'flat',
          surround: 'hood',
          lights: [2,2],
          trim: 'cdbb92',
          rows: { "0": { style: 'slits', bay: 3.2, w: 0.7, h: 0.3 }, "1": { style: 'arched', w: 1.3, h: 0.45, bay: 4.6 } }
        }
      },
      roof: { type: 'gable', pitch: 38, dir: 0, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [1,2.9,10.8,9.8,0] },
      h: 9.8,
      floors: 2,
      face: { style: 'tudor', bay: 4.6, w: 2.6, h: 0.66, lights: [4,3], head: 'tudor', surround: 'hood', trim: 'cdbb92' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.6, h: 0.7 } },
      y: 0.02
    },
    {
      of: { rect: [-10,3.6999999999999997,12,9.799999999999999,0] },
      h: 5.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.1, h: 0.4, head: 'flat', surround: 'hood', lights: [2,2], trim: 'cdbb92' },
      roof: { type: 'gable', pitch: 42, dir: 0, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [-13.4,-3.6999999999999997,8.8,6.2,0] },
      h: 5.8,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.1, h: 0.4, head: 'flat', surround: 'hood', lights: [2,2], trim: 'cdbb92' },
      roof: { type: 'gable', pitch: 40, dir: 0, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [9,0,6,4,0] },
      h: 4,
      floors: 1,
      face: { style: 'tudor', bay: 3.6, w: 1.1, h: 0.4, head: 'flat', surround: 'hood', lights: [2,2], trim: 'cdbb92' },
      roof: { type: 'shed', down: 0, pitch: 28 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 2,
      depth: 0.45,
      thick: 0.3,
      h: 5.2,
      bay: 3.05,
      w: 2.3,
      head: 'pointed',
      color: 'cdbb92',
      roof: 0
    },
    { t: 'buttresses', mass: 0, edges: [2], bay: 3.05, w: 0.5, d: 0.7, h: 6 },
    { t: 'window', mass: 1, edge: 0, x: 2, y: 0.3, w: 1.4, h: 2.6, head: 'tudor', color: '4f3a28' },
    { t: 'chimneys', at: [[-4.9,3.7,13,1.1,0.9],[-14,3.6,10.4,1,0.8],[6,-5,13.6,1.2,0.8]], color: 'a7936e' }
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
