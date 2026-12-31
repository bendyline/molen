// East Point Lighthouse: East Point Lighthouse on Prince Edward Island: a tapering eight-sided tower of white shingles with red-hooded windows, a white gallery with red cross bracing and a red lantern, beside the white gabled house with a red roof and its low wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'east_point_lighthouse',
  title: 'East Point Lighthouse',
  anchor: [-61.9720607,46.452394],
  heading: 60.255,
  description: 'East Point Lighthouse on Prince Edward Island: a tapering eight-sided tower of white shingles with red-hooded windows, a white gallery with red cross bracing and a red lantern, beside the white gabled house with a red roof and its low wing.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[4.03,2.34],[4.42,-2.89],[-4.03,-3.45],[-4.31,1.6]]}],
  parts: [],
  ground: {
    x: -17.1,
    z: -42.4,
    step: 6,
    nx: 6,
    h: [-1.2,-1.7,-2.3,-3.2,-4,-4.8,-0.4,-0.9,-1.7,-2.6,-3.5,-4.3,0.3,-0.3,-1.2,-2.1,-2.9,-3.7,0.6,0,-0.7,-1.5,-2.3,-3.1,0.8,0.2,-0.5,-1.1,-1.7,-2.5,1.1,0.4,-0.3,-0.9,-1.5,-2.1,1.6,0.9,0.1,-0.8,-1.2,-1.6,2.3,1.5,0.6,-0.1,-0.6,-1,2.6,2,1.1,0.7,0.2,-0.4,3,2.5,1.9,1.4,1,0.2]
  }
};

const design = {
  tone: { wall: 'f3f2ee', trim: 'f0eee8', roof: 'b3362c', base: '9a968e', glass: '3a474f', door: 'a8322a' },
  mat: { wall: 'wood_painted_shingle', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-12.8,-22.2],[-1.6,-20.1],[1.3,-35.9],[-9.7,-38.2]] },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'b3362c' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'b3362c',
      roof: { type: 'gable', pitch: 42, dir: 100, over: 0.35, maxGable: 18 }
    },
    {
      of: { rect: [-4.6,-18,6,7,-10] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.45, lights: [2,2], surround: 'flat', trim: 'b3362c' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'b3362c',
      roof: { type: 'gable', pitch: 36, dir: 80, over: 0.3 }
    },
    {
      of: 'plan',
      h: 2.6,
      color: 'f3f2ee',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b3362c' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'b3362c',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: 'b3362c', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-8.68,-13.02],
      h: 14.6,
      r: 3.9,
      top: 2.05,
      n: 8,
      curve: 0,
      color: 'f3f2ee',
      door: { deg: 90, w: 1.1, h: 2.3, color: 'a8322a' },
      windows: false,
      gallery: { out: 0.75, style: 'corbel', color: 'b3362c' },
      lantern: { r: 1.5, h: 1.9, sill: 0.7, n: 8, color: 'b3362c', roof: 'b3362c', top: 'dome', vane: true }
    },
    {
      near: 1,
      t: 'turned',
      at: [-8.68,-13.02],
      n: 8,
      slot: 'trim',
      color: 'b3362c',
      layers: [[13.55,2.35],[13.57,2.5],[13.8,2.5],[13.82,2.35]]
    },
    { t: 'boxes', slot: 'trim', color: 'b3362c', at: [[-8.68,1.48,-9.46,0.95,1.55,0.45,0]] },
    { t: 'boxes', slot: 'trim', color: 'f3f2ee', at: [[-8.68,1.6,-9.42,0.65,1.28,0.45,0]] },
    { t: 'boxes', slot: 'glass', color: '3a474f', at: [[-8.68,1.7,-9.38,0.48,1.08,0.45,0]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b3362c',
      faces: [
        [[-9.33,3,-9.18],[-8.03,3,-9.18],[-8.68,3.65,-9.18]],
        [[-9.33,3,-9.18],[-8.68,3.65,-9.18],[-8.68,3.65,-9.82],[-9.33,3,-9.62]],
        [[-8.68,3.65,-9.18],[-8.03,3,-9.18],[-8.03,3,-9.62],[-8.68,3.65,-9.82]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'b3362c', at: [[-5.71,6.08,-13.02,0.95,1.55,0.45,90]] },
    { t: 'boxes', slot: 'trim', color: 'f3f2ee', at: [[-5.67,6.2,-13.02,0.65,1.28,0.45,90]] },
    { t: 'boxes', slot: 'glass', color: '3a474f', at: [[-5.63,6.3,-13.02,0.48,1.08,0.45,90]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b3362c',
      faces: [
        [[-5.43,7.6,-12.37],[-5.43,7.6,-13.67],[-5.43,8.25,-13.02]],
        [[-5.43,7.6,-12.37],[-5.43,8.25,-13.02],[-6.07,8.25,-13.02],[-5.87,7.6,-12.37]],
        [[-5.43,8.25,-13.02],[-5.43,7.6,-13.67],[-5.87,7.6,-13.67],[-6.07,8.25,-13.02]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'b3362c', at: [[-6.95,10.28,-11.29,0.95,1.55,0.45,45]] },
    { t: 'boxes', slot: 'trim', color: 'f3f2ee', at: [[-6.92,10.4,-11.26,0.65,1.28,0.45,45]] },
    { t: 'boxes', slot: 'glass', color: '3a474f', at: [[-6.9,10.5,-11.24,0.48,1.08,0.45,45]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b3362c',
      faces: [
        [[-7.21,11.8,-10.64],[-6.3,11.8,-11.55],[-6.76,12.45,-11.1]],
        [[-7.21,11.8,-10.64],[-6.76,12.45,-11.1],[-7.21,12.45,-11.55],[-7.53,11.8,-10.95]],
        [[-6.76,12.45,-11.1],[-6.3,11.8,-11.55],[-6.61,11.8,-11.87],[-7.21,12.45,-11.55]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'b3362c', at: [[-8.68,3.88,-16.27,0.95,1.55,0.45,180]] },
    { t: 'boxes', slot: 'trim', color: 'f3f2ee', at: [[-8.68,4,-16.31,0.65,1.28,0.45,180]] },
    { t: 'boxes', slot: 'glass', color: '3a474f', at: [[-8.68,4.1,-16.35,0.48,1.08,0.45,180]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b3362c',
      faces: [
        [[-8.03,5.4,-16.55],[-9.33,5.4,-16.55],[-8.68,6.05,-16.55]],
        [[-8.03,5.4,-16.55],[-8.68,6.05,-16.55],[-8.68,6.05,-15.91],[-8.03,5.4,-16.11]],
        [[-8.68,6.05,-16.55],[-9.33,5.4,-16.55],[-9.33,5.4,-16.11],[-8.68,6.05,-15.91]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'b3362c', at: [[-11.43,7.88,-13.02,0.95,1.55,0.45,270]] },
    { t: 'boxes', slot: 'trim', color: 'f3f2ee', at: [[-11.47,8,-13.02,0.65,1.28,0.45,270]] },
    { t: 'boxes', slot: 'glass', color: '3a474f', at: [[-11.51,8.1,-13.02,0.48,1.08,0.45,270]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b3362c',
      faces: [
        [[-11.71,9.4,-13.67],[-11.71,9.4,-12.37],[-11.71,10.05,-13.02]],
        [[-11.71,9.4,-13.67],[-11.71,10.05,-13.02],[-11.07,10.05,-13.02],[-11.27,9.4,-13.67]],
        [[-11.71,10.05,-13.02],[-11.71,9.4,-12.37],[-11.27,9.4,-12.37],[-11.07,10.05,-13.02]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'b3362c', at: [[-6.16,1.48,-15.54,0.95,1.55,0.45,135]] },
    { t: 'boxes', slot: 'trim', color: 'f3f2ee', at: [[-6.14,1.6,-15.56,0.65,1.28,0.45,135]] },
    { t: 'boxes', slot: 'glass', color: '3a474f', at: [[-6.11,1.7,-15.59,0.48,1.08,0.45,135]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b3362c',
      faces: [
        [[-5.51,3,-15.27],[-6.43,3,-16.19],[-5.97,3.65,-15.73]],
        [[-5.51,3,-15.27],[-5.97,3.65,-15.73],[-6.42,3.65,-15.28],[-5.82,3,-14.96]],
        [[-5.97,3.65,-15.73],[-6.43,3,-16.19],[-6.74,3,-15.88],[-6.42,3.65,-15.28]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'b3362c', at: [[-10.35,10.88,-11.35,0.95,1.55,0.45,315]] },
    { t: 'boxes', slot: 'trim', color: 'f3f2ee', at: [[-10.38,11,-11.32,0.65,1.28,0.45,315]] },
    { t: 'boxes', slot: 'glass', color: '3a474f', at: [[-10.41,11.1,-11.29,0.48,1.08,0.45,315]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b3362c',
      faces: [
        [[-11.01,12.4,-11.61],[-10.09,12.4,-10.69],[-10.55,13.05,-11.15]],
        [[-11.01,12.4,-11.61],[-10.55,13.05,-11.15],[-10.1,13.05,-11.6],[-10.7,12.4,-11.92]],
        [[-10.55,13.05,-11.15],[-10.09,12.4,-10.69],[-9.78,12.4,-11],[-10.1,13.05,-11.6]]
      ]
    },
    { t: 'door', mass: 0, edge: 0, w: 1.1, h: 2.2, color: 'a8322a' },
    { t: 'chimneys', at: [[-5.2,-32,9.8,0.8,0.8,10]], color: '9c5b45' }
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
