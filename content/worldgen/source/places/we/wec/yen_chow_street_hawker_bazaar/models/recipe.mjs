// Yen Chow Street Hawker Bazaar: Low street market of packed stalls under corrugated metal roofs and coloured tarpaulins. The market was cleared in 2024.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yen_chow_street_hawker_bazaar',
  title: 'Yen Chow Street Hawker Bazaar',
  anchor: [114.15862817,22.32973626],
  heading: 40.365,
  description: 'Low street market of packed stalls under corrugated metal roofs and coloured tarpaulins. The market was cleared in 2024.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: '8a8c86', trim: 'd8d4c8', base: '77756e', roof: 'aeb4b6', glass: '333b42', door: '4a5a50' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-19.924999999999997,-9.1],[-24.875,-9.1],[-24.875,-4.1],[-19.924999999999997,-4.1]] },
      h: 2.5,
      face: 'blank',
      color: '5f7a62',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 270, over: 0.35, color: 'aeb4b6' }
    },
    {
      of: { ring: [[-15.825,-8.95],[-19.675,-8.95],[-19.675,-4.25],[-15.825,-4.25]] },
      h: 2.72,
      face: 'blank',
      color: '7a6a58',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 270, over: 0.35, color: '4a78a8' }
    },
    {
      of: {
        ring: [[-9.825000000000001,-8.8],[-15.575000000000001,-8.8],[-15.575000000000001,-4.3999999999999995],[-9.825000000000001,-4.3999999999999995]]
      },
      h: 2.94,
      face: 'blank',
      color: '6a3a50',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 270, over: 0.35, color: 'a0a4a2' }
    },
    {
      of: { ring: [[-6.225000000000001,-9.1],[-9.575000000000001,-9.1],[-9.575000000000001,-4.1],[-6.225000000000001,-4.1]] },
      h: 3.16,
      face: 'blank',
      color: '3f6c9c',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 270, over: 0.35, color: 'aeb4b6' }
    },
    {
      of: {
        ring: [[-0.7250000000000014,-8.95],[-5.975000000000001,-8.95],[-5.975000000000001,-4.25],[-0.7250000000000014,-4.25]]
      },
      h: 2.5,
      face: 'blank',
      color: '4c7a6a',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 270, over: 0.35, color: '5c7a66' }
    },
    {
      of: {
        ring: [[3.674999999999999,-8.8],[-0.4750000000000014,-8.8],[-0.4750000000000014,-4.3999999999999995],[3.674999999999999,-4.3999999999999995]]
      },
      h: 2.72,
      face: 'blank',
      color: '8a8c90',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 270, over: 0.35, color: '8e9496' }
    },
    {
      of: { ring: [[9.874999999999998,-9.1],[3.9249999999999985,-9.1],[3.9249999999999985,-4.1],[9.874999999999998,-4.1]] },
      h: 2.94,
      face: 'blank',
      color: '9a9a92',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 270, over: 0.35, color: 'b8bcbc' }
    },
    {
      of: { ring: [[13.675,-8.95],[10.125,-8.95],[10.125,-4.25],[13.675,-4.25]] },
      h: 3.16,
      face: 'blank',
      color: 'b8b4a8',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 270, over: 0.35, color: 'aeb4b6' }
    },
    {
      of: {
        ring: [[18.275000000000002,-8.8],[13.925,-8.8],[13.925,-4.3999999999999995],[18.275000000000002,-4.3999999999999995]]
      },
      h: 2.5,
      face: 'blank',
      color: '5f7a62',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 270, over: 0.35, color: '4a78a8' }
    },
    {
      of: { ring: [[23.475,-9.1],[18.525,-9.1],[18.525,-4.1],[23.475,-4.1]] },
      h: 2.72,
      face: 'blank',
      color: '7a6a58',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 270, over: 0.35, color: 'a0a4a2' }
    },
    {
      of: {
        ring: [[-19.125,-1.9999999999999998],[-24.875,-1.9999999999999998],[-24.875,1.9999999999999998],[-19.125,1.9999999999999998]]
      },
      h: 2.94,
      face: 'blank',
      color: '9a9a92',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'aeb4b6' }
    },
    {
      of: { ring: [[-15.524999999999999,-2.3],[-18.875,-2.3],[-18.875,2.3],[-15.524999999999999,2.3]] },
      h: 3.16,
      face: 'blank',
      color: 'b8b4a8',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: '5c7a66' }
    },
    {
      of: { ring: [[-10.025,-2.15],[-15.275,-2.15],[-15.275,2.15],[-10.025,2.15]] },
      h: 2.5,
      face: 'blank',
      color: '5f7a62',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: '8e9496' }
    },
    {
      of: {
        ring: [[-5.625,-1.9999999999999998],[-9.775,-1.9999999999999998],[-9.775,1.9999999999999998],[-5.625,1.9999999999999998]]
      },
      h: 2.72,
      face: 'blank',
      color: '7a6a58',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'b8bcbc' }
    },
    {
      of: { ring: [[0.5750000000000002,-2.3],[-5.375,-2.3],[-5.375,2.3],[0.5750000000000002,2.3]] },
      h: 2.94,
      face: 'blank',
      color: '6a3a50',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'aeb4b6' }
    },
    {
      of: { ring: [[4.375,-2.15],[0.8250000000000002,-2.15],[0.8250000000000002,2.15],[4.375,2.15]] },
      h: 3.16,
      face: 'blank',
      color: '3f6c9c',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: '4a78a8' }
    },
    {
      of: {
        ring: [[8.975,-1.9999999999999998],[4.625,-1.9999999999999998],[4.625,1.9999999999999998],[8.975,1.9999999999999998]]
      },
      h: 2.5,
      face: 'blank',
      color: '4c7a6a',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'a0a4a2' }
    },
    {
      of: { ring: [[14.174999999999999,-2.3],[9.225,-2.3],[9.225,2.3],[14.174999999999999,2.3]] },
      h: 2.72,
      face: 'blank',
      color: '8a8c90',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'aeb4b6' }
    },
    {
      of: { ring: [[18.275000000000002,-2.15],[14.425,-2.15],[14.425,2.15],[18.275000000000002,2.15]] },
      h: 2.94,
      face: 'blank',
      color: '9a9a92',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: '5c7a66' }
    },
    {
      of: {
        ring: [[24.275,-1.9999999999999998],[18.525,-1.9999999999999998],[18.525,1.9999999999999998],[24.275,1.9999999999999998]]
      },
      h: 3.16,
      face: 'blank',
      color: 'b8b4a8',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: '8e9496' }
    },
    {
      of: { ring: [[-19.625,4.15],[-24.875,4.15],[-24.875,8.85],[-19.625,8.85]] },
      h: 2.5,
      face: 'blank',
      color: '4c7a6a',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'b8bcbc' }
    },
    {
      of: { ring: [[-15.225000000000001,4.3],[-19.375,4.3],[-19.375,8.7],[-15.225000000000001,8.7]] },
      h: 2.72,
      face: 'blank',
      color: '8a8c90',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'aeb4b6' }
    },
    {
      of: { ring: [[-9.025,4],[-14.975,4],[-14.975,9],[-9.025,9]] },
      h: 2.94,
      face: 'blank',
      color: '9a9a92',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: '4a78a8' }
    },
    {
      of: { ring: [[-5.224999999999998,4.15],[-8.774999999999999,4.15],[-8.774999999999999,8.85],[-5.224999999999998,8.85]] },
      h: 3.16,
      face: 'blank',
      color: 'b8b4a8',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'a0a4a2' }
    },
    {
      of: { ring: [[-0.6249999999999991,4.3],[-4.974999999999999,4.3],[-4.974999999999999,8.7],[-0.6249999999999991,8.7]] },
      h: 2.5,
      face: 'blank',
      color: '5f7a62',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'aeb4b6' }
    },
    {
      of: { ring: [[4.575000000000001,4],[-0.3749999999999991,4],[-0.3749999999999991,9],[4.575000000000001,9]] },
      h: 2.72,
      face: 'blank',
      color: '7a6a58',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: '5c7a66' }
    },
    {
      of: { ring: [[8.675,4.15],[4.825000000000001,4.15],[4.825000000000001,8.85],[8.675,8.85]] },
      h: 2.94,
      face: 'blank',
      color: '6a3a50',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: '8e9496' }
    },
    {
      of: { ring: [[14.675,4.3],[8.925,4.3],[8.925,8.7],[14.675,8.7]] },
      h: 3.16,
      face: 'blank',
      color: '3f6c9c',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'b8bcbc' }
    },
    {
      of: { ring: [[18.275000000000002,4],[14.925,4],[14.925,9],[18.275000000000002,9]] },
      h: 2.5,
      face: 'blank',
      color: '4c7a6a',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: 'aeb4b6' }
    },
    {
      of: { ring: [[23.775000000000002,4.15],[18.525000000000002,4.15],[18.525000000000002,8.85],[23.775000000000002,8.85]] },
      h: 2.72,
      face: 'blank',
      color: '8a8c90',
      base: false,
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.35, color: '4a78a8' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '3f74b0',
      at: [[-22.4,2.95,-6.699999999999999,2.9700000000000015,0.14,2.2,0],[-7.900000000000001,3.6100000000000003,-6.699999999999999,2.01,0.14,2.2,0],[6.899999999999999,3.39,-6.699999999999999,3.5699999999999994,0.14,2.2,0],[21,3.1700000000000004,-6.699999999999999,2.9700000000000015,0.14,2.2,0],[-12.65,2.95,0.25,3.15,0.14,2.2,0],[2.6,3.6100000000000003,0.25,2.13,0.14,2.2,0],[16.35,3.39,0.25,2.310000000000001,0.14,2.2,0],[-17.3,3.1700000000000004,6.699999999999999,2.489999999999999,0.14,2.2,0],[-2.799999999999999,2.95,6.699999999999999,2.61,0.14,2.2,0],[11.8,3.6100000000000003,6.699999999999999,3.4499999999999997,0.14,2.2,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8a3f58',
      at: [[-12,0,-3.4,2.4,1.2,1,0],[4,0,3.3,3,1,0.9,0],[16,0,-3.3,2,1.4,1,0]]
    },
    { t: 'boxes', slot: 'trim', color: '2f5ea8', at: [[8,0,-3.4,1.2,1.1,1.2,0],[-4,0,3.3,1.4,1.3,1,0]] },
    { t: 'boxes', slot: 'trim', color: 'e2ded2', at: [[24.6,0,-3,2.6,3,5,0]], near: 0 }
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
