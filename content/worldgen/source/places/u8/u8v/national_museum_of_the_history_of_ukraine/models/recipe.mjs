// National Museum of the History of Ukraine: The National Museum of the History of Ukraine on Starokyivska Hill in Kyiv: a pale stone neoclassical block with a tall colonnade and pediment in the middle, a broad stair and projecting end pavilions under flat cornices.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_of_the_history_of_ukraine',
  title: 'National Museum of the History of Ukraine',
  anchor: [30.51609179,50.45833913],
  heading: -29.745,
  description: 'The National Museum of the History of Ukraine on Starokyivska Hill in Kyiv: a pale stone neoclassical block with a tall colonnade and pediment in the middle, a broad stair and projecting end pavilions under flat cornices.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-27.36,-2.93],[-24.27,-3.36],[-23.97,1.86],[-26.92,4.34],[-28.28,2.9],[-33.82,7.61],[-23.12,20.3],[-14.58,12.26],[15.74,12.07],[23.09,20.65],[34.06,10.28],[29.72,-0.53],[28.61,1.03],[25.31,-0.86],[24.84,-6.16],[28.16,-6.23],[27.93,-14.24],[17.03,-14.34],[16.93,-12.64],[8.14,-12.2],[7.7,-14.86],[6.24,-17.66],[4.54,-19.29],[1.12,-20.59],[-1.43,-20.73],[-4.12,-19.86],[-6.62,-17.79],[-8.34,-14.38],[-8.44,-11.16],[-17.06,-10.61],[-17.39,-12.33],[-28.19,-11.06]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 7,
  tone: { wall: 'd3cfc3', trim: 'e6e2d6', roof: '77716a', base: 'a8a297', glass: '2f3b44', door: '4a3428' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: [4.6,4.5,4.5],
      face: { style: 'classical', bay: 3.7, w: 1.6, h: 0.62, lights: [2,3], frame: 'e8e4da' },
      faces: { "7": 'blank' },
      base: { h: 1.3, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1, coping: true }
    },
    {
      of: { rect: [0.5,4.4,26,15,0] },
      h: 15.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 14, dir: 90, over: 0.2, gableColor: 'd3cfc3' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 7, x: 5.6, y: 5.4, w: 1.5, h: 6.4, lights: [2,5], head: 'flat', color: 'e8e4da' },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      x: 8.799999999999999,
      y: 5.4,
      w: 1.5,
      h: 6.4,
      lights: [2,5],
      head: 'flat',
      color: 'e8e4da'
    },
    { t: 'window', mass: 0, edge: 7, x: 12, y: 5.4, w: 1.5, h: 6.4, lights: [2,5], head: 'flat', color: 'e8e4da' },
    { t: 'window', mass: 0, edge: 7, x: 15.2, y: 5.4, w: 1.5, h: 6.4, lights: [2,5], head: 'flat', color: 'e8e4da' },
    { t: 'window', mass: 0, edge: 7, x: 18.4, y: 5.4, w: 1.5, h: 6.4, lights: [2,5], head: 'flat', color: 'e8e4da' },
    { t: 'window', mass: 0, edge: 7, x: 21.6, y: 5.4, w: 1.5, h: 6.4, lights: [2,5], head: 'flat', color: 'e8e4da' },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      x: 24.799999999999997,
      y: 5.4,
      w: 1.5,
      h: 6.4,
      lights: [2,5],
      head: 'flat',
      color: 'e8e4da'
    },
    { t: 'window', mass: 0, edge: 7, x: 5.6, y: 1.9, w: 1.5, h: 2.2, lights: [2,2], head: 'flat', color: 'e8e4da' },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      x: 8.799999999999999,
      y: 1.9,
      w: 1.5,
      h: 2.2,
      lights: [2,2],
      head: 'flat',
      color: 'e8e4da'
    },
    { t: 'window', mass: 0, edge: 7, x: 12, y: 1.9, w: 1.5, h: 2.2, lights: [2,2], head: 'flat', color: 'e8e4da' },
    { t: 'window', mass: 0, edge: 7, x: 18.4, y: 1.9, w: 1.5, h: 2.2, lights: [2,2], head: 'flat', color: 'e8e4da' },
    { t: 'window', mass: 0, edge: 7, x: 21.6, y: 1.9, w: 1.5, h: 2.2, lights: [2,2], head: 'flat', color: 'e8e4da' },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      x: 24.799999999999997,
      y: 1.9,
      w: 1.5,
      h: 2.2,
      lights: [2,2],
      head: 'flat',
      color: 'e8e4da'
    },
    { t: 'door', mass: 0, edge: 7, x: 15.2, y: 1.6, w: 2.4, h: 3.4 },
    {
      t: 'portico',
      mass: 0,
      edge: 7,
      x: 15.7,
      w: 25.6,
      depth: 3.4,
      h: 11.2,
      y: 1.6,
      n: 8,
      r: 0.62,
      order: 'ionic',
      ped: 3.6
    },
    { t: 'steps', mass: 0, edge: 7, x: 15.7, n: 9, w: 24, h: 1.6, out: 6.4 }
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
