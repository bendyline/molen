// Hagley Hall: Hagley Hall — Distant view through bare branches reveals the warm gray square corner pavilions and dark horizontal roof seams, without pointed spires.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hagley_hall',
  title: 'Hagley Hall',
  anchor: [-2.11958244,52.42413487],
  heading: 45,
  description: 'Hagley Hall — Distant view through bare branches reveals the warm gray square corner pavilions and dark horizontal roof seams, without pointed spires.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-13.89,10.92],[-13.89,8.87],[-10.55,8.87],[-10.55,16.08],[-4.62,16.08],[-4.75,13.63],[2.84,13.51],[2.84,15.3],[9.93,15.17],[9.79,8.61],[15.34,8.48],[15.33,10.54],[23.19,10.42],[22.8,-16.24],[14.81,-16.24],[14.94,-14.05],[5.29,-13.92],[5.29,-14.95],[-5.01,-14.96],[-5.01,-13.41],[-14.67,-13.28],[-14.54,-15.73],[-23.16,-15.6],[-22.91,11.19]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  tone: { wall: 'c4a583', trim: 'd9c3a2', roof: '6d747a', base: 'a58a6b', glass: '33424b' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 12.4,
      floors: [3.4,5.2,3.8],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.3,
        rows: { "0": { h: 0.5, surround: 'lintel' }, "2": { h: 0.42, surround: 'flat', lights: [2,2] } }
      },
      base: { h: 3.2, out: 0.16 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-18.9,-10.9,8.6,9.4,-1] },
      h: 16.6,
      floors: [3.4,5.2,3.8,4.2],
      face: {
        style: 'palazzo',
        bay: 4.2,
        w: 1.35,
        rows: {
          "0": { h: 0.5, surround: 'lintel' },
          "2": { h: 0.42, surround: 'flat', lights: [2,2] },
          "3": { h: 0.45, surround: 'flat', lights: [2,2] }
        }
      },
      base: { h: 3.2, out: 0.16 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 5.2, over: 0.3, finial: 'ball' }
    },
    {
      of: { rect: [-18.6,4.5,8.6,9.4,-1] },
      h: 16.6,
      floors: [3.4,5.2,3.8,4.2],
      face: {
        style: 'palazzo',
        bay: 4.2,
        w: 1.35,
        rows: {
          "0": { h: 0.5, surround: 'lintel' },
          "2": { h: 0.42, surround: 'flat', lights: [2,2] },
          "3": { h: 0.45, surround: 'flat', lights: [2,2] }
        }
      },
      base: { h: 3.2, out: 0.16 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 5.2, over: 0.3, finial: 'ball' }
    },
    {
      of: { rect: [18.9,3.6,8.6,9.4,-1] },
      h: 16.6,
      floors: [3.4,5.2,3.8,4.2],
      face: {
        style: 'palazzo',
        bay: 4.2,
        w: 1.35,
        rows: {
          "0": { h: 0.5, surround: 'lintel' },
          "2": { h: 0.42, surround: 'flat', lights: [2,2] },
          "3": { h: 0.45, surround: 'flat', lights: [2,2] }
        }
      },
      base: { h: 3.2, out: 0.16 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 5.2, over: 0.3, finial: 'ball' }
    },
    {
      of: { rect: [18.7,-10.2,8.6,9.4,-1] },
      h: 16.6,
      floors: [3.4,5.2,3.8,4.2],
      face: {
        style: 'palazzo',
        bay: 4.2,
        w: 1.35,
        rows: {
          "0": { h: 0.5, surround: 'lintel' },
          "2": { h: 0.42, surround: 'flat', lights: [2,2] },
          "3": { h: 0.45, surround: 'flat', lights: [2,2] }
        }
      },
      base: { h: 3.2, out: 0.16 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 5.2, over: 0.3, finial: 'ball' }
    }
  ],
  parts: [
    { t: 'gable', edge: 5, w: 11, h: 0, rise: 2.3, out: 0.35 },
    { t: 'steps', edge: 5, n: 12, w: 5, h: 3.1, out: 0.6 },
    { t: 'chimneys', at: [[-7,-6,17,2.2,0.9],[7,-6,17,2.2,0.9],[-7,5,17,2.2,0.9],[7,5,17,2.2,0.9]] },
    { t: 'door', edge: 5, w: 1.7, h: 3.2, y: 3.4, surround: 'flat' }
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
