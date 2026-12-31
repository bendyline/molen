// Nevada City Firehouse No. 2: Nevada City’s 1861 firehouse on Broad Street: a narrow two-storey brick house with a white clapboard gable, a white open bell tower with a red cap, and a two-storey porch with a lacy balcony over the wide white doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nevada_city_firehouse_no_2',
  title: 'Nevada City Firehouse No. 2',
  anchor: [-121.02034951,39.26312908],
  heading: 18,
  description: 'Nevada City’s 1861 firehouse on Broad Street: a narrow two-storey brick house with a white clapboard gable, a white open bell tower with a red cap, and a two-storey porch with a lacy balcony over the wide white doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '93503f', trim: 'ece9df', roof: '9aa0a2', base: '6e6258', glass: '2f373d', door: 'ece9df' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,0,7.2,13,0] },
      h: 8.4,
      floors: [4.3,4.1],
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.1,
        h: 0.62,
        lights: [2,3],
        surround: 'arch',
        trim: 'ece9df',
        frame: 'ece9df',
        n: 3,
        rows: { "0": 'blank' }
      },
      faces: {
        "0": 'blank',
        "1": {
          style: 'arched',
          bay: 4,
          w: 1.1,
          h: 0.62,
          lights: [2,3],
          surround: 'arch',
          trim: 'ece9df',
          frame: 'ece9df',
          rows: { "0": {  } }
        },
        "3": { style: 'arched', bay: 4, w: 1.1, h: 0.62, lights: [2,3], surround: 'arch', trim: 'ece9df', frame: 'ece9df' }
      },
      base: { h: 0.4, out: 0.08 },
      cornice: 'simple',
      corniceColor: 'ece9df',
      roof: { type: 'gable', pitch: 30, over: 0.45, dir: 90, gableColor: 'ece9df' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 3.3, h: 3.5, color: 'ece9df' },
    { t: 'window', mass: 0, edge: 0, u: 0.5, y: 4.55, w: 1.3, h: 3, head: 'round' },
    { t: 'window', mass: 0, edge: 0, u: 0.2, y: 5.3, w: 0.8, h: 2, head: 'round' },
    { t: 'window', mass: 0, edge: 0, u: 0.8, y: 5.3, w: 0.8, h: 2, head: 'round' },
    { t: 'window', at: [0,6.55], y: 8.9, w: 0.8, h: 0.9 },
    { t: 'box', at: [0,4.15,7.55], size: [7.6,0.28,2.1], color: 'ece9df' },
    { t: 'balustrade', mass: 0, edge: 0, y: 4.4, h: 0.1, color: 'ece9df' },
    {
      t: 'rods',
      color: 'ece9df',
      lines: [
        [[-3.6,0,8.5],[-3.6,8.4,8.5],0.11],
        [[-3.6,4.4,8.5],[-3.6,4.4,6.6],0.05],
        [[-3.6,5.4,8.5],[-3.6,5.4,6.6],0.05],
        [[3.6,0,8.5],[3.6,8.4,8.5],0.11],
        [[3.6,4.4,8.5],[3.6,4.4,6.6],0.05],
        [[3.6,5.4,8.5],[3.6,5.4,6.6],0.05],
        [[-3.6,4.4,8.5],[3.6,4.4,8.5],0.05],
        [[-3.6,5.4,8.5],[3.6,5.4,8.5],0.06]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'ece9df',
      lines: [
        [[-3.3,4.4,8.5],[-3.3,5.4,8.5],0.035],
        [[-3,4.4,8.5],[-3,5.4,8.5],0.035],
        [[-2.6999999999999997,4.4,8.5],[-2.6999999999999997,5.4,8.5],0.035],
        [[-2.4,4.4,8.5],[-2.4,5.4,8.5],0.035],
        [[-2.0999999999999996,4.4,8.5],[-2.0999999999999996,5.4,8.5],0.035],
        [[-1.7999999999999998,4.4,8.5],[-1.7999999999999998,5.4,8.5],0.035],
        [[-1.5,4.4,8.5],[-1.5,5.4,8.5],0.035],
        [[-1.1999999999999997,4.4,8.5],[-1.1999999999999997,5.4,8.5],0.035],
        [[-0.8999999999999999,4.4,8.5],[-0.8999999999999999,5.4,8.5],0.035],
        [[-0.6000000000000001,4.4,8.5],[-0.6000000000000001,5.4,8.5],0.035],
        [[-0.2999999999999998,4.4,8.5],[-0.2999999999999998,5.4,8.5],0.035],
        [[0,4.4,8.5],[0,5.4,8.5],0.035],
        [[0.2999999999999998,4.4,8.5],[0.2999999999999998,5.4,8.5],0.035],
        [[0.6000000000000001,4.4,8.5],[0.6000000000000001,5.4,8.5],0.035],
        [[0.9000000000000004,4.4,8.5],[0.9000000000000004,5.4,8.5],0.035],
        [[1.2000000000000002,4.4,8.5],[1.2000000000000002,5.4,8.5],0.035],
        [[1.5,4.4,8.5],[1.5,5.4,8.5],0.035],
        [[1.7999999999999998,4.4,8.5],[1.7999999999999998,5.4,8.5],0.035],
        [[2.0999999999999996,4.4,8.5],[2.0999999999999996,5.4,8.5],0.035],
        [[2.4000000000000004,4.4,8.5],[2.4000000000000004,5.4,8.5],0.035],
        [[2.7,4.4,8.5],[2.7,5.4,8.5],0.035],
        [[3,4.4,8.5],[3,5.4,8.5],0.035],
        [[3.3,4.4,8.5],[3.3,5.4,8.5],0.035]
      ]
    },
    { t: 'box', at: [0,8.4,7.55], size: [8.1,0.22,2.4], color: 'ece9df' },
    { t: 'box', at: [0,8.62,7.55], size: [8,0.12,2.3], color: '8c9294' },
    { t: 'box', at: [0,9.6,4.4], size: [2.3,2.2,2.3], color: 'ece9df' },
    {
      t: 'rods',
      color: 'ece9df',
      lines: [
        [[-0.85,11.8,3.55],[-0.85,13.7,3.55],0.13],
        [[0.85,11.8,3.55],[0.85,13.7,3.55],0.13],
        [[-0.85,11.8,5.25],[-0.85,13.7,5.25],0.13],
        [[0.85,11.8,5.25],[0.85,13.7,5.25],0.13]
      ]
    },
    { t: 'turned', at: [0,4.4], layers: [[12.2,0.15],[12.4,0.42],[12.9,0.3],[13.2,0.08]], color: '6d6a60' },
    { t: 'box', at: [0,13.7,4.4], size: [2.3,0.25,2.3], color: 'ece9df' },
    { t: 'turned', at: [0,4.4], layers: [[13.95,1.55],[14.9,0.1]], color: '7d3a30' }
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
