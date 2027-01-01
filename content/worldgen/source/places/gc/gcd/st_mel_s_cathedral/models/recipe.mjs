// St Mel's Cathedral: St Mel's Cathedral in Longford: a neoclassical church of pale limestone with a deep portico of tall Ionic columns under a pediment, a long nave with slate roofs over arched windows, and behind the portico a tall tower of square and octagonal stages with a green copper dome and cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mel_s_cathedral',
  title: 'St Mel\'s Cathedral',
  anchor: [-7.7962808,53.7272424],
  heading: 350,
  description: 'St Mel\'s Cathedral in Longford: a neoclassical church of pale limestone with a deep portico of tall Ionic columns under a pediment, a long nave with slate roofs over arched windows, and behind the portico a tall tower of square and octagonal stages with a green copper dome and cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b9b7ae', roof: '50545b', trim: 'ccc9bf', base: '999790', glass: '343c48', door: '5c3c2c' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,0,32.4,56,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.55, sillAt: 0.24, frame: 'ccc9bf', surround: 'arch', trim: 'ccc9bf' },
      faces: { "0": 'blank' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'classical',
      corniceColor: 'ccc9bf',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [0,-3.5,18,61,0] },
      y: 0.02,
      h: 15.4,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 1.6, h: 0.18, sillAt: 0.76, frame: 'ccc9bf' },
      faces: { "0": 'blank' },
      cornice: 'classical',
      corniceColor: 'ccc9bf',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.4, gableColor: 'b9b7ae' }
    },
    {
      of: { rect: [0.2,-19,44.6,14,0] },
      y: 0.04,
      h: 11.4,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.55, sillAt: 0.24, frame: 'ccc9bf', surround: 'arch', trim: 'ccc9bf' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'classical',
      corniceColor: 'ccc9bf',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.4, gableColor: 'b9b7ae' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 28,
      depth: 5.6,
      n: 6,
      h: 11.4,
      r: 0.8,
      order: 'ionic',
      ped: 4.6,
      steps: 6,
      color: 'ccc9bf'
    },
    { t: 'door', at: [-7,28.1], w: 2.4, h: 4.6 },
    { t: 'door', at: [0,28.1], w: 2.4, h: 4.6 },
    { t: 'door', at: [7,28.1], w: 2.4, h: 4.6 },
    {
      t: 'prism',
      of: { rect: [0,23,9.4,9.4,0] },
      y: 0,
      h: 27,
      inset: 0.1,
      color: 'b9b7ae',
      top: 'ccc9bf',
      rows: [{"y":20,"h":3.6,"w":1.6,"bay":6,"color":"343c48","frame":"ccc9bf"}]
    },
    { t: 'box', at: [0,24.6,23], size: [10,0.8,10], color: 'ccc9bf' },
    { t: 'clock', at: [0,27.7], deg: 0, y: 26, r: 1.1, near: 1 },
    { t: 'clock', at: [-4.7,23], deg: 90, y: 26, r: 1.1, near: 1 },
    { t: 'clock', at: [0,18.3], deg: 180, y: 26, r: 1.1, near: 1 },
    { t: 'clock', at: [4.7,23], deg: -90, y: 26, r: 1.1, near: 1 },
    { t: 'box', at: [0,27,23], size: [9.8,0.6,9.8], color: 'ccc9bf' },
    {
      t: 'prism',
      of: { circle: [0,23,4.4,8,22.5] },
      y: 27.6,
      h: 10,
      inset: 0.02,
      color: 'b9b7ae',
      top: 'ccc9bf',
      rows: [{"y":1.6,"h":6,"w":1.6,"bay":3.3,"color":"2e3032","frame":"ccc9bf","hood":"ccc9bf"}]
    },
    { t: 'prism', of: { circle: [0,23,4.9,8,22.5] }, y: 37.6, h: 0.7, inset: 0.02, color: 'b9b7ae', top: 'ccc9bf' },
    {
      t: 'prism',
      of: { circle: [0,23,3.5,8,22.5] },
      y: 38.3,
      h: 5.6,
      inset: 0.02,
      color: 'b9b7ae',
      top: 'ccc9bf',
      rows: [{"y":1,"h":3.4,"w":1.1,"bay":2.6,"color":"2e3032","frame":"ccc9bf"}]
    },
    { t: 'prism', of: { circle: [0,23,3.9,8,22.5] }, y: 43.9, h: 0.6, inset: 0.02, color: 'b9b7ae', top: 'ccc9bf' },
    { t: 'turned', at: [0,23], layers: [[44.5,3.5],[46.4,3.3],[48.2,2.4],[49.4,0.9],[50,0.8]], color: '7a9a8c', n: 8 },
    { t: 'turned', at: [0,23], layers: [[50,0.7],[52,0.7],[53.4,0.08]], color: '7a9a8c', n: 8 },
    { t: 'finial', at: [0,23], y: 53.2, kind: 'cross', h: 2 },
    {
      t: 'turned',
      at: [-3.8,19.2],
      layers: [[27,0.45],[29.6,0.45],[29.9,0.5625],[32.4,0.04]],
      color: 'ccc9bf',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.8,26.8],
      layers: [[27,0.45],[29.6,0.45],[29.9,0.5625],[32.4,0.04]],
      color: 'ccc9bf',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [3.8,19.2],
      layers: [[27,0.45],[29.6,0.45],[29.9,0.5625],[32.4,0.04]],
      color: 'ccc9bf',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [3.8,26.8],
      layers: [[27,0.45],[29.6,0.45],[29.9,0.5625],[32.4,0.04]],
      color: 'ccc9bf',
      n: 4,
      near: 1
    }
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
