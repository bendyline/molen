// Bradford Industrial Museum: Bradford Industrial Museum in Moorside Mills at Eccleshill: a long five-storey worsted mill of dark gritstone with rows of small windows, a square clock tower with a domed cap, lower gabled sheds in front and a tall mill chimney at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bradford_industrial_museum',
  title: 'Bradford Industrial Museum',
  anchor: [-1.72084404,53.81122633],
  heading: -36.027,
  description: 'Bradford Industrial Museum in Moorside Mills at Eccleshill: a long five-storey worsted mill of dark gritstone with rows of small windows, a square clock tower with a domed cap, lower gabled sheds in front and a tall mill chimney at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: '807058', roof: '51565c', base: '645a4a', trim: 'a8987a', glass: '333e46', door: '2c5a46' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-43.3,6],[-43.3,-11.5],[-15.2,-12],[-12.5,-15.2],[31.3,-15.6],[31.4,-13.8],[45.5,-14],[45.8,6]] },
      h: 17.5,
      floors: 5,
      face: {
        style: 'mill',
        bay: 3,
        w: 1.3,
        h: 0.56,
        sillAt: 0.24,
        surround: 'lintel',
        trim: 'a8987a',
        frame: 'd4d0c4',
        lights: [2,3]
      },
      base: { h: 0.7, out: 0.08 },
      cornice: 'simple',
      corniceColor: 'a8987a',
      roof: { type: 'hip', pitch: 17, over: 0.2 }
    },
    {
      of: { rect: [-36.2,9.3,18.4,6.6,0] },
      h: 5,
      floors: 1,
      face: { style: 'mill', bay: 3.6, w: 1.3, h: 0.5, head: 'segment', surround: 'lintel', trim: 'a8987a', frame: 'd4d0c4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 0.3, dir: 90, gableColor: '807058' }
    },
    {
      of: { rect: [-17.6,9.1,18.8,6.199999999999999,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'mill', bay: 3.6, w: 1.3, h: 0.5, head: 'segment', surround: 'lintel', trim: 'a8987a', frame: 'd4d0c4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, dir: 90, gableColor: '807058' },
      y: 0.02
    },
    {
      of: { rect: [1.4000000000000004,13,19.2,14,0] },
      h: 6,
      floors: 1,
      face: { style: 'mill', bay: 3.6, w: 1.3, h: 0.5, head: 'segment', surround: 'lintel', trim: 'a8987a', frame: 'd4d0c4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, dir: 90, gableColor: '807058', maxGable: 20 }
    },
    {
      of: { rect: [19.75,12.9,17.5,13.8,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'mill', bay: 3.6, w: 1.3, h: 0.5, head: 'segment', surround: 'lintel', trim: 'a8987a', frame: 'd4d0c4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, over: 0.3, dir: 0, gableColor: '807058' },
      y: 0.03
    },
    {
      of: { rect: [37.3,12.7,17.6,13.399999999999999,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'mill', bay: 3.6, w: 1.3, h: 0.5, head: 'segment', surround: 'lintel', trim: 'a8987a', frame: 'd4d0c4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 0.3, dir: 90, gableColor: '807058', maxGable: 20 },
      y: 0.01
    },
    {
      of: { rect: [16,6,6.200000000000001,6.199999999999999,0] },
      h: 25,
      floors: 6,
      face: {
        style: 'mill',
        bay: 2.6,
        w: 0.9,
        h: 0.56,
        sillAt: 0.24,
        surround: 'lintel',
        trim: 'a8987a',
        frame: 'd4d0c4',
        lights: [2,3],
        edge: 0.8,
        head: 'round'
      },
      courses: [5],
      cornice: 'classical',
      corniceColor: 'a8987a',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.04
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [16,6],
      y: 25,
      w: 4.6,
      d: 4.6,
      h: 3.6,
      belfry: false,
      clock: { r: 1.45 },
      top: 'dome',
      topH: 2.6,
      topColor: '5a5e62'
    },
    { t: 'finial', at: [16,6], y: 31.2, kind: 'vane', h: 2.2 },
    { t: 'window', mass: 3, edge: 0, y: 1.4, w: 3.4, h: 4.4, head: 'round', lights: [4,5], frame: 'd4d0c4' },
    { t: 'door', mass: 3, edge: 0, x: 3.4, w: 2.4, h: 3, color: '2c5a46' },
    { t: 'door', mass: 4, edge: 0, x: 5, w: 3, h: 3.2, color: '2c5a46' },
    { t: 'box', at: [-53,0,-4], size: [4.4,5,4.4], color: '726450' },
    {
      t: 'turned',
      at: [-53,-4],
      color: '78664e',
      layers: [[5,2.1],[38,1.25],[38.4,1.6],[39.4,1.6],[39.8,1.3],[40.6,1.3]]
    },
    { t: 'turned', at: [-53,-4], color: '2a2422', layers: [[40.6,1.15],[40.75,1.15]] }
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
