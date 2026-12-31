// Paderborn Cathedral: Paderborn Cathedral: a huge square Romanesque west tower pierced by tiers of round-arched openings under a tall dark pyramid spire, slim round stair turrets beside it, and a long hall church whose side is a row of steep cross gables.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'paderborn_cathedral',
  title: 'Paderborn Cathedral',
  anchor: [8.7556695,51.7189429],
  heading: 87,
  description: 'Paderborn Cathedral: a huge square Romanesque west tower pierced by tiers of round-arched openings under a tall dark pyramid spire, slim round stair turrets beside it, and a long hall church whose side is a row of steep cross gables.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'c4b393', trim: 'd2c3a2', roof: '4d5157', base: '9c8d70', glass: '31363c', door: '4a3424' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-2.8499999999999996,-1.5,29.3,49,0] },
      h: 17,
      floors: [6.6,10.4],
      face: { style: 'gothic', bay: 4.9, w: 2.4, h: 0.82, surround: 'hood', lights: [3,4], rows: { "0": 'blank' } },
      base: { h: 1.2, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-2.8499999999999996,-21.1,30.099999999999998,9.8,0] },
      y: 17,
      h: 0.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.1, color: '4d5157', gableColor: 'c4b393', maxGable: 14, verge: 'coped' }
    },
    {
      of: { rect: [-2.8499999999999996,-11.299999999999999,30.099999999999998,9.8,0] },
      y: 17,
      h: 0.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.1, color: '4d5157', gableColor: 'c4b393', maxGable: 14, verge: 'coped' }
    },
    {
      of: { rect: [-2.8499999999999996,-1.4999999999999982,30.099999999999998,9.8,0] },
      y: 17,
      h: 0.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.1, color: '4d5157', gableColor: 'c4b393', maxGable: 14, verge: 'coped' }
    },
    {
      of: { rect: [-2.8499999999999996,8.300000000000002,30.099999999999998,9.8,0] },
      y: 17,
      h: 0.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.1, color: '4d5157', gableColor: 'c4b393', maxGable: 14, verge: 'coped' }
    },
    {
      of: { rect: [-2.8499999999999996,18.1,30.099999999999998,9.8,0] },
      y: 17,
      h: 0.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.1, color: '4d5157', gableColor: 'c4b393', maxGable: 14, verge: 'coped' }
    },
    {
      of: { rect: [-0.9000000000000004,-33.400000000000006,54.2,15.600000000000001,0] },
      h: 19,
      floors: [9,10],
      face: { style: 'gothic', bay: 5.2, w: 1.9, h: 0.6 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.25, color: '4d5157', gableColor: 'c4b393', maxGable: 24, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-1.5500000000000003,-50.5,15.5,21,0] },
      h: 19,
      floors: [9,10],
      face: { style: 'gothic', bay: 5, w: 1.8, h: 0.6 },
      cornice: 'corbel',
      roof: {
        type: 'gable',
        pitch: 46,
        dir: 90,
        over: 0.25,
        color: '4d5157',
        gableColor: 'c4b393',
        maxGable: 24,
        verge: 'coped'
      },
      y: 0.02
    },
    {
      of: { rect: [-0.75,36.1,14.7,14.200000000000003,0] },
      h: 58,
      floors: [14,8,7.5,7.5,7,7,7],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 1.3,
        h: 0.62,
        surround: 'arch',
        edge: 1,
        rows: { "0": 'blank', "1": { n: 1 }, "2": { n: 3 } }
      },
      faces: { "2": { style: 'arched', bay: 2.6, w: 1.3, h: 0.62, rows: { "0": 'blank', "1": 'blank', "2": 'blank' } } },
      courses: [1,2,3,4,5,6],
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'pyramid', rise: 33, over: 0.4, color: '4d5157', finial: 'cross' },
      y: 0.02
    },
    {
      of: { rect: [-16.5,-45.8,15,11.600000000000001,0] },
      h: 11,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25, color: '4d5157', gableColor: 'c4b393', maxGable: 24, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-16.75,-56.2,15.100000000000001,9.199999999999996,0] },
      h: 11,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25, color: '4d5157', gableColor: 'c4b393', maxGable: 24, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-11.65,27.35,7.300000000000001,8.7,0] },
      h: 11,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25, color: '4d5157', gableColor: 'c4b393', maxGable: 24, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [9.15,27.25,6.7,8.5,0] },
      h: 11,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25, color: '4d5157', gableColor: 'c4b393', maxGable: 24, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [18.25,16.8,12.700000000000001,12.4,0] },
      h: 11,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25, color: '4d5157', gableColor: 'c4b393', maxGable: 24, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [8.15,-50.7,8.3,20.199999999999996,0] },
      h: 7,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, color: '4d5157' },
      y: 0.02
    },
    {
      of: { rect: [15.3,-7.7,7,36.2,0] },
      h: 6,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 20, color: '4d5157' },
      y: 0.02
    },
    {
      of: { rect: [-20.200000000000003,-6.9,5.199999999999999,37.400000000000006,0] },
      h: 6,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 20, color: '4d5157' },
      y: 0.02
    },
    {
      of: { circle: [-10.8,33,3,12,0] },
      h: 36,
      floors: [14,8,7,7],
      face: { style: 'arched', bay: 3, w: 0.7, h: 0.5, surround: 'none' },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 11, color: '4d5157', finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [8.8,32.3,3,12,0] },
      h: 36,
      floors: [14,8,7,7],
      face: { style: 'arched', bay: 3, w: 0.7, h: 0.5, surround: 'none' },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 11, color: '4d5157', finial: 'ball' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'front', near: 1, mass: 8, edge: 0, w: 9, h: 8, shape: 'triangle', thick: 0.4, out: 0.1, color: 'c4b393' },
    { t: 'front', near: 1, mass: 8, edge: 1, w: 9, h: 8, shape: 'triangle', thick: 0.4, out: 0.1, color: 'c4b393' },
    { t: 'front', near: 1, mass: 8, edge: 2, w: 9, h: 8, shape: 'triangle', thick: 0.4, out: 0.1, color: 'c4b393' },
    { t: 'front', near: 1, mass: 8, edge: 3, w: 9, h: 8, shape: 'triangle', thick: 0.4, out: 0.1, color: 'c4b393' },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 9.8, w: 1.1, d: 1, h: 17 },
    { t: 'door', mass: 8, edge: 0, w: 3, h: 5, head: 'round', surround: 'arch' },
    { t: 'window', mass: 6, edge: 1, y: 7, w: 5, h: 9, head: 'pointed' },
    { t: 'window', mass: 6, edge: 3, y: 7, w: 5, h: 9, head: 'pointed' },
    { t: 'window', mass: 7, edge: 2, y: 5, w: 6, h: 11, head: 'pointed' }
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
