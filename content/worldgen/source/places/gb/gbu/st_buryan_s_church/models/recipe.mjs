// St Buryan's Church: St Buryan's Church in west Cornwall: a granite church with three parallel slate roofs ending in three gables at the east, and a tall square west tower with battlements, corner pinnacles and a taller stair turret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_buryan_s_church',
  title: 'St Buryan\'s Church',
  anchor: [-5.62247206,50.07494966],
  heading: 90,
  description: 'St Buryan\'s Church in west Cornwall: a granite church with three parallel slate roofs ending in three gables at the east, and a tall square west tower with battlements, corner pinnacles and a taller stair turret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '857d70', roof: '50545a', trim: 'a99f8d', base: '736c61', glass: '333a42', door: '4a3728' },
  mat: { wall: 'stone_granite', roof: 'slate' },
  masses: [
    {
      of: { rect: [-1.8,-0.8,5.6,29,0] },
      y: 0,
      h: 5.4,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        frame: 'a99f8d',
        surround: 'hood',
        trim: 'a99f8d'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'a99f8d',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.25, gableColor: '857d70', verge: 'coped' }
    },
    {
      of: { rect: [-7.3,-0.8,5.6,28.8,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        frame: 'a99f8d',
        surround: 'hood',
        trim: 'a99f8d'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'a99f8d',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.25, gableColor: '857d70', verge: 'coped' }
    },
    {
      of: { rect: [3.9,-0.8,6,28.6,0] },
      y: 0.04,
      h: 4.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        frame: 'a99f8d',
        surround: 'hood',
        trim: 'a99f8d'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'a99f8d',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.25, gableColor: '857d70', verge: 'coped' }
    },
    {
      of: { rect: [-1.7,-17.3,5.4,4.2,0] },
      y: 0.07,
      h: 5,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'gothic',
          bay: 4.6,
          w: 2,
          h: 0.62,
          sillAt: 0.2,
          head: 'pointed',
          frame: 'a99f8d',
          surround: 'hood',
          trim: 'a99f8d'
        },
        "3": {
          style: 'gothic',
          bay: 4.6,
          w: 2,
          h: 0.62,
          sillAt: 0.2,
          head: 'pointed',
          frame: 'a99f8d',
          surround: 'hood',
          trim: 'a99f8d'
        }
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '857d70', verge: 'coped' }
    },
    {
      of: { rect: [8.4,6.8,3.6,4.2,0] },
      y: 0.08,
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.5, gap: 0.4, h: 0.4 } }
    }
  ],
  parts: [
    { t: 'window', at: [-1.7,-19.42], deg: 180, y: 1.2, w: 2.8, h: 4, head: 'pointed', frame: 'a99f8d' },
    { t: 'window', at: [-7.3,-15.22], deg: 180, y: 1.2, w: 2.4, h: 3.4, head: 'pointed', frame: 'a99f8d' },
    { t: 'window', at: [3.9,-15.12], deg: 180, y: 1.2, w: 2.4, h: 3.4, head: 'pointed', frame: 'a99f8d' },
    { t: 'finial', at: [-1.7,-19.1], y: 8.2, kind: 'cross', h: 1.1 },
    { t: 'door', at: [10.22,6.8], deg: -90, w: 1.5, h: 2.4, head: 'pointed' },
    {
      t: 'tower',
      at: [-1.2,15.4],
      w: 7.2,
      h: 25,
      stages: [1.2,1,1,0.9],
      belfry: { n: 2, w: 1.1, h: 2.8 },
      clock: false,
      buttress: true,
      top: 'crenel',
      pinnacles: true,
      quoins: false,
      color: '857d70'
    },
    { t: 'prism', of: { circle: [-4.6,11.9,1.25,8,22.5] }, y: 0, h: 28.4, inset: 0.1, color: '857d70', top: 'a99f8d' },
    { t: 'window', at: [-1.2,19.1], y: 4, w: 2.2, h: 3.6, head: 'pointed', frame: 'a99f8d' },
    { t: 'door', at: [-1.2,19.1], w: 1.8, h: 2.8, head: 'pointed' },
    { t: 'box', at: [-5.3999999999999995,28.4,11.1], size: [0.45,0.8,0.45], color: 'a99f8d', near: 1 },
    { t: 'box', at: [-5.3999999999999995,28.4,12.700000000000001], size: [0.45,0.8,0.45], color: 'a99f8d', near: 1 },
    { t: 'box', at: [-3.8,28.4,11.1], size: [0.45,0.8,0.45], color: 'a99f8d', near: 1 },
    { t: 'box', at: [-3.8,28.4,12.700000000000001], size: [0.45,0.8,0.45], color: 'a99f8d', near: 1 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.6, w: 0.6, h: 3.8, d: 0.6 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.6, w: 0.6, h: 3.8, d: 0.6 }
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
