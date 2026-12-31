// Mount Zwegabin: The summit pagoda of Mount Zwegabin above Hpa-An: a white terrace with a tiered white and gold stupa, small corner stupas and an open prayer hall, at the end of the pilgrims' stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_zwegabin',
  title: 'Mount Zwegabin',
  anchor: [97.6687572,16.8240462],
  heading: 0,
  description: 'The summit pagoda of Mount Zwegabin above Hpa-An: a white terrace with a tiered white and gold stupa, small corner stupas and an open prayer hall, at the end of the pilgrims\' stair.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -12.9,
    z: -22.5,
    step: 6,
    nx: 6,
    h: [-6.5,-5.7,-4.8,-4,-3.1,-2.2,-3.3,-3.1,-2.9,-2.7,-2.3,-2,-0.1,-0.5,-1,-1.4,-1.6,-1.8,2.4,1.5,0.5,-0.4,-1.1,-1.7,1.5,0.7,0,-0.7,-1.3,-1.8,0.5,0,-0.5,-1,-1.5,-1.9,-1.2,-1.3,-1.4,-1.5,-1.7,-2]
  }
};

const design = {
  front: 0,
  bury: 3,
  tone: {
    wall: 'efeae0',
    wall2: 'a8382c',
    trim: 'e3c77c',
    roof: 'a5442f',
    roof2: 'd9a93c',
    base: 'dcd6c8',
    glass: '5a4a3a',
    gold: 'dba93c',
    door: '9a3a2a'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'wood_painted_lap',
    trim: 'plaster_lime',
    roof: 'metal_corrugated',
    roof2: 'metal_painted',
    base: 'plaster_lime'
  },
  masses: [
    {
      of: { circle: [0,0,9.4,8,22.5] },
      h: 1.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: 'd9d2c3' }
    },
    {
      of: { circle: [0,0,6.2,8,22.5] },
      y: 1.5,
      h: 1.3,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      cornerColor: 'e3c77c',
      roof: { type: 'flat', color: 'efeae0' }
    },
    {
      of: { rect: [-1,-14.2,11,6.4,0] },
      h: 3.4,
      floors: 1,
      skip: [0],
      face: { style: 'cottage', bay: 3.4 },
      cornice: 'none',
      roof: { type: 'flared', rise: 1.5, top: 1.1, over: 1, lift: 0.4 }
    },
    {
      of: { rect: [-1,-14.2,6.6,3.6,0] },
      y: 4.5,
      h: 1,
      near: 1,
      floors: 1,
      face: 'blank',
      roof: { type: 'irimoya', rise: 1.9, over: 0.9, lift: 0.5, gableColor: 'd9a93c' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      slot: 'wall',
      color: 'f1ece2',
      layers: [[2.8,4.9],[3.5,4.8],[3.55,4.3],[4.2,4.2],[4.25,3.8],[4.9,3.7],[5,3.45],[5.6,3.3],[6.6,2.85],[7.8,2.35]]
    },
    {
      t: 'turned',
      at: [0,0],
      slot: 'roof2',
      color: 'dba93c',
      layers: [[7.75,2.42],[8.05,2.42],[8.1,2.15],[8.9,1.75],[9.1,1.85],[9.3,1.5],[10.2,1.15],[10.4,1.22],[11.4,0.78],[12.6,0.6],[13.2,0.68],[14.4,0.26],[16.2,0.1]]
    },
    { t: 'finial', at: [0,16.1,0], h: 1.3, kind: 'spire' },
    {
      t: 'turned',
      near: 1,
      at: [6.929096493834651,2.8701257427381734],
      slot: 'wall',
      color: 'f1ece2',
      layers: [[1.5,0.72],[2,0.7],[2.05,0.52],[2.5,0.48],[3.1,0.3],[3.5,0.16],[4.5,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.870125742738174,6.929096493834651],
      slot: 'wall',
      color: 'f1ece2',
      layers: [[1.5,0.72],[2,0.7],[2.05,0.52],[2.5,0.48],[3.1,0.3],[3.5,0.16],[4.5,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.870125742738173,6.929096493834651],
      slot: 'wall',
      color: 'f1ece2',
      layers: [[1.5,0.72],[2,0.7],[2.05,0.52],[2.5,0.48],[3.1,0.3],[3.5,0.16],[4.5,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.929096493834651,2.8701257427381743],
      slot: 'wall',
      color: 'f1ece2',
      layers: [[1.5,0.72],[2,0.7],[2.05,0.52],[2.5,0.48],[3.1,0.3],[3.5,0.16],[4.5,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.929096493834652,-2.8701257427381726],
      slot: 'wall',
      color: 'f1ece2',
      layers: [[1.5,0.72],[2,0.7],[2.05,0.52],[2.5,0.48],[3.1,0.3],[3.5,0.16],[4.5,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.8701257427381774,-6.929096493834649],
      slot: 'wall',
      color: 'f1ece2',
      layers: [[1.5,0.72],[2,0.7],[2.05,0.52],[2.5,0.48],[3.1,0.3],[3.5,0.16],[4.5,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.8701257427381752,-6.92909649383465],
      slot: 'wall',
      color: 'f1ece2',
      layers: [[1.5,0.72],[2,0.7],[2.05,0.52],[2.5,0.48],[3.1,0.3],[3.5,0.16],[4.5,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [6.929096493834649,-2.870125742738178],
      slot: 'wall',
      color: 'f1ece2',
      layers: [[1.5,0.72],[2,0.7],[2.05,0.52],[2.5,0.48],[3.1,0.3],[3.5,0.16],[4.5,0.03]]
    },
    { t: 'steps', mass: 0, edge: 0, n: 7, w: 3, h: 1.5, out: 2.4, color: 'dcd6c8' },
    { t: 'column', mass: 2, at: [-6,-11.1], y: 0, h: 3.4, r: 0.16, order: 'square', slot: 'wall2', color: 'a8382c' },
    { t: 'column', mass: 2, at: [-2.65,-11.1], y: 0, h: 3.4, r: 0.16, order: 'square', slot: 'wall2', color: 'a8382c' },
    {
      t: 'column',
      mass: 2,
      at: [0.7000000000000002,-11.1],
      y: 0,
      h: 3.4,
      r: 0.16,
      order: 'square',
      slot: 'wall2',
      color: 'a8382c'
    },
    {
      t: 'column',
      mass: 2,
      at: [4.050000000000001,-11.1],
      y: 0,
      h: 3.4,
      r: 0.16,
      order: 'square',
      slot: 'wall2',
      color: 'a8382c'
    },
    { t: 'statue', at: [-1,-15.6], h: 1.9, pedestal: [1.6,0.9], stone: 'f1ece2', base: 'dcd6c8', color: 'e2b33f' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
