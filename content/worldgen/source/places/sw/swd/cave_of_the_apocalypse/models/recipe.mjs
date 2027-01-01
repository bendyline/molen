// Cave of the Apocalypse: The Monastery of the Apocalypse on Patmos, over the cave of the revelation: rough whitewashed blocks of stepped heights, a gray stone doorway with a half round gold mosaic above it, and a ribbed white chapel roof with a cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cave_of_the_apocalypse',
  title: 'Cave of the Apocalypse',
  anchor: [26.54482158,37.31448763],
  heading: -81.87,
  description: 'The Monastery of the Apocalypse on Patmos, over the cave of the revelation: rough whitewashed blocks of stepped heights, a gray stone doorway with a half round gold mosaic above it, and a ribbed white chapel roof with a cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 9,
  tone: { wall: 'efede6', trim: 'cfcabd', roof: 'e4e0d5', base: 'd8d3c6', glass: '303a3e', door: '4a2e22' },
  mat: { wall: 'plaster_lime', roof: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-18.18,-8.38],[-13.51,14.21],[-2.52,17.2],[-2.5,-10],[-2.93,-17.52]] },
      h: 7.2,
      face: { style: 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[-2.5,-10],[-2.52,17.2],[12.52,3.3],[13,-10]] },
      h: 5.2,
      floors: 2,
      face: { style: 'mill', bay: 4.2, w: 0.8, h: 1.1, head: 'flat', surround: 'flat', trim: '8d877c', frame: '40503f' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[-2.93,-17.52],[-2.5,-10],[13,-10],[12.52,3.3],[16.62,-8.32],[17.72,-17.35]] },
      h: 9.4,
      floors: 3,
      face: { style: 'mill', bay: 4.2, w: 0.8, h: 1.1, head: 'flat', surround: 'flat', trim: '8d877c', frame: '40503f' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-12.6,-7,8,9,-12] },
      y: 7.2,
      h: 2.2,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { circle: [3,8,3.4,12] },
      y: 5.2,
      h: 3,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'kicked', rise: 2.6, color: 'ebe6da' }
    }
  ],
  parts: [
    { t: 'door', edge: 0, u: 0.62, w: 2.1, h: 3.3, head: 'flat', color: '3a241a', surround: 'flat', trim: '8d877c' },
    {
      t: 'sheet',
      faces: [
        [[-15.38,3.75,5.65],[-15.03,3.75,7.36],[-15.04,4.2,7.3]],
        [[-15.38,3.75,5.65],[-15.04,4.2,7.3],[-15.08,4.63,7.13]],
        [[-15.38,3.75,5.65],[-15.08,4.63,7.13],[-15.13,4.99,6.86]],
        [[-15.38,3.75,5.65],[-15.13,4.99,6.86],[-15.21,5.27,6.5]],
        [[-15.38,3.75,5.65],[-15.21,5.27,6.5],[-15.29,5.44,6.09]],
        [[-15.38,3.75,5.65],[-15.29,5.44,6.09],[-15.38,5.5,5.65]],
        [[-15.38,3.75,5.65],[-15.38,5.5,5.65],[-15.47,5.44,5.2]],
        [[-15.38,3.75,5.65],[-15.47,5.44,5.2],[-15.56,5.27,4.79]],
        [[-15.38,3.75,5.65],[-15.56,5.27,4.79],[-15.63,4.99,4.43]],
        [[-15.38,3.75,5.65],[-15.63,4.99,4.43],[-15.69,4.63,4.16]],
        [[-15.38,3.75,5.65],[-15.69,4.63,4.16],[-15.72,4.2,3.99]],
        [[-15.38,3.75,5.65],[-15.72,4.2,3.99],[-15.74,3.75,3.93]]
      ],
      color: '8d877c',
      slot: 'paint'
    },
    {
      t: 'sheet',
      faces: [
        [[-15.46,3.8,5.66],[-15.17,3.8,7.08],[-15.18,4.18,7.03]],
        [[-15.46,3.8,5.66],[-15.18,4.18,7.03],[-15.21,4.52,6.89]],
        [[-15.46,3.8,5.66],[-15.21,4.52,6.89],[-15.25,4.83,6.67]],
        [[-15.46,3.8,5.66],[-15.25,4.83,6.67],[-15.31,5.06,6.37]],
        [[-15.46,3.8,5.66],[-15.31,5.06,6.37],[-15.38,5.2,6.03]],
        [[-15.46,3.8,5.66],[-15.38,5.2,6.03],[-15.46,5.25,5.66]],
        [[-15.46,3.8,5.66],[-15.46,5.25,5.66],[-15.54,5.2,5.29]],
        [[-15.46,3.8,5.66],[-15.54,5.2,5.29],[-15.61,5.06,4.95]],
        [[-15.46,3.8,5.66],[-15.61,5.06,4.95],[-15.67,4.83,4.66]],
        [[-15.46,3.8,5.66],[-15.67,4.83,4.66],[-15.72,4.52,4.43]],
        [[-15.46,3.8,5.66],[-15.72,4.52,4.43],[-15.74,4.18,4.29]],
        [[-15.46,3.8,5.66],[-15.74,4.18,4.29],[-15.75,3.8,4.24]]
      ],
      color: 'c9a54e',
      slot: 'paint'
    },
    {
      t: 'sheet',
      faces: [
        [[-15.77,3.82,4.5],[-15.51,3.82,5.77],[-15.57,4.92,5.46],[-15.71,4.92,4.82]],
        [[-15.5,3.82,5.93],[-15.38,3.82,6.51],[-15.41,5.02,6.37],[-15.47,5.02,6.07]]
      ],
      color: '5d7176',
      slot: 'paint'
    },
    {
      t: 'sheet',
      faces: [[[-15.6,3.82,5.56],[-15.51,3.82,6],[-15.54,4.37,5.89],[-15.58,4.37,5.67]]],
      color: '9a5a30',
      slot: 'paint'
    },
    { t: 'boxes', at: [[-15.95,3.4,3.62,0.3,0.6,0.3],[-15.1,3.4,7.73,0.3,0.6,0.3]], color: '23211f', slot: 'paint' },
    {
      t: 'window',
      edge: 0,
      u: 0.86,
      y: 3.6,
      w: 0.8,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      trim: '8d877c',
      color: '4a3a30'
    },
    {
      t: 'window',
      edge: 0,
      u: 0.22,
      y: 5.2,
      w: 0.8,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      trim: '8d877c',
      color: '4a3a30'
    },
    { t: 'finial', at: [3,8], y: 10.8, h: 1.4, kind: 'cross', color: '6a4a30' },
    { t: 'finial', at: [-16.6,0], y: 7.5, h: 1, kind: 'cross', color: '8a3a2a' },
    { t: 'box', at: [-14.3,7.3,9.4], size: [8.4,1.3,0.7], color: 'efede6', deg: 78.4 },
    { t: 'box', at: [-13.9,8.6,11.3], size: [3.8,0.8,0.7], color: 'efede6', deg: 78.4 },
    { t: 'rods', lines: [[[-13,9.4,-8],[-13,15,-8],0.07]], color: 'd8d6d0', slot: 'paint' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
