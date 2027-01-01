// Grane Church: White boarded timber church of 1860 with a grey roof, tall arched windows, gabled porches and a slim two-stage tower with a dark spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grane_church',
  title: 'Grane Church',
  anchor: [13.3966783,65.583118],
  heading: 77,
  description: 'White boarded timber church of 1860 with a grey roof, tall arched windows, gabled porches and a slim two-stage tower with a dark spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'e9e8e2', trim: 'f2f1ec', roof: '55575a', base: '6f6c66', glass: '2f3942', door: '5a4a3a' },
  mat: { wall: 'wood_painted_lap', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-0.3,1,10.5,18,0] },
      h: 5.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 5.6,
        w: 1.7,
        h: 0.66,
        sillAt: 0.2,
        lights: [4,6],
        surround: 'flat',
        trim: 'd8d8d2',
        frame: 'f4f3ee'
      },
      base: { h: 0.6, out: 0.08 },
      quoins: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.45, verge: 'board' }
    },
    {
      of: { rect: [-0.3,-9.3,7.4,3.4,0] },
      h: 4.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.8,
        w: 1.2,
        h: 0.56,
        sillAt: 0.24,
        lights: [2,5],
        surround: 'flat',
        trim: 'd8d8d2',
        frame: 'f4f3ee'
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.4, verge: 'board' },
      y: 0.02
    },
    { of: { rect: [-0.3,10.3,4.2,3,0] }, h: 11.4, face: 'blank', cornice: 'simple', roof: { type: 'none' }, y: 0.03 },
    {
      of: { rect: [-3.3,10.6,2,2.2,0] },
      h: 3,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.3, verge: 'board' },
      y: 0.04
    },
    {
      of: { rect: [2.7,10.6,2,2.2,0] },
      h: 3,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.3, verge: 'board' },
      y: 0.05
    },
    {
      of: { rect: [-0.3,12.4,2.6,1.6,0] },
      h: 2.8,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.45, verge: 'board' },
      y: 0.06
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 0, w: 1.5, h: 2.4, surround: 'flat' },
    { t: 'window', mass: 2, edge: 0, w: 0.8, h: 0.8, y: 6.9, head: 'round', surround: 'flat' },
    { t: 'box', at: [-0.3,8.9,11.83], size: [0.8,0.8,0.05], color: '4a5258' },
    { t: 'box', at: [1.83,8.9,10.3], size: [0.05,0.8,0.8], color: '4a5258' },
    { t: 'box', at: [-2.43,8.9,10.3], size: [0.05,0.8,0.8], color: '4a5258' },
    { t: 'turned', at: [-0.3,10.3], n: 4, deg: 45, layers: [[11.3,3.3],[12.5,2]], slot: 'roof' },
    {
      t: 'tower',
      at: [-0.3,10.3],
      y: 12.2,
      w: 2.7,
      h: 3.6,
      n: 8,
      stages: [1],
      belfry: { n: 1, w: 0.7, h: 0.6 },
      top: 'spire',
      topH: 9,
      topColor: '3f4246',
      finial: 'vane',
      finialH: 1.4
    },
    { t: 'chimneys', at: [[-2.6,-6.6,10.4,0.7,0.7,0]] }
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
