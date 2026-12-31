// Saint Joseph's Oratory: Saint Joseph's Oratory on Mount Royal: a huge green copper dome with a lantern and cross on a windowed drum, a pale stone front with four tall columns, a great arched window and a pediment between two red capped turrets, and the arcaded crypt church with long stairs below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'saint_joseph_s_oratory',
  title: 'Saint Joseph\'s Oratory',
  anchor: [-73.61688635,45.49204728],
  heading: 124.9920202,
  description: 'Saint Joseph\'s Oratory on Mount Royal: a huge green copper dome with a lantern and cross on a windowed drum, a pale stone front with four tall columns, a great arched window and a pediment between two red capped turrets, and the arcaded crypt church with long stairs below.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38.4,
    z: -79.6,
    step: 8,
    nx: 11,
    h: [17.8,17.4,17,16.4,15.5,14.5,13.4,12.1,11,9.9,8.8,17.5,17.1,16.5,15.7,14.7,13.6,12.4,11.2,10.1,9.1,8.1,17.3,16.6,15.7,14.9,13.8,12.6,11.4,10.1,9,8.1,7.2,16.7,15.9,14.9,13.8,12.7,11.4,10.1,8.9,7.8,6.9,6.1,16,15,13.8,12.7,11.3,10,8.7,7.4,6.4,5.5,4.9,14.8,13.7,12.5,11.1,9.7,8.4,7,5.8,4.9,4.3,3.7,13.5,12.2,10.8,9.4,7.9,6.6,5.3,4.3,3.6,3.1,2.6,12.1,10.7,9.2,7.6,6.2,4.8,3.7,2.8,2.2,1.9,1.5,10.7,9.2,7.5,5.9,4.4,3.1,2,1.4,1,0.7,0.3,9,7.4,5.7,4.1,2.6,1.4,0.5,-0.1,-0.3,-0.6,-1,7,5.4,3.6,2,0.7,-0.3,-1.1,-1.5,-1.7,-1.9,-2.2,4.8,3.1,1.5,0.1,-1.1,-2,-2.5,-2.8,-3,-3.3,-3.5,2.4,0.9,-0.5,-1.8,-2.8,-3.4,-3.8,-4.1,-4.4,-4.6,-4.9,0.1,-1.2,-2.5,-3.5,-4.3,-4.9,-5.2,-5.5,-5.8,-6.2,-6.4,-2.2,-3.4,-4.3,-5.2,-5.9,-6.4,-6.8,-7.1,-7.4,-7.8,-8.1,-4.5,-5.5,-6.3,-6.9,-7.6,-8,-8.6,-9,-9.3,-9.6,-10,-6.8,-7.7,-8.4,-8.9,-9.4,-10,-10.5,-10.9,-11.2,-11.5,-11.8,-9.3,-10.1,-10.7,-11.1,-11.5,-12,-12.4,-12.8,-13.2,-13.4,-13.7,-12.4,-12.8,-13.3,-13.6,-13.9,-14.1,-14.4,-14.7,-15,-15.4,-15.7,-15.7,-15.8,-16,-16.2,-16.3,-16.4,-16.5,-16.7,-16.9,-17.2,-17.6,-19.1,-19.1,-18.8,-18.9,-18.9,-18.8,-18.6,-18.7,-18.8,-19.1,-19.4,-22.6,-22,-21.7,-21.4,-21.2,-21.1,-20.8,-20.5,-20.6,-20.8,-21.1,-25.8,-25,-24.3,-23.7,-23.4,-23.1,-22.7,-22.4,-22.3,-22.4,-22.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'c3bba8', roof: '6f9a80', roof2: '8d877a', trim: 'd5cebd', base: '9d9789', glass: '343c48', door: '5a3a30' },
  mat: { wall: 'stone_limestone', roof: 'metal_copper' },
  masses: [
    {
      of: { rect: [-1,68.5,46,23,0] },
      h: 14,
      floors: 1,
      face: { style: 'arched', bay: 6.4, w: 2.6, h: 0.6, sillAt: 0.14, frame: 'd5cebd' },
      faces: { "0": 'blank' },
      base: { h: 1.4, out: 0.25 },
      cornice: 'classical',
      corniceColor: 'd5cebd',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { circle: [-24,68.5,10.5,12,15] },
      y: 0.02,
      h: 11.6,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.55, sillAt: 0.22, frame: 'd5cebd' },
      base: { h: 1.4, out: 0.25 },
      cornice: 'simple',
      corniceColor: 'd5cebd',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [22,68.5,10.5,12,15] },
      y: 0.03,
      h: 11.6,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.55, sillAt: 0.22, frame: 'd5cebd' },
      base: { h: 1.4, out: 0.25 },
      cornice: 'simple',
      corniceColor: 'd5cebd',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-1,-32,40,86,0] },
      y: 0.05,
      h: 38,
      floors: [1.2,1,1],
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.55, sillAt: 0.22, frame: 'd5cebd' },
      base: { h: 3, out: 0.3 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd5cebd',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.4, gableColor: 'c3bba8', color: '93a090' }
    },
    {
      of: { rect: [-1,-35,62,30,0] },
      y: 0.06,
      h: 33,
      floors: [1.2,1,1],
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.55, sillAt: 0.22, frame: 'd5cebd' },
      base: { h: 3, out: 0.3 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd5cebd',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.4, gableColor: 'c3bba8', color: '93a090' }
    },
    {
      of: { rect: [-1,-66,46,18,0] },
      y: 0.07,
      h: 26,
      floors: 3,
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.55, sillAt: 0.22, frame: 'd5cebd' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.4, color: '93a090' }
    },
    {
      of: { rect: [-1,13.5,30,6,0] },
      y: 0.08,
      h: 40,
      floors: [1,1.6,1],
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.55, sillAt: 0.22, frame: 'd5cebd' },
      faces: { "0": 'blank' },
      cornice: 'classical',
      corniceColor: 'd5cebd',
      roof: { type: 'gable', pitch: 25, dir: 90, over: 0.6, gableColor: 'c3bba8', color: '93a090' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { circle: [-18.5,14.5,3.2,8,22.5] },
      y: 0,
      h: 47,
      inset: 0.02,
      color: 'c3bba8',
      top: 'd5cebd',
      rows: [{"y":40,"h":4,"w":1.2,"bay":2.45,"color":"3a3f48","frame":"d5cebd"}]
    },
    { t: 'turned', at: [-18.5,14.5], layers: [[47,3.8],[48,3.6],[54,0.6],[56,0.08]], color: '8c5a48', n: 8 },
    {
      t: 'prism',
      of: { circle: [16.5,14.5,3.2,8,22.5] },
      y: 0,
      h: 47,
      inset: 0.02,
      color: 'c3bba8',
      top: 'd5cebd',
      rows: [{"y":40,"h":4,"w":1.2,"bay":2.45,"color":"3a3f48","frame":"d5cebd"}]
    },
    { t: 'turned', at: [16.5,14.5], layers: [[47,3.8],[48,3.6],[54,0.6],[56,0.08]], color: '8c5a48', n: 8 },
    { t: 'box', at: [-1,0,18.5], size: [24,13,4.6], color: 'c3bba8' },
    { t: 'column', at: [-8.6,19.4], y: 13, h: 15, r: 1.05, order: 'corinthian', color: 'd5cebd' },
    { t: 'column', at: [-3.6,19.4], y: 13, h: 15, r: 1.05, order: 'corinthian', color: 'd5cebd' },
    { t: 'column', at: [1.6,19.4], y: 13, h: 15, r: 1.05, order: 'corinthian', color: 'd5cebd' },
    { t: 'column', at: [6.6,19.4], y: 13, h: 15, r: 1.05, order: 'corinthian', color: 'd5cebd' },
    { t: 'box', at: [-12,13,18.5], size: [3,15,4.4], color: 'c3bba8' },
    { t: 'box', at: [10,13,18.5], size: [3,15,4.4], color: 'c3bba8' },
    { t: 'box', at: [-1,28,18.6], size: [26,2,5], color: 'd5cebd' },
    { t: 'window', at: [-1,16.56], deg: 0, y: 15, w: 12, h: 11, head: 'flat', frame: 'd5cebd' },
    { t: 'window', mass: 6, edge: 0, y: 31, w: 13, h: 7.6, head: 'round', frame: 'd5cebd' },
    { t: 'door', mass: 0, edge: 0, w: 4, h: 7, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 0, x: 8, w: 3.2, h: 6, head: 'round', surround: 'arch', near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 15, w: 3.2, h: 6, head: 'round', surround: 'arch', near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 31, w: 3.2, h: 6, head: 'round', surround: 'arch', near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 38, w: 3.2, h: 6, head: 'round', surround: 'arch', near: 1 },
    { t: 'steps', at: [-1,86], w: 12, n: 7, h: 4, out: 4 },
    { t: 'box', at: [-1,4,81], size: [12,0.4,2.4], color: 'd5cebd', near: 1 },
    { t: 'box', at: [-8,0,85], size: [1.6,4.6,12], color: 'c3bba8' },
    { t: 'box', at: [6,0,85], size: [1.6,4.6,12], color: 'c3bba8' },
    {
      t: 'prism',
      of: { rect: [-1,36.5,13,41,0] },
      y: 0,
      h: 9,
      inset: 0.02,
      color: 'c3bba8',
      top: '9d9789',
      rows: [{"y":3,"h":3,"w":1.6,"bay":5,"color":"343c48","frame":"d5cebd"}]
    },
    {
      t: 'prism',
      of: { circle: [-1,-35,23,8,22.5] },
      y: 30,
      h: 16,
      inset: 0.02,
      color: 'c3bba8',
      top: 'd5cebd',
      rows: [{"y":9,"h":3.4,"w":1.8,"bay":6,"color":"343c48","frame":"d5cebd"}]
    },
    {
      t: 'dome',
      at: [-1,-35],
      y: 46,
      r: 19,
      n: 16,
      drum: 14,
      rise: 26,
      shape: 'pointed',
      wins: 16,
      ribs: 16,
      ribColor: '55785f',
      dome: '6f9a80',
      color: 'd5cebd',
      lantern: 8,
      finial: 'cross',
      roofSlot: 'trim'
    }
  ],
  bury: 1.7
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
