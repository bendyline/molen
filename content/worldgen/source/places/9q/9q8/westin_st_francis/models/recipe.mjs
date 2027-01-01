// Westin St. Francis: Hotel on Union Square: three grey-brown sandstone blocks of 1904 to 1913 with deep light wells and a green copper cornice, and behind them the pale tower of 1972 with its glass lifts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'westin_st_francis',
  title: 'Westin St. Francis',
  anchor: [-122.40898048,37.78774861],
  heading: -98.902,
  description: 'Hotel on Union Square: three grey-brown sandstone blocks of 1904 to 1913 with deep light wells and a green copper cornice, and behind them the pale tower of 1972 with its glass lifts.',
  estimates: ["Outline and wall positions follow the mapped building and 5 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-17.79,-3.82],[-17.64,15.07],[-25.56,15.27],[-25.64,-4.09],[-41.88,-4.01],[-41.7,46.66],[-24.75,46.68],[-24.9,30.9],[-14.85,30.79],[-14.71,46.59],[1.78,46.54],[1.47,30.25],[9.85,30.13],[10.16,46.42],[42.44,46.22],[42.33,4.17],[26.31,4.28],[26.4,20.54],[21.16,20.44],[21.04,4.42],[3.35,4.51],[3.52,14.09],[-2.22,14.15],[-2.47,-4.04]]
    },
    {
      ring: [[30.09,-45.75],[30.18,-40.25],[12.73,-40.11],[12.67,-45.86],[0.45,-45.62],[0.54,-37.01],[-42.02,-36.75],[-41.92,-19.06],[42.21,-20.93],[42.04,-45.8]]
    },
    {
      ring: [[-41.92,-19.06],[-41.88,-4.01],[-25.64,-4.09],[-25.56,15.27],[-17.64,15.07],[-17.79,-3.82],[-2.47,-4.04],[-2.22,14.15],[3.52,14.09],[3.35,4.51],[21.04,4.42],[21.16,20.44],[26.4,20.54],[26.31,4.28],[42.33,4.17],[42.21,-20.93]]
    },
    { ring: [[-14.85,30.79],[-24.9,30.9],[-24.75,46.68],[-14.71,46.59]] },
    { ring: [[9.85,30.13],[1.47,30.25],[1.78,46.54],[10.16,46.42]] }
  ]
};

const design = {
  front: 5,
  ground: false,
  tone: {
    wall: '8d8374',
    wall2: 'cfc8ba',
    trim: '9b9181',
    roof: '8a3b32',
    roof2: '7b9580',
    base: '867c6d',
    glass: '33383d',
    door: '5a2a22'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'concrete_panel',
    trim: 'stone_sandstone',
    roof: 'membrane',
    roof2: 'metal_copper',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: 'part:0',
      h: 57.6,
      floors: [5.2,4.4,4.15,4.15,4.15,4.15,4.15,4.15,4.15,4.15,4.15,4.15,4.4],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 2.1,
        h: 0.56,
        sillAt: 0.24,
        lights: [2,1],
        surround: 'none',
        frame: '5d5a55',
        glass: '33383d',
        edge: 1.4,
        rows: {
          "0": { style: 'arched', bay: 4.2, w: 2.3, h: 0.66, sillAt: 0.12, lights: [2,2], surround: 'none', frame: '5d5a55' }
        }
      },
      faces: {
        "0": {
          style: 'classical',
          bay: 7,
          w: 2.1,
          h: 0.56,
          sillAt: 0.24,
          lights: [2,1],
          surround: 'none',
          frame: '5d5a55',
          glass: '33383d',
          edge: 1.4
        },
        "1": {
          style: 'classical',
          bay: 7,
          w: 2.1,
          h: 0.56,
          sillAt: 0.24,
          lights: [2,1],
          surround: 'none',
          frame: '5d5a55',
          glass: '33383d',
          edge: 1.4
        },
        "2": {
          style: 'classical',
          bay: 7,
          w: 2.1,
          h: 0.56,
          sillAt: 0.24,
          lights: [2,1],
          surround: 'none',
          frame: '5d5a55',
          glass: '33383d',
          edge: 1.4
        },
        "16": {
          style: 'classical',
          bay: 7,
          w: 2.1,
          h: 0.56,
          sillAt: 0.24,
          lights: [2,1],
          surround: 'none',
          frame: '5d5a55',
          glass: '33383d',
          edge: 1.4
        },
        "17": {
          style: 'classical',
          bay: 7,
          w: 2.1,
          h: 0.56,
          sillAt: 0.24,
          lights: [2,1],
          surround: 'none',
          frame: '5d5a55',
          glass: '33383d',
          edge: 1.4
        },
        "18": {
          style: 'classical',
          bay: 7,
          w: 2.1,
          h: 0.56,
          sillAt: 0.24,
          lights: [2,1],
          surround: 'none',
          frame: '5d5a55',
          glass: '33383d',
          edge: 1.4
        },
        "20": {
          style: 'classical',
          bay: 7,
          w: 2.1,
          h: 0.56,
          sillAt: 0.24,
          lights: [2,1],
          surround: 'none',
          frame: '5d5a55',
          glass: '33383d',
          edge: 1.4
        },
        "21": {
          style: 'classical',
          bay: 7,
          w: 2.1,
          h: 0.56,
          sillAt: 0.24,
          lights: [2,1],
          surround: 'none',
          frame: '5d5a55',
          glass: '33383d',
          edge: 1.4
        },
        "22": {
          style: 'classical',
          bay: 7,
          w: 2.1,
          h: 0.56,
          sillAt: 0.24,
          lights: [2,1],
          surround: 'none',
          frame: '5d5a55',
          glass: '33383d',
          edge: 1.4
        }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [0,1,11],
      cornice: 'classical',
      corniceScale: 2.1,
      corniceColor: '7b9580',
      dentils: true,
      roof: { type: 'flat', parapet: 1.1, coping: '7b9580' }
    },
    {
      of: 'part:1',
      h: 104,
      slot: 'wall2',
      floors: [9,31,32,32],
      face: {
        style: 'modern',
        bay: 3.4,
        w: 1.5,
        h: 0.97,
        sillAt: 0.015,
        lights: [1,1],
        surround: 'none',
        frame: '4a5055',
        glass: '3f474d',
        edge: 1
      },
      base: false,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:2',
      h: 11,
      floors: 2,
      face: {
        style: 'classical',
        bay: 4.2,
        w: 2.1,
        h: 0.56,
        sillAt: 0.24,
        lights: [2,1],
        surround: 'none',
        frame: '5d5a55',
        glass: '33383d',
        edge: 1.4
      },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:3',
      h: 9.6,
      floors: [5.2,4.4],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 2.1,
        h: 0.56,
        sillAt: 0.24,
        lights: [2,1],
        surround: 'none',
        frame: '5d5a55',
        glass: '33383d',
        edge: 1.4
      },
      base: { h: 1.2, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:4',
      h: 9.6,
      floors: [5.2,4.4],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 2.1,
        h: 0.56,
        sillAt: 0.24,
        lights: [2,1],
        surround: 'none',
        frame: '5d5a55',
        glass: '33383d',
        edge: 1.4,
        rows: { "0": 'blank' }
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0,-30,85.6,24.6,-1] },
      y: 104.05,
      h: 14.6,
      slot: 'wall2',
      floors: 1,
      face: {
        style: 'modern',
        bay: 3.4,
        w: 1.1,
        h: 0.8,
        sillAt: 0.1,
        lights: [1,1],
        surround: 'none',
        frame: '4a5055',
        glass: '3f474d',
        edge: 1
      },
      base: false,
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { rect: [0,-17.6,15.4,4.4,-1] },
      y: 9,
      h: 111.5,
      color: '4a5157',
      slot: 'wall2',
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'cfc8ba',
      at: [[-7.7,9,-15.066,0.7,112.4,1.1,-1],[-4.62,9,-15.119,0.7,112.4,1.1,-1],[-1.54,9,-15.173,0.7,112.4,1.1,-1],[1.54,9,-15.227,0.7,112.4,1.1,-1],[4.62,9,-15.281,0.7,112.4,1.1,-1],[7.7,9,-15.334,0.7,112.4,1.1,-1]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'cfc8ba',
      near: 1,
      at: [[-26,118.4,-30,16,3.4,10,-1],[26,118.4,-30.4,16,3.4,10,-1],[0,118.4,-30,20,4.6,12,-1]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'door',
      color: '4a2620',
      faces: [
        [[2.25,0.1,46.58],[4.15,0.1,46.58],[4.15,4,46.58],[2.25,4,46.58]],
        [[4.95,0.1,46.58],[6.85,0.1,46.58],[6.85,4,46.58],[4.95,4,46.58]],
        [[7.65,0.1,46.58],[9.55,0.1,46.58],[9.55,4,46.58],[7.65,4,46.58]]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      color: '8a3b32',
      slot: 'roof',
      at: [[3.2,3.3,47.3,2.2,0.7,1.5],[5.9,3.3,47.3,2.2,0.7,1.5],[8.600000000000001,3.3,47.3,2.2,0.7,1.5]]
    },
    {
      near: 1,
      t: 'boxes',
      color: '7a2f28',
      slot: 'roof',
      at: [[-38.883,3.4,47.15,2.6,0.6,1.2],[-33.25,3.4,47.15,2.6,0.6,1.2],[-27.617,3.4,47.15,2.6,0.6,1.2]]
    },
    {
      near: 1,
      t: 'boxes',
      color: '7a2f28',
      slot: 'roof',
      at: [[-12.05,3.4,47.15,2.6,0.6,1.2],[-6.55,3.4,47.15,2.6,0.6,1.2],[-1.05,3.4,47.15,2.6,0.6,1.2]]
    },
    {
      near: 1,
      t: 'boxes',
      color: '7a2f28',
      slot: 'roof',
      at: [[13.33,3.4,47.15,2.6,0.6,1.2],[19.79,3.4,47.15,2.6,0.6,1.2],[26.25,3.4,47.15,2.6,0.6,1.2],[32.71,3.4,47.15,2.6,0.6,1.2],[39.17,3.4,47.15,2.6,0.6,1.2]]
    },
    { t: 'flag', at: [-33,36], y: 58, h: 11, color: 'b03a3a' },
    { t: 'flag', at: [-6.5,36], y: 58, h: 11, color: '3f5fa0' },
    { t: 'flag', at: [26,36], y: 58, h: 11, color: 'b03a3a' },
    {
      t: 'boxes',
      slot: 'roof',
      color: '8a3b32',
      near: 1,
      at: [[-33,57.6,10,9,3.6,7],[-6,57.6,24,7,3.2,8],[15,57.6,24,7,3.2,8],[34,57.6,14,8,3.6,9]]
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
