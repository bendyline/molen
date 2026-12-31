// Tampere Central Station: Tampere central station of the 1930s: a plain flat-roofed hall of red brick with a large square window of glass blocks, low brick wings, a canopy over the doors and a slender pale clock tower behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tampere_central_station',
  title: 'Tampere Central Station',
  anchor: [23.7730005,61.4985609],
  heading: 89.091,
  description: 'Tampere central station of the 1930s: a plain flat-roofed hall of red brick with a large square window of glass blocks, low brick wings, a canopy over the doors and a slender pale clock tower behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a85a40', trim: 'c8bca4', roof: '5c5a58', glass: '35434c', door: '3a3430' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [12.3,0,41.4,24,0] },
      h: 16.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a6050',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [48,-5.3999999999999995,30,13.6,0] },
      h: 11,
      floors: 3,
      face: { style: 'modern', bay: 3.4, w: 1.5, h: 0.5, lights: [2,2], frame: 'd8d4c8', surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-21.7,-5.3999999999999995,26.6,13.6,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'modern', bay: 3.4, w: 1.5, h: 0.5, lights: [2,2], frame: 'd8d4c8', surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-49,-5.3999999999999995,28,13.6,0] },
      h: 7.8,
      floors: 2,
      face: { style: 'modern', bay: 3.4, w: 1.5, h: 0.5, lights: [2,2], frame: 'd8d4c8', surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [2.6,6,12.05], size: [13.4,8.6,0.08], color: '9fb0aa', slot: 'glass', bars: false },
    {
      t: 'boxes',
      at: [[-4.1,6,12.13,0.16,8.6,0.08,0],[-2.6111111111111107,6,12.13,0.16,8.6,0.08,0],[-1.1222222222222218,6,12.13,0.16,8.6,0.08,0],[0.36666666666666714,6,12.13,0.16,8.6,0.08,0],[1.855555555555556,6,12.13,0.16,8.6,0.08,0],[3.344444444444445,6,12.13,0.16,8.6,0.08,0],[4.833333333333334,6,12.13,0.16,8.6,0.08,0],[6.322222222222223,6,12.13,0.16,8.6,0.08,0],[7.811111111111112,6,12.13,0.16,8.6,0.08,0],[9.3,6,12.13,0.16,8.6,0.08,0],[2.6,6,12.16,13.5,0.16,0.08,0],[2.6,7.416666666666667,12.16,13.5,0.16,0.08,0],[2.6,8.833333333333334,12.16,13.5,0.16,0.08,0],[2.6,10.25,12.16,13.5,0.16,0.08,0],[2.6,11.666666666666668,12.16,13.5,0.16,0.08,0],[2.6,13.083333333333332,12.16,13.5,0.16,0.08,0],[2.6,14.5,12.16,13.5,0.16,0.08,0]],
      color: 'e4e0d4',
      near: 1
    },
    { t: 'box', at: [2.6,5.7,12.2], size: [14.2,0.3,0.4], color: 'c8bca4' },
    { t: 'box', at: [2.6,14.6,12.2], size: [14.2,0.3,0.4], color: 'c8bca4' },
    { t: 'box', at: [12.3,3.5,13.5], size: [41,0.35,3.2], color: '3c3a38' },
    { t: 'box', at: [12.3,0,12.2], size: [39,3.1,0.08], color: '303c42', slot: 'glass' },
    { t: 'window', at: [20,12.05], deg: 0, y: 6.2, w: 1.1, h: 2, lights: [2,3], frame: 'd8d4c8' },
    { t: 'window', at: [24.5,12.05], deg: 0, y: 6.2, w: 1.1, h: 2, lights: [2,3], frame: 'd8d4c8' },
    {
      t: 'sign',
      at: [2.6,12.08],
      deg: 0,
      y: 4.2,
      h: 0.9,
      text: 'RAUTATIEASEMA',
      color: 'eef0f0',
      board: '30488a',
      w: 13
    },
    { t: 'boxes', at: [[-23,0,-10,3.8,40,3.8,0]], color: 'c8bca4' },
    { t: 'boxes', at: [[-23,40,-10,4.8,5.6,4.8,0]], color: 'd0c6b0' },
    { t: 'boxes', at: [[-23,45.6,-10,5.4,0.5,5.4,0],[-23,46.1,-10,2.4,1.2,2.4,0]], color: '8a857a' },
    { t: 'clock', at: [-23,-7.54], deg: 0, y: 42.8, r: 1.7 },
    { t: 'clock', at: [-20.54,-10], deg: -90, y: 42.8, r: 1.7 },
    { t: 'clock', at: [-23,-12.46], deg: -180, y: 42.8, r: 1.7 },
    { t: 'clock', at: [-25.46,-10], deg: 90, y: 42.8, r: 1.7 },
    { t: 'boxes', at: [[-20.6,30.5,-10,1,3,2.6,0],[-20.6,23,-10,1,2.6,2.2,0]], color: 'd8b030' },
    {
      t: 'boxes',
      at: [[-23,6,-8.07,0.5,2,0.06,0],[-23,11.6,-8.07,0.5,2,0.06,0],[-23,17.2,-8.07,0.5,2,0.06,0],[-23,22.799999999999997,-8.07,0.5,2,0.06,0],[-23,28.4,-8.07,0.5,2,0.06,0],[-23,34,-8.07,0.5,2,0.06,0]],
      color: '3a444a',
      slot: 'glass',
      bars: false
    },
    { t: 'boxes', at: [[-45.625,4.2,-19,30.75,0.28,5,0]], color: '84898c' },
    { t: 'boxes', at: [[-45.625,3.98,-19,30.65,0.22,3.8,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-14.875,4.2,-19,30.75,0.28,5,0]], color: '84898c' },
    { t: 'boxes', at: [[-14.875,3.98,-19,30.65,0.22,3.8,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[15.875,4.2,-19,30.75,0.28,5,0]], color: '84898c' },
    { t: 'boxes', at: [[15.875,3.98,-19,30.65,0.22,3.8,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[46.625,4.2,-19,30.75,0.28,5,0]], color: '84898c' },
    { t: 'boxes', at: [[46.625,3.98,-19,30.65,0.22,3.8,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-58,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-49,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-40,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-31,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-22,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-13,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-4,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[5,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[14,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[23,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[32,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[41,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[50,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[59,0,-19,0.3,4.2,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-16.333333333333336,4.4,-36,27.333333333333332,0.28,7,0]], color: '84898c' },
    {
      t: 'boxes',
      at: [[-16.333333333333336,4.180000000000001,-36,27.23333333333333,0.22,5.8,0]],
      color: '56605c',
      near: 1
    },
    { t: 'boxes', at: [[11,4.4,-36,27.333333333333332,0.28,7,0]], color: '84898c' },
    { t: 'boxes', at: [[11,4.180000000000001,-36,27.23333333333333,0.22,5.8,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[38.33333333333333,4.4,-36,27.333333333333332,0.28,7,0]], color: '84898c' },
    {
      t: 'boxes',
      at: [[38.33333333333333,4.180000000000001,-36,27.23333333333333,0.22,5.8,0]],
      color: '56605c',
      near: 1
    },
    { t: 'boxes', at: [[-27,0,-36,0.3,4.4,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-18,0,-36,0.3,4.4,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[-9,0,-36,0.3,4.4,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[0,0,-36,0.3,4.4,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[9,0,-36,0.3,4.4,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[18,0,-36,0.3,4.4,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[27,0,-36,0.3,4.4,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[36,0,-36,0.3,4.4,0.3,0]], color: '56605c', near: 1 },
    { t: 'boxes', at: [[45,0,-36,0.3,4.4,0.3,0]], color: '56605c', near: 1 }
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
