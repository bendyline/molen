// Prince of Wales Theatre: The Prince of Wales Theatre off Piccadilly Circus: a cream 1930s theatre whose corner is a tall round tower with slit windows, a drum of glazing and a ringed lantern at the top, above a curved canopy with the name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'prince_of_wales_theatre',
  title: 'Prince of Wales Theatre',
  anchor: [-0.1317583,51.5101303],
  heading: 147.995,
  description: 'The Prince of Wales Theatre off Piccadilly Circus: a cream 1930s theatre whose corner is a tall round tower with slit windows, a drum of glazing and a ringed lantern at the top, above a curved canopy with the name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[17.02,20.43],[17.12,-23.57],[9.8,-23.76],[9.74,-22.26],[8.93,-21.67],[-11.48,-21.28],[-11.36,-20.77],[-15.13,-20.7],[-15.24,-21.22],[-16.16,-21.14],[-16.21,-20.73],[-16.97,-20.55],[-17.49,-16.92],[-9.13,-16.96],[-10.97,-2.11],[-10.12,-1.36],[-10.33,0.04],[-8.31,0.65],[-6.23,6.1],[7.86,10.54],[7.91,15.38],[10.25,16.19],[10.11,18.51],[9.13,20.09],[9.1,21.17],[10.41,23.3],[13.62,23.77],[15.15,23.42],[16.42,22.45]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'd5cfc0', trim: 'e4dfd2', roof: '6e6a64', base: '54504a', glass: '2b343c', door: '3a2a24' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 16.5,
      floors: [4.6,4,4,3.9],
      face: { style: 'modern', bay: 3.8, w: 1.2, h: 0.66, rows: { "0": { style: 'shop', bay: 4.4, w: 3 } } },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [11.6,16.4],
      color: 'd5cfc0',
      layers: [[0,4],[23.6,4],[23.6,4.45],[24.2,4.45],[24.2,3.3],[29,3.3],[29,3.8],[29.5,3.8]]
    },
    { t: 'box', at: [12.961240170436161,18,20.139976630727915], size: [0.7,4.6,0.16], slot: 'glass', deg: -20 },
    { t: 'box', at: [14.860225136270188,18,18.68283421667716], size: [0.7,4.6,0.16], slot: 'glass', deg: -55 },
    { t: 'box', at: [15.58,18,16.4], size: [0.7,4.6,0.16], slot: 'glass', deg: -90 },
    { t: 'box', at: [11.6,24.7,19.7], size: [0.9,3.8,0.14], slot: 'glass', deg: 0, bars: false },
    { t: 'box', at: [13.25,24.7,19.257883832488645], size: [0.9,3.8,0.14], slot: 'glass', deg: -30, bars: false },
    {
      t: 'box',
      at: [14.457883832488648,24.7,18.049999999999997],
      size: [0.9,3.8,0.14],
      slot: 'glass',
      deg: -60,
      bars: false
    },
    { t: 'box', at: [14.899999999999999,24.7,16.4], size: [0.9,3.8,0.14], slot: 'glass', deg: -90, bars: false },
    { t: 'box', at: [14.457883832488648,24.7,14.75], size: [0.9,3.8,0.14], slot: 'glass', deg: -120, bars: false },
    { t: 'box', at: [13.25,24.7,13.54211616751135], size: [0.9,3.8,0.14], slot: 'glass', deg: -150, bars: false },
    { t: 'box', at: [11.6,24.7,13.099999999999998], size: [0.9,3.8,0.14], slot: 'glass', deg: -180, bars: false },
    { t: 'box', at: [9.95,24.7,13.542116167511352], size: [0.9,3.8,0.14], slot: 'glass', deg: -210, bars: false },
    {
      t: 'box',
      at: [8.742116167511353,24.7,14.749999999999996],
      size: [0.9,3.8,0.14],
      slot: 'glass',
      deg: -240,
      bars: false
    },
    { t: 'box', at: [8.3,24.7,16.4], size: [0.9,3.8,0.14], slot: 'glass', deg: -270, bars: false },
    {
      t: 'box',
      at: [8.742116167511352,24.7,18.049999999999997],
      size: [0.9,3.8,0.14],
      slot: 'glass',
      deg: -300,
      bars: false
    },
    {
      t: 'box',
      at: [9.949999999999998,24.7,19.257883832488645],
      size: [0.9,3.8,0.14],
      slot: 'glass',
      deg: -330,
      bars: false
    },
    {
      t: 'turned',
      at: [11.6,16.4],
      color: '4a4a50',
      layers: [[29.5,3.4],[31.6,3.4],[31.6,3.9],[32,3.9],[32.6,1.4],[33.2,0.1]]
    },
    { t: 'turned', at: [11.6,16.4], color: 'e4dfd2', layers: [[9.4,4.25],[15.4,4.25]] },
    {
      t: 'sign',
      at: [14.62,19.419999999999998],
      deg: -45,
      y: 11.2,
      h: 1.1,
      text: 'BOOK OF\nMORMON',
      color: '2a2a2a',
      w: 3.6,
      board: 'f0ede4'
    },
    { t: 'turned', at: [11.6,16.4], color: '2c2a30', layers: [[3.7,5.6],[5,5.6]] },
    {
      t: 'sign',
      at: [15.62,20.419999999999998],
      deg: -45,
      y: 3.95,
      h: 0.55,
      text: 'PRINCE OF WALES',
      color: 'f6e6b0',
      w: 4.6,
      board: '2c2a30'
    },
    { t: 'canopy', mass: 0, edge: 0, x: 19, w: 30, depth: 1.5, y: 3.8, thick: 0.9, color: '2c2a30' },
    { t: 'sign', at: [18.7,2], deg: -90, y: 4, h: 0.55, text: 'PRINCE OF WALES THEATRE', color: 'f6e6b0' },
    { t: 'sign', at: [17.7,7], deg: 90, y: 6.2, h: 0.9, text: 'P\nR\nI\nN\nC\nE', color: 'f4f0e2' },
    { t: 'sign', at: [18.099999999999998,7], deg: -90, y: 6.2, h: 0.9, text: 'P\nR\nI\nN\nC\nE', color: 'f4f0e2' },
    { t: 'box', at: [17.9,5.8,7], size: [0.3,8.2,1.3], color: '30405c' },
    { t: 'door', mass: 0, edge: 0, x: 39, w: 4, h: 3.4, lights: [4,1] }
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
