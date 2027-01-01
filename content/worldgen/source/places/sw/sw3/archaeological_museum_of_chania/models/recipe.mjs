// Archaeological Museum of Chania: The new Archaeological Museum of Chania in Halepa: long, low, almost windowless volumes clad in reddish-brown stone, with a flat glazed metal canopy on slanting tie rods over the entrance forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_chania',
  title: 'Archaeological Museum of Chania',
  anchor: [24.03660786,35.51660933],
  heading: 66.218,
  description: 'The new Archaeological Museum of Chania in Halepa: long, low, almost windowless volumes clad in reddish-brown stone, with a flat glazed metal canopy on slanting tie rods over the entrance forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[33.5,19.79],[28.75,13.72],[53.5,-34.61],[11.87,-33.56],[-52.85,-33.14],[-53.66,-13.83],[-6.06,-15.17],[-8.61,-9.39],[-16.32,2.09],[22.57,34.36]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 5,
  tone: { wall: '8a6254', trim: 'b9bcbc', roof: '8d8880', base: '8f8a82', glass: '33434c', door: '2f3a40' },
  mat: { wall: 'stone_sandstone', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.4, out: 0.08 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: 'a08a7c' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [4.4], h: 0.12, out: 0.05, color: '6e4e44' },
    { t: 'relief', mass: 0, edge: 5, x: 24, w: 30, y: 5.2, h: 1.1, d: 0.06, color: '27292b' },
    { t: 'relief', mass: 0, edge: 5, x: 13, w: 26, y: 0.4, h: 3.8, d: 0.1, color: 'a5a39c' },
    { t: 'canopy', mass: 0, edge: 5, x: 24, w: 36, depth: 4.6, y: 4.3, thick: 0.5, color: 'a9b0b4' },
    {
      t: 'rods',
      near: 1,
      color: 'd4d7d8',
      lines: [
        [[-46,7.4,-13.9],[-46,4.85,-10],0.09],
        [[-40.6,7.4,-13.9],[-40.6,4.85,-10],0.09],
        [[-35.2,7.4,-13.9],[-35.2,4.85,-10],0.09],
        [[-29.799999999999997,7.4,-13.9],[-29.799999999999997,4.85,-10],0.09],
        [[-24.4,7.4,-13.9],[-24.4,4.85,-10],0.09],
        [[-19,7.4,-13.9],[-19,4.85,-10],0.09],
        [[-13.599999999999994,7.4,-13.9],[-13.599999999999994,4.85,-10],0.09]
      ]
    },
    { t: 'window', mass: 0, edge: 5, x: 30, y: 0.1, w: 7, h: 3.6, head: 'flat', frame: '3a454a', lights: [6,2] },
    {
      t: 'sign',
      mass: 0,
      edge: 5,
      x: 17,
      text: 'ARCHAEOLOGICAL MUSEUM\nOF CHANIA',
      h: 0.6,
      y: 1.8,
      w: 12,
      color: '2a3a46'
    },
    { t: 'window', mass: 0, edge: 1, x: 20, y: 2.4, w: 1, h: 5, head: 'flat', frame: '4a4440' },
    { t: 'window', mass: 0, edge: 1, x: 40, y: 2.4, w: 1, h: 5, head: 'flat', frame: '4a4440' },
    { t: 'window', mass: 0, edge: 8, x: 25, y: 2.4, w: 1, h: 5, head: 'flat', frame: '4a4440' }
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
