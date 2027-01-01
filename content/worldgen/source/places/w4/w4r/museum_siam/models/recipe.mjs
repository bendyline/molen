// Museum Siam: Museum Siam in Bangkok, the former Ministry of Commerce: a cream three-storey European-style block under red tile hip roofs, with a taller middle pavilion of giant pilasters, a red name board on its parapet, end pavilions and a row of arched windows on the first floor.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_siam',
  title: 'Museum Siam',
  anchor: [100.49415993,13.74414042],
  heading: 30.256,
  description: 'Museum Siam in Bangkok, the former Ministry of Commerce: a cream three-storey European-style block under red tile hip roofs, with a taller middle pavilion of giant pilasters, a red name board on its parapet, end pavilions and a row of arched windows on the first floor.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.36,10.06],[-7.3,13.05],[6.18,12.57],[6.12,9.58],[30.91,8.89],[30.26,-11.22],[21.06,-10.88],[21.16,-7.25],[5.34,-6.75],[5.02,-13.62],[-8.22,-13.29],[-8.16,-6.26],[-22.04,-5.9],[-22.04,-9.92],[-31.25,-9.59],[-30.85,10.67]]
    }
  ],
  parts: []
};

const design = {
  front: 9,
  ground: false,
  tone: { wall: 'e3d3a6', trim: 'f1ead6', roof: 'a9584a', base: 'b5a98c', glass: '31404a', door: '4f3b28' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 13.2,
      floors: [4.4,4.8,4],
      face: {
        style: 'georgian',
        bay: 2.75,
        w: 1.35,
        h: 0.6,
        lights: [2,3],
        surround: 'flat',
        trim: 'f1ead6',
        frame: '6d5a42',
        rows: { "1": { head: 'round', h: 0.66, surround: 'arch' } }
      },
      base: { h: 0.9, out: 0.14 },
      courses: true,
      cornice: 'classical',
      pilasters: { bay: 2.75, w: 0.42, d: 0.18, y: 4.6, color: 'f1ead6' },
      roof: { type: 'hip', pitch: 27, over: 0.6 }
    },
    {
      of: { rect: [-1.5,-5.9,13.55,15.6,0] },
      y: 0.02,
      h: 15.6,
      floors: [4.4,4.8,4.2,2.2],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.5,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: 'f1ead6',
        frame: '6d5a42',
        rows: { "1": { head: 'round', h: 0.7, surround: 'arch' }, "3": { h: 0.42, lights: [2,1] } }
      },
      base: { h: 0.9, out: 0.14 },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      pilasters: { bay: 3.3, w: 0.65, d: 0.34, y: 4.6, color: 'f4eeda' },
      roof: { type: 'flat', parapet: 0.9, coping: 'f1ead6' }
    }
  ],
  parts: [
    { t: 'box', at: [-1.5,16.5,-13.1], size: [9.4,1.9,0.7], color: 'f1ead6' },
    { t: 'box', at: [-1.5,16.85,-13.5], size: [7.2,1.15,0.14], color: 'b23a32' },
    { t: 'box', at: [-1.5,18.4,-13.1], size: [10,0.28,0.95], color: 'f4eeda' },
    { t: 'canopy', mass: 1, edge: 0, w: 1, depth: 0.01, y: 0 },
    { t: 'box', at: [-1.5,4,-15], size: [8.4,0.38,2.8], color: 'f4eeda' },
    {
      t: 'rods',
      color: 'e9e2cc',
      lines: [
        [[-5.4,0,-16.1],[-5.4,4.05,-16.1],0.17],
        [[-2.3,0,-16.1],[-2.3,4.05,-16.1],0.17],
        [[-0.7,0,-16.1],[-0.7,4.05,-16.1],0.17],
        [[2.4,0,-16.1],[2.4,4.05,-16.1],0.17]
      ]
    },
    { t: 'door', mass: 0, edge: 9, w: 2.4, h: 3.4 },
    { t: 'steps', mass: 0, edge: 9, n: 4, w: 9, h: 0.7, out: 3 }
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
