// Connecticut Farms Presbyterian Church: Connecticut Farms Presbyterian Church in Union: a brown-red stone meeting house with tall white-framed windows, a white boarded front gable, a grey roof and a white square tower carrying an open octagonal cupola with a weathervane.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'connecticut_farms_presbyterian_church',
  title: 'Connecticut Farms Presbyterian Church',
  anchor: [-74.2741488,40.69357398],
  heading: 24.77514057,
  description: 'Connecticut Farms Presbyterian Church in Union: a brown-red stone meeting house with tall white-framed windows, a white boarded front gable, a grey roof and a white square tower carrying an open octagonal cupola with a weathervane.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-5.1,6.91],[5.74,6.64],[5.36,-7.14],[-5.49,-6.87]]}], parts: [] };

const design = {
  tone: { wall: '8c5c48', trim: 'eeebe2', roof: '626970', base: '6f5448', glass: '333d46', door: 'e4e0d4', wall2: 'eeebe2' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'wood_painted_lap', wall2: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 1,
      face: { style: 'georgian', bay: 2.3, w: 1.1, h: 0.72, lights: [3,6], surround: 'lintel', trim: 'e9e5da', frame: 'f0ede4' },
      faces: {
        "0": {
          style: 'georgian',
          bay: 2.7,
          w: 0.9,
          h: 0.3,
          lights: [3,6],
          surround: 'lintel',
          trim: 'e9e5da',
          frame: 'f0ede4',
          rows: { "0": 'blank' }
        }
      },
      base: { h: 0.7 },
      cornice: 'classical',
      corniceColor: 'eeebe2',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.35, gableColor: 'eeebe2' }
    },
    {
      of: { rect: [0,4.6,3.6,3.6,0] },
      y: 8,
      h: 6.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'eeebe2',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, x: 2.45, w: 1.3, h: 2.5, surround: 'flat', color: '3a3430' },
    { t: 'door', mass: 0, edge: 0, x: 5.45, w: 1.3, h: 2.5, surround: 'flat', color: '3a3430' },
    { t: 'door', mass: 0, edge: 0, x: 8.45, w: 1.3, h: 2.5, surround: 'flat', color: '3a3430' },
    { t: 'window', mass: 0, edge: 0, x: 2.45, y: 3.9, w: 1, h: 2, head: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 5.45, y: 3.9, w: 1, h: 2, head: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 8.45, y: 3.9, w: 1, h: 2, head: 'flat' },
    { t: 'balustrade', mass: 1, edges: 'all', h: 0.8 },
    {
      t: 'cupola',
      at: [0,4.6],
      y: 14.2,
      r: 1.45,
      n: 8,
      drum: 2.8,
      wins: 8,
      shape: 'bell',
      rise: 1.6,
      finial: 'spire',
      finialH: 1.8,
      color: 'eeebe2',
      dome: '626970'
    },
    { t: 'clock', mass: 1, edge: 0, y: 3.6, r: 0.6 },
    { t: 'chimneys', at: [[3,-6,11.6,0.9,0.9,0]] }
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
