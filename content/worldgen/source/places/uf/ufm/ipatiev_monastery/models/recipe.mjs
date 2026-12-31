// Ipatiev Monastery: Trinity Cathedral of the Ipatiev Monastery in Kostroma with its five gilded onion domes over white walls ending in rounded gables, and the white belfry with a green tent spire to the west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ipatiev_monastery',
  title: 'Ipatiev Monastery',
  anchor: [40.8947395,57.7769437],
  heading: 79,
  description: 'Trinity Cathedral of the Ipatiev Monastery in Kostroma with its five gilded onion domes over white walls ending in rounded gables, and the white belfry with a green tent spire to the west.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-8.13,-12.13],[-14.13,-12.16],[-14.03,5.7],[-22.33,5.87],[-22.28,17.24],[21.22,17.09],[21.19,-16.97],[-8.16,-17]]
    }
  ],
  parts: [],
  ground: {
    x: -26.7,
    z: -22.1,
    step: 6,
    nx: 10,
    h: [-0.6,-0.1,-0.1,-0.1,-0.3,-0.4,-0.5,-0.6,-0.9,-1.5,-0.5,-0.1,-0.1,-0.1,-0.1,0.1,0.1,0,-0.4,-1.1,-0.3,-0.1,-0.1,-0.1,0,0.4,0.5,0.1,-0.2,-0.7,-0.2,-0.1,-0.1,-0.1,0,0.3,0.4,0,-0.1,-0.1,-0.7,-0.3,-0.1,-0.1,-0.1,-0.1,0,-0.1,-0.1,-0.2,-1.1,-0.4,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.5,-1.1,-0.8,-0.4,-0.1,-0.1,-0.1,-0.1,-0.3,-0.8,-0.9,-1.1,-1.1,-0.7,-0.1,-0.1,-0.1,-0.1,-0.4,-1,-1.3,-1.1,-1.1,-0.9,-0.6,-0.5,-0.4,-0.3,-0.6,-1.2,-1.6,-1.3,-1.1,-1.1,-1.1,-1.1,-1,-0.9,-1,-1.3,-1.8,-1.5,-1.1,-1.1,-1.1,-1.1,-1.1,-1.2,-1.3,-1.5,-1.9,-1.4,-1.1,-1.1,-1.1,-1.1,-1.2,-1.3,-1.7,-2.2,-2.6,-1.4,-1.2,-1.1,-1.1,-1.2,-1.6,-1.7,-2,-2.6,-3.2]
  }
};

const design = {
  front: 4,
  tone: { wall: 'eeece4', trim: 'f7f5ee', roof: '6f7f72', base: 'cfccc2', glass: '3a4048', door: '6a3526', gold: 'd6a63c' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.2, h: 0.45, surround: 'arch' },
      base: { h: 1.2, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.35 }
    },
    {
      of: { rect: [3.5,-5,21,19,0] },
      h: 17,
      floors: [7.4,4.8,4.8],
      face: { style: 'arched', bay: 4.6, w: 1.1, h: 0.4, sillAt: 0.42, surround: 'arch', rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'simple',
      pilasters: { bay: 7, w: 0.8, d: 0.25 },
      roof: { type: 'hip', pitch: 17, over: 0.2 }
    },
    {
      of: { apse: [7.5,-14.4,3.4,180,10,1] },
      h: 12,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.35 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 2.4 },
      near: 1
    },
    {
      of: { apse: [0.2,-14.4,3,180,10,1] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.35 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 2.2 },
      near: 1
    },
    {
      of: { rect: [-9,34.3,8.5,7.5,-14] },
      h: 25,
      floors: [6,5,6,8],
      y: 0.02,
      face: {
        style: 'arched',
        bay: 4,
        w: 1,
        h: 0.4,
        rows: { "3": { w: 2.6, h: 0.75, n: 1, glass: '24282b', surround: 'arch' } }
      },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [1.5,37.6,13,7,-14] },
      h: 12,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.6, h: 0.6, surround: 'arch' },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 0,
      u: 0.16666666666666666,
      shape: 'arch',
      w: 6.85,
      h: 3.36,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      u: 0.5,
      shape: 'arch',
      w: 6.85,
      h: 3.36,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      u: 0.8333333333333334,
      shape: 'arch',
      w: 6.85,
      h: 3.36,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 1,
      u: 0.16666666666666666,
      shape: 'arch',
      w: 6.183333333333333,
      h: 3.0399999999999996,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 1,
      u: 0.5,
      shape: 'arch',
      w: 6.183333333333333,
      h: 3.0399999999999996,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 1,
      u: 0.8333333333333334,
      shape: 'arch',
      w: 6.183333333333333,
      h: 3.0399999999999996,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 2,
      u: 0.16666666666666666,
      shape: 'arch',
      w: 6.85,
      h: 3.36,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 2,
      u: 0.5,
      shape: 'arch',
      w: 6.85,
      h: 3.36,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 2,
      u: 0.8333333333333334,
      shape: 'arch',
      w: 6.85,
      h: 3.36,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 3,
      u: 0.16666666666666666,
      shape: 'arch',
      w: 6.183333333333333,
      h: 3.0399999999999996,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 3,
      u: 0.5,
      shape: 'arch',
      w: 6.183333333333333,
      h: 3.0399999999999996,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 3,
      u: 0.8333333333333334,
      shape: 'arch',
      w: 6.183333333333333,
      h: 3.0399999999999996,
      thick: 0.45,
      out: 0.1,
      color: 'eeece4',
      trim: '8d948c',
      near: 1
    },
    {
      t: 'dome',
      at: [3.5,-5],
      y: 19,
      r: 4.6,
      drum: 8,
      rise: 9,
      shape: 'onion',
      dome: 'd6a63c',
      color: 'eeece4',
      wins: 8,
      ribs: 16,
      ribColor: 'b8862a',
      finial: 'cross',
      finialH: 3
    },
    {
      t: 'dome',
      at: [-3.4,-11.2],
      y: 18.2,
      r: 2.8,
      drum: 5.6,
      rise: 5.6,
      shape: 'onion',
      dome: 'd6a63c',
      color: 'eeece4',
      wins: 8,
      ribs: 12,
      ribColor: 'b8862a',
      finial: 'cross',
      finialH: 2.2
    },
    {
      t: 'dome',
      at: [10.4,-11.2],
      y: 18.2,
      r: 2.8,
      drum: 5.6,
      rise: 5.6,
      shape: 'onion',
      dome: 'd6a63c',
      color: 'eeece4',
      wins: 8,
      ribs: 12,
      ribColor: 'b8862a',
      finial: 'cross',
      finialH: 2.2
    },
    {
      t: 'dome',
      at: [-3.4,1.2],
      y: 18.2,
      r: 2.8,
      drum: 5.6,
      rise: 5.6,
      shape: 'onion',
      dome: 'd6a63c',
      color: 'eeece4',
      wins: 8,
      ribs: 12,
      ribColor: 'b8862a',
      finial: 'cross',
      finialH: 2.2
    },
    {
      t: 'dome',
      at: [10.4,1.2],
      y: 18.2,
      r: 2.8,
      drum: 5.6,
      rise: 5.6,
      shape: 'onion',
      dome: 'd6a63c',
      color: 'eeece4',
      wins: 8,
      ribs: 12,
      ribColor: 'b8862a',
      finial: 'cross',
      finialH: 2.2
    },
    {
      t: 'dome',
      at: [17,12],
      y: 7,
      r: 1.5,
      drum: 2.4,
      rise: 2.8,
      shape: 'onion',
      dome: 'd6a63c',
      color: 'eeece4',
      wins: 6,
      finial: 'cross',
      finialH: 1.2,
      near: 1
    },
    {
      t: 'tower',
      at: [-9,34.3],
      y: 28,
      w: 4.2,
      h: 3.4,
      n: 8,
      stages: 1,
      belfry: { n: 1, w: 0.8, h: 0.6 },
      top: 'spire',
      topH: 8,
      topColor: '2f7a55',
      finial: 'cross'
    },
    {
      t: 'portal',
      mass: 0,
      edge: 4,
      w: 6,
      h: 5.4,
      d: 2.2,
      doorW: 2.4,
      doorH: 3.6,
      rise: 3,
      roofColor: '6f7f72',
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
